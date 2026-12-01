"""Komponen UI papan berbasis spesifikasi dan waktu."""
from pathlib import Path

JALUR = Path(__file__).resolve().parent
KOMPONEN_DASAR_JS = JALUR / "dasar.js"
KOMPONEN_LANJUTAN_JS = JALUR / "lanjutan.js"

__all__ = ["KOMPONEN_DASAR_JS", "KOMPONEN_LANJUTAN_JS"]
