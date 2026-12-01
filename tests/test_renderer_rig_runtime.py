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
    sumber = akar / "newmotion" / "renderer" / "tokoh" / "cerita_rig.js"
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


def test_validator_rig_javascript_menolak_data_nonkanonis():
    node = shutil.which("node")
    if node is None:
        pytest.skip("Node.js tidak tersedia")
    akar = Path(__file__).resolve().parents[1]
    sumber = akar / "newmotion" / "renderer" / "tokoh" / "cerita_rig.js"
    program = r"""
const fs = require("fs");
global.window = {};
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
eval(fs.readFileSync(process.argv[1], "utf8"));
const rig = window.buatRendererRig({ clamp });
const dasar = { versi: 1, ruas_badan: 1, ruas: [{
  id: "akar", induk: null, panjang: 10, pivot: [0, 0], sudut: 0,
  batas_min: -180, batas_maks: 180, arah_tekuk: 1, lapisan: 0
}] };
const kasus = {};
for (const [nama, ubah] of Object.entries({
  arah_boolean: r => { r.ruas[0].arah_tekuk = true; },
  arah_nol: r => { r.ruas[0].arah_tekuk = 0; },
  lapisan_desimal: r => { r.ruas[0].lapisan = 1.5; },
  sudut_nan: r => { r.ruas[0].sudut = NaN; },
  batas_terbalik: r => { r.ruas[0].batas_min = 20; r.ruas[0].batas_maks = -20; },
  versi: r => { r.versi = 2; },
  ruas_badan: r => { r.ruas_badan = 3; }
})) {
  const data = JSON.parse(JSON.stringify(dasar));
  ubah(data);
  if (nama === "sudut_nan") data.ruas[0].sudut = NaN;
  kasus[nama] = rig.validasi(data);
}
process.stdout.write(JSON.stringify(kasus));
"""
    hasil = subprocess.run(
        [node, "-e", program, str(sumber)],
        check=True, capture_output=True, text=True,
    )
    data = json.loads(hasil.stdout)
    for nama in ("arah_boolean", "arah_nol"):
        assert any("arah_tekuk_tidak_sah" in masalah for masalah in data[nama])
    assert any("lapisan_tidak_sah" in masalah for masalah in data["lapisan_desimal"])
    assert any("sudut_tidak_sah" in masalah for masalah in data["sudut_nan"])
    assert any("sudut_tidak_sah" in masalah for masalah in data["batas_terbalik"])
    assert "versi_tidak_didukung" in data["versi"]
    assert "ruas_badan_tidak_sah" in data["ruas_badan"]


def test_evaluasi_rig_menghasilkan_pangkal_ujung_dan_transformasi_hierarki():
    node = shutil.which("node")
    if node is None:
        pytest.skip("Node.js tidak tersedia")
    akar = Path(__file__).resolve().parents[1]
    sumber = akar / "newmotion" / "renderer" / "tokoh" / "cerita_rig.js"
    program = r"""
const fs = require("fs");
global.window = {};
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
eval(fs.readFileSync(process.argv[1], "utf8"));
const runtime = window.buatRendererRig({ clamp });
const data = { versi: 1, ruas_badan: 1, ruas: [
  { id: "akar", induk: null, panjang: 100, pivot: [10, 20],
    sudut: 90, batas_min: -180, batas_maks: 180, arah_tekuk: 1, lapisan: 0, bagian: "badan" },
  { id: "anak", induk: "akar", panjang: 40, pivot: [100, 0],
    sudut: 0, batas_min: -180, batas_maks: 180, arah_tekuk: 1, lapisan: 2, bagian: "lengan" }
]};
const hasil = runtime.evaluasi(data);
process.stdout.write(JSON.stringify({
  akar: hasil.get("akar"), anak: hasil.get("anak")
}));
"""
    hasil = subprocess.run(
        [node, "-e", program, str(sumber)],
        check=True, capture_output=True, text=True,
    )
    data = json.loads(hasil.stdout)
    assert data["akar"]["posisi"] == pytest.approx([10, 20])
    assert data["akar"]["ujung"] == pytest.approx([10, 120])
    assert data["akar"]["sudut"] == pytest.approx(90)
    assert data["akar"]["bagian"] == "badan"
    assert data["anak"]["posisi"] == pytest.approx([10, 120])
    assert data["anak"]["ujung"] == pytest.approx([10, 160])
    assert data["anak"]["lapisan"] == 2


