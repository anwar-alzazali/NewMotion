# Peta migrasi renderer: `mesin-video/papan/` → `newmotion/renderer/`

Tujuan: renderer menjadi lapisan milik paket `newmotion`, bebas genre, dengan satu kontrak:
**spesifikasi JSON masuk, frame keluar.** Kelompok pipeline yang sedang dimigrasikan menjadi pemilik
proses frame/audio/MP4; bukan bagian dari renderer visual.

Dokumen ini melacak **pemindahan fisik modul**, bukan pemecahan internal JavaScript. Pemecahan
`cerita.js` pada Tugas 16–23 telah diselesaikan. Modul renderer yang sudah dipindahkan berada di
`newmotion/renderer/`; kelompok yang belum dimigrasikan tetap berada di `mesin-video/papan/`.

## Aturan

1. `newmotion/renderer/` tidak boleh mengimpor `newmotion.paket_genre` (dijaga `tests/test_renderer_lapisan.py`).
2. Pindahkan **satu kelompok per langkah**. Tiap langkah: ubah jalur muat di `pembentuk_html.py`,
   perbarui rujukan, jalankan seluruh tes, dan render ulang satu lembar uji.
3. Adapter `infrastructure/render/papan_lama.py` tetap sampai semua kelompok yang menjadi tanggung jawabnya pindah dan penggantinya terbukti.
4. Urutan muat skrip di `pembentuk_html.py` tidak boleh berubah (tes memeriksanya).
5. Satu PR hanya memindahkan kelompok yang disebutkan; jangan sekaligus mengubah geometri, tampilan, atau kontrak JSON.

## Tahap

| # | File sekarang | Tujuan | Status |
|---|---|---|---|
| 1 | `cerita_benda.js` | `newmotion/renderer/objek/` | **SELESAI — PR #127 merged** |
| 2 | `cerita_latar.js` | `newmotion/renderer/latar/` | **SELESAI — PR #130 merged** |
| 3 | `cerita_wajah.js`, `cerita_pose.js`, `cerita_rig.js`, `karakter/` | `newmotion/renderer/tokoh/` | **SELESAI — PR #131 merged** |
| 4 | `cerita_panggung.js`, `cerita_kait.js`, fungsi `kamera()` dari `cerita_efek.js` | `newmotion/renderer/komposisi/` dan `newmotion/renderer/kamera/` | **SELESAI — PR #132 merged** |
| 5 | `cerita_efek.js`, `cerita_teks.js` | `newmotion/renderer/efek/`, `newmotion/renderer/teks/` | **SELESAI — PR #134 merged** |
| 6 | `papan.js`, `papan.css` (komponen `K.*`) | `newmotion/renderer/komponen_ui/` | **SELESAI — 06A–06E, PR #136 merged** |
| 7 | `render.py`, `audio.py`, `subtitle.py`, `papan_buat.py`, dan seluruh dependensi runtime terkait | `newmotion/pipeline/`, `newmotion/renderer/`, serta aset produksi NewMotion | **SELESAI — MR-07A–07E, PR #138, #140, #142, #144, #145 merged** |

## Di luar renderer

- `newmotion/paket_genre/*`: pengarah naskah, penjaga adab/dalil, dan panduan gaya per genre.
- `newmotion/infrastructure/`: LLM, TTS, bot Telegram, dan adapter proses.
- `newmotion/domain/`: kontrak, data, katalog, dan registri genre.

## Catatan teknis

- `pyproject.toml` harus memasukkan paket JS tujuan agar ikut terpasang.
- Renderer benda berada di `newmotion/renderer/objek/cerita_benda.js`; katalog domain membaca lokasi baru melalui
  `newmotion/renderer/objek/__init__.py` (`CERITA_BENDA_JS`).
- PR #127 dipastikan merged ke `gpt/integrasi` pada 1 Desember 2026, merge commit
  `deea86d4428125c076e41f409a38326a24fe0489`. Blob renderer benda sebelum/sesudah pemindahan identik.
- PR #130 merged ke `gpt/integrasi` pada 1 Desember 2026, merge commit
  `0532c1abcff364a068767581b1ef64242b5e62e0`. Blob `cerita_latar.js` sebelum/sesudah pemindahan identik.
