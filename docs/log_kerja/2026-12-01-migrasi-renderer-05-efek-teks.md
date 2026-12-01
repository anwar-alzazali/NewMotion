# Log kerja — MR-05: migrasi renderer efek dan teks

Tanggal: 1 Desember 2026
Repo: `anwar-alzazali/NewMotion`
Basis: `gpt/integrasi`
Branch pelaksanaan: `migrasi-renderer-05-efek-teks`
PR: [#134](https://github.com/anwar-alzazali/NewMotion/pull/134)
HEAD diuji: `0a8a922ee42e5a074ba76ff48089c37373ff9a50`
Merge commit: `8d906074fea3967cf4fc15384639f167fe1cb325`

## Tujuan
Pindahkan renderer efek dan teks dari `mesin-video/papan/` ke paket renderer NewMotion, tanpa mengubah perilaku visual atau kontrak.

## Pelaksanaan
- Pindahkan `cerita_efek.js` ke `newmotion/renderer/efek/cerita_efek.js`.
- Pindahkan `cerita_teks.js` ke `newmotion/renderer/teks/cerita_teks.js`.
- Tambahkan `__init__.py` sebagai katalog jalur sumber kedua paket.
- Perbarui `pembentuk_html.py`, katalog domain/application, validator papan manual, tes frame acuan, tes renderer efek/teks/lapisan, dan pemeriksaan sintaks pada workflow.
- Hapus kedua lokasi lama setelah seluruh pembaca diarahkan ke paket baru.
- Pertahankan urutan muat teks → efek → kamera → panggung → bootstrap.

## Bukti pelestarian
- SHA blob `cerita_efek.js` pada lokasi baru: `2c00ef531b0d56473b18f8d6fa5725d0f1cea9d2`.
- SHA blob `cerita_teks.js` pada lokasi baru: `777ce83c24ebfcbb2d16c34425f1613a5ab1b818`.
- Kedua SHA identik dengan sumber lama sebelum pemindahan; GitHub compare juga mengenali kedua perubahan sebagai rename dengan 0 baris tambahan dan 0 baris terhapus.
- Pola package data `renderer/*/*.js` telah mencakup kedua paket; tidak perlu perubahan pada `pyproject.toml`.
- Tes mengunci jalur baru, ketiadaan jalur lama, serta urutan muat HTML.

## CI
Tiga workflow pada HEAD `0a8a922ee42e5a07476ff48089c37373ff9a50` lulus:
- Uji runtime NewMotion: run `46628710671` — sukses; termasuk sintaks Python/JS, Ruff, uji Python, bot, Lapis A, bukti render, dan CLI.
- Uji pembuat karakter: run `46628710486` — sukses; termasuk kontrak teks/tipografi, efek/transisi, panggung, dan interaksi.
- Uji adab penggambaran tokoh Kisah Islami: run `46628710636` — sukses.

## Keputusan
PR #134 berhasil di-squash-merge ke `gpt/integrasi` pada commit `8d906074fea3967cf4fc15384639f167fe1cb325`. MR-05 dinyatakan SELESAI. Tidak ada perubahan algoritme efek, tipografi, seed, waktu, geometri, lapisan SVG, atau kontrak JSON.

## Tahap berikutnya
MR-06: migrasi komponen UI dari `papan.js` dan `papan.css` ke `newmotion/renderer/komponen_ui/`. Karena `papan.js` berupa satu blok IIFE, pecah per kelompok secara terencana dan oper `K`/fungsi bantu sebagai parameter. Jangan memindahkan satu blok utuh atau mengubah perilaku komponen pada tahap migrasi.
