"""Renderer gerak kamera."""
from pathlib import Path

JALUR = Path(__file__).resolve().parent
CERITA_KAMERA_JS = JALUR / "cerita_kamera.js"

__all__ = ["CERITA_KAMERA_JS"]
