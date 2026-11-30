"""Kontrak pemisahan tanggung jawab antrean naskah."""

from newmotion.application import (
    alur_antrean_naskah,
    antrean_naskah,
    penulisan_naskah,
    revisi_naskah,
    status_antrean,
    telegram_antrean,
    validasi_naskah,
)


def test_setiap_tanggung_jawab_memiliki_modul_pemilik():
    assert status_antrean.status_baru.__module__ == status_antrean.__name__
    assert validasi_naskah.normalisasi.__module__ == validasi_naskah.__name__
    assert validasi_naskah.validasi.__module__ == validasi_naskah.__name__
    assert penulisan_naskah.buat_naskah.__module__ == penulisan_naskah.__name__
    assert revisi_naskah.simpan_revisi.__module__ == revisi_naskah.__name__
    assert telegram_antrean.tg.__module__ == telegram_antrean.__name__
    assert alur_antrean_naskah.proses.__module__ == alur_antrean_naskah.__name__


def test_fasad_lama_mempertahankan_kontrak_pemanggil():
    assert antrean_naskah.status_baru is status_antrean.status_baru
    assert antrean_naskah.validasi is validasi_naskah.validasi
    assert antrean_naskah.normalisasi is validasi_naskah.normalisasi
    # Fasad membungkus layanan agar AKAR lama tetap dapat diinjeksi pemanggil.
    assert antrean_naskah.tombol_kartu is telegram_antrean.tombol_kartu
    assert callable(antrean_naskah.simpan_revisi)
    assert callable(antrean_naskah.simpan_contoh_disetujui)
    assert callable(antrean_naskah.buat_naskah)
    assert callable(antrean_naskah.proses)


def test_orkestrasi_menggunakan_layanan_yang_diinjeksikan():
    import inspect

    parameter = inspect.signature(alur_antrean_naskah.proses).parameters
    assert {"_pembuat", "_telegram", "_perbarui"} <= set(parameter)
