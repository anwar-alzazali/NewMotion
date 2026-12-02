# Backlog NewMotion

Dokumen ini menampung seluruh pekerjaan yang belum memenuhi kriteria selesai. Isinya bukan daftar tugas aktif, bukan komitmen jadwal, dan tidak membuat nomor tugas baru. Pekerjaan hanya dimulai setelah keputusan eksplisit pemilik. Status dan bukti kode/CI harus diperiksa ulang saat item dipilih.

## Anchor Universal — geometri permukaan duduk (sisa 26G)

- **Alasan:** anchor `dudukan` saat ini hanya titik posisi dan orientasi yang dipetakan ke `tokoh.pinggul`; belum ada bidang/poligon permukaan kursi atau sofa.
- **Kesenjangan:** tes sekarang hanya mencatat kestabilan lutut. Tes tersebut tidak mengukur penetrasi paha dan belum membuktikan kegagalan ketika anchor wajib dihapus.
- **Kriteria bila dipilih:** kontrak permukaan duduk eksplisit pada data aset/anchor; tes kontak pinggul; pengukuran penetrasi paha terhadap geometri aktual; kestabilan lutut antar-frame; uji negatif ketika anchor hilang. Dilarang membuat bidang tebakan dari titik pinggul.
- **Batas:** jangan menambah cabang khusus kursi/sofa; gunakan kontrak universal.

## Anchor Universal — multi-target tangan (dorong mobil; riwayat Tugas 11)

- **Alasan:** `RIG.tanganTarget` hanya mendukung satu target tangan kanan pada satu waktu.
- **Kesenjangan:** dorong mobil memerlukan dua tangan yang masing-masing mengikuti anchor dorong selama mobil bergerak.
- **Kriteria bila dipilih:** kedua tangan mengikuti target masing-masing pada beberapa sampel waktu, galat maksimum 1 px, tanpa penetrasi tubuh; uji keadaan diam hingga bergerak.
- **Batas:** bukan bagian 26G yang ditutup; tidak membuat PR/tugas terpisah dari catatan backlog ini.

## Ekspresi, keringat, dan lip-sync (materi 26F)

- **Status:** belum selesai; tidak aktif.
- **Bukti terakhir:** log `docs/log_kerja/2026-12-02-1510-tugas-26f.md` mencatat perubahan ekspresi campuran, wajah tampak samping, visem, dan keringat, tetapi validasi CI/render matriks belum lengkap.
- **Kriteria bila dipilih:** verifikasi seluruh workflow pada HEAD terbaru; render netral/lelah/marah/sedih/takut dan campurannya pada depan serta profil kiri/kanan; laki-laki/perempuan; keringat terlihat; visem sinkron terhadap `ucap`; audio tidak berubah; tidak ada regresi baseline. Jangan mengklaim selesai berdasarkan log atau CI SHA lama.

## Gaya visual 2,5D (materi rencana lama 29–35 dan 30B)

- **Status:** rencana ditunda; belum menjadi pekerjaan aktif.
- **Keputusan desain yang sudah tercatat:** tingkat 2; tokoh 2D sebagai kartu/billboard dalam dunia 3D sederhana; SVG tetap jalur bawaan; mode 2,5D hanya opt-in eksplisit.
- **Tahapan lama yang belum dijalankan/ditutup:** uji kelayakan Three.js 0.180.0 di Chromium headless tanpa GPU (termasuk pengukuran komputer pemilik); kontrak JSON opt-in; penghubung setelah gerbang adab/dalil; prototipe adegan; pengujian kamera/blur; prototipe sawah. Spesifikasi rinci historis tetap dapat ditinjau dari riwayat Git bila pemilik mengaktifkan kembali rencana.
- **Batas:** tidak ada implementasi atau perubahan jalur produksi sampai pemilik memilih melanjutkan.

## MR-06 — pemeriksaan sisa migrasi

- **Status audit dokumen:** PR #136 sudah merged ke `gpt/integrasi`; catatan migrasi menyatakan 53 komponen `K.*` dan CSS terkait telah dipindahkan serta tiga workflow pada HEAD PR sukses.
- **Sisa pekerjaan terverifikasi:** belum ada sisa implementasi MR-06 yang dapat ditetapkan dari bukti yang tersedia. Jangan membuat pekerjaan MR-06 baru hanya karena pernah ada percakapan tentang kegagalan lama. Jika ditemukan komponen yang benar-benar belum termigrasi, catat nama komponen, lokasi sumber/tujuan, dan tes yang gagal di sini setelah audit kode aktual.

## Catatan penutupan PR

- PR #126 (prototipe neuron) ditutup tanpa merge pada 3 Desember 2026 sesuai keputusan pemilik. Tidak ada pekerjaan lanjutan otomatis.
