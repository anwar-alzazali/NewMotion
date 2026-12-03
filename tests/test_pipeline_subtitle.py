"""Kontrak subtitle kanonis di paket pipeline MP4 NewMotion."""

from __future__ import annotations

import inspect
from pathlib import Path

from newmotion.pipeline.mp4 import frasa, pasang_waktu
from newmotion.pipeline.mp4 import subtitle as implementasi

AKAR = Path(__file__).resolve().parents[1]


def test_implementasi_subtitle_dimiliki_paket_pipeline_mp4():
    assert Path(implementasi.__file__).resolve() == AKAR / "newmotion/pipeline/mp4/subtitle.py"
    assert not (AKAR / "mesin-video/papan/subtitle.py").exists()


def test_paket_mp4_mengekspor_api_subtitle_lengkap():
    assert frasa is implementasi.frasa
    assert pasang_waktu is implementasi.pasang_waktu


def test_signature_fungsi_subtitle_tidak_berubah():
    assert str(inspect.signature(frasa)) == "(kata, maks=4)"
    assert str(inspect.signature(pasang_waktu)) == "(spec, dasar)"


def test_subtitle_tidak_mengimpor_paket_lama():
    sumber = Path(implementasi.__file__).read_text(encoding="utf-8")
    assert "mesin-video" not in sumber
    assert "from papan" not in sumber
