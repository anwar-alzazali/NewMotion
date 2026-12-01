"""Lembar tokoh "anak berpeci": satu tokoh, beberapa tampilan, dirender renderer vektor NewMotion.

Tanpa MP4, tanpa TTS, tanpa LLM. Tokoh digambar renderer sendiri (bukan gambar impor):
pakaian koko + celana + peci putih, kepala dibesarkan (`kepala_besar`) agar proporsinya anak-anak.

Pakai:
    python mesin-video/papan/lembar_tokoh_anak_berpeci.py [keluaran.png]

Butuh Pillow dan Playwright (Chromium atau Chrome terpasang). Bila Chrome sistem dipakai,
setel CHROME_PATH=/usr/bin/google-chrome.
"""
from __future__ import annotations

import io
import os
import sys
from pathlib import Path

from PIL import Image, ImageDraw

AKAR = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(AKAR / "mesin-video"))
sys.path.insert(0, str(AKAR))

LEBAR, TINGGI = 1080, 1920
LATAR = "#edf7e8"

# Satu definisi tokoh dipakai semua tampilan (identitas konsisten antar-tampilan).
TOKOH = {
    "id": 1,
    "hidup": True,  # wajib: tanpa ini hanya ekspresi dasar (netral, lega, takut, sedih, ...) yang tergambar
    "kepala_besar": 1.6, "kepala_lebar": 1.15,  # wajah besar dan gembul
    "kulit": "#ffd3a8",
    "rambut": "pendek", "warna_rambut": "#563325",
    "pipi": True,
    "pakaian": {
        "jenis": "koko", "warna": "#f6ecd2", "rompi": "#3f878c",
        "bawah": "celana", "bawah_warna": "#8a6a4a",
        "peci": "putih",
    },
}

# (nama, ubahan boneka, kotak potong (kiri, atas, kanan, bawah) pada kanvas 1080x1920)
TAMPILAN = [
    ("utama", {"pose": "buka2", "wajah": [[0, "tawa"]], "s": 1.0}, (60, 560, 1020, 1780)),
    ("depan", {"pose": "berdiri", "wajah": [[0, "netral"]], "s": 1.0}, (190, 560, 890, 1780)),
    ("samping", {"pose": "berdiri", "wajah": [[0, "netral"]], "s": 1.0, "profil": "kanan"}, (190, 560, 890, 1780)),
    ("belakang", {"pose": "berdiri", "wajah": [[0, "netral"]], "s": 1.0, "belakang": True}, (190, 560, 890, 1780)),
    ("senang", {"pose": "berdiri", "wajah": [[0, "senang"]], "s": 1.0}, (290, 900, 790, 1400)),
    ("kaget", {"pose": "berdiri", "wajah": [[0, "kaget"]], "s": 1.0}, (290, 900, 790, 1400)),
    ("sedih", {"pose": "berdiri", "wajah": [[0, "sedih"]], "s": 1.0}, (290, 900, 790, 1400)),
]


def _spek(ubahan: dict) -> dict:
    boneka = {**TOKOH, "x": 540, "y": 1700, **ubahan}
    shot = {
        "at": 0, "horizon": 1990, "palet": "pagi", "debu": 0, "langit": 0,
        "kamera": {"z": 1, "x": 540, "y": 960}, "boneka": [boneka],
    }
    return {"latar": "gelap", "musik": False, "stempel": False, "dekor": False,
            "durasi": 3.0, "cerita": {"shot": [shot]}}


def main(keluar: Path) -> int:
    from papan_buat import buat_html
    from playwright.sync_api import sync_playwright

    keluar = keluar.resolve()
    html = keluar.with_suffix(".html")
    potongan: dict[str, Image.Image] = {}
    with sync_playwright() as p:
        peluncur = {"executable_path": os.environ["CHROME_PATH"]} if os.environ.get("CHROME_PATH") else {}
        br = p.chromium.launch(**peluncur)
        pg = br.new_page(viewport={"width": LEBAR, "height": TINGGI}, device_scale_factor=1)
        for nama, ubahan, kotak in TAMPILAN:
            html.write_text(buat_html(_spek(ubahan), str(AKAR / "mesin-video" / "papan")), encoding="utf-8")
            pg.goto("file://" + str(html))
            pg.wait_for_timeout(400)
            pg.evaluate("setT(0.8)")
            gambar = Image.open(io.BytesIO(pg.screenshot())).convert("RGB")
            potongan[nama] = gambar.crop(kotak)
        br.close()
    html.unlink(missing_ok=True)

    # Susun lembar 1500x1000: utama di kiri; tiga tampilan di kanan atas; tiga ekspresi di kanan bawah.
    lembar = Image.new("RGB", (1500, 1000), LATAR)

    def tempel(nama: str, kotak: tuple[int, int, int, int]) -> None:
        kiri, atas, kanan, bawah = kotak
        gbr = potongan[nama]
        skala = min((kanan - kiri) / gbr.width, (bawah - atas) / gbr.height)
        gbr = gbr.resize((int(gbr.width * skala), int(gbr.height * skala)), Image.LANCZOS)
        lembar.paste(gbr, (kiri + (kanan - kiri - gbr.width) // 2, atas + (bawah - atas - gbr.height) // 2))

    tempel("utama", (20, 20, 700, 980))
    for i, nama in enumerate(("depan", "samping", "belakang")):
        tempel(nama, (700 + i * 270, 40, 960 + i * 270, 520))
    for i, nama in enumerate(("senang", "kaget", "sedih")):
        tempel(nama, (710 + i * 270, 580, 950 + i * 270, 820))
    ImageDraw.Draw(lembar).text((710, 960), "NewMotion - lembar tokoh anak berpeci (renderer vektor)", fill="#35503a")
    lembar.save(keluar)
    print(keluar)
    return 0


if __name__ == "__main__":
    sys.exit(main(Path(sys.argv[1] if len(sys.argv) > 1 else AKAR / "hasil_lembar_tokoh_anak.png")))
