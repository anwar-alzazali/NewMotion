# Penutupan MR-07E — NewMotion mandiri dari mesin-video

Tanggal: 2 Desember 2026
Repo: `anwar-alzazali/NewMotion`
PR teknis: [#145](https://github.com/anwar-alzazali/NewMotion/pull/145)
Branch teknis: `migrasi-pipeline-07e-mandiri`
HEAD tervalidasi: `a080a75617f4e41ac6d13c1014cde15d22745975`
Merge commit ke `gpt/integrasi`: `231869408dbeae8b804d58ff8c5fcbaec950b390`

## Hasil

MR-07E **SELESAI**. NewMotion menjadi pemilik runtime produksi; enam shim lintas-repo yang ditetapkan dalam tes batas telah dihapus. Pipeline, renderer, CSS/JS, font, ikon, dan aset runtime dipakai dari paket `newmotion/`.

Tes `tests/test_newmotion_mandiri.py` memeriksa seluruh sumber Python/JavaScript/CSS di `newmotion/` agar tidak memuat referensi `mesin-video`, impor paket `papan`, atau ketergantungan `papan_suara`/`papan_musik`. Tes juga memastikan keenam shim lama tidak ada dan CLI dapat dimuat setelah hanya paket `newmotion/` disalin ke lingkungan tanpa direktori `mesin-video/`.

## CI pada HEAD yang sama

Run runtime: [46702726441](https://github.com/anwar-alzazali/NewMotion/actions/runs/46702726441), job `uji` selesai `success`.

Semua enam pemeriksaan pada HEAD `a080a756` lulus:
- Uji runtime NewMotion.
- Kontrak pengarahan JSON.
- Uji karakter.
- Verifikasi dalil.
- Uji bot.
- Aturan penggambaran tokoh.

Dalam job runtime, sintaks, Ruff, pengukuran benda, tes Python, tes kaki opt-in, bot, uji tokoh lapis A, render lembar tokoh, unggah artefak, dan CLI lulus. Perbandingan lembar karakter terhadap baseline historis `b8e8aa5` melaporkan seluruh lembar bawaan identik: 0 piksel berbeda. Lapis A menghasilkan 0 temuan.

## Bukti MP4 produksi mandiri

Artefak CI: `bukti-uji-46702726441` (artifact ID `15519776325`).

Berkas `uji-mandiri/firaun1.mp4` berhasil dibuat dengan menyalin hanya `newmotion/` ke lingkungan sementara, menyiapkan dataset hadis yang diperlukan melalui pengunduh resmi, lalu menjalankan `newmotion.pipeline.produksi`. Tidak ada direktori `mesin-video/` pada lingkungan produksi terisolasi.

Hasil pemeriksaan `ffprobe`:
- Video: H.264, 1080×1920, 30 fps.
- Audio: AAC, 44.1 kHz, mono.
- Durasi: 61,4 detik.
- Ukuran: 11.232.426 byte.

MP4 dan metadata tersimpan dalam artefak CI. Ini membuktikan jalur produksi mandiri menghasilkan MP4 nyata dengan trek audio; bukan klaim bahwa artefak smoke test tersebut merupakan persetujuan estetika video produksi.

## Sisa teks mesin-video

Sisa kemunculan teks `mesin-video` pada kode uji/dokumen merupakan pemeriksaan batas, keterangan historis, atau pembanding baseline renderer lama. Workflow uji tokoh masih memeriksa kesetaraan terhadap worktree baseline historis; baseline tersebut bukan dependensi runtime NewMotion. Tidak ada shim lintas-repo yang ditinggalkan.

## Penutupan PR

PR #145 awalnya DRAF, lalu ditandai siap ditinjau setelah semua kriteria teknis terpenuhi. PR di-squash-merge ke `gpt/integrasi` pada commit `231869408dbeae8b804d58ff8c5fcbaec950b390`. Target tetap `gpt/integrasi`, bukan `main`.

MR-07E ditandai selesai berdasarkan hasil CI pada HEAD yang sama, tes batas, kesetaraan baseline yang diuji, dan bukti MP4/metadata dari artefak.