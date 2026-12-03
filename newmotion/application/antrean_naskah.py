"""Fasad kompatibilitas untuk antrean naskah NewMotion.

Implementasi dipisah menurut pemilik: status, validasi, penulisan, revisi,
Telegram, dan orkestrasi. Nama publik lama tetap tersedia agar pemanggil tidak
perlu dimigrasikan dalam tugas ini.
"""
from __future__ import annotations
import os
import sys
from pathlib import Path

from newmotion.application.status_antrean import (
    AKAR, ANTREAN, SUASANA_DUNIA, SUASANA_AKHIRAT, SUASANA, DASAR_SUASANA,
    KITAB, TAHAP, IKON, status_baru, kebijakan_naskah, kartu, atur, _sekarang,
)
from newmotion.application.validasi_naskah import (
    normalisasi, _rapikan_suasana, _sakral, _rapikan_dialog, validasi,
    _polos, narasi_utuh, paragraf, _JENIS, _ARAB, _RUJUKAN,
)
from newmotion.application import revisi_naskah as _revisi
from newmotion.application.telegram_antrean import tg, tombol_kartu, perbarui_kartu, teks_tinjauan
from newmotion.application import penulisan_naskah as _penulisan
from newmotion.application import alur_antrean_naskah as _alur
from newmotion.application.penulisan_naskah import (
    validasi_uji_cerita, validasi_peta_tempel, ringkasan_uji_cerita,
)

_PATH_SKILL = _penulisan._PATH_SKILL

__all__ = [
    "AKAR", "ANTREAN", "SUASANA_DUNIA", "SUASANA_AKHIRAT", "SUASANA",
    "DASAR_SUASANA", "KITAB", "TAHAP", "IKON", "status_baru",
    "kebijakan_naskah", "kartu", "atur", "normalisasi", "validasi",
    "narasi_utuh", "paragraf", "validasi_uji_cerita", "validasi_peta_tempel",
    "ringkasan_uji_cerita", "buat_naskah", "simpan_revisi",
    "simpan_contoh_disetujui", "tg", "tombol_kartu", "perbarui_kartu",
    "teks_tinjauan", "proses", "_tulis", "_sekarang", "_rapikan_suasana",
    "_sakral", "_rapikan_dialog", "_polos", "_JENIS", "_ARAB", "_RUJUKAN",
    "_PATH_SKILL",
]

def simpan_revisi(d, catatan, sebelum, sesudah):
    _revisi.AKAR = AKAR
    return _revisi.simpan_revisi(d, catatan, sebelum, sesudah)

def simpan_contoh_disetujui(d, naskah, status):
    _revisi.AKAR = AKAR
    return _revisi.simpan_contoh_disetujui(d, naskah, status)

def buat_naskah(mode, masukan, naskah_lama=None, *, tanya=None):
    # Sinkronkan seam lama yang dipakai pengujian dan pemanggil internal.
    _penulisan._PATH_SKILL = _PATH_SKILL
    return _penulisan.buat_naskah(mode, masukan, naskah_lama, tanya=tanya)

def proses(id_: str, mode: str, *, folder: Path = ANTREAN, tanya=None, quran=None, kirim_tg: bool = True) -> dict:
    return _alur.proses(
        id_, mode, folder=folder, tanya=tanya, quran=quran, kirim_tg=kirim_tg,
        _pembuat=buat_naskah, _telegram=tg, _perbarui=perbarui_kartu,
    )

def _tulis(d: Path, st: dict, naskah: dict | None, kirim_tg: bool) -> None:
    _alur._tulis(d, st, naskah, kirim_tg, _perbarui=perbarui_kartu)

if __name__ == "__main__":
    from newmotion.paket_genre.kisah_islami.dalil.quran import QuranBertingkat, QuranComPublik, QuranFoundation
    q = QuranBertingkat(QuranFoundation() if os.environ.get("QURAN_FOUNDATION_CLIENT_ID") else None, QuranComPublik())
    hasil = proses(sys.argv[1], sys.argv[2], quran=q)
    print(kartu(hasil))
    print("penyedia AI:", (hasil.get("naskah_ai") or {}).get("penyedia", "-"))
    sys.exit(1 if "gagal" in hasil["tahap"]["diterima"] else 0)
