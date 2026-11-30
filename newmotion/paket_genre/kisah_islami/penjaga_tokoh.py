"""Penjaga adab tokoh untuk kontrak rencana NewMotion.

Asal aturan: sutradara/paket_genre/kisah_islami/penjaga.py dan
sutradara/paket_genre/kisah_islami/PANDUAN_GAYA.md.
Penjaga ini hanya aktif melalui kait paket genre Kisah Islami.
"""
from __future__ import annotations

from dataclasses import dataclass
import re
from typing import Any

NAMA_TAMPIL = {
    "nabi": "nur",
    "rasul": "nur",
    "malaikat": "cahaya_malaikat",
    "sahabat": "wajah_cahaya",
}
KATEGORI_SAKRAL = frozenset(NAMA_TAMPIL)
KATEGORI_ALLAH = frozenset({"allah", "tuhan", "sang_pencipta"})


@dataclass(frozen=True)
class TemuanAdab:
    """Satu pelanggaran aturan penggambaran tokoh."""

    tingkat: str
    kode: str
    pesan: str


def _daftar(nilai: Any) -> list:
    return nilai if isinstance(nilai, list) else []


def _periksa_roster_semantik(rencana: dict) -> list[TemuanAdab]:
    """Periksa roster tokoh baru sebelum adapter visual mengubahnya menjadi boneka."""
    daftar_tokoh = rencana.get("tokoh")
    if not isinstance(daftar_tokoh, list):
        return [TemuanAdab(
            "GAGAL", "ROSTER_TOKOH_TIDAK_VALID",
            "rencana_cerita.tokoh harus berupa daftar objek",
        )]

    temuan: list[TemuanAdab] = []
    for nomor, tokoh in enumerate(daftar_tokoh, start=1):
        if not isinstance(tokoh, dict):
            temuan.append(TemuanAdab(
                "GAGAL", "IDENTITAS_TOKOH_TIDAK_VALID",
                f"Tokoh semantik ke-{nomor} harus berupa objek",
            ))
            continue

        nama = str(tokoh.get("nama", tokoh.get("id", f"tokoh-{nomor}")))
        kategori = str(tokoh.get("kategori", "")).strip().lower().replace("-", "_").replace(" ", "_")
        tampil = tokoh.get("tampil")
        if kategori in KATEGORI_ALLAH or nama.strip().lower() in {
            "allah", "allah swt", "tuhan", "sang pencipta",
        }:
            temuan.append(TemuanAdab(
                "GAGAL", "ALLAH_TIDAK_DIVISUALKAN",
                f"{nama}: Allah tidak boleh divisualisasikan dalam bentuk apa pun",
            ))
            continue

        wajib = NAMA_TAMPIL.get(kategori)
        if wajib and tampil != wajib:
            temuan.append(TemuanAdab(
                "GAGAL", "CARA_TAMPIL_TOKOH_SUCI",
                f"{nama} ({kategori}) wajib tampil '{wajib}', bukan '{tampil}'",
            ))
        elif not wajib and tampil in {"nur", "cahaya_malaikat", "wajah_cahaya"}:
            temuan.append(TemuanAdab(
                "GAGAL", "BENTUK_CAHAYA_SALAH",
                f"{nama} ({kategori or 'kategori tidak diisi'}) tidak boleh memakai bentuk khusus '{tampil}'",
            ))
    return temuan


