"""Uji render integrasi motor/setang dan duduk kursi/sofa untuk Tugas 26G."""

from __future__ import annotations

import math
from pathlib import Path

from playwright.sync_api import sync_playwright


AKAR = Path(__file__).resolve().parents[1]


def _render(spek: dict, nama: str, waktu: list[float]) -> list[dict]:
    from newmotion.pipeline.html.pembentuk import buat_html

    hasil = AKAR / "hasil" / "uji_tokoh"
    hasil.mkdir(parents=True, exist_ok=True)
    html = hasil / f"{nama}.html"
    html.write_text(
        buat_html(spek, str(AKAR / "newmotion" / "data" / "kisah")),
        encoding="utf-8",
    )
    rekaman: list[dict] = []
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page(
                viewport={"width": 1080, "height": 1920},
                device_scale_factor=1,
            )
            galat: list[str] = []
            page.on("pageerror", lambda error: galat.append(str(error)))
            page.goto("file://" + str(html.resolve()))
            page.evaluate("document.fonts.ready")
            page.wait_for_timeout(250)
            for t in waktu:
                page.evaluate(
                    """(t) => {
                      window.__tanganBoneka = {};
                      window.__catatBoneka = [];
                      setT(t);
                    }""",
                    t,
                )
                catatan = page.evaluate("window.__catatBoneka")
                rekaman.append({"t": t, "catatan": catatan})
            browser.close()
        assert not galat, "galat runtime render: " + "; ".join(galat)
    finally:
        html.unlink(missing_ok=True)
    return rekaman


def _spek(aset: dict, tokoh: dict) -> dict:
    return {
        "genre": "cerita_umum",
        "konteks_konten": "umum",
        "latar": "gelap",
        "musik": False,
        "stempel": False,
        "dekor": False,
        "durasi": 2,
        "cerita": {
            "shot": [{
                "at": 0,
                "horizon": 1990,
                "palet": "pagi",
                "debu": 0,
                "kamera": {"z": 1, "x": 540, "y": 960},
                "benda": [aset],
                "boneka": [tokoh],
            }]
        },
    }


def test_26g_motor_kedua_tangan_dan_kaki_menempel_anchor_awal_tengah_akhir():
    aset = {
        "jenis": "motor",
        "id": "motor-26g",
        "x": 540,
        "y": 1500,
        "s": 1,
        "anchor_data": [
            {
                "id": "jok",
                "peran": "dudukan",
                "posisi": [-36, -250],
                "orientasi": 90,
                "tag": ["aset.dudukan"],
                "kompatibel_dengan": ["tokoh.pinggul"],
                "aturan_koneksi": [{
                    "peran_tujuan": "pinggul",
                    "jarak_maks": 8,
                    "selisih_orientasi_maks": 30,
                }],
            },
            *[
                {
                    "id": nama,
                    "peran": "pijakan",
                    "posisi": posisi,
                    "orientasi": 0,
                    "tag": ["aset.pijakan"],
                    "kompatibel_dengan": ["tokoh.telapak"],
                    "aturan_koneksi": [{
                        "peran_tujuan": "telapak",
                        "jarak_maks": 6,
                        "selisih_orientasi_maks": 45,
                    }],
                }
                for nama, posisi in (
                    ("pijakan-kiri", [44, -108]),
                    ("pijakan-kanan", [56, -108]),
                )
            ],
            *[
                {
                    "id": nama,
                    "peran": "pegangan",
                    "posisi": posisi,
                    "orientasi": 0,
                    "tag": ["aset.pegangan"],
                    "kompatibel_dengan": ["tokoh.tangan"],
                    "aturan_koneksi": [{
                        "peran_tujuan": "tangan",
                        "jarak_maks": 10,
                        "selisih_orientasi_maks": 60,
                    }],
                }
                for nama, posisi in (
                    ("setang-kiri", [118, -334]),
                    ("setang-kanan", [110, -330]),
                )
            ],
        ],
    }
    tokoh = {
        "id": "pengendara-26g",
        "x": 540,
        "y": 1500,
        "s": 1,
        "hidup": False,
        "kait": "motor-26g",
        "pose": "mengendarai_motor",
    }
    hasil = _render(_spek(aset, tokoh), "bukti-26g-motor", [0.0, 0.8, 1.6])
    assert len(hasil) == 3
    for sampel in hasil:
        assert len(sampel["catatan"]) == 1
        galat = sampel["catatan"][0]["kait_galat"]
        assert galat is not None, f"jalur anchor motor tidak aktif pada t={sampel['t']}"
        assert galat["pegang"] is not None and galat["pegang"] <= 1.0, (
            f"tangan tidak menempel setang pada t={sampel['t']}: {galat}"
        )
        assert galat["pijak"] is not None and galat["pijak"] <= 1.0, (
            f"kaki tidak menempel pijakan pada t={sampel['t']}: {galat}"
        )


def test_26g_duduk_kursi_anchor_dudukan_wajib_dan_lutut_stabil():
    aset = {
        "jenis": "kursi",
        "id": "kursi-26g",
        "x": 540,
        "y": 1500,
        "s": 1,
        "anchor_data": [{
            "id": "alas-duduk",
            "peran": "dudukan",
            "posisi": [0, -130],
            "orientasi": 0,
            "tag": ["aset.dudukan"],
            "kompatibel_dengan": ["tokoh.pinggul"],
            "aturan_koneksi": [{
                "peran_tujuan": "pinggul",
                "jarak_maks": 8,
                "selisih_orientasi_maks": 30,
            }],
        }],
    }
    tokoh = {
        "id": "orang-duduk-26g",
        "x": 540,
        "y": 1500,
        "s": 1,
        "hidup": False,
        "kait": "kursi-26g",
        "pose": "duduk",
        "rig_opt_in": True,
    }
    hasil = _render(_spek(aset, tokoh), "bukti-26g-kursi", [0.0, 0.8, 1.6])
    lutut = []
    for sampel in hasil:
        assert len(sampel["catatan"]) == 1
        sendi = sampel["catatan"][0]["sendi"]
        assert sendi and len(sendi["kaki"]) == 2, "sendi lutut tidak tercatat"
        lutut.append([kaki[1] for kaki in sendi["kaki"]])
    for sebelumnya, sekarang in zip(lutut, lutut[1:]):
        for a, b in zip(sebelumnya, sekarang):
            assert math.dist(a, b) <= 1.0, (
                f"lutut meloncat antar-frame: {a} -> {b}"
            )
