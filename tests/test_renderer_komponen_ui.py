"""Kontrak migrasi komponen dasar papan ke paket renderer."""
import shutil
import subprocess
from pathlib import Path

from newmotion.domain.katalog_renderer import (
    KOMPONEN_UI_DASAR_JS,
    KOMPONEN_UI_LANJUTAN_JS,
    KOMPONEN_UI_INFORMASI_JS,
    KOMPONEN_UI_VISUALISASI_JS,
    KOMPONEN_UI_CSS,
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
JENIS_INFORMASI = {
    "centang", "daftar", "alur", "lembar", "tombol", "tabel", "login",
    "ponsel", "jendela", "grafik", "kode", "bandingkan", "garis_waktu",
}
JENIS_VISUALISASI = {
    "donat", "kuis", "tanya_ai", "email", "kalender", "meter", "berkas",
    "pencarian", "pengaturan", "gelombang", "prompt", "stopwatch", "layarhp",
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



def test_registrasi_modul_informasi_mengisi_registri_k():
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
window.daftarKomponenInformasi({
  K, el: kosong, fm: kosong, back: kosong, clamp: kosong, ease: kosong,
  ticks: kosong, esc: kosong, jumlahKetik: kosong, kedip: kosong,
  anak: kosong, updAnak: kosong, rupiah: kosong
});
assert.deepStrictEqual(new Set(Object.keys(K)), new Set([
  "centang", "daftar", "alur", "lembar", "tombol", "tabel", "login",
  "ponsel", "jendela", "grafik", "kode", "bandingkan", "garis_waktu"
]));
"""
    subprocess.run(
        [node, "-e", program, str(KOMPONEN_UI_INFORMASI_JS)],
        check=True,
        capture_output=True,
        text=True,
    )



def test_registrasi_modul_visualisasi_mengisi_registri_k():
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
window.daftarKomponenVisualisasi({
  K, clamp: kosong, ease: kosong, back: kosong, esc: kosong, fm: kosong,
  el: kosong, rng: kosong, ticks: kosong, ketikHTML: kosong,
  jumlahKetik: kosong, kedip: kosong
});
assert.deepStrictEqual(new Set(Object.keys(K)), new Set([
  "donat", "kuis", "tanya_ai", "email", "kalender", "meter", "berkas",
  "pencarian", "pengaturan", "gelombang", "prompt", "stopwatch", "layarhp"
]));
"""
    subprocess.run(
        [node, "-e", program, str(KOMPONEN_UI_VISUALISASI_JS)],
        check=True,
        capture_output=True,
        text=True,
    )


def test_katalog_menggabungkan_komponen_baru_dan_sisa_papan_lama():
    katalog = katalog_komponen()
    assert JENIS_DASAR <= set(katalog)
    assert JENIS_LANJUTAN <= set(katalog)
    assert JENIS_INFORMASI <= set(katalog)
    assert JENIS_VISUALISASI <= set(katalog)
    assert {"donat", "kuis", "tanya_ai"} <= set(katalog)


def test_papan_js_tidak_mendefinisikan_ulang_komponen_dasar():
    sumber = PAPAN_JS.read_text(encoding="utf-8")
    modul = KOMPONEN_UI_DASAR_JS.read_text(encoding="utf-8")
    for nama in JENIS_DASAR:
        assert f"K.{nama} = (s) =>" not in sumber
        assert f"K.{nama} = (s) =>" in modul
    for nama in JENIS_LANJUTAN | JENIS_INFORMASI | JENIS_VISUALISASI:
        assert f"K.{nama} = (s) =>" not in sumber
    assert "window.daftarKomponenDasar({" in sumber
    assert "window.daftarKomponenLanjutan({" in sumber
    assert "window.daftarKomponenInformasi({" in sumber
    assert "window.daftarKomponenVisualisasi({" in sumber
    modul_lanjutan = KOMPONEN_UI_LANJUTAN_JS.read_text(encoding="utf-8")
    for nama in JENIS_LANJUTAN:
        assert f"K.{nama} = (s) =>" in modul_lanjutan
    modul_informasi = KOMPONEN_UI_INFORMASI_JS.read_text(encoding="utf-8")
    for nama in JENIS_INFORMASI:
        assert f"K.{nama} = (s) =>" in modul_informasi
    modul_visualisasi = KOMPONEN_UI_VISUALISASI_JS.read_text(encoding="utf-8")
    for nama in JENIS_VISUALISASI:
        assert f"K.{nama} = (s) =>" in modul_visualisasi


def test_pembentuk_memuat_modul_sebelum_mesin_papan():
    sumber = PEMBENTUK.read_text(encoding="utf-8")
    dasar = 'JALUR_KOMPONEN_UI, "dasar.js"'
    lanjutan = 'JALUR_KOMPONEN_UI, "lanjutan.js"'
    informasi = 'JALUR_KOMPONEN_UI, "informasi.js"'
    visualisasi = 'JALUR_KOMPONEN_UI, "visualisasi.js"'
    mesin = 'HERE, "papan", "papan.js"'
    assert sumber.index(dasar) < sumber.index(lanjutan) < sumber.index(informasi) < sumber.index(visualisasi) < sumber.index(mesin)
    css_modul = 'JALUR_KOMPONEN_UI, "komponen_ui.css"'
    assert css_modul in sumber and '"/*__KOMPONEN_UI__*/"' in sumber
    assert KOMPONEN_UI_CSS.is_file()
    gaya = KOMPONEN_UI_CSS.read_text(encoding="utf-8")
    for selector in (".kartu{", ".produk{", ".menu-w{", ".donat{", ".lhp{", ".gambar.logo{"):
        assert selector in gaya
    css_lama = (AKAR / "mesin-video" / "papan" / "papan.css").read_text(encoding="utf-8")
    for selector in ("body{--fg:", "body.gelap,body.biru{--fg:", "\nem{"):
        assert selector not in gaya
        assert selector in css_lama
    assert ".t-putih{" in gaya
    assert ".t-putih{" not in css_lama
    assert ".kartu{" not in css_lama and ".produk{" not in css_lama and ".donat{" not in css_lama and ".gambar.logo{" not in css_lama
    assert "/*__KOMPONEN_UI__*/" in css_lama


def test_gaya_komponen_ui_identik_dengan_baseline_visual():
    """Bandingkan render CSS sebelum MR-06 dengan hasil CSS setelah ekstraksi."""
    import io

    import pytest

    try:
        from PIL import Image, ImageChops
        from playwright.sync_api import sync_playwright
    except ImportError:
        pytest.skip("Pillow atau Playwright tidak tersedia")

    dasar = "05b52d127f6f9f9c2fd5e68984713e9c0157749e"
    hasil = subprocess.run(
        ["git", "show", f"{dasar}:mesin-video/papan/papan.css"],
        cwd=AKAR, capture_output=True, text=True, check=True,
    ).stdout
    css_papan = (AKAR / "mesin-video" / "papan" / "papan.css").read_text(encoding="utf-8")
    css_ui = KOMPONEN_UI_CSS.read_text(encoding="utf-8")
    assert "/*__KOMPONEN_UI__*/" in css_papan
    css_baru = css_papan.replace("/*__KOMPONEN_UI__*/", css_ui)
    assert "/*__KOMPONEN_UI__*/" not in css_baru

    isi = """
    <main class="fixture">
      <section class="kartu"><div class="kartu-judul"><b class="no">1</b> Catatan</div><div class="kartu-isi"><div class="teks">Isi kartu</div><div class="baris-c"><i class="kotak ok">✓</i> Selesai</div></div></section>
      <div class="tempel kuning">Pesan penting <small>Keterangan</small></div>
      <div class="gambar logo">Logo</div>
      <div class="sorot-teks">Teks <span class="tanda">sorotan</span></div>
      <div class="chat"><div class="gel kiri"><span class="nama">Pengguna</span>Halo</div><div class="mengetik">•••</div></div>
      <div class="daftar"><div class="baris-c"><i class="kotak x">×</i> Belum</div><div class="mini-c"><i class="peluru"></i><b class="nomor-d">2</b></div></div>
      <div class="alur v"><div class="simpul oranye">Mulai</div><div class="panah"><i></i><b></b></div><div class="simpul navy">Selesai</div><i class="paket"></i></div>
      <table class="tabel"><tr><th>Nama</th><th>Nilai</th></tr><tr class="b"><td class="sel">A</td><td>10</td></tr></table>
      <div class="form"><h3>Masuk</h3><div class="bidang"><label>Nama</label><div class="kolom fokus">Anwar</div></div><div class="tombol">Kirim</div><div class="hasil">Berhasil</div></div>
      <div class="ponsel"><div class="layar"><div class="teks">Layar ponsel</div></div></div>
      <div class="jendela"><div class="bar"><i></i><i></i><i></i><span>Jendela</span></div><div class="badan">Konten</div></div>
      <div class="grafik"><h4>Grafik</h4><div class="batang-w"><div class="batang hi"><div class="isi-b"></div><span class="lb">A</span><b class="nl">8</b></div></div></div>
      <div class="kode"><span class="ln hi">const nilai = 1;</span><span class="ln">return nilai;</span></div>
      <div class="band"><div class="l"><h4>Kiri</h4><div class="it">A</div></div><div class="r"><h4>Kanan</h4><div class="it">B</div></div></div>
      <div class="notif terang"><span class="ik">!</span><div><b>Info</b><small>Pesan</small></div></div>
      <div class="angka"><div class="n">42</div><div class="lb">Jumlah</div></div>
      <div class="garis-w"><div class="g"><i style="width:60%"></i></div><i class="titik on"></i><span class="titik-t">Tahap<b>1</b></span></div>
      <div class="sensor">Sensor <i class="bar"></i></div>
      <div class="lencana-w"><span class="lencana oranye">Baru</span><span class="lencana hijau">Aktif</span></div>
      <div class="prog"><div class="lb"><span>Progres</span><b>70%</b></div><div class="tr"><i style="width:70%"></i></div></div>
      <div class="jam"><div class="j">12:30</div><div class="lb">Waktu</div></div>
      <div class="ikonbesar"><span class="ik">★</span><div class="lb">Ikon</div></div>
      <div class="baris"><span>Kolom A</span><span>Kolom B</span></div>
      <div class="pil kuning">Pilihan</div>
      <div class="menu-w h"><div class="menu-b on">Aktif</div><div class="menu-b">Lainnya</div></div>
      <div class="produk"><div class="pf">Gambar</div><div class="pi"><div class="pn">Produk</div><div class="ps">Keterangan</div><div class="ph"><s>100</s><b>80</b><small>harga</small></div></div><span class="plabel">Diskon</span></div>
      <div class="hitung"><div class="hk"><b>10</b><span>Detik</span></div><div class="hlb">Hitung</div></div>
      <div class="rute"><svg viewBox="0 0 100 100"><path class="rute-bg" d="M0 0L100 100"/><path class="rute-jalan" d="M0 0L100 100"/></svg><div class="rute-titik on"><i></i><span>Tujuan</span></div><span class="rute-mobil">🚗</span></div>
      <div class="term"><div class="tbar"><i></i><i></i><i></i><span>Terminal</span></div><div class="tisi"><div class="tban">SHELL</div><div class="tl perintah">perintah <b class="pr">uji</b></div><div class="tl alat">alat <b>aktif</b><em>ok</em></div><div class="tl jawab">selesai</div><span class="kr">#</span></div></div>
      <div class="kanvas"><svg viewBox="0 0 100 100"><path class="kabel" d="M0 0L100 100"/></svg><div class="ks oranye"><span class="ik">●</span> Simpul <span class="ok">✓</span></div><i class="kdot"></i></div>
      <div class="ulasan"><div class="bintang"><span class="on">★</span><span>★</span></div><div class="uq">Bagus</div><div class="un">Pengguna</div></div>
      <div class="seleksi-w"><div class="sel-redup"></div><div class="sel-kotak"></div>Area seleksi</div>
      <div class="donat"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40"/></svg><div class="dn"><b>75%</b><span>Nilai</span></div><div class="dl">Donat</div></div>
      <div class="kuis"><div class="kq">Pertanyaan?</div><div class="kt"><i style="width:50%"></i></div><div class="ko benar"><span class="kh">A</span> Jawaban <b class="kx">✓</b></div><div class="ko salah"><span class="kh">B</span> Jawaban <b class="kx">×</b></div></div>
      <div class="tai"><div class="th"><span class="ik">✦</span>Tanya AI</div><div class="tc"><div class="tq"><div class="ta">Jawaban</div></div></div><div class="tin"><span class="tx"><span class="ph">Tulis...</span></span><span class="tk on">➤</span></div></div>
      <div class="email"><div class="eh"><i class="d"></i><i class="d"></i><i class="d"></i><b>Surat</b></div><div class="ef"><span>Ke</span>Alamat</div><div class="eb">Isi email</div><div class="es"><span class="eb2">Kirim</span><span class="ok">Terkirim</span></div></div>
      <div class="kal"><div class="kalh">Desember</div><div class="kg"><span class="hn">S</span><span class="kd on">1</span><span class="kd">2</span></div><div class="kl"><b>Agenda</b></div></div>
      <div class="meter"><svg viewBox="0 0 100 50"><path d="M5 45A45 45 0 0 1 95 45"/></svg><div class="ml"><span>Rendah</span><b>80</b></div></div>
      <div class="berkas-w"><div class="bk"><div class="bf"><i>PDF</i></div>Dokumen</div></div>
      <div class="cari"><div class="cb"><span class="ik">⌕</span>Cari</div><div class="ch"><div class="cr hi"><b>Hasil</b><span>Ringkasan</span></div></div></div>
      <div class="atur"><h4>Pengaturan</h4><div class="ar hi"><div><b>Suara</b><span>Aktif</span></div><div class="sk on"><u></u></div></div></div>
      <div class="gelo"><div class="gp">♫</div><div class="gb"><i style="height:50%"></i><i style="height:80%"></i></div><span class="gw">00:12</span><div class="gt">Gelombang</div></div>
      <div class="prm"><div class="ph2">Prompt <span class="salin on">Salin</span></div><div class="pb">Teks <mark>penting</mark></div></div>
      <div class="stw"><div class="sr hijau"><span class="sl">Proses</span><span class="sb"><i style="width:60%"></i></span><b>60%</b></div></div>
      <div class="lhp"><div class="lhp-st"><span>9:41</span><span>●</span></div><div class="lhp-cari">Cari</div><div class="lhp-g"><i><b></b></i></div><div class="lhp-lb">Layar HP</div></div>
    </main>
    """

    tambahan = """
    .fixture{position:absolute;inset:24px;display:grid;grid-template-columns:repeat(3,1fr);gap:12px;align-items:start;overflow:hidden}
    .fixture>*{min-width:0;max-width:100%;font-size:16px}
    .fixture .produk,.fixture .term,.fixture .ulasan{width:100%}
    .fixture .meter,.fixture .donat{width:100%}
    .fixture .donat svg,.fixture .meter svg{width:100%;height:100px}
    .fixture .lhp{height:220px}
    .fixture .rute,.fixture .kanvas{height:140px}
    .fixture .term .tisi{font-size:14px}
    .fixture .kode{font-size:14px}
    .fixture .angka .n{font-size:44px}
    .fixture .jam .j{font-size:40px}
    .fixture .ikonbesar .ik{font-size:48px}
    .fixture .donat .dn b{font-size:32px}
    .fixture .lhp-lb{font-size:14px}
    """

    def render(css):
        dokumen = (
            "<!doctype html><html lang='id'><head><meta charset='utf-8'><style>"
            + css + "</style><style>" + tambahan
            + "</style></head><body class='gelap'><div id='latar'></div>"
            + isi + "</body></html>"
        )
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True)
            page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
            page.set_content(dokumen, wait_until="load")
            gambar = page.screenshot(full_page=False)
            browser.close()
        return Image.open(io.BytesIO(gambar)).convert("RGBA")

    lama = render(hasil)
    baru = render(css_baru)
    assert lama.size == baru.size
    beda = ImageChops.difference(lama, baru)
    assert beda.convert("RGB").getbbox() is None, "Render komponen UI berubah dari baseline sebelum MR-06"
