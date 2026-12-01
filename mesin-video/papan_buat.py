#!/usr/bin/env python3
"""Shim kompatibilitas untuk CLI dan API lama papan_buat."""

from pathlib import Path
import sys

AKAR = Path(__file__).resolve().parents[1]
if str(AKAR) not in sys.path:
    sys.path.insert(0, str(AKAR))

from newmotion.pipeline.produksi import *  # noqa: F401,F403,E402
from newmotion.pipeline.produksi import main  # noqa: E402

if __name__ == "__main__":
    main()
