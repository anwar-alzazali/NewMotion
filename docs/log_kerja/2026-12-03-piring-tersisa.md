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
- Memperbaiki jalur manual dengan opsi `--tanpa-suara`; sebelum Telegram, jalur ini memeriksa bahwa MP4 tidak memiliki stream audio dan durasinya cocok dengan `durasi` pada papan.
- Memperbaiki timeline: renderer membaca `cerita.shot[].at`, bukan `durasi` per shot. Papan sekarang menetapkan `at` 0, 5.5, 11, 17, 23, 29, dan 35 detik serta durasi total 43 detik.
- Workflow mengunggah artefak pratinjau dan lembar bukti dua keadaan komponen.

## Independensi NewMotion

Jalur render memanggil `newmotion.application.jalur_manual`, yang memakai `newmotion.application.gerbang_render` dan `newmotion.pipeline`. Tidak ada perintah atau impor `mesin-video` dalam workflow pratinjau. Workflow runtime NewMotion juga menjalankan tes isolasi MP4 tanpa direktori `mesin-video`.

## Gerbang suara

Pratinjau dibuat tanpa narasi/TTS dan tanpa berkas suara/rekaman. Produksi suara belum dimulai. Tahap suara hanya dilakukan setelah pemilik menyetujui visual di Telegram.

## Hasil percobaan dan bukti

- Percobaan pertama (run #5, 4 detik) berhasil terkirim tetapi ditolak sebagai pratinjau: timeline salah dan MP4 memiliki stream audio otomatis. Tidak digunakan sebagai bahan persetujuan.
- Percobaan kedua (run #7) berhasil membuat lembar bukti dan memvalidasi papan tujuh shot/43 detik, tetapi berhenti sebelum Telegram karena validasi membaca objek `Path` seolah-olah dictionary. Bug diperbaiki.
- Percobaan ketiga: workflow pratinjau run #8 (`47038590303`) sedang berjalan pada saat log ini diperbarui. Workflow runtime `47038597713` juga sedang berjalan.
- PR #155 tetap DRAF dan belum di-merge. Persetujuan visual dan merge komponen menunggu pemilik.
- Tidak ada klaim pengiriman Telegram berhasil sampai run #8 selesai dengan sukses.

## Audit setelah pemilik menolak kualitas visual

Run #8 (`47038590303`) **gagal sebelum pengiriman Telegram**. Pemeriksaan visual menemukan hook 32 px, teks di bawah 44 px, dan sejumlah teks melewati batas zona aman. Tidak ada pratinjau yang disetujui.

Uji runtime pada commit sebelumnya juga gagal: 645 lulus, 1 gagal. Kegagalan yang terlihat adalah inventaris benda lama belum menerima entri baru `piring`; langkah pembuktian MP4 tanpa direktori `mesin-video` tidak dijalankan karena tes Python berhenti lebih dahulu.

Revisi storyboard:
- Mengaktifkan akting hidup (`hidup: true`) agar tokoh memakai kedipan, lirikan, napas, dan reaksi.
- Membetulkan lintasan adegan berjalan: kedua tokoh menghadap kanan dan koordinat x bertambah, bukan berkurang.
- Menambahkan jadwal pose, ekspresi, arah mata, dan reaksi bertahap pada adegan ayah, anak, serta lelaki tua.
- Menambahkan aksi mendekat, mengulurkan tangan, menerima roti, dan perubahan ekspresi.
- Menghilangkan stempel kecil, menghapus label judul 32 px, dan menjadikan hook pertama tampil sejak detik 0 dengan ukuran 140 px; teks adegan lain dibatasi 56 px.

Ditambahkan `tests/test_piring_tersisa.py` untuk memeriksa arah lintasan, urutan aksi-reaksi, perpindahan roti, dan gerbang senyap. Workflow pratinjau menjalankan tes ini sebelum render. Semua hasil masih menunggu bukti render aktual dan penilaian visual manusia.

- Run #8 revisi animasi berhenti pada langkah uji khusus karena lingkungan pratinjau belum memasang `pytest`; ini kegagalan konfigurasi workflow, bukan hasil tes papan. Workflow diperbaiki untuk memasang pytest sebelum menjalankan tes. Pengiriman Telegram tetap belum dilakukan.

- Adegan pemberian roti kini memakai mekanisme renderer `serah_terima` yang mengarahkan tangan pemberi dan penerima dengan IK, lalu menetapkan benda pada tangan penerima setelah perpindahan selesai. Objek roti yang sekadar meluncur bebas di layar dihapus.
