# Log kerja — prototipe komponen neuron bergerak

Tanggal: 30 November 2026
Repo: anwar-alzazali/NewMotion
Branch: komponen-draf-neuron-impuls → gpt/integrasi

## Protokol dan sumber
- Membaca seluruh `docs/TUGAS_GPT.md`, termasuk protokol sesi, batas wajib, dan tahap 26.
- Membaca `docs/ATURAN_KOMPONEN.md`, log 26C, log Tugas 25, serta status perapian terbaru.
- Memeriksa kontrak `cerita_benda.js`, penggabungan renderer pada `pembentuk_html.py`, katalog domain, uji pembuat komponen, dan workflow `test-runtime.yml`.

## Tabel kebutuhan visual
| Beat | Visual yang dibutuhkan | Sudah ada? | Keputusan |
|---|---|---|---|
| Impuls saraf | Sel neuron multipolar, dendrit, badan sel, akson, terminal, impuls yang merambat | Belum ada di katalog | Komponen baru `neuron`; impuls bergerak kontinu mengikuti waktu render |
| Sambungan sinaps | Celah sinaps dan neurotransmiter | Belum diuji pada prototipe ini | Ditunda |
| Otak/hipokampus | Siluet otak dan penanda hipokampus | Belum diuji pada prototipe ini | Ditunda |

## Perubahan
- Menambahkan cabang SVG `neuron` pada renderer benda terpisah.
- Parameter `aktif` dan `kecepatan` dibaca melalui `v(o.parameter, t, d, bawaan)`.
- Posisi impuls dihitung dari waktu `t`, bukan pergantian gambar.
- Menambahkan uji katalog dan uji kontrak waktu.
- Memperluas bukti komponen-draf untuk menghasilkan video uji 8 detik pada 15 fps; artifact CI mencakup MP4.
- Menambahkan manifest untuk lembar dua keadaan dan video gerak.

## Batas
- Tidak mengubah paket genre Kisah Islami, penjaga adab, naskah, suara, atau komponen lama.
- Tidak menggunakan LLM, ElevenLabs, atau layanan berbayar.
- Belum membuat komponen otak atau sinapsis.
- Belum menyatakan hasil visual lulus; perlu periksa artifact CI.

## Verifikasi
Belum ada hasil CI pada saat log ini dibuat. Keberhasilan sintaks, tes, render, dan video hanya boleh dicatat setelah workflow selesai dan artifact diperiksa.

## Langkah berikutnya
Periksa workflow dan artifact `neuron-gerak-8-detik.mp4`. Tampilkan pratinjau visual kepada pemilik; jangan membuat video edukasi lengkap atau memakai suara sebelum persetujuan visual.
