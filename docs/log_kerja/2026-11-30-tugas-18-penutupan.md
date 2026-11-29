# Penutupan Tugas 18 — Pisahkan titik kait dan IK

Tanggal: 30 November 2026  
PR pelaksanaan: #107 — https://github.com/anwar-alzazali/NewMotion/pull/107  
Branch: `tugas-18-renderer-kait-ik`  
Commit akhir: `aeec68b0f28c6fecc4d2bc937244220fbef08c2d`  
Merge commit: `dcbb132151de319c597317fa62b939373f6b2266`

## Hasil

Tugas 18 selesai. Tabel kait, pemetaan jok mobil, transformasi titik, dan penyelesaian IK dua tulang dipisahkan ke `mesin-video/papan/cerita_kait.js`. `cerita.js` tetap menjadi pengatur adegan dan memanggil factory dengan dependensi eksplisit. Pembentuk HTML memuat modul kait pada urutan yang sesuai; pembacaan katalog kait diarahkan ke modul pemilik baru.

## Verifikasi

Empat workflow pada commit akhir selesai dengan hasil sukses:
- Uji adab penggambaran tokoh Kisah Islami — run #46309675140.
- Uji kontrak pengarahan JSON — run #46309675148.
- Uji pembuat karakter — run #46309675144.
- Uji runtime NewMotion — run #46309675183.

Pemilik mengonfirmasi seluruh hasil telah lulus audit. PR #107 telah digabung ke `gpt/integrasi` dengan merge commit di atas.

## Batas

Tidak ada penambahan pose, titik kait kendaraan, gerak, atau fitur mendorong mobil. Tidak ada perubahan yang disengaja pada geometri, panjang tulang, koordinat, seed, waktu, urutan lapisan, spek cerita, atau aset. Tugas 19 berikutnya menangani pemisahan pose dan gerak.
