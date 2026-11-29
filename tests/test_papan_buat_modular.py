"""Kontrak pemisahan tanggung jawab CLI pembuat papan."""
from __future__ import annotations

import ast
import importlib
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
MESIN_VIDEO = AKAR / "mesin-video"


def _muat_papan_buat():
    if str(MESIN_VIDEO) not in sys.path:
        sys.path.insert(0, str(MESIN_VIDEO))
    sys.modules.pop("papan_buat", None)
    return importlib.import_module("papan_buat")


def test_papan_buat_hanya_memiliki_cli_dan_api_kompatibilitas():
    sumber = (MESIN_VIDEO / "papan_buat.py").read_text(encoding="utf-8")
    pohon = ast.parse(sumber)
    fungsi = {
        node.name for node in pohon.body
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
    }
    assert fungsi == {"buat_html", "main"}

    utama = next(
        node for node in pohon.body
        if isinstance(node, ast.FunctionDef) and node.name == "main"
    )
    panggilan = [
        node for node in ast.walk(utama)
        if isinstance(node, ast.Call)
        and isinstance(node.func, ast.Name)
        and node.func.id == "render_audio_final"
    ]
    assert len(panggilan) == 1
    assert len(panggilan[0].args) == 8


def test_api_lama_mendelegasikan_ke_modul_pemilik():
    papan_buat = _muat_papan_buat()
    berkas = importlib.import_module("papan.berkas")
    waktu = importlib.import_module("papan.waktu")
    lipsink = importlib.import_module("papan.lipsink")
    audio = importlib.import_module("papan.audio")
    render = importlib.import_module("papan.render")
    validasi = importlib.import_module("papan.validasi")
    html = importlib.import_module("papan.html")

    assert papan_buat.cari is berkas.cari
    assert papan_buat.frasa is waktu.frasa
    assert papan_buat.pasang_waktu is waktu.pasang_waktu
    assert papan_buat.data_tokoh is lipsink.data_tokoh
    assert papan_buat.data_tokoh_tempel is lipsink.data_tokoh_tempel
    assert papan_buat.durasi_audio is audio.durasi_audio
    assert papan_buat.campur_rekaman is audio.campur_rekaman
    assert papan_buat.render_cepat is render.render_cepat
    assert papan_buat.jaga_spek is validasi.jaga_spek
    assert papan_buat.efek_kartu_dalil is html.efek_kartu_dalil
    assert papan_buat.sematkan_gambar is html.sematkan_gambar
    assert papan_buat._buat_html_sudah_dijaga is html._buat_html_sudah_dijaga


def test_pembuat_html_menjalankan_gerbang_sebelum_delegasi(monkeypatch):
    papan_buat = _muat_papan_buat()
    urutan = []
    monkeypatch.setattr(papan_buat, "jaga_spek", lambda spec: urutan.append("jaga"))
    monkeypatch.setattr(
        papan_buat,
        "_buat_html_sudah_dijaga",
        lambda spec, dasar=".": urutan.append("html") or "HTML",
    )

    assert papan_buat.buat_html({"genre": "kisah_islami"}) == "HTML"
    assert urutan == ["jaga", "html"]

def test_cli_menjaga_urutan_gerbang_dan_seluruh_opsi_lama():
    sumber = (MESIN_VIDEO / "papan_buat.py").read_text(encoding="utf-8")
    utama = sumber[sumber.index("def main():"):]
    assert 'ap.add_argument("--html")' in utama
    assert 'ap.add_argument("--pratinjau"' in utama
    assert 'ap.add_argument("-d"' in utama
    assert 'ap.add_argument("--tanpa-suara"' in utama

    posisi = [
        utama.index("pasang_waktu(spec, dasar)"),
        utama.index("efek_kartu_dalil(spec)"),
        utama.index("jaga_spek(spec)"),
        utama.index("sematkan_gambar(spec, dasar)"),
        utama.index("_buat_html_sudah_dijaga(spec, dasar)"),
    ]
    assert posisi == sorted(posisi)


def test_pemilik_audio_menerapkan_efek_rekaman_setelah_mix_final():
    sumber = (MESIN_VIDEO / "papan" / "audio.py").read_text(encoding="utf-8")
    fungsi = sumber[sumber.index("def render_audio_final("):]
    assert 'if spec.get("rekaman") and not tanpa_suara:' in fungsi
    assert 'campur_rekaman(keluaran, spec["rekaman"], dur, dasar' in fungsi
