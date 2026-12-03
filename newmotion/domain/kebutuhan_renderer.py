"""Kontrak dan transformasi data kebutuhan renderer tanpa efek samping aplikasi."""
from __future__ import annotations

import re
import unicodedata
from typing import Any


def normalisasi(nama: str) -> str:
    """Normalisasi nama komponen untuk membandingkan kebutuhan."""
    teks = unicodedata.normalize("NFKC", nama).casefold().strip()
    return re.sub(r"[^a-z0-9]+", "_", teks, flags=re.ASCII).strip("_")


def validasi_kebutuhan(
    data: Any, *, katalog: dict | None = None, label: str = "belum_ada"
) -> list[str]:
    """Periksa bahwa kebutuhan yang diajukan belum tersedia di katalog."""
    if data is None:
        return []
    if not isinstance(data, list):
        return [f"{label} harus berupa daftar"]
    if katalog is None:
        from newmotion.domain.katalog_renderer import katalog_subjek

        tersedia = katalog_subjek()
    else:
        tersedia = katalog
    nama_tersedia = {normalisasi(x) for x in tersedia}
    galat = []
    for i, item in enumerate(data, 1):
        awalan = f"{label}[{i}]"
        if not isinstance(item, dict):
            galat.append(f"{awalan} harus objek")
            continue
        nama, alasan, bukti = (item.get(k) for k in ("nama", "alasan", "bukti"))
        if not isinstance(nama, str) or not nama.strip():
            galat.append(f"{awalan}.nama wajib diisi")
        elif normalisasi(nama) in nama_tersedia:
            galat.append(f"{awalan}: {nama!r} sudah ada di katalog renderer")
        if not isinstance(alasan, str) or not alasan.strip():
            galat.append(f"{awalan}.alasan wajib diisi")
        if not isinstance(bukti, str) or not bukti.strip():
            galat.append(f"{awalan}.bukti wajib diisi")
    return galat


def dari_rencana(rencana: dict) -> list[dict]:
    """Ambil seluruh kebutuhan dari rencana sutradara."""
    hasil = []
    for item in rencana.get("belum_ada", []) if isinstance(rencana, dict) else []:
        if isinstance(item, dict):
            hasil.append(dict(item))
    for beat in rencana.get("beat", []) if isinstance(rencana, dict) else []:
        if not isinstance(beat, dict):
            continue
        daftar = beat.get("belum_ada", [])
        for item in daftar if isinstance(daftar, list) else []:
            if isinstance(item, dict):
                hasil.append(dict(item) | {"beat": beat.get("beat")})
    return hasil


def dari_temuan(temuan: dict) -> list[dict]:
    """Ambil kebutuhan komponen dari laporan pemeriksa visual."""
    hasil = []
    for item in temuan.get("temuan", []) if isinstance(temuan, dict) else []:
        if not isinstance(item, dict):
            continue
        kebutuhan = item.get("kebutuhan") or item.get("objek_belum_ada")
        if isinstance(kebutuhan, str):
            kebutuhan = {
                "nama": kebutuhan,
                "alasan": item.get("masalah", ""),
                "bukti": item.get("bukti", ""),
                "beat": item.get("beat"),
            }
        if isinstance(kebutuhan, dict):
            hasil.append(dict(kebutuhan) | {"beat": item.get("beat")})
    return hasil
