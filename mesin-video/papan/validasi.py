"""Validasi spek, resolusi waktu, efek kartu, dan gerbang adab/dalil."""
# Lambda merupakan bentuk warisan yang dipindahkan tanpa mengubah perilaku.
# ruff: noqa: E731
import json
import os
import sys

from papan.jalur import cari
from papan.subtitle import frasa

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def pasang_waktu(spec, dasar):
    """Bila spec punya "waktu" (berkas .waktu.json dari narasi_api.py): subtitle diisi otomatis (kalau kosong) dan
    setiap nilai waktu berupa teks "@kata" / "@kata#2" / "@kata-0.3" diganti detik awal kata itu (kemunculan ke-n, plus geser)."""
    if not spec.get("waktu"):
        return
    w = json.load(open(cari(spec["waktu"], dasar), encoding="utf-8"))
    if not spec.get("subtitle"):
        spec["subtitle"] = frasa(w.get("kata", [])) or w.get("subtitle", [])
    import re
    bersih = lambda x: re.sub(r"[^\w]", "", x.lower())
    kata = [(bersih(k["teks"]), k["t0"]) for k in w.get("kata", [])]

    def ubah(v, off=0.0):
        if isinstance(v, str) and v.startswith("@"):
            m = re.match(r"@([^#+\-]+)(?:#(\d+))?([+\-][\d.]+)?$", v)
            if not m:
                raise SystemExit(f"format waktu salah: {v}")
            cari_k, ke, geser = bersih(m.group(1)), int(m.group(2) or 1), float(m.group(3) or 0)
            hit = [t for k, t in kata if k == cari_k]
            if len(hit) < ke:
                raise SystemExit(f"kata tidak ada di narasi: {v}")
            return round(max(0, hit[ke - 1] + geser - off), 2)
        if isinstance(v, list):
            return [ubah(x, off) for x in v]
        if isinstance(v, dict):
            return {k: ubah(x, off) for k, x in v.items()}
        return v
    # adegan: waktu adegan absolut; komponen di dalamnya relatif terhadap awal adegan
    for a in spec.get("adegan", []):
        a["at"] = ubah(a.get("at", 0))
        a["isi"] = ubah(a.get("isi", []), a["at"])
    for k in ("peta", "isi", "bawah", "efek_suara", "rekaman"):
        if k in spec:
            spec[k] = ubah(spec[k])
    C = spec.get("cerita") or {}
    for sh in C.get("shot", []):  # shot: waktu absolut; isi di dalamnya (teks, kunci boneka, dll) relatif awal shot
        sh["at"] = ubah(sh.get("at", 0))
        for k in list(sh):
            if k != "at":
                sh[k] = ubah(sh[k], sh["at"])
    if "meteran" in C:
        C["meteran"] = ubah(C["meteran"])


def efek_kartu_dalil(spec):
    """(27 Nov) Kartu dalil masuk dengan efek suara gaya NGOPAI: whoosh saat kartu jatuh, stempel saat cap nomor
    menghentak (0,5 dtk), kilau tipis saat teks Arab muncul. Matikan dengan "efek_kartu": false."""
    if spec.get("efek_kartu") is False:
        return
    shot = (spec.get("cerita") or {}).get("shot") or []
    rek = spec.setdefault("rekaman", [])

    def berkas(n):
        return "../../aset/suara/%s.mp3" % n

    def ada(nama, t):
        return any(nama in str(r.get("berkas", "")) and isinstance(r.get("at"), (int, float)) and abs(r["at"] - t) < 0.4
                   for r in rek)

    for sh in shot:
        if not isinstance(sh.get("at", 0), (int, float)):
            continue
        for b in sh.get("benda") or []:
            if not isinstance(b, dict) or b.get("jenis") != "kartu_dalil" or not isinstance(b.get("at", 0), (int, float)):
                continue
            t0 = float(sh.get("at", 0)) + float(b.get("at", 0))
            if not ada("whoosh", t0):
                rek.append({"berkas": berkas("whoosh"), "at": round(max(0, t0 - 0.05), 2), "vol": 0.45})
            if b.get("no") and not ada("stempel", t0 + 0.5):
                rek.append({"berkas": berkas("stempel"), "at": round(t0 + 0.5, 2), "vol": 0.5})
            if b.get("arab"):
                ta = t0 + float(b.get("arab_at", 0.7))
                if not ada("kilau_cahaya", ta):
                    rek.append({"berkas": berkas("kilau_cahaya"), "at": round(ta, 2), "vol": 0.22})


