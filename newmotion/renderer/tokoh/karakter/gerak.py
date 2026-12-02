"""Kamus kompatibilitas gerak yang diturunkan dari katalog kanonis renderer."""
from __future__ import annotations

import math

from .katalog import katalog_kemampuan, kelompok_kompatibilitas

KATALOG = katalog_kemampuan()
KELOMPOK_LAMA = kelompok_kompatibilitas()
GERAK_STATIS = KELOMPOK_LAMA["statis"]
GERAK_BERULANG = KELOMPOK_LAMA["berulang"]
# Semua kemampuan renderer boleh dipakai dalam jadwal pose/gerak.
SEMUA = frozenset(item["nama"] for item in KATALOG)


def jadwal_gerak(spec, durasi: float | None = None) -> list[list[float | str]]:
    """Validasi dan normalkan nama kemampuan atau jadwal [[detik, nama], ...]."""
    if isinstance(spec, str):
        jadwal = [[0.0, spec]]
    elif isinstance(spec, list) and spec:
        try:
            jadwal = [[float(item[0]), str(item[1])] for item in spec if len(item) == 2]
        except (TypeError, ValueError, IndexError):
            raise ValueError("setiap langkah gerak harus [detik, nama_aksi]") from None
        if len(jadwal) != len(spec):
            raise ValueError("setiap langkah gerak harus [detik, nama_aksi]")
        jadwal.sort(key=lambda item: item[0])
    else:
        raise ValueError("karakter.gerak harus berupa nama aksi atau jadwal [[detik, nama], ...]")
    batas = None if durasi is None else float(durasi)
    if batas is not None and (not math.isfinite(batas) or batas < 0):
        raise ValueError("durasi gerak harus finite dan tidak negatif")
    for indeks, (waktu, nama) in enumerate(jadwal):
        if not math.isfinite(waktu):
            raise ValueError("waktu gerak harus berupa angka terbatas")
        if waktu < 0:
            raise ValueError("waktu gerak tidak boleh negatif")
        if batas is not None and waktu > batas:
            raise ValueError(f"waktu gerak {waktu:g} melampaui durasi shot {batas:g}")
        if nama not in SEMUA:
            raise ValueError(f"gerak karakter tidak dikenal: {nama}")
        if indeks and waktu == jadwal[indeks - 1][0]:
            raise ValueError(f"waktu gerak duplikat tidak diperbolehkan: {waktu:g}")
    return jadwal
