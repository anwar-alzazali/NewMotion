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
