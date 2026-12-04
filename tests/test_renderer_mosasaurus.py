"""Kontrak komponen mosasaurus: anatomi siluet dan parameter menerkam."""
from newmotion.domain.katalog_renderer import katalog
from newmotion.domain.katalog_renderer import CERITA_BENDA_JS


def test_mosasaurus_terdaftar_dengan_parameter_terkam_yang_dapat_dianimasikan():
    info = katalog()["mosasaurus"]
    assert "terkam" in info["parameter"]
    assert "terkam" in info["animasi"]
    assert "arah" in info["parameter"]
    assert "reptil laut pemburu" in info["keterangan"]


def test_mosasaurus_memiliki_empat_sirip_rahang_dan_ekor_bergelombang():
    sumber = CERITA_BENDA_JS.read_text(encoding="utf-8")
    awal = sumber.index('else if (j === "mosasaurus")')
    akhir = sumber.index('else if (j === "ikan")', awal)
    cabang = sumber[awal:akhir]
    assert "const sirip=(" in cabang
    assert cabang.count("sirip(") == 4
    assert "v(o.terkam" in cabang
    assert "scale('+arah+' 1)" in cabang
    assert "Math.sin(fase-2.55+u*2.55)" in cabang
    assert "filter=" not in cabang
