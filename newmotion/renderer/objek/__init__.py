"""Renderer benda (sumur, unta, gerbang, ...): sumber JS `cerita_benda.js` ada di folder ini."""
from pathlib import Path

JALUR = Path(__file__).resolve().parent
CERITA_BENDA_JS = JALUR / "cerita_benda.js"
