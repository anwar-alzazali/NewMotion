# Tugas 26G — Audit awal integrasi karakter–benda

Tanggal: 2 Desember 2026
Status: **DIKERJAKAN; implementasi belum dinyatakan lulus**
Branch: `tugas-26g-integrasi-karakter-benda`
Base: `39877d494cf7780372101580c1ef4489f1cae23a` (merge 26F)
HEAD sebelum catatan: `5f06c550c6ed6f6d2e806a08cad7580d4e09c70f`

## Cakupan yang dikunci pemilik

1. Karakter duduk di jok motor dan memegang setang motor.
2. Karakter duduk di kursi/sofa.
3. Karakter mendorong mobil dari diam hingga bergerak; tidak ada karakter duduk di dalam mobil.

Tidak ada kelompok keempat. Tidak ada duduk di jok mobil atau memegang setir mobil.

## Audit jalur yang tersedia

- `cerita_kait.js` menyediakan resolver metadata aset `anchor_data/anchors`, dengan peran `dudukan`, `pijakan`, `pegangan`, dan `bidang_dorong`. Jalur duduk saat ini mensyaratkan anchor `dudukan`.
- `cerita_pose.js` sudah memiliki pose `mengendarai_motor`; tidak perlu menambah katalog pose untuk memulai kelompok motor.
- Jalur duduk samping memetakan dua tangan ke dua `pegangan` dan dua kaki ke dua `pijakan`; `kait_galat` sudah dapat mencatat selisih endpoint anggota terhadap kait.
- Jalur target-anchor `RIG.target_anchor` di `cerita_panggung.js` hanya menyelesaikan satu target tangan (lengan kanan / `sg > 0`) per pose. Resolver `kaitDuniaAset` mengembalikan `bidang_dorong` sebagai data terpisah, tetapi tidak menghubungkannya menjadi dua target tangan berdiri.
- Karena itu, dukungan saat ini belum membuktikan kelompok dorong mobil sesuai syarat kedua tangan tetap menempel pada anchor dorong. Menambah multi-target IK atau mengubah kontrak anchor universal akan melanggar batas 26G; kekurangan ini harus menjadi pekerjaan anchor universal terpisah jika tidak ada jalur yang sudah tersedia yang dapat memenuhinya.

## Tes/bukti yang sudah ada dan batasnya

- `tests/test_renderer_target_anchor_integration.py` membuktikan satu tangan mencapai satu anchor pada satu waktu (0,8 detik), toleransi 1 px. Ini bukan bukti dua tangan atau lintasan multiwaktu.
- `tests/test_renderer_anchor_runtime.py` menguji transformasi/resolver dan kontrak metadata, bukan render tiga kelompok.
- `tests/test_anchor_universal.py` memastikan fixture memuat lima peran anchor, tetapi bukan bukti integrasi karakter–benda.
- Belum ada tes 26G yang menjalankan render kelompok motor, kursi/sofa, dan dorong mobil; belum ada render evidence 26G.
- Belum ada pembanding 396 frame atau lembar tokoh untuk perubahan 26G karena belum ada perubahan renderer/fixture yang diuji.

## Perubahan pada catatan ini

- Diselaraskan bagian 26G di `docs/TUGAS_GPT.md` dengan klarifikasi pemilik: motor/setang, kursi/sofa, dorong mobil tanpa pengemudi di dalam mobil.
- Belum ada perubahan renderer, rig, pose, baseline, atau workflow.
- Belum ada klaim tes lulus dan belum ada PR.

## Langkah berikutnya

1. Buat tes render terukur terpisah untuk kelompok motor dan kursi/sofa, memanfaatkan anchor yang sudah ada.
2. Audit apakah kelompok dorong mobil dapat diuji dengan kemampuan yang sudah ada tanpa mengubah jalur universal. Jika tidak, dokumentasikan sebagai blocker 26G dan susun spesifikasi tugas anchor universal terpisah; jangan menurunkan kriteria dua tangan.
3. Setelah perubahan kode/fixture selesai, jalankan workflow runtime dan tunggu selesai sebelum commit/push berikutnya. Jika merah, ambil kegagalan pertama sebelum menyunting.
