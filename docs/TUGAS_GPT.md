# Tugas untuk sesi AI pengerja (ChatGPT/Codex) — NewMotion

Pemilik: Anwar Alzazali. Bahasa kerja: Indonesia. Pengaudit: Claude. Diperbarui 1 Des 2026 (rencana gaya visual 2,5D ditambahkan).

## Status

Tugas 1–9 adalah riwayat tahap awal. Rangkaian perapian arsitektur dikerjakan bertahap pada
`gpt/integrasi`; jangan menyimpulkan perubahan di cabang itu sudah ada di `main`. Papan status tunggal:
`docs/STATUS_PERAPIAN.md`. Status PR dan commit harus diverifikasi langsung di GitHub; log kerja adalah
riwayat keputusan, bukan pengganti status GitHub.

Pekerjaan Studio Alur tetap mengikuti `docs/TUGAS_ANTARMUKA.md`: UI-1 dan UI-2 boleh; UI-3 dst.
menunggu izin pemilik/Claude di `docs/log_kerja/*izin-ui-3*.md`. Permintaan komponen dari naskah
pemilik mengikuti `docs/ATURAN_KOMPONEN.md`. Jangan mengarang pekerjaan lain.

## Daftar tugas

Setiap nomor adalah satu tugas dan satu PR. Tugas 15 selesai pada PR #103; catatan pelaksanaan dan hasil CI ada di `docs/log_kerja/2026-11-29-2240-tugas-15.md`. Rincian pemilik proses ada di
`docs/TANGGUNG_JAWAB.md`. Kebutuhan fitur dorong mobil dari riwayat Tugas 11 dipindahkan ke backlog Anchor Universal; bukan bagian Tugas 26G.

### Tugas 10 — Frame acuan menyeluruh sebagai pembanding
- **Tujuan:** menetapkan baseline visual lama yang disetujui dan mencakup seluruh keluarga kemampuan renderer.
- **Cakupan wajib acuan:** (1) semua jenis benda yang terdaftar, termasuk parameter yang memengaruhi bentuk/keadaan; (2) semua pose karakter; (3) semua gerak berdurasi dan jadwal multiwaktu `[[detik, nama], ...]`, termasuk transisi antaraksi; (4) semua jenis latar/ruang dan variasinya; (5) teks, subtitle, dialog/gelembung, teks kata-per-kata, dan label; (6) semua efek visual/transisi yang tersedia. Setiap kategori harus punya indeks dan kasus uji, bukan hanya contoh pilihan.
- **Berkas yang boleh disentuh:** `tests/data/frame_acuan/**`, `tests/test_frame_acuan.py` baru, indeks/matriks cakupan acuan di `docs/`.
- **Di luar lingkup:** renderer, spek cerita, aset produksi, audio, perubahan tampilan, dan penambahan kemampuan.
- **Bergantung pada:** tugas 1–9 yang sudah selesai.
- **Selesai bila:** setiap kasus punya sumber/spek, waktu, resolusi, kategori dan identitas kemampuan; matriks cakupan membuktikan semua kategori di atas terwakili; pembandingan dapat diulang; baseline tidak ditimpa; pemilik menyetujui seluruh acuan.
- **Cara membatalkan:** hapus hanya fixture/uji baru. Perubahan gambar menunggu pemeriksaan pemilik.

### Tugas 11 — Riwayat fitur dorong mobil (digabung ke 26G)

Tugas 11 tidak lagi dikerjakan sebagai tugas/PR terpisah. Fitur dorong mobil ditunda ke backlog Anchor Universal karena jalur `tanganTarget` saat ini hanya mendukung satu target tangan kanan pada satu waktu. Branch/PR historis hanya bahan referensi; tidak membuktikan fitur tersebut telah menjadi kemampuan umum kanonis.
### Tugas 12 — Satu katalog kanonis kemampuan karakter dengan kolom jenis
- **Tujuan:** satukan daftar pose dan gerak dalam satu katalog kanonis; setiap entri wajib memiliki kolom `jenis` (minimal `pose` atau `gerak`), bukan dua sumber daftar yang berdiri sendiri.
- **Bentuk kontrak:** satu koleksi entri dengan nama, kolom `jenis`, dukungan renderer, parameter, dan keterangan waktu. Kunci unik adalah pasangan `(nama, jenis)`, sehingga nama yang dipakai dalam lebih dari satu konteks boleh memiliki lebih dari satu baris. Pose statis tidak diperlakukan sebagai aksi berulang. Gerak berdurasi mendukung jadwal beberapa waktu `[[detik, nama], ...]`. Daftar Python lama boleh menjadi tampilan kompatibilitas yang diturunkan dari katalog, bukan sumber kebenaran kedua.
- **Pemilik implementasi:** `mesin-video/papan/karakter/katalog.py` membentuk katalog langsung dari `const POSE` dan evaluator `poseGerak()` pada `mesin-video/papan/cerita.js`; `gerak.py` dan `newmotion/domain/kemampuan_tokoh.py` wajib memakai katalog yang sama. `GERAK_STATIS` dan `GERAK_BERULANG` hanya tampilan kompatibilitas turunan. Jenis ditentukan oleh evaluator renderer, bukan nama atau kelompok lama.
- **Berkas yang boleh disentuh:** `mesin-video/papan/karakter/katalog.py` (katalog kanonis), `mesin-video/papan/karakter/gerak.py`, `mesin-video/papan/karakter/integrasi.py`, `newmotion/domain/kemampuan_tokoh.py` (kanonis; `newmotion/application/kemampuan_tokoh.py` hanya shim kompatibilitas), tes kontrak dan validator terkait.
- **Di luar lingkup:** menambah/mengubah geometri pose/gerak (kecuali kompatibilitas yang diwajibkan), perubahan visual, serta pemisahan `cerita.js`.
- **Bergantung pada:** Tugas 10. Fitur dorong mobil dari riwayat Tugas 11 digabung ke kasus integrasi Tugas 26G.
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
- **Tujuan:** putus ketergantungan dua arah; application mengorkestrasi, paket genre menyediakan kebijakan/strategi, dan domain memiliki kontrak serta algoritme lintas genre.
- **Pelaksanaan:** PR #103 pada branch `tugas-15-arah-impor`; status pelaksanaan `SELESAI` setelah seluruh workflow terkait pada HEAD kode `d119bded8092a67b6f4102b20bceefba43da4ac7` lulus.
- **Perubahan kanonis:** katalog renderer, katalog suara, kemampuan tokoh, kebutuhan renderer, tata letak generik, dan data ukuran benda dimiliki `newmotion/domain/`. Modul lama yang masih berada di `newmotion/application/` dipertahankan sebagai shim kompatibilitas; orkestrasi/pencatatan antrean tetap milik application.
- **Batas dependensi:** tidak ada impor `newmotion.application` dari `newmotion.paket_genre`; domain tidak mengimpor application atau paket genre. Layanan application yang dibutuhkan strategi genre disuntikkan melalui callback.
- **Di luar lingkup:** keputusan cerita, aturan dalil/adab, keluaran naskah, perubahan renderer atau aset visual.
- **Bergantung pada:** Tugas 14.
- **Selesai bila:** arah dependensi satu arah terdokumentasi; tes AST mengunci batas impor; jalur runtime dan workflow terkait lulus. Renderer `cerita.js` dan aset visual tidak diubah. Pembandingan menyeluruh semua frame lama tetap menjadi pekerjaan Tugas 10, bukan klaim yang diselesaikan oleh Tugas 15.
- **Cara membatalkan:** revert pemindahan kontrak/adaptor; jangan menyamarkan siklus dengan impor lokal.

## Pemecahan menyeluruh `mesin-video/papan/cerita.js` (Tugas 16–23)

**Batas bersama yang wajib untuk setiap Tugas 16–23:**

**Inventaris ketergantungan `cerita.js` (hasil pencarian penuh pada commit `4378c2b`):**

