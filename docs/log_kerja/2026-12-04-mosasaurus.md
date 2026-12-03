# Tugas komponen mosasaurus

Tanggal: 4 Desember 2026  
Branch: `tugas-komponen-mosasaurus`  
PR: #156 → `main`

## Pemeriksaan dan temuan
- Membaca `docs/TUGAS_GPT.md` dan `docs/ATURAN_KOMPONEN.md`.
- Dokumen terbaru `TUGAS_GPT.md` (3 Desember 2026) menetapkan `main`; `ATURAN_KOMPONEN.md` masih menyebut `gpt/integrasi`. Tujuan PR `main` diikuti.
- Sebelum perubahan tambahan sesi ini, branch PR #156 sudah memuat satu implementasi `mosasaurus`, tes kontrak `tests/test_renderer_mosasaurus.py`, pembaruan antrean kebutuhan, ukuran benda, dan bukti/penyesuaian yang dikerjakan pada commit sebelumnya.
- Riwayat branch menunjukkan tiga putaran penyesuaian visual/gerak sebelum sesi ini. Batas tiga putaran dipertahankan: tidak memulai penyempurnaan visual baru.
- Antrean kebutuhan sudah mencatat mosasaurus untuk `asteroid90`, beat 4, status `dibuat`; tidak dibuat entri duplikat.

## Koreksi pada sesi ini
- Audit mendeteksi cabang mosasaurus kedua yang sempat tersisip sesudah cabang `ikan`. Cabang duplikat tersebut dihapus dengan mengembalikan `cerita_benda.js` ke versi sebelum sisipan duplikat.
- Implementasi pertama yang sudah memiliki gelombang badan dari kepala ke ekor, empat sirip, rahang keyframe `terkam`, dan arah `arah` dipertahankan.
- Ditambahkan alat bukti `newmotion/renderer/objek/lembar_mosasaurus.py` untuk mengambil beberapa frame dan membandingkan ukuran besar/seperempat layar dengan acuan tokoh.
- Tidak mengubah `asteroid90.json`, naskah, benda lama, tokoh, rig, atau renderer lain.

## Penyerahan
- PR tetap terbuka untuk review; tidak di-merge sendiri.
- Status CI dan bukti visual harus diperiksa pada PR #156 sebelum dinyatakan selesai.
