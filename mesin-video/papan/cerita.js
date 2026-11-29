/* Cerita: lapisan adegan bergambar (vektor) untuk kisah bertokoh, digambar ulang tiap frame dari SPEC.cerita.
   SPEC.cerita = { shot: [ {at, kamera:{z:[z0,z1], x, y}, langit:[panas0,panas1], matahari:{x,y,r:[r0,r1]},
     horizon, kerumunan:{n, y0, y1, seed}, debu, panas, teks:[{at, teks, sub, y}], boneka:[{x,y,s, naik, arah, wajah, mata, lengan, keringat, jalan}]} ] }
   Nilai angka boleh kunci waktu [[t,v],[t,v]] (relatif awal shot, diinterpolasi); teks boleh [[t,"nilai"],...] (berganti). */
(function () {
  const C = window.SPEC && window.SPEC.cerita; if (!C) return;
  const CERAH = !!C.cerah; // gaya cerah (6 Nov): Mahsyar keemasan, kerumunan berwarna lembut, vinyet tipis, kitab di meja kayu
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const halus = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const mix = (a, b, p) => a + (b - a) * p;
  const hex = (h) => { const m = /^rgb\((\d+),(\d+),(\d+)\)$/.exec(String(h).replace(/\s/g, "")); // warna hasil campur juga diterima
    return m ? m.slice(1, 4).map(Number) : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  const warna = (a, b, p) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(mix(v, B[i], p))).join(",")})`; };
  const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  // nilai bisa angka, [a,b] (dari awal ke akhir shot), atau kunci [[t,v],...]
  function v(x, t, dur, bawaan) {
    if (x == null) return bawaan;
    if (!Array.isArray(x)) return x;
    if (!Array.isArray(x[0])) { if (typeof x[0] !== "number") return x[0]; return mix(x[0], x[1], halus(t / dur)); }
    if (typeof x[0][1] !== "number") { let r = x[0][1]; x.forEach(([k, val]) => { if (t >= k) r = val; }); return r; }
    if (t <= x[0][0]) return x[0][1];
    for (let i = 1; i < x.length; i++) if (t <= x[i][0]) return mix(x[i - 1][1], x[i][1], halus((t - x[i - 1][0]) / (x[i][0] - x[i - 1][0])));
    return x[x.length - 1][1];
  }

  const campur = (a, b, p) => { const A = a.match(/\d+/g).map(Number), B = hex(b); return `rgb(${A.map((x, i) => Math.round(mix(x, B[i], p))).join(",")})`; };
  window.buatRendererPanggung({ C, CERAH, clamp, halus, mix, hex, warna, rng, esc, v, campur });
})();
