# Penutupan MR-07D — migrasi orkestrasi produksi

Tanggal: 1 Desember 2026  
Repo: `anwar-alzazali/NewMotion`  
PR: [#144](https://github.com/anwar-alzazali/NewMotion/pull/144)  
Branch: `migrasi-pipeline-07d-orkestrasi` → `gpt/integrasi`  
HEAD yang diuji: `5f06ebb153c7231c05d2621c5e291cd39ac822c0`  
Merge commit: `98289c16ae5f179ea142f9efecbebf6b5fd84418`

## Hasil

MR-07D selesai dan PR #144 berhasil di-squash-merge ke `gpt/integrasi`. Tidak digabung ke `main`.

- Implementasi orkestrasi CLI/API kini berada di `newmotion/pipeline/produksi.py`.
- Urutan CLI dan opsi lama dipertahankan.
- `mesin-video/papan_buat.py` masih berupa shim pada tahap ini; shim tersebut dijadwalkan untuk dihapus pada MR-07E sesuai keputusan pemilik.
- Tes diarahkan untuk memeriksa implementasi di modul NewMotion, termasuk gerbang adab sebelum HTML.

## Verifikasi pada HEAD PR

- Runtime #46686358903: **success**.
- Uji karakter #46686359001: **success**.
- Uji adab penggambaran tokoh #46686358838: **success**.

Ketiga workflow dijalankan pada HEAD yang sama, `5f06ebb153c7231c05d2621c5e291cd39ac822c0`.

## Ketergantungan yang ditemukan dan tindak lanjut

MR-07D memindahkan orkestrasi, tetapi belum menjadikan NewMotion mandiri. Pemeriksaan kode menemukan `newmotion/pipeline/produksi.py` masih menambahkan direktori `mesin-video/` ke `sys.path` dan mengimpor paket `papan`; modul audio juga masih mengimpor `papan.jalur`, `papan_suara`, dan `papan_musik`. Pembentuk HTML masih membaca JavaScript, CSS, font, dan ikon dari direktori lama.

Temuan tersebut bukan kegagalan CI MR-07D karena batas PR itu hanya memindahkan orkestrasi. Semua ketergantungan runtime tersebut menjadi cakupan wajib MR-07E. MR-07E juga menghapus shim lintas-repo, lalu membuktikan produksi MP4 dalam lingkungan runtime tanpa direktori `mesin-video/`.

