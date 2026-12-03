# Revisi inventaris ketergantungan cerita.js — PR #96

Tanggal: 29 November 2026
Cabang: `tugas-10-dokumentasi-arsitektur`
Dasar inventaris: pencarian penuh pada commit `4378c2b`

## Tujuan

Mengganti catatan pencarian yang sebelumnya belum tuntas dengan inventaris final yang diberikan dan diverifikasi pada commit dasar. Revisi ini hanya menyentuh dokumentasi.

## Keputusan inventaris

- Titik baca/penyisipan langsung di `mesin-video/papan_buat.py:379` melalui `buat_html()`. Semua pemanggil fungsi tersebut dicatat sebagai satu kelompok ketergantungan tidak langsung; tidak perlu mengubah setiap pemanggil satu per satu.
- Pembaca langsung lainnya: `katalog_renderer.py`, `kemampuan_tokoh.py`, `validasi_papan_manual.py`, pengarah naskah Kisah Islami, dan `uji_tokoh.py`.
- Penulis tunggal adalah `newmotion/application/penerbit_komponen.py`. Penerbit mencari `function benda(o, t, d)`, `// ---- TITIK KAIT`, dan pola `j === "nama"`.
- Penanda penerbit harus tetap berada pada modul tempat `benda()` berada setelah pemisahan, atau penerbit diarahkan ke modul tersebut. `tests/test_pembuat_komponen.py` wajib tetap lulus.
- `cerita_umum/pengarah_naskah.py:16` hanya membutuhkan penyelarasan daftar palet/ruang; bukan pembaca langsung.
- Tidak ditemukan pembaca yang menyusun nama `cerita.js` secara dinamis maupun glob `*.js`. `tests/test_genre.py:154` membaca `direktur.py` dan `arah_visual.py`, bukan `cerita.js`.
- Tes, alat bantu, dan workflow yang relevan dirinci dalam `docs/TUGAS_GPT.md`.

## Perubahan dokumentasi

1. `docs/TUGAS_GPT.md`: inventaris lama diganti dengan daftar final; nomor baris pembaca `papan_buat.py` dikoreksi menjadi 379; syarat audit penuh awal Tugas 16 dihapus; kewajiban audit penuh berulang Tugas 17–23 diganti grep ringan untuk rujukan baru; kriteria selesai Tugas 17 ditambah kontrak penerbit `benda()` dan tesnya.
2. `docs/ROADMAP.md`: ringkasan inventaris dan cara menangkap rujukan baru diselaraskan.
3. `docs/TANGGUNG_JAWAB.md`: batas tanggung jawab renderer diperbarui agar konsisten dengan inventaris final dan kontrak penerbit.
4. Log kerja ini dibuat sebagai berkas baru; log lama tidak diubah.

## Batas perubahan dan pemeriksaan

- Hanya empat berkas dokumentasi di atas yang diubah/dibuat.
- Tidak ada perubahan kode, tes, workflow, aset, spek, atau urutan/rancangan tugas.
- Tidak ada pencarian ulang terhadap fakta inventaris; daftar commit `4378c2b` dipakai sebagaimana diberikan.
- Satu putaran pemeriksaan konsistensi dokumentasi dilakukan setelah perubahan.
- Tidak ada tes atau workflow yang dijalankan karena perubahan dokumentasi saja.

## Hasil

Inventaris dan syarat selesai Tugas 16–23 kini menggunakan daftar final yang sama. Tugas yang memindahkan `benda()` harus mempertahankan penanda tekstual yang dipakai penerbit atau memperbarui arah penerbit, dengan `tests/test_pembuat_komponen.py` tetap lulus.
