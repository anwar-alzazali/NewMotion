"""Uji penerusan metadata rig dari karakter gabungan ke renderer."""

import pytest

from newmotion.renderer.tokoh.karakter.integrasi import integrasikan_tokoh


def _rig():
    return {
        "versi": 1,
        "ruas_badan": 1,
        "ruas": [
            {
                "id": "badan",
                "induk": None,
                "panjang": 100,
                "pivot": [0, 0],
                "sudut": 0,
                "batas_min": -180,
                "batas_maks": 180,
                "arah_tekuk": 1,
                "lapisan": 0,
                "bagian": "badan_atas",
            }
        ],
    }


def test_rig_tidak_diteruskan_tanpa_opt_in():
    boneka = {}
    integrasikan_tokoh(
        boneka,
        {"jenis": "pria", "rig_data": _rig(), "gerak": "berdiri"},
        2,
    )
    assert "rig_opt_in" not in boneka
    assert "rig_data" not in boneka


def test_rig_opt_in_diteruskan_dari_objek_karakter():
    boneka = {}
    integrasikan_tokoh(
        boneka,
        {"jenis": "pria", "rig_opt_in": True, "rig_data": _rig()},
        2,
    )
    assert boneka["rig_opt_in"] is True
    assert boneka["rig_data"] == _rig()
    assert boneka["rig_ruas_badan"] == 1


def test_rig_opt_in_mewajibkan_data_dan_menolak_geometri_tidak_sah():
    with pytest.raises(ValueError, match="rig_data wajib diisi"):
        integrasikan_tokoh({}, {"rig_opt_in": True}, 2)

    data = _rig()
    data["ruas"][0]["panjang"] = 0
    with pytest.raises(ValueError, match="panjang ruas harus positif"):
        integrasikan_tokoh({}, {"rig_opt_in": True, "rig_data": data}, 2)


def test_rig_opt_in_menerima_kunci_camel_case():
    boneka = {}
    integrasikan_tokoh(
        boneka,
        {"jenis": "pria", "rigOptIn": True, "rigData": _rig()},
        2,
    )
    assert boneka["rig_opt_in"] is True
    assert boneka["rig_data"] == _rig()
