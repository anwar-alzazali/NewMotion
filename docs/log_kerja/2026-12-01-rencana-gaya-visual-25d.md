# Log kerja — Rencana gaya visual 2,5D
Tanggal: 1 Desember 2026
Repo: `anwar-alzazali/NewMotion`
Branch: `tugas-29-rencana-visual-25d` → `gpt/integrasi`
Jenis pekerjaan: dokumentasi saja

## Tujuan
Menambahkan rencana bertahap gaya visual 2,5D tingkat 2 ke `docs/TUGAS_GPT.md`, tanpa memulai implementasi.

## Perubahan
- Menambahkan rangkaian Tugas 29–35 setelah Tugas 28 dan sebelum protokol sesi.
- Menetapkan prasyarat: migrasi renderer tahap 6 dan perapian 26D–26G harus selesai terlebih dahulu.
- Tugas 29 menguji kelayakan adegan 3D sederhana di Chromium headless tanpa GPU dan mengukur rasio detik-render per detik-video di komputer pemilik serta CI.
- Tugas 30–35 merencanakan kontrak opt-in, lantai sawah, air, ikan berulang, gerak kamera/blur kedalaman, dan satu prototipe adegan sawah.
- Menetapkan Three.js 0.180.0 dibundel lokal, tokoh 2D lama sebagai kartu, SVG tetap menjadi jalur bawaan, dan prototipe tidak masuk produksi.
- Menambahkan satu pertanyaan pemilik mengenai izin perubahan minimal pada dispatcher di luar folder renderer agar opt-in JSON dapat memanggil renderer baru.

## Batas yang dipatuhi
- Tidak mengubah kode, aset, fixture, workflow, JSON produksi, renderer lama, `papan.js`, `cerita_*.js`, atau penjaga adab/dalil.
- Tidak memulai Tugas 29 maupun tugas implementasi berikutnya.
- Tidak mengubah papan status atau log historis.

## Validasi
Menunggu pemeriksaan PR dan hasil CI. Tidak ada klaim tes kode atau render karena pekerjaan ini hanya dokumentasi.

## Gerbang berikutnya
Tidak ada implementasi sebelum rangkaian prasyarat selesai. Tugas 30 menunggu hasil Tugas 29 dicatat dan disetujui pemilik. Setelah Tugas 35, pekerjaan berhenti untuk penilaian pemilik.
