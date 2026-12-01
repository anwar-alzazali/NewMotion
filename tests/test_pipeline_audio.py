"""Kontrak migrasi modul audio ke paket pipeline."""

from __future__ import annotations

import inspect
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
MESIN_VIDEO = AKAR / "mesin-video"
sys.path.insert(0, str(MESIN_VIDEO))

from newmotion.pipeline.audio import (  # noqa: E402
    campur_rekaman,
    durasi_audio,
    efek_kartu_dalil,
    render_audio_final,
)
from newmotion.pipeline.audio import audio as implementasi  # noqa: E402
from papan import audio as shim_lama  # noqa: E402


def test_implementasi_audio_dimiliki_paket_pipeline():
    assert implementasi.__file__.endswith("newmotion/pipeline/audio/audio.py")
    assert shim_lama.__file__.endswith("mesin-video/papan/audio.py")


def test_shim_lama_mengekspor_objek_fungsi_yang_sama():
    for nama in (
        "durasi_audio",
        "campur_rekaman",
        "render_audio_final",
        "efek_kartu_dalil",
    ):
        assert getattr(shim_lama, nama) is getattr(implementasi, nama)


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


def test_papan_buat_tetap_menggunakan_api_audio_kompatibilitas():
    import papan_buat

    assert papan_buat.durasi_audio is durasi_audio
    assert papan_buat.campur_rekaman is campur_rekaman
    assert papan_buat.efek_kartu_dalil is efek_kartu_dalil