def test_adapter_bagian_anatomi_memetakan_titik_dunia_dan_menolak_duplikasi():
    node = shutil.which("node")
    if node is None:
        pytest.skip("Node.js tidak tersedia")
    akar = Path(__file__).resolve().parents[1]
    sumber = akar / "newmotion" / "renderer" / "tokoh" / "cerita_rig.js"
    program = r"""
const fs = require("fs");
global.window = {};
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
eval(fs.readFileSync(process.argv[1], "utf8"));
const runtime = window.buatRendererRig({ clamp });
const dasar = { versi: 1, ruas_badan: 1, ruas: [
  { id: "bahu", induk: null, panjang: 30, pivot: [10, 20],
    sudut: 0, batas_min: -180, batas_maks: 180, arah_tekuk: 1, lapisan: 2,
    bagian: "bahu_kiri" },
  { id: "siku", induk: "bahu", panjang: 20, pivot: [30, 0],
    sudut: 90, batas_min: -180, batas_maks: 180, arah_tekuk: 1, lapisan: 3,
    bagian: "siku_kiri" }
]};
const peta = runtime.petakanBagian(dasar);
const duplikat = JSON.parse(JSON.stringify(dasar));
duplikat.ruas[1].bagian = "bahu_kiri";
let galatDuplikat = "";
try { runtime.petakanBagian(duplikat); } catch (e) { galatDuplikat = e.message; }
const asing = JSON.parse(JSON.stringify(dasar));
asing.ruas[1].bagian = "lengan";
let galatAsing = "";
try { runtime.petakanBagian(asing); } catch (e) { galatAsing = e.message; }
process.stdout.write(JSON.stringify({
  bahu: peta.get("bahu_kiri"), siku: peta.get("siku_kiri"),
  galatDuplikat, galatAsing
}));
"""
    hasil = subprocess.run(
        [node, "-e", program, str(sumber)],
        check=True, capture_output=True, text=True,
    )
    data = json.loads(hasil.stdout)
    assert data["bahu"]["pangkal"] == pytest.approx([10, 20])
    assert data["bahu"]["ujung"] == pytest.approx([40, 20])
    assert data["siku"]["pangkal"] == pytest.approx([40, 20])
    assert data["siku"]["ujung"] == pytest.approx([40, 40])
    assert "Bagian anatomi ganda" in data["galatDuplikat"]
    assert "Bagian anatomi tidak dikenal" in data["galatAsing"]


def test_titik_anggota_mewajibkan_tiga_ruas_dan_sambungan_kontinu():
    node = shutil.which("node")
    if node is None:
        pytest.skip("Node.js tidak tersedia")
    akar = Path(__file__).resolve().parents[1]
    sumber = akar / "newmotion" / "renderer" / "tokoh" / "cerita_rig.js"
    program = r"""
const fs = require("fs");
global.window = {};
const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
eval(fs.readFileSync(process.argv[1], "utf8"));
const runtime = window.buatRendererRig({ clamp });
const ruas = [
  {id:"bahu",induk:null,panjang:30,pivot:[0,0],sudut:0,batas_min:-180,batas_maks:180,arah_tekuk:1,lapisan:1,bagian:"bahu_kiri"},
  {id:"siku",induk:"bahu",panjang:20,pivot:[30,0],sudut:90,batas_min:-180,batas_maks:180,arah_tekuk:1,lapisan:2,bagian:"siku_kiri"},
  {id:"pergelangan",induk:"siku",panjang:10,pivot:[20,0],sudut:0,batas_min:-180,batas_maks:180,arah_tekuk:1,lapisan:3,bagian:"pergelangan_tangan_kiri"}
];
const rig={versi:1,ruas_badan:1,ruas};
const peta=runtime.petakanBagian(rig);
const hasil=runtime.titikAnggota(peta,"lengan","kiri");
const putus=runtime.petakanBagian({...rig,ruas:ruas.map((r,i)=>i===2?{...r,pivot:[21,0]}:r)});
let galat="";
try{runtime.titikAnggota(putus,"lengan","kiri");}catch(e){galat=e.message;}
process.stdout.write(JSON.stringify({hasil,galat}));
"""
    hasil = subprocess.run([node, "-e", program, str(sumber)], check=True, capture_output=True, text=True)
    data = json.loads(hasil.stdout)
    assert data["hasil"]["pangkal"] == pytest.approx([0, 0])
    assert data["hasil"]["sendi"] == pytest.approx([30, 0])
    assert data["hasil"]["ujung"] == pytest.approx([30, 20])
    assert data["hasil"]["arahUjung"] == pytest.approx([30, 30])
    assert "Sambungan ruas anatomi" in data["galat"]
