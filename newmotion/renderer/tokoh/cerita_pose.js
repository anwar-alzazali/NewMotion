/* Renderer pose, evaluator gerak, dan rangka tokoh.
 * Daftar pose/gerak dipertahankan persis; modul hanya memindahkan kepemilikan kode.
 */
(function () {
  window.buatRendererPose = function ({ clamp, mix, halus, sentak, BADAN, warna, ik2, keT, rng, INK, bajuDetail, rendererRig }) {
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
      : p && p.aksi ? Object.assign({}, poseGerak(p.aksi, t) || POSE[p.aksi] || {}, p)
      : p.dari || p.pakai ? Object.assign({}, POSE[p.dari], p, POSE[p.pakai]) : p;
    return Object.assign({}, POSE.berdiri, q);
  } // pose aksi dievaluasi oleh renderer JS, bukan dikirim sebagai sudut dari Python
  function paduPose(a, b, f) {
    const r = {}; for (const k in b) { const A = a[k], B = b[k];
      r[k] = typeof B === "number" ? mix(typeof A === "number" ? A : B, B, f) : Array.isArray(B) ? B.map((x, i) => mix(A ? A[i] : x, x, f)) : f > 0.5 + 1e-9 ? B : A; }
    return r;
  }
  function poseKini(b, t, hd) { // hd (tokoh hidup): pindah pose 0,2 dtk dengan ancang-ancang + kebablasan, lalu ditahan
    let kf = b.pose == null ? "berdiri" : b.pose; if (!Array.isArray(kf) || !Array.isArray(kf[0])) kf = [[0, kf]];
    let cur = isiPose(kf[0][1], t - kf[0][0]), tk0 = -9, aksiKini = kf[0][1];
    for (let i = 1; i < kf.length; i++) { const [tk, pk] = kf[i]; if (t < tk) break; aksiKini = pk; const L = (pk && pk.lama) || (hd && !b._gabungan ? 0.2 : 0.45); const f = hd && !b._gabungan ? sentak((t - tk) / L) : halus((t - tk) / L); cur = paduPose(cur, isiPose(pk, t - tk), f); tk0 = tk; }
    cur._tk = tk0; cur._aksi = typeof aksiKini === "string" ? aksiKini : (aksiKini && aksiKini.aksi) || null; return cur;
  }
    function rangka(J, o) {
    const { P, BD, WC, KLB, nafas, ayun, bawahP, t, aksi, id, offset } = o, GM = o.gm || 0, R = Math.PI / 180, hy0 = -200 + J.turun;
    const pakaiP = !!P, wKaki = !P ? 44 : bawahP === "celana" ? 46 : bawahP === "gamis" ? 72 : 64, wnK = !P ? BADAN : bawahP === "gamis" ? BD : WC;
    const titik = [];
    const gambarSepatu = (F, sisi) => {
      if (o.rigOptIn === true) {
        // Tampak depan: sepatu mendatar dan sedikit dinaikkan agar sol tepat di atas garis tanah.
        // Profil tetap memakai orientasi dan posisi yang sudah ada.
        const ySepatu = o.profilMotor ? F[1] : F[1] - 18;
        return `<path transform="translate(${F[0]} ${ySepatu})" d="M -27 -9 Q -2 -25 27 -8 L 34 5 Q 0 17 -30 5 Z" fill="#2a2024" stroke="#17131a" stroke-width="3"/>`;
      }
      if (o.profilMotor && o.kait) return `<path d="M ${F[0] - 22} ${F[1] - 8} q 30 -12 62 4 l 10 14 q -36 10 -72 -2 Z" fill="#2a2024"/>`;
      return pakaiP ? `<ellipse cx="${F[0] + sisi * 4}" cy="${F[1] - 6}" rx="30" ry="14" fill="#2a2024"/>` : "";
    };
    const petaRig = o.rigOptIn && o.rigData ? rendererRig.petakanBagian(o.rigData) : null;
    let kaki = "", geserY = 0; // geserY: badan ikut turun/naik bila kaki samping digeser ke tanah
    if (o.profilMotor && o.kait) {
      // Kaki tampak samping menempel di pijakan benda: paha sepanjang dudukan, lutut menekuk (IK).
      const pj = o.kait.pijak || [[150, hy0 + 150], [162, hy0 + 150]];
      [[-1, pj[0]], [1, pj[1] || pj[0]]].forEach(([sg, F0]) => {
        let H = [sg < 0 ? -6 : 10, hy0];
        let [K, F] = ik2(H, F0, 104, 100, true);
        if (petaRig) { const r = rendererRig.titikAnggota(petaRig, "kaki", sg < 0 ? "kiri" : "kanan"); H = r.pangkal; K = r.sendi; F = r.ujung; }
        titik.push([H, K, F]);
        kaki += `<polyline points="${H} ${K} ${F}" fill="none" stroke="${sg < 0 ? warna(wnK, "#000000", 0.24) : wnK}" stroke-width="${wKaki}" stroke-linecap="round" stroke-linejoin="round"/>`;
        kaki += gambarSepatu(F, sg);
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
        let H = [sg < 0 ? -6 : 10, hy0];
        let K, F;
        if (aksi === "menolong" || aksi === "gali") {
          // Kedua kaki tetap menapak saat badan merendah; lutut menekuk dengan IK.
          [K, F] = ik2(H, [sg < 0 ? -35 : 35, 0], 100, 100, true);
        } else {
          K = [H[0] + Math.sin(p1) * 100, H[1] + Math.cos(p1) * 100];
          F = [K[0] + Math.sin(tekuk) * 100, K[1] + Math.cos(tekuk) * 100];
        }
        if (petaRig) { const r = rendererRig.titikAnggota(petaRig, "kaki", sg < 0 ? "kiri" : "kanan"); H = r.pangkal; K = r.sendi; F = r.ujung; }
        titik.push([H, K, F]);
      });
      // berdiri/jalan: kaki yang menapak tepat di tanah (langkah miring memendekkan jangkauan vertikal)
      const tapak = !petaRig && J.turun < 50 && aksi !== "lompat" ? -Math.max(...titik.map(([, , F]) => F[1])) : 0;
      if (tapak) { titik.forEach((tk) => tk.forEach((q) => { q[1] += tapak; })); geserY = tapak; }
      // Sol profil memanjang hingga sekitar 14 px di bawah titik ujung kaki.
      // Pada opt-in, angkat ujung kaki setelah tapak dihitung agar sol tetap di atas y=0.
      if (o.rigOptIn === true) titik.forEach(([, , F]) => { F[1] -= 16; });
      titik.forEach(([H, K, F], i) => { const sg = i ? 1 : -1;
        const ujungGaris = o.rigOptIn === true
          ? [F[0], F[1] + 14 - wKaki / 2 - 2]
          : F;
        kaki += `<polyline points="${H} ${K} ${ujungGaris}" fill="none" stroke="${sg < 0 ? warna(wnK, "#000000", 0.24) : wnK}" stroke-width="${wKaki}" stroke-linecap="round" stroke-linejoin="round"/>`;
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
        let H = [sg * 26, hy0];
        let K, F;
        if (aksi === "menolong" || aksi === "gali") {
          // Kaki menapak di tanah; lutut menyerap perubahan tinggi pinggul.
          [K, F] = ik2(H, [sg * 42, 0], 100, 100, true);
        } else {
          K = [H[0] + Math.sin(a1) * 100 * pp, H[1] + Math.cos(a1) * 100 * pp];
          F = [K[0] + Math.sin(a2) * 100 * pk, K[1] + Math.cos(a2) * 100 * pk];
        }
        if (petaRig) { const r = rendererRig.titikAnggota(petaRig, "kaki", sg < 0 ? "kiri" : "kanan"); H = r.pangkal; K = r.sendi; F = r.ujung; }
        if (o.rigOptIn === true) F[1] -= 2;
        titik.push([H, K, F]);
        const dudukDepan = J.turun >= 50 && J.pp <= 0.6 && !J.guling && (!P || bawahP === "celana");
        const ujungGaris = o.rigOptIn === true
          ? [F[0], F[1] + 1.5 - wKaki / 2 - 2]
          : F;
        kaki += `<polyline points="${H} ${K} ${ujungGaris}" fill="none" stroke="${dudukDepan ? warna(wnK, "#000000", 0.12) : wnK}" stroke-width="${wKaki}" stroke-linecap="round" stroke-linejoin="round"/>`;
        kaki += gambarSepatu(F, sg);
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
      ? o.rigOptIn && o.rigRuasBadan === 2
        ? `<path d="M -30 ${-396 + nafas} Q 22 ${-420 + nafas} 52 ${-382 + nafas} L 60 ${-300 + nafas} Q 18 ${-282 + nafas} -24 ${-300 + nafas} Z" fill="${BD}" stroke="${warna(BD, "#000000", 0.18)}" stroke-width="4"/><path d="M -24 ${-302 + nafas} Q 18 ${-284 + nafas} 60 ${-302 + nafas} L 68 ${-270 + nafas} Q 56 ${-222 + nafas} 8 ${-206 + nafas} L -28 ${-244 + nafas} Z" fill="${BD}" stroke="${warna(BD, "#000000", 0.18)}" stroke-width="4"/>`
        : `<path d="M -30 ${-396 + nafas} Q 22 ${-420 + nafas} 52 ${-382 + nafas} L 68 ${-270 + nafas} Q 56 ${-222 + nafas} 8 ${-206 + nafas} L -28 ${-244 + nafas} Z" fill="${BD}" stroke="${warna(BD, "#000000", 0.18)}" stroke-width="4"/>`
      : o.rigOptIn && o.rigRuasBadan === 2
        ? `<path d="M ${-70 - 30 * GM} ${-395 + nafas} Q 0 ${-410 + nafas} ${70 + 30 * GM} ${-395 + nafas} L ${64 + 30 * GM} ${-292 + nafas} Q 0 ${-270 + nafas} ${-64 - 30 * GM} ${-292 + nafas} Z" fill="${BD}"/><path d="M ${-64 - 30 * GM} ${-294 + nafas} Q 0 ${-272 + nafas} ${64 + 30 * GM} ${-294 + nafas} L ${70 + 30 * GM} ${-180 + nafas} Q 0 ${-164 + nafas} ${-70 - 30 * GM} ${-180 + nafas} Z" fill="${BD}"/>`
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
      const sw = ayun * 0.6 * -sg;
      let S = o.profilMotor ? [34 + (sg < 0 ? -8 : 8), -360 + nafas] : [sg * (62 + 26 * GM), -360 + nafas];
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
      if (petaRig) { const r = rendererRig.titikAnggota(petaRig, "lengan", sg < 0 ? "kiri" : "kanan"); S = r.pangkal; E = r.sendi; H = r.ujung; }
      const LB = P && P.bisht ? P.bisht : BD, lb = P && P.bisht ? 46 : 0, man = P && P.bisht ? `<line x1="${mix(E[0], H[0], 0.72)}" y1="${mix(E[1], H[1], 0.72)}" x2="${H[0]}" y2="${H[1]}" stroke="${BD}" stroke-width="28" stroke-linecap="round"/>` : ""; // (27 Nov) bisht: lengan di dalam lengan bisht yang lebar, ujung lengan jubah tampak di pergelangan
      const jalurUtuh = o.rigOptIn
        ? rendererRig.jalurMelaluiSendi(S, E, H, lb || 36).replace("<path ", `<path stroke="${LB}" `)
        : null;
      return { ats: jalurUtuh || `<line x1="${S[0]}" y1="${S[1]}" x2="${E[0]}" y2="${E[1]}" stroke="${LB}" stroke-width="${lb || 36}" stroke-linecap="round"/>`,
               bwh: (jalurUtuh ? "" : `<line x1="${E[0]}" y1="${E[1]}" x2="${H[0]}" y2="${H[1]}" stroke="${LB}" stroke-width="${lb ? lb - 2 : 34}" stroke-linecap="round"/>${man}`) + `<circle cx="${H[0]}" cy="${H[1]}" r="19" fill="${pakaiP ? KLB : BD}" stroke="${INK}" stroke-width="4"/>`, S, E, H };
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
    const gLama = o.profilMotor && J.depan <= 0.5
      ? kaki + `<g transform="${T}">${L.ats}${L.bwh}${bdn}${Rk.ats}${Rk.bwh}${barang}</g>`
      : o.belakang ? kaki + `<g transform="${T}">${L.ats}${L.bwh}${Rk.ats}${Rk.bwh}${barang}${bdn}</g>`
      : kaki + `<g transform="${T}">${bdn}${L.ats}${Rk.ats}${J.depan > 0.5 ? "" : L.bwh + Rk.bwh + barang}</g>`;
    const gRig = (() => {
      const bagian = o.profilMotor && J.depan <= 0.5
        ? [{ id: "kaki", lapisan: 0, isi: kaki }, { id: "lengan_kiri", lapisan: 1, isi: L.ats + L.bwh },
           { id: "badan", lapisan: 2, isi: bdn }, { id: "lengan_kanan", lapisan: 3, isi: Rk.ats + Rk.bwh + barang }]
        : o.belakang
          ? [{ id: "kaki", lapisan: 0, isi: kaki }, { id: "lengan_kiri", lapisan: 1, isi: L.ats + L.bwh },
             { id: "lengan_kanan", lapisan: 2, isi: Rk.ats + Rk.bwh + barang }, { id: "badan", lapisan: 3, isi: bdn }]
          : [{ id: "kaki", lapisan: 0, isi: kaki }, { id: "badan", lapisan: 1, isi: bdn },
             { id: "lengan_kiri", lapisan: 2, isi: L.ats + (J.depan > 0.5 ? "" : L.bwh) },
             { id: "lengan_kanan", lapisan: 3, isi: Rk.ats + (J.depan > 0.5 ? "" : Rk.bwh + barang) }];
      const indeks = new Map(rendererRig.urutkanLapisan(bagian).map((id, i) => [id, i]));
      const isiSelainKaki = bagian.filter((bagian) => bagian.id !== "kaki")
        .slice().sort((a, b) => indeks.get(a.id) - indeks.get(b.id))
        .map((bagian) => bagian.isi).join("");
      // Kaki tetap pada koordinat dunia; hanya badan dan anggota selain kaki mengikuti T.
      return kaki + `<g transform="${T}">${isiSelainKaki}</g>`;
    })();
    const g = o.rigOptIn ? gRig : gLama;
    const depan = J.depan > 0.5 && !o.belakang ? `<g transform="${T}">${L.bwh}${Rk.bwh}${barang}</g>` : "";
    // sendi (koordinat lokal, sebelum T untuk lengan) dipakai alat uji tokoh (newmotion/renderer/tokoh/uji_tokoh.py)
    const batasSepatu = o.rigOptIn === true
      ? titik.map(([, , F]) => F[1] + (o.profilMotor ? 14 : 1.5))
      : [];
    // Batas terbawah tinta garis kaki setelah ujung bulat dipendekkan ke dalam sepatu.
    const batasGarisKaki = o.rigOptIn === true
      ? titik.map(([, , F]) => F[1] + (o.profilMotor ? 14 : 1.5) - 2)
      : [];
    const sendi = { kaki: titik, lengan: [[L.S, L.E, L.H], [Rk.S, Rk.E, Rk.H]],
      batas_sepatu: batasSepatu, batas_garis_kaki: batasGarisKaki,
      turun: J.turun, badan: J.badan, geserY };
    return { g, depan, T, kepala: J.kepala, guling: J.guling, sendi };
  }
    return { POSE, poseGerak, isiPose, paduPose, poseKini, rangka };
  };
})();
