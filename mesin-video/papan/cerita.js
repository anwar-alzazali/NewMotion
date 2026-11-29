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

  const SH = C.shot.slice().sort((a, b) => a.at - b.at);
  SH.forEach((s, i) => (s.akhir = i + 1 < SH.length ? SH[i + 1].at : 1e9));
  const lapis = document.createElement("div");
  lapis.id = "cerita"; lapis.style.cssText = "position:absolute;inset:0;overflow:hidden";
  document.getElementById("latar").after(lapis);
  const pf = document.createElement("div"); pf.textContent = "Aa"; pf.style.cssText = "position:absolute;left:-999px;font:700 40px Tangan"; document.body.appendChild(pf);
  const dek = document.getElementById("dekor"); if (dek) dek.style.display = "none";
  const INK = "#1d1520", KULIT = "#f2dcc2"; let BAYANG = "#3b2a40", BADAN = "#3b2a40";
  let RIM = "#ffb347", PANAS = 0;

  let MALAM = 0, PAL = null;
  const campur = (a, b, p) => { const A = a.match(/\d+/g).map(Number), B = hex(b); return `rgb(${A.map((x, i) => Math.round(mix(x, B[i], p))).join(",")})`; };
  // palet tempat (selain Padang Mahsyar): langit [atas, bawah], tanah [atas, bawah]
  const LATAR = window.buatRendererLatar({
    C,
    CERAH,
    esc,
    INK,
    clamp,
    halus,
    mix,
    hex,
    warna,
    rng,
    v,
    campur,
    get MALAM() { return MALAM; },
    get PAL() { return PAL; },
    get BAYANG() { return BAYANG; },
  });
  const PALET = LATAR.PALET;
  const VAR = LATAR.VAR;


  // tanah retak dari titik {x, y, p:[0..1]}
  function retak(r, t, d) {
    const p = v(r.p, t, d, 1), x = r.x || 540, y = r.y || 1500, R = rng(21); let s = "";
    for (let i = 0; i < 9; i++) { let px = x, py = y, a = (i / 9) * Math.PI * 2, path = `M ${px} ${py}`; const n = 6;
      for (let j = 0; j < n * p; j++) { a += (R() - 0.5) * 0.9; const l = 40 + R() * 50; px += Math.cos(a) * l; py += Math.sin(a) * l * 0.35; path += ` L ${px} ${py}`; }
      s += `<path d="${path}" fill="none" stroke="${INK}" stroke-width="${10 - i % 3 * 2}" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`; }
    return s + `<ellipse cx="${x}" cy="${y}" rx="${220 * p}" ry="${40 * p}" fill="${INK}" opacity="${0.5 * p}"/>`;
  }
  // penampang tanah: keringat meresap ke bawah {h (atas), p:[0..1], dalam}
  function resap(r, t, d, h) {
    const p = v(r.p, t, d, 1), dalam = r.dalam || 700; let s = `<rect x="-200" y="${h}" width="1480" height="${dalam + 400}" fill="#8c5a4a"/>`;
    for (let i = 1; i < 9; i++) { const y = h + i * dalam / 8; s += `<path d="M -200 ${y} q 270 ${(i % 2 ? 1 : -1) * 18} 540 0 t 540 0 t 540 0" fill="none" stroke="#5e3a32" stroke-width="5" opacity=".6"/>`; }
    const R = rng(8);
    for (let i = 0; i < 22; i++) { const x = 40 + i * 47 + R() * 20, panjang = dalam * p * (0.75 + R() * 0.25); s += `<path d="M ${x} ${h} q ${R() * 20 - 10} ${panjang / 2} 0 ${panjang}" fill="none" stroke="#ffb15a" stroke-width="${8 + R() * 6}" stroke-linecap="round" opacity=".85"/><circle cx="${x}" cy="${h + panjang}" r="8" fill="#ffd28a"/>`; }
    return s;
  }
  // naungan: cahaya sejuk {x, y, r, kuat}
  function naungan(n, t, d) {
    const k = v(n.kuat, t, d, 1), x = v(n.x, t, d, 540), y = v(n.y, t, d, 1100), r = v(n.r, t, d, 260);
    if (k <= 0.01 || r <= 1) return "";
    const atas = y - 1900, R = rng(31); let butir = "";
    for (let i = 0; i < 18; i++) { const bx = x + (R() - 0.5) * r * 2.4, h = 1500 * R(), by = y - ((h + t * 60 * (0.5 + R())) % 1500); butir += `<circle cx="${bx}" cy="${by}" r="${3 + R() * 4}" fill="#f2fdff" opacity="${(0.25 + 0.5 * R()) * k}"/>`; }
    return `<defs><radialGradient id="ng"><stop offset="0" stop-color="#e8fbff" stop-opacity="${0.95 * k}"/><stop offset=".5" stop-color="#7fd3e8" stop-opacity="${0.45 * k}"/><stop offset="1" stop-color="#3a8fb0" stop-opacity="0"/></radialGradient>
      <linearGradient id="nb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dff8ff" stop-opacity="0"/><stop offset=".35" stop-color="#cdf3ff" stop-opacity="${0.22 * k}"/><stop offset="1" stop-color="#bfefff" stop-opacity="${0.5 * k}"/></linearGradient></defs>
      <ellipse cx="${x}" cy="${y}" rx="${r * 1.75}" ry="${r * 0.5}" fill="#123a5e" opacity="${0.5 * k}"/>
      <path d="M ${x - r * 0.75} ${atas} L ${x + r * 0.75} ${atas} L ${x + r * 1.7} ${y} L ${x - r * 1.7} ${y} Z" fill="url(#nb)"/>
      <ellipse cx="${x}" cy="${y}" rx="${r * 1.6}" ry="${r}" fill="url(#ng)"/>
      <ellipse cx="${x}" cy="${y}" rx="${r * 1.72}" ry="${r * 0.48}" fill="none" stroke="#d8f7ff" stroke-width="6" opacity="${0.55 * k * (0.75 + 0.25 * Math.sin(t * 3))}"/>${butir}`;
  }


  // benda sederhana: {jenis, x, y, s, at, warna, n}
  const garis2 = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="4" opacity=".5"/>`;
  // ---- benda kaya detail (6 Nov) ----
  const bintik4 = (x, y, r, op, w = "#fff8d0") => `<path d="M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z" fill="${w}" opacity="${op}"/>`;
  // uang kertas generik (bukan tiruan uang asli): 300x140, pusat (0,0)
  function lembar(w, nilai = "100") {
    return `<rect x="-150" y="-70" width="300" height="140" rx="8" fill="${w}" stroke="${INK}" stroke-width="4"/><rect x="-150" y="-70" width="300" height="46" rx="8" fill="#fff" opacity=".18"/>
      <rect x="-138" y="-58" width="276" height="116" rx="5" fill="none" stroke="#fff" stroke-width="3" opacity=".55"/><circle cx="78" cy="2" r="40" fill="#fff" opacity=".28"/><circle cx="78" cy="2" r="28" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>
      <path d="M -120 30 q 20 -14 40 0 t 40 0 t 40 0" stroke="#fff" stroke-width="3" fill="none" opacity=".45"/><path d="M -120 44 q 20 -14 40 0 t 40 0 t 40 0" stroke="#fff" stroke-width="3" fill="none" opacity=".3"/>
      <text x="-122" y="-16" font-family="DejaVu Sans, Arial, sans-serif" font-weight="800" font-size="40" fill="#fff" opacity=".9">${nilai}</text>`;
  }
  // kitab terbuka di meja kayu, lampu hangat, tulisan tangan bertahap + stabilo. Pusat buku di (0,0).
  // o: {teks, sub ("HR Muslim 2581") atau judul+no, ukuran, buka, tulis_at, tulis (detik), stabilo: "frasa", stabilo_at, meja:false}
  function kitab(o, t, d) {
    const bk = clamp(v(o.buka, t, d, 1)), PW = 395, R = rng(o.seed || 21);
    let uk = o.ukuran ? o.ukuran * 1.3 : 66, baris = [], cw = 0, lh = 0;
    const kata = String(o.teks || "").replace(/\n/g, " ").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    for (; uk >= 30; uk -= 3) {
      cw = uk * 0.42; lh = uk * 1.12; const maks = Math.max(8, Math.floor(PW / cw)); baris = []; let cur = "";
      kata.forEach((k) => { if (cur && (cur + " " + k).length > maks) { baris.push(cur); cur = k; } else cur = cur ? cur + " " + k : k; });
      if (cur) baris.push(cur);
      if (baris.length * lh <= 540) break;
    }
    const t0 = o.tulis_at != null ? o.tulis_at : (o.at || 0) + 0.45, tot = Math.max(1, baris.join("").length), dur = o.tulis != null ? o.tulis : Math.min(4.2, 0.8 + tot * 0.04);
    let maju = clamp((t - t0) / dur) * tot;
    let g = "";
    if (o.meja !== false) {
      g += `<defs><linearGradient id="kmj" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a86a3a"/><stop offset="1" stop-color="#5e3418"/></linearGradient>
        <radialGradient id="klp" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(-430 -820) scale(1250)"><stop offset="0" stop-color="#fff1c2" stop-opacity=".75"/><stop offset=".5" stop-color="#ffcf80" stop-opacity=".25"/><stop offset="1" stop-color="#ffcf80" stop-opacity="0"/></radialGradient></defs>
        <rect x="-1600" y="-1800" width="3200" height="3600" fill="url(#kmj)"/>`;
      for (let i = -6; i <= 6; i++) g += `<line x1="-1600" y1="${i * 270 + 40}" x2="1600" y2="${i * 270 + 40}" stroke="#3e200c" stroke-width="5" opacity=".45"/>`;
      for (let i = 0; i < 34; i++) { const yy = -1500 + R() * 3000, xx = -900 + R() * 1800, ww = 120 + R() * 380; g += `<path d="M ${xx} ${yy} q ${ww / 2} ${-10 - R() * 14} ${ww} 0" stroke="#4a260e" stroke-width="${2 + R() * 3}" fill="none" opacity="${0.15 + R() * 0.2}"/>`; }
      // cangkir teh + uap
      const cx = 330, cy = 560;
      g += `<ellipse cx="${cx}" cy="${cy + 52}" rx="150" ry="34" fill="#2a1406" opacity=".35"/><ellipse cx="${cx}" cy="${cy + 40}" rx="140" ry="34" fill="#f4efe6" stroke="${INK}" stroke-width="5"/>
        <path d="M ${cx - 80} ${cy - 40} L ${cx - 66} ${cy + 30} Q ${cx} ${cy + 56} ${cx + 66} ${cy + 30} L ${cx + 80} ${cy - 40} Z" fill="#fbf8f2" stroke="${INK}" stroke-width="5"/><path d="M ${cx + 78} ${cy - 22} q 50 0 40 34 q -8 22 -48 20" stroke="${INK}" stroke-width="12" fill="none"/><path d="M ${cx + 78} ${cy - 22} q 50 0 40 34 q -8 22 -48 20" stroke="#fbf8f2" stroke-width="5" fill="none"/>
        <ellipse cx="${cx}" cy="${cy - 40}" rx="80" ry="18" fill="#9a4a1c" stroke="${INK}" stroke-width="5"/><path d="M ${cx - 76} ${cy - 10} Q ${cx} ${cy + 6} ${cx + 76} ${cy - 10}" stroke="#4a8a7a" stroke-width="8" fill="none"/>`;
      for (let i = 0; i < 3; i++) { const fz = ((t * 0.35 + i / 3) % 1), sy = cy - 70 - fz * 260, sx = cx - 30 + i * 30 + Math.sin(t * 2 + i * 2) * 18; g += `<path d="M ${sx} ${sy} q 22 -40 0 -80 q -22 -40 0 -80" stroke="#fff" stroke-width="10" fill="none" stroke-linecap="round" opacity="${0.35 * Math.sin(fz * Math.PI)}"/>`; }
    }
    // bayangan + sampul kulit + tumpukan halaman
    g += `<ellipse cx="0" cy="370" rx="560" ry="70" fill="#2a1406" opacity=".4"/>
      <path d="M -490 -330 Q -240 -366 0 -342 Q 240 -366 490 -330 L 490 350 Q 240 322 0 350 Q -240 322 -490 350 Z" fill="#7b2a20" stroke="${INK}" stroke-width="7"/>
      <path d="M -470 -310 Q -240 -344 0 -322 Q 240 -344 470 -310 L 470 330 Q 240 302 0 330 Q -240 302 -470 330 Z" fill="none" stroke="#e8c26a" stroke-width="4" opacity=".8"/>`;
    for (let i = 3; i >= 1; i--) g += `<path d="M ${-455 - i * 2} ${-300 + i * 7} Q -240 ${-336 + i * 7} 0 ${-312 + i * 7} Q 240 ${-336 + i * 7} ${455 + i * 2} ${-300 + i * 7} L ${455 + i * 2} ${318 + i * 6} Q 240 ${292 + i * 6} 0 ${318 + i * 6} Q -240 ${292 + i * 6} ${-455 - i * 2} ${318 + i * 6} Z" fill="#efe0bd" stroke="#b89a68" stroke-width="2"/>`;
    g += `<defs><linearGradient id="khk" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e2cc9c"/><stop offset=".12" stop-color="#fbf2dc"/><stop offset="1" stop-color="#fff9ea"/></linearGradient>
      <linearGradient id="khr" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#e2cc9c"/><stop offset=".12" stop-color="#fbf2dc"/><stop offset="1" stop-color="#fff9ea"/></linearGradient></defs>
      <g transform="scale(${bk} 1)"><path d="M 0 -310 Q -230 -346 -450 -302 L -450 312 Q -230 290 0 316 Z" fill="url(#khr)" stroke="#b89a68" stroke-width="3"/>
      <rect x="-420" y="-270" width="380" height="550" fill="none" stroke="#c9a46a" stroke-width="3" opacity=".7"/><rect x="-410" y="-260" width="360" height="530" fill="none" stroke="#c9a46a" stroke-width="1.5" opacity=".6"/></g>
      <path d="M 0 -310 Q 230 -346 450 -302 L 450 312 Q 230 290 0 316 Z" fill="url(#khk)" stroke="#b89a68" stroke-width="3"/>
      <rect x="40" y="-270" width="380" height="550" fill="none" stroke="#c9a46a" stroke-width="3" opacity=".7"/>
      <path d="M 0 -312 L 0 318" stroke="#a88a58" stroke-width="5" opacity=".7"/>`;
    for (let i = 0; i < 40; i++) g += `<circle cx="${(R() - 0.5) * 860}" cy="${(R() - 0.5) * 560}" r="${1 + R() * 2}" fill="#b89a68" opacity=".25"/>`;
    // halaman kiri: sumber (tulisan tangan merah bata + ornamen)
    let jd = o.judul, no = o.no;
    if (!jd && o.sub) { const m = String(o.sub).match(/^(.*?)\s*(\d[\d\s.,–-]*)$/); jd = m ? m[1] : o.sub; no = m ? "No. " + m[2].trim() : ""; }
    if (bk > 0.6 && jd) {
      const op2 = clamp((bk - 0.6) / 0.3);
      g += `<g opacity="${op2}" font-family="Tangan, DejaVu Sans, sans-serif" font-weight="700" text-anchor="middle">
        <path d="M -320 -150 L -130 -150 M -225 -172 l 14 22 l -14 22 l -14 -22 Z" stroke="#b07a2a" stroke-width="3" fill="#e8c26a"/>
        <text x="-225" y="-30" font-size="${Math.min(92, 760 / Math.max(6, jd.length))}" fill="#8a2e1f">${esc(jd)}</text>
        ${no ? `<text x="-225" y="60" font-size="66" fill="#8a2e1f">${esc(no)}</text>` : ""}
        <path d="M -320 130 L -130 130" stroke="#b07a2a" stroke-width="3"/>${bintik4(-225, 130, 16, 0.9, "#e8c26a")}</g>`;
    }
    // stabilo (di bawah tulisan)
    const gab = baris.join(" "), sel = [];
    if (o.stabilo) {
      const i0 = gab.toLowerCase().indexOf(String(o.stabilo).toLowerCase()), sa = o.stabilo_at != null ? o.stabilo_at : t0 + dur + 0.25, sp = clamp((t - sa) / 0.7);
      if (i0 >= 0 && sp > 0) {
        let pos = 0; const i1 = i0 + String(o.stabilo).length, tot2 = i1 - i0; let dulu = 0;
        baris.forEach((b, i) => { const a = Math.max(i0, pos), z = Math.min(i1, pos + b.length); if (z > a) { const n = z - a, f = clamp((sp * tot2 - dulu) / n); dulu += n; if (f > 0) sel.push([i, a - pos, n * f]); } pos += b.length + 1; });
      }
    }
    const y0 = -lh * (baris.length - 1) / 2 + uk * 0.32, X0 = 230 - PW / 2;
    sel.forEach(([i, a, n]) => { g += `<rect x="${X0 + a * cw - 4}" y="${y0 + i * lh - uk * 0.78}" width="${n * cw + 8}" height="${uk * 0.98}" rx="10" fill="#ffe14a" opacity=".62" transform="rotate(-0.8 ${X0} ${y0 + i * lh})"/>`; });
    // tulisan tangan muncul bertahap
    let pena = null;
    baris.forEach((b, i) => {
      const f = clamp(maju / b.length); maju -= b.length; if (f <= 0) return;
      const yy = y0 + i * lh, ww = b.length * cw;
      g += `<clipPath id="ktc${i}"><rect x="${X0 - 10}" y="${yy - uk * 1.2}" width="${ww * f + 12}" height="${uk * 1.6}"/></clipPath><text clip-path="url(#ktc${i})" x="${X0}" y="${yy}" textLength="${ww}" lengthAdjust="spacing" font-family="Tangan, DejaVu Sans, sans-serif" font-weight="700" font-size="${uk}" fill="#2b2140">${esc(b)}</text>`;
      if (f < 1) pena = [X0 + ww * f, yy];
    });
    if (pena) g += `<g transform="translate(${pena[0]} ${pena[1] + Math.sin(t * 40) * 3}) rotate(28)"><path d="M 0 0 L -10 -34 L 10 -34 Z" fill="#d9b25a" stroke="${INK}" stroke-width="3"/><rect x="-12" y="-300" width="24" height="268" rx="10" fill="#26476e" stroke="${INK}" stroke-width="4"/><rect x="-12" y="-120" width="24" height="18" fill="#d9b25a"/><rect x="-5" y="-290" width="6" height="150" rx="3" fill="#fff" opacity=".3"/></g>`;
    // pita pembatas
    g += `<path d="M 330 300 L 330 470 L 352 444 L 374 470 L 374 300 Z" fill="#c0392b" stroke="${INK}" stroke-width="4"/>`;
    if (o.meja !== false) { g += `<rect x="-1600" y="-1800" width="3200" height="3600" fill="url(#klp)" style="mix-blend-mode:screen"/>`; for (let i = 0; i < 14; i++) { const dx = (R() * 900 - 700 + t * (8 + R() * 10)) % 900, dy = -700 + R() * 700 + Math.sin(t + i) * 20; g += `<circle cx="${dx}" cy="${dy}" r="${2 + R() * 3}" fill="#fff6d0" opacity="${0.3 + 0.3 * Math.sin(t * 1.5 + i)}"/>`; } }
    return g;
  }
  // siluet sederhana (Ya'juj Ma'juj, kerumunan): menghadap kanan; ang = sudut lengan (14 turun, -75 menghantam, -160 terangkat), beliung, rot (rebah), langkah -1..1, rim = cahaya tepi
  function sosok(x, y, k, o = {}) {
    const c = o.warna || "#120e1a", rim = o.rim || 0, a = o.ang == null ? 14 : o.ang, lg = o.langkah || 0;
    let s = `<g transform="translate(${x} ${y}) scale(${k}) rotate(${o.rot || 0})">`;
    s += `<line x1="-16" y1="-70" x2="${-16 - lg * 26}" y2="0" stroke="${c}" stroke-width="26" stroke-linecap="round"/><line x1="16" y1="-70" x2="${16 + lg * 26}" y2="0" stroke="${c}" stroke-width="26" stroke-linecap="round"/>`;
    s += `<line x1="-30" y1="-196" x2="${-36 - lg * 12}" y2="-108" stroke="${c}" stroke-width="24" stroke-linecap="round"/><rect x="-40" y="-220" width="80" height="160" rx="36" fill="${c}"/><circle cx="0" cy="-258" r="36" fill="${c}"/>`;
    const rw = o.rimwarna || "#ffb05a"; // (27 Nov) warna tepi cahaya bisa diatur: membedakan dua kelompok siluet
    if (rim) s += `<path d="M -4 -294 A 36 36 0 0 1 34 -270" stroke="${rw}" stroke-width="6" fill="none" opacity="${rim}" stroke-linecap="round"/><path d="M 40 -196 L 40 -96" stroke="${rw}" stroke-width="5" opacity="${rim * 0.7}" stroke-linecap="round"/>`;
    if (o.tombak) s += `<line x1="52" y1="-330" x2="40" y2="10" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M 52 -330 l -12 -40 l 22 0 Z" fill="${c}"/>`; // tombak: penanda pasukan
    s += `<g transform="translate(30 -196) rotate(${a})"><line x1="0" y1="0" x2="0" y2="92" stroke="${c}" stroke-width="24" stroke-linecap="round"/>` + (o.beliung ? `<g transform="translate(0 92)"><line x1="0" y1="-14" x2="0" y2="118" stroke="#3a2c22" stroke-width="11" stroke-linecap="round"/><path d="M -50 100 Q 0 126 50 100 L 42 118 Q 0 140 -42 118 Z" fill="#9aa0ad" stroke="#14151c" stroke-width="3"/></g>` : "") + `</g>`;
    return s + "</g>";
  }
  function lidah(x, y, w, h, ph, fill, op = 1) { // (16 Nov) satu lidah api berbentuk tetes, ujung bergoyang
    const sx = Math.sin(ph) * w * 0.18, sx2 = Math.sin(ph * 1.7 + 1) * w * 0.12;
    return `<path d="M ${x - w / 2} ${y} C ${x - w / 2} ${y - h * 0.45} ${x - w * 0.15 + sx2} ${y - h * 0.6} ${x + sx} ${y - h} C ${x + w * 0.2 + sx2} ${y - h * 0.62} ${x + w / 2} ${y - h * 0.45} ${x + w / 2} ${y} Q ${x} ${y + w * 0.25} ${x - w / 2} ${y} Z" fill="${fill}" opacity="${op}"/>`;
  }
  function figur(x, y, k, o = {}) { // (16 Nov) siluet diam dengan pose lengan: berdiri|telinga|wajah|angkat|tunduk|tolak; rim di sisi cahaya; bara/api/hangus
    const c = o.warna ? o.warna : campur(warna("#120e1a", "#000000", 0), "#000000", o.gelap || 0), rim = o.rim || 0, rw = o.rimwarna || "#ffb05a", sd = o.sisi || 1, t = o.t || 0, ps = o.pose || "berdiri";
    const sw = Math.sin(t * 1.3) * 2.5, tk = ps === "tunduk" ? 1 : 0;
    let s = `<g transform="translate(${x} ${y}) scale(${k}) rotate(${sw * 0.4 + (ps === "tolak" ? -6 * sd : 0)})">`;
    if (o.bara) s += `<ellipse cx="-20" cy="-4" rx="34" ry="11" fill="#ff7a2a" opacity="${o.bara}"/><ellipse cx="20" cy="-4" rx="34" ry="11" fill="#ff7a2a" opacity="${o.bara}"/><ellipse cx="0" cy="0" rx="110" ry="26" fill="#ff5a1a" opacity="${0.35 * o.bara}"/>`;
    s += `<line x1="-16" y1="-70" x2="-18" y2="0" stroke="${c}" stroke-width="26" stroke-linecap="round"/><line x1="16" y1="-70" x2="18" y2="0" stroke="${c}" stroke-width="26" stroke-linecap="round"/><rect x="-40" y="-220" width="80" height="160" rx="36" fill="${c}"/>`;
    const hx = tk ? 6 * sd : 0, hy = tk ? -244 : -258;
    s += `<circle cx="${hx}" cy="${hy}" r="36" fill="${c}"/>`;
    const lengan = (sx, arah) => { let p;
      if (ps === "telinga") p = [[sx, -196], [sx + arah * 46, -232], [sx + arah * 12, -262]];
      else if (ps === "wajah") p = [[sx, -196], [sx + arah * 40, -214], [arah * 8, -258]];
      else if (ps === "angkat") p = [[sx, -196], [sx + arah * 62, -292 + Math.sin(t * 3 + arah) * 8], [sx + arah * 84, -380 + Math.sin(t * 3 + arah) * 14]];
      else if (ps === "tolak") p = [[sx, -196], [sx + arah * 10, -150], [sx + arah * 16, -104]];
      else p = [[sx, -196], [sx + arah * 8, -150], [sx + arah * 10, -104]];
      return `<path d="M ${p.map((q) => q.join(" ")).join(" L ")}" stroke="${c}" stroke-width="24" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`; };
    s += lengan(-30, -1) + lengan(30, 1);
    if (ps === "wajah") s += `<path d="M -52 -280 Q 0 -310 52 -280 L 46 -226 Q 0 -212 -46 -226 Z" fill="${c}"/>`; // baju ditutupkan ke wajah
    if (rim) s += `<path d="M ${hx + sd * -4} ${hy - 36} A 36 36 0 0 ${sd > 0 ? 1 : 0} ${hx + sd * 34} ${hy + 12}" stroke="${rw}" stroke-width="6" fill="none" opacity="${rim}" stroke-linecap="round"/><path d="M ${sd * 40} -196 L ${sd * 40} -96" stroke="${rw}" stroke-width="5" opacity="${rim * 0.7}" stroke-linecap="round"/><path d="M ${sd * 18} -60 L ${sd * 18} -8" stroke="${rw}" stroke-width="4" opacity="${rim * 0.5}" stroke-linecap="round"/>`;
    if (o.hangus) { const R = rng(7); for (let i = 0; i < 9; i++) { const ax = -30 + R() * 60, ay = -210 + R() * 200; s += `<path d="M ${ax} ${ay} l ${R() * 20 - 10} ${14 + R() * 12} l ${R() * 16 - 8} ${12}" stroke="#ff8a3a" stroke-width="4" fill="none" opacity="${o.hangus}"/>`; } }
    if (o.api) { const fl = ["#ff4a12", "#ff8a2a", "#ffc061"]; for (let i = 0; i < 8; i++) { const sdx = i % 2 ? 1 : -1, ax = sdx * (38 + (i % 3) * 8), ay = -20 - Math.floor(i / 2) * 64; s += lidah(ax, ay, 46, 80 + 30 * Math.sin(t * 7 + i * 1.9), t * 8 + i, fl[i % 3], 0.9 * o.api); }
      s += lidah(0, -290, 60, 110 + 30 * Math.sin(t * 6), t * 7, "#ff6a1a", 0.9 * o.api) + lidah(0, -296, 34, 70 + 20 * Math.sin(t * 9), t * 9, "#ffd27a", o.api); }
    if (o.bara) for (let i = 0; i < 3; i++) { const fz = (t * 0.5 + i / 3) % 1; s += `<path d="M ${hx - 14 + i * 14} ${hy - 40} q ${Math.sin(t * 3 + i) * 14} -30 0 ${-60 * fz - 20}" stroke="#e8e0d8" stroke-width="${10 * (1 - fz)}" fill="none" opacity="${0.4 * o.bara * (1 - fz)}" stroke-linecap="round"/>`; }
    if (o.tombak) s += `<line x1="${52 * sd}" y1="-330" x2="${40 * sd}" y2="10" stroke="${c}" stroke-width="9" stroke-linecap="round"/><path d="M ${52 * sd} -330 l ${-12 * sd} -40 l ${22 * sd} 0 Z" fill="${c}"/>`; // (27 Nov) tombak: penanda pasukan
    return s + "</g>";
  }
  const benda = window.buatRendererBenda({
    C, CERAH, clamp, halus, mix, warna, rng, esc, v, INK, campur, VAR,
    retak, garis2, bintik4, lembar, kitab, sosok, lidah, figur,
    teks, tengah, gelembung, gambar,
  });
  // ---- TITIK KAIT (27 Nov): benda/ruang menyediakan dudukan, pegangan, pijakan, dan sudut pandang tokoh.
  // Koordinat lokal benda menghadap kanan (sebelum translate/scale benda). Boneka {kait: id benda | "jok_depan" | "jok_belakang"}
  // ditempelkan: pinggul ke dudukan, kaki ke pijakan, tangan ke pegangan (IK dua tulang), sudut tokoh mengikuti benda.
  const KAIT = {
    motor: { sudut: "samping", duduk: [-36, -250], pegang: [[118, -334], [110, -330]], pijak: [[44, -108], [56, -108]], skala: 0.85 },
    perahu_kecil: { sudut: "samping", duduk: [0, -120], pijak: [[-60, -90], [60, -90]], skala: 0.82 }, // penumpang duduk; tidak ada pegangan tetap
    kursi: { sudut: "depan", duduk: [0, -125], skala: 1 },
    sofa: { sudut: "depan", duduk: [0, -125], skala: 1 },
    kasur: { sudut: "depan", duduk: [0, -130], skala: 1 },
  };
  const JOK_MOBIL = { jok_belakang: 260, jok_depan: 720 }; // ruang "mobil": x kursi (tampak samping, menghadap kanan)
  function kaitDunia(S, b, tl, d) {
    const kid = b.kait != null ? b.kait : b.kendaraan_id;
    if (kid == null) return null;
    const R = S.ruang && (typeof S.ruang === "string" ? { jenis: S.ruang } : S.ruang);
    if (R && R.jenis === "mobil" && JOK_MOBIL[kid] != null) {
      const jx = JOK_MOBIL[kid], st = (S.benda || []).find((o) => o.jenis === "setir");
      const pegang = kid === "jok_depan" && st ? [[v(st.x, tl, d, 0) - 10, v(st.y, tl, d, 0) - 60], [v(st.x, tl, d, 0) + 6, v(st.y, tl, d, 0) + 40]] : null;
      return { sudut: "samping", arah: 1, skala: 1, duduk: [jx + 10, 1402], pijak: [[jx + 128, 1556], [jx + 142, 1556]], pegang };
    }
    const o = (S.benda || []).find((q) => q.id != null && String(q.id) === String(kid));
    const K = o && KAIT[o.jenis];
    if (!K) return null;
    const ox = v(o.x, tl, d, 540), oy = v(o.y, tl, d, 1500), os = v(o.s, tl, d, 1), ar = o.arah === -1 ? -1 : 1;
    const W = (p) => [ox + ar * p[0] * os, oy + p[1] * os];
    return { sudut: K.sudut, arah: ar, skala: os * K.skala, duduk: W(K.duduk), pijak: K.pijak && K.pijak.map(W), pegang: K.pegang && K.pegang.map(W) };
  }
  // IK dua tulang: sendi tengah dari pangkal A ke sasaran P (panjang l1, l2); atas=true pilih sendi yang lebih tinggi (lutut duduk)
  function ik2(A, P, l1, l2, atas) {
    const dx = P[0] - A[0], dy = P[1] - A[1], D = Math.min(l1 + l2 - 0.5, Math.max(Math.abs(l1 - l2) + 0.5, Math.hypot(dx, dy)));
    const b0 = Math.atan2(dy, dx), a = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1));
    const J1 = [A[0] + Math.cos(b0 + a) * l1, A[1] + Math.sin(b0 + a) * l1], J2 = [A[0] + Math.cos(b0 - a) * l1, A[1] + Math.sin(b0 - a) * l1];
    const J = (J1[1] < J2[1]) === !!atas ? J1 : J2, E = [A[0] + Math.cos(b0) * D, A[1] + Math.sin(b0) * D];
    return [J, E];
  }

  // ---- RANGKA BERSENDI (6 Nov): boneka.pose = nama | {sendi...} | [[t, nama|{...}], ...] (relatif shot; transisi `lama` 0,45 dtk)
  // sendi: turun (pinggul turun, px), badan (condong, derajat), kepala (miring), la/ra = [lengan atas, lengan bawah] sudut dari arah bawah (+ = keluar/naik ke samping),
  // lk/rk = [paha, betis] (+ = keluar), pp/pk = panjang paha/betis (0-1; paha pendek = menghadap kamera saat duduk), guling (rebah, derajat), depan (tangan di depan wajah),
  // pegang (hp|buku|gelas di tangan kanan), lambai (0-1). Pose bebas: tulis sendi langsung, atau {dari:"duduk", ra:[..]}.
  const POSE = {
    berdiri: { turun: 0, badan: 0, kepala: 0, la: [8, 4], ra: [8, 4], lk: [0, 0], rk: [0, 0], pp: 1, pk: 1, pp_ka: 1, pp_ki: 1, pk_ka: 1, pk_ki: 1, geser: 0, toleh: 0, angguk: 0, guling: 0, depan: 0, lambai: 0 },
    duduk: { turun: 70, pp: 0.34, lk: [40, -6], rk: [40, -6], la: [14, -34], ra: [14, -34] },
    // Pengendara duduk stabil, lutut menekuk dan kedua tangan menjangkau setang.
    mengendarai_motor: { turun: 70, pp: 0.3, lk: [18, 34], rk: [18, 34], la: [88, 88], ra: [88, 88], badan: -3 },
    duduk_samping: { turun: 70, badan: 4 }, // dipakai tokoh berkait tampak samping: kaki/tangan diatur titik kait
    pegang_tongkat: { ra: [24, -18], pegang: "tongkat" },
    pegang_kendi: { ra: [22, -28], pegang: "kendi" },
    pegang_lentera: { ra: [18, -36], pegang: "lentera" },
    pegang_keranjang: { ra: [28, -22], pegang: "keranjang" },
    pegang_tasbih: { ra: [18, -70], pegang: "tasbih" },
    pegang_surat: { ra: [20, -54], pegang: "surat" },
    pegang_gulungan: { ra: [20, -48], pegang: "gulungan" },
    pegang_karung_kecil: { ra: [30, -20], pegang: "karung_kecil" },
    pegang_roti: { ra: [28, -34], pegang: "roti" },
    pegang_koin: { ra: [24, -58], pegang: "koin" },
    // Penolong merendahkan pusat tubuh dan menjulurkan kedua lengan ke arah korban.
    menolong: { turun: 70, badan: 22, kepala: 8, la: [15, 20], ra: [88, 35], depan: 1 },
    peluk_lutut: { turun: 70, pp: 0.3, lk: [8, 2], rk: [8, 2], la: [-4, -22], ra: [-4, -22], badan: 0 },
    tutup_wajah: { la: [136, -118], ra: [136, -118], depan: 1 },
    duduk_tutup_wajah: { turun: 70, pp: 0.3, lk: [12, 3], rk: [12, 3], la: [136, -118], ra: [136, -118], depan: 1 },
    pegang_hp: { la: [14, -132], ra: [14, -150], pegang: "hp" },
    duduk_hp: { turun: 70, pp: 0.3, lk: [12, 3], rk: [12, 3], la: [14, -132], ra: [14, -150], pegang: "hp" },
    telepon: { ra: [140, -175], la: [8, 4], pegang: "hp" },
    lambai: { ra: [92, 150], lambai: 1, depan: 1 },
    tangan_dada: { ra: [10, -160] },
    doa: { la: [24, -150], ra: [24, -150] },
    tunjuk: { ra: [88, 92] },
    berkacak: { la: [45, -45], ra: [45, -45] },
    tepuk: { ra: [108, 96] },
    kaget: { la: [42, 70], ra: [42, 70], badan: 0 },
    rebahan: { guling: -90 },
    rebahan_hp: { guling: -90, la: [168, -170], ra: [168, -170], pegang: "hp", depan: 1 },
    // gestur bicara (13 Nov, tokoh hidup): dipakai lewat pose kunci waktu; sisi kanan tokoh = ra, kiri = la
    jelaskan: { ra: [42, 112] }, jelaskan_kiri: { la: [42, 112] }, buka2: { la: [46, 116], ra: [46, 116] },
    angkat_bahu: { la: [34, 128], ra: [34, 128], kepala: 7 },
    tunjuk_atas: { ra: [118, 176], depan: 1 }, tunjuk_kiri: { la: [88, 92] }, tunjuk_bawah: { ra: [30, 20] },
    stop: { ra: [84, 172], depan: 1 }, stop2: { la: [84, 172], ra: [84, 172], depan: 1 },
    dua_naik: { la: [128, 172], ra: [128, 172] }, kepal: { ra: [118, 168], badan: -3 },
    silang: { la: [20, -100], ra: [20, -100], depan: 1 }, pinggang1: { la: [45, -45] },
    tepuk_dahi: { ra: [150, -165], depan: 1, kepala: -6 }, garuk_kepala: { ra: [150, -178], depan: 1, kepala: 8, lambai: 0.35 },
    condong: { badan: 7, la: [14, 10], ra: [14, 10] }, mundur: { badan: -7, la: [26, 40], ra: [26, 40] },
    lemas: { badan: 4, kepala: 10, la: [4, 2], ra: [4, 2] },
  };
  // ---- TOKOH HIDUP (13 Nov 2026): cerita.hidup:true (atau boneka.hidup) -> pose loncat + tahan, wajah berganti, lip-sync vokal, idle, reaksi ----
  const balik = (u, c = 2.0) => { u = clamp(u); const q = u - 1; return 1 + (c + 1) * q * q * q + c * q * q; }; // kebablasan lalu mengendap
  const sentak = (u) => { u = clamp(u); return u < 0.18 ? -0.1 * Math.sin((Math.PI * u) / 0.18) : balik((u - 0.18) / 0.82, 1.9); }; // ancang-ancang -> loncat -> endap
  function vs(x, t, bawaan, lama = 0.13) { // kunci [[t,angka]]: nilai pindah cepat tepat di waktu kunci lalu DITAHAN (bukan meluncur pelan)
    if (x == null) return bawaan; if (!Array.isArray(x)) return x; if (!Array.isArray(x[0])) return x[0];
    let cur = x[0][1]; for (let i = 1; i < x.length; i++) { if (t < x[i][0]) break; cur = mix(cur, x[i][1], balik((t - x[i][0]) / lama, 1.3)); }
    return cur;
  }
  const kunciAkhir = (x, t) => { let r = -9; if (Array.isArray(x) && Array.isArray(x[0])) x.forEach(([k], i) => { if (i > 0 && t >= k) r = k; }); return r; };
  // wajah: a = alis [dalam, luar] (+ = turun), ay = tinggi alis, mr = skala mata, pu = skala pupil, kl = kelopak 0-1, lirik [x,y], mu = mulut; L/R menimpa satu sisi (L = kiri layar)
  const WJ = {
    netral: { a: [0, 0], mu: "garis" }, senang: { a: [-3, 1], ay: -5, mu: "senyum_buka", sen: 1 }, lega: { a: [-2, 2], ay: -2, mu: "senyum", sen: 1 },
    nyengir: { a: [-3, 1], ay: -4, mu: "gigi", sen: 1 }, tawa: { a: [-2, 2], ay: -8, mata: "lengkung", mu: "tawa", sen: 1 },
    kaget: { a: [-3, -3], ay: -17, mr: 1.28, pu: 0.55, mu: "o_besar" }, takut: { a: [-10, 7], ay: -9, mr: 1.15, pu: 0.6, mu: "gelombang", sen: -1 },
    bingung: { a: [0, 0], L: { ay: -12 }, mu: "o_kecil" }, ragu: { a: [2, -1], L: { a: [-3, -5], ay: -14 }, R: { a: [7, 0], ay: 3, kl: 0.42 }, mu: "miring" },
    mikir: { a: [0, 0], L: { ay: -12 }, lirik: [9, -7], mu: "miring" }, licik: { a: [7, -5], ay: 1, kl: 0.4, mu: "senyum_miring", sen: 1 },
    sinis: { a: [3, 3], ay: 4, kl: 0.5, mu: "garis" }, kesal: { a: [11, -6], ay: 3, kl: 0.22, mu: "cemberut", sen: -1 },
    marah: { a: [14, -9], ay: 5, pu: 0.85, mu: "geram", sen: -1 }, sedih: { a: [-9, 7], ay: -2, kl: 0.25, lirik: [0, 4], mu: "cemberut", sen: -1 },
    lelah: { a: [-8, 8], kl: 0.55, mu: "o_lelah" }, malu: { a: [-6, 5], ay: -2, lirik: [-6, 6], mu: "senyum_kecil", sen: 1 },
  };
  function mulutH(nm, mx, my, amp, sen, t) {
    const L = (d, w = 5) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`, cs = -3 * sen;
    const lidah = (y, rx = 7, ry = 4) => `<ellipse cx="${mx}" cy="${y}" rx="${rx}" ry="${ry}" fill="#d96a6a"/>`;
    const buka = (w, top, bot, gigi) => { const b2 = bot * amp; return `<path d="M ${mx - w} ${my + cs} Q ${mx} ${my - top} ${mx + w} ${my + cs} Q ${mx} ${my + 2 * b2 - cs} ${mx - w} ${my + cs} Z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>` + (b2 > 9 ? lidah(my + b2 * 0.72, w * 0.5, Math.min(5, b2 * 0.24)) : "") + (gigi ? `<path d="M ${mx - w + 4} ${my + cs + 1} Q ${mx} ${my - top + 3} ${mx + w - 4} ${my + cs + 1} Q ${mx} ${my + Math.min(6, b2 * 0.5)} ${mx - w + 4} ${my + cs + 1} Z" fill="#fff"/>` : ""); };
    switch (nm) {
      case "a": return buka(15, 4, 20, true); case "e": return buka(16, 3, 12, true); case "i": return buka(17, 2, 7.5, true); case "k": return buka(13, 2, 5, false);
      case "f": return buka(13, 2, 6, true);
      case "o": return `<ellipse cx="${mx}" cy="${my + 5}" rx="9.5" ry="${12 * amp}" fill="${INK}"/>` + lidah(my + 5 + 7 * amp, 5, 3);
      case "u": return `<ellipse cx="${mx}" cy="${my + 4}" rx="6" ry="7.5" fill="${INK}"/>`;
      case "m": return L(`M ${mx - 11} ${my + 1 + cs} Q ${mx} ${my + 1 - cs} ${mx + 11} ${my + 1 + cs}`, 6);
      case "senyum": return L(`M ${mx - 16} ${my - 2} Q ${mx} ${my + 14} ${mx + 16} ${my - 2}`);
      case "senyum_kecil": return L(`M ${mx - 9} ${my} Q ${mx} ${my + 9} ${mx + 9} ${my}`);
      case "senyum_miring": return L(`M ${mx - 14} ${my + 5} Q ${mx + 4} ${my + 9} ${mx + 17} ${my - 7}`) + L(`M ${mx + 14} ${my - 11} q 6 3 5 9`, 3);
      case "senyum_buka": return `<path d="M ${mx - 17} ${my - 3} Q ${mx} ${my + 2} ${mx + 17} ${my - 3} Q ${mx + 14} ${my + 19} ${mx} ${my + 20} Q ${mx - 14} ${my + 19} ${mx - 17} ${my - 3} Z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M ${mx - 13} ${my - 1} Q ${mx} ${my + 3} ${mx + 13} ${my - 1} L ${mx + 11} ${my + 4} Q ${mx} ${my + 7} ${mx - 11} ${my + 4} Z" fill="#fff"/>` + lidah(my + 14, 8, 4);
      case "tawa": return `<path d="M ${mx - 21} ${my - 5} Q ${mx} ${my + 1} ${mx + 21} ${my - 5} Q ${mx + 18} ${my + 27} ${mx} ${my + 28} Q ${mx - 18} ${my + 27} ${mx - 21} ${my - 5} Z" fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M ${mx - 16} ${my - 2} Q ${mx} ${my + 3} ${mx + 16} ${my - 2} L ${mx + 14} ${my + 4} Q ${mx} ${my + 8} ${mx - 14} ${my + 4} Z" fill="#fff"/>` + lidah(my + 20 + Math.sin(t * 22) * 1.5, 10, 5);
      case "gigi": return `<rect x="${mx - 18}" y="${my - 6}" width="36" height="16" rx="7" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M ${mx - 16} ${my + 2} L ${mx + 16} ${my + 2} M ${mx - 6} ${my - 5} v 14 M ${mx + 6} ${my - 5} v 14" stroke="${INK}" stroke-width="2" opacity=".55"/>`;
      case "cemberut": return L(`M ${mx - 14} ${my + 8} Q ${mx} ${my - 6} ${mx + 14} ${my + 8}`);
      case "geram": return `<path d="M ${mx - 18} ${my + 8} Q ${mx} ${my - 4} ${mx + 18} ${my + 8} L ${mx + 14} ${my + 14} Q ${mx} ${my + 6} ${mx - 14} ${my + 14} Z" fill="${INK}"/><path d="M ${mx - 12} ${my + 6} L ${mx + 12} ${my + 6}" stroke="#fff" stroke-width="4"/>`;
      case "o_besar": return `<ellipse cx="${mx}" cy="${my + 7}" rx="12" ry="17" fill="${INK}"/>` + lidah(my + 16, 6, 4);
      case "o_kecil": return `<ellipse cx="${mx + 6}" cy="${my + 2}" rx="7" ry="9" fill="${INK}"/>`;
      case "miring": return L(`M ${mx - 11} ${my + 5} L ${mx + 12} ${my - 3}`);
      case "gelombang": return L(`M ${mx - 16} ${my + 6} q 8 -12 16 0 q 8 12 16 0`);
      case "o_lelah": return `<ellipse cx="${mx}" cy="${my + 4}" rx="${13 + Math.sin(t * 5) * 3}" ry="${11 + Math.sin(t * 5) * 5}" fill="${INK}"/>` + lidah(my + 10, 7, 4);
      default: return L(`M ${mx - 12} ${my} L ${mx + 12} ${my}`);
    }
  }
  // lip-sync dari teks: boneka.ucap = [[t0, t1, "kata"(, kuat)], ...] (relatif shot). Ejaan Indonesia hampir fonetis: vokal -> bentuk mulut, m/b/p -> tutup.
  function bentukKata(k) {
    const s = String(k).toLowerCase().replace(/[^a-z]/g, ""), L = []; let sela = false;
    for (const c of s) { let f = "aiueo".includes(c) ? c : "mbp".includes(c) ? "m" : "fv".includes(c) ? "f" : c === "w" ? "u" : null;
      if (!f) { sela = true; continue; }
      if (L[L.length - 1] === f) { if (!sela) continue; L.push("k"); } L.push(f); sela = false; }
    return L.length ? L : ["e"];
  }
  function susunUcap(U) {
    const S = []; (U || []).forEach(([a, b2, k, kuat]) => { let L = bentukKata(k); const maks = Math.max(1, Math.floor((b2 - a) / 0.066));
      if (L.length > maks) { const V = L.filter((x) => x !== "m" && x !== "f" && x !== "k"); if (V.length) L = V; }
      if (L.length > maks) L = Array.from({ length: maks }, (_, i) => L[Math.floor((i * L.length) / maks)]);
      const dd = (b2 - a) / L.length; L.forEach((f, i) => S.push([a - 0.04 + i * dd, a - 0.04 + (i + 1) * dd, f, (kuat || 1) * (i === 0 ? 1.1 : 0.92)])); });
    return S;
  }
  function mukaHidup(b, o) { // alis, mata, mulut gaya hidup
    const { wajah, mata, ex, ey, arah, tunduk, t, H, kl } = o, W = WJ[wajah] || WJ.netral, id = b.id || 0; let k = "";
    const cw = b.rambut === "kerudung" || b.wanita === true || /^(wanita|perempuan)$/.test(b.jenis_kelamin || "");
    [-1, 1].forEach((sg) => {
      const Ws = Object.assign({}, W, sg < 0 ? W.L : W.R), a = Ws.a || [0, 0], r = 15 * (Ws.mr || 1), cx = ex + sg * 28, cy = 2 + ey, by = -25 + ey + (Ws.ay || 0) - (r - 15) - 9 * H.pop * 10;
      k += cw ? `<path d="M ${cx - sg * 14} ${by + a[0] + 2} Q ${cx} ${by - 6 + (a[0] + a[1]) / 2} ${cx + sg * 16} ${by + a[1] + 3}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
        : `<line x1="${cx - sg * 14}" y1="${by + a[0]}" x2="${cx + sg * 14}" y2="${by + a[1]}" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>`;
      if (mata === "tutup" || H.kedip) { k += `<path d="M ${cx - 12} ${cy} q 12 7 24 0" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`; return; }
      if (Ws.mata === "lengkung") { k += `<path d="M ${cx - 13} ${cy + 4} Q ${cx} ${cy - 13} ${cx + 13} ${cy + 4}" fill="none" stroke="${INK}" stroke-width="6.5" stroke-linecap="round"/>`; return; }
      const pr = 9 * (Ws.pu || 1), lr = Ws.lirik || [0, 0], kel = Ws.kl || 0, yl = cy - r + 2 * r * kel;
      const px = cx + clamp(arah * 5 + lr[0] + H.lx, -(r - pr - 1), r - pr - 1), py = cy + clamp(lr[1] + H.ly + (mata === "atas" ? -5 : mata === "bawah" ? 5 : 0) + kel * 6, -(r - pr - 1), r - pr - 1);
      k += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="${px}" cy="${py}" r="${pr}" fill="${INK}"/><circle cx="${px + 2.8}" cy="${py - 3.2}" r="${Math.max(1.6, pr * 0.28)}" fill="#fff"/>`;
      if (kel > 0) { const hw = Math.sqrt(Math.max(0, r * r - (yl - cy) * (yl - cy)));
        k += `<clipPath id="ek${id}${sg > 0 ? "r" : "l"}"><circle cx="${cx}" cy="${cy}" r="${r + 1.6}"/></clipPath><rect clip-path="url(#ek${id}${sg > 0 ? "r" : "l"})" x="${cx - r - 3}" y="${cy - r - 3}" width="${2 * r + 6}" height="${yl - cy + r + 3}" fill="${kl}"/><path d="M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}" fill="none" stroke="${INK}" stroke-width="3.5"/><line x1="${cx - hw}" y1="${yl}" x2="${cx + hw}" y2="${yl}" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`; }
    });
    const mx = arah * 18, my = 38 + tunduk * 8, sen = W.sen || 0;
    if (!b._uc) b._uc = susunUcap(b.ucap);
    let bt = null, amp = 1; for (const sgm of b._uc) { if (t >= sgm[0] && t < sgm[1]) { bt = sgm[2]; amp = sgm[3]; break; } }
    if (!bt && (b.bicara || []).some(([a0, a1]) => t >= a0 && t <= a1)) { const R = rng(Math.floor(t * 7.5) * 31 + id); bt = ["a", "e", "o", "m", "a", "i", "u", "e"][Math.floor(R() * 8)]; }
    if (cw && !bt && (wajah === "netral" || wajah === "lega" || wajah === "senang")) // bibir perempuan saat diam
      return k + `<path d="M ${mx - (wajah === "netral" ? 9 : 13)} ${my} Q ${mx} ${my + (wajah === "netral" ? 5 : 11)} ${mx + (wajah === "netral" ? 9 : 13)} ${my}" fill="none" stroke="#7a3a3a" stroke-width="4.5" stroke-linecap="round"/>`;
    return k + mulutH(bt || W.mu, mx, my, amp, sen, t);
  }
  function simbolH(S, t) { // penanda emosi di samping kepala: [[t, "tanya"|"seru"|"urat"|"tetes"|"kejut"]], tampil 0,9 dtk
    let s = ""; (S || []).forEach(([ts, jn, lama = 0.9]) => { const q = t - ts; if (q < 0 || q > lama) return;
      const sc = balik(q / 0.13, 2.4) * clamp((lama - q) / 0.12), T = `transform="translate(78 -92) scale(${sc}) rotate(12)"`, F = `font-family="DejaVu Sans, Arial, sans-serif" font-weight="900" text-anchor="middle" stroke="${INK}" stroke-width="9" paint-order="stroke" stroke-linejoin="round"`;
      if (jn === "tanya") s += `<text ${T} ${F} font-size="84" fill="#ffd93a" y="26">?</text>`;
      else if (jn === "seru") s += `<text ${T} ${F} font-size="84" fill="#ff5a4a" y="26">!</text>`;
      else if (jn === "urat") s += `<g ${T}><path d="M -20 -6 Q -6 -6 -6 -20 M 6 -20 Q 6 -6 20 -6 M 20 6 Q 6 6 6 20 M -6 20 Q -6 6 -20 6" fill="none" stroke="#e03131" stroke-width="9" stroke-linecap="round"/></g>`;
      else if (jn === "tetes") s += `<path transform="translate(-86 ${-46 + q * 46}) scale(${sc})" d="M 0 -22 Q 16 4 0 14 Q -16 4 0 -22 Z" fill="#9fdcff" stroke="${INK}" stroke-width="4"/>`;
      else if (jn === "kejut") s += `<g ${T}><path d="M -26 10 L -8 2 M -6 -30 L 0 -10 M 28 -20 L 12 -6" stroke="${INK}" stroke-width="8" stroke-linecap="round"/></g>`; });
    return s;
  }
  // Evaluator gerak karakter tunggal. Python hanya mengirim nama aksi dan jadwal;
  // seluruh sudut rangka dihitung di sini agar tidak ada solver sendi kedua.
  function poseGerak(nama, t) {
    const f = 2 * Math.PI * t, s = Math.sin(f), c = Math.cos(f);
    if (nama === "tergelincir") {
      const u = clamp(t / 0.85);
      return { guling: -78 * u, turun: 8 * Math.sin(Math.PI * u), badan: 10 * u,
        pp: 1 - 0.18 * u, ra: [28 + 32 * u, 42 + 48 * u], la: [28 + 32 * u, -42 - 48 * u] };
    }
    if (nama === "bangkit") {
      const u = clamp(t / 1.0);
      return { guling: -78 * (1 - u), turun: 70 * (1 - u), pp: 0.3 + 0.7 * u,
        lk: [12 * (1 - u), 3 * (1 - u)], rk: [12 * (1 - u), 3 * (1 - u)],
        ra: [145 * (1 - u) + 8, 165 * (1 - u) + 4],
        la: [145 * (1 - u) + 8, -165 * (1 - u) - 4] };
    }
    if (nama === "menenangkan") {
      return { badan: -4, kepala: 5, ra: [74, 94], la: [18, 22], depan: 1 };
    }
    if (nama === "jalan") { const ka = Math.max(0, s), ki = Math.max(0, -s);
      return { turun: -4 * Math.abs(c), badan: 1.5 * s, kepala: -1.5 * s,
        pp_ka: 1 - .3 * ka, pp_ki: 1 - .3 * ki, rk: [4 + 3 * ka, -18 * ka + 2], lk: [4 + 3 * ki, -18 * ki + 2],
        ra: [10 + 8 * ki, 6 + 30 * ki], la: [10 + 8 * ka, 6 + 30 * ka] };
    }
    if (nama === "lari") { const ka = Math.max(0, s), ki = Math.max(0, -s);
      return { turun: -10 * Math.abs(c) - 4, badan: 3 * s, kepala: -2 * s,
        pp_ka: 1 - .5 * ka, pp_ki: 1 - .5 * ki, rk: [6 + 6 * ka, -40 * ka + 4], lk: [6 + 6 * ki, -40 * ki + 4],
        ra: [22 + 20 * ki, 70 + 40 * ki], la: [22 + 20 * ka, 70 + 40 * ka] };
    }
    if (nama === "joget") return { geser: 12 * s, badan: -6 * s, kepala: 6 * Math.sin(f + .6), turun: -6 * Math.abs(s),
      ra: [140 + 25 * s, 165 + 20 * Math.sin(f + 1)], la: [140 - 25 * s, 165 - 20 * Math.sin(f + 1)],
      rk: [8 + 4 * s, -6 * Math.max(0, s)], lk: [8 - 4 * s, -6 * Math.max(0, -s)] };
    if (nama === "lompat") {
      const u = ((t % 1.2) + 1.2) % 1.2 / 1.2;
      // Satu lintasan periodik dengan turunan nol pada sambungan siklus (tanpa patahan saat modulo berulang).
      const q = 0.5 - 0.5 * Math.cos(2 * Math.PI * u);
      const angkat = q * q * (3 - 2 * q);
      return { turun: -120 * angkat, pp: 1 - .25 * angkat,
        rk: [8 + 2 * angkat, -25 * angkat], lk: [8 + 2 * angkat, -25 * angkat],
        ra: [8 + 142 * angkat, 4 + 166 * angkat], la: [8 + 142 * angkat, 4 + 166 * angkat] };
    }
    if (nama === "melambai") return { ra: [150, 160 + 25 * Math.sin(t * 2 * Math.PI * 1.6)], kepala: 4 };
    if (nama === "menggeleng") return { toleh: .8 * Math.sin(t * 2 * Math.PI * 1.6) };
    if (nama === "mengangguk") return { angguk: .8 * Math.max(0, Math.sin(t * 2 * Math.PI * 1.2)) };
    if (nama === "tertawa") return { turun: -3 * Math.abs(Math.sin(t * 7)), badan: 2 * Math.sin(t * 7), kepala: -8, ra: [8, 4], la: [8, 4] };
    if (nama === "palu") { const u = (Math.sin(t * 2 * Math.PI * 1.4) + 1) / 2;
      return { ra: [40 + 85 * u, 60 + 115 * u], badan: -3 + 4 * u, turun: 2 * (1 - u), la: [20, -30], pegang: "palu" }; }
    if (nama === "gali") return { ra: [40, 80], la: [20, 40], pegang: "beliung" };
    if (nama === "ulurkan") return { ra: [82, 24], kepala: 1 };
    if (nama === "angkat") return { ra: [165, 178] };
    if (nama === "tutup") return { ra: [-36, -32], kepala: -4 };
    if (nama === "tutup_telinga") return { ra: [-4, -50], la: [-4, -50] };
    if (nama === "berdoa") return { ra: [-14, 40], la: [-14, 40], kepala: -6, angguk: .4 };
    if (nama === "menengadah") return { ra: [26, -46], la: [26, -46], kepala: -10, angguk: -.6 };
    if (nama === "pinggang") return { ra: [-6, 96], la: [-6, 96] };
    if (nama === "dagu") return { ra: [-30, -18], la: [-50, 52], kepala: 6 };
    if (nama === "kepala") return { ra: [-10, -78], kepala: -6 };
    return null;
  }
  function isiPose(p, t = 0) {
    const q = typeof p === "string" ? (poseGerak(p, t) || POSE[p] || {})
      : p.dari || p.pakai ? Object.assign({}, POSE[p.dari], p, POSE[p.pakai]) : p;
    return Object.assign({}, POSE.berdiri, q);
  } // pose aksi dievaluasi oleh renderer JS, bukan dikirim sebagai sudut dari Python
  function paduPose(a, b, f) {
    const r = {}; for (const k in b) { const A = a[k], B = b[k];
      r[k] = typeof B === "number" ? mix(typeof A === "number" ? A : B, B, f) : Array.isArray(B) ? B.map((x, i) => mix(A ? A[i] : x, x, f)) : f > 0.5 ? B : A; }
    return r;
  }
  function poseKini(b, t, hd) { // hd (tokoh hidup): pindah pose 0,2 dtk dengan ancang-ancang + kebablasan, lalu ditahan
    let kf = b.pose == null ? "berdiri" : b.pose; if (!Array.isArray(kf) || !Array.isArray(kf[0])) kf = [[0, kf]];
    let cur = isiPose(kf[0][1], t - kf[0][0]), tk0 = -9, aksiKini = kf[0][1];
    for (let i = 1; i < kf.length; i++) { const [tk, pk] = kf[i]; if (t < tk) break; aksiKini = pk; const L = (pk && pk.lama) || (hd && !b._gabungan ? 0.2 : 0.45); const f = hd && !b._gabungan ? sentak((t - tk) / L) : halus((t - tk) / L); cur = paduPose(cur, isiPose(pk, t - tk), f); tk0 = tk; }
    cur._tk = tk0; cur._aksi = typeof aksiKini === "string" ? aksiKini : null; return cur;
  }
  // gambar badan bersendi (kaki di tanah, badan + lengan dalam bingkai T). Mengembalikan {g, depan, T, kepala, guling}
  // detail baju (7 Nov, akun komedi): kaus|koko|gamis|jaket{logo,aksen}|kemeja{motif batik}|daster|hoodie|blazer + handuk leher; gm = gemuk 0-1
  function bajuDetail(P, BD, n, gm, blk) {
    const G = (f) => warna(BD, "#000000", f), W = 70 + 30 * gm, j = P.jenis;
    let s = "";
    if (blk) { // (27 Nov) tampak belakang: tanpa kerah, kancing, celah dada, atau kalung; hanya garis punggung tipis
      s += `<path d="M -30 ${-404 + n} Q 0 ${-398 + n} 30 ${-404 + n}" fill="none" stroke="${G(0.3)}" stroke-width="5"/>`;
      if (P.handuk) s += `<path d="M -56 ${-398 + n} Q 0 ${-376 + n} 56 ${-398 + n}" stroke="${P.handuk}" stroke-width="24" fill="none" stroke-linecap="round"/>`;
      return s;
    }
    if (j === "kaus") s += `<path d="M -26 ${-393 + n} Q 0 ${-360 + n} 26 ${-393 + n}" fill="none" stroke="${G(0.3)}" stroke-width="6"/>`;
    else if (j === "jaket") {
      const A = P.aksen || "#ffc83d";
      s += `<rect x="${-W}" y="${-322 + n}" width="${2 * W}" height="24" fill="${A}"/><rect x="${-W}" y="${-214 + n}" width="${2 * W}" height="18" rx="6" fill="${G(0.25)}"/>`;
      s += `<line x1="0" y1="${-392 + n}" x2="0" y2="${-196 + n}" stroke="${G(0.4)}" stroke-width="5"/><path d="M -44 ${-400 + n} L 0 ${-376 + n} L 44 ${-400 + n} L 36 ${-414 + n} L 0 ${-394 + n} L -36 ${-414 + n} Z" fill="${G(0.15)}" stroke="${G(0.45)}" stroke-width="3"/>`;
      if (P.logo) s += `<rect x="${-W + 16}" y="${-382 + n}" width="64" height="34" rx="9" fill="${A}" stroke="${G(0.4)}" stroke-width="2"/><text x="${-W + 48}" y="${-357 + n}" font-size="22" font-weight="900" text-anchor="middle" font-family="DejaVu Sans, Arial, sans-serif" fill="${BD}">${esc(P.logo)}</text>`;
    } else if (j === "kemeja") {
      if (P.motif === "batik") for (let r = 0; r < 4; r++) for (let c = -1; c <= 1; c++) { const cx = c * 44 + (r % 2) * 22 - 11, cy = -360 + r * 46 + n; s += `<path d="M ${cx - 12} ${cy} q 6 -14 12 0 q 6 14 12 0" stroke="${P.motif_warna || G(0.45)}" stroke-width="4" fill="none"/><circle cx="${cx}" cy="${cy + 16}" r="3.5" fill="${P.motif_warna || G(0.45)}"/>`; }
      s += `<path d="M -36 ${-404 + n} L 0 ${-372 + n} L -10 ${-352 + n} L -44 ${-390 + n} Z M 36 ${-404 + n} L 0 ${-372 + n} L 10 ${-352 + n} L 44 ${-390 + n} Z" fill="${warna(BD, "#ffffff", 0.25)}" stroke="${G(0.45)}" stroke-width="3"/><line x1="0" y1="${-372 + n}" x2="0" y2="${-190 + n}" stroke="${G(0.3)}" stroke-width="3"/>`;
      for (let i = 0; i < 4; i++) s += `<circle cx="0" cy="${-350 + i * 40 + n}" r="4.5" fill="${G(0.5)}"/>`;
    } else if (j === "daster") {
      for (let r = 0; r < 4; r++) for (let c = -1; c <= 1; c++) { const cx = c * 42 + (r % 2) * 20 - 10, cy = -368 + r * 48 + n; s += [0, 72, 144, 216, 288].map((a) => `<circle cx="${cx + Math.cos(a * Math.PI / 180) * 8}" cy="${cy + Math.sin(a * Math.PI / 180) * 8}" r="6" fill="${P.bunga || "#ffffff"}" opacity=".85"/>`).join("") + `<circle cx="${cx}" cy="${cy}" r="4" fill="#f2c14e"/>`; }
      s += `<path d="M -30 ${-398 + n} Q 0 ${-362 + n} 30 ${-398 + n}" fill="none" stroke="${G(0.3)}" stroke-width="6"/>`;
    } else if (j === "hoodie") {
      s += `<path d="M -66 ${-396 + n} Q 0 ${-446 + n} 66 ${-396 + n} Q 40 ${-372 + n} 0 ${-376 + n} Q -40 ${-372 + n} -66 ${-396 + n} Z" fill="${G(0.2)}" stroke="${G(0.45)}" stroke-width="3"/>`;
      s += `<path d="M -14 ${-378 + n} L -18 ${-318 + n} M 14 ${-378 + n} L 18 ${-318 + n}" stroke="#f4f1ea" stroke-width="4" stroke-linecap="round"/><path d="M -46 ${-262 + n} L 46 ${-262 + n} L 56 ${-206 + n} L -56 ${-206 + n} Z" fill="${G(0.12)}" stroke="${G(0.4)}" stroke-width="3"/>`;
    } else if (j === "blazer") {
      s += `<path d="M -30 ${-398 + n} L 30 ${-398 + n} L 0 ${-300 + n} Z" fill="${P.dalam || "#f4f1ea"}"/><path d="M -30 ${-400 + n} L -6 ${-300 + n} L -40 ${-330 + n} L -50 ${-392 + n} Z M 30 ${-400 + n} L 6 ${-300 + n} L 40 ${-330 + n} L 50 ${-392 + n} Z" fill="${G(0.15)}" stroke="${G(0.45)}" stroke-width="3"/><circle cx="0" cy="${-262 + n}" r="6" fill="${G(0.5)}"/>`;
    } else if (j === "jubah") { // jubah Arab (thobe): kerah bulat kecil + celah dada, tanpa kancing
      s += `<path d="M -24 ${-404 + n} Q 0 ${-388 + n} 24 ${-404 + n}" fill="none" stroke="${G(0.3)}" stroke-width="5"/><line x1="0" y1="${-392 + n}" x2="0" y2="${-330 + n}" stroke="${G(0.3)}" stroke-width="4"/>`;
    } else {
      s += `<rect x="-27" y="${-404 + n}" width="54" height="20" rx="7" fill="${BD}" stroke="${G(0.35)}" stroke-width="4"/><line x1="0" y1="${-384 + n}" x2="0" y2="${(j === "gamis" ? -240 : -260) + n}" stroke="${G(0.25)}" stroke-width="4"/>`;
      for (let i = 0; i < 4; i++) s += `<circle cx="0" cy="${-370 + i * 30 + n}" r="5" fill="${G(0.45)}"/>`;
      if (P.motif === "bordir") for (let i = 0; i < 4; i++) s += `<path d="M -16 ${-372 + i * 30 + n} q 6 -8 12 0 M 4 ${-372 + i * 30 + n} q 6 -8 12 0" stroke="${P.bordir || "#c9a24a"}" stroke-width="3" fill="none"/>`;
    }
    if (P.kalung === "usekh") { // kalung lebar raja Mesir kuno: pita setengah lingkaran berlapis emas-biru-merah di bahu dan dada
      [["#e2b13c", 0], ["#1f3f8a", 15], ["#e2b13c", 28], ["#b8402e", 41], ["#e2b13c", 52]].forEach(([c, r]) => { s += `<path d="M ${-34 - r} ${-404 + n} Q 0 ${-370 + n + r * 1.4} ${34 + r} ${-404 + n}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`; });
      s += `<path d="M -88 ${-404 + n} Q 0 ${-290 + n} 88 ${-404 + n}" fill="none" stroke="${INK}" stroke-width="4"/>`;
    }
    if (P.handuk) { const H = P.handuk; s += `<path d="M -56 ${-398 + n} Q 0 ${-366 + n} 56 ${-398 + n}" stroke="${H}" stroke-width="24" fill="none" stroke-linecap="round"/><rect x="28" y="${-402 + n}" width="30" height="104" rx="8" fill="${H}" stroke="${warna(H, "#000000", 0.3)}" stroke-width="3" transform="rotate(-6 43 ${-400 + n})"/><path d="M 28 ${-310 + n} l 30 -3" stroke="#e03131" stroke-width="5" transform="rotate(-6 43 ${-400 + n})"/>`; }
    return s;
  }

  function keT(p, J) { // titik lokal boneka -> bingkai lengan (kebalikan T = translate(0 turun) rotate(badan 0 -200))
    const a = -(J.badan || 0) * Math.PI / 180, x0 = p[0], y0 = p[1] - J.turun + 200;
    return [x0 * Math.cos(a) - y0 * Math.sin(a), x0 * Math.sin(a) + y0 * Math.cos(a) - 200];
  }
  function putarTitik(p, derajat) {
    const a = derajat * Math.PI / 180, x = p[0], y = p[1] + 200;
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a) - 200];
  }
  function tanganDunia(catatan, b) {
    const H = catatan && catatan.sendi && catatan.sendi.lengan && catatan.sendi.lengan[1] && catatan.sendi.lengan[1][2];
    if (!H) return null;
    let p = putarTitik(H, catatan.sendi.badan || 0);
    p[1] += (catatan.sendi.turun || 0) + (catatan.sendi.geserY || 0);
    p = putarTitik(p, catatan.guling || 0);
    p[1] += catatan.tubuh || 0;
    const cermin = b.cermin || b.profil === "kiri";
    const sk = catatan.s;
    return [catatan.x + p[0] * sk * (cermin ? -1 : 1), catatan.y + p[1] * sk];
  }
  function targetTanganLokal(tujuan, x, y, sk, cermin, tubuh, J) {
    let p = [(tujuan[0] - x) / (sk * (cermin ? -1 : 1)), (tujuan[1] - y) / sk];
    p[1] -= tubuh;
    p = putarTitik(p, -(J.guling || 0));
    p[1] -= J.turun || 0;
    return putarTitik(p, -(J.badan || 0));
  }
  function posisiTanganBawaan(b, t, d) {
    const J = poseKini(b, t, false), x = v(b.x, t, d, 540), y = v(b.y, t, d, 1500);
    const sk = v(b.s, t, d, 1), samping = b.profil === "kanan" || b.profil === "kiri" || b.profil === true;
    const barangKecil = ["surat", "kendi", "gelas", "karung_kecil", "gulungan", "roti", "koin"].includes(J.pegang);
    const sudutTangan = samping && barangKecil ? [40, 90] : (J.ra || [8, 4]);
    const a1 = (samping ? Math.abs(sudutTangan[0]) : sudutTangan[0]) * Math.PI / 180;
    const a2 = (samping ? Math.abs(sudutTangan[1]) : sudutTangan[1]) * Math.PI / 180;
    const S = [samping ? 42 : 62, -360], E = [S[0] + Math.sin(a1) * 85, S[1] + Math.cos(a1) * 85];
    let H = [E[0] + Math.sin(a2) * 80, E[1] + Math.cos(a2) * 80];
    H = putarTitik(H, J.badan || 0); H[1] += (J.turun || 0);
    const cermin = b.cermin || b.profil === "kiri";
    return [x + H[0] * sk * (cermin ? -1 : 1), y + H[1] * sk];
  }
  function gambarBendaSerah(jenis, x, y, sk = 1) {
    let isi = "";
    if (jenis === "surat") isi = `<rect x="-34" y="-42" width="68" height="84" rx="4" fill="#f5e7c4" stroke="#8b6b42" stroke-width="5"/><path d="M -22 -20 L 22 -20 M -22 -4 L 22 -4 M -22 12 L 12 12" stroke="#9c8059" stroke-width="4"/>`;
    else if (jenis === "kendi") isi = `<path d="M -10 -62 L 10 -62 L 12 -40 Q 44 -20 34 24 Q 28 60 -28 60 Q -44 28 -34 -6 Q -28 -32 -12 -40 Z" fill="#b97845" stroke="#503526" stroke-width="6"/><ellipse cx="0" cy="-62" rx="14" ry="7" fill="#d69b63" stroke="#503526" stroke-width="5"/>`;
    else if (jenis === "gelas") isi = `<path d="M -20 -30 L 20 -30 L 16 30 L -16 30 Z" fill="#dff3ff" stroke="#34333a" stroke-width="5" opacity=".95"/>`;
    else if (jenis === "karung_kecil") isi = `<path d="M -28 -38 Q 0 -54 28 -38 L 36 34 Q 0 56 -36 34 Z" fill="#b69a68" stroke="#6f5736" stroke-width="5"/><path d="M -24 -38 Q 0 -20 24 -38" fill="none" stroke="#6f5736" stroke-width="5"/>`;
    else if (jenis === "gulungan") isi = `<rect x="-38" y="-42" width="76" height="84" rx="8" fill="#ead6a7" stroke="#9a7748" stroke-width="5"/><path d="M -28 -42 Q -40 -56 -42 -42 L -42 42 Q -40 56 -28 42 M 28 -42 Q 40 -56 42 -42 L 42 42 Q 40 56 28 42" fill="#d7bd87" stroke="#9a7748" stroke-width="5"/>`;
    else if (jenis === "roti") isi = `<path d="M -42 18 Q -52 -20 -24 -34 Q -8 -54 14 -34 Q 48 -32 44 10 Q 40 34 0 32 Q -32 34 -42 18 Z" fill="#d89b52" stroke="#704522" stroke-width="5"/><path d="M -18 -20 Q -4 -4 0 8 M 12 -22 Q 24 -4 24 8" stroke="#f4d39b" stroke-width="5" fill="none"/>`;
    else if (jenis === "koin") isi = `<circle r="30" fill="#e9bd4e" stroke="#805b1e" stroke-width="6"/><circle r="19" fill="none" stroke="#fff0a0" stroke-width="4"/>`;
    else return "";
    return `<g transform="translate(${x} ${y}) scale(${sk})">${isi}</g>`;
  }
  function rangka(J, o) {
    const { P, BD, WC, KLB, nafas, ayun, bawahP, t, aksi, id, offset } = o, GM = o.gm || 0, R = Math.PI / 180, hy0 = -200 + J.turun;
    const pakaiP = !!P, wKaki = !P ? 44 : bawahP === "celana" ? 46 : bawahP === "gamis" ? 72 : 64, wnK = !P ? BADAN : bawahP === "gamis" ? BD : WC;
    const titik = [];
    let kaki = "", geserY = 0; // geserY: badan ikut turun/naik bila kaki samping digeser ke tanah
    if (o.profilMotor && o.kait) {
      // Kaki tampak samping menempel di pijakan benda: paha sepanjang dudukan, lutut menekuk (IK).
      const pj = o.kait.pijak || [[150, hy0 + 150], [162, hy0 + 150]];
      [[-1, pj[0]], [1, pj[1] || pj[0]]].forEach(([sg, F0]) => {
        const H = [sg < 0 ? -6 : 10, hy0], [K, F] = ik2(H, F0, 104, 100, true);
        titik.push([H, K, F]);
        kaki += `<polyline points="${H} ${K} ${F}" fill="none" stroke="${sg < 0 ? warna(wnK, "#000000", 0.24) : wnK}" stroke-width="${wKaki}" stroke-linecap="round" stroke-linejoin="round"/>`;
        kaki += `<path d="M ${F[0] - 22} ${F[1] - 8} q 30 -12 62 4 l 10 14 q -36 10 -72 -2 Z" fill="#2a2024"/>`;
      });
    } else if (o.profilMotor) {
      // (27 Nov) Kaki tampak samping umum. Pose ditulis untuk tampak depan; dipetakan ke bidang samping:
      // paha yang memendek (pp) di tampak depan = paha terangkat ke depan (acos pp); kaki lawan mengayun ke belakang;
      // betis menekuk ke belakang menurut pk dan tekukan lutut (s[1] negatif). Sudut + = ke depan (arah hadap).
      const angkat = (q) => (1 - clamp(q == null ? 1 : q, 0, 1)) * 120 * R; // linear: acos curam di dekat 1 membuat langkah tersentak
      const ppKi = Math.min(J.pp, J.pp_ki == null ? 1 : J.pp_ki), ppKa = Math.min(J.pp, J.pp_ka == null ? 1 : J.pp_ka);
      [[-1, ppKi, ppKa, J.lk, J.pk_ki == null ? J.pk : J.pk_ki], [1, ppKa, ppKi, J.rk, J.pk_ka == null ? J.pk : J.pk_ka]].forEach(([sg, pp, ppLawan, s2, pk]) => {
        const sw = (sg < 0 ? ayun : -ayun) * R;
        const p1 = angkat(pp) - 0.5 * Math.max(0, angkat(ppLawan) - angkat(pp)) + sw, p2 = p1 - (pk < 1 ? angkat(pk) : 0) - Math.max(0, -(s2 ? s2[1] : 0)) * 1.4 * R;
        const tekuk = pp <= 0.6 && J.turun >= 50 ? Math.min(p2, 0.12) : p2; // duduk: betis turun tegak
        const H = [sg < 0 ? -6 : 10, hy0];
        let K, F;
        if (aksi === "menolong" || aksi === "gali") {
          // Kedua kaki tetap menapak saat badan merendah; lutut menekuk dengan IK.
          [K, F] = ik2(H, [sg < 0 ? -35 : 35, 0], 100, 100, true);
        } else {
          K = [H[0] + Math.sin(p1) * 100, H[1] + Math.cos(p1) * 100];
          F = [K[0] + Math.sin(tekuk) * 100, K[1] + Math.cos(tekuk) * 100];
        }
        titik.push([H, K, F]);
      });
      // berdiri/jalan: kaki yang menapak tepat di tanah (langkah miring memendekkan jangkauan vertikal)
      const tapak = J.turun < 50 && aksi !== "lompat" ? -Math.max(...titik.map(([, , F]) => F[1])) : 0;
      if (tapak) { titik.forEach((tk) => tk.forEach((q) => { q[1] += tapak; })); geserY = tapak; }
      titik.forEach(([H, K, F], i) => { const sg = i ? 1 : -1;
        kaki += `<polyline points="${H} ${K} ${F}" fill="none" stroke="${sg < 0 ? warna(wnK, "#000000", 0.24) : wnK}" stroke-width="${wKaki}" stroke-linecap="round" stroke-linejoin="round"/>`;
        kaki += `<path d="M ${F[0] - 24} ${F[1] - 8} q 30 -12 62 4 l 10 14 q -36 10 -72 -2 Z" fill="#2a2024"/>`;
      });
      if (P && bawahP !== "celana") { // gamis/sarung tampak samping: kain dari pinggul menutup kaki
        const xs = titik.flatMap(([, K, F]) => [K[0], F[0]]), yb = Math.max(...titik.map(([, , F]) => F[1])) - (bawahP === "gamis" ? 6 : 30);
        const top = hy0 + geserY - (bawahP === "gamis" ? 160 : 25);
        kaki += `<path d="M -40 ${top + nafas} L 50 ${top + nafas} L ${Math.max(...xs) + 26} ${yb} Q ${(Math.max(...xs) + Math.min(...xs)) / 2} ${yb + 10} ${Math.min(...xs) - 26} ${yb} Z" fill="${wnK}" stroke="${warna(wnK, "#000000", 0.25)}" stroke-width="3"/>`;
      }
    } else {
      [-1, 1].forEach((sg) => {
        const s = sg < 0 ? J.lk : J.rk, sw = sg < 0 ? ayun : -ayun;
        const a1 = (sg * s[0] + sw) * R, a2 = (sg * s[1] + sw) * R;
        const pp = sg < 0 ? (J.pp_ki == null ? J.pp : J.pp_ki) : (J.pp_ka == null ? J.pp : J.pp_ka), pk = sg < 0 ? (J.pk_ki == null ? J.pk : J.pk_ki) : (J.pk_ka == null ? J.pk : J.pk_ka);
        const H = [sg * 26, hy0];
        let K, F;
        if (aksi === "menolong" || aksi === "gali") {
          // Kaki menapak di tanah; lutut menyerap perubahan tinggi pinggul.
          [K, F] = ik2(H, [sg * 42, 0], 100, 100, true);
        } else {
          K = [H[0] + Math.sin(a1) * 100 * pp, H[1] + Math.cos(a1) * 100 * pp];
          F = [K[0] + Math.sin(a2) * 100 * pk, K[1] + Math.cos(a2) * 100 * pk];
        }
        titik.push([H, K, F]);
        const dudukDepan = J.turun >= 50 && J.pp <= 0.6 && !J.guling && (!P || bawahP === "celana");
        kaki += `<polyline points="${H} ${K} ${F}" fill="none" stroke="${dudukDepan ? warna(wnK, "#000000", 0.12) : wnK}" stroke-width="${wKaki}" stroke-linecap="round" stroke-linejoin="round"/>`;
        if (pakaiP) kaki += `<ellipse cx="${F[0] + sg * 4}" cy="${F[1] - 6}" rx="30" ry="14" fill="#2a2024"/>`;
      });
    }
    if (!o.profilMotor && J.turun >= 50 && J.pp <= 0.6 && !J.guling && titik.length === 2 && (!P || bawahP === "celana")) {
      // Duduk tampak depan (27 Nov): paha menghadap kamera terbaca sebagai pangkuan + lutut, bukan kaki lurus berdiri.
      const [[, KL], [, KR]] = titik, w2 = wKaki / 2;
      const atas = warna(wnK, "#ffffff", 0.2), yb = Math.max(KL[1], KR[1]);
      kaki += `<ellipse cx="0" cy="${yb + 20}" rx="${Math.abs(KR[0] - KL[0]) / 2 + w2 + 8}" ry="16" fill="#000" opacity=".22"/>`; // bayang di bawah pangkuan
      kaki += `<path d="M -78 ${hy0 - 20} L 78 ${hy0 - 20} L ${KR[0] + w2 + 6} ${yb} Q ${KR[0] + w2 + 6} ${yb + 18} ${KR[0]} ${yb + 18} L ${KL[0]} ${yb + 18} Q ${KL[0] - w2 - 6} ${yb + 18} ${KL[0] - w2 - 6} ${yb} Z" fill="${atas}" stroke="${warna(wnK, "#000000", 0.3)}" stroke-width="4" stroke-linejoin="round"/>`;
      kaki += `<path d="M 0 ${hy0 - 4} L 0 ${yb + 14}" stroke="${warna(wnK, "#000000", 0.25)}" stroke-width="4"/>`; // celah antar paha
    }
    if (P && bawahP !== "celana" && !o.profilMotor) { // kain sarung/gamis mengikuti paha & betis
      const [[, KL, FL], [, KR, FR]] = titik, top = hy0 - (bawahP === "gamis" ? 160 : 25), panjang = bawahP === "gamis" ? 1 : 0.85;
      const bl = [mix(KL[0], FL[0], panjang) - 32, mix(KL[1], FL[1], panjang) - 8], br = [mix(KR[0], FR[0], panjang) + 32, mix(KR[1], FR[1], panjang) - 8];
      kaki += `<path d="M -74 ${top + nafas} L 74 ${top + nafas} L ${KR[0] + 40} ${KR[1]} L ${br} Q 0 ${Math.max(bl[1], br[1]) + 10} ${bl} L ${KL[0] - 40} ${KL[1]} Z" fill="${wnK}" stroke="${warna(wnK, "#000000", 0.25)}" stroke-width="3"/>`;
      if (bawahP === "sarung" && P.motif !== "polos") for (let i = 1; i < 4; i++) { const yy = mix(top, Math.max(bl[1], br[1]), i / 4); kaki += `<line x1="${mix(-74, bl[0], i / 4)}" y1="${yy}" x2="${mix(74, br[0], i / 4)}" y2="${yy}" stroke="${warna(wnK, "#ffffff", 0.35)}" stroke-width="7" opacity=".45"/>`; }
    }
    // Torso samping: dada dan pinggul mengarah ke depan perjalanan.
    let bdn = o.profilMotor
      ? `<path d="M -30 ${-396 + nafas} Q 22 ${-420 + nafas} 52 ${-382 + nafas} L 68 ${-270 + nafas} Q 56 ${-222 + nafas} 8 ${-206 + nafas} L -28 ${-244 + nafas} Z" fill="${BD}" stroke="${warna(BD, "#000000", 0.18)}" stroke-width="4"/>`
      : `<rect x="${-70 - 30 * GM}" y="${-395 + nafas}" width="${140 + 60 * GM}" height="215" rx="${58 + 20 * GM}" fill="${BD}"/>`;
    if (P && !o.profilMotor) bdn += bajuDetail(P, BD, nafas, GM, o.belakang);
    if (P && P.bisht) { // bisht: jubah luar terbuka berlis emas, dari bahu sampai betis
      const BS = P.bisht, lis = "#c9a24a", yb = hy0 + geserY + 150;
      bdn += o.profilMotor
        ? `<path d="M -26 ${-400 + nafas} Q -62 ${-300 + nafas} -70 ${yb} L -14 ${yb} Q -6 ${-250 + nafas} 14 ${-398 + nafas} Z" fill="${BS}" stroke="${INK}" stroke-width="4"/><path d="M 14 ${-398 + nafas} Q -6 ${-250 + nafas} -14 ${yb}" fill="none" stroke="${lis}" stroke-width="6"/>`
        : o.belakang ? `<path d="M ${-78 - 30 * GM} ${-392 + nafas} Q 0 ${-410 + nafas} ${78 + 30 * GM} ${-392 + nafas} L ${104 + 30 * GM} ${yb} L ${-104 - 30 * GM} ${yb} Z" fill="${BS}" stroke="${INK}" stroke-width="4"/><path d="M -34 ${-402 + nafas} Q 0 ${-392 + nafas} 34 ${-402 + nafas}" stroke="${lis}" stroke-width="6" fill="none"/>` // bisht dari belakang: satu bidang utuh menutup punggung, lis emas hanya di kerah
        : [-1, 1].map((sg) => `<path d="M ${sg * 30} ${-404 + nafas} L ${sg * (78 + 30 * GM)} ${-392 + nafas} L ${sg * (104 + 30 * GM)} ${yb} L ${sg * 40} ${yb} Z" fill="${BS}" stroke="${INK}" stroke-width="4"/><path d="M ${sg * 30} ${-404 + nafas} L ${sg * 40} ${yb}" stroke="${lis}" stroke-width="6"/>`).join("");
    }
    // lengan
    const lengan = (sg, s) => {
      let a1 = s[0], a2 = s[1]; if (sg > 0 && J.lambai) a2 += Math.sin(t * 9) * 26 * J.lambai;
      const sw = ayun * 0.6 * -sg, S = o.profilMotor ? [34 + (sg < 0 ? -8 : 8), -360 + nafas] : [sg * (62 + 26 * GM), -360 + nafas];
      // Bahu dan kedua lengan berada di bidang samping torso; lengan jauh sedikit lebih tinggi.
      let E = o.profilMotor ? [112 + (sg < 0 ? -8 : 8), -320 + nafas] : [S[0] + sg * Math.sin((a1 + sw) * R) * 85, S[1] + Math.cos((a1 + sw) * R) * 85];
      let H = o.profilMotor ? [218, -284 + nafas + (sg < 0 ? -7 : 0)] : [E[0] + sg * Math.sin((a2 + sw) * R) * 80, E[1] + Math.cos((a2 + sw) * R) * 80];
      if (o.profilMotor && !o.kait) { // (27 Nov) lengan tampak samping: angkat ke samping (depan) = angkat ke depan; ayun jalan berlawanan kaki
        const ayunSisi = sg * ((J.pp_ki == null ? J.pp : J.pp_ki) - (J.pp_ka == null ? J.pp : J.pp_ka)) * 80 + ayun * 0.6 * sg;
        const b1 = (Math.abs(a1) + ayunSisi) * R, b2 = (Math.abs(a2) + ayunSisi) * R;
        E = [S[0] + Math.sin(b1) * 85, S[1] + Math.cos(b1) * 85];
        H = [E[0] + Math.sin(b2) * 80, E[1] + Math.cos(b2) * 80];
      }
      if (o.profilMotor && o.kait) {
        // Tangan ke pegangan benda (setang/setir); tanpa pegangan: bertumpu di paha.
        const tg = o.kait.pegang ? o.kait.pegang[sg < 0 ? 0 : 1] || o.kait.pegang[0] : [78 + (sg < 0 ? -8 : 8), hy0 - 30];
        const q = keT(tg, J);
        [E, H] = ik2(S, q, 85, 80, false);
      }
      if (sg > 0 && o.tanganTarget) [E, H] = ik2(S, o.tanganTarget, 85, 80, false);
      const LB = P && P.bisht ? P.bisht : BD, lb = P && P.bisht ? 46 : 0, man = P && P.bisht ? `<line x1="${mix(E[0], H[0], 0.72)}" y1="${mix(E[1], H[1], 0.72)}" x2="${H[0]}" y2="${H[1]}" stroke="${BD}" stroke-width="28" stroke-linecap="round"/>` : ""; // (27 Nov) bisht: lengan di dalam lengan bisht yang lebar, ujung lengan jubah tampak di pergelangan
      return { ats: `<line x1="${S[0]}" y1="${S[1]}" x2="${E[0]}" y2="${E[1]}" stroke="${LB}" stroke-width="${lb || 36}" stroke-linecap="round"/>`,
               bwh: `<line x1="${E[0]}" y1="${E[1]}" x2="${H[0]}" y2="${H[1]}" stroke="${LB}" stroke-width="${lb ? lb - 2 : 34}" stroke-linecap="round"/>${man}<circle cx="${H[0]}" cy="${H[1]}" r="19" fill="${pakaiP ? KLB : BD}" stroke="${INK}" stroke-width="4"/>`, S, E, H };
    };
    const L = lengan(-1, J.la), Rk = lengan(1, J.ra);
    let barang = "";
    if (J.pegang === "hp") barang = `<g transform="translate(${Rk.H[0] - 14} ${Rk.H[1] - 30}) rotate(-8)"><rect x="-24" y="-44" width="48" height="84" rx="9" fill="#15121a" stroke="${INK}" stroke-width="4"/><rect x="-19" y="-38" width="38" height="70" rx="5" fill="#8fd0ff" opacity="${0.8 + 0.2 * Math.sin(t * 3)}"/></g>`;
    else if (J.pegang === "buku") barang = `<g transform="translate(${Rk.H[0] - 20} ${Rk.H[1] - 20})"><rect x="-40" y="-50" width="80" height="96" rx="6" fill="#7b2a20" stroke="${INK}" stroke-width="4"/><rect x="-32" y="-42" width="64" height="80" fill="#fbf2dc"/></g>`;
    else if (J.pegang === "gelas") barang = `<g transform="translate(${Rk.H[0]} ${Rk.H[1] - 26})"><path d="M -20 -30 L 20 -30 L 16 30 L -16 30 Z" fill="#dff3ff" stroke="${INK}" stroke-width="4" opacity=".9"/></g>`;
    else if (J.pegang === "tongkat") barang = `<g transform="translate(${Rk.H[0]} ${Rk.H[1]}) rotate(-8)"><path d="M 0 12 Q -8 -72 2 -168" stroke="#80532f" stroke-width="18" fill="none" stroke-linecap="round"/><path d="M -2 -166 Q 28 -190 34 -156" stroke="#80532f" stroke-width="15" fill="none" stroke-linecap="round"/></g>`;
    else if (J.pegang === "kendi") barang = `<g transform="translate(${Rk.H[0]} ${Rk.H[1] - 16})"><path d="M -10 -62 L 10 -62 L 12 -40 Q 44 -20 34 24 Q 28 60 -28 60 Q -44 28 -34 -6 Q -28 -32 -12 -40 Z" fill="#b97845" stroke="#503526" stroke-width="6"/><ellipse cx="0" cy="-62" rx="14" ry="7" fill="#d69b63" stroke="#503526" stroke-width="5"/></g>`;
    else if (J.pegang === "lentera") barang = `<g transform="translate(${Rk.H[0]} ${Rk.H[1] - 18})"><path d="M -24 -46 Q 0 -86 24 -46" fill="none" stroke="#9a7445" stroke-width="7"/><rect x="-28" y="-42" width="56" height="76" rx="8" fill="#d9a34a" stroke="#503526" stroke-width="6"/><path d="M 0 -30 Q -18 -4 0 20 Q 18 -4 0 -30" fill="#fff0a0" opacity=".85"/></g>`;
    else if (J.pegang === "keranjang") barang = `<g transform="translate(${Rk.H[0]} ${Rk.H[1] - 10})"><path d="M -42 -26 Q 0 -90 42 -26" fill="none" stroke="#8b5a2b" stroke-width="9"/><path d="M -46 -24 L 46 -24 L 34 42 L -34 42 Z" fill="#bd8b4b" stroke="#704522" stroke-width="6"/><path d="M -28 -20 L -20 38 M -4 -20 L 0 40 M 20 -20 L 24 38 M -40 0 L 40 0" stroke="#704522" stroke-width="5"/></g>`;
    else if (J.pegang === "tasbih") barang = `<g transform="translate(${Rk.H[0]} ${Rk.H[1] - 8})"><path d="M -24 -12 C -74 -70 50 -100 52 -24 C 54 36 -32 54 -24 -12 Z" fill="none" stroke="#8b5a35" stroke-width="7"/>${Array.from({length:11},(_,i)=>{const a=i*Math.PI*2/11;return `<circle cx="${14+34*Math.cos(a)}" cy="${-20+34*Math.sin(a)}" r="7" fill="#5a3828"/>`;}).join("")}</g>`;
    else if (J.pegang === "surat") barang = `<g transform="translate(${Rk.H[0] - 12} ${Rk.H[1] - 18}) rotate(-8)"><rect x="-34" y="-42" width="68" height="84" rx="4" fill="#f5e7c4" stroke="#8b6b42" stroke-width="5"/><path d="M -22 -20 L 22 -20 M -22 -4 L 22 -4 M -22 12 L 12 12" stroke="#9c8059" stroke-width="4"/></g>`;
    else if (J.pegang === "gulungan") barang = `<g transform="translate(${Rk.H[0]} ${Rk.H[1] - 12}) rotate(-8)"><rect x="-38" y="-42" width="76" height="84" rx="8" fill="#ead6a7" stroke="#9a7748" stroke-width="5"/><path d="M -28 -42 Q -40 -56 -42 -42 L -42 42 Q -40 56 -28 42 M 28 -42 Q 40 -56 42 -42 L 42 42 Q 40 56 28 42" fill="#d7bd87" stroke="#9a7748" stroke-width="5"/></g>`;
    else if (J.pegang === "karung_kecil") barang = `<g transform="translate(${Rk.H[0]} ${Rk.H[1] - 12})"><path d="M -28 -38 Q 0 -54 28 -38 L 36 34 Q 0 56 -36 34 Z" fill="#b69a68" stroke="#6f5736" stroke-width="5"/><path d="M -24 -38 Q 0 -20 24 -38" fill="none" stroke="#6f5736" stroke-width="5"/></g>`;
    else if (J.pegang === "roti") barang = `<g transform="translate(${Rk.H[0]} ${Rk.H[1] - 8})"><path d="M -42 18 Q -52 -20 -24 -34 Q -8 -54 14 -34 Q 48 -32 44 10 Q 40 34 0 32 Q -32 34 -42 18 Z" fill="#d89b52" stroke="#704522" stroke-width="5"/><path d="M -18 -20 Q -4 -4 0 8 M 12 -22 Q 24 -4 24 8" stroke="#f4d39b" stroke-width="5" fill="none"/></g>`;
    else if (J.pegang === "koin") barang = `<g transform="translate(${Rk.H[0]} ${Rk.H[1]})"><circle r="30" fill="#e9bd4e" stroke="#805b1e" stroke-width="6"/><circle r="19" fill="none" stroke="#fff0a0" stroke-width="4"/></g>`;
    else if (J.pegang === "beliung") {
      // Satu gagang mengikuti kedua titik genggam, bukan menempel pada satu tangan.
      const dx = Rk.H[0] - L.H[0], dy = Rk.H[1] - L.H[1];
      const len = Math.max(1, Math.hypot(dx, dy)), ux = dx / len, uy = dy / len;
      const hx = Rk.H[0] + ux * 112, hy = Rk.H[1] + uy * 112;
      const sudut = Math.atan2(ux, -uy) * 180 / Math.PI;
      barang = `<g transform="translate(${hx} ${hy}) rotate(${sudut})">
        <path d="M 0 0 L 0 ${len + 126}" stroke="#4c3322" stroke-width="22" stroke-linecap="round"/>
        <path d="M 0 0 L 0 ${len + 126}" stroke="#9a6b3e" stroke-width="14" stroke-linecap="round"/>
        <path d="M -76 -8 Q -42 -24 0 -9 Q 42 -24 76 -8 L 68 12 Q 0 0 -68 12 Z" fill="#aeb8c2" stroke="#34333a" stroke-width="7" stroke-linejoin="round"/>
        <path d="M -60 -7 Q -30 -14 -8 -7" stroke="#eef3f5" stroke-width="5" fill="none" stroke-linecap="round"/>
      </g>
      <circle cx="${L.H[0]}" cy="${L.H[1]}" r="17" fill="${KLB}" stroke="#34333a" stroke-width="4"/>
      <circle cx="${Rk.H[0]}" cy="${Rk.H[1]}" r="17" fill="${KLB}" stroke="#34333a" stroke-width="4"/>`;
      // Efek benturan mengikuti siklus gali Python (1,15 dtk), tepat saat beliung menyentuh dinding.
      if (aksi === "gali") {
        const fase = ((t + (offset || 0)) % 1.15 + 1.15) % 1.15 / 1.15;
        if (fase >= 0.52 && fase <= 0.72) {
          const q = (fase - 0.52) / 0.20, R2 = rng((id || 0) * 97 + Math.floor(t / 1.15) * 31 + 7);
          const rr = 34 + 72 * q, op = 1 - q;
          barang += `<circle cx="${hx}" cy="${hy}" r="${rr}" fill="none" stroke="#ffd27a" stroke-width="${10 * op + 2}" opacity="${0.62 * op}"/>`;
          barang += `<circle cx="${hx}" cy="${hy}" r="${18 * (1 - q) + 3}" fill="#fff6cf" opacity="${0.7 * op}"/>`;
          for (let i = 0; i < 14; i++) {
            const a = R2() * Math.PI * 2, sp = 38 + R2() * 125, sz = 5 + R2() * 7;
            const px = hx + Math.cos(a) * sp * q, py = hy + Math.sin(a) * sp * q + 68 * q * q;
            barang += `<circle cx="${px}" cy="${py}" r="${sz * (1 - 0.45 * q)}" fill="${i % 3 ? "#ffd27a" : "#fff"}" opacity="${op}"/>`;
          }
        }
      }
    }
    if (J.pegang === "palu") {
      const sudut = J.ra[1] * 0.45 - 10;
      barang = `<g transform="translate(${Rk.H[0]} ${Rk.H[1]}) rotate(${sudut})"><path d="M 0 42 L 0 -86" stroke="#76502f" stroke-width="15" stroke-linecap="round"/><path d="M -32 -86 L 32 -86 L 26 -58 L -26 -58 Z" fill="#7d8790" stroke="#34333a" stroke-width="6" stroke-linejoin="round"/></g>`;
    }
    const T = `translate(0 ${J.turun + geserY}) rotate(${J.badan} 0 -200)`;
    const g = o.profilMotor && J.depan <= 0.5
      ? kaki + `<g transform="${T}">${L.ats}${L.bwh}${bdn}${Rk.ats}${Rk.bwh}${barang}</g>` // samping: lengan jauh di balik badan
      : o.belakang ? kaki + `<g transform="${T}">${L.ats}${L.bwh}${Rk.ats}${Rk.bwh}${barang}${bdn}</g>` // (27 Nov) belakang: lengan di balik badan
      : kaki + `<g transform="${T}">${bdn}${L.ats}${Rk.ats}${J.depan > 0.5 ? "" : L.bwh + Rk.bwh + barang}</g>`;
    const depan = J.depan > 0.5 && !o.belakang ? `<g transform="${T}">${L.bwh}${Rk.bwh}${barang}</g>` : "";
    // sendi (koordinat lokal, sebelum T untuk lengan) dipakai alat uji tokoh (mesin-video/papan/uji_tokoh.py)
    const sendi = { kaki: titik, lengan: [[L.S, L.E, L.H], [Rk.S, Rk.E, Rk.H]], turun: J.turun, badan: J.badan, geserY };
    return { g, depan, T, kepala: J.kepala, guling: J.guling, sendi };
  }

  // ---- tokoh boneka: kepala detail, badan siluet gelap (sopan), kaki di (0,0) ----
  function boneka(b, t, d) {
    if (b.npc != null && !b._npc) { // figuran berwarna acak tetap (seed = b.npc); kunci yang diisi manual menimpa
      const R = rng(b.npc * 97 + 13), pk = (arr) => arr[Math.floor(R() * arr.length)], BJ = ["#5a7a9a", "#d9534f", "#6aa6a0", "#f2c14e", "#9a7ac9", "#e9e4d8", "#3f8a4a", "#c96a4a", "#4a6a8a"];
      const prAcak = R() < 0.45, tua = R() < 0.2, pr = b.jenis_kelamin ? /^(wanita|perempuan)$/.test(b.jenis_kelamin) : prAcak; /* jenis_kelamin mengunci (mis. pasukan = pria) */ let kulit = pk(["#f2dcc2", "#e9c6a2", "#d9b48c", "#c99a72", "#a87a56"]);
      const gen = pr ? { rambut: "kerudung", kerudung: pk(["#6aa6a0", "#d98a9a", "#f2c14e", "#5a7a9a", "#e9e4d8", "#9a7ac9", "#3a3a4a"]), pakaian: { jenis: "gamis", warna: pk(BJ) } }
        : { rambut: tua ? "tipis" : pk(["pendek", "belah", "keriting", "pendek"]), warna_rambut: tua ? "#cfcac2" : pk(["#1d1520", "#3a2a20", "#1d1520"]), janggut: tua || R() < 0.2 ? (tua ? "#d8d2c8" : true) : false,
            pakaian: { jenis: pk(["kaus", "koko", "kaus"]), warna: pk(BJ), bawah: pk(["celana", "celana", "sarung"]), bawah_warna: pk(["#2f3a4a", "#3b3f4a", "#6a4a3a", "#4a5a3a"]), peci: R() < 0.25 ? pk([true, "putih"]) : false } };
      if (tua) gen.keriput = true;
      if ((b.suku || C.suku) === "arab") { // (27 Nov) figuran Arab: jubah, bisht, imamah/ghutrah/peci; perempuan berabaya
        const R2 = rng(b.npc * 131 + 7), pk2 = (arr) => arr[Math.floor(R2() * arr.length)];
        Object.assign(gen, pr
          ? { rambut: "kerudung", kerudung: pk2(["#2a2430", "#3a3440", "#4a3a30", "#5a4a3a", "#e9e4d8"]), pakaian: { jenis: "gamis", warna: pk2(["#2a2430", "#3a3440", "#4a3a30", "#6a5a48"]) } }
          : { rambut: "pendek", warna_rambut: tua ? "#cfcac2" : "#1d1520", janggut: tua ? "#d8d2c8" : R2() < 0.7,
              penutup_kepala: pk2(["imamah", "imamah", "kain", "kopiah"]),
              warna_penutup: pk2(["#ffffff", "#f4f1ea", "#ece2cc", "#ffffff"]),
              pakaian: { jenis: "jubah", warna: pk2(["#f4f1ea", "#ece2cc", "#d8c9a8", "#b89a74", "#8a7a6a", "#ffffff"]), bawah: "gamis",
                bisht: tua || R2() < 0.3 ? pk2(["#2a2024", "#4a3426", "#6a4a2a"]) : false } });
        kulit = pk2(["#d9b48c", "#c99a72", "#b8865e", "#e0bf98"]);
      }
      Object.keys(gen).forEach((k) => { if (b[k] == null) b[k] = gen[k]; }); if (b.kulit == null) b.kulit = kulit; if (!b.gaya) b.gaya = "umum"; b._npc = 1;
    }
    const HD = (b.hidup != null ? b.hidup : C.hidup) && b.gaya !== "siluet" && b.gaya !== "dajjal";
    const poseHalus = b.pose === "lompat" || (Array.isArray(b.pose) && b.pose.some((kf) => kf && kf[1] === "lompat"));
    const ta = HD && (b.dua != null ? b.dua : C.dua !== false) && !poseHalus ? Math.floor(t * 15 + 0.001) / 15 : t; // akting "on twos" 15 fps; loncatan memakai 30 fps agar lintasan sendi tetap halus
    const kunci = (x0) => Array.isArray(x0) && Array.isArray(x0[0]) && typeof x0[0][1] === "number";
    let x = v(b.x, t, d, 540), y = v(b.y, t, d, 1500), s = v(b.s, t, d, 1) * (b.skala_usia || 1); const naik = v(b.naik, t, d, 1);
    let arah = HD && kunci(b.arah) ? vs(b.arah, ta, 0) : v(b.arah, t, d, 0), tunduk = HD && kunci(b.tunduk) ? vs(b.tunduk, ta, 0) : v(b.tunduk, t, d, 0);
    const wajah = v(b.wajah, HD ? ta : t, d, "netral"), mata = v(b.mata, HD ? ta : t, d, "buka"), lengan = v(b.lengan, t, d, "turun"), keringat = v(b.keringat, t, d, 0), jalan = v(b.jalan, t, d, 0);
    const ayun = jalan ? Math.sin(t * 7) * 22 * jalan : 0, nafas = Math.sin(t * 2.2) * 3;
    let kedip = mata === "buka" && ((t + (b.ph != null ? b.ph : ((+b.x || 0) * 0.0017) % 1.2)) % 3.1) > 2.98; // tidak pernah kedip di awal potongan (frame 0 mata terbuka), kedip tidak serempak
    let H = null;
    if (HD) { // idle (kedip acak, goyang, lirikan), reaksi, anggukan per kata, masuk dengan hentakan
      const id = b.id || 0, ph = id * 1.37 + (b.ph || 0);
      if (!b._kd) { const R = rng(id * 31 + 5); b._kd = []; let q = 0.7 + R() * 2.2; while (q < 300) { b._kd.push(q); if (R() < 0.15) b._kd.push(q + 0.27); q += 2 + R() * 4; } }
      const Rl = rng(Math.floor((t + ph) / 1.7) * 17 + id), lirik = Rl() < 0.55;
      H = { kedip: mata === "buka" && b._kd.some((q) => ta >= q && ta < q + 0.11), krot: 1.4 * Math.sin(t * 0.9 + ph) + 0.7 * Math.sin(t * 1.9 + ph * 2), ky: 0, brot: 0.7 * Math.sin(t * 0.7 + ph), dy: 0, dx: 0, sq: 0, sc: 1,
            lx: lirik ? (Rl() - 0.5) * 6 : 0, ly: lirik ? (Rl() - 0.5) * 4 : 0, pop: 0 };
      (b.reaksi || []).forEach(([tr, jn, kuat = 1]) => { const q = ta - tr; if (q < 0) return;
        if (jn === "angguk" && q < 0.5) tunduk += 0.9 * kuat * Math.max(0, Math.sin(q * 25.1));
        else if (jn === "geleng" && q < 0.5) arah += 0.45 * kuat * Math.sin(q * 31.4);
        else if (jn === "miring") H.krot += 9 * kuat * balik(q / 0.13) * clamp((1.0 - q) / 0.15);
        else if (jn === "kaget" && q < 0.6) { H.dy -= 26 * kuat * Math.sin(Math.min(q / 0.22, 1) * Math.PI); H.sq += 0.07 * kuat * Math.exp(-q * 10) * Math.sin(q * 30); }
        else if (jn === "lompat" && q < 0.3) H.dy -= 46 * kuat * Math.sin((q / 0.3) * Math.PI);
        else if (jn === "hentak" && q < 0.6) { H.sq += 0.08 * kuat * Math.exp(-q * 9) * Math.sin(q * 28 - 0.5); H.krot -= 5 * kuat * Math.exp(-q * 10); }
        else if (jn === "maju") H.brot += 6 * kuat * balik(q / 0.15) * clamp((1.1 - q) / 0.2);
        else if (jn === "mundur") H.brot -= 6 * kuat * balik(q / 0.15) * clamp((1.1 - q) / 0.2);
        else if (jn === "kedip" && q < 0.11) H.kedip = true; });
      if (!b._uw) b._uw = (b.ucap || []).map((u) => u[0]);
      let wi = -1; b._uw.forEach((tw, i) => { if (ta >= tw - 0.05) wi = i; });
      if (wi >= 0) { const q = ta - (b._uw[wi] - 0.05); H.ky += 4 * Math.exp(-q * 9) * Math.sin(q * 20 + 0.5); H.krot += (wi % 2 ? 1 : -1) * 1.8 * Math.exp(-q * 7); }
      const tw = kunciAkhir(b.wajah, ta); if (tw > 0) { H.pop = 0.075 * Math.exp(-(ta - tw) * 16); }
      if (Array.isArray(b.wajah) && Array.isArray(b.wajah[0]) && b.wajah.some(([k], i) => i > 0 && ta > k - 0.15 && ta < k + 0.6) && !(b.reaksi || []).some(([tr, jn]) => jn === "kedip" && ta >= tr && ta < tr + 0.11)) H.kedip = false; // kepala "pop" saat wajah berganti; kedipan acak tidak boleh menutupi wajah baru (0,6 dtk)
      if (b.masuk) { const M = b.masuk, q = (t - (M.at || 0)) / (M.lama || 0.3); if (q < 0) return ""; const f = balik(q, 2.2);
        if (M.dari === "kiri") H.dx -= (1 - f) * 760; else if (M.dari === "kanan") H.dx += (1 - f) * 760; else if (M.dari === "pop") H.sc *= Math.max(0.01, f); else H.dy += (1 - f) * 760;
        const q2 = t - (M.at || 0) - (M.lama || 0.3) * 0.55; if (q2 > 0 && q2 < 0.5) H.sq -= 0.09 * Math.exp(-q2 * 9) * Math.cos(q2 * 26); }
      kedip = H.kedip;
    }
    const tubuh = 520 * (1 - naik) * 1.1;
    // pakaian (5 Nov): b.pakaian = {jenis: koko|kaus|gamis, warna, bawah: sarung|celana|gamis, bawah_warna, motif: kotak|polos, peci: warna|false}
    const P = b.pakaian && b.gaya !== "siluet" ? b.pakaian : null, KLB = b.kulit || (b.gaya === "anwar" ? "#dca779" : KULIT);
    const BD = P ? (P.warna || "#ece6d6") : BADAN, WC = P ? (P.bawah_warna || "#2f4a6a") : BADAN, bawahP = P ? (P.bawah || (P.jenis === "gamis" || P.jenis === "daster" || P.jenis === "jubah" ? "gamis" : "sarung")) : "";
    const GM = v(b.gemuk, t, d, 0), SH = 62 + 26 * GM, KB = b.kepala_besar || 1;
    const kaki = (dx, a, w = BADAN, tb = 44) => `<line x1="${dx}" y1="-200" x2="${dx + Math.sin((a * Math.PI) / 180) * 200}" y2="${-200 + Math.cos((a * Math.PI) / 180) * 200}" stroke="${w}" stroke-width="${tb}" stroke-linecap="round"/>`;
    const BLK = !b.profil && !!v(b.belakang, t, d, false); // tampak belakang: pakaian tanpa detail depan
    const RIG = b.pose != null || HD || b.profil ? poseKini(b, HD ? ta : t, HD) : null; // tampak samping selalu bersendi (badan ikut menyamping)
    if (RIG && b._gabungan) { x += RIG.geser || 0; arah += (RIG.toleh || 0) * 4; tunduk += (RIG.angguk || 0) * 3; }
    // AKSI GALI: pose kerja adalah aksi berulang, bukan pose statis.
    // Fase diberi offset per NPC agar pekerja tidak mengayun serempak.
    if (RIG && (RIG._aksi === "gali" || (!b._gabungan && (b.aksi === "gali" || b.pose === "kerja")))) {
      const fase = ((t * 1.35 + (((b.npc != null ? b.npc : b.id) || 0) * 0.381)) % 1 + 1) % 1;
      const ayunGali = Math.sin(fase * Math.PI * 2);
      const hantam = Math.pow(Math.max(0, Math.sin(fase * Math.PI * 2 + 0.35)), 5);
      // Lengan diarahkan ke depan dan ke bawah; ujung beliung jatuh dekat titik gali,
      // bukan terangkat ke belakang kepala.
      RIG.ra = [8 + 8 * ayunGali, 10 + 10 * ayunGali - 8 * hantam];
      RIG.la = [6 + 6 * ayunGali, 8 + 8 * ayunGali - 6 * hantam];
      RIG.badan = 5 + 8 * hantam - 3 * ayunGali;
      RIG.turun = 3 + 9 * hantam;
      RIG.lk = [4, 0]; RIG.rk = [-4, 0];
      RIG.pegang = "beliung";
    }
    if (RIG && HD) { const ph = (b.id || 0) * 1.37, q = ta - RIG._tk; RIG.badan += H.brot; RIG.kepala += H.krot; RIG.la = [RIG.la[0], RIG.la[1] + 2 * Math.sin(t * 1.1 + ph)]; RIG.ra = [RIG.ra[0], RIG.ra[1] - 2 * Math.sin(t * 1.3 + ph)];
      if (q >= 0 && q < 0.6) H.sq += 0.05 * Math.exp(-q * 8) * Math.sin(q * 24 - 0.6); } // squash & stretch kecil tiap ganti pose
    let g;
    if (!P) g = kaki(-26, ayun) + kaki(26, -ayun) + `<rect x="-70" y="${-395 + nafas}" width="140" height="215" rx="60" fill="${BADAN}"/>`;
    else {
      const gelap = (h, f) => warna(h, "#000000", f), sepatu = (dx) => `<ellipse cx="${dx}" cy="-6" rx="30" ry="14" fill="#2a2024"/>`;
      if (bawahP === "celana") g = kaki(-26, ayun, WC, 46) + kaki(26, -ayun, WC, 46) + sepatu(-26 + Math.sin(ayun * Math.PI / 180) * 200) + sepatu(26 - Math.sin(ayun * Math.PI / 180) * 200);
      else {
        const top = bawahP === "gamis" ? -360 : -225, wn = bawahP === "gamis" ? BD : WC;
        g = sepatu(-32) + sepatu(32) + `<path d="M -74 ${top + nafas} L 74 ${top + nafas} L 92 -16 Q 0 -6 -92 -16 Z" fill="${wn}"/>`;
        if (bawahP === "sarung" && P.motif !== "polos") { // motif kotak sarung
          for (let i = -3; i <= 3; i++) g += `<line x1="${i * 24}" y1="${top + nafas + 4}" x2="${i * 28}" y2="-18" stroke="${gelap(wn, 0.35)}" stroke-width="${i % 2 ? 5 : 10}" opacity=".55"/>`;
          for (let yy = top + 30; yy < -20; yy += 42) g += `<line x1="-90" y1="${yy + nafas * (1 - (yy - top) / 230)}" x2="90" y2="${yy}" stroke="${warna(wn, "#ffffff", 0.35)}" stroke-width="7" opacity=".45"/>`;
          g += `<line x1="-74" y1="${top + nafas + 10}" x2="74" y2="${top + nafas + 10}" stroke="${gelap(wn, 0.45)}" stroke-width="8"/>`;
        }
      }
      if (bawahP !== "gamis") g += `<rect x="${-70 - 30 * GM}" y="${-395 + nafas}" width="${140 + 60 * GM}" height="${bawahP === "sarung" ? 190 : 215}" rx="${56 + 20 * GM}" fill="${BD}"/>`;
      g += bajuDetail(P, BD, nafas, GM, BLK);
      if (P.bisht && BLK) g += `<path d="M ${-78 - 30 * GM} ${-392 + nafas} Q 0 ${-410 + nafas} ${78 + 30 * GM} ${-392 + nafas} L ${104 + 30 * GM} -50 L ${-104 - 30 * GM} -50 Z" fill="${P.bisht}" stroke="${INK}" stroke-width="4"/><path d="M -34 ${-402 + nafas} Q 0 ${-392 + nafas} 34 ${-402 + nafas}" stroke="#c9a24a" stroke-width="6" fill="none"/>`;
      else if (P.bisht) g += [-1, 1].map((sg) => `<path d="M ${sg * 30} ${-404 + nafas} L ${sg * (78 + 30 * GM)} ${-392 + nafas} L ${sg * (104 + 30 * GM)} -50 L ${sg * 40} -50 Z" fill="${P.bisht}" stroke="${INK}" stroke-width="4"/><path d="M ${sg * 30} ${-404 + nafas} L ${sg * 40} -50" stroke="#c9a24a" stroke-width="6"/>`).join(""); // bisht (tanpa rangka)
    }
    const tangan = (x2, y2) => (P ? (P.bisht ? `<line x1="${x2 - (x2 > 0 ? 6 : -6)}" y1="${y2 - 34}" x2="${x2}" y2="${y2}" stroke="${BD}" stroke-width="28" stroke-linecap="round"/>` : "") + `<circle cx="${x2}" cy="${y2}" r="19" fill="${KLB}" stroke="${INK}" stroke-width="4"/>` : "");
    const LBD = P && P.bisht ? P.bisht : BD, LW = P && P.bisht ? 46 : 36;
    const lenganKiri = `<line x1="${-SH}" y1="${-360 + nafas}" x2="${-SH - 22 - ayun * 0.3}" y2="${-200 + nafas}" stroke="${LBD}" stroke-width="${LW}" stroke-linecap="round"/>` + tangan(-SH - 22 - ayun * 0.3, -192 + nafas);
    if (BLK) g = lenganKiri + g; else g += lenganKiri; // (27 Nov) tampak belakang: lengan dan tangan di balik badan, hanya ujungnya mengintip di sisi
    const kaitL = b._kaitDunia ? (() => { const cm = b.cermin || b.profil === "kiri" ? -1 : 1, L = (p) => [cm * (p[0] - x) / s, (p[1] - y) / s - tubuh], K = b._kaitDunia;
      return { pijak: K.pijak && K.pijak.map(L), pegang: K.pegang && K.pegang.map(L) }; })() : null;
    if (RIG && b._serahTarget) {
      RIG.pegang = null;
      RIG.tanganTarget = targetTanganLokal(b._serahTarget, x, y, s, b.cermin || b.profil === "kiri", tubuh, RIG);
    }
    if (RIG && Object.prototype.hasOwnProperty.call(b, "_serahPegang")) {
      if (b._serahPegang) Object.assign(RIG, POSE["pegang_" + b._serahPegang] || {}, { pegang: b._serahPegang });
      else { RIG.pegang = null; RIG.ra = POSE.berdiri.ra.slice(); }
    }
    if (RIG && (b.profil === "kanan" || b.profil === "kiri" || b.profil === true)
        && ["surat", "kendi", "gelas", "karung_kecil", "gulungan", "roti", "koin"].includes(RIG.pegang))
      RIG.ra = [40, 90];
    let RG = null; if (RIG) { RG = rangka(RIG, { P, BD, WC, KLB, belakang: BLK, nafas, ayun, bawahP, t: HD ? ta : t, gm: GM, aksi: RIG && RIG._aksi || b.aksi, id: b.npc != null ? b.npc : b.id, offset: b._gerak_offset, profilMotor: (b.profil === "kanan" || b.profil === true || b.profil === "kiri") && !!RIG,
      kait: kaitL, tanganTarget: RIG.tanganTarget }); g = RG.g;
      if (window.__tanganBoneka) window.__tanganBoneka[b.id] = tanganDunia({ sendi: RG.sendi, x, y, s, tubuh, guling: RG.guling }, b);
    }
    let lenganKanan = RIG ? "" : `<line x1="${SH}" y1="${-360 + nafas}" x2="${SH + 22 + ayun * 0.3}" y2="${-200 + nafas}" stroke="${LBD}" stroke-width="${LW}" stroke-linecap="round"/>` + tangan(SH + 22 + ayun * 0.3, -192 + nafas);
    if (BLK && lenganKanan) { g = lenganKanan + g; lenganKanan = ""; }
    // kepala
    const hx = arah * 10, hy = -492 - (KB - 1) * 96 + nafas + tunduk * 14 + (H ? H.ky : 0), ex = arah * 24, ey = tunduk * 14 + (mata === "atas" ? -8 : mata === "bawah" ? 8 : 0);
    let k = b.profil === "kanan" || b.profil === true || b.profil === "kiri"
      ? `<path d="M -4 ${-414 + nafas} L 34 ${-414 + nafas} L 42 ${-374 + nafas} L 2 ${-370 + nafas} Z" fill="${P ? KLB : BADAN}"/>`
      : `<rect x="-22" y="${-410 + nafas}" width="44" height="40" fill="${P ? KLB : BADAN}"/>`;
    k += `<g transform="translate(${hx} ${hy}) rotate(${arah * 6 + tunduk * 8}) scale(${1.28 * KB * (1 + (H ? H.pop : 0))})">`;
    const gaya = b.gaya || "umum", ANW = gaya !== "siluet", KL = gaya === "anwar" ? "#dca779" : KULIT, belakang = v(b.belakang, t, d, false);
    const cewek = b.rambut === "kerudung" || b.wanita === true || /^(wanita|perempuan)$/.test(b.jenis_kelamin || ""); // (27 Nov) wajah perempuan
    if (gaya === "siluet") {
      k += `<circle r="78" fill="${BAYANG}"/>`;
    } else if (belakang && b.rambut === "kerudung") { // perempuan dari belakang: kain kerudung menjuntai sampai bahu
      k += `<path d="M -92 20 C -100 -110, 100 -110, 92 20 C 104 90, 96 130, 70 150 L -70 150 C -96 130, -104 90, -92 20 Z" fill="${BAYANG}" stroke="${INK}" stroke-width="6"/><path d="M -60 -50 C -20 -80, 30 -78, 62 -44" stroke="#ffffff" stroke-width="5" fill="none" opacity=".18"/>`;
    } else if (b.profil === "kanan" || b.profil === true || b.profil === "kiri") {
      // Tampak samping: wajah mengarah ke depan perjalanan, bukan ke kamera.
      // (27 Nov) kepala bulat sebesar tampak depan, hidung membulat, telinga di tengah sisi kepala
      const kp = b.kulit || KL;
      const k0 = k.length;
      k += cewek
        ? `<path d="M -36 74 Q -80 52 -80 -6 Q -78 -86 2 -86 Q 52 -84 58 -34 Q 62 -16 62 -4 Q 69 2 67 10 Q 65 16 60 18 Q 62 38 54 56 Q 42 80 18 84 Q -8 88 -36 74 Z" fill="${kp}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`
        : `<path d="M -36 72 Q -82 50 -80 -8 Q -78 -86 2 -86 Q 58 -84 64 -30 L 66 -8 Q 86 6 80 18 Q 76 26 64 26 Q 68 36 62 44 Q 60 72 34 82 Q 4 92 -36 72 Z" fill="${kp}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
      if (b.janggut) k += `<path d="M -8 38 Q 6 98 40 86 Q 62 76 62 54 Q 46 64 24 58 Q 6 52 -8 38 Z" fill="${b.janggut === true ? (b.warna_rambut || INK) : b.janggut}" stroke="${INK}" stroke-width="4"/>`;
      if (b.rambut === "kerudung") { // kerudung tampak samping: kain menutup rambut, telinga, dan leher; wajah terbuka
        const kd = b.kerudung || "#6aa6a0";
        // bentuk bulat membingkai wajah seperti tampak depan, menjuntai membulat di bawah dagu
        k += `<path d="M 56 -50 Q 38 -108 -22 -104 Q -96 -98 -98 -14 Q -100 58 -70 100 Q -34 128 26 122 Q 66 116 62 92 Q 54 82 30 80 Q 2 70 -4 38 Q -10 0 4 -24 Q 22 -48 56 -50 Z" fill="${kd}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
        k += `<path d="M -62 -46 Q -78 24 -52 96" fill="none" stroke="${warna(kd, "#000000", 0.16)}" stroke-width="5"/>`;
      } else {
        k += `<path d="M -84 14 Q -96 -92 4 -100 Q 70 -98 70 -42 Q 44 -64 10 -60 Q -22 -56 -40 -28 Q -50 -8 -58 16 Q -70 22 -84 14 Z" fill="${b.warna_rambut || INK}" stroke="${INK}" stroke-width="6"/>`;
        k += `<ellipse data-telinga="1" cx="-16" cy="10" rx="15" ry="20" fill="${kp}" stroke="${INK}" stroke-width="6"/><path d="M -12 2 Q -24 8 -14 20" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
      }
      if (cewek) {
        // Selaras dengan tampak depan: mata bulat sebesar depan pada tinggi yang sama, alis tipis, senyum kecil.
        k += `<path d="M 22 -28 Q 36 -36 50 -28" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
        k += `<ellipse cx="38" cy="2" rx="11" ry="15" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="42" cy="3" r="8.5" fill="${INK}"/><circle cx="44.5" cy="-0.5" r="2.4" fill="#fff"/><circle cx="40" cy="6" r="1.6" fill="#fff" opacity=".9"/>`;
        k += `<ellipse cx="18" cy="28" rx="13" ry="7" fill="#f2a0a0" opacity=".18"/>`;
        k += `<path d="M 44 42 Q 51 47 57 41" fill="none" stroke="#7a3a3a" stroke-width="4.5" stroke-linecap="round"/>`;
      } else {
        k += `<path d="M 18 -36 Q 34 -42 48 -34" fill="none" stroke="${INK}" stroke-width="7" stroke-linecap="round"/><circle cx="34" cy="-14" r="9" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="38" cy="-14" r="5" fill="${INK}"/>`;
        k += `<path d="M 44 50 Q 54 54 60 48" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
      }
      // berkerudung: kepala+kain diperkecil agar sebesar tampak depan (kain depan top -75, bawah 122)
      if (b.rambut === "kerudung") k = k.slice(0, k0) + `<g transform="translate(2 10) scale(0.86)">` + k.slice(k0) + `</g>`;
    } else if (belakang) {
      k += `<circle data-telinga="1" cx="-76" cy="6" r="15" fill="${KL}" stroke="${INK}" stroke-width="6"/><circle data-telinga="1" cx="76" cy="6" r="15" fill="${KL}" stroke="${INK}" stroke-width="6"/><circle r="78" fill="${b.warna_rambut || INK}" stroke="${INK}" stroke-width="7"/><path d="M -60 50 Q 0 90 60 50 L 50 72 Q 0 96 -50 72 Z" fill="${KL}"/>`;
    } else if (gaya === "umum") {
      const kl = b.kulit || KL, rb = b.rambut || "pendek", RB = b.warna_rambut || INK;
      if (rb === "kerudung") { // perempuan: kepala tertutup kain gelap (sama dengan badan)
        k += `<path d="M -92 30 C -100 -110, 100 -110, 92 30 C 96 90, 60 120, 0 122 C -60 120, -96 90, -92 30 Z" fill="${b.kerudung || BAYANG}" stroke="${INK}" stroke-width="6"/>`;
        k += `<ellipse cx="0" cy="8" rx="62" ry="72" fill="${kl}" stroke="${INK}" stroke-width="6"/>`;
      } else {
        k += `<circle data-telinga="1" cx="-76" cy="6" r="15" fill="${kl}" stroke="${INK}" stroke-width="6"/><circle data-telinga="1" cx="76" cy="6" r="15" fill="${kl}" stroke="${INK}" stroke-width="6"/>`;
        k += `<ellipse rx="75" ry="82" fill="${kl}" stroke="${INK}" stroke-width="7"/>`;
        if (rb === "pendek") k += `<path d="M -76 -4 C -84 -98, 82 -106, 76 -4 C 68 -36, 52 -50, 30 -52 C 10 -40, -14 -56, -34 -46 C -54 -50, -70 -30, -76 -4 Z" fill="${RB}"/>`;
        else if (rb === "keriting") { for (let i = 0; i < 9; i++) { const a = Math.PI * (1.05 + i * 0.1), r = 70; k += `<circle cx="${Math.cos(a) * r}" cy="${Math.sin(a) * r - 6}" r="24" fill="${RB}"/>`; } }
        else if (rb === "tipis") k += `<path d="M -74 -18 C -70 -70, -40 -84, -20 -82 L -30 -60 C -50 -56, -64 -40, -74 -18 Z M 74 -18 C 70 -70, 40 -84, 20 -82 L 30 -60 C 50 -56, 64 -40, 74 -18 Z" fill="${RB}"/>`;
        else if (rb === "jambul") k += `<path d="M -76 -4 C -84 -70, -60 -104, -20 -112 C 10 -150, 80 -140, 84 -96 C 70 -110, 50 -112, 40 -104 C 70 -84, 80 -50, 76 -4 C 66 -40, 40 -58, 10 -58 C -24 -56, -60 -40, -76 -4 Z" fill="${RB}"/><path d="M -10 -110 C 20 -134, 56 -130, 70 -110" stroke="#ffffff" stroke-width="5" fill="none" opacity=".25"/>`;
        else if (rb === "botak") k += `<path d="M -76 -6 C -76 -40, -66 -54, -54 -60 L -50 -10 Z M 76 -6 C 76 -40, 66 -54, 54 -60 L 50 -10 Z" fill="${RB}"/><ellipse cx="-24" cy="-56" rx="22" ry="10" fill="#ffffff" opacity=".45" transform="rotate(-20 -24 -56)"/>`;
        else if (rb === "rol") k += `<path d="M -76 0 C -84 -96, 82 -104, 76 0 C 66 -40, 40 -52, 0 -54 C -40 -52, -66 -40, -76 0 Z" fill="${RB}"/>` + [[-50, -70], [-16, -88], [20, -88], [54, -70]].map(([cx, cy], i) => `<rect x="${cx - 18}" y="${cy - 16}" width="36" height="32" rx="12" fill="${["#ff8fb1", "#7fd0ff", "#ffd36b", "#a7e08a"][i]}" stroke="${INK}" stroke-width="4"/><line x1="${cx - 10}" y1="${cy}" x2="${cx + 10}" y2="${cy}" stroke="${INK}" stroke-width="3" opacity=".5"/>`).join("");
        else if (rb === "kuncir") k += `<path d="M 60 -40 C 120 -40, 128 40, 96 90 C 110 30, 92 -10, 60 -20 Z" fill="${RB}" stroke="${INK}" stroke-width="4"/><path d="M -76 -4 C -84 -98, 82 -106, 76 -4 C 70 -50, 30 -70, -10 -66 C -40 -60, -66 -40, -76 -4 Z" fill="${RB}"/><circle cx="64" cy="-36" r="9" fill="${b.ikat || "#e03131"}"/>`;
        else if (rb === "belah") k += `<path d="M -76 -2 C -86 -96, 84 -104, 76 -2 C 70 -50, 30 -66, 8 -70 L 0 -40 L -8 -70 C -30 -66, -70 -50, -76 -2 Z" fill="${RB}"/>`;
        if (b.janggut) {
          const jb = b.janggut_model || "pendek";
          if (jb === "firaun") { // janggut upacara raja Mesir kuno: sempit, panjang, berpilin
            k += `<path d="M -16 58 L 16 58 L 13 132 Q 0 142 -13 132 Z" fill="${b.janggut === true ? "#1d2747" : b.janggut}" stroke="${INK}" stroke-width="4"/>`;
            for (let i = 0; i < 4; i++) k += `<line x1="-14" y1="${74 + i * 16}" x2="14" y2="${74 + i * 16}" stroke="#e2b13c" stroke-width="4"/>`;
            k += `<path d="M -16 60 Q -40 50 -54 30 M 16 60 Q 40 50 54 30" stroke="#1d2747" stroke-width="4" fill="none"/>`; // tali pengikat ke telinga
          } else {
          const janggutD = jb === "tipis"
            ? "M -58 30 Q 0 58 58 30 Q 36 54 0 52 Q -36 54 -58 30 Z"
            : jb === "panjang"
              ? "M -58 30 C -50 92, 50 92, 58 30 L 46 92 Q 0 138 -46 92 Z"
              : "M -58 30 C -50 92, 50 92, 58 30 C 40 70, -40 70, -58 30 Z";
          k += `<path d="${janggutD}" fill="${b.janggut === true ? RB : b.janggut}"/>`;
          }
        }
        if (b.keriput) k += `<path d="M -40 -46 q 10 -4 20 0 M 20 -46 q 10 -4 20 0 M -58 22 q 4 8 10 10 M 58 22 q -4 8 -10 10" fill="none" stroke="${INK}" stroke-width="3" opacity=".5"/>`;
      }
    } else if (gaya === "dajjal") { // hanya ciri dari hadits: muda, rambut sangat keriting, satu mata buta menonjol, tulisan ك ف ر di antara mata. Ekspresi: senyum licik.
      const kl = b.kulit || "#b9a88c", RB = "#120d10", tl = v(b.tulisan, t, d, 1), sen = v(b.senyum, t, d, 1), cb = v(b.cahaya_bawah, t, d, 0);
      for (let i = 0; i < 16; i++) { const a = Math.PI * (0.92 + i * 0.075), r = 74 + (i % 2) * 8; k += `<circle cx="${Math.cos(a) * r}" cy="${Math.sin(a) * r - 10}" r="${26 + (i % 3) * 4}" fill="${RB}"/>`; }
      k += `<circle data-telinga="1" cx="-78" cy="8" r="15" fill="${kl}" stroke="${INK}" stroke-width="6"/><circle data-telinga="1" cx="78" cy="8" r="15" fill="${kl}" stroke="${INK}" stroke-width="6"/>`;
      k += `<ellipse rx="74" ry="84" fill="${kl}" stroke="${INK}" stroke-width="7"/>`;
      for (let i = 0; i < 11; i++) { const a = Math.PI * (1.12 + i * 0.077); k += `<circle cx="${Math.cos(a) * 66}" cy="${Math.sin(a) * 66 - 28}" r="${20 + (i % 2) * 5}" fill="${RB}"/>`; }
      k += `<path d="M 4 -82 A 74 84 0 0 1 4 82 A 46 84 0 0 0 4 -82 Z" fill="#0b0710" opacity=".42"/>`; // bayangan separuh wajah
      k += `<path d="M -58 -40 Q -36 -46 -12 -32" stroke="${INK}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M 12 -22 L 52 -32" stroke="${INK}" stroke-width="11" stroke-linecap="round"/>`; // alis: kiri penonton terangkat, kanan rendah menekan
      // mata kanannya (kiri penonton): buta, menonjol keluar seperti buah anggur yang mengapung
      k += `<ellipse cx="-31" cy="6" rx="27" ry="24" fill="#c6ccad" stroke="${INK}" stroke-width="4"/><path d="M -52 -2 q 8 4 14 2 M -50 18 q 10 -2 16 4 M -10 12 q -6 4 -12 2 M -40 26 q 6 -6 14 -4" stroke="#a8473f" stroke-width="2" fill="none" opacity=".85"/><ellipse cx="-39" cy="-4" rx="8" ry="5" fill="#fff" opacity=".6"/><path d="M -60 24 Q -32 38 -4 24" stroke="#5a4a3a" stroke-width="5" fill="none" opacity=".7"/>`;
      // mata kiri: normal, setengah terpejam (menatap licik)
      k += `<path d="M 14 4 Q 31 -6 48 4 Q 31 12 14 4 Z" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${33 + arah * 3}" cy="5" r="6" fill="${INK}"/><path d="M 12 3 Q 31 -10 50 3 L 50 -2 Q 31 -14 12 -2 Z" fill="${kl}"/><path d="M 12 3 Q 31 -8 50 3" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
      if (tl > 0) k += `<text x="0" y="-38" font-size="22" font-weight="700" text-anchor="middle" font-family="DejaVu Sans, sans-serif" fill="#ffcf6a" opacity="${tl}" stroke="#3a1a0a" stroke-width="1.5" paint-order="stroke">ك ف ر</text><ellipse cx="0" cy="-44" rx="34" ry="14" fill="#ffcf6a" opacity="${0.15 * tl}"/>`;
      // senyum licik: satu sudut naik tinggi, satu datar
      const nk = 12 * sen;
      k += `<path d="M -26 46 Q -2 ${50 + 2 * sen} 18 ${42 - nk * 0.6} Q 26 ${38 - nk} 32 ${34 - nk}" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M 30 ${30 - nk} q 6 4 4 10" stroke="${INK}" stroke-width="3" fill="none" opacity=".7"/>`;
      if (cb > 0) k += `<defs><linearGradient id="cbw" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffe2a8" stop-opacity="${0.45 * cb}"/><stop offset=".45" stop-color="#ffe2a8" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${0.35 * cb}"/></linearGradient></defs><ellipse rx="74" ry="84" fill="url(#cbw)"/>`;
    } else if (gaya === "anwar") {
      k += `<circle data-telinga="1" cx="-76" cy="6" r="15" fill="${KL}" stroke="${INK}" stroke-width="6"/><circle data-telinga="1" cx="76" cy="6" r="15" fill="${KL}" stroke="${INK}" stroke-width="6"/>`; // telinga
      k += `<ellipse rx="74" ry="84" fill="${KL}" stroke="${INK}" stroke-width="7"/>`;
      k += `<path d="M -72 -8 C -76 -40, -70 -62, -58 -70 L -54 -20 Z M 72 -8 C 76 -40, 70 -62, 58 -70 L 54 -20 Z" fill="#4a4048" opacity=".55"/>`; // samping tipis
      k += `<path d="M -62 -40 C -70 -100, 10 -118, 60 -92 C 78 -80, 76 -56, 66 -44 C 40 -64, 10 -70, -18 -58 C -34 -52, -50 -48, -62 -40 Z" fill="${INK}"/>`; // rambut atas disisir ke samping
      k += `<path d="M ${arah * 14 - 12} 62 Q ${arah * 14} 96 ${arah * 14 + 12} 62 Q ${arah * 14} 70 ${arah * 14 - 12} 62 Z" fill="${INK}"/>`; // jenggot dagu
    }
    // Penutup kepala dari kontrak karakter gabungan Python.
    const pfl = b.profil === "kanan" || b.profil === true || b.profil === "kiri";
    if (pfl && gaya !== "siluet" && b.rambut !== "kerudung" && b.penutup_kepala && b.penutup_kepala !== "tanpa" && !(P && P.peci)) {
      const WPK = b.warna_penutup || "#e8dcc4", gr = warna(WPK, "#000000", 0.16);
      if (b.penutup_kepala === "imamah") // lilitan sorban dari samping: kubah berlapis, ekor kain di belakang
        k += `<path d="M -84 -10 Q -96 -96 -16 -114 Q 52 -122 70 -56 Q 74 -36 62 -30 Q 0 -54 -84 -10 Z" fill="${WPK}" stroke="${INK}" stroke-width="6"/><path d="M -78 -36 Q 0 -86 64 -58 M -70 -64 Q 0 -104 50 -88" fill="none" stroke="${gr}" stroke-width="6" stroke-linecap="round"/><path d="M -80 -16 Q -104 40 -90 96 L -66 92 Q -76 40 -60 0 Z" fill="${WPK}" stroke="${INK}" stroke-width="5"/>`;
      else if (b.penutup_kepala === "kain") // ghutrah: kain menutup kepala dan menjuntai ke punggung, iqal hitam melingkar
        k += `<path d="M 60 -46 Q 40 -118 -24 -112 Q -96 -100 -98 -6 Q -100 70 -80 118 L -30 118 Q -40 60 -30 20 Q -20 -20 0 -34 Q 30 -52 60 -46 Z" fill="${WPK}" stroke="${INK}" stroke-width="6"/><path d="M 62 -58 Q 0 -78 -86 -40" fill="none" stroke="#1d1a22" stroke-width="12" stroke-linecap="round"/>`;
      else if (b.penutup_kepala === "nemes") { // kain kepala bergaris raja Mesir kuno dari samping: menutup kepala, sayap kain jatuh di belakang telinga sampai bahu, ekor kain di tengkuk
        const WN = b.warna_penutup || "#e2b13c", GN = "#1f3f8a";
        k += `<path d="M 58 -52 Q 44 -118 -20 -116 Q -92 -108 -96 -30 Q -100 40 -92 112 L -34 116 Q -46 50 -30 -4 Q -10 -40 58 -52 Z" fill="${WN}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
        for (let i = 0; i < 5; i++) { const yy = -70 + i * 36; k += `<path d="M -88 ${yy} Q -66 ${yy - 8} ${-44 - (i > 1 ? 4 : 0)} ${yy + 2}" stroke="${GN}" stroke-width="8" fill="none" stroke-linecap="round"/>`; } // garis di sayap kain belakang
        k += `<path d="M 60 -54 Q 0 -70 -84 -48" stroke="${GN}" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M -96 -20 Q -112 30 -104 70" stroke="${INK}" stroke-width="12" fill="none" stroke-linecap="round"/>`;
        if (b.ureus !== false) k += `<path d="M 50 -54 Q 66 -70 58 -86 Q 74 -92 70 -102 Q 58 -100 50 -90 Q 40 -74 42 -56 Z" fill="#e8b934" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`; // kobra di dahi dari samping
      }
      else if (b.penutup_kepala === "mahkota") // mahkota emas raja dari samping
        k += `<path d="M -70 -56 L 60 -56 L 66 -104 L 34 -82 L 4 -122 L -26 -82 L -62 -108 Z" fill="${b.warna_penutup || "#e8b934"}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><rect x="-72" y="-66" width="136" height="16" rx="5" fill="#b8841c" stroke="${INK}" stroke-width="4"/><circle cx="-4" cy="-58" r="6" fill="#c0392b" stroke="${INK}" stroke-width="2"/>`;
      else if (b.penutup_kepala === "kopiah")
        k += `<path d="M -74 -46 Q 0 -66 62 -50 L 58 -86 Q 0 -110 -70 -90 Z" fill="${WPK}" stroke="${INK}" stroke-width="6"/><path d="M -64 -58 Q 0 -76 56 -62" stroke="${gr}" stroke-width="5" fill="none"/>`;
    } else if (!belakang && gaya !== "siluet" && b.rambut !== "kerudung" && b.penutup_kepala && b.penutup_kepala !== "tanpa" && !(P && P.peci)) {
      const WPK = b.warna_penutup || "#e8dcc4";
      if (b.penutup_kepala === "imamah") {
        k += `<path d="M -70 -42 Q -84 -92 -48 -112 Q 0 -138 48 -112 Q 84 -92 70 -42 Q 0 -58 -70 -42 Z" fill="${WPK}" stroke="${INK}" stroke-width="6"/><path d="M -64 -72 Q 0 -96 64 -72 M -58 -54 Q 0 -76 58 -54" fill="none" stroke="${warna(WPK, "#000000", 0.16)}" stroke-width="7" stroke-linecap="round"/>`;
      } else if (b.penutup_kepala === "kain") { // ghutrah: kain menjuntai di kedua sisi wajah sampai bahu + iqal hitam
        k += `<path d="M -74 -40 Q -84 -100 -40 -118 Q 0 -134 40 -118 Q 84 -100 74 -40 L 98 112 L 58 118 Q 72 40 64 -16 Q 0 -50 -64 -16 Q -72 40 -58 118 L -98 112 Z" fill="${WPK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M -76 -72 Q 0 -100 76 -72" fill="none" stroke="#1d1a22" stroke-width="12" stroke-linecap="round"/>`;
      } else if (b.penutup_kepala === "nemes") { // kain kepala bergaris raja Mesir kuno: menutup dahi, sayap kain jatuh di kedua sisi wajah sampai dada, garis emas-biru
        const WN = b.warna_penutup || "#e2b13c", GN = "#1f3f8a";
        k += `<path d="M -70 -40 Q -86 -108 -36 -122 Q 0 -132 36 -122 Q 86 -108 70 -40 L 110 128 L 66 132 Q 80 40 66 -8 Q 0 -46 -66 -8 Q -80 40 -66 132 L -110 128 Z" fill="${WN}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
        [-1, 1].forEach((sg) => { for (let i = 0; i < 5; i++) { const yy = 18 + i * 24, lu = 70 + ((yy + 40) / 168) * 40 - 6, da = 72 + (i > 2 ? 2 : 0); k += `<path d="M ${sg * da} ${yy} L ${sg * lu} ${yy + 4}" stroke="${GN}" stroke-width="8" stroke-linecap="round"/>`; } }); // garis di dalam sayap kain
        for (let i = 0; i < 4; i++) k += `<path d="M ${-60 + i * 4} ${-96 + i * 16} Q 0 ${-116 + i * 16} ${60 - i * 4} ${-96 + i * 16}" stroke="${GN}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
        k += `<path d="M -66 -44 Q 0 -64 66 -44" stroke="#b8841c" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M -66 -44 Q 0 -64 66 -44" stroke="${INK}" stroke-width="3" fill="none"/>`;
        if (b.ureus !== false) k += `<path d="M -6 -52 Q -16 -74 -4 -86 Q -14 -98 0 -108 Q 14 -98 4 -86 Q 16 -74 6 -52 Z" fill="#e8b934" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><circle cx="0" cy="-96" r="3" fill="${INK}"/>`; // kobra kecil di dahi, ciri hiasan raja Mesir kuno
      } else if (b.penutup_kepala === "mahkota") { // mahkota emas raja: pita dan lima puncak
        const WM = b.warna_penutup || "#e8b934";
        k += `<path d="M -70 -58 L 70 -58 L 82 -116 L 44 -88 L 22 -130 L 0 -92 L -22 -130 L -44 -88 L -82 -116 Z" fill="${WM}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><rect x="-74" y="-70" width="148" height="18" rx="6" fill="#b8841c" stroke="${INK}" stroke-width="4"/>`;
        [-44, 0, 44].forEach((cx, i) => { k += `<circle cx="${cx}" cy="-61" r="${i === 1 ? 8 : 6}" fill="${i === 1 ? "#c0392b" : "#2b7bbd"}" stroke="${INK}" stroke-width="2"/>`; });
      } else if (b.penutup_kepala === "kopiah") {
        k += `<path d="M -68 -48 Q 0 -68 68 -48 L 62 -88 Q 0 -110 -62 -88 Z" fill="${WPK}" stroke="${INK}" stroke-width="6"/><path d="M -58 -58 Q 0 -76 58 -58" stroke="${warna(WPK, "#000000", 0.18)}" stroke-width="5" fill="none"/>`;
      }
    }
    if (belakang && !pfl && gaya !== "siluet" && b.rambut !== "kerudung" && ((b.penutup_kepala && b.penutup_kepala !== "tanpa") || (P && P.peci))) { // (27 Nov) penutup kepala dari belakang: kepala orang yang membelakangi kamera tetap terbaca bersorban/berpeci/bernemes
      const pkB = P && P.peci ? "kopiah" : b.penutup_kepala, WPK = P && P.peci ? (P.peci === true ? "#1d1520" : P.peci === "putih" ? "#ffffff" : P.peci) : (b.warna_penutup || "#e8dcc4"), gr = warna(WPK, "#000000", 0.16);
      if (pkB === "imamah") k += `<path d="M -80 -10 Q -92 -96 -40 -116 Q 0 -132 40 -116 Q 92 -96 80 -10 Q 0 -30 -80 -10 Z" fill="${WPK}" stroke="${INK}" stroke-width="6"/><path d="M -76 -40 Q 0 -70 76 -40 M -70 -72 Q 0 -104 70 -72" fill="none" stroke="${gr}" stroke-width="7" stroke-linecap="round"/><path d="M 22 -24 Q 16 30 30 96 L 50 90 Q 38 30 44 -28 Z" fill="${WPK}" stroke="${INK}" stroke-width="5"/>`; // ekor sorban jatuh di sisi tengkuk sampai bahu (leher tetap tampak)
      else if (pkB === "kain") k += `<path d="M -82 -30 Q -88 -110 -30 -120 Q 0 -126 30 -120 Q 88 -110 82 -30 L 104 118 L -104 118 Z" fill="${WPK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M -80 -66 Q 0 -96 80 -66" fill="none" stroke="#1d1a22" stroke-width="12" stroke-linecap="round"/><path d="M -40 0 Q -46 60 -50 116 M 40 0 Q 46 60 50 116" stroke="${gr}" stroke-width="5" fill="none"/>`; // ghutrah menutup tengkuk sampai punggung + iqal
      else if (pkB === "kopiah") k += `<path d="M -72 -36 Q 0 -54 72 -36 L 66 -88 Q 0 -110 -66 -88 Z" fill="${WPK}" stroke="${INK}" stroke-width="6"/>`;
      else if (pkB === "mahkota") k += `<path d="M -70 -58 L 70 -58 L 82 -116 L 44 -88 L 22 -130 L 0 -92 L -22 -130 L -44 -88 L -82 -116 Z" fill="${b.warna_penutup || "#e8b934"}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><rect x="-74" y="-70" width="148" height="18" rx="6" fill="#b8841c" stroke="${INK}" stroke-width="4"/>`;
      else if (pkB === "nemes") { const WN = b.warna_penutup || "#e2b13c", GN = "#1f3f8a";
        k += `<path d="M -80 -40 Q -90 -112 -36 -124 Q 0 -132 36 -124 Q 90 -112 80 -40 L 104 100 L -104 100 Z" fill="${WN}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>`;
        for (let i = 0; i < 6; i++) k += `<path d="M ${-82 - i * 3} ${-80 + i * 30} Q 0 ${-98 + i * 30} ${82 + i * 3} ${-80 + i * 30}" stroke="${GN}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
        k += `<path d="M -16 60 L 16 60 L 12 150 Q 0 158 -12 150 Z" fill="${WN}" stroke="${INK}" stroke-width="5"/>` + [80, 104, 128].map((yy) => `<line x1="-14" y1="${yy}" x2="14" y2="${yy}" stroke="${GN}" stroke-width="5"/>`).join(""); } // kepang kain di punggung
    }
    const muka = ANW && !belakang && !b.profil && gaya !== "dajjal";
    if (muka && gaya !== "siluet") k += `<path d="M 18 -80 A 75 82 0 0 1 18 80 A 58 82 0 0 0 18 -80 Z" fill="#3a1f2a" opacity=".13"/>`; // bayangan separuh wajah
    if (muka && (wajah === "lelah" || wajah === "takut" || wajah === "marah" || wajah === "malu" || keringat > 0) && gaya !== "siluet") k += `<ellipse cx="${ex - 44}" cy="${30 + ey}" rx="16" ry="9" fill="#ff6b6b" opacity="${0.25 + 0.3 * PANAS}"/><ellipse cx="${ex + 44}" cy="${30 + ey}" rx="16" ry="9" fill="#ff6b6b" opacity="${0.25 + 0.3 * PANAS}"/>`; // pipi memerah
    if (muka) {
    if (HD) k += mukaHidup(b, { wajah, mata, ex, ey, arah, tunduk, t: ta, H, kl: b.kulit || KL }); else {
    // alis
    const al = { netral: [0, 0], bingung: [0, 0], takut: [-9, 7], sedih: [-8, 6], lega: [-2, 2], lelah: [-8, 8], marah: [12, -8] }[wajah] || [0, 0]; // [dalam, luar]
    [-1, 1].forEach((sg) => { const cx = ex + sg * 28, cy = -26 + ey - (wajah === "takut" ? 6 : 0) + (wajah === "bingung" && sg < 0 ? -10 : 0); const xd = cx - sg * 13, xl = cx + sg * 13; k += cewek ? `<path d="M ${xd} ${cy + al[0] + 2} Q ${cx} ${cy - 7 + (al[0] + al[1]) / 2} ${xl + sg * 3} ${cy + al[1] + 3}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`
      : `<line x1="${xd}" y1="${cy + al[0]}" x2="${xl}" y2="${cy + al[1]}" stroke="${INK}" stroke-width="${ANW ? 10 : 6}" stroke-linecap="round"/>`; });
    // mata
    [-1, 1].forEach((sg) => { const cx = ex + sg * 28, cy = 2 + ey; if (mata === "tutup" || kedip) k += `<path d="M ${cx - 10} ${cy} q 10 6 20 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`; else k += (ANW ? `<circle cx="${cx}" cy="${cy}" r="15" fill="#fff" stroke="${INK}" stroke-width="3"/>` : "") + `<circle cx="${cx + (ANW ? arah * 4 : 0)}" cy="${cy + (ANW && mata === "atas" ? -4 : ANW && mata === "bawah" ? 4 : 0)}" r="${ANW ? (wajah === "takut" ? 7 : 9) : (wajah === "takut" ? 9 : 7.5)}" fill="${INK}"/><circle cx="${cx + 2.5}" cy="${cy - 3}" r="2.4" fill="#fff"/>`; });
    // mulut
    const mx = arah * 18, my = 38 + tunduk * 8;
    const bic = (b.bicara || []).some(([a0, a1]) => t >= a0 && t <= a1);
    if (bic) { const o = 0.35 + 0.65 * Math.abs(Math.sin(t * 17 + (b.ph || 0))); k += `<ellipse cx="${mx}" cy="${my + 4}" rx="${12 + 3 * o}" ry="${4 + 11 * o}" fill="${INK}"/><ellipse cx="${mx}" cy="${my + 8 + 4 * o}" rx="${6 + 2 * o}" ry="${2 + 2 * o}" fill="#c95b5b"/>`; } else
    if (cewek && (wajah === "netral" || wajah === "lega")) k += wajah === "lega"
      ? `<path d="M ${mx - 13} ${my - 1} Q ${mx} ${my + 11} ${mx + 13} ${my - 1}" fill="none" stroke="#7a3a3a" stroke-width="4.5" stroke-linecap="round"/>`
      : `<path d="M ${mx - 9} ${my} Q ${mx} ${my + 5} ${mx + 9} ${my}" fill="none" stroke="#7a3a3a" stroke-width="4.5" stroke-linecap="round"/>`;
    else k += { netral: `<line x1="${mx - 12}" y1="${my}" x2="${mx + 12}" y2="${my}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
      bingung: `<ellipse cx="${mx + 8}" cy="${my}" rx="7" ry="9" fill="${INK}"/>`,
      takut: `<path d="M ${mx - 16} ${my + 6} q 8 -12 16 0 q 8 12 16 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
      sedih: `<path d="M ${mx - 14} ${my + 6} Q ${mx} ${my - 6} ${mx + 14} ${my + 6}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
      lega: `<path d="M ${mx - 16} ${my - 2} Q ${mx} ${my + 14} ${mx + 16} ${my - 2}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`,
      marah: `<path d="M ${mx - 18} ${my + 8} Q ${mx} ${my - 4} ${mx + 18} ${my + 8} L ${mx + 14} ${my + 14} Q ${mx} ${my + 6} ${mx - 14} ${my + 14} Z" fill="${INK}"/><path d="M ${mx - 12} ${my + 6} L ${mx + 12} ${my + 6}" stroke="#fff" stroke-width="4"/>`,
      lelah: `<ellipse cx="${mx}" cy="${my + 4}" rx="${13 + Math.sin(t * 5 + (b.ph || 0)) * 3}" ry="${11 + Math.sin(t * 5 + (b.ph || 0)) * 5}" fill="${INK}"/><ellipse cx="${mx}" cy="${my + 10}" rx="7" ry="4" fill="#c95b5b"/>` }[wajah] || "";
    if (wajah === "lelah") [-1, 1].forEach((sg) => { const cx = ex + sg * 28, cy = 2 + ey; k += `<path d="M ${cx - 17} ${cy - 1} Q ${cx} ${cy - 20} ${cx + 17} ${cy - 1} Z" fill="${b.kulit || KL}" stroke="${INK}" stroke-width="4"/>`; }); // kelopak berat
    }
    // keringat
    if (keringat > 0) [[-62, -20, 0], [58, -34, 0.7], [-50, 10, 1.4], [40, -60, 0.4], [-30, -64, 1.1], [64, 14, 0.9]].slice(0, keringat > 1 ? 6 : 3).forEach(([dx, dy, ph]) => { const q = ((t * 0.9 + ph) % 1.6) / 1.6; k += `<path transform="translate(${dx} ${dy + q * 70})" d="M 0 -12 Q 9 2 0 8 Q -9 2 0 -12 Z" fill="#9fdcff" stroke="${INK}" stroke-width="3" opacity="${Math.min(1, keringat) * (1 - q)}"/>`; });
    }
    if (muka && cewek && gaya !== "siluet") { // (27 Nov, sederhana & santun) tanpa bulu mata/riasan: sorot mata lembut + rona tipis alami
      [-1, 1].forEach((sg) => { const cx = ex + sg * 28, cy = 2 + ey;
        if (mata !== "tutup" && !HD) k += `<circle cx="${cx - 3}" cy="${cy + 4}" r="1.8" fill="#fff" opacity=".9"/>`; // sorot mata kedua, lembut
        k += `<ellipse cx="${ex + sg * 44}" cy="${26 + ey}" rx="13" ry="7" fill="#f2a0a0" opacity=".18"/>`; });
    }
    if (muka && gaya === "umum") { // aksesori akun komedi: kumis, kacamata, earphone, pipi
      const mx2 = arah * 18, my2 = 38 + tunduk * 8;
      if (b.pipi) k += `<ellipse cx="${ex - 46}" cy="${30 + ey}" rx="15" ry="9" fill="#ff8a8a" opacity=".45"/><ellipse cx="${ex + 46}" cy="${30 + ey}" rx="15" ry="9" fill="#ff8a8a" opacity=".45"/>`;
      if (b.kumis) k += `<path d="M ${mx2} ${my2 - 14} C ${mx2 - 14} ${my2 - 24}, ${mx2 - 40} ${my2 - 20}, ${mx2 - 46} ${my2 - 2} C ${mx2 - 30} ${my2 - 10}, ${mx2 - 14} ${my2 - 6}, ${mx2} ${my2 - 8} C ${mx2 + 14} ${my2 - 6}, ${mx2 + 30} ${my2 - 10}, ${mx2 + 46} ${my2 - 2} C ${mx2 + 40} ${my2 - 20}, ${mx2 + 14} ${my2 - 24}, ${mx2} ${my2 - 14} Z" fill="${b.kumis === true ? (b.warna_rambut || INK) : b.kumis}"/>`;
      if (b.kacamata) { const hit = b.kacamata === "hitam", tb = b.kacamata === "tebal" ? 8 : 5; [-1, 1].forEach((sg) => { k += `<circle cx="${ex + sg * 28}" cy="${2 + ey}" r="${hit ? 22 : 21}" fill="${hit ? "#1d1a22" : "#dff3ff"}" fill-opacity="${hit ? 0.95 : 0.25}" stroke="${INK}" stroke-width="${tb}"/>`; }); k += `<line x1="${ex - 7}" y1="${ey}" x2="${ex + 7}" y2="${ey}" stroke="${INK}" stroke-width="${tb}"/><line x1="${ex - 49}" y1="${ey}" x2="-74" y2="-6" stroke="${INK}" stroke-width="${tb - 1}"/><line x1="${ex + 49}" y1="${ey}" x2="74" y2="-6" stroke="${INK}" stroke-width="${tb - 1}"/>`; if (hit) k += `<path d="M ${ex - 40} ${ey - 8} l 10 -6 M ${ex + 16} ${ey - 8} l 10 -6" stroke="#fff" stroke-width="4" opacity=".6"/>`; }
      if (b.earphone) k += `<circle cx="-78" cy="14" r="10" fill="#ffffff" stroke="${INK}" stroke-width="3"/><circle cx="78" cy="14" r="10" fill="#ffffff" stroke="${INK}" stroke-width="3"/><path d="M -78 24 Q -70 90 -20 120 M 78 24 Q 70 90 20 120" stroke="#ffffff" stroke-width="3" fill="none"/>`;
    }
    if (HD && b.simbol) k += simbolH(b.simbol, ta);
    const pc = P && P.peci; // peci (kopiah) di kepala
    if (pc && !belakang && b.rambut !== "kerudung") k += `<path d="M -70 -44 L -64 -98 Q 0 -114 64 -98 L 70 -44 Q 0 -58 -70 -44 Z" fill="${pc === true ? "#1d1520" : pc === "putih" ? "#ffffff" : pc}" stroke="${INK}" stroke-width="6"/>` + (pc === "#ffffff" || pc === "putih" ? `<path d="M -60 -60 Q 0 -72 60 -60" stroke="#d8d2c4" stroke-width="4" fill="none"/>` : "");
    k += `</g>`;
    if (!RIG && (lengan === "doa" || lengan === "beri" || lengan === "tolak")) {
      const lk = (sg, ex2, ey2, ex3, ey3) => `<polyline points="${sg * 62},${-360 + nafas} ${ex2},${ey2 + nafas} ${ex3},${ey3 + nafas}" fill="none" stroke="${LBD}" stroke-width="${LW}" stroke-linecap="round" stroke-linejoin="round"/>`;
      if (lengan === "doa") { g = g.replace(lenganKiri, ""); lenganKanan = lk(-1, -96, -250, -56, -330) + lk(1, 96, -250, 56, -330) + `<ellipse cx="-50" cy="${-338 + nafas}" rx="26" ry="16" fill="${b.kulit || KL}" stroke="${INK}" stroke-width="5"/><ellipse cx="50" cy="${-338 + nafas}" rx="26" ry="16" fill="${b.kulit || KL}" stroke="${INK}" stroke-width="5"/>`; }
      if (lengan === "beri") lenganKanan = lk(1, 150, -300, 250, -300) + `<circle cx="262" cy="${-300 + nafas}" r="20" fill="${b.kulit || KL}" stroke="${INK}" stroke-width="5"/>`;
      if (lengan === "tolak") lenganKanan = lk(1, 160, -330, 170, -450) + `<ellipse cx="172" cy="${-470 + nafas}" rx="22" ry="32" fill="${b.kulit || KL}" stroke="${INK}" stroke-width="5"/>`;
      g += lenganKanan; lenganKanan = "";
    }
    const am = v(b.air_mata, t, d, 0);
    if (am > 0 && muka) { k = k.replace(/<\/g>$/, ""); [-1, 1].forEach((sg) => { const cx = ex + sg * 30, cy = 14 + ey, L = 70 * am; k += `<path d="M ${cx} ${cy} q ${sg * 4} ${L / 2} 0 ${L}" stroke="#9fdcff" stroke-width="9" fill="none" stroke-linecap="round" opacity=".9"/>`; const q = (t * 0.8 + (sg > 0 ? 0.5 : 0)) % 1; k += `<path transform="translate(${cx} ${cy + L + q * 60})" d="M 0 -10 Q 8 2 0 8 Q -8 2 0 -10 Z" fill="#9fdcff" opacity="${1 - q}"/>`; }); k += `</g>`; }
    if (!RIG && lengan === "lindungi") lenganKanan = `<polyline points="62,${-360 + nafas} 128,${-470 + nafas} ${hx + 30},${hy - 66}" fill="none" stroke="${LBD}" stroke-width="${LW}" stroke-linecap="round" stroke-linejoin="round"/><ellipse cx="${hx + 22}" cy="${hy - 66}" rx="42" ry="20" fill="${BD}"/>`;
    const fid = b.utama ? "rimU" : "rim";
    if (!P && b.gaya !== "siluet" && C.badan !== "siluet") { const R = rng(b.id * 7 + 3); for (let i = 0; i < 14; i++) g += `<circle cx="${-55 + R() * 110}" cy="${-380 + R() * 360 + nafas}" r="${2 + R() * 4}" fill="#e9d2b8" opacity=".35"/>`; } // debu tanah di badan
    if (!RIG && lengan === "lindungi") { k += lenganKanan; lenganKanan = ""; }
    if (RG) k = `<g transform="${RG.T}"><g transform="rotate(${RG.kepala} 0 -400)">${k}</g></g>` + RG.depan;
    let isi = (b.gaya === "siluet" ? g + lenganKanan : `<g filter="url(#${fid})">${g}${lenganKanan}</g>`) + k;
    const gen = v(b.genangan, t, d, 0); // tinggi cairan (px dari telapak): mata kaki 35, lutut 110, pinggang 210, mulut 440
    if (gen > 0) { const w = Math.sin(t * 3) * 6; isi += `<path d="M -105 0 L -105 ${-gen + w} Q -52 ${-gen - 10 - w} 0 ${-gen + w} T 105 ${-gen + w} L 105 0 Z" fill="#ff9a3a" opacity=".72"/><path d="M -105 ${-gen + w} Q -52 ${-gen - 10 - w} 0 ${-gen + w} T 105 ${-gen + w}" fill="none" stroke="#ffe3a8" stroke-width="6"/>`; }
    const potong = b.potong != null ? b.potong : 0; // garis tanah relatif kaki (untuk bangkit dari tanah)
    let label = ""; if (b.nama) { const w2 = b.nama.length * 25 + 60; label = `<g font-family="DejaVu Sans, Arial, sans-serif" font-weight="800" text-anchor="middle"><rect x="${-w2 / 2}" y="30" width="${w2}" height="74" rx="37" fill="#1d1520" opacity=".8"/><text y="80" font-size="44" fill="#ffe6a0">${esc(b.nama)}</text></g>`; } // di luar clip (dulu terpotong)
    const opb = v(b.op, t, d, 1); if (opb <= 0.01) return "";
    if (H) { x += H.dx; y += H.dy; s *= H.sc; isi = `<g transform="scale(${1 - H.sq * 0.7} ${1 + H.sq})">${isi}</g>`; }
    const byg = (C.bayangan === false || b.bayangan === false || gaya === "siluet" || naik < 0.98 || potong > 0 || gen > 0 || (RG && RG.guling)) ? "" : `<ellipse cx="0" cy="6" rx="${b.bayangan > 0 ? b.bayangan : 92}" ry="15" fill="#000" opacity=".2"/>`; // standar visual butir 5: bayangan lembut di pijakan (matikan: bayangan:false di boneka atau cerita)
    if (window.__catatBoneka) { // hanya aktif saat alat uji tokoh menyiapkannya; tidak memengaruhi render biasa
      const pm = (b.profil === "kanan" || b.profil === true || b.profil === "kiri") && !!RIG;
      window.__catatBoneka.push({ id: b.id, t, x, y, s, tubuh, arah, tunduk, profil: b.profil || null, belakang: !!belakang,
        badan_samping: pm, rig: !!RIG, aksi: RIG && RIG._aksi || b.aksi || null, sendi: RG ? RG.sendi : null, guling: RG ? RG.guling || 0 : 0,
        telinga: (k.match(/data-telinga="1"/g) || []).length, kepala: [hx, hy],
        kait_galat: kaitL && RG && RG.sendi ? (() => { // jarak (px lokal) tangan/kaki ke titik kait benda; dipakai uji A6
          const jr = (a, q) => Math.hypot(a[0] - q[0], a[1] - q[1]), Sd = RG.sendi;
          const pg = kaitL.pegang ? Math.max(...Sd.lengan.map((Lg, i) => jr(Lg[2], keT(kaitL.pegang[i] || kaitL.pegang[0], RIG)))) : null;
          const pj = kaitL.pijak && Sd.kaki.length ? Math.max(...Sd.kaki.map((Kk, i) => jr(Kk[2], kaitL.pijak[i] || kaitL.pijak[0]))) : null;
          return { pegang: pg, pijak: pj }; })() : null });
    }
    const cermin = b.cermin || b.profil === "kiri"; // tampak samping menghadap kiri = cermin tampak kanan
    return `<g opacity="${opb}" transform="translate(${x} ${y}) scale(${cermin ? -s : s} ${s})">${byg}<clipPath id="kp${b.id || 0}"><rect x="-400" y="-1400" width="800" height="${1400 - potong}"/></clipPath><g clip-path="url(#kp${b.id || 0})"><g transform="translate(0 ${tubuh})${RG && RG.guling ? ` rotate(${RG.guling} 0 -200)` : ""}">${isi}</g></g>${cermin && label ? `<g transform="scale(-1 1)">${label}</g>` : label}</g>`;
  }

  // teks hook bergaya sampul "sapuan kuas": {gaya:"sapuan", teks:"A\nB\nC", warna:["#ffd93a","#fff","#e8141c"], y (tengah blok), ukuran, pita:["baris hitam","baris merah"], pita_y, garis:true, kilat:true}
  function sapuan(o, t) {
    const tl = t - (o.at || 0), R = rng(o.seed || 7), baris = String(o.teks).split("\n"), n = baris.length, uk0 = o.ukuran || 130, lh0 = 1.12;
    const WR = ["#ffd93a", "#ffffff", "#e8141c"], war = o.warna || WR, y = o.y || 420;
    const uk = baris.map((b) => Math.min(uk0, 900 / (0.7 * Math.max(4, b.length)))), tot = uk.reduce((a, b) => a + b * lh0, 0);
    const top = y - tot / 2, ya = top + uk[0] * 0.92;
    const masuk = o.at ? (tl < 0.25 ? 1.5 - 0.5 * halus(tl / 0.25) : 1) : 1, denyut = 1 + 0.012 * Math.sin(t * 4.5), op = o.at ? clamp(tl / 0.1) : 1;
    const blob = (x0, x1, y0, y1, j) => { let d = `M ${x0 + R() * j} ${y0 + R() * j}`; for (let x = x0; x < x1; x += 50) d += ` L ${x + R() * 16} ${y0 + (R() - 0.5) * j * 2}`; d += ` L ${x1 - R() * j} ${y0 + R() * j}`; for (let yy = y0; yy < y1; yy += 50) d += ` L ${x1 + (R() - 0.5) * j * 2} ${yy}`; d += ` L ${x1 - R() * j} ${y1 - R() * j}`; for (let x = x1; x > x0; x -= 50) d += ` L ${x - R() * 16} ${y1 + (R() - 0.5) * j * 2}`; d += ` L ${x0 + R() * j} ${y1 - R() * j}`; for (let yy = y1; yy > y0; yy -= 50) d += ` L ${x0 + (R() - 0.5) * j * 2} ${yy}`; return d + " Z"; };
    let g = `<g opacity="${op}" transform="translate(540 ${y}) scale(${masuk * denyut}) translate(-540 ${-y})" font-family="DejaVu Sans, Arial, sans-serif" font-weight="900" text-anchor="middle">`;
    g += `<path d="${blob(36, 1044, top - 14, top + tot + 22, 20)}" fill="#0b0a10" opacity=".93"/>`;
    if (o.kilat !== false) [[1, 1], [-1, 1]].forEach(([sx]) => { for (let k = 0; k < 3; k++) { const a = (-70 + k * 28) * Math.PI / 180, x0 = 540 + sx * 450 + Math.cos(a) * sx * 30, y0 = top - 30 + Math.sin(a) * 40; g += `<line x1="${x0}" y1="${y0}" x2="${x0 + sx * Math.cos(a) * 62}" y2="${y0 + Math.sin(a) * 62}" stroke="#ffd93a" stroke-width="13" stroke-linecap="round"/>`; } });
    let yy = ya;
    baris.forEach((b, i) => { g += `<text x="540" y="${yy}" font-size="${uk[i]}" fill="${war[Math.min(i, war.length - 1)]}" stroke="#0b0a10" stroke-width="${uk[i] * 0.1}" stroke-linejoin="round" paint-order="stroke">${esc(b)}</text>`; yy += uk[i] * (lh0 - 0.92) + (uk[i + 1] || 0) * 0.92; }); // (16 Nov) jarak baris memakai ukuran baris berikutnya (dulu baris kecil di atas baris besar bertumpuk)
    if (o.garis !== false) g += `<path d="M 270 ${top + tot + 14} Q 540 ${top + tot + 30} 810 ${top + tot + 12}" stroke="#ffd93a" stroke-width="11" fill="none" stroke-linecap="round"/>`;
    if (o.pita) { const py = o.pita_y || (top + tot + 160), L = o.pita, uk2 = Math.min(78, 900 / (0.7 * Math.max(...L.map((x) => x.length))));
      g += `<path d="${blob(30, 1050, py - uk2 * 0.95, py + uk2 * (L.length - 1) * 1.1 + uk2 * 0.55, 18)}" fill="#ffd93a" stroke="#0b0a10" stroke-width="5"/>`;
      L.forEach((x, i) => { g += `<text x="540" y="${py + i * uk2 * 1.1}" font-size="${uk2}" fill="${i === L.length - 1 ? "#d9141c" : "#0b0a10"}" ${i === L.length - 1 ? 'stroke="#0b0a10" stroke-width="2"' : ""}>${esc(x)}</text>`; });
      g += `<path d="M 250 ${py + uk2 * (L.length - 1) * 1.1 + uk2 * 0.32} Q 540 ${py + uk2 * (L.length - 1) * 1.1 + uk2 * 0.42} 830 ${py + uk2 * (L.length - 1) * 1.1 + uk2 * 0.3}" stroke="#d9141c" stroke-width="7" fill="none" stroke-linecap="round"/>`; }
    if (o.akun) { const ay = o.akun_y || 1660, w = o.akun.length * 24 + 70; g += `<rect x="${540 - w / 2}" y="${ay - 44}" width="${w}" height="66" rx="33" fill="#0b0a10" opacity=".88"/><text x="540" y="${ay + 4}" font-size="40" font-weight="800" fill="#ffd93a">${esc(o.akun)}</text>`; }
    return g + "</g>";
  }
  // lencana sumber bergaya neon: {gaya:"neon", teks:"HR. IBNU MAJAH 4080", sub?:"disahihkan Al-Albani", warna:"#ffd27a", y, ukuran, at, sampai}
  // masuk berkedip (tabung neon menyala), lalu denyut pelan; padam dengan meredup di ujung `sampai`.
  function neon(o, t) {
    const tl = t - (o.at || 0), F = o.ukuran || 36, c = o.warna || "#ffd27a", y = o.y || 240, L = String(o.teks || "");
    const kedip = tl < 0.55 ? ([1, 0.15, 1, 0.25, 0.9, 0.2, 1][Math.min(6, Math.floor(tl / 0.08))]) : 1;
    const padam = o.sampai != null ? clamp((o.sampai - t) / 0.35) : 1;
    const op = kedip * padam * (0.9 + 0.1 * Math.sin(t * 3.2)) * (tl < 0.55 ? 1 : 1);
    const W = Math.max(L.length, o.sub ? o.sub.length * 0.8 : 0) * F * 0.64 + 70, H = F * 1.9 + (o.sub ? F * 0.85 : 0), x0 = 540 - W / 2, y0 = y - F * 1.25;
    const id = "ng" + Math.round((o.at || 0) * 100);
    let g = `<g opacity="${clamp(op)}" font-family="DejaVu Sans, Arial, sans-serif" font-weight="800" text-anchor="middle">`;
    g += `<defs><filter id="${id}" x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation="12"/></filter></defs>`;
    g += `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" rx="${H / 2}" fill="#07060d" fill-opacity=".72"/>`;
    g += `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" rx="${H / 2}" fill="none" stroke="${c}" stroke-width="20" opacity=".95" filter="url(#${id})"/>`;
    g += `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" rx="${H / 2}" fill="none" stroke="${c}" stroke-width="4"/>`;
    g += `<rect x="${x0 + 7}" y="${y0 + 7}" width="${W - 14}" height="${H - 14}" rx="${(H - 14) / 2}" fill="none" stroke="#ffffff" stroke-width="1.6" opacity=".55"/>`;
    g += `<text x="540" y="${y0 + F * 1.25}" font-size="${F}" fill="${c}" filter="url(#${id})" opacity=".8">${esc(L)}</text><text x="540" y="${y0 + F * 1.25}" font-size="${F}" fill="#fffaf0">${esc(L)}</text>`;
    if (o.sub) g += `<text x="540" y="${y0 + F * 2.1}" font-size="${F * 0.72}" font-weight="700" fill="${c}" opacity=".95">${esc(o.sub)}</text>`;
    return g + "</g>";
  }
  function teks(list, t) {
    return (list || []).map((o) => {
      const tl = t - (o.at || 0); if (tl < 0 || (o.sampai != null && t > o.sampai)) return "";
      if (o.gaya === "sapuan") return sapuan(o, t);
      if (o.gaya === "neon") return neon(o, t);
      const op = o.at ? clamp(tl / 0.3) : 1, y = o.y || 360, ukuran = o.ukuran || 82;
      const baris = String(o.teks).split("\n");
      let s = `<g opacity="${op}" font-family="DejaVu Sans, Arial, sans-serif" font-weight="800" text-anchor="middle">`;
      baris.forEach((b, i) => { const yy = y + i * ukuran * 1.15; s += `<text x="540" y="${yy}" font-size="${ukuran}" fill="none" stroke="${INK}" stroke-width="16" stroke-linejoin="round">${esc(b)}</text><text x="540" y="${yy}" font-size="${ukuran}" fill="${o.warna || "#fff"}">${esc(b)}</text>`; });
      if (o.sub) { const yy = y + baris.length * ukuran * 1.15 + 6; s += `<rect x="${540 - o.sub.length * 13}" y="${yy - 40}" width="${o.sub.length * 26}" height="56" rx="28" fill="${INK}" opacity=".75"/><text x="540" y="${yy}" font-size="40" font-weight="700" fill="#ffd27a">${esc(o.sub)}</text>`; }
      return s + "</g>";
    }).join("");
  }


  // teks besar tengah kata-per-kata: C.tengah = [{t0, t1, kata:[[t, kata]], y, ukuran, maks, sorot:{kata: warna}}] (waktu absolut)
  function tengah(L, t) {
    return (L || []).map((o) => {
      if (t < o.t0 - 0.05 || t > o.t1 + (o.tahan != null ? o.tahan : 0.25)) return "";
      const F = o.ukuran || 96, maks = o.maks || 13, y = o.y || 1240, kata = o.kata.filter((k) => t >= k[0] - 0.04);
      if (!kata.length) return "";
      const baris = [[]]; kata.forEach((k) => { const cur = baris[baris.length - 1], pj = cur.reduce((a, q) => a + q[1].length + 1, 0); if (cur.length && pj + k[1].length > maks) baris.push([k]); else cur.push(k); });
      const kini = kata[kata.length - 1], y0 = y - ((baris.length - 1) * F * 1.12) / 2;
      let s = `<g font-family="DejaVu Sans, Arial, sans-serif" font-weight="900" text-anchor="middle">`;
      baris.forEach((bs, bi) => {
        const yy = y0 + bi * F * 1.12;
        const isi = bs.map((k) => { const pol = k[1].replace(/[^\p{L}\p{N}]/gu, "").toLowerCase(), sw = o.sorot && o.sorot[pol]; const c = sw || (k === kini ? "#ffd23f" : "#ffffff"); const pop = k === kini ? 1 + 0.18 * clamp(1 - (t - k[0]) / 0.15) : 1; return `<tspan fill="${c}" font-size="${F * pop}">${esc(k[1])}</tspan>`; }).join(" ");
        s += `<text x="540" y="${yy}" font-size="${F}" stroke="${INK}" stroke-width="18" stroke-linejoin="round" paint-order="stroke">${isi}</text>`;
      });
      return s + "</g>";
    }).join("");
  }

  // meteran keringat di sisi kanan (waktu absolut): C.meteran = {at, sampai, nilai:[[t,0..1]], label, tanda:[..]}
  function meteran(M, t) {
    if (t < (M.at || 0) || (M.sampai != null && t > M.sampai)) return "";
    const tl = t - (M.at || 0), op = clamp(tl / 0.4) * (M.sampai != null ? clamp((M.sampai - t) / 0.4) : 1);
    const n = v(M.nilai, t, 1, 0), x = 930, y0 = 1180, y1 = 560, h = y0 - y1, yy = y0 - h * n;
    const tanda = M.tanda || ["mata kaki", "lutut", "pinggang", "mulut"], posisi = M.posisi || [0.08, 0.25, 0.48, 1];
    let s = `<g opacity="${op}" font-family="DejaVu Sans, Arial, sans-serif" font-weight="800">`;
    s += `<rect x="${x - 34}" y="${y1 - 20}" width="68" height="${h + 40}" rx="34" fill="${INK}" opacity=".7"/>`;
    s += `<rect x="${x - 22}" y="${yy}" width="44" height="${y0 - yy + 8}" rx="22" fill="#ff9a3a"/>`;
    tanda.forEach((tk, i) => { const ty = y0 - h * posisi[i], aktif = n >= posisi[i] - 0.01; s += `<line x1="${x - 34}" y1="${ty}" x2="${x - 54}" y2="${ty}" stroke="#fff" stroke-width="4"/><text x="${x - 62}" y="${ty + 10}" font-size="30" text-anchor="end" fill="${aktif ? "#ffd27a" : "#fff"}" stroke="${INK}" stroke-width="8" paint-order="stroke">${esc(tk)}</text>`; });
    const tanya = n < 0.02 || M.tanya;
    s += `<text x="${x}" y="${y1 - 46}" font-size="34" text-anchor="middle" fill="#fff" stroke="${INK}" stroke-width="8" paint-order="stroke">${esc(M.label || "Keringatmu")}</text>`;
    if (tanya) s += `<text x="${x}" y="${(y0 + y1) / 2 + 30}" font-size="96" text-anchor="middle" fill="#fff" stroke="${INK}" stroke-width="10" paint-order="stroke" opacity="${0.6 + 0.4 * Math.sin(t * 4)}">?</text>`;
    return s + "</g>";
  }

  // penanda urutan: C.urutan = {at, sampai, n:7, aktif:[[t, k]], rahasia: indeks yang tampil "?" sampai aktif}
  function urutan(U, t) {
    if (t < (U.at || 0) || (U.sampai != null && t > U.sampai)) return "";
    const op = clamp((t - (U.at || 0)) / 0.4) * (U.sampai != null ? clamp((U.sampai - t) / 0.4) : 1);
    const n = U.n || 7, k = v(U.aktif, t, 1, 0), gap = 118, x0 = 540 - (gap * (n - 1)) / 2, y = 232;
    let s = `<g opacity="${op}" font-family="DejaVu Sans, Arial, sans-serif" font-weight="800" text-anchor="middle">`;
    for (let i = 1; i <= n; i++) { const x = x0 + (i - 1) * gap, on = k >= i, kini = Math.round(k) === i && on, r = kini ? 46 + 4 * Math.sin(t * 6) : 40;
      s += `<circle cx="${x}" cy="${y}" r="${r}" fill="${on ? (kini ? "#ffd27a" : "#7fd3e8") : "#1d1520"}" stroke="${on ? "#fff" : "#7a6a80"}" stroke-width="5" opacity="${on ? 1 : 0.75}"/>`;
      s += `<text x="${x}" y="${y + 15}" font-size="42" fill="${on ? "#1d1520" : "#cbbfd0"}">${i === U.rahasia && !on ? "?" : i}</text>`; }
    return s + "</g>";
  }

  // gelembung percakapan: C.dialog = [{t0, t1, kata:[[t, kata]], x, y, ekor:[x, y], nama}] (waktu absolut)
  function gelembung(D, t) {
    return (D || []).map((o) => {
      if (t < o.t0 - 0.15 || t > o.t1 + 0.5 || (o.habis != null && t >= o.habis)) return "";
      const op = clamp((t - o.t0 + 0.15) / 0.2) * clamp((o.t1 + 0.5 - t) / 0.25), pop = 1 + 0.08 * clamp(1 - (t - o.t0 + 0.15) / 0.25);
      const kata = o.kata, F = o.ukuran || 54, maks = o.maks || 20, baris = [[]];
      kata.forEach((k, i) => { const cur = baris[baris.length - 1], pj = cur.reduce((a, j) => a + kata[j][1].length + 1, 0); if (cur.length && pj + k[1].length > maks) baris.push([i]); else cur.push(i); });
      let kini = -1; kata.forEach((k, i) => { if (t >= k[0]) kini = i; });
      const lebarBaris = baris.map((bs) => bs.reduce((a, j) => a + kata[j][1].length + 1, 0) * F * 0.62);
      const W = Math.min(960, Math.max(...lebarBaris) + 90), H = baris.length * F * 1.25 + 70, x = clamp(o.x, W / 2 + 30, 1050 - W / 2), y = o.y;
      const [ex, ey] = o.ekor || [x, y + H / 2 + 80], bx = clamp(ex, x - W / 2 + 60, x + W / 2 - 60);
      let s = `<g opacity="${op}" transform="translate(${x} ${y}) scale(${pop}) translate(${-x} ${-y})" font-family="DejaVu Sans, Arial, sans-serif" font-weight="800">`;
      s += `<path d="M ${bx - 34} ${y + H / 2 - 4} L ${ex} ${ey} L ${bx + 34} ${y + H / 2 - 4} Z" fill="#fffaf0" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
      s += `<rect x="${x - W / 2}" y="${y - H / 2}" width="${W}" height="${H}" rx="${Math.min(60, H / 2)}" fill="#fffaf0" stroke="${INK}" stroke-width="7"/>`;
      s += `<rect x="${bx - 30}" y="${y + H / 2 - 12}" width="60" height="14" fill="#fffaf0"/>`;
      if (o.nama) s += `<rect x="${x - W / 2 + 24}" y="${y - H / 2 - 30}" width="${o.nama.length * 21 + 40}" height="54" rx="27" fill="${o.warna || "#ff9a3a"}" stroke="${INK}" stroke-width="5"/><text x="${x - W / 2 + 44}" y="${y - H / 2 + 8}" font-size="32" fill="${INK}">${esc(o.nama)}</text>`;
      baris.forEach((bs, bi) => {
        const yy = y - H / 2 + 35 + F * 0.95 + bi * F * 1.25;
        s += `<text x="${x}" y="${yy}" font-size="${F}" text-anchor="middle">` + bs.map((j) => `<tspan fill="${j === kini ? "#d9480f" : j < kini ? INK : "#8a7a80"}">${esc(kata[j][1])}</tspan>`).join(" ") + `</text>`;
      });
      return s + "</g>";
    }).join("");
  }

  function gambar(t) {
    let S = SH[0]; SH.forEach((s) => { if (t >= s.at) S = s; });
    const tl = t - S.at, d = Math.max(0.1, Math.min(S.akhir, window.__durasi || 1e9) - S.at);
    const p = v(S.langit, tl, d, 0), h = v(S.horizon, tl, d, 1150); MALAM = v(S.malam, tl, d, 0); PAL = PALET[S.palet] || null;
    RIM = warna("#8f9bff", "#ffb347", p); PANAS = p;
    BADAN = C.badan === "siluet" ? "#3b2a40" : warna("#6b5560", "#8a4a36", p); // tanah liat berdebu: kelabu saat bangkit, kemerahan terbakar saat terik
    BAYANG = PAL ? campur(warna(PAL.tanah[1], "#1d1520", 0.55), "#0b1030", MALAM) : CERAH ? campur(warna("#8a5a44", "#9a5a36", p), "#0b1030", MALAM) : warna("#4a3a48", "#5a3328", p);
    let z = v(S.kamera && S.kamera.z, tl, d, 1), kx = v(S.kamera && S.kamera.x, tl, d, 540), ky = v(S.kamera && S.kamera.y, tl, d, 960);
    ((S.kamera && S.kamera.hentak) || []).forEach(([th, bs]) => { if (tl >= th) z *= 1 + bs * balik((tl - th) / 0.16, 1.6); }); // zoom hentak: [[detik, besar 0.08-0.12]], lalu ditahan
    ((S.kamera && S.kamera.guncang) || []).forEach(([th, px]) => { const q = tl - th; if (q >= 0 && q < 0.4) { kx += (px * Math.exp(-q * 12) * Math.sin(q * 70)) / z; ky += (px * Math.exp(-q * 12) * Math.cos(q * 55)) / z; } });
    let isi = LATAR.langit(p) + `<defs><filter id="rim" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="m"/><feFlood flood-color="${INK}"/><feComposite in2="m" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="rimU" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="m"/><feFlood flood-color="${INK}"/><feComposite in2="m" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="kb8" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter><filter id="kb4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter></defs>`;
    (S.benda || []).filter((o) => o.jenis === "bintang" || o.jenis === "bulan" || o.belakang).forEach((o) => { isi += o.hias ? `<g data-hias="1">${benda(o, tl, d)}</g>` : benda(o, tl, d); });
    if (S.latar_gambar) { // lukisan latar (AI) penuh layar; S.redup 0-1 menggelapkan agar tokoh menonjol
      isi += `<image href="${S.latar_gambar}" x="0" y="0" width="1080" height="1920" preserveAspectRatio="xMidYMid slice"/>`;
      if (S.redup) isi += `<rect width="1080" height="1920" fill="#000" opacity="${v(S.redup, tl, d, 0)}"/>`;
    } else if (S.ruang) isi += LATAR.ruang(S.ruang, t);
    else { if (S.matahari) isi += LATAR.matahari(S.matahari, tl, d);
    if (CERAH && !PAL) isi += LATAR.cakrawala(h, tl); isi += LATAR.tanah(h, p, S.tanah || C.tanah); }
    if (S.panas) isi += LATAR.panas(tl, h, v(S.panas, tl, d, 1));
    if (S.naungan) isi += naungan(S.naungan, tl, d);
    if (S.retak) isi += retak(S.retak, tl, d);
    if (S.resap) isi += resap(S.resap, tl, d, h);
    if (S.kerumunan) isi += LATAR.kerumunan(S.kerumunan, h, tl);
    (S.benda || []).filter((o) => !(o.jenis === "bintang" || o.jenis === "bulan" || o.belakang) && !o.depan).forEach((o) => { isi += o.hias ? `<g data-hias="1">${benda(o, tl, d)}</g>` : benda(o, tl, d); });
    const serahList = S.serah_terima ? (Array.isArray(S.serah_terima) ? S.serah_terima : [S.serah_terima]) : [];
    window.__tanganBoneka = {};
    window.__catatSerahTerima = window.__catatSerahTerima || [];
    const lintasanSerah = serahList.map((r) => {
      const asal = (S.boneka || [])[r.dari], tujuan = (S.boneka || [])[r.ke];
      if (!asal || !tujuan) return { r, galat: "tokoh pemberi/penerima tidak ditemukan" };
      const awal = posisiTanganBawaan(asal, tl, d);
      const tujuanDenganBenda = Object.assign({}, tujuan, { pose: "pegang_" + r.benda });
      const akhir = posisiTanganBawaan(tujuanDenganBenda, tl, d);
      const tengah = [(awal[0] + akhir[0]) / 2, (awal[1] + akhir[1]) / 2];
      const lama = Math.max(0.1, Number(r.durasi) || 1.2), q0 = clamp((tl - (Number(r.at) || 0)) / lama);
      const halusSerah = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
      let posisi;
      if (q0 < 0.25) { const q = halusSerah(q0 / 0.25); posisi = [mix(awal[0], tengah[0], q), mix(awal[1], tengah[1], q)]; }
      else if (q0 <= 0.75) posisi = tengah;
      else { const q = halusSerah((q0 - 0.75) / 0.25); posisi = [mix(tengah[0], akhir[0], q), mix(tengah[1], akhir[1], q)]; }
      return { r, awal, tengah, akhir, posisi, fase: q0,
        aktif: tl >= (Number(r.at) || 0) && tl <= (Number(r.at) || 0) + lama };
    });
    (S.boneka || []).forEach((b, i) => {
      // Ikatan kendaraan membuat pengendara mengikuti posisi motor setiap frame.
      // Setelah lepas_kendaraan_at, lintasan tubuh mengambil alih untuk adegan jatuh.
      const waktuLepas = b.lepas_kendaraan_at == null ? b.lepas : b.lepas_kendaraan_at;
      const K = waktuLepas != null && tl >= waktuLepas ? null : kaitDunia(S, b, tl, d);
      let tokoh = b;
      if (K) { // titik kait: pinggul di dudukan (pinggul boneka duduk = 130 px di atas kaki, skala s)
        const sb = b.s != null ? v(b.s, tl, d, 1) : K.skala;
        tokoh = Object.assign({}, b, { x: K.duduk[0], y: K.duduk[1] + 130 * sb, s: sb });
        if (K.sudut === "samping") Object.assign(tokoh, { profil: true, cermin: K.arah < 0, pose: b.pose || "duduk_samping", _kaitDunia: K });
        else tokoh.pose = b.pose || "duduk";
      }
      tokoh = Object.assign({}, tokoh);
      tokoh.id = i;
      for (const lintas of lintasanSerah) {
        const r = lintas.r, mulai = Number(r.at) || 0, akhir = mulai + Math.max(0.1, Number(r.durasi) || 1.2);
        if (i === r.dari) {
          if (tl >= mulai) tokoh._serahPegang = null;
          if (lintas.aktif && lintas.fase <= 0.75) tokoh._serahTarget = lintas.posisi;
        }
        if (i === r.ke) {
          if (lintas.aktif && lintas.fase >= 0.25) tokoh._serahTarget = lintas.posisi;
          else if (tl > akhir) tokoh._serahPegang = r.benda;
        }
      }
      const bd = BADAN, by = BAYANG;
      if (CERAH && tokoh.gaya === "siluet") { BADAN = ["#b98262", "#a7806e", "#c79a74", "#9c7a68"][i % 4]; BAYANG = "#d9b08a"; }
      if (tokoh.gaya === "dajjal") BADAN = tokoh.baju || "#201a26"; else if (PAL && (tokoh.baju || C.baju)) BADAN = tokoh.baju || C.baju;
      isi += boneka(tokoh, tl, d); BADAN = bd; BAYANG = by;
    });
    for (const lintas of lintasanSerah) {
      if (lintas.galat) continue;
      const r = lintas.r, mulai = Number(r.at) || 0, akhir = mulai + Math.max(0.1, Number(r.durasi) || 1.2);
      const tanganPemberi = window.__tanganBoneka[r.dari] || null;
      const tanganPenerima = window.__tanganBoneka[r.ke] || null;
      if (lintas.aktif) {
        const gambarSerah = gambarBendaSerah(r.benda, lintas.posisi[0], lintas.posisi[1], Number(r.skala) || 0.48);
        isi += gambarSerah;
        window.__catatSerahTerima.push({ t: tl, status: "berlangsung", fase: lintas.fase, benda: r.benda, posisi: lintas.posisi, titik_temu: lintas.tengah, grafis: !!gambarSerah, tangan_pemberi: tanganPemberi, tangan_penerima: tanganPenerima });
      } else if (tl < mulai) {
        window.__catatSerahTerima.push({ t: tl, status: "belum_mulai", benda: r.benda, posisi: lintas.awal, pemilik: "pemberi", tangan_pemberi: tanganPemberi, tangan_penerima: tanganPenerima });
      } else if (tl > akhir) {
        window.__catatSerahTerima.push({ t: tl, status: "selesai", benda: r.benda, posisi: lintas.akhir, pemilik: "penerima", tangan_pemberi: tanganPemberi, tangan_penerima: tanganPenerima });
      }
    }
    (S.benda || []).filter((o) => o.depan).forEach((o) => { isi += o.hias ? `<g data-hias="1">${benda(o, tl, d)}</g>` : benda(o, tl, d); });
    const nDebu = S.debu == null ? 40 : S.debu === false ? 0 : Math.round(v(S.debu, tl, d, 40)); if (nDebu > 0) isi += LATAR.debu(t, nDebu);
    const hj = v(S.hujan, tl, d, 0); if (hj > 0) { // hujan: tirai gelap tipis + garis air jatuh + percikan
      const R4 = rng(77); isi += `<rect x="-600" y="-600" width="2280" height="3200" fill="#1c2a3a" opacity="${0.22 * hj}"/>`;
      for (let i = 0; i < 160 * hj; i++) { const x0 = R4() * 1400 - 160, sp = 1500 + R4() * 700, y = ((R4() * 2400 + t * sp) % 2400) - 300, L4 = 40 + R4() * 50; isi += `<line x1="${x0 + y * 0.12}" y1="${y}" x2="${x0 + (y + L4) * 0.12}" y2="${y + L4}" stroke="#dfeeff" stroke-width="${2 + R4() * 2}" opacity="${0.35 + 0.3 * R4()}"/>`; }
      for (let i = 0; i < 30 * hj; i++) { const px = R4() * 1200 - 60, py = 1420 + R4() * 500, q = (t * 2 + R4()) % 1; isi += `<ellipse cx="${px}" cy="${py}" rx="${4 + q * 22}" ry="${1.5 + q * 6}" fill="none" stroke="#dfeeff" stroke-width="2" opacity="${0.6 * (1 - q)}"/>`; }
    }
    const geser = `translate(${540 - kx * z} ${960 - ky * z}) scale(${z})`;
    const potong = S.glitch || C.glitch || C.kilat === false || S.kilat === false ? 0 : clamp(1 - tl / 0.18); // kilat hitam singkat saat pindah shot (cerita.kilat:false = potongan langsung)
    // transisi glitch: awal shot (S.glitch / C.glitch) atau detik absolut C.glitch_t = [t,...]; durasi 0,3 dtk
    let gl = 0; if ((S.glitch || C.glitch) && S.at > 0 && S.glitch !== false) gl = clamp(1 - tl / 0.3); (C.glitch_t || []).forEach((g0) => { if (t >= g0 && t < g0 + 0.3) gl = Math.max(gl, 1 - (t - g0) / 0.3); });
    let adegan = `<g transform="${geser}">${isi}</g>`;
    if (gl > 0.02) {
      const R = rng(Math.floor(t * 30) * 13 + 7), n = 9; let st = `<defs><g id="scn">${adegan}</g>`;
      for (let i = 0; i < n; i++) { const y0 = R() * 1920, h = 30 + R() * 220; st += `<clipPath id="gc${i}"><rect x="0" y="${y0}" width="1080" height="${h}"/></clipPath>`; }
      st += `</defs><use href="#scn"/>`;
      const R2 = rng(Math.floor(t * 30) * 13 + 7); for (let i = 0; i < n; i++) { R2(); R2(); const dx = (R() - 0.5) * 160 * gl; st += `<g clip-path="url(#gc${i})"><use href="#scn" transform="translate(${dx} 0)"/><rect width="1080" height="1920" fill="${i % 2 ? "#00e5ff" : "#ff2a6d"}" opacity="${0.22 * gl}"/></g>`; }
      st += `<use href="#scn" transform="translate(${-14 * gl} 0)" opacity="${0.35 * gl}" style="mix-blend-mode:screen"/>`;
      for (let i = 0; i < 40; i++) st += `<rect x="${R() * 1080}" y="${R() * 1920}" width="${20 + R() * 80}" height="${8 + R() * 30}" fill="${["#fff", "#ff2a6d", "#00e5ff", "#000"][i % 4]}" opacity="${0.6 * gl}"/>`;
      adegan = st;
    }
    lapis.innerHTML = `<svg width="1080" height="1920" viewBox="0 0 1080 1920">${adegan}
      <rect width="1080" height="1920" fill="url(#vg)"/>${S.at > 0 ? `<rect width="1080" height="1920" fill="#000" opacity="${potong * 0.85}"/>` : ""}${C.label ? `<g font-family="DejaVu Sans, Arial, sans-serif" font-weight="800"><rect x="${540 - C.label.length * 11}" y="118" width="${C.label.length * 22}" height="52" rx="26" fill="${INK}" opacity=".7"/><text x="540" y="154" font-size="32" text-anchor="middle" fill="#ffd27a">${esc(C.label)}</text></g>` : ""}${C.urutan ? urutan(C.urutan, t) : ""}${C.meteran ? [].concat(C.meteran).map((M) => meteran(M, t)).join("") : ""}${teks(S.teks, tl)}${tengah(C.tengah, t)}${gelembung(C.dialog, t)}</svg>`;
  }

  const lama = window.setT;
  window.setT = (t) => { lama(t); gambar(t); };
  window.setT(0);
})();
