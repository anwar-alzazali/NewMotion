"""Kontrak cakupan frame acuan untuk seluruh keluarga kemampuan renderer."""

from __future__ import annotations

import json
import re
import shutil
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]

from newmotion.application.katalog_renderer import katalog  # noqa: E402
from newmotion.renderer.tokoh.karakter.gerak import GERAK_BERULANG, GERAK_STATIS  # noqa: E402
from newmotion.renderer.objek.lembar_semua_benda import main as buat_lembar_benda  # noqa: E402
DIREKTORI = AKAR / "tests" / "data" / "frame_acuan"
MANIFEST = json.loads((DIREKTORI / "manifest.json").read_text(encoding="utf-8"))
KASUS = json.loads((DIREKTORI / "kasus.json").read_text(encoding="utf-8"))["kasus"]
SUMBER = (AKAR / "newmotion" / "renderer" / "runtime" / "cerita.js").read_text(encoding="utf-8")
SUMBER_PANGGUNG = (AKAR / "newmotion" / "renderer" / "komposisi" / "cerita_panggung.js").read_text(
    encoding="utf-8"
)
SUMBER_POSE = (AKAR / "newmotion" / "renderer" / "tokoh" / "cerita_pose.js").read_text(encoding="utf-8")
SUMBER_BENDA = (AKAR / "newmotion" / "renderer" / "objek" / "cerita_benda.js").read_text(encoding="utf-8")
KATALOG_BENDA_SEBELUM = json.loads((AKAR / "tests" / "data" / "katalog_benda_sebelum_tugas_17.json").read_text(encoding="utf-8"))
SUMBER_LATAR = (AKAR / "newmotion" / "renderer" / "latar" / "cerita_latar.js").read_text(encoding="utf-8")
SUMBER_TEKS = (AKAR / "newmotion" / "renderer" / "teks" / "cerita_teks.js").read_text(encoding="utf-8")
SUMBER_EFEK = (AKAR / "newmotion" / "renderer" / "efek" / "cerita_efek.js").read_text(
    encoding="utf-8"
)
SUMBER_KAMERA = (AKAR / "newmotion" / "renderer" / "kamera" / "cerita_kamera.js").read_text(
    encoding="utf-8"
)


def _blok(mulai: str, akhir: str) -> str:
    a = SUMBER_PANGGUNG.index(mulai)
    b = SUMBER_PANGGUNG.index(akhir, a + len(mulai))
    return SUMBER_PANGGUNG[a:b]


def _kunci_objek(teks: str) -> set[str]:
    cocok = re.findall(r"^(\s+)([a-zA-Z_][\w]*)\s*:", teks, re.MULTILINE)
    if not cocok:
        return set()
    indent = min(len(spasi) for spasi, _ in cocok)
    return {nama for spasi, nama in cocok if len(spasi) == indent}


def _cabang(teks: str) -> set[str]:
    return set(
        re.findall(
            r'(?:if|else if)\s*\(\s*j\s*===\s*"([^"]+)"',
            teks,
        )
    )


def test_inventaris_benda_mencakup_semua_jenis_dan_parameter_renderer():
    aktual = katalog()
    # Snapshot ini adalah baseline historis sebelum Tugas 17; jangan
    # memperluas atau menimpanya ketika komponen baru ditambahkan.
    assert {nama: aktual[nama] for nama in KATALOG_BENDA_SEBELUM} == KATALOG_BENDA_SEBELUM
    assert set(aktual) - set(KATALOG_BENDA_SEBELUM) == {"mosasaurus"}
    assert "function benda(o, t, d)" in SUMBER_BENDA
    assert "function benda(o, t, d)" not in SUMBER
    assert "function benda(o, t, d)" not in SUMBER_PANGGUNG
    tercatat = {item["nama"]: item for item in MANIFEST["kategori"]["benda"]}

    # Manifest frame acuan tetap merekam baseline historis; komponen baru
    # memiliki kontrak terpisah di tests/test_renderer_mosasaurus.py.
    assert set(tercatat) == set(KATALOG_BENDA_SEBELUM)
    assert len(KATALOG_BENDA_SEBELUM) == 142
    for nama, info in KATALOG_BENDA_SEBELUM.items():
        assert tercatat[nama]["parameter"] == sorted(info["parameter"])
        assert tercatat[nama]["parameter_animasi"] == sorted(info["animasi"])
        assert set(tercatat[nama]["parameter_animasi"]) <= set(tercatat[nama]["parameter"])


