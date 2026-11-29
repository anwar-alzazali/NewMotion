# Penutupan Tugas 17 — Pisahkan renderer benda

Tanggal: 30 November 2026  
PR pelaksanaan: #106 — https://github.com/anwar-alzazali/NewMotion/pull/106  
Branch: `tugas-17-renderer-benda`  
Commit akhir: `971ba2e8a73a6be25b4cc29a335cb1cb41fb23b6`  
Merge commit: `add1566ca0f2949f275454ff1a293425b798127b`

## Hasil

Tugas 17 selesai. Renderer benda dipindahkan ke `mesin-video/papan/cerita_benda.js` sebagai factory dengan dependensi eksplisit. Pemanggilan dari pengatur adegan dipertahankan. Katalog renderer, pengarah Kisah Islami, pembentuk HTML, dan penerbit komponen diselaraskan dengan sumber baru.

Snapshot katalog sebelum pemisahan dan uji kesetaraan sesudah pemisahan disertakan. Kontrak penerbit komponen dipertahankan. Tidak ada perubahan yang disengaja pada geometri, parameter, seed, waktu, urutan lapisan, aset, atau spek cerita.

## Verifikasi

Tiga workflow pada commit akhir selesai dengan hasil sukses:
- Uji runtime NewMotion — run #46305795395.
- Uji adab penggambaran tokoh Kisah Islami — run #46305795386.
- Uji pembuat karakter — run #46305795428.

Pemilik mengonfirmasi seluruh hasil telah lulus audit. PR #106 telah digabung ke `gpt/integrasi` dengan merge commit di atas.

## Batas

Tugas ini tidak memindahkan karakter, titik kait/IK, pose/gerak, wajah, lip-sync, pakaian, teks, efek, atau perakitan panggung. Bagian-bagian tersebut tetap mengikuti Tugas 18–23.