class SpekDitolak(SystemExit):
    """Spek melanggar BATAS WAJIB (tokoh suci digambar / dalil tak terverifikasi): render dibatalkan."""


def jaga_spek(spec):
    """GERBANG sebelum render; aturan khusus dijalankan hanya oleh paket genre pemiliknya."""
    sys.path.insert(0, os.path.dirname(HERE))
    from newmotion.domain.genre import (
        ambil,
        dari_rencana,
        konteks_konten_untuk_naskah,
        memakai_kebijakan_islami,
    )

    try:
        paket = dari_rencana(spec)
        konteks_konten = konteks_konten_untuk_naskah(spec, genre=paket.nama)
        paket_kebijakan = [paket]
        if memakai_kebijakan_islami(konteks_konten) and paket.nama != "kisah_islami":
            # Genre penceritaan tetap milik paket utama; pagar Islami dipakai
            # sebagai lapisan kebijakan lintas genre, bukan paket genre baru.
            paket_kebijakan.append(ambil("kisah_islami"))
    except (ValueError, TypeError, ImportError) as galat:
        print(f"GENRE/KONTEKS KONTEN TIDAK VALID: {galat}", file=sys.stderr)
        raise SpekDitolak(3) from galat

    pesan = []
    dalil = []
    penjaga_tokoh = list(dict.fromkeys(
        p.penjaga_tokoh for p in paket_kebijakan if p.penjaga_tokoh is not None
    ))
    penjaga_dalil = list(dict.fromkeys(
        p.penjaga_dalil for p in paket_kebijakan if p.penjaga_dalil is not None
    ))

    for penjaga in penjaga_tokoh:
        temuan_adab = penjaga(spec)
        if temuan_adab:
            rincian = "\n".join(f"[{item.kode}] {item.pesan}" for item in temuan_adab)
            pesan.append("Pelanggaran adab penggambaran tokoh:\n" + rincian)

    for penjaga in penjaga_dalil:
        temuan_dalil = penjaga(spec)
        dalil.extend(temuan_dalil)
        terblokir = [item for item in temuan_dalil if item.memblokir]
        if terblokir:
            rincian = "\n".join(f"- {item}" for item in terblokir)
            pesan.append("Pelanggaran verifikasi dalil:\n" + rincian)
        for item in temuan_dalil:
            if not item.memblokir:
                print(
                    f"penjaga dalil: {item}"
                    + "".join(f"\n    peringatan: {w}" for w in item.peringatan),
                    file=sys.stderr,
                )

    if pesan:
        print("\n\n".join(pesan) + "\nRENDER DIBATALKAN. Perbaiki spek sumber, jangan melewati gerbang.", file=sys.stderr)
        raise SpekDitolak(3)

    cerita = spec.get("cerita") or {}
    if cerita.get("penataan_panggung_otomatis"):
        # Perencanaan panggung opt-in: spek lama tidak berubah.
        from newmotion.penataan_panggung import rencanakan_penataan_panggung
        for hasil in rencanakan_penataan_panggung(cerita):
            print("penataan panggung otomatis:", hasil, file=sys.stderr)
        cerita["pemeriksaan_penataan_panggung"] = True
    if cerita.get("pemeriksaan_penataan_panggung"):
        # Pemeriksaan ini opsional agar spesifikasi lama tetap kompatibel.
        from newmotion.penataan_panggung import periksa_penataan_panggung
        temuan = periksa_penataan_panggung(cerita)
        for item in temuan:
            print("penataan panggung [{}] {}: {}".format(item["tingkat"], item["kode"], item["pesan"]), file=sys.stderr)
        if any(item["tingkat"] == "gagal" for item in temuan):
            print("RENDER DIBATALKAN: perbaiki kontrak penataan panggung pada spesifikasi.", file=sys.stderr)
            raise SpekDitolak(3)
    return dalil
