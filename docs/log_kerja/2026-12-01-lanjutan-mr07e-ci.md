# Catatan lanjutan MR-07E — perbaikan CI dan isolasi

Tanggal: 1 Desember 2026  
Repo: `anwar-alzazali/NewMotion`  
PR: #145 (tetap DRAF)  
Branch: `migrasi-pipeline-07e-mandiri` → `gpt/integrasi`  
HEAD saat pencatatan: `53c9850bddcf76b1107fa00b66a47085a331d37d`

## Perbaikan setelah putaran CI sebelumnya

- Dua shim `mesin-video/papan/direktur.py` dan `mesin-video/papan/arah_visual.py` sudah tidak ada pada branch. Kegagalan tes adab yang sebelumnya mendeteksi keduanya tidak terulang: workflow adab pada HEAD ini sukses.
- Galat Ruff baru pada `newmotion/pipeline/audio/suara.py`, `newmotion/renderer/tokoh/uji_tokoh.py`, dan `tests/test_frame_acuan.py` diperbaiki. Pada putaran terbaru workflow runtime masih berada di tahap pemasangan dependensi; belum ada hasil lint/pytest terbaru yang bisa dinyatakan lulus.
- Tes isolasi produksi MP4 tetap disertakan: hanya menyalin paket `newmotion/` ke direktori sementara, lalu menjalankan CLI dan memeriksa metadata MP4 melalui ffprobe.

## Status workflow pada HEAD ini

- Uji kontrak pengarahan JSON: **success**.
- Uji adab penggambaran tokoh: **success**.
- Uji verifikasi dalil: **success**.
- Uji bot Telegram: **success**.
- Uji pembuat karakter: **in_progress**, masih memasang paket.
- Uji runtime NewMotion: **in_progress**, masih memasang paket.

## Batas klaim

Belum ada bukti CI bahwa tes isolasi MP4 berjalan sampai selesai pada HEAD ini. Belum ada bukti artefak MP4 nyata yang dihasilkan dalam lingkungan tanpa `mesin-video/`. PR #145 tidak boleh di-merge dan MR-07E belum boleh ditandai selesai sebelum workflow karakter/runtime selesai, hasil tes isolasi lulus, serta bukti render dan MP4 diperiksa.
