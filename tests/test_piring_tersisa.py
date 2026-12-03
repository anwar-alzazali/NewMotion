"""Kontrak gerak dan interaksi papan Piring yang Selalu Tersisa."""

import json
from pathlib import Path


AKAR = Path(__file__).resolve().parents[1]
PAPAN = AKAR / "newmotion" / "data" / "kisah" / "piring_tersisa.json"


def test_perjalanan_tokoh_bergerak_searah_dengan_orientasi_hadap():
    spek = json.loads(PAPAN.read_text(encoding="utf-8"))
    jalan = spek["cerita"]["shot"][2]["boneka"]
    assert spek["hidup"] is True
    for tokoh in jalan:
        assert tokoh["profil"] == "kanan"
        lintasan = tokoh["x"]
        assert lintasan[0][1] < lintasan[-1][1], (
            f"{tokoh['npc']} menghadap kanan tetapi lintasannya bergerak ke kiri"
        )
        assert tokoh["pose"][0] == [0, "jalan"]
        assert tokoh["pose"][-1][1] == "berdiri"


def test_adegan_mengandung_aksi_reaksi_dan_perpindahan_objek():
    spek = json.loads(PAPAN.read_text(encoding="utf-8"))
    shot = spek["cerita"]["shot"]
    ayah, anak = shot[1]["boneka"]
    assert len(ayah["pose"]) >= 3
    assert anak["reaksi"]
    ayah_tua = shot[3]["boneka"][1]
    assert [aksi for _, aksi in ayah_tua["pose"] if isinstance(aksi, str)] == [
        "duduk", "ulurkan", "duduk"
    ]
    serah = shot[3]["serah_terima"][0]
    assert (serah["dari"], serah["ke"], serah["benda"]) == (0, 1, "roti")
    assert serah["at"] > 0 and serah["durasi"] >= 1
    assert shot[4]["boneka"][0]["wajah"][0][1] == "lelah"
    assert shot[4]["boneka"][0]["wajah"][-1][1] == "senang"


def test_pratinjau_tetap_senyap_dan_hook_mudah_dibaca():
    spek = json.loads(PAPAN.read_text(encoding="utf-8"))
    assert not spek.get("suara") and not spek.get("rekaman")
    assert spek["musik"] is False and spek["volume_efek"] == 0
    assert spek["stempel"] is False
    hook = spek["cerita"]["shot"][0]["teks"][0]
    assert hook["at"] == 0
    assert hook["ukuran"] >= 120


def test_serah_terima_menggerakkan_roti_dan_mencapai_tangan_kedua_tokoh(tmp_path):
    from newmotion.pipeline.html.pembentuk import buat_html
    from playwright.sync_api import sync_playwright

    spek = json.loads(PAPAN.read_text(encoding="utf-8"))
    html = tmp_path / "piring-tersisa-serah-terima.html"
    html.write_text(buat_html(spek, str(PAPAN.parent)), encoding="utf-8")
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1080, "height": 1920})
        galat = []
        page.on("pageerror", lambda error: galat.append(str(error)))
        page.goto("file://" + str(html.resolve()))
        page.wait_for_timeout(250)
        page.evaluate("window.__catatSerahTerima = []; setT(19.3)")
        sedang = page.evaluate("window.__catatSerahTerima.at(-1)")
        page.evaluate("window.__catatSerahTerima = []; setT(20.7)")
        selesai = page.evaluate("window.__catatSerahTerima.at(-1)")
        browser.close()

    assert not galat, "; ".join(galat)
    assert sedang["status"] == "berlangsung"
    assert sedang["grafis"] is True
    assert len(sedang["tangan_pemberi"]) == 2
    assert len(sedang["tangan_penerima"]) == 2
    assert selesai["status"] == "selesai"
    assert selesai["pemilik"] == "penerima"
