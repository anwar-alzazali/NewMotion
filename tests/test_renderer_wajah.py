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

def test_ekspresi_campuran_mempertahankan_bobot_dan_ekspresi_samping():
    assert 'function dataWajah(wajah)' in WAJAH
    assert 'Object.entries(wajah)' in WAJAH
    assert 'hasil.mr += (e.mr == null ? 1 : e.mr) * w' in WAJAH
    assert 'hasil.pu += (e.pu == null ? 1 : e.pu) * w' in WAJAH
    assert 'function mukaSamping(' in WAJAH
    assert 'k += mukaSamping(b, wajah, mata, kedip, ta, cewek)' in WAJAH


def test_lipsync_samping_memakai_visem_dan_waktu_shot():
    assert 'if (!b._uc) b._uc = susunUcap(b.ucap)' in WAJAH
    assert 'for (const seg of b._uc) if (ta >= seg[0] && ta < seg[1])' in WAJAH
    assert 'mukaSamping(b, wajah, mata, kedip, ta, cewek)' in WAJAH
    assert 'keringat > 0' in WAJAH
    assert 'Math.min(1, keringat)' in WAJAH

def test_render_26f_ekspresi_keringat_dan_visem_semua_sudut():
    import io
    from PIL import Image, ImageChops
    from newmotion.pipeline.html.pembentuk import buat_html
    from playwright.sync_api import sync_playwright

    akar = Path(__file__).resolve().parents[1]
    ekspresi = ("netral", "lelah", "marah", "sedih", "takut",
                {"marah": 0.6, "takut": 0.4})
    bukti = akar / "hasil" / "uji_tokoh" / "26f"
    bukti.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as p:
        browser = p.chromium.launch()
        for gender in ("laki-laki", "perempuan"):
            for profil in (None, "kanan", "kiri"):
                gambar = {}
                for i, wajah in enumerate(ekspresi):
                    boneka = {
                        "id": 26, "x": 540, "y": 1500, "s": 0.9, "hidup": True,
                        "jenis_kelamin": gender, "wajah": wajah, "keringat": 1.2,
                        "ucap": [[0.1, 0.9, "membaca"]],
                    }
                    if profil:
                        boneka["profil"] = profil
                        if gender == "perempuan":
                            boneka.update({"rambut": "kerudung", "kerudung": "#526b8c"})
                    else:
                        boneka["rambut"] = "kerudung" if gender == "perempuan" else "pendek"
                    spec = {
                        "genre": "cerita_umum", "konteks_konten": "umum",
                        "latar": "gelap", "musik": False, "stempel": False,
                        "dekor": False, "durasi": 1.2,
                        "cerita": {"shot": [{
                            "at": 0, "horizon": 1990, "kamera": {"z": 1, "x": 540, "y": 960},
                            "boneka": [boneka],
                        }]},
                    }
                    html = bukti / f"{gender}-{profil or 'depan'}-{i}.html"
                    png = bukti / f"{gender}-{profil or 'depan'}-{i}.png"
                    html.write_text(buat_html(spec, str(akar / "newmotion" / "data" / "kisah")), encoding="utf-8")
                    page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
                    errors = []
                    page.on("pageerror", lambda error: errors.append(str(error)))
                    page.goto("file://" + str(html.resolve()))
                    page.evaluate("document.fonts.ready")
                    page.evaluate("window.setT(0.3)")
                    assert page.locator("[data-keringat]").count() > 0, f"tetes keringat tidak dirender: {gender}/{profil or 'depan'}"
                    page.screenshot(path=str(png), full_page=False)
                    assert not errors, "; ".join(errors)
                    assert png.is_file() and png.stat().st_size > 0
                    gambar[i] = Image.open(png).convert("RGB")
                    page.close()
                    html.unlink(missing_ok=True)
                dasar = gambar[0]
                for i in range(1, len(ekspresi)):
                    beda = ImageChops.difference(dasar, gambar[i]).convert("L")
                    assert beda.getbbox(), (
                        f"ekspresi tidak menghasilkan perubahan visual: {gender}/{profil or 'depan'}/{ekspresi[i]}"
                    )
                # Nilai nol tidak boleh menghasilkan elemen tetes; bukti PNG aktif sudah disimpan di atas.
                boneka["wajah"] = "netral"
                boneka["keringat"] = 0
                spec["cerita"]["shot"][0]["boneka"] = [boneka]
                html.write_text(buat_html(spec, str(akar / "newmotion" / "data" / "kisah")), encoding="utf-8")
                page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
                page.goto("file://" + str(html.resolve()))
                page.evaluate("document.fonts.ready")
                page.evaluate("window.setT(0.3)")
                assert page.locator("[data-keringat]").count() == 0, f"tetes keringat muncul saat nilai nol: {gender}/{profil or 'depan'}"
                page.screenshot(path=str(bukti / f"{gender}-{profil or 'depan'}-tanpa-keringat.png"))
                page.close()
                # Visem harus berubah mengikuti posisi waktu.
                boneka["keringat"] = 1.2
                boneka["ucap"] = [[0.1, 0.9, "membaca"]]
                html.write_text(buat_html(spec, str(akar / "newmotion" / "data" / "kisah")), encoding="utf-8")
                page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
                page.goto("file://" + str(html.resolve()))
                page.evaluate("document.fonts.ready")
                page.evaluate("window.setT(0.2)")
                awal = page.screenshot(path=str(bukti / f"{gender}-{profil or 'depan'}-visem-awal.png"))
                page.evaluate("window.setT(0.7)")
                akhir = page.screenshot(path=str(bukti / f"{gender}-{profil or 'depan'}-visem-akhir.png"))
                assert ImageChops.difference(Image.open(io.BytesIO(awal)).convert("RGB"),
                                             Image.open(io.BytesIO(akhir)).convert("RGB")).convert("L").getbbox()
                page.close()
                for gambar_uji in gambar.values():
                    gambar_uji.close()
        browser.close()

