"""Uji runtime transisi pose bertipe di renderer JavaScript."""

import json
from pathlib import Path
import shutil
import subprocess

import pytest


AKAR = Path(__file__).resolve().parents[1]
POSE = AKAR / "newmotion" / "renderer" / "tokoh" / "cerita_pose.js"


def test_transisi_menghaluskan_sudut_dan_mengganti_hadap_di_titik_tengah():
    node = shutil.which("node")
    if node is None:
        pytest.skip("Node.js tidak tersedia")
    program = r"""
const fs = require("fs");
global.window = {};
eval(fs.readFileSync(process.argv[1], "utf8"));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, f) => a + (b - a) * f;
const halus = (f) => { f = clamp(f, 0, 1); return f * f * (3 - 2 * f); };
const sentak = halus;
const renderer = window.buatRendererPose({ clamp, mix, halus, sentak,
  BADAN: "#777", warna: () => "#777", ik2: () => [], keT: () => [], rng: () => 0,
  INK: "#000", bajuDetail: () => "", rendererRig: { urutkanLapisan: () => [] } });
const tokoh = { _gabungan: true, pose: [
  [0, { aksi: "jalan", hadap: "depan", pandang: -20 }],
  [1, { aksi: "jalan", hadap: "belakang", pandang: 20 }]
] };
const awal = renderer.poseKini(tokoh, 1.224, false);
const tengah = renderer.poseKini(tokoh, 1.225, false);
const akhir = renderer.poseKini(tokoh, 1.226, false);
process.stdout.write(JSON.stringify({ awal, tengah, akhir }));
""";
    hasil = subprocess.run([node, "-e", program, str(POSE)], check=True, capture_output=True, text=True)
    data = json.loads(hasil.stdout)
    assert data["awal"]["hadap"] == "depan"
    assert data["tengah"]["hadap"] == "depan"
    assert data["akhir"]["hadap"] == "belakang"
    assert -20 < data["awal"]["pandang"] < 20
    assert data["akhir"]["pandang"] > data["awal"]["pandang"]