def _periksa_benda_manusia_dalam_konteks_sakral(rencana: Any) -> list[TemuanAdab]:
    """Cegah renderer manusia mengambil identitas tokoh sakral dalam satu shot.

    Pemeriksaan ini sengaja berbasis keberadaan tokoh sakral pada narasi shot,
    bukan kedekatan kata kerja/jabatan. Renderer tunggal seperti pemimpin dan
    penggali tidak boleh dipakai ketika shot menyebut nabi, rasul, malaikat,
    atau sahabat. Siluet kelompok tetap memiliki aturan khusus untuk sahabat.
    """
    if not isinstance(rencana, dict):
        return []
    cerita = rencana.get("cerita")
    shot_list = cerita.get("shot") if isinstance(cerita, dict) else None
    if not isinstance(shot_list, list):
        return []

    pola_tokoh_sakral = re.compile(
        r"\b(?:rasulullah|rasul|nabi(?:\s+\w+)?|malaikat(?:\s+\w+)?|"
        r"jibril|mikail|israfil|abu bakar|umar|utsman|usman|"
        r"ali bin abi thalib|sahabat)\b",
        re.IGNORECASE,
    )
    pola_sahabat = re.compile(
        r"\b(?:sahabat|abu bakar|umar|utsman|usman|ali bin abi thalib)\b",
        re.IGNORECASE,
    )
    jenis_manusia_tunggal = {"pemimpin", "penggali", "genangan_tubuh"}
    jenis_kelompok = {"kerumunan", "arus", "naungan_kelompok"}
    jenis_manusia = jenis_manusia_tunggal | jenis_kelompok
    temuan: list[TemuanAdab] = []

    for nomor, shot in enumerate(shot_list):
        if not isinstance(shot, dict):
            continue
        narasi = shot.get("_narasi") or shot.get("narasi") or shot.get("subtitle")
        if not isinstance(narasi, str) or not narasi.strip():
            continue

        kalimat = [
            bagian.strip()
            for bagian in re.split(r"(?<=[.!?;])\s+|\n+", narasi)
            if bagian.strip()
        ]
        menyebut_tokoh_sakral = bool(pola_tokoh_sakral.search(narasi))
        menyebut_sahabat = bool(pola_sahabat.search(narasi))
        benda = shot.get("benda") if isinstance(shot.get("benda"), list) else []
        for item in benda:
            if not isinstance(item, dict):
                continue
            jenis = item.get("jenis")
            if jenis not in jenis_manusia:
                continue

            alasan = ""
            if jenis in {"genangan_tubuh", "naungan_kelompok"} and menyebut_tokoh_sakral:
                alasan = (
                    "siluet manusia umum untuk konsep abstrak tidak boleh tampil "
                    "dalam shot yang menyebut nabi, rasul, malaikat, atau sahabat"
                )
            elif jenis in jenis_manusia_tunggal and menyebut_tokoh_sakral:
                # Pengecualian hanya jika narasi secara eksplisit mengenalkan
                # sosok manusia lain pada kalimat terpisah yang tidak menyebut
                # tokoh sakral. Tanpa penanda ini, renderer dianggap berisiko
                # mengambil identitas tokoh sakral.
                pola_peran = (
                    r"\b(?:pemimpin|pemuka|raja|panglima)\b"
                    if jenis == "pemimpin"
                    else r"\b(?:penggali|menggali|digali|menggerogoti|mengikis)\b"
                )
                ada_sosok_lain_eksplisit = any(
                    re.search(pola_peran, bagian, re.IGNORECASE)
                    and not pola_tokoh_sakral.search(bagian)
                    for bagian in kalimat
                )
                if not ada_sosok_lain_eksplisit:
                    alasan = (
                        "renderer manusia tunggal tidak boleh dipakai dalam shot "
                        "yang menyebut tokoh sakral tanpa narasi eksplisit tentang "
                        "sosok manusia lain"
                    )
            elif jenis in jenis_kelompok and menyebut_sahabat:
                alasan = (
                    "shot menyebut sahabat; siluet kelompok tidak boleh "
                    "mengambil identitas mereka"
                )

            if alasan:
                temuan.append(TemuanAdab(
                    "GAGAL", "BENDA_MANUSIA_TOKOH_SAKRAL",
                    f"shot {nomor}: benda {jenis!r} tidak aman untuk narasi ini: {alasan}",
                ))
        # Figuran berwajah (npc) di shot yang menyebut tokoh sakral bisa terbaca sebagai sosok itu.
        boneka = shot.get("boneka") if isinstance(shot.get("boneka"), list) else []
        if menyebut_tokoh_sakral and any(isinstance(o, dict) and o.get("npc") is not None for o in boneka):
            temuan.append(TemuanAdab(
                "GAGAL", "FIGURAN_TOKOH_SAKRAL",
                f"shot {nomor}: figuran berwajah tidak boleh tampil di shot yang menyebut tokoh sakral",
            ))
    return temuan

