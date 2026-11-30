"""Status, kartu, dan penyimpanan berkas antrean naskah."""
from __future__ import annotations

import datetime as _dt
import json
from pathlib import Path

AKAR = Path(__file__).resolve().parents[2]
ANTREAN = AKAR / "antrean"
TAHAP = [("diterima", "Naskah diterima"), ("dalil", "Dalil diverifikasi"), ("tinjau", "Tinjauan naskah"),
         ("sutradara", "Pratinjau visual"), ("tinjau_visual", "Tinjauan visual"),
         ("narasi", "TTS/Narasi"), ("render", "Render final"), ("periksa", "Pemeriksaan"),
         ("kirim", "Dikirim untuk persetujuan")]
IKON = {"selesai": "✅", "jalan": "⏳", "gagal": "❌", "tunggu": "⏸", "belum": "▫️"}

def status_baru(
    id_: str, judul: str, sumber: str, *,
    genre: str = "kisah_islami", konteks_konten: str = "islami",
) -> dict:
    """Buat status antrean dengan metadata produksi eksplisit.

    Nilai bawaan mempertahankan alur Telegram lama; genre lain tidak diaktifkan
    sebelum paket pengarah, validator, dan kebijakan genre tersebut tersedia.
    """
    return {
        "id": id_, "judul": judul, "sumber": sumber,
        "genre": genre, "konteks_konten": konteks_konten,
        "tahap": {k: "belum" for k, _ in TAHAP}, "ket": {},
        "dibuat": _sekarang(), "diperbarui": _sekarang(),
    }

def kartu(st: dict) -> str:
    """Teks kartu status. HARUS identik dengan kartuStatus() di bot/worker.js (tests/data/kartu_status.json)."""
    baris = [f"🎬 {st.get('judul') or st['id']}"]
    for k, label in TAHAP:
        keadaan = st["tahap"].get(k, "belum")
        ket = (st.get("ket") or {}).get(k)
        baris.append(f"{IKON[keadaan]} {label}" + (f" — {ket}" if ket else ""))
    if st.get("uji_cerita_ringkas"):
        baris.append("🧪 Uji cerita: " + st["uji_cerita_ringkas"])
    if st.get("pemeriksaan_naskah_ringkas"):
        baris.append("🔎 Pemeriksa naskah: " + st["pemeriksaan_naskah_ringkas"])
    return "\n".join(baris)

def atur(st: dict, tahap: str, keadaan: str, ket: str | None = None) -> dict:
    st["tahap"][tahap] = keadaan
    if ket:
        st.setdefault("ket", {})[tahap] = ket
    else:
        st.setdefault("ket", {}).pop(tahap, None)
    st["diperbarui"] = _sekarang()
    return st

def _sekarang() -> str:
    return _dt.datetime.now(_dt.timezone.utc).isoformat(timespec="seconds")


def tulis_berkas_antrean(d: Path, st: dict, naskah: dict | None) -> None:
    """Simpan naskah dan status dengan format berkas antrean yang sudah berlaku."""
    if naskah is not None:
        (d / "naskah.json").write_text(
            json.dumps(naskah, ensure_ascii=False, indent=1) + "\n",
            encoding="utf-8",
        )
    (d / "status.json").write_text(
        json.dumps(st, ensure_ascii=False, indent=1) + "\n",
        encoding="utf-8",
    )
