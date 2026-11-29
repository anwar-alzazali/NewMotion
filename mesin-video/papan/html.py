"""Pembentukan HTML mandiri, penyematan aset, dan adapter spek ke renderer."""
from __future__ import annotations

import json
import os

from papan.audio import durasi_audio
from papan.berkas import HERE, cari
from papan.lipsink import data_tokoh
from papan.validasi import jaga_spek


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


def sematkan_gambar(spec, dasar):
    """Nilai "src" (komponen gambar) dan "latar_gambar" (adegan) berupa jalur berkas -> data URI, supaya HTML mandiri."""
    import base64, mimetypes
    cache = {}

    def uri(v):
        if not isinstance(v, str) or v.startswith(("data:", "http://", "https://")):
            return v
        if v not in cache:
            f = cari(v, dasar)
            mt = mimetypes.guess_type(f)[0] or "image/jpeg"
            cache[v] = f"data:{mt};base64," + base64.b64encode(open(f, "rb").read()).decode()
        return cache[v]

    def ikon(v):  # "i:nama" -> SVG garis (Lucide, ISC) dari papan/ikon/
        f = os.path.join(HERE, "papan", "ikon", v[2:].strip() + ".svg")
        if not os.path.exists(f):
            raise SystemExit(f"ikon tidak ada: {v} (lihat papan/ikon/)")
        return open(f, encoding="utf-8").read().replace('<svg ', '<svg class="ig" ')

    def jalan(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == "ikon" and isinstance(v, str) and v.startswith("i:"):
                    o[k] = ikon(v)
                elif k in ("src", "latar_gambar"):
                    o[k] = uri(v)
                else:
                    jalan(v)
        elif isinstance(o, list):
            for x in o:
                jalan(x)
    jalan(spec)


def _buat_html_sudah_dijaga(spec, dasar="."):
    """Bangun HTML setelah pemanggil memastikan gerbang wajib sudah lulus."""
    css = open(os.path.join(HERE, "papan", "papan.css"), encoding="utf-8").read()
    js = open(os.path.join(HERE, "papan", "papan.js"), encoding="utf-8").read()
    if spec.get("cerita"):
        # Gerbang adab di atas harus selesai sebelum roster visual masuk renderer.
        from newmotion.adapter_visual_tokoh import terapkan_rencana_visual_tokoh
        terapkan_rencana_visual_tokoh(spec)
        from papan.karakter.integrasi import integrasikan_spec
        integrasikan_spec(spec)
        js += "\n" + open(os.path.join(HERE, "papan", "cerita.js"), encoding="utf-8").read()
        fnt = os.path.join(HERE, "papan", "font", "caveat-700.woff2")  # tulisan tangan (OFL) untuk kitab
        if os.path.exists(fnt):
            import base64
            css += ("@font-face{font-family:'Tangan';font-weight:700;src:url(data:font/woff2;base64,"
                    + base64.b64encode(open(fnt, "rb").read()).decode() + ") format('woff2');}")
        far = os.path.join(HERE, "papan", "font", "amiri-quran-arabic-400-normal.woff2")  # Arab kartu dalil (OFL, dari motion-studio-ai)
        if os.path.exists(far) and '"arab"' in json.dumps(spec, ensure_ascii=False):
            import base64
            css += ("@font-face{font-family:'Amiri Quran';font-weight:100 900;unicode-range:U+0600-06FF,U+0750-077F,U+08A0-08FF,U+FB50-FDFF,U+FE70-FEFF;"
                    "src:url(data:font/woff2;base64," + base64.b64encode(open(far, "rb").read()).decode() + ") format('woff2');}")
    data = json.dumps(spec, ensure_ascii=False).replace("</", "<\\/")
    tambahan = ""
    if spec.get("tokoh"):
        kira = max(spec.get("durasi") or 0, durasi_audio(cari(spec["suara"], dasar)) + 2 if spec.get("suara") else 60)
        tambahan = "window.TOKOH=" + json.dumps(data_tokoh(spec, dasar, kira)) + ";"
    return (f'<!doctype html><html lang="id"><head><meta charset="utf-8"><title>papan</title><style>{css}</style></head>'
            f'<body><script>window.SPEC={data};{tambahan}</script><script>{js}</script></body></html>')


def buat_html(spec, dasar="."):
    """API publik pembuat HTML: tidak menyediakan sakelar untuk melewati gerbang."""
    jaga_spek(spec)
    return _buat_html_sudah_dijaga(spec, dasar)
