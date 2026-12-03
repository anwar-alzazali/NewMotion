# Tugas komponen mosasaurus

Tanggal: 4 Desember 2026
Branch: `tugas-komponen-mosasaurus`
Tujuan PR: `main`

## Pemeriksaan awal
- Membaca `docs/TUGAS_GPT.md` dan `docs/ATURAN_KOMPONEN.md`.
- Dokumen lebih baru `TUGAS_GPT.md` (3 Desember 2026) menetapkan `main`; `ATURAN_KOMPONEN.md` masih menyebut `gpt/integrasi`. Mengikuti dokumen lebih baru; perbedaan dicatat di PR.
- Katalog dan riwayat commit tidak menunjukkan implementasi mosasaurus terdahulu.
- Antrean kebutuhan telah memuat mosasaurus untuk asteroid90 beat 4, status `dibuat`; tidak ditambahkan entri duplikat.
- Tidak mengubah JSON/naskah cerita, benda lama, tokoh, rig, atau renderer lain.

## Implementasi
- Satu cabang benda `mosasaurus` ditambahkan di `newmotion/renderer/objek/cerita_benda.js`.
- `terkam` (0–1) dibaca melalui `v(o.terkam, t, d, 0)` untuk keyframe rahang.
- `arah: -1` menghadap kiri; default menghadap kanan.
- Bentuk vektor bertinta dengan moncong panjang, rahang bergerak, mata kuning, empat sirip dayung, dan ekor pipih.
- Gerak memakai fungsi sinus dan transformasi SVG; tanpa gambar raster atau filter berat.
- Alat bukti visual terpisah dari jalur produksi.

## Pengujian
- Alat bukti: `python -m newmotion.renderer.objek.lembar_mosasaurus`.
- CI menjalankan pemeriksaan sintaks JS, lembar visual, dan `tests/test_referensi_kisah.py`.
- Hasil CI dan catatan keterbatasan diperbarui sebelum penyerahan.
