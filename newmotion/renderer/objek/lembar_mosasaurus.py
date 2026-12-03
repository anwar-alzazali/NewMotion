"""Hasilkan bukti mosasaurus: dua keadaan/skala dan tujuh frame beat bawah laut."""
from __future__ import annotations
import copy
import io
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

AKAR = Path(__file__).resolve().parents[3]
MANUAL = AKAR / "antrean" / "261203-1858-manual-asteroid90" / "papan_manual.json"
OUT = AKAR / "hasil" / "mosasaurus"
LEBAR, TINGGI = 1080, 1920

TOKOH = {
    "jenis_kelamin": "pria", "kulit": "#d9b48c", "rambut": "pendek",
    "warna_rambut": "#2a1c18", "pakaian": {"jenis": "kaus", "warna": "#b8a58b"},
    "wajah": "netral", "mata": "buka", "hidup": False, "bayangan": False,
}

def render(spek: dict, waktu: float, nama: str) -> Image.Image:
    from newmotion.pipeline.html.pembentuk import buat_html
    from playwright.sync_api import sync_playwright
    html = AKAR / "hasil_mosasaurus_sementara.html"
    html.write_text(buat_html(spek, str(AKAR / "newmotion" / "data" / "kisah")), encoding="utf-8")
    galat = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={"width": LEBAR, "height": TINGGI}, device_scale_factor=1)
            page.on("pageerror", lambda e: galat.append(str(e)))
            page.goto("file://" + str(html.resolve()))
            page.wait_for_timeout(400)
            page.evaluate(f"setT({waktu})")
            gambar = Image.open(io.BytesIO(page.screenshot())).convert("RGB")
            browser.close()
    finally:
        html.unlink(missing_ok=True)
    if galat:
        raise RuntimeError(f"{nama}: " + "; ".join(galat))
    return gambar

def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    manual = json.loads(MANUAL.read_text(encoding="utf-8"))
    beat = copy.deepcopy(manual["cerita"]["shot"][3])
    beat["at"] = 0
    beat["benda"] = [{
        "jenis": "mosasaurus", "x": [[0, 180], [6, 870]], "y": [[0, 1030], [6, 920]],
        "s": 0.56, "terkam": [[0, 0], [2.7, 0.12], [4.3, 1], [5.3, 0.08]],
    }]
    beat_spec = {"latar": "gelap", "musik": False, "stempel": False, "dekor": False,
                 "durasi": 6, "cerita": {"shot": [beat]}}

    # Lembar awal/akhir: satu mosasaurus besar dan satu seperempat layar, dibandingkan dengan tokoh skala 1.
    lembar = copy.deepcopy(beat)
    lembar["benda"] = [
        {"jenis": "mosasaurus", "x": 270, "y": 900, "s": 0.86, "terkam": [0, 0]},
        {"jenis": "mosasaurus", "x": 800, "y": 1030, "s": 0.22, "terkam": [0, 0]},
    ]
    lembar["boneka"] = [{**TOKOH, "x": 540, "y": 1580, "s": 1.0}]
    lembar_spec = {"latar": "gelap", "musik": False, "stempel": False, "dekor": False,
                   "durasi": 4, "cerita": {"shot": [lembar]}}
    panel = []
    for label, waktu, nilai in [("Awal · terkam 0", 0.25, 0), ("Akhir · terkam 1", 3.5, 1)]:
        lembar["benda"][0]["terkam"] = nilai
        lembar["benda"][1]["terkam"] = nilai
        gambar = render(lembar_spec, waktu, label)
        panel.append(gambar.resize((540, 960)))
    board = Image.new("RGB", (1080, 1020), "#e9e5dc")
    draw = ImageDraw.Draw(board)
    font = ImageFont.load_default()
    draw.text((12, 8), "Awal dan akhir parameter · besar + seperempat layar · tokoh acuan skala 1",
              fill="#17130f", font=font)
    board.paste(panel[0], (0, 35))
    board.paste(panel[1], (540, 35))
    board.save(OUT / "lembar-dua-keadaan.png")

    # Tujuh frame berurutan dari beat manual asli; latar SVG bawah laut, gelembung, dan berkas cahaya dipertahankan.
    for nomor, waktu in enumerate([0.0, 0.8, 1.6, 2.4, 3.2, 4.0, 4.8], start=1):
        gambar = render(beat_spec, waktu, f"frame-{nomor:02d}")
        gambar.save(OUT / f"frame-{nomor:02d}.png")
    print(f"Bukti visual disimpan di {OUT}")
    return 0

if __name__ == "__main__":
    raise SystemExit(main())
