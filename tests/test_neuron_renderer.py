"""Uji kontrak komponen neuron yang dianimasikan oleh waktu renderer."""
from __future__ import annotations

from newmotion.domain.katalog_renderer import katalog_subjek


def test_neuron_terdaftar_dan_parameter_geraknya_dapat_dianimasikan():
    data = katalog_subjek()["neuron"]
    assert "aktif" in data["animasi"]
    assert "kecepatan" in data["animasi"]


def test_impuls_neuron_dihitung_dari_waktu_render():
    from pathlib import Path

    sumber = (Path(__file__).resolve().parents[1] / "mesin-video/papan/cerita_benda.js").read_text(encoding="utf-8")
    cabang = sumber.split('j === "neuron"', 1)[1].split('return `<g data-j=', 1)[0]
    assert "t * Math.max(0, kecepatan)" in cabang
    assert "% 1" in cabang
    assert "window.requestAnimationFrame" not in cabang
