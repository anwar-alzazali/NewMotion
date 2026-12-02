# Log kerja — Tugas 26D anchor universal dan IK

Tanggal: 2 Desember 2026, 08:49 WIB
Repo: `anwar-alzazali/NewMotion`
Branch: `tugas-26d-anchor-universal-ik`
PR: [#149](https://github.com/anwar-alzazali/NewMotion/pull/149), DRAF ke `gpt/integrasi`
HEAD dokumentasi terakhir: `1260581f0674d4277c81e351788f3939e2b03780`
HEAD kode yang sedang divalidasi: `363c8b5c67cb0639c7d484ccfdb187461844849d`

## Dasar dan lingkup

- Membaca `docs/TUGAS_GPT.md` sampai selesai, `docs/STATUS_PERAPIAN.md`, log penutupan MR-07E, log audit rujukan papan/skill, dan riwayat 26C.
- Branch 26D lama ternyata hanya berisi satu commit penanda mulai tugas, berbasis 24 commit di belakang `gpt/integrasi`. Tidak ada implementasi 26D atau PR terkait di branch itu.
- Branch tugas diselaraskan ke HEAD `gpt/integrasi` setelah pemeriksaan membuktikan satu-satunya perubahan branch lama adalah status DIKERJAKAN. Status 26D tetap DIKERJAKAN dan tidak mengubah status tugas lain.
- Lingkup tetap: anchor universal lintas aset, transformasi lokal/dunia, koneksi dan kompatibilitas, serta diagnostik target IK tak terjangkau. Tidak mengubah penjaga, geometri rig/pose, aset produksi, angka resolver legacy, atau memulai 26E–26G.

## Implementasi

1. `newmotion/domain/anchor.py`
   - Menambah kontrak `Anchor`, `AturanKoneksi`, `TransformasiAset`, `AnchorDunia`, dan `HasilKoneksi`.
   - Validator memeriksa ID, posisi/orientasi finite, tag, kompatibilitas, ambang jarak/orientasi, serta ID duplikat.
   - Transformasi anchor menerapkan skala, cermin, rotasi terhadap poros, dan translasi.
   - Pemeriksa koneksi mengembalikan kecocokan, jarak aktual, ambang, selisih orientasi, dan alasan penolakan.

2. `newmotion/renderer/tokoh/cerita_rig.js`
   - Menambah `transformasikanAnchor()` dan `periksaKoneksiAnchor()`.
   - Memperluas hasil solver IK dengan `jarak_target`, `ambang`, dan `peringatan` berkode `target_tidak_terjangkau`; untuk target tanpa batas sendi, peringatan memuat rentang jangkauan minimum/maksimum.
   - API kompatibilitas `ik2()` tetap mengembalikan pasangan titik lama.

3. `newmotion/renderer/komposisi/cerita_kait.js` dan `cerita_panggung.js`
   - Adapter membaca `anchor_data` dari metadata objek scene.
   - Memetakan peran dudukan, tepi depan, pijakan, pegangan, dan bidang dorong tanpa koordinat khusus adegan di resolver universal.
   - Memeriksa tag kompatibilitas dan keberadaan aturan koneksi peran.
   - Panggul ditempatkan langsung pada anchor dudukan universal. Objek tanpa metadata tetap memakai jalur legacy lama.

4. Fixture dan tes
   - `tests/data/anchor_universal.json` mencakup lima peran universal dan metadata koneksi.
   - `tests/test_anchor_universal.py` menguji validasi, transformasi, kompatibilitas, jarak, dan orientasi.
   - `tests/test_renderer_anchor_runtime.py` menguji resolver JavaScript pada transformasi aset, penolakan metadata yang tidak lengkap, koneksi anchor, dan peringatan IK.

5. Dokumentasi
   - `docs/ARSITEKTUR_RIG_TOKOH.md` diperbarui untuk mencatat persetujuan visual 26C dan kontrak anchor universal 26D.

## Batas yang belum diklaim

- Fixture membuktikan kontrak dan resolver universal; belum ada migrasi massal metadata pada aset/adegan produksi. Penggunaan baru bersifat opt-in melalui `anchor_data`.
- Belum menyatakan 26D selesai sebelum seluruh tes runtime dan workflow pada HEAD PR terbaru berhasil.
- Belum mengubah angka legacy `KAIT` atau konstanta jok mobil; jalur itu tetap sebagai kompatibilitas spek lama, bukan sumber metadata universal baru.
- Tidak menyentuh 26E–26G, skinning, atau penjaga adab/dalil.

## CI yang sudah teramati pada HEAD kode `363c8b5`

- Uji adab penggambaran tokoh, run [46791211279](https://github.com/anwar-alzazali/NewMotion/actions/runs/46791211279): **success**.
- Uji pembuat karakter, run [46791211483](https://github.com/anwar-alzazali/NewMotion/actions/runs/46791211483): **success**.
- Uji runtime NewMotion PR, run [46791211418](https://github.com/anwar-alzazali/NewMotion/actions/runs/46791211418): **in progress** saat diperiksa; pemasangan paket, pemeriksaan sintaks Python/JavaScript, Ruff, pengukuran benda, dan kesetaraan bekal manual telah sukses. Langkah uji Python sedang berjalan.
- Uji runtime push duplikat, run [46791192579](https://github.com/anwar-alzazali/NewMotion/actions/runs/46791192579): **in progress** saat diperiksa.
- Setelah pembaruan dokumentasi, HEAD PR menjadi `1260581`; hasil CI pada HEAD baru harus diperiksa. Tidak menganggap hasil pada SHA sebelumnya sebagai bukti final.

## Keputusan sesi

- PR #149 tetap DRAF dan terbuka; belum digabung.
- Status Tugas 26D tetap DIKERJAKAN.
- Langkah berikutnya: periksa seluruh workflow pada HEAD terbaru. Jika runtime gagal, telusuri satu kali sesuai protokol dan hentikan bila masalah yang sama gagal dua kali dengan cara berbeda. Jika seluruh pemeriksaan lulus, verifikasi kontrak dan tutup 26D sebelum memulai 26E.
