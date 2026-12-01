"""Renderer komposisi panggung dan titik kait."""
from pathlib import Path

JALUR = Path(__file__).resolve().parent
CERITA_PANGGUNG_JS = JALUR / "cerita_panggung.js"
CERITA_KAIT_JS = JALUR / "cerita_kait.js"

__all__ = ["CERITA_PANGGUNG_JS", "CERITA_KAIT_JS"]
