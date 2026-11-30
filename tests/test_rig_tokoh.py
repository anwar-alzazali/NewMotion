"""Uji kontrak rig opt-in tanpa menyentuh renderer atau frame lama."""

import pytest

from newmotion.domain.rig_tokoh import (
    GalatRig,
    RigTokoh,
    RuasRig,
    rig_diaktifkan,
    validasi_rig,
)


def _rig():
    return RigTokoh(ruas=(
        RuasRig("badan", None, 215, (10, 20), 90, bagian="badan"),
        RuasRig("bahu_kanan", "badan", 12, (0, -5), bagian="bahu", lapisan=2),
        RuasRig("lengan_atas_kanan", "bahu_kanan", 85, (8, 0), 20,
                -45, 120, 1, 3, "lengan"),
        RuasRig("lengan_bawah_kanan", "lengan_atas_kanan", 80, (85, 0),
                30, -10, 145, 1, 4, "lengan"),
        RuasRig("pinggul_kanan", "badan", 10, (0, 15), bagian="pinggul"),
        RuasRig("kaki_kanan", "pinggul_kanan", 100, (5, 0), bagian="kaki"),
        RuasRig("sepatu_kanan", "kaki_kanan", 24, (0, 100), bagian="sepatu"),
    ))


def test_kontrak_rig_menyimpan_hierarki_dan_batas_sendi():
    rig = _rig()
    assert validasi_rig(rig) == ()
    assert rig.ruas[1].induk == "badan"
    assert rig.ruas[2].induk == "bahu_kanan"
    assert rig.ruas[2].panjang == 85
    assert (rig.ruas[2].batas_min, rig.ruas[2].batas_maks) == (-45, 120)


def test_rig_tidak_aktif_tanpa_opt_in_eksplisit():
    rig = _rig()
    assert rig_diaktifkan(rig) is None
    assert rig_diaktifkan(rig, opt_in=False) is None
    assert rig_diaktifkan(rig, opt_in=True) is rig


@pytest.mark.parametrize("ruas,pesan", [
    ((RuasRig("akar", None, 10), RuasRig("akar", None, 0)), "ID ruas duplikat"),
    ((RuasRig("akar", None, 0), RuasRig("anak", "hilang", 4)), "induk tidak ditemukan"),
    ((RuasRig("akar", "anak", 4), RuasRig("anak", "akar", 4)), "siklus hierarki"),
    ((RuasRig("akar", None, 0), RuasRig("anak", "akar", 0)), "panjang ruas harus positif"),
    ((RuasRig("akar", None, 0), RuasRig("anak", "akar", 4, sudut=40,
                                        batas_min=-20, batas_maks=20)),
     "sudut melampaui batas sendi"),
])
def test_validator_menolak_kontrak_rig_yang_tidak_sah(ruas, pesan):
    assert any(pesan in masalah for masalah in validasi_rig(RigTokoh(ruas=ruas)))


def test_aktivasi_opt_in_menolak_rig_tidak_valid():
    rig = RigTokoh(ruas=(RuasRig("anak", "induk_hilang", 10),))
    with pytest.raises(GalatRig, match="induk tidak ditemukan"):
        rig_diaktifkan(rig, opt_in=True)


def test_rig_mendukung_badan_dua_ruas_tanpa_skinning():
    rig = RigTokoh(ruas=(
        RuasRig("badan_bawah", None, 90, bagian="badan"),
        RuasRig("badan_atas", "badan_bawah", 90, bagian="badan"),
    ), ruas_badan=2)
    assert validasi_rig(rig) == ()



@pytest.mark.parametrize("panjang", [0, -1, float("inf"), float("nan")])
def test_validator_menolak_panjang_akar_tidak_valid(panjang):
    rig = RigTokoh(ruas=(RuasRig("akar", None, panjang),))
    assert any("panjang ruas harus positif dan finite" in masalah
               for masalah in validasi_rig(rig))


@pytest.mark.parametrize("arah", [True, False, 0, 2])
def test_validator_menolak_arah_tekuk_nonkanonis(arah):
    rig = RigTokoh(ruas=(RuasRig("akar", None, 10, arah_tekuk=arah),))
    assert any("arah_tekuk harus -1 atau 1" in masalah
               for masalah in validasi_rig(rig))


def test_validator_menolak_nilai_geometri_nonangka_tanpa_typeerror():
    rig = RigTokoh(ruas=(RuasRig("akar", None, 10, pivot=("x", 0)),))
    assert any("nilai geometri harus finite" in masalah
               for masalah in validasi_rig(rig))


@pytest.mark.parametrize("pivot", [(0,), (0, 1, 2)])
def test_validator_menolak_pivot_bukan_dua_koordinat(pivot):
    rig = RigTokoh(ruas=(RuasRig("akar", None, 10, pivot=pivot),))
    assert any("nilai geometri harus finite" in masalah
               for masalah in validasi_rig(rig))
