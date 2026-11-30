"""Kontrak rig vektor tokoh yang opt-in; tidak mengubah jalur renderer lama."""

from __future__ import annotations

from dataclasses import dataclass
import math


@dataclass(frozen=True)
class RuasRig:
    """Satu ruas pada hierarki rig dalam koordinat lokal induknya."""

    id: str
    induk: str | None
    panjang: float
    pivot: tuple[float, float] = (0.0, 0.0)
    sudut: float = 0.0
    batas_min: float = -180.0
    batas_maks: float = 180.0
    arah_tekuk: int = 1
    lapisan: int = 0
    bagian: str = "umum"


@dataclass(frozen=True)
class RigTokoh:
    """Data rig terpisah dari pose lama; aktif hanya bila diminta eksplisit."""

    ruas: tuple[RuasRig, ...]
    ruas_badan: int = 1
    versi: int = 1


class GalatRig(ValueError):
    """Data rig tidak memenuhi kontrak struktural."""


def validasi_rig(rig: RigTokoh) -> tuple[str, ...]:
    """Kembalikan seluruh masalah kontrak tanpa mengubah data masukan."""
    masalah: list[str] = []
    if rig.versi != 1:
        masalah.append("versi rig tidak didukung")
    if rig.ruas_badan not in (1, 2):
        masalah.append("ruas_badan harus 1 atau 2")

    ids = [ruas.id for ruas in rig.ruas]
    if any(not isinstance(nama, str) or not nama.strip() for nama in ids):
        masalah.append("ID ruas harus berupa teks tidak kosong")
    if len(ids) != len(set(ids)):
        masalah.append("ID ruas duplikat")
    dikenal = set(ids)

    for ruas in rig.ruas:
        if ruas.induk is not None and ruas.induk not in dikenal:
            masalah.append(f"{ruas.id}: induk tidak ditemukan")
        if ruas.induk == ruas.id:
            masalah.append(f"{ruas.id}: tidak boleh menjadi induk sendiri")
        if (
            not isinstance(ruas.panjang, (int, float))
            or isinstance(ruas.panjang, bool)
            or not math.isfinite(ruas.panjang)
            or ruas.panjang <= 0
        ):
            masalah.append(f"{ruas.id}: panjang ruas harus positif dan finite")
        try:
            angka = (*ruas.pivot, ruas.sudut, ruas.batas_min, ruas.batas_maks)
            geometri_finite = all(
                isinstance(nilai, (int, float))
                and not isinstance(nilai, bool)
                and math.isfinite(nilai)
                for nilai in angka
            )
        except (TypeError, ValueError):
            geometri_finite = False
        if not geometri_finite:
            masalah.append(f"{ruas.id}: nilai geometri harus finite")
        if ruas.batas_min > ruas.batas_maks:
            masalah.append(f"{ruas.id}: batas sendi terbalik")
        if not ruas.batas_min <= ruas.sudut <= ruas.batas_maks:
            masalah.append(f"{ruas.id}: sudut melampaui batas sendi")
        if (
            not isinstance(ruas.arah_tekuk, int)
            or isinstance(ruas.arah_tekuk, bool)
            or ruas.arah_tekuk not in (-1, 1)
        ):
            masalah.append(f"{ruas.id}: arah_tekuk harus -1 atau 1")
        if not isinstance(ruas.lapisan, int) or isinstance(ruas.lapisan, bool):
            masalah.append(f"{ruas.id}: lapisan harus bilangan bulat")

    induk = {ruas.id: ruas.induk for ruas in rig.ruas}
    for nama in dikenal:
        jejak: set[str] = set()
        kini: str | None = nama
        while kini is not None and kini in induk:
            if kini in jejak:
                masalah.append(f"{nama}: siklus hierarki")
                break
            jejak.add(kini)
            kini = induk[kini]
    return tuple(dict.fromkeys(masalah))


def wajib_valid(rig: RigTokoh) -> None:
    """Hentikan pemakaian rig bila kontraknya tidak sah."""
    masalah = validasi_rig(rig)
    if masalah:
        raise GalatRig("; ".join(masalah))


def rig_diaktifkan(rig: RigTokoh | None, opt_in: bool = False) -> RigTokoh | None:
    """Adapter opt-in: jalur lama tetap dipakai bila tidak diminta."""
    if not opt_in or rig is None:
        return None
    wajib_valid(rig)
    return rig


def transformasi_dunia(rig: RigTokoh) -> dict[str, tuple[float, float, float]]:
    """Hitung pivot dunia (x, y, sudut) dari hierarki lokal."""
    wajib_valid(rig)
    ruas = {item.id: item for item in rig.ruas}
    hasil: dict[str, tuple[float, float, float]] = {}

    def hitung(nama: str) -> tuple[float, float, float]:
        if nama in hasil:
            return hasil[nama]
        item = ruas[nama]
        if item.induk is None:
            nilai = (item.pivot[0], item.pivot[1], item.sudut)
        else:
            px, py, pa = hitung(item.induk)
            rad = math.radians(pa)
            x = item.pivot[0] * math.cos(rad) - item.pivot[1] * math.sin(rad)
            y = item.pivot[0] * math.sin(rad) + item.pivot[1] * math.cos(rad)
            nilai = (px + x, py + y, pa + item.sudut)
        hasil[nama] = nilai
        return nilai

    for nama in ruas:
        hitung(nama)
    return hasil


def urutan_lapisan(rig: RigTokoh) -> tuple[str, ...]:
    """Urutkan ruas dari belakang ke depan; ID memecah seri secara stabil."""
    wajib_valid(rig)
    return tuple(
        item.id for item in sorted(rig.ruas, key=lambda ruas: (ruas.lapisan, ruas.id))
    )
