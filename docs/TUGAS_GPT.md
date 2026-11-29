# Tugas untuk sesi AI pengerja (ChatGPT/Codex) — NewMotion

Pemilik: Anwar Alzazali. Bahasa kerja: Indonesia. Pengaudit: Claude. Diperbarui 29 Nov 2026.

## Status

Tugas 1–9 selesai dan sudah di main (spesifikasi di `docs/arsip/tugas_gpt_selesai.md`, jejak di
`docs/log_kerja/`). Rangkaian perapian berikutnya direncanakan di PR dokumentasi #96. Papan status tunggal:
`docs/STATUS_PERAPIAN.md`.

Pekerjaan Studio Alur tetap mengikuti `docs/TUGAS_ANTARMUKA.md`: UI-1 dan UI-2 boleh; UI-3 dst.
menunggu izin pemilik/Claude di `docs/log_kerja/*izin-ui-3*.md`. Permintaan komponen dari naskah
pemilik mengikuti `docs/ATURAN_KOMPONEN.md`. Jangan mengarang pekerjaan lain.

## Daftar tugas

Setiap nomor adalah satu tugas dan satu PR. Rincian pemilik proses ada di
`docs/TANGGUNG_JAWAB.md`. Tugas 11 adalah fitur tersendiri yang sengaja diletakkan tepat setelah
penetapan frame acuan; bukan bagian dari perapian renderer.

### Tugas 10 — Frame acuan menyeluruh sebagai pembanding
- **Tujuan:** menetapkan baseline visual lama yang disetujui dan mencakup seluruh keluarga kemampuan renderer.
- **Cakupan wajib acuan:** (1) semua jenis benda yang terdaftar, termasuk parameter yang memengaruhi bentuk/keadaan; (2) semua pose karakter; (3) semua gerak berdurasi dan jadwal multiwaktu `[[detik, nama], ...]`, termasuk transisi antaraksi; (4) semua jenis latar/ruang dan variasinya; (5) teks, subtitle, dialog/gelembung, teks kata-per-kata, dan label; (6) semua efek visual/transisi yang tersedia. Setiap kategori harus punya indeks dan kasus uji, bukan hanya contoh pilihan.
- **Berkas yang boleh disentuh:** `tests/data/frame_acuan/**`, `tests/test_frame_acuan.py` baru, indeks/matriks cakupan acuan di `docs/`.
- **Di luar lingkup:** renderer, spek cerita, aset produksi, audio, perubahan tampilan, dan penambahan kemampuan.
- **Bergantung pada:** tugas 1–9 yang sudah selesai.
- **Selesai bila:** setiap kasus punya sumber/spek, waktu, resolusi, kategori dan identitas kemampuan; matriks cakupan membuktikan semua kategori di atas terwakili; pembandingan dapat diulang; baseline tidak ditimpa; pemilik menyetujui seluruh acuan.
- **Cara membatalkan:** hapus hanya fixture/uji baru. Perubahan gambar menunggu pemeriksaan pemilik.

### Tugas 11 — Fitur: pose dan titik kait untuk mendorong mobil
- **Tujuan:** menambahkan pose/aksi mendorong mobil beserta titik kait tangan dan badan; fitur ini terpisah dari perapian dan ditempatkan langsung setelah Tugas 10.
- **Berkas yang boleh disentuh:** `mesin-video/papan/karakter/gerak.py`, `mesin-video/papan/karakter/integrasi.py`, `mesin-video/papan/cerita.js`, `newmotion/application/kemampuan_tokoh.py`, tes dan bukti fitur terkait.
- **Di luar lingkup:** perapian modul lain, perubahan adegan lama, penggantian gerak lama, kebijakan adab, atau perubahan hasil video acuan.
- **Bergantung pada:** Tugas 10; gunakan kait/pose yang sudah ada sebagai landasan, tanpa menunggu pemindahan modul.
- **Selesai bila:** aksi terbaca jelas sebagai mendorong mobil; titik kait tangan/badan terukur dan konsisten sepanjang waktu; bukti frame memperlihatkan kontak yang benar; seluruh frame acuan lama tetap identik.
- **Cara membatalkan:** hapus hanya kemampuan baru dan pulihkan kontrak sebelumnya.

