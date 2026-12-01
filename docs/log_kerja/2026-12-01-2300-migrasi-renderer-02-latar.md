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
Perubahan diajukan melalui PR; hasil CI dan render dicatat setelah tersedia. Tidak mengklaim
tes atau kesamaan piksel sebelum workflow pada HEAD PR selesai.

## Batas lanjutan
Tidak memulai migrasi tahap 3 atau pekerjaan 26D–26G/2,5D dalam PR ini.
