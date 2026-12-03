"""Resolusi jalur berkas milik pipeline NewMotion."""
from __future__ import annotations

import os
from pathlib import Path

AKAR = Path(__file__).resolve().parents[2]
NEW_MOTION = AKAR / "newmotion"


def cari(path, dasar="."):
    """Jalur relatif: coba folder spesifikasi, folder kerja, lalu akar aset NewMotion."""
    for d in (dasar, os.getcwd(), NEW_MOTION, AKAR):
        f = os.path.join(str(d), path)
        if os.path.exists(f):
            return f
    raise SystemExit(f"berkas tidak ditemukan: {path}")
