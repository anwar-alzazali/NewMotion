# Penutupan MR-06 — 1 Desember 2026

## Hasil merge
- PR: #136 — MR-06 seluruh komponen UI dan gaya
- Target: `gpt/integrasi`
- Merge commit: `4fd125692e8665b9fda2d350f8418677fb9d5dda`
- HEAD pengujian terakhir: `cd530c1733b10d919e1d35601ac7ff6de87cfcb9`
- Status GitHub: merged.

## Cakupan yang selesai
- 53 komponen `K.*` dipindahkan dari `mesin-video/papan/papan.js` ke empat modul di `newmotion/renderer/komponen_ui/`.
- CSS komponen dipindahkan ke `newmotion/renderer/komponen_ui/komponen_ui.css`; CSS panggung/non-UI tetap pada stylesheet lama.
- Lima commit kelompok 06A–06E dipertahankan sebagai riwayat perubahan di PR.
- Tes perbandingan visual membandingkan stylesheet pra-ekstraksi dari snapshot 06D dengan hasil pasca-ekstraksi. Perbaikan baseline CI hanya mengganti referensi commit tes agar tersedia dalam riwayat checkout PR.

## Verifikasi CI pada HEAD `cd530c17`
- Uji runtime NewMotion: lulus — https://github.com/anwar-alzazali/NewMotion/actions/runs/46669915726
- Uji pembuat karakter: lulus — https://github.com/anwar-alzazali/NewMotion/actions/runs/46669915615
- Uji adab penggambaran tokoh Kisah Islami: lulus — https://github.com/anwar-alzazali/NewMotion/actions/runs/46669915780

Tes runtime pada percobaan sebelumnya menghasilkan 611 lulus dan satu gagal karena baseline mengacu pada commit yang tidak tersedia. Setelah referensi baseline diperbaiki, ketiga workflow pada HEAD terbaru lulus.

## Batas yang tidak berubah
Tidak ada perubahan Tahap 7, kontrak JSON, geometri, tampilan, animasi, atau kebijakan adab. Adapter lama tetap ada sampai pengganti pipeline dibuktikan.

## Langkah berikutnya
Mulai Tahap 7 sebagai migrasi pipeline yang terpisah dari migrasi modul renderer. Peta saat ini menyebut:
- `mesin-video/papan/render.py` → `newmotion/pipeline/frame/`
- `mesin-video/papan/audio.py` → `newmotion/pipeline/audio/`
- `mesin-video/papan/subtitle.py` → `newmotion/pipeline/mp4/`
- `mesin-video/papan_buat.py` tetap menjadi entry point/adapter kompatibilitas sampai pengganti dan jalur CLI terbukti.

Sebelum memindahkan kode, tugas pertama Tahap 7 harus memetakan kontrak fungsi, pembaca/pemanggil, urutan validasi adab/dalil, dan ketergantungan lintas modul. Kerjakan satu kelompok per PR, tanpa mengubah hasil render, audio, subtitle, atau kontrak JSON.
