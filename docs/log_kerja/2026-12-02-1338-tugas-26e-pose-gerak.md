# Tugas 26E — Pose dan gerak berbasis rig/anchor

Tanggal: 2 Desember 2026  
Status: **MACET — bukti kelulusan belum lengkap**  
Branch: `tugas-26e-pose-gerak-rig-anchor`  
HEAD: `8fe22bd150ea660ed1b98d8eb9f12123d82a7743`  
CI runtime: [46817802075](https://github.com/anwar-alzazali/NewMotion/actions/runs/46817802075) — **success**

## Cakupan yang dikerjakan
- Jadwal pose/gerak tervalidasi: waktu finite dan tidak negatif, tidak duplikat, tidak melewati durasi shot; entri bertipe memvalidasi aksi, arah pandang, arah hadap, dan target anchor.
- Katalog pose/gerak tetap dibaca dari satu sumber kanonis renderer; tidak dibuat katalog kedua.
- Entri string lama tetap diterima.
- Transisi pose menginterpolasi nilai numerik dan mempertahankan pergantian properti diskrit pada titik tengah. Perbaikan toleransi numerik batas tengah ada pada commit `8fe22bd`.
- Arah pandang dan hadap diteruskan ke renderer panggung.
- Jalur target anchor lintas-aset mengambil posisi anchor dunia dan meneruskannya ke target tangan/IK.

## Bukti uji aktual
- Workflow runtime pada HEAD di atas sukses.
- CI menjalankan 640 pengujian Python; seluruhnya lulus setelah perbaikan batas tengah.
- Sintaks Python/JavaScript dan Ruff lulus.
- Uji runtime anchor menguji transformasi anchor, validasi peran/kompatibilitas, koneksi, serta diagnostik target IK tak terjangkau.
- Uji transisi pose menguji interpolasi sudut/pandang dan pergantian hadap di sekitar titik tengah.

## Hal yang belum dapat dinyatakan lulus
1. **Kesamaan frame Tugas 10 belum terbukti.** `docs/FRAME_ACUAN.md` dan manifest menyatakan 774 kasus masih kandidat dan belum menjadi baseline PNG yang disetujui. Uji `tests/test_frame_acuan.py` memeriksa cakupan/inventaris; ia bukan pembanding piksel terhadap baseline yang disahkan. Karena itu tidak ada dasar untuk menyatakan frame identik.
2. **IK lintas-aset belum memiliki uji integrasi render yang membuktikan tangan mencapai anchor target.** Kode jalurnya ada, tetapi pengujian runtime yang tersedia memeriksa resolver/transformasi dan solver secara terpisah; tidak membuktikan alur target_anchor lengkap pada satu adegan.

## Keputusan
Tidak membuat PR dan tidak mengubah status menjadi SELESAI. Tidak memperluas pekerjaan ke wajah, katalog kedua, atau 26F/26G. Status MACET dipakai karena dua kriteria penerimaan belum memiliki bukti yang sah; lanjut hanya setelah baseline Tugas 10 yang disetujui tersedia dan uji integrasi IK lintas-aset dapat dijalankan.

## Berkas/komit yang berubah
- `newmotion/renderer/tokoh/karakter/gerak.py`
- `newmotion/renderer/tokoh/karakter/integrasi.py`
- `newmotion/renderer/tokoh/karakter/test_karakter.py`
- `newmotion/renderer/tokoh/cerita_pose.js`
- `newmotion/renderer/komposisi/cerita_kait.js`
- `newmotion/renderer/komposisi/cerita_panggung.js`
- `tests/test_renderer_pose_runtime.py`
- `docs/STATUS_PERAPIAN.md`

Tidak ada PR. Tidak ada merge. Tidak ada perubahan pada baseline gambar.
