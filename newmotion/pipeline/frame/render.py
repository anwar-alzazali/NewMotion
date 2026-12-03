"""Eksekusi render HTML papan menjadi video."""
# Fungsi dipindahkan utuh; gaya pernyataan majemuk dipertahankan agar render tidak berubah.
# ruff: noqa: E702
import os

def render_cepat(html, durasi, out, fps=30):
    """Lebih cepat dari kartu.render: tangkapan JPEG langsung dialirkan ke ffmpeg (tanpa PNG ke disk)."""
    import subprocess
    from playwright.sync_api import sync_playwright
    n = int(round(durasi * fps))
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-c:v", "mjpeg", "-framerate", str(fps), "-i", "-",
                           "-c:v", "libx264", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-crf", "19", out], stdin=subprocess.PIPE)
    with sync_playwright() as p:
        b = p.chromium.launch(); pg = b.new_page(viewport={"width": 1080, "height": 1920})
        pg.goto("file://" + os.path.abspath(html)); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400)
        for i in range(n):
            pg.evaluate(f"setT({i / fps:.4f})")
            ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
        b.close()
    ff.stdin.close(); ff.wait()
    if ff.returncode:
        raise SystemExit("ffmpeg gagal")

def periksa_html(html, durasi_paksa=None, pratinjau=None, awalan_output=None):
    """Periksa HTML, ambil durasi/efek, dan buat cuplikan bila mode pratinjau aktif."""
    import sys
    from playwright.sync_api import sync_playwright

    with sync_playwright() as p:
        b = p.chromium.launch()
        pg = b.new_page(viewport={"width": 1080, "height": 1920})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto("file://" + os.path.abspath(html))
        pg.evaluate("document.fonts.ready")
        pg.wait_for_timeout(300)
        if errs:
            print("GALAT halaman:", errs[0], file=sys.stderr)
            sys.exit(1)
        dur = durasi_paksa or pg.evaluate("window.__durasi")
        sfx = pg.evaluate("window.__sfx") or []
        if pratinjau:
            for t in [float(x) for x in pratinjau.split(",")]:
                pg.evaluate(f"setT({t})")
                pg.screenshot(path=f"{awalan_output}_{t}.png")
            b.close()
            print("durasi", dur)
            return dur, sfx, True
        b.close()
    return dur, sfx, False
