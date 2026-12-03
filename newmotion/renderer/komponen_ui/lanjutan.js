/* Komponen UI lanjutan papan. Semua fungsi bantu diterima melalui lingkungan. */
(function (global) {
  global.daftarKomponenLanjutan = function (lingkungan) {
    const { K, clamp, ease, back, esc, fm, el, rng, ticks, ketikHTML, jumlahKetik, anak, updAnak, rupiah, kedip, HURUF } = lingkungan;

  // ---------- hitung mundur ----------
  K.hitung = (s) => {
    const e = el("div", "hitung"), n0 = s.dari == null ? 3 : s.dari, satuan = s.satuan || ["Hari", "Jam", "Menit", "Detik"];
    const nilai = s.nilai || [2, 14, 30, 0];
    const kot = satuan.map((u, i) => { const k = el("div", "hk", `<b>00</b><span>${esc(u)}</span>`); e.appendChild(k); return k.querySelector("b"); });
    if (s.teks) e.appendChild(el("div", "hlb", fm(s.teks)));
    return { el: e, sfx: ticks(0.3, Math.min(6, s.lama || 4), 1, 0.25), upd: (t) => {
      // detik terus berkurang mulai dari nilai awal
      let total = ((nilai[0] * 24 + nilai[1]) * 60 + nilai[2]) * 60 + (nilai[3] || 0) - Math.max(0, Math.floor(t - 0.3));
      total = Math.max(0, total);
      const v = [Math.floor(total / 86400), Math.floor(total / 3600) % 24, Math.floor(total / 60) % 60, total % 60];
      kot.forEach((k, i) => { const x = String(v[i]).padStart(2, "0"); if (k.textContent !== x) k.textContent = x; });
    } };
  };

  // ---------- peta rute skematis (titik + garis bergerak + ikon kendaraan) ----------
  K.rute = (s) => {
    const W = s.lebar_peta || 860, H = s.tinggi || 620, ns = "http://www.w3.org/2000/svg";
    const e = el("div", "rute"); e.style.width = W + "px"; e.style.height = H + "px";
    const titik = s.titik || []; // [{nama, x:0-1, y:0-1, at}]
    const svg = document.createElementNS(ns, "svg"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", W); svg.setAttribute("height", H); e.appendChild(svg);
    const P = titik.map((p) => [p.x * W, p.y * H]);
    let d = ""; P.forEach((q, i) => { if (!i) d = `M ${q[0]} ${q[1]}`; else { const a = P[i - 1], mx = (a[0] + q[0]) / 2, my = Math.min(a[1], q[1]) - 60; d += ` Q ${mx} ${my} ${q[0]} ${q[1]}`; } });
    const bayang = document.createElementNS(ns, "path"); bayang.setAttribute("d", d); bayang.setAttribute("class", "rute-bg"); svg.appendChild(bayang);
    const jalur = document.createElementNS(ns, "path"); jalur.setAttribute("d", d); jalur.setAttribute("class", "rute-jalan"); svg.appendChild(jalur);
    const L = () => jalur.getTotalLength();
    const node = titik.map((p, i) => { const n = el("div", "rute-titik", `<i></i><span>${fm(p.nama)}</span>`); n.style.left = P[i][0] + "px"; n.style.top = P[i][1] + "px"; e.appendChild(n); return n; });
    const mobil = el("div", "rute-mobil", s.ikon || "🚐"); e.appendChild(mobil);
    const m0 = s.mulai == null ? 0.4 : s.mulai, lama = s.lama || 3.5;
    let segL = null;
    return { el: e, sfx: [[m0, "whoosh", 0.25], ...titik.map((p, i) => [m0 + (i / Math.max(1, titik.length - 1)) * lama, "pop", 0.4])], upd: (t) => {
      const tot = L(); if (!segL) { segL = [0]; let acc = 0; for (let i = 1; i < P.length; i++) { /* perkiraan panjang tiap ruas */ acc += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) * 1.15; segL.push(acc); } const k = tot / (segL[segL.length - 1] || 1); segL = segL.map((x) => x * k); }
      const q = ease((t - m0) / lama), panjang = tot * q;
      jalur.style.strokeDasharray = `${tot}`; jalur.style.strokeDashoffset = `${tot - panjang}`;
      const pt = jalur.getPointAtLength(Math.max(0.01, panjang)); mobil.style.transform = `translate(${pt.x}px,${pt.y}px)`; mobil.style.opacity = t >= m0 ? 1 : 0;
      node.forEach((n, i) => { const on = panjang >= segL[i] - 2; n.classList.toggle("on", on); n.style.opacity = clamp((t - m0 + 0.6 - i * 0.15) / 0.3); });
    } };
  };

  // ---------- terminal agen AI: banner ASCII, perintah diketik, panggilan alat, jawaban mengalir ----------
  K.terminal = (s) => {
    const e = el("div", "term", `<div class="tbar"><i></i><i></i><i></i><span>${esc(s.judul || "terminal")}</span></div><div class="tisi"></div>`);
    const isi = e.querySelector(".tisi"), sfx = [];
    const ban = String(s.banner || "").toUpperCase().split("").filter((c) => HURUF[c]);
    const banRows = ban.length ? [0, 1, 2, 3, 4].map((r) => ban.map((c) => HURUF[c][r].replace(/#/g, s.huruf || "█").replace(/ /g, " ")).join(" ")) : [];
    const pre = el("pre", "tban"); isi.appendChild(pre);
    const baris = (s.baris || []).map((b) => { const o = typeof b === "string" ? { teks: b } : b; const d = el("div", "tl " + (o.jenis || "jawab")); isi.appendChild(d); return { d, o }; });
    let t0 = 0.3; const jadwal = [];
    banRows.forEach((r, i) => sfx.push([t0 + i * 0.08, "tick", 0.2]));
    t0 += banRows.length ? banRows.length * 0.08 + 0.4 : 0;
    baris.forEach(({ o }) => {
      const at = o.at != null ? o.at : t0, kec = o.jenis === "perintah" ? 18 : o.jenis === "alat" ? 999 : 45;
      const dur = o.jenis === "alat" ? (o.lama || 1.2) : o.teks.length / kec;
      jadwal.push({ at, dur, kec }); if (o.jenis === "perintah") sfx.push(...ticks(at, dur, 0.07, 0.22)); if (o.jenis === "alat") sfx.push([at + dur, "ding", 0.35]);
      t0 = at + dur + 0.35;
    });
    const SP = "⠋⠙⠹⠸⠼⠴⠦⠧⠇⠏";
    return { el: e, sfx, upd: (t) => {
      const nb = Math.floor(clamp((t - 0.3) / Math.max(0.01, banRows.length * 0.08)) * banRows.length);
      pre.textContent = banRows.slice(0, nb).join("\n");
      baris.forEach(({ d, o }, i) => {
        const j = jadwal[i]; if (t < j.at) { d.style.display = "none"; return; } d.style.display = "block";
        if (o.jenis === "alat") {
          const selesai = t >= j.at + j.dur;
          d.innerHTML = `<b>${selesai ? "✓" : SP[Math.floor(t * 12) % SP.length]}</b> ${esc(o.teks)}${selesai && o.hasil ? ` <em>→ ${esc(o.hasil)}</em>` : ""}`;
        } else {
          const n = jumlahKetik(t - j.at, o.teks.length, j.kec), kur = t < j.at + j.dur + 0.6 && (i === baris.length - 1 || t < jadwal[i + 1].at);
          d.innerHTML = (o.jenis === "perintah" ? '<span class="pr">❯</span> ' : "") + esc(o.teks.slice(0, n)) + (kur && kedip() ? '<span class="kr">▌</span>' : "");
        }
      });
    } };
  };

  // ---------- kanvas alur otomasi gaya simpul (umum, tanpa merek) ----------
  K.kanvas = (s) => {
    const W = s.lebar_kanvas || 900, H = s.tinggi || 640, ns = "http://www.w3.org/2000/svg";
    const e = el("div", "kanvas"); e.style.width = W + "px"; e.style.height = H + "px";
    const svg = document.createElementNS(ns, "svg"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("width", W); svg.setAttribute("height", H); e.appendChild(svg);
    const S = (s.simpul || []).map((o, i) => { const n = el("div", "ks " + (o.warna || ""), `<span class="ik">${o.ikon || ""}</span><span>${fm(o.teks)}</span><b class="ok">✓</b>`); n.style.left = o.x * W + "px"; n.style.top = o.y * H + "px"; e.appendChild(n); return { n, o }; });
    const jeda = s.jeda || 0.8, m0 = s.mulai == null ? 0.3 : s.mulai;
    const T = S.map(({ o }, i) => (o.at != null ? o.at : m0 + i * jeda));
    const kabel = (s.sambung || []).map(([a, b]) => {
      const p = document.createElementNS(ns, "path"); p.setAttribute("class", "kabel"); svg.appendChild(p);
      const dot = el("div", "kdot"); e.appendChild(dot); return { a, b, p, dot, siap: false };
    });
    return { el: e, sfx: T.map((t) => [t, "pop", 0.35]).concat(T.map((t) => [t + 0.45, "ding", 0.2])), upd: (t) => {
      S.forEach(({ n }, i) => { const p = back((t - T[i]) / 0.45); n.style.opacity = clamp((t - T[i]) / 0.2); n.style.transform = `translate(-50%,-50%) scale(${0.6 + 0.4 * p})`; n.classList.toggle("done", t >= T[i] + 0.45); });
      kabel.forEach((k) => {
        const A = S[k.a].n, B = S[k.b].n;
        if (!k.siap) { const x1 = A.offsetLeft + A.offsetWidth / 2, y1 = A.offsetTop, x2 = B.offsetLeft - B.offsetWidth / 2, y2 = B.offsetTop, dx = Math.max(60, (x2 - x1) / 2);
          k.p.setAttribute("d", `M ${x1} ${y1} C ${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2} ${y2}`); k.L = k.p.getTotalLength(); k.p.style.strokeDasharray = k.L; k.siap = true; }
        const t1 = T[k.a] + 0.3, t2 = T[k.b], q = ease((t - t1) / Math.max(0.2, t2 - t1));
        k.p.style.strokeDashoffset = k.L * (1 - q);
        const r = (t - t2) % 1.4, on = t > t2 + 0.3; k.dot.style.opacity = on ? 1 : 0;
        if (on) { const pt = k.p.getPointAtLength(k.L * ((t - t2) % 1.4) / 1.4); k.dot.style.transform = `translate(${pt.x}px,${pt.y}px)`; }
      });
    } };
  };

  // ---------- ulasan pelanggan (pakai hanya ulasan asli) ----------
  K.ulasan = (s) => {
    const e = el("div", "ulasan", `<div class="bintang"></div><div class="uq">“${fm(s.teks || "")}”</div><div class="un">${fm(s.nama || "")}${s.sumber ? ` · <small>${esc(s.sumber)}</small>` : ""}</div>`);
    const bt = e.querySelector(".bintang"), nb = s.bintang || 5;
    const B = [...Array(5)].map((_, i) => bt.appendChild(el("span", i < nb ? "on" : "", "★")));
    return { el: e, masuk: "naik", sfx: B.slice(0, nb).map((_, i) => [0.4 + i * 0.12, "pop", 0.3]), upd: (t) => {
      B.forEach((b, i) => { const p = back((t - 0.4 - i * 0.12) / 0.3); b.style.transform = `scale(${p})`; });
    } };
  };
  // ---------- layar meredup + kotak seleksi ditarik (tangkap layar sebagian) ----------
  K.seleksi = (s) => {
    const w = el("div", "seleksi-w"), ch = anak([s.anak || { tipe: "jendela", url: "dokumen", anak: [{ tipe: "teks", teks: "…" }] }], w);
    const redup = el("div", "sel-redup"), kot = el("div", "sel-kotak"); w.appendChild(redup); w.appendChild(kot);
    const a = s.mulai == null ? 0.6 : s.mulai, r = s.kotak || [0.15, 0.25, 0.7, 0.45]; // x,y,w,h pecahan
    return { el: w, kids: ch, sfx: [[a, "swish", 0.3], [a + 1.0, "klik", 0.5]], upd: (t) => {
      updAnak(ch, t);
      const d = clamp((t - a + 0.4) / 0.3); redup.style.opacity = 0.55 * d * (t < a + 1.6 ? 1 : clamp(1 - (t - a - 1.6) / 0.3));
      const q = ease((t - a) / 0.9); kot.style.opacity = t >= a && t < a + 1.9 ? 1 : 0;
      kot.style.left = r[0] * 100 + "%"; kot.style.top = r[1] * 100 + "%"; kot.style.width = r[2] * q * 100 + "%"; kot.style.height = r[3] * q * 100 + "%";
    } };
  };
  K.ikon = (s) => ({ el: el("div", "ikonbesar", `<div class="ik">${s.ikon || "⭐"}</div>${s.teks ? `<div class="lb">${fm(s.teks)}</div>` : ""}`), masuk: "zoom" });

  K.lencana = (s) => {
    const e = el("div", "lencana-w"), jeda = s.jeda || 0.3;
    const L = (s.item || []).map((x) => e.appendChild(el("span", "lencana " + (s.warna || ""), fm(x))));
    return { el: e, sfx: L.map((_, i) => [i * jeda + 0.1, "pop", 0.35]),
      upd: (t) => L.forEach((x, i) => { const p = back((t - i * jeda) / 0.4); x.style.opacity = clamp((t - i * jeda) / 0.2); x.style.transform = `scale(${0.5 + 0.5 * p})`; }) };
  };

  K.angka = (s) => {
    const e = el("div", "angka", `<div class="n"></div>${s.label ? `<div class="lb">${fm(s.label)}</div>` : ""}`);
    const n = e.querySelector(".n"), dur = s.dur || 1.4;
    return { el: e, masuk: "zoom", sfx: ticks(0.2, dur, 0.06, 0.2), upd: (t) => { const v = (s.nilai || 0) * ease((t - 0.2) / dur); n.textContent = (s.awalan || "") + rupiah(v, s.desimal || 0) + (s.akhiran || ""); n.style.transform = `scale(${1 + 0.04 * Math.sin(t * 20) * (1 - ease((t - 0.2) / dur))})`; } };
  };

  K.jam = (s) => ({ el: el("div", "jam", `<div class="j">${esc(s.jam || "07:00")}</div>${s.teks ? `<div class="lb">${fm(s.teks)}</div>` : ""}`), masuk: "zoom" });

  K.progress = (s) => {
    const e = el("div", "prog", `<div class="lb"><span>${fm(s.label || "")}</span><b class="v"></b></div><div class="tr"><i></i></div>`);
    const i = e.querySelector("i"), v = e.querySelector(".v");
    return { el: e, sfx: [[0.2, "swish", 0.22]], upd: (t) => { const x = (s.nilai == null ? 100 : s.nilai) * ease((t - 0.2) / (s.dur || 1.2)); i.style.width = x + "%"; v.textContent = Math.round(x) + "%"; } };
  };

  K.sensor = (s) => {
    const e = el("div", "sensor", `${esc(s.teks || "rahasia-123")}<div class="bar"></div>`);
    const b = e.querySelector(".bar"), a0 = s.sensorAt == null ? 0.8 : s.sensorAt;
    return { el: e, sfx: [[a0, "swish", 0.4]], upd: (t) => { b.style.width = ease((t - a0) / 0.4) * (e.offsetWidth + 12) + "px"; } };
  };

  K.notifikasi = (s) => {
    const e = el("div", "notif " + (s.gaya || ""), `<span class="ik">${s.ikon || "🔔"}</span><div>${s.sub ? `<small>${esc(s.sub)}</small>` : ""}${s.judul ? `<b>${fm(s.judul)}</b> ` : ""}${fm(s.teks || "")}</div>`);
    return { el: e, masuk: "naik", sfx: [[0.12, "notif", 0.6]] };
  };

  // ---------- chat ----------
  K.chat = (s) => {
    const e = el("div", "chat"), sfx = [];
    const B = (s.pesan || []).map((m) => {
      const b = el("div", "gel " + (m.dari || "kiri")); e.appendChild(b);
      const txt = String(m.teks || "");
      sfx.push([m.at || 0, "pop", 0.4]);
      if (m.ketik !== false) ticks((m.at || 0) + 0.15, txt.length / (m.kec || 32), 0.085, 0.2).forEach((x) => sfx.push(x));
      return { b, m };
    });
    return { el: e, sfx, upd: (t) => B.forEach(({ b, m }) => {
      const tl = t - (m.at || 0), txt = String(m.teks || "");
      if (tl < 0) { b.style.opacity = 0; return; }
      const nama = m.nama ? `<span class="nama">${esc(m.nama)}</span>` : "";
      const ketik = m.ketik !== false;
      const n = ketik ? jumlahKetik(tl - 0.15, txt.length, m.kec || 32) : txt.length;
      b.innerHTML = nama + ketikHTML(txt, Math.max(0, n), ketik && n < txt.length);
      const p = back(tl / 0.35); b.style.opacity = clamp(tl / 0.15);
      b.style.transform = `translateY(${(1 - p) * 28}px) scale(${0.85 + 0.15 * p})`;
    }) };
  };

  };
})(window);
