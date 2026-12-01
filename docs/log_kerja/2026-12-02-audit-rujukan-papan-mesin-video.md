# Audit sisa rujukan mesin-video pada papan dan skill komponen

Tanggal: 2 Desember 2026
Dasar: `gpt/integrasi`, setelah MR-07E (PR #145) selesai.
Cakupan dibatasi pada tiga tugas yang diminta pemilik.

## 1. Perintah bot /papan

**Temuan terbukti:** `bot/worker.js` pada fungsi `renderPapanRepo()` sebelumnya mengirim input workflow `manual.yml` dengan jalur `mesin-video/papan/kisah/<nama>.json`. Ini tidak cocok dengan kontrak runtime sekarang.

**Bukti tujuan yang benar:** `.github/workflows/manual.yml` menjelaskan input `spek` sebagai `newmotion/data/kisah/mahsyar1.json` atau papan antrean. `newmotion/application/jalur_manual.py` menetapkan `DASAR_KISAH = newmotion/data/kisah`, dan regex `POLA_SPEK` hanya menerima `newmotion/data/kisah/...` atau `antrean/.../papan_manual.json`. Fungsi `jalur_spek()` menolak jalur yang tidak cocok dan memeriksa keberadaan berkas. Berkas acuan `newmotion/data/kisah/mahsyar1.json` terbukti ada.

**Perbaikan minimal:** `renderPapanRepo()` kini mengirim `newmotion/data/kisah/<nama>.json`. Pesan bantuan untuk perintah /papan juga menunjuk direktori baru. Tidak ada perubahan pada workflow, pembacaan papan, renderer, atau pipeline. Dengan demikian jalur eksekusi yang semula pasti ditolak oleh validator kini cocok dengan kontrak pembaca NewMotion. Belum mengklaim render end-to-end /papan telah dijalankan secara langsung; validasi perilaku dijalankan melalui CI.

## 2. Skill pembuat komponen

**Perubahan:** `newmotion/paket_genre/kisah_islami/skill/pembuat_komponen.md` kini mengarahkan cabang benda ke `newmotion/renderer/objek/cerita_benda.js`, bukan `mesin-video/papan/cerita.js`.

**Bukti lokasi:** `newmotion/domain/katalog_renderer.py` menetapkan `CERITA_BENDA_JS` ke `newmotion/renderer/objek/cerita_benda.js` dan membaca kontrak cabang `j === "nama"` dari berkas tersebut. Tidak ada kode renderer yang diubah.

## 3. Laporan saja: ketergantungan dlib di mesin-video

**Bukti langsung dari `mesin-video/papan/kisah/dlib.py`:**
- Menetapkan akar kerja absolut `REPO = "/home/claude/mesin-video"`.
- Fungsi `_picu()` menjalankan `gh api` untuk dispatch `repos/anwar-alzazali/mesin-video/actions/workflows/narasi.yml` pada branch `main`.
- Setelah workflow eksternal selesai, fungsi tersebut mengambil branch `narasi` dari repo `anwar-alzazali/mesin-video`, membaca hasil audio dan metadata waktunya melalui `git show origin/narasi:...`, lalu menulis hasilnya di bawah akar repo eksternal.
- `suara()` membuat audio per baris dan metadata kata; `rakit()` menggabungkan baris dengan FFmpeg; `jernih()` memproses EQ/loudness; `spek()` menulis JSON papan ke `papan/kisah/<slug>.json` dalam repo eksternal.

**Batas bukti:** berkas `dlib.py` dan mekanisme eksternalnya terverifikasi dari sumber. Inventaris nama semua skrip `*_buat.py` yang mengimpor atau memanggilnya belum dapat dipastikan dari pembacaan berkas yang tersedia pada audit ini; karena itu laporan ini tidak mengarang nama skrip atau jumlah pemakainya. Pemakaian aktual tiap skrip perlu dikonfirmasi dari isi direktori tersebut sebelum perubahan apa pun diputuskan.

### Pilihan untuk keputusan pemilik

1. **Migrasikan dlib dan skrip pembuat terkait ke NewMotion.** Ganti akar absolut dengan jalur repo yang ditemukan saat runtime, pindahkan dispatch narasi ke workflow NewMotion, dan tetapkan lokasi keluaran di `newmotion/data/kisah` beserta penyimpanan audio. Keuntungan: jalur pembuatan papan/audio dapat mandiri dan dapat diuji dalam satu repo. Kerugian: perlu migrasi workflow, kredensial, penyimpanan artefak, dan verifikasi kesetaraan audio/waktu; risiko perubahan hasil jika tidak diuji menyeluruh.
2. **Pertahankan sebagai alat authoring eksternal yang terisolasi.** Dokumentasikan bahwa dlib hanya dijalankan di lingkungan repo `mesin-video`, bukan bagian runtime NewMotion; papan dan audio hasilnya dipindahkan/diimpor ke NewMotion sebelum produksi. Keuntungan: tidak menyentuh generator lama dan risiko perubahan perilaku paling rendah. Kerugian: tetap memerlukan repo, branch, workflow, kredensial, dan lingkungan eksternal untuk membuat atau memperbarui papan.
3. **Bekukan generator lama dan gunakan papan/audio yang sudah dihasilkan.** Simpan `dlib.py` dan skrip sebagai arsip historis, hentikan pemakaian untuk papan baru, dan lakukan perubahan papan melalui alur authoring lain yang telah disetujui. Keuntungan: tidak ada ketergantungan operasional baru dan tidak ada perubahan terhadap render yang sudah ada. Kerugian: pembuatan ulang narasi multi-tokoh serta sinkronisasi kata tidak lagi tersedia dari alat tersebut; reproduksi papan lama menjadi lebih sulit.

Tidak satu pun pilihan di atas diterapkan dalam PR ini. Keputusan tetap pada pemilik.

## Hasil CI pada HEAD PR

HEAD: `46895d91d83f97b2a84f533688582b241e9ad4c2`.

Run yang terpicu oleh PR:
- [Uji runtime NewMotion](https://github.com/anwar-alzazali/NewMotion/actions/runs/46773552279): masih berjalan saat sesi ditutup; job `uji` sedang memasang paket dan renderer.
- [Uji bot Telegram](https://github.com/anwar-alzazali/NewMotion/actions/runs/46773552050): uji worker Telegram lulus; job masih berjalan pada tahap penyiapan paket.
- [Tes aturan penggambaran tokoh](https://github.com/anwar-alzazali/NewMotion/actions/runs/46773552378): lulus.

Karena dua run masih berjalan, **belum ada klaim bahwa seluruh CI lulus**. PR dibiarkan terbuka dan belum digabung. Tidak ada percobaan perbaikan CI karena belum ada kegagalan.

## Batas perubahan dan validasi

- Berkas runtime yang diubah hanya `bot/worker.js` untuk sumber papan /papan.
- Berkas instruksi yang diubah hanya `newmotion/paket_genre/kisah_islami/skill/pembuat_komponen.md`.
- Tidak mengubah `mesin-video/`, `dlib.py`, skrip `*_buat.py`, renderer, pipeline, sistem tokoh, aturan adab, atau aturan dalil.
- Tidak menjalankan ElevenLabs maupun LLM sungguhan.
- Hasil CI dan identitas HEAD akan dicatat setelah PR dibuat.

## Temuan lain

Tidak ada temuan lain yang dikerjakan.