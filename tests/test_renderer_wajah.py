"""Kontrak pemilik renderer wajah, lip-sync, dan pakaian."""
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
PAPAN = AKAR / "newmotion" / "renderer" / "tokoh"
SUMBER = (AKAR / "newmotion" / "renderer" / "runtime" / "cerita.js").read_text(encoding="utf-8")
PANGGUNG = (AKAR / "newmotion" / "renderer" / "komposisi" / "cerita_panggung.js").read_text(encoding="utf-8")
WAJAH = (PAPAN / "cerita_wajah.js").read_text(encoding="utf-8")
PEMBENTUK = (AKAR / "newmotion" / "pipeline" / "html" / "pembentuk.py").read_text(encoding="utf-8")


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
        assert simbol not in PANGGUNG


def test_pakaian_dimiliki_modul_wajah():
    assert "function bajuDetail(" in WAJAH
    assert "function siapkanPakaian(" in WAJAH
    assert "function bajuDetail(" not in SUMBER
    assert "function bajuDetail(" not in PANGGUNG
    assert 'M -4 ${-414 + nafas} L 34 ${-414 + nafas}' in WAJAH
    assert 'M -4 ${-414 + nafas} L 34 ${-414 + nafas}' not in SUMBER
    assert 'M -4 ${-414 + nafas} L 34 ${-414 + nafas}' not in PANGGUNG
    assert "rendererWajah.siapkanPakaian(" in PANGGUNG


def test_renderer_wajah_dimuat_sebelum_renderer_adegan():
    latar = PEMBENTUK.index('cerita_latar.js')
    benda = PEMBENTUK.index('cerita_benda.js')
    kait = PEMBENTUK.index('cerita_kait.js')
    pose = PEMBENTUK.index('cerita_pose.js')
    wajah = PEMBENTUK.index('cerita_wajah.js')
    teks = PEMBENTUK.index('cerita_teks.js')
    efek = PEMBENTUK.index('cerita_efek.js')
    panggung = PEMBENTUK.index('cerita_panggung.js')
    cerita = PEMBENTUK.index('cerita.js')
    assert latar < benda < kait < pose < wajah < teks < efek < panggung < cerita


def test_renderer_adegan_menggunakan_pemilik_wajah():
    assert "rendererWajah.gambarKepala(" in PANGGUNG
    assert "KL, gaya, belakang" in PANGGUNG
    assert "KL, gaya, belakang" in WAJAH
    assert "mukaHidup(b, {" in WAJAH
    assert "simbolH(b.simbol, ta)" in WAJAH
