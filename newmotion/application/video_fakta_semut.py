"""Pratinjau motion graphics fakta semut dari footage berlisensi CC BY 2.0."""
from __future__ import annotations

import argparse
import json
import os
import subprocess
import urllib.request
from pathlib import Path

URL_FOOTAGE = "https://upload.wikimedia.org/wikipedia/commons/0/07/Leafcutter_Ants_video.webm"
KREDIT = "Footage: Gail Hampshire / Wikimedia Commons / CC BY 2.0"


def unduh(tujuan: Path) -> None:
    req = urllib.request.Request(URL_FOOTAGE, headers={"User-Agent": "NewMotion-Preview/1.0 (video attribution workflow)"})
    with urllib.request.urlopen(req, timeout=120) as resp, tujuan.open("wb") as f:
        while True:
            bagian = resp.read(1024 * 1024)
            if not bagian:
                break
            f.write(bagian)
    if tujuan.stat().st_size < 1_000_000:
        raise RuntimeError("Footage Wikimedia terlalu kecil atau unduhan tidak lengkap.")


def render(sumber: Path, keluaran: Path) -> None:
    # Latar buram mengisi layar vertikal; footage asli tetap utuh di bidang tengah.
    # Teks dan garis kemajuan dianimasikan per frame, bukan pergantian gambar statis.
    filter_video = (
        "[0:v]split=2[dasar][utama];"
        "[dasar]scale=1080:1920:force_original_aspect_ratio=increase,"
        "crop=1080:1920,boxblur=28:12,eq=brightness=-0.22:saturation=0.75[latar];"
        "[utama]scale=1080:608:force_original_aspect_ratio=decrease,"
        "pad=1080:608:(ow-iw)/2:(oh-ih)/2,setsar=1[klip];"
        "[latar][klip]overlay=0:590[gabung];"
        "[gabung]"
        "drawbox=x=0:y=0:w=1080:h=430:color=black@0.42:t=fill,"
        "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:"
        "text='FAKTA ALAM':fontcolor=0x9FE7B2:fontsize=34:x=84:y=105,"
        "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:"
        "text='SEMUT PUNYA PERTANIAN':fontcolor=white:fontsize=54:"
        "x=(w-text_w)/2:y=190,"
        "drawbox=x=70:y=1270:w=940:h=270:color=black@0.62:t=fill:enable='between(t,0,15)',"
        "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:"
        "text='DAUN BUKAN SEKADAR MAKANAN':fontcolor=white:fontsize=43:"
        "x=(w-text_w)/2:y=1320:enable='between(t,0,4)':"
        "alpha='if(lt(t,0.4),t/0.4,if(gt(t,3.6),(4-t)/0.4,1))',"
        "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:"
        "text='DAUN DICACAH UNTUK KEBUN JAMUR':fontcolor=white:fontsize=40:"
        "x=(w-text_w)/2:y=1320:enable='between(t,4,9)':"
        "alpha='if(lt(t,4.4),(t-4)/0.4,if(gt(t,8.6),(9-t)/0.4,1))',"
        "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:"
        "text='JAMUR MENJADI SUMBER PANGAN KOLONI':fontcolor=white:fontsize=36:"
        "x=(w-text_w)/2:y=1320:enable='between(t,9,15)':"
        "alpha='if(lt(t,9.4),(t-9)/0.4,1)',"
        "drawbox=x=70:y=1585:w='940*t/15':h=8:color=0x9FE7B2:t=fill:enable='between(t,0,15)',"
        "drawtext=fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf:"
        "text='Footage: Gail Hampshire | CC BY 2.0':fontcolor=white@0.85:"
        "fontsize=22:x=(w-text_w)/2:y=1810"
        "[keluaran]"
    )
    perintah = [
        "ffmpeg", "-y", "-i", str(sumber), "-filter_complex", filter_video,
        "-map", "[keluaran]", "-an", "-t", "15", "-r", "30",
        "-c:v", "libx264", "-preset", "medium", "-crf", "21",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", str(keluaran),
    ]
    subprocess.run(perintah, check=True, capture_output=True, text=True)
    if not keluaran.is_file() or keluaran.stat().st_size < 300_000:
        raise RuntimeError("MP4 motion graphics tidak terbentuk dengan benar.")


def kirim_telegram(video: Path) -> None:
    token = (os.environ.get("TELEGRAM_BOT_TOKEN") or "").strip()
    chat = (os.environ.get("TELEGRAM_CHAT_ID") or "").strip()
    if not token or not chat:
        raise RuntimeError("Rahasia Telegram tidak tersedia; video tidak dikirim.")
    batas = "----NewMotionFootage"
    caption = (
        "Pratinjau bisu motion graphics — Semut petani jamur. "
        "Footage: Gail Hampshire, https://commons.wikimedia.org/wiki/File:Leafcutter_Ants_video.webm, CC BY 2.0. "
        "Diubah: format vertikal, latar buram, judul, keterangan bergerak. "
        "Belum memakai ElevenLabs."
    )
    tubuh = bytearray()
    tubuh += f"--{batas}\r\nContent-Disposition: form-data; name=\"chat_id\"\r\n\r\n{chat}\r\n".encode()
    tubuh += f"--{batas}\r\nContent-Disposition: form-data; name=\"caption\"\r\n\r\n{caption}\r\n".encode()
    tubuh += (
        f"--{batas}\r\nContent-Disposition: form-data; name=\"video\"; "
        f"filename=\"semut_motion_graphics.mp4\"\r\nContent-Type: video/mp4\r\n\r\n"
    ).encode() + video.read_bytes() + f"\r\n--{batas}--\r\n".encode()
    req = urllib.request.Request(
        f"https://api.telegram.org/bot{token}/sendVideo",
        data=bytes(tubuh),
        headers={"Content-Type": f"multipart/form-data; boundary={batas}"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=180) as resp:
        hasil = json.load(resp)
    if not hasil.get("ok"):
        raise RuntimeError(f"Telegram menolak pengiriman: {hasil}")
    pesan = hasil.get("result", {})
    print(f"Telegram menerima video: chat_id={pesan.get('chat', {}).get('id')}, message_id={pesan.get('message_id')}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--output", required=True, type=Path)
    ap.add_argument("--kirim", action="store_true")
    a = ap.parse_args()
    a.output.parent.mkdir(parents=True, exist_ok=True)
    sumber = a.output.parent / "footage_leafcutter_commons.webm"
    sementara = a.output.with_name(a.output.stem + "_motion.mp4")
    unduh(sumber)
    render(sumber, sementara)
    sementara.replace(a.output)
    print(f"Pratinjau motion graphics selesai: {a.output} ({a.output.stat().st_size} byte)")
    print(KREDIT)
    if a.kirim:
        kirim_telegram(a.output)


if __name__ == "__main__":
    main()