- **Pembaca langsung dan penyisip HTML:**
  - `mesin-video/papan_buat.py:379` — membaca teks `cerita.js` dan menyisipkannya ke HTML melalui `buat_html()`. Semua pemanggil `buat_html()` ikut terpengaruh bila cara penyisipan berubah. Kelompok pemanggil tidak langsung meliputi `mesin-video/periksa.py`, `otomatis.py`, `papan_musik.py`, `papan/efek_suara.py`, `papan/lembar_*.py`, `papan/ukur_benda.py`, `papan/uji_tokoh.py`, `newmotion/application/{jalur_manual,katalog_suara,lembar_periksa,pratinjau_visual,produksi_final,validasi_job}.py`, `newmotion/infrastructure/render/papan_lama.py`, dan `newmotion/paket_genre/kisah_islami/{kartu_dalil,pengarah_naskah,penjaga_tokoh_legacy}.py`, beserta beberapa tes dan workflow render. Kelompok ini dicatat melalui titik tunggal `papan_buat.py`; pelaksana tidak perlu menyentuh semua pemanggil satu per satu.
  - `newmotion/application/katalog_renderer.py:15,27` — menetapkan `CERITA_JS` dan membaca sumber untuk katalog benda.
  - `newmotion/application/kemampuan_tokoh.py:13,21` — membaca sumber untuk kemampuan tokoh, pose, aksi, dan kait.
  - `newmotion/application/validasi_papan_manual.py:21,37` — memakai `CERITA_JS` dari katalog renderer untuk membaca kunci shot.
  - `newmotion/paket_genre/kisah_islami/pengarah_naskah.py:141,144–148` — membaca sumber melalui `CERITA_JS` untuk jenis benda, ruang, pose, dan palet.
  - `mesin-video/papan/uji_tokoh.py:64,305` — mengurai daftar pose dari sumber.
- **Penulis tunggal:**
  - `newmotion/application/penerbit_komponen.py:45–47,55` — satu-satunya penulis `cerita.js`. Penerbit mencari teks `function benda(o, t, d)`, penanda `// ---- TITIK KAIT`, dan pola `j === "nama"` untuk menyisipkan cabang komponen.
- **Ketergantungan tidak langsung/penyelarasan:**
  - `newmotion/paket_genre/cerita_umum/pengarah_naskah.py:16` hanya memuat komentar dan daftar palet/ruang yang perlu diselaraskan; bukan pembaca langsung.
  - Semua pemanggil `buat_html()` tercakup dalam kelompok titik tunggal `mesin-video/papan_buat.py:379` di atas.
- **Tes dan alat yang mengunci kontrak:**
  - `mesin-video/papan/karakter/test_uji_tokoh.py:20–21`, `tests/test_konsep_abstrak.py:89–91`, `tests/test_penataan_panggung.py:159,168`, `tests/test_pustaka_benda.py:20`, `tests/test_validasi_papan_manual.py`, `tests/test_pembuat_komponen.py:9,85–95`, dan `tests/test_lembar_semua_benda.py:8,20`.
  - Alat katalog/bukti: `mesin-video/papan/lembar_semua_benda.py:111,114` dan `mesin-video/papan/ukur_benda.py:28,33`.
  - `tests/test_genre.py:154` hanya membaca `direktur.py` dan `arah_visual.py`, bukan `cerita.js`.
- **Workflow terkait:**
  - `.github/workflows/test-runtime.yml:47,110`, `.github/workflows/test-karakter.yml:5–20,40`, `.github/workflows/uji-tokoh.yml:33`, dan `.github/workflows/uji-renderer.yml:30`.
- **Batas hasil pencarian:** tidak ditemukan pembaca lain yang menyusun nama `cerita.js` secara dinamis maupun pola glob `*.js`. Daftar ini adalah inventaris final berdasarkan pencarian penuh pada commit `4378c2b`; bukan permintaan untuk mengulang audit penuh.

**Pemetaan lokasi setelah Tugas 15 (berlaku untuk pekerjaan berikutnya):**

- Katalog benda: `newmotion/domain/katalog_renderer.py` (sebelumnya `application/katalog_renderer.py`).
- Kemampuan tokoh: `newmotion/domain/kemampuan_tokoh.py` (sebelumnya `application/kemampuan_tokoh.py`).
- Katalog suara: `newmotion/domain/katalog_suara.py` (sebelumnya `application/katalog_suara.py`).
- Tata letak generik dan ukuran benda: `newmotion/domain/tata_letak.py` serta `newmotion/domain/data/ukuran_benda.json` (sebelumnya data berada di `application/data/`).
- Validasi/transformasi kebutuhan renderer: `newmotion/domain/kebutuhan_renderer.py`; pencatatan dan antreannya tetap di `newmotion/application/kebutuhan_renderer.py`.
- Berkas katalog/tata letak lama di `newmotion/application/` tetap ada hanya sebagai shim kompatibilitas. Jangan menambahkan implementasi kanonis baru ke shim tersebut.

**Syarat ringan untuk tugas 17–23:** pada awal setiap tugas, jalankan satu pencarian untuk menangkap rujukan baru sejak inventaris dasar:
```sh
grep -RInE 'cerita\.js|CERITA_JS' --exclude-dir=.git .
```
Tinjau hanya kecocokan baru terhadap inventaris commit `4378c2b`; jangan mengulang audit penuh. Jika ada rujukan baru, klasifikasikan dan tambahkan ke daftar berkas pendukung sebelum mengubah kode.


- Semua pembaca dan penulis sumber di atas harus disesuaikan bila kontrak pemisahan memerlukannya; seluruh tes/workflow terkait harus tetap berjalan dan tidak boleh mengubah atau melewati perilaku lama.
- Sebelum dan sesudah setiap pemisahan, hasil katalog harus **sama persis**: himpunan nama, jenis, parameter, penanda animasi/waktu, kait, dan kemampuan yang diekspos. Simpan hasil sebelum sebagai bukti; bandingkan hasil sesudah secara otomatis. Tidak boleh ada entri hilang/bertambah/berubah akibat pemindahan.
- Semua frame acuan Tugas 10 wajib identik. Pemindahan fungsi tidak boleh mengubah urutan gambar, urutan lapisan, nilai bawaan, waktu, seed, atau perilaku efek.

### Tugas 16 — Pisahkan renderer latar dan ruang
- **Tujuan:** pindahkan langit, tanah, cakrawala, atmosfer, kerumunan, dan ruang sebagai satu bagian.
- **Berkas yang boleh disentuh:** `mesin-video/papan/cerita.js`, modul baru `cerita_latar.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/domain/katalog_renderer.py`, `newmotion/domain/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, kedua `pengarah_naskah.py` genre, `uji_tokoh.py`, `penerbit_komponen.py`, alat katalog/ukur benda, tes dan workflow terkait), serta bukti.
- **Di luar lingkup:** benda, karakter, kait, IK, pose, wajah, lip-sync, pakaian, teks, efek, perubahan visual.
- **Bergantung pada:** Tugas 15.
- **Selesai bila:** bagian latar terpisah; ketiga pembaca sumber tetap bekerja; katalog sebelum/sesudah identik; urutan gambar kompatibel; semua frame acuan identik.
- **Cara membatalkan:** kembalikan bagian latar ke file asal dan lepaskan modul baru.

### Tugas 17 — Pisahkan renderer benda
- **Tujuan:** pisahkan gambar benda dan pembantu detail benda.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_benda.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/domain/katalog_renderer.py`, `newmotion/domain/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes dan workflow terkait), serta bukti.
- **Di luar lingkup:** latar, karakter, kait, IK, pose, wajah, lip-sync, pakaian, teks, efek, penambahan benda.
- **Bergantung pada:** Tugas 16.
- **Selesai bila:** renderer benda terpisah; ketiga pembaca sumber tetap bekerja; katalog sebelum/sesudah identik; semua benda lama terdaftar; frame acuan identik; **kontrak penerbit komponen tetap utuh**: teks `function benda(o, t, d)`, penanda `// ---- TITIK KAIT`, dan pola `j === "nama"` tetap tersedia di modul tempat fungsi benda dipindahkan atau `penerbit_komponen.py` diarahkan ke modul tersebut; `tests/test_pembuat_komponen.py` lulus.
- **Cara membatalkan:** kembalikan fungsi benda ke file asal tanpa mengubah katalog.

