"""Uji perilaku solver rig JavaScript melalui runtime yang dipakai renderer."""

import json
from pathlib import Path
import shutil
import subprocess

import pytest


def test_batas_sendi_mengubah_geometri_dan_residual_ik():
    node = shutil.which("node")
    if node is None:
        pytest.skip("Node.js tidak tersedia")
    akar = Path(__file__).resolve().parents[1]
    sumber = akar / "mesin-video" / "papan" / "cerita_rig.js"
    program = r"""
const fs = require("fs");
global.window = {};
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
eval(fs.readFileSync(process.argv[1], "utf8"));
const rig = window.buatRendererRig({ clamp });
const bebas = rig.selesaikanDuaRuas([0, 0], [100, 0], 60, 60);
const terbatas = rig.selesaikanDuaRuas([0, 0], [100, 0], 60, 60, 1,
  { min: 0, maks: 0 });
process.stdout.write(JSON.stringify({ bebas, terbatas }));
"""
    hasil = subprocess.run(
        [node, "-e", program, str(sumber)],
        check=True, capture_output=True, text=True,
    )
    data = json.loads(hasil.stdout)
    bebas, terbatas = data["bebas"], data["terbatas"]

    assert bebas["terjangkau"] is True
    assert bebas["sisa"] < 0.5
    assert terbatas["sudut"][0] == pytest.approx(0)
    assert terbatas["siku"] == pytest.approx([60, 0])
    assert terbatas["ujung"] != pytest.approx([100, 0])
    assert terbatas["terjangkau"] is False
    assert terbatas["sisa"] > 0.5
    assert terbatas["panjang"] == [60, 60]
