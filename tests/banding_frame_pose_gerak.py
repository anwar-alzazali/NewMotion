"""Render kasus pose/gerak dengan renderer dari worktree, untuk banding piksel lintas-commit."""
from __future__ import annotations

import argparse
import importlib.util
import json
from pathlib import Path

from PIL import Image, ImageChops

AKAR = Path(__file__).resolve().parents[1]


def muat_renderer(jalur: Path):
    spek = importlib.util.spec_from_file_location("renderer_uji_tokoh", jalur)
    if spek is None or spek.loader is None:
        raise RuntimeError(f"modul renderer tidak dapat dimuat: {jalur}")
    modul = importlib.util.module_from_spec(spek)
    spek.loader.exec_module(modul)
    return modul


def buat_spek(boneka, durasi):
    return {
        "latar": "gelap", "musik": False, "stempel": False, "dekor": False,
        "durasi": durasi, "genre": "cerita_umum", "konteks_konten": "umum",
        "cerita": {"shot": [{
            "at": 0, "horizon": 1990, "langit": 0.35, "debu": 0, "palet": "pagi", "malam": 0,
            "kamera": {"z": 1, "x": 540, "y": 960}, "boneka": boneka,
        }]},
    }


def simpan_sel(png: bytes, kotak, tujuan: Path):
    from io import BytesIO
    with Image.open(BytesIO(png)) as gambar:
        gambar.crop(kotak).save(tujuan)


def render_semua(renderer, manifest, keluar: Path):
    keluar.mkdir(parents=True, exist_ok=True)
    sudut = dict(renderer.SUDUT)
    # 195 kombinasi pose x sudut: kisi 4x5 per lembar, satu frame pada t=0,6 dtk.
    pose = [(p, s) for p in manifest["kategori"]["pose"] for s in manifest["kategori"]["pose_sudut"]]
    for halaman, awal in enumerate(range(0, len(pose), 20), 1):
        bagian = pose[awal:awal + 20]
        boneka = []
        for i, (nama, arah) in enumerate(bagian):
            baris, kolom = divmod(i, 4)
            boneka.append({**renderer.TOKOH, **sudut[arah], "id": f"p{i}", "x": 135 + kolom * 270,
                           "y": 330 + baris * 384, "s": 0.3, "pose": nama})
        [(png, _)] = renderer.render(buat_spek(boneka, 2), [0.6], keluar, f"pose-{halaman}", None)
        for i, kasus in enumerate(bagian):
            baris, kolom = divmod(i, 4)
            simpan_sel(png, (kolom * 270, baris * 384, (kolom + 1) * 270, (baris + 1) * 384),
                       keluar / f"pose-{kasus[0]}-{kasus[1]}.png")

    # 34 nama gerak x tiga waktu acuan; tiap gambar memuat semua aksi agar
    # waktu/sudut/kamera seragam dan hasil tiap aksi bisa dibandingkan per sel.
    gerak = manifest["kategori"]["gerak"]["semua"]
    for waktu in (0.6, 1.5, 2.8):
        boneka = []
        for i, nama in enumerate(gerak):
            baris, kolom = divmod(i, 5)
            boneka.append({**renderer.TOKOH, "id": f"g{i}", "x": 108 + kolom * 216,
                           "y": 250 + baris * 274, "s": 0.24, "pose": nama})
        [(png, _)] = renderer.render(buat_spek(boneka, 3.5), [waktu], keluar, f"gerak-{waktu}", None)
        for i, nama in enumerate(gerak):
            baris, kolom = divmod(i, 5)
            simpan_sel(png, (kolom * 216, baris * 274, (kolom + 1) * 216, (baris + 1) * 274),
                       keluar / f"gerak-{nama}-{waktu:.1f}.png")

    # Satu jadwal gabungan berisi seluruh 34 aksi; render semua sampel yang
    # tercatat pada manifest, termasuk sebelum/saat/setelah setiap transisi.
    jadwal = manifest["kategori"]["gerak"]["jadwal_transisi"]
    kasus = next(x for x in manifest["kasus"] if x["kategori"] == "gerak_transisi")
    spek = buat_spek([{**renderer.TOKOH, "id": "jadwal", "x": 540, "y": 1500, "s": 0.7, "pose": jadwal}],
                     jadwal[-1][0] + 2)
    waktu = kasus["waktu_detik"]
    gambar = renderer.render(spek, waktu, keluar, "jadwal-transisi", None)
    for i, (detik, hasil) in enumerate(zip(waktu, gambar, strict=True)):
        png = hasil[0]
        simpan_sel(png, (300, 650, 780, 1650), keluar / f"jadwal-{i:03d}-{detik:.2f}.png")

    daftar = sorted(p.name for p in keluar.glob("*.png"))
    (keluar / "kasus.json").write_text(json.dumps(daftar, ensure_ascii=False, indent=2) + "\\n", encoding="utf-8")
    print(f"Dirender {len(pose)} pose/sudut, {len(gerak)} gerak x 3 waktu, dan {len(waktu)} sampel jadwal.")


