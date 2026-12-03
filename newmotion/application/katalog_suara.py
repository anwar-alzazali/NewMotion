"""Kompatibilitas impor lama; katalog suara dimiliki domain."""
from newmotion.domain.katalog_suara import (
    EFEK,
    FOLDER,
    INTONASI,
    JALUR_SPEK,
    KERAS,
    SUASANA,
    VOL_SUASANA,
    _ada,
    berkas,
    katalog_suara,
    teks_katalog_suara,
)

__all__ = [
    "EFEK", "FOLDER", "INTONASI", "JALUR_SPEK", "KERAS", "SUASANA",
    "VOL_SUASANA", "berkas", "katalog_suara", "teks_katalog_suara", "_ada",
]
