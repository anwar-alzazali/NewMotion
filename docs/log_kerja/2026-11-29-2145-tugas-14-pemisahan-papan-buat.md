# Tugas 14 — Pisahkan tanggung jawab `papan_buat.py`

Tanggal: 29 November 2026
Cabang: `tugas-14-pisahkan-papan-buat`
PR: [#101](https://github.com/anwar-alzazali/NewMotion/pull/101)
Commit pekerjaan sebelum pencatatan akhir: `4a2d45e41e8ca63d64eea26aea281ccdf6d38e6e`
Basis: `gpt/integrasi`

## Perubahan

`mesin-video/papan_buat.py` dipersempit menjadi pengatur alur/CLI dengan tiga fungsi tingkat atas: API kompatibilitas HTML dan `main()`. Nama fungsi lama tetap diekspor agar pemanggil lama tidak perlu dimigrasikan serentak.

Implementasi dipindahkan ke modul pemilik:
- `papan/jalur.py`: pencarian jalur berkas.
- `papan/validasi.py`: gerbang adab/dalil dan pemeriksaan penataan panggung.
- `papan/subtitle.py`: frasa subtitle dan resolusi penanda waktu.
- `papan/lip_sync.py`: data tokoh dan sinkronisasi mulut.
- `papan/pembentuk_html.py`: penyematan aset dan pembentukan HTML.
- `papan/audio.py`: durasi audio, efek kartu dalil, pencampuran rekaman, dan perakitan audio final.
- `papan/render.py`: pemeriksaan HTML, pratinjau, dan render video.

CLI tetap menerima `spec`, `-o`, `--html`, `--pratinjau`, `-d`, dan `--tanpa-suara`. Urutan gerbang tetap sebelum penyematan aset dan pembentukan HTML.

## Batas yang dipertahankan

Tidak mengubah kebijakan adab/dalil, kontrak JSON, renderer JavaScript, aset, TTS, urutan filter FFmpeg, nilai volume, parameter render, maupun urutan proses visual/audio. Perubahan implementasi berupa pemindahan fungsi dan delegasi ke pemilik modul; tidak ada gambar atau aset produksi yang diubah.

## Tes dan CI

Pada HEAD `4a2d45e41e8ca63d64eea26aea281ccdf6d38e6e`, seluruh pemeriksaan berikut lulus:
- Runtime NewMotion: [run 46274395203](https://github.com/anwar-alzazali/NewMotion/actions/runs/46274395203) — sintaks, Ruff, pengukuran benda, seluruh tes Python, bot, uji tokoh, unggah bukti, dan CLI.
- Uji pembuat karakter: [run 46274395237](https://github.com/anwar-alzazali/NewMotion/actions/runs/46274395237).
- Kontrak pengarahan JSON: [run 46274395154](https://github.com/anwar-alzazali/NewMotion/actions/runs/46274395154).

Tes modular mengunci pemilik fungsi, ekspor kompatibilitas, opsi CLI, urutan gerbang, dan delegasi pratinjau/audio. Tes yang memeriksa lokasi sumber gerbang serta adapter diperbarui ke modul pemilik yang baru.

## Temuan selama pemeriksaan

- Satu tes genre masih mencari `jaga_spek` di `papan_buat.py`; diarahkan ke `papan/validasi.py`.
- Ruff menemukan dependensi `json` dan `cari` belum diimpor setelah pemindahan `pasang_waktu`; impor dilengkapi dan pemeriksaan ulang lulus.
- Tidak ada kegagalan tersisa pada CI final.

## Hasil

Tugas 14 selesai pada kode dan tes. Tidak ada perubahan hasil visual/audio yang disengaja; tes runtime dan uji frame/karakter yang ada lulus. PR #101 menunggu pemeriksaan CI ulang setelah pencatatan akhir ini sebelum digabung ke `gpt/integrasi`.
