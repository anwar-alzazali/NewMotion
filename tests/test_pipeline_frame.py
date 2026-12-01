"""Kontrak render frame kanonis di NewMotion."""

from pathlib import Path

from newmotion.pipeline.frame import periksa_html, render_cepat
from newmotion.pipeline.frame import render as implementasi

AKAR = Path(__file__).resolve().parents[1]


def test_implementasi_frame_dimiliki_pipeline_baru():
    assert Path(implementasi.__file__).resolve() == AKAR / "newmotion/pipeline/frame/render.py"
    assert implementasi.render_cepat is render_cepat
    assert implementasi.periksa_html is periksa_html
    assert not (AKAR / "mesin-video/papan/render.py").exists()


def test_kontrak_fungsi_render_tidak_berubah():
    import inspect
    assert str(inspect.signature(render_cepat)) == "(html, durasi, out, fps=30)"
    assert str(inspect.signature(periksa_html)) == "(html, durasi_paksa=None, pratinjau=None, awalan_output=None)"


def test_render_frame_tidak_mengimpor_paket_lama():
    sumber = Path(implementasi.__file__).read_text(encoding="utf-8")
    assert "mesin-video" not in sumber
    assert "from papan" not in sumber
