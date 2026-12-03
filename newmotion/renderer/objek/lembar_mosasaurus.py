"""Bukti visual mosasaurus: dua keadaan, dua skala, dan frame berenang/terkam."""
from __future__ import annotations

import io
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

from newmotion.pipeline.html.pembentuk import buat_html
from newmotion.renderer.tokoh.uji_tokoh import TOKOH

AKAR = Path(__file__).resolve().parents[3]
KISAH = AKAR / "newmotion" / "data" / "kisah"
KELUAR = AKAR / "hasil" / "mosasaurus"
UKURAN = (1080, 1920)


def spek_benda(skala: float, terkam, bergerak: bool = False) -> dict:
    if bergerak:
        x = [[0, 650], [2.4, 420]]
        arah = -1
        terkam = [[0, 0], [1.25, 1], [2.6, 0.15]]
        skala = min(skala, 0.6)
    else:
        x = 581 if skala > 0.5 else 550
        arah = 1
    return {
        "latar": "gelap",
        "stempel": False,
        "musik": False,
        "dekor": False,
        "durasi": 3.2,
        "cerita": {
            "shot": [{
                "at": 0,
                "horizon": 1990,
                "palet": "pagi",
                "langit": 0,
                "kamera": {"z": 1, "x": 540, "y": 960},
                "narasi": "Di lautan, reptil raksasa bernama mosasaurus memburu mangsanya.",
                "benda": [
                    {"jenis": "bawah_laut", "x": 540, "y": 960, "s": 1.1, "terang": 1, "seed": 21, "belakang": True},
                    {"jenis": "mosasaurus", "x": x, "y": 1030, "s": skala, "arah": arah, "terkam": terkam, "depan": True},
                ],
            }]
        },
    }


def spek_tokoh() -> dict:
    return {
        "latar": "gelap",
        "stempel": False,
        "musik": False,
        "dekor": False,
        "durasi": 1.0,
        "cerita": {
            "shot": [{
                "at": 0,
                "horizon": 1990,
                "kamera": {"z": 1, "x": 540, "y": 960},
                "boneka": [{**TOKOH, "x": 540, "y": 1510, "s": 1}],
            }]
        },
    }


def ambil(page, spek: dict, waktu: float) -> Image.Image:
    html = buat_html(spek, str(KISAH))
    page.set_content(html, wait_until="load")
    page.evaluate(f"setT({waktu})")
    page.wait_for_timeout(90)
    return Image.open(io.BytesIO(page.screenshot())).convert("RGB")


def muat(gambar: Image.Image, ukuran: tuple[int, int]) -> Image.Image:
    hasil = gambar.copy()
    hasil.thumbnail(ukuran, Image.Resampling.LANCZOS)
    return hasil


def main() -> int:
    KELUAR.mkdir(parents=True, exist_ok=True)
    galat: list[str] = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        page = browser.new_page(viewport={"width": UKURAN[0], "height": UKURAN[1]}, device_scale_factor=1)
        page.on("pageerror", lambda error: galat.append(str(error)))

        tokoh = ambil(page, spek_tokoh(), 0.2).crop((340, 600, 740, 1750))
        panel = Image.new("RGB", (1320, 920), "#f3eee5")
        gambar = ImageDraw.Draw(panel)
        font = ImageFont.load_default()
        keadaan = [
            ("Penuh — awal", 0.88, 0),
            ("Penuh — akhir", 0.88, 1),
            ("Seperempat — awal", 0.22, 0),
            ("Seperempat — akhir", 0.22, 1),
        ]
        for i, (label, skala, terkam) in enumerate(keadaan):
            hasil = ambil(page, spek_benda(skala, terkam), 0.2).crop((0, 700, 1080, 1350))
            kolom, baris = i % 2, i // 2
            x, y = kolom * 660, baris * 460
            gambar.text((x + 14, y + 10), label + f" (terkam={terkam})", fill="#17130f", font=font)
            objek = muat(hasil, (490, 340))
            panel.paste(objek, (x + 12, y + 48))
            acuan = muat(tokoh, (125, 340))
            panel.paste(acuan, (x + 520, y + 48))
            gambar.text((x + 520, y + 395), "tokoh skala 1", fill="#17130f", font=font)
        panel.save(KELUAR / "lembar-dua-keadaan.png")

        for nomor, waktu in enumerate((0.2, 0.65, 1.05, 1.45, 1.9, 2.35, 2.8)):
            frame = ambil(page, spek_benda(0.6, 0, bergerak=True), waktu)
            frame.save(KELUAR / f"frame-{nomor:02d}.png")
        browser.close()
    if galat:
        raise RuntimeError("Galat JavaScript saat membuat bukti mosasaurus: " + "; ".join(galat))
    print(f"Bukti mosasaurus tersimpan di {KELUAR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
