"""Kontrak cakupan frame acuan untuk seluruh keluarga kemampuan renderer."""

from __future__ import annotations

import json
import re
import shutil
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(AKAR / "mesin-video"))
sys.path.insert(0, str(AKAR / "mesin-video" / "papan"))

from newmotion.application.katalog_renderer import katalog  # noqa: E402
from karakter.gerak import GERAK_BERULANG, GERAK_STATIS  # noqa: E402\nfrom lembar_semua_benda import main as buat_lembar_benda  # noqa: E402
DIREKTORI = AKAR / "tests" / "data" / "frame_acuan"
MANIFEST = json.loads((DIREKTORI / "manifest.json").read_text(encoding="utf-8"))
KASUS = json.loads((DIREKTORI / "kasus.json").read_text(encoding="utf-8"))["kasus"]
SUMBER = (AKAR / "mesin-video" / "papan" / "cerita.js").read_text(encoding="utf-8")


def _blok(mulai: str, akhir: str) -> str:
    a = SUMBER.index(mulai)
    b = SUMBER.index(akhir, a + len(mulai))
    return SUMBER[a:b]


def _kunci_objek(teks: str) -> set[str]:
    return set(re.findall(r"^\s{4}([a-zA-Z_][\w]*)\s*:", teks, re.MULTILINE))


def _cabang(teks: str) -> set[str]:
    return set(
        re.findall(
            r'(?:if|else if)\s*\(\s*j\s*===\s*"([^"]+)"',
            teks,
        )
    )


def test_inventaris_benda_mencakup_semua_jenis_dan_parameter_renderer():
    aktual = katalog()
    tercatat = {item["nama"]: item for item in MANIFEST["kategori"]["benda"]}

    assert set(tercatat) == set(aktual)
    assert len(aktual) == 142
    for nama, info in aktual.items():
        assert tercatat[nama]["parameter"] == sorted(info["parameter"])
        assert tercatat[nama]["parameter_animasi"] == sorted(info["animasi"])
        assert set(tercatat[nama]["parameter_animasi"]) <= set(tercatat[nama]["parameter"])


def test_inventaris_latar_tanah_dan_ruang_lengkap():
    palet = _blok("const PALET = {", "};")
    ruang = _blok("function ruang(R, t)", "function kerumunan")
    tanah = _blok("function tanah(h, p, jenis)", "function ruang")

    assert set(MANIFEST["kategori"]["latar"]) == _kunci_objek(palet)
    assert set(MANIFEST["kategori"]["ruang"]) == _cabang(ruang)
    assert set(MANIFEST["kategori"]["tanah"]) == {"garis"} | _cabang(tanah)


def test_inventaris_pose_dan_gerak_lengkap():
    pose = _blok("const POSE = {", "// ---- TOKOH HIDUP")
    pose_renderer = _kunci_objek(pose)
    pose_tercatat = set(MANIFEST["kategori"]["pose"])
    sudut = set(MANIFEST["kategori"]["pose_sudut"])

    assert pose_tercatat == pose_renderer
    assert sudut == {"depan", "tiga_perempat", "samping", "samping_kiri", "belakang"}
    assert set(MANIFEST["kategori"]["gerak"]["statis"]) == set(GERAK_STATIS)
    assert set(MANIFEST["kategori"]["gerak"]["berulang"]) == set(GERAK_BERULANG)
    assert set(MANIFEST["kategori"]["gerak"]["semua"]) == set(GERAK_STATIS | GERAK_BERULANG)


def test_inventaris_teks_efek_dan_transisi_menunjuk_ke_implementasi():
    teks = MANIFEST["kategori"]["teks"]
    fungsi_teks = {
        "teks_biasa": "function teks(list, t)",
        "subtitle": "o.sub",
        "sapuan": "function sapuan(o, t)",
        "neon": "function neon(o, t)",
        "kata_per_kata": "function tengah(L, t)",
        "dialog_gelembung": "function gelembung(D, t)",
        "urutan_kata": "function urutan(U, t)",
        "meteran_label": "function meteran(M, t)",
        "label": "C.label",
    }
    assert {item["id"] for item in teks} == set(fungsi_teks)
    for item in teks:
        assert fungsi_teks[item["id"]] in SUMBER

    for nama in MANIFEST["kategori"]["efek"]:
        if nama.startswith("kamera."):
            assert nama.split(".", 1)[1] in SUMBER
        else:
            assert f"function {nama}(" in SUMBER
    assert set(MANIFEST["kategori"]["transisi"]) == {"jatuh"}
    assert re.search(r'masuk\s*:\s*["\']jatuh["\']', SUMBER)


