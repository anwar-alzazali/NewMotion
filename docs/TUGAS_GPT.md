# Tugas untuk sesi AI pengerja (ChatGPT/Codex) — NewMotion

Pemilik: Anwar Alzazali. Bahasa kerja: Indonesia. Pengaudit: Claude. Diperbarui 29 Nov 2026.

## Status

**Tugas 1–9 selesai dan sudah di main** (spesifikasi: `docs/arsip/tugas_gpt_selesai.md`; jejak: `docs/log_kerja/`).
Tugas 10 adalah pekerjaan dokumentasi pemetaan dan rencana perapian. Status tunggal seluruh rangkaian
perapian ada di `docs/STATUS_PERAPIAN.md`.

Pekerjaan Studio Alur tetap mengikuti `docs/TUGAS_ANTARMUKA.md`: UI-1 dan UI-2 boleh; UI-3 dst.
menunggu berkas izin `docs/log_kerja/*izin-ui-3*.md` dari pemilik/Claude. Permintaan komponen dari naskah
pemilik tetap mengikuti `docs/ATURAN_KOMPONEN.md`. Jangan mengerjakan pekerjaan lain di luar izin yang
tertulis.

## Daftar tugas

### Tugas 10 — Pemetaan tanggung jawab dan rencana perapian (dokumentasi saja)

- **Tujuan:** menetapkan batas tanggung jawab, urutan perapian, papan status tunggal, dan jejak kerja tanpa mengubah perilaku aplikasi.
- **Berkas yang boleh disentuh:** `docs/TANGGUNG_JAWAB.md`, `docs/TUGAS_GPT.md`, `docs/STATUS_PERAPIAN.md`, `docs/ROADMAP.md`, satu log baru di `docs/log_kerja/`.
- **Di luar lingkup:** seluruh kode, tes, workflow, aset, dan hasil video.
- **Bergantung pada:** Tugas 1–9 yang sudah selesai; pemeriksaan langsung pada kode dan log terbaru.
- **Selesai bila:** A–C tersedia; temuan awal diberi status dan bukti; daftar berikutnya memiliki lingkup, dependensi, kriteria selesai, dan pembatalan; ROADMAP menautkan dokumen; log baru mencatat batas perubahan.
- **Cara membatalkan:** revert hanya commit dokumentasi Tugas 10; jangan mengubah kode atau log lama.

### Tugas 11 — Frame acuan sebagai pembanding

- **Tujuan:** menyediakan frame acuan yang disetujui pemilik agar perapian renderer dapat diuji terhadap hasil lama, bukan dinilai dari ingatan.
- **Berkas yang boleh disentuh:** `tests/data/frame_acuan/**`, `tests/test_frame_acuan.py` (baru), dan dokumen indeks acuan di `docs/` bila diperlukan.
- **Di luar lingkup:** renderer, spek cerita, aset produksi, audio, dan perubahan tampilan.
- **Bergantung pada:** Tugas 10.
- **Selesai bila:** sumber setiap frame dan waktu pengambilannya tercatat; uji dapat membandingkan keluaran pada ukuran/resolusi yang sama; baseline tidak ditimpa oleh hasil baru; pemilik menyetujui frame yang dijadikan acuan.
- **Cara membatalkan:** hapus hanya fixture dan uji yang ditambahkan tugas ini; jangan mengubah video atau baseline lama. PR yang menambah/mengubah gambar menunggu pemeriksaan pemilik.

### Tugas 12 — Satu pintu render dengan gerbang adab dan dalil

