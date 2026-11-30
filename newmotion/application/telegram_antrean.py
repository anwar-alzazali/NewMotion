"""Adapter Telegram untuk kartu status dan pesan tinjauan naskah."""
from __future__ import annotations
import json
import os
import urllib.error
import urllib.request
from newmotion.application.status_antrean import kartu, TAHAP, IKON

# ---------------- Telegram ----------------
def tg(metode: str, badan: dict) -> dict:
    token = (os.environ.get("TELEGRAM_BOT_TOKEN") or "").strip()
    if not token:
        return {"ok": False}
    req = urllib.request.Request(f"https://api.telegram.org/bot{token}/{metode}", data=json.dumps(badan).encode(),
                                 headers={"Content-Type": "application/json"})
    try:
        return json.load(urllib.request.urlopen(req, timeout=30))
    except urllib.error.HTTPError as e:
        return {"ok": False, "kode": e.code}


def tombol_kartu(st: dict) -> list:
    i = st["id"]
    if st["tahap"]["tinjau"] in ("belum", "jalan") and st["tahap"]["dalil"] == "selesai":
        return [[{"text": "✅ Lanjut", "callback_data": f"nl:{i}"}, {"text": "✏️ Revisi", "callback_data": f"nr:{i}"}],
                [{"text": "❌ Batal", "callback_data": f"nb:{i}"}, {"text": "🏠 Menu", "callback_data": "menu"}]]
    # Naskah gagal tersusun/divalidasi: jangan buntu, beri jalan revisi (sama dengan tombolKartu di bot/worker.js).
    if st["tahap"].get("diterima") == "gagal":
        return [[{"text": "✏️ Revisi", "callback_data": f"nr:{i}"}, {"text": "❌ Batal", "callback_data": f"nb:{i}"}],
                [{"text": "🏠 Menu", "callback_data": "menu"}]]
    # Dalil gagal: naskah tidak boleh lanjut ke visual (sama dengan tombolKartu di bot/worker.js).
    if st["tahap"]["tinjau"] in ("belum", "jalan") and st["tahap"]["dalil"] == "gagal":
        return [[{"text": "✏️ Revisi dalil", "callback_data": f"nr:{i}"}, {"text": "❌ Batal", "callback_data": f"nb:{i}"}],
                [{"text": "🏠 Menu", "callback_data": "menu"}]]
    return [[{"text": "🏠 Menu", "callback_data": "menu"}]]


def perbarui_kartu(st: dict) -> None:
    chat = st.get("chat") or (os.environ.get("TELEGRAM_CHAT_ID") or "").strip()
    if not chat:
        return
    badan = {"chat_id": chat, "text": kartu(st), "reply_markup": {"inline_keyboard": tombol_kartu(st)}}
    if st.get("pesan_kartu"):
        r = tg("editMessageText", {**badan, "message_id": st["pesan_kartu"]})
        if r.get("ok") or "not modified" in str(r):
            return
    r = tg("sendMessage", badan)
    if r.get("ok"):
        st["pesan_kartu"] = r["result"]["message_id"]


def teks_tinjauan(n: dict) -> list[str]:
    """Naskah untuk dibaca pemilik: per beat + status dalil + terjemah resmi (agar makna bisa dinilai)."""
    dl = {d["id"]: d for d in n.get("dalil", [])}
    out = [f"📝 {n['judul']}" + (f"\nInti: {n['inti']}" if n.get("inti") else "")
           + "".join(f"\n⚠️ {p}" for p in n.get("peringatan", []))]
    sudah = set()  # terjemah dalil yang sama cukup ditampilkan sekali
    for i, b in enumerate(n["beat"], 1):
        s = f"\n{i}. {b['narasi']}"
        if not b.get("dalil"):
            s += "\n   ▫️ tanpa dalil: pastikan bukan klaim karangan"
        for r in b.get("dalil") or []:
            d = dl.get(r, {})
            tanda = "✅" if d.get("status") == "terverifikasi" and d.get("derajat", "sahih") in ("sahih", "hasan") else "⚠️"
            s += f"\n   {tanda} {d.get('label', r)}" + (f" ({d['derajat']})" if d.get("derajat") else "")
            if d.get("alasan"):
                s += f": {d['alasan']}"
            elif r in sudah:
                s += " (terjemah di atas)"
            elif d.get("terjemah"):
                s += f": “{d['terjemah'][:220]}{'…' if len(d['terjemah']) > 220 else ''}”"
            sudah.add(r)
        out.append(s)
    gagal = [d.get("label", d.get("id")) for d in n.get("dalil", [])
             if not (d.get("status") == "terverifikasi" and d.get("derajat", "sahih") in ("sahih", "hasan"))]
    if gagal:
        out.append(f"\n⛔ {len(gagal)} dalil belum lolos ({', '.join(map(str, gagal))}). Naskah tidak bisa lanjut ke visual; "
                   "ketuk ✏️ Revisi dalil untuk mengganti/membuang dalil itu, atau ❌ Batal.")
    else:
        out.append("\nCek: apakah setiap kalimat sesuai makna dalilnya? Lalu ketuk ✅ Lanjut / ✏️ Revisi / ❌ Batal di kartu status.")
    potong, buf = [], ""
    for bagian in out:  # batas pesan Telegram 4096
        if len(buf) + len(bagian) > 3800:
            potong.append(buf)
            buf = ""
        buf += bagian + "\n"
    return potong + [buf]
