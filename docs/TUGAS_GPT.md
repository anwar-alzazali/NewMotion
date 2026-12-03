# Tugas untuk sesi AI pengerja (ChatGPT/Codex) — NewMotion

Pemilik: Anwar Alzazali. Bahasa kerja: Indonesia. Pengaudit: Claude. Diperbarui 3 Des 2026 (rekonsiliasi status tugas, migrasi renderer, dan konsolidasi main).

## Status

Tugas 1–25 dan tahap migrasi renderer MR-02–MR-07E telah ditutup sesuai papan status dan log kerja.
26D, 26E, 26G, dan Tugas 27–28 juga telah ditutup dengan batas bukti masing-masing.
26F, geometri permukaan duduk, multi-target tangan untuk dorong mobil, serta rencana 2,5D
bukan pekerjaan aktif; rinciannya hanya berada di `docs/BACKLOG.md`.

Keadaan kode hasil rekonsiliasi sekarang berada di `main`. PR #152 (penutupan 26G)
dan PR #153 (konsolidasi) sudah merged. PR #153 digabung dengan merge commit
`512bcb23094be909da834ca7211d319f5c6ae3cc`, mempertahankan riwayat lima commit unik
`main`. Enam workflow pada HEAD PR `33f02184c5c348d8aac7f7c5a6832eb167c9823a`
lulus; workflow bot pascamerge pada commit `512bcb2` juga lulus. Tidak ada PR terbuka.
Pemeriksaan runtime pada push `main` tidak terpicu oleh konfigurasi workflow saat ini;
karena itu jangan menyatakan ada run runtime pascamerge.

Papan status tunggal: `docs/STATUS_PERAPIAN.md`. Status PR dan commit diverifikasi di GitHub;
hasil CI harus berasal dari SHA yang sama dengan perubahan yang dinilai. Log kerja adalah
riwayat keputusan, bukan pengganti status GitHub.

Pekerjaan Studio Alur tetap mengikuti `docs/TUGAS_ANTARMUKA.md`: UI-1 dan UI-2 boleh;
UI-3 dst. menunggu izin pemilik/Claude di `docs/log_kerja/*izin-ui-3*.md`.
Permintaan komponen dari naskah pemilik mengikuti `docs/ATURAN_KOMPONEN.md`.
Jangan mengarang pekerjaan lain.

## Daftar tugas

**Catatan historis:** spesifikasi Tugas 10–28 di bawah merekam lingkup dan lokasi berkas pada saat tugas dikerjakan. Path `mesin-video/` di dalam spesifikasi historis bukan arahan untuk pekerjaan baru dan bukan bukti ketergantungan runtime saat ini. Lokasi kanonis sekarang ada di `newmotion/renderer/`, `newmotion/pipeline/`, `newmotion/domain/`, dan `newmotion/paket_genre/`; lihat `README.md` serta `docs/PETA_MIGRASI_RENDERER.md`.

Setiap nomor adalah satu tugas dan satu PR. Tugas 15 selesai pada PR #103; catatan pelaksanaan dan hasil CI ada di `docs/log_kerja/2026-11-29-2240-tugas-15.md`. Rincian pemilik proses ada di
`docs/TANGGUNG_JAWAB.md`. Kebutuhan dorong mobil dan kursi/sofa yang belum dapat dibuktikan dicatat di `docs/BACKLOG.md`; bukan bagian hasil 26G yang ditutup.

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

**Pemetaan lokasi setelah Tugas 15 (catatan historis untuk tahap pemisahan; lokasi saat ini ditentukan oleh peta migrasi renderer):**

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

#### 26F — Dipindahkan ke backlog

Pelaksanaan ekspresi, keringat, dan lip-sync belum ditutup karena validasi CI/render matriks belum lengkap. Rincian dan bukti yang masih diperlukan berada di `docs/BACKLOG.md`; tidak ada pekerjaan aktif 26F.


#### 26G — Integrasi karakter–benda (motor)

- **Hasil yang diselesaikan:** integrasi karakter mengendarai motor. Tes render pada t=0.0, 0.8, dan 1.6 membuktikan kedua tangan menempel pada anchor setang dan kedua kaki pada anchor pijakan dengan galat maksimum 1 px.
- **Batas penyelesaian:** kursi/sofa tidak diklaim selesai. Anchor dudukan yang tersedia hanya titik/orientasi pinggul, bukan geometri bidang duduk; penetrasi paha tidak dapat diukur secara sahih. Kebutuhan ini dipindahkan ke `docs/BACKLOG.md`.
- **Di luar lingkup:** dorong mobil, kursi/sofa sampai tersedia geometri permukaan duduk yang eksplisit, refaktor anchor universal, perubahan geometri rig, audio/TTS, baseline, dan renderer 2,5D.
- **Validasi historis:** workflow runtime #46903080273 pada HEAD kode `4ac3a6eaaa3b16e40601fc153af58e38317d04e9` berstatus success. PR #152 telah merged ke `gpt/integrasi`; status tugas pada papan adalah SELESAI. CI PR konsolidasi #153 tetap menjadi gerbang integrasi ke `main`, bukan pembukaan ulang kriteria 26G.
- **Cara membatalkan:** revert hanya adapter, data, dan tes integrasi motor; jalur bawaan tetap tersedia.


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
- **Selesai bila:** setiap klaim keadaan kini punya sumber yang bisa diperiksa; riwayat diberi label historis; status tugas dibedakan dari status PR dan persetujuan visual; struktur modul sesuai repo; aturan pencegahan selisih dokumentasi tertulis; tautan dan SHA PR/commit terverifikasi.
- **Cara membatalkan:** revert hanya perubahan dokumentasi pada PR ini; jangan mengubah kode atau riwayat PR.


