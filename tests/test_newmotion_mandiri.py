"""Batas kemandirian runtime NewMotion dari direktori mesin-video."""

from __future__ import annotations

import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]


def test_modul_runtime_tidak_mengimpor_atau_membaca_mesin_video():
    pola_impor_lama = re.compile(r"^\\s*(?:from|import)\\s+papan\\b", re.M)
    for ekstensi in ("*.py", "*.js", "*.css"):
        for berkas in (AKAR / "newmotion").rglob(ekstensi):
            sumber = berkas.read_text(encoding="utf-8")
            assert "mesin-video" not in sumber, berkas
            assert not pola_impor_lama.search(sumber), berkas
            assert "papan_suara" not in sumber, berkas
            assert "papan_musik" not in sumber, berkas


def test_shim_lintas_repo_sudah_dihapus():
    lama = (
        "mesin-video/papan_buat.py",
        "mesin-video/papan/audio.py",
        "mesin-video/papan/render.py",
        "mesin-video/papan/subtitle.py",
        "mesin-video/papan/direktur.py",
        "mesin-video/papan/arah_visual.py",
    )
    for nama in lama:
        assert not (AKAR / nama).exists(), nama


def test_seluruh_sumber_renderer_dan_aset_produksi_dimiliki_newmotion():
    wajib = (
        "newmotion/pipeline/produksi.py",
        "newmotion/pipeline/html/pembentuk.py",
        "newmotion/renderer/runtime/cerita.js",
        "newmotion/renderer/komponen_ui/papan.js",
        "newmotion/renderer/komponen_ui/papan.css",
        "newmotion/aset/font/caveat-700.woff2",
        "newmotion/aset/font/amiri-quran-arabic-400-normal.woff2",
        "newmotion/aset/suara/laut_terbelah.mp3",
        "newmotion/audio_manual/mahsyar1_ozhy/narasi.mp3",
        "newmotion/data/kisah/firaun1.json",
    )
    for nama in wajib:
        assert (AKAR / nama).is_file(), nama


def test_cli_pipeline_dapat_dimuat_tanpa_direktori_mesin_video(tmp_path):
    salinan = tmp_path / "newmotion"
    shutil.copytree(AKAR / "newmotion", salinan)
    assert not (tmp_path / "mesin-video").exists()
    env = os.environ.copy()
    env["PYTHONPATH"] = str(tmp_path)
    hasil = subprocess.run(
        [sys.executable, "-m", "newmotion.pipeline.produksi", "--help"],
        cwd=tmp_path,
        env=env,
        capture_output=True,
        text=True,
        check=False,
    )
    assert hasil.returncode == 0, hasil.stderr
    assert "--pratinjau" in hasil.stdout
    assert "--tanpa-suara" in hasil.stdout
