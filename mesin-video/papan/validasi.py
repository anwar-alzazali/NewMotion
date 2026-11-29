"""Validasi spek, resolusi waktu, efek kartu, dan gerbang adab/dalil."""
# Lambda merupakan bentuk warisan yang dipindahkan tanpa mengubah perilaku.
# ruff: noqa: E731
import os
import sys


HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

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
