"""Kontrak satu pintu render dan gerbang wajib adab/dalil."""
from __future__ import annotations

import ast
import importlib.util
import subprocess
from pathlib import Path

import pytest

from newmotion.application import gerbang_render


AKAR = Path(__file__).resolve().parents[1]


def test_pemanggilan_renderer_dipusatkan_di_satu_gateway(monkeypatch, tmp_path):
    panggilan = {}

    def palsu(perintah, **kwargs):
        panggilan["perintah"] = perintah
        panggilan["kwargs"] = kwargs
        return subprocess.CompletedProcess(perintah, 0, stdout="selesai", stderr="")

    monkeypatch.setattr(gerbang_render.subprocess, "run", palsu)
    papan = tmp_path / "papan.json"
    video = tmp_path / "hasil.mp4"
    html = tmp_path / "hasil.html"

    hasil = gerbang_render.render_papan(
        papan, video, html=html, tanpa_suara=True, capture_output=True, check=False
    )

    perintah = panggilan["perintah"]
    assert perintah[0] == gerbang_render.sys.executable
    assert Path(perintah[1]) == gerbang_render.RENDERER
    assert perintah[2:4] == [str(papan), "--html"]
    assert str(html) in perintah
    assert "--tanpa-suara" in perintah
    assert perintah[-2:] == ["-o", str(video)]
    assert panggilan["kwargs"]["cwd"] == gerbang_render.AKAR
    assert panggilan["kwargs"]["env"]["PYTHONPATH"].startswith(str(gerbang_render.AKAR))
    assert panggilan["kwargs"]["capture_output"] is True
    assert panggilan["kwargs"]["check"] is False
    assert hasil.returncode == 0


@pytest.mark.parametrize(
    ("jalur", "fungsi"),
    [
        ("newmotion/application/pratinjau_visual.py", "buat_pratinjau"),
        ("newmotion/application/produksi_final.py", "render"),
        ("newmotion/application/jalur_manual.py", "jalankan"),
    ],
)
def test_semua_jalur_application_memakai_gateway_yang_sama(jalur, fungsi):
    sumber = (AKAR / jalur).read_text(encoding="utf-8")
    pohon = ast.parse(sumber)
    definisi = next(
        node for node in ast.walk(pohon)
        if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) and node.name == fungsi
    )
    panggilan = [
        node for node in ast.walk(definisi)
        if isinstance(node, ast.Call) and isinstance(node.func, ast.Name)
        and node.func.id == "render_papan"
    ]
    assert panggilan, f"{jalur}:{fungsi} tidak menggunakan render_papan"
    assert "papan_buat.py" not in ast.get_source_segment(sumber, definisi)


def _muat_papan_buat():
    jalur = AKAR / "mesin-video" / "papan_buat.py"
    spek = importlib.util.spec_from_file_location("papan_buat_uji_gerbang", jalur)
    modul = importlib.util.module_from_spec(spek)
    spek.loader.exec_module(modul)
    return modul


def test_api_publik_buat_html_selalu_menjalankan_gerbang(monkeypatch):
    papan = _muat_papan_buat()
    diperiksa = []
    monkeypatch.setattr(papan, "jaga_spek", lambda spec: diperiksa.append(spec))
    monkeypatch.setattr(papan, "_buat_html_sudah_dijaga", lambda spec, dasar=".": "HTML")
    spek = {"genre": "kisah_islami"}

    assert papan.buat_html(spek, ".") == "HTML"
    assert diperiksa == [spek]
    with pytest.raises(TypeError):
        papan.buat_html(spek, ".", sudah_dijaga=True)


def test_gagal_gerbang_menghentikan_pembuatan_html(monkeypatch):
    papan = _muat_papan_buat()
    dibuat = []
    monkeypatch.setattr(
        papan, "jaga_spek",
        lambda spec: (_ for _ in ()).throw(papan.SpekDitolak(3)),
    )
    monkeypatch.setattr(
        papan, "_buat_html_sudah_dijaga",
        lambda spec, dasar=".": dibuat.append(True),
    )

    with pytest.raises(papan.SpekDitolak):
        papan.buat_html({"genre": "kisah_islami"})
    assert dibuat == []


def test_gateway_meneruskan_kegagalan_renderer_tanpa_menganggapnya_sukses(monkeypatch, tmp_path):
    def gagal(perintah, **kwargs):
        raise subprocess.CalledProcessError(3, perintah, stderr="RENDER DIBATALKAN")

    monkeypatch.setattr(gerbang_render.subprocess, "run", gagal)
    with pytest.raises(subprocess.CalledProcessError) as galat:
        gerbang_render.render_papan(tmp_path / "papan.json", tmp_path / "hasil.mp4")
    assert galat.value.stderr == "RENDER DIBATALKAN"
