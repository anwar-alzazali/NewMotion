# Log Sesi — Audit ulang pembaca/penulis cerita.js

- Tanggal: 2026-11-29
- Tugas: melengkapi inventaris ketergantungan `cerita.js` untuk PR dokumentasi #96
- Branch: `tugas-10-dokumentasi-arsitektur`
- PR: https://github.com/anwar-alzazali/NewMotion/pull/96
- Basis kode: `gpt/integrasi`, commit `4378c2b6cd956e21e97b8fd0ee6d749afddd6111`
- Batas: dokumen saja; tidak mengubah kode, tes, workflow, aset, spek, atau hasil render.

## Temuan yang terverifikasi

### Pembaca dan penyisip sumber
- `mesin-video/papan_buat.py:374`: membaca `cerita.js` lalu menyisipkan sumber ke HTML.
- `newmotion/application/katalog_renderer.py:15,27`: menetapkan `CERITA_JS` dan membaca sumber untuk ekstraksi katalog benda.
- `newmotion/application/kemampuan_tokoh.py:13,21`: menetapkan jalur/membaca sumber untuk ekstraksi pose, aksi, kait, dan kemampuan tokoh.
- `newmotion/application/validasi_papan_manual.py:21,37`: mengimpor `CERITA_JS` dari katalog renderer dan membaca sumber untuk mengekstrak kunci `S.*` bagi validasi papan manual.
- `newmotion/paket_genre/kisah_islami/pengarah_naskah.py:141,144–148`: menetapkan `CERITA_JS`; `_jenis_dari_cerita_js()` membaca teks sumber untuk mengekstrak jenis benda, ruang, pose, dan palet.
- `mesin-video/papan/uji_tokoh.py:64,305`: fungsi `daftar_pose()` mengurai `const POSE`; proses utama membaca `cerita.js` langsung untuk membuat lembar uji.

### Penulis sumber
- `newmotion/application/penerbit_komponen.py:45–47`: membaca sumber, menyisipkan cabang komponen, lalu menulis ulang `mesin-video/papan/cerita.js`.
- Baris 55 juga memasukkan file sumber itu ke `git add`. Ini penulis langsung yang ditemukan pada pemeriksaan terarah; perubahan dokumen sebelumnya keliru menyatakan belum ada penulis.

### Pengarah naskah
- `newmotion/paket_genre/kisah_islami/pengarah_naskah.py:141,144–148`: pembaca runtime yang nyata.
- `newmotion/paket_genre/cerita_umum/pengarah_naskah.py:16`: hanya komentar yang menyebut `papan/cerita.js` untuk penyelarasan palet/ruang; pada file ini tidak ditemukan pembacaan/penulisan sumber, tetapi daftar statis palet/ruang tetap perlu diselaraskan ketika kontrak dipisah.
- `newmotion/application/pengarah_naskah.py` tidak ada pada pohon repo snapshot ini. Nama yang benar untuk pengarah naskah adalah dua file di `newmotion/paket_genre/` tersebut.

## Tes dan workflow yang ditemukan

- `mesin-video/papan/karakter/test_uji_tokoh.py:20–21`: membaca file untuk menguji daftar pose.
- `tests/test_konsep_abstrak.py:89–91`: membaca sumber untuk menguji label konsep abstrak.
- `tests/test_penataan_panggung.py:159,168`: membaca sumber untuk uji kendaraan, profil, dan kait.
- `tests/test_pustaka_benda.py:20`: menguji katalog benda yang bersumber dari renderer.
- `tests/test_validasi_papan_manual.py`: menguji validator manual yang membaca `CERITA_JS` melalui modul application.
- `tests/test_pembuat_komponen.py:9,85–95`: menguji penyisipan cabang yang dipakai oleh penerbit komponen.
- `tests/test_lembar_semua_benda.py:8,20`: menguji katalog benda melalui `katalog_renderer`.
- `mesin-video/papan/lembar_semua_benda.py:111,114` dan `mesin-video/papan/ukur_benda.py:28,33`: alat ukur/lembar bukti yang memakai katalog hasil ekstraksi sumber.
- `.github/workflows/test-runtime.yml:47,110`: `node --check` pada renderer dan menjalankan `uji_tokoh.py`.
- `.github/workflows/test-karakter.yml:5–20,40`: perubahan `cerita.js`/`uji_tokoh.py` memicu workflow; workflow memeriksa sintaks renderer.
- `.github/workflows/uji-tokoh.yml:33` dan `.github/workflows/uji-renderer.yml:30`: menjalankan `uji_tokoh.py`.
- Rujukan yang hanya komentar, bukan pembaca: `tests/test_paket_cerita_umum.py:356`, `tests/test_ukur_kedalaman.py:79`, dan `newmotion/paket_genre/cerita_umum/pengarah_naskah.py:16`.

## Batas pencarian menyeluruh

Pencarian literal `cerita.js` dan `CERITA_JS` diminta pada seluruh repo, termasuk tes dan `.github/workflows`.
- GitHub Code Search API mengembalikan `total_count=0` dengan `incomplete_results=true`; hasil kosong itu tidak dapat dianggap bukti tidak ada kecocokan.
- Pencarian GitHub connector juga tidak memberi hasil.
- Pohon Git rekursif pada commit dasar berisi 453 berkas. Seluruh 21 berkas di `.github/workflows` diperiksa untuk kedua string; direktori tes dipindai sebagian (sebagian file tes belum terambil karena batas jumlah panggilan), dan modul/alat renderer yang relevan diperiksa langsung. Tidak semua blob repo berhasil dipindai dalam sesi ini.

**Kesimpulan:** inventaris di atas adalah temuan yang terbukti, bukan daftar menyeluruh. Pencarian repo penuh harus menjadi syarat awal Tugas 16; tidak boleh ada pemindahan kode sebelum seluruh pohon dipindai, semua hasil ditinjau, dan daftar `boleh disentuh` diperbarui. Ulangi pencarian pada awal setiap Tugas 17–23.

## Perubahan dokumen
- `docs/TUGAS_GPT.md`: mengganti klaim bahwa belum ada penulis; memasukkan penerbit, pembaca baru, tes, workflow, serta syarat awal pencarian menyeluruh. Semua Tugas 16–23 merujuk ke daftar pendukung bersama yang boleh disentuh.
- `docs/ROADMAP.md` dan `docs/TANGGUNG_JAWAB.md`: inventaris ketergantungan diperbarui dan diberi catatan bahwa pencarian menyeluruh belum tuntas.

## Hasil uji dan batasan
Tidak ada tes atau workflow dijalankan. Tidak ada kode, tes, atau workflow yang diubah. PR ini tetap dokumentasi saja.

## Langkah berikutnya
Minta pemilik meninjau revisi dokumentasi. Saat Tugas 16 dimulai, lakukan pencarian penuh `cerita.js` dan `CERITA_JS` pada seluruh pohon kerja dan hentikan implementasi sampai hasilnya lengkap.