- **Tujuan:** memastikan jalur pratinjau, final, dan manual memakai satu kontrak masuk render serta selalu melewati penjaga adab dan dalil yang berlaku.
- **Berkas yang boleh disentuh:** `mesin-video/papan_buat.py`, `newmotion/application/pratinjau_visual.py`, `newmotion/application/produksi_final.py`, `newmotion/application/jalur_manual.py`, modul penghubung render baru bila benar-benar diperlukan, dan tes terkait.
- **Di luar lingkup:** perubahan aturan penjaga, perubahan isi naskah/dalil, perubahan visual, TTS, serta perubahan format spek lama.
- **Bergantung pada:** Tugas 11.
- **Selesai bila:** seluruh entry point yang ditemukan tercatat dan menuju satu antarmuka render; uji membuktikan penjaga adab dan dalil dipanggil sebelum render pada setiap jalur; spek yang melanggar gagal-tertutup; uji referensi video lama tetap identik.
- **Cara membatalkan:** pulihkan pemanggilan sebelumnya tanpa menghapus penjaga; perubahan harus dapat di-revert tanpa mengubah keluaran spek lama.

### Tugas 13 — Satu daftar gerak karakter

- **Tujuan:** menyatukan daftar gerak yang diterima Python dengan pose/aksi yang benar-benar didukung renderer; nama tidak dikenal harus gagal dengan pesan yang jelas.
- **Berkas yang boleh disentuh:** `mesin-video/papan/karakter/gerak.py`, `mesin-video/papan/karakter/integrasi.py`, `newmotion/application/kemampuan_tokoh.py`, dan tes terkait.
- **Di luar lingkup:** menambah gerakan/pose baru, mengubah geometri animasi, mengubah wajah/pakaian, atau fitur mendorong mobil.
- **Bergantung pada:** Tugas 12.
- **Selesai bila:** satu sumber daftar menjadi acuan validasi dan katalog; setiap nama yang diterima Python tersedia di renderer; nama yang tidak dikenal ditolak dengan nama yang bermasalah; semua gerak lama tetap lulus uji referensi.
- **Cara membatalkan:** pulihkan kontrak daftar sebelumnya; jangan mengubah atau menghapus pose/aksi di renderer sebagai jalan pintas.

### Tugas 14 — Pisahkan tanggung jawab `papan_buat.py`

- **Tujuan:** jadikan `papan_buat.py` pengatur alur/CLI, bukan tempat seluruh logika sinkronisasi, subtitle, lip-sync, HTML, audio, dan render.
- **Berkas yang boleh disentuh:** `mesin-video/papan_buat.py`, modul Python baru khusus tanggung jawab yang dipindahkan di bawah `mesin-video/papan/`, dan tes terkait.
- **Di luar lingkup:** mengubah hasil HTML/video/audio, mengubah kebijakan adab/dalil, mengubah kontrak JSON, atau memindahkan renderer JavaScript.
- **Bergantung pada:** Tugas 12 dan 13.
- **Selesai bila:** tiap tanggung jawab memiliki satu pemilik modul yang jelas; CLI tetap kompatibel; semua jalur render dan opsi lama tetap berfungsi; frame, audio, durasi, dan video acuan tidak berubah.
- **Cara membatalkan:** kembalikan delegasi ke implementasi sebelumnya; jangan menghapus fungsi lama sebelum pemanggil dan uji penggantinya terbukti.

### Tugas 15 — Luruskan arah impor application dan paket_genre

- **Tujuan:** hilangkan ketergantungan dua arah antarlapisan. Application boleh mengorkestrasi paket genre; paket genre tidak boleh mengimpor application untuk memperoleh layanan generik.
- **Berkas yang boleh disentuh:** modul terkait di `newmotion/application/`, `newmotion/paket_genre/`, `newmotion/domain/`, dan tes impor/kontrak.
- **Di luar lingkup:** mengubah keputusan cerita, aturan dalil/adab, keluaran naskah, atau hasil video.
- **Bergantung pada:** Tugas 14.
- **Selesai bila:** arah dependensi terdokumentasi dan satu arah; tidak ada impor paket genre ke application; impor modul dan alur produksi yang relevan lulus uji; hasil video lama tidak berubah.
- **Cara membatalkan:** revert pemindahan kontrak/adaptor; jangan menyelesaikan siklus dengan impor lokal yang menyembunyikan dependensi.

