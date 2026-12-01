# Penutupan MR-07C — migrasi pemrosesan subtitle

Tanggal: 1 Desember 2026  
Repo: `anwar-alzazali/NewMotion`  
PR: [#142](https://github.com/anwar-alzazali/NewMotion/pull/142)  
Branch: `migrasi-pipeline-07c-subtitle` → `gpt/integrasi`  
HEAD yang diuji: `37986b59f39b18a0e7c3aa20675190c32c9dbd37`  
Merge commit: `4321bfb7d3e74c12fa813e873ba92b802a8fb9c0`

## Hasil

MR-07C selesai dan PR #142 berhasil di-squash-merge ke `gpt/integrasi`. Ini bukan merge ke `main`.

- Implementasi `frasa()` dan `pasang_waktu()` berada di `newmotion/pipeline/mp4/subtitle.py`.
- `newmotion/pipeline/mp4/__init__.py` mengekspor kedua fungsi.
- `mesin-video/papan/subtitle.py` menjadi shim kompatibilitas.
- Identitas fungsi shim, ekspor paket, signature API, dan kompatibilitas impor `papan_buat.py` dikunci oleh tes.
- Algoritme pemenggalan frasa, parsing `@kata`, pergeseran waktu, kontrak JSON, dan urutan CLI tidak diubah.

## Verifikasi pada HEAD PR

- Workflow runtime #46681768350: **success**. Sintaks Python/JavaScript, Ruff, uji Python, bot, tokoh, lembar bukti, unggah bukti visual, dan CLI sukses.
- Workflow aturan penggambaran tokoh #46681768354: **success**.
- Langkah pembaruan bekal manual dan penyimpanan aset dilewati karena tidak ada perubahan yang diperlukan.

## Batas dan tindak lanjut

- Tidak memindahkan atau mengubah orkestrasi `papan_buat.py`; dependensi pencarian jalur aset tetap.
- MR-07A, MR-07B, dan MR-07C selesai.
- Langkah berikutnya adalah memetakan batas orkestrasi `papan_buat.py` untuk MR-07D tanpa mengubah urutan CLI, gerbang adab/dalil, kontrak JSON, atau hasil MP4.
