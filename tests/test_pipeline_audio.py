"""Kontrak pemrosesan audio kanonis di NewMotion."""

from __future__ import annotations

import inspect
from pathlib import Path

from newmotion.pipeline.audio import audio as implementasi
from newmotion.pipeline.audio import campur_rekaman, durasi_audio, efek_kartu_dalil, render_audio_final

AKAR = Path(__file__).resolve().parents[1]


def test_implementasi_audio_dimiliki_paket_pipeline():
    assert Path(implementasi.__file__).resolve() == AKAR / "newmotion/pipeline/audio/audio.py"
    assert not (AKAR / "mesin-video/papan/audio.py").exists()


def test_paket_pipeline_mengekspor_api_audio_lengkap():
    assert campur_rekaman is implementasi.campur_rekaman
    assert durasi_audio is implementasi.durasi_audio
    assert render_audio_final is implementasi.render_audio_final
    assert efek_kartu_dalil is implementasi.efek_kartu_dalil


def test_signature_fungsi_audio_tidak_berubah():
    assert str(inspect.signature(durasi_audio)) == "(f)"
    assert str(inspect.signature(campur_rekaman)) == "(video, daftar, dur, dasar, duck=12, lufs=None)"
    assert str(inspect.signature(render_audio_final)) == "(spec, sfx, dur, suara, dasar, keluaran, tanpa_suara, html)"
    assert str(inspect.signature(efek_kartu_dalil)) == "(spec)"


def test_audio_tidak_mengimpor_paket_lama():
    sumber = Path(implementasi.__file__).read_text(encoding="utf-8")
    assert "from papan" not in sumber
    assert "import papan_suara" not in sumber
    assert "import papan_musik" not in sumber