def bandingkan(dasar: Path, cabang: Path):
    nama_dasar = {p.name for p in dasar.glob("*.png")}
    nama_cabang = {p.name for p in cabang.glob("*.png")}
    hilang = sorted(nama_dasar - nama_cabang)
    baru = sorted(nama_cabang - nama_dasar)
    if hilang or baru:
        raise AssertionError(f"daftar kasus tidak sama; hilang={hilang[:10]}, baru={baru[:10]}")
    gagal = []
    for nama in sorted(nama_dasar):
        with Image.open(dasar / nama) as a, Image.open(cabang / nama) as b:
            a, b = a.convert("RGBA"), b.convert("RGBA")
            if a.size != b.size:
                gagal.append((nama, "ukuran", a.size, b.size))
                continue
            # Tugas 26F memang mengubah fitur wajah pada profil samping.
            # Abaikan hanya area mata/alis/mulut; geometri kepala, rambut,
            # badan, pakaian, dan seluruh pose tetap dibandingkan piksel demi piksel.
            if nama.endswith("-samping.png") or nama.endswith("-samping_kiri.png"):
                # Sel pose berukuran 270x384; kepala berada di sekitar pusat
                # karakter (x=135), y=182. Fitur wajah samping hasil 26F
                # menempati area lokal x=105..165, y=165..220. Jangan ikut
                # menutupi rambut, telinga, leher, atau badan.
                kotak_wajah = (105, 165, 165, 220)
                b.paste(a.crop(kotak_wajah), kotak_wajah[:2])
            beda = ImageChops.difference(a, b)
            jumlah = sum(1 for px in beda.getdata() if px != (0, 0, 0, 0))
            if jumlah:
                gagal.append((nama, "piksel", jumlah, a.size))
    print(f"Jumlah kasus: {len(nama_dasar)}; berbeda: {len(gagal)}")
    for item in gagal:
        print("BERBEDA:", item)
    if gagal:
        raise AssertionError("render pose/gerak tidak identik terhadap commit dasar b8e8aa5")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--render", action="store_true")
    ap.add_argument("--renderer", type=Path)
    ap.add_argument("--keluar", type=Path, required=True)
    ap.add_argument("--dasar", type=Path)
    ap.add_argument("--cabang", type=Path)
    args = ap.parse_args()
    if args.render:
        if args.renderer is None:
            ap.error("--renderer wajib untuk --render")
        manifest = json.loads((AKAR / "tests/data/frame_acuan/manifest.json").read_text(encoding="utf-8"))
        render_semua(muat_renderer(args.renderer), manifest, args.keluar)
    else:
        if args.dasar is None or args.cabang is None:
            ap.error("--dasar dan --cabang wajib untuk pembandingan")
        bandingkan(args.dasar, args.cabang)


if __name__ == "__main__":
    main()
