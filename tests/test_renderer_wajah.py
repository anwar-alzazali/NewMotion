"""Kontrak pemilik renderer wajah, lip-sync, dan pakaian."""
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
PAPAN = AKAR / "mesin-video" / "papan"
SUMBER = (PAPAN / "cerita.js").read_text(encoding="utf-8")
WAJAH = (PAPAN / "cerita_wajah.js").read_text(encoding="utf-8")
PEMBENTUK = (PAPAN / "pembentuk_html.py").read_text(encoding="utf-8")


def test_detail_wajah_dan_lipsync_dimiliki_modul_wajah():
    for simbol in (
        "const WJ = {",
        "function mulutH(",
        "function bentukKata(",
        "function susunUcap(",
        "function mukaHidup(",
        "function simbolH(",
        "function gambarKepala(",
    ):
        assert simbol in WAJAH
        assert simbol not in SUMBER


def test_pakaian_dimiliki_modul_wajah():
    assert "function bajuDetail(" in WAJAH
    assert "function siapkanPakaian(" in WAJAH
    assert "function bajuDetail(" not in SUMBER
    assert 'M -4 ${-414 + nafas} L 34 ${-414 + nafas}' in WAJAH
    assert 'M -4 ${-414 + nafas} L 34 ${-414 + nafas}' not in SUMBER
    assert "rendererWajah.siapkanPakaian(" in SUMBER


def test_renderer_wajah_dimuat_sebelum_renderer_adegan():
    latar = PEMBENTUK.index('cerita_latar.js')
    benda = PEMBENTUK.index('cerita_benda.js')
    kait = PEMBENTUK.index('cerita_kait.js')
    pose = PEMBENTUK.index('cerita_pose.js')
    wajah = PEMBENTUK.index('cerita_wajah.js')
    cerita = PEMBENTUK.index('cerita.js')
    assert latar < benda < kait < pose < wajah < cerita


def test_renderer_adegan_menggunakan_pemilik_wajah():
    assert "rendererWajah.gambarKepala(" in SUMBER
    assert "KL, gaya, belakang" in SUMBER
    assert "KL, gaya, belakang" in WAJAH
    assert "mukaHidup(b, {" in WAJAH
    assert "simbolH(b.simbol, ta)" in WAJAH
