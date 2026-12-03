"""Katalog benda renderer, dibaca langsung dari newmotion/renderer/objek/cerita_benda.js.

Setiap cabang `j === "nama"` di fungsi benda() menjadi satu entri: nama jenis, komentar
penjelasnya (bila ada), dan parameter `o.<kunci>` yang dibaca cabang itu. Katalog ini
dipakai skill sutradara (LLM hanya boleh memilih jenis yang ada) dan validator rencana
(parameter keadaan yang diminta harus benar-benar dibaca renderer).
"""
from __future__ import annotations

import re
from functools import lru_cache
from pathlib import Path

AKAR = Path(__file__).resolve().parents[2]
CERITA_JS = AKAR / "newmotion" / "renderer" / "runtime" / "cerita.js"
CERITA_EFEK_JS = AKAR / "newmotion" / "renderer" / "efek" / "cerita_efek.js"
CERITA_TEKS_JS = AKAR / "newmotion" / "renderer" / "teks" / "cerita_teks.js"
CERITA_PANGGUNG_JS = AKAR / "newmotion" / "renderer" / "komposisi" / "cerita_panggung.js"
CERITA_KAMERA_JS = AKAR / "newmotion" / "renderer" / "kamera" / "cerita_kamera.js"
CERITA_BENDA_JS = AKAR / "newmotion" / "renderer" / "objek" / "cerita_benda.js"
PAPAN_JS = AKAR / "newmotion" / "renderer" / "komponen_ui" / "papan.js"
KOMPONEN_UI_DASAR_JS = AKAR / "newmotion" / "renderer" / "komponen_ui" / "dasar.js"
KOMPONEN_UI_LANJUTAN_JS = AKAR / "newmotion" / "renderer" / "komponen_ui" / "lanjutan.js"
KOMPONEN_UI_INFORMASI_JS = AKAR / "newmotion" / "renderer" / "komponen_ui" / "informasi.js"
KOMPONEN_UI_VISUALISASI_JS = AKAR / "newmotion" / "renderer" / "komponen_ui" / "visualisasi.js"
KOMPONEN_UI_CSS = AKAR / "newmotion" / "renderer" / "komponen_ui" / "komponen_ui.css"

# Parameter umum yang dipakai renderer untuk semua jenis (posisi/tampilan), bukan keadaan cerita.
UMUM = frozenset({"x", "y", "s", "op", "at", "jenis", "kabur", "depan", "belakang", "hias", "seed", "warna"})

# Jenis yang bukan objek cerita (dikendalikan mesin, bukan dipilih sutradara).
BUKAN_SUBJEK = frozenset({"kartu_dalil", "stempel", "logo_app", "bingkai", "tanda", "rincian", "chat",
                          "kalender", "studio", "gelap", "cahaya"})


@lru_cache(maxsize=4)
def _baca(jalur: str) -> dict[str, dict]:
    teks = Path(jalur).read_text(encoding="utf-8")
    # Hanya isi fungsi benda(): cabang `j === ...` di ruang() (tamu, istana, mobil...) dan di
    # bajuDetail() (jaket, jubah...) bukan benda; sebelumnya ikut masuk katalog sutradara.
    a = teks.find("function benda(o, t, d)")
    b = teks.find("// ---- TITIK KAIT", a)
    if a >= 0 and b > a:
        teks = teks[a:b]
    pola = re.compile(r'(?:if|else if) \((j === "[a-z_0-9]+"(?: \|\| j === "[a-z_0-9]+")*)\) \{(?: *//([^\n]*))?')
    cocok = list(pola.finditer(teks))
    katalog: dict[str, dict] = {}
    for i, m in enumerate(cocok):
        akhir = cocok[i + 1].start() if i + 1 < len(cocok) else min(len(teks), m.end() + 4000)
        badan = teks[m.end():akhir]
        param = sorted(set(re.findall(r"\bo\.([a-z_][a-z_0-9]*)", badan)) - UMUM)
        # parameter yang dibaca lewat v(o.x, t, ...) bisa dianimasikan [awal, akhir]
        animasi = sorted(set(re.findall(r"\bv\(o\.([a-z_][a-z_0-9]*)", badan)) & set(param))
        # "o.x" adalah nama variabel di renderer; di JSON kuncinya ditulis langsung ("x"), jadi "o." dibuang
        ket = re.sub(r"\bo\.(?=[a-z_])", "", (m.group(2) or "").strip())
        for nama in re.findall(r'"([a-z_0-9]+)"', m.group(1)):
            if nama not in katalog:
                katalog[nama] = {"keterangan": ket[:220], "parameter": param, "animasi": animasi}
    return katalog