### Tugas 12 — Satu katalog kanonis kemampuan karakter dengan kolom jenis
- **Tujuan:** satukan daftar pose dan gerak dalam satu katalog kanonis; setiap entri wajib memiliki kolom `jenis` (minimal `pose` atau `gerak`), bukan dua sumber daftar yang berdiri sendiri.
- **Bentuk kontrak:** satu koleksi entri dengan nama, kolom `jenis`, dukungan renderer, parameter, dan keterangan waktu. Kunci unik adalah pasangan `(nama, jenis)`, sehingga nama yang dipakai dalam lebih dari satu konteks boleh memiliki lebih dari satu baris. Pose statis tidak diperlakukan sebagai aksi berulang. Gerak berdurasi mendukung jadwal beberapa waktu `[[detik, nama], ...]`. Daftar Python lama boleh menjadi tampilan kompatibilitas yang diturunkan dari katalog, bukan sumber kebenaran kedua.
- **Berkas yang boleh disentuh:** `mesin-video/papan/karakter/gerak.py`, `mesin-video/papan/karakter/integrasi.py`, `newmotion/application/kemampuan_tokoh.py`, tes kontrak dan validator terkait.
- **Di luar lingkup:** menambah/mengubah geometri pose/gerak (kecuali kompatibilitas yang diwajibkan), perubahan visual, serta pemisahan `cerita.js`.
- **Bergantung pada:** Tugas 10 dan 11.
- **Selesai bila:** satu katalog menjadi sumber tunggal; semua entri diklasifikasikan melalui kolom `jenis`; jadwal multiwaktu tervalidasi; sutradara, Python, dan JavaScript sepakat; spek lama tetap diterima atau dimigrasikan dengan adapter yang teruji.
- **Catatan kompatibilitas `mundur`:** pada `mesin-video/papan/karakter/gerak.py:11`, `mundur` ada di `GERAK_STATIS`; pada `mesin-video/papan/cerita.js:1559`, ia juga merupakan entri `POSE`. `integrasi.py:104–117` mengubah `karakter.gerak` menjadi jadwal lalu mengirimkannya sebagai `boneka.pose`. Jadi spek lama `gerak: "mundur"` diterima, tetapi maknanya saat ini adalah pose badan condong ke belakang, bukan perpindahan posisi mundur. Renderer juga punya reaksi `b.reaksi` bernama `mundur` di `cerita.js:2048`, yang mengubah rotasi badan sesaat. Katalog harus mencatat makna yang tepat dan mempertahankan penerimaan spek lama; jangan diam-diam mengubahnya menjadi lokomosi. Bila kelak dibutuhkan gerak translasi mundur, itu nama/aksi terpisah dengan migrasi eksplisit. Ada tumpang tindih nama lain yang harus dimodelkan, bukan dihapus: `duduk` ada pada `GERAK_STATIS` dan `GERAK_BERULANG` (`gerak.py:11–15)); `menenangkan` ada pada daftar statis Python tetapi dievaluasi oleh `poseGerak` JavaScript (`cerita.js:1672–1674`). Karena itu katalog perlu mengizinkan pasangan nama/jenis yang berbeda dan memutuskan jenis berdasarkan perilaku renderer, bukan menyalin label kelompok Python secara membuta.
- **Cara membatalkan:** pulihkan adapter/kontrak sebelumnya tanpa menghapus entri renderer.

### Tugas 13 — Satu pintu render dengan gerbang adab dan dalil
- **Tujuan:** menyatukan masuk render pratinjau, final, dan manual dengan penjaga wajib sebelum render.
- **Berkas yang boleh disentuh:** `mesin-video/papan_buat.py`, `newmotion/application/pratinjau_visual.py`, `produksi_final.py`, `jalur_manual.py`, adapter render baru bila perlu, tes terkait.
- **Di luar lingkup:** mengubah/melemahkan kebijakan penjaga, isi naskah/dalil, visual, TTS, format spek lama.
- **Bergantung pada:** Tugas 10 dan 12.
- **Selesai bila:** semua entry point terpetakan dan menuju satu antarmuka; uji membuktikan penjaga adab/dalil dipanggil sebelum render; pelanggaran gagal-tertutup; video acuan tidak berubah.
- **Cara membatalkan:** pulihkan pemanggilan lama tanpa menghapus atau melewati penjaga.

### Tugas 14 — Pisahkan tanggung jawab `papan_buat.py`
- **Tujuan:** jadikan file ini pengatur alur/CLI; pisahkan validasi, lip-sync/subtitle, HTML, audio, dan render sesuai pemiliknya.
- **Berkas yang boleh disentuh:** `mesin-video/papan_buat.py`, modul baru di `mesin-video/papan/`, tes terkait.
- **Di luar lingkup:** perubahan hasil HTML/video/audio, kebijakan adab/dalil, kontrak JSON, renderer JavaScript.
- **Bergantung pada:** Tugas 13.
- **Selesai bila:** tiap tanggung jawab punya pemilik modul; CLI kompatibel; seluruh jalur/opsi lama berfungsi; frame, audio, durasi, dan video acuan identik.
- **Cara membatalkan:** kembalikan delegasi; jangan hapus fungsi sebelum pengganti terbukti.

### Tugas 15 — Luruskan arah impor application dan paket_genre
- **Tujuan:** putus ketergantungan dua arah; application mengorkestrasi, paket genre menyediakan kebijakan/strategi.
- **Berkas yang boleh disentuh:** modul terkait di `newmotion/application/`, `newmotion/paket_genre/`, `newmotion/domain/`, tes kontrak/impor.
- **Di luar lingkup:** keputusan cerita, aturan dalil/adab, keluaran naskah, hasil video.
- **Bergantung pada:** Tugas 14.
- **Selesai bila:** arah dependensi satu arah terdokumentasi; paket genre tidak mengimpor application; impor dan alur produksi lulus; video lama tidak berubah.
- **Cara membatalkan:** revert pemindahan kontrak/adaptor; jangan menyamarkan siklus dengan impor lokal.

## Pemecahan menyeluruh `mesin-video/papan/cerita.js` (Tugas 16–23)

**Batas bersama yang wajib untuk setiap Tugas 16–23:**

**Daftar berkas pendukung yang boleh disentuh oleh Tugas 16–23** (hanya bagian yang diperlukan oleh pemisahan aktif; daftar ini bukan izin untuk perubahan perilaku):
- Pembaca/penyisip sumber:
  - `mesin-video/papan_buat.py:374` — membaca teks sumber dan menyisipkannya ke JavaScript HTML.
  - `newmotion/application/katalog_renderer.py:15,27` — menetapkan `CERITA_JS` dan membaca sumber untuk mengekstrak katalog benda.
  - `newmotion/application/kemampuan_tokoh.py:13,21` — membaca sumber untuk mengekstrak pose, aksi, kait, dan kemampuan tokoh.
  - `newmotion/application/validasi_papan_manual.py:21,37` — mengimpor `CERITA_JS` dari katalog renderer lalu membaca sumber untuk membangun daftar kunci shot.
  - `newmotion/paket_genre/kisah_islami/pengarah_naskah.py:141,144–148` — menetapkan jalur `CERITA_JS` dan membaca sumber melalui `_jenis_dari_cerita_js()` untuk benda, ruang, pose, dan palet.
  - `newmotion/paket_genre/cerita_umum/pengarah_naskah.py:16` — tidak membaca sumber pada snapshot ini, tetapi menyimpan daftar palet/ruang yang secara eksplisit diselaraskan dengan `cerita.js`; perlu diselaraskan saat kontrak latar/ruang dipindahkan.
  - `mesin-video/papan/uji_tokoh.py:64,305` — mengurai daftar pose dari objek `POSE` di sumber.
- Penulis sumber:
  - `newmotion/application/penerbit_komponen.py:45–47,55` — membaca lalu **menulis ulang** `mesin-video/papan/cerita.js` dengan menyisipkan cabang komponen; perintah Git-nya juga menambahkan berkas tersebut. Ini satu-satunya penulis langsung yang teridentifikasi dalam pemeriksaan terarah ini.
- Tes yang membaca, menguji, atau memakai kontrak pembaca/penulis:
  - `mesin-video/papan/karakter/test_uji_tokoh.py:20–21` — membaca sumber untuk menguji daftar pose.
  - `tests/test_konsep_abstrak.py:89–91` — membaca sumber untuk memastikan label konsep.
  - `tests/test_penataan_panggung.py:159,168` — membaca sumber untuk menguji dukungan kendaraan, profil, dan titik kait.
  - `tests/test_pustaka_benda.py:20` — memverifikasi katalog benda yang berasal dari sumber.
  - `tests/test_validasi_papan_manual.py` — menguji validator yang membaca sumber melalui `CERITA_JS`.
  - `tests/test_pembuat_komponen.py:9,85–95` — menguji penyisipan cabang yang digunakan penerbit komponen.
  - `tests/test_lembar_semua_benda.py:8,20` — menguji data katalog yang dibaca melalui `katalog_renderer`.
  - `mesin-video/papan/lembar_semua_benda.py:111,114` dan `mesin-video/papan/ukur_benda.py:28,33` — alat ukur/lembar bukti yang memakai katalog hasil ekstraksi sumber.
- Workflow yang memeriksa sumber atau menjalankan tes/pembaca terkait:
  - `.github/workflows/test-runtime.yml:47,110` — memeriksa sintaks `cerita.js` dan menjalankan `uji_tokoh.py`.
  - `.github/workflows/test-karakter.yml:5–20,40` — menjadikan `cerita.js` dan `uji_tokoh.py` pemicu workflow, lalu memeriksa sintaks renderer.
  - `.github/workflows/uji-tokoh.yml:33` dan `.github/workflows/uji-renderer.yml:30` — menjalankan `uji_tokoh.py`.

**Hasil pemeriksaan pengarah naskah:**
- `newmotion/paket_genre/kisah_islami/pengarah_naskah.py` benar-benar membaca `cerita.js` pada runtime melalui `CERITA_JS.read_text()`.
- `newmotion/paket_genre/cerita_umum/pengarah_naskah.py:16` hanya menyebut `cerita.js` dalam komentar penyelarasan palet/ruang; pada berkas yang diperiksa tidak ada pembacaan atau penulisan sumber.
- `newmotion/application/pengarah_naskah.py` tidak ditemukan pada pohon berkas cabang dasar; dua berkas pengarah naskah yang ditemukan berada di paket genre seperti di atas.

**Syarat awal wajib sebelum Tugas 16 dimulai:** pencarian menyeluruh seluruh repo belum dapat dinyatakan tuntas. GitHub Code Search mengembalikan `total_count=0` dengan `incomplete_results=true`; pencarian connector juga tidak mengembalikan hasil. Pohon repo rekursif memuat 453 berkas; pemeriksaan langsung telah menemukan pembaca/penulis dan rujukan tes/workflow di atas, tetapi tidak semua blob repo berhasil dipindai. Karena itu, sebelum menyentuh `cerita.js`, pelaksana Tugas 16 wajib melakukan pencarian literal `cerita.js` dan `CERITA_JS` pada seluruh pohon kerja (termasuk seluruh folder tes, skrip, konfigurasi, dan `.github/workflows`), menyimpan hasil pencarian, meninjau setiap kecocokan untuk klasifikasi baca/tulis/uji/pemicu, lalu memperbarui daftar ini dan daftar `boleh disentuh`. **Tidak boleh mulai pemindahan kode sebelum syarat ini terpenuhi.** Setiap tugas 17–23 mengulang pencarian pada cabang terbarunya karena pemanggil baru dapat ditambahkan setelah tahap sebelumnya.

- Semua pembaca dan penulis sumber di atas harus disesuaikan bila kontrak pemisahan memerlukannya; seluruh tes/workflow terkait harus tetap berjalan dan tidak boleh mengubah atau melewati perilaku lama.
- Sebelum dan sesudah setiap pemisahan, hasil katalog harus **sama persis**: himpunan nama, jenis, parameter, penanda animasi/waktu, kait, dan kemampuan yang diekspos. Simpan hasil sebelum sebagai bukti; bandingkan hasil sesudah secara otomatis. Tidak boleh ada entri hilang/bertambah/berubah akibat pemindahan.
- Semua frame acuan Tugas 10 wajib identik. Pemindahan fungsi tidak boleh mengubah urutan gambar, urutan lapisan, nilai bawaan, waktu, seed, atau perilaku efek.

### Tugas 16 — Pisahkan renderer latar dan ruang
- **Tujuan:** pindahkan langit, tanah, cakrawala, atmosfer, kerumunan, dan ruang sebagai satu bagian.
- **Berkas yang boleh disentuh:** `mesin-video/papan/cerita.js`, modul baru `cerita_latar.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/application/katalog_renderer.py`, `newmotion/application/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, kedua `pengarah_naskah.py` genre, `uji_tokoh.py`, `penerbit_komponen.py`, alat katalog/ukur benda, tes dan workflow terkait), serta bukti.
- **Di luar lingkup:** benda, karakter, kait, IK, pose, wajah, lip-sync, pakaian, teks, efek, perubahan visual.
- **Bergantung pada:** Tugas 15.
- **Selesai bila:** bagian latar terpisah; ketiga pembaca sumber tetap bekerja; katalog sebelum/sesudah identik; urutan gambar kompatibel; semua frame acuan identik.
- **Cara membatalkan:** kembalikan bagian latar ke file asal dan lepaskan modul baru.