### Tugas 16 — Pisahkan renderer latar dan ruang dari `cerita.js`

- **Tujuan:** memisahkan langit, tanah, cakrawala, atmosfer, kerumunan, dan ruang/latar sebagai satu bagian renderer.
- **Berkas yang boleh disentuh:** `mesin-video/papan/cerita.js`, modul baru `mesin-video/papan/cerita_latar.js`, penggabung skrip di `mesin-video/papan_buat.py`, dan tes/bukti pembanding.
- **Di luar lingkup:** renderer benda, karakter, pose, IK, wajah, lip-sync, pakaian, dan perubahan visual.
- **Bergantung pada:** Tugas 15.
- **Selesai bila:** bagian latar memiliki satu modul; semua pemanggil dan urutan gambar tetap kompatibel; frame acuan Tugas 11 identik.
- **Cara membatalkan:** kembalikan bagian latar ke `cerita.js` dan lepaskan modul baru tanpa menyentuh bagian lain.

### Tugas 17 — Pisahkan renderer benda dari `cerita.js`

- **Tujuan:** memisahkan fungsi gambar benda dan pembantu detail benda sebagai satu bagian renderer.
- **Berkas yang boleh disentuh:** `mesin-video/papan/cerita.js`, modul baru `mesin-video/papan/cerita_benda.js`, penggabung skrip, serta tes/bukti pembanding.
- **Di luar lingkup:** latar, karakter, kait, IK, pose, wajah, lip-sync, pakaian, dan penambahan jenis benda.
- **Bergantung pada:** Tugas 16.
- **Selesai bila:** renderer benda memiliki satu modul; katalog otomatis tetap membaca kontrak yang benar; semua benda lama tetap terdaftar dan frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi benda ke `cerita.js`; jangan mengubah katalog atau definisi benda untuk membuat tes lolos.

### Tugas 18 — Pisahkan titik kait dan IK dari `cerita.js`

- **Tujuan:** memisahkan tabel `KAIT`, transformasi titik kait, dan penyelesaian IK dua tulang sebagai satu bagian geometri karakter.
- **Berkas yang boleh disentuh:** `mesin-video/papan/cerita.js`, modul baru `mesin-video/papan/cerita_kait.js`, penggabung skrip, dan tes/bukti kait.
- **Di luar lingkup:** menambah titik kait/pose kendaraan, mengubah gerak, mengubah gambar karakter, atau fitur mendorong mobil.
- **Bergantung pada:** Tugas 17.
- **Selesai bila:** kontrak kait dan IK terpisah; uji kait A6 dan semua titik kait lama tetap lulus; frame acuan karakter/objek yang berkait identik.
- **Cara membatalkan:** kembalikan fungsi kait/IK ke `cerita.js`; jangan menghapus entri kait lama.

### Tugas 19 — Pisahkan pose dan gerak dari `cerita.js`

- **Tujuan:** memisahkan tabel pose, evaluator gerak berulang, dan perhitungan rangka/pose sebagai satu bagian.
- **Berkas yang boleh disentuh:** `mesin-video/papan/cerita.js`, modul baru `mesin-video/papan/cerita_pose.js`, penggabung skrip, dan tes pose/gerak.
- **Di luar lingkup:** menambah nama gerak, mengubah kontrak daftar gerak Tugas 13, wajah, lip-sync, pakaian, dan fitur mendorong mobil.
- **Bergantung pada:** Tugas 18.
- **Selesai bila:** pose dan evaluator gerak terpisah; semua nama dari daftar tunggal Tugas 13 tetap tersedia; uji tokoh Lapis A tetap 0 temuan; frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi pose/gerak ke `cerita.js` tanpa mengubah daftar gerak kanonis.

### Tugas 20 — Pisahkan wajah, lip-sync, dan pakaian dari `cerita.js`

