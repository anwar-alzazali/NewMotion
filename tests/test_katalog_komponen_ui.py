"""Katalog komponen UI papan (K.<tipe> di papan.js) dibaca dari kode, berlaku untuk semua genre."""
import re
from pathlib import Path

from newmotion.application.katalog_renderer import PAPAN_JS, katalog_komponen, teks_katalog_komponen


def test_semua_komponen_di_papan_js_masuk_katalog():
    teks = Path(PAPAN_JS).read_text(encoding="utf-8")
    nama = set(re.findall(r"^  K\.([a-z_0-9]+) *= *\(s\) *=>", teks, re.M))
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
