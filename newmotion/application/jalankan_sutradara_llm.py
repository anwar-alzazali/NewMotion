"""Entry point application untuk menjalankan alat sutradara LLM."""
from __future__ import annotations

from newmotion.application import ukur_kedalaman
from newmotion.application.kebutuhan_renderer import catat
from newmotion.application.lembar_periksa import buat_lembar
from newmotion.application.pengarah_inti import arahkan_naskah
from newmotion.paket_genre.kisah_islami.sutradara_llm import main as jalankan


def main(argv=None) -> int:
    """Jalankan CLI dengan seluruh layanan aplikasi disuntikkan ke paket genre."""
    return jalankan(
        argv,
        arahkan_naskah_fn=arahkan_naskah,
        ukur_kedalaman_mod=ukur_kedalaman,
        catat_kebutuhan_fn=catat,
        buat_lembar_fn=buat_lembar,
    )


if __name__ == "__main__":
    raise SystemExit(main())
