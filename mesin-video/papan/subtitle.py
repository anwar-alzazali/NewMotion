"""Shim kompatibilitas; implementasi subtitle berada di newmotion.pipeline.mp4.subtitle."""

from pathlib import Path
import sys

AKAR_PROYEK = Path(__file__).resolve().parents[2]
if str(AKAR_PROYEK) not in sys.path:
    sys.path.insert(0, str(AKAR_PROYEK))

from newmotion.pipeline.mp4.subtitle import frasa, pasang_waktu  # noqa: E402

__all__ = ["frasa", "pasang_waktu"]
