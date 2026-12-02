"""Uji runtime JavaScript untuk anchor universal dan diagnostik IK."""

import json
from pathlib import Path
import shutil
import subprocess

import pytest


AKAR = Path(__file__).resolve().parents[1]
RIG = AKAR / "newmotion" / "renderer" / "tokoh" / "cerita_rig.js"
KAIT = AKAR / "newmotion" / "renderer" / "komposisi" / "cerita_kait.js"


def _node(program):
    node = shutil.which("node")
    if node is None:
        pytest.skip("Node.js tidak tersedia")
    hasil = subprocess.run(
        [node, "-e", program, str(RIG), str(KAIT)],
        check=True,
        capture_output=True,
        text=True,
    )
    return json.loads(hasil.stdout)


def test_anchor_aset_memakai_transformasi_svg_dan_resolver_kait():
    data = _node(r"""
const fs = require("fs");
global.window = {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
eval(fs.readFileSync(process.argv[1], "utf8"));
eval(fs.readFileSync(process.argv[2], "utf8"));
const rig = window.buatRendererRig({ clamp });
const kait = window.buatRendererKait({ v: (v,t,d,b) => v == null ? b : v,
  clamp, poseKini: () => ({}), rig });
const metadata = [{
  id: "kursi-dudukan", peran: "dudukan", posisi: [10, 0], orientasi: 90,
  tag: ["aset.dudukan"], kompatibel_dengan: ["tokoh.pinggul"],
  aturan_koneksi: [{ peran_tujuan: "pinggul", jarak_maks: 8, selisih_orientasi_maks: 30 }]
}, {
  id: "kursi-pijakan", peran: "pijakan", posisi: [-20, 10], orientasi: 0,
  tag: ["aset.pijakan"], kompatibel_dengan: ["tokoh.telapak"],
  aturan_koneksi: [{ peran_tujuan: "telapak", jarak_maks: 6, selisih_orientasi_maks: 45 }]
}, {
  id: "kursi-pegangan", peran: "pegangan", posisi: [0, -90], orientasi: 0,
  tag: ["aset.pegangan"], kompatibel_dengan: ["tokoh.tangan"],
  aturan_koneksi: [{ peran_tujuan: "tangan", jarak_maks: 10, selisih_orientasi_maks: 60 }]
}, {
  id: "kursi-tepi", peran: "tepi_depan", posisi: [100, 0], orientasi: 0,
  tag: ["aset.tepi_depan"], kompatibel_dengan: ["tokoh.acuan"], aturan_koneksi: []
}, {
  id: "kursi-dorong", peran: "bidang_dorong", posisi: [110, -20], orientasi: 0,
  tag: ["aset.bidang_dorong"], kompatibel_dengan: ["tokoh.tangan"],
  aturan_koneksi: [{ peran_tujuan: "tangan", jarak_maks: 12, selisih_orientasi_maks: 60 }]
}];
const hasil = kait.kaitDunia({ benda: [{
  id: "kursi-1", jenis: "kursi", x: 100, y: 200, s: 2, miring: 90,
  anchor_data: metadata
}] }, { kait: "kursi-1" }, 0, 5);
process.stdout.write(JSON.stringify(hasil));
""")
    assert data["universal"] is True
    assert data["duduk"] == pytest.approx([-24, 158])
    assert data["pijak"][0] == pytest.approx([-44, 98])
    assert data["pegang"][0] == pytest.approx([156, 138])
    assert data["tepi_depan"] == pytest.approx([-24, 338])
    assert data["bidang_dorong"][0] == pytest.approx([16, 358])
    assert data["sudut"] == "samping"
    assert data["arah"] == 1


def test_resolver_anchor_menolak_metadata_tanpa_dudukan():
    data = _node(r"""
const fs = require("fs");
global.window = {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
eval(fs.readFileSync(process.argv[1], "utf8"));
eval(fs.readFileSync(process.argv[2], "utf8"));
const rig = window.buatRendererRig({ clamp });
const kait = window.buatRendererKait({ v: (v,t,d,b) => v == null ? b : v,
  clamp, poseKini: () => ({}), rig });
let galat = "";
try {
  kait.kaitDunia({ benda: [{ id: "a", x: 0, y: 0, anchor_data: [{
    id: "pijakan", peran: "pijakan", posisi: [0,0], orientasi: 0,
    tag: ["aset.pijakan"], kompatibel_dengan: ["tokoh.telapak"],
    aturan_koneksi: [{ peran_tujuan: "telapak", jarak_maks: 5, selisih_orientasi_maks: 30 }]
  }] }] }, { kait: "a" }, 0, 1);
} catch (e) { galat = e.message; }
process.stdout.write(JSON.stringify({ galat }));
""")
    assert "anchor peran dudukan" in data["galat"]


def test_solver_ik_memberi_peringatan_jarak_dan_ambang_target_tidak_terjangkau():
    data = _node(r"""
const fs = require("fs");
global.window = {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
eval(fs.readFileSync(process.argv[1], "utf8"));
const rig = window.buatRendererRig({ clamp });
const hasil = rig.selesaikanDuaRuas([0,0], [300,0], 100, 100, true);
process.stdout.write(JSON.stringify(hasil));
""")
    assert data["terjangkau"] is False
    assert data["peringatan"]["kode"] == "target_tidak_terjangkau"
    assert data["peringatan"]["jarak"] == 300
    assert data["peringatan"]["ambang"] == pytest.approx([0.5, 199.5])


def test_pemeriksa_koneksi_anchor_mengukur_kompatibilitas_jarak_dan_orientasi():
    data = _node(r"""
const fs = require("fs");
global.window = {};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
eval(fs.readFileSync(process.argv[1], "utf8"));
const rig = window.buatRendererRig({ clamp });
const sumber = rig.transformasikanAnchor({
  id: "dudukan", posisi: [0,0], orientasi: 0, tag: ["aset.dudukan"],
  kompatibel_dengan: ["tokoh.pinggul"],
  aturan_koneksi: [{ peran_tujuan: "pinggul", jarak_maks: 8, selisih_orientasi_maks: 30 }],
  peran: "dudukan"
});
const tujuan = rig.transformasikanAnchor({
  id: "pinggul", posisi: [4,4], orientasi: 10, tag: ["tokoh.pinggul"],
  kompatibel_dengan: ["aset.dudukan"], aturan_koneksi: [], peran: "pinggul"
});
const jauh = rig.transformasikanAnchor({
  id: "pinggul-jauh", posisi: [30,0], orientasi: 100, tag: ["tokoh.pinggul"],
  kompatibel_dengan: ["aset.dudukan"], aturan_koneksi: [], peran: "pinggul"
});
process.stdout.write(JSON.stringify({
  cocok: rig.periksaKoneksiAnchor(sumber, tujuan),
  gagal: rig.periksaKoneksiAnchor(sumber, jauh)
}));
""")
    assert data["cocok"]["cocok"] is True
    assert data["cocok"]["jarak"] == pytest.approx(5.656854249)
    assert data["cocok"]["ambang"] == 8
    assert data["gagal"]["cocok"] is False
    assert "jarak anchor melampaui ambang" in data["gagal"]["alasan"]
    assert "orientasi anchor melampaui ambang" in data["gagal"]["alasan"]
