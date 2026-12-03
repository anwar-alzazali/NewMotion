# Roadmap NewMotion

Prioritas produk: **Kisah Islami**. Genre komedi, edukasi/NGOPAI, dan cerita anak tetap dipisah sebagai paket genre; produksi rutin genre lain menunggu keputusan pemilik.

> **Cakupan:** keadaan cabang integrasi per 3 Desember 2026. `main` belum menjadi salinan final sampai PR #153 selesai. Status tugas ada di `docs/STATUS_PERAPIAN.md`; pekerjaan yang ditunda hanya berada di `docs/BACKLOG.md`.

## Produk dan alur

- Jalur hibrida: ide/naskah → validasi naskah dan dalil → pengarahan genre → pemeriksaan visual → pratinjau → narasi/TTS → produksi final.
- Jalur manual: JSON lengkap → validasi dan gerbang adab/dalil → narasi bila diperlukan → render final.
- Bot Telegram Mesin KONTEN menjadi antarmuka operasional.
- Visual Kisah Islami digambar vektor oleh renderer NewMotion; aturan genre, adab, dan dalil tetap dimiliki paket genre dan menjadi gerbang wajib sebelum render.

## Arsitektur kanonis

- `newmotion/application/`: orkestrasi use case, antrean, validasi alur, pratinjau dan produksi.
- `newmotion/domain/`: kontrak, katalog, data, registri genre, dan algoritme generik.
- `newmotion/paket_genre/`: kebijakan dan strategi genre; Kisah Islami memiliki sutradara, penjaga adab/dalil, dan narasi.
- `newmotion/renderer/`: renderer visual vektor dan komponen UI.
- `newmotion/pipeline/`: pembentukan HTML, render frame, audio, subtitle, dan MP4.
- `newmotion/infrastructure/`: integrasi LLM, TTS, bot, dan adapter.
- `mesin-video/`: arsip referensi/fixture historis, bukan sumber runtime NewMotion.

## Pekerjaan yang sudah ditutup

- Tugas 10–25: baseline, katalog, gerbang render, pemisahan modul, arah dependensi, pemecahan renderer, antrean, dan penghapusan shim/legacy yang disetujui.
- Tugas 26A–26E: pemetaan, frame acuan delta, rig, anchor universal/IK, serta pose dan gerak.
- Tugas 26G: integrasi motor; kedua tangan mengikuti anchor setang dan kedua kaki mengikuti anchor pijakan pada tiga sampel waktu dengan galat maksimum 1 px. Kursi/sofa dan dorong mobil tidak diklaim selesai.
- Tugas 27–28: paket opt-in wajah/migrasi objek dan rekonsiliasi dokumen.
- MR-02–MR-06: seluruh kelompok renderer visual dan komponen UI dipindahkan.
- MR-07A–MR-07E: pipeline frame, audio, subtitle, orkestrasi, aset dan runtime dipindahkan ke NewMotion. MR-07E membuktikan MP4 mandiri tanpa direktori `mesin-video/`.
- Rincian dan bukti per tahap ada di `docs/log_kerja/` dan `docs/PETA_MIGRASI_RENDERER.md`.

## Pekerjaan tertunda

Tidak ada tugas implementasi aktif yang boleh diasumsikan dari backlog. Item berikut hanya dikerjakan setelah keputusan eksplisit pemilik:

- 26F: matriks validasi ekspresi, keringat, dan lip-sync belum lengkap.
- Anchor Universal: geometri permukaan duduk untuk kursi/sofa.
- Anchor Universal: multi-target tangan untuk mendorong mobil.
- Gaya visual 2,5D: rencana ditunda; SVG tetap jalur bawaan.

Rincian kriteria dan batas ada di `docs/BACKLOG.md`.

## Konsolidasi repository

- PR #152 menutup lingkup 26G dan sudah merged ke `gpt/integrasi`.
- PR #153 adalah satu-satunya PR terbuka yang menggabungkan integrasi ke `main`.
- Pada HEAD PR #153 `39c2d8faa005ddd420ce17e696150b1fabe5c318`, lima workflow sudah sukses dan workflow runtime masih berjalan saat rekonsiliasi ini dibuat. Merge menunggu seluruh pemeriksaan pada HEAD terbaru selesai.
- Setelah merge dan CI `main` lulus, verifikasi bahwa `main` memuat dokumen dan runtime yang sama; baru setelah itu hapus branch remote lain sesuai keputusan pemilik.

## Bukan tujuan

- Menghasilkan visual Kisah Islami dengan gambar AI.
- Menyatukan kebijakan genre ke renderer.
- Mengaktifkan 2,5D tanpa keputusan eksplisit.
- Menganggap CI hijau sebagai pengganti pratinjau video produksi.
