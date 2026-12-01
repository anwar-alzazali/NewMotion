/* Renderer teks dan komposisi tipografi untuk lapisan cerita.
   Semua fungsi mempertahankan waktu, tata letak, font, dan urutan SVG dari renderer asal. */
(function () {
  window.buatRendererTeks = function ({ clamp, halus, rng, esc, INK, balik, v }) {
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

    // Label nama tokoh berada di luar klip tubuh agar tidak terpotong.
    function labelTokoh(nama) {
      if (!nama) return "";
      const w2 = nama.length * 25 + 60;
      return `<g font-family="DejaVu Sans, Arial, sans-serif" font-weight="800" text-anchor="middle"><rect x="${-w2 / 2}" y="30" width="${w2}" height="74" rx="37" fill="#1d1520" opacity=".8"/><text y="80" font-size="44" fill="#ffe6a0">${esc(nama)}</text></g>`;
    }

    // Label panggung adalah overlay paling atas; pemanggil mempertahankan posisi lapisannya.
    function labelAdegan(label) {
      return `<g font-family="DejaVu Sans, Arial, sans-serif" font-weight="800"><rect x="${540 - label.length * 11}" y="118" width="${label.length * 22}" height="52" rx="26" fill="${INK}" opacity=".7"/><text x="540" y="154" font-size="32" text-anchor="middle" fill="#ffd27a">${esc(label)}</text></g>`;
    }

    return { sapuan, neon, teks, tengah, meteran, urutan, gelembung, labelTokoh, labelAdegan };
  };
})();
