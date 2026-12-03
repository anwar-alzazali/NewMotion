# Piring yang Selalu Tersisa — pekerjaan komponen dan pratinjau

Tanggal: 3 Desember 2026
Branch: `tugas-komponen-piring-tersisa`
Dasar: `docs/TUGAS_GPT.md`, `docs/ATURAN_KOMPONEN.md`, `docs/FORMAT_PAPAN_MANUAL.md`

## Tujuan

Membuat pratinjau visual cerita fiktif inspiratif “Piring yang Selalu Tersisa” menggunakan renderer dan pipeline kanonis NewMotion. Pratinjau harus selesai dan ditinjau pemilik sebelum TTS/narasi dibuat.

## Tabel kebutuhan visual

| Beat | Visual yang dibutuhkan | Sudah ada? | Keputusan |
|---|---|---|---|
| 1 | Piring berisi nasi dengan uap hangat, close-up sebagai hook | Tidak ada objek piring di katalog | Tambah objek generik `piring` dengan parameter animasi `isi` dan `hangat` |
| 2 | Teras rumah malam, ayah meninggalkan makanan, anak mengamati | Ruang `teras`, boneka, dan objek `rumah_kampung` tersedia | Pakai kemampuan yang ada |
| 3 | Gang kampung malam, ayah berjalan dan anak mengikuti | Ruang `kampung`, pose/aksi `jalan` tersedia | Pakai kemampuan yang ada |
| 4 | Ruang tamu sederhana, lelaki tua duduk, meja dan piring | Ruang `tamu`, `meja`, `kursi`, pose `duduk` tersedia | Pakai kemampuan yang ada |
| 5 | Isi piring berkurang dan ekspresi lelaki tua berubah | Parameter baru `isi`/ `hangat` pada `piring`; ekspresi tokoh tersedia | Animasikan keadaan piring; gunakan ekspresi `lega` |
| 6 | Ayah menjelaskan, anak tersentuh | Pose `jelaskan`, `tangan_dada` tersedia | Pakai kemampuan yang ada |
| 7 | Ketiganya bersama pada suasana sore | Ruang `teras`, boneka dan ekspresi tersedia | Pakai kemampuan yang ada |

Komponen baru/diubah: **1** (batas maksimal 5).

## Perubahan

- Menambahkan objek generik `piring` di `newmotion/renderer/objek/cerita_benda.js`.
- `isi` dan `hangat` dibaca melalui `v(...)`, sehingga keduanya dapat dianimasikan.
- Menambahkan pemeriksaan katalog di `tests/test_pustaka_benda.py`.
- Mencatat kebutuhan `piring` berstatus `draf` pada antrean kebutuhan renderer.
- Menambahkan papan tujuh adegan `newmotion/data/kisah/piring_tersisa.json`.
- Menambahkan workflow pratinjau yang tidak memasukkan `narasi`, `suara`, atau `rekaman`, tidak menyediakan secret ElevenLabs, dan mengirim MP4 senyap ke Telegram setelah render dan pemeriksaan.
- Workflow mengunggah artefak pratinjau dan lembar bukti dua keadaan komponen.

## Independensi NewMotion

Jalur render memanggil `newmotion.application.jalur_manual`, yang memakai `newmotion.application.gerbang_render` dan `newmotion.pipeline`. Tidak ada perintah atau impor `mesin-video` dalam workflow pratinjau. Workflow runtime NewMotion juga menjalankan tes isolasi MP4 tanpa direktori `mesin-video`.

## Gerbang suara

Pratinjau dibuat tanpa narasi/TTS dan tanpa berkas suara/rekaman. Produksi suara belum dimulai. Tahap suara hanya dilakukan setelah pemilik menyetujui visual di Telegram.

## Bukti

- Workflow pratinjau: run #4, sedang berjalan saat log ini ditulis.
- Workflow runtime: run #1997, sedang berjalan saat log ini ditulis.
- Belum ada klaim Telegram berhasil terkirim atau render lulus sebelum kedua workflow menyelesaikan pemeriksaan.
- Persetujuan visual dan merge komponen menunggu pemilik.