def test_setiap_kasus_memiliki_sumber_waktu_resolusi_kategori_dan_identitas():
    ids = [item["id"] for item in KASUS]
    assert len(ids) == len(set(ids))
    assert len(KASUS) == len(MANIFEST["kasus"])

    by_id = {item["id"]: item for item in KASUS}
    for kasus in MANIFEST["kasus"]:
        data = by_id[kasus["id"]]
        assert data["kategori"] == kasus["kategori"]
        assert data["kemampuan"] == kasus["kemampuan"]
        if kasus["kategori"] == "parameter_benda":
            assert data["parameter"] == kasus["parameter"]
            assert data["nilai_uji"] == kasus["nilai_uji"]
        if kasus["kategori"] == "gerak_transisi":
            assert data["jadwal_gerak"] == kasus["jadwal_gerak"]
        assert data["manifest"] == "tests/data/frame_acuan/manifest.json"
        assert data["resolusi"] == [1080, 1920]
        assert data["waktu_detik"] == kasus["waktu_detik"]
        assert kasus["sumber_spek"] == "tests/data/frame_acuan/kasus.json"
        assert kasus["resolusi"] == [1080, 1920]
        assert kasus["waktu_detik"] and all(t >= 0 for t in kasus["waktu_detik"])


def test_kasus_mencakup_semua_kemampuan_terdaftar():
    per_kategori = {}
    for item in KASUS:
        per_kategori.setdefault(item["kategori"], set()).add(item["kemampuan"])

    assert per_kategori["benda"] == {item["nama"] for item in MANIFEST["kategori"]["benda"]}
    assert per_kategori["parameter_benda"] == {f"{item[\"nama\"]}:{p}" for item in MANIFEST["kategori"]["benda"] for p in item["parameter"]}
    assert per_kategori["gerak_transisi"] == {"jadwal_transisi_semua_aksi"}
    assert per_kategori["latar"] == set(MANIFEST["kategori"]["latar"])
    assert per_kategori["tanah"] == set(MANIFEST["kategori"]["tanah"])
    assert per_kategori["ruang"] == {
        f"{nama}:{waktu}"
        for nama in MANIFEST["kategori"]["ruang"]
        for waktu in ("siang", "sore", "malam")
    }
    assert per_kategori["pose"] == set(MANIFEST["kategori"]["pose"])
    assert per_kategori["gerak"] == set(MANIFEST["kategori"]["gerak"]["semua"])\n    assert per_kategori["gerak_transisi"] == {"jadwal_transisi_semua_aksi"}
    assert per_kategori["teks"] == {item["id"] for item in MANIFEST["kategori"]["teks"]}
    assert per_kategori["efek"] == set(MANIFEST["kategori"]["efek"])
    assert per_kategori["transisi"] == set(MANIFEST["kategori"]["transisi"])

    pasangan_pose = {
        (item["kemampuan"], item["sudut"])
        for item in MANIFEST["kasus"]
        if item["kategori"] == "pose"
    }
    assert pasangan_pose == {
        (pose, sudut)
        for pose in MANIFEST["kategori"]["pose"]
        for sudut in MANIFEST["kategori"]["pose_sudut"]
    }
    for item in MANIFEST["kasus"]:
        if item["kategori"] == "gerak":
            assert len(item["waktu_detik"]) >= 3
        if item["kategori"] == "benda":
            benda = next(x for x in MANIFEST["kategori"]["benda"] if x["nama"] == item["kemampuan"])
            assert item["parameter_diuji"] == benda["parameter"]
            assert item["parameter_animasi"] == benda["parameter_animasi"]
        if item["kategori"] == "gerak_transisi":
            assert item["jadwal_gerak"] == MANIFEST["kategori"]["gerak"]["jadwal_transisi"]
            assert set(x[1] for x in item["jadwal_gerak"]) == set(MANIFEST["kategori"]["gerak"]["semua"])
            assert len(item["waktu_detik"]) >= 3 * (len(item["jadwal_gerak"]) - 1)