def test_inventaris_latar_tanah_dan_ruang_lengkap():
    sumber_latar = SUMBER_LATAR
    palet = sumber_latar[sumber_latar.index("const PALET = {"):sumber_latar.index("};", sumber_latar.index("const PALET = {")) + 2]
    ruang = sumber_latar[sumber_latar.index("function ruang(R, t)"):sumber_latar.index("function kerumunan(")]
    tanah = sumber_latar[sumber_latar.index("function tanah(h, p, jenis)"):sumber_latar.index("function ruang(R, t)")]

    assert set(MANIFEST["kategori"]["latar"]) == _kunci_objek(palet)
    assert set(MANIFEST["kategori"]["ruang"]) == _cabang(ruang)
    assert set(MANIFEST["kategori"]["tanah"]) == {"garis"} | _cabang(tanah)
    assert set(MANIFEST["kategori"]["variasi_latar"]) == {"langit.terang", "langit.gelap", "malam.siang", "malam.gelap", "matahari", "latar_gambar", "latar_gambar.redup", "gaya.cerah"}
    assert all(k in SUMBER_PANGGUNG for k in ("S.langit", "S.malam", "S.matahari", "S.latar_gambar", "S.redup", "CERAH"))
    assert "C.cerah" in SUMBER


def test_inventaris_pose_dan_gerak_lengkap():
    a = SUMBER_POSE.index("const POSE = {")
    pose = SUMBER_POSE[a:SUMBER_POSE.index("function poseGerak(", a)]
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
        "label": "function labelAdegan(label)",
    }
    assert {item["id"] for item in teks} == set(fungsi_teks)
    for item in teks:
        assert fungsi_teks[item["id"]] in SUMBER_TEKS

    for nama in MANIFEST["kategori"]["efek"]:
        if nama in {"debu", "panas", "kerumunan"}:
            assert f"function {nama}(" in SUMBER_LATAR
        elif nama.startswith("kamera."):
            assert "function kamera(S, tl, d)" in SUMBER_KAMERA
            assert f"S.kamera.{nama.split('.', 1)[1]}" in SUMBER_KAMERA
        else:
            assert f"function {nama}(" in SUMBER_EFEK
    assert set(MANIFEST["kategori"]["transisi"]) == {"kartu_dalil.jatuh", "kartu_dalil.geser", "kartu_dalil.geserkanan", "kartu_dalil.zoom", "tokoh_masuk.kiri", "tokoh_masuk.kanan", "tokoh_masuk.pop", "tokoh_masuk.bawah", "adegan_glitch.shot", "adegan_glitch.global", "adegan_glitch.timestamp", "potong.kilat", "serah_terima"}
    assert all(f'"{gaya}"' in SUMBER_BENDA for gaya in ("jatuh", "geser", "geserkanan", "zoom"))
    assert "b.masuk" in SUMBER_EFEK
    assert "S.glitch" in SUMBER_EFEK and "C.glitch_t" in SUMBER_EFEK
    assert "function kilat(" in SUMBER_EFEK
    assert "serah_terima" in SUMBER_PANGGUNG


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
        assert kasus["sumber_spek"] == "tests/test_frame_acuan.py"
        assert kasus["resolusi"] == [1080, 1920]
        assert kasus["waktu_detik"] and all(t >= 0 for t in kasus["waktu_detik"])


