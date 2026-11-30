# Log kerja — penyatuan kontrak runtime rig 26C

Tanggal: 2026-11-30  
Cabang: `tugas-26c-rig-karakter`  
PR: #123 (tetap draf)

## Temuan yang ditangani

1. Dua tes integrasi masih mewajibkan fungsi `ik2` berada di `cerita_kait.js`. Itu bertentangan dengan pemindahan solver ke `cerita_rig.js`; tes diperbarui untuk memeriksa injeksi solver bersama dan memastikan tidak ada salinan lokal.
2. Solver IK sebelumnya hanya membatasi nilai sudut yang dilaporkan. Titik siku dan ujung tetap memakai sudut tak terbatas, sehingga hasil geometri tidak mematuhi batas sendi.
3. Domain Python menghitung ulang transformasi dunia dan urutan lapisan yang juga dimiliki runtime JavaScript. Perhitungan ganda ini dihapus dari domain Python; Python tetap memegang struktur data dan validasi kontrak, sedangkan algoritma geometri hanya berada di runtime renderer.

## Perubahan

- Tes lama diselaraskan dengan kepemilikan solver di `cerita_rig.js`.
- Batas sudut atas dan bawah sekarang diterapkan sebelum geometri dihitung ulang.
- Titik siku dan ujung dihitung dari sudut yang sudah dibatasi; residual diukur terhadap target sebenarnya dan menentukan status keterjangkauan.
- Ditambahkan tes runtime Node.js untuk membuktikan bahwa batas sendi mengubah geometri, panjang kedua ruas tetap, dan residual/status mencerminkan hasil aktual.
- Dihapus duplikasi algoritma transformasi dunia dan pengurutan lapisan dari `newmotion/domain/rig_tokoh.py`.
- Dokumentasi arsitektur diperbarui.

## Verifikasi

- Commit sebelumnya `9195ddd`: tes pembuat karakter dan kontrak pengarahan JSON lulus; runtime dibatalkan oleh workflow yang lebih baru.
- Perubahan berikutnya memicu ulang CI. Hasil akhir untuk seluruh commit setelah perubahan solver dan tes runtime masih harus diperiksa.
- Belum ada klaim lulus visual. Hierarki badan, bahu, pinggul, kaki, dan sepatu belum sepenuhnya menjadi node aktif renderer.

## Batas dan langkah berikutnya

1. Periksa seluruh workflow pada HEAD terbaru.
2. Sambungkan evaluasi hierarki ke titik pangkal badan, bahu, pinggul, paha, betis, dan kaki secara generik.
3. Tambahkan fixture lintas pose, sudut pandang, dan rangkaian gerak; jangan mengunci pengujian pada satu adegan.
4. Bandingkan hasil render baru dengan baseline legacy sebelum mengaktifkan rig secara default.
5. PR tetap draf sampai pengujian visual disetujui pemilik.
