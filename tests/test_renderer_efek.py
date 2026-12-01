"""Kontrak kepemilikan efek visual, transisi, dan urutan pemuatan renderer."""
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
PAPAN = AKAR / "newmotion" / "renderer" / "runtime"
SUMBER = (PAPAN / "cerita.js").read_text(encoding="utf-8")
PANGGUNG = (AKAR / "newmotion" / "renderer" / "komposisi" / "cerita_panggung.js").read_text(encoding="utf-8")
EFEK = (AKAR / "newmotion" / "renderer" / "efek" / "cerita_efek.js").read_text(encoding="utf-8")
KAMERA = (AKAR / "newmotion" / "renderer" / "kamera" / "cerita_kamera.js").read_text(encoding="utf-8")
LATAR = (AKAR / "newmotion" / "renderer" / "latar" / "cerita_latar.js").read_text(encoding="utf-8")
PEMBENTUK = (AKAR / "newmotion" / "pipeline" / "html" / "pembentuk.py").read_text(encoding="utf-8")


def test_semua_renderer_efek_umum_dimiliki_modul_efek():
    for simbol in (
        "function retak(",
        "function lidah(",
        "function resap(",
        "function naungan(",
        "function lapisanTanah(",
        "function hujan(",
        "function kilat(",
        "function glitch(",
        "function bayanganTokoh(",
        "function cahaya(",
        "function definisiFilter(",
        "function masukTokoh(",
    ):
        assert simbol in EFEK
        assert simbol not in SUMBER
        assert simbol not in PANGGUNG


def test_efek_latar_yang_sudah_dimodulkan_tidak_diduplikasi():
    assert "function kamera(" not in EFEK
    assert "function kamera(" in KAMERA
    for nama in ("debu", "panas", "kerumunan"):
        assert f"function {nama}(" in LATAR
        assert f"function {nama}(" not in EFEK


def test_renderer_efek_dimuat_dan_disiapkan_sebelum_renderer_benda():
    assert (
        PEMBENTUK.index("cerita_teks.js")
        < PEMBENTUK.index("cerita_efek.js")
        < PEMBENTUK.index("cerita_kamera.js")
        < PEMBENTUK.index("cerita_panggung.js")
        < PEMBENTUK.index("cerita.js")
    )
    assert not (PAPAN / "cerita_efek.js").exists()
    assert PANGGUNG.index("const rendererEfek = window.buatRendererEfek") < PANGGUNG.index(
        "const benda = window.buatRendererBenda"
    )


def test_seed_waktu_dan_parameter_efek_tetap_dipertahankan():
    for nilai in (
        "rng(21)",
        "rng(8)",
        "rng(31)",
        "rng(77)",
        "rng(Math.floor(t * 30) * 13 + 7)",
        "tl / 0.18",
        "tl / 0.3",
    ):
        assert nilai in EFEK


def test_transisi_tokoh_kilat_glitch_dan_serah_terima_tetap_terhubung():
    assert "b.masuk" in EFEK
    assert "S.glitch" in EFEK and "C.glitch_t" in EFEK
    assert "S.kilat" in EFEK and "C.kilat" in EFEK
    assert "rendererEfek.lidah(" in PANGGUNG
    assert "lidah: rendererEfek.lidah" in PANGGUNG
    assert "rendererEfek.kilat(S, C, tl)" in PANGGUNG
    assert "rendererEfek.glitch(adegan, S, C, t, tl)" in PANGGUNG
    assert "rendererKamera.kamera(S, tl, d)" in PANGGUNG
    assert "rendererEfek.kamera" not in PANGGUNG
    assert "S.kamera.hentak" in KAMERA and "S.kamera.guncang" in KAMERA
    assert "serah_terima" in PANGGUNG


def test_urutan_lapisan_efek_tidak_berubah():
    urutan = (
        "LATAR.panas(",
        "rendererEfek.lapisanTanah(S, tl, d, h)",
        "LATAR.kerumunan(",
        "LATAR.debu(",
        "rendererEfek.hujan(S, t, tl, d)",
    )
    posisi = [PANGGUNG.index(nama) for nama in urutan]
    assert posisi == sorted(posisi)
