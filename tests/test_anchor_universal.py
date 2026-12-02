"""Uji kontrak anchor universal dan transformasi aset."""

import json
from pathlib import Path

import pytest

from newmotion.domain.anchor import (
    Anchor,
    AturanKoneksi,
    GalatAnchor,
    TransformasiAset,
    periksa_koneksi,
    transformasikan_anchor,
    validasi_daftar_anchor,
    wajib_valid_anchor,
)


AKAR = Path(__file__).resolve().parents[1]


def _anchor(peran="dudukan", posisi=(10.0, 20.0)):
    return Anchor(
        id="anchor-1",
        posisi=posisi,
        orientasi=0.0,
        tag=("aset.dudukan",),
        kompatibel_dengan=("tokoh.pinggul",),
        aturan_koneksi=(AturanKoneksi("pinggul", 8.0, 30.0),),
        peran=peran,
    )


def test_fixture_anchor_mencakup_peran_universal():
    data = json.loads((AKAR / "tests/data/anchor_universal.json").read_text())
    anchor = tuple(
        Anchor(
            id=a["id"],
            posisi=tuple(a["posisi"]),
            orientasi=a["orientasi"],
            tag=tuple(a["tag"]),
            kompatibel_dengan=tuple(a["kompatibel_dengan"]),
            aturan_koneksi=tuple(AturanKoneksi(**r) for r in a["aturan_koneksi"]),
            peran=a["peran"],
        )
        for a in data["anchor"]
    )
    assert {a.peran for a in anchor} == {
        "dudukan", "tepi_depan", "pijakan", "pegangan", "bidang_dorong"
    }
    wajib_valid_anchor(anchor)


def test_transformasi_anchor_mengikuti_transformasi_aset():
    hasil = transformasikan_anchor(
        _anchor(posisi=(10.0, 0.0)),
        TransformasiAset(posisi=(100.0, 200.0), skala=2.0, rotasi=90.0),
    )
    assert hasil.posisi == pytest.approx((100.0, 220.0))
    assert hasil.orientasi == pytest.approx(90.0)


def test_transformasi_anchor_menerapkan_cermin_dan_poros():
    hasil = transformasikan_anchor(
        _anchor(posisi=(10.0, -62.0)),
        TransformasiAset(posisi=(100.0, 200.0), skala=2.0, rotasi=90.0,
                         cermin_x=True, poros_rotasi=(0.0, -62.0)),
    )
    assert hasil.posisi == pytest.approx((100.0, 118.0))
    assert hasil.orientasi == pytest.approx(90.0)


def test_koneksi_memeriksa_kompatibilitas_jarak_dan_orientasi():
    sumber = transformasikan_anchor(_anchor(), TransformasiAset())
    tujuan = transformasikan_anchor(
        Anchor(
            id="pinggul",
            posisi=(14.0, 24.0),
            orientasi=10.0,
            tag=("tokoh.pinggul",),
            kompatibel_dengan=("aset.dudukan",),
            peran="pinggul",
        ),
        TransformasiAset(),
    )
    hasil = periksa_koneksi(sumber, tujuan)
    assert hasil.cocok is True
    assert hasil.jarak == pytest.approx(5.656854249)
    assert hasil.ambang == 8.0
    assert hasil.selisih_orientasi == 10.0


def test_koneksi_melaporkan_target_tidak_cocok_dan_jarak_di_luar_ambang():
    sumber = transformasikan_anchor(_anchor(), TransformasiAset())
    tujuan = transformasikan_anchor(
        Anchor("target", (40.0, 20.0), 100.0, ("tokoh.lain",),
               ("aset.lain",), peran="pinggul"),
        TransformasiAset(),
    )
    hasil = periksa_koneksi(sumber, tujuan)
    assert hasil.cocok is False
    assert hasil.jarak == 30.0
    assert hasil.ambang == 8.0
    assert "tag tujuan tidak kompatibel" in hasil.alasan
    assert "jarak anchor melampaui ambang" in hasil.alasan
    assert "orientasi anchor melampaui ambang" in hasil.alasan


def test_validator_menolak_id_ganda_dan_transformasi_tidak_valid():
    assert "ID anchor duplikat" in validasi_daftar_anchor((_anchor(), _anchor()))
    with pytest.raises(GalatAnchor, match="skala positif"):
        transformasikan_anchor(_anchor(), TransformasiAset(skala=0))
