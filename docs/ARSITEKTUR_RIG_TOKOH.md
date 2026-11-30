# Arsitektur runtime rig karakter

Status: implementasi awal 26C, belum disetujui pemilik.

## Tujuan

Menambah kemampuan rig untuk seluruh karakter/adegan melalui satu jalur renderer modular. Rig tidak boleh menjadi kumpulan tambalan pose atau adegan. Metadata rig bersifat opt-in; tanpa metadata, renderer tetap menggunakan komposisi legacy.

## Pembagian tanggung jawab

- `cerita_rig.js`: satu-satunya pemilik algoritma runtime untuk evaluasi transformasi induk-anak, urutan lapisan, solver dua ruas, dan geometri jalur yang melewati sendi; juga memvalidasi data tepat sebelum runtime digunakan.
- `newmotion/domain/rig_tokoh.py`: kontrak data/metadata rig dan validasi di batas Python. Modul ini tidak menghitung ulang transformasi dunia atau urutan lapisan; algoritma tersebut hanya dimiliki runtime JavaScript.
- `cerita_kait.js`: adapter titik kait dan konversi target kontak; memakai solver `ik2` dari runtime rig, tidak memiliki salinan solver.
- `cerita_pose.js`: evaluator pose/gerak yang sudah ada; memakai geometri jalur dan urutan lapisan dari runtime rig hanya pada mode opt-in.
- `cerita_panggung.js`: menyusun dependensi dan menyuntikkan runtime rig ke adapter kait dan evaluator pose.
- `pembentuk_html.py`: memuat `cerita_rig.js` sebelum `cerita_kait.js`, sehingga satu runtime dipakai oleh semua adegan.

## Kontrak transformasi

Setiap ruas mempunyai `id`, `induk`, `panjang`, `pivot`, `sudut`, batas sudut, dan lapisan. Transformasi dunia dihitung dari akar menuju anak: pivot lokal anak diputar oleh sudut dunia induk, lalu ditranslasikan oleh posisi dunia induk. Sudut dunia merupakan penjumlahan sudut lokal pada rantai induk. Setiap evaluasi ruas menghasilkan pangkal dunia, ujung dunia (panjang ruas pada sumbu lokal +X yang diputar oleh sudut dunia), sudut dunia, panjang, bagian semantik, dan lapisan. Pivot anak yang harus tersambung ke ujung induk harus menyatakan posisi lokal ujung tersebut secara eksplisit.

## IK dan geometri

Solver dua ruas menerima pangkal, target, panjang dua ruas, arah tekuk, dan batas sudut opsional. Hasilnya memuat titik siku, ujung efektif, panjang, status keterjangkauan, residual, dan sudut. Batas sudut diterapkan sebelum titik siku/ujung dihitung ulang; koordinat geometri, panjang ruas, status keterjangkauan, dan residual karena itu tetap konsisten. Fungsi kompatibilitas `ik2()` tetap mengembalikan pasangan titik yang digunakan pemanggil lama. Target yang tidak terjangkau dibatasi pada lingkaran jangkauan dan statusnya tidak dibuang oleh API solver baru.

Jalur lengan opt-in dibangun sebagai dua kurva kubik yang bertemu pada titik siku dengan garis singgung searah. Ini menghasilkan satu bentuk SVG tersambung tanpa mengubah jalur legacy.

## Urutan lapisan

Urutan lapisan ditentukan sebagai data dan diurutkan stabil. Pada tahap awal, urutan anggota tubuh disediakan oleh konfigurasi pandang depan/samping/belakang; modul rig yang melakukan pengurutan. Pengaturan lapisan yang lebih granular (misalnya anggota tubuh yang saling menyilang) perlu fixture tersendiri sebelum ditambahkan.

## Batas implementasi saat ini

Runtime rig sudah dihubungkan ke solver kait, geometri lengan, dan urutan lapisan opt-in. Hierarki transformasi sudah tersedia sebagai API runtime dan kini menyediakan titik pangkal/ujung ruas beserta label bagian/lapisan untuk adapter geometri. Namun, belum seluruh bagian tubuh (badan, bahu, pinggul, kaki, sepatu) dimigrasikan menjadi node aktif. Migrasi itu harus dilakukan dengan fixture umum dan tanpa mengubah jalur default, bukan melalui aturan khusus adegan. Karena itu 26C belum boleh ditandai selesai.

Mesh deformation/skinning tetap di luar cakupan. Evaluasi ulang hanya jika path/ruas + pivot + constraint terbukti tidak mampu menjaga kontur dan sambungan pada fixture wajib.

## Referensi desain

- Unity 2D IK: hierarki tulang, solver limb dua ruas, serta urutan solver: https://github.com/Unity-Technologies/2d-animation-samples/blob/master/Documentation/2DIK.md
- Rigby2D runtime specification: transformasi dunia dan urutan draw order: https://rigby2d.com/docs/runtime-spec.html
- Rigby2D constraints: IK dua ruas, arah tekuk, softness dan urutan kendala: https://rigby2d.com/docs/constraints.html
- University of California San Diego, Skeletons: hierarki transformasi lokal ke dunia: https://cseweb.ucsd.edu/classes/wi19/cse169-a/readings/2-Skeleton.html

Referensi digunakan sebagai prinsip arsitektur dan rumus, bukan sebagai dependensi runtime atau kode yang disalin.


## Adapter anatomi kanonis

Adapter runtime `petakanBagian(rig)` memetakan hasil transformasi dunia ke label anatomi yang tetap. Nama bagian yang diterima:

- Badan: `badan_atas`, `badan_bawah`.
- Lengan kiri/kanan: `bahu_kiri`, `siku_kiri`, `pergelangan_tangan_kiri`; `bahu_kanan`, `siku_kanan`, `pergelangan_tangan_kanan`.
- Kaki kiri/kanan: `pinggul_kiri`, `lutut_kiri`, `pergelangan_kaki_kiri`; `pinggul_kanan`, `lutut_kanan`, `pergelangan_kaki_kanan`.

Setiap label hanya boleh muncul sekali dalam satu rig. Label yang tidak dikenal dan label ganda ditolak, bukan ditebak atau digabung. Adapter mengembalikan pangkal, ujung, sudut dunia, panjang, dan lapisan untuk tiap label. Kelengkapan rangka (misalnya semua titik bahu-siku-pergelangan) tetap harus divalidasi oleh profil rig/fixture sebelum geometri tersebut dipakai oleh pose renderer.

Adapter ini adalah kontrak pemetaan saja. Ia belum mengganti koordinat tubuh di `cerita_pose.js`; pemakaian visual tetap opt-in dan belum dinyatakan selesai.