### Tugas 17 — Pisahkan renderer benda
- **Tujuan:** pisahkan gambar benda dan pembantu detail benda.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_benda.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/application/katalog_renderer.py`, `newmotion/application/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes dan workflow terkait), serta bukti.
- **Di luar lingkup:** latar, karakter, kait, IK, pose, wajah, lip-sync, pakaian, teks, efek, penambahan benda.
- **Bergantung pada:** Tugas 16.
- **Selesai bila:** renderer benda terpisah; ketiga pembaca sumber tetap bekerja; katalog sebelum/sesudah identik; semua benda lama terdaftar; frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi benda ke file asal tanpa mengubah katalog.

### Tugas 18 — Pisahkan titik kait dan IK
- **Tujuan:** pisahkan tabel kait, transformasi titik, dan penyelesaian IK.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_kait.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/application/katalog_renderer.py`, `newmotion/application/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes dan workflow terkait), tes kait dan bukti.
- **Di luar lingkup:** penambahan pose/titik kait kendaraan, gerak baru, teks, efek, fitur mendorong mobil.
- **Bergantung pada:** Tugas 17.
- **Selesai bila:** kontrak kait/IK terpisah; ketiga pembaca sumber tetap bekerja; katalog sebelum/sesudah identik; seluruh titik kait lama lulus uji; frame karakter/objek berkait identik.
- **Cara membatalkan:** kembalikan fungsi kait/IK; jangan hapus entri lama.

