# Pembukaan terbatas 26C — penutupan bukti visual rig opt-in

Tanggal: 2 Desember 2026  
PR: #148 — `26C: tutup bukti visual rig opt-in`  
Cabang: `tugas-26c-penutupan-bukti-rig`

## Status sesi

Belum selesai. PR terbuka ke `gpt/integrasi`. CI pada HEAD `debe1dae0604bca719fd3239e01aa662672c9fa4` gagal pada pemeriksaan kesetaraan visual baseline. Perbaikan diagnosis pertama sudah dibuat pada commit `a3646340ab707e302467892da84fa79e88050ab4`; hasil CI HEAD baru masih menunggu.

## Bukti kegagalan CI pertama

Run runtime: [46778332132](https://github.com/anwar-alzazali/NewMotion/actions/runs/46778332132). Langkah yang gagal: **Uji tokoh (lapis A harus 0 temuan) dan lembar bukti**. Uji Python sebelumnya lulus, MP4 mandiri lulus, uji kaki opt-in di luar transformasi badan miring lulus, uji bot lulus, dan laporan lapis A menyatakan tidak ada temuan.

Pemeriksaan baseline melaporkan 32 lembar pose/gerak berbeda dari acuan commit `b8e8aa5955ac430053b966b8a9375cf79bcc58b4`; contoh `lembar_pose_1.png` berbeda 5.775 piksel dan `lembar_gerak_depan_1.png` berbeda 2.170 piksel. `lembar_kait.png` identik, 0 piksel berbeda.

## Diagnosis yang terbukti

Perbandingan implementasi `beri_label()` pada `newmotion/renderer/tokoh/uji_tokoh.py` dengan `gpt/integrasi` membuktikan bahwa perubahan posisi label generik menggeser koordinat-x label baris dari `10` menjadi `20`. Fungsi ini dipakai untuk semua lembar pose dan gerak; karena itu pergeseran label mengubah piksel pada banyak lembar baseline. Koordinat-y generik tetap sama: `_sel(i, 0)[1] + 18` setara dengan `_sel(i, 0)[1]` lalu ditambah 18.

Ini penyebab yang terbukti untuk perubahan piksel pada lembar yang menggunakan label generik. Tidak ada bukti dari run ini bahwa geometri opt-in menyebabkan perbedaan lembar baseline; lembar kait yang tidak menggunakan perubahan label tersebut tetap identik.

## Perbaikan percobaan pertama

Pada commit `a3646340ab707e302467892da84fa79e88050ab4`, koordinat-x label generik dipulihkan menjadi `10`, sama dengan baseline. Posisi label rig opt-in tetap bisa diatur melalui `posisi_baris`, sedangkan perubahan label untuk lembar rig tidak lagi menggeser label lembar baseline. Tidak mengubah geometri, clipPath, solver, atau jalur render bawaan.

**Belum terbukti:** kesetaraan 0 piksel setelah perbaikan; kaki/sepatu utuh secara visual; hasil akhir tiga arah; pembanding badan satu ruas/dua ruas; serta kelulusan CI pada HEAD baru. Semua menunggu hasil run berikutnya dan pemeriksaan artefak.

## Temuan lain

- Kegagalan awal memperlihatkan bahwa perubahan kecil pada helper label bersama dapat merusak syarat kesetaraan seluruh lembar baseline. Pertahankan koordinat generik persis sama.
- Status visual tetap **menunggu persetujuan pemilik**.
- Tidak mengerjakan 26D–26G atau pekerjaan di luar pembukaan terbatas ini.


## Iterasi kedua — ujung garis kaki di atas sepatu

Pemeriksaan visual artefak run 46779892071 menemukan bahwa label, pembanding, dan sepatu depan sudah benar, tetapi garis kaki masih menjulur melewati dasar sepatu. Diagnosis kode membuktikan sumbernya: kaki digambar dengan polyline berujung bulat, sehingga batas tinta memanjang setengah lebar `stroke-width` setelah titik `F` (44–46 px pada depan; 44 px pada profil). Pengukuran lama hanya memeriksa batas geometri sepatu dan tidak mengukur tinta garis kaki.

Perbaikan terakhir ini hanya pada cabang `rigOptIn`: titik akhir polyline dipendekkan sehingga ujung bulat berakhir sekurangnya 2 px di atas dasar sepatu; geometri sepatu dan clipPath tidak diubah. Metadata render kini melaporkan batas bawah sepatu dan batas bawah tinta garis kaki. Uji numerik menolak jika salah satunya melewati garis tanah `y=0`, atau jika tinta garis kaki tidak berhenti sekurangnya 1 px di atas dasar sepatu.

Ini adalah percobaan terakhir untuk cacat tersebut. Hasil visual baru dan kesetaraan baseline 0 piksel harus diverifikasi pada CI HEAD commit ini. Jika salah satu gagal, pekerjaan dihentikan tanpa iterasi tambahan. Tidak menyentuh solver IK, anchor, jalur bawaan, atau 26D–26G.


## Iterasi ketiga — isolasi ujung polyline dari jalur bawaan

Pemeriksaan run 46782723667 mengonfirmasi Lapis A tetap 0 temuan, tetapi pemeriksaan kesetaraan baseline gagal lagi pada 33 lembar. Sumbernya lebih sempit daripada diagnosis sebelumnya: walaupun penggeseran titik (F) sudah dibatasi `rigOptIn`, ekspresi `ujungGaris` yang memendekkan polyline masih dihitung tanpa kondisi. Akibatnya jalur bawaan memakai titik akhir berbeda dari `F` dan mengubah bentuk garis kaki.

Perbaikan iterasi ketiga: kedua cabang (profil dan depan) kini memilih titik akhir secara eksplisit:
- `rigOptIn === true`: gunakan titik pendek yang memperhitungkan ujung bulat `stroke-linecap="round"`.
- selain itu: gunakan objek titik `F` secara langsung, sehingga daftar koordinat `points="${H} ${K} ${F}"` kembali sama persis dengan jalur sebelum PR.

Tidak ada perubahan geometri sepatu, clip, solver, anchor, atau pose/gerak. Uji pembanding seluruh lembar baseline terhadap `b8e8aa5955ac430053b966b8a9375cf79bcc58b4` tetap menjadi bukti runtime utama: wajib 0 piksel berbeda. Uji geometri opt-in tetap memeriksa batas tinta kaki setidaknya 1 px di atas dasar sepatu dan dasar sepatu tidak melewati `y=0`. Bukti gambar dari run baru ditandai menunggu persetujuan pemilik.

Ini satu perbaikan terakhir sesuai izin khusus iterasi ketiga. Jika CI pada HEAD baru masih gagal, hentikan tanpa iterasi keempat. PR tetap terbuka dan tidak digabung.
