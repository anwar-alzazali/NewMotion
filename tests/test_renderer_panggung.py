"""Kontrak pemisahan orkestrasi adegan dari bootstrap cerita.js."""
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
PAPAN = AKAR / "newmotion" / "renderer" / "runtime"
BOOTSTRAP = (PAPAN / "cerita.js").read_text(encoding="utf-8")
KOMPOSISI = AKAR / "newmotion" / "renderer" / "komposisi"
KAMERA = AKAR / "newmotion" / "renderer" / "kamera"
PANGGUNG = (KOMPOSISI / "cerita_panggung.js").read_text(encoding="utf-8")
KAIT = (KOMPOSISI / "cerita_kait.js").read_text(encoding="utf-8")
SUMBER_KAMERA = (KAMERA / "cerita_kamera.js").read_text(encoding="utf-8")
PEMBENTUK = (AKAR / "newmotion" / "pipeline" / "html" / "pembentuk.py").read_text(encoding="utf-8")


def test_cerita_js_hanya_bootstrap_dan_primitif_bersama():
    assert len(BOOTSTRAP.splitlines()) < 40
    assert "window.buatRendererPanggung({" in BOOTSTRAP
    assert "function v(" in BOOTSTRAP
    assert "const campur =" in BOOTSTRAP
    for simbol in (
        "const SH =",
        "const rendererTeks =",
        "const rendererEfek =",
        "const benda = window.buatRendererBenda",
        "function boneka(",
        "function gambar(",
        "function gambarBendaSerah(",
        "lapis.innerHTML",
        "window.setT =",
    ):
        assert simbol not in BOOTSTRAP


def test_modul_panggung_memiliki_orkestrasi_dan_keluaran_svg():
    for simbol in (
        "window.buatRendererPanggung = function",
        "rendererKamera.kamera(S, tl, d)",
        "function gambarBendaSerah(",
        "function boneka(",
        "function gambar(",
        "serah_terima",
        "lapis.innerHTML = `<svg",
        "window.__catatBoneka",
        "window.__catatSerahTerima",
        "window.setT = (t) => { lama(t); gambar(t); }",
        "window.setT(0)",
    ):
        assert simbol in PANGGUNG


def test_renderer_disiapkan_di_panggung_dalam_urutan_ketergantungan():
    urutan = (
        "window.buatRendererLatar(",
        "window.buatRendererTeks(",
        "window.buatRendererEfek(",
        "window.buatRendererKamera(",
        "window.buatRendererBenda(",
        "window.buatRendererKait(",
        "window.buatRendererWajah(",
        "window.buatRendererPose(",
    )
    posisi = [PANGGUNG.index(simbol) for simbol in urutan]
    assert posisi == sorted(posisi)
    assert (
        PANGGUNG.index("const rendererWajah =")
        < PANGGUNG.index("rendererPose = window.buatRendererPose")
    )


def test_html_memuat_panggung_setelah_semua_pemilik_dan_sebelum_bootstrap():
    urutan = (
        "cerita_latar.js",
        "cerita_benda.js",
        "cerita_rig.js",
        "cerita_kait.js",
        "cerita_pose.js",
        "cerita_wajah.js",
        "cerita_teks.js",
        "cerita_efek.js",
        "cerita_kamera.js",
        "cerita_panggung.js",
        "cerita.js",
    )
    posisi = [PEMBENTUK.index(nama) for nama in urutan]
    assert posisi == sorted(posisi)


def test_runtime_rig_menjadi_sumber_ik_dan_lapisan_opt_in():
    rig = (AKAR / "newmotion" / "renderer" / "tokoh" / "cerita_rig.js").read_text(encoding="utf-8")
    pose = (AKAR / "newmotion" / "renderer" / "tokoh" / "cerita_pose.js").read_text(encoding="utf-8")
    panggung = PANGGUNG
    assert "window.buatRendererRig" in rig
    assert "function selesaikanDuaRuas(" in rig
    assert "function ik2(" in rig
    assert "function jalurMelaluiSendi(" in rig
    assert "const { ik2 } = rig;" in KAIT
    assert "function ik2(" not in KAIT
    assert "rendererRig.jalurMelaluiSendi(S, E, H" in pose
    assert "rendererRig.urutkanLapisan(bagian)" in pose
    assert "const rendererRig = window.buatRendererRig({ clamp });" in panggung
    assert "rig: rendererRig" in panggung


def test_pembaca_sumber_menggunakan_modul_panggung_baru():
    katalog = (AKAR / "newmotion" / "domain" / "katalog_renderer.py").read_text(
        encoding="utf-8"
    )
    kemampuan = (AKAR / "newmotion" / "domain" / "kemampuan_tokoh.py").read_text(
        encoding="utf-8"
    )
    validasi = (AKAR / "newmotion" / "application" / "validasi_papan_manual.py").read_text(
        encoding="utf-8"
    )
    katalog_karakter = (
        AKAR / "newmotion" / "renderer" / "tokoh" / "karakter" / "katalog.py"
    ).read_text(encoding="utf-8")
    katalog_aplikasi = (AKAR / "newmotion" / "application" / "katalog_renderer.py").read_text(
        encoding="utf-8"
    )
    assert "CERITA_PANGGUNG_JS" in katalog
    assert "CERITA_PANGGUNG_JS" in kemampuan
    assert "CERITA_PANGGUNG_JS.read_text" in validasi
    assert "CERITA_PANGGUNG_JS" in katalog_karakter
    assert "CERITA_PANGGUNG_JS" in katalog_aplikasi
    assert "CERITA_KAMERA_JS" in katalog
    assert "CERITA_KAMERA_JS" in validasi
    assert "function kamera(S, tl, d)" in SUMBER_KAMERA
