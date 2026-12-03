"""Kontrak anchor universal untuk menghubungkan karakter dan aset secara data-driven."""

from __future__ import annotations

from dataclasses import dataclass
import math


TITIK = tuple[float, float]


@dataclass(frozen=True)
class TransformasiAset:
    """Transformasi yang sama dengan grup SVG aset: posisi, rotasi, skala, dan cermin."""

    posisi: TITIK = (0.0, 0.0)
    skala: float = 1.0
    rotasi: float = 0.0
    cermin_x: bool = False
    poros_rotasi: TITIK = (0.0, 0.0)


@dataclass(frozen=True)
class AturanKoneksi:
    """Batas koneksi antarperan anchor, bukan angka khusus adegan."""

    peran_tujuan: str
    jarak_maks: float
    selisih_orientasi_maks: float = 180.0


@dataclass(frozen=True)
class Anchor:
    """Titik lokal bernama pada aset atau karakter."""

    id: str
    posisi: TITIK
    orientasi: float
    tag: tuple[str, ...]
    kompatibel_dengan: tuple[str, ...]
    aturan_koneksi: tuple[AturanKoneksi, ...] = ()
    peran: str = "umum"


@dataclass(frozen=True)
class AnchorDunia:
    """Anchor setelah transformasi aset diterapkan."""

    id: str
    posisi: TITIK
    orientasi: float
    tag: tuple[str, ...]
    kompatibel_dengan: tuple[str, ...]
    aturan_koneksi: tuple[AturanKoneksi, ...]
    peran: str


@dataclass(frozen=True)
class HasilKoneksi:
    cocok: bool
    jarak: float
    ambang: float
    selisih_orientasi: float
    alasan: tuple[str, ...]


class GalatAnchor(ValueError):
    """Metadata anchor tidak memenuhi kontrak."""


def _finite(angka: object) -> bool:
    return isinstance(angka, (int, float)) and not isinstance(angka, bool) and math.isfinite(angka)


def validasi_anchor(anchor: Anchor) -> tuple[str, ...]:
    masalah: list[str] = []
    if not isinstance(anchor.id, str) or not anchor.id.strip():
        masalah.append("ID anchor harus berupa teks tidak kosong")
    if not isinstance(anchor.peran, str) or not anchor.peran.strip():
        masalah.append("peran anchor harus berupa teks tidak kosong")
    if len(anchor.posisi) != 2 or not all(_finite(n) for n in anchor.posisi):
        masalah.append("posisi anchor harus dua angka finite")
    if not _finite(anchor.orientasi):
        masalah.append("orientasi anchor harus finite")
    if not anchor.tag or any(not isinstance(t, str) or not t.strip() for t in anchor.tag):
        masalah.append("anchor wajib memiliki tag teks")
    if any(not isinstance(t, str) or not t.strip() for t in anchor.kompatibel_dengan):
        masalah.append("kompatibilitas anchor harus berupa tag teks")
    for aturan in anchor.aturan_koneksi:
        if not aturan.peran_tujuan.strip():
            masalah.append("peran tujuan aturan koneksi wajib diisi")
        if not _finite(aturan.jarak_maks) or aturan.jarak_maks < 0:
            masalah.append("ambang jarak koneksi harus finite dan tidak negatif")
        if not _finite(aturan.selisih_orientasi_maks) or not 0 <= aturan.selisih_orientasi_maks <= 180:
            masalah.append("ambang orientasi koneksi harus 0 sampai 180 derajat")
    return tuple(dict.fromkeys(masalah))


def validasi_daftar_anchor(anchor: tuple[Anchor, ...]) -> tuple[str, ...]:
    masalah: list[str] = []
    ids = [a.id for a in anchor]
    if len(ids) != len(set(ids)):
        masalah.append("ID anchor duplikat")
    for a in anchor:
        masalah.extend(f"{a.id}: {m}" for m in validasi_anchor(a))
    return tuple(dict.fromkeys(masalah))


def wajib_valid_anchor(anchor: tuple[Anchor, ...]) -> None:
    masalah = validasi_daftar_anchor(anchor)
    if masalah:
        raise GalatAnchor("; ".join(masalah))


def _putar(titik: TITIK, derajat: float) -> TITIK:
    rad = math.radians(derajat)
    return (
        titik[0] * math.cos(rad) - titik[1] * math.sin(rad),
        titik[0] * math.sin(rad) + titik[1] * math.cos(rad),
    )


def transformasikan_anchor(anchor: Anchor, transformasi: TransformasiAset) -> AnchorDunia:
    """Terapkan transformasi SVG yang sama pada posisi dan orientasi anchor."""
    wajib_valid_anchor((anchor,))
    angka = (*transformasi.posisi, transformasi.skala, transformasi.rotasi, *transformasi.poros_rotasi)
    if not all(_finite(n) for n in angka) or transformasi.skala <= 0:
        raise GalatAnchor("transformasi aset harus finite dan skala positif")
    lokal = (
        anchor.posisi[0] - transformasi.poros_rotasi[0],
        anchor.posisi[1] - transformasi.poros_rotasi[1],
    )
    if transformasi.cermin_x:
        lokal = (-lokal[0], lokal[1])
    lokal = (lokal[0] * transformasi.skala, lokal[1] * transformasi.skala)
    lokal = _putar(lokal, transformasi.rotasi)
    posisi = (
        lokal[0] + transformasi.poros_rotasi[0] + transformasi.posisi[0],
        lokal[1] + transformasi.poros_rotasi[1] + transformasi.posisi[1],
    )
    orientasi = (-anchor.orientasi if transformasi.cermin_x else anchor.orientasi) + transformasi.rotasi
    return AnchorDunia(
        anchor.id, posisi, orientasi, anchor.tag, anchor.kompatibel_dengan,
        anchor.aturan_koneksi, anchor.peran,
    )


def periksa_koneksi(sumber: AnchorDunia, tujuan: AnchorDunia) -> HasilKoneksi:
    """Periksa tag, kompatibilitas, jarak, dan orientasi tanpa memaksa kontak."""
    alasan: list[str] = []
    if not set(sumber.kompatibel_dengan).intersection(tujuan.tag):
        alasan.append("tag tujuan tidak kompatibel")
    if not set(tujuan.kompatibel_dengan).intersection(sumber.tag):
        alasan.append("tag sumber tidak kompatibel")
    aturan = next((a for a in sumber.aturan_koneksi if a.peran_tujuan == tujuan.peran), None)
    if aturan is None:
        alasan.append("aturan koneksi untuk peran tujuan tidak ditemukan")
        ambang = 0.0
        ambang_orientasi = 0.0
    else:
        ambang = aturan.jarak_maks
        ambang_orientasi = aturan.selisih_orientasi_maks
    jarak = math.dist(sumber.posisi, tujuan.posisi)
    beda = abs((sumber.orientasi - tujuan.orientasi + 180) % 360 - 180)
    if jarak > ambang:
        alasan.append("jarak anchor melampaui ambang")
    if beda > ambang_orientasi:
        alasan.append("orientasi anchor melampaui ambang")
    return HasilKoneksi(not alasan, jarak, ambang, beda, tuple(alasan))
