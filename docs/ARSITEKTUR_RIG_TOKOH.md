# Arsitektur runtime rig karakter

Status: 26C selesai dan bukti visual penutupan disetujui pemilik; 26D sedang dikerjakan pada PR #149.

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

Runtime rig dihubungkan ke solver kait, geometri lengan, dan urutan lapisan opt-in. Hierarki transformasi menyediakan titik pangkal/ujung ruas beserta label bagian/lapisan. Renderer pose memakai metadata `rigOptIn` untuk memilih komposisi badan satu atau dua ruas, geometri kaki/sepatu opt-in, serta pemisahan kaki dari transformasi miring badan. Tanpa opt-in, komposisi lama (`gLama`) tetap dipilih.

Bukti visual sebelumnya menunjukkan sepatu profil terpotong oleh batas bawah clip tokoh. `clipPath` panggung berakhir pada koordinat lokal `y = -potong` (umumnya `y = 0`); geometri sepatu profil sebelumnya mencapai sekitar 14 px di bawah ujung kaki, sementara ujung kaki pada pose berdiri dirapatkan ke `y = 0`. Karena itu bagian bawah sepatu berada di luar clip. Jalur bawaan tidak boleh dilonggarkan: koreksi geometri kaki/sepatu dan batas pengukuran hanya aktif pada `rigOptIn`.

Lembar bukti penutupan 26C sekarang memuat depan, profil kanan, profil kiri dan satu baris pembanding badan satu ruas/dua ruas. Alat uji mengukur batas bawah sepatu dari koordinat ujung kaki; render opt-in gagal bila batas terukur melewati `y = 0`. Hasil PNG dan PNG kecil tetap harus diperiksa pemilik; status persetujuannya dicatat terpisah di `STATUS_PERAPIAN.md` dan log sesi.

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

Adapter titik anggota `titikAnggota(peta, jenis, sisi)` menyusun tiga titik (pangkal, sendi, ujung) dari tiga ruas berurutan. Sambungan ujung ruas pertama ke pangkal ruas kedua, dan ujung ruas kedua ke pangkal ruas ketiga, wajib berjarak paling jauh 0,01 satuan. Data yang tidak lengkap atau sambungan terputus ditolak.

Pada `cerita_panggung.js`, data `boneka.rig_data` (atau `boneka.rigData`) diteruskan sebagai `rigData`. Hanya bila `rig_opt_in`/`rigOptIn` bernilai benar dan data rig disediakan, `cerita_pose.js` memakai titik rig untuk pangkal-bahu, siku, pergelangan tangan serta pangkal-pinggul, lutut, pergelangan kaki. Titik rig berada pada koordinat lokal tokoh sebelum transformasi badan `T`; data harus disiapkan sesuai arah pandang yang sedang dirender.

Integrasi ini belum mengganti bentuk siluet badan dengan ruas badan, belum mengorientasikan bentuk sepatu menurut ruas kaki, dan belum membuktikan fixture depan/profil kiri/profil kanan. Jika `rigData` tidak diberikan, koordinat lama tetap menjadi sumber titik. Karena itu pemakaian rig belum dinyatakan selesai.


## Anchor universal dan IK — Tugas 26D

Metadata anchor aset bersifat opsional dan disimpan pada objek scene melalui `anchor_data`. Setiap anchor memiliki ID unik, posisi lokal 2D, orientasi, tag, daftar kompatibilitas, peran, dan aturan koneksi (peran tujuan, ambang jarak, serta ambang selisih orientasi). Peran universal yang dikenali adapter kait adalah:

- `dudukan`: target panggul tokoh.
- `tepi_depan`: acuan tepi depan aset.
- `pijakan`: target telapak kaki.
- `pegangan`: target tangan.
- `bidang_dorong`: bidang kontak tangan untuk dorongan.

Transformasi anchor memakai urutan transformasi aset SVG yang sama: skala lokal, pencerminan bila dinyatakan, rotasi terhadap poros aset, lalu translasi dunia. Resolver tidak menyimpan koordinat khusus adegan; ia memilih anchor berdasarkan peran dan memetakan titik hasil ke adapter kait. Metadata yang tidak sah, tidak kompatibel, atau tidak memiliki aturan koneksi wajib gagal-tertutup.

Implementasi domain berada di `newmotion/domain/anchor.py`; runtime geometri dan resolver koneksi berada di `newmotion/renderer/tokoh/cerita_rig.js`; adapter metadata aset berada di `newmotion/renderer/komposisi/cerita_kait.js`. `cerita_panggung.js` menempatkan panggul tepat pada anchor dudukan universal. Objek tanpa `anchor_data` tetap memakai resolver legacy agar spek lama tidak berubah; konstanta legacy bukan sumber untuk aset baru yang memakai anchor universal.

Solver IK mempertahankan panjang ruas dan batas sudut. Hasil solver melaporkan `terjangkau`, residual/jarak, dan `peringatan` berkode `target_tidak_terjangkau` dengan jarak target serta ambang jangkauan. API kompatibilitas `ik2()` tetap mengembalikan pasangan titik lama.

Tugas 26D selesai secara teknis pada PR #149; ketiga workflow CI pada HEAD validasi lulus. Aset produksi belum dimigrasikan massal dan tetap opt-in melalui metadata.
