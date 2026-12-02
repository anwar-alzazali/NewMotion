# Tugas 26E — Penutupan bukti pose dan gerak berbasis rig/anchor

Tanggal: 2 Desember 2026  
Status tugas: **SELESAI secara teknis; PR belum dibuka pada saat pencatatan ini**  
Branch: `tugas-26e-pose-gerak-rig-anchor`  
HEAD teruji: `9d314ea32c49bc0380fe1fb7b939ba576501959f`  
CI runtime: [46830606285](https://github.com/anwar-alzazali/NewMotion/actions/runs/46830606285) — **success** pada HEAD yang sama.

## Koreksi catatan historis

Log `2026-12-02-1338-tugas-26e-pose-gerak.md` tetap dipertahankan sebagai catatan historis. Klaim di log tersebut bahwa jalur target anchor lintas-aset telah mengambil anchor dunia dan meneruskannya ke IK belum didukung uji integrasi pada saat log itu dibuat. Begitu pula status MACET pada log lama mencerminkan bukti yang tersedia saat itu, bukan hasil pemeriksaan terbaru. Log ini melengkapi dan mengoreksi status berdasarkan bukti baru; log lama tidak ditulis ulang.

## Perbaikan

- Memperbaiki penerusan konteks `S` ke `boneka(b, t, d, S)` pada komposisi panggung.
- Menyamakan argumen waktu `t` pada pemanggilan `anchorDuniaAset(asetTarget, t, d)` dan evaluasi transformasi anchor di `cerita_kait.js`.
- Menyesuaikan identitas tokoh yang dibaca oleh uji integrasi ke indeks runtime aktual `window.__tanganBoneka['0']`.
- Memperbaiki pemanggilan pembanding frame di workflow CI agar argumen `--keluar` diteruskan dengan benar.

## Bukti yang benar-benar dijalankan

Workflow [46830606285](https://github.com/anwar-alzazali/NewMotion/actions/runs/46830606285) selesai sukses pada HEAD `9d314ea32c49bc0380fe1fb7b939ba576501959f`. Rinciannya:

- `pytest`: **641 passed**.
- Tes `tests/test_renderer_target_anchor_integration.py` termasuk dalam rangkaian tes Python yang lulus. Tes membangun adegan melalui runtime HTML/renderer, mengaktifkan pose dengan `target_aset` dan `target_anchor`, lalu membaca geometri tangan hasil render dan menegaskan jarak endpoint ke anchor dunia **tidak lebih dari 1 piksel**. Ini membuktikan jalur integrasi aktual, bukan pengujian resolver/solver secara terpisah.
- Pembanding `tests/banding_frame_pose_gerak.py` terhadap baseline commit `b8e8aa5955ac430053b966b8a9375cf79bcc58b4`: **396 kasus; 0 kasus berbeda**. Cakupan yang dirender meliputi 195 pose/sudut, 34 gerak pada 3 waktu, dan 99 sampel jadwal.
- Lembar jalur bawaan: **33 lembar; 0 piksel berbeda** terhadap `b8e8aa5`.
- Uji tokoh lapis A: **tidak ada temuan**.
- Seluruh langkah workflow selesai sukses. Peringatan deprekasi Pillow/Node tidak menggagalkan pemeriksaan dan bukan kegagalan uji.

Artefak CI: [bukti-uji-46830606285](https://github.com/anwar-alzazali/NewMotion/actions/runs/46830606285/artifacts/15580407212). Screenshot integrasi disimpan sebagai `hasil/uji_tokoh/bukti-26e-target-anchor.png` dalam artefak tersebut; laporan JSON menyatakan status bukti visual `menunggu_persetujuan_pemilik`.

## Batas klaim

- **Terbukti:** target anchor dieksekusi melalui renderer runtime dan endpoint tangan memenuhi toleransi maksimum 1 px; seluruh tes Python lulus; pembanding 396 kasus dan 33 lembar bawaan tidak menemukan perbedaan piksel terhadap baseline yang dipakai.
- **Belum dinyatakan:** persetujuan visual pemilik atas screenshot integrasi. Status ini terpisah dari kelulusan teknis dan tidak menghalangi penutupan teknis sesuai protokol.
- Pembanding menggunakan commit historis `b8e8aa5` sebagai baseline teknis; hasil ini tidak mengubah atau mengesahkan ulang baseline resmi Tugas 10.

## Lingkup yang tidak disentuh

Tidak ada perubahan katalog kemampuan, solver IK, wajah/ekspresi, Tugas 26F/26G, atau isi direktori `mesin-video/`. Tidak ada perubahan baseline PNG historis. Tidak ada merge.

## Keputusan dan langkah berikutnya

Kriteria teknis 26E terpenuhi pada HEAD yang disebutkan di atas. Baris 26E pada papan status diperbarui menjadi `SELESAI`. PR ke `gpt/integrasi` dibuka setelah pembaruan dokumentasi ini dan pemeriksaan CI pada HEAD dokumentasi selesai. PR tidak digabung dalam sesi ini.
