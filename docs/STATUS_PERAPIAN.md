# Status Perapian NewMotion

Papan status tunggal untuk rangkaian perapian arsitektur. Rincian tujuan, lingkup, dependensi,
kriteria selesai, dan pembatalan ada di `docs/TUGAS_GPT.md`.
PR #96 hanya menambahkan dokumen perencanaan; PR tersebut bukan pelaksanaan Tugas 10.

| Nomor | Tugas | Status | PR | Tanggal | Log |
|---:|---|---|---|---|---|
| 10 | Frame acuan sebagai pembanding | BELUM | — | — | — |
| 11 | Satu pintu render dengan gerbang adab dan dalil | BELUM | — | — | — |
| 12 | Satu daftar gerak karakter | BELUM | — | — | — |
| 13 | Pisahkan tanggung jawab `papan_buat.py` | BELUM | — | — | — |
| 14 | Luruskan arah impor application dan paket_genre | BELUM | — | — | — |
| 15 | Pisahkan renderer latar dan ruang dari `cerita.js` | BELUM | — | — | — |
| 16 | Pisahkan renderer benda dari `cerita.js` | BELUM | — | — | — |
| 17 | Pisahkan titik kait dan IK dari `cerita.js` | BELUM | — | — | — |
| 18 | Pisahkan pose dan gerak dari `cerita.js` | BELUM | — | — | — |
| 19 | Pisahkan wajah, lip-sync, dan pakaian dari `cerita.js` | BELUM | — | — | — |
| 20 | Pisahkan tanggung jawab `antrean_naskah.py` | BELUM | — | — | — |
| 21 | Hapus shim dan jalur legacy setelah semua pemanggil pindah | BELUM | — | — | — |
| 22 | Fitur terpisah: pose dan titik kait untuk mendorong mobil | BELUM | — | — | — |

## Aturan pembaruan

- Pelaksana hanya boleh mengubah **baris tugasnya sendiri**, satu kali di awal menjadi `DIKERJAKAN` dan satu kali di akhir menjadi `SELESAI` atau `MACET`.
- Jangan mengubah status tugas lain; catat hambatan di log tugas sendiri dan minta pemilik memperbarui penugasan bila perlu.
- Gunakan hanya status `BELUM`, `DIKERJAKAN`, `SELESAI`, atau `MACET`.
- Satu tugas = satu branch = satu PR ke `gpt/integrasi`.
- PR yang mengubah hasil visual/gambar menunggu pemeriksaan pemilik sebelum merge.
