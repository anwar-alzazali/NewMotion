# Tugas 13 — Satu pintu render dengan gerbang adab dan dalil

Tanggal: 29 November 2026
Cabang pelaksanaan: `tugas-13-satu-pintu-render`
PR: [#100](https://github.com/anwar-alzazali/NewMotion/pull/100)
Commit pekerjaan: `b7ac6449920dd60c1f534290e5d2b28e9f30152c`
Merge commit: `4ef598914778d94caa752491e1c339c52d32f0ae`

## Perubahan

- Menambahkan `newmotion/application/gerbang_render.py` sebagai satu antarmuka pemanggilan renderer.
- Mengarahkan pratinjau visual, produksi final, dan jalur manual ke gateway yang sama.
- Memastikan API publik `buat_html()` selalu menjalankan `jaga_spek()`; sakelar publik untuk melewati penjaga dihapus.
- Memastikan CLI menjalankan penjaga sebelum penyematan gambar dan pembuatan HTML.
- Menghapus argumen `sudah_dijaga` yang sudah tidak berlaku dari alat lembar/ukur benda.
- Menambahkan dan menyesuaikan tes gateway, urutan penjaga, kegagalan tertutup, dan propagasi kegagalan renderer.

## Batas perubahan

Tidak mengubah kebijakan adab/dalil, isi naskah/dalil, visual, TTS, format spek lama, maupun renderer JavaScript. Tidak ada perubahan aset produksi.

## Pemeriksaan

Seluruh 5 pemeriksaan CI pada HEAD `b7ac6449920dd60c1f534290e5d2b28e9f30152c` selesai dengan sukses:
- Runtime NewMotion: [run 46271291499](https://github.com/anwar-alzazali/NewMotion/actions/runs/46271291499)
- Aturan penggambaran tokoh: [run 46271291506](https://github.com/anwar-alzazali/NewMotion/actions/runs/46271291506)
- Kontrak JSON: [run 46271291503](https://github.com/anwar-alzazali/NewMotion/actions/runs/46271291503)
- Uji karakter: [run 46271291513](https://github.com/anwar-alzazali/NewMotion/actions/runs/46271291513)
- Uji bot: [run 46271291494](https://github.com/anwar-alzazali/NewMotion/actions/runs/46271291494)

PR #100 digabung ke `gpt/integrasi` pada 29 November 2026 pukul 14:19 UTC. Status penggabungan diverifikasi melalui API GitHub.

## Hasil dan tindak lanjut

Tugas 13 selesai dan sudah digabung. Tugas 14 dapat dimulai dengan pemisahan tanggung jawab `mesin-video/papan_buat.py`, tanpa mengubah hasil HTML/video/audio atau kontrak penjaga.
