"""Uji kesetaraan solver IK bersama terhadap rumus legacy pada sapuan arah 360°."""

import json
import shutil
import subprocess
from pathlib import Path

import pytest


AKAR = Path(__file__).resolve().parents[1]
RIG = AKAR / "newmotion" / "renderer" / "tokoh" / "cerita_rig.js"


@pytest.mark.parametrize("atas", [True, False])
def test_solver_ik_sama_dengan_legacy_di_semua_arah_dan_radius(atas):
    node = shutil.which("node")
    if node is None:
        pytest.skip("Node.js tidak tersedia")
    program = r"""
const fs = require("fs");
global.window = {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
eval(fs.readFileSync(process.argv[1], "utf8"));
const rig = window.buatRendererRig({ clamp });

// Salinan acuan rumus ik2 lama dari cerita_kait.js pada gpt/integrasi.
function ik2Lama(A, P, l1, l2, atas) {
  const dx = P[0] - A[0], dy = P[1] - A[1];
  const D = Math.min(l1 + l2 - 0.5,
    Math.max(Math.abs(l1 - l2) + 0.5, Math.hypot(dx, dy)));
  const b0 = Math.atan2(dy, dx);
  const a = Math.acos(clamp((l1*l1 + D*D - l2*l2) / (2*l1*D), -1, 1));
  const J1 = [A[0] + Math.cos(b0+a)*l1, A[1] + Math.sin(b0+a)*l1];
  const J2 = [A[0] + Math.cos(b0-a)*l1, A[1] + Math.sin(b0-a)*l1];
  const J = (J1[1] < J2[1]) === !!atas ? J1 : J2;
  const E = [A[0] + Math.cos(b0)*D, A[1] + Math.sin(b0)*D];
  return [J, E];
}
const hasil = [];
for (const radius of [0.1, 1, 20, 50, 99.5, 100, 120, 159.5, 160, 190, 199.5, 200, 220]) {
  for (let derajat = 0; derajat < 360; derajat += 1) {
    const a = derajat * Math.PI / 180;
    const A = [37, -91], P = [A[0] + Math.cos(a)*radius, A[1] + Math.sin(a)*radius];
    const lama = ik2Lama(A, P, 100, 100, __ATAS__);
    const baru = rig.ik2(A, P, 100, 100, __ATAS__);
    hasil.push({
      dSiku: Math.hypot(lama[0][0]-baru[0][0], lama[0][1]-baru[0][1]),
      dUjung: Math.hypot(lama[1][0]-baru[1][0], lama[1][1]-baru[1][1]),
      pilihSiku: (lama[0][1] < (A[1] + Math.sin(a)*Math.min(199.5, Math.max(0.5,radius)))) === __ATAS__
    });
  }
}
process.stdout.write(JSON.stringify(hasil));
""".replace("__ATAS__", "true" if atas else "false")
    jalankan = subprocess.run(
        [node, "-e", program, str(RIG)],
        check=True, capture_output=True, text=True,
    )
    hasil = json.loads(jalankan.stdout)
    assert len(hasil) == 13 * 360
    assert max(x["dSiku"] for x in hasil) < 0.01
    assert max(x["dUjung"] for x in hasil) < 0.01


def test_batas_sendi_mengubah_geometri_solver():
    node = shutil.which("node")
    if node is None:
        pytest.skip("Node.js tidak tersedia")
    program = r"""
const fs = require("fs");
global.window = {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
eval(fs.readFileSync(process.argv[1], "utf8"));
const rig = window.buatRendererRig({ clamp });
const bebas = rig.selesaikanDuaRuas([0,0], [100,0], 100, 100, true);
const dibatasi = rig.selesaikanDuaRuas([0,0], [100,0], 100, 100, true,
  { min: 0, maks: 0, bawah_min: 0, bawah_maks: 0 });
process.stdout.write(JSON.stringify({ bebas, dibatasi }));
"""
    jalankan = subprocess.run(
        [node, "-e", program, str(RIG)],
        check=True, capture_output=True, text=True,
    )
    data = json.loads(jalankan.stdout)
    assert data["bebas"]["sisa"] < 0.01
    assert data["dibatasi"]["sudut"] == [0, 0]
    assert data["dibatasi"]["ujung"] == pytest.approx([200, 0])
    assert data["dibatasi"]["terjangkau"] is False
    assert data["dibatasi"]["sisa"] == pytest.approx(100)