def periksa_adab_tokoh(rencana: Any) -> list[TemuanAdab]:
    """Periksa identitas tokoh dan cara tampilnya sebelum job diteruskan ke renderer.

    Kontrak shot:
    - shot.nur[] hanya boleh merujuk nabi/rasul.
    - shot.cahaya_malaikat[] hanya boleh merujuk malaikat.
    - shot.tokoh[] tidak boleh memuat nabi/rasul/malaikat.
    - Sahabat tampil sebagai tokoh bertubuh dengan mode='wajah_cahaya'.
    """
    if not isinstance(rencana, dict):
        return []
    rencana_semantik = rencana.get("rencana_cerita")
    if isinstance(rencana_semantik, dict) and not _daftar(rencana.get("peran")):
        return (
            _periksa_roster_semantik(rencana_semantik)
            + _periksa_benda_manusia_dalam_konteks_sakral(rencana)
        )

    peran_list = _daftar(rencana.get("peran"))
    if not peran_list:
        # Format papan lama tetap dijaga oleh adapter paket, bukan oleh inti renderer.
        from .penjaga_tokoh_legacy import periksa_tokoh_suci

        return (
            [
                TemuanAdab("GAGAL", "TOKOH_SAKRAL_FORMAT_LAMA", str(item))
                for item in periksa_tokoh_suci(rencana)
            ]
            + _periksa_benda_manusia_dalam_konteks_sakral(rencana)
        )

    temuan: list[TemuanAdab] = []
    peran = {
        str(item.get("id")): item
        for item in peran_list
        if isinstance(item, dict) and item.get("id") is not None
    }

    for item in peran_list:
        if not isinstance(item, dict):
            continue
        pid = str(item.get("id", "tanpa_id"))
        nama = str(item.get("nama", pid))
        kategori = str(item.get("kategori", "")).strip().lower()
        tampil = item.get("tampil")
        if kategori in KATEGORI_ALLAH or nama.strip().lower() in {"allah", "allah swt", "tuhan", "sang pencipta"}:
            temuan.append(TemuanAdab("GAGAL", "ALLAH_TIDAK_DIVISUALKAN",
                                     f"{nama}: Allah tidak boleh divisualisasikan dalam bentuk apa pun"))
            continue
        wajib = NAMA_TAMPIL.get(kategori)
        if wajib and tampil != wajib:
            temuan.append(TemuanAdab("GAGAL", "CARA_TAMPIL_TOKOH_SUCI",
                                     f"{nama} ({kategori}) wajib tampil '{wajib}', bukan '{tampil}'"))
        if not wajib and tampil in {"nur", "cahaya_malaikat", "wajah_cahaya"}:
            temuan.append(TemuanAdab("GAGAL", "BENTUK_CAHAYA_SALAH",
                                     f"{nama} ({kategori or 'kategori tidak diisi'}) tidak boleh memakai bentuk khusus '{tampil}'"))

    for nomor_beat, beat in enumerate(_daftar(rencana.get("beat"))):
        if not isinstance(beat, dict):
            continue
        for nomor_shot, shot in enumerate(_daftar(beat.get("shot"))):
            if not isinstance(shot, dict):
                continue
            lokasi = f"beat {nomor_beat} shot {nomor_shot}"
            for tokoh in _daftar(shot.get("tokoh")):
                if not isinstance(tokoh, dict):
                    continue
                pid = str(tokoh.get("peran", ""))
                identitas = peran.get(pid)
                if identitas is None:
                    continue
                kategori = str(identitas.get("kategori", "")).strip().lower()
                nama = str(identitas.get("nama", pid))
                if kategori in {"nabi", "rasul", "malaikat"}:
                    temuan.append(TemuanAdab("GAGAL", "TOKOH_SUCI_BERTUBUH",
                                             f"{lokasi}: {nama} tidak boleh masuk daftar tokoh bertubuh"))
                elif kategori == "sahabat" and tokoh.get("mode") != "wajah_cahaya":
                    temuan.append(TemuanAdab("GAGAL", "SAHABAT_TANPA_WAJAH_CAHAYA",
                                             f"{lokasi}: {nama} harus berupa tubuh berbaju dengan mode wajah_cahaya"))
                elif kategori not in KATEGORI_SAKRAL and tokoh.get("mode") == "wajah_cahaya":
                    temuan.append(TemuanAdab("GAGAL", "WAJAH_CAHAYA_SALAH",
                                             f"{lokasi}: mode wajah_cahaya hanya untuk sahabat"))

            for cahaya in _daftar(shot.get("nur")):
                if not isinstance(cahaya, dict):
                    continue
                pid = str(cahaya.get("peran", ""))
                identitas = peran.get(pid)
                if identitas is None or str(identitas.get("kategori", "")).lower() not in {"nabi", "rasul"}:
                    nama = identitas.get("nama", pid) if identitas else pid
                    temuan.append(TemuanAdab("GAGAL", "PILAR_NUR_BUKAN_NABI",
                                             f"{lokasi}: pilar nur hanya untuk nabi/rasul; rujukan '{nama}' tidak sah"))

            for cahaya in _daftar(shot.get("cahaya_malaikat")):
                if not isinstance(cahaya, dict):
                    continue
                pid = str(cahaya.get("peran", ""))
                identitas = peran.get(pid)
                if identitas is None or str(identitas.get("kategori", "")).lower() != "malaikat":
                    nama = identitas.get("nama", pid) if identitas else pid
                    temuan.append(TemuanAdab("GAGAL", "BERKAS_CAHAYA_BUKAN_MALAIKAT",
                                             f"{lokasi}: berkas cahaya khusus malaikat tidak boleh dipakai oleh '{nama}'"))

    temuan.extend(_periksa_benda_manusia_dalam_konteks_sakral(rencana))
    return temuan


