# Penutupan MR-07A — migrasi renderer frame

Tanggal: 1 Desember 2026  
Repo: `anwar-alzazali/NewMotion`  
PR: [#138](https://github.com/anwar-alzazali/NewMotion/pull/138)  
Branch: `migrasi-pipeline-07a-render-frame` → `gpt/integrasi`  
HEAD yang diuji: `72fab727b86351526ee9597da740e803ebda80ab`  
Merge commit: `23ce79401d8d3f73f4987d3fa5783b61eaa762c1`

## Hasil

MR-07A selesai dan PR #138 berhasil di-squash-merge ke `gpt/integrasi`. Ini bukan merge ke `main`.

- Implementasi `render_cepat()` dan `periksa_html()` dipindahkan ke `newmotion/pipeline/frame/render.py`.
- Blob implementasi sebelum/sesudah pemindahan identik: `30152ab282663e1159c7dbfc57de2af391373163`.
- `mesin-video/papan/render.py` dipertahankan sebagai shim kompatibilitas dan mengekspor objek fungsi yang sama.
- Paket `newmotion.pipeline.frame` mengekspor kedua fungsi tersebut.
- Tes baru mengunci lokasi implementasi, identitas fungsi shim, signature API, serta impor shim oleh CLI dengan `python -S`.

## Yang tidak diubah

Tidak memindahkan `audio.py`, `subtitle.py`, atau `papan_buat.py`. Tidak mengubah FFmpeg, Playwright, ukuran frame, FPS, kualitas JPEG, waktu tunggu, urutan validasi adab/dalil, kontrak JSON, atau hasil video. Adapter `newmotion/infrastructure/render/papan_lama.py` tetap dipertahankan.

## Verifikasi pada HEAD PR

Workflow runtime #46673821350: **success**. Seluruh langkah yang dijalankan berstatus sukses, termasuk:
- pemasangan paket, renderer, dan alat;
- sintaks Python/JavaScript dan Ruff;
- uji Python;
- uji kaki opt-in;
- uji bot;
- uji tokoh (Lapis A 0 temuan) dan lembar bukti;
- render lembar tokoh anak berpeci;
- unggah bukti visual;
- CLI.

Workflow adab #46673821336: **success**.

## Keputusan dan tindak lanjut

- MR-07A ditandai SELESAI pada papan status.
- Tahap 7 secara keseluruhan masih berjalan; kelompok audio, subtitle, dan orkestrasi belum dimigrasikan.
- Tujuan subtitle tetap `newmotion/pipeline/mp4/` sesuai peta awal. Jangan memakai `pipeline/subtitle/` tanpa keputusan dan pembaruan peta terlebih dahulu.
- Langkah berikutnya adalah menyusun/menjalankan kelompok migrasi pipeline selanjutnya sebagai PR terpisah setelah cakupan dan urutan ditetapkan. Tidak ada klaim bahwa pipeline naskah-ke-MP4 telah selesai.
