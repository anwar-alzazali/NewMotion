"""Kompatibilitas impor lama; katalog kemampuan tokoh dimiliki domain."""
from newmotion.domain.kemampuan_tokoh import (
    AKAR,
    HADAP,
    PAKET_RENDERER,
    SUKU,
    _baca,
    gerak_sah,
    kemampuan,
    teks_kemampuan_tokoh,
)

__all__ = [
    "AKAR", "HADAP", "PAKET_RENDERER", "SUKU",
    "gerak_sah", "kemampuan", "teks_kemampuan_tokoh", "_baca",
]
