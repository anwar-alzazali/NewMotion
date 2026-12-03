"""Katalog kanonis kemampuan karakter yang benar-benar didukung renderer.

Renderer JavaScript tetap menjadi pemilik implementasi pose dan gerak. Modul ini
membaca daftar dari cerita_pose.js (atau cerita_panggung.js pada renderer baru,
cerita.js pada renderer lama), mengklasifikasikan berdasarkan tempat kemampuan
dievaluasi, lalu menyediakan satu bentuk katalog untuk Python dan sutradara.
Daftar Python lama hanya dipertahankan sebagai tampilan kompatibilitas.
"""
from __future__ import annotations

import re
from functools import lru_cache
from pathlib import Path

AKAR = Path(__file__).resolve().parents[4]
CERITA_JS = AKAR / "newmotion" / "renderer" / "runtime" / "cerita.js"
CERITA_PANGGUNG_JS = AKAR / "newmotion" / "renderer" / "komposisi" / "cerita_panggung.js"
CERITA_POSE_JS = AKAR / "newmotion" / "renderer" / "tokoh" / "cerita_pose.js"

# Keanggotaan lama dipertahankan sebagai metadata kompatibilitas, bukan penentu jenis.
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


def _daftar_renderer(teks: str, teks_pose: str | None = None) -> tuple[set[str], set[str]]:
    """Ambil daftar pose dan gerak, baik dari renderer lama maupun modul terpisah."""
    sumber_pose = teks if teks_pose is None else teks_pose
    awal_pose = sumber_pose.index("const POSE = {")
    akhir_pose = sumber_pose.index("function poseGerak(", awal_pose)
    blok_pose = sumber_pose[awal_pose:akhir_pose]
    pose = set(re.findall(r"(?<![\w$])([A-Za-z_]\w*)\s*:\s*\{", blok_pose))

    awal_gerak = sumber_pose.index("function poseGerak(")
    akhir_gerak = sumber_pose.index("\n  }\n", awal_gerak)
    blok_gerak = sumber_pose[awal_gerak:akhir_gerak]
    gerak = set(re.findall(r'nama\s*===\s*"([A-Za-z_]\w*)"', blok_gerak))
    if not pose or not gerak:
        raise ValueError("katalog pose/gerak tidak dapat dibaca dari modul renderer")
    return pose, gerak


@lru_cache(maxsize=4)
def _baca(jalur: str) -> tuple[dict, ...]:
    sumber = Path(jalur)
    teks = sumber.read_text(encoding="utf-8")
    modul_pose = sumber.with_name("cerita_pose.js")
    if not modul_pose.is_file():
        # Berkas bootstrap/panggung lama tetap dapat menjadi argumen kompatibilitas;
        # definisi pose dan gerak kini dimiliki paket renderer tokoh.
        modul_pose = Path(__file__).resolve().parents[1] / "cerita_pose.js"
    teks_pose = modul_pose.read_text(encoding="utf-8") if modul_pose.is_file() else None
    pose, gerak = _daftar_renderer(teks, teks_pose)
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


def katalog_kemampuan(jalur: Path = CERITA_POSE_JS) -> tuple[dict, ...]:
    """Satu katalog: satu baris per pasangan (nama, jenis)."""
    return _baca(str(Path(jalur).resolve()))


def kelompok_kompatibilitas(jalur: Path = CERITA_POSE_JS) -> dict[str, frozenset[str]]:
    """Tampilan turunan untuk pemakai yang masih membaca daftar Python lama."""
    hasil = {nama: set() for nama in KELOMPOK_LAMA}
    for item in katalog_kemampuan(jalur):
        for kelompok in item["kelompok_lama"]:
            hasil[kelompok].add(item["nama"])
    return {nama: frozenset(isi) for nama, isi in hasil.items()}
