# Status Perapian NewMotion

Papan status tunggal untuk rangkaian perapian arsitektur. Rincian tujuan, lingkup, dependensi,
kriteria selesai, dan pembatalan ada di `docs/TUGAS_GPT.md`.

| Nomor | Tugas | Status | PR | Tanggal | Log |
|---:|---|---|---|---|---|
| 10 | Pemetaan tanggung jawab dan rencana perapian (dokumentasi saja) | SELESAI | [PR #96](https://github.com/anwar-alzazali/NewMotion/pull/96) | 2026-11-29 | `docs/log_kerja/2026-11-29-2000-tugas-10.md` |
| 11 | Frame acuan sebagai pembanding | BELUM | — | — | — |
| 12 | Satu pintu render dengan gerbang adab dan dalil | BELUM | — | — | — |
| 13 | Satu daftar gerak karakter | BELUM | — | — | — |
| 14 | Pisahkan tanggung jawab `papan_buat.py` | BELUM | — | — | — |
| 15 | Luruskan arah impor application dan paket_genre | BELUM | — | — | — |
| 16 | Pisahkan renderer latar dan ruang dari `cerita.js` | BELUM | — | — | — |
| 17 | Pisahkan renderer benda dari `cerita.js` | BELUM | — | — | — |
| 18 | Pisahkan titik kait dan IK dari `cerita.js` | BELUM | — | — | — |
| 19 | Pisahkan pose dan gerak dari `cerita.js` | BELUM | — | — | — |
| 20 | Pisahkan wajah, lip-sync, dan pakaian dari `cerita.js` | BELUM | — | — | — |
| 21 | Pisahkan tanggung jawab `antrean_naskah.py` | BELUM | — | — | — |
| 22 | Hapus shim dan jalur legacy setelah semua pemanggil pindah | BELUM | — | — | — |
| 23 | Fitur terpisah: pose dan titik kait untuk mendorong mobil | BELUM | — | — | — |

## Aturan pembaruan

- Pelaksana hanya boleh mengubah **baris tugasnya sendiri**, satu kali saat mulai dan satu kali saat selesai.
- Jangan mengubah status tugas lain, termasuk ketika dependensinya berubah; catat hambatan di log tugas sendiri
  dan minta pemilik memperbarui penugasan bila perlu.
- Gunakan hanya status `BELUM`, `DIKERJAKAN`, `SELESAI`, atau `MACET`.
- Satu tugas = satu branch = satu PR ke `gpt/integrasi`.
- PR yang mengubah hasil visual/gambar menunggu pemeriksaan pemilik sebelum merge.
