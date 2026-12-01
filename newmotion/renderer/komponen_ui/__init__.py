"""Komponen UI papan berbasis spesifikasi dan waktu."""
from pathlib import Path

JALUR = Path(__file__).resolve().parent
KOMPONEN_DASAR_JS = JALUR / "dasar.js"

__all__ = ["KOMPONEN_DASAR_JS"]
