"""Penyusunan naskah melalui LLM bersama dengan validator injeksi."""
from __future__ import annotations

import json
from pathlib import Path

from newmotion.application.status_antrean import AKAR
from newmotion.application.validasi_naskah import (
    _RUJUKAN,
    paragraf,
    validasi,
    validasi_peta_tempel,
    validasi_uji_cerita,
)

_PATH_SKILL = AKAR / "newmotion" / "paket_genre" / "kisah_islami" / "skill" / "naskah.md"


def buat_naskah(mode, masukan, naskah_lama=None, *, tanya=None, jalur_skill: Path | None = None):
    """Jalur produksi memakai llm.panggil; tanya hanya seam injeksi unit test."""
    from newmotion.infrastructure import llm

    jalur_skill = jalur_skill or _PATH_SKILL
    if not jalur_skill.is_file():
        raise RuntimeError("Skill penulisan naskah tidak ditemukan")
    skill = jalur_skill.read_text(encoding="utf-8").strip()
    from newmotion.application import pelajaran_naskah
    pedoman = pelajaran_naskah.pedoman_disetujui()
    if pedoman:
        skill += "\n\n## Pertimbangan tambahan yang disetujui pemilik (bukan aturan wajib)\n" + pedoman
    if mode == "ide":
        contoh = pelajaran_naskah.pilih_contoh(masukan)
        if contoh:
            skill += "\n\n## Contoh naskah final yang disetujui dan mirip topik\n"
            skill += json.dumps([{"judul": x.get("judul"), "inti": x.get("inti"), "naskah": x.get("naskah")} for x in contoh], ensure_ascii=False)
    if mode == "tempel":
        judul, par = paragraf(masukan)
        isi = "Naskah bernomor:\n" + "\n".join(f"[{i}] {p}" for i, p in enumerate(par, 1))
        isi += "\nRujukan asli pemilik:\n" + "\n".join(m.group(0) for m in _RUJUKAN.finditer(masukan))
        sistem = skill + "\nMODE TEMPEL: petakan paragraf; jangan mengubah satu kata pun narasi. Jangan menambah dalil. JSON: {judul, inti, dalil, beat:[{paragraf:[1], dalil:[], suasana, kata_kunci:[], peran:[], dialog:[]}]}"
        tahap = "rapikan"

        def pemeriksa(data):
            galat = validasi_peta_tempel(data, len(par), [m.group(0) for m in _RUJUKAN.finditer(masukan)])
            if galat:
                return galat
            beat_uji = []
            for b in data["beat"]:
                narasi = " ".join(par[i - 1] for i in b["paragraf"] if i <= len(par))
                beat_uji.append({
                    "narasi": narasi, "dalil": b.get("dalil", []),
                    "kata_kunci": b.get("kata_kunci", []), "peran": b.get("peran", []),
                    "dialog": b.get("dialog", []), "suasana": b.get("suasana"),
                })
            sementara = {"judul": data["judul"], "inti": data["inti"],
                         "dalil": data.get("dalil", []), "beat": beat_uji}
            return validasi(sementara)
    elif mode == "ide":
        isi = "Ide pemilik:\n" + masukan
        sistem = skill + "\nMODE IDE: tulis cerita utuh. Sertakan uji_cerita dengan kalimat_inti, fakta_terkuat_detik_0, jawaban_hook, momen_emosi_kejutan, alasan_interaksi, kalimat_dibuang (daftar). Keluarkan JSON naskah."
        tahap = "naskah"
        def pemeriksa(d):
            return validasi(d) + validasi_uji_cerita(d)
    elif mode == "revisi":
        isi = f"NASKAH SAAT INI:\n{json.dumps(naskah_lama, ensure_ascii=False)}\nCATATAN PEMILIK:\n{masukan}"
        sistem = skill + "\nMODE REVISI: ubah hanya bagian yang diminta pemilik; bagian lain kata demi kata. Sertakan uji_cerita lengkap. Keluarkan JSON naskah."
        tahap = "naskah"
        def pemeriksa(d):
            return validasi(d) + validasi_uji_cerita(d)
    else:
        raise ValueError(f"mode tidak dikenal: {mode}")

    if tanya is None:
        hasil_ai = llm.panggil(tahap, sistem, isi, json=True, validasi=pemeriksa,
                               maks_token=8000, ulang_validasi=1)
        data = hasil_ai.data
    else:
        teks, token = tanya(sistem, isi)
        data = llm.baca_json(teks)
        galat = pemeriksa(data)
        if galat:
            raise ValueError("keluaran ditolak validator: " + "; ".join(galat[:8]))
        hasil_ai = llm.Jawaban(teks, "uji", "palsu", token_masuk=token)

    if mode != "tempel":
        return data, hasil_ai

    dipakai, terurut = set(), []
    for b in data["beat"]:
        nomor = [x for x in b.get("paragraf", []) if isinstance(x, int) and not isinstance(x, bool)
                 and 1 <= x <= len(par) and x not in dipakai]
        if not nomor:
            continue
        dipakai.update(nomor)
        terurut.append((min(nomor), {"narasi": " ".join(par[x - 1] for x in nomor),
            "dalil": b.get("dalil", []), "suasana": b.get("suasana"),
            "kata_kunci": b.get("kata_kunci", []), "peran": b.get("peran", []),
            "dialog": b.get("dialog", [])}))
    for i, p in enumerate(par, 1):
        if i not in dipakai:
            terurut.append((i, {"narasi": p, "dalil": [], "kata_kunci": [], "peran": [], "dialog": []}))
    beat = [b for _, b in sorted(terurut, key=lambda x: x[0])]
    for b in beat:
        if not b.get("suasana"):
            b.pop("suasana", None)
    return {"judul": judul or data.get("judul") or (par[0][:60] if par else "Naskah"),
            "inti": data.get("inti", ""), "dalil": data.get("dalil", []), "beat": beat}, hasil_ai
