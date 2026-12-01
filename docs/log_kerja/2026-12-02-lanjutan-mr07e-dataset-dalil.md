# Log kerja MR-07E — dataset dalil pada uji produksi mandiri

Tanggal: 2 Desember 2026  
PR: #145 — `migrasi-pipeline-07e-mandiri`  
HEAD sebelum perubahan: `5649857670a1a16874a75a95a4e9ac2a514bbb86`

## Pemeriksaan CI

Pada HEAD tersebut, lima workflow lulus dan workflow `Uji runtime NewMotion` gagal. Seluruh 629 tes Python lulus, termasuk `tests/test_pipeline_isolasi.py`. Kegagalan terjadi pada langkah produksi nyata menggunakan `newmotion/data/kisah/firaun1.json`.

Lingkungan uji sengaja hanya menyalin direktori `newmotion/`. Dataset hadis tidak disimpan di git; adapter dalil mencari dataset pada `data/hadis/` di akar lingkungan proyek. Saat produksi memverifikasi kartu `HR. Tirmidzi 3537`, berkas `tirmidhi.json.gz` belum tersedia. Penjaga dalil menolak render dengan benar (gagal-tertutup). Ini bukan alasan untuk melewati atau menonaktifkan penjaga.

## Perubahan

Workflow `.github/workflows/test-runtime.yml` diperbarui agar, setelah menyalin paket NewMotion ke lingkungan sementara yang tidak memiliki `mesin-video/`, ia menjalankan modul resmi:

`python -m newmotion.paket_genre.kisah_islami.dalil.unduh_hadis --kitab tirmidhi --keluar <lingkungan>/data/hadis`

Baru setelah dataset sumber tersedia, workflow menjalankan produksi `firaun1.json` dan memeriksa MP4 serta trek audio dengan `ffprobe`. Tidak ada perubahan pada kebijakan verifikasi dalil, spek kisah, atau renderer.

Commit perubahan workflow: `900fdc20caaf6287c9efab58fe305d9efb5d5ecc`.

## Status

Perubahan sudah dikirim ke branch PR #145. Hasil CI untuk commit ini masih harus diperiksa. MR-07E belum dinyatakan selesai; baseline visual, audit seluruh sisa referensi legacy, dan bukti MP4 yang berhasil tetap menjadi kriteria wajib.
