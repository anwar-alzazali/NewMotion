# Log kerja — MR-04: migrasi renderer komposisi panggung dan kamera

Tanggal: 1 Desember 2026
Repo: `anwar-alzazali/NewMotion`
Basis: `gpt/integrasi`
Branch pelaksanaan: `migrasi-renderer-04-komposisi-kamera` → `gpt/integrasi`
PR: [#132](https://github.com/anwar-alzazali/NewMotion/pull/132)
Commit HEAD diuji: `c1e6ecc7dab378be448143141fbf387d2733d5bf`
Merge commit: `0b51a9fd83af81ebd4fa97c7e7eb62fd713dfd2d`

## Tujuan
Pindahkan renderer komposisi panggung, titik kait, dan kamera dari `mesin-video/papan/` ke paket renderer NewMotion. Pertahankan algoritme, geometri, urutan lapisan, kontrak JSON, dan hasil render.

## Temuan arsitektur
- `cerita_panggung.js` adalah pemilik perakitan komposisi panggung.
- `cerita_kait.js` berisi titik anchor, posisi tangan, dan transformasi koordinat IK; karena itu masuk kelompok komposisi, bukan kamera.
- Fungsi `kamera()` sebelumnya berada di `cerita_efek.js`, tetapi dipanggil oleh renderer panggung. Fungsi tersebut dipisahkan ke modul kamera agar efek umum tidak memiliki tanggung jawab kamera.

## Hasil pelaksanaan
- Pindahkan `cerita_panggung.js` dan `cerita_kait.js` ke `newmotion/renderer/komposisi/`.
- Ekstrak `kamera()` ke `newmotion/renderer/kamera/cerita_kamera.js`.
- Perbarui pemuat HTML, katalog domain/application, validator papan manual, katalog kemampuan, tes, dan workflow CI.
- Hapus lokasi lama `mesin-video/papan/cerita_panggung.js` dan `cerita_kait.js`.
- Urutan muat tetap: latar → benda → rig → kait → pose → wajah → teks → efek → kamera → panggung → bootstrap.

## Bukti pelestarian perilaku
- Blob `cerita_kait.js` identik sebelum dan sesudah pemindahan.
- Isi `cerita_panggung.js`, setelah membalik dua perubahan wiring kamera, identik dengan sumber lama.
- Badan fungsi kamera identik setelah normalisasi indentasi; algoritme zoom, hentakan, dan guncangan tidak diubah.
- Efek umum selain pemisahan fungsi kamera dipertahankan.
- Tes baru mengunci nilai bawaan kamera, zoom/hentakan, guncangan, dan batas waktu guncangan.
- Tes lokasi paket, larangan lokasi lama, katalog, pemuatan HTML, frame acuan, penataan panggung, dan renderer efek diperbarui.

## CI
Seluruh workflow pada HEAD `c1e6ecc7dab378be448143141fbf387d2733d5bf` lulus:
- Uji runtime NewMotion: run `46625430648` — sukses, termasuk uji Python, uji kaki opt-in, uji bot, uji tokoh/Lapis A, bukti render, dan CLI.
- Uji pembuat karakter: run `46625430649` — sukses.
- Uji adab penggambaran tokoh Kisah Islami: run `46625430704` — sukses.
- Uji kontrak pengarahan JSON: run `46625430709` — sukses.

## Keputusan
PR #132 berhasil di-squash-merge ke `gpt/integrasi` pada commit `0b51a9fd83af81ebd4fa97c7e7eb62fd713dfd2d`. MR-04 dinyatakan SELESAI. Tidak ada perubahan geometri, kontrak JSON, algoritme kamera, atau keputusan genre.

## Tahap berikutnya
MR-05 adalah pemindahan `cerita_efek.js` dan `cerita_teks.js` ke paket `newmotion/renderer/efek/` dan `newmotion/renderer/teks/`. MR-05 dilakukan sebagai kelompok terpisah; jangan mencampur perubahan perilaku atau tampilan.