- **Tujuan:** memisahkan detail wajah/ekspresi, gerak mulut, dan detail pakaian sebagai satu bagian tampilan karakter.
- **Berkas yang boleh disentuh:** `mesin-video/papan/cerita.js`, modul baru `mesin-video/papan/cerita_wajah.js`, penggabung skrip, dan tes/bukti visual karakter.
- **Di luar lingkup:** mengubah daftar pose/gerak, geometri IK, identitas tokoh, atau aturan adab.
- **Bergantung pada:** Tugas 19.
- **Selesai bila:** wajah, lip-sync, dan pakaian terpisah; sinkronisasi mulut terhadap audio tetap sama; tes karakter dan frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi tampilan karakter ke `cerita.js`; jangan mengubah aturan penjaga adab.

### Tugas 21 — Pisahkan tanggung jawab `antrean_naskah.py`

- **Tujuan:** pisahkan status antrean, validasi/penulisan naskah, revisi, Telegram, dan orkestrasi proses menjadi batas modul yang jelas.
- **Berkas yang boleh disentuh:** `newmotion/application/antrean_naskah.py`, modul Python baru di bawah `newmotion/application/`, dan tes antrean/naskah/Telegram.
- **Di luar lingkup:** mengubah isi/aturan naskah, kebijakan dalil, penjaga adab, format data antrean, tombol atau perilaku Telegram, dan alur produksi.
- **Bergantung pada:** Tugas 20.
- **Selesai bila:** setiap tanggung jawab punya pemilik modul; entry point lama tetap kompatibel; status, revisi, penyimpanan, Telegram, dan urutan proses lulus uji; hasil naskah dan alur lama tidak berubah.
- **Cara membatalkan:** kembalikan delegasi ke `antrean_naskah.py`; pertahankan data antrean dan riwayat revisi yang sudah tersimpan.

### Tugas 22 — Hapus shim dan jalur legacy setelah semua pemanggil pindah

- **Tujuan:** menghapus hanya lapisan kompatibilitas yang terbukti tidak lagi dipakai.
- **Berkas yang boleh disentuh:** shim yang telah diidentifikasi dan `newmotion/paket_genre/kisah_islami/penjaga_tokoh_legacy.py` beserta pemanggil dan tes langsungnya.
- **Di luar lingkup:** penjaga aktif `penjaga_tokoh.py`, aturan adab, kontrak spek lama yang masih dipakai, dan fitur renderer.
- **Bergantung pada:** Tugas 12, 14–21; setiap pemanggil harus sudah dipindahkan dan dibuktikan tidak ada penggunaan tersisa.
- **Selesai bila:** pencarian seluruh repo dan tes membuktikan tidak ada pemanggil shim/legacy; jalur format lama yang masih wajib tetap ditangani penjaga aktif; uji adab lulus tanpa pengurangan cakupan.
- **Cara membatalkan:** pulihkan shim/adapter yang dihapus; jangan mengubah atau menonaktifkan penjaga aktif untuk menghindari pemanggilan legacy.

### Tugas 23 — Fitur terpisah: pose dan titik kait untuk mendorong mobil

- **Tujuan:** menambahkan kemampuan tokoh mendorong mobil dengan pose dan titik kait yang sesuai; ini fitur baru, bukan bagian perapian modul.
- **Berkas yang boleh disentuh:** kontrak gerak di `mesin-video/papan/karakter/gerak.py`, integrasi karakter, bagian pose/kait renderer yang relevan, katalog kemampuan, dan tes/bukti khusus fitur.
- **Di luar lingkup:** perapian modul lain, perubahan adegan/video lama, penggantian gerak lama, atau perubahan kebijakan adab.
- **Bergantung pada:** Tugas 13, 18, dan 19.
- **Selesai bila:** tokoh memiliki pose/aksi mendorong yang terbaca; titik kait tangan/badan terhadap mobil terukur dan lulus batas uji yang ditetapkan sebelum implementasi; uji tidak mengubah video referensi lama.
- **Cara membatalkan:** hapus hanya kemampuan baru dan kembalikan katalog ke daftar sebelum fitur; gerak lama tetap utuh.