### Tugas 19 — Pisahkan pose dan gerak
- **Tujuan:** pisahkan tabel pose, evaluator gerak, dan perhitungan rangka.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_pose.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/application/katalog_renderer.py`, `newmotion/application/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes dan workflow terkait), tes pose/gerak dan bukti.
- **Di luar lingkup:** menambah nama gerak, mengubah daftar kanonis, wajah, lip-sync, pakaian, teks, efek, fitur mendorong mobil.
- **Bergantung pada:** Tugas 18.
- **Selesai bila:** pose/evaluator terpisah; ketiga pembaca sumber tetap bekerja; katalog sebelum/sesudah identik; semua gerak kanonis tetap tersedia; Lapis A tetap 0 temuan; frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi pose/gerak tanpa mengubah daftar kanonis.

### Tugas 20 — Pisahkan wajah, lip-sync, dan pakaian
- **Tujuan:** pisahkan detail wajah/ekspresi, gerak mulut, dan pakaian.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_wajah.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/application/katalog_renderer.py`, `newmotion/application/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes dan workflow terkait), tes karakter dan bukti.
- **Di luar lingkup:** pose/gerak, IK, identitas tokoh, aturan adab, teks, efek.
- **Bergantung pada:** Tugas 19.
- **Selesai bila:** bagian tampilan karakter terpisah; ketiga pembaca sumber tetap bekerja; katalog sebelum/sesudah identik; mulut tetap sinkron audio; tes karakter dan frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi tampilan karakter tanpa mengubah penjaga adab.

### Tugas 21 — Pisahkan renderer teks
- **Tujuan:** pindahkan seluruh fungsi teks dan komposisi tipografi: `sapuan`, `neon`, `teks`, `tengah`, `gelembung`, label, serta teks yang menjadi bagian benda/karakter bila kepemilikannya memang teks.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_teks.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/application/katalog_renderer.py`, `newmotion/application/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes teks/subtitle/dialog dan workflow terkait), serta bukti.
- **Di luar lingkup:** mengubah isi teks/narasi, aturan dalil, efek visual umum, atau tata letak panggung keseluruhan.
- **Bergantung pada:** Tugas 20.
- **Selesai bila:** semua fungsi teks memiliki pemilik modul; waktu tampil, pemenggalan baris, sorotan kata, font, dan urutan lapisan sama; katalog sebelum/sesudah identik; frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi teks ke sumber asal.

### Tugas 22 — Pisahkan renderer efek
- **Tujuan:** pindahkan seluruh efek visual dan transisi yang masih tertanam di `cerita.js`, termasuk efek cuaca/partikel, retak/resap/panas/naungan, kilat/glitch, bayangan/cahaya, dan efek kamera yang merupakan bagian renderer.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_efek.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/application/katalog_renderer.py`, `newmotion/application/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes efek/transisi dan workflow terkait), serta bukti.
- **Di luar lingkup:** mengubah intensitas, warna, waktu, seed, atau tampilan efek; perubahan kamera sebagai fitur baru.
- **Bergantung pada:** Tugas 21.
- **Selesai bila:** seluruh efek/transisi punya pemilik modul; waktu, seed, parameter, urutan dan hasil visual sama; katalog sebelum/sesudah identik; frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi efek ke sumber asal.

