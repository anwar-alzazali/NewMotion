"""Renderer teks dan tipografi."""
from pathlib import Path

JALUR = Path(__file__).resolve().parent
CERITA_TEKS_JS = JALUR / "cerita_teks.js"

__all__ = ["CERITA_TEKS_JS"]
