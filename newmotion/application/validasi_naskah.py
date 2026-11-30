"""Normalisasi, kebijakan, dan validasi kontrak naskah antrean."""
from __future__ import annotations

import json
import re
import unicodedata

SUASANA_DUNIA = ["fajar", "dhuha", "siang", "sore", "senja", "malam"]
SUASANA_AKHIRAT = ["mahsyar", "neraka", "surga", "kubur"]
SUASANA = SUASANA_DUNIA + SUASANA_AKHIRAT
# Dasar suasana (27 Nov, keputusan pemilik): suasana dipakai hanya bila narasi/label dalil menyebutnya;
# tanpa dasar -> waktu yang sudah disebut sebelumnya (berlaku sampai ada keterangan baru), atau siang.
DASAR_SUASANA = {
    "fajar": r"fajar|subuh|terbit|musyriq",
    "dhuha": r"dhuha|duha|pagi|terbit|musyriq",
    "siang": r"siang|terik|tengah hari",
    "sore": r"sore|ashar|asar",
    "senja": r"senja|maghrib|magrib|terbenam",
    "malam": r"malam|isya|gelap gulita",
    "mahsyar": r"mahsyar|dibangkitkan|padang|hari kiamat|kebangkitan",
    "neraka": r"neraka|jahannam|jahanam|api yang menyala",
    "surga": r"surga|jannah|firdaus",
    "kubur": r"kubur|barzakh|liang lahat",
}
KITAB = ["bukhari", "muslim", "abudawud", "tirmidhi", "nasai", "ibnmajah"]
_ARAB = re.compile(r"[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]")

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

_JENIS = {"quran": "quran", "qs": "quran", "ayat": "quran", "al-quran": "quran", "alquran": "quran", "al quran": "quran",
          "hadis": "hadis", "hadits": "hadis", "hadith": "hadis", "hr": "hadis"}


def normalisasi(n: dict) -> dict:
    """Rapikan salah ketik yang aman tanpa menutupi kesalahan struktur untuk validator."""
    if not isinstance(n, dict):
        return n
    daftar_dalil = n.get("dalil")
    if not isinstance(daftar_dalil, list):
        return n
    for d in daftar_dalil:
        if not isinstance(d, dict):
            continue
        j = _JENIS.get(str(d.get("jenis", "")).strip().lower())
        if j:
            d["jenis"] = j
        if d.get("jenis") == "quran" and str(d.get("surah", "")).strip().isdigit():
            d["surah"] = int(str(d["surah"]).strip())
        if "ayat" in d:
            d["ayat"] = str(d["ayat"]).replace(" ", "")
        if "nomor" in d:
            d["nomor"] = str(d["nomor"]).strip().lower()
        if "kitab" in d:
            d["kitab"] = re.sub(r"[^a-z]", "", str(d["kitab"]).lower()).replace("sahih", "").replace("sunan", "")
        d.setdefault("label", d.get("id", "dalil"))
    daftar_beat = n.get("beat")
    if not isinstance(daftar_beat, list):
        return n
    ada = {d.get("id") for d in daftar_dalil if isinstance(d, dict) and isinstance(d.get("id"), str)}
    for i, b in enumerate(daftar_beat, 1):
        if not isinstance(b, dict):
            continue
        rujukan = b.get("dalil")
        if isinstance(rujukan, list):
            hilang = [r for r in rujukan if isinstance(r, str) and r not in ada]
            if hilang:
                # Jangan menghapus rujukan yang tidak dikenal: validator harus melihatnya
                # agar beat faktual tidak lolos setelah kehilangan satu-satunya dalil.
                peringatan = n.get("peringatan")
                if not isinstance(peringatan, list):
                    peringatan = []
                    n["peringatan"] = peringatan
                peringatan.append(
                    f"beat {i}: rujukan {', '.join(map(str, hilang))} tidak ditemukan di daftar dalil")
        _rapikan_dialog(b, n)
    _rapikan_suasana(n)
    return n


def _rapikan_suasana(n: dict) -> None:
    """Suasana tanpa dasar tidak menolak naskah: diganti waktu terakhir yang berdasar, atau siang."""
    import re as _re

    label = {str(d.get("id")): str(d.get("label") or "") for d in n.get("dalil", []) if isinstance(d, dict)}
    berlaku = None
    for i, b in enumerate(n.get("beat", []), 1):
        if not isinstance(b, dict):
            continue
        teks = " ".join([str(b.get("narasi", ""))] + [label.get(str(x), "") for x in b.get("dalil", []) or []])
        diminta = b.get("suasana")
        disebut = [w for w, pola in DASAR_SUASANA.items() if _re.search(rf"\b(?:{pola})", teks, _re.IGNORECASE)]
        if diminta in SUASANA and (diminta in disebut or diminta == "siang"):
            pakai = diminta
        elif disebut:
            pakai = disebut[0]
        else:
            pakai = berlaku or "siang"
        if diminta and diminta != pakai:
            n.setdefault("peringatan", []).append(f"beat {i}: suasana {diminta!r} tanpa dasar di narasi/dalil -> {pakai}")
        b["suasana"] = pakai
        if pakai in SUASANA_DUNIA:
            berlaku = pakai