def wajib_lulus_adab_tokoh(rencana: Any) -> None:
    """Gerbang gagal-tertutup untuk pemanggil yang membutuhkan pengecualian eksplisit."""
    temuan = periksa_adab_tokoh(rencana)
    if temuan:
        rincian = "\n".join(f"- [{x.kode}] {x.pesan}" for x in temuan)
        raise ValueError("Rencana melanggar adab penggambaran tokoh:\n" + rincian)


# ---------------------------------------------------------------------------
# Pemeriksaan kompatibilitas format papan lama
# ---------------------------------------------------------------------------
# Implementasi dipusatkan di modul penjaga aktif. Nama publik lama dipertahankan
# agar pemanggil yang belum dimigrasikan tetap aman selama masa transisi.

import os
import re
import unicodedata
from dataclasses import dataclass
from typing import Any, Iterator

# Tingkat: 0 = Allah, 1 = nabi/rasul/malaikat, 2 = sahabat/keluarga nabi.
ALLAH, NABI_MALAIKAT, SAHABAT = 0, 1, 2
NAMA_TINGKAT = {ALLAH: "Allah", NABI_MALAIKAT: "nabi/rasul/malaikat", SAHABAT: "sahabat/keluarga nabi"}

# Field yang menyatakan identitas sebuah sosok (bukan teks yang ditampilkan sebagai tulisan).
FIELD_IDENTITAS = ("nama", "tokoh", "identitas", "karakter", "nama_tokoh", "peran", "siapa", "sosok")

