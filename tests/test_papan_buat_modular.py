"""Kontrak pemisahan pemilik proses papan_buat tanpa mengubah API lama."""

from __future__ import annotations

import ast
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
MESIN_VIDEO = AKAR / "mesin-video"
sys.path.insert(0, str(MESIN_VIDEO))

import papan_buat  # noqa: E402
from papan import audio, pembentuk_html, jalur, lip_sync, render, subtitle, validasi  # noqa: E402


def test_papan_buat_hanya_mengatur_alur_dan_mengekspor_api_kompatibilitas():
    sumber = (MESIN_VIDEO / "papan_buat.py").read_text(encoding="utf-8")
    pohon = ast.parse(sumber)
    fungsi = {
        node.name
        for node in pohon.body
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
    }

    assert fungsi == {"_buat_html_sudah_dijaga", "buat_html", "main"}
    assert len(sumber.splitlines()) < 140


def test_fungsi_lama_dimiliki_modul_tanggung_jawabnya():
    assert papan_buat.cari is jalur.cari
    assert papan_buat.frasa is subtitle.frasa
    assert papan_buat.pasang_waktu is subtitle.pasang_waktu
    assert papan_buat.efek_kartu_dalil is audio.efek_kartu_dalil
    assert papan_buat.jaga_spek is validasi.jaga_spek
    assert papan_buat.SpekDitolak is validasi.SpekDitolak
    assert papan_buat.data_tokoh is lip_sync.data_tokoh
    assert papan_buat.data_tokoh_tempel is lip_sync.data_tokoh_tempel
    assert papan_buat.durasi_audio is audio.durasi_audio
    assert papan_buat.campur_rekaman is audio.campur_rekaman
    assert papan_buat.render_cepat is render.render_cepat
    assert papan_buat.periksa_html is render.periksa_html
    assert papan_buat.sematkan_gambar is pembentuk_html.sematkan_gambar


def test_cli_lama_tetap_menyediakan_semua_opsi():
    sumber = (MESIN_VIDEO / "papan_buat.py").read_text(encoding="utf-8")
    pohon = ast.parse(sumber)
    main = next(
        node for node in pohon.body
        if isinstance(node, ast.FunctionDef) and node.name == "main"
    )
    opsi = {
        arg.value
        for node in ast.walk(main)
        if isinstance(node, ast.Call)
        and isinstance(node.func, ast.Attribute)
        and node.func.attr == "add_argument"
        for arg in node.args
        if isinstance(arg, ast.Constant) and isinstance(arg.value, str)
    }

    assert {"spec", "-o", "--html", "--pratinjau", "-d", "--tanpa-suara"} <= opsi


def test_audio_final_dimiliki_modul_audio_dan_dipanggil_cli():
    sumber = (MESIN_VIDEO / "papan_buat.py").read_text(encoding="utf-8")
    pohon = ast.parse(sumber)
    main = next(
        node for node in pohon.body
        if isinstance(node, ast.FunctionDef) and node.name == "main"
    )
    panggilan = [
        node for node in ast.walk(main)
        if isinstance(node, ast.Call)
        and isinstance(node.func, ast.Name)
        and node.func.id == "render_audio_final"
    ]
    assert len(panggilan) == 1
    assert len(panggilan[0].args) == 8
    assert hasattr(audio, "render_audio_final")


def test_cli_mendelegasikan_pemeriksaan_html_dan_pratinjau_ke_renderer():
    sumber = (MESIN_VIDEO / "papan_buat.py").read_text(encoding="utf-8")
    utama = sumber[sumber.index("def main():"):]
    assert "periksa_html(html, a.d, a.pratinjau, a.o)" in utama
    assert "sync_playwright" not in utama


def test_pembentuk_html_memuat_modul_renderer_berurutan_sebelum_bootstrap():
    sumber = (AKAR / "mesin-video" / "papan" / "pembentuk_html.py").read_text(
        encoding="utf-8"
    )
    urutan = (
        "cerita_latar.js",
        "cerita_benda.js",
        "cerita_kait.js",
        "cerita_pose.js",
        "cerita_wajah.js",
        "cerita_teks.js",
        "cerita_efek.js",
        "cerita_panggung.js",
        "cerita.js",
    )
    posisi = [sumber.index(nama) for nama in urutan]
    assert posisi == sorted(posisi)
