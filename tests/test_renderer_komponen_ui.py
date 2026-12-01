"""Kontrak migrasi komponen dasar papan ke paket renderer."""
import shutil
import subprocess
from pathlib import Path

from newmotion.domain.katalog_renderer import (
    KOMPONEN_UI_DASAR_JS,
    KOMPONEN_UI_LANJUTAN_JS,
    katalog_komponen,
)

AKAR = Path(__file__).resolve().parents[1]
PAPAN_JS = AKAR / "mesin-video" / "papan" / "papan.js"
PEMBENTUK = AKAR / "mesin-video" / "papan" / "pembentuk_html.py"

JENIS_DASAR = {
    "kartu", "kolom", "baris", "spasi", "tempel", "stempel", "teks",
    "sorot", "pil", "gambar", "tanda", "menu", "produk",
}
JENIS_LANJUTAN = {
    "hitung", "rute", "terminal", "kanvas", "ulasan", "seleksi", "ikon",
    "lencana", "angka", "jam", "progress", "sensor", "notifikasi", "chat",
}


def test_registrasi_modul_dasar_mengisi_registri_k():
    node = shutil.which("node")
    if node is None:
        import pytest
        pytest.skip("Node.js tidak tersedia")
    program = r"""
const fs = require("fs");
const assert = require("assert");
global.window = {};
eval(fs.readFileSync(process.argv[1], "utf8"));
const K = {};
const kosong = () => {};
window.daftarKomponenDasar({
  K, clamp: kosong, ease: kosong, back: kosong, esc: kosong, fm: kosong,
  el: kosong, rng: kosong, ticks: kosong, ketikHTML: kosong,
  jumlahKetik: kosong, anak: kosong, updAnak: kosong
});
const aktual = new Set(Object.keys(K));
const harapan = new Set([
  "baris", "gambar", "kartu", "kolom", "menu", "pil", "produk",
  "sorot", "spasi", "stempel", "tanda", "tempel", "teks"
]);
assert.deepStrictEqual(aktual, harapan);
"""
    subprocess.run(
        [node, "-e", program, str(KOMPONEN_UI_DASAR_JS)],
        check=True,
        capture_output=True,
        text=True,
    )



def test_registrasi_modul_lanjutan_mengisi_registri_k():
    node = shutil.which("node")
    if node is None:
        import pytest
        pytest.skip("Node.js tidak tersedia")
    program = r"""
const fs = require("fs");
const assert = require("assert");
global.window = {};
eval(fs.readFileSync(process.argv[1], "utf8"));
const K = {};
const kosong = () => {};
window.daftarKomponenLanjutan({
  K, clamp: kosong, ease: kosong, back: kosong, esc: kosong, fm: kosong,
  el: kosong, rng: kosong, ticks: kosong, ketikHTML: kosong,
  jumlahKetik: kosong, anak: kosong, updAnak: kosong, rupiah: kosong,
  kedip: kosong, HURUF: {}
});
const aktual = new Set(Object.keys(K));
const harapan = new Set([
  "hitung", "rute", "terminal", "kanvas", "ulasan", "seleksi", "ikon",
  "lencana", "angka", "jam", "progress", "sensor", "notifikasi", "chat"
]);
assert.deepStrictEqual(aktual, harapan);
"""
    subprocess.run(
        [node, "-e", program, str(KOMPONEN_UI_LANJUTAN_JS)],
        check=True,
        capture_output=True,
        text=True,
    )


def test_katalog_menggabungkan_komponen_baru_dan_sisa_papan_lama():
    katalog = katalog_komponen()
    assert JENIS_DASAR <= set(katalog)
    assert JENIS_LANJUTAN <= set(katalog)
    assert {"centang", "grafik", "kuis", "donat"} <= set(katalog)


def test_papan_js_tidak_mendefinisikan_ulang_komponen_dasar():
    sumber = PAPAN_JS.read_text(encoding="utf-8")
    modul = KOMPONEN_UI_DASAR_JS.read_text(encoding="utf-8")
    for nama in JENIS_DASAR:
        assert f"K.{nama} = (s) =>" not in sumber
        assert f"K.{nama} = (s) =>" in modul
    for nama in JENIS_LANJUTAN:
        assert f"K.{nama} = (s) =>" not in sumber
    assert "window.daftarKomponenDasar({" in sumber
    assert "window.daftarKomponenLanjutan({" in sumber
    modul_lanjutan = KOMPONEN_UI_LANJUTAN_JS.read_text(encoding="utf-8")
    for nama in JENIS_LANJUTAN:
        assert f"K.{nama} = (s) =>" in modul_lanjutan


def test_pembentuk_memuat_modul_sebelum_mesin_papan():
    sumber = PEMBENTUK.read_text(encoding="utf-8")
    dasar = 'JALUR_KOMPONEN_UI, "dasar.js"'
    lanjutan = 'JALUR_KOMPONEN_UI, "lanjutan.js"'
    mesin = 'HERE, "papan", "papan.js"'
    assert sumber.index(dasar) < sumber.index(lanjutan) < sumber.index(mesin)
