"""Kontrak pemindahan renderer frame ke paket pipeline."""

import sys
from pathlib import Path

AKAR = Path(__file__).resolve().parents[1]
MESIN_VIDEO = AKAR / "mesin-video"
if str(MESIN_VIDEO) not in sys.path:
    sys.path.insert(0, str(MESIN_VIDEO))

from papan import render as render_lama  # noqa: E402
from newmotion.pipeline.frame import periksa_html, render_cepat  # noqa: E402
from newmotion.pipeline.frame import render as render_baru  # noqa: E402


def test_implementasi_frame_dimiliki_pipeline_baru():
    assert Path(render_baru.__file__).resolve() == (
        AKAR / "newmotion" / "pipeline" / "frame" / "render.py"
    )
    assert render_baru.render_cepat is render_cepat
    assert render_baru.periksa_html is periksa_html


def test_jalur_papan_lama_hanya_mengekspor_shim_kompatibilitas():
    sumber = (MESIN_VIDEO / "papan" / "render.py").read_text(encoding="utf-8")
    assert "def render_cepat" not in sumber
    assert "def periksa_html" not in sumber
    assert render_lama.render_cepat is render_cepat
    assert render_lama.periksa_html is periksa_html


def test_kontrak_fungsi_render_tidak_berubah():
    import inspect

    assert str(inspect.signature(render_cepat)) == "(html, durasi, out, fps=30)"
    assert str(inspect.signature(periksa_html)) == (
        "(html, durasi_paksa=None, pratinjau=None, awalan_output=None)"
    )

def test_shim_dapat_diimpor_dari_cli_lama_tanpa_paket_terpasang(tmp_path):
    import subprocess

    perintah = (
        "import sys; "
        f"sys.path.insert(0, {str(MESIN_VIDEO)!r}); "
        "from papan.render import render_cepat, periksa_html; "
        "assert callable(render_cepat) and callable(periksa_html)"
    )
    hasil = subprocess.run(
        [sys.executable, "-S", "-c", perintah],
        cwd=tmp_path,
        capture_output=True,
        text=True,
    )
    assert hasil.returncode == 0, hasil.stderr
