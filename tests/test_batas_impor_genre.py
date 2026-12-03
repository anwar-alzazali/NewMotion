"""Kontrak arah dependensi: paket genre tidak bergantung pada application."""
import ast
from pathlib import Path


AKAR = Path(__file__).resolve().parents[1]


def _impor_modul(berkas: Path) -> set[str]:
    pohon = ast.parse(berkas.read_text(encoding="utf-8"), filename=str(berkas))
    hasil = set()
    for simpul in ast.walk(pohon):
        if isinstance(simpul, ast.Import):
            hasil.update(alias.name for alias in simpul.names)
        elif isinstance(simpul, ast.ImportFrom) and simpul.module:
            hasil.add(simpul.module)
    return hasil


def test_paket_genre_tidak_mengimpor_application():
    akar = AKAR / "newmotion" / "paket_genre"
    pelanggaran = {
        str(berkas.relative_to(AKAR)): sorted(
            nama for nama in _impor_modul(berkas)
            if nama == "newmotion.application" or nama.startswith("newmotion.application.")
        )
        for berkas in akar.rglob("*.py")
    }
    pelanggaran = {jalur: impor for jalur, impor in pelanggaran.items() if impor}
    assert not pelanggaran, f"paket genre tidak boleh mengimpor application: {pelanggaran}"


def test_domain_tidak_mengimpor_application_atau_paket_genre():
    akar = AKAR / "newmotion" / "domain"
    pelanggaran = {}
    for berkas in akar.rglob("*.py"):
        salah = sorted(
            nama for nama in _impor_modul(berkas)
            if nama == "newmotion.application"
            or nama.startswith("newmotion.application.")
            or nama == "newmotion.paket_genre"
            or nama.startswith("newmotion.paket_genre.")
        )
        if salah:
            pelanggaran[str(berkas.relative_to(AKAR))] = salah
    assert not pelanggaran, f"domain harus independen dari application dan paket genre: {pelanggaran}"


def test_application_menggunakan_pintu_pengarah_inti_dan_kontrak_domain():
    from newmotion.application.pengarah_inti import arahkan_naskah
    from newmotion.domain.genre import PaketGenre
    from newmotion.domain.katalog_renderer import katalog_subjek
    from newmotion.domain.katalog_suara import katalog_suara
    from newmotion.domain.kemampuan_tokoh import kemampuan
    from newmotion.domain.kebutuhan_renderer import validasi_kebutuhan
    from newmotion.domain.tata_letak import tata_shot

    assert callable(arahkan_naskah)
    assert PaketGenre.__module__ == "newmotion.domain.genre"
    assert callable(katalog_subjek) and callable(katalog_suara)
    assert callable(kemampuan) and callable(validasi_kebutuhan) and callable(tata_shot)
