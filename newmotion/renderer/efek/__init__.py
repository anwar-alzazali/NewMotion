"""Renderer efek dan transisi visual."""
from pathlib import Path

JALUR = Path(__file__).resolve().parent
CERITA_EFEK_JS = JALUR / "cerita_efek.js"

__all__ = ["CERITA_EFEK_JS"]
