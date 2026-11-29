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
  let rendererPose;
  const poseKini = (...args) => rendererPose.poseKini(...args);
  const { KAIT, kaitDunia, ik2, keT, putarTitik, tanganDunia, targetTanganLokal, posisiTanganBawaan } = window.buatRendererKait({ v, clamp, poseKini });
  rendererPose = window.buatRendererPose({ clamp, mix, halus, sentak: (...args) => sentak(...args), BADAN, warna, ik2, keT, rng, INK, bajuDetail });
  const { POSE, poseGerak, isiPose, paduPose, rangka } = rendererPose;


  // ---- RANGKA BERSENDI (6 Nov): boneka.pose = nama | {sendi...} | [[t, nama|{...}], ...] (relatif shot; transisi `lama` 0,45 dtk)
  // sendi: turun (pinggul turun, px), badan (condong, derajat), kepala (miring), la/ra = [lengan atas, lengan bawah] sudut dari arah bawah (+ = keluar/naik ke samping),
  // lk/rk = [paha, betis] (+ = keluar), pp/pk = panjang paha/betis (0-1; paha pendek = menghadap kamera saat duduk), guling (rebah, derajat), depan (tangan di depan wajah),
  // pegang (hp|buku|gelas di tangan kanan), lambai (0-1). Pose bebas: tulis sendi langsung, atau {dari:"duduk", ra:[..]}.
  // Pose dan evaluator gerak dimiliki modul cerita_pose.js.
  // ---- TOKOH HIDUP (13 Nov 2026): cerita.hidup:true (atau boneka.hidup) -> pose loncat + tahan, wajah berganti, lip-sync vokal, idle, reaksi ----
  const balik = (u, c = 2.0) => { u = clamp(u); const q = u - 1; return 1 + (c + 1) * q * q * q + c * q * q; }; // kebablasan lalu mengendap
  const sentak = (u) => { u = clamp(u); return u < 0.18 ? -0.1 * Math.sin((Math.PI * u) / 0.18) : balik((u - 0.18) / 0.82, 1.9); }; // ancang-ancang -> loncat -> endap
  function vs(x, t, bawaan, lama = 0.13) { // kunci [[t,angka]]: nilai pindah cepat tepat di waktu kunci lalu DITAHAN (bukan meluncur pelan)
    if (x == null) return bawaan; if (!Array.isArray(x)) return x; if (!Array.isArray(x[0])) return x[0];
    let cur = x[0][1]; for (let i = 1; i < x.length; i++) { if (t < x[i][0]) break; cur = mix(cur, x[i][1], balik((t - x[i][0]) / lama, 1.3)); }
    return cur;
  }
  const kunciAkhir = (x, t) => { let r = -9; if (Array.isArray(x) && Array.isArray(x[0])) x.forEach(([k], i) => { if (i > 0 && t >= k) r = k; }); return r; };
  const rendererWajah = window.buatRendererWajah({ clamp, mix, warna, rng, v, balik, INK, KULIT });
  // wajah: a = alis [dalam, luar] (+ = turun), ay = tinggi alis, mr = skala mata, pu = skala pupil, kl = kelopak 0-1, lirik [x,y], mu = mulut; L/R menimpa satu sisi (L = kiri layar)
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
  // Perhitungan rangka disediakan modul cerita_pose.js.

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
    const pakaian = rendererWajah.siapkanPakaian({ b, t, d, nafas, ayun, BADAN, KULIT });
    const { P, KLB, BD, WC, bawahP, GM, SH, KB, BLK } = pakaian;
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
    let g = pakaian.g;
    const { tangan, LBD, LW, lenganKiri } = pakaian;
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
    const kepala = rendererWajah.gambarKepala({
      b, t, d, nafas, arah, tunduk, mata, wajah, keringat, HD, H, ta, P, KLB, BADAN, KB, BAYANG, PANAS,
    });
    let k = kepala.k;
    const { hx, hy, ex, ey, muka } = kepala;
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
