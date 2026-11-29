"""Kemampuan tokoh renderer dari katalog kanonis dan titik kait cerita_panggung.js."""
from __future__ import annotations

import re
import sys
from functools import lru_cache
from pathlib import Path

from newmotion.domain.katalog_renderer import CERITA_PANGGUNG_JS

AKAR = Path(__file__).resolve().parents[2]
PAKET_RENDERER = AKAR / "mesin-video" / "papan"
if str(PAKET_RENDERER) not in sys.path:
    sys.path.insert(0, str(PAKET_RENDERER))

from karakter.katalog import katalog_kemampuan  # noqa: E402

HADAP = ("depan", "kanan", "kiri")
SUKU = ("umum", "arab")


@lru_cache(maxsize=2)
def _baca(jalur: str) -> dict:
    sumber = Path(jalur)
    s = sumber.read_text(encoding="utf-8")
    katalog = katalog_kemampuan(sumber)
    pose = [item["nama"] for item in katalog if item["jenis"] == "pose"]
    aksi = [item["nama"] for item in katalog if item["jenis"] == "gerak"]

    sumber_pose = sumber.with_name("cerita_pose.js")
    teks_pose = sumber_pose.read_text(encoding="utf-8") if sumber_pose.is_file() else s
    a = teks_pose.index("const POSE = {")
    blok_pose = teks_pose[a:teks_pose.index("function poseGerak(", a)]
    pegang = sorted(set(re.findall(r'pegang:\s*"([a-z_]+)"', blok_pose)))
    sumber_kait = sumber.with_name("cerita_kait.js")
    teks_kait = sumber_kait.read_text(encoding="utf-8") if sumber_kait.exists() else s
    a = teks_kait.index("const KAIT = {")
    blok = teks_kait[a:teks_kait.index("\n  };", a)]
    kait = {
        m.group(1): m.group(2)
        for m in re.finditer(r'^\s{4}(\w+): \{ sudut: "(\w+)"', blok, re.MULTILINE)
    }
    sumber_wajah = sumber.with_name("cerita_wajah.js")
    teks_wajah = sumber_wajah.read_text(encoding="utf-8") if sumber_wajah.is_file() else s
    penutup = sorted(set(re.findall(r'b\.penutup_kepala === "([a-z_]+)"', teks_wajah)))
    return {
        "pose": pose,
        "aksi": aksi,
        "katalog": list(katalog),
        "kait": kait,
        "pegang": pegang,
        "penutup_kepala": penutup,
    }


def kemampuan(jalur: Path = CERITA_PANGGUNG_JS) -> dict:
    return _baca(str(Path(jalur).resolve()))


def gerak_sah(jalur: Path = CERITA_PANGGUNG_JS) -> set[str]:
    k = kemampuan(jalur)
    return set(k["pose"]) | set(k["aksi"])


def teks_kemampuan_tokoh(jalur: Path = CERITA_PANGGUNG_JS) -> str:
    k = kemampuan(jalur)
    kait = ", ".join(f"{j} ({s})" for j, s in k["kait"].items())
    return "\n".join([
        f"- pose diam: {', '.join(k['pose'])}",
        f"- aksi berulang: {', '.join(k['aksi'])}",
        f"- hadap: {', '.join(HADAP)} (kanan/kiri = tampak samping utuh, badan dan kaki ikut menyamping)",
        f"- benda yang dapat dipegang: {', '.join(k['pegang'])}",
        f"- bisa dinaiki/diduduki (kait): {kait}. Tokoh menempel otomatis: duduk di jok, tangan di setang, kaki di pijakan",
        (f"- penutup_kepala tokoh: {', '.join(k['penutup_kepala'])} (warna_penutup opsional). "
         "nemes = kain kepala bergaris raja Mesir kuno (+ kobra kecil di dahi; ureus: false untuk membuang); mahkota = mahkota emas raja. "
         'Raja Mesir kuno/Firaun: penutup_kepala "nemes" + janggut true + janggut_model "firaun" + pakaian {"jenis": "jubah", "bisht": true, "kalung": "usekh"}. Jasad/tak bernyawa: pose rebahan + mata "tutup", tanpa luka'),
        (f"- suku figuran: {', '.join(SUKU)}. arab = laki-laki berjubah dengan imamah/ghutrah/peci (sebagian berbisht), "
         "perempuan berkerudung dan abaya gelap"),
    ])
