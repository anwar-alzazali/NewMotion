"""Kontrak perilaku renderer kamera setelah dipisahkan dari renderer efek."""
import json
import shutil
import subprocess
from pathlib import Path

import pytest


def test_zoom_hentakan_dan_guncangan_mempertahankan_perhitungan_lama():
    node = shutil.which("node")
    if node is None:
        pytest.skip("Node.js tidak tersedia")
    akar = Path(__file__).resolve().parents[1]
    sumber = akar / "newmotion" / "renderer" / "kamera" / "cerita_kamera.js"
    program = r"""
const fs = require("fs");
const assert = require("assert");
global.window = {};
const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const balik = (u, c = 2.0) => {
  u = clamp(u);
  const q = u - 1;
  return 1 + (c + 1) * q * q * q + c * q * q;
};
const v = (x, t, d, bawaan) => x == null ? bawaan : x;
eval(fs.readFileSync(process.argv[1], "utf8"));
const kamera = window.buatRendererKamera({ v, balik });
const bawaan = kamera.kamera({}, 0, 1);
const bergerak = kamera.kamera({
  kamera: {
    z: 2, x: 500, y: 700,
    hentak: [[0, 0.5]],
    guncang: [[0, 20]]
  }
}, 0.2, 1);
const batasGuncang = kamera.kamera({
  kamera: { z: 1, x: 100, y: 200, guncang: [[0, 50]] }
}, 0.4, 1);
assert.deepStrictEqual(bawaan, { z: 1, kx: 540, ky: 960 });
assert.strictEqual(bergerak.z, 3);
assert.ok(Math.abs(bergerak.kx - 500.5991058121472) < 1e-10);
assert.ok(Math.abs(bergerak.ky - 700.0026766017556) < 1e-10);
assert.deepStrictEqual(batasGuncang, { z: 1, kx: 100, ky: 200 });
process.stdout.write(JSON.stringify({ bawaan, bergerak, batasGuncang }));
"""
    hasil = subprocess.run(
        [node, "-e", program, str(sumber)],
        check=True,
        capture_output=True,
        text=True,
    )
    data = json.loads(hasil.stdout)
    assert data["bawaan"] == {"z": 1, "kx": 540, "ky": 960}
    assert data["bergerak"]["z"] == 3
    assert data["batasGuncang"] == {"z": 1, "kx": 100, "ky": 200}
