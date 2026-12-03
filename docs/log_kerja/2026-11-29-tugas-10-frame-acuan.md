# Log kerja — Tugas 10: matriks dan frame acuan menyeluruh

Tanggal: 29 November 2026  
Cabang: `tugas-10-frame-acuan`  
Basis: `gpt/integrasi`

## Pekerjaan

- Menyusun manifest kemampuan renderer dan indeks kasus terpisah.
- Menginventarisasi 142 jenis benda dan 309 pasangan parameter benda.
- Memetakan 16 palet, 5 jenis tanah, 11 jenis ruang dalam tiga waktu, 39 pose dalam lima sudut, 34 gerak, satu jadwal transisi multiwaktu, sembilan jenis teks, sembilan efek, delapan variasi latar tambahan, dan 13 variasi transisi termasuk serah terima benda.
- Menambahkan pemeriksaan bahwa inventaris dan indeks kasus konsisten dengan sumber renderer dan kamus gerak.
- Menambahkan pembangkitan lembar visual kandidat untuk benda, parameter, latar/ruang, pose, gerak, teks, efek, dan transisi.
- Menambahkan matriks cakupan dan aturan gerbang persetujuan pemilik.

## Batasan dan status

- Tidak mengubah renderer, spek cerita, aset produksi, audio, atau video lama.
- Tidak menimpa baseline visual lama.
- Manifest dan lembar yang dihasilkan masih berstatus kandidat.
- Tugas belum boleh ditandai selesai sebelum CI lulus dan pemilik menyetujui seluruh artefak visual.

## Verifikasi

Setiap kasus merujuk ke pembangkit spek deterministik di `tests/test_frame_acuan.py`; indeks kasus tidak lagi menunjuk ke dirinya sendiri. Verifikasi otomatis dan render menyeluruh dijalankan melalui GitHub Actions pada PR. Run 46255760113 pada commit 30fd740 berhasil dan menghasilkan artefak kandidat 47 berkas, termasuk lembar semua benda, tujuh lembar parameter, latar/ruang, teks/efek/transisi, jadwal gerak, pose, dan gerak. Pemeriksaan visual awal menunjukkan parameter efek perlu diselaraskan dan inventaris transisi perlu mencakup masuk tokoh serta glitch/kilat adegan. Fixture dan inventaris diperluas menjadi 774 kasus; CI final pada commit 331ccda masih berjalan. Artefak kandidat belum disetujui sebagai baseline.
