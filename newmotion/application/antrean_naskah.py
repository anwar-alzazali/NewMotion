"""Entry point kompatibel untuk orkestrasi antrean naskah.

Implementasi status, validasi/penulisan, revisi, dan Telegram dimiliki modul
terpisah. Nama lama tetap diekspor agar bot, workflow, dan tes yang ada tetap kompatibel.
"""
from __future__ import annotations

import copy
import json
import os
import sys
from pathlib import Path

from newmotion.application import penulis_naskah as _penulis_naskah
from newmotion.application import revisi_naskah as _revisi_naskah
from newmotion.application.status_antrean import (
    AKAR,
    ANTREAN,
    IKON,
    TAHAP,
    _sekarang,
    atur,
    kartu,
    status_baru,
    tulis_berkas_antrean,
)
from newmotion.application.telegram_antrean import (
    perbarui_kartu,
    teks_tinjauan,
    tombol_kartu,
    tg,
)
from newmotion.application.validasi_naskah import (
    DASAR_SUASANA,
    KITAB,
    SUASANA,
    SUASANA_AKHIRAT,
    SUASANA_DUNIA,
    _ARAB,
    _JENIS,
    _RUJUKAN,
    _polos,
    _rapikan_dialog,
    _rapikan_suasana,
    _sakral,
    kebijakan_naskah,
    narasi_utuh,
    normalisasi,
    paragraf,
    ringkasan_uji_cerita,
    validasi,
    validasi_peta_tempel,
    validasi_uji_cerita,
)

__all__ = [
    "AKAR", "ANTREAN", "IKON", "TAHAP", "_sekarang", "atur", "kartu",
    "status_baru", "tulis_berkas_antrean", "perbarui_kartu", "teks_tinjauan",
    "tombol_kartu", "tg", "DASAR_SUASANA", "KITAB", "SUASANA",
    "SUASANA_AKHIRAT", "SUASANA_DUNIA", "_ARAB", "_JENIS", "_RUJUKAN",
    "_polos", "_rapikan_dialog", "_rapikan_suasana", "_sakral",
    "kebijakan_naskah", "narasi_utuh", "normalisasi", "paragraf",
    "ringkasan_uji_cerita", "validasi", "validasi_peta_tempel",
    "validasi_uji_cerita", "_PATH_SKILL", "buat_naskah", "simpan_revisi",
    "simpan_contoh_disetujui", "proses", "_tulis",
]

# Alias kompatibilitas; tetap dapat diinjeksi tes lama melalui modul entry point.
_PATH_SKILL = _penulis_naskah._PATH_SKILL


def buat_naskah(mode, masukan, naskah_lama=None, *, tanya=None):
    return _penulis_naskah.buat_naskah(
        mode, masukan, naskah_lama, tanya=tanya, jalur_skill=_PATH_SKILL
    )


def simpan_revisi(d: Path, catatan: str, sebelum: dict, sesudah: dict) -> dict:
    return _revisi_naskah.simpan_revisi(d, catatan, sebelum, sesudah, akar=AKAR)


def simpan_contoh_disetujui(d: Path, naskah: dict, status: dict) -> None:
    return _revisi_naskah.simpan_contoh_disetujui(d, naskah, status, akar=AKAR)


