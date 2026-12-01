/* Komponen UI visualisasi papan. Fungsi bantu diterima melalui lingkungan. */
(function (global) {
  global.daftarKomponenVisualisasi = function (lingkungan) {
    const { K, clamp, ease, back, esc, fm, el, rng, ticks, ketikHTML, jumlahKetik, kedip } = lingkungan;

  // ---------- donat persen ----------
  K.donat = (s) => {
    const W = { hijau: "#2ea36a", merah: "#c8372d", cyan: "#22c3e6", navy: "#14213d" }[s.warna] || "#ff7a2f";
    const e = el("div", "donat", `<svg viewBox="0 0 300 300"><circle cx="150" cy="150" r="118" fill="none" stroke="#e8dfcd" stroke-width="40"/><circle class="arc" cx="150" cy="150" r="118" fill="none" stroke="${W}" stroke-width="40" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 150 150)"/></svg><div class="dn"><b></b>${s.teks ? `<span>${fm(s.teks)}</span>` : ""}</div>${s.label ? `<div class="dl">${fm(s.label)}</div>` : ""}`);
    const arc = e.querySelector(".arc"), b = e.querySelector(".dn b"), m = s.mulai || 0.3, v = s.nilai == null ? 75 : s.nilai;
    return { el: e, masuk: "zoom", sfx: ticks(m, s.dur || 1.3, 0.08, 0.18).concat([[m + (s.dur || 1.3), "ding", 0.35]]), upd: (t) => {
      const x = v * ease((t - m) / (s.dur || 1.3)); arc.setAttribute("stroke-dasharray", `${x} ${100 - x}`); b.textContent = Math.round(x) + (s.satuan == null ? "%" : s.satuan);
    } };
  };

  // ---------- kuis pilihan ganda (hitung mundur lalu jawaban benar menyala) ----------
  K.kuis = (s) => {
    const e = el("div", "kuis", `<div class="kq">${fm(s.tanya || "")}</div><div class="kt"><i></i></div>`);
    const jw = s.jawab == null ? 3 : s.jawab, bar = e.querySelector(".kt i"), H = "ABCDEF";
    const O = (s.opsi || []).map((o, i) => { const b = el("div", "ko", `<span class="kh">${H[i]}</span><span>${fm(o)}</span><span class="kx"></span>`); e.appendChild(b); return b; });
    const sfx = ticks(0.5, Math.max(0, jw - 0.6), 1, 0.3).concat([[jw, "ding", 0.55]]);
    const salah = s.pilih != null && s.pilih !== s.benar; if (salah) sfx.push([jw - 0.7, "buzz", 0.35]);
    return { el: e, masuk: "naik", sfx, upd: (t) => {
      bar.style.width = (100 * (1 - clamp((t - 0.4) / (jw - 0.4)))) + "%";
      O.forEach((b, i) => {
        const tl = t - 0.3 - i * 0.18; b.style.opacity = clamp(tl / 0.2); b.style.transform = `translateX(${(1 - ease(tl / 0.35)) * -40}px)`;
        let c = "ko";
        if (salah && i === s.pilih && t >= jw - 0.7) c += " salah";
        if (t >= jw) { if (i === s.benar) c += " benar"; else if (!(salah && i === s.pilih)) c += " redup"; }
        b.className = c; b.querySelector(".kx").textContent = c.includes("benar") ? "✓" : c.includes("salah") ? "✕" : "";
        if (t >= jw && i === s.benar) b.style.transform += ` scale(${1 + 0.05 * Math.max(0, 1 - (t - jw) * 3)})`;
      });
    } };
  };

  // ---------- tanya AI: ketik prompt, kirim, AI berpikir, jawaban mengalir per kata ----------
  K.tanya_ai = (s) => {
    const tanya = String(s.tanya || ""), kec = s.kec || 30, t0 = s.ketik_at || 0.3;
    const kirim = s.kirim != null ? s.kirim : t0 + tanya.length / kec + 0.3, ja = s.jawab_at != null ? s.jawab_at : kirim + 1.0;
    const jawab = Array.isArray(s.jawab) ? s.jawab.join("\n") : String(s.jawab || ""), kata = jawab.split(/(\s+)/), kpd = s.kec_jawab || 9;
    const e = el("div", "tai", `<div class="th"><span class="ik">${s.ikon || "✦"}</span>${esc(s.nama || "Asisten AI")}</div><div class="tc"><div class="gel kanan tq"></div><div class="mengetik">•••</div><div class="ta"></div></div><div class="tin"><div class="tx"></div><div class="tk">➤</div></div>`);
    const tq = e.querySelector(".tq"), dots = e.querySelector(".mengetik"), ta = e.querySelector(".ta"), tx = e.querySelector(".tx"), tk = e.querySelector(".tk");
    const nKata = kata.filter((k) => k.trim()).length, lama = nKata / kpd;
    const sfx = ticks(t0, tanya.length / kec, 0.085, 0.18).concat([[kirim, "swish", 0.4], [ja, "pop", 0.35]]).concat(ticks(ja, lama, 0.12, 0.1));
    return { el: e, masuk: "naik", sfx, upd: (t) => {
      const n = t < kirim ? Math.max(0, jumlahKetik(t - t0, tanya.length, kec)) : 0;
      tx.innerHTML = t < kirim ? (t >= t0 ? ketikHTML(tanya, n, true) : `<span class="ph">${esc(s.placeholder || "Tanya apa saja...")}</span>`) : `<span class="ph">${esc(s.placeholder || "Tanya apa saja...")}</span>`;
      tk.className = "tk" + (t >= kirim - 0.15 && t < kirim + 0.2 ? " on" : "");
      tq.style.display = t >= kirim ? "" : "none"; tq.textContent = tanya;
      tq.style.transform = `translateY(${(1 - back((t - kirim) / 0.35)) * 30}px)`;
      dots.style.display = t >= kirim + 0.25 && t < ja ? "" : "none"; dots.textContent = "•".repeat(1 + Math.floor(t * 4) % 3);
      if (t < ja) { ta.style.display = "none"; return; }
      ta.style.display = "";
      const k = Math.floor((t - ja) * kpd); let c = 0, out = "";
      for (const w of kata) { if (w.trim()) { if (c >= k) break; c++; } out += w; }
      ta.innerHTML = fm(out).replace(/\n/g, "<br>") + (c < nKata ? `<span class="kursor" style="opacity:${kedip()}">▍</span>` : "");
    } };
  };

  // ---------- email (tulis / baca) ----------
  K.email = (s) => {
    const isi = String(s.isi || ""), kec = s.kec || 40, m = s.mulai || 0.5, ketik = s.ketik !== false;
    const e = el("div", "email", `<div class="eh"><span class="d"></span><span class="d"></span><span class="d"></span><b>${esc(s.judul || "Pesan baru")}</b></div>` +
      (s.dari ? `<div class="ef"><span>Dari</span>${fm(s.dari)}</div>` : "") + (s.kepada ? `<div class="ef"><span>Kepada</span>${fm(s.kepada)}</div>` : "") +
      `<div class="ef"><span>Subjek</span><b>${fm(s.subjek || "")}</b></div><div class="eb"></div>` + (s.kirim != null ? `<div class="es"><span class="eb2">Kirim ➤</span><span class="ok">✓ Terkirim</span></div>` : ""));
    const eb = e.querySelector(".eb"), btn = e.querySelector(".eb2"), ok = e.querySelector(".ok");
    const sfx = ketik ? ticks(m, isi.length / kec, 0.085, 0.16) : []; if (s.kirim != null) sfx.push([s.kirim, "klik", 0.5], [s.kirim + 0.25, "ding", 0.4]);
    return { el: e, masuk: "naik", sfx, upd: (t) => {
      const n = ketik ? Math.max(0, jumlahKetik(t - m, isi.length, kec)) : isi.length;
      eb.innerHTML = ketikHTML(isi, n, ketik && n < isi.length && t >= m).replace(/\n/g, "<br>");
      if (btn) { btn.style.transform = `scale(${t >= s.kirim && t < s.kirim + 0.15 ? 0.9 : 1})`; ok.style.opacity = clamp((t - s.kirim - 0.2) / 0.2); }
    } };
  };

  // ---------- kalender bulan ----------
  K.kalender = (s) => {
    const hari = s.hari || 31, mulai = s.mulai || 0, nm = s.nama_hari || ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
    const e = el("div", "kal", `<div class="kalh">${fm(s.bulan || "")}</div><div class="kg">${nm.map((h) => `<span class="hn">${esc(h)}</span>`).join("")}${"<span></span>".repeat(mulai)}</div>`);
    const g = e.querySelector(".kg"), sel = {};
    for (let d = 1; d <= hari; d++) { const c = el("span", "kd", String(d)); g.appendChild(c); sel[d] = c; }
    const T_ = (s.tandai || []).map((x, i) => (typeof x === "number" ? { tgl: x } : x)).map((x, i) => Object.assign({ at: 0.6 + i * 0.4 }, x));
    const lab = el("div", "kl"); e.appendChild(lab);
    return { el: e, masuk: "naik", sfx: T_.map((x) => [x.at, "pop", 0.4]), upd: (t) => {
      let teks = "";
      T_.forEach((x) => { const c = sel[x.tgl]; if (!c) return; const on = t >= x.at; c.className = "kd" + (on ? " on " + (x.warna || "") : ""); c.style.transform = on ? `scale(${1 + 0.5 * Math.max(0, 1 - (t - x.at) * 4)})` : ""; if (on && x.teks) teks = `<b>${x.tgl}</b> ${fm(x.teks)}`; });
      lab.innerHTML = teks; lab.style.opacity = teks ? 1 : 0;
    } };
  };

  // ---------- meter / spidometer ----------
  K.meter = (s) => {
    const e = el("div", "meter", `<svg viewBox="0 0 400 230"><defs><linearGradient id="mg" x1="0" x2="1"><stop offset="0" stop-color="#c8372d"/><stop offset=".5" stop-color="#f2b705"/><stop offset="1" stop-color="#2ea36a"/></linearGradient></defs><path d="M40 200 A160 160 0 0 1 360 200" fill="none" stroke="url(#mg)" stroke-width="34" stroke-linecap="round"/><g class="jr"><path d="M200 200 L200 62" stroke="#14213d" stroke-width="10" stroke-linecap="round"/></g><circle cx="200" cy="200" r="20" fill="#14213d"/></svg><div class="ml"><span>${fm(s.kiri || "")}</span><b></b><span>${fm(s.kanan || "")}</span></div>${s.label ? `<div class="dl">${fm(s.label)}</div>` : ""}`);
    const j = e.querySelector(".jr"), b = e.querySelector(".ml b"), m = s.mulai || 0.3, a0 = s.dari || 0, v = s.nilai == null ? 80 : s.nilai;
    return { el: e, masuk: "zoom", sfx: [[m, "swish", 0.35], [m + (s.dur || 1.4), "ding", 0.3]], upd: (t) => {
      const g = back((t - m) / (s.dur || 1.4)), x = a0 + (v - a0) * g; j.setAttribute("transform", `rotate(${-90 + 1.8 * x + Math.sin(t * 25) * 0.6} 200 200)`);
      b.textContent = s.teks_nilai || Math.round(clamp(x, 0, 100)) + (s.satuan || "");
    } };
  };

  // ---------- ikon berkas (xlsx/pdf/doc/img/zip/ppt/mp4) ----------
  const WB = { xlsx: "#1f8a4c", csv: "#1f8a4c", pdf: "#d33b2c", doc: "#2b5fb3", docx: "#2b5fb3", ppt: "#d0662b", pptx: "#d0662b", img: "#7b4fc9", jpg: "#7b4fc9", png: "#7b4fc9", zip: "#6b5b45", mp4: "#c4306a", mp3: "#0f8f8f", txt: "#555" };
  K.berkas = (s) => {
    const e = el("div", "berkas-w"), m = s.mulai || 0.3, jd = s.jeda || 0.3;
    const B = (s.item || []).map((x) => { const o = typeof x === "string" ? { nama: x } : x; const ext = (o.jenis || (o.nama.split(".").pop())).toLowerCase();
      const b = el("div", "bk", `<div class="bf"><i style="background:${WB[ext] || "#555"}">${esc(ext.toUpperCase())}</i></div><span>${fm(o.nama)}</span>`); e.appendChild(b); return b; });
    return { el: e, masuk: "muncul", sfx: B.map((_, i) => [m + i * jd, "pop", 0.35]), upd: (t) => B.forEach((b, i) => {
      const tl = t - m - i * jd; b.style.opacity = clamp(tl / 0.15); b.style.transform = `translateY(${(1 - back(tl / 0.4)) * 50}px) rotate(${(i % 2 ? 3 : -3) * (1 - ease(tl / 0.5))}deg)`;
    }) };
  };

  // ---------- kolom pencarian + hasil ----------
  K.pencarian = (s) => {
    const q = String(s.kueri || ""), kec = s.kec || 22, m = s.mulai || 0.3, tc = s.cari != null ? s.cari : m + q.length / kec + 0.3;
    const e = el("div", "cari", `<div class="cb"><span class="ik">⌕</span><span class="cq"></span></div><div class="ch"></div>`);
    const cq = e.querySelector(".cq"), ch = e.querySelector(".ch");
    const H = (s.hasil || []).map((x) => { const o = typeof x === "string" ? { judul: x } : x; const r = el("div", "cr", `<b>${fm(o.judul)}</b>${o.sub ? `<span>${fm(o.sub)}</span>` : ""}`); ch.appendChild(r); return r; });
    return { el: e, masuk: "naik", sfx: ticks(m, q.length / kec, 0.09, 0.18).concat([[tc, "klik", 0.45]]).concat(H.map((_, i) => [tc + 0.3 + i * 0.25, "pop", 0.25])), upd: (t) => {
      const n = Math.max(0, jumlahKetik(t - m, q.length, kec)); cq.innerHTML = t >= m ? ketikHTML(q, n, t < tc) : `<span style="opacity:.45">${esc(s.placeholder || "Cari...")}</span>`;
      H.forEach((r, i) => { const tl = t - tc - 0.3 - i * 0.25; r.style.opacity = clamp(tl / 0.2); r.style.transform = `translateY(${(1 - ease(tl / 0.3)) * 20}px)`; r.classList.toggle("hi", s.sorot === i && t >= (s.sorot_at || tc + 1.2 + i * 0.25)); });
    } };
  };

  // ---------- baris pengaturan dengan sakelar ----------
  K.pengaturan = (s) => {
    const e = el("div", "atur", s.judul ? `<h4>${fm(s.judul)}</h4>` : "");
    const B = (s.item || []).map((x, i) => { const o = typeof x === "string" ? { teks: x } : x; const r = el("div", "ar", `<div><b>${fm(o.teks)}</b>${o.sub ? `<span>${fm(o.sub)}</span>` : ""}</div><i class="sk"><u></u></i>`); e.appendChild(r); return { r, o, sk: r.querySelector(".sk") }; });
    return { el: e, masuk: "naik", sfx: B.filter((x) => x.o.at != null).map((x) => [x.o.at, "klik", 0.5]), upd: (t) => B.forEach(({ r, o, sk }) => {
      const awal = !!o.awal, on = o.at != null && t >= o.at ? !awal : awal; sk.className = "sk" + (on ? " on" : "");
      r.classList.toggle("hi", o.at != null && t >= o.at - 0.4 && t < o.at + 0.9);
    }) };
  };

  // ---------- gelombang suara (pesan suara / narasi AI) ----------
  K.gelombang = (s) => {
    const N = s.batang || 34, R = rng(7), h = Array.from({ length: N }, () => 0.25 + R() * 0.75), m = s.mulai || 0.3, lama = s.lama || 3;
    const e = el("div", "gelo", `<span class="gp">▶</span><div class="gb">${h.map(() => "<i></i>").join("")}</div><span class="gw"></span>`);
    const I = e.querySelectorAll(".gb i"), gw = e.querySelector(".gw"), gp = e.querySelector(".gp");
    if (s.teks) e.appendChild(el("div", "gt", fm(s.teks)));
    return { el: e, masuk: "naik", sfx: [[m, "klik", 0.4]], upd: (t) => {
      const p = clamp((t - m) / lama), main = t >= m && p < 1; gp.textContent = main ? "❚❚" : "▶";
      I.forEach((b, i) => { const sudah = i / N < p; const amp = main ? h[i] * (0.6 + 0.4 * Math.sin(t * 14 + i)) : h[i]; b.style.height = (12 + 70 * amp) + "px"; b.style.background = sudah ? "var(--orange)" : "#cbbfa8"; });
      const d = Math.floor(lama * (main ? p : p >= 1 ? 1 : 0)); gw.textContent = `0:${String(t >= m ? d : Math.floor(lama)).padStart(2, "0")}`;
    } };
  };

  // ---------- kartu prompt siap salin: [isian] disorot, tombol Salin ditekan ----------
  K.prompt = (s) => {
    const teks = String(s.teks || ""), kec = s.kec || 0, m = s.mulai || 0.3;
    const html = (n) => { const x = esc(teks.slice(0, n)).replace(/\n/g, "<br>"); return x.replace(/\[([^\]]*)\]?/g, (a, b) => `<mark>[${b}${a.endsWith("]") ? "]" : ""}</mark>`); };
    const e = el("div", "prm", `<div class="ph2"><span>${fm(s.judul || "Prompt")}</span><span class="salin">⧉ Salin</span></div><div class="pb"></div>`);
    const pb = e.querySelector(".pb"), sl = e.querySelector(".salin"), ts = s.salin;
    const sfx = kec ? ticks(m, teks.length / kec, 0.085, 0.15) : [];
    if (ts != null) sfx.push([ts, "klik", 0.5], [ts + 0.2, "ding", 0.35]);
    return { el: e, masuk: "naik", sfx, upd: (t) => {
      const n = kec ? Math.max(0, jumlahKetik(t - m, teks.length, kec)) : teks.length;
      pb.innerHTML = html(n) + (kec && n < teks.length ? `<span class="kursor" style="opacity:${kedip()}">▍</span>` : "");
      pb.querySelectorAll("mark").forEach((k, i) => { k.style.backgroundSize = (100 * ease((t - (s.sorot_at || m + 0.5) - i * 0.25) / 0.4)) + "% 100%"; });
      if (ts != null) { const on = t >= ts; sl.textContent = on ? "✓ Tersalin" : "⧉ Salin"; sl.className = "salin" + (on ? " on" : ""); sl.style.transform = `scale(${t >= ts && t < ts + 0.15 ? 0.88 : 1})`; }
    } };
  };

  // ---------- stopwatch: waktu berjalan cepat sampai target (bandingkan manual vs AI) ----------
  K.stopwatch = (s) => {
    const W = (s.baris || [{ label: "Manual", detik: 1800 }, { label: "Pakai AI", detik: 120, warna: "hijau" }]);
    const e = el("div", "stw"), m = s.mulai || 0.3, dur = s.dur || 1.8, mx = Math.max(...W.map((w) => w.detik));
    const R = W.map((w) => { const r = el("div", "sr " + (w.warna || ""), `<span class="sl">${fm(w.label)}</span><div class="sb"><i></i></div><b>00:00</b>`); e.appendChild(r); return { r, w, i: r.querySelector("i"), b: r.querySelector("b") }; });
    const mmss = (x) => { x = Math.round(x); const h = Math.floor(x / 3600), mm = Math.floor(x / 60) % 60, ss = x % 60; return (h ? h + ":" + String(mm).padStart(2, "0") : String(mm).padStart(2, "0")) + ":" + String(ss).padStart(2, "0"); };
    return { el: e, masuk: "naik", sfx: ticks(m, dur, 0.1, 0.15).concat([[m + dur, "ding", 0.4]]), upd: (t) => R.forEach(({ w, i, b }) => {
      const g = clamp((t - m) / (dur * w.detik / mx)), x = w.detik * g; i.style.width = (100 * x / mx) + "%"; b.textContent = mmss(x);
    }) };
  };

  // ---------- layar HP berisi ikon: kepadatan berubah (sebelum/sesudah ubah DPI / lebar terkecil) ----------
  K.layarhp = (s) => {
    const W = s.lebar || 330, H = Math.round(W * 1.9), n = s.jumlah || 24, k0 = s.kolom_awal || 4, k1 = s.kolom_akhir || k0, tU = s.ubah;
    const warna = ["#ff7a2f", "#22c3e6", "#2ea36a", "#7b4fc9", "#e0457b", "#f2b705", "#14213d", "#d0662b"];
    const e = el("div", "lhp"); e.style.width = W + "px"; e.style.height = H + "px";
    e.innerHTML = `<div class="lhp-st"><span>09.41</span><span>▮▮ ◔</span></div><div class="lhp-cari"></div><div class="lhp-g"></div>${s.label ? `<div class="lhp-lb">${fm(s.label)}</div>` : ""}`;
    const g = e.querySelector(".lhp-g"), cari = e.querySelector(".lhp-cari"), lb = e.querySelector(".lhp-lb");
    const I = Array.from({ length: n }, (_, i) => { const d = el("i"); d.style.background = warna[i % warna.length]; d.appendChild(el("b")); g.appendChild(d); return d; });
    const lay = (k) => { const pad = W * 0.07, gw = W - pad * 2, cell = gw / k, sz = cell * 0.62; return I.map((_, i) => ({ x: pad + (i % k) * cell + (cell - sz) / 2, y: (Math.floor(i / k)) * cell * 1.18, sz })); };
    const A = lay(k0), B = lay(k1);
    return { el: e, masuk: s.masuk || "naik", sfx: tU != null ? [[tU, "swish", 0.4], [tU + 0.8, "ding", 0.35]] : [], upd: (t) => {
      const q = tU == null ? 0 : ease((t - tU) / 0.8);
      I.forEach((d, i) => { const a = A[i], b = B[i], x = a.x + (b.x - a.x) * q, y = a.y + (b.y - a.y) * q, z = a.sz + (b.sz - a.sz) * q;
        d.style.transform = `translate(${x}px,${y}px)`; d.style.width = d.style.height = z + "px"; d.style.borderRadius = z * 0.28 + "px"; d.firstChild.style.width = z * 0.7 + "px"; });
      cari.style.height = (W * (0.11 - 0.025 * q)) + "px";
      if (lb && s.label2) lb.innerHTML = fm(q > 0.5 ? s.label2 : s.label);
    } };
  };


  };
})(window);
