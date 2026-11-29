# Matriks Cakupan Frame Acuan Renderer

Status: **kandidat untuk ditinjau pemilik — belum menjadi baseline yang disetujui**.

Sumber indeks:
- `tests/data/frame_acuan/manifest.json` — inventaris kemampuan, parameter, resolusi, waktu, dan kasus.
- `tests/data/frame_acuan/kasus.json` — indeks kasus yang dapat dibaca alat uji.
- `tests/test_frame_acuan.py` — pemeriksaan konsistensi inventaris dan pembangkitan lembar kandidat.

## Cakupan terukur

| Keluarga | Jumlah kasus | Dasar cakupan |
|---|---:|---|
| Jenis benda | 142 | Semua cabang benda renderer |
| Parameter benda | 309 | Setiap pasangan jenis benda dan parameter; parameter animasi diuji pada dua waktu |
| Latar/palet | 16 | Semua kunci pada `PALET` |
| Tanah | 5 | Garis bawaan, pasir, rumput, retak, kerikil |
| Ruang | 33 | 11 jenis ruang × siang, sore, malam |
| Pose | 195 | 39 pose × 5 sudut |
| Gerak | 34 | Seluruh nama aksi dari kamus Python |
| Jadwal transisi gerak | 1 jadwal | 34 aksi berurutan; sampel sebelum/sesudah setiap transisi |
| Teks | 9 | Teks, subtitle, sapuan, neon, kata-per-kata, dialog, urutan, meteran, label |
| Efek | 8 | Debu, panas, retak, resapan, naungan, kerumunan, hentak kamera, guncang kamera |
| Transisi masuk | 1 | Gaya masuk jatuh |
| **Total** | **753** | Seluruh kasus terindeks |

Resolusi acuan: **1080 × 1920**. Waktu sampel tersimpan di setiap kasus. Untuk benda yang memiliki parameter animasi, lembar parameter mengambil keadaan awal dan akhir. Untuk gerak, jadwal mencakup seluruh 34 aksi dan titik sampel di sekitar pergantian aksi.

## Lembar visual kandidat

Uji CI menghasilkan lembar PNG dan laporan di artefak `bukti-uji-<run>`, antara lain:
- seluruh benda dan parameter;
- latar, tanah, dan ruang;
- pose per sudut dari lembar uji tokoh;
- semua nama gerak dan jadwal transisi multiwaktu;
- teks, efek, dan transisi.

Lembar tersebut adalah **bukti kandidat**, bukan baseline final. Tidak ada gambar acuan lama yang ditimpa atau diganti oleh tugas ini.

## Gerbang persetujuan

1. CI harus lulus: inventaris cocok dengan sumber renderer, semua kasus terindeks, dan seluruh proses render kandidat selesai tanpa galat JavaScript.
2. Pemilik memeriksa artefak visual untuk keterbacaan, bentuk, sudut, variasi, serta keadaan awal/akhir.
3. Hanya setelah persetujuan eksplisit pemilik, gambar kandidat dipindahkan/ditetapkan sebagai baseline yang tidak boleh ditimpa tanpa perubahan acuan yang disetujui.
4. Sampai langkah 3 selesai, status Tugas 10 tetap **DIKERJAKAN**.

## Batas tugas

Tidak ada perubahan pada renderer, spek cerita, aset produksi, audio, atau hasil video lama. Semua gambar dibuat di direktori hasil CI; tidak ada baseline lama yang diubah.