def test_manifest_menandai_kandidat_dan_tidak_mengklaim_baseline_disetujui():
    assert MANIFEST["status_baseline"] == "kandidat_belum_disetujui_pemilik"
    assert MANIFEST["resolusi_baku"] == [1080, 1920]


def test_render_kandidat_semua_benda_untuk_bukti_ci():
    assert buat_lembar_benda() == 0
    sumber = AKAR / "hasil" / "lembar-semua-benda.png"
    tujuan = AKAR / "hasil" / "uji_tokoh" / "frame-acuan-semua-benda.png"
    assert sumber.is_file()
    tujuan.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(sumber, tujuan)
    assert tujuan.is_file()


def _render_lembar_kandidat(spek, waktu, label, nama_berkas, potong=None, ukuran=(180, 320)):
    import io
    import math

    from PIL import Image, ImageDraw, ImageFont
    from papan_buat import buat_html
    from playwright.sync_api import sync_playwright

    hasil = AKAR / "hasil"
    hasil.mkdir(parents=True, exist_ok=True)
    html = hasil / f"{nama_berkas}.html"
    html.write_text(
        buat_html(spek, str(AKAR / "mesin-video" / "papan"), sudah_dijaga=True),
        encoding="utf-8",
    )
    gambar_kandidat = []
    galat = []
    try:
        with sync_playwright() as p:
            peramban = p.chromium.launch()
            halaman = peramban.new_page(
                viewport={"width": 1080, "height": 1920},
                device_scale_factor=1,
            )
            halaman.on("pageerror", lambda error: galat.append(str(error)))
            halaman.goto("file://" + str(html.resolve()))
            halaman.wait_for_timeout(350)
            for detik in waktu:
                halaman.evaluate(f"setT({detik})")
                opsi = {"clip": potong} if potong else {}
                mentah = halaman.screenshot(**opsi)
                gambar = Image.open(io.BytesIO(mentah)).convert("RGB")
                gambar_kandidat.append(gambar.resize(ukuran))
            peramban.close()
    finally:
        html.unlink(missing_ok=True)

    assert not galat, "; ".join(galat[:8])
    kolom = 6
    lebar_sel, tinggi_sel = ukuran[0] + 12, ukuran[1] + 34
    baris = math.ceil(len(gambar_kandidat) / kolom)
    kanvas = Image.new("RGB", (kolom * lebar_sel, baris * tinggi_sel), "#f3eee5")
    pena = ImageDraw.Draw(kanvas)
    font = ImageFont.load_default()
    for i, gambar in enumerate(gambar_kandidat):
        x, y = (i % kolom) * lebar_sel, (i // kolom) * tinggi_sel
        kanvas.paste(gambar, (x + 6, y + 24))
        pena.text((x + 6, y + 5), str(label[i])[:28], fill="#17130f", font=font)
    tujuan = AKAR / "hasil" / "uji_tokoh" / f"{nama_berkas}.png"
    tujuan.parent.mkdir(parents=True, exist_ok=True)
    kanvas.save(tujuan)
    return tujuan


def test_render_kandidat_semua_latar_tanah_dan_ruang_untuk_bukti_ci():
    palet = MANIFEST["kategori"]["latar"]
    tanah = MANIFEST["kategori"]["tanah"]
    ruang = MANIFEST["kategori"]["ruang"]
    shot = []
    waktu = []
    label = []

    def tambah(nama, data):
        at = len(shot) * 3.0
        shot.append({"at": at, "horizon": 1180, "kamera": {"z": 1, "x": 540, "y": 960}, **data})
        waktu.append(at + 1.5)
        label.append(nama)

    for nama in palet:
        tambah("palet:" + nama, {"palet": nama, "tanah": "garis"})
    for nama in tanah:
        tambah("tanah:" + nama, {"palet": "pagi", "tanah": nama})
    for nama in ruang:
        for waktu_ruang in ("siang", "sore", "malam"):
            tambah("ruang:" + nama + ":" + waktu_ruang, {
                "ruang": {"jenis": nama, "waktu": waktu_ruang}
            })

    spek = {
        "latar": "gelap", "musik": False, "stempel": False, "dekor": False,
        "durasi": len(shot) * 3.0, "cerita": {"shot": shot},
    }
    tujuan = _render_lembar_kandidat(spek, waktu, label, "frame-acuan-latar-ruang")
    assert tujuan.is_file()


def test_render_kandidat_teks_efek_dan_transisi_untuk_bukti_ci():
    teks = MANIFEST["kategori"]["teks"]
    efek = MANIFEST["kategori"]["efek"]
    transisi = MANIFEST["kategori"]["transisi"]
    shot = []
    waktu = []
    label = []
    tengah = []
    dialog = []
    urutan = None
    meteran = []
    label_panggung = "LABEL ACUAN"

    def tambah(nama, data):
        at = len(shot) * 3.0
        shot.append({"at": at, "horizon": 1180, "palet": "pagi", "kamera": {"z": 1, "x": 540, "y": 960}, **data})
        waktu.append(at + 1.5)
        label.append(nama)
        return at

    for item in teks:
        nama = item["id"]
        if nama in {"teks_biasa", "subtitle"}:
            tambah("teks:" + nama, {"teks": [{"teks": "Frame acuan", "sub": "Subtitle uji", "at": 0.2}]})
        elif nama in {"sapuan", "neon"}:
            tambah("teks:" + nama, {"teks": [{
                "gaya": nama, "teks": "CONTOH ACUAN", "sub": "Renderer", "at": 0.2,
                "pita": ["BARIS PITA", "KETERANGAN"], "akun": "@uji",
            }]})
        elif nama == "kata_per_kata":
            at = len(shot) * 3.0
            tengah.append({"t0": at, "t1": at + 2.5, "kata": [[at + 0.2, "Kata"], [at + 1.0, "demi"], [at + 1.8, "kata"]]})
            tambah("teks:" + nama, {})
        elif nama == "dialog_gelembung":
            at = len(shot) * 3.0
            dialog.append({"t0": at, "t1": at + 2.5, "kata": [[at + 0.2, "Dialog"], [at + 1.0, "uji"]], "x": 540, "y": 650, "ekor": [540, 1050], "nama": "Tokoh"})
            tambah("teks:" + nama, {})
        elif nama == "urutan_kata":
            at = len(shot) * 3.0
            urutan = {"at": at, "sampai": at + 2.8, "n": 5, "aktif": [[at, 1], [at + 1.2, 4]], "rahasia": 5}
            tambah("teks:" + nama, {})
        elif nama == "meteran_label":
            at = len(shot) * 3.0
            meteran.append({"at": at, "sampai": at + 2.8, "nilai": [[at, 0.1], [at + 1.2, 0.85]], "label": "Ketinggian"})
            tambah("teks:" + nama, {})
        else:
            tambah("teks:" + nama, {})

    for nama in efek:
        if nama == "debu":
            data = {"debu": 50}
        elif nama == "panas":
            data = {"panas": 1}
        elif nama == "retak":
            data = {"retak": {"buka": [0, 1], "cahaya": 1, "goyang": 1}}
        elif nama == "resap":
            data = {"resap": {"kedalaman": [0.2, 1], "alir": [0, 1]}}
        elif nama == "naungan":
            data = {"naungan": {"luas": [0.2, 1], "kuat": [0.2, 1]}}
        elif nama == "kerumunan":
            data = {"kerumunan": {"n": 40, "seed": 17, "rim": 0.5}}
        elif nama == "kamera.hentak":
            data = {"kamera": {"z": 1, "x": 540, "y": 960, "hentak": [[0.5, 0.1]]}}
        else:
            data = {"kamera": {"z": 1, "x": 540, "y": 960, "guncang": [[0.5, 18]]}}
        tambah("efek:" + nama, data)

    for nama in transisi:
        tambah("transisi:" + nama, {
            "benda": [{"jenis": "buku", "x": 540, "y": 1450, "s": 0.8, "masuk": nama}]
        })

    cerita = {
        "shot": shot, "tengah": tengah, "dialog": dialog, "urutan": urutan,
        "meteran": meteran, "label": label_panggung,
    }
    spek = {
        "latar": "gelap", "musik": False, "stempel": False, "dekor": False,
        "durasi": len(shot) * 3.0, "cerita": cerita,
    }
    tujuan = _render_lembar_kandidat(spek, waktu, label, "frame-acuan-teks-efek")
    assert tujuan.is_file()


def test_render_kandidat_jadwal_transisi_seluruh_gerak_untuk_bukti_ci():
    jadwal = MANIFEST["kategori"]["gerak"]["jadwal_transisi"]
    kasus = next(x for x in MANIFEST["kasus"] if x["kategori"] == "gerak_transisi")
    spek = {
        "latar": "gelap", "musik": False, "stempel": False, "dekor": False,
        "durasi": jadwal[-1][0] + 2.0,
        "cerita": {"shot": [{
            "at": 0, "palet": "pagi", "tanah": "garis",
            "kamera": {"z": 1, "x": 540, "y": 960},
            "boneka": [{"x": 540, "y": 1500, "s": 1, "hidup": True, "pose": jadwal}],
        }]},
    }
    tujuan = _render_lembar_kandidat(
        spek, kasus["waktu_detik"], kasus["waktu_detik"],
        "frame-acuan-transisi-gerak", potong={"x": 300, "y": 800, "width": 480, "height": 900},
        ukuran=(160, 300),
    )
    assert tujuan.is_file()


def test_membuat_lembar_visual_seluruh_benda_untuk_artifak_ci():
    """Hasil kandidat benda 142 jenis, dua waktu per jenis; tidak menimpa baseline."""
    import shutil

    import lembar_semua_benda

    assert lembar_semua_benda.main() == 0
    sumber = AKAR / "hasil" / "lembar-semua-benda.png"
    tujuan = AKAR / "hasil" / "uji_tokoh" / "frame-acuan-semua-benda.png"
    assert sumber.is_file()
    tujuan.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(sumber, tujuan)

    laporan = json.loads((AKAR / "hasil" / "manifest-renderer.json").read_text(encoding="utf-8"))
    assert laporan["jumlah_benda"] == len(MANIFEST["kategori"]["benda"]) == 142
    assert not laporan["galat_javascript"]


def test_membuat_lembar_visual_latar_teks_efek_dan_transisi():
    """Render satu lembar kandidat untuk setiap variasi non-benda yang terdaftar."""
    import io

    from PIL import Image, ImageDraw, ImageFont
    from papan_buat import buat_html
    from playwright.sync_api import sync_playwright

    kasus = [
        item for item in MANIFEST["kasus"]
        if item["kategori"] in {"latar", "tanah", "ruang", "teks", "efek", "transisi"}
    ]
    cerita = {
        "shot": [],
        "tengah": [],
        "dialog": [],
        "label": None,
    }
    for i, item in enumerate(kasus):
        awal = i * 3.0
        shot = {
            "at": awal,
            "horizon": 1180,
            "palet": "pagi",
            "kamera": {"z": 1, "x": 540, "y": 960},
        }
        kategori, nama = item["kategori"], item["kemampuan"]
        if kategori == "latar":
            shot["palet"] = nama
        elif kategori == "tanah":
            shot["tanah"] = nama
        elif kategori == "ruang":
            jenis, waktu = nama.split(":")
            shot["ruang"] = {"jenis": jenis, "waktu": waktu}
        elif kategori == "teks":
            if nama in {"teks_biasa", "subtitle", "sapuan", "neon"}:
                teks = {"at": 0.2, "teks": "Contoh frame acuan", "y": 520, "ukuran": 72}
                if nama == "subtitle":
                    teks["sub"] = "Subtitle uji"
                elif nama in {"sapuan", "neon"}:
                    teks["gaya"] = nama
                shot["teks"] = [teks]
            elif nama == "kata_per_kata":
                cerita["tengah"].append({
                    "t0": awal + 0.2, "t1": awal + 2.6,
                    "kata": [[awal + 0.2, "Contoh"], [awal + 1.0, "kata"], [awal + 1.8, "berjalan"]],
                })
            elif nama == "dialog_gelembung":
                cerita["dialog"].append({
                    "t0": awal + 0.2, "t1": awal + 2.6, "x": 540, "y": 540,
                    "ekor": [540, 760],
                    "kata": [[awal + 0.2, "Dialog"], [awal + 1.0, "uji"]],
                })
            elif nama == "urutan_kata":
                cerita["urutan"] = {"at": awal + 0.1, "sampai": awal + 2.8, "n": 5, "aktif": [[awal + 1.0, 3]]}
            elif nama == "meteran_label":
                cerita["meteran"] = {"at": awal + 0.1, "sampai": awal + 2.8, "nilai": [[awal + 1.0, 0.7]], "label": "Uji"}
            elif nama == "label":
                cerita["label"] = "FRAME ACUAN"
        elif kategori == "efek":
            if nama == "debu":
                shot["debu"] = 40
            elif nama == "panas":
                shot["panas"] = 1
            elif nama == "retak":
                shot["retak"] = {"p": 1, "x": 540, "y": 1500}
            elif nama == "resap":
                shot["resap"] = {"p": 1, "dalam": 700}
            elif nama == "naungan":
                shot["naungan"] = {"kuat": 1, "x": 540, "y": 1100, "r": 260}
            elif nama == "kerumunan":
                shot["kerumunan"] = {"n": 120, "y0": 4, "y1": 260, "besar": 0.2}
            elif nama == "kamera.hentak":
                shot["kamera"]["hentak"] = [[0.6, 0.1]]
            elif nama == "kamera.guncang":
                shot["kamera"]["guncang"] = [[0.6, 18]]
        elif kategori == "transisi":
            shot["benda"] = [{
                "jenis": "kartu_dalil", "x": 540, "y": 800, "s": 1,
                "kitab": "UJI", "no": "01", "teks": "Transisi masuk", "masuk": nama,
            }]
        cerita["shot"].append(shot)

    spek = {
        "latar": "gelap", "musik": False, "stempel": False, "dekor": False,
        "durasi": 3.0 * len(kasus), "cerita": cerita,
    }
    html = AKAR / "hasil" / "frame-acuan-keluarga.html"
    html.parent.mkdir(parents=True, exist_ok=True)
    html.write_text(buat_html(spek, str(AKAR / "mesin-video" / "papan"), sudah_dijaga=True), encoding="utf-8")

    ubin = []
    galat = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page.on("pageerror", lambda error: galat.append(str(error)))
        page.goto("file://" + str(html.resolve()))
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(350)
        for i, item in enumerate(kasus):
            page.evaluate(f"setT({i * 3.0 + 1.5})")
            png = page.screenshot(type="png")
            ubin.append((item["id"], Image.open(io.BytesIO(png)).convert("RGB").resize((270, 480))))
        browser.close()
    html.unlink(missing_ok=True)

    kolom = 4
    lebar_sel, tinggi_sel = 270, 510
    baris = (len(ubin) + kolom - 1) // kolom
    kanvas = Image.new("RGB", (kolom * lebar_sel, baris * tinggi_sel), "#f3eee5")
    gambar = ImageDraw.Draw(kanvas)
    try:
        font = ImageFont.truetype("DejaVuSans.ttf", 12)
    except OSError:
        font = ImageFont.load_default()
    for i, (nama, panel) in enumerate(ubin):
        x, y = (i % kolom) * lebar_sel, (i // kolom) * tinggi_sel
        gambar.text((x + 5, y + 4), nama, fill="#17130f", font=font)
        kanvas.paste(panel, (x, y + 24))

    tujuan = AKAR / "hasil" / "uji_tokoh" / "frame-acuan-keluarga.png"
    tujuan.parent.mkdir(parents=True, exist_ok=True)
    kanvas.save(tujuan)
    assert not galat, "; ".join(galat)
    assert len(ubin) == len(kasus)


def test_membuat_lembar_semua_gerak_dan_jadwal_transisi_multiwaktu():
    """Bukti visual semua nama aksi serta 34 transisi pada jadwal berurutan."""
    import io

    from PIL import Image, ImageDraw, ImageFont
    import uji_tokoh

    tujuan = AKAR / "hasil" / "uji_tokoh"
    tujuan.mkdir(parents=True, exist_ok=True)
    kerja = AKAR / "hasil" / "frame-acuan-gerak"
    kerja.mkdir(parents=True, exist_ok=True)

    gerak = MANIFEST["kategori"]["gerak"]["semua"]
    lebar, tinggi = 1080, 1920
    kolom = 5
    baris = (len(gerak) + kolom - 1) // kolom
    x0, y0 = 100, 260
    jarak_x, jarak_y = 210, 235
    boneka = []
    for i, nama in enumerate(gerak):
        boneka.append({
            **json.loads(json.dumps(uji_tokoh.TOKOH)),
            "id": i,
            "pose": nama,
            "x": x0 + (i % kolom) * jarak_x,
            "y": y0 + (i // kolom) * jarak_y,
            "s": 0.28,
        })
    spek = {
        "latar": "gelap", "musik": False, "stempel": False, "dekor": False,
        "durasi": 3.2,
        "cerita": {"shot": [{
            "at": 0, "horizon": 1990, "palet": "pagi",
            "kamera": {"z": 1, "x": 540, "y": 960},
            "boneka": boneka,
        }]},
    }
    for waktu in (0.6, 1.5, 2.8):
        hasil = uji_tokoh.render(spek, [waktu], kerja, f"gerak-{waktu}", None)
        gambar = Image.open(io.BytesIO(hasil[0][0])).convert("RGB")
        draw = ImageDraw.Draw(gambar)
        try:
            font = ImageFont.truetype("DejaVuSans.ttf", 15)
        except OSError:
            font = ImageFont.load_default()
        for i, nama in enumerate(gerak):
            x, y = x0 + (i % kolom) * jarak_x, y0 + (i // kolom) * jarak_y
            draw.text((x - 85, y + 70), nama, fill="#ffffff", font=font)
        gambar.save(tujuan / f"frame-acuan-gerak-{waktu:.1f}.png")
    assert baris == 7

    jadwal = next(
        item["jadwal_gerak"] for item in MANIFEST["kasus"]
        if item["kategori"] == "gerak_transisi"
    )
    waktu_sampel = [awal + 0.6 for awal, _ in jadwal]
    spek_jadwal = {
        "latar": "gelap", "musik": False, "stempel": False, "dekor": False,
        "durasi": 68,
        "cerita": {"shot": [{
            "at": 0, "horizon": 1990, "palet": "pagi",
            "kamera": {"z": 1, "x": 540, "y": 960},
            "boneka": [{
                **json.loads(json.dumps(uji_tokoh.TOKOH)),
                "id": 0, "pose": jadwal, "x": 540, "y": 1600, "s": 0.8,
            }],
        }]},
    }
    hasil = uji_tokoh.render(spek_jadwal, waktu_sampel, kerja, "jadwal-gerak", None)
    lebar_sel, tinggi_sel = 216, 384
    kolom = 5
    baris = (len(hasil) + kolom - 1) // kolom
    kanvas = Image.new("RGB", (kolom * lebar_sel, baris * (tinggi_sel + 24)), "#f3eee5")
    draw = ImageDraw.Draw(kanvas)
    try:
        font = ImageFont.truetype("DejaVuSans.ttf", 11)
    except OSError:
        font = ImageFont.load_default()
    for i, ((png, _), (_, nama)) in enumerate(zip(hasil, jadwal)):
        x, y = (i % kolom) * lebar_sel, (i // kolom) * (tinggi_sel + 24)
        draw.text((x + 4, y + 3), f"{i + 1}. {nama}", fill="#17130f", font=font)
        panel = Image.open(io.BytesIO(png)).convert("RGB").resize((lebar_sel, tinggi_sel))
        kanvas.paste(panel, (x, y + 24))
    kanvas.save(tujuan / "frame-acuan-jadwal-transisi.png")
    assert len(hasil) == len(jadwal) == 34


def test_membuat_lembar_visual_semua_parameter_benda():
    """Setiap parameter terdaftar dirender; parameter animasi diambil pada dua waktu."""
    import io

    from PIL import Image, ImageDraw, ImageFont
    from papan_buat import buat_html
    import lembar_semua_benda
    from playwright.sync_api import sync_playwright

    ukuran = json.loads(lembar_semua_benda.UKURAN.read_text(encoding="utf-8"))
    kasus = [item for item in MANIFEST["kasus"] if item["kategori"] == "parameter_benda"]
    shot = []
    waktu_sampel = []
    label = []
    for i, item in enumerate(kasus):
        nama, parameter = item["kemampuan"], item["parameter"]
        tambahan = dict(lembar_semua_benda.PROPERTI_UJI.get(nama, {}))
        x, y, skala = lembar_semua_benda.penempatan(ukuran.get(nama))
        nilai = item["nilai_uji"]
        info = next(x for x in MANIFEST["kategori"]["benda"] if x["nama"] == nama)
        if parameter in info["parameter_animasi"]:
            rendah, tinggi = lembar_semua_benda.rentang(nama, parameter)
            nilai = [[0, rendah], [2.4, tinggi]]
        tambahan[parameter] = nilai
        awal = i * 3.0
        shot.append({
            "at": awal, "horizon": 1990, "palet": "pagi", "debu": 0,
            "kamera": {"z": 1, "x": 540, "y": 960},
            "benda": [{"jenis": nama, "x": x, "y": y, "s": skala, **tambahan}],
        })
        waktu_sampel.append((awal + 0.6, awal + 2.8) if parameter in info["parameter_animasi"] else (awal + 1.5,))
        label.append(f"{nama}.{parameter}")

    spek = {
        "latar": "gelap", "musik": False, "stempel": False, "dekor": False,
        "durasi": 3.0 * len(shot), "cerita": {"shot": shot},
    }
    html = AKAR / "hasil" / "frame-acuan-parameter.html"
    html.parent.mkdir(parents=True, exist_ok=True)
    html.write_text(buat_html(spek, str(AKAR / "mesin-video" / "papan"), sudah_dijaga=True), encoding="utf-8")
    hasil = []
    galat = []
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
        page.on("pageerror", lambda error: galat.append(str(error)))
        page.goto("file://" + str(html.resolve()))
        page.evaluate("document.fonts.ready")
        page.wait_for_timeout(350)
        for nama, sampel in zip(label, waktu_sampel):
            for waktu in sampel:
                page.evaluate(f"setT({waktu})")
                jenis = nama.split(".", 1)[0]
                if page.locator(f'g[data-j="{jenis}"]').count() == 0:
                    galat.append(f"{nama}: elemen benda tidak ditemukan")
                png = page.screenshot(clip={"x": 140, "y": 900, "width": 800, "height": 800}, type="png")
                panel = Image.open(io.BytesIO(png)).convert("RGB").resize((156, 156))
                hasil.append((f"{nama} @ {waktu:.1f}s", panel))
        browser.close()
    html.unlink(missing_ok=True)

    per_halaman = 60
    kolom, lebar_sel, tinggi_sel = 4, 360, 196
    folder = AKAR / "hasil" / "uji_tokoh"
    folder.mkdir(parents=True, exist_ok=True)
    try:
        font = ImageFont.truetype("DejaVuSans.ttf", 12)
    except OSError:
        font = ImageFont.load_default()
    for halaman, mulai in enumerate(range(0, len(hasil), per_halaman), 1):
        bagian = hasil[mulai:mulai + per_halaman]
        baris = (len(bagian) + kolom - 1) // kolom
        kanvas = Image.new("RGB", (kolom * lebar_sel, baris * tinggi_sel), "#f3eee5")
        gambar = ImageDraw.Draw(kanvas)
        for i, (nama, panel) in enumerate(bagian):
            x, y = (i % kolom) * lebar_sel, (i // kolom) * tinggi_sel
            gambar.text((x + 8, y + 5), nama, fill="#17130f", font=font)
            kanvas.paste(panel, (x + 8, y + 26))
        kanvas.save(folder / f"frame-acuan-parameter-{halaman:02d}.png")

    assert len(hasil) >= len(kasus)
    assert len(kasus) == 309
    assert not galat, "; ".join(galat[:10])
