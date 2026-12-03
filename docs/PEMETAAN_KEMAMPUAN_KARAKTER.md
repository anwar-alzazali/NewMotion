# Pemetaan Kemampuan Karakter Renderer — Tugas 26A

Tanggal: 30 November 2026  
Basis kode: gpt/integrasi pada HEAD e6f71c9bb630e685dbe1467e2cd8dcd52fdf3dcc.  
Basis status: Tugas 10–25 pada papan status terbaru. Dokumen ini hanya pemetaan; tidak mengubah kode, aset, fixture gambar, workflow, atau dependensi.

## Cara membaca

- Sudah ada berarti ditemukan langsung pada kode NewMotion di HEAD tersebut, bukan berarti telah memenuhi kontrak universal.
- Kurang adalah celah yang terlihat dari sumber yang dibaca; kebutuhan yang memerlukan render dinyatakan belum terverifikasi.
- Ide referensi adalah prinsip desain, bukan izin menyalin implementasi, aset, atau data gerak.
- Usul: pakai yang ada, perluas, buat baru, atau tunda.

## Matriks kemampuan

| Kemampuan | Sudah ada di NewMotion (berkas/fungsi) | Kurang | Ide referensi | Usul + alasan | Tahap 26 | Prioritas |
|---|---|---|---|---|---|---|
| Rig/hierarki tubuh | mesin-video/papan/cerita_pose.js: POSE, isiPose(), poseKini(), poseGerak(); rangka dirender melalui evaluator pose | Belum ada model rig deklaratif umum dengan node, parent, pivot, asset, dan urutan gambar tervalidasi | Video2d characters/rig.py; DragonBones armature/bone hierarchy; Pose Animator skeleton pada kurva SVG | Perluas: model rig minimal yang dievaluasi renderer vektor saat ini; jangan mengganti renderer | 26C | P1 |
| Mesh deformation/skinning | Belum ditemukan implementasi mesh deformation/skinning; renderer karakter saat ini dibangun dari path/shape vektor dan ruas yang digambar terpisah | Belum diperlukan untuk rig opt-in berbasis hierarki dan jalur vektor; kebutuhan belum dibuktikan oleh kasus 26C | Dipertimbangkan hanya bila pendekatan path/ruas + pivot/constraint tidak dapat menjaga kontur badan atau sambungan ketika deformasi kontinu yang besar, atau bila sambungan bahu/pinggul/lengan tetap tampak terputus/berkerut pada rentang pose yang diwajibkan meski geometri path diperbaiki | Tunda: bukan bagian 26C. Buat kajian terpisah dengan fixture pembuktian dan persetujuan pemilik sebelum implementasi; jangan menambah dependensi atau mengganti renderer sekarang | Setelah 26C, hanya bila bukti visual menunjukkan batas pendekatan vektor/ruas | P3 |
| Panjang ruas | cerita_kait.js: ik2(A,P,l1,l2,atas) menerima panjang ruas | Panjang belum menjadi data rig per karakter/varian dan belum terlihat tervalidasi lintas pose | Video2d CharacterRig + solver; FABRIK rantai panjang tetap | Perluas: satu sumber panjang ruas yang dapat diuji, bukan angka tersebar | 26C | P1 |
| Pivot/transformasi | cerita_kait.js: keT(), putarTitik(), tanganDunia(), targetTanganLokal() | Pivot dan anchor belum dipisahkan sebagai dua entitas eksplisit pada semua node | Video2d rig.py, model.py, DESAIN_GEOMETRI_ANCHOR_RIG.md | Perluas: koordinat lokal, pivot, matriks dunia, skala/cermin ditetapkan | 26C | P1 |
| Batas sendi/arah tekuk | ik2() memilih cabang tekuk melalui parameter atas | Tidak terlihat batas sudut sendi; atas hanya memilih sisi tekuk, bukan batas anatomi | Video2d kinematics.py; FABRIK model constraints | Buat baru sebagai metadata rig dan kendala solver agar siku/lutut tidak terlipat tak wajar | 26C–26D | P1 |
| Arah pandang | newmotion/domain/kemampuan_tokoh.py: HADAP depan/kanan/kiri; karakter/integrasi.py meneruskan arah; renderer mengenali profil/cermin | Belum terbukti pose, anchor, wajah, dan IK mempertahankan anatomi konsisten pada semua arah | Pose Animator skeleton; DragonBones hierarki tulang | Perluas: uji matriks depan/samping kiri/samping kanan; arah lain hanya bila kontrak tersedia | 26B–26C, 26F | P1 |
| Anchor karakter | cerita_kait.js: tanganDunia(), posisiTanganBawaan(), targetTanganLokal(); posisi tangan dihitung dari pose/sendi | Belum ada kumpulan anchor bernama universal per node; beberapa titik dihitung dengan rumus default | Video2d characters/anchors.py dan titik_kait.py | Perluas: anchor tubuh bernama dan dipetakan ke node/ruang lokal, bukan daftar tertutup | 26D | P0 |
| Anchor benda | cerita_kait.js: KAIT untuk motor/perahu_kecil/kursi/sofa/kasur; JOK_MOBIL dan kaitDunia() | Tabel per jenis benda dan posisi jok mobil khusus; belum ada metadata dudukan, tepi depan, pijakan, pegangan, bidang dorong universal | Video2d titik_kait.py dan assets/anchors.py | Buat baru sebagai kontrak metadata universal; resolver membaca data aset, bukan nama benda | 26D | P0 |
| Ruang koordinat anchor | kaitDunia() mengubah titik benda ke dunia; putarTitik() mengubah titik lokal | Kontrak lokal/dunia, pivot, cermin, orientasi anchor dan transformasi scene belum terpusat | Video2d assets/anchors.py dan titik_kait.py | Perluas: satu matriks transformasi untuk gambar dan anchor | 26D | P0 |
| IK dua ruas | cerita_kait.js: ik2() memakai hukum cosinus untuk satu rantai dua ruas | Jarak sasaran dipotong diam-diam ke batas; hasil hanya sendi/ujung tanpa reachable atau peringatan | Video2d kinematics.py; FABRIK forward/backward reaching | Perluas: pertahankan solver bila cukup, tambah status jangkauan dan diagnostik; evaluasi FABRIK untuk rantai lebih panjang | 26D | P0 |
| IK multi-ruas/multi-target | Tidak ditemukan solver rantai umum di modul kait yang dibaca | Solver yang ditemukan hanya dua ruas; belum ada koordinasi beberapa end-effector | FABRIK mendukung rantai lebih panjang dan target jamak | Tunda sampai kasus 26G membuktikan kebutuhan; hindari kompleksitas tanpa kasus | 26D opsional | P2 |
| Pose statis | cerita_pose.js: POSE, isiPose(); katalog kanonis Tugas 12 di karakter/katalog.py | Pose belum dipetakan ke rig dengan batas sendi/anchor sebagai kontrak tunggal | DragonBones timeline/armature; Video2d rig | Perluas: adapter pose ke rig, jangan membuat katalog kedua | 26E | P1 |
| Gerak berulang/jadwal | cerita_pose.js: poseGerak(); karakter/gerak.py: jadwal_gerak(); katalog kanonis Tugas 12 | Belum terbukti semua gerak memakai IK/anchor ketika kontak; transisi perlu diuji dengan rig | DragonBones animation timelines; FABRIK constraints | Pakai yang ada lalu perluas evaluator; pertahankan nama, jenis, dan jadwal | 26E | P1 |
| Transisi pose/gerak | cerita_pose.js: paduPose(), poseKini() | Belum ada kontrak transisi yang mengunci kontak saat benda bergerak | DragonBones timeline; FABRIK constraints | Perluas dengan pemisahan interpolasi pose dan constraint kontak; fixture wajib | 26E–26G | P1 |
| Ekspresi | cerita_wajah.js: WJ, mulutH(), gambarKepala(); karakter/integrasi.py: WAJAH_JS | Jalur profil perlu diverifikasi; pemetaan nama ekspresi tidak membuktikan gambar profil berbeda | Grimace campuran intensitas emosi; DragonBones timeline wajah | Perluas setelah 26B mengonfirmasi celah; fitur campuran opt-in dan tetap santun | 26B, 26F | P0 |
| Keringat | cerita_wajah.js memakai parameter keringat dan partikel | Perlu uji lintas arah dan jenis tokoh; belum terbukti ekspresi profil mendukung efek yang sama | Ide kendali parameter ekspresi dari Grimace | Perluas menjadi parameter terukur; jangan aktif otomatis pada adegan lama | 26F | P2 |
| Lip-sync/bentuk mulut | cerita_wajah.js: bentukKata(), susunUcap(), mulutH(); vokal/konsonan dipetakan heuristik | Belum setara visem berbasis suara; bentuk mulut profil perlu diuji | Rhubarb: bentuk A–F minimum, G–H opsional, X jeda; phonetic recognizer non-Inggris | Perluas kontrak visem/waktu; riset bahasa Indonesia tanpa memasang dependensi | 26F | P1 |
| Campuran emosi | WJ menyediakan ekspresi diskret dan beberapa parameter | Tidak ditemukan bobot campuran multi-emosi umum dengan intensitas konsisten | Grimace: campuran enam emosi dasar | Buat baru sebagai lapisan parameter opt-in di atas ekspresi diskret | 26F | P2 |
| Duduk/interaksi dudukan | kaitDunia() mengembalikan titik duduk/pijakan untuk motor, perahu, kursi, sofa, kasur, jok mobil | Dudukan, tepi depan, sudut lutut, pijakan dan kontak paha belum dibaca dari metadata universal | Video2d universal anchor; FABRIK constraints | Perluas resolver; jok mobil/kursi/sofa harus memakai kontrak sama tanpa cabang per benda | 26D, 26G | P0 |
| Pegangan setir/benda | JOK_MOBIL menghasilkan titik pegang setir untuk jok depan; KAIT.motor memiliki titik pegang | Setir dihitung dari offset tetap; belum ada orientasi/permukaan pegangan generik dan status tangan terjangkau | Video2d anchor tags/compatibility; DragonBones attachment | Perluas anchor pegangan + IK; tangan tetap terkunci selama gerak | 26D, 26G | P0 |
| Dorong kendaraan | Branch historis tugas-11-dorong-mobil-lolos-t10 memiliki dorong_mobil, kait mobil_luar, uji kontak lima waktu; bukan HEAD integrasi saat ini | Belum dibuktikan sebagai kontrak umum kanonis; aksi khusus belum membuktikan kontak tetap selama mobil bergerak | Video2d anchor universal; FABRIK constraints | Uji ulang dan integrasikan berdasarkan kontrak 26D; jangan anggap branch historis kanonis | 26G | P0 |
| Transfer skeleton/gerak | Tidak ditemukan format impor BVH atau transfer pose pada kode yang diperiksa | Belum ada kebutuhan runtime terukur untuk impor BVH | AnimatedDrawings: konsep skeleton/retarget gambar | Tunda sampai kebutuhan transfer terbukti; tidak memakai data geraknya | 26C/26E bila perlu | P2 |
| Opt-in/kompatibilitas | integrasi.py hanya menerapkan atribut yang diberikan; renderer menerima properti lama; tes referensi kisah ada | Perlu kontrak lintas tahap yang menjamin default tidak berubah | Video2d kompatibilitas model; DragonBones konfigurasi data | Pakai yang ada dan kunci dengan tes; semua fitur baru eksplisit | Semua | P0 |
| Adab/penjaga | newmotion/paket_genre/kisah_islami/penjaga_tokoh.py aktif; Tugas 25 menghapus shim setelah persetujuan | Jalur rig/pose/wajah tidak boleh menjadi jalan pintas melewati penjaga | Tidak ada referensi teknis yang menggantikan kebijakan produk | Pakai yang ada; jangan ubah; tes integrasi harus membuktikan penjaga tetap berjalan | Semua | P0 |