def _sakral(x: object) -> bool:
    return isinstance(x, str) and _polos(x) in {"allah", "tuhan", "allah swt"}


def _rapikan_dialog(b: dict, n: dict) -> None:
    """Dialog dipakai untuk menata tokoh di layar. Firman Allah tidak dijadikan dialog bertokoh:
    kalimatnya tetap ada di narasi (dibacakan narator), giliran dialognya dibuang. Nama pembicara
    lain yang lupa dicantumkan di peran ditambahkan. Sebelumnya hal ini menggagalkan seluruh naskah
    hasil revisi (uji 27 Nov, kisah Firaun beat 7) dan pemilik tidak punya tombol untuk melanjutkan."""
    dialog = b.get("dialog")
    if not isinstance(dialog, list):
        return
    peran = b.get("peran") if isinstance(b.get("peran"), list) else []
    sisa = []
    for g in dialog:
        if not isinstance(g, dict):
            sisa.append(g)
            continue
        if _sakral(g.get("penjawab")) and not _sakral(g.get("pembicara")):
            g["penjawab"] = None  # ucapan manusia kepada Allah tetap dialog, tanpa lawan bicara bersosok
        nama = [g.get(k) for k in ("pembicara", "penjawab") if isinstance(g.get(k), str) and g.get(k).strip()]
        if any(_sakral(x) for x in nama):
            n.setdefault("peringatan", []).append(
                f"dialog yang melibatkan Allah dijadikan narasi saja: \"{str(g.get('ucapan', ''))[:60]}\"")
            continue
        for x in nama:
            if x not in peran:
                peran.append(x)
        sisa.append(g)
    b["dialog"] = sisa
    if peran or "peran" in b:
        b["peran"] = peran

