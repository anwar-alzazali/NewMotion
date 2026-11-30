"""Modul pemilik status dan kebijakan antrean naskah."""
from __future__ import annotations
import datetime as _dt

from pathlib import Path

AKAR = __import__("pathlib").Path(__file__).resolve().parents[2]
ANTREAN = AKAR / "antrean"
SUASANA_DUNIA = ["fajar", "dhuha", "siang", "sore", "senja", "malam"]
SUASANA_AKHIRAT = ["mahsyar", "neraka", "surga", "kubur"]
SUASANA = SUASANA_DUNIA + SUASANA_AKHIRAT
DASAR_SUASANA = {
    "fajar": r"fajar|subuh|terbit|musyriq", "dhuha": r"dhuha|duha|pagi|terbit|musyriq",
    "siang": r"siang|terik|tengah hari", "sore": r"sore|ashar|asar",
    "senja": r"senja|maghrib|magrib|terbenam", "malam": r"malam|isya|gelap gulita",
    "mahsyar": r"mahsyar|dibangkitkan|padang|hari kiamat|kebangkitan",
    "neraka": r"neraka|jahannam|jahanam|api yang menyala", "surga": r"surga|jannah|firdaus",
    "kubur": r"kubur|barzakh|liang lahat",
}
KITAB = ["bukhari", "muslim", "abudawud", "tirmidhi", "nasai", "ibnmajah"]
TAHAP = [("diterima", "Naskah diterima"), ("dalil", "Dalil diverifikasi"), ("tinjau", "Tinjauan naskah"),
         ("sutradara", "Pratinjau visual"), ("tinjau_visual", "Tinjauan visual"),
         ("narasi", "TTS/Narasi"), ("render", "Render final"), ("periksa", "Pemeriksaan"),
         ("kirim", "Dikirim untuk persetujuan")]
IKON = {"selesai": "✅", "jalan": "⏳", "gagal": "❌", "tunggu": "⏸", "belum": "▫️"}

# ---------------- status & kartu ----------------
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


def kebijakan_naskah(status: dict, naskah: dict | None = None) -> dict:
    """Pastikan jalur antrean hanya memakai kebijakan yang benar-benar tersedia.

    Metadata status adalah sumber otoritatif; metadata naskah hanya menjadi
    cadangan untuk antrean lama. Paket genre selain Kisah Islami belum aktif.
    """
    from newmotion.application.pengklasifikasi_konten import klasifikasikan_konten

    data_lama = naskah or {}
    genre = status.get("genre") if status.get("genre") is not None else data_lama.get("genre")
    konteks = (
        status.get("konteks_konten")
        if status.get("konteks_konten") is not None
        else data_lama.get("konteks_konten")
    )
    genre = "kisah_islami" if genre is None else genre
    if not isinstance(genre, str) or not genre.strip():
        raise ValueError("Metadata genre kosong/tidak sah; antrean tidak boleh diproses.")
    if konteks is None and genre == "kisah_islami":
        konteks = "islami"
    if not isinstance(konteks, str) or not konteks.strip():
        raise ValueError("Metadata konteks_konten kosong/tidak sah; antrean tidak boleh diproses.")

    sumber = dict(naskah or {})
    sumber["genre"] = genre
    if konteks is not None:
        sumber["konteks_konten"] = konteks
    hasil = klasifikasikan_konten(sumber)
    if hasil["perlu_klarifikasi"]:
        raise ValueError(
            "Genre/konteks naskah perlu diklarifikasi sebelum dibuat: "
            + hasil["keputusan"]
        )
    if genre != "kisah_islami":
        raise ValueError(
            f"Paket genre '{genre}' belum tersedia pada jalur antrean naskah; "
            "untuk saat ini hanya Kisah Islami yang dapat diproses."
        )
    if not hasil["kebijakan"]["aktifkan_kebijakan_islami"]:
        raise ValueError("Jalur Kisah Islami wajib mengaktifkan kebijakan konten Islami.")
    return {
        "genre": hasil["genre"],
        "konteks_konten": hasil["konteks_konten"],
        "kebijakan": hasil["kebijakan"],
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