## Temuan wajib: wajah tampak samping

Temuan kode: cerita_wajah.js menetapkan kondisi muka = ANW && !belakang && !b.profil && gaya !== dajjal untuk jalur utama detail wajah hidup. Jalur ini mengendalikan banyak detail ekspresi seperti alis, mata, mulut dan pipi. Saat b.profil aktif, jalur itu tidak dijalankan. Renderer memiliki cabang gambar kepala/profil lain; karena itu pembacaan statis ini belum membuktikan hasil akhir untuk lelah, marah, dan netral identik.

**Status: indikasi kuat adanya celah ekspresi pada profil; klaim gambar identik belum terverifikasi secara visual.**

Verifikasi wajib 26B/26F:
1. Gunakan karakter, seed, skala, posisi, rambut/penutup kepala, pakaian, cahaya, kamera dan waktu yang sama.
2. Render wajah netral, lelah, marah untuk profil kanan dan kiri; ulangi pada tokoh laki-laki dan perempuan.
3. Simpan PNG tanpa kompresi pada ukuran sama; bandingkan hash dan peta piksel berbeda, lalu inspeksi berdampingan.
4. Catat apakah perbedaan berasal dari wajah, pose atau bagian lain.
5. Bila wajah identik/tidak terbaca, perbaiki di 26F setelah pemilik menyetujui frame acuan 26B.

