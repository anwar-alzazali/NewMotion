"""Buktikan pipeline menghasilkan MP4 dari paket NewMotion tanpa direktori mesin-video."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]


def test_pipeline_menghasilkan_mp4_tanpa_mesin_video(tmp_path):
    """Salin hanya paket runtime NewMotion ke lingkungan yang tidak memiliki mesin-video."""
    lingkungan = tmp_path / "lingkungan"
    lingkungan.mkdir()
    shutil.copytree(AKAR / "newmotion", lingkungan / "newmotion")
    assert not (lingkungan / "mesin-video").exists()

    spek = {
        "latar": "gelap",
        "musik": False,
        "stempel": False,
        "dekor": False,
        "durasi": 1.2,
        "cerita": {
            "shot": [
                {
                    "at": 0,
                    "horizon": 1900,
                    "palet": "pagi",
                    "debu": 0,
                    "langit": 0,
                    "kamera": {"z": 1, "x": 540, "y": 960},
                }
            ]
        },
    }
    berkas_spek = lingkungan / "uji_mandiri.json"
    berkas_spek.write_text(json.dumps(spek, ensure_ascii=False), encoding="utf-8")
    keluaran = lingkungan / "uji_mandiri.mp4"

    env = os.environ.copy()
    env["PYTHONPATH"] = str(lingkungan)
    hasil = subprocess.run(
        [
            sys.executable,
            "-m",
            "newmotion.pipeline.produksi",
            str(berkas_spek),
            "-o",
            str(keluaran),
            "--tanpa-suara",
        ],
        cwd=lingkungan,
        env=env,
        capture_output=True,
        text=True,
        timeout=180,
    )
    assert hasil.returncode == 0, hasil.stdout + "\n" + hasil.stderr
    assert keluaran.is_file() and keluaran.stat().st_size > 1000

    probe = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-show_entries",
            "stream=codec_type,width,height,r_frame_rate",
            "-show_entries",
            "format=duration",
            "-of",
            "json",
            str(keluaran),
        ],
        capture_output=True,
        text=True,
        check=True,
    )
    metadata = json.loads(probe.stdout)
    video = metadata["streams"][0]
    assert video["codec_type"] == "video"
    assert (video["width"], video["height"]) == (1080, 1920)
    assert video["r_frame_rate"] == "30/1"
    assert float(metadata["format"]["duration"]) >= 1.0
