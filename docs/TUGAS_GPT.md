# Tugas untuk sesi AI pengerja (ChatGPT/Codex) — NewMotion

Pemilik: Anwar Alzazali. Bahasa kerja: Indonesia. Pengaudit: Claude. Diperbarui 29 Nov 2026.

## Status

Tugas 1–9 selesai dan sudah di main (spesifikasi di `docs/arsip/tugas_gpt_selesai.md`, jejak di
`docs/log_kerja/`). Tugas 10 mendokumentasikan pemetaan dan rencana perapian. Papan status tunggal:
`docs/STATUS_PERAPIAN.md`.

Pekerjaan Studio Alur tetap mengikuti `docs/TUGAS_ANTARMUKA.md`: UI-1 dan UI-2 boleh; UI-3 dst.
menunggu izin pemilik/Claude di `docs/log_kerja/*izin-ui-3*.md`. Permintaan komponen dari naskah
pemilik mengikuti `docs/ATURAN_KOMPONEN.md`. Jangan mengarang pekerjaan lain.

## Daftar tugas

Setiap nomor adalah satu tugas dan satu PR. Rincian pemilik proses ada di
`docs/TANGGUNG_JAWAB.md`.

### Tugas 10 — Pemetaan tanggung jawab dan rencana perapian (dokumentasi)
- **Tujuan:** menetapkan batas proses, urutan perapian, dan papan status.
- **Berkas yang boleh disentuh:** `docs/TANGGUNG_JAWAB.md`, `docs/TUGAS_GPT.md`, `docs/STATUS_PERAPIAN.md`, `docs/ROADMAP.md`, satu log baru.
- **Di luar lingkup:** kode, tes, workflow, aset, hasil video.
- **Bergantung pada:** tugas 1–9 dan pemeriksaan kode/log.
- **Selesai bila:** dokumen A–C lengkap, temuan awal diklasifikasikan dengan bukti, roadmap tertaut, log baru dibuat.
- **Cara membatalkan:** revert hanya commit dokumentasi tugas ini.

### Tugas 11 — Frame acuan sebagai pembanding
- **Tujuan:** menetapkan frame hasil lama yang disetujui sebagai baseline visual.
- **Berkas yang boleh disentuh:** `tests/data/frame_acuan/**`, `tests/test_frame_acuan.py` baru, indeks acuan di `docs/`.
- **Di luar lingkup:** renderer, spek cerita, aset produksi, audio, perubahan tampilan.
- **Bergantung pada:** tugas 10.
- **Selesai bila:** setiap frame punya sumber/waktu/resolusi; pembandingan dapat diulang; baseline tidak ditimpa; pemilik menyetujui acuan.
- **Cara membatalkan:** hapus hanya fixture/uji baru. Perubahan gambar menunggu pemeriksaan pemilik.

### Tugas 12 — Satu pintu render dengan gerbang adab dan dalil
- **Tujuan:** menyatukan masuk render pratinjau, final, dan manual dengan penjaga wajib sebelum render.
- **Berkas yang boleh disentuh:** `mesin-video/papan_buat.py`, `newmotion/application/pratinjau_visual.py`, `produksi_final.py`, `jalur_manual.py`, adapter render baru bila perlu, tes terkait.
- **Di luar lingkup:** mengubah/melemahkan kebijakan penjaga, isi naskah/dalil, visual, TTS, format spek lama.
- **Bergantung pada:** tugas 11.
- **Selesai bila:** semua entry point terpetakan dan menuju satu antarmuka; uji membuktikan penjaga adab/dalil dipanggil sebelum render; pelanggaran gagal-tertutup; video acuan tidak berubah.
- **Cara membatalkan:** pulihkan pemanggilan lama tanpa menghapus atau melewati penjaga.

