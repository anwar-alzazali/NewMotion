"""Kontrak integrasi katalog karakter ke kemampuan sutradara."""
from __future__ import annotations

import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(AKAR / "mesin-video" / "papan"))

from newmotion.renderer.tokoh.karakter.katalog import (  # noqa: E402
    CERITA_JS,
    CERITA_PANGGUNG_JS,
    katalog_kemampuan,
)
from newmotion.application.kemampuan_tokoh import kemampuan  # noqa: E402


def test_kemampuan_sutradara_memakai_katalog_kanonis_yang_sama():
    hasil = kemampuan()
    katalog = katalog_kemampuan()
    assert hasil["katalog"] == list(katalog)
    assert set(hasil["pose"]) == {
        item["nama"] for item in katalog if item["jenis"] == "pose"
    }
    assert set(hasil["aksi"]) == {
        item["nama"] for item in katalog if item["jenis"] == "gerak"
    }


def test_katalog_kait_dibaca_dari_modul_pemilik():
    hasil = kemampuan()
    assert hasil["kait"] == {
        "motor": "samping",
        "perahu_kecil": "samping",
        "kursi": "depan",
        "sofa": "depan",
        "kasur": "depan",
    }


def test_renderer_kait_ik_dan_transformasi_dimiliki_modul_terpisah():
    papan = AKAR / "mesin-video" / "papan"
    cerita = (papan / "cerita.js").read_text(encoding="utf-8")
    panggung = (AKAR / "newmotion" / "renderer" / "komposisi" / "cerita_panggung.js").read_text(encoding="utf-8")
    kait = (AKAR / "newmotion" / "renderer" / "komposisi" / "cerita_kait.js").read_text(encoding="utf-8")
    for nama in (
        "kaitDunia",
        "keT",
        "putarTitik",
        "tanganDunia",
        "targetTanganLokal",
        "posisiTanganBawaan",
    ):
        assert f"function {nama}(" in kait
        assert f"function {nama}(" not in cerita
        assert f"function {nama}(" not in panggung
    assert "const KAIT = {" in kait
    assert "const KAIT = {" not in cerita
    assert "const KAIT = {" not in panggung
    rig = (AKAR / "newmotion" / "renderer" / "tokoh" / "cerita_rig.js").read_text(encoding="utf-8")
    assert "function ik2(" not in kait
    assert "function ik2(A, P, l1, l2, atas)" in rig
    assert "const { ik2 } = rig;" in kait
    assert "window.buatRendererKait({ v, clamp, poseKini, rig: rendererRig })" in panggung


def test_html_memuat_modul_kait_sebelum_pengatur_cerita():
    pembentuk = (AKAR / "mesin-video" / "papan" / "pembentuk_html.py").read_text(encoding="utf-8")
    urutan = [
        'JALUR_LATAR, "cerita_latar.js"',
        'JALUR_OBJEK, "cerita_benda.js"',
        'JALUR_TOKOH, "cerita_rig.js"',
        'JALUR_KOMPOSISI, "cerita_kait.js"',
        'JALUR_KOMPOSISI, "cerita_panggung.js"',
        'JALUR_KAMERA, "cerita_kamera.js"',
        '"papan", "cerita.js"',
    ]
    posisi = [pembentuk.index(teks) for teks in urutan]
    assert posisi == sorted(posisi)


def test_katalog_kemampuan_identik_dengan_jalur_bootstrap_dan_panggung():
    assert katalog_kemampuan(CERITA_JS) == katalog_kemampuan(CERITA_PANGGUNG_JS)