### Tugas 23 — Pisahkan perakitan panggung/adegan
- **Tujuan:** jadikan `cerita.js` penggabung minimal atau hapus peran penggabungnya setelah fungsi-fungsi dipindah; pisahkan orkestrasi lapisan, kamera, serah-terima, tokoh, benda depan/belakang, overlay, dan keluaran SVG.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_panggung.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/application/katalog_renderer.py`, `newmotion/application/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes integrasi panggung dan workflow terkait), serta bukti.
- **Di luar lingkup:** perubahan urutan/lapisan, blocking, waktu, kamera, transisi, spek JSON, atau hasil visual.
- **Bergantung pada:** Tugas 22.
- **Selesai bila:** perakitan panggung punya satu pemilik yang jelas; seluruh modul renderer terhubung eksplisit; ketiga pembaca sumber tetap bekerja; katalog sebelum/sesudah identik; semua frame acuan identik.
- **Cara membatalkan:** pulihkan penggabung lama dan lepaskan delegasi baru.

### Tugas 24 — Pisahkan tanggung jawab `antrean_naskah.py`
- **Tujuan:** pisahkan status antrean, validasi/penulisan naskah, revisi, Telegram, dan orkestrasi.
- **Berkas yang boleh disentuh:** `newmotion/application/antrean_naskah.py`, modul baru application, tes antrean/naskah/Telegram.
- **Di luar lingkup:** isi/aturan naskah, dalil, penjaga adab, format data, perilaku tombol/Telegram, alur produksi.
- **Bergantung pada:** Tugas 23.
- **Selesai bila:** tiap tanggung jawab punya pemilik modul; entry point kompatibel; status, revisi, penyimpanan, Telegram, dan urutan proses lulus uji; hasil lama sama.
- **Cara membatalkan:** kembalikan delegasi; pertahankan data antrean dan riwayat revisi.

