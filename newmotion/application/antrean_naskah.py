"""Fasad kompatibilitas untuk antrean naskah NewMotion.

Implementasi dipisah menurut pemilik: status, validasi, penulisan, revisi,
Telegram, dan orkestrasi. Nama publik lama tetap tersedia agar pemanggil tidak
perlu dimigrasikan dalam tugas ini.
"""
from __future__ import annotations
import json
import os
import sys
from pathlib import Path

from newmotion.application.status_antrean import *
from newmotion.application.validasi_naskah import *
from newmotion.application.validasi_naskah import _rapikan_dialog, _RUJUKAN, _polos, _sakral, _ARAB
from newmotion.application.status_antrean import _sekarang
from newmotion.application.revisi_naskah import simpan_revisi, simpan_contoh_disetujui
from newmotion.application.telegram_antrean import tg, tombol_kartu, perbarui_kartu, teks_tinjauan
from newmotion.application import penulisan_naskah as _penulisan
from newmotion.application.penulisan_naskah import validasi_uji_cerita, validasi_peta_tempel, ringkasan_uji_cerita, buat_naskah as _buat_naskah, paragraf
from newmotion.application import alur_antrean_naskah as _alur

_PATH_SKILL = _penulisan._PATH_SKILL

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
