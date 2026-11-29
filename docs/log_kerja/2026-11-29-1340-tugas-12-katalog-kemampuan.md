# Log Kerja Tugas 12 — Katalog kemampuan karakter

Tanggal: 29 November 2026  
Branch: `tugas-12-katalog-kemampuan`  
PR: #99

## Tujuan

Menyatukan daftar pose dan gerak menjadi satu katalog kanonis dengan klasifikasi `jenis`, tanpa mengubah geometri atau hasil visual renderer.

## Perubahan

- Menambahkan `mesin-video/papan/karakter/katalog.py` sebagai sumber katalog. Daftar pose dibaca dari `const POSE`; daftar gerak dibaca dari nama yang dievaluasi oleh `poseGerak()` di `mesin-video/papan/cerita.js`.
- Setiap baris katalog memuat nama, jenis, dukungan renderer, parameter, metadata waktu, dukungan jadwal multiwaktu, dan metadata kelompok lama.
- Mengubah `gerak.py` agar `GERAK_STATIS`, `GERAK_BERULANG`, dan `SEMUA` diturunkan dari katalog.
- Mengubah `kemampuan_tokoh.py` agar daftar kemampuan sutradara memakai katalog yang sama.
- Menambahkan tes katalog dan kompatibilitas, termasuk kasus `mundur`, `duduk`, dan `menenangkan`; tes integrasi sutradara dipisahkan di `tests/test_katalog_kemampuan.py`.
- Memperbarui `docs/TUGAS_GPT.md` tentang lokasi sumber katalog dan dependensi: Tugas 11 ditunda ke Tugas 26 sesuai keputusan pemilik pada PR #98.
- CI memperbarui daftar kemampuan pada `docs/BEKAL_PAPAN_MANUAL.md` berdasarkan katalog.

## Keputusan kompatibilitas

- Jenis kemampuan ditentukan dari perilaku/evaluator renderer, bukan semata-mata kelompok daftar Python lama.
- `mundur` tetap pose statis; tidak diubah menjadi gerak translasi.
- Nama lama yang tumpang tindih dipertahankan melalui metadata kompatibilitas.

## Verifikasi

Seluruh workflow pada head PR #99 `074fc9482115248630cf56a049cf1fd48069baf6` lulus:

- Uji runtime NewMotion: sukses, termasuk sintaks, Ruff, pemeriksaan ukuran benda, tes Python, tes bot, uji tokoh lapis A, dan CLI.
- Uji pembuat karakter: sukses, termasuk bukti visual interaksi.
- Uji adab penggambaran tokoh Kisah Islami: sukses.

## Batas

Tidak mengubah geometri pose/gerak, `cerita.js`, hasil visual, atau spek cerita. Fitur mendorong mobil tetap ditunda ke Tugas 26. Audit visual akhir Tugas 10 tetap dilakukan setelah rangkaian perubahan arsitektur.

## Hasil

Tugas 12 selesai secara teknis dan diajukan melalui PR #99 ke `gpt/integrasi`. Penggabungan dilakukan setelah CI pada revisi akhir dokumentasi/status tetap hijau.
