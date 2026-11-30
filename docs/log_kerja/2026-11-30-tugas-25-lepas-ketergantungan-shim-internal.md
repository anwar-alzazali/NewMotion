# Tugas 25 — Lepas ketergantungan shim internal

Tanggal: 30 November 2026

## Perubahan

- Implementasi penjaga format papan lama tetap berada di `newmotion/paket_genre/kisah_islami/penjaga_tokoh.py`.
- Jalur pemeriksaan format lama pada `periksa_adab_tokoh` kini memanggil `periksa_tokoh_suci` langsung dari modul kanonis, bukan mengimpor `penjaga_tokoh_legacy.py`.
- Tes regresi ditambahkan untuk memastikan jalur format lama tetap dijalankan melalui implementasi kanonis tanpa ketergantungan shim internal.

## Audit pemanggil yang telah diperiksa

- `mesin-video/papan/penjaga_tokoh_suci.py` masih menjadi shim kompatibilitas yang meneruskan API ke modul aktif.
- `newmotion/paket_genre/kisah_islami/penjaga_tokoh_legacy.py` masih menjadi shim ekspor API lama.
- `tests/test_adab_tokoh.py` masih mengimpor shim legacy untuk menguji kompatibilitas; pemanggilan ini disengaja selama masa transisi.
- Manifest paket genre masih mencatat lokasi modul lama dalam metadata `modul_legacy`.
- Pemeriksaan sejumlah modul renderer, adapter, aplikasi, paket genre, dan tes tidak menemukan pemanggilan produksi tambahan terhadap modul legacy. Pemeriksaan ini belum menjadi bukti menyeluruh bahwa seluruh pemanggil eksternal telah hilang.
- Shim `mesin-video/papan/penjaga_dalil.py` dan kontrak pengujian dalil tidak diubah pada tahap ini.

## Batas dan status

- Tidak ada aturan adab atau dalil yang dihapus atau dilonggarkan.
- Tidak ada shim atau modul legacy yang dihapus.
- Penghapusan tetap tertahan sampai inventaris pemanggil menyeluruh, uji kesetaraan/batas, dan persetujuan tertulis pemilik tersedia.
- CI PR tahap ini belum diperiksa pada saat log dibuat.


## Persetujuan tertulis pemilik — 30 November 2026

Pemilik memberikan persetujuan tertulis untuk menghapus tiga shim berikut:

- `newmotion/paket_genre/kisah_islami/penjaga_tokoh_legacy.py`
- `mesin-video/papan/penjaga_tokoh_suci.py`
- `mesin-video/papan/penjaga_dalil.py`

### Syarat dan batas pelaksanaan yang disetujui

1. Inventaris pemanggil dari audit Claude dicatat di sini: **nol pemanggil produksi** terhadap ketiga shim. Pemanggilan yang tersisa hanya untuk uji kompatibilitas shim dan metadata manifest; keduanya ditangani sesuai butir berikut.
2. Enam kasus uji perilaku di `tests/test_adab_tokoh.py` (satu uji penolakan format lama dan lima kasus parametrik pengenalan kategori nur) diarahkan langsung ke `penjaga_tokoh.py`. Isi dan asersi perilaku tes tidak diubah.
3. Tiga tes yang hanya memeriksa penerusan/identitas shim dihapus bersama shim terkait.
4. Entri `modul_legacy` untuk `penjaga_dalil` dan `penjaga_tokoh_suci` dihapus; kontrak daftar pada `tests/test_genre.py` disesuaikan.
5. Implementasi `newmotion/paket_genre/kisah_islami/penjaga_dalil.py` tidak disentuh. Aturan adab dan dalil tidak boleh dilemahkan.
6. Pelaksanaan hanya satu putaran. Jika CI gagal, status tugas diubah menjadi `MACET` dan hasil dilaporkan; tidak dilakukan putaran perbaikan kedua tanpa instruksi baru.
7. Status Tugas 25 hanya boleh diubah setelah CI hijau.

Persetujuan ini merupakan otorisasi pemilik untuk penghapusan tiga shim yang disebutkan di atas, dengan seluruh batas dan syarat tersebut.


## Hasil akhir — 30 November 2026

- PR #120 berhasil di-squash-merge ke `gpt/integrasi` setelah seluruh workflow CI pada head `3b3eed932effa9626741ab4f306511df994b684e` hijau.
- Uji adab tokoh: lulus.
- Uji verifikasi dalil: lulus.
- Uji runtime NewMotion: lulus, termasuk sintaks Python/JavaScript, Ruff, uji Python, uji bot, uji tokoh lapis A, unggah bukti, dan CLI.
- Ketiga shim yang disetujui telah dihapus. Implementasi kanonis penjaga dalil di paket genre tidak diubah.
- Tugas 25 dinyatakan `SELESAI` setelah CI hijau.
- Merge commit: `7063bad0622559c6e43ba648680683429bf55d06`.
