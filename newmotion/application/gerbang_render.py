"""Satu antarmuka application untuk seluruh jalur render papan.

Pemeriksaan adab dan dalil tetap dimiliki gerbang wajib di papan_buat.py.
Modul ini menyatukan pemanggilan renderer agar pratinjau, final, dan manual
tidak membangun perintah/subprocess masing-masing.
"""
from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parents[2]
RENDERER = AKAR / "mesin-video" / "papan_buat.py"


def _lingkungan() -> dict[str, str]:
    env = os.environ.copy()
    env["PYTHONPATH"] = os.pathsep.join(
        [str(AKAR), str(AKAR / "mesin-video"), env.get("PYTHONPATH", "")]
    ).rstrip(os.pathsep)
    return env


def render_papan(
    papan: Path,
    video: Path,
    *,
    html: Path | None = None,
    tanpa_suara: bool = False,
    capture_output: bool = False,
    check: bool = True,
) -> subprocess.CompletedProcess:
    """Jalankan satu renderer; papan_buat menjalankan gerbang adab/dalil secara wajib."""
    perintah = [sys.executable, str(RENDERER), str(papan)]
    if html is not None:
        perintah.extend(["--html", str(html)])
    if tanpa_suara:
        perintah.append("--tanpa-suara")
    perintah.extend(["-o", str(video)])
    return subprocess.run(
        perintah,
        cwd=AKAR,
        env=_lingkungan(),
        capture_output=capture_output,
        text=capture_output,
        check=check,
    )
