"""Shim kompatibilitas; implementasi renderer frame berada di newmotion.pipeline.frame."""

from pathlib import Path
import sys

AKAR_PROYEK = Path(__file__).resolve().parents[2]
if str(AKAR_PROYEK) not in sys.path:
    sys.path.insert(0, str(AKAR_PROYEK))

from newmotion.pipeline.frame.render import periksa_html, render_cepat  # noqa: E402

__all__ = ["periksa_html", "render_cepat"]
