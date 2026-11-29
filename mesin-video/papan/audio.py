"""Pengukuran durasi audio dan pencampuran rekaman efek ke video."""
# Fungsi dipindahkan utuh; gaya pernyataan majemuk tetap untuk menjaga perubahan tetap mekanis.
# ruff: noqa: E702, F541
import os

from papan.jalur import cari
from papan.render import render_cepat

def durasi_audio(f):
    import subprocess
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], capture_output=True, text=True)
    return float(r.stdout.strip() or 0)


def campur_rekaman(video, daftar, dur, dasar, duck=12, lufs=None):
    """Efek suara rekaman (mp3 ElevenLabs dll) dicampur ke trek audio video:
    rekaman: [{berkas, at, vol=0.6, gain_db=0, ulang=false, sampai=null, masuk=0.3, keluar=0.8}] (at boleh "@kata").
    duck = rasio penekanan efek saat narasi bicara (bawaan 12; kecil = efek tetap terdengar); lufs = target kekerasan akhir (opsional)."""
    import subprocess
    masukan, fc, label = ["-i", video], [], ["[0:a]"]
    for i, r in enumerate(daftar, 1):
        if r.get("ulang"):
            masukan += ["-stream_loop", "-1"]
        masukan += ["-i", cari(r["berkas"], dasar)]
        at, vol = float(r.get("at", 0)), r.get("vol", 0.6)
        lama = (float(r["sampai"]) - at) if r.get("sampai") is not None else (dur - at if r.get("ulang") else None)
        f = f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo"
        if lama:
            f += f",atrim=0:{lama:.2f},afade=t=out:st={max(0, lama - r.get('keluar', 0.8)):.2f}:d={r.get('keluar', 0.8)}"
        f += f",afade=t=in:d={r.get('masuk', 0.3)},volume={vol},volume={r.get('gain_db', 0)}dB,adelay={int(at * 1000)}|{int(at * 1000)}[r{i}]"
        fc.append(f); label.append(f"[r{i}]")
    # efek digabung jadi satu bus, lalu otomatis MENGECIL saat narasi bicara (ducking), supaya suara narasi tetap jelas
    fc.append("[0:a]asplit[n0][kunci]")
    fc.append("".join(label[1:]) + f"amix=inputs={len(label) - 1}:normalize=0[efek]")
    fc.append(f"[efek][kunci]sidechaincompress=threshold=0.015:ratio={duck}:attack=8:release=450:makeup=1[efekd]")
    fc.append(f"[n0][efekd]amix=inputs=2:duration=first:normalize=0,"
              + (f"loudnorm=I={lufs}:TP=-1.5:LRA=11," if lufs else "") + f"alimiter=limit=0.89:level=false,atrim=0:{dur}[a]")
    tmp = video + ".tmp.mp4"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *masukan, "-filter_complex", ";".join(fc),
                    "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", tmp], check=True)
    os.replace(tmp, video)



def render_audio_final(spec, sfx, dur, suara, dasar, keluaran, tanpa_suara, html):
    """Bangun trek audio final dengan parameter dan urutan filter lama."""
    import json
    import os
    import subprocess
    import papan_suara

    dasar_keluaran = os.path.splitext(keluaran)[0]
    json.dump(sfx, open(dasar_keluaran + ".sfx.json", "w"))
    wav = papan_suara.campur(sfx, dur, dasar_keluaran + ".sfx.wav")
    if tanpa_suara:
        render_cepat(html, dur, keluaran)
        return
    sunyi = dasar_keluaran + "_sunyi.mp4"
    render_cepat(html, dur, sunyi)
    musik = spec.get("musik", "santai" if suara else None)
    if suara and musik:
        import papan_musik
        mw = papan_musik.buat(musik, dur, dasar_keluaran + ".musik.wav", seed=spec.get("musik_seed", 3))
        v, vm = spec.get("volume_efek", 0.45), spec.get("volume_musik", 0.2)
        fc = (f"[1:a]apad,asplit[n1][n2];[2:a]volume={v}[s];[3:a]volume={vm}[m0];"
              f"[m0][n2]sidechaincompress=threshold=0.02:ratio=10:attack=15:release=350[m];"
              f"[n1][s][m]amix=inputs=3:duration=longest:normalize=0,atrim=0:{dur}[a]")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sunyi, "-i", suara, "-i", wav, "-i", mw, "-filter_complex", fc,
                        "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", keluaran], check=True)
    elif suara:
        v = spec.get("volume_efek", 0.45)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sunyi, "-i", suara, "-i", wav, "-filter_complex",
                        f"[1:a]apad[n];[2:a]volume={v}[s];[n][s]amix=inputs=2:duration=longest:normalize=0,atrim=0:{dur}[a]",
                        "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", keluaran], check=True)
    else:
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", sunyi, "-i", wav, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", keluaran], check=True)
    os.remove(sunyi)
    if spec.get("rekaman") and not tanpa_suara:
        campur_rekaman(keluaran, spec["rekaman"], dur, dasar, spec.get("duck_rasio", 12), spec.get("keras_lufs"))
