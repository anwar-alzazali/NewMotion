"""Lapisan newmotion/renderer: lokasi sumber JS dan batas ketergantungan."""
import re
from pathlib import Path

from newmotion.renderer.objek import CERITA_BENDA_JS

AKAR = Path(__file__).resolve().parents[1]


def test_renderer_benda_berada_di_lapisan_renderer():
    assert CERITA_BENDA_JS.is_file()
    assert CERITA_BENDA_JS.relative_to(AKAR).as_posix() == "newmotion/renderer/objek/cerita_benda.js"
    assert not (AKAR / "mesin-video" / "papan" / "cerita_benda.js").exists()


def test_renderer_tidak_mengimpor_paket_genre():
    pola = re.compile(r"^\\s*(from|import)\\s+newmotion\\.paket_genre", re.M)
    for berkas in (AKAR / "newmotion" / "renderer").rglob("*.py"):
        assert not pola.search(berkas.read_text(encoding="utf-8")), berkas


def test_html_memuat_benda_dari_lapisan_renderer():
    import sys
    sys.path.insert(0, str(AKAR / "mesin-video"))
    from papan import pembentuk_html
    sumber = Path(pembentuk_html.__file__).read_text(encoding="utf-8")
    assert "JALUR_OBJEK" in sumber
    assert Path(pembentuk_html.JALUR_OBJEK, "cerita_benda.js").is_file()