def katalog(jalur: Path = CERITA_BENDA_JS) -> dict[str, dict]:
    """Semua jenis benda yang dikenali renderer."""
    return _baca(str(jalur))


def katalog_subjek(jalur: Path = CERITA_BENDA_JS) -> dict[str, dict]:
    """Jenis yang boleh dipilih sutradara sebagai subjek/latar cerita."""
    return {k: v for k, v in katalog(jalur).items() if k not in BUKAN_SUBJEK}


def teks_katalog(jalur: Path = CERITA_BENDA_JS) -> str:
    """Katalog ringkas untuk dimasukkan ke skill (satu baris per jenis). Tanda * = bisa [awal, akhir]."""
    baris = []
    for nama, d in sorted(katalog_subjek(jalur).items()):
        if d["parameter"]:
            ket = [p + ("*" if p in d["animasi"] else "") for p in d["parameter"][:8]]
            param = f" [keadaan: {', '.join(ket)}]"
        else:
            param = ""
        baris.append(f"- {nama}: {d['keterangan'] or '-'}{param}")
    return "\n".join(baris)


# ---- Komponen UI papan (K.<tipe> di papan.js): dapat dipakai semua genre ----
_POLA_KOMPONEN = re.compile(r"^\s*K\.([a-z_0-9]+) *= *\(s\) *=>", re.M)
_POLA_JUDUL = re.compile(r"^\s*// -{3,} (.+?) -{3,}\s*$")


@lru_cache(maxsize=4)
def _baca_komponen(jalur: str) -> dict[str, dict]:
    teks = Path(jalur).read_text(encoding="utf-8")
    cocok = list(_POLA_KOMPONEN.finditer(teks))
    baris_awal = teks.split("\n")
    hasil: dict[str, dict] = {}
    for i, m in enumerate(cocok):
        akhir = cocok[i + 1].start() if i + 1 < len(cocok) else len(teks)
        badan = teks[m.end():akhir]
        # Judul bagian ("// ---------- tabel ----------") tepat sebelum definisi, bila ada.
        no = teks.count("\n", 0, m.start())
        ket = ""
        for k in range(no - 1, max(no - 4, -1), -1):
            j = _POLA_JUDUL.match(baris_awal[k])
            if j:
                ket = j.group(1).strip()
                break
        param = sorted(set(re.findall(r"\bs\.([a-z_][a-z_0-9]*)", badan)) - {"tipe", "at", "anak"})
        hasil[m.group(1)] = {"keterangan": ket[:220], "parameter": param, "punya_anak": "s.anak" in badan}
    return hasil


def katalog_komponen(jalur: Path = PAPAN_JS) -> dict[str, dict]:
    """Semua komponen UI papan (tipe di spesifikasi papan, bukan benda cerita)."""
    hasil = _baca_komponen(str(jalur))
    if jalur == PAPAN_JS:
        for modul in (KOMPONEN_UI_DASAR_JS, KOMPONEN_UI_LANJUTAN_JS, KOMPONEN_UI_INFORMASI_JS, KOMPONEN_UI_VISUALISASI_JS):
            if modul.is_file():
                hasil.update(_baca_komponen(str(modul)))
    return hasil


def teks_katalog_komponen(jalur: Path = PAPAN_JS) -> str:
    """Katalog ringkas komponen UI: satu baris per tipe, parameter yang dibaca renderer."""
    baris = []
    for nama, d in sorted(katalog_komponen(jalur).items()):
        param = f" [parameter: {', '.join(d['parameter'])}]" if d["parameter"] else ""
        anak = " (boleh berisi anak)" if d["punya_anak"] else ""
        baris.append(f"- {nama}: {d['keterangan'] or '-'}{param}{anak}")
    return "\n".join(baris)
