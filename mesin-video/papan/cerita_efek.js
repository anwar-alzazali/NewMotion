/* Renderer efek umum dan transisi panggung. Parameter, seed, dan waktu mengikuti renderer asal. */
(function () {
  window.buatRendererEfek = function ({ clamp, rng, v, balik, warna, INK }) {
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

    // Gabungkan efek permukaan tanah dalam urutan lapisan yang sama seperti renderer asal.
    function lapisanTanah(S, tl, d, h) {
      let s = "";
      if (S.naungan) s += naungan(S.naungan, tl, d);
      if (S.retak) s += retak(S.retak, tl, d);
      if (S.resap) s += resap(S.resap, tl, d, h);
      return s;
    }

    function lidah(x, y, w, h, ph, fill, op = 1) { // (16 Nov) satu lidah api berbentuk tetes, ujung bergoyang
        const sx = Math.sin(ph) * w * 0.18, sx2 = Math.sin(ph * 1.7 + 1) * w * 0.12;
        return `<path d="M ${x - w / 2} ${y} C ${x - w / 2} ${y - h * 0.45} ${x - w * 0.15 + sx2} ${y - h * 0.6} ${x + sx} ${y - h} C ${x + w * 0.2 + sx2} ${y - h * 0.62} ${x + w / 2} ${y - h * 0.45} ${x + w / 2} ${y} Q ${x} ${y + w * 0.25} ${x - w / 2} ${y} Z" fill="${fill}" opacity="${op}"/>`;
      }

    // Hujan tetap memakai seed 77 dan waktu absolut video, bukan waktu relatif shot.
    function hujan(S, t, tl, d) {
      const hj = v(S.hujan, tl, d, 0);
      if (hj <= 0) return "";
      const R4 = rng(77);
      let s = `<rect x="-600" y="-600" width="2280" height="3200" fill="#1c2a3a" opacity="${0.22 * hj}"/>`;
      for (let i = 0; i < 160 * hj; i++) { const x0 = R4() * 1400 - 160, sp = 1500 + R4() * 700, y = ((R4() * 2400 + t * sp) % 2400) - 300, L4 = 40 + R4() * 50; s += `<line x1="${x0 + y * 0.12}" y1="${y}" x2="${x0 + (y + L4) * 0.12}" y2="${y + L4}" stroke="#dfeeff" stroke-width="${2 + R4() * 2}" opacity="${0.35 + 0.3 * R4()}"/>`; }
      for (let i = 0; i < 30 * hj; i++) { const px = R4() * 1200 - 60, py = 1420 + R4() * 500, q = (t * 2 + R4()) % 1; s += `<ellipse cx="${px}" cy="${py}" rx="${4 + q * 22}" ry="${1.5 + q * 6}" fill="none" stroke="#dfeeff" stroke-width="2" opacity="${0.6 * (1 - q)}"/>`; }
      return s;
    }

    // Kamera: zoom dasar, hentakan zoom, lalu guncangan teredam.
    function kamera(S, tl, d) {
      let z = v(S.kamera && S.kamera.z, tl, d, 1), kx = v(S.kamera && S.kamera.x, tl, d, 540), ky = v(S.kamera && S.kamera.y, tl, d, 960);
      ((S.kamera && S.kamera.hentak) || []).forEach(([th, bs]) => { if (tl >= th) z *= 1 + bs * balik((tl - th) / 0.16, 1.6); });
      ((S.kamera && S.kamera.guncang) || []).forEach(([th, px]) => { const q = tl - th; if (q >= 0 && q < 0.4) { kx += (px * Math.exp(-q * 12) * Math.sin(q * 70)) / z; ky += (px * Math.exp(-q * 12) * Math.cos(q * 55)) / z; } });
      return { z, kx, ky };
    }

    function kilat(S, C, tl) {
      return S.glitch || C.glitch || C.kilat === false || S.kilat === false ? 0 : clamp(1 - tl / 0.18);
    }

    // Glitch deterministik: seed mengikuti frame 30 fps dan tetap identik antar-render.
    function glitch(adegan, S, C, t, tl) {
      let gl = 0;
      if ((S.glitch || C.glitch) && S.at > 0 && S.glitch !== false) gl = clamp(1 - tl / 0.3);
      (C.glitch_t || []).forEach((g0) => { if (t >= g0 && t < g0 + 0.3) gl = Math.max(gl, 1 - (t - g0) / 0.3); });
      if (gl <= 0.02) return adegan;
      const R = rng(Math.floor(t * 30) * 13 + 7), n = 9;
      let st = `<defs><g id="scn">${adegan}</g>`;
      for (let i = 0; i < n; i++) { const y0 = R() * 1920, h = 30 + R() * 220; st += `<clipPath id="gc${i}"><rect x="0" y="${y0}" width="1080" height="${h}"/></clipPath>`; }
      st += `</defs><use href="#scn"/>`;
      const R2 = rng(Math.floor(t * 30) * 13 + 7);
      for (let i = 0; i < n; i++) { R2(); R2(); const dx = (R() - 0.5) * 160 * gl; st += `<g clip-path="url(#gc${i})"><use href="#scn" transform="translate(${dx} 0)"/><rect width="1080" height="1920" fill="${i % 2 ? "#00e5ff" : "#ff2a6d"}" opacity="${0.22 * gl}"/></g>`; }
      st += `<use href="#scn" transform="translate(${-14 * gl} 0)" opacity="${0.35 * gl}" style="mix-blend-mode:screen"/>`;
      for (let i = 0; i < 40; i++) st += `<rect x="${R() * 1080}" y="${R() * 1920}" width="${20 + R() * 80}" height="${8 + R() * 30}" fill="${["#fff", "#ff2a6d", "#00e5ff", "#000"][i % 4]}" opacity="${0.6 * gl}"/>`;
      return st;
    }

    function bayanganTokoh(C, b, gaya, naik, potong, gen, RG) {
      return (C.bayangan === false || b.bayangan === false || gaya === "siluet" || naik < 0.98 || potong > 0 || gen > 0 || (RG && RG.guling)) ? "" : `<ellipse cx="0" cy="6" rx="${b.bayangan > 0 ? b.bayangan : 92}" ry="15" fill="#000" opacity=".2"/>`;
    }

    function cahaya(p, warna) {
      return { RIM: warna("#8f9bff", "#ffb347", p), PANAS: p };
    }

    function definisiFilter() {
      return `<defs><filter id="rim" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="m"/><feFlood flood-color="${INK}"/><feComposite in2="m" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="rimU" x="-20%" y="-20%" width="140%" height="140%"><feMorphology in="SourceAlpha" operator="dilate" radius="5" result="m"/><feFlood flood-color="${INK}"/><feComposite in2="m" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="kb8" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter><filter id="kb4" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4"/></filter></defs>`;
    }

    // Transisi masuk tokoh mengembalikan delta pose; null berarti tokoh belum muncul.
    function masukTokoh(b, t) {
      const M = b.masuk, q = (t - (M.at || 0)) / (M.lama || 0.3);
      if (q < 0) return null;
      const f = balik(q, 2.2), hasil = { dx: 0, dy: 0, sc: 1, sq: 0 };
      if (M.dari === "kiri") hasil.dx -= (1 - f) * 760;
      else if (M.dari === "kanan") hasil.dx += (1 - f) * 760;
      else if (M.dari === "pop") hasil.sc *= Math.max(0.01, f);
      else hasil.dy += (1 - f) * 760;
      const q2 = t - (M.at || 0) - (M.lama || 0.3) * 0.55;
      if (q2 > 0 && q2 < 0.5) hasil.sq -= 0.09 * Math.exp(-q2 * 9) * Math.cos(q2 * 26);
      return hasil;
    }

    return { retak, resap, naungan, lapisanTanah, lidah, hujan, kamera, kilat, glitch, bayanganTokoh, cahaya, definisiFilter, masukTokoh };
  };
})();