### Tugas 25 — Hapus shim dan legacy penjaga setelah migrasi dan persetujuan pemilik
- **Tujuan:** hapus hanya shim/implementasi legacy setelah seluruh aturan penjaga dipindahkan ke implementasi aktif, semua pemanggil bermigrasi, pengujian membuktikan kesetaraan/perlindungan, dan pemilik menyetujui penghapusan.
- **Berkas yang boleh disentuh:** `mesin-video/papan/penjaga_dalil.py`, `mesin-video/papan/penjaga_tokoh_suci.py`, `newmotion/paket_genre/kisah_islami/penjaga_tokoh.py`, `penjaga_tokoh_legacy.py`, pemanggil yang terbukti, tes penjaga langsung/integrasi.
- **Di luar lingkup:** melemahkan atau menghapus aturan adab/dalil, mengubah hasil keputusan penjaga, menghapus jalur legacy sebelum persetujuan.
- **Bergantung pada:** Tugas 13–24 dan persetujuan eksplisit pemilik.
- **Selesai bila:** (1) seluruh aturan legacy dipindahkan dan ditinjau; (2) cakupan tes mencakup aturan lama dan kasus batas; (3) pencarian repo dan tes membuktikan tidak ada pemanggil yang tertinggal; (4) hasil penjaga aktif setara atau lebih ketat tanpa pelanggaran yang lolos; (5) pemilik menyetujui penghapusan secara tertulis. Tanpa satu syarat pun, tugas tetap belum selesai dan shim/legacy dipertahankan.
- **Cara membatalkan:** pulihkan shim/legacy; jangan menonaktifkan atau mengurangi penjaga aktif.

## Protokol setiap sesi (WAJIB)

1. Baca dokumen ini sampai habis, lalu log terbaru di `docs/log_kerja/` menurut urutan nama. Jangan mengulang pekerjaan selesai atau membuka keputusan tanpa masalah tercatat.
2. Cabang dasar `gpt/integrasi`. Satu tugas = satu branch `tugas-<nomor>-<ringkas>` dari cabang terbaru = satu PR ke `gpt/integrasi`; bukan ke `main`.
3. Gunakan hanya `docs/STATUS_PERAPIAN.md` sebagai papan status. Pelaksana hanya mengubah baris tugasnya sendiri, sekali di awal menjadi `DIKERJAKAN` dan sekali di akhir menjadi `SELESAI` atau `MACET`.
4. Akhir sesi buat satu log BARU `docs/log_kerja/YYYY-MM-DD-HHMM-tugas-N.md`. Jangan ubah log lama. Catat tugas, PR/commit, yang diubah/tidak diubah, keputusan/alasan, hasil uji yang benar-benar dijalankan, masalah terbuka, dan langkah berikutnya.
5. Tugas kode diuji lewat CI `test-runtime.yml` dan tes terkait. Jangan mengarang hasil uji atau menambah workflow baru.
6. CI hijau dapat di-merge sendiri ke `gpt/integrasi`, kecuali PR mengubah gambar/aset/hasil render: tunggu pemeriksaan dan persetujuan pemilik. PR `komponen-draf` juga menunggu pemilik.
7. Satu masalah gagal dua kali dengan cara berbeda: catat `MACET:` di log. Jangan audit diri berulang; satu putaran periksa + CI cukup.

## Batas wajib (semua tugas)

- Adab: Allah tidak digambar. Nabi/rasul = cahaya `nur`, malaikat = cahaya, sahabat = bertubuh berwajah cahaya. Manusia biasa melalui boneka/figuran. Penjaga `newmotion/paket_genre/kisah_islami/penjaga_tokoh.py` tidak boleh dilemahkan.
- Uji tidak boleh memanggil LLM/ElevenLabs/layanan berbayar sungguhan; gunakan HTTP dan TTS palsu. Jangan hapus `tests/conftest.py`.
- Jangan menambah workflow baru untuk rangkaian tugas ini.
- Perapian tidak boleh mengubah hasil video lama; kemampuan baru harus opt-in dan bawaan lama tetap (`tests/test_referensi_kisah.py`).
- Tanpa gambar AI di renderer Kisah Islami; visual tetap vektor.
- Jangan menulis rahasia/token atau menghapus fitur tanpa alasan tertulis di PR.

## Peta sistem

Peta pemilik proses: `docs/TANGGUNG_JAWAB.md`. Papan status tunggal: `docs/STATUS_PERAPIAN.md`.