### Tugas 18 — Pisahkan titik kait dan IK
- **Tujuan:** pisahkan tabel kait, transformasi titik, dan penyelesaian IK.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_kait.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/domain/katalog_renderer.py`, `newmotion/domain/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes dan workflow terkait), tes kait dan bukti.
- **Di luar lingkup:** penambahan pose/titik kait kendaraan, gerak baru, teks, efek, fitur mendorong mobil.
- **Bergantung pada:** Tugas 17.
- **Selesai bila:** kontrak kait/IK terpisah; ketiga pembaca sumber tetap bekerja; katalog sebelum/sesudah identik; seluruh titik kait lama lulus uji; frame karakter/objek berkait identik.
- **Cara membatalkan:** kembalikan fungsi kait/IK; jangan hapus entri lama.

### Tugas 19 — Pisahkan pose dan gerak- **Tujuan:** pisahkan tabel pose, evaluator gerak, dan perhitungan rangka.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_pose.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/domain/katalog_renderer.py`, `newmotion/domain/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes dan workflow terkait), tes pose/gerak dan bukti.
- **Di luar lingkup:** menambah nama gerak, mengubah daftar kanonis, wajah, lip-sync, pakaian, teks, efek, fitur mendorong mobil.
- **Bergantung pada:** Tugas 18.
- **Selesai bila:** pose/evaluator terpisah; ketiga pembaca sumber tetap bekerja; katalog sebelum/sesudah identik; semua gerak kanonis tetap tersedia; Lapis A tetap 0 temuan; frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi pose/gerak tanpa mengubah daftar kanonis.

### Tugas 20 — Pisahkan wajah, lip-sync, dan pakaian
- **Tujuan:** pisahkan detail wajah/ekspresi, gerak mulut, dan pakaian.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_wajah.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/domain/katalog_renderer.py`, `newmotion/domain/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes dan workflow terkait), tes karakter dan bukti.
- **Di luar lingkup:** pose/gerak, IK, identitas tokoh, aturan adab, teks, efek.
- **Bergantung pada:** Tugas 19.
- **Selesai bila:** bagian tampilan karakter terpisah; ketiga pembaca sumber tetap bekerja; katalog sebelum/sesudah identik; mulut tetap sinkron audio; tes karakter dan frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi tampilan karakter tanpa mengubah penjaga adab.

### Tugas 21 — Pisahkan renderer teks
- **Tujuan:** pindahkan seluruh fungsi teks dan komposisi tipografi: `sapuan`, `neon`, `teks`, `tengah`, `gelembung`, label, serta teks yang menjadi bagian benda/karakter bila kepemilikannya memang teks.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_teks.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/domain/katalog_renderer.py`, `newmotion/domain/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes teks/subtitle/dialog dan workflow terkait), serta bukti.
- **Di luar lingkup:** mengubah isi teks/narasi, aturan dalil, efek visual umum, atau tata letak panggung keseluruhan.
- **Bergantung pada:** Tugas 20.
- **Selesai bila:** semua fungsi teks memiliki pemilik modul; waktu tampil, pemenggalan baris, sorotan kata, font, dan urutan lapisan sama; katalog sebelum/sesudah identik; frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi teks ke sumber asal.

### Tugas 22 — Pisahkan renderer efek
- **Tujuan:** pindahkan seluruh efek visual dan transisi yang masih tertanam di `cerita.js`, termasuk efek cuaca/partikel, retak/resap/panas/naungan, kilat/glitch, bayangan/cahaya, dan efek kamera yang merupakan bagian renderer.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_efek.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/domain/katalog_renderer.py`, `newmotion/domain/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes efek/transisi dan workflow terkait), serta bukti.
- **Di luar lingkup:** mengubah intensitas, warna, waktu, seed, atau tampilan efek; perubahan kamera sebagai fitur baru.
- **Bergantung pada:** Tugas 21.
- **Selesai bila:** seluruh efek/transisi punya pemilik modul; waktu, seed, parameter, urutan dan hasil visual sama; katalog sebelum/sesudah identik; frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi efek ke sumber asal.

