"""Orkestrasi CLI papan: spesifikasi JSON, HTML, pemeriksaan, dan render MP4."""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import sys

AKAR = Path(__file__).resolve().parents[2]
MESIN_VIDEO = AKAR / "mesin-video"
if str(MESIN_VIDEO) not in sys.path:
    sys.path.insert(0, str(MESIN_VIDEO))

from papan.audio import campur_rekaman, durasi_audio, efek_kartu_dalil  # noqa: E402
from papan.pembentuk_html import _buat_html_sudah_dijaga as _bangun_html  # noqa: E402
from papan.pembentuk_html import sematkan_gambar  # noqa: E402
from papan.jalur import cari  # noqa: E402
from papan.lip_sync import data_tokoh, data_tokoh_tempel  # noqa: E402
from papan.render import periksa_html, render_cepat  # noqa: E402
from papan.subtitle import frasa, pasang_waktu  # noqa: E402
from papan.validasi import SpekDitolak, jaga_spek  # noqa: E402

__all__ = [
    "cari", "data_tokoh", "data_tokoh_tempel", "frasa", "pasang_waktu",
    "efek_kartu_dalil", "sematkan_gambar", "render_cepat", "durasi_audio",
    "campur_rekaman", "SpekDitolak", "jaga_spek", "buat_html", "periksa_html",
    "_buat_html_sudah_dijaga", "main",
]


def _buat_html_sudah_dijaga(spec, dasar="."):
    """Nama kompatibilitas; hanya dipanggil setelah gerbang wajib lulus."""
    return _bangun_html(spec, dasar)


def buat_html(spec, dasar="."):
    """API publik lama; gerbang adab/dalil selalu dijalankan sebelum HTML."""
    jaga_spek(spec)
    return _buat_html_sudah_dijaga(spec, dasar)


def main():
    """Jalankan CLI lama dengan urutan proses dan opsi yang tetap."""
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("-o")
    ap.add_argument("--html")
    ap.add_argument("--pratinjau", help="detik dipisah koma; simpan PNG ke <o>_<detik>.png")
    ap.add_argument("-d", type=float, help="paksa durasi (detik)")
    ap.add_argument("--tanpa-suara", action="store_true", help="video tanpa trek efek suara (berkas .sfx.wav/.sfx.json tetap dibuat)")
    a = ap.parse_args()
    spec = json.load(open(a.spec, encoding="utf-8"))
    dasar = os.path.dirname(os.path.abspath(a.spec))
    pasang_waktu(spec, dasar)
    efek_kartu_dalil(spec)
    jaga_spek(spec)  # gerbang wajib sebelum gambar disematkan dan HTML ditulis
    sematkan_gambar(spec, dasar)
    suara = cari(spec["suara"], dasar) if spec.get("suara") else None
    if suara and not spec.get("durasi"):
        spec["durasi"] = round(durasi_audio(suara) + spec.get("ekor_suara", 1.2), 2)
    html = a.html or (os.path.splitext(a.o or a.spec)[0] + "_papan.html")
    open(html, "w", encoding="utf-8").write(_buat_html_sudah_dijaga(spec, dasar))
    dur, sfx, pratinjau_selesai = periksa_html(html, a.d, a.pratinjau, a.o)
    if pratinjau_selesai:
        return
    if a.o:
        from papan.audio import render_audio_final

        render_audio_final(spec, sfx, dur, suara, dasar, a.o, a.tanpa_suara, html)
        print("selesai", a.o, dur, "dtk;", len(sfx), "efek suara")
    else:
        print("html", html, "durasi", dur)


if __name__ == "__main__":
    main()
