"""Shim kompatibilitas; implementasi pemrosesan audio berada di newmotion.pipeline.audio."""

from pathlib import Path
import sys

AKAR_PROYEK = Path(__file__).resolve().parents[2]
MESIN_VIDEO = AKAR_PROYEK / "mesin-video"
if str(MESIN_VIDEO) not in sys.path:
    sys.path.insert(0, str(MESIN_VIDEO))

from newmotion.pipeline.audio.audio import (  # noqa: E402
    campur_rekaman,
    durasi_audio,
    efek_kartu_dalil,
    render_audio_final,
)

__all__ = [
    "durasi_audio",
    "campur_rekaman",
    "render_audio_final",
    "efek_kartu_dalil",
]
