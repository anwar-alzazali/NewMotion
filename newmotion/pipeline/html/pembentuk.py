"""Penyematan aset dan pembentukan HTML mandiri untuk renderer papan."""
# Pertahankan fungsi lama apa adanya; E401 berasal dari impor lokal warisan.
# ruff: noqa: E401
import json
import os
from pathlib import Path

from newmotion.pipeline.audio.audio import durasi_audio
from newmotion.pipeline.berkas import cari
from newmotion.pipeline.audio.lip_sync import data_tokoh

AKAR_NEW_MOTION = Path(__file__).resolve().parents[2]
HERE = str(AKAR_NEW_MOTION)
# Semua sumber renderer dan aset produksi dimiliki paket NewMotion.
JALUR_LATAR = os.path.join(HERE, "renderer", "latar")
JALUR_OBJEK = os.path.join(HERE, "renderer", "objek")
JALUR_TOKOH = os.path.join(HERE, "renderer", "tokoh")
JALUR_KOMPOSISI = os.path.join(HERE, "renderer", "komposisi")
JALUR_KAMERA = os.path.join(HERE, "renderer", "kamera")
JALUR_EFEK = os.path.join(HERE, "renderer", "efek")
JALUR_TEKS = os.path.join(HERE, "renderer", "teks")
JALUR_KOMPONEN_UI = os.path.join(HERE, "renderer", "komponen_ui")
JALUR_RUNTIME = os.path.join(HERE, "renderer", "runtime")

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
        f = os.path.join(HERE, "aset", "ikon", v[2:].strip() + ".svg")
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
    css = open(os.path.join(JALUR_KOMPONEN_UI, "papan.css"), encoding="utf-8").read()
    css = css.replace(
        "/*__KOMPONEN_UI__*/",
        open(os.path.join(JALUR_KOMPONEN_UI, "komponen_ui.css"), encoding="utf-8").read(),
    )
    js = (
        open(os.path.join(JALUR_KOMPONEN_UI, "dasar.js"), encoding="utf-8").read()
        + "\n"
        + open(os.path.join(JALUR_KOMPONEN_UI, "lanjutan.js"), encoding="utf-8").read()
        + "\n"
        + open(os.path.join(JALUR_KOMPONEN_UI, "informasi.js"), encoding="utf-8").read()
        + "\n"
        + open(os.path.join(JALUR_KOMPONEN_UI, "visualisasi.js"), encoding="utf-8").read()
        + "\n"
        + open(os.path.join(JALUR_KOMPONEN_UI, "papan.js"), encoding="utf-8").read()
    )
    if spec.get("cerita"):
        # Gerbang adab di atas harus selesai sebelum roster visual masuk renderer.
        from newmotion.adapter_visual_tokoh import terapkan_rencana_visual_tokoh
        terapkan_rencana_visual_tokoh(spec)
        from newmotion.renderer.tokoh.karakter.integrasi import integrasikan_spec
        integrasikan_spec(spec)
        js += "\n" + open(os.path.join(JALUR_LATAR, "cerita_latar.js"), encoding="utf-8").read()
        js += "\n" + open(os.path.join(JALUR_OBJEK, "cerita_benda.js"), encoding="utf-8").read()
        js += "\n" + open(os.path.join(JALUR_TOKOH, "cerita_rig.js"), encoding="utf-8").read()
        js += "\n" + open(os.path.join(JALUR_KOMPOSISI, "cerita_kait.js"), encoding="utf-8").read()
        js += "\n" + open(os.path.join(JALUR_TOKOH, "cerita_pose.js"), encoding="utf-8").read()
        js += "\n" + open(os.path.join(JALUR_TOKOH, "cerita_wajah.js"), encoding="utf-8").read()
        js += "\n" + open(os.path.join(JALUR_TEKS, "cerita_teks.js"), encoding="utf-8").read()
        js += "\n" + open(os.path.join(JALUR_EFEK, "cerita_efek.js"), encoding="utf-8").read()
        js += "\n" + open(os.path.join(JALUR_KAMERA, "cerita_kamera.js"), encoding="utf-8").read()
        js += "\n" + open(os.path.join(JALUR_KOMPOSISI, "cerita_panggung.js"), encoding="utf-8").read()
        js += "\n" + open(os.path.join(JALUR_RUNTIME, "cerita.js"), encoding="utf-8").read()
        fnt = os.path.join(HERE, "aset", "font", "caveat-700.woff2")  # tulisan tangan (OFL) untuk kitab
        if os.path.exists(fnt):
            import base64
            css += ("@font-face{font-family:'Tangan';font-weight:700;src:url(data:font/woff2;base64,"
                    + base64.b64encode(open(fnt, "rb").read()).decode() + ") format('woff2');}")
        far = os.path.join(HERE, "aset", "font", "amiri-quran-arabic-400-normal.woff2")  # Arab kartu dalil (OFL, dari motion-studio-ai)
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


def buat_html(spec, dasar=".", sudah_dijaga=False):
    """API pembentukan HTML; gerbang adab/dalil dijalankan kecuali telah dibuktikan lulus."""
    if not sudah_dijaga:
        from newmotion.pipeline.validasi import jaga_spek
        jaga_spek(spec)
    return _buat_html_sudah_dijaga(spec, dasar)