def proses(id_: str, mode: str, *, folder: Path = ANTREAN, tanya=None, quran=None, kirim_tg: bool = True) -> dict:
    d = folder / id_
    st = json.loads((d / "status.json").read_text(encoding="utf-8"))
    if mode == "revisi" and not (d / "naskah.json").exists():
        # Naskah pertama gagal tersusun: catatan revisi digabung ke ide awal lalu disusun ulang dari nol.
        mode = "ide"
        masukan = (d / "masukan.txt").read_text(encoding="utf-8") + "\nCatatan pemilik: " + (d / "catatan.txt").read_text(encoding="utf-8")
    else:
        masukan = (d / ("catatan.txt" if mode == "revisi" else "masukan.txt")).read_text(encoding="utf-8")
    lama = json.loads((d / "naskah.json").read_text(encoding="utf-8")) if mode == "revisi" else None
    sebelum_revisi = copy.deepcopy(lama) if mode == "revisi" else None
    atur(st, "diterima", "jalan", "naskah sedang disusun AI" if mode != "tempel" else "naskah sedang dirapikan")
    for k in ("dalil", "tinjau"):
        atur(st, k, "belum")
    _tulis(d, st, None, kirim_tg)
    try:
        metadata = kebijakan_naskah(st, lama)
        n, hasil_ai = buat_naskah(mode, masukan, lama, tanya=tanya)
        n = normalisasi(n)
        n["genre"] = metadata["genre"]
        n["konteks_konten"] = metadata["konteks_konten"]
        galat = validasi(n)
        if mode in ("ide", "revisi"):
            galat += validasi_uji_cerita(n)
        if mode == "tempel" and not galat:
            galat = narasi_utuh(n, masukan)
    except Exception as e:  # noqa: BLE001 - pesan untuk pemilik
        atur(st, "diterima", "gagal", f"gagal menyusun naskah: {str(e)[:150]}")
        _tulis(d, st, None, kirim_tg)
        return st
    st["judul"] = n.get("judul") or st.get("judul")
    token = hasil_ai.token_masuk + hasil_ai.token_keluar
    st["token_ai"] = st.get("token_ai", 0) + token
    st["biaya_ai_usd"] = round(st.get("biaya_ai_usd", 0.0) + hasil_ai.biaya_usd, 6)
    # Harga Gemini belum dipatok di config; jangan menyajikan nol sebagai biaya aktual.
    biaya_status = (
        "belum_terverifikasi"
        if hasil_ai.penyedia == "google" and hasil_ai.biaya_usd == 0
        else "tercatat"
    )
    st["biaya_ai_status"] = biaya_status
    st["naskah_ai"] = {"tahap": "rapikan" if mode == "tempel" else "naskah",
        "model": hasil_ai.model, "penyedia": hasil_ai.penyedia,
        "token_masuk": hasil_ai.token_masuk, "token_keluar": hasil_ai.token_keluar,
        "biaya_usd": hasil_ai.biaya_usd, "biaya_status": biaya_status,
        "percobaan": hasil_ai.percobaan}
    if isinstance(n.get("uji_cerita"), dict):
        st["uji_cerita_ringkas"] = ringkasan_uji_cerita(n["uji_cerita"])
    if galat:
        atur(st, "diterima", "gagal", "; ".join(galat)[:300])
        _tulis(d, st, n, kirim_tg)
        return st
    atur(st, "diterima", "selesai", f"{len(n['beat'])} beat, {len(n.get('dalil', []))} dalil · {hasil_ai.model}")
    atur(st, "dalil", "jalan")
    _tulis(d, st, n, kirim_tg)
    from newmotion.paket_genre.kisah_islami.dalil.verifikasi import verifikasi
    n, laporan = verifikasi(n, quran=quran)
    if mode == "revisi" and sebelum_revisi is not None:
        simpan_revisi(d, masukan, sebelum_revisi, n)
        st["jumlah_revisi_terarsip"] = st.get("jumlah_revisi_terarsip", 0) + 1

    # Pemeriksa independen hanya dijalankan pada jalur produksi; seam tanya dipakai tes tanpa biaya.
    if tanya is None:
        from newmotion.application import pemeriksa_naskah
        temuan, meta_periksa = pemeriksa_naskah.periksa(n)
        token_periksa = meta_periksa.token_masuk + meta_periksa.token_keluar
        st["token_ai"] = st.get("token_ai", 0) + token_periksa
        st["biaya_ai_usd"] = round(st.get("biaya_ai_usd", 0.0) + meta_periksa.biaya_usd, 6)
        st["pemeriksaan_naskah_ai"] = {
            "tahap": "periksa_naskah", "model": meta_periksa.model, "penyedia": meta_periksa.penyedia,
            "token_masuk": meta_periksa.token_masuk, "token_keluar": meta_periksa.token_keluar,
            "biaya_usd": meta_periksa.biaya_usd, "percobaan": meta_periksa.percobaan,
        }
        usulan_terverifikasi = []
        usulan = temuan.get("usulan_dalil", [])
        if usulan:
            calon, _ = verifikasi({"dalil": usulan}, quran=quran)
            usulan_terverifikasi = [
                d for d in calon.get("dalil", [])
                if d.get("status") == "terverifikasi"
                and d.get("diverifikasi_oleh")
                and (d.get("derajat", "sahih") in ("sahih", "hasan"))
            ]
        temuan_awal = copy.deepcopy(temuan.get("temuan", []))
        berat = [x for x in temuan_awal if x.get("tingkat") == "berat"]
        perbaikan_dilakukan = False
        perbaikan_gagal = False
        if berat and mode != "tempel":
            arahan = {
                "temuan_pemeriksa": temuan.get("temuan", []),
                "dalil_baru_terverifikasi": usulan_terverifikasi,
                "aturan": [
                    "Perbaiki temuan berat tanpa menambah fakta di luar teks dalil.",
                    "Gunakan dalil baru hanya jika ada di daftar dalil_baru_terverifikasi.",
                    "Jangan membuat nomor/teks/terjemah dalil baru.",
                    "Pertahankan genre, adab, dan struktur beat.",
                    "Sertakan uji_cerita lengkap.",
                ],
            }
            revisi, meta_penulis = buat_naskah(
                "revisi", "PERBAIKAN WAJIB BERDASARKAN PEMERIKSA INDEPENDEN:\n"
                + json.dumps(arahan, ensure_ascii=False), n
            )
            token_penulis = meta_penulis.token_masuk + meta_penulis.token_keluar
            st["token_ai"] += token_penulis
            st["biaya_ai_usd"] = round(st["biaya_ai_usd"] + meta_penulis.biaya_usd, 6)
            st["pemeriksaan_naskah_ai"]["percobaan_perbaikan"] = {
                "model": meta_penulis.model,
                "token_masuk": meta_penulis.token_masuk,
                "token_keluar": meta_penulis.token_keluar,
                "biaya_usd": meta_penulis.biaya_usd,
            }
            daftar_diizinkan = {d["id"]: d for d in n.get("dalil", []) if isinstance(d, dict)}
            daftar_diizinkan.update({d["id"]: d for d in usulan_terverifikasi if d.get("id")})
            revisi["dalil"] = [
                copy.deepcopy(daftar_diizinkan[d["id"]])
                for d in revisi.get("dalil", [])
                if isinstance(d, dict) and d.get("id") in daftar_diizinkan
            ]
            galat_revisi = validasi(revisi) + validasi_uji_cerita(revisi)
            if not galat_revisi:
                berubah = json.dumps(revisi, ensure_ascii=False, sort_keys=True) != json.dumps(n, ensure_ascii=False, sort_keys=True)
                if berubah:
                    perbaikan_dilakukan = True
                    n = normalisasi(revisi)
                    n, laporan = verifikasi(n, quran=quran)
                    # Verifikasi ulang setelah perbaikan memastikan dalil yang berubah tidak lolos dari cache lama.
                    temuan, meta_periksa_ulang = pemeriksa_naskah.periksa(n)
                    token_periksa_ulang = meta_periksa_ulang.token_masuk + meta_periksa_ulang.token_keluar
                    st["token_ai"] += token_periksa_ulang
                    st["biaya_ai_usd"] = round(st["biaya_ai_usd"] + meta_periksa_ulang.biaya_usd, 6)
                    st["pemeriksaan_naskah_ai"]["perbaikan"] = {
                        "pemeriksaan_ulang": {
                        "model": meta_periksa_ulang.model,
                        "token_masuk": meta_periksa_ulang.token_masuk,
                        "token_keluar": meta_periksa_ulang.token_keluar,
                        "biaya_usd": meta_periksa_ulang.biaya_usd,
                        },
                    }
            else:
                perbaikan_gagal = True
        temuan_akhir = temuan.get("temuan", [])
        st["pemeriksaan_naskah"] = {
            "temuan_awal": temuan_awal,
            "temuan_akhir": temuan_akhir,
            "perbaikan_otomatis_dicoba": bool(berat and mode != "tempel"),
            "perbaikan_otomatis_dilakukan": perbaikan_dilakukan,
            "perbaikan_otomatis_gagal": perbaikan_gagal,
        }
        kategori = ", ".join(dict.fromkeys(x.get("kategori", "") for x in temuan_awal if x.get("kategori")))
        if temuan_awal and berat and mode != "tempel":
            status_perbaikan = (
                "gagal divalidasi" if perbaikan_gagal else
                "dilakukan" if perbaikan_dilakukan else "tidak menghasilkan perubahan"
            )
            st["pemeriksaan_naskah_ringkas"] = (
                f"{len(temuan_awal)} temuan awal ({kategori}); perbaikan {status_perbaikan}; "
                f"sisa {len(temuan_akhir)}"
            )[:300]
        elif temuan_akhir:
            st["pemeriksaan_naskah_ringkas"] = (
                f"{len(temuan_akhir)} temuan ({kategori}); perlu tinjauan pemilik"
            )[:300]
        else:
            st["pemeriksaan_naskah_ringkas"] = "tidak ada temuan"
    lolos = [x for x in n.get("dalil", []) if x.get("status") == "terverifikasi" and x.get("derajat", "sahih") in ("sahih", "hasan")]
    total = len(n.get("dalil", []))
    if total and len(lolos) < total:
        atur(st, "dalil", "gagal", f"{len(lolos)}/{total} lolos; yang ⚠️ harus diganti atau dibuang")
    else:
        atur(st, "dalil", "selesai", f"{len(lolos)}/{total}" if total else "tanpa dalil")
    atur(st, "tinjau", "jalan", "menunggu Anda membaca naskah")
    st["laporan_dalil"] = laporan
    _tulis(d, st, n, kirim_tg)
    if kirim_tg:
        chat = st.get("chat") or os.environ.get("TELEGRAM_CHAT_ID", "").strip()
        for t in teks_tinjauan(n):
            tg("sendMessage", {"chat_id": chat, "text": t})
        if st.get("pesan_kartu"):  # kartu dipindah ke bawah naskah supaya tombolnya dekat dengan yang dibaca
            tg("deleteMessage", {"chat_id": chat, "message_id": st.pop("pesan_kartu")})
        perbarui_kartu(st)
        _tulis(d, st, n, False)
    return st


def _tulis(d: Path, st: dict, naskah: dict | None, kirim_tg: bool) -> None:
    if kirim_tg:
        perbarui_kartu(st)
    tulis_berkas_antrean(d, st, naskah)


if __name__ == "__main__":  # python -m newmotion.application.antrean_naskah <id> <ide|tempel|revisi>
    from newmotion.paket_genre.kisah_islami.dalil.quran import QuranBertingkat, QuranComPublik, QuranFoundation
    q = QuranBertingkat(QuranFoundation() if os.environ.get("QURAN_FOUNDATION_CLIENT_ID") else None, QuranComPublik())
    hasil = proses(sys.argv[1], sys.argv[2], quran=q)
    print(kartu(hasil))
    print("penyedia AI:", (hasil.get("naskah_ai") or {}).get("penyedia", "-"))
    sys.exit(1 if "gagal" in hasil["tahap"]["diterima"] else 0)
