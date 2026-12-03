"""Pengolahan alignment waktu dan pembentukan subtitle dari kata berwaktu."""

import json

from newmotion.pipeline.berkas import cari
# Lambda merupakan bentuk warisan yang dipindahkan tanpa mengubah perilaku.
# ruff: noqa: E731
def frasa(kata, maks=4):
    """Kata berwaktu -> frasa subtitle: potong di tanda baca / jeda >0,35 dtk / `maks` kata; ekor satu kata digabung."""
    import re
    out, cur = [], []
    for i, k in enumerate(kata):
        cur.append(k)
        nx = kata[i + 1] if i + 1 < len(kata) else None
        jeda = nx and nx["t0"] - k["t1"] > 0.35
        if re.search(r"[.,!?;:]$", k["teks"]) or jeda or len(cur) >= maks or not nx:
            if len(cur) == 1 and out and not re.search(r"[.!?:]$", out[-1][2]) and k["t0"] - out[-1][1] < 0.35 and len(out[-1][2].split()) < maks + 2:
                out[-1] = [out[-1][0], round(k["t1"], 2), out[-1][2] + " " + k["teks"]]
            else:
                out.append([round(cur[0]["t0"], 2), round(cur[-1]["t1"], 2), " ".join(x["teks"] for x in cur)])
            cur = []
    return out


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