- PR #131 merged ke `gpt/integrasi` pada 1 Desember 2026, merge commit `702ad295619c0dd765c0e0fc08ffac20b7501058`. Blob tiga modul JavaScript identik, katalog dan urutan muat terjaga, CI sukses, Lapis A 0 temuan, dan lembar render pembanding 0 piksel berbeda.
- PR #132 merged ke `gpt/integrasi` pada 1 Desember 2026, merge commit `0b51a9fd83af81ebd4fa97c7e7eb62fd713dfd2d`. `cerita_kait.js` dipindahkan tanpa perubahan; isi panggung hanya berubah pada wiring kamera; badan fungsi kamera dipindahkan identik. Empat workflow CI pada HEAD `c1e6ecc7dab378be448143141fbf387d2733d5bf` seluruhnya sukses.
- PR #134 merged ke `gpt/integrasi` pada 1 Desember 2026, merge commit `8d906074fea3967cf4fc15384639f167fe1cb325`. `cerita_efek.js` dan `cerita_teks.js` berpindah dengan blob identik; pemuat HTML, katalog, validator, tes, dan workflow diarahkan ke paket baru. Tiga workflow CI pada HEAD `0a8a922ee42e5a074ba76ff48089c37373ff9a50` seluruhnya sukses.
- PR #136 **merged** ke `gpt/integrasi` pada 1 Desember 2026, merge commit `4fd125692e8665b9fda2d350f8418677fb9d5dda`. Seluruh 53 komponen `K.*` dan CSS terkait telah dipindahkan; tiga workflow pada HEAD `cd530c1733b10d919e1d35601ac7ff6de87cfcb9` seluruhnya sukses setelah perbaikan baseline tes visual.
- PR #138 **merged** ke `gpt/integrasi` pada 1 Desember 2026, merge commit `23ce79401d8d3f73f4987d3fa5783b61eaa762c1`. Implementasi `render_cepat()` dan `periksa_html()` kini berada di `newmotion/pipeline/frame/render.py`; file lama `mesin-video/papan/render.py` tetap menjadi shim kompatibilitas. Blob implementasi dipindahkan identik; tes lokasi modul, identitas fungsi shim, signature API, dan impor CLI lulus. Workflow runtime dan adab pada HEAD `72fab727b86351526ee9597da740e803ebda80ab` sukses.
- PR #140 **merged** ke `gpt/integrasi` pada 1 Desember 2026, merge commit `3222eaf069907e8776d69a48f6d8ea8c2994a248`. Implementasi `durasi_audio()`, `campur_rekaman()`, `render_audio_final()`, dan `efek_kartu_dalil()` berada di `newmotion/pipeline/audio/audio.py`; `mesin-video/papan/audio.py` menjadi shim. API/signature dipertahankan dan seluruh workflow runtime serta adab pada HEAD `1fc4996fca3bcb44482fa43e0e3698012698fea6` sukses.
- PR #142 **merged** ke `gpt/integrasi` pada 1 Desember 2026, merge commit `4321bfb7d3e74c12fa813e873ba92b802a8fb9c0`. Implementasi `frasa()` dan `pasang_waktu()` berada di `newmotion/pipeline/mp4/subtitle.py`; `mesin-video/papan/subtitle.py` menjadi shim dengan identitas fungsi dan signature tetap. Runtime dan adab pada HEAD `37986b59f39b18a0e7c3aa20675190c32c9dbd37` sukses.
- PR #144 **merged** ke `gpt/integrasi` pada commit `98289c16ae5f179ea142f9efecbebf6b5fd84418`; orkestrasi kini berada di `newmotion/pipeline/produksi.py`. Runtime #46686358903, karakter #46686359001, dan adab #46686358838 pada HEAD `5f06ebb153c7231c05d2621c5e291cd39ac822c0` sukses.
- MR-07D memindahkan orkestrasi, tetapi belum memutus ketergantungan: `produksi.py` masih mengimpor paket `papan` dari `mesin-video/`; audio masih memakai `papan_suara.py`/`papan_musik.py`; pembentuk HTML masih membaca `papan.js`, `papan.css`, `cerita.js`, font, dan ikon dari lokasi lama.
- MR-07E menutup migrasi pada PR #145, merged ke `gpt/integrasi` pada 2 Desember 2026 (merge commit `231869408dbeae8b804d58ff8c5fcbaec950b390`). Enam pemeriksaan CI pada HEAD `a080a75617f4e41ac6d13c1014cde15d22745975` lulus. Tes batas memastikan sumber runtime NewMotion tidak mengimpor/membaca `mesin-video`, enam shim lintas-repo sudah tidak ada, dan produksi menghasilkan MP4 dalam lingkungan yang hanya berisi paket `newmotion/`.
- Bukti MP4 berada pada artefak CI `bukti-uji-46702726441`: H.264 1080×1920, 30 fps, audio AAC 44,1 kHz mono, durasi 61,4 detik. Uji baseline karakter pada CI membuktikan seluruh lembar bawaan identik (0 piksel berbeda) dan Lapis A 0 temuan.
- Tahap 7 selesai; `mesin-video/` tetap boleh ada sebagai arsip, fixture baseline, dan alat historis, tetapi bukan sumber atau dependensi runtime NewMotion.
- Status pada tabel diperbarui hanya setelah PR tahap terkait merged dan pemeriksaan kontrak/CI pada HEAD hasil merge selesai. PR terbuka atau branch yang sekadar memuat file tujuan belum berarti tahap selesai.
