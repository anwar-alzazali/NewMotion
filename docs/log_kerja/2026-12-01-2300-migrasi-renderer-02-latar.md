# Log kerja — MR-02: migrasi fisik renderer latar

Tanggal: 1 Desember 2026
Repo: `anwar-alzazali/NewMotion`
Basis: `gpt/integrasi` pada `53ca3c114ad8fa7d34b142a32bd268c08e4e43ff`
Branch: `migrasi-renderer-02-latar` → `gpt/integrasi`

## Target terukur
Memindahkan hanya `cerita_latar.js` dari `mesin-video/papan/` ke `newmotion/renderer/latar/`.
Konten JavaScript harus identik; urutan pemuatan (latar sebelum benda, lalu rig, kait, pose,
wajah, teks, efek, panggung, bootstrap) tidak berubah; inventaris latar/tanah/ruang tetap sama;
jalur renderer bebas dari impor paket genre.

## Perubahan
- Memindahkan blob `cerita_latar.js` tanpa mengubah isinya.
- Menambah paket `newmotion.renderer.latar` dengan konstanta jalur kanonis.
- Mengubah satu titik pembacaan latar di `pembentuk_html.py`; urutan penggabungan JS dipertahankan.
- Memperbarui pemeriksaan `node --check` di workflow runtime dan fixture sumber `tests/test_renderer_efek.py` agar menunjuk lokasi baru.
- Mengarahkan fixture inventaris latar pada `tests/test_frame_acuan.py` ke lokasi baru.
- Menambah tes lokasi modul, pembacaan HTML, dan urutan relatif latar terhadap benda.
- Papan status menandai MR-02 DIKERJAKAN.

## Tidak diubah
Tidak mengubah geometri, palet, parameter, seed, waktu, urutan lapisan, kontrak JSON, CSS,
renderer benda, karakter, kamera, efek, audio, atau penjaga adab/dalil. Workflow hanya diperbarui pada jalur pemeriksaan sintaks file yang dipindahkan.

## Kriteria verifikasi
1. Blob sumber sebelum/sesudah sama.
2. Tes lapisan renderer dan tes frame acuan lulus.
3. Seluruh suite runtime CI lulus pada HEAD PR terbaru.
4. Render frame acuan latar/ruang tetap identik dengan bukti baseline yang ada.

## Hasil
- PR #130 merged ke `gpt/integrasi` pada commit `0532c1abcff364a068767581b1ef64242b5e62e0`.
- HEAD PR `92b2e04878a9255c45fbfc8e3cda8afb7918642f`: workflow runtime run `46607966352` sukses; seluruh langkah job selesai, termasuk pytest, uji tokoh lapis A (0 temuan), render lembar bukti, dan CLI.
- Blob sumber lama `mesin-video/papan/cerita_latar.js` dan blob tujuan `newmotion/renderer/latar/cerita_latar.js` sama-sama `f573df6ade1dfe1cf4d57b8a4e5eb5a787ccfccc`.
- Artefak `bukti-uji-46607966352` memuat `frame-acuan-latar-ruang.png` yang merender semua variasi latar/tanah/ruang dari HTML pada jalur baru. Karena blob JS identik dan tes jalur/urutan muat lulus, migrasi ini tidak mengubah implementasi gambar.
- Tidak mengklaim pembandingan piksel lintas dua implementasi: yang dipindahkan adalah blob identik, bukan modifikasi algoritme.
- Papan status dan peta migrasi diperbarui setelah merge; MR-02 ditandai SELESAI.

## Batas lanjutan
Tidak memulai migrasi tahap 3 atau pekerjaan 26D–26G/2,5D dalam PR ini.
