/* Komponen dasar papan. Semua ketergantungan diterima melalui lingkungan. */
(function (global) {
  global.daftarKomponenDasar = function (lingkungan) {
    const {
      K, clamp, ease, back, esc, fm, el, rng, ticks,
      ketikHTML, jumlahKetik, anak, updAnak,
    } = lingkungan;

    // ---------- komponen dasar ----------
    K.kartu = (s) => {
      const e = el("div", "kartu" + (s.polos ? " polos" : ""));
      if (s.paku !== false && !s.polos) e.appendChild(el("div", "paku"));
      if (s.judul || s.no) {
        const h = el("div", "kartu-judul");
        if (s.no) h.appendChild(el("span", "no", esc(s.no)));
        h.appendChild(el("span", "", fm(s.judul || "")));
        e.appendChild(h);
      }
      const b = el("div", "kartu-isi"); e.appendChild(b);
      const ch = anak(s.anak, b);
      return { el: e, masuk: "jatuh", kids: ch, upd: (t) => updAnak(ch, t) };
    };
    K.kolom = (s) => { const e = el("div", "kartu-isi"); e.style.width = "100%"; const ch = anak(s.anak, e); return { el: e, kids: ch, upd: (t) => updAnak(ch, t) }; };
    K.baris = (s) => { const e = el("div", "baris"); const ch = anak(s.anak, e); return { el: e, kids: ch, upd: (t) => updAnak(ch, t) }; };
    K.spasi = (s) => { const e = el("div"); e.style.height = (s.tinggi || 30) + "px"; return { el: e, masuk: "muncul" }; };
  
    K.tempel = (s) => ({ el: el("div", "tempel " + (s.warna || "kuning"), fm(s.teks) + (s.sub ? `<small>${fm(s.sub)}</small>` : "")), masuk: "jatuh" });
  
    K.stempel = (s) => {
      const e = el("div", "stempel", esc(s.teks || "ILUSTRASI"));
      e.style.position = "static"; e.style.display = "inline-block";
      if (s.warna) { e.style.color = s.warna; e.style.borderColor = s.warna; }
      return { el: e, masuk: "ketuk", rot: s.rot != null ? s.rot : -6, sfx: [[0.28, "thud", 0.55]] };
    };
  
    K.teks = (s) => {
      const e = el("div", "teks " + (s.ukuran || "") + (s.tengah ? " tengah" : ""));
      if (s.warna) e.style.color = s.warna;
      const plain = String(s.teks || "");
      if (!s.ketik) { e.innerHTML = fm(plain); return { el: e }; }
      const kec = s.kec || 30;
      return { el: e, sfx: ticks(s.mulai || 0, plain.length / kec, 0.085, 0.2), upd: (t) => { e.innerHTML = ketikHTML(plain, jumlahKetik(t - (s.mulai || 0), plain.length, kec), true); } };
    };
  
    K.sorot = (s) => {
      const e = el("div"); e.style.width = "100%";
      const a = el("div", "sorot-teks", esc(s.teks || "").replace(/\*(.+?)\*/g, '<span class="tanda">$1</span>'));
      if (s.warna) a.style.color = s.warna;
      e.appendChild(a);
      if (s.sub) e.appendChild(el("div", "sorot-sub", fm(s.sub)));
      const tn = a.querySelectorAll(".tanda");
      return { el: e, masuk: "ketuk", sfx: [...Array.from(tn).map((_, i) => [0.5 + i * 0.4, "swish", 0.35])],
        upd: (t) => tn.forEach((x, i) => { x.style.backgroundSize = ease((t - 0.5 - i * 0.4) / 0.5) * 100 + "% 100%"; }) };
    };
  
    K.pil = (s) => ({ el: el("div", "pil " + (s.warna || ""), (s.ikon ? `<span class="ik">${s.ikon}</span>` : "") + fm(s.teks || "")), masuk: s.masuk || "ketuk", sfx: [[0.15, "pop", 0.4]] });
  
    K.gambar = (s) => {
      const e = el("img", "gambar" + (s.bulat ? " bulat" : "") + (s.bingkai ? " bingkai" : "") + (s.logo ? " logo" : ""));
      e.src = s.src || ""; e.alt = s.alt || "";
      if (s.lebar) e.style.width = s.lebar + "px";
      if (s.tinggi) e.style.height = s.tinggi + "px";
      if (s.isi) e.style.objectFit = s.isi;
      return { el: e, masuk: s.masuk || "zoom" };
    };
    // ---------- penanda tulisan tangan di sekitar komponen: lingkar | garis | panah | coret ----------
    K.tanda = (s) => {
      const w = el("div", "tanda-w"), ch = anak([s.anak || { tipe: "teks", teks: s.teks || "" }], w);
      const ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), path = document.createElementNS(ns, "path");
      svg.setAttribute("class", "tanda-svg"); svg.appendChild(path); w.appendChild(svg);
      path.setAttribute("fill", "none"); path.setAttribute("stroke", s.warna || "#E4572E"); path.setAttribute("stroke-width", s.tebal || 9);
      path.setAttribute("stroke-linecap", "round"); path.setAttribute("stroke-linejoin", "round");
      let siap = false, L = 0; const m = s.mulai == null ? 0.5 : s.mulai, R = rng(7);
      function bangunJalur() {
        const W = w.offsetWidth, H = w.offsetHeight, p = 26; svg.setAttribute("viewBox", `${-p} ${-p} ${W + 2 * p} ${H + 2 * p}`);
        svg.style.left = -p + "px"; svg.style.top = -p + "px"; svg.style.width = W + 2 * p + "px"; svg.style.height = H + 2 * p + "px";
        let d = "", j = s.jenis || "lingkar";
        if (j === "lingkar") {
          const cx = W / 2, cy = H / 2, rx = W / 2 + 34, ry = H / 2 + 22; const pts = [];
          for (let a = -0.5; a <= Math.PI * 2 + 0.6; a += 0.12) { const g = 1 + (R() - 0.5) * 0.04; pts.push([cx + Math.cos(a) * rx * g, cy + Math.sin(a) * ry * g + a * 1.5]); }
          d = "M" + pts.map((q) => q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" L");
        } else if (j === "garis") {
          const y = H + 10; d = `M -6 ${y} Q ${W * 0.3} ${y + 9} ${W * 0.55} ${y + 2} T ${W + 8} ${y + 4}`;
        } else if (j === "coret") {
          d = `M -8 ${H * 0.55} Q ${W * 0.5} ${H * 0.45} ${W + 8} ${H * 0.5}`;
        } else if (j === "panah") {
          const y = H / 2; d = `M ${-150} ${y + 40} Q ${-70} ${y + 30} -14 ${y} M -34 ${y - 18} L -12 ${y} L -36 ${y + 14}`;
          svg.style.overflow = "visible";
        }
        path.setAttribute("d", d); L = path.getTotalLength(); path.style.strokeDasharray = L; siap = true;
      }
      return { el: w, kids: ch, masuk: "muncul", sfx: [[m, "swish", 0.35]], upd: (t) => {
        updAnak(ch, t); if (!siap) bangunJalur();
        path.style.strokeDashoffset = L * (1 - ease((t - m) / (s.lama || 0.45)));
      } };
    };
  
    // ---------- menu/tombol aplikasi yang diklik kursor berurutan ----------
    K.menu = (s) => {
      const e = el("div", "menu-w " + (s.arah === "h" ? "h" : "v"));
      const B = (s.item || []).map((x) => { const o = typeof x === "string" ? { teks: x } : x; const b = el("div", "menu-b", (o.ikon ? `<span class="ik">${o.ikon}</span>` : "") + `<span>${fm(o.teks)}</span>`); e.appendChild(b); return { b, o }; });
      const kur = el("div", "kursor", '<svg viewBox="0 0 24 24" width="64" height="64"><path d="M4 2 L4 20 L9 15 L12.5 22 L15.5 20.6 L12 13.8 L19 13.8 Z" fill="#1b1b1b" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg><i></i>');
      e.appendChild(kur);
      const T = B.map((x, i) => (x.o.at != null ? x.o.at : 0.6 + i * (s.jeda || 1.0)));
      return { el: e, sfx: T.map((t) => [t, "klik", 0.5]), upd: (t) => {
        let k = -1; T.forEach((x, i) => { if (t >= x - 0.45) k = i; });
        B.forEach(({ b }, i) => { b.classList.toggle("on", t >= T[i]); });
        if (k < 0) { kur.style.opacity = 0; return; }
        const tgt = B[k].b, prev = k ? B[k - 1].b : null;
        const pos = (n) => [n.offsetLeft + n.offsetWidth * 0.62, n.offsetTop + n.offsetHeight * 0.55];
        const [x1, y1] = pos(tgt), [x0, y0] = prev ? pos(prev) : [x1 + 160, y1 + 120];
        const q = ease((t - (T[k] - 0.45)) / 0.4);
        kur.style.opacity = 1; kur.style.transform = `translate(${x0 + (x1 - x0) * q}px,${y0 + (y1 - y0) * q}px) scale(${t >= T[k] && t < T[k] + 0.15 ? 0.85 : 1})`;
        const rip = kur.querySelector("i"), d = t - T[k]; rip.style.opacity = d >= 0 && d < 0.5 ? 1 - d / 0.5 : 0; rip.style.transform = `scale(${0.3 + d * 3})`;
      } };
    };
    // ---------- kartu produk + harga coret / promo ----------
    K.produk = (s) => {
      const e = el("div", "produk" + (s.mendatar ? " datar" : ""));
      e.innerHTML = (s.src ? `<div class="pf"><img src="${s.src}" alt=""></div>` : "") +
        `<div class="pi">${s.label ? `<span class="plabel">${fm(s.label)}</span>` : ""}<div class="pn">${fm(s.nama || "")}</div>` +
        (s.sub ? `<div class="ps">${fm(s.sub)}</div>` : "") +
        `<div class="ph">${s.lama ? `<s>${esc(s.lama)}</s>` : ""}<b>${esc(s.harga || "")}</b>${s.satuan ? `<small>${esc(s.satuan)}</small>` : ""}</div></div>`;
      const lama = e.querySelector("s"), b = e.querySelector(".ph b"), lab = e.querySelector(".plabel"), a0 = s.coret == null ? 0.8 : s.coret;
      return { el: e, masuk: "zoom", sfx: s.lama ? [[a0, "swish", 0.35], [a0 + 0.3, "ding", 0.4]] : [], upd: (t) => {
        if (lama) { lama.style.setProperty("--c", ease((t - a0) / 0.35)); b.style.opacity = s.lama ? clamp((t - a0 - 0.25) / 0.2) : 1; b.style.transform = `scale(${0.7 + 0.3 * back((t - a0 - 0.25) / 0.4)})`; }
        if (lab) lab.style.transform = `rotate(-8deg) scale(${1 + 0.06 * Math.sin(t * 6)})`;
      } };
    };
  
  };
})(window);
