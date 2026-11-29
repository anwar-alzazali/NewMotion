"""Kontrak cakupan frame acuan untuk seluruh keluarga kemampuan renderer."""

from __future__ import annotations

import json
import re
import shutil
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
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
