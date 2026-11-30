"""Kontrak pemisahan tanggung jawab antrean naskah."""
from __future__ import annotations

import json
from pathlib import Path

from newmotion.application import (
    antrean_naskah as A,
    antrean_status as S,
    antrean_telegram as T,
    penulisan_naskah as P,
    revisi_naskah as R,
    validasi_naskah as V,
)


def test_entry_point_tetap_menyediakan_api_lama():
    assert A.proses
    assert A.buat_naskah
    assert A.status_baru is S.status_baru
    assert A.kartu is S.kartu
    assert A.atur is S.atur
    assert A.validasi is V.validasi
    assert A.normalisasi is V.normalisasi
    assert A.tombol_kartu is T.tombol_kartu
    assert A.teks_tinjauan is T.teks_tinjauan
    assert A.simpan_revisi is R.simpan_revisi


def test_pemilik_status_validasi_penulisan_revisi_dan_telegram_terpisah():
    akar = Path(__file__).resolve().parents[1] / "newmotion" / "application"
    status = (akar / "antrean_status.py").read_text(encoding="utf-8")
    validasi = (akar / "validasi_naskah.py").read_text(encoding="utf-8")
    penulisan = (akar / "penulisan_naskah.py").read_text(encoding="utf-8")
    revisi = (akar / "revisi_naskah.py").read_text(encoding="utf-8")
    telegram = (akar / "antrean_telegram.py").read_text(encoding="utf-8")
    pengatur = (akar / "antrean_naskah.py").read_text(encoding="utf-8")

    assert "def status_baru(" in status and "def atur(" in status and "def kartu(" in status
    assert "def normalisasi(" in validasi and "def validasi(" in validasi
    assert "def kebijakan_naskah(" in validasi
    assert "def buat_naskah(" in penulisan
    assert "def simpan_revisi(" in revisi and "def simpan_contoh_disetujui(" in revisi
    assert "def tg(" in telegram and "def tombol_kartu(" in telegram
    assert "def teks_tinjauan(" in telegram and "def perbarui_kartu(" in telegram

    for simbol in ("def status_baru(", "def normalisasi(", "def validasi(", "def simpan_revisi(", "def tg("):
        assert simbol not in pengatur
    assert "def proses(" in pengatur


def test_wrapper_penulisan_meneruskan_lokasi_skill_yang_dapat_diubah(monkeypatch, tmp_path):
    jalur = tmp_path / "naskah.md"
    jalur.write_text("Skill uji", encoding="utf-8")
    monkeypatch.setattr(A, "_PATH_SKILL", jalur)
    panggilan = {}

    def palsu(*args, **kwargs):
        panggilan.update(kwargs)
        return {"judul": "Uji"}, None

    monkeypatch.setattr(P, "buat_naskah", palsu)
    A.buat_naskah("ide", "ide uji")
    assert panggilan["path_skill"] == jalur


def test_revisi_menyimpan_arsip_berurutan_dan_pelajaran(monkeypatch, tmp_path):
    antrean = tmp_path / "antrean" / "uji-revisi"
    antrean.mkdir(parents=True)
    akar = tmp_path / "repo"
    monkeypatch.setattr(R, "AKAR", akar)
    sebelum = {"judul": "Sebelum", "beat": [{"narasi": "Lama"}]}
    sesudah = {"judul": "Sesudah", "beat": [{"narasi": "Baru"}]}

    pertama = R.simpan_revisi(antrean, "perjelas pembuka", sebelum, sesudah)
    kedua = R.simpan_revisi(antrean, "perpendek penutup", sesudah, sebelum)

    assert pertama["nomor"] == 1
    assert kedua["nomor"] == 2
    assert json.loads((antrean / "revisi" / "0001.json").read_text(encoding="utf-8"))["sebelum"] == sebelum
    baris = (akar / "newmotion" / "application" / "data" / "pelajaran_naskah.jsonl").read_text(encoding="utf-8").splitlines()
    assert [json.loads(x)["nomor"] for x in baris] == [1, 2]


def test_contoh_naskah_disetujui_tidak_menimpa_arsip(monkeypatch, tmp_path):
    antrean = tmp_path / "antrean" / "uji-disetujui"
    antrean.mkdir(parents=True)
    monkeypatch.setattr(R, "AKAR", tmp_path / "repo")
    naskah = {"judul": "Contoh", "inti": "Inti", "beat": []}
    status = {"genre": "kisah_islami"}
    R.simpan_contoh_disetujui(antrean, naskah, status)
    tujuan = tmp_path / "repo" / "newmotion" / "application" / "data" / "contoh_naskah" / "uji-disetujui.json"
    awal = tujuan.read_text(encoding="utf-8")
    R.simpan_contoh_disetujui(antrean, {"judul": "Berubah"}, status)
    assert tujuan.read_text(encoding="utf-8") == awal
    assert json.loads(awal)["naskah"] == naskah


def test_adapter_telegram_tidak_mengirim_jika_token_tidak_ada(monkeypatch):
    monkeypatch.delenv("TELEGRAM_BOT_TOKEN", raising=False)
    assert T.tg("sendMessage", {"chat_id": "uji", "text": "uji"}) == {"ok": False}
