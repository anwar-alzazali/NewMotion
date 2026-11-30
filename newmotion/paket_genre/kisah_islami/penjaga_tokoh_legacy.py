"""Shim kompatibilitas untuk pemeriksaan format papan lama.

Implementasi kanonis kini berada di penjaga_tokoh.py. Modul ini dipertahankan
sementara agar pemanggil lama tidak terputus sebelum audit seluruh pemanggil
dan persetujuan penghapusan selesai.
"""
from .penjaga_tokoh import (
    ALLAH,
    NABI_MALAIKAT,
    SAHABAT,
    NAMA_TINGKAT,
    Pelanggaran,
    TokohSuciDigambarError,
    periksa_tokoh_suci,
    tingkat_suci,
    _kategori_nur,
    wajib_lulus_tokoh_suci,
)

__all__ = [
    "ALLAH", "NABI_MALAIKAT", "SAHABAT", "NAMA_TINGKAT",
    "Pelanggaran", "TokohSuciDigambarError", "periksa_tokoh_suci",
    "tingkat_suci", "wajib_lulus_tokoh_suci", "_kategori_nur",
]