### Tugas 23 — Pisahkan perakitan panggung/adegan
- **Tujuan:** jadikan `cerita.js` penggabung minimal atau hapus peran penggabungnya setelah fungsi-fungsi dipindah; pisahkan orkestrasi lapisan, kamera, serah-terima, tokoh, benda depan/belakang, overlay, dan keluaran SVG.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_panggung.js`, penggabung skrip/HTML, `mesin-video/papan_buat.py`, `newmotion/domain/katalog_renderer.py`, `newmotion/domain/kemampuan_tokoh.py`, seluruh daftar pendukung bersama Tugas 16–23 (termasuk `validasi_papan_manual.py`, pengarah naskah genre, `uji_tokoh.py`, `penerbit_komponen.py`, tes integrasi panggung dan workflow terkait), serta bukti.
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

### Tugas 26 — Perluasan kemampuan karakter di renderer

- **Tujuan:** kemampuan umum lintas adegan/benda: rig, anchor/titik kait, anchor universal, IK, pose, gerak, ekspresi, keringat, lip-sync, dan interaksi karakter–benda. Bukan tambalan koordinat per adegan.
- **Prinsip:** satu kontrak ruang koordinat/transformasi; pivot, anchor, sendi, dan titik kontak dibedakan; metadata anchor milik aset; solver melaporkan keterjangkauan; pose/gerak memakai katalog kanonis Tugas 12.
- **Batas umum:** kemampuan baru opt-in; video lama tidak berubah; penjaga/adab tidak dilemahkan; tanpa gambar AI; tanpa salin kode/aset/data gerak referensi; tanpa dependensi baru tanpa persetujuan pemilik. Perubahan visual wajib memiliki bukti render yang dapat diuji. Merge tidak menunggu persetujuan visual rutin; CI/tes harus lulus dan bukti tidak boleh menunjukkan kerusakan besar, pelanggaran adab, atau regresi. Penyempurnaan estetika minor dilakukan pada pratinjau video produksi. Penjaga aktif newmotion/paket_genre/kisah_islami/penjaga_tokoh.py tidak disentuh.
- **Pembagian:** setiap tahap 26A–26G satu PR tersendiri ke gpt/integrasi, branch dari HEAD terbaru. 26A hanya dokumen dan berhenti untuk keputusan pemilik.
- **Aturan semua tahap:** tujuan, berkas boleh disentuh, dependensi, kriteria selesai terukur, dan cara membatalkan wajib tertulis. Tes memakai fixture/HTTP/TTS palsu; tidak memanggil LLM, ElevenLabs, atau layanan berbayar. Jangan tambah workflow baru. Jalur lama tetap default.

#### 26A — Pemetaan
- **Tujuan:** petakan kemampuan NewMotion, kekurangan, inspirasi referensi, usul, prioritas dan risiko.
- **Berkas boleh disentuh:** docs/TUGAS_GPT.md, docs/STATUS_PERAPIAN.md, docs/PEMETAAN_KEMAMPUAN_KARAKTER.md, satu log baru.
- **Di luar lingkup:** kode, aset, fixture gambar, workflow, dependensi, perubahan visual.
- **Dependensi:** Tugas 10–25; gunakan HEAD terbaru gpt/integrasi.
- **Selesai bila:** matriks mencakup rig, anchor, IK/jangkauan, pose/gerak, ekspresi/keringat/lip-sync, interaksi benda, kompatibilitas/adab; lisensi referensi dicatat atau ditandai belum dibaca; lima prioritas/risiko dicatat; temuan wajah samping diberi status bukti jujur; kode tidak berubah.
- **Cara membatalkan:** revert dokumen dan baris status 26A.

#### 26B — Frame acuan delta
- **Tujuan:** tambah hanya kasus kait, pose, gerak, dan wajah yang belum tercakup Tugas 10; baseline Tugas 10 tidak ditimpa.
- **Berkas boleh disentuh:** tests/data/frame_acuan/kait/**, kasus delta pose/gerak/wajah yang terbukti belum tercakup, tes baru, indeks frame acuan, bukti gambar.
- **Di luar lingkup:** renderer, katalog, aset produksi, baseline Tugas 10, perubahan tampilan.
- **Dependensi:** keputusan pemilik 26A dan inventaris Tugas 10.
- **Selesai bila:** tidak ada duplikasi; kasus deterministik; netral/lelah/marah diuji pada profil kiri/kanan dan laki-laki/perempuan; pemilik menyetujui gambar.
- **Cara membatalkan:** hapus hanya fixture/tes delta.

#### 26C — Rig
- **Tujuan:** kontrak rig opt-in yang memetakan hierarki tulang/sendi, panjang ruas, pivot, batas tekuk/rotasi, arah tekuk, dan transformasi lokal/dunia pada arah pandang yang didukung. Cakupan bentuk wajib: badan dapat melengkung atau memakai dua ruas; sambungan bahu dan pinggul menyatu rapi; satu jalur lengan tetap tersambung ketika menekuk; urutan depan-belakang anggota tubuh konsisten; ujung kaki dan sepatu memiliki sambungan serta orientasi yang terdefinisi.
- **Berkas boleh disentuh:** modul domain rig, adapter renderer, skema/validator, tes kontrak, dokumentasi dan bukti; daftar final dikunci di PR tahap ini. Penjaga `newmotion/paket_genre/kisah_islami/penjaga_tokoh.py` dilarang disentuh.
- **Di luar lingkup:** desain ulang aset, perubahan massal semua pose/gerak, wajah, dan **mesh deformation/skinning**. Mesh deformation/skinning tidak diimplementasikan pada 26C; hanya dicatat sebagai kebutuhan masa depan di pemetaan 26A beserta pemicu kapan pendekatan itu diperlukan.
- **Dependensi:** 26B disetujui.
- **Kompatibilitas:** semua perubahan bentuk harus opt-in melalui konfigurasi/metadata eksplisit. Jika opt-in tidak diberikan, jalur dan tampilan lama harus identik; jangan mengubah nilai bawaan atau memigrasikan aset lama secara massal.
- **Selesai bila:** validator menolak ID duplikat, parent hilang/siklus, ruas nonpositif, nilai non-finite, dan batas sendi terlanggar; pivot, panjang ruas, dan batas tekuk terukur; fixture depan/profil kiri/profil kanan membuktikan badan satu/dua ruas, sambungan bahu/pinggul, lengan satu jalur yang menekuk, urutan lapisan, ujung kaki dan sepatu; mode opt-in aktif memperlihatkan perubahan yang dimaksud; mode bawaan dan seluruh frame lama identik; bukti gambar disetujui pemilik.
- **Cara membatalkan:** lepaskan adapter rig dan pulihkan jalur lama; hapus hanya data/fixture rig baru tanpa mengubah katalog dan aset lama.

#### 26D — Anchor universal dan IK
- **Tujuan:** anchor lintas aset untuk dudukan, tepi depan, lantai/pijakan, pegangan, bidang dorong; resolver lokal/dunia; IK melaporkan target tak terjangkau.
- **Berkas boleh disentuh:** modul domain anchor, adapter metadata aset/scene, solver IK, validator, tes anchor/IK, fixture terkait, dokumentasi dan bukti.
- **Di luar lingkup:** angka khusus adegan/benda, memaksa anggota tubuh menembus/melayang, migrasi massal aset.
- **Dependensi:** 26B dan 26C.
- **Selesai bila:** anchor memiliki ID/posisi/orientasi/tag/kompatibilitas/aturan koneksi; transformasi gambar dan anchor sama; IK menjaga panjang/batas sendi; target di luar jangkauan memberi peringatan berisi jarak/ambang.
- **Cara membatalkan:** matikan adapter universal dan kembali ke resolver lama.

#### 26E — Pose dan gerak
- **Tujuan:** evaluasi pose/gerak memakai satu katalog kanonis Tugas 12; transisi, waktu, arah pandang, dan target IK memakai rig/anchor.
- **Berkas boleh disentuh:** mesin-video/papan/karakter/katalog.py, adapter/validator kemampuan, evaluator pose/gerak, tes katalog/transisi, dokumentasi dan bukti.
- **Di luar lingkup:** katalog kedua, perubahan diam-diam makna entri lama, wajah.
- **Dependensi:** 26C dan 26D.
- **Selesai bila:** entri bertipe pose/gerak; jadwal tervalidasi; entri lama tetap ada; transisi mulus; spek lama diterima; frame Tugas 10 identik.
- **Cara membatalkan:** pulihkan evaluator/adapter; jangan hapus entri lama.

#### 26F — Ekspresi, keringat, lip-sync
- **Tujuan:** ekspresi terbaca pada depan/samping kiri/kanan dan arah lain yang didukung, laki-laki/perempuan; campuran emosi terukur; keringat dan visem sinkron tanpa mengubah suara.
- **Berkas boleh disentuh:** cerita_wajah.js atau modul wajah baru, adapter karakter, katalog ekspresi, tes wajah/lip-sync, fixture delta 26B, dokumentasi dan bukti.
- **Di luar lingkup:** ubah audio/narasi, TTS, layanan berbayar, kebijakan adab.
- **Dependensi:** 26B dan 26C; 26E bila ekspresi dijadwalkan dengan pose/gerak.
- **Selesai bila:** netral/lelah/marah/sedih/takut dan campurannya terukur berbeda; gender dan arah pandang konsisten/santun; visem sesuai kebutuhan bahasa Indonesia; waktu sinkron; gambar disetujui pemilik.
- **Cara membatalkan:** fitur baru opt-in; pulihkan jalur wajah lama tanpa mengubah audio.

#### 26G — Integrasi karakter–benda (motor + kursi/sofa)

- **Tujuan:** mengintegrasikan dua kelompok: (1) karakter duduk di jok motor dan memegang setang motor; (2) karakter duduk di kursi/sofa. Dorong mobil bukan bagian tugas ini.
- **Prinsip integrasi:** gunakan metadata anchor milik benda dan jalur anchor renderer yang sudah ada; benda mendeklarasikan anchor, karakter menautkan anggota tubuh ke anchor. Dilarang menambah percabangan khusus jenis adegan. Jangan refaktor jalur anchor universal dalam 26G. Jika jalur yang ada tidak cukup untuk membuktikan kriteria kontak, catat sebagai blocker dan pindahkan kebutuhan kemampuan baru ke backlog Anchor Universal.
- **Berkas boleh disentuh:** fixture/JSON uji, adapter integrasi yang memakai antarmuka tersedia, data anchor motor/kursi/sofa, tes lintasan, alat bukti render, dokumentasi, dan log. Renderer hanya melalui antarmuka yang sudah disetujui pada 26C–26F.
- **Di luar lingkup:** dorong mobil; kelompok keempat; duduk di jok mobil atau memegang setir mobil; cabang khusus adegan; refaktor anchor universal; perubahan geometri rig; katalog pose tambahan di luar kebutuhan dua kelompok; audio/TTS; perubahan baseline; renderer 2.5D; MR-06; penggantian aset tanpa izin; pelemahan penjaga.
- **Dependensi:** 26B–26F. Gunakan baseline pembanding teknis `b8e8aa5` tanpa mengubah baseline.
- **Selesai bila:** setiap kelompok memiliki tes integrasi render tersendiri dan gagal bila anchor wajib dihapus. Motor: kontak kedua tangan pada setang dan kedua kaki pada pijakan diuji pada awal, tengah, akhir (minimal), toleransi maksimum 1 px. Kursi/sofa: kontak pinggul ke anchor dudukan, penetrasi paha ke bidang duduk dengan ambang terukur dari geometri permukaan yang benar-benar tersedia, serta kestabilan lutut antar-frame. Jalur bawaan yang tidak termasuk perubahan tetap identik terhadap `b8e8aa5` pada pembanding 396 frame dan lembar `uji_tokoh` (RGBA termasuk alpha). Pengecualian hanya boleh berupa nama file eksplisit satu per satu beserta alasan; tanpa wildcard atau masker tebakan. Kelulusan tiap tes, hasil render, serta kekurangan anchor yang belum teratasi dicatat apa adanya.
- **Aturan CI:** jangan push saat CI masih berjalan karena concurrency dapat membatalkan run sebelumnya. Bila CI merah, baca langkah gagal pertama dan pesan `BERBEDA:`/AssertionError pertama sebelum mengubah kode; laporkan diagnosis terlebih dahulu.
- **Backlog Anchor Universal — dorong mobil:** metadata `bidang_dorong` tersedia, tetapi `RIG.tanganTarget` hanya menyelesaikan satu target tangan kanan pada satu waktu. Kriteria penerimaan: dua tangan masing-masing tetap menempel pada anchor dorong selama mobil bergerak, diuji pada beberapa sampel waktu dengan galat maksimum 1 px, serta tidak ada penetrasi tubuh.
- **Backlog Anchor Universal — geometri permukaan duduk:** anchor `dudukan` saat ini dipetakan ke peran `pinggul` dan hanya menyediakan titik/orientasi; metadata tersebut tidak mendefinisikan bidang atau poligon permukaan kursi/sofa. Kriteria penerimaan: permukaan kontak dinyatakan eksplisit dalam data/kontrak anchor dan tes penetrasi paha mengukurnya dari geometri itu, bukan dari bidang tebakan.
- **Cara membatalkan:** nonaktifkan kemampuan baru per kelompok; hapus adapter/data/fixture 26G; jalur lama tetap tersedia.

#### Riwayat Tugas 11 — ditunda ke Anchor Universal
Fitur dorong mobil bukan bagian Tugas 26G. Branch/PR historis hanya bahan audit, bukan bukti implementasi universal kanonis.


### Tugas 27 — Paket opt-in wajah dan migrasi renderer objek
- **Tujuan:** menerapkan paket perubahan Claude secara berurutan: (1) opsi pakaian `rompi` dan proporsi `kepala_lebar` yang opt-in di renderer wajah; (2) katalog komponen UI `K.*` yang dibaca dari `papan.js` dan masuk ke bekal manual; (3) pemindahan murni `cerita_benda.js` ke `newmotion/renderer/objek/` beserta seluruh rujukan; (4) alat bantu lembar tokoh anak berpeci yang tidak masuk jalur produksi.
- **Berkas boleh disentuh:** `mesin-video/papan/cerita_wajah.js`, `newmotion/domain/katalog_renderer.py`, shim `newmotion/application/katalog_renderer.py`, `newmotion/application/jalur_manual.py`, `docs/BEKAL_PAPAN_MANUAL.md`, `mesin-video/papan/cerita_benda.js` (rename murni), `newmotion/renderer/objek/`, `mesin-video/papan/pembentuk_html.py`, `newmotion/application/penerbit_komponen.py`, `newmotion/paket_genre/kisah_islami/pengarah_naskah.py`, `pyproject.toml`, workflow dan tes yang langsung merujuk renderer benda, `docs/PETA_MIGRASI_RENDERER.md`, serta skrip `mesin-video/papan/lembar_tokoh_anak_berpeci.py`.
- **Urutan:** patch rompi/wajah → patch katalog UI (pertahankan perbaikan katalog yang sudah ada di PR #127; jangan menimpa perbaikan parameter lengkap dan `grafik.sorot`) → patch pindah renderer objek → skrip lembar tokoh.
- **Di luar lingkup:** perubahan visual bawaan; perubahan kontrak JSON; pemindahan renderer lain seperti `cerita_latar.js`; perubahan sutradara LLM atau pengarah `cerita_umum`; perubahan/pelemahan penjaga adab atau dalil; impor lokal untuk menyamarkan siklus.
- **Batas:** `rompi` hanya tampil bila diberi warna dan `kepala_lebar` default 1; `cerita_benda.js` harus identik byte demi byte setelah rename; skrip lembar tokoh hanya alat bantu render.
- **Selesai bila:** seluruh tes sebelum/sesudah dicatat; `node --check` kedua JS lulus; bekal manual sama persis dengan keluaran `jalur_manual --bekal`; seluruh frame acuan identik tanpa menimpa baseline; lembar anak berpeci berhasil dirender dan dilampirkan; seluruh workflow CI pada HEAD hijau.
- **Validasi historis:** saat PR #127 dikerjakan, bukti visual memang diperiksa dan disetujui pemilik sebelum merge. Itu keputusan untuk PR tersebut, bukan gerbang umum tugas berikutnya; protokol terbaru pada bagian sesi menetapkan merge berdasarkan kesiapan teknis.
- **Cara membatalkan:** revert perubahan opt-in wajah, revert katalog UI, dan revert rename renderer objek secara terpisah; rename objek aman dibatalkan karena isi file tidak berubah.
- **Pelaksanaan:** PR #127 telah merged ke `gpt/integrasi` pada 1 Desember 2026 (merge commit `deea86d4428125c076e41f409a38326a24fe0489`). CI dan persetujuan visual diverifikasi sebelum merge; lihat log kerja dan status PR GitHub.

### Tugas 28 — Rekonsiliasi dokumen terhadap keadaan repo
- **Tujuan:** menyelaraskan dokumen aktif dengan struktur kode, status tugas, PR, commit, dan hasil CI yang benar-benar ada di GitHub.
- **Berkas boleh disentuh:** `README.md`, `docs/ROADMAP.md`, `docs/TANGGUNG_JAWAB.md`, `docs/PETA_MIGRASI_RENDERER.md`, `docs/STATUS_PERAPIAN.md`, `docs/TUGAS_GPT.md`, dan satu log baru.
- **Di luar lingkup:** perubahan kode, perubahan status PR di GitHub, penggabungan ke `main`, perubahan visual/aset, dan mengubah atau menghapus log historis.
- **Selesai bila:** setiap klaim keadaan kini punya sumber yang bisa diperiksa; riwayat diberi label historis; status tugas dibedakan dari status PR dan persetujuan visual; struktur modul sesuai repo; aturan pencegahan selisih dokumentasi tertulis; tautan dan SHA PR/commit terverifikasi.- **Cara membatalkan:** revert hanya perubahan dokumentasi pada PR ini; jangan mengubah kode atau riwayat PR.


## Rangkaian rencana — Gaya visual 2,5D (Tugas 29–35, dengan penghubung terpisah 30B)

**Keputusan arah visual:** pemilik memilih **tingkat 2**. Tokoh 2D yang sudah ada (rig, wajah, dan pose) tetap menjadi kartu/billboard di dalam dunia 3D sederhana berperspektif. Adegan prototipe pertama adalah sawah: lantai sawah, air, objek berulang seperti ikan, kamera bergerak, dan blur kedalaman. Gaya SVG saat ini tetap dipertahankan sebagai gaya/jalur bawaan. Gaya 2,5D merupakan mode tambahan yang hanya aktif bila diminta secara eksplisit oleh JSON papan.

**Urutan dan gerbang:**

- Rangkaian ini baru boleh dimulai setelah **migrasi renderer tahap 6** pada `docs/PETA_MIGRASI_RENDERER.md` selesai/merged dan seluruh tugas perapian yang sedang berjalan **26D–26G** selesai.
- Setiap tugas di bawah adalah satu PR tersendiri ke `gpt/integrasi`, satu branch dari HEAD terbaru, dan hanya mengerjakan cakupan tugas itu. Tugas 30B juga wajib menjadi PR terpisah.
- Tugas 30 **dilarang dimulai** sebelum hasil uji kelayakan Tugas 29 dicatat dan disetujui pemilik. Tugas 30B hanya boleh dimulai setelah Tugas 30 disetujui.
- Persetujuan pemilik menjadi gerbang penggabungan setiap PR rangkaian ini.
- Setelah Tugas 35, hentikan pekerjaan. Jangan lanjut ke produksi atau memperluas prototipe sebelum pemilik menilai hasil adegan sawah.

**Batas bersama Tugas 29–35:**

- Kode implementasi baru hanya boleh berada dalam satu folder baru di bawah `newmotion/renderer/` (misalnya `newmotion/renderer/gaya_25d/`), termasuk kode pendukung khusus mode ini. Satu-satunya pengecualian di luar folder tersebut adalah Tugas 30B: satu titik penghubung pada awal fungsi `_buat_html_sudah_dijaga` di `mesin-video/papan/pembentuk_html.py`, setelah `jaga_spek` selesai. Tugas 30B merupakan PR terpisah setelah Tugas 30 disetujui. Jangan mengubah `render.py`, `papan.js`, `papan.css`, `cerita_*.js`, `newmotion/paket_genre/kisah_islami/penjaga_tokoh.py`, penjaga adab/dalil lain, atau renderer SVG yang ada.
- Pustaka 3D yang dipakai adalah **Three.js**, dipatok pada versi `0.180.0` dan disimpan/dibundel lokal di folder mode 2,5D. Render tidak boleh mengambil modul, shader, font, tekstur, atau aset dari internet. Chromium headless harus memakai jalur perangkat lunak tanpa GPU perangkat keras.
- Tokoh menggunakan rig, wajah, pose, dan aturan adab yang sudah ada sebagai kartu 2D; tidak ada perubahan geometri, rig, ekspresi, pose, atau identitas tokoh.
- Tidak ada gambar AI. Tidak ada pemindahan fitur ini ke jalur produksi; prototipe hanya dapat dipanggil secara eksplisit.
- Modul 3D harus berupa JavaScript mandiri yang sama persis dapat dimuat oleh halaman web biasa maupun Chromium headless; antarmuka/pratinjau UI bukan bagian rangkaian ini.
- Halaman HTML mode 2,5D harus menyediakan `setT(t)` dan keluaran durasi dengan kontrak yang sama seperti halaman lama agar `render.py` tidak perlu berubah.

### Tugas 29 — Uji kelayakan 3D di Chromium tanpa GPU

- **Tujuan:** buktikan bahwa satu adegan 3D sederhana dapat dirender di Chromium headless tanpa GPU perangkat keras, dan ukur biaya render per detik video pada komputer pemilik serta CI.
- **Berkas boleh disentuh:** hanya folder baru `newmotion/renderer/gaya_25d/` untuk satu perintah harness, adegan uji minimal, pustaka Three.js lokal versi `0.180.0`, lisensi/metadata versi, dan laporan hasil uji di folder tersebut.
- **Di luar lingkup:** integrasi JSON papan, perubahan jalur render lama, adegan sawah final, tokoh, produksi MP4, dan perubahan berkas di luar folder baru.
- **Batas:** satu perintah (misalnya `python -m newmotion.renderer.gaya_25d.uji_kelayakan`) harus menjalankan harness dan mencetak satu laporan lengkap yang dapat ditempelkan apa adanya; perintah dan kode JS yang diuji sama di komputer pemilik dan CI. Chromium headless tanpa GPU perangkat keras; seluruh pustaka/aset dimuat dari berkas lokal; ukur keluaran 1080×1920, 30 fps, durasi video 5 detik (150 frame); lakukan satu pemanasan yang tidak dihitung lalu lima pengukuran satu proses. Selain itu, ukur render paralel dengan 2, 4, dan 8 proses: bagi rentang frame secara merata antaraproses, tunggu seluruh bagian selesai, lalu sambungkan hasilnya menjadi satu video dengan urutan frame asli. Untuk setiap jumlah proses, lakukan lima pengukuran dengan adegan/parameter identik. Catat waktu total setiap konfigurasi dan kenaikan kecepatan (*speedup*) terhadap median satu proses, dengan rumus `median_waktu_1_proses / median_waktu_N_proses`. Bandingkan keluaran paralel hasil sambungan dengan keluaran satu proses menggunakan pemeriksaan byte demi byte; seluruh berkas hasil harus identik, bukan sekadar durasi atau tampilan yang sama. Gunakan adegan dan parameter identik di komputer pemilik dan CI. CI menjalankan perintah yang sama. Jangan menguji GPU perangkat keras atau layanan eksternal; keputusan menguji keduanya berada pada pemilik setelah angka CPU/perangkat lunak ini tersedia. Pemilik menjalankannya sendiri di komputernya dan menempelkan keluaran laporan ke PR/log; pelaksana tidak mengklaim dapat menjalankan pengukuran pada komputer pemilik.
- **Selesai bila:** satu perintah menghasilkan laporan lengkap; laporan dari komputer pemilik dan CI memuat SHA kode, versi Chromium/Three.js, identitas backend grafis perangkat lunak, resolusi, jumlah frame, durasi video, waktu render total dan rasio detik-render per detik-video untuk lima ulangan satu proses; untuk 2, 4, dan 8 proses memuat waktu total tiap ulangan, median, nilai maksimum, serta speedup terhadap median satu proses; satu pemanasan dan lima ulangan satu proses serta lima ulangan tiap konfigurasi paralel tercatat; hasil video paralel yang telah disambung terbukti identik byte demi byte dengan hasil satu proses; tidak ada permintaan jaringan saat render; seluruh tes harness lulus. Tugas 29 belum selesai sebelum pemilik menjalankan perintah di komputernya dan menempelkan hasilnya. Tidak ditetapkan ambang performa sepihak: laporan harus menyajikan angka mentah agar pemilik dapat menilai kelayakannya.
- **Persetujuan:** PR dan hasil pengukuran harus disetujui pemilik sebelum merge. Tugas 30 tidak boleh dimulai sampai pemilik secara eksplisit menyetujui hasil kelayakan.
- **Cara membatalkan:** hapus folder `newmotion/renderer/gaya_25d/`; jalur SVG dan hasil render lama tidak disentuh.

### Tugas 30 — Kontrak opt-in mode 2,5D

- **Tujuan:** tetapkan kontrak bagian baru JSON papan untuk memilih mode 2,5D tanpa mengubah makna atau nilai bawaan papan lama.
- **Berkas boleh disentuh:** hanya folder baru `newmotion/renderer/gaya_25d/` untuk skema, parser/validator lokal, dokumentasi kontrak, dan tes kontrak.
- **Di luar lingkup:** membuat adegan sawah, mengubah renderer SVG, mengubah pemanggil render yang sudah ada (penghubung dilakukan terpisah pada Tugas 30B), atau mengubah JSON papan produksi.
- **Batas:** properti baru bersifat opsional dan eksplisit, dengan bentuk awal `"visual_2_5d": {"aktif": true, "versi": 1}`; bila bagian tidak ada atau `aktif` bukan `true`, perilaku tetap mode lama. Tolak versi yang tidak dikenal dan struktur/tipe yang salah secara tertutup. Jangan menafsirkan ulang properti lama.
- **Selesai bila:** tes menerima contoh opt-in valid; menolak sedikitnya 6 kasus tidak valid (tipe salah, versi hilang, versi tak dikenal, nilai aktif salah tipe, objek kosong, dan properti asing yang dilarang); JSON lama tanpa bagian baru tetap lolos tanpa transformasi; hasil serialisasi JSON lama tidak berubah.
- **Persetujuan:** pemilik menyetujui kontrak dan PR sebelum merge.
- **Cara membatalkan:** hapus kontrak dan validator baru; papan lama tidak memerlukan migrasi balik.

### Tugas 30B — Penghubung opt-in setelah gerbang adab/dalil

- **Tujuan:** hubungkan kontrak JSON Tugas 30 ke renderer 2,5D tanpa melewati pemeriksaan adab/dalil dan tanpa mengubah jalur lama.
- **Waktu:** tugas terpisah, hanya boleh dimulai setelah Tugas 30 disetujui pemilik. Bukan bagian Tugas 29 atau Tugas 30.
- **Berkas boleh disentuh:** hanya satu titik pada awal fungsi `_buat_html_sudah_dijaga` di `mesin-video/papan/pembentuk_html.py`, tepat setelah gerbang `jaga_spek` selesai; serta modul/tes di `newmotion/renderer/gaya_25d/`.
- **Di luar lingkup:** `render.py`, `papan.js`, semua `cerita_*.js`, `papan.css`, seluruh penjaga adab/dalil, jalur SVG, dan bagian lain `pembentuk_html.py`.
- **Batas:** cabang 2,5D hanya aktif jika `visual_2_5d.aktif` bernilai boolean `true`. Impor `newmotion.renderer.gaya_25d` dilakukan malas hanya di cabang aktif itu. Jika opt-in tidak ada, perilaku, urutan, dan impor jalur lama harus persis seperti sebelumnya. `jaga_spek` selalu berjalan lebih dahulu dan tidak dapat dilewati. Halaman HTML 2,5D menyediakan `setT(t)` dan keluaran durasi yang kompatibel dengan halaman lama agar `render.py` tidak berubah.
- **Selesai bila:** tes membuktikan JSON lama tidak memicu impor `gaya_25d`; seluruh frame acuan lama identik byte demi byte; opt-in valid memilih jalur 2,5D; opt-in tidak valid ditolak sesuai kontrak Tugas 30; gerbang `jaga_spek` tetap dieksekusi sebelum cabang; kontrak `setT(t)` dan durasi cocok dengan halaman lama; tidak ada perubahan pada berkas terlarang.
- **Persetujuan:** PR dan hasil tes harus disetujui pemilik sebelum merge.
- **Cara membatalkan:** hapus cabang penghubung dan pulihkan `pembentuk_html.py`; modul 2,5D tetap dapat diuji mandiri tanpa mengaktifkan integrasi.

### Tugas 31 — Dunia 3D dasar dan lantai sawah

- **Tujuan:** buat satu ruang 3D sederhana dengan perspektif kamera dan lantai sawah yang memberi kedalaman visual; belum menambahkan air atau objek berulang.
- **Berkas boleh disentuh:** hanya modul dan tes di `newmotion/renderer/gaya_25d/`.
- **Di luar lingkup:** air, ikan, gerak kamera, blur kedalaman, perubahan tokoh, dan perubahan jalur produksi.
- **Batas:** geometri deterministik; pencahayaan dan material lokal; renderer SVG tidak dipanggil atau diubah; adegan hanya dapat dijalankan melalui harness mode 2,5D.
- **Selesai bila:** satu render 1080×1920 menampilkan bidang sawah dengan garis perspektif yang terukur (titik hilang berada di dalam 10%–90% lebar dan 5%–70% tinggi gambar); kamera dan bidang lantai memiliki transformasi yang dapat diuji; tiga render dengan input sama menghasilkan hash frame identik.
- **Persetujuan:** pemilik menyetujui PR sebelum merge.
- **Cara membatalkan:** hapus modul adegan/lantai dan tes tugas ini.

### Tugas 32 — Bidang air sawah

- **Tujuan:** tambahkan satu bidang air pada adegan sawah dengan batas dan pantulan/variasi permukaan yang terkendali.
- **Berkas boleh disentuh:** hanya modul dan tes di `newmotion/renderer/gaya_25d/`.
- **Di luar lingkup:** ikan, tanaman/objek berulang, gerak kamera, blur kedalaman, dan perubahan tokoh.
- **Batas:** air adalah geometri/material 3D dalam mode 2,5D; tanpa tekstur atau shader dari jaringan; tidak mengubah lantai sawah atau gaya SVG.
- **Selesai bila:** bidang air terlihat terpisah dari lantai pada render; batas air berada dalam koordinat adegan yang dinyatakan; lima render deterministik menghasilkan hash sama; tes membuktikan tidak ada aset jaringan.
- **Persetujuan:** pemilik menyetujui PR sebelum merge.
- **Cara membatalkan:** hapus komponen air dan tesnya tanpa mengubah lantai sawah.

### Tugas 33 — Objek berulang di permukaan air

- **Tujuan:** tampilkan objek berulang berupa ikan sebagai instans 3D sederhana di air, tanpa mengubah sistem tokoh 2D.
- **Berkas boleh disentuh:** hanya modul dan tes di `newmotion/renderer/gaya_25d/`.
- **Di luar lingkup:** gerak kamera, blur kedalaman, perilaku ikan kompleks, interaksi tokoh, dan aset produksi.
- **Batas:** jumlah, posisi, skala, dan seed ditentukan data adegan; gunakan instancing/batching bila didukung pustaka; ikan bukan karakter dan tidak memakai rig tokoh.
- **Selesai bila:** adegan menampilkan jumlah ikan sesuai data; tidak ada instans di luar batas bidang air; input/seed sama menghasilkan posisi dan hash frame identik; tes mencakup 0, 1, dan 20 ikan.
- **Persetujuan:** pemilik menyetujui PR sebelum merge.
- **Cara membatalkan:** nonaktifkan/hapus instans ikan; bidang air dan lantai tetap dapat dirender.

### Tugas 34 — Gerak kamera dan blur kedalaman

- **Tujuan:** tambahkan gerak kamera terjadwal dan blur kedalaman agar ruang 2,5D terbaca tanpa mengaburkan fokus utama.
- **Berkas boleh disentuh:** hanya modul dan tes di `newmotion/renderer/gaya_25d/`.
- **Di luar lingkup:** gerak tokoh, perubahan rig/pose, gerak ikan kompleks, audio, dan timeline produksi.
- **Batas:** lintasan kamera deterministik berdasarkan waktu; parameter fokus/apertur/batas blur eksplisit; pascaproses dan shader disimpan lokal; mode bawaan tetap tanpa efek ini.
- **Selesai bila:** posisi kamera pada waktu 0%, 50%, dan 100% lintasan sesuai nilai uji dalam toleransi 0,01 unit; objek fokus memiliki ketajaman lebih tinggi daripada bidang depan/belakang; blur tidak menutupi seluruh objek fokus; lima render pada jadwal yang sama menghasilkan hash identik.
- **Persetujuan:** pemilik menyetujui PR sebelum merge.
- **Cara membatalkan:** nonaktifkan kamera terjadwal dan blur; komposisi statis tugas sebelumnya tetap berfungsi.

### Tugas 35 — Prototipe satu adegan sawah 2,5D dan titik penilaian

- **Tujuan:** rangkai lantai sawah, air, ikan berulang, kamera bergerak, blur kedalaman, dan tokoh 2D yang sudah ada sebagai kartu menjadi satu prototipe adegan.
- **Berkas boleh disentuh:** hanya folder baru `newmotion/renderer/gaya_25d/` untuk komposisi adegan, adapter internal, tes, dan bukti prototipe.
- **Di luar lingkup:** produksi serial/video final, penambahan genre/adegan kedua, perubahan rig/wajah/pose, perubahan aturan adab/dalil, dan pengaktifan otomatis mode 2,5D.
- **Batas:** pemanggilan tetap opt-in melalui bagian JSON papan Tugas 30 dan penghubung Tugas 30B; jika opt-in tidak ada, renderer lama dipakai. Tokoh 2D dirender sebagai kartu berorientasi kamera tanpa mengubah aset atau rig. Prototipe tidak menjadi jalur produksi dan tidak boleh menggantikan SVG.
- **Selesai bila:** satu adegan sawah lengkap dapat dirender menjadi MP4 5 detik, 1080×1920, 30 fps; seluruh komponen 2,5D tampak dalam adegan; tokoh 2D lama tampil tanpa perubahan aset; dua render dengan input sama identik byte demi byte; uji tanpa opt-in membuktikan jalur lama dipilih; seluruh tes dan CI lulus.
- **Persetujuan:** setelah PR dan bukti prototipe tersedia, hentikan rangkaian. Penggabungan PR dan keputusan apakah prototipe layak diteruskan menunggu persetujuan eksplisit pemilik. Tidak ada Tugas 36 dalam rencana ini.
- **Cara membatalkan:** matikan opt-in dan hapus hanya folder prototipe; jalur SVG, JSON lama, video lama, dan frame acuan lama tetap utuh.

**Keputusan pemilik atas pertanyaan integrasi (1 Desember 2026):** perubahan satu titik penghubung diizinkan dengan syarat dan ruang lingkup Tugas 30B di atas. Pertanyaan tersebut dianggap terjawab; tidak ada pertanyaan terbuka untuk rangkaian ini.

### MR-07E — Lepas seluruh ketergantungan runtime pada `mesin-video`

- **Tujuan:** menjadikan NewMotion mandiri. Seluruh jalur produksi harus dapat menerima spek, memvalidasi adab/dalil, membangun HTML, merender frame, mengolah audio/subtitle, dan menghasilkan MP4 tanpa mengimpor, membaca, memuat, atau menjalankan kode/aset dari direktori `mesin-video/`.
- **Keputusan pemilik:** shim lintas-repo tidak dipertahankan. Pengguna hanya pemilik repo ini; kompatibilitas untuk pengguna eksternal bukan alasan untuk menyimpan shim. Hapus shim setelah semua pemanggil dipindahkan dan pengganti NewMotion terbukti.
- **Temuan awal pada merge MR-07D:** `newmotion/pipeline/produksi.py` masih menambahkan `mesin-video/` ke `sys.path` dan mengimpor `papan.audio`, `papan.pembentuk_html`, `papan.jalur`, `papan.lip_sync`, `papan.render`, `papan.subtitle`, serta `papan.validasi`. `newmotion/pipeline/audio/audio.py` masih mengimpor `papan.jalur`, `papan_suara`, dan `papan_musik`. Pembentuk HTML masih membaca `papan.js`, `papan.css`, `cerita.js`, ikon, dan font dari `mesin-video/`. Semua ini harus diputus; jangan menyatakan mandiri sebelum terbukti.
- **Cakupan wajib:**
  1. Inventaris semua ketergantungan runtime dari `newmotion/` ke `mesin-video/`: impor langsung/tidak langsung, `sys.path`, path absolut/relatif, pembacaan teks/JSON/JS/CSS/font/ikon/audio, subprocess, CLI, dan pemuatan aset.
  2. Pindahkan atau implementasikan di paket NewMotion seluruh modul produksi yang masih diperlukan (termasuk pembentuk HTML, validasi/gerbang, pemeriksa video, jalur aset, lip-sync, pemrosesan suara, dan API narasi) tanpa menyalin duplikat yang tidak perlu. Renderer inti `papan.js`, `papan.css`, dan `cerita.js` serta font/ikon/aset produksi yang benar-benar dipakai harus dimiliki/dimuat dari lokasi NewMotion.
  3. Alihkan seluruh impor dan path runtime ke modul/aset kanonis di `newmotion/`. Urutan skrip, lapisan, nilai bawaan, perilaku renderer, kontrak JSON, CLI, waktu, parameter FFmpeg, audio, dan gerbang adab/dalil harus tetap.
  4. Pindahkan kebutuhan audio yang masih berada di skrip akar lama (misalnya pembuat efek suara/musik) ke modul NewMotion dan arahkan produksi ke sana. Jangan memanggil layanan LLM/TTS berbayar.
  5. Perbarui semua pemanggil produksi, adapter, tes, dan workflow yang masih mengasumsikan implementasi berada di `mesin-video/`. Tes boleh menyimpan fixture historis untuk pembandingan, tetapi fixture itu tidak boleh menjadi masukan runtime NewMotion.
  6. Hapus shim lintas-repo yang meneruskan dari `mesin-video/` ke NewMotion, termasuk shim orkestrasi dan shim pipeline yang dibuat MR-07A–07D. Hapus hanya setelah pencarian membuktikan tidak ada pemanggil aktif yang masih menggunakannya. Jangan mengganti shim dengan shim baru.
  7. Tambahkan tes batas yang gagal jika modul produksi NewMotion mengimpor paket/skrip lama, menambahkan `mesin-video/` ke `sys.path`, atau membaca aset dari direktori itu. Buktikan jalur produksi berjalan ketika direktori `mesin-video/` tidak tersedia pada lingkungan runtime terisolasi.
  8. Jalankan satu produksi MP4 ujung-ke-ujung dari spek/fixture Kisah Islami yang telah ada; simpan bukti MP4 dan laporan durasi, resolusi, fps, keberadaan trek audio, sinkronisasi, serta log gerbang adab/dalil.
- **Berkas yang boleh disentuh:** modul di `newmotion/`; aset/font/ikon/JavaScript/CSS produksi yang dipindahkan ke `newmotion/`; shim lama di `mesin-video/` yang terbukti hanya kompatibilitas; pemanggil produksi dan tes/workflow terkait; `pyproject.toml`; `docs/STATUS_PERAPIAN.md`, `docs/PETA_MIGRASI_RENDERER.md`, `docs/TANGGUNG_JAWAB.md`, dan satu log baru. Daftar akhir file dikunci setelah inventaris awal pada PR.
- **Di luar lingkup:** perubahan desain visual, geometri, isi naskah/dalil, kebijakan penjaga, kontrak JSON, fitur karakter baru, perubahan genre, dan penghapusan seluruh direktori/alat historis `mesin-video/` yang bukan ketergantungan runtime NewMotion.
- **Bergantung pada:** MR-07A–07D merged ke `gpt/integrasi`; MR-07D sudah merged pada commit `98289c16ae5f179ea142f9efecbebf6b5fd84418`.
- **Selesai bila:** (a) tidak ada impor atau referensi runtime NewMotion ke `mesin-video/`; (b) tidak ada shim lintas-repo tersisa; (c) tes isolasi membuktikan produksi berjalan tanpa direktori lama; (d) tes runtime, karakter, dan adab pada HEAD terbaru lulus; (e) frame acuan dan hasil HTML/visual tetap sesuai baseline; (f) satu MP4 nyata berhasil dibuat dan diverifikasi dengan bukti artefak; (g) pencarian akhir seluruh repo mengklasifikasikan setiap sisa teks `mesin-video` sebagai dokumentasi historis/fixture pembanding/alat legacy yang tidak dipanggil runtime. Jika satu syarat gagal, MR-07E belum selesai.
- **Cara membatalkan:** pulihkan pemindahan modul/aset dan shim yang dihapus dari riwayat Git; jangan mengubah penjaga adab/dalil atau menghapus bukti baseline.
- **Hasil akhir yang dimaksud:** `newmotion/` adalah satu-satunya pemilik runtime produksi. Direktori `mesin-video/` boleh tetap tersimpan sebagai arsip/alat historis, tetapi NewMotion tidak membutuhkan keberadaannya.

## Protokol setiap sesi (WAJIB)

1. Baca dokumen ini sampai habis, lalu log terbaru di `docs/log_kerja/` menurut urutan nama. Jangan mengulang pekerjaan selesai atau membuka keputusan tanpa masalah tercatat.
2. Cabang dasar `gpt/integrasi`. Satu tugas = satu branch `tugas-<nomor>-<ringkas>` dari cabang terbaru = satu PR ke `gpt/integrasi`; bukan ke `main`.
3. Gunakan hanya `docs/STATUS_PERAPIAN.md` sebagai papan status. Pelaksana hanya mengubah baris tugasnya sendiri, sekali di awal menjadi `DIKERJAKAN` dan sekali di akhir menjadi `SELESAI` atau `MACET`.
4. Akhir sesi buat satu log BARU `docs/log_kerja/YYYY-MM-DD-HHMM-tugas-N.md`. Jangan ubah log lama. Catat tugas, PR/commit, yang diubah/tidak diubah, keputusan/alasan, hasil uji yang benar-benar dijalankan, masalah terbuka, dan langkah berikutnya.
5. Tugas kode diuji lewat CI `test-runtime.yml` dan tes terkait. Jangan mengarang hasil uji atau menambah workflow baru.
6. **Merge berdasarkan kesiapan teknis, bukan persetujuan visual rutin.** Jika CI pada HEAD terbaru lulus, kontrak dan tes perilaku lulus, fitur berjalan sesuai lingkup, serta bukti render tidak menunjukkan kerusakan besar, PR boleh langsung di-merge ke `gpt/integrasi`. Jangan menunggu persetujuan pemilik untuk setiap lembar uji atau hasil render. PR yang mengubah gambar/aset/hasil render juga mengikuti aturan ini; pastikan tidak ada pelanggaran adab, objek/anggota hilang, tumpang tindih atau terpotong parah, gerak salah, regresi baseline, atau kontrak rusak. Perapian estetika minor dilakukan saat produksi melalui pratinjau video.
7. Satu masalah gagal dua kali dengan cara berbeda: catat `MACET:` di log. Jangan audit diri berulang; satu putaran periksa + CI cukup.
8. **Dokumentasi mengikuti bukti:** status PR diambil dari GitHub (open/closed/merged), hasil CI dari run pada HEAD yang sama, dan lokasi modul dari pohon berkas/rujukan kode. Jangan menyalin status lama dari deskripsi PR atau log.
9. **Pisahkan status tugas, status PR, dan validasi produksi.** Status tugas ada di papan, status PR ada di GitHub, sedangkan kualitas visual dipastikan melalui bukti render saat pengembangan dan pratinjau video saat produksi. Tidak ada tahap persetujuan visual rutin dari pemilik sebelum merge. Setelah video dipratinjau, ketidaksesuaian dicatat, ditelusuri ke sumbernya (naskah, storyboard, data aset, renderer, gerak/kamera, audio, atau timeline), lalu diperbaiki pada lapisan yang benar. PR merged tidak boleh tetap diberi label DRAF.
10. **Setelah merge/penutupan:** buat log tindak lanjut baru bila log lama menyebut PR masih terbuka/CI berjalan. Jangan mengedit atau menghapus log historis. Perbarui papan status dan dokumen aktif pada PR dokumentasi tersendiri bila ada perubahan lintas tugas.