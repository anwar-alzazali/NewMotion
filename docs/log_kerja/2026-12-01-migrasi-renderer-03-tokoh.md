# Log kerja — MR-03: migrasi fisik renderer tokoh

Tanggal: 1 Desember 2026
Repo: `anwar-alzazali/NewMotion`
Basis: `gpt/integrasi`
Branch: `migrasi-renderer-03-tokoh` → `gpt/integrasi`

## Tujuan
Pindahkan kelompok renderer tokoh dari `mesin-video/papan/` ke `newmotion/renderer/tokoh/` tanpa mengubah algoritme, geometri, palet, seed, waktu, kontrak JSON, urutan lapisan, maupun hasil render.

## Inventaris awal
- JavaScript runtime: `cerita_rig.js`, `cerita_pose.js`, `cerita_wajah.js`.
- Paket Python pendamping: `karakter/__init__.py`, `gerak.py`, `integrasi.py`, `katalog.py`.
- Pengujian paket: `karakter/test_karakter.py`, `karakter/test_uji_tokoh.py`.
- Alat render bukti: `uji_tokoh.py`.
- Pemuat HTML: `mesin-video/papan/pembentuk_html.py`.
- Pembaca katalog: `newmotion/domain/kemampuan_tokoh.py` dan `newmotion/domain/katalog_renderer.py`.
- Workflow terkait: `.github/workflows/test-runtime.yml`, `test-karakter.yml`, `uji-tokoh.yml`.

## Batas penting
Paket `karakter/` berisi adapter Python untuk kontrak tokoh, bukan hanya alat uji. Pemindahan harus mempertahankan API publik dan semua konsumen lama. Jangan menghapus atau menggandakan implementasi. Tes harus memastikan katalog pose/gerak, kait, dan penutup kepala tetap sama.

## Kriteria selesai
1. Blob tiga modul JavaScript identik dengan sumber.
2. Urutan pemuatan relatif latar → objek → rig → kait → pose → wajah → teks → efek → panggung → bootstrap tidak berubah.
3. Katalog kemampuan sebelum/sesudah identik.
4. Seluruh suite runtime dan workflow karakter lulus.
5. Lembar uji tokoh berhasil dirender dan Lapis A tidak menunjukkan regresi.
6. Semua referensi aktif ke lokasi lama diperbarui; tidak ada impor silang yang memecah pemasangan paket.

## Hasil
Pekerjaan sedang berlangsung. Belum ada klaim kesetaraan render atau kelulusan CI.
