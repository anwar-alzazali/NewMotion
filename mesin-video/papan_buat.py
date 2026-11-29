#!/usr/bin/env python3
"""Papan: pengatur alur/CLI untuk spesifikasi JSON, HTML, dan render MP4.

Pemilik implementasi berada di modul papan: validasi, subtitle, lip-sync,
HTML, audio, dan render. Nama lama tetap diekspor sebagai lapisan kompatibilitas.
"""
import argparse
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
if HERE not in sys.path:
    sys.path.insert(0, HERE)

from papan.audio import campur_rekaman, durasi_audio
from papan.pembentuk_html import _buat_html_sudah_dijaga as _bangun_html
from papan.pembentuk_html import sematkan_gambar
from papan.jalur import cari
from papan.lip_sync import data_tokoh, data_tokoh_tempel
from papan.render import render_cepat
from papan.subtitle import frasa
from papan.validasi import SpekDitolak, efek_kartu_dalil, jaga_spek, pasang_waktu

__all__ = [
    'cari', 'data_tokoh', 'data_tokoh_tempel', 'frasa', 'pasang_waktu',
    'efek_kartu_dalil', 'sematkan_gambar', 'render_cepat', 'durasi_audio',
    'campur_rekaman', 'SpekDitolak', 'jaga_spek', 'buat_html',
    '_buat_html_sudah_dijaga', 'main',
]


def _buat_html_sudah_dijaga(spec, dasar="."):
    """Nama kompatibilitas; hanya dipanggil setelah gerbang wajib lulus."""
    return _bangun_html(spec, dasar)


def buat_html(spec, dasar="."):
    """API publik lama; gerbang adab/dalil selalu dijalankan sebelum HTML."""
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
        import kartu, subprocess, papan_suara
        base = os.path.splitext(a.o)[0]
        json.dump(sfx, open(base + ".sfx.json", "w"))
        wav = papan_suara.campur(sfx, dur, base + ".sfx.wav")
        if a.tanpa_suara:
            render_cepat(html, dur, a.o)
        else:
            sunyi = base + "_sunyi.mp4"
            render_cepat(html, dur, sunyi)
            musik = spec.get("musik", "santai" if suara else None)
            if suara and musik:  # narasi + efek + musik latar yang otomatis mengecil saat narasi bicara (ducking)
                import papan_musik
                mw = papan_musik.buat(musik, dur, base + ".musik.wav", seed=spec.get("musik_seed", 3))
                v, vm = spec.get("volume_efek", 0.45), spec.get("volume_musik", 0.2)
                fc = (f"[1:a]apad,asplit[n1][n2];[2:a]volume={v}[s];[3:a]volume={vm}[m0];"
                      f"[m0][n2]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=350[m];"
                      f"[n1][s][m]amix=inputs=3:duration=longest:normalize=0,atrim=0:{dur}[a]")
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sunyi, "-i", suara, "-i", wav, "-i", mw, "-filter_complex", fc,
                                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", a.o], check=True)
            elif suara:  # narasi + efek suara (efek dikecilkan supaya tidak menutupi suara)
                v = spec.get("volume_efek", 0.45)
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sunyi, "-i", suara, "-i", wav, "-filter_complex",
                                f"[1:a]apad[n];[2:a]volume={v}[s];[n][s]amix=inputs=2:duration=longest:normalize=0,atrim=0:{dur}[a]",
                                "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", a.o], check=True)
            else:
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sunyi, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", a.o], check=True)
            os.remove(sunyi)
        if spec.get("rekaman") and not a.tanpa_suara:
            campur_rekaman(a.o, spec["rekaman"], dur, dasar, spec.get("duck_rasio", 12), spec.get("keras_lufs"))
        print("selesai", a.o, dur, "dtk;", len(sfx), "efek suara")
    else:
        print("html", html, "durasi", dur)

if __name__ == "__main__":
    main()