## Lima prioritas pertama dan risiko

| Urutan | Prioritas | Alasan | Risiko utama | Pengendalian |
|---:|---|---|---|---|
| 1 | Anchor universal dan satu transformasi koordinat (26D setelah 26C) | Fondasi duduk, pegangan, pijakan, dorong; menghilangkan tabel nama benda | Migrasi menggeser gambar/anchor dan merusak adegan lama | Adapter opt-in, fixture delta, validasi transformasi, frame Tugas 10 identik |
| 2 | IK dengan status jangkauan dan batas sendi (26C–26D) | IK sekarang membatasi jarak tanpa melaporkan target tak terjangkau | Anggota tubuh tampak menyentuh target padahal solver gagal | Hasil solver mencatat target diminta/tercapai, jarak, reachable dan peringatan |
| 3 | Verifikasi wajah samping (26B), perbaikan terukur (26F) | Jalur ekspresi utama tidak aktif saat profil; risiko ekspresi tampak sama | Perbaikan mengubah tokoh lama atau variasi adab | Fixture terkendali, fitur opt-in, gambar diperiksa pemilik |
| 4 | Rig, panjang ruas, pivot, batas tekuk dan arah pandang (26C) | Tanpa rig, rumus titik/panjang ruas tersebar dan sulit dipakai ulang | Refaktor mengubah siluet, pose dan frame lama | Adapter di atas geometri lama, tes kontrak, baseline tidak ditimpa |
| 5 | Integrasi duduk, setir, dorong mobil (26G) | Membuktikan anchor/IK pada kasus nyata lintas benda dan waktu | Tangan lepas, kaki meluncur, paha menembus, ekspresi tak terbaca | Pengukuran multiwaktu dengan toleransi dan bukti gambar yang disetujui pemilik |

