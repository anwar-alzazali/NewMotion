"""Pembuatan data tokoh dan sinkronisasi bentuk mulut terhadap audio."""
# Kode dipindahkan verbatim; pertahankan gaya lama agar algoritme lip-sync tidak berubah.
# ruff: noqa: E401, E702, E741
import os

from newmotion.pipeline.berkas import cari

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def data_tokoh(spec, dasar, durasi_kira):
    """Tokoh bulat: potong kepala-bahu dari gambar mulut_tutup/oh/aah (+ kedip opsional), mulut mengikuti spec.suara."""
    import base64, io
    import numpy as np
    from PIL import Image
    from newmotion.pipeline.audio from newmotion.pipeline.audio import puppet
    o = spec["tokoh"] if isinstance(spec["tokoh"], dict) else {"folder": spec["tokoh"]}
    if o.get("gambar"):  # satu gambar saja -> mulut tempel otomatis
        return data_tokoh_tempel(spec, o, dasar, durasi_kira)
    folder = cari(o.get("folder", "karakter/anwar_kartun"), dasar)
    kotak = o.get("potong", [0.24, 0.245, 0.76, 0.535])  # kiri, atas, kanan, bawah (pecahan gambar)
    img = []
    for nm in ["mulut_tutup", "mulut_oh", "mulut_aah", "kedip"]:
        f = next((os.path.join(folder, nm + e) for e in (".png", ".jpg", ".jpeg") if os.path.exists(os.path.join(folder, nm + e))), None)
        if not f:
            continue
        im = Image.open(f).convert("RGB")
        W, H = im.size
        l, t, r, b = kotak[0] * W, kotak[1] * H, kotak[2] * W, kotak[3] * H
        sisi = min(r - l, b - t); cx, cy = (l + r) / 2, (t + b) / 2
        im = im.crop((int(cx - sisi / 2), int(cy - sisi / 2), int(cx + sisi / 2), int(cy + sisi / 2))).resize((300, 300), Image.LANCZOS)
        buf = io.BytesIO(); im.save(buf, "JPEG", quality=85)
        img.append("data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode())
    n = int(round(durasi_kira * 30)) + 30
    if spec.get("suara"):
        amp = puppet.amplop(cari(spec["suara"], dasar), n, o.get("tunda", 0.05))
        mulut = puppet.kelas(amp).tolist()
        amp = np.clip(amp, 0, 1.5).round(2).tolist()
    else:
        mulut, amp = [0] * n, [0] * n
    return {"img": img, "mulut": [int(x) for x in mulut], "amp": amp, "fps": 30, "at": o.get("at", 0.2),
        "ukuran": o.get("ukuran"), "x": o.get("x"), "y": o.get("y")}


def data_tokoh_tempel(spec, o, dasar, durasi_kira):
    """Tokoh dari SATU gambar (mis. kartun pelanggan): wajah dideteksi (OpenCV), kepala-bahu dipotong bulat,
    bentuk mulut kartun (tutup/oh/aah) digambar di atas mulut asli mengikuti suara. o.mulut={x,y,w} (pecahan gambar) menimpa deteksi."""
    import base64, io
    import numpy as np
    from PIL import Image
    from newmotion.pipeline.audio import puppet
    f = cari(o["gambar"], dasar)
    im = Image.open(f).convert("RGB"); W, H = im.size
    m = o.get("mulut")
    if m:
        mx, my, mw = m["x"] * W, m["y"] * H, m.get("w", 0.12) * W
        fw = mw / 0.3; fcx, fcy = mx, my - 0.32 * fw
    else:
        import cv2
        g = cv2.cvtColor(np.asarray(im)[:, :, ::-1], cv2.COLOR_BGR2GRAY)
        wajah = []
        for c in ("haarcascade_frontalface_alt2.xml", "haarcascade_frontalface_default.xml"):
            wajah = list(cv2.CascadeClassifier(cv2.data.haarcascades + c).detectMultiScale(g, 1.1, 4, minSize=(int(min(W, H) * 0.12),) * 2))
            if wajah:
                break
        if wajah:
            x, y, w, h = max(wajah, key=lambda r: r[2] * r[3])
            fw = w; fcx, fcy = x + w / 2, y + h / 2; mx, my, mw = fcx, y + 0.83 * h, 0.3 * w
        else:  # cadangan: anggap wajah di tengah atas
            fw = min(W, H) * 0.4; fcx, fcy = W / 2, H * 0.4; mx, my, mw = fcx, fcy + 0.33 * fw, 0.3 * fw
    sisi = fw * 1.75; cx, cy = fcx, fcy + fw * 0.12
    l, t = int(max(0, cx - sisi / 2)), int(max(0, cy - sisi / 2)); r, b = int(min(W, l + sisi)), int(min(H, t + sisi))
    kot = im.crop((l, t, r, b)); kw, kh = kot.size
    a = np.asarray(im).astype(float)
    # warna kulit: rata-rata cincin di sekitar mulut, tanpa piksel gelap (garis, kumis)
    yy, xx = np.mgrid[int(my - mw * 0.9):int(my + mw * 0.9), int(mx - mw * 1.1):int(mx + mw * 1.1)]
    yy = yy.clip(0, H - 1); xx = xx.clip(0, W - 1)
    sampel = a[yy, xx].reshape(-1, 3); terang = sampel[sampel.sum(1) > np.percentile(sampel.sum(1), 55)]
    kulit = "#%02x%02x%02x" % tuple(int(v) for v in np.median(terang, axis=0))
    kot = kot.resize((320, int(320 * kh / kw)), Image.LANCZOS)
    buf = io.BytesIO(); kot.save(buf, "JPEG", quality=86)
    n = int(round(durasi_kira * 30)) + 30
    if spec.get("suara"):
        amp = puppet.amplop(cari(spec["suara"], dasar), n, o.get("tunda", 0.05))
        mulut = puppet.kelas(amp).tolist(); amp = np.clip(amp, 0, 1.5).round(2).tolist()
    else:
        mulut, amp = [0] * n, [0] * n
    return {"img": ["data:image/jpeg;base64," + base64.b64encode(buf.getvalue()).decode()], "tempel": {
        "x": (mx - l) / kw, "y": (my - t) / kh, "w": mw / kw, "kulit": kulit, "bibir": o.get("bibir", "#7a2e2a")},
        "mulut": [int(x) for x in mulut], "amp": amp, "fps": 30, "at": o.get("at", 0.2),
        "ukuran": o.get("ukuran"), "x": o.get("x"), "y": o.get("y")}
