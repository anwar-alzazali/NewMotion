"""Arsip revisi dan contoh naskah yang disetujui."""
from __future__ import annotations

import json
from pathlib import Path

from newmotion.application.status_antrean import AKAR, _sekarang


def simpan_revisi(d: Path, catatan: str, sebelum: dict, sesudah: dict, *, akar: Path | None = None) -> dict:
    """Arsipkan satu revisi lengkap dan tambahkan satu baris data pelajaran."""
    folder = d / "revisi"
    folder.mkdir(parents=True, exist_ok=True)
    nomor = max((int(p.stem) for p in folder.glob("[0-9][0-9][0-9][0-9].json")), default=0) + 1
    data = {"nomor": nomor, "waktu": _sekarang(), "catatan_pemilik": catatan, "sebelum": sebelum, "sesudah": sesudah}
    (folder / f"{nomor:04d}.json").write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    baris = {"id": d.name, "nomor": nomor, "catatan_pemilik": catatan, "sebelum": sebelum, "sesudah": sesudah}
    akar = AKAR if akar is None else akar
    data_dir = akar / "newmotion" / "application" / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    with (data_dir / "pelajaran_naskah.jsonl").open("a", encoding="utf-8") as f:
        f.write(json.dumps(baris, ensure_ascii=False) + "\n")
    return data

def simpan_contoh_disetujui(d: Path, naskah: dict, status: dict, *, akar: Path | None = None) -> None:
    """Simpan contoh sekali setelah produksi final benar-benar selesai."""
    akar = AKAR if akar is None else akar
    data_dir = akar / "newmotion" / "application" / "data" / "contoh_naskah"
    data_dir.mkdir(parents=True, exist_ok=True)
    tujuan = data_dir / f"{d.name}.json"
    if tujuan.exists():
        return
    isi = {"id": d.name, "judul": naskah.get("judul"), "inti": naskah.get("inti"), "genre": status.get("genre"), "naskah": naskah, "disetujui": _sekarang()}
    tujuan.write_text(json.dumps(isi, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