# Benda cerita.js yang berupa sosok manusia (identitas pada benda lain = papan nama/tulisan).
BENDA_SOSOK = {"penggali", "pemimpin", "kerumunan", "saf", "jenazah", "bayang_misteri"}
BENDA_CAHAYA = {"nur"}

_PROPHETS = (
    "adam", "idris", "nuh", "hud", "saleh", "shaleh", "shalih", "salih", "ibrahim", "luth", "lut",
    "ismail", "ishaq", "ishak", "yaqub", "yakub", "yusuf", "ayyub", "ayub", "syuaib", "syuab",
    "musa", "harun", "zulkifli", "dzulkifli", "daud", "dawud", "sulaiman", "ilyas", "ilyasa",
    "alyasa", "yunus", "zakaria", "zakariya", "yahya", "isa", "muhammad",
)

_RE_ALLAH = re.compile(r"\b(allah|tuhan|rabb|sang pencipta|allah swt|allah taala)\b")
_RE_NABI = re.compile(
    r"\b(nabi|nabiyullah|rasul|rasulullah|rasul allah|malaikat|malakul maut|jibril|jibrail|"
    r"mikail|mikael|mikal|israfil|izrail|azrail|munkar|nakir|raqib|atid|harut|marut|ruhul qudus)\b"
    r"|alaihissalam|alaihimussalam|alaihis salam|shallallahu|sallallahu|\bsaw\b|\bs a w\b|\ba s\b"
)
_RE_SAHABAT = re.compile(
    r"\b(sahabat nabi|sahabat rasul|sahabat rasulullah|ummul mukminin|ummul muminin|ahlul bait|"
    r"radhiyallahu|radiyallahu|radhiallahu|r a|"
    r"abu bakar|abu bakr|umar bin (al )?khatt?ab|utsman bin affan|usman bin affan|uthman bin affan|"
    r"ali bin abi th?alib|khadijah binti khuwailid|aisyah binti abu bakar|fatimah az ?zahra|"
    r"hamzah bin abdul mut?th?alib|bilal bin rabah|abu hurairah|abu qatadah|anas bin malik|"
    r"khalid bin (al )?walid|salman al ?farisi|abdullah bin masud|muadz bin jabal|muaz bin jabal|"
    r"zaid bin haritsah|saad bin abi waqq?ash|abu dzar|abu ubaidah|abdurrahman bin auf|"
    r"thalhah bin ubaidillah|zubair bin (al )?awwam|ibnu abbas|abdullah bin abbas|ibnu umar|"
    r"abdullah bin umar|hasan bin ali|husain bin ali|husein bin ali|asma binti abu bakar|ummu salamah|"
    r"hafshah binti umar|hafsah binti umar)\b"
)
# Honorifik bentuk lambang/Arab (diperiksa pada teks mentah, sebelum NFKC menguraikannya).
_LAMBANG_ALLAH = ("ﷻ", "ﷻ", "جل جلاله", "سبحانه وتعالى", "ﷻ")
_LAMBANG_NABI = ("ﷺ", "ﷶ", "ﷲ", "ﷺ", "صلى الله عليه وسلم", "عليه السلام")
_LAMBANG_SAHABAT = ("رضي الله عنه", "رضي الله عنها", "رضي الله عنهم")


def _normal(teks: str) -> str:
    t = unicodedata.normalize("NFKC", teks).casefold()
    t = re.sub(r"[‘’ʼʿʾ'`´]", "", t)  # apostrof/ain: mu'adz -> muadz
    t = re.sub(r"[^\w\s]|_", " ", t)  # titik/strip/kurung -> spasi ("a.s." -> "a s")
    return " ".join(t.split())


