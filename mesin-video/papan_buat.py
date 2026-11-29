#!/usr/bin/env python3
"""Papan: CLI/orchestrator spesifikasi JSON -> HTML -> video MP4."""
from __future__ import annotations

import argparse
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

# Re-ekspor nama lama sebagai lapisan kompatibilitas. Implementasi berada pada
# modul pemilik masing-masing di paket papan.
from papan.berkas import cari  # noqa: E402
from papan.waktu import frasa, pasang_waktu  # noqa: E402
from papan.lipsink import data_tokoh, data_tokoh_tempel  # noqa: E402
from papan.audio import campur_rekaman, durasi_audio  # noqa: E402
from papan.render import render_cepat  # noqa: E402
from papan.validasi import SpekDitolak, jaga_spek  # noqa: E402

from papan.html import (  # noqa: E402
    _buat_html_sudah_dijaga,
    efek_kartu_dalil,
    sematkan_gambar,
)


__all__ = [
    "cari", "frasa", "pasang_waktu", "data_tokoh", "data_tokoh_tempel",
    "campur_rekaman", "durasi_audio", "render_cepat", "SpekDitolak",
    "jaga_spek", "_buat_html_sudah_dijaga", "buat_html",
    "efek_kartu_dalil", "sematkan_gambar",
]


def buat_html(spec, dasar="."):
    """API kompatibilitas: gerbang tetap wajib sebelum HTML dibangun."""
    jaga_spek(spec)
    return _buat_html_sudah_dijaga(spec, dasar)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec"); ap.add_argument("-o"); ap.add_argument("--html")
    ap.add_argument("--pratinjau", help="detik dipisah koma; simpan PNG ke <o>_<detik>.png")
    ap.add_argument("-d", type=float, help="paksa durasi (detik)")
    ap.add_argument("--tanpa-suara", action="store_true", help="video tanpa trek efek suara (berkas .sfx.wav/.sfx.json tetap dibuat)")
    a = ap.parse_args()
    spec = json.load(open(a.spec, encoding="utf-8"))
    dasar = os.path.dirname(os.path.abspath(a.spec))
    pasang_waktu(spec, dasar)
    efek_kartu_dalil(spec)
    jaga_spek(spec)  # gerbang wajib: sebelum gambar disematkan (nama berkas masih terbaca) dan sebelum HTML ditulis
    sematkan_gambar(spec, dasar)
    suara = cari(spec["suara"], dasar) if spec.get("suara") else None
    if suara and not spec.get("durasi"):
        spec["durasi"] = round(durasi_audio(suara) + spec.get("ekor_suara", 1.2), 2)
    html = a.html or (os.path.splitext(a.o or a.spec)[0] + "_papan.html")
    open(html, "w", encoding="utf-8").write(_buat_html_sudah_dijaga(spec, dasar))
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1080, "height": 1920})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto("file://" + os.path.abspath(html)); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(300)
        if errs:
            print("GALAT halaman:", errs[0], file=sys.stderr); sys.exit(1)
        dur = a.d or pg.evaluate("window.__durasi")
        sfx = pg.evaluate("window.__sfx") or []
        if a.pratinjau:
            for t in [float(x) for x in a.pratinjau.split(",")]:
                pg.evaluate(f"setT({t})"); pg.screenshot(path=f"{a.o}_{t}.png")
            b.close(); print("durasi", dur); return
        b.close()
    if a.o:
        from papan.audio import render_audio_final
        render_audio_final(spec, sfx, dur, suara, dasar, a.o, a.tanpa_suara, html)
        print("selesai", a.o, dur, "dtk;", len(sfx), "efek suara")
    else:
        print("html", html, "durasi", dur)

if __name__ == "__main__":
    main()
