# Log kerja — MR-03: migrasi fisik renderer tokoh

Tanggal: 1 Desember 2026
Repo: `anwar-alzazali/NewMotion`
Basis: `gpt/integrasi`
Branch: `migrasi-renderer-03-tokoh` → `gpt/integrasi`
PR: [#131](https://github.com/anwar-alzazali/NewMotion/pull/131)
Merge commit: `702ad295619c0dd765c0e0fc08ffac20b7501058`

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

## Hasil pelaksanaan
- Memindahkan tiga modul JavaScript dan paket Python ke `newmotion/renderer/tokoh/`.
- Memperbarui pemuat HTML, adapter interaksi, pembaca katalog, tes, dan tiga workflow terkait.
- Urutan pemuatan tetap latar → objek → rig → kait → pose → wajah → teks → efek → panggung → bootstrap.
- Paket renderer tetap bebas impor `newmotion.paket_genre`.
- API paket karakter dan kontrak JSON dipertahankan.

## Bukti kesetaraan
Commit yang diuji: `e195973fe11225800cad43e7d9b7047c68df2b7c`.
- Blob `cerita_rig.js`: `970b7816034d23ec0da8b7aafabce8919cc8b54a` sebelum/sesudah.
- Blob `cerita_pose.js`: `5abe8422188a4753290cce5b866949b65fb02545` sebelum/sesudah.
- Blob `cerita_wajah.js`: `aba1594cd28fbedd7772dca7d9e1ae23c5b938df` sebelum/sesudah.
- Katalog kemampuan kanonis digunakan melalui lokasi baru dan tes katalog lulus.
- Workflow runtime membandingkan lembar render lama dan baru terhadap baseline `b8e8aa5955ac430053b966b8a9375cf79bcc58b4`: seluruh lembar yang dibandingkan identik, **0 piksel berbeda**.
- Lapis A uji tokoh: **0 temuan**.

## CI
Pada commit `e195973fe11225800cad43e7d9b7047c68df2b7c`:
- Uji adab: run `46621458861` — sukses.
- Uji kontrak pengarahan JSON: run `46621458862` — sukses.
- Uji pembuat karakter: run `46621458972` — sukses.
- Uji runtime NewMotion: run `46621459130` — sukses; pytest, render pembanding, Lapis A, dan CLI seluruhnya lulus.
- Artefak bukti: `bukti-uji-46621459130`.

## Keputusan
PR #131 berhasil digabung ke `gpt/integrasi` dengan squash pada merge commit `702ad295619c0dd765c0e0fc08ffac20b7501058`. Kriteria migrasi MR-03 terpenuhi. Tidak ada perubahan geometri, pose/gerak, rig, wajah, palet, seed, waktu, kontrak JSON, atau hasil render bawaan.

## Batas lanjutan
Tidak memulai migrasi tahap 4 atau pekerjaan 26D–26G dalam PR ini.
