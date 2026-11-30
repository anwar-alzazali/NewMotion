# Catatan kerja — penguatan arsitektur rig 26C

Tanggal: 30 November 2026

## Tujuan
Mengubah pendekatan 26C dari tambalan geometri satu pose menjadi runtime rig modular yang dapat dipakai lintas pose dan adegan. Tidak menggabungkan PR.

## Audit sebelum perubahan
- `ik2()` sebelumnya berada di `cerita_kait.js`; menyalin solver baru akan membuat dua sumber rumus.
- Renderer pose dan kait sudah dipisah sebagai modul, tetapi belum ada pemilik runtime rig bersama.
- Model Python `rig_tokoh.py` sebelumnya belum terhubung ke renderer.
- Urutan anggota tubuh masih ditentukan melalui percabangan langsung di renderer pose.
- Jalur lengan opt-in sebelumnya satu SVG path, tetapi kontrol kurvanya membuat tiap bagian garis lurus dan bukan kurva halus melalui siku.

## Perubahan
- Menambah `mesin-video/papan/cerita_rig.js` sebagai runtime bersama: validasi struktur node, evaluasi transformasi induk-anak, urutan lapisan stabil, solver dua ruas dengan status jangkauan, dan geometri kurva melalui sendi.
- Memindahkan kepemilikan rumus solver dua ruas ke runtime rig. `cerita_kait.js` sekarang memakai `rig.ik2`, bukan mendefinisikan solver kedua.
- Menghubungkan runtime rig ke `cerita_panggung.js` dan menyuntikkannya ke evaluator pose.
- Mode opt-in memakai kurva kubik melalui bahu-siku-tangan dan pengurutan lapisan dari runtime rig. Jalur legacy tetap dipakai saat opt-in tidak aktif.
- Memuat modul rig sebelum modul kait pada pembentuk HTML.
- Menambah tes struktur integrasi modul dan dokumentasi arsitektur beserta referensi desain.

## Batas yang belum selesai
- Hierarki runtime tersedia, tetapi badan, bahu, pinggul, kaki, dan sepatu belum seluruhnya menjadi node aktif pada renderer.
- Batas sudut solver dua ruas masih perlu diselesaikan sebagai kendala geometri yang benar-benar memengaruhi solusi, bukan sekadar metadata hasil.
- Urutan lapisan opt-in saat ini memetakan konfigurasi tampak depan/samping/belakang; kasus anggota tubuh saling menyilang perlu fixture dan kebijakan khusus.
- Belum ada bukti regresi pixel/frame-by-frame bahwa seluruh frame legacy identik.
- Belum ada bukti visual yang disetujui pemilik.

## Validasi
- Menunggu workflow GitHub Actions untuk commit perubahan terakhir.
- Tidak ada PR merge; PR #123 tetap draf.

## Referensi
- Unity 2D IK: https://github.com/Unity-Technologies/2d-animation-samples/blob/master/Documentation/2DIK.md
- Rigby2D runtime: https://rigby2d.com/docs/runtime-spec.html
- Rigby2D constraints: https://rigby2d.com/docs/constraints.html
- UCSD Skeletons: https://cseweb.ucsd.edu/classes/wi19/cse169-a/readings/2-Skeleton.html