## Protokol setiap sesi (WAJIB)

1. Baca berkas ini sampai habis, lalu log terbaru di `docs/log_kerja/` menurut urutan nama. Jangan mengulang pekerjaan selesai atau membuka ulang keputusan tanpa masalah yang tercatat.
2. **Cabang kerja = `gpt/integrasi`**. Satu tugas = satu branch `tugas-<nomor>-<ringkas>` dari `gpt/integrasi` terbaru = satu PR ke `gpt/integrasi`. Tidak membuat PR ke `main`.
3. **Papan status tunggal:** gunakan hanya `docs/STATUS_PERAPIAN.md`. Pelaksana hanya mengubah baris tugasnya sendiri, sekali di awal menjadi `DIKERJAKAN` dan sekali di akhir menjadi `SELESAI` atau `MACET`. Jangan mengubah baris tugas lain.
4. **Jejak kerja:** akhir sesi buat satu berkas baru `docs/log_kerja/YYYY-MM-DD-HHMM-tugas-N.md`. Jangan mengubah log lama. Isi tugas, PR/commit, yang diubah, yang tidak diubah, keputusan/alasan, hasil uji yang benar-benar dijalankan, masalah terbuka, dan langkah berikutnya.
5. **Uji lewat CI:** tugas kode mengikuti `test-runtime.yml` dan tes terkait. Jangan mengarang hasil uji. Jangan menambah workflow baru; tambahkan cakupan ke workflow yang sudah ada atau tes.
6. **Merge:** bila CI hijau dan tidak ada aturan penahanan, merge sendiri ke `gpt/integrasi`. PR yang mengubah gambar/aset visual atau hasil render yang perlu penilaian visual **tidak boleh di-merge sendiri**; tunggu pemeriksaan/persetujuan pemilik. PR berlabel `komponen-draf` juga menunggu pemilik.
7. **Batas macet:** satu masalah gagal dua kali dengan cara berbeda → tulis `MACET:` di log dan hentikan hanya bagian yang macet.
8. **Jangan audit diri berulang.** Satu putaran periksa + CI hijau cukup; keraguan dicatat sebagai catatan untuk audit.

## Batas wajib (semua tugas)

- **Adab:** Allah tidak digambar dalam bentuk apa pun. Nabi/rasul = cahaya `nur`, malaikat = cahaya, sahabat = bertubuh berwajah cahaya. Manusia biasa lewat boneka/figuran (bukan benda bersosok manusia). Penjaga `newmotion/paket_genre/kisah_islami/penjaga_tokoh.py` tidak boleh dilemahkan.
- **Tanpa biaya diam-diam:** uji tidak memanggil LLM/ElevenLabs/layanan berbayar sungguhan (pakai HTTP dan TTS palsu; `tests/conftest.py` tidak boleh dihapus).
- **Workflow:** tidak menambah workflow baru untuk pekerjaan ini; workflow yang ada tetap mengikuti batas pemicu yang sudah ditetapkan.
- **Video lama tidak berubah:** perapian tidak boleh mengubah hasil video lama; kemampuan baru memakai kunci/opsi baru dan bawaan lama tetap (`tests/test_referensi_kisah.py`).
- **Tanpa gambar AI** di renderer Kisah Islami; visual tetap renderer vektor.
- Tidak menulis rahasia/token. Tidak menghapus fitur tanpa alasan tertulis di PR.

## Peta sistem

Peta sistem dan batas tanggung jawab rinci ada di `docs/TANGGUNG_JAWAB.md`. Status rangkaian ada di
`docs/STATUS_PERAPIAN.md`. Jangan menyalin status ke dokumen lain.
