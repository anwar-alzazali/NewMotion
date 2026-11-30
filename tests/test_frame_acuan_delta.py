"""Uji delta frame acuan untuk titik kait dan ekspresi wajah profil."""

from __future__ import annotations

import hashlib
import json
import sys
from collections import defaultdict
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
DIREKTORI_ACUAN = AKAR / "tests" / "data" / "frame_acuan"
KASUS_KAIT = json.loads(
    (DIREKTORI_ACUAN / "kait" / "kasus.json").read_text(encoding="utf-8")
)
KASUS_WAJAH = json.loads(
    (DIREKTORI_ACUAN / "wajah" / "kasus.json").read_text(encoding="utf-8")
)

sys.path.insert(0, str(AKAR / "mesin-video" / "papan"))
import uji_tokoh as U  # noqa: E402


def test_indeks_kait_delta_sejalan_dengan_harness_render():
    """Indeks hanya menunjuk kasus kait; tidak menyalin katalog pose/gerak Tugas 10."""
    aktual = U.ADEGAN_KAIT
    tercatat = KASUS_KAIT["kasus"]

    assert [item["label"] for item in tercatat] == [nama for nama, _, _ in aktual]
    assert len({item["id"] for item in tercatat}) == len(tercatat)

    for item, (_, spek, sudut) in zip(tercatat, aktual, strict=True):
        assert item["sudut"] == sudut
        boneka = spek["boneka"]
        assert boneka
        assert all(b.get("kait") or b.get("kendaraan_id") for b in boneka)
        if item["id"] == "kait:jok-mobil-depan-belakang":
            assert {b["kait"] for b in boneka} == {"jok_depan", "jok_belakang"}


def test_matriks_wajah_profil_lengkap_dan_deterministik():
    kasus = KASUS_WAJAH["kasus"]
    kunci = {
        (x["gender"], x["profil"], x["ekspresi"])
        for x in kasus
    }
    assert len(kasus) == 12
    assert len({x["id"] for x in kasus}) == 12
    assert kunci == {
        (gender, profil, ekspresi)
        for gender in ("pria", "perempuan")
        for profil in ("kanan", "kiri")
        for ekspresi in ("netral", "lelah", "marah")
    }
    assert all(x["jenis_kelamin"] == x["gender"] for x in kasus)
    assert all(x["rambut"] == ("pendek" if x["gender"] == "pria" else "kerudung") for x in kasus)


def test_render_bukti_wajah_profil_dan_ukur_perbedaan_ekspresi(tmp_path):
    """Render 12 kombinasi dengan semua variabel selain gender/profil/ekspresi tetap."""
    from PIL import Image, ImageDraw, ImageFont

    kasus = KASUS_WAJAH["kasus"]
    waktu = [2 * i + 1 for i in range(len(kasus))]
    shot = []
    for i, item in enumerate(kasus):
        boneka = {
            **U.TOKOH,
            "id": i,
            "x": KASUS_WAJAH["kontrol"]["posisi"][0],
            "y": KASUS_WAJAH["kontrol"]["posisi"][1],
            "s": KASUS_WAJAH["kontrol"]["skala"],
            "profil": item["profil"],
            "jenis_kelamin": item["jenis_kelamin"],
            "rambut": item["rambut"],
            "wajah": item["ekspresi"],
        }
        if item["gender"] == "pria":
            boneka["warna_rambut"] = item["warna_rambut"]
            boneka["janggut"] = False
        else:
            boneka["kerudung"] = item["kerudung"]
        shot.append({
            "at": 2 * i,
            "horizon": 1990,
            "langit": 0.35,
            "debu": 0,
            "palet": "pagi",
            "malam": 0,
            "kamera": {"z": 1, "x": 540, "y": 960},
            "boneka": [boneka],
        })

    spek = {
        "genre": "cerita_umum",
        "konteks_konten": "umum",
        "latar": KASUS_WAJAH["kontrol"]["latar"],
        "musik": False,
        "stempel": False,
        "dekor": False,
        "durasi": 2 * len(kasus),
        "cerita": {"shot": shot},
    }
    hasil = U.render(spek, waktu, tmp_path, "frame-acuan-wajah-profil", None)
    assert len(hasil) == len(kasus)
    assert all(len(catatan) == 1 for _, catatan in hasil)

    keluaran = AKAR / "hasil" / "uji_tokoh"
    keluaran.mkdir(parents=True, exist_ok=True)
    kelompok_hash = defaultdict(dict)
    gambar = []
    for item, (png, _) in zip(kasus, hasil, strict=True):
        nama = item["id"].replace(":", "-")
        tujuan = keluaran / f"{nama}.png"
        tujuan.write_bytes(png)
        digest = hashlib.sha256(png).hexdigest()
        kelompok_hash[(item["gender"], item["profil"])][item["ekspresi"]] = digest
        gambar.append((item, Image.open(tujuan).convert("RGB")))

    # Lembar ringkas untuk pemeriksaan pemilik; PNG individual tetap disimpan sebagai bukti.
    kolom, lebar, tinggi, kepala = 4, 270, 480, 38
    lembar = Image.new("RGB", (kolom * lebar, 3 * (tinggi + kepala)), "#ffffff")
    gambar_label = ImageDraw.Draw(lembar)
    try:
        font = ImageFont.truetype("DejaVuSans-Bold.ttf", 16)
    except OSError:
        font = ImageFont.load_default()
    for i, (item, img) in enumerate(gambar):
        x, y = (i % kolom) * lebar, (i // kolom) * (tinggi + kepala)
        gambar_label.rectangle((x, y, x + lebar, y + kepala), fill="#20202a")
        gambar_label.text(
            (x + 6, y + 9),
            f"{item['gender']} / {item['profil']} / {item['ekspresi']}",
            fill="#ffffff",
            font=font,
        )
        lembar.paste(img.resize((lebar, tinggi)), (x, y + kepala))
    lembar.save(keluaran / "lembar-wajah-profil-26b.png")

    # Pengukuran, bukan syarat ekspresi harus sudah berbeda: perbaikan tampilan milik 26F.
    for (gender, profil), ekspresi in sorted(kelompok_hash.items()):
        unik = len(set(ekspresi.values()))
        print(
            f"WAJAH_PROFIL gender={gender} profil={profil} "
            f"hash_berbeda={unik}/3 ekspresi={json.dumps(ekspresi, sort_keys=True)}"
        )