Risiko lintas tugas: dependensi baru, layanan berbayar, bypass penjaga, dan perubahan video lama. Semua dilarang; jika desain tak dapat mematuhi batas, hentikan tahap dan laporkan MACET.

## Referensi yang dibaca langsung dan lisensi

| Referensi | Bagian yang dibaca langsung | Ide yang dipakai | Lisensi/status |
|---|---|---|---|
| NewMotion HEAD gpt/integrasi | cerita_kait.js, cerita_pose.js, cerita_wajah.js, karakter/gerak.py, karakter/integrasi.py, domain/kemampuan_tokoh.py; log Tugas 18–20 dan riwayat Tugas 11 | Pertahankan modul/katalog; perluas kontrak tanpa duplikasi | Kode repo sendiri; tidak ada kode/aset yang disalin |
| Video2d tag baseline-character-system-v0.1 | kinematics.py, rig.py, characters/anchors.py, assets/anchors.py, titik_kait.py, characters/model.py, DESAIN_GEOMETRI_ANCHOR_RIG.md | reachable; anchor lokal universal; pivot berbeda dari anchor; matriks transformasi tunggal; rig tervalidasi | Lisensi kode tidak ditemukan pada pohon tag yang diperiksa: **belum diketahui**. aset_uji/LICENSE.txt menyatakan aset fixture CC0 1.0; tidak menetapkan lisensi kode. Jangan salin kode/aset |
| DragonBonesJS | README dan LICENSE | Hierarki tulang/armature dan timeline animasi | MIT |
| Pose Animator | README dan LICENSE | Kurva SVG sebagai permukaan yang digerakkan hierarki skeleton | Apache-2.0. README menyebut PoseNet/FaceMesh/TensorFlow.js; bukan usul dependensi |
| FABRIK | Halaman resmi dan ringkasan paper 2011 serta paper kendala model 2016 | Solver rantai dari posisi sendi, kendala, target jamak, dan target tak terjangkau | Publikasi akademik; bukan lisensi perangkat lunak. Hak kode pihak lain tidak diasumsikan |
| Grimace | README dan LICENSE | Campuran emosi dengan bobot/intensitas | MIT. README menyatakan contoh wajah hanya laki-laki kulit putih; aset/asumsi representasi tidak diadopsi |
| Rhubarb Lip Sync | README.adoc dan LICENSE.md | Visem A–F minimum, G–H opsional, X jeda; recognizer phonetic untuk non-Inggris | MIT untuk proyek; lisensi dependensi pihak ketiga beragam. Tidak dipasang/dijalankan |
| AnimatedDrawings | README dan LICENSE | Konsep skeleton/retarget ilustrasi | MIT; README menyatakan repo diarsipkan 9 Maret 2025. Tidak memakai BVH/data gerak/aset |

