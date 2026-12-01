# Peta migrasi renderer: `mesin-video/papan/` → `newmotion/renderer/`

Tujuan: renderer menjadi lapisan milik paket `newmotion`, bebas genre, dengan satu kontrak:
**spesifikasi JSON masuk, frame keluar.** Genre, bot, dan LLM hanya menghasilkan spesifikasi.

## Aturan
1. `newmotion/renderer/` tidak boleh mengimpor `newmotion.paket_genre` (dijaga `tests/test_renderer_lapisan.py`).
2. Pindahkan **satu kelompok per langkah**. Tiap langkah: ubah jalur muat di `pembentuk_html.py`,
   perbarui rujukan (`grep -rn <nama>.js`), jalankan seluruh tes, render ulang satu lembar uji.
3. Adapter `infrastructure/render/papan_lama.py` tetap sampai semua kelompok pindah.
4. Urutan muat skrip di `pembentuk_html.py` tidak boleh berubah (tes memeriksanya).

## Tahap

| # | File sekarang | Tujuan | Status |
|---|---|---|---|
| 1 | `cerita_benda.js` | `renderer/objek/` | **selesai** |
| 2 | `cerita_latar.js` | `renderer/latar/` | rencana |
| 3 | `cerita_wajah.js`, `cerita_pose.js`, `cerita_rig.js`, `karakter/` | `renderer/tokoh/` | rencana (paling banyak rujukan) |
| 4 | `cerita_panggung.js`, `cerita_kait.js` | `renderer/komposisi/` dan `renderer/kamera/` | rencana (perlu memisahkan kamera dari panggung) |
| 5 | `cerita_efek.js`, `cerita_teks.js` | `renderer/efek/`, `renderer/teks/` | rencana |
| 6 | `papan.js`, `papan.css` (komponen `K.*`) | `renderer/komponen_ui/` | rencana (satu blok `(function(){...})()`; pecah per kelompok, `K` dan fungsi bantu dioper sebagai parameter) |
| 7 | `render.py`, `papan_buat.py`, `audio.py`, `subtitle.py` | `pipeline/frame`, `pipeline/audio`, `pipeline/mp4` | rencana |

## Di luar renderer (tetap di tempatnya)
- `paket_genre/*`: pengarah naskah, penjaga adab/dalil, panduan gaya per genre.
- `infrastructure/`: LLM, TTS, bot Telegram, adapter proses.
- `domain/`: kontrak dan data (spesifikasi adegan/tokoh, katalog, registri genre).

## Catatan teknis
- Paket data: `pyproject.toml` memuat `renderer/*/*.js` agar JS ikut terpasang.
- Katalog benda (`domain/katalog_renderer.py`) membaca JS dari lokasi baru; jalurnya satu sumber di
  `newmotion/renderer/objek/__init__.py` (`CERITA_BENDA_JS`).