def test_kasus_mencakup_semua_kemampuan_terdaftar():
    per_kategori = {}
    for item in KASUS:
        identitas = (
            f"{item['kemampuan']}:{item['parameter']}"
            if item["kategori"] == "parameter_benda"
            else item["kemampuan"]
        )
        per_kategori.setdefault(item["kategori"], set()).add(identitas)

    assert per_kategori["benda"] == {item["nama"] for item in MANIFEST["kategori"]["benda"]}
    assert per_kategori["parameter_benda"] == {f"{item['nama']}:{p}" for item in MANIFEST["kategori"]["benda"] for p in item["parameter"]}
    assert per_kategori["gerak_transisi"] == {"jadwal_transisi_semua_aksi"}
    assert per_kategori["latar"] == set(MANIFEST["kategori"]["latar"])
    assert per_kategori["variasi_latar"] == set(MANIFEST["kategori"]["variasi_latar"])
    assert per_kategori["tanah"] == set(MANIFEST["kategori"]["tanah"])
    assert per_kategori["ruang"] == {
        f"{nama}:{waktu}"
        for nama in MANIFEST["kategori"]["ruang"]
        for waktu in ("siang", "sore", "malam")
    }
    assert per_kategori["pose"] == set(MANIFEST["kategori"]["pose"])
    assert per_kategori["gerak"] == set(MANIFEST["kategori"]["gerak"]["semua"])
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
    from newmotion.pipeline.html.pembentuk import buat_html
    from playwright.sync_api import sync_playwright

    hasil = AKAR / "hasil"
    hasil.mkdir(parents=True, exist_ok=True)
    spek.setdefault("genre", "cerita_umum")
    spek.setdefault("konteks_konten", "umum")
    html = hasil / f"{nama_berkas}.html"
    html.write_text(
        buat_html(spek, str(AKAR / "newmotion" / "data" / "kisah")),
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

    import base64
    svg_latar = '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="#183a62"/><stop offset="1" stop-color="#e8b76a"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#g)"/><circle cx="780" cy="420" r="140" fill="#fff0bd"/></svg>'
    gambar_uji = "data:image/svg+xml;base64," + base64.b64encode(svg_latar.encode("utf-8")).decode("ascii")
    for nama in MANIFEST["kategori"]["variasi_latar"]:
        if nama == "gaya.cerah":
            continue
        data = {
            "langit.terang": {"langit": 1},
            "langit.gelap": {"langit": 0},
            "malam.siang": {"malam": 0},
            "malam.gelap": {"malam": 1},
            "matahari": {"matahari": {"r": 110, "x": 540, "y": 600}},
            "latar_gambar": {"latar_gambar": gambar_uji},
            "latar_gambar.redup": {"latar_gambar": gambar_uji, "redup": 0.65},
        }[nama]
        tambah("variasi_latar:" + nama, data)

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

    def tambah(nama, data, offset=1.5):
        at = len(shot) * 3.0
        shot.append({"at": at, "horizon": 1180, "palet": "pagi", "kamera": {"z": 1, "x": 540, "y": 960}, **data})
        waktu.append(at + offset)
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
            data = {"debu": 180}
        elif nama == "hujan":
            data = {"hujan": 1}
        elif nama == "panas":
            data = {"panas": 1}
        elif nama == "retak":
            data = {"retak": {"p": 1, "x": 540, "y": 1500}}
        elif nama == "resap":
            data = {"resap": {"p": 1, "dalam": 700}}
        elif nama == "naungan":
            data = {"naungan": {"x": 540, "y": 1100, "r": 320, "kuat": 1}}
        elif nama == "kerumunan":
            data = {"kerumunan": {"n": 80, "w": 900, "y0": 4, "y1": 480, "besar": 0.35, "seed": 17, "rim": 0.7}}
        elif nama == "kamera.hentak":
            data = {"kamera": {"z": 1, "x": 540, "y": 960, "hentak": [[0.5, 0.1]]}, "benda": [{"jenis": "buku", "x": 540, "y": 1400, "s": 1}]}
        else:
            data = {"kamera": {"z": 1, "x": 540, "y": 960, "guncang": [[0.5, 18]]}, "benda": [{"jenis": "buku", "x": 540, "y": 1400, "s": 1}]}
        offset = 0.52 if nama in {"kamera.hentak", "kamera.guncang"} else 0.7 if nama in {"debu", "panas"} else 1.5
        tambah("efek:" + nama, data, offset=offset)

    glitch_waktu = []
    for nama in transisi:
        if nama.startswith("kartu_dalil."):
            gaya = nama.split(".", 1)[1]
            tambah("transisi:" + nama, {
                "benda": [{"jenis": "kartu_dalil", "x": 540, "y": 1450, "s": 0.8, "kitab": "UJI", "no": "01", "teks": "Transisi masuk", "masuk": gaya}]
            }, offset=0.3)
        elif nama.startswith("tokoh_masuk."):
            arah = nama.split(".", 1)[1]
            at = len(shot) * 3.0
            tambah("transisi:" + nama, {
                "boneka": [{"x": 540, "y": 1500, "s": 1, "hidup": True, "pose": "berdiri",
                            "masuk": {"dari": arah, "at": 0.1, "lama": 0.5}}]
            }, offset=0.15)
        elif nama == "adegan_glitch.shot":
            tambah("transisi:" + nama, {"glitch": True}, offset=0.05)
        elif nama == "adegan_glitch.global":
            continue
        elif nama == "adegan_glitch.timestamp":
            at = len(shot) * 3.0
            tambah("transisi:" + nama, {}, offset=0.25)
            glitch_waktu.append(at + 0.1)
        elif nama == "potong.kilat":
            tambah("transisi:" + nama, {"kilat": True}, offset=0.05)
        elif nama == "serah_terima":
            tambah("transisi:" + nama, {
                "boneka": [
                    {"x": 360, "y": 1500, "s": 1, "hidup": True, "pose": "berdiri"},
                    {"x": 720, "y": 1500, "s": 1, "hidup": True, "pose": "berdiri"},
                ],
                "serah_terima": {"dari": 0, "ke": 1, "benda": "surat", "at": 0.3, "durasi": 1.2},
            }, offset=0.9)

    cerita = {
        "shot": shot, "tengah": tengah, "dialog": dialog, "urutan": urutan,
        "meteran": meteran, "label": label_panggung,
    }
    if glitch_waktu:
        cerita["glitch_t"] = glitch_waktu
    spek = {
        "latar": "gelap", "musik": False, "stempel": False, "dekor": False,
        "durasi": len(shot) * 3.0, "cerita": cerita,
    }
    tujuan = _render_lembar_kandidat(spek, waktu, label, "frame-acuan-teks-efek")
    assert tujuan.is_file()


def test_render_kandidat_gaya_cerah_global_untuk_bukti_ci():
    """Mode cerah adalah variasi global, sehingga dirender dalam spek terpisah."""
    spek = {
        "latar": "gelap", "musik": False, "stempel": False, "dekor": False,
        "durasi": 2.0,
        "cerita": {
            "cerah": True,
            "shot": [{"at": 0, "horizon": 1180, "tanah": "pasir", "kamera": {"z": 1, "x": 540, "y": 960}}],
        },
    }
    tujuan = _render_lembar_kandidat(spek, [1.0], ["gaya.cerah"], "frame-acuan-gaya-cerah")
    assert tujuan.is_file()


def test_render_kandidat_glitch_global_untuk_bukti_ci():
    """Glitch global diuji terpisah agar tidak menutupi kasus transisi lain."""
    at = 3.0
    spek = {
        "latar": "gelap", "musik": False, "stempel": False, "dekor": False,
        "durasi": 4.0,
        "cerita": {
            "glitch": True,
            "shot": [{
                "at": at, "palet": "pagi", "tanah": "garis",
                "kamera": {"z": 1, "x": 540, "y": 960},
                "benda": [{"jenis": "buku", "x": 540, "y": 1450, "s": 0.8}],
            }],
        },
    }
    tujuan = _render_lembar_kandidat(
        spek, [at + 0.05], ["adegan_glitch.global"], "frame-acuan-glitch-global"
    )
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


def test_membuat_lembar_visual_semua_parameter_benda():
    """Setiap parameter terdaftar dirender; parameter animasi diambil pada dua waktu."""
    import io

    from PIL import Image, ImageDraw, ImageFont
    from newmotion.pipeline.html.pembentuk import buat_html
    from newmotion.renderer.objek import lembar_semua_benda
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
        "durasi": 3.0 * len(shot), "genre": "cerita_umum", "konteks_konten": "umum",
        "cerita": {"shot": shot},
    }
    html = AKAR / "hasil" / "frame-acuan-parameter.html"
    html.parent.mkdir(parents=True, exist_ok=True)
    html.write_text(buat_html(spek, str(AKAR / "newmotion" / "data" / "kisah")), encoding="utf-8")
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
                try:
                    page.evaluate(f"setT({waktu})")
                except Exception as galat_render:
                    raise AssertionError(f"Parameter {nama} pada {waktu:.1f}s gagal dirender: {galat_render}") from galat_render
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
