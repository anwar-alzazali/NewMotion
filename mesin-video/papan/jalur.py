"""Resolusi jalur berkas untuk seluruh tahap pembuatan papan."""
import os

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def cari(path, dasar):
    """Jalur relatif: coba terhadap folder spesifikasi, lalu folder kerja, lalu folder repo."""
    for d in (dasar, os.getcwd(), HERE):
        f = os.path.join(d, path)
        if os.path.exists(f):
            return f
    raise SystemExit(f"berkas tidak ditemukan: {path}")
