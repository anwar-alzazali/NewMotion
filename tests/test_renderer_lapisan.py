"""Lapisan newmotion/renderer: lokasi sumber JS dan batas ketergantungan."""
import re
from pathlib import Path

from newmotion.renderer.latar import CERITA_LATAR_JS
from newmotion.renderer.objek import CERITA_BENDA_JS
from newmotion.renderer.tokoh import CERITA_POSE_JS, CERITA_RIG_JS, CERITA_WAJAH_JS
from newmotion.renderer.komposisi import CERITA_KAIT_JS, CERITA_PANGGUNG_JS
from newmotion.renderer.kamera import CERITA_KAMERA_JS
from newmotion.renderer.efek import CERITA_EFEK_JS
from newmotion.renderer.teks import CERITA_TEKS_JS
from newmotion.renderer.komponen_ui import KOMPONEN_DASAR_JS

AKAR = Path(__file__).resolve().parents[1]


def test_renderer_benda_berada_di_lapisan_renderer():
    assert CERITA_BENDA_JS.is_file()
    assert CERITA_BENDA_JS.relative_to(AKAR).as_posix() == "newmotion/renderer/objek/cerita_benda.js"
    assert not (AKAR / "mesin-video" / "papan" / "cerita_benda.js").exists()


def test_renderer_tokoh_berada_di_lapisan_renderer():
    assert CERITA_RIG_JS.is_file()
    assert CERITA_POSE_JS.is_file()
    assert CERITA_WAJAH_JS.is_file()
    assert CERITA_POSE_JS.relative_to(AKAR).as_posix() == "newmotion/renderer/tokoh/cerita_pose.js"
    assert not (AKAR / "mesin-video" / "papan" / "cerita_pose.js").exists()
    assert not (AKAR / "mesin-video" / "papan" / "cerita_wajah.js").exists()
    assert not (AKAR / "mesin-video" / "papan" / "cerita_rig.js").exists()

def test_renderer_tidak_mengimpor_paket_genre():
    pola = re.compile(r"^\s*(from|import)\s+newmotion\.paket_genre", re.M)
    for berkas in (AKAR / "newmotion" / "renderer").rglob("*.py"):
        assert not pola.search(berkas.read_text(encoding="utf-8")), berkas


def test_html_memuat_benda_dari_lapisan_renderer():
    import sys
    sys.path.insert(0, str(AKAR / "mesin-video"))
    from papan import pembentuk_html
    sumber = Path(pembentuk_html.__file__).read_text(encoding="utf-8")
    assert "JALUR_OBJEK" in sumber
    assert Path(pembentuk_html.JALUR_OBJEK, "cerita_benda.js").is_file()


def test_renderer_latar_berada_di_lapisan_renderer():
    assert CERITA_LATAR_JS.is_file()
    assert CERITA_LATAR_JS.relative_to(AKAR).as_posix() == "newmotion/renderer/latar/cerita_latar.js"
    assert not (AKAR / "mesin-video" / "papan" / "cerita_latar.js").exists()


def test_html_memuat_latar_dari_lapisan_renderer_tanpa_mengubah_urutan():
    import sys
    sys.path.insert(0, str(AKAR / "mesin-video"))
    from papan import pembentuk_html
    sumber = Path(pembentuk_html.__file__).read_text(encoding="utf-8")
    assert "JALUR_LATAR" in sumber
    assert Path(pembentuk_html.JALUR_LATAR, "cerita_latar.js").is_file()
    assert sumber.index("JALUR_LATAR, \"cerita_latar.js\"") < sumber.index("JALUR_OBJEK, \"cerita_benda.js\"")


def test_renderer_komposisi_berada_di_paket_baru():
    assert CERITA_PANGGUNG_JS.is_file()
    assert CERITA_KAIT_JS.is_file()
    assert CERITA_PANGGUNG_JS.relative_to(AKAR).as_posix() == "newmotion/renderer/komposisi/cerita_panggung.js"
    assert CERITA_KAIT_JS.relative_to(AKAR).as_posix() == "newmotion/renderer/komposisi/cerita_kait.js"
    assert not (AKAR / "mesin-video" / "papan" / "cerita_panggung.js").exists()
    assert not (AKAR / "mesin-video" / "papan" / "cerita_kait.js").exists()


def test_renderer_kamera_berada_di_paket_baru():
    assert CERITA_KAMERA_JS.is_file()
    assert CERITA_KAMERA_JS.relative_to(AKAR).as_posix() == "newmotion/renderer/kamera/cerita_kamera.js"


def test_html_memuat_kait_dan_kamera_sebelum_panggung():
    import sys
    sys.path.insert(0, str(AKAR / "mesin-video"))
    from papan import pembentuk_html
    sumber = Path(pembentuk_html.__file__).read_text(encoding="utf-8")
    urutan = [
        'JALUR_TOKOH, "cerita_rig.js"',
        'JALUR_KOMPOSISI, "cerita_kait.js"',
        'JALUR_TOKOH, "cerita_pose.js"',
        'JALUR_KAMERA, "cerita_kamera.js"',
        'JALUR_KOMPOSISI, "cerita_panggung.js"',
        '"papan", "cerita.js"',
    ]
    posisi = [sumber.index(item) for item in urutan]
    assert posisi == sorted(posisi)


def test_renderer_efek_berada_di_paket_baru():
    assert CERITA_EFEK_JS.is_file()
    assert CERITA_EFEK_JS.relative_to(AKAR).as_posix() == "newmotion/renderer/efek/cerita_efek.js"
    assert not (AKAR / "mesin-video" / "papan" / "cerita_efek.js").exists()


def test_renderer_teks_berada_di_paket_baru():
    assert CERITA_TEKS_JS.is_file()
    assert CERITA_TEKS_JS.relative_to(AKAR).as_posix() == "newmotion/renderer/teks/cerita_teks.js"
    assert not (AKAR / "mesin-video" / "papan" / "cerita_teks.js").exists()


def test_html_memuat_teks_efek_kamera_dan_panggung_dalam_urutan_asal():
    import sys
    sys.path.insert(0, str(AKAR / "mesin-video"))
    from papan import pembentuk_html
    sumber = Path(pembentuk_html.__file__).read_text(encoding="utf-8")
    urutan = [
        'JALUR_TEKS, "cerita_teks.js"',
        'JALUR_EFEK, "cerita_efek.js"',
        'JALUR_KAMERA, "cerita_kamera.js"',
        'JALUR_KOMPOSISI, "cerita_panggung.js"',
    ]
    posisi = [sumber.index(item) for item in urutan]
    assert posisi == sorted(posisi)


def test_renderer_komponen_ui_dasar_berada_di_paket_baru():
    assert KOMPONEN_DASAR_JS.is_file()
    assert KOMPONEN_DASAR_JS.relative_to(AKAR).as_posix() == "newmotion/renderer/komponen_ui/dasar.js"
