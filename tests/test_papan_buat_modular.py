"""Kontrak migrasi orkestrasi papan_buat tanpa mengubah API/CLI lama."""

from __future__ import annotations

import ast
import subprocess
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
MESIN_VIDEO = AKAR / "mesin-video"
sys.path.insert(0, str(MESIN_VIDEO))

import papan_buat  # noqa: E402
from papan import audio, pembentuk_html, jalur, lip_sync, render, subtitle, validasi  # noqa: E402
from newmotion.pipeline import produksi  # noqa: E402


def test_papan_buat_lama_hanya_shim_ke_pipeline():
    sumber = (MESIN_VIDEO / "papan_buat.py").read_text(encoding="utf-8")
    pohon = ast.parse(sumber)
    fungsi = {
        node.name
        for node in pohon.body
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
    }

    assert not fungsi
    assert len(sumber.splitlines()) < 40
    assert papan_buat.main is produksi.main


def test_pipeline_menjadi_pemilik_implementasi_dan_api_lama_tetap_sama():
    assert Path(produksi.__file__).resolve() == (AKAR / "newmotion/pipeline/produksi.py").resolve()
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
    assert papan_buat.buat_html is produksi.buat_html
    assert papan_buat._buat_html_sudah_dijaga is produksi._buat_html_sudah_dijaga


def test_cli_lama_tetap_menyediakan_semua_opsi():
    sumber = (AKAR / "newmotion/pipeline/produksi.py").read_text(encoding="utf-8")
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


def test_audio_final_tetap_didelegasikan_dengan_delapan_argumen():
    sumber = (AKAR / "newmotion/pipeline/produksi.py").read_text(encoding="utf-8")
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
    sumber = (AKAR / "newmotion/pipeline/produksi.py").read_text(encoding="utf-8")
    utama = sumber[sumber.index("def main():"):]
    assert "periksa_html(html, a.d, a.pratinjau, a.o)" in utama
    assert "sync_playwright" not in utama


def test_entrypoint_lama_masih_menampilkan_bantuan_cli():
    hasil = subprocess.run(
        [sys.executable, str(MESIN_VIDEO / "papan_buat.py"), "--help"],
        cwd=AKAR,
        capture_output=True,
        text=True,
        check=True,
    )
    assert "spec" in hasil.stdout
    assert "--pratinjau" in hasil.stdout
    assert "--tanpa-suara" in hasil.stdout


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
