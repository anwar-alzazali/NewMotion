"""Kontrak aksi dorong mobil dan titik kaitnya."""
import sys
from pathlib import Path

import pytest

AKAR = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(AKAR / "mesin-video"))
sys.path.insert(0, str(AKAR / "mesin-video" / "papan"))

from karakter.gerak import GERAK_BERULANG, jadwal_gerak  # noqa: E402
from karakter.integrasi import integrasikan_spec, integrasikan_tokoh  # noqa: E402
from newmotion.application.kemampuan_tokoh import kemampuan, teks_kemampuan_tokoh  # noqa: E402


def test_dorong_mobil_terdaftar_sebagai_aksi_berulang():
    assert "dorong_mobil" in GERAK_BERULANG
    assert jadwal_gerak("dorong_mobil") == [[0.0, "dorong_mobil"]]


def test_integrasi_meneruskan_id_mobil_ke_titik_kait_renderer():
    boneka = {}
    hasil = integrasikan_tokoh(
        boneka,
        {"gerak": "dorong_mobil", "kait": "mobil-1"},
        durasi=3.0,
    )
    assert hasil["pose"] == [[0.0, "dorong_mobil"]]
    assert hasil["kait"] == "mobil-1"


def test_integrasi_menerima_id_kendaraan_lama_di_luar_objek_karakter():
    boneka = {"kendaraan_id": "mobil-2"}
    hasil = integrasikan_tokoh(boneka, {"gerak": "dorong_mobil"}, durasi=3.0)
    assert hasil["kait"] == "mobil-2"


def test_dorong_mobil_wajib_memiliki_id_titik_kait():
    with pytest.raises(ValueError, match="memerlukan karakter.kait"):
        integrasikan_tokoh({}, {"gerak": "dorong_mobil"}, durasi=3.0)


def test_katalog_kemampuan_membedakan_kait_dorong_dari_kait_duduk():
    data = kemampuan()
    assert "dorong_mobil" in data["aksi"]
    assert "mobil_luar" in data["kait_dorong"]
    assert data["kait"]["mobil_luar"] == "samping"
    teks = teks_kemampuan_tokoh()
    assert "titik kait dorong: mobil_luar" in teks
    assert "bisa dinaiki/diduduki (kait):" in teks


def test_integrasi_spec_memastikan_titik_kait_merujuk_mobil_luar():
    spec = {
        "durasi": 3.0,
        "cerita": {
            "shot": [{
                "at": 0,
                "benda": [{"id": "mobil-1", "jenis": "mobil_luar", "x": 540, "y": 1500}],
                "boneka": [{"karakter": {"gerak": "dorong_mobil", "kait": "mobil-1"}}],
            }]
        },
    }
    hasil = integrasikan_spec(spec)
    assert hasil["cerita"]["shot"][0]["boneka"][0]["kait"] == "mobil-1"


def test_integrasi_spec_menolak_titik_kait_ke_benda_bukan_mobil():
    spec = {
        "durasi": 3.0,
        "cerita": {
            "shot": [{
                "at": 0,
                "benda": [{"id": "benda-1", "jenis": "motor", "x": 540, "y": 1500}],
                "boneka": [{"karakter": {"gerak": "dorong_mobil", "kait": "benda-1"}}],
            }]
        },
    }
    with pytest.raises(ValueError, match="mobil_luar"):
        integrasikan_spec(spec)
