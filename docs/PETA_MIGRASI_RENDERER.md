# Peta migrasi renderer: `mesin-video/papan/` → `newmotion/renderer/`

Tujuan migrasi telah tercapai: renderer visual dan pipeline produksi menjadi milik paket NewMotion, bebas dari ketergantungan runtime pada repo `mesin-video/`. Kontrak produksi adalah **spesifikasi JSON masuk, frame/video keluar**.

Dokumen ini mencatat perpindahan fisik modul dan bukti historis tiap tahap. Pemecahan internal `cerita.js` (Tugas 16–23) juga telah diselesaikan. Seluruh tahap pada tabel di bawah berstatus selesai; tidak ada kelompok renderer aktif yang tertinggal dalam rencana migrasi ini.

## Keputusan arsitektur akhir

1. `newmotion/renderer/` tidak mengimpor paket genre; aturan tersebut dikunci oleh tes batas lapisan.
2. Renderer visual berada di `newmotion/renderer/`; HTML, frame, audio, subtitle, MP4 dan orkestrasi berada di `newmotion/pipeline/`.
3. Paket genre memiliki kebijakan/sutradara/penjaga, bukan renderer generik.
4. Urutan muat skrip dan kontrak JSON dipertahankan selama pemindahan.
5. `mesin-video/` boleh tetap ada sebagai arsip referensi, fixture baseline, dan alat historis, tetapi tidak boleh menjadi sumber runtime NewMotion.
6. Tahap migrasi dinyatakan selesai setelah PR terkait merged dan CI/tes pada HEAD yang dicatat lulus.

## Tahap

| # | Sumber historis | Tujuan kanonis | Status |
|---|---|---|---|
| 1 | `cerita_benda.js` | `newmotion/renderer/objek/` | **SELESAI — PR #127 merged** |
| 2 | `cerita_latar.js` | `newmotion/renderer/latar/` | **SELESAI — PR #130 merged** |
| 3 | `cerita_wajah.js`, `cerita_pose.js`, `cerita_rig.js`, `karakter/` | `newmotion/renderer/tokoh/` | **SELESAI — PR #131 merged** |
| 4 | `cerita_panggung.js`, `cerita_kait.js`, kamera | `newmotion/renderer/komposisi/`, `kamera/` | **SELESAI — PR #132 merged** |
| 5 | `cerita_efek.js`, `cerita_teks.js` | `newmotion/renderer/efek/`, `teks/` | **SELESAI — PR #134 merged** |
| 6 | `papan.js`, `papan.css`, komponen `K.*` | `newmotion/renderer/komponen_ui/` | **SELESAI — PR #136 merged** |
| 7 | frame, audio, subtitle, orkestrasi, aset dan dependensi runtime | `newmotion/pipeline/`, `newmotion/renderer/`, aset NewMotion | **SELESAI — PR #138, #140, #142, #144, #145 merged** |

## Bukti penutupan

- PR #127: renderer benda dipindahkan; blob identik.
- PR #130: renderer latar dipindahkan; blob identik.
- PR #131: modul tokoh dipindahkan; katalog dan urutan muat terjaga, CI dan pembanding render lulus.
- PR #132: kait/panggung/kamera dipindahkan; fungsi kamera dipindahkan identik dan empat workflow lulus.
- PR #134: renderer efek/teks dipindahkan dengan blob identik; tiga workflow lulus.
- PR #136: seluruh 53 komponen `K.*` dan CSS terkait dipindahkan; tiga workflow lulus.
- PR #138, #140, #142, #144: pipeline frame, audio, subtitle, dan orkestrasi dipindahkan bertahap; API lama dijaga sementara selama migrasi.
- PR #145 (MR-07E): seluruh shim lintas-repo yang tersisa dihapus; tes isolasi membuktikan produksi dapat berjalan tanpa direktori `mesin-video/`. Enam pemeriksaan pada HEAD `a080a75617f4e41ac6d13c1014cde15d22745975` sukses.
- Artefak CI `bukti-uji-46702726441` memuat MP4 H.264 1080×1920, 30 fps, audio AAC 44,1 kHz mono, durasi 61,4 detik. Uji baseline karakter mencatat 0 piksel berbeda dan Lapis A 0 temuan.
- Log per tahap berada di `docs/log_kerja/`; log historis tidak diubah.

## Di luar cakupan migrasi

- `newmotion/paket_genre/*`: sutradara, penjaga adab/dalil, narasi, dan panduan genre.
- `newmotion/infrastructure/*`: LLM, TTS, bot Telegram, dan adapter layanan.
- `newmotion/domain/*`: kontrak, data, katalog, registri genre, dan algoritme generik.

**Status akhir:** migrasi renderer MR-02–MR-07E selesai. Tidak ada alasan untuk mempertahankan shim lintas-repo sebagai jalur produksi. Perubahan berikutnya harus bekerja langsung pada lokasi kanonis NewMotion.
