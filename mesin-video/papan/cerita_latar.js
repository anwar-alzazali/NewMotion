/* Renderer latar dan ruang. Dipanggil oleh cerita.js melalui konteks dinamis. */
(function (global) {
  global.buatRendererLatar = function (ctx) {
    const esc = ctx.esc;
      const PALET = {
        siang: { langit: ["#4f9fe0", "#cfe9ff"], tanah: ["#8cbf6a", "#4f7d3a"] },
        gurun: { langit: ["#5fa8e3", "#fde9c8"], tanah: ["#efcd8a", "#c9964f"] },
        kota: { langit: ["#6cb6ea", "#e8f5ff"], tanah: ["#dcc9a6", "#b39a74"] },
        senja: { langit: ["#3b2a5a", "#ff9a5a"], tanah: ["#6a4a4a", "#33242c"] },
        malam: { langit: ["#070d24", "#1c2a52"], tanah: ["#2a3352", "#46506e"] },
        gua: { langit: ["#241d19", "#43362c"], tanah: ["#3d3229", "#211a15"] },
        pagi: { langit: ["#8fd0f5", "#fff1d6"], tanah: ["#9ccf6a", "#5f9a3a"] },
        sore: { langit: ["#f39a4a", "#ffe2a8"], tanah: ["#b9a45a", "#7a6a3a"] },
        subuh: { langit: ["#4a5a9a", "#f2b8a8"], tanah: ["#5a6a52", "#3a4636"] },
        mendung: { langit: ["#7f8b97", "#c4cad0"], tanah: ["#7a9a6a", "#4f6a46"] },
        neraka: { langit: ["#120403", "#5a1608"], tanah: ["#2a0e08", "#0c0403"] },
        gelap_malam: { langit: ["#05060f", "#1a1530"], tanah: ["#15121c", "#08070c"] },
        // (27 Nov) tepi laut: langit sesuai waktu, tanah pasir
        pantai_pagi: { langit: ["#8fd0f5", "#ffe9c4"], tanah: ["#f0d49a", "#c9a46a"] },
        pantai_siang: { langit: ["#4f9fe0", "#d6efff"], tanah: ["#f0d49a", "#c9a46a"] },
        pantai_sore: { langit: ["#f39a4a", "#ffe2a8"], tanah: ["#e0b97a", "#a8824a"] },
        pantai_badai: { langit: ["#2a3240", "#6a7684"], tanah: ["#8a7a62", "#4e4436"] },
      };

      function langit(p) {
        const L0 = ctx.CERAH ? ["#f6c26a", "#f39a3c"] : ["#2b1d3d", "#b8321c"], L1 = ctx.CERAH ? ["#fff3d6", "#ffe0a0"] : ["#8a5a6a", "#ffb04a"], T0 = ctx.CERAH ? ["#f2d6a2", "#f0c584"] : ["#b89a9a", "#e9a77d"], T1 = ctx.CERAH ? ["#d9a86a", "#cf9555"] : ["#e8d8cf", "#f4d9c2"];
        const a = ctx.campur(ctx.PAL ? ctx.warna(ctx.PAL.langit[0], ctx.PAL.langit[0], 0) : ctx.warna(L0[0], L0[1], p), "#070d24", ctx.MALAM), b = ctx.campur(ctx.PAL ? ctx.warna(ctx.PAL.langit[1], ctx.PAL.langit[1], 0) : ctx.warna(L1[0], L1[1], p), "#1c2a52", ctx.MALAM);
        return `<defs><linearGradient id="lg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
          <radialGradient id="mg"><stop offset="0" stop-color="#fffbe6"/><stop offset=".55" stop-color="#ffd27a"/><stop offset=".75" stop-color="#ff8a2a" stop-opacity=".9"/><stop offset="1" stop-color="#ff5a1a" stop-opacity="0"/></radialGradient>
          <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ctx.campur(ctx.PAL ? ctx.warna(ctx.PAL.tanah[0], ctx.PAL.tanah[0], 0) : ctx.warna(T0[0], T0[1], p), "#2a3352", ctx.MALAM)}"/><stop offset="1" stop-color="${ctx.campur(ctx.PAL ? ctx.warna(ctx.PAL.tanah[1], ctx.PAL.tanah[1], 0) : ctx.warna(T1[0], T1[1], p), "#46506e", ctx.MALAM)}"/></linearGradient>
          <radialGradient id="vg" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="${ctx.CERAH ? "#5a2a10" : "#000"}" stop-opacity="${ctx.CERAH ? 0.22 : 0.55}"/></radialGradient></defs>
          <rect x="-2000" y="-2000" width="5080" height="5920" fill="url(#lg)"/>`;
      }
      function matahari(m, t, d) {
        const r = ctx.v(m.r, t, d, 80), x = ctx.v(m.x, t, d, 540), y = ctx.v(m.y, t, d, 600);
        let s = `<circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="url(#mg)" opacity=".55"/>`;
        for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + t * 0.15, r1 = r * 1.15, r2 = r * (1.6 + 0.12 * Math.sin(t * 3 + i)); s += `<line x1="${x + Math.cos(a) * r1}" y1="${y + Math.sin(a) * r1}" x2="${x + Math.cos(a) * r2}" y2="${y + Math.sin(a) * r2}" stroke="#ffe08a" stroke-width="${r * 0.08}" stroke-linecap="round" opacity=".7"/>`; }
        return s + `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff4cf" stroke="#ff9a3a" stroke-width="${Math.max(6, r * 0.06)}"/>`;
      }
      // gaya cerah: cahaya lembut di langit + berkas sinar + bukit pasir berlapis di cakrawala
      function cakrawala(h, t) {
        let s = `<defs><radialGradient id="ckg"><stop offset="0" stop-color="#fffbe8" stop-opacity=".9"/><stop offset="1" stop-color="#fff3d0" stop-opacity="0"/></radialGradient></defs><ellipse cx="540" cy="${h - 520}" rx="900" ry="620" fill="url(#ckg)" opacity="${0.7 * (1 - ctx.MALAM)}"/>`;
        for (let i = 0; i < 6; i++) { const a = -40 + i * 16 + Math.sin(t * 0.3 + i) * 3; s += `<path d="M 540 ${h - 1400} L ${540 + Math.tan((a - 6) * Math.PI / 180) * 1500} ${h + 100} L ${540 + Math.tan((a + 6) * Math.PI / 180) * 1500} ${h + 100} Z" fill="#fffbe8" opacity="${0.07 * (1 - ctx.MALAM)}"/>`; }
        const lap = [["#efc488", 70, 0.9, 3], ["#e7b475", 40, 1.3, 7]];
        lap.forEach(([w, tinggi, fr, sd]) => { const R = ctx.rng(sd); let d = `M -400 ${h + 2}`; for (let x = -400; x <= 1500; x += 120) d += ` Q ${x + 60} ${h - tinggi * (0.4 + R())} ${x + 120} ${h - tinggi * 0.3 * R()}`; s += `<path d="${d} L 1500 ${h + 4} Z" fill="${ctx.campur(ctx.warna(w, w, 0), "#2a3352", ctx.MALAM)}" opacity=".9"/>`; });
        return s;
      }
      // (27 Nov) variasi per video: cerita.variasi (mis. judul) -> bilangan acak tetap; tanpa itu bentuk lama dipakai
      const VAR = ctx.C.variasi == null ? null : String(ctx.C.variasi).split("").reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 100003, 7);
      function tanah(h, p, jenis) {
        let s = `<rect x="-2000" y="${h}" width="5080" height="4000" fill="url(#tg)"/>`;
        const r = ctx.rng(VAR == null ? 11 : 11 + VAR), j = jenis || "garis", y_ = () => h + 30 + Math.pow(r(), 1.6) * 900;
        if (j === "pasir") { // gundukan pasir landai + butir
          for (let i = 0; i < 9; i++) { const y = y_(), x = r() * 1080, w = 160 + (y - h) * 0.6; s += `<path d="M${x - w} ${y} Q ${x} ${y - 18 - (y - h) * 0.03} ${x + w} ${y}" fill="none" stroke="#fff" stroke-width="${3 + (y - h) / 200}" opacity=".26"/>`; }
          for (let i = 0; i < 90; i++) { const y = y_(), x = r() * 1080; s += `<circle cx="${x}" cy="${y}" r="${1 + (y - h) / 260}" fill="${ctx.INK}" opacity=".16"/>`; }
        } else if (j === "rumput") { // rumpun rumput, makin dekat makin besar
          for (let i = 0; i < 40; i++) { const y = y_(), x = r() * 1080, k = 0.4 + (y - h) / 500;
            s += `<path d="M${x} ${y} l ${-8 * k} ${-22 * k} M${x} ${y} l ${2 * k} ${-28 * k} M${x} ${y} l ${10 * k} ${-20 * k}" stroke="#2f5a2a" stroke-width="${2 + k}" stroke-linecap="round" opacity=".4"/>`; }
        } else if (j === "retak") { // tanah kering retak
          for (let i = 0; i < 14; i++) { let x = r() * 1080, y = y_(); let d = `M${x} ${y}`; const n = 3 + Math.floor(r() * 3);
            for (let k = 0; k < n; k++) { x += (r() - 0.5) * 120 * (1 + (y - h) / 600); y += (r() - 0.3) * 40; d += ` L${x.toFixed(0)} ${y.toFixed(0)}`; }
            s += `<path d="${d}" fill="none" stroke="${ctx.INK}" stroke-width="${2 + (y - h) / 300}" opacity=".42" stroke-linejoin="round"/>`; }
        } else if (j === "kerikil") { // batu kerikil kecil
          for (let i = 0; i < 46; i++) { const y = y_(), x = r() * 1080, k = 0.5 + (y - h) / 350;
            s += `<ellipse cx="${x}" cy="${y}" rx="${7 * k}" ry="${4 * k}" fill="${ctx.INK}" opacity=".26"/><ellipse cx="${x - 2 * k}" cy="${y - 1.5 * k}" rx="${3 * k}" ry="${1.5 * k}" fill="#fff" opacity=".12"/>`; }
        } else {
          for (let i = 0; i < 26; i++) { const y = y_(), x = r() * 1080, w = 40 + (y - h) * 0.25 * r(); s += `<path d="M${x - w} ${y} q ${w * 0.5} ${-6} ${w} 0 t ${w} 0" fill="none" stroke="${ctx.INK}" stroke-width="${2 + (y - h) / 300}" opacity=".18"/>`; }
        }
        return s;
      }
    
      // ---- ruang dalam (6 Nov): shot.ruang = {kosong:true} = tanpa perabot bawaan (pakai benda kasur/sofa/kursi...); "tamu"|"dapur"|"kampung"|"teras" atau {jenis, waktu: siang|sore|malam, sofa: ctx.warna, gaya}
      // lantai mulai y 1380 (kaki tokoh di 1600-1800 agar tampak berdiri di lantai). Digambar menggantikan langit+tanah.
      function ruang(R, t) {
        if (typeof R === "string") R = { jenis: R };
        const j = R.jenis || "tamu", w = R.waktu || (j === "dapur" ? "malam" : "sore"), L = 1380;
        const kaca = w === "malam" ? ["#0d1838", "#26355f"] : w === "siang" ? ["#9fd3f2", "#e6f5ff"] : ["#f7b27a", "#ffe3b8"];
        let s = `<defs><linearGradient id="rkc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${kaca[0]}"/><stop offset="1" stop-color="${kaca[1]}"/></linearGradient>
          <radialGradient id="rlp"><stop offset="0" stop-color="#fff1c4" stop-opacity=".55"/><stop offset="1" stop-color="#fff1c4" stop-opacity="0"/></radialGradient></defs>`;
        const garis = (x1, y1, x2, y2, c = ctx.INK, w2 = 4, o = 1) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w2}" opacity="${o}"/>`;
        const jendela = (x0, y0, W, H, bingkai = "#f6efe2", tirai) => {
          let g = `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="url(#rkc)" stroke="${ctx.INK}" stroke-width="8"/>`;
          if (w === "malam") g += `<circle cx="${x0 + W * 0.72}" cy="${y0 + H * 0.25}" r="34" fill="#fff4cf"/>` + [0.2, 0.45, 0.8].map((a, i) => `<circle cx="${x0 + W * a}" cy="${y0 + H * (0.15 + i * 0.12)}" r="4" fill="#fff"/>`).join("");
          else g += `<path d="M ${x0} ${y0 + H * 0.78} Q ${x0 + W * 0.3} ${y0 + H * 0.6} ${x0 + W * 0.55} ${y0 + H * 0.72} T ${x0 + W} ${y0 + H * 0.66} L ${x0 + W} ${y0 + H} L ${x0} ${y0 + H} Z" fill="${j === "kampung" ? "#7fae5e" : "#9fbf8a"}" opacity=".9"/>`;
          g += `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="none" stroke="${bingkai}" stroke-width="22"/><rect x="${x0 - 11}" y="${y0 - 11}" width="${W + 22}" height="${H + 22}" fill="none" stroke="${ctx.INK}" stroke-width="6"/>`;
          g += garis(x0 + W / 2, y0, x0 + W / 2, y0 + H, bingkai, 16) + garis(x0, y0 + H * 0.45, x0 + W, y0 + H * 0.45, bingkai, 14);
          g += `<rect x="${x0 - 40}" y="${y0 + H + 4}" width="${W + 80}" height="26" rx="8" fill="${bingkai}" stroke="${ctx.INK}" stroke-width="6"/>`;
          if (tirai) [[x0 - 70, 1], [x0 + W - 40, -1]].forEach(([tx, a]) => { const ay = Math.sin(t * 0.9 + a) * 6;
            g += `<path d="M ${tx} ${y0 - 40} L ${tx + 110} ${y0 - 40} Q ${tx + 95 + ay} ${y0 + H * 0.5} ${tx + 120} ${y0 + H + 30} L ${tx - 10} ${y0 + H + 30} Q ${tx + 15 + ay} ${y0 + H * 0.5} ${tx} ${y0 - 40} Z" fill="${tirai}" stroke="${ctx.INK}" stroke-width="6"/>` + [30, 60, 85].map((dx) => garis(tx + dx, y0 - 30, tx + dx + 6 + ay, y0 + H + 20, ctx.INK, 3, 0.25)).join(""); });
          g += `<rect x="${x0 - 90}" y="${y0 - 56}" width="${W + 180}" height="16" rx="8" fill="#8a6a4a" stroke="${ctx.INK}" stroke-width="5"/>`;
          return g;
        };
        const lampu = (x, y, c = "#e9d2a0") => `<circle cx="${x}" cy="${y + 120}" r="${w === "malam" ? 520 : 300}" fill="url(#rlp)"/>` + garis(x, -400, x, y, ctx.INK, 5) + `<path d="M ${x - 90} ${y + 90} L ${x - 40} ${y} L ${x + 40} ${y} L ${x + 90} ${y + 90} Z" fill="${c}" stroke="${ctx.INK}" stroke-width="6"/><circle cx="${x}" cy="${y + 96}" r="16" fill="#fff6cf"/>`;
        const lantaiKayu = (c1, c2) => { let g = `<rect x="-600" y="${L}" width="2280" height="1400" fill="${c1}"/>`;
          for (let i = -14; i <= 14; i++) g += garis(540 + i * 46, L, 540 + i * 300, L + 1400, c2, 4, 0.6);
          [60, 150, 280, 460, 700].forEach((dy) => { g += garis(-600, L + dy, 1680, L + dy, c2, 3, 0.35); }); return g; };
        const ubin = (c1, c2, u = 120) => { let g = `<rect x="-600" y="${L}" width="2280" height="1400" fill="${c1}"/>`;
          for (let r = 0; r < 9; r++) { const y0 = L + Math.pow(r / 9, 1.5) * 1400, y1 = L + Math.pow((r + 1) / 9, 1.5) * 1400;
            for (let c = -10; c < 10; c++) if ((r + c) % 2 === 0) { const sx = (y) => (y - L) / 1400 * 2.6 + 1, xa = 540 + c * u * 0.5 * sx(y0), xb = 540 + (c + 1) * u * 0.5 * sx(y0), xc = 540 + (c + 1) * u * 0.5 * sx(y1), xd = 540 + c * u * 0.5 * sx(y1);
              g += `<path d="M ${xa} ${y0} L ${xb} ${y0} L ${xc} ${y1} L ${xd} ${y1} Z" fill="${c2}"/>`; } }
          return g; };
        if (j === "tamu") {
          const sofa = R.sofa || "#c66f4f", dind = R.dinding || ["#f6ead8", "#ead6bc"];
          s += `<defs><linearGradient id="rdw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${dind[0]}"/><stop offset="1" stop-color="${dind[1]}"/></linearGradient></defs><rect x="-600" y="-600" width="2280" height="${L + 600}" fill="url(#rdw)"/>`;
          s += `<rect x="-600" y="1150" width="2280" height="${L - 1150}" fill="${R.lis || "#a9b89a"}"/>` + garis(-600, 1150, 1680, 1150, ctx.INK, 6) + garis(-600, L, 1680, L, ctx.INK, 8);
          s += lantaiKayu("#c9976a", "#8e6440");
          s += jendela(640, 440, 340, 560, "#f6efe2", R.tirai || "#d98a62");
          if (w !== "malam") s += `<path d="M 640 1000 L 980 1000 L 1180 1900 L 380 1900 Z" fill="#fff3d6" opacity=".22"/>`;
          s += `<rect x="150" y="620" width="300" height="230" fill="#f3e3c6" stroke="${ctx.INK}" stroke-width="10"/><rect x="172" y="642" width="256" height="186" fill="#bcd3c8"/><path d="M 172 828 L 250 720 L 300 780 L 360 690 L 428 828 Z" fill="#7f9a86"/><circle cx="380" cy="680" r="18" fill="#ffd27a"/>`;
          if (!R.kosong) s += `<g><rect x="30" y="1080" width="540" height="200" rx="60" fill="${sofa}" stroke="${ctx.INK}" stroke-width="8"/><rect x="40" y="1230" width="520" height="140" rx="30" fill="${sofa}" stroke="${ctx.INK}" stroke-width="8"/>` + garis(300, 1240, 300, 1360, ctx.INK, 5, 0.5) +
            `<rect x="-10" y="1150" width="90" height="230" rx="40" fill="${sofa}" stroke="${ctx.INK}" stroke-width="8"/><rect x="520" y="1150" width="90" height="230" rx="40" fill="${sofa}" stroke="${ctx.INK}" stroke-width="8"/><rect x="60" y="1370" width="22" height="40" fill="${ctx.INK}"/><rect x="520" y="1370" width="22" height="40" fill="${ctx.INK}"/>` +
            `<rect x="110" y="1130" width="130" height="110" rx="30" fill="#f2d48a" stroke="${ctx.INK}" stroke-width="6" transform="rotate(-8 175 1185)"/></g>`;
          if (!R.kosong) s += `<path d="M 1040 1380 L 1010 1250 L 1130 1250 L 1100 1380 Z" fill="#c8693f" stroke="${ctx.INK}" stroke-width="6"/>` + [[-60, -260], [-20, -330], [30, -300], [70, -240], [0, -200]].map(([dx, dy], i) => `<path d="M 1070 1250 Q ${1070 + dx * 0.4} ${1250 + dy * 0.5} ${1070 + dx + Math.sin(t + i) * 6} ${1250 + dy}" stroke="#4f7d4a" stroke-width="${16 - i}" fill="none" stroke-linecap="round"/>`).join("");
          s += lampu(330, 240);
        } else if (j === "dapur") {
          s += `<rect x="-600" y="-600" width="2280" height="${L + 600}" fill="#ece6d3"/><rect x="-600" y="880" width="2280" height="360" fill="#c9d6bf"/>`;
          for (let x = -600; x < 1680; x += 80) s += garis(x, 880, x, 1240, "#a7b79c", 3);
          for (let y = 880; y < 1240; y += 80) s += garis(-600, y, 1680, y, "#a7b79c", 3);
          s += `<rect x="-60" y="460" width="760" height="330" fill="#7f9a86" stroke="${ctx.INK}" stroke-width="8"/>` + [130, 320, 510].map((x) => `<rect x="${x - 70}" y="480" width="160" height="290" fill="none" stroke="${ctx.INK}" stroke-width="4" opacity=".5"/><rect x="${x + 70}" y="600" width="10" height="50" rx="4" fill="#e9d2a0"/>`).join("");
          s += jendela(770, 470, 280, 400, "#f6efe2", null);
          s += `<rect x="-600" y="1240" width="2280" height="30" fill="#efe7d6" stroke="${ctx.INK}" stroke-width="6"/><rect x="-600" y="1270" width="2280" height="${L - 1270}" fill="#6f8a76"/>` + [-200, 120, 440, 760, 1080].map((x) => `<rect x="${x}" y="1285" width="300" height="80" fill="none" stroke="${ctx.INK}" stroke-width="4" opacity=".45"/><rect x="${x + 130}" y="1300" width="40" height="8" rx="4" fill="#e9d2a0"/>`).join("");
          if (!R.kosong) s += `<rect x="120" y="1200" width="220" height="40" rx="6" fill="#3a3a44" stroke="${ctx.INK}" stroke-width="5"/><path d="M 150 1200 L 160 1120 L 300 1120 L 310 1200 Z" fill="#b9c2c8" stroke="${ctx.INK}" stroke-width="6"/><rect x="140" y="1110" width="180" height="16" rx="6" fill="#8e979e" stroke="${ctx.INK}" stroke-width="4"/>`;
          if (!R.kosong) for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; s += `<path d="M ${200 + i * 30} ${1100 - ph * 160} q 14 -20 0 -40" stroke="#fff" stroke-width="6" fill="none" opacity="${0.5 * (1 - ph)}"/>`; }
          if (!R.kosong) s += `<rect x="470" y="1130" width="130" height="110" rx="36" fill="#f3efe6" stroke="${ctx.INK}" stroke-width="6"/><rect x="490" y="1115" width="90" height="22" rx="10" fill="#d0c8b8" stroke="${ctx.INK}" stroke-width="5"/><circle cx="535" cy="1200" r="8" fill="#ff6b6b"/>`;
          s += ubin("#e3d6bd", "#cdbd9f");
          s += lampu(540, 200, "#e9b26a");
        } else if (j === "kampung") {
          s += `<rect x="-600" y="-600" width="2280" height="${L + 600}" fill="#a8744a"/>`;
          for (let x = -600, i = 0; x < 1680; x += 72, i++) s += `<rect x="${x}" y="-600" width="72" height="${L + 600}" fill="${["#a8744a", "#9c6a42", "#b07c52"][i % 3]}"/>` + garis(x, -600, x, L, "#6e4a2e", 4, 0.7);
          s += garis(-600, L, 1680, L, ctx.INK, 8);
          s += jendela(620, 520, 320, 440, "#6e4a2e", null);
          const jm = t * 0.4, jj = t * 0.033; s += `<circle cx="300" cy="560" r="88" fill="#f6efe2" stroke="#4a3320" stroke-width="14"/>` + garis(300, 560, 300 + Math.sin(jj) * 40, 560 - Math.cos(jj) * 40, ctx.INK, 8) + garis(300, 560, 300 + Math.sin(jm) * 62, 560 - Math.cos(jm) * 62, ctx.INK, 5) + `<circle cx="300" cy="560" r="8" fill="${ctx.INK}"/>`;
          s += `<rect x="150" y="740" width="300" height="220" fill="#e9dcc0" stroke="#4a3320" stroke-width="12"/><rect x="170" y="760" width="260" height="180" fill="#c9b48a"/>` + [[230, 0.9], [300, 1], [370, 0.8]].map(([x, k]) => `<circle cx="${x}" cy="${850 - 30 * k}" r="${22 * k}" fill="#8a6a4a"/><rect x="${x - 26 * k}" y="${850}" width="${52 * k}" height="${70 * k}" rx="18" fill="#6a5040"/>`).join("");
          s += ubin("#c98d5f", "#b47a4f", 140);
          if (!R.kosong) s += `<g><rect x="60" y="1100" width="440" height="200" rx="30" fill="#c79a5a" stroke="${ctx.INK}" stroke-width="8"/>` + [0, 1, 2, 3, 4, 5].map((i) => garis(90 + i * 70, 1110, 90 + i * 70, 1290, "#8e6a3a", 4, 0.7)).join("") + `<rect x="40" y="1280" width="480" height="70" rx="20" fill="#b8884a" stroke="${ctx.INK}" stroke-width="8"/><rect x="70" y="1340" width="22" height="70" fill="${ctx.INK}"/><rect x="470" y="1340" width="22" height="70" fill="${ctx.INK}"/></g>`;
          s += lampu(820, 160, "#f2d48a");
        } else if (j === "kamar") { // kamar pemuda; R.tutup 0-1 = tirai ditutup
          const tp = ctx.clamp(R.tutup || 0);
          s += `<rect x="-600" y="-600" width="2280" height="${L + 600}" fill="${w === "malam" ? "#46527a" : "#dfe6ee"}"/>`;
          s += `<rect x="560" y="420" width="400" height="520" fill="url(#rkc)" stroke="${ctx.INK}" stroke-width="8"/>`;
          if (w === "malam") s += `<circle cx="850" cy="540" r="34" fill="#fff4cf"/>`; else s += `<path d="M 560 760 Q 760 700 960 760 L 960 940 L 560 940 Z" fill="#a9cfa0"/>`;
          s += `<rect x="560" y="420" width="400" height="520" fill="none" stroke="#f6efe2" stroke-width="20"/>` + garis(760, 420, 760, 940, "#f6efe2", 14);
          const tw = 120 + tp * 100; [[520, 1], [1000, -1]].forEach(([tx, a]) => { const x0 = a > 0 ? tx : tx - tw; s += `<path d="M ${x0} 380 L ${x0 + tw} 380 Q ${x0 + tw - 10} 700 ${x0 + tw + 8} 980 L ${x0 - 8} 980 Q ${x0 + 10} 700 ${x0} 380 Z" fill="#5b6f9e" stroke="${ctx.INK}" stroke-width="6"/>` + [0.3, 0.6].map((f) => garis(x0 + tw * f, 390, x0 + tw * f, 970, ctx.INK, 3, 0.3)).join(""); });
          s += `<rect x="440" y="360" width="640" height="16" rx="8" fill="#8a6a4a" stroke="${ctx.INK}" stroke-width="5"/>`;
          s += `<rect x="110" y="600" width="200" height="260" fill="#f2d48a" stroke="${ctx.INK}" stroke-width="8"/><circle cx="210" cy="700" r="50" fill="#e8835a"/><rect x="140" y="790" width="140" height="18" fill="#3b4a6b"/>`;
          s += lantaiKayu("#8e6a4f", "#5e4430");
          if (!R.kosong) s += `<rect x="-200" y="1120" width="640" height="260" rx="20" fill="#e9e2d6" stroke="${ctx.INK}" stroke-width="8"/><rect x="-200" y="1080" width="640" height="70" rx="20" fill="#6a8ac8" stroke="${ctx.INK}" stroke-width="8"/><rect x="250" y="1040" width="170" height="80" rx="30" fill="#fbf6ea" stroke="${ctx.INK}" stroke-width="7"/><rect x="-230" y="980" width="60" height="400" rx="14" fill="#6e4a2e" stroke="${ctx.INK}" stroke-width="7"/>`;
          if (!R.kosong) s += `<rect x="820" y="1150" width="320" height="30" fill="#b07c52" stroke="${ctx.INK}" stroke-width="6"/><rect x="840" y="1180" width="22" height="200" fill="#6e4a2e"/><rect x="1100" y="1180" width="22" height="200" fill="#6e4a2e"/><path d="M 900 1150 L 920 1060 L 980 1060" stroke="${ctx.INK}" stroke-width="7" fill="none"/><path d="M 960 1040 L 1020 1040 L 1000 1080 L 980 1080 Z" fill="#f2d48a" stroke="${ctx.INK}" stroke-width="5"/>`;
          if (!R.kosong && w === "malam") s += `<circle cx="1000" cy="1100" r="200" fill="url(#rlp)"/>`;
        } else if (j === "kantor") { // ruang kantor: dinding abu muda, jendela kaca besar dengan gedung kota, karpet, jam dinding
          s += `<rect x="-600" y="-600" width="2280" height="${L + 600}" fill="${w === "malam" ? "#3a4258" : "#e6e9ec"}"/><rect x="-600" y="1300" width="2280" height="80" fill="${w === "malam" ? "#2e3446" : "#cfd5da"}"/>`;
          s += jendela(80, 380, 920, 640, "#d8dde2", null);
          const R3 = ctx.rng(12); for (let i = 0; i < 9; i++) { const gx = 90 + i * 102, gh = 160 + R3() * 300; s += `<rect x="${gx}" y="${1020 - gh}" width="88" height="${gh}" fill="${w === "malam" ? "#1a2240" : "#9fb4c8"}" opacity=".9"/>`; for (let yy = 1030 - gh; yy < 1000; yy += 34) for (let xx = gx + 10; xx < gx + 80; xx += 22) if (R3() > 0.4) s += `<rect x="${xx}" y="${yy}" width="10" height="14" fill="${w === "malam" ? "#ffd27a" : "#e6f2fb"}" opacity="${w === "malam" ? 0.8 : 0.5}"/>`; }
          s += garis(540, 380, 540, 1020, "#d8dde2", 16) + `<rect x="80" y="380" width="920" height="640" fill="none" stroke="#d8dde2" stroke-width="22"/>`;
          const jm = t * 0.4; s += `<circle cx="1000" cy="250" r="60" fill="#fff" stroke="${ctx.INK}" stroke-width="8"/>` + garis(1000, 250, 1000 + Math.sin(jm) * 40, 250 - Math.cos(jm) * 40, ctx.INK, 6) + garis(1000, 250, 1028, 238, ctx.INK, 8);
          s += `<rect x="-600" y="${L}" width="2280" height="1400" fill="${w === "malam" ? "#4a5068" : "#9aa6b2"}"/>`; for (let i = -14; i <= 14; i++) s += garis(540 + i * 60, L, 540 + i * 380, L + 1400, "#8a96a2", 3, 0.4);
          s += lampu(540, 160, "#eef4fb");
        } else if (j === "rumah_sakit") { // kamar rumah sakit: dinding hijau muda, tirai rel, jendela, lantai ubin putih
          s += `<rect x="-600" y="-600" width="2280" height="${L + 600}" fill="${w === "malam" ? "#3e5a56" : "#d6ebe4"}"/><rect x="-600" y="1180" width="2280" height="200" fill="${w === "malam" ? "#36504c" : "#bcdcd2"}"/>`;
          s += jendela(640, 420, 320, 440, "#f6f6f2", null);
          s += garis(-600, 330, 600, 330, "#aab4c0", 8); for (let i = 0; i < 6; i++) { const tx = -80 + i * 70; s += `<path d="M ${tx} 336 Q ${tx + 35} ${700 + Math.sin(t + i) * 8} ${tx + 10} 1150 L ${tx + 70} 1150 Q ${tx + 95} 700 ${tx + 70} 336 Z" fill="${i % 2 ? "#8fc4d8" : "#a8d4e4"}" stroke="${ctx.INK}" stroke-width="4"/>`; }
          s += `<rect x="620" y="1000" width="150" height="110" rx="8" fill="#2a3036" stroke="${ctx.INK}" stroke-width="5"/><path d="M 632 1060 L 660 1060 L 672 1030 L 690 1090 L 704 1050 L 758 1050" stroke="#5aff9a" stroke-width="4" fill="none"/>`;
          s += ubin("#eef2f2", "#dde4e4", 140);
          s += lampu(300, 140, "#eef4fb");
        } else if (j === "mobil") { // bagian dalam mobil tampak samping (7 Nov): pemandangan bergeser di jendela {gerak px/dtk, waktu siang|sore|malam}
          const W2 = R.waktu || "sore", sp = R.gerak ?? 320, off = (t * sp) % 1200;
          const LG = W2 === "malam" ? ["#1b2440", "#3a4670"] : W2 === "siang" ? ["#8fd0f2", "#dff2fb"] : ["#f7b267", "#fde2b8"];
          s += `<defs><linearGradient id="rml" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${LG[0]}"/><stop offset="1" stop-color="${LG[1]}"/></linearGradient></defs><rect x="-600" y="-600" width="2280" height="2400" fill="url(#rml)"/>`;
          for (let k = -1; k < 4; k++) { const bx = k * 1200 - off; // gedung jauh (lambat) + pohon & tiang dekat (cepat)
            [[60, 260, "#c98a6a"], [260, 340, "#b07a6a"], [520, 220, "#d9a07a"], [760, 300, "#a8706a"], [980, 250, "#c99a7a"]].forEach(([x, h, c]) => { s += `<rect x="${bx * 0.5 + x}" y="${1060 - h}" width="170" height="${h}" fill="${W2 === "malam" ? "#2a3150" : c}" opacity=".85"/>`; }); }
          for (let k = -1; k < 5; k++) { const x = k * 600 - (t * sp * 1.6) % 600;
            s += `<rect x="${x}" y="760" width="14" height="340" fill="#5a4a3a"/><circle cx="${x + 300}" cy="900" r="110" fill="${W2 === "malam" ? "#22402e" : "#4f9a5a"}"/><rect x="${x + 292}" y="960" width="16" height="140" fill="#6a4a2a"/>`; }
          s += `<rect x="-600" y="1080" width="2280" height="60" fill="#6f6f78"/>`;
          // badan mobil: atap, tiang, pintu, jendela berlubang
          const IN = "#3b3f48", IN2 = "#2c3038";
          s += `<path d="M -600 -600 H 1680 V 2000 H -600 Z M 0 560 L 980 560 L 1130 1010 L 0 1010 Z" fill="${IN}" fill-rule="evenodd"/>`;
          s += `<rect x="-600" y="460" width="2280" height="100" fill="${IN2}"/><rect x="470" y="560" width="46" height="450" fill="${IN2}"/><path d="M 980 560 L 1130 1010" stroke="${IN2}" stroke-width="40"/>`;
          s += `<rect x="0" y="560" width="1130" height="10" fill="#000" opacity=".25"/><rect x="-600" y="1010" width="2280" height="18" fill="${IN2}"/>`;
          s += `<rect x="-600" y="1028" width="2280" height="${L + 600 - 1028}" fill="#454a55"/><rect x="-600" y="1540" width="2280" height="900" fill="#2a2d33"/>`;
          // kursi depan & belakang (sandaran di belakang tokoh)
          [[260, "#6a5a4a"], [720, "#6a5a4a"]].forEach(([x, c]) => { s += `<path d="M ${x - 120} 1500 L ${x - 140} 1080 Q ${x - 150} 990 ${x - 60} 990 L ${x - 10} 990 Q ${x + 40} 990 ${x + 40} 1060 L ${x + 30} 1500 Z" fill="${c}" stroke="${ctx.INK}" stroke-width="6"/><rect x="${x - 120}" y="930" width="110" height="80" rx="24" fill="${c}" stroke="${ctx.INK}" stroke-width="6"/><rect x="${x - 96}" y="1450" width="190" height="110" fill="#26292f"/><rect x="${x - 150}" y="1396" width="300" height="66" rx="26" fill="${c}" stroke="${ctx.INK}" stroke-width="6"/><path d="M ${x - 120} 1414 Q ${x} 1404 ${x + 130} 1414" stroke="#fff" stroke-width="5" opacity=".18" fill="none"/>`; });
          // dasbor
          s += `<path d="M 1000 1060 Q 1150 1040 1400 1080 L 1400 1600 L 1040 1600 Q 980 1300 1000 1060 Z" fill="${IN2}" stroke="${ctx.INK}" stroke-width="6"/><rect x="1040" y="1110" width="120" height="70" rx="10" fill="#1a1d22" stroke="${ctx.INK}" stroke-width="4"/><text x="1100" y="1158" font-family="DejaVu Sans, sans-serif" font-size="30" font-weight="700" text-anchor="middle" fill="#7ad9a6">${Math.round(42 + 6 * Math.sin(t * 0.7))}</text>`;
        } else if (j === "studio") { // studio podcast (7 Nov): dinding gelap + panel peredam, lampu dinding hangat, rak, neon tulisan {papan}
          s += `<defs><linearGradient id="rst" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f2a3c"/><stop offset="1" stop-color="#2c3a50"/></linearGradient>
            <radialGradient id="rsg"><stop offset="0" stop-color="#ffb86b" stop-opacity=".45"/><stop offset="1" stop-color="#ffb86b" stop-opacity="0"/></radialGradient></defs><rect x="-600" y="-600" width="2280" height="${L + 600}" fill="url(#rst)"/>`;
          for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) [[-150, 1], [880, -1]].forEach(([px]) => { const x = px + c * 92, y = 300 + r * 150;
            s += `<rect x="${x}" y="${y}" width="84" height="140" rx="10" fill="${(r + c) % 2 ? "#33445e" : "#3b4e6a"}" stroke="#141b28" stroke-width="5"/>` + [0, 1, 2].map((k) => `<path d="M ${x + 8} ${y + 30 + k * 40} Q ${x + 42} ${y + 14 + k * 40} ${x + 76} ${y + 30 + k * 40}" stroke="#2a384e" stroke-width="5" fill="none"/>`).join(""); });
          [[200, 360], [880, 360]].forEach(([x, y]) => { s += `<circle cx="${x}" cy="${y + 40}" r="260" fill="url(#rsg)"/><rect x="${x - 26}" y="${y}" width="52" height="70" rx="12" fill="#ffcf8a" stroke="#141b28" stroke-width="5"/>`; });
          const ny = 0.85 + 0.15 * Math.sin(t * 3.1) * Math.sin(t * 1.3);
          if (R.papan !== false) s += `<text x="540" y="245" font-family="Caveat, 'Tangan', DejaVu Sans, sans-serif" font-weight="800" font-size="78" text-anchor="middle" fill="#ff9ad5" opacity="${ny}" stroke="#ff4fae" stroke-width="2" style="filter:drop-shadow(0 0 14px #ff4fae)">${esc(R.papan || "Ngobrol bareng Aki")}</text>`;
          s += `<rect x="-600" y="1120" width="2280" height="${L - 1120}" fill="#18212f"/>` + garis(-600, 1120, 1680, 1120, "#ff9a3a", 6, 0.8);
          [[60, 1], [1010, -1]].forEach(([x, a]) => { s += `<rect x="${x - 70}" y="1000" width="140" height="120" fill="#5a4030" stroke="#141b28" stroke-width="5"/>` + [0, 1, 2, 3].map((k) => `<rect x="${x - 60 + k * 30}" y="${1010 + (k % 2) * 10}" width="24" height="${100 - (k % 2) * 10}" fill="${["#e06a6a", "#5a8ac9", "#e0a03a", "#3f9a9a"][k]}" stroke="#141b28" stroke-width="3"/>`).join("") + `<path d="M ${x} 1000 Q ${x - 50 * a} 900 ${x - 20 * a} 850 M ${x} 1000 Q ${x + 30 * a} 920 ${x + 60 * a} 880 M ${x} 1000 Q ${x} 910 ${x + 10 * a} 860" stroke="#4f9a5a" stroke-width="18" fill="none" stroke-linecap="round"/>`; });
          s += lantaiKayu("#3a2e2a", "#2a201c");
        } else if (j === "penjara") { // sel batu, jendela kecil berjeruji tinggi + berkas cahaya
          s += `<rect x="-600" y="-600" width="2280" height="${L + 600}" fill="#6b6460"/>`;
          for (let r = 0, y = -600; y < L; y += 90, r++) for (let x = -600 + (r % 2) * 80; x < 1680; x += 160) s += `<rect x="${x + 4}" y="${y + 4}" width="152" height="82" rx="10" fill="${["#7a726c", "#706864", "#857c75"][Math.abs(r * 7 + Math.round(x / 160)) % 3]}" stroke="#4a4440" stroke-width="4"/>`;
          s += `<rect x="620" y="420" width="240" height="190" fill="#e8f4ff" stroke="${ctx.INK}" stroke-width="10"/>` + [680, 740, 800].map((x) => garis(x, 420, x, 610, ctx.INK, 12)).join("");
          s += `<path d="M 620 610 L 860 610 L 760 ${L + 300} L 240 ${L + 300} Z" fill="#fff6d8" opacity=".22"/>`;
          s += `<rect x="-600" y="${L}" width="2280" height="1400" fill="#5a534f"/>`; for (let i = 0; i < 10; i++) s += garis(-600, L + i * i * 14, 1680, L + i * i * 14, "#3f3a37", 4, 0.6);
          s += `<rect x="40" y="${L - 260}" width="230" height="${260}" fill="#3a2e28" stroke="${ctx.INK}" stroke-width="8"/>` + [80, 130, 180, 230].map((x) => garis(x, L - 250, x, L, "#8e8a86", 10)).join("") + `<rect x="60" y="1500" width="420" height="60" rx="16" fill="#b8a070" stroke="${ctx.INK}" stroke-width="6"/>`;
        } else if (j === "istana") { // aula terang: tiang marmer, tirai emas, karpet
          s += `<rect x="-600" y="-600" width="2280" height="${L + 600}" fill="#f6eedc"/>`;
          [-80, 260, 820, 1160].forEach((x) => { s += `<rect x="${x}" y="300" width="120" height="${L - 300}" fill="#efe6d2" stroke="${ctx.INK}" stroke-width="7"/><rect x="${x - 20}" y="270" width="160" height="40" fill="#e3d4b0" stroke="${ctx.INK}" stroke-width="6"/>` + [30, 60, 90].map((dx) => garis(x + dx, 320, x + dx, L - 10, "#cfc2a6", 4)).join(""); });
          s += `<path d="M 380 260 Q 540 420 700 260 L 700 200 L 380 200 Z" fill="#d9a441" stroke="${ctx.INK}" stroke-width="6"/><rect x="-600" y="180" width="2280" height="40" fill="#c99a3a" stroke="${ctx.INK}" stroke-width="6"/>`;
          s += `<rect x="-600" y="${L}" width="2280" height="1400" fill="#e9dcc0"/><path d="M 420 ${L} L 660 ${L} L 900 ${L + 1400} L 180 ${L + 1400} Z" fill="#a83a3a" stroke="#7a2424" stroke-width="6"/>`;
          s += `<circle cx="540" cy="900" r="420" fill="url(#rlp)"/>`;
        } else if (j === "teras") {
          s += `<defs><linearGradient id="rts" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${w === "siang" ? "#5fa8e3" : "#4a3a6e"}"/><stop offset=".6" stop-color="${w === "siang" ? "#a9d6f5" : "#ff9a6a"}"/><stop offset="1" stop-color="${w === "siang" ? "#e6f5ff" : "#ffd8a0"}"/></linearGradient></defs><rect x="-600" y="-600" width="2280" height="${L + 600}" fill="url(#rts)"/>`;
          s += `<circle cx="880" cy="${w === "siang" ? 600 : 900}" r="70" fill="${w === "siang" ? "#fff6cf" : "#ffe7b0"}" opacity=".9"/><path d="M -600 1180 Q 200 1080 700 1160 T 1680 1140 L 1680 ${L} L -600 ${L} Z" fill="#6a7a5a"/>`;
          s += `<rect x="-600" y="420" width="1180" height="${L - 420}" fill="#efe1c8" stroke="${ctx.INK}" stroke-width="8"/><rect x="-640" y="380" width="1260" height="60" fill="#7a4a3a" stroke="${ctx.INK}" stroke-width="8"/>`;
          s += `<rect x="80" y="760" width="220" height="${L - 760}" fill="#8a5a3a" stroke="${ctx.INK}" stroke-width="8"/><circle cx="270" cy="1080" r="10" fill="#ffd27a"/><rect x="360" y="760" width="170" height="240" fill="#ffe2a0" stroke="${ctx.INK}" stroke-width="8"/>` + garis(445, 760, 445, 1000, ctx.INK, 6);
          s += ubin("#d8c3a0", "#c4ad88");
          [[620, "#c8693f"], [980, "#9a5a3a"]].forEach(([x, c], i) => { s += `<path d="M ${x - 40} ${L} L ${x - 60} ${L - 110} L ${x + 60} ${L - 110} L ${x + 40} ${L} Z" fill="${c}" stroke="${ctx.INK}" stroke-width="6"/>` + [-50, -10, 30].map((dx, k) => `<path d="M ${x} ${L - 110} q ${dx * 0.5} -60 ${dx + Math.sin(t + k + i) * 5} -150" stroke="#4f7d4a" stroke-width="12" fill="none" stroke-linecap="round"/>`).join(""); });
        }
        return s;
      }
      function kerumunan(k, h, t) {
        const r = ctx.rng(k.seed || 5), n = k.n || 200, y0 = h + (k.y0 || 4), y1 = h + (k.y1 || 260);
        const a = [];
        for (let i = 0; i < n; i++) { const d = Math.pow(r(), 2.2); a.push({ x: -100 + r() * 1280, y: y0 + d * (y1 - y0), ph: r() * 6, kepala: r() > 0.5 }); }
        a.sort((p, q) => p.y - q.y);
        if (ctx.CERAH) { // kerumunan berwarna lembut (tanah liat/pasir, bukan hitam); jauh = memudar ke ctx.warna kabut
          const TON = ["#c98f6a", "#b47a5c", "#d9a983", "#a58474", "#c4a28a", "#b8896a", "#d8b896", "#9f7f6a"], kab = "#ffe6b8";
          return a.map((o, i) => {
            const dd = (o.y - y0) / Math.max(1, y1 - y0), sk = 0.03 + dd * (k.besar || 0.2), hh = 520 * sk, w = 110 * sk, bob = Math.sin(t * 2 + o.ph) * 2 * sk * 10;
            const tn = TON[i % TON.length], hz = 0.65 * (1 - dd), bd = ctx.campur(ctx.warna(tn, tn, 0), kab, hz), kp = ctx.campur(ctx.warna("#e9c6a2", "#e9c6a2", 0), kab, hz), sd = ctx.campur(ctx.warna(tn, "#5a3320", 0.35), kab, hz);
            return `<g transform="translate(${o.x} ${o.y + bob})">${dd > 0.4 ? `<ellipse cx="0" cy="2" rx="${w * 0.8}" ry="${w * 0.18}" fill="#7a4a2a" opacity=".18"/>` : ""}<rect x="${-w / 2}" y="${-hh * 0.72}" width="${w}" height="${hh * 0.72}" rx="${w / 2}" fill="${bd}"/><rect x="${w * 0.12}" y="${-hh * 0.7}" width="${w * 0.36}" height="${hh * 0.68}" rx="${w * 0.18}" fill="${sd}" opacity=".45"/><circle cx="0" cy="${-hh * 0.84 - (o.kepala ? 3 * sk * 10 : 0)}" r="${hh * 0.13}" fill="${kp}"/></g>`;
          }).join("");
        }
        return a.map((o) => {
          const sk = 0.03 + ((o.y - y0) / Math.max(1, y1 - y0)) * (k.besar || 0.2), hh = 520 * sk, w = 110 * sk, bob = Math.sin(t * 2 + o.ph) * 2 * sk * 10;
          const op = 0.3 + 0.55 * ((o.y - y0) / Math.max(1, y1 - y0));
          return `<g opacity="${op.toFixed(2)}" transform="translate(${o.x} ${o.y + bob})"><rect x="${-w / 2}" y="${-hh * 0.72}" width="${w}" height="${hh * 0.72}" rx="${w / 2}" fill="${ctx.BAYANG}"/><circle cx="0" cy="${-hh * 0.84 - (o.kepala ? 3 * sk * 10 : 0)}" r="${hh * 0.13}" fill="${ctx.BAYANG}"/></g>`;
        }).join("");
      }
      function debu(t, n = 40) {
        const r = ctx.rng(3); let s = "";
        for (let i = 0; i < n; i++) { const x0 = r() * 1200, y0 = r() * 1920, sp = 20 + r() * 50, z = 1.2 + r() * 3.5; const x = ((x0 + t * sp) % 1240) - 80, y = y0 - t * sp * 0.3 + Math.sin(t + i) * 20; s += `<circle cx="${x}" cy="${((y % 1920) + 1920) % 1920}" r="${z}" fill="#fff3e0" opacity="${0.15 + r() * 0.3}"/>`; }
        return s;
      }
      function panas(t, h, p) {
        let s = "";
        for (let i = 0; i < 7; i++) { const y = h - 40 - ((t * 70 + i * 90) % 600); s += `<path d="M -50 ${y} q 135 ${-14} 270 0 t 270 0 t 270 0 t 270 0 t 270 0" fill="none" stroke="#fff2cc" stroke-width="5" opacity="${0.18 * p}"/>`; }
        return s;
      }
    
    

    return { PALET, VAR, langit, matahari, cakrawala, tanah, ruang, kerumunan, debu, panas };
  };
})(window);
