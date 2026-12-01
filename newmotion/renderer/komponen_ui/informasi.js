/* Komponen UI informasi papan. Fungsi bantu diterima melalui lingkungan. */
(function (global) {
  global.daftarKomponenInformasi = function (lingkungan) {
    const { K, el, fm, back, clamp, ease, ticks, esc, jumlahKetik, kedip, anak, updAnak, rupiah } = lingkungan;

  // ---------- daftar centang / bernomor ----------
  K.centang = (s) => {
    const e = el("div", "daftar"), jeda = s.jeda || 0.6, m = s.mulai || 0.3, sfx = [];
    const R = (s.item || []).map((x, i) => {
      const o = typeof x === "string" ? { teks: x } : x;
      const r = el("div", "baris-c", `<span class="kotak"></span><span>${fm(o.teks)}</span>`); e.appendChild(r);
      sfx.push([m + i * jeda, o.ok === false ? "buzz" : "ding", 0.45]);
      return { r, k: r.querySelector(".kotak"), o };
    });
    return { el: e, sfx, upd: (t) => R.forEach(({ r, k, o }, i) => {
      const t0 = m + i * jeda, ok = t >= t0;
      k.className = "kotak" + (ok ? (o.ok === false ? " x" : " ok") : "");
      k.textContent = ok ? (o.ok === false ? "✕" : "✓") : "";
      k.style.transform = ok ? `scale(${1 + 0.5 * Math.max(0, 1 - (t - t0) * 4)}) rotate(${(o.ok === false ? 1 : 0) * Math.sin((t - t0) * 40) * 8 * Math.max(0, 1 - (t - t0) * 4)}deg)` : "scale(1)";
      r.style.opacity = ok ? 1 : 0.5;
      r.style.transform = ok ? `translateX(${Math.max(0, 1 - (t - t0) * 5) * 14}px)` : "none";
    }) };
  };

  K.daftar = (s) => {
    const e = el("div", "daftar"), jeda = s.jeda || 0.6, m = s.mulai || 0.2;
    const R = (s.item || []).map((x, i) => {
      const r = el("div", "baris-c", (s.nomor ? `<span class="nomor-d">${i + 1}</span>` : '<span class="peluru"></span>') + `<span>${fm(x)}</span>`);
      e.appendChild(r); return r;
    });
    return { el: e, sfx: R.map((_, i) => [m + i * jeda, "pop", 0.3]),
      upd: (t) => R.forEach((r, i) => { const p = back((t - m - i * jeda) / 0.45); r.style.opacity = clamp((t - m - i * jeda) / 0.2); r.style.transform = `translateX(${(1 - p) * -70}px)`; }) };
  };

  // ---------- diagram alur ----------
  K.alur = (s) => {
    const e = el("div", "alur " + (s.arah === "h" ? "h" : "v"));
    const N = [], A = [], sfx = [], j = s.jeda || 0.9, m = s.mulai || 0.2;
    (s.simpul || []).forEach((x, i) => {
      const o = typeof x === "string" ? { teks: x } : x;
      if (i) { const p = el("div", "panah", "<i></i><b></b>"); e.appendChild(p); A.push(p); sfx.push([m + i * j - 0.4, "swish", 0.35]); }
      const n = el("div", "simpul " + (o.warna || ""), (o.ikon ? `<span class="ik">${o.ikon}</span>` : "") + `<span>${fm(o.teks)}</span>`);
      e.appendChild(n); N.push(n); sfx.push([m + i * j, "pop", 0.45]);
    });
    const pk = [0, 1, 2, 3].map((k) => { const d = el("div", "paket"); d.style.opacity = 0; e.appendChild(d); return d; });
    return { el: e, sfx, upd: (t) => {
      N.forEach((n, i) => {
        const t0 = m + i * j, p = back((t - t0) / 0.5), gl = clamp(1 - (t - t0 - 0.1) / 0.7) * (t >= t0 ? 1 : 0);
        n.style.opacity = clamp((t - t0) / 0.2); n.style.transform = `scale(${0.6 + 0.4 * p})`;
        n.style.boxShadow = `0 8px 14px rgba(40,25,10,.28), 0 0 0 ${16 * gl}px rgba(255,122,47,${0.35 * gl}), 0 0 ${40 * gl}px rgba(255,170,90,${0.8 * gl})`;
      });
      const kedudukan = [0, 0, 0, 0].map(() => null);
      A.forEach((a, i) => {
        const g0 = m + (i + 1) * j - 0.5, g = ease((t - g0) / 0.35);
        a.firstChild.style.transform = (s.arah === "h" ? `scaleX(${g})` : `scaleY(${g})`);
        a.style.opacity = t >= g0 ? 1 : 0;
        if (s.paket !== false) {
          const a1 = N[i], a2 = N[i + 1];
          const cx = (n) => n.offsetLeft + n.offsetWidth / 2 - 15, cy = (n) => n.offsetTop + n.offsetHeight / 2 - 15;
          pk.forEach((d, k) => {
            const q = (t - g0 - 0.1 - k * 0.06) / 0.55;
            if (q >= 0 && q <= 1) {
              const qq = ease(q);
              d.style.opacity = (1 - k * 0.28) * (k ? 0.8 : 1); d.style.transform = `translate(${cx(a1) + (cx(a2) - cx(a1)) * qq}px,${cy(a1) + (cy(a2) - cy(a1)) * qq}px) scale(${(1 + 0.25 * Math.sin(qq * Math.PI)) * (1 - k * 0.18)})`;
              kedudukan[k] = 1;
            }
          });
        }
      });
      pk.forEach((d, k) => { if (!kedudukan[k]) d.style.opacity = 0; });
    } };
  };

  // ---------- lembar kerja tiruan (spreadsheet generik) ----------
  // s: {kolom:["A","B"], lebar_kolom:[300,260], baris:[[..],[..]] (baris 1 = judul kolom), pilih:"B2",
  //     langkah:[{at, pilih:"B2"} | {at, ketik:"=TRIM(A2)", sel?, hasil?:"Budi", kec?} | {at, isi:[["B3","Ani"],...], jeda?, pratinjau?:true}]}
  K.lembar = (s) => {
    const kol = s.kolom || ["A", "B", "C"], lw = s.lebar_kolom || kol.map(() => 260), rows = s.baris || [];
    const e = el("div", "lembar");
    const fb = el("div", "fbar", `<span class="nm"></span><span class="fx">fx</span><span class="isi"></span>`); e.appendChild(fb);
    const nm = fb.querySelector(".nm"), fi = fb.querySelector(".isi");
    const tb = el("table", "grid"); e.appendChild(tb);
    const hr = el("tr"); hr.appendChild(el("th", "pojok")); kol.forEach((k, i) => { const th = el("th", "", k); th.style.width = lw[i] + "px"; hr.appendChild(th); }); tb.appendChild(hr);
    const sel = {}, awal = {};
    rows.forEach((r, ri) => {
      const tr = el("tr"); tr.appendChild(el("th", "nomor", String(ri + 1)));
      kol.forEach((k, ci) => { const id = k + (ri + 1), td = el("td", ri === 0 && s.judul !== false ? "jud" : ""); td.textContent = r[ci] == null ? "" : r[ci]; sel[id] = td; awal[id] = td.textContent; tr.appendChild(td); });
      tb.appendChild(tr);
    });
    const L = (s.langkah || []).slice().sort((a, b) => a.at - b.at), sfx = [];
    L.forEach((x) => {
      if (x.ketik) { const kec = x.kec || 14; sfx.push(...ticks(x.at, x.ketik.length / kec, 0.07, 0.22)); if (x.hasil != null) sfx.push([x.at + x.ketik.length / kec + 0.25, "pop", 0.4]); }
      if (x.isi) x.isi.forEach((_, i) => sfx.push([x.at + i * (x.jeda || 0.12), "pop", 0.3]));
      if (x.pilih) sfx.push([x.at, "tick", 0.3]);
      if (x.warna) x.warna.forEach((_, i) => sfx.push([x.at + i * (x.jeda || 0.1), "pop", 0.3]));
    });
    return { el: e, masuk: "naik", sfx, upd: (t) => {
      const v = Object.assign({}, awal), baru = {}, pra = {}, warna = {};
      let pilih = s.pilih || null, bar = null;
      L.forEach((x) => {
        if (t < x.at) return;
        if (x.pilih) { pilih = x.pilih; bar = null; }
        if (x.ketik) {
          const id = x.sel || pilih, kec = x.kec || 14, n = jumlahKetik(t - x.at, x.ketik.length, kec), selesai = t >= x.at + x.ketik.length / kec + 0.25;
          if (x.sel) pilih = x.sel;
          if (selesai && x.hasil != null) { v[id] = x.hasil; bar = x.ketik; baru[id] = t - (x.at + x.ketik.length / kec + 0.25); }
          else { v[id] = x.ketik.slice(0, n) + (kedip() ? "|" : ""); bar = x.ketik.slice(0, n); }
        }
        if (x.warna) x.warna.forEach(([id, w], i) => { if (t >= x.at + i * (x.jeda || 0.1)) warna[id] = w; });
        if (x.isi) x.isi.forEach(([id, val], i) => { const d = t - x.at - i * (x.jeda || 0.12); if (d >= 0) { v[id] = val; baru[id] = d; if (x.pratinjau && d < (x.lama || 0.9)) pra[id] = 1; } });
      });
      Object.keys(sel).forEach((id) => {
        const td = sel[id]; if (td.textContent !== v[id]) td.textContent = v[id];
        td.classList.toggle("pilih", id === pilih); td.classList.toggle("pra", !!pra[id]);
        ["merah", "kuning", "hijau"].forEach((w) => td.classList.toggle("w-" + w, warna[id] === w));
        const d = baru[id]; td.style.background = d != null && d < 0.6 ? `rgba(46,163,106,${0.35 * (1 - d / 0.6)})` : "";
      });
      nm.textContent = pilih || "";
      fi.textContent = bar != null ? bar : (pilih ? v[pilih] || "" : "");
    } };
  };

  // ---------- tombol keyboard ----------
  K.tombol = (s) => {
    const e = el("div", "tombol-w"), ks = (s.tombol || ["Ctrl", "E"]), tekan = s.tekan == null ? 0.5 : s.tekan;
    const B = ks.map((k, i) => { if (i) e.appendChild(el("span", "plus", "+")); return e.appendChild(el("span", "keycap", esc(k))); });
    if (s.teks) e.appendChild(el("div", "lb", fm(s.teks)));
    return { el: e, masuk: "zoom", sfx: [[tekan, "tick", 0.5], [tekan + 0.05, "pop", 0.35]], upd: (t) => {
      const d = t - tekan, k = d >= 0 && d < 0.35 ? 1 - Math.abs(d - 0.12) / 0.23 : 0;
      B.forEach((b) => { b.style.transform = `translateY(${8 * Math.max(0, k)}px)`; b.style.boxShadow = `0 ${10 - 8 * Math.max(0, k)}px 0 #1b1b1b`; b.classList.toggle("on", d >= 0 && d < 0.5); });
    } };
  };

  // ---------- tabel ----------
  K.tabel = (s) => {
    const t = el("table", "tabel");
    t.innerHTML = `<thead><tr>${(s.kolom || []).map((c) => `<th>${fm(c)}</th>`).join("")}</tr></thead>`;
    const tb = el("tbody"); t.appendChild(tb);
    const R = (s.baris || []).map((b) => { const r = el("tr", "b", b.map((c) => `<td>${fm(c)}</td>`).join("")); tb.appendChild(r); return r; });
    const jeda = s.jeda || 0.5, m = s.mulai || 0.3;
    const sfx = R.map((_, i) => [m + i * jeda, "tick", 0.35]).concat((s.sorot || []).map((o) => [o.at == null ? 1 : o.at, "ding", 0.5]));
    return { el: t, sfx, upd: (tt) => {
      R.forEach((r, i) => { const t0 = m + i * jeda; r.style.opacity = clamp((tt - t0) / 0.25); r.style.transform = `translateY(${(1 - ease((tt - t0) / 0.35)) * 24}px)`; });
      (s.sorot || []).forEach((o) => {
        const c = R[o.baris] && R[o.baris].children[o.kolom];
        if (!c) return;
        const a = o.at == null ? 1 : o.at, on = tt >= a, pul = on ? 0.5 + 0.5 * Math.sin((tt - a) * 8) : 0;
        c.style.background = on ? `rgba(255,122,47,${0.28 + 0.15 * pul})` : "transparent";
        c.style.fontWeight = on ? "700" : "400"; c.style.color = on ? "#b44a0a" : "";
        c.style.transform = on ? `scale(${1 + 0.06 * Math.max(0, 1 - (tt - a) * 4)})` : "none";
      });
    } };
  };

  // ---------- formulir / login (tiruan generik) ----------
  K.login = (s) => {
    const e = el("div", "form", `<h3>${fm(s.judul || "Masuk")}</h3>`), sfx = [];
    const m = s.mulai || 0.4, gap = s.jedaBidang || 1.3;
    const F = (s.bidang || []).map((b, i) => {
      const w = el("div", "bidang", `<label>${esc(b.label || "")}</label><div class="kolom"></div>`); e.appendChild(w);
      ticks(m + i * gap, String(b.nilai || "").length / (b.kec || 14), 0.07, 0.2).forEach((x) => sfx.push(x));
      return { k: w.querySelector(".kolom"), b };
    });
    const tb = el("div", "tombol", fm(s.tombol || "Masuk") + '<div class="riak"></div>'); e.appendChild(tb);
    const rk = tb.querySelector(".riak");
    const hs = el("div", "hasil" + (s.galat ? " galat" : ""), fm(s.hasil || "")); hs.style.opacity = 0; e.appendChild(hs);
    const ketuk = s.ketuk != null ? s.ketuk : m + F.length * gap + 0.3;
    sfx.push([ketuk, "klik", 0.6]); if (s.hasil) sfx.push([ketuk + 0.5, s.galat ? "buzz" : "ding", 0.5]);
    return { el: e, masuk: "naik", sfx, upd: (t) => {
      F.forEach(({ k, b }, i) => {
        const t0 = m + i * gap, v = String(b.nilai || ""), n = jumlahKetik(t - t0, v.length, b.kec || 14);
        const aktif = t >= t0 && t < t0 + gap, cur = aktif ? `<span class="kursor" style="opacity:${kedip()}">▍</span>` : "";
        k.className = "kolom" + (aktif ? " fokus" : "");
        k.innerHTML = b.sensor ? "•".repeat(Math.max(0, n)) + cur : esc(v.slice(0, Math.max(0, n))) + cur;
      });
      const q = clamp((t - ketuk) / 0.3);
      tb.style.transform = `scale(${1 - 0.08 * Math.sin(q * Math.PI)})`;
      tb.style.background = t >= ketuk ? "#e0601a" : "";
      const r = clamp((t - ketuk) / 0.6); rk.style.opacity = t >= ketuk ? 1 - r : 0; rk.style.transform = `scale(${1 + r * 14})`;
      hs.style.opacity = clamp((t - ketuk - 0.5) / 0.3);
      hs.style.transform = `translateY(${(1 - ease((t - ketuk - 0.5) / 0.4)) * 14}px)`;
    } };
  };

  // ---------- bingkai ponsel & jendela ----------
  K.ponsel = (s) => {
    const e = el("div", "ponsel"); e.style.width = (s.lebar || 560) + "px";
    const l = el("div", "layar"); e.appendChild(l);
    const ch = anak(s.anak, l);
    return { el: e, masuk: "naik", kids: ch, upd: (t) => updAnak(ch, t) };
  };
  K.jendela = (s) => {
    const e = el("div", "jendela", `<div class="bar"><i></i><i></i><i></i><span>${esc(s.url || s.judul || "aplikasi")}</span></div>`);
    const b = el("div", "badan"); e.appendChild(b);
    const ch = anak(s.anak, b);
    return { el: e, masuk: "naik", kids: ch, upd: (t) => updAnak(ch, t) };
  };

  // ---------- grafik ----------
  K.grafik = (s) => {
    const e = el("div", "grafik", s.judul ? `<h4>${fm(s.judul)}</h4>` : "");
    const nil = s.nilai || [], mx = s.maks || Math.max(...nil, 1), lab = s.label || [], sat = s.satuan || "";
    const fmt = (v) => (s.awalan || "") + rupiah(v, s.desimal || 0) + sat, m = s.mulai || 0.3;
    if (s.jenis === "garis") {
      const W = 840, H = 260, pad = 20, pts = nil.map((v, i) => [pad + (W - 2 * pad) * (nil.length === 1 ? 0.5 : i / (nil.length - 1)), H - pad - (H - 2 * pad) * (v / mx)]);
      const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
      const svg = el("div", "", `<svg viewBox="0 0 ${W} ${H}"><path d="${d}" fill="none" stroke="#ff7a2f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>${pts.map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="11" fill="#14213d" opacity="0"/>`).join("")}</svg>`);
      e.appendChild(svg);
      const ls = el("div", "", lab.map((l) => `<span>${esc(l)}</span>`).join("")); ls.style.cssText = "display:flex;justify-content:space-between;font-size:25px;color:#7b6a52;margin-top:8px"; e.appendChild(ls);
      const path = svg.querySelector("path"), cs = svg.querySelectorAll("circle");
      return { el: e, masuk: "naik", sfx: [[m, "swish", 0.35]], upd: (t) => { const g = ease((t - m) / (s.dur || 1.6)); path.setAttribute("stroke-dashoffset", 1 - g); cs.forEach((c, i) => { const on = g >= (i / Math.max(1, nil.length - 1)) - 0.01; c.setAttribute("opacity", on ? 1 : 0); }); } };
    }
    const w = el("div", "batang-w"); e.appendChild(w);
    const Bs = nil.map((v, i) => {
      const b = el("div", "batang" + (s.sorot === i ? " hi" : ""), `<div class="nl"></div><div class="isi-b"></div><div class="lb">${esc(lab[i] || "")}</div>`);
      w.appendChild(b); return { b, v, ib: b.querySelector(".isi-b"), nl: b.querySelector(".nl") };
    });
    return { el: e, masuk: "naik", sfx: Bs.map((_, i) => [m + i * 0.18 + 0.1, "tick", 0.4]), upd: (t) => Bs.forEach(({ ib, nl, v }, i) => {
      const g = ease((t - m - i * 0.18) / (s.dur || 0.8));
      ib.style.height = (g * (v / mx) * 190) + "px"; nl.textContent = g > 0.5 ? fmt(v) : "";
    }) };
  };

  // ---------- cuplikan kode ----------
  const KW = /^(const|let|var|function|return|if|else|for|while|import|from|export|async|await|def|class|try|catch|new|true|false|null|SELECT|FROM|WHERE|INSERT|INTO|UPDATE|SET|VALUES|AND|OR|select|from|where|insert|into|update|set|values)$/;
  function tokenKode(line) {
    const out = []; const re = /(\/\/.*|#.*|--.*)|("[^"]*"|'[^']*'|`[^`]*`)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+|.)/g; let m;
    while ((m = re.exec(line))) {
      if (m[1]) out.push([m[1], "cm"]); else if (m[2]) out.push([m[2], "st"]); else if (m[3]) out.push([m[3], "nm"]);
      else if (m[4]) out.push([m[4], KW.test(m[4]) ? "kw" : ""]); else out.push([m[5], ""]);
    }
    return out;
  }
  K.kode = (s) => {
    const e = el("div", "kode"); const lines = (s.baris || []).map((l) => ({ tok: tokenKode(l), len: l.length, w: e.appendChild(el("span", "ln")) }));
    const total = lines.reduce((a, l) => a + l.len, 0), kec = s.kec || 45;
    const hi = s.sorot || [], hiAt = s.sorotAt == null ? (total / kec + 0.4) : s.sorotAt;
    const sfx = ticks(0.3, total / kec, 0.055, 0.18); if (hi.length) sfx.push([hiAt, "ding", 0.4]);
    return { el: e, masuk: "naik", sfx, upd: (t) => {
      let sisa = Math.floor(Math.max(0, t - 0.3) * kec);
      lines.forEach((l, i) => {
        let h = "", n = Math.min(sisa, l.len); sisa -= n;
        for (const [txt, c] of l.tok) { if (n <= 0) break; const p = txt.slice(0, n); n -= p.length; h += c ? `<span class="${c}">${esc(p)}</span>` : esc(p); }
        l.w.innerHTML = h || " "; l.w.className = "ln" + (hi.includes(i) && t >= hiAt ? " hi" : "");
      });
    } };
  };

  // ---------- sebelum / sesudah ----------
  K.bandingkan = (s) => {
    const kol = (o, cls, tanda) => { const d = el("div", cls, `<h4>${fm(o.judul || (cls === "l" ? "Sebelum" : "Sesudah"))}</h4>`); const its = (o.item || []).map((x) => d.appendChild(el("div", "it", `<span style="color:${cls === "l" ? "#c8372d" : "#2ea36a"};font-weight:700">${tanda}</span><span>${fm(x)}</span>`))); return { d, its }; };
    const e = el("div", "band"), L = kol(s.kiri || {}, "l", "✕"), R = kol(s.kanan || {}, "r", "✓");
    e.appendChild(L.d); e.appendChild(R.d);
    const m = s.mulai || 0.2, jeda = s.jeda || 0.5, nL = L.its.length, rs = m + nL * jeda + 0.3;
    const sfx = L.its.map((_, i) => [m + i * jeda, "tick", 0.35]).concat(R.its.map((_, i) => [rs + i * jeda, "pop", 0.35]));
    return { el: e, masuk: "naik", sfx, upd: (t) => {
      L.its.forEach((x, i) => { const a = m + i * jeda; x.style.opacity = clamp((t - a) / 0.25); x.style.transform = `translateX(${(1 - ease((t - a) / 0.35)) * -36}px)`; });
      R.d.style.opacity = clamp((t - rs + 0.3) / 0.3);
      R.its.forEach((x, i) => { const a = rs + i * jeda; x.style.opacity = clamp((t - a) / 0.25); x.style.transform = `translateX(${(1 - ease((t - a) / 0.35)) * 36}px)`; });
    } };
  };

  // ---------- garis waktu ----------
  K.garis_waktu = (s) => {
    const e = el("div", "garis-w"), g = el("div", "g", "<i></i>"); e.appendChild(g);
    const P = (s.titik || []), n = P.length, jeda = s.jeda || 0.9, m = s.mulai || 0.3;
    const T_ = P.map((p, i) => {
      const x = n === 1 ? 50 : 6 + (88 * i) / (n - 1);
      const d = el("div", "titik"); d.style.left = x + "%"; g.appendChild(d);
      const l = el("div", "titik-t", `<b>${esc(p.jam || "")}</b>${fm(p.teks || "")}`); l.style.left = x + "%"; e.appendChild(l);
      return { d, l, x };
    });
    const bar = g.firstChild;
    return { el: e, masuk: "naik", sfx: T_.map((_, i) => [m + i * jeda, "pop", 0.4]), upd: (t) => {
      T_.forEach(({ d, l }, i) => { const t0 = m + i * jeda; d.className = "titik" + (t >= t0 ? " on" : ""); d.style.transform = t >= t0 ? `scale(${1 + 0.6 * Math.max(0, 1 - (t - t0) * 4)})` : "scale(1)"; l.style.opacity = clamp((t - t0) / 0.3); l.style.transform = `translateX(-50%) translateY(${(1 - ease((t - t0) / 0.4)) * 14}px)`; });
      const idx = n > 1 ? clamp((t - m) / (jeda * (n - 1))) : (t >= m ? 1 : 0);
      bar.style.width = (t >= m ? 6 + 88 * idx : 0) + "%";
    } };
  };

  };
})(window);
