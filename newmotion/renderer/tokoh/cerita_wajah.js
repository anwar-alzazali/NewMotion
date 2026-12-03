/* Renderer wajah, lip-sync, dan pakaian tokoh. Geometri dipertahankan dari renderer lama. */
(function () {
  window.buatRendererWajah = function ({ clamp, mix, warna, rng, v, balik, INK, KULIT, esc }) {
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
  // Ekspresi campuran menerima {"marah": 0.6, "takut": 0.4}; bobot dinormalisasi.
  function dataWajah(wajah) {
    if (typeof wajah === "string") return WJ[wajah] || WJ.netral;
    if (!wajah || typeof wajah !== "object" || Array.isArray(wajah)) return WJ.netral;
    const entri = Object.entries(wajah).filter(([nama, bobot]) => WJ[nama] && Number.isFinite(bobot) && bobot > 0);
    const total = entri.reduce((n, [, bobot]) => n + bobot, 0);
    if (!total) return WJ.netral;
    const hasil = { a: [0, 0], ay: 0, mr: 0, pu: 0, kl: 0, sen: 0, lirik: [0, 0] };
    for (const [nama, bobot] of entri) {
      const w = bobot / total, e = WJ[nama];
      for (const k of ["ay", "kl", "sen"]) hasil[k] += (e[k] || 0) * w;
      hasil.mr += (e.mr == null ? 1 : e.mr) * w; hasil.pu += (e.pu == null ? 1 : e.pu) * w;
      for (let i = 0; i < 2; i++) { hasil.a[i] += (e.a || [0, 0])[i] * w; hasil.lirik[i] += (e.lirik || [0, 0])[i] * w; }
    }
    hasil.mata = entri.reduce((a, b) => b[1] > a[1] ? b : a)[0] ? WJ[entri.reduce((a, b) => b[1] > a[1] ? b : a)[0]].mata : undefined;
    hasil.mu = WJ[entri.reduce((a, b) => b[1] > a[1] ? b : a)[0]].mu;
    return hasil;
  }
  function mukaSamping(b, wajah, mata, kedip, ta, cewek) {
    const W = dataWajah(wajah), cx = 38, cy = 2, r = 11 * (W.mr || 1);
    const alis = W.a || [0, 0], tebal = cewek ? 5 : 7;
    let k = "";
    if (W.mata === "lengkung" || mata === "tutup" || kedip) {
      k += `<path d="M ${cx - 12} ${cy + 4} Q ${cx} ${cy - 10} ${cx + 13} ${cy + 3}" fill="none" stroke="${INK}" stroke-width="${tebal}" stroke-linecap="round"/>`;
    } else {
      k += `<ellipse cx="${cx}" cy="${cy}" rx="${r}" ry="${15 * (W.mr || 1)}" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${cx + 4}" cy="${cy + 1}" r="${8 * (W.pu || 1)}" fill="${INK}"/><circle cx="${cx + 6}" cy="${cy - 3}" r="2.4" fill="#fff"/>`;
      if (W.kl > 0) k += `<path d="M ${cx - r} ${cy - 2} Q ${cx} ${cy - 15 + 18 * W.kl} ${cx + r} ${cy - 2}" fill="${b.kulit || "#d9b48c"}" stroke="${INK}" stroke-width="3"/>`;
    }
    k += `<path d="M 18 ${-36 + (W.ay || 0)} Q 34 ${-42 + (alis[0] + alis[1]) / 2} 49 ${-34 + (W.ay || 0) + alis[1]}" fill="none" stroke="${INK}" stroke-width="${tebal}" stroke-linecap="round"/>`;
    const mx = 50, my = 43, sen = W.sen || 0;
    if (!b._uc) b._uc = susunUcap(b.ucap);
    let bt = null, amp = 1;
    for (const seg of b._uc) if (ta >= seg[0] && ta < seg[1]) { bt = seg[2]; amp = seg[3]; break; }
    if (!bt && (b.bicara || []).some(([a, z]) => ta >= a && ta <= z)) {
      const R = rng(Math.floor(ta * 7.5) * 31 + (b.id || 0));
      bt = ["a", "e", "o", "m", "a", "i", "u", "e"][Math.floor(R() * 8)];
    }
    if (cewek && !bt && (typeof wajah === "string" ? ["netral", "lega", "senang"].includes(wajah) : false))
      k += `<path d="M ${mx - 9} ${my} Q ${mx} ${my + 5} ${mx + 9} ${my}" fill="none" stroke="#7a3a3a" stroke-width="4.5" stroke-linecap="round"/>`;
    else k += mulutH(bt || W.mu, mx, my, amp, sen, ta);
    return k;
  }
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
    const { wajah, mata, ex, ey, arah, tunduk, t, H, kl } = o, W = dataWajah(wajah), id = b.id || 0; let k = "";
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
    // Evaluator pose/gerak dan rangka disediakan cerita_pose.js.
  // gambar badan bersendi (kaki di tanah, badan + lengan dalam bingkai T). Mengembalikan {g, depan, T, kepala, guling}
  // detail baju (7 Nov, akun komedi): kaus|koko|gamis|jaket{logo,aksen}|kemeja{motif batik}|daster|hoodie|blazer + handuk leher; gm = gemuk 0-1
  function bajuDetail(P, BD, n, gm, blk) {
    const G = (f) => warna(BD, "#000000", f), W = 70 + 30 * gm, j = P.jenis;
    let s = "";
    if (blk) { // (27 Nov) tampak belakang: tanpa kerah, kancing, celah dada, atau kalung; hanya garis punggung tipis
      s += `<path d="M -30 ${-404 + n} Q 0 ${-398 + n} 30 ${-404 + n}" fill="none" stroke="${G(0.3)}" stroke-width="5"/>`;
      if (P.handuk) s += `<path d="M -56 ${-398 + n} Q 0 ${-376 + n} 56 ${-398 + n}" stroke="${P.handuk}" stroke-width="24" fill="none" stroke-linecap="round"/>`;
      if (P.rompi) s += `<path d="M -66 ${-392 + n} L 66 ${-392 + n} Q 76 ${-300 + n} 62 ${-196 + n} L -62 ${-196 + n} Q -76 ${-300 + n} -66 ${-392 + n} Z" fill="${P.rompi}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`; // rompi opt-in (tampak belakang: satu panel)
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
    if (P.rompi) { // rompi opt-in (pakaian.rompi = warna): dua panel di kiri-kanan dada, celah tengah tetap terbuka memperlihatkan baju dalam
      const R = (m) => `<path d="M ${m * 68} ${-392 + n} L ${m * 26} ${-392 + n} L ${m * 26} ${-196 + n} L ${m * 62} ${-196 + n} Q ${m * 74} ${-300 + n} ${m * 68} ${-392 + n} Z" fill="${P.rompi}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
      s += R(-1) + R(1);
    }
    if (P.kalung === "usekh") { // kalung lebar raja Mesir kuno: pita setengah lingkaran berlapis emas-biru-merah di bahu dan dada
      [["#e2b13c", 0], ["#1f3f8a", 15], ["#e2b13c", 28], ["#b8402e", 41], ["#e2b13c", 52]].forEach(([c, r]) => { s += `<path d="M ${-34 - r} ${-404 + n} Q 0 ${-370 + n + r * 1.4} ${34 + r} ${-404 + n}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/>`; });
      s += `<path d="M -88 ${-404 + n} Q 0 ${-290 + n} 88 ${-404 + n}" fill="none" stroke="${INK}" stroke-width="4"/>`;
    }
    if (P.handuk) { const H = P.handuk; s += `<path d="M -56 ${-398 + n} Q 0 ${-366 + n} 56 ${-398 + n}" stroke="${H}" stroke-width="24" fill="none" stroke-linecap="round"/><rect x="28" y="${-402 + n}" width="30" height="104" rx="8" fill="${H}" stroke="${warna(H, "#000000", 0.3)}" stroke-width="3" transform="rotate(-6 43 ${-400 + n})"/><path d="M 28 ${-310 + n} l 30 -3" stroke="#e03131" stroke-width="5" transform="rotate(-6 43 ${-400 + n})"/>`; }
    return s;
  }


    function siapkanPakaian({ b, t, d, nafas, ayun, BADAN, KULIT }) {
    // pakaian (5 Nov): b.pakaian = {jenis: koko|kaus|gamis, warna, bawah: sarung|celana|gamis, bawah_warna, motif: kotak|polos, peci: warna|false}
    const P = b.pakaian && b.gaya !== "siluet" ? b.pakaian : null, KLB = b.kulit || (b.gaya === "anwar" ? "#dca779" : KULIT);
    const BD = P ? (P.warna || "#ece6d6") : BADAN, WC = P ? (P.bawah_warna || "#2f4a6a") : BADAN, bawahP = P ? (P.bawah || (P.jenis === "gamis" || P.jenis === "daster" || P.jenis === "jubah" ? "gamis" : "sarung")) : "";
    const GM = v(b.gemuk, t, d, 0), SH = 62 + 26 * GM, KB = b.kepala_besar || 1;
    const kaki = (dx, a, w = BADAN, tb = 44) => `<line x1="${dx}" y1="-200" x2="${dx + Math.sin((a * Math.PI) / 180) * 200}" y2="${-200 + Math.cos((a * Math.PI) / 180) * 200}" stroke="${w}" stroke-width="${tb}" stroke-linecap="round"/>`;
    const BLK = !b.profil && !!v(b.belakang, t, d, false); // tampak belakang: pakaian tanpa detail depan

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

      return { P, KLB, BD, WC, bawahP, GM, SH, KB, BLK, g, tangan, LBD, LW, lenganKiri };
    }

    function gambarKepala({ b, t, d, nafas, arah, tunduk, mata, wajah, keringat, kedip, HD, H, ta, P, KLB, BADAN, KB, BAYANG, PANAS }) {
    // Pertahankan nilai opt-in dari data tokoh walau pemanggil belum meneruskannya sebagai argumen.
    keringat = Math.max(Number(keringat) || 0, Number(b && b.keringat) || 0);
    // kepala
    const hx = arah * 10, hy = -492 - (KB - 1) * 96 + nafas + tunduk * 14 + (H ? H.ky : 0), ex = arah * 24, ey = tunduk * 14 + (mata === "atas" ? -8 : mata === "bawah" ? 8 : 0);
    let k = b.profil === "kanan" || b.profil === true || b.profil === "kiri"
      ? `<path d="M -4 ${-414 + nafas} L 34 ${-414 + nafas} L 42 ${-374 + nafas} L 2 ${-370 + nafas} Z" fill="${P ? KLB : BADAN}"/>`
      : `<rect x="-22" y="${-410 + nafas}" width="44" height="40" fill="${P ? KLB : BADAN}"/>`;
    k += `<g transform="translate(${hx} ${hy}) rotate(${arah * 6 + tunduk * 8}) scale(${1.28 * KB * (1 + (H ? H.pop : 0)) * (b.kepala_lebar || 1)} ${1.28 * KB * (1 + (H ? H.pop : 0))})">`; // kepala_lebar (opt-in, bawaan 1) = wajah lebih gembul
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
      k += mukaSamping(b, wajah, mata, kedip, ta, cewek);
      if (cewek) k += `<ellipse cx="18" cy="28" rx="13" ry="7" fill="#f2a0a0" opacity=".18"/>`;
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
    }
    // Keringat berlaku untuk tampak depan dan samping, bukan hanya saat muka depan dirender.
    if (keringat > 0 && gaya !== "siluet" && !belakang) [[-62, -20, 0], [58, -34, 0.7], [-50, 10, 1.4], [40, -60, 0.4], [-30, -64, 1.1], [64, 14, 0.9]].slice(0, keringat > 1 ? 6 : 3).forEach(([dx, dy, ph]) => { const q = ((t * 0.9 + ph) % 1.6) / 1.6; k += `<path data-keringat="${keringat}" transform="translate(${dx} ${dy + q * 70})" d="M 0 -12 Q 9 2 0 8 Q -9 2 0 -12 Z" fill="#9fdcff" stroke="${INK}" stroke-width="3" opacity="${Math.min(1, keringat) * (1 - q)}"/>`; });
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

      return { k, muka, hx, hy, ex, ey, KL, gaya, belakang };
    }

    return { mukaHidup, simbolH, bajuDetail, siapkanPakaian, gambarKepala };
  };
})();
