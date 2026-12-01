# Log kerja — Tambahan pengukuran paralel Tugas 29
Tanggal: 1 Desember 2026
Repo: `anwar-alzazali/NewMotion`
Branch: `tugas-29-rencana-visual-25d` → `gpt/integrasi`
PR: #129
Jenis pekerjaan: dokumentasi saja

## Permintaan pemilik
Tambahkan pengukuran render paralel 2, 4, dan 8 proses di luar lima ulangan satu proses.

## Perubahan spesifikasi
- Setiap konfigurasi paralel membagi 150 frame secara merata antaraproses, lalu menyambungkan potongan dalam urutan frame asli.
- Catat waktu total tiap konfigurasi, median, nilai maksimum, dan speedup terhadap median satu proses (`median_waktu_1_proses / median_waktu_N_proses`).
- Lakukan lima ulangan untuk setiap konfigurasi paralel.
- Bandingkan hasil video paralel yang sudah disambung dengan keluaran satu proses secara byte demi byte; tidak cukup hanya membandingkan durasi atau tampilan.
- Tetap gunakan Chromium headless dengan backend perangkat lunak tanpa GPU perangkat keras dan tanpa layanan eksternal. Pengujian GPU atau layanan eksternal menjadi keputusan pemilik setelah angka tersedia.

## Batas
Hanya memperbarui spesifikasi Tugas 29 dan mencatat permintaan ini. Tidak membuat harness atau memulai implementasi. Tidak mengubah jalur render, kode produksi, workflow, atau aset.

## Validasi
Perubahan `docs/TUGAS_GPT.md` dilakukan pada PR #129. Log ini dibuat sebagai berkas baru sesuai protokol; log historis rencana 2,5D dipulihkan tanpa perubahan isi.

## Langkah berikutnya
Pastikan CI lulus pada HEAD terbaru PR #129. Tugas 29 belum dijalankan; komputer pemilik tetap diperlukan untuk hasil pengukuran lokal.
