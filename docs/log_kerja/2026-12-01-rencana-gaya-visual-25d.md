# Log kerja — Rencana gaya visual 2,5D
Tanggal: 1 Desember 2026
Repo: `anwar-alzazali/NewMotion`
Branch: `tugas-29-rencana-visual-25d` → `gpt/integrasi`
PR: #129
Jenis pekerjaan: dokumentasi saja

## Tujuan
Menambahkan rencana bertahap gaya visual 2,5D tingkat 2 ke `docs/TUGAS_GPT.md`, tanpa memulai implementasi.

## Perubahan awal
- Menambahkan rangkaian Tugas 29–35 setelah Tugas 28 dan sebelum protokol sesi.
- Menetapkan prasyarat: migrasi renderer tahap 6 dan perapian 26D–26G harus selesai terlebih dahulu.
- Tugas 29 menguji kelayakan adegan 3D sederhana di Chromium headless tanpa GPU; Tugas 30–35 merencanakan kontrak opt-in, lantai sawah, air, ikan berulang, gerak kamera/blur kedalaman, dan satu prototipe adegan sawah.
- Menetapkan Three.js 0.180.0 dibundel lokal, tokoh 2D lama sebagai kartu, SVG tetap menjadi bawaan, dan prototipe tidak masuk produksi.

## Keputusan pemilik yang diterima 1 Desember 2026
1. Perubahan di luar `newmotion/renderer/` diizinkan hanya sebagai satu titik penghubung pada Tugas 30B, PR terpisah setelah Tugas 30 disetujui.
2. Lokasi penghubung dibatasi pada awal `_buat_html_sudah_dijaga` di `mesin-video/papan/pembentuk_html.py`, setelah `jaga_spek` selesai. `render.py`, `papan.js`, `cerita_*.js`, dan penjaga tidak disentuh.
3. Cabang 2,5D hanya aktif untuk `visual_2_5d.aktif is true`; impor modul dilakukan malas. Tanpa opt-in, perilaku dan impor lama harus identik.
4. HTML mode 2,5D menyediakan `setT(t)` dan keluaran durasi yang kompatibel dengan halaman lama.
5. Tes wajib membuktikan JSON lama tidak mengimpor mode 2,5D, frame acuan identik byte demi byte, opt-in valid memilih jalur baru, dan opt-in tidak valid ditolak.
6. Harness Tugas 29 harus berjalan dengan satu perintah dan mencetak laporan lengkap. Pemilik menjalankan perintah itu di komputernya lalu menempelkan hasilnya; pelaksana tidak mengklaim akses ke komputer pemilik.
7. Modul 3D berupa JavaScript mandiri yang sama untuk halaman web biasa dan Chromium headless. Antarmuka/pratinjau UI tidak termasuk rangkaian.

## Batas yang dipatuhi
- Dokumentasi saja; tidak mengubah kode, aset, fixture, workflow, JSON produksi, renderer lama, papan status, atau penjaga adab/dalil.
- Tidak memulai Tugas 29 maupun tugas implementasi berikutnya.
- Tidak membuka PR baru; semua pembaruan dilakukan pada PR #129.

## Validasi
- Perbandingan awal menunjukkan perubahan hanya pada `docs/TUGAS_GPT.md` dan log ini.
- CI pada HEAD awal PR #129 (SHA `e7da936f25731e676a49d34bfd2f39979d250d3b`) lulus pada run 46578108200.
- Pembaruan keputusan pemilik memicu pemeriksaan CI baru; hasil HEAD terbaru dicatat setelah selesai.

## Gerbang berikutnya
Tidak ada implementasi sebelum prasyarat rangkaian terpenuhi. Tugas 29 memerlukan hasil satu perintah di komputer pemilik dan CI. Tugas 30 menunggu persetujuan atas hasil kelayakan. Tugas 30B menunggu persetujuan Tugas 30. Setelah Tugas 35, pekerjaan berhenti untuk penilaian pemilik.

## Tambahan pemilik — pengukuran paralel Tugas 29
- Pemilik meminta pengukuran tambahan dengan 2, 4, dan 8 proses, di luar lima ulangan satu proses.
- Setiap konfigurasi paralel membagi 150 frame secara merata, menyambungkan potongan sesuai urutan frame, mengukur waktu total, dan melaporkan speedup terhadap median satu proses.
- Hasil video paralel wajib dibandingkan byte demi byte dengan hasil satu proses; kesamaan visual/durasi saja tidak cukup.
- Pengukuran dilakukan pada Chromium headless dengan backend perangkat lunak tanpa GPU perangkat keras dan tanpa layanan eksternal. Pengujian GPU atau layanan eksternal ditunda menjadi keputusan pemilik setelah angka tersedia.
- Perubahan ini hanya memperjelas spesifikasi dokumentasi Tugas 29 pada PR #129; tidak ada implementasi/harness yang dimulai.
