# Roadmap NewMotion

Prioritas produk: **Kisah Islami**. Genre komedi, edukasi/NGOPAI, dan cerita anak tetap dipisah sebagai paket genre; pembukaan produksi rutin genre lain menunggu beberapa video Kisah Islami selesai, diperiksa, dan disetujui pemilik.

> **Cakupan dokumen:** status arsitektur di cabang `gpt/integrasi`, bukan pernyataan bahwa seluruh perubahan sudah ada di `main`. Terakhir direkonsiliasi 1 Desember 2026. Papan status tugas tetap hanya `docs/STATUS_PERAPIAN.md`.

## Fondasi produk

- Bot Telegram Mesin KONTEN dan alur produksi naskah, tinjauan, pratinjau, produksi final, serta statistik.
- Jalur hibrida: penulisan naskah, pemeriksaan dalil, pengarahan genre, pemeriksaan visual, narasi/TTS, dan render.
- Jalur manual tanpa LLM: JSON lengkap (visual dan narasi), validasi, narasi, dan render.
- Visual Kisah Islami menggunakan renderer vektor; aturan adab/dalil berada di paket genre dan harus tetap menjadi gerbang sebelum render.
- Detail penggunaan operasional, rahasia, biaya, dan pemecahan masalah ada di `docs/CARA_PAKAI.md`.

## Capaian arsitektur di `gpt/integrasi`

- Tugas 10–25: baseline acuan, katalog kemampuan, gerbang render, pemisahan tanggung jawab, arah dependensi, pemecahan `cerita.js`, modularisasi antrean, dan penghapusan shim/legacy yang telah disetujui.
- Tugas 26A–26C: pemetaan kemampuan, frame acuan delta, dan kontrak/implementasi awal rig. Rincian serta batas bukti tiap tahap ada di log masing-masing.
- Tugas 27: opsi wajah opt-in, katalog UI papan, dan pemindahan renderer benda ke `newmotion/renderer/objek/`. PR #127 telah di-merge ke `gpt/integrasi` pada commit `deea86d4428125c076e41f409a38326a24fe0489`.
- Pemilik proses dan batas antar-lapisan: `docs/TANGGUNG_JAWAB.md`.
- Status fisik migrasi renderer: `docs/PETA_MIGRASI_RENDERER.md`.

## Pekerjaan berikutnya

Urutan kemampuan karakter yang belum selesai:

1. **26D — Anchor universal dan IK:** anchor lintas aset, transformasi lokal/dunia, dan laporan target IK yang tidak terjangkau.
2. **26E — Pose dan gerak:** evaluasi pose/gerak memakai katalog kanonis, rig, dan anchor.
3. **26F — Ekspresi, keringat, lip-sync:** ekspresi lintas sudut dan sinkronisasi visem.
4. **26G — Integrasi karakter–benda:** duduk di jok/kursi/sofa, interaksi setir, dan mendorong mobil. Fitur dorong mobil dari riwayat Tugas 11 telah digabung ke cakupan 26G, bukan pekerjaan terpisah.

Setiap tahap 26D–26G harus mengikuti dependensi, lingkup, dan kriteria selesai di `docs/TUGAS_GPT.md`. Merge ditentukan oleh CI, kontrak, uji perilaku, dan bukti render tanpa kerusakan besar; persetujuan visual rutin pemilik tidak menjadi gerbang merge. Penyempurnaan estetika dilakukan saat pratinjau video produksi.

## Prototipe terpisah

PR #126, **Draf komponen neuron dengan impuls bergerak**, tetap merupakan prototipe terpisah dan berstatus DRAF sampai bukti MP4 pada HEAD terbaru tersedia serta CI lulus. Tidak memerlukan persetujuan visual rutin pemilik; bukan bagian dari Tugas 27 dan belum menjadi kemampuan produksi final.

## Kebersihan PR dan cabang

- PR #117 adalah PR kanonis yang menyelesaikan Tugas 24. PR #115 dan #116 masih tercatat terbuka walaupun pekerjaan tersebut sudah digabung melalui #117; jangan melanjutkan keduanya sebagai jalur implementasi. Penutupan administratif perlu dilakukan terpisah.
- PR #127 sudah merged ke `gpt/integrasi`, bukan otomatis ke `main`.
- Pada pemeriksaan 1 Desember 2026, `gpt/integrasi` 63 commit di depan dan 4 commit di belakang `main`. Empat commit di `main` hanya menambah lalu menghapus tes; pohon berkas `main` kembali identik dengan pohon pada merge-base (`d9179b5f7486f15ac1881b79f065da28d8d76920`), sehingga tidak ada perubahan isi yang perlu disalin ke integrasi. Riwayat commit tetap divergen; jangan menggabungkan 63 commit ke `main` sampai rangkaian produksi diuji dan siap dirilis.

## Studio Alur dan pengembangan fitur

Studio Alur mengikuti `docs/TUGAS_ANTARMUKA.md`; UI-3 dan seterusnya tetap menunggu izin eksplisit pemilik. Permintaan komponen dari naskah nyata mengikuti `docs/ATURAN_KOMPONEN.md`. Jangan membuka pekerjaan paralel baru tanpa instruksi dan dasar bukti.

## Bukan tujuan

- Gambar AI untuk renderer Kisah Islami; visual tetap vektor.
- Workflow otomatis pada setiap push jika tidak diperlukan.
- Menyatukan kebijakan genre ke renderer atau menghapus pemisahan paket genre.
- Menganggap CI hijau sebagai persetujuan visual pemilik.