### Tugas 13 — Satu daftar gerak karakter
- **Tujuan:** satu sumber daftar pose/aksi; nama tak dikenal gagal dengan pesan jelas.
- **Berkas yang boleh disentuh:** `mesin-video/papan/karakter/gerak.py`, `integrasi.py`, `newmotion/application/kemampuan_tokoh.py`, tes terkait.
- **Di luar lingkup:** menambah gerak/pose, mengubah geometri animasi, fitur mendorong mobil.
- **Bergantung pada:** tugas 12.
- **Selesai bila:** katalog dan validasi memakai daftar kanonis; semua nama diterima tersedia di renderer; nama asing ditolak; gerak lama tetap lulus uji.
- **Cara membatalkan:** pulihkan kontrak daftar sebelumnya tanpa menghapus pose/aksi renderer.

### Tugas 14 — Pisahkan tanggung jawab `papan_buat.py`
- **Tujuan:** jadikan file ini pengatur alur/CLI; pisahkan validasi, lip-sync/subtitle, HTML, audio, dan render sesuai pemiliknya.
- **Berkas yang boleh disentuh:** `mesin-video/papan_buat.py`, modul baru di `mesin-video/papan/`, tes terkait.
- **Di luar lingkup:** perubahan hasil HTML/video/audio, kebijakan adab/dalil, kontrak JSON, renderer JavaScript.
- **Bergantung pada:** tugas 12–13.
- **Selesai bila:** tiap tanggung jawab punya pemilik modul; CLI kompatibel; seluruh jalur/opsi lama berfungsi; frame, audio, durasi, dan video acuan identik.
- **Cara membatalkan:** kembalikan delegasi; jangan hapus fungsi sebelum pengganti terbukti.

### Tugas 15 — Luruskan arah impor application dan paket_genre
- **Tujuan:** putus ketergantungan dua arah; application mengorkestrasi, paket genre menyediakan kebijakan/strategi.
- **Berkas yang boleh disentuh:** modul terkait di `newmotion/application/`, `newmotion/paket_genre/`, `newmotion/domain/`, tes kontrak/impor.
- **Di luar lingkup:** keputusan cerita, aturan dalil/adab, keluaran naskah, hasil video.
- **Bergantung pada:** tugas 14.
- **Selesai bila:** arah dependensi satu arah terdokumentasi; paket genre tidak mengimpor application; impor dan alur produksi lulus; video lama tidak berubah.
- **Cara membatalkan:** revert pemindahan kontrak/adaptor; jangan menyamarkan siklus dengan impor lokal.

### Tugas 16 — Pisahkan renderer latar dan ruang dari `cerita.js`
- **Tujuan:** pindahkan langit, tanah, cakrawala, atmosfer, kerumunan, dan ruang sebagai satu bagian.
- **Berkas yang boleh disentuh:** `mesin-video/papan/cerita.js`, modul baru `cerita_latar.js`, penggabung skrip, tes/bukti.
- **Di luar lingkup:** benda, karakter, kait, IK, pose, wajah, lip-sync, pakaian, perubahan visual.
- **Bergantung pada:** tugas 15.
- **Selesai bila:** bagian latar terpisah, urutan gambar kompatibel, semua frame acuan identik.
- **Cara membatalkan:** kembalikan bagian latar ke file asal dan lepaskan modul baru.

### Tugas 17 — Pisahkan renderer benda dari `cerita.js`
- **Tujuan:** pisahkan gambar benda dan pembantu detail benda.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_benda.js`, penggabung skrip, tes/bukti.
- **Di luar lingkup:** latar, karakter, kait, IK, pose, wajah, lip-sync, pakaian, penambahan benda.
- **Bergantung pada:** tugas 16.
- **Selesai bila:** renderer benda terpisah; katalog tetap benar; semua benda lama terdaftar; frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi benda ke file asal tanpa mengubah katalog.

### Tugas 18 — Pisahkan titik kait dan IK dari `cerita.js`
- **Tujuan:** pisahkan tabel kait, transformasi titik, dan penyelesaian IK.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_kait.js`, penggabung skrip, tes kait.
- **Di luar lingkup:** penambahan pose/titik kait kendaraan, gerak baru, fitur mendorong mobil.
- **Bergantung pada:** tugas 17.
- **Selesai bila:** kontrak kait/IK terpisah; seluruh titik kait lama lulus uji; frame karakter/objek berkait identik.
- **Cara membatalkan:** kembalikan fungsi kait/IK; jangan hapus entri lama.

