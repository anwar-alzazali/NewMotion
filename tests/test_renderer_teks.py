"""Kontrak kepemilikan renderer teks dan urutan komposisi tipografi."""
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
PAPAN = AKAR / "newmotion" / "renderer" / "runtime"
SUMBER = (PAPAN / "cerita.js").read_text(encoding="utf-8")
PANGGUNG = (AKAR / "newmotion" / "renderer" / "komposisi" / "cerita_panggung.js").read_text(encoding="utf-8")
TEKS = (AKAR / "newmotion" / "renderer" / "teks" / "cerita_teks.js").read_text(encoding="utf-8")
PEMBENTUK = (AKAR / "newmotion" / "pipeline" / "html" / "pembentuk.py").read_text(encoding="utf-8")


def test_semua_renderer_teks_dimiliki_modul_teks():
    assert not (PAPAN / "cerita_teks.js").exists()
    for simbol in (
        "function sapuan(o, t)",
        "function neon(o, t)",
        "function teks(list, t)",
        "function tengah(L, t)",
        "function meteran(M, t)",
        "function urutan(U, t)",
        "function gelembung(D, t)",
        "function labelTokoh(nama)",
        "function labelAdegan(label)",
    ):
        assert simbol in TEKS
        assert simbol not in SUMBER
        assert simbol not in PANGGUNG


def test_renderer_teks_disiapkan_sebelum_renderer_benda():
    assert PANGGUNG.index("const rendererTeks = window.buatRendererTeks") < PANGGUNG.index(
        "const benda = window.buatRendererBenda"
    )


def test_renderer_teks_dimuat_sebelum_renderer_adegan():
    urutan = [
        PEMBENTUK.index('cerita_latar.js'),
        PEMBENTUK.index('cerita_benda.js'),
        PEMBENTUK.index('cerita_kait.js'),
        PEMBENTUK.index('cerita_pose.js'),
        PEMBENTUK.index('cerita_wajah.js'),
        PEMBENTUK.index('cerita_teks.js'),
        PEMBENTUK.index('cerita_efek.js'),
        PEMBENTUK.index('cerita_kamera.js'),
        PEMBENTUK.index('cerita_panggung.js'),
        PEMBENTUK.index('cerita.js'),
    ]
    assert urutan == sorted(urutan)


def test_renderer_adegan_memakai_pemilik_label_tokoh_dan_panggung():
    assert "rendererTeks.labelTokoh(b.nama)" in PANGGUNG
    assert "rendererTeks.labelAdegan(C.label)" in PANGGUNG
    assert "function labelTokoh(" not in SUMBER
    assert "function labelTokoh(" not in PANGGUNG
    assert "function labelAdegan(" not in SUMBER
    assert "function labelAdegan(" not in PANGGUNG


def test_urutan_lapisan_teks_tidak_berubah():
    pemanggilan = (
        "urutan(C.urutan, t)",
        "meteran(M, t)",
        "teks(S.teks, tl)",
        "tengah(C.tengah, t)",
        "gelembung(C.dialog, t)",
    )
    posisi = [PANGGUNG.index(teks) for teks in pemanggilan]
    assert posisi == sorted(posisi)
