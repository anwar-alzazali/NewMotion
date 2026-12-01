# MR-06 — Migrasi komponen UI dan gaya

Tanggal: 1 Desember 2026  
PR: #136  
Branch: `migrasi-renderer-06a-komponen-dasar`

## Pelaksanaan 06E

- Memindahkan aturan CSS milik komponen UI `K.*` dari `mesin-video/papan/papan.css` ke `newmotion/renderer/komponen_ui/komponen_ui.css`.
- Mempertahankan aturan tata letak panggung, latar, adegan, subtitle, tokoh, dan mulut karakter di stylesheet lama.
- Memuat stylesheet komponen UI dari `pembentuk_html.py` setelah stylesheet panggung lama.
- Mendaftarkan jalur CSS di paket komponen UI dan katalog domain; menambahkan CSS ke package-data agar ikut terdistribusi.
- Menambahkan tes kontrak untuk memastikan gaya komponen telah dipindahkan dan stylesheet baru terhubung ke pembentuk HTML.

## Batas perubahan

Tidak mengubah JavaScript komponen, geometri, animasi, kontrak JSON, aset, maupun gaya non-UI. Urutan deklarasi CSS yang dipindahkan dipertahankan di dalam stylesheet baru.

## Verifikasi

CI dan pembandingan hasil render pada commit 06E ini belum dijalankan. Status tahap 06E belum dinyatakan lulus sampai seluruh workflow dan pemeriksaan visual selesai.