### Tugas 19 — Pisahkan pose dan gerak dari `cerita.js`
- **Tujuan:** pisahkan tabel pose, evaluator gerak, dan perhitungan rangka.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_pose.js`, penggabung skrip, tes pose/gerak.
- **Di luar lingkup:** menambah nama gerak, mengubah daftar kanonis, wajah, lip-sync, pakaian, fitur mendorong mobil.
- **Bergantung pada:** tugas 18.
- **Selesai bila:** pose/evaluator terpisah; semua gerak kanonis tetap tersedia; Lapis A tetap 0 temuan; frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi pose/gerak tanpa mengubah daftar kanonis.

### Tugas 20 — Pisahkan wajah, lip-sync, dan pakaian dari `cerita.js`
- **Tujuan:** pisahkan detail wajah/ekspresi, gerak mulut, dan pakaian.
- **Berkas yang boleh disentuh:** `cerita.js`, modul baru `cerita_wajah.js`, penggabung skrip, tes/bukti karakter.
- **Di luar lingkup:** pose/gerak, IK, identitas tokoh, aturan adab.
- **Bergantung pada:** tugas 19.
- **Selesai bila:** bagian tampilan karakter terpisah; mulut tetap sinkron audio; tes karakter dan frame acuan identik.
- **Cara membatalkan:** kembalikan fungsi tampilan karakter tanpa mengubah penjaga adab.

### Tugas 21 — Pisahkan tanggung jawab `antrean_naskah.py`
- **Tujuan:** pisahkan status antrean, validasi/penulisan naskah, revisi, Telegram, dan orkestrasi.
- **Berkas yang boleh disentuh:** `newmotion/application/antrean_naskah.py`, modul baru application, tes antrean/naskah/Telegram.
- **Di luar lingkup:** isi/aturan naskah, dalil, penjaga adab, format data, perilaku tombol/Telegram, alur produksi.
- **Bergantung pada:** tugas 20.
- **Selesai bila:** tiap tanggung jawab punya pemilik modul; entry point kompatibel; status, revisi, penyimpanan, Telegram, dan urutan proses lulus uji; hasil lama sama.
- **Cara membatalkan:** kembalikan delegasi; pertahankan data antrean dan riwayat revisi.

### Tugas 22 — Hapus shim dan legacy setelah tidak ada pemanggil
- **Tujuan:** hapus hanya adapter kompatibilitas yang terbukti tidak lagi digunakan.
- **Berkas yang boleh disentuh:** shim yang teridentifikasi, `penjaga_tokoh_legacy.py`, pemanggil, tes langsung.
- **Di luar lingkup:** penjaga aktif `penjaga_tokoh.py`, aturan adab, kontrak lama yang masih dipakai, fitur renderer.
- **Bergantung pada:** tugas 12 dan 14–21; seluruh pemanggil harus sudah dipindahkan.
- **Selesai bila:** pencarian repo dan tes membuktikan tak ada pemanggil; cakupan penjaga aktif tetap utuh; uji adab lulus tanpa pengurangan.
- **Cara membatalkan:** pulihkan shim/adapter; jangan menonaktifkan penjaga aktif.

### Tugas 23 — Fitur terpisah: pose dan titik kait untuk mendorong mobil
- **Tujuan:** menambahkan pose/aksi mendorong mobil dan titik kait yang sesuai sebagai fitur, bukan perapian.
- **Berkas yang boleh disentuh:** kontrak gerak, integrasi karakter, bagian pose/kait renderer, katalog kemampuan, tes/bukti fitur.
- **Di luar lingkup:** perapian modul lain, perubahan adegan lama, penggantian gerak lama, kebijakan adab.
- **Bergantung pada:** tugas 13, 18, dan 19.
- **Selesai bila:** aksi terbaca sebagai mendorong; titik kait tangan/badan terukur; uji membuktikan video referensi lama tidak berubah.
- **Cara membatalkan:** hapus hanya kemampuan baru dan pulihkan katalog sebelumnya.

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