## Rencana yang ditunda

Seluruh rencana gaya visual 2,5D (materi lama Tugas 29–35 dan penghubung 30B) belum menjadi pekerjaan aktif. Rincian dan gerbang keputusan dipindahkan ke `docs/BACKLOG.md`. Tidak ada tugas baru yang dibuat.


## Protokol setiap sesi (WAJIB)

1. Baca dokumen ini sampai habis, lalu log terbaru di `docs/log_kerja/` menurut urutan nama. Jangan mengulang pekerjaan selesai atau membuka keputusan tanpa masalah tercatat.
2. Konsolidasi PR #153 sudah selesai. `main` menjadi satu-satunya cabang permanen; pekerjaan berikutnya dimulai dari HEAD `main` dan PR diarahkan ke `main`, kecuali pemilik menetapkan protokol baru. Jangan memakai `gpt/integrasi` sebagai jalur kerja lagi.
3. Gunakan hanya `docs/STATUS_PERAPIAN.md` sebagai papan status. Pelaksana hanya mengubah baris tugasnya sendiri, sekali di awal menjadi `DIKERJAKAN` dan sekali di akhir menjadi `SELESAI` atau `MACET`.
4. Akhir sesi buat satu log BARU `docs/log_kerja/YYYY-MM-DD-HHMM-tugas-N.md`. Jangan ubah log lama. Catat tugas, PR/commit, yang diubah/tidak diubah, keputusan/alasan, hasil uji yang benar-benar dijalankan, masalah terbuka, dan langkah berikutnya.
5. Tugas kode diuji lewat CI `test-runtime.yml` dan tes terkait. Jangan mengarang hasil uji atau menambah workflow baru.
6. **Merge berdasarkan kesiapan teknis, bukan persetujuan visual rutin.** Jika CI pada HEAD terbaru lulus, kontrak dan tes perilaku lulus, fitur berjalan sesuai lingkup, serta bukti render tidak menunjukkan kerusakan besar, PR boleh langsung di-merge ke branch target yang ditetapkan protokol repository saat itu. Jangan menunggu persetujuan pemilik untuk setiap lembar uji atau hasil render. PR yang mengubah gambar/aset/hasil render juga mengikuti aturan ini; pastikan tidak ada pelanggaran adab, objek/anggota hilang, tumpang tindih atau terpotong parah, gerak salah, regresi baseline, atau kontrak rusak. Perapian estetika minor dilakukan saat produksi melalui pratinjau video.
7. Satu masalah gagal dua kali dengan cara berbeda: catat `MACET:` di log. Jangan audit diri berulang; satu putaran periksa + CI cukup.
8. **Dokumentasi mengikuti bukti:** status PR diambil dari GitHub (open/closed/merged), hasil CI dari run pada HEAD yang sama, dan lokasi modul dari pohon berkas/rujukan kode. Jangan menyalin status lama dari deskripsi PR atau log.
9. **Pisahkan status tugas, status PR, dan validasi produksi.** Status tugas ada di papan, status PR ada di GitHub, sedangkan kualitas visual dipastikan melalui bukti render saat pengembangan dan pratinjau video saat produksi. Tidak ada tahap persetujuan visual rutin dari pemilik sebelum merge. Setelah video dipratinjau, ketidaksesuaian dicatat, ditelusuri ke sumbernya (naskah, storyboard, data aset, renderer, gerak/kamera, audio, atau timeline), lalu diperbaiki pada lapisan yang benar. PR merged tidak boleh tetap diberi label DRAF.
10. **Setelah merge/penutupan:** buat log tindak lanjut baru bila log lama menyebut PR masih terbuka/CI berjalan. Jangan mengedit atau menghapus log historis. Perbarui papan status dan dokumen aktif pada PR dokumentasi tersendiri bila ada perubahan lintas tugas.
11. **Konsolidasi repository:** PR #153 sudah merged dan tidak ada PR terbuka. Seluruh perubahan penting berada di `main`. Branch historis masih ada; hapus setelah validasi runtime pada `main` benar-benar lulus. Jangan mengklaim branch sudah bersih sebelum penghapusan diverifikasi.