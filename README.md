# NewMotion

Mesin produksi video pendek vertikal milik Anwar Alzazali, dengan prioritas **Kisah Islami**. Visual digambar
vektor oleh renderer sendiri (tanpa gambar AI), suara oleh ElevenLabs, dan semuanya dikendalikan dari bot
Telegram **Mesin KONTEN**.

## Dua jalur membuat video

- **Jalur hibrida (LLM):** kirim ide atau naskah ke bot → naskah + verifikasi dalil → tinjau → pratinjau
  visual tanpa suara → tinjau → video final bersuara.
- **Jalur manual (tanpa LLM):** AI sesi chat atau AI berakses GitHub menulis satu JSON lengkap (visual +
  narasi) → kirim ke bot → video bersuara langsung jadi. Paling irit.

Cara pakai lengkap: **[docs/CARA_PAKAI.md](docs/CARA_PAKAI.md)**.

## Dokumen

| Dokumen | Isi |
|---|---|
| [docs/CARA_PAKAI.md](docs/CARA_PAKAI.md) | langkah kedua jalur, statistik, biaya, rahasia, pemecahan masalah |
| [docs/FORMAT_PAPAN_MANUAL.md](docs/FORMAT_PAPAN_MANUAL.md) | format JSON jalur manual dan resep tokoh |
| [docs/PROMPT_JSON_LENGKAP.md](docs/PROMPT_JSON_LENGKAP.md) | prompt AI penulis JSON (sesi chat / berakses GitHub) |
| [docs/BEKAL_PAPAN_MANUAL.md](docs/BEKAL_PAPAN_MANUAL.md) | format + katalog benda, tokoh, suara terbaru (dibuat otomatis) |
| [docs/ROADMAP.md](docs/ROADMAP.md) | yang sudah jadi, sekarang, berikutnya |
| [docs/TUGAS_GPT.md](docs/TUGAS_GPT.md) | protokol, batas wajib, dan peta sistem untuk sesi AI pengerja |
| [docs/ATURAN_KOMPONEN.md](docs/ATURAN_KOMPONEN.md) | aturan membuat komponen renderer dari naskah |
| [docs/TUGAS_ANTARMUKA.md](docs/TUGAS_ANTARMUKA.md) | rencana halaman web Studio Alur |
| [bot/README.md](bot/README.md) | deploy dan rahasia bot Cloudflare |
| [newmotion/paket_genre/kisah_islami/PANDUAN_GAYA.md](newmotion/paket_genre/kisah_islami/PANDUAN_GAYA.md) | cara menggambarkan tokoh (adab) |
| `docs/log_kerja/` | catatan kerja per sesi (riwayat keputusan) |
| `docs/arsip/` | dokumen lama (arsitektur awal, audit, spesifikasi tugas selesai) |

## Batas wajib isi

Allah tidak digambar. Nabi, rasul, dan malaikat berupa cahaya + nama; sahabat bertubuh berwajah cahaya.
Bacaan Arab tidak disuarakan AI (tulisan Arab + latin + arti di layar). Hanya dalil sahih/hasan dengan sumber
tampil di layar. Label AI aktif saat unggah; tanpa watermark. Rinciannya di `docs/TUGAS_GPT.md` dan panduan gaya.

## Struktur kode

Renderer dan pipeline produksi kanonis berada di NewMotion. Direktori `mesin-video/` masih tersimpan
sebagai arsip referensi, fixture, dan bahan historis; **bukan dependensi runtime NewMotion**.

```
bot/                              Worker Telegram
newmotion/
  application/                    use case dan orkestrasi
  domain/                         kontrak, katalog, validator, algoritme generik
  paket_genre/                    kebijakan dan strategi per genre
    kisah_islami/                 sutradara, penjaga adab/dalil, narasi
  renderer/                       renderer visual vektor
    latar/ objek/ tokoh/
    komposisi/ kamera/ teks/ efek/
    komponen_ui/
  pipeline/                       HTML, frame, audio, subtitle, MP4
  infrastructure/                 LLM, TTS, layanan dan adapter
  data/kisah/                     papan kisah kanonis
antrean/<id>/                      status, naskah, rencana, papan, audio, statistik
.github/workflows/                 CI dan alur manual/bot
mesin-video/                       arsip referensi/fixture; bukan runtime
```

Peta pemindahan fisik dan bukti penutupan seluruh kelompok ada di
[`docs/PETA_MIGRASI_RENDERER.md`](docs/PETA_MIGRASI_RENDERER.md). Ketergantungan runtime pada
`mesin-video/` diputus melalui MR-07E (PR #145); bukti MP4 mandiri dan CI tercatat di log penutupan.

## Menjalankan lokal

Python 3.11+, FFmpeg, dan Chromium Playwright:

```bash
python -m pip install -e '.[uji,render]'
python -m playwright install chromium
python -m pytest -q                                   # uji (tanpa LLM/TTS sungguhan)
node --test bot/*.test.mjs                            # uji bot
python -m newmotion.pipeline.produksi newmotion/data/kisah/mahsyar1.json -o mahsyar1.mp4
python -m newmotion.application.jalur_manual newmotion/data/kisah/mahsyar1.json -o hasil.mp4
python -m newmotion.renderer.tokoh.uji_tokoh -o /tmp/uji_tokoh    # uji anatomi tokoh (Lapis A)
```

## Ketentuan bahasa

Bahasa Indonesia adalah standar proyek: nama variabel, fungsi, modul, komentar, docstring, dan dokumentasi.
Pengecualian hanya untuk sintaks, nama bawaan pustaka, API eksternal, dan identifier yang diwajibkan sistem lain.

## Keamanan

Jangan memasukkan kredensial, kunci API, token, atau data pribadi ke repo. Rahasia disimpan di GitHub Actions
Secrets dan Cloudflare Worker Secrets. Workflow baru hanya `workflow_dispatch` atau dipicu bot.
