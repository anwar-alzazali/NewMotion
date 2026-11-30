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
