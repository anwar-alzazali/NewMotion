"""Render kasus pose/gerak dengan renderer dari worktree, untuk banding piksel lintas-commit."""
from __future__ import annotations

import argparse
import importlib.util
import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw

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



# Kotak wajah profil diukur dari selisih RGB pada run 1971 (78/396 gambar).
# Tiap pasangan mengikuti perpindahan kepala akibat pose; kotak tidak diperlebar.
# Pose baru yang belum memiliki pengukuran tidak diberi masker (gagal-tertutup).
KOTAK_WAJAH_PROFIL = {
    "standar": {"samping": (143, 167, 160, 204), "samping_kiri": (110, 167, 128, 204)},
    "angkat_bahu": {"samping": (147, 168, 161, 207), "samping_kiri": (109, 168, 123, 207)},
    "condong": {"samping": (155, 169, 169, 207), "samping_kiri": (101, 169, 115, 207)},
    "duduk": {"samping": (143, 188, 160, 225), "samping_kiri": (110, 188, 128, 225)},
    "duduk_samping": {"samping": (150, 189, 165, 227), "samping_kiri": (105, 189, 122, 227)},
    "lemas": {"samping": (154, 171, 169, 210), "samping_kiri": (101, 171, 116, 210)},
    "mengendarai_motor": {"samping": (137, 187, 156, 224), "samping_kiri": (113, 187, 133, 224)},
    "menolong": {"samping": (173, 204, 196, 242), "samping_kiri": (74, 204, 97, 242)},
    "rebahan": {"samping": (32, 245, 69, 263), "samping_kiri": (201, 245, 238, 264)},
    "rebahan_hp": {"samping": (32, 245, 69, 263), "samping_kiri": (200, 245, 238, 262)},
    "tepuk_dahi": {"samping": (139, 166, 157, 202), "samping_kiri": (113, 166, 132, 202)},
}
KELOMPOK_POSE_WAJAH = {
    "berdiri": "standar", "berkacak": "standar", "doa": "standar", "dua_naik": "standar",
    "jelaskan": "standar", "kaget": "standar", "lambai": "standar", "pegang_gulungan": "standar",
    "pegang_hp": "standar", "pegang_karung_kecil": "standar", "pegang_kendi": "standar",
    "pegang_keranjang": "standar", "pegang_koin": "standar", "pegang_lentera": "standar",
    "pegang_roti": "standar", "pegang_surat": "standar", "pegang_tasbih": "standar",
    "pegang_tongkat": "standar", "silang": "standar", "stop": "standar",
    "tangan_dada": "standar", "telepon": "standar", "tepuk": "standar",
    "tunjuk": "standar", "tunjuk_atas": "standar", "tutup_wajah": "standar",
    "angkat_bahu": "angkat_bahu", "condong": "condong",
    "duduk": "duduk", "duduk_hp": "duduk", "duduk_tutup_wajah": "duduk",
    "peluk_lutut": "duduk", "duduk_samping": "duduk_samping", "lemas": "lemas",
    "mengendarai_motor": "mengendarai_motor", "menolong": "menolong",
    "rebahan": "rebahan", "rebahan_hp": "rebahan_hp", "tepuk_dahi": "tepuk_dahi",
}


def masker_wajah_profil(nama: str):
    if not nama.startswith("pose-"):
        return None
    for sudut in ("samping_kiri", "samping"):
        akhiran = f"-{sudut}.png"
        if nama.endswith(akhiran):
            pose = nama[len("pose-"):-len(akhiran)]
            kelompok = KELOMPOK_POSE_WAJAH.get(pose)
            if kelompok is None:
                return None
            return sudut, KOTAK_WAJAH_PROFIL[kelompok][sudut]
    return None


def selisih_di_luar_masker(a: Image.Image, b: Image.Image, masker):
    # RGBA penuh: selisih kanal alpha di luar wajah juga harus menggagalkan tes.
    beda = ImageChops.difference(a.convert("RGBA"), b.convert("RGBA"))
    if masker is None:
        return beda
    _, (x1, y1, x2, y2) = masker
    wilayah = Image.new("L", beda.size, 255)
    ImageDraw.Draw(wilayah).rectangle((x1, y1, x2 - 1, y2 - 1), fill=0)
    return Image.composite(beda, Image.new("RGBA", beda.size, (0, 0, 0, 0)), wilayah)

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
            masker = masker_wajah_profil(nama)
            beda = selisih_di_luar_masker(a, b, masker)
            jumlah = sum(1 for px in beda.getdata() if px != (0, 0, 0, 0))
            if jumlah:
                kotak = beda.getbbox()
                sudut = masker[0] if masker else "bukan_pose_profil"
                gagal.append((nama, "piksel_di_luar_masker", jumlah, a.size, "bbox", kotak,
                              "sudut", sudut, "masker", masker[1] if masker else None))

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