def tingkat_suci(nama: Any) -> int | None:
    """Tingkat tokoh suci yang ditunjuk sebuah string identitas, atau None bila bukan."""
    if not isinstance(nama, str) or not nama.strip():
        return None
    mentah = nama
    n = _normal(nama)
    if "dajjal" in n:  # "Al-Masih Ad-Dajjal" dll: bukan tokoh suci (punya gaya sendiri di cerita.js)
        return None
    if any(s in mentah for s in _LAMBANG_ALLAH) or _RE_ALLAH.search(n):
        return ALLAH
    if any(s in mentah for s in _LAMBANG_NABI) or _RE_NABI.search(n):
        return NABI_MALAIKAT
    # Nama nabi tanpa gelar: hanya bila SELURUH identitas = nama itu (mis. "Musa"), supaya
    # tokoh biasa seperti "Pak Yusuf" atau "Adam Malik" tidak ikut tertolak.
    if n in _PROPHETS:
        return NABI_MALAIKAT
    if any(s in mentah for s in _LAMBANG_SAHABAT) or _RE_SAHABAT.search(n):
        return SAHABAT
    return None


@dataclass(frozen=True)
class Pelanggaran:
    lokasi: str
    identitas: str
    tingkat: int
    alasan: str

    def __str__(self) -> str:
        return f"{self.lokasi}: {self.identitas!r} ({NAMA_TINGKAT[self.tingkat]}) -- {self.alasan}"


class TokohSuciDigambarError(ValueError):
    def __init__(self, pelanggaran: list[Pelanggaran]):
        self.pelanggaran = pelanggaran
        baris = "\n".join(f"  - {p}" for p in pelanggaran)
        super().__init__(
            f"DITOLAK penjaga tokoh suci: {len(pelanggaran)} sosok suci digambar tidak sesuai BATAS WAJIB "
            f"(nabi/malaikat = cahaya `nur` + nama; sahabat = `nur` atau boneka `gaya:\"siluet\"` tanpa wajah; "
            f"Allah tidak diwakili sosok apa pun):\n{baris}"
        )


def _kategori_nur(nama: str) -> str | None:
    """Bedakan nabi, malaikat, dan sahabat pada format lama yang belum punya tipe cahaya lengkap."""
    n = _normal(nama)
    if re.search(r"\b(malaikat|jibril|jibrail|mikail|mikael|israfil|izrail|azrail|munkar|nakir|raqib|atid|harut|marut)\b", n):
        return "malaikat"
    if _RE_SAHABAT.search(n):
        return "sahabat"
    if n in _PROPHETS or re.search(r"\b(nabi|nabiyullah|rasul|rasulullah)\b", n):
        return "nabi"
    return None

def _identitas(obj: dict) -> Iterator[tuple[str, str, int]]:
    for f in FIELD_IDENTITAS:
        t = tingkat_suci(obj.get(f))
        if t is not None:
            yield f, obj[f], t


def _bagian_jalur(v: Any) -> list[str]:
    """Setiap bagian jalur berkas (folder dan nama berkas tanpa ekstensi), '_'/'-' jadi spasi."""
    if not isinstance(v, str) or not v or v.startswith("data:"):
        return []
    bagian = [b for b in re.split(r"[\\/]", v.split("?")[0]) if b and b not in (".", "..")]
    if bagian:
        bagian[-1] = os.path.splitext(bagian[-1])[0]
    return [b.replace("_", " ").replace("-", " ") for b in bagian if b]


def _tingkat_jalur(v: Any) -> int | None:
    t = [x for x in (tingkat_suci(b) for b in _bagian_jalur(v)) if x is not None]
    return min(t) if t else None


def _cek_boneka(b: dict, lok: str, out: list[Pelanggaran]) -> None:
    gaya = b.get("gaya", "umum")
    for f, nama, t in _identitas(b):
        if t == SAHABAT:
            alasan = ("renderer format lama belum mendukung tubuh sahabat dengan wajah bercahaya; "
                      "siluet bukan pengganti mode wajah_cahaya")
        elif t == ALLAH:
            alasan = "Allah tidak boleh digambar dalam bentuk apa pun"
        else:
            alasan = f"boneka (gaya {gaya!r}) menggambar sosok; nabi/malaikat hanya boleh benda `nur` + nama"
        out.append(Pelanggaran(f"{lok}.{f}", nama, t, alasan))


