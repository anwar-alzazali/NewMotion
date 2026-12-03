"""Katalog komponen UI papan (K.<tipe>) dibaca dari kode, berlaku untuk semua genre."""
import re
from pathlib import Path

from newmotion.application.katalog_renderer import (
    KOMPONEN_UI_DASAR_JS,
    KOMPONEN_UI_LANJUTAN_JS,
    KOMPONEN_UI_INFORMASI_JS,
    KOMPONEN_UI_VISUALISASI_JS,
    PAPAN_JS,
    katalog_komponen,
    teks_katalog_komponen,
)


def test_semua_komponen_di_papan_dan_modul_masuk_katalog():
    pola = r"^\s*K\.([a-z_0-9]+) *= *\(s\) *=>"
    teks_papan = Path(PAPAN_JS).read_text(encoding="utf-8")
    teks_modul = Path(KOMPONEN_UI_DASAR_JS).read_text(encoding="utf-8")
    teks_lanjutan = Path(KOMPONEN_UI_LANJUTAN_JS).read_text(encoding="utf-8")
    teks_informasi = Path(KOMPONEN_UI_INFORMASI_JS).read_text(encoding="utf-8")
    teks_visualisasi = Path(KOMPONEN_UI_VISUALISASI_JS).read_text(encoding="utf-8")
    nama = set(re.findall(pola, teks_papan, re.M))
    nama.update(re.findall(pola, teks_modul, re.M))
    nama.update(re.findall(pola, teks_lanjutan, re.M))
    nama.update(re.findall(pola, teks_informasi, re.M))
    nama.update(re.findall(pola, teks_visualisasi, re.M))
    assert nama and nama == set(katalog_komponen())


def test_parameter_dan_anak_terbaca():
    k = katalog_komponen()
    assert {"kolom", "baris"} <= set(k["tabel"]["parameter"])
    assert k["kartu"]["punya_anak"] and not k["grafik"]["punya_anak"]
    assert "sorot" in k["grafik"]["parameter"]


def test_teks_katalog_komponen_memuat_semua_parameter():
    t = teks_katalog_komponen()
    assert "- tabel:" in t and "- grafik:" in t
    assert "[parameter: awalan, desimal, dur, jenis, judul, label, maks, mulai, nilai, satuan, sorot]" in t


def test_bekal_memuat_komponen_ui():
    from newmotion.application.jalur_manual import bekal
    assert "Komponen UI papan" in bekal() and "- donat:" in bekal()