### Batas penggunaan referensi

1. Tidak ada kode, aset, gambar, model, fixture atau data gerak yang disalin.
2. Tidak ada dependensi yang ditambahkan.
3. Lisensi permisif bukan persetujuan untuk menyalin.
4. Video2d: lisensi kode belum ditemukan; hanya lisensi aset uji CC0 dibaca. FABRIK dipakai sebagai publikasi akademik, bukan paket kode.
5. Rhubarb: README menyatakan phonetic language-independent, tetapi akurasi bahasa Indonesia belum diuji; ini kandidat riset, bukan keputusan adopsi.
6. AnimatedDrawings diarsipkan; hanya konsep yang boleh dipertimbangkan bila kebutuhan transfer gerak terbukti.

## Batas bukti dan langkah berikutnya

- Pemetaan bersumber dari berkas yang dibaca langsung pada HEAD tercatat dan branch historis yang disebut; bukan hasil render atau audit visual.
- Klaim gambar ekspresi samping identik belum dibuktikan; wajib diuji pada 26B.
- Tidak ada kode, aset, dependensi atau keluaran visual diubah pada 26A.
- Pemilik meninjau prioritas/usul 26A. Jangan mulai 26B sebelum keputusan pemilik; jangan mulai implementasi 26C–26G sebelum dependensi tahapnya selesai.

## Catatan penundaan mesh deformation/skinning

Mesh deformation/skinning **tidak dikerjakan pada Tugas 26C**. Pertahankan rig vektor dan jalur opt-in. Kebutuhan baru layak dibuka sebagai kajian tersendiri bila bukti render menunjukkan bahwa pendekatan path/ruas, pivot, dan constraint tidak mampu menjaga kontur badan atau sambungan bahu/pinggul/lengan pada rentang tekukan yang diwajibkan; atau muncul kerutan/putus yang tidak dapat diperbaiki dengan geometri path. Kajian harus menyertakan fixture sebelum/sesudah, dampak ukuran/performa, kompatibilitas tampilan lama, dan persetujuan pemilik. Sampai pemicu tersebut terbukti, jangan menambah sistem skinning atau dependensi.