def _cek_benda(o: dict, lok: str, out: list[Pelanggaran]) -> None:
    jenis = o.get("jenis")
    tj = tingkat_suci(jenis.replace("_", " ")) if isinstance(jenis, str) else None
    if tj is not None:
        out.append(Pelanggaran(f"{lok}.jenis", jenis, tj, "jenis benda berupa tokoh suci (bukan `nur`)"))
    if jenis in BENDA_CAHAYA:
        for f, nama, t in _identitas(o):
            if t == ALLAH:
                alasan = "Allah tidak boleh diwakili sosok, termasuk cahaya `nur`"
            elif _kategori_nur(nama) != "nabi":
                alasan = "format renderer lama hanya mendukung pilar nur untuk nabi; malaikat dan sahabat memerlukan bentuk visual tersendiri"
            else:
                continue
            out.append(Pelanggaran(f"{lok}.{f}", nama, t, alasan))
        return
    if jenis in BENDA_SOSOK:
        for f, nama, t in _identitas(o):
            out.append(Pelanggaran(f"{lok}.{f}", nama, t, f"benda bersosok manusia `{jenis}` diberi identitas tokoh suci"))


def _cek_gambar(o: dict, kunci_src: str, lok: str, out: list[Pelanggaran]) -> None:
    """Gambar raster/tokoh foto: isi piksel tak bisa diperiksa, tapi identitas & nama berkas bisa."""
    for f, nama, t in _identitas(o):
        out.append(Pelanggaran(f"{lok}.{f}", nama, t, "gambar/tokoh bergambar tidak boleh menampilkan tokoh suci"))
    for k in (kunci_src, "gambar", "folder"):
        t = _tingkat_jalur(o.get(k))
        if t is not None:
            out.append(Pelanggaran(f"{lok}.{k}", o.get(k), t, "nama berkas gambar menunjuk tokoh suci"))


def periksa_tokoh_suci(spek: Any) -> list[Pelanggaran]:
    """Kembalikan daftar pelanggaran (kosong = lulus). Tidak mengubah spek."""
    out: list[Pelanggaran] = []
    if not isinstance(spek, dict):
        return out
    if spek.get("tokoh"):
        tk = spek["tokoh"] if isinstance(spek["tokoh"], dict) else {"folder": spek["tokoh"]}
        _cek_gambar(tk, "gambar", "spek.tokoh", out)

    def jalan(node: Any, lok: str, dalam_boneka: bool = False) -> None:
        if isinstance(node, dict):
            if dalam_boneka:
                _cek_boneka(node, lok, out)
            elif "jenis" in node:
                _cek_benda(node, lok, out)
            if node.get("tipe") == "gambar":
                _cek_gambar(node, "src", lok, out)
            tl = _tingkat_jalur(node.get("latar_gambar"))
            if tl is not None:
                out.append(Pelanggaran(f"{lok}.latar_gambar", node["latar_gambar"], tl,
                                       "nama berkas gambar latar menunjuk tokoh suci"))
            for k, v in node.items():
                if k == "tokoh" and lok == "spek":
                    continue
                if isinstance(v, (dict, list)):
                    jalan(v, f"{lok}.{k}", dalam_boneka=(k == "boneka"))
        elif isinstance(node, list):
            for i, x in enumerate(node):
                # Item langsung dari list "boneka" = boneka; list bersarang tetap ditelusuri.
                jalan(x, f"{lok}[{i}]", dalam_boneka=dalam_boneka and isinstance(x, dict))

    jalan(spek, "spek")
    return out


def wajib_lulus_tokoh_suci(spek: Any) -> None:
    """Gerbang: lempar TokohSuciDigambarError bila ada pelanggaran."""
    p = periksa_tokoh_suci(spek)
    if p:
        raise TokohSuciDigambarError(p)
