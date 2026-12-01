"""Kontrak pipeline produksi mandiri NewMotion tanpa shim lintas-repo."""

from __future__ import annotations

import ast
import subprocess
import sys
from pathlib import Path

from newmotion.pipeline import produksi
from newmotion.pipeline.audio import audio
from newmotion.pipeline.audio import lip_sync
from newmotion.pipeline.berkas import cari
from newmotion.pipeline.frame import render
from newmotion.pipeline.html import pembentuk
from newmotion.pipeline.mp4 import subtitle
from newmotion.pipeline.validasi import SpekDitolak, jaga_spek

AKAR = Path(__file__).resolve().parents[1]


def test_pipeline_memiliki_implementasi_produksi():
    assert Path(produksi.__file__).resolve() == AKAR / "newmotion/pipeline/produksi.py"
    assert produksi.cari is cari
    assert produksi.frasa is subtitle.frasa
    assert produksi.pasang_waktu is subtitle.pasang_waktu
    assert produksi.jaga_spek is jaga_spek
    assert produksi.SpekDitolak is SpekDitolak
    assert produksi.data_tokoh is lip_sync.data_tokoh
    assert produksi.render_cepat is render.render_cepat
    assert produksi.periksa_html is render.periksa_html
    assert produksi.sematkan_gambar is pembentuk.sematkan_gambar
    assert produksi.buat_html.__module__ == "newmotion.pipeline.produksi"


def test_cli_pipeline_menyediakan_semua_opsi():
    sumber = Path(produksi.__file__).read_text(encoding="utf-8")
    pohon = ast.parse(sumber)
    main = next(n for n in pohon.body if isinstance(n, ast.FunctionDef) and n.name == "main")
    opsi = {
        arg.value for node in ast.walk(main)
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute)
        and node.func.attr == "add_argument"
        for arg in node.args if isinstance(arg, ast.Constant) and isinstance(arg.value, str)
    }
    assert {"spec", "-o", "--html", "--pratinjau", "-d", "--tanpa-suara"} <= opsi


def test_audio_final_didelegasikan_dengan_delapan_argumen():
    sumber = Path(produksi.__file__).read_text(encoding="utf-8")
    pohon = ast.parse(sumber)
    main = next(n for n in pohon.body if isinstance(n, ast.FunctionDef) and n.name == "main")
    panggilan = [n for n in ast.walk(main) if isinstance(n, ast.Call)
                 and isinstance(n.func, ast.Name) and n.func.id == "render_audio_final"]
    assert len(panggilan) == 1
    assert len(panggilan[0].args) == 8
    assert callable(audio.render_audio_final)


def test_cli_modul_produksi_menampilkan_bantuan():
    hasil = subprocess.run(
        [sys.executable, "-m", "newmotion.pipeline.produksi", "--help"],
        cwd=AKAR, capture_output=True, text=True, check=True,
    )
    assert "spec" in hasil.stdout
    assert "--pratinjau" in hasil.stdout
    assert "--tanpa-suara" in hasil.stdout


def test_urutan_renderer_dimuat_dari_paket_newmotion():
    sumber = Path(pembentuk.__file__).read_text(encoding="utf-8")
    urutan = (
        "cerita_latar.js", "cerita_benda.js", "cerita_kait.js", "cerita_pose.js",
        "cerita_wajah.js", "cerita_teks.js", "cerita_efek.js", "cerita_panggung.js", "cerita.js",
    )
    posisi = [sumber.index(nama) for nama in urutan]
    assert posisi == sorted(posisi)


def test_modul_pipeline_tidak_menyebut_repo_mesin_video():
    modul = (produksi, audio, render, pembentuk, subtitle, lip_sync)
    for item in modul:
        sumber = Path(item.__file__).read_text(encoding="utf-8")
        assert "mesin-video" not in sumber
        assert "from papan" not in sumber
        assert "import papan" not in sumber


def test_shim_lintas_repo_tidak_tersisa():
    for jalur in (
        "mesin-video/papan_buat.py",
        "mesin-video/papan/audio.py",
        "mesin-video/papan/render.py",
        "mesin-video/papan/subtitle.py",
    ):
        assert not (AKAR / jalur).exists(), jalur
