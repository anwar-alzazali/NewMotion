# Matriks cakupan frame acuan renderer

Status: **kandidat; belum menjadi baseline yang disetujui pemilik**.

Tugas 10 menetapkan pembanding visual untuk renderer yang sudah ada. Inventaris ini diambil dari
kontrak pada cabang dasar `gpt/integrasi`; tidak menambah kemampuan renderer dan tidak mengubah
spesifikasi cerita maupun hasil video lama.

## Cakupan terukur

| Keluarga | Inventaris | Kasus |
|---|---:|---:|
| Benda renderer | 142 jenis | 142 |
| Parameter benda | 309 pasangan jenis-parameter; 99 parameter animasi | 309 |
| Palet latar | 16 | 16 |
| Variasi latar | 8: intensitas langit, malam, matahari, gambar latar, redup, mode cerah | 8 |
| Tanah | 5 (garis bawaan + 4 tekstur) | 5 |
| Ruang | 11 jenis × 3 waktu (siang, sore, malam) | 33 |
| Pose | 39 pose × 5 sudut | 195 |
| Gerak | 34 nama pada kontrak Python | 34 |
| Jadwal transisi gerak | 1 jadwal berisi 34 aksi, sampel sebelum/peralihan/setelah tiap transisi | 1 |
| Teks | 9 bentuk: teks, subtitle, sapuan, neon, kata-per-kata, dialog/gelembung, urutan, meteran, label panggung | 9 |
| Efek | 9: debu, hujan, panas, retak, resap, naungan, kerumunan, hentak kamera, guncang kamera | 9 |
| Transisi renderer | 13 jenis: 4 masuk kartu, 4 masuk tokoh, 3 glitch adegan, 1 kilat potong, 1 serah terima benda | 13 |
| **Total** |  | **774 kasus** |

Daftar parameter setiap benda dan penanda parameter animasinya disimpan di
`tests/data/frame_acuan/manifest.json`. Indeks kasus, waktu sampel, resolusi, identitas kemampuan,
dan tautan ke pembangkit spek uji disimpan di `tests/data/frame_acuan/kasus.json`. Setiap kasus
menunjuk ke `tests/test_frame_acuan.py`, tempat spek render keluarga kasus dibangun secara deterministik.

## Kontrak setiap kasus

- Resolusi kanonis: **1080 × 1920**.
- Setiap kasus memiliki ID unik, kategori, identitas kemampuan, sumber spek, dan waktu sampel.
- Setiap pasangan jenis benda-parameter mempunyai kasus tersendiri. Parameter animasi diuji pada
  keadaan awal dan akhir; parameter lain memakai nilai uji yang tercatat.
- Pose diuji pada lima sudut: depan, tiga perempat, samping, samping kiri, dan belakang.
- Gerak memiliki beberapa waktu sampel; jadwal gabungan memuat seluruh nama gerak dan sampel
  sebelum, saat, serta setelah perpindahan aksi.
- Ruang diuji pada tiga kondisi waktu. Palet dan jenis tanah memiliki kasus masing-masing.
- Teks, efek, serta transisi mempunyai identitas kasus tersendiri.

## Bukti dan persetujuan

Uji `tests/test_frame_acuan.py` membandingkan inventaris terhadap sumber renderer dan memastikan
tidak ada kategori/kemampuan yang terlewat dari indeks kasus. CI menghasilkan lembar visual kandidat
untuk semua benda dan parameter, latar/tanah/ruang, teks/efek/transisi, serta jadwal gerak.
Lembar pose per sudut dan lembar aksi juga dihasilkan oleh uji tokoh.

Berkas kandidat CI adalah bukti untuk pemeriksaan pemilik, bukan baseline yang otomatis disetujui.
Belum ada PNG yang ditetapkan sebagai baseline. Setelah pemilik menyetujui hasil visual kandidat,
PNG yang disetujui dapat disimpan di `tests/data/frame_acuan/` dan uji dapat mengunci perbandingan
pixel. Tidak ada gambar lama yang ditimpa atau diubah pada tahap ini.
