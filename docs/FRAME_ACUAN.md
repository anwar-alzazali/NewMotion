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

## Delta Tugas 26B — kait dan wajah profil

Delta ini disimpan terpisah dari manifest dan indeks 774 kasus Tugas 10. Tidak ada kasus lama,
manifest Tugas 10, atau PNG lama yang ditimpa.

| Keluarga delta | Kasus | Sumber spek / harness | Bukti keluaran |
|---|---:|---|---|
| Kait | 6 skenario yang sudah tersedia: motor, perahu kecil, motor arah kiri, jok mobil depan-belakang, kursi, sofa | `tests/data/frame_acuan/kait/kasus.json`; `mesin-video/papan/uji_tokoh.py::ADEGAN_KAIT` | `hasil/uji_tokoh/lembar_kait.png` |
| Wajah profil | 12 kombinasi: 2 gender × 2 arah profil × 3 ekspresi | `tests/data/frame_acuan/wajah/kasus.json`; render terkendali di `tests/test_frame_acuan_delta.py` | 12 PNG individual dan `hasil/uji_tokoh/lembar-wajah-profil-26b.png` |
| Pose/gerak | Tidak ditambah | 39 pose × 5 sudut, 34 gerak dan jadwal transisi telah tercakup Tugas 10 | Menggunakan bukti Tugas 10 yang sudah ada |

Pengujian wajah memakai posisi, skala, latar, kamera, waktu, dan atribut tokoh yang tetap; hanya
gender, arah profil, dan ekspresi yang berubah. SHA-256 tiap render dicatat di keluaran CI untuk
mengukur apakah netral/lelah/marah menghasilkan gambar berbeda. Pengukuran ini tidak menganggap
perbedaan sebagai syarat kelulusan 26B: bila gambar identik, itu adalah temuan celah yang dicatat
untuk perbaikan 26F, bukan alasan mengubah renderer pada tahap acuan ini.

Enam skenario kait merupakan cakupan delta terhadap Tugas 10, bukan bukti bahwa tabel kait saat ini
sudah universal. Indeks ini mengikuti harness yang telah dipakai oleh uji tokoh; tidak mengubah
geometri, metadata, maupun perilaku renderer.

## Pembandingan relatif 26E terhadap commit dasar

Untuk keluarga yang disentuh Tugas 26E, workflow runtime membangun ulang frame pada dua worktree:
commit dasar `b8e8aa5955ac430053b966b8a9375cf79bcc58b4` (renderer historis di
`mesin-video/papan/`) dan branch NewMotion saat ini. Pembandingan dilakukan per berkas PNG,
secara piksel tepat (RGBA), tanpa toleransi warna maupun ambang selisih. Kasus yang dicakup:

- 39 pose × 5 sudut = **195** frame;
- 34 nama gerak × 3 waktu acuan = **102** frame;
- seluruh sampel waktu pada satu jadwal transisi gabungan 34 aksi (saat ini **100** frame).

Berkas per kasus dinamai dengan ID kemampuan/sudut/waktu. Bila ukuran atau piksel berbeda,
workflow gagal dan mencetak nama kasus serta jumlah piksel berbeda; hasil tidak boleh diluluskan
dengan menaikkan toleransi atau mengganti acuan. Perbandingan ini membuktikan **identik relatif
terhadap commit dasar b8e8aa5**, bukan kesetaraan terhadap semua riwayat renderer.

**Batas klaim:** hasil relatif terhadap commit dasar bukan **baseline visual yang disetujui pemilik**.
Status manifest 774 kasus tetap `kandidat_belum_disetujui_pemilik`; tidak ada PNG kandidat yang
diangkat atau ditimpa sebagai baseline. Bukti visual baru untuk integrasi target anchor juga
ditandai menunggu persetujuan pemilik.

## Bukti dan persetujuan

Uji `tests/test_frame_acuan.py` membandingkan inventaris terhadap sumber renderer dan memastikan
tidak ada kategori/kemampuan yang terlewat dari indeks kasus. CI menghasilkan lembar visual kandidat
untuk semua benda dan parameter, latar/tanah/ruang, teks/efek/transisi, serta jadwal gerak.
Lembar pose per sudut dan lembar aksi juga dihasilkan oleh uji tokoh.

Berkas kandidat CI adalah bukti untuk pemeriksaan pemilik, bukan baseline yang otomatis disetujui.
Belum ada PNG yang ditetapkan sebagai baseline. Setelah pemilik menyetujui hasil visual kandidat,
PNG yang disetujui dapat disimpan di `tests/data/frame_acuan/` dan uji dapat mengunci perbandingan
pixel. Tidak ada gambar lama yang ditimpa atau diubah pada tahap ini. Delta 26B juga menunggu
pemeriksaan dan persetujuan pemilik sebelum dinyatakan selesai atau digabung.
