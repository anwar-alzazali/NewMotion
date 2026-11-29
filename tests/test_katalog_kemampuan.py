"""Kontrak integrasi katalog karakter ke kemampuan sutradara."""
from __future__ import annotations

import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(AKAR / "mesin-video" / "papan"))

from karakter.katalog import katalog_kemampuan  # noqa: E402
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