def validasi(n: dict) -> list[str]:
    """Validasi format naskah dan beri petunjuk berbahasa Indonesia yang bisa ditindaklanjuti."""
    if not isinstance(n, dict):
        return ["naskah harus berupa objek JSON, bukan teks atau daftar"]
    g: list[str] = []
    if not isinstance(n.get("judul"), str) or not n["judul"].strip():
        g.append("judul kosong; isi dengan judul cerita")
    if not isinstance(n.get("inti"), str) or not n["inti"].strip():
        g.append("inti kosong; tulis satu kalimat tentang pesan/peristiwa utama cerita")

    daftar = n.get("dalil", [])
    if not isinstance(daftar, list):
        g.append("dalil harus berupa daftar rujukan; gunakan [] bila tidak ada")
        daftar = []
    ids: set[str] = set()
    for i, d in enumerate(daftar, 1):
        if not isinstance(d, dict):
            g.append(f"dalil ke-{i} harus berupa objek dengan id, jenis, label, dan rujukan")
            continue
        id_ = d.get("id")
        if not isinstance(id_, str) or not id_.strip():
            g.append(f"dalil ke-{i} tanpa id; beri id singkat yang unik")
        elif id_ in ids:
            g.append(f"id dalil '{id_}' dipakai lebih dari sekali; satukan rujukan yang sama")
        else:
            ids.add(id_)
        if not isinstance(d.get("label"), str) or not d["label"].strip():
            g.append(f"dalil ke-{i}: label kosong; tulis label rujukan yang mudah dibaca")
        if d.get("jenis") == "quran":
            if (not isinstance(d.get("surah"), int) or isinstance(d.get("surah"), bool)
                    or not (1 <= d["surah"] <= 114)
                    or not re.fullmatch(r"\d+(-\d+)?", str(d.get("ayat", "")))):
                g.append(f"dalil {id_ or i}: nomor surah/ayat tidak sah; gunakan surah 1–114 dan ayat angka atau rentang, misalnya '37-38'")
        elif d.get("jenis") == "hadis":
            if d.get("kitab") not in KITAB:
                g.append(f"dalil {id_ or i}: kitab '{d.get('kitab')}' belum didukung; pilih {', '.join(KITAB)}")
            if not re.fullmatch(r"\d+[a-z]?", str(d.get("nomor", ""))):
                g.append(f"dalil {id_ or i}: nomor hadis tidak sah; gunakan nomor dari sumber rujukan")
        else:
            g.append(f"dalil {id_ or i}: jenis harus 'quran' atau 'hadis'")

    beat = n.get("beat")
    if not isinstance(beat, list) or not beat:
        return g + ["beat kosong; pecah cerita menjadi satu atau beberapa bagian (beat)"]
    for i, b in enumerate(beat, 1):
        if not isinstance(b, dict):
            g.append(f"beat {i} harus berupa objek JSON")
            continue
        narasi = b.get("narasi")
        if not isinstance(narasi, str) or not narasi.strip():
            g.append(f"beat {i}: narasi kosong; tulis kalimat bahasa Indonesia")
        elif _ARAB.search(narasi):
            g.append(f"beat {i}: ada huruf Arab di narasi; bacaan Arab tidak disuarakan AI, tampilkan melalui sumber/kartu dalil")
        kata = b.get("kata_kunci")
        if not isinstance(kata, list) or any(not isinstance(x, str) or not x.strip() for x in kata):
            g.append(f"beat {i}: kata_kunci harus berupa daftar kata/frasa singkat; gunakan [] bila tidak ada")
        peran = b.get("peran")
        if not isinstance(peran, list) or any(not isinstance(x, str) or not x.strip() for x in peran):
            g.append(f"beat {i}: peran harus berupa daftar nama tokoh/pihak yang hadir atau dibahas; gunakan [] bila tidak ada")
        if isinstance(peran, list) and any(
            isinstance(x, str) and _polos(x).split(" ", 1)[0] in {"allah", "tuhan"} for x in peran
        ):
            g.append(f"beat {i}: Allah/Tuhan tidak boleh menjadi peran visual; pindahkan ke narasi atau tampilkan firman sebagai teks dan cahaya tanpa sosok")
        dialog = b.get("dialog", [])
        if not isinstance(dialog, list):
            g.append(f"beat {i}: dialog harus berupa daftar giliran bicara; gunakan [] bila tidak ada")
        else:
            nama_peran = {x for x in peran if isinstance(x, str)} if isinstance(peran, list) else set()
            for j, giliran in enumerate(dialog, 1):
                if not isinstance(giliran, dict):
                    g.append(f"beat {i} dialog {j}: harus berupa objek dengan pembicara dan ucapan")
                    continue
                for kunci in ("pembicara", "ucapan"):
                    if not isinstance(giliran.get(kunci), str) or not giliran[kunci].strip():
                        g.append(f"beat {i} dialog {j}: {kunci} kosong; isi nama peran/ucapan")
                if giliran.get("penjawab") is not None and not isinstance(giliran.get("penjawab"), str):
                    g.append(f"beat {i} dialog {j}: penjawab harus berupa nama peran atau null")
                for sisi in ("pembicara", "penjawab"):
                    nama = giliran.get(sisi)
                    if isinstance(nama, str) and nama.strip() and nama not in nama_peran:
                        g.append(f"beat {i} dialog {j}: {sisi} '{nama}' belum tercantum di peran; tambahkan agar bisa ditata dan digambar dengan aman")
                    if isinstance(nama, str) and _polos(nama) in {"allah", "tuhan"}:
                        g.append(f"beat {i} dialog {j}: Allah tidak digambarkan sebagai tokoh; gunakan narasi atau cahaya tanpa sosok")
        rujukan = b.get("dalil")
        if not isinstance(rujukan, list) or any(not isinstance(x, str) for x in rujukan):
            g.append(f"beat {i}: dalil harus berupa daftar id rujukan; gunakan [] bila beat bukan pernyataan fakta")
        else:
            for r in rujukan:
                if isinstance(r, str) and r not in ids:
                    g.append(f"beat {i}: id dalil '{r}' tidak ditemukan; periksa ejaan atau tambahkan rujukannya")
        suasana = b.get("suasana")
        if suasana is not None and suasana not in SUASANA:
            g.append(f"beat {i}: suasana '{suasana}' tidak dikenal; pilih {', '.join(SUASANA)}")
    return g

