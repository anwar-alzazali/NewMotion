"""Kontrak pemisahan modul antrean naskah dan kompatibilitas entry point."""
import json

from newmotion.application import antrean_naskah as A
from newmotion.application import penulis_naskah, revisi_naskah, status_antrean
from newmotion.application import telegram_antrean, validasi_naskah


def test_tanggung_jawab_dimiliki_modul_yang_tepat():
    assert status_antrean.status_baru.__module__ == status_antrean.__name__
    assert status_antrean.kartu.__module__ == status_antrean.__name__
    assert status_antrean.atur.__module__ == status_antrean.__name__
    assert validasi_naskah.normalisasi.__module__ == validasi_naskah.__name__
    assert validasi_naskah.validasi.__module__ == validasi_naskah.__name__
    assert validasi_naskah.kebijakan_naskah.__module__ == validasi_naskah.__name__
    assert penulis_naskah.buat_naskah.__module__ == penulis_naskah.__name__
    assert revisi_naskah.simpan_revisi.__module__ == revisi_naskah.__name__
    assert revisi_naskah.simpan_contoh_disetujui.__module__ == revisi_naskah.__name__
    assert telegram_antrean.tg.__module__ == telegram_antrean.__name__
    assert telegram_antrean.tombol_kartu.__module__ == telegram_antrean.__name__
    assert telegram_antrean.perbarui_kartu.__module__ == telegram_antrean.__name__
    assert A.proses.__module__ == A.__name__


def test_entry_point_lama_tetap_mengekspor_nama_yang_digunakan():
    assert A.status_baru is status_antrean.status_baru
    assert A.kartu is status_antrean.kartu
    assert A.atur is status_antrean.atur
    assert A.normalisasi is validasi_naskah.normalisasi
    assert A.validasi is validasi_naskah.validasi
    assert A.kebijakan_naskah is validasi_naskah.kebijakan_naskah
    assert A.tg is telegram_antrean.tg
    assert A.tombol_kartu is telegram_antrean.tombol_kartu
    assert A.teks_tinjauan is telegram_antrean.teks_tinjauan
    assert A._PATH_SKILL == penulis_naskah._PATH_SKILL
    assert callable(A.buat_naskah)
    assert callable(A.simpan_revisi)
    assert callable(A.simpan_contoh_disetujui)


def test_penyimpanan_status_menjaga_format_json_lama(tmp_path):
    status = status_antrean.status_baru("uji", "Judul", "telegram")
    naskah = {"judul": "Judul", "paragraf": [{"teks": "Isi"}]}

    status_antrean.tulis_berkas_antrean(tmp_path, status, naskah)

    assert json.loads((tmp_path / "status.json").read_text(encoding="utf-8")) == status
    assert json.loads((tmp_path / "naskah.json").read_text(encoding="utf-8")) == naskah
    assert (tmp_path / "status.json").read_text(encoding="utf-8").endswith("\n")
    assert (tmp_path / "naskah.json").read_text(encoding="utf-8").endswith("\n")


def test_entry_point_mempertahankan_urutan_pembaruan_telegram_dan_berkas(tmp_path, monkeypatch):
    kejadian = []
    monkeypatch.setattr(A, "perbarui_kartu", lambda status: kejadian.append("telegram"))
    monkeypatch.setattr(
        A,
        "tulis_berkas_antrean",
        lambda folder, status, naskah: kejadian.append("berkas"),
    )

    A._tulis(tmp_path, {"id": "uji"}, None, True)

    assert kejadian == ["telegram", "berkas"]
