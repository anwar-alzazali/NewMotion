# Log kerja — Tugas 11: pose dan titik kait dorong mobil

Tanggal: 29 November 2026  
PR: #98  
Cabang: `tugas-11-dorong-mobil-lolos-t10`

## Tujuan

Menambahkan aksi karakter yang secara visual mendorong mobil dari belakang. Kedua tangan harus tetap menyentuh bodi dan kedua kaki tetap berpijak, termasuk ketika tekanan dorong berubah sepanjang waktu.

## Perubahan

- Menambahkan `dorong_mobil` sebagai aksi berulang pada kamus gerak Python dan evaluator `poseGerak` di renderer.
- Menambahkan titik kait `mobil_luar` dengan posisi pinggul di belakang bumper, dua titik kontak tangan pada bodi, serta dua titik pijak di tanah. Koordinat mengikuti posisi, skala, dan arah benda melalui mekanisme titik kait yang sudah ada.
- Integrasi karakter meneruskan ID mobil ke renderer dan menolak aksi `dorong_mobil` tanpa ID.
- Integrasi tingkat shot memastikan ID tersebut benar-benar menunjuk benda `mobil_luar` pada shot yang sama.
- Katalog kemampuan membedakan kait dorong dari kait duduk/naik agar sutradara tidak salah mengartikan kemampuan objek.
- Menambahkan tes kontrak Python dan memperluas alat uji tokoh dengan pengukuran kontak pada lima waktu: 0,2; 0,6; 1,0; 1,4; dan 1,8 detik. Bukti visual disimpan sebagai `lembar_dorong_mobil.png`.
- Memperluas inventaris frame acuan dengan satu kasus kandidat `gerak:dorong_mobil`, tanpa mengubah kasus lama atau jadwal transisi lama.

## Batas perubahan

Tidak mengubah gerak lama, adegan lama, kebijakan adab, atau keluaran kasus frame acuan yang sudah ada. Menambahkan satu kasus kandidat terpisah untuk `dorong_mobil`; jadwal transisi lama tetap identik. Perilaku baru hanya aktif ketika aksi `dorong_mobil` digunakan dengan ID benda mobil yang valid.

## Verifikasi

- Tes kontrak Python ditambahkan pada `tests/test_dorong_mobil.py`.
- Uji runtime GitHub Actions dan uji tokoh lapis A sedang berjalan pada PR #98.
- Pemeriksaan visual pemilik masih diperlukan sebelum merge karena perubahan menambah perilaku dan keluaran visual baru.

## Perbaikan CI lanjutan

- Mengeluarkan `dorong_mobil` dari `AKSI_UJI` karena daftar tersebut hanya untuk lembar gerak umum tanpa benda; pengujian khusus `uji_dorong_mobil()` tetap menguji kontak kedua tangan dan kedua kaki. Validasi wajib `mobil_luar` pada integrasi tidak diubah.
- Kegagalan CI sebelumnya berasal dari lembar gerak umum yang merender aksi tersebut tanpa benda. Verifikasi ulang dijalankan melalui workflow PR setelah perubahan ini.