def _polos(s: str) -> str:
    s = "".join(c for c in unicodedata.normalize("NFKD", s.lower()) if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def narasi_utuh(n: dict, sumber: str) -> list[str]:
    """Naskah tempelan: setiap narasi harus ada di teks asli (narasi pemilik tidak boleh diubah AI). Pengaman kedua;
    jalur tempel mengambil narasi langsung dari teks pemilik."""
    asal = _polos(" ".join(paragraf(sumber)[1]))
    return [f"beat {i}: narasi tidak sama dengan naskah asli (\"{b['narasi'][:60]}…\")"
            for i, b in enumerate(n["beat"], 1) if _polos(b["narasi"]) not in asal]


_RUJUKAN = re.compile(r"\s*[\(\[]\s*(?:QS|Q\.S\.|HR|H\.R\.|Hadis|Hadits)[^\)\]]*[\)\]]", re.I)


def paragraf(teks: str) -> tuple[str | None, list[str]]:
    """Naskah tempelan -> judul dan paragraf narasi tanpa catatan rujukan dalam kurung."""
    judul, isi = None, []
    for p in re.split(r"\n\s*\n", teks.strip()):
        p = " ".join(p.split())
        m = re.match(r"(?i)^judul\s*:\s*(.+)$", p)
        if m and judul is None and not isi:
            judul = m.group(1).strip()
            continue
        p = _RUJUKAN.sub("", p).strip()
        if p:
            isi.append(p)
    return judul, isi


# ---------------- Jalur LLM bersama untuk penulisan naskah ----------------

def validasi_uji_cerita(data):
    uji = data.get("uji_cerita")
    if not isinstance(uji, dict):
        return ["uji_cerita harus berupa objek"]
    wajib = ("kalimat_inti", "fakta_terkuat_detik_0", "jawaban_hook",
             "momen_emosi_kejutan", "alasan_interaksi", "kalimat_dibuang")
    galat = []
    for k in wajib:
        v = uji.get(k)
        if k == "kalimat_dibuang":
            if not isinstance(v, list) or any(not isinstance(x, str) for x in v):
                galat.append("uji_cerita.kalimat_dibuang harus berupa daftar teks")
        elif not isinstance(v, str) or not v.strip():
            galat.append(f"uji_cerita.{k} wajib diisi")
    return galat


def validasi_peta_tempel(data, jumlah_paragraf=None, rujukan_asli=()):
    """Pastikan pemetaan mencakup naskah asli tanpa paragraf hilang/terduplikasi."""
    if not isinstance(data, dict):
        return ["pemetaan tempel harus berupa objek JSON"]
    galat = []
    for k in ("judul", "inti"):
        if not isinstance(data.get(k), str) or not data[k].strip():
            galat.append(f"{k} pemetaan tempel wajib diisi")
    daftar_dalil = data.get("dalil", [])
    if not isinstance(daftar_dalil, list):
        galat.append("dalil pemetaan tempel harus berupa daftar")
        daftar_dalil = []
    else:
        label_ai = {
            _polos(d.get("label", "")) for d in daftar_dalil if isinstance(d, dict)
        }
        label_asli = {
            _polos(str(r).strip("()[] ")) for r in rujukan_asli
        }
        if label_ai != label_asli:
            galat.append(
                "dalil tempel harus sama persis dengan rujukan yang ditulis pemilik; "
                "AI tidak boleh menambah, mengubah, atau menghilangkan rujukan"
            )
    if not isinstance(data.get("beat"), list) or not data["beat"]:
        return galat + ["pemetaan tempel harus memiliki daftar beat"]

    sudah = set()
    for i, b in enumerate(data["beat"], 1):
        if not isinstance(b, dict):
            galat.append(f"beat {i} harus berupa objek")
            continue
        p = b.get("paragraf")
        if not isinstance(p, list) or not p or any(
            not isinstance(x, int) or isinstance(x, bool) or x < 1 for x in p
        ):
            galat.append(f"beat {i}: paragraf harus berupa daftar nomor positif")
            continue
        if p != sorted(p):
            galat.append(f"beat {i}: urutan paragraf harus menaik agar narasi tidak terbalik")
        for nomor in p:
            if nomor in sudah:
                galat.append(f"paragraf {nomor} dipetakan lebih dari sekali")
            sudah.add(nomor)
            if jumlah_paragraf is not None and nomor > jumlah_paragraf:
                galat.append(f"paragraf {nomor} tidak ada dalam naskah asli")
    if jumlah_paragraf is not None:
        hilang = sorted(set(range(1, jumlah_paragraf + 1)) - sudah)
        if hilang:
            galat.append("paragraf belum dipetakan: " + ", ".join(map(str, hilang)))
    return galat


def ringkasan_uji_cerita(u):
    kunci = ("kalimat_inti", "fakta_terkuat_detik_0", "jawaban_hook",
             "momen_emosi_kejutan", "alasan_interaksi")
    return " | ".join(str(u.get(k, "")) for k in kunci)[:900]
