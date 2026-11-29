"""Katalog kanonis kemampuan karakter yang benar-benar didukung renderer.

Renderer JavaScript tetap menjadi pemilik implementasi pose dan gerak. Modul ini
membaca kedua daftar dari cerita.js sekali, mengklasifikasikan berdasarkan tempat
kemampuan dievaluasi, lalu menyediakan satu bentuk katalog untuk seluruh pemakai.
Daftar Python lama hanya dipertahankan sebagai tampilan kompatibilitas.
"""
from __future__ import annotations

import re
from functools import lru_cache
from pathlib import Path

AKAR = Path(__file__).resolve().parents[2]
CERITA_JS = AKAR / "mesin-video" / "papan" / "cerita.js"

# Keanggotaan lama dipertahankan sebagai metadata kompatibilitas, bukan penentu jenis.
# Beberapa nama memang pernah masuk kelompok lama yang tidak sesuai evaluator renderer.
KELOMPOK_LAMA = {
    "statis": frozenset({
        "berdiri", "tunjuk", "ulurkan", "angkat", "silang", "kaget", "mundur",
        "tutup", "tutup_telinga", "tutup_wajah", "berdoa", "menengadah", "lemas",
        "pinggang", "dagu", "kepala", "mengendarai_motor", "menolong", "rebahan",
        "duduk", "lambai", "menenangkan",
    }),
    "berulang": frozenset({
        "jalan", "lari", "joget", "lompat", "duduk", "melambai", "palu", "gali",
        "menggeleng", "mengangguk", "tertawa", "tergelincir", "bangkit",
    }),
}


def _daftar_renderer(teks: str) -> tuple[set[str], set[str]]:
    """Ambil kunci POSE dan nama yang benar-benar dievaluasi poseGerak()."""
    awal_pose = teks.index("const POSE = {")
    akhir_pose = teks.index("// ---- TOKOH HIDUP", awal_pose)
    blok_pose = teks[awal_pose:akhir_pose]
    pose = set(re.findall(r"(?<![\w$])([A-Za-z_]\w*)\s*:\s*\{", blok_pose))

    awal_gerak = teks.index("function poseGerak(")
    akhir_gerak = teks.index("\n  }\n", awal_gerak)
    blok_gerak = teks[awal_gerak:akhir_gerak]
    gerak = set(re.findall(r'nama\s*===\s*"([A-Za-z_]\w*)"', blok_gerak))
    if not pose or not gerak:
        raise ValueError("katalog pose/gerak tidak dapat dibaca dari cerita.js")
    return pose, gerak


@lru_cache(maxsize=4)
def _baca(jalur: str) -> tuple[dict, ...]:
    sumber = Path(jalur)
    teks = sumber.read_text(encoding="utf-8")
    pose, gerak = _daftar_renderer(teks)
    entri = []
    for jenis, nama_nama in (("pose", pose), ("gerak", gerak)):
        for nama in sorted(nama_nama):
            kelompok_lama = sorted(
                kelompok for kelompok, nama_lama in KELOMPOK_LAMA.items()
                if nama in nama_lama
            )
            entri.append({
                "nama": nama,
                "jenis": jenis,
                "dukungan_renderer": True,
                "parameter": [],
                "waktu": "statis" if jenis == "pose" else "berbasis_waktu",
                "jadwal_multiwaktu": True,
                "kelompok_lama": kelompok_lama,
            })
    return tuple(sorted(entri, key=lambda item: (item["nama"], item["jenis"])))


def katalog_kemampuan(jalur: Path = CERITA_JS) -> tuple[dict, ...]:
    """Satu katalog: satu baris per pasangan (nama, jenis)."""
    return _baca(str(Path(jalur).resolve()))


def kelompok_kompatibilitas(jalur: Path = CERITA_JS) -> dict[str, frozenset[str]]:
    """Tampilan turunan untuk pemakai yang masih membaca daftar Python lama."""
    hasil = {nama: set() for nama in KELOMPOK_LAMA}
    for item in katalog_kemampuan(jalur):
        for kelompok in item["kelompok_lama"]:
            hasil[kelompok].add(item["nama"])
    return {nama: frozenset(isi) for nama, isi in hasil.items()}
