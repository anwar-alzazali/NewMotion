"""Integrasi nyata pose target_anchor -> panggung -> IK -> ujung tangan."""

from __future__ import annotations

import json
import math
from pathlib import Path


def test_target_anchor_lintas_aset_mencapai_tangan_dan_menghasilkan_bukti():
    from newmotion.pipeline.html.pembentuk import buat_html
    from playwright.sync_api import sync_playwright

    akar = Path(__file__).resolve().parents[1]
    hasil = akar / "hasil" / "uji_tokoh"
    hasil.mkdir(parents=True, exist_ok=True)
    # Target berada 48,4 px dari bahu kanan lokal (62,-360), masih di dalam
    # jangkauan dua ruas lengan 85+80 px. Transformasi aset sengaja identitas.
    target_lokal = [100, -330]
    aset = {
        "jenis": "setir", "id": "setir-uji-26e", "x": 540, "y": 1500, "s": 1,
        "anchor_data": [{
            "id": "pegangan-uji", "peran": "pegangan", "posisi": target_lokal,
            "orientasi": 0, "tag": ["aset.pegangan"],
            "kompatibel_dengan": ["tokoh.tangan"],
            "aturan_koneksi": [{
                "peran_tujuan": "tangan", "jarak_maks": 10,
                "selisih_orientasi_maks": 60,
            }],
        }],
    }
    tokoh = {
        "id": "tokoh-uji-26e", "x": 540, "y": 1500, "s": 1,
        "hidup": False, "profil": "kanan",
        "pose": {
            "aksi": "berdiri", "target_aset": "setir-uji-26e",
            "target_anchor": "pegangan-uji",
        },
    }
    spek = {
        "genre": "cerita_umum", "konteks_konten": "umum",
        "latar": "gelap", "musik": False, "stempel": False, "dekor": False,
        "durasi": 2,
        "cerita": {"shot": [{
            "at": 0, "horizon": 1990, "palet": "pagi", "debu": 0,
            "kamera": {"z": 1, "x": 540, "y": 960},
            "benda": [aset], "boneka": [tokoh],
        }]},
    }
    html = hasil / "bukti-26e-target-anchor.html"
    html.write_text(buat_html(spek, str(akar / "newmotion" / "data" / "kisah")), encoding="utf-8")
    tujuan_dunia = [aset["x"] + target_lokal[0] * aset["s"], aset["y"] + target_lokal[1] * aset["s"]]
    bukti = hasil / "bukti-26e-target-anchor.png"
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
            galat = []
            page.on("pageerror", lambda error: galat.append(str(error)))
            page.goto("file://" + str(html.resolve()))
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(350)
            page.evaluate("window.__tanganBoneka = {}; window.__catatBoneka = []; setT(0.8)")
            tangan = page.evaluate("window.__tanganBoneka['tokoh-uji-26e']")
            page.screenshot(path=str(bukti), full_page=False)
            browser.close()
        assert not galat, "galat runtime adegan lintas-aset: " + "; ".join(galat)
        assert isinstance(tangan, list) and len(tangan) == 2, f"geometri tangan tidak tercatat: {tangan!r}"
        jarak = math.dist(tangan, tujuan_dunia)
        # 1 px: jauh di bawah ukuran tangan/garis visual; menoleransi hanya galat
        # floating-point, bukan selisih kontak yang terlihat pada resolusi 1080x1920.
        assert jarak <= 1.0, (
            f"ujung tangan tidak mencapai anchor dunia: tangan={tangan}, "
            f"anchor={tujuan_dunia}, jarak={jarak:.4f}px"
        )
        assert bukti.is_file() and bukti.stat().st_size > 0
        (hasil / "bukti-26e-target-anchor.json").write_text(
            json.dumps({
                "status_bukti_visual": "menunggu_persetujuan_pemilik",
                "target_dunia": tujuan_dunia, "ujung_tangan_dunia": tangan,
                "jarak_px": jarak, "toleransi_px": 1.0,
                "alasan_toleransi": "batas 1 px hanya untuk galat numerik; tidak mengakomodasi selisih visual",
                "adegan": "satu tokoh berdiri mencapai anchor pegangan pada aset setir lintas-aset",
            }, ensure_ascii=False, indent=2) + "\\n", encoding="utf-8"
        )
    finally:
        html.unlink(missing_ok=True)
