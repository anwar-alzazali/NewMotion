"""Kontrak migrasi modul subtitle ke paket pipeline MP4."""

from __future__ import annotations

import inspect
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
MESIN_VIDEO = AKAR / "mesin-video"
sys.path.insert(0, str(MESIN_VIDEO))

from newmotion.pipeline.mp4 import frasa, pasang_waktu  # noqa: E402
from newmotion.pipeline.mp4 import subtitle as implementasi  # noqa: E402
from papan import subtitle as shim_lama  # noqa: E402


def test_implementasi_subtitle_dimiliki_paket_pipeline_mp4():
    assert implementasi.__file__.endswith("newmotion/pipeline/mp4/subtitle.py")
    assert shim_lama.__file__.endswith("mesin-video/papan/subtitle.py")


def test_shim_lama_mengekspor_objek_fungsi_yang_sama():
    assert shim_lama.frasa is implementasi.frasa
    assert shim_lama.pasang_waktu is implementasi.pasang_waktu


def test_paket_mp4_mengekspor_api_subtitle_lengkap():
    assert frasa is implementasi.frasa
    assert pasang_waktu is implementasi.pasang_waktu


def test_signature_fungsi_subtitle_tidak_berubah():
    assert str(inspect.signature(frasa)) == "(kata, maks=4)"
    assert str(inspect.signature(pasang_waktu)) == "(spec, dasar)"


def test_papan_buat_tetap_menggunakan_api_subtitle_kompatibilitas():
    import papan_buat

    assert papan_buat.frasa is frasa
    assert papan_buat.pasang_waktu is pasang_waktu
