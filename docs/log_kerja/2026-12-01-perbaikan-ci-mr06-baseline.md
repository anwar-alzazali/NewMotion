# Catatan perbaikan CI MR-06 — 1 Desember 2026

## Temuan
Pada HEAD `3c4536cade3af5a4c10c5cd65549b6844aec4330`, dua workflow lulus. Workflow runtime gagal pada satu tes: `test_gaya_komponen_ui_identik_dengan_baseline_visual` (611 lulus, 1 gagal).

Kegagalan berasal dari referensi baseline lama `5ad0d4b51237821f674ff928844fed4106786bd2`. Setelah riwayat PR dirapikan menjadi lima commit kelompok MR-06A–06E, commit lama tersebut tidak lagi menjadi objek yang tersedia pada checkout CI.

## Perbaikan
Tes kini mengambil `mesin-video/papan/papan.css` dari commit kelompok 06D `05b52d127f6f9f9c2fd5e68984713e9c0157749e`. Pada snapshot 06D, CSS komponen masih berada utuh di stylesheet lama; ekstraksi CSS baru terjadi pada kelompok 06E. Karena itu snapshot tersebut merupakan baseline pra-ekstraksi yang tepat dan tersedia di riwayat PR.

Perubahan hanya menyentuh referensi commit baseline pada tes. Tidak ada perubahan renderer, CSS, komponen, kontrak JSON, atau Tahap 7.

## Status
- Perbaikan dikirim pada commit `a0e118501fdc46df31f2cf4c035e01b0cc083530`.
- Menunggu seluruh workflow pada HEAD terbaru. PR #136 tetap terbuka dan belum digabung.
