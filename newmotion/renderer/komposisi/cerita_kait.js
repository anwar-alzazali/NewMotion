/* Renderer titik kait, transformasi titik, dan IK dua tulang. */
(function () {
  window.buatRendererKait = function ({ v, clamp, poseKini, rig }) {
  const { ik2 } = rig;
  const KAIT = {
    motor: { sudut: "samping", duduk: [-36, -250], pegang: [[118, -334], [110, -330]], pijak: [[44, -108], [56, -108]], skala: 0.85 },
    perahu_kecil: { sudut: "samping", duduk: [0, -120], pijak: [[-60, -90], [60, -90]], skala: 0.82 }, // penumpang duduk; tidak ada pegangan tetap
    kursi: { sudut: "depan", duduk: [0, -125], skala: 1 },
    sofa: { sudut: "depan", duduk: [0, -125], skala: 1 },
    kasur: { sudut: "depan", duduk: [0, -130], skala: 1 },
  };
  const JOK_MOBIL = { jok_belakang: 260, jok_depan: 720 }; // ruang "mobil": x kursi (tampak samping, menghadap kanan)
  function anchorDuniaAset(asetTarget, t, d) {
    const data = asetTarget && (asetTarget.anchor_data || asetTarget.anchors);
    if (!Array.isArray(data) || !data.length) return null;
    const transformasi = {
      x: v(asetTarget.x, t, d, 540),
      y: v(asetTarget.y, t, d, 1000),
      skala: v(asetTarget.s, t, d, 1),
      rotasi: v(asetTarget.miring, t, d, 0),
      poros_rotasi: [0, -62],
    };
    return data.map((anchor) => rig.transformasikanAnchor(anchor, transformasi));
  }
  function kaitDuniaAset(o, tl, d) {
    const dunia = anchorDuniaAset(o, tl, d);
    if (!dunia) return null;
    const pasanganPeran = {
      dudukan: "pinggul",
      pijakan: "telapak",
      pegangan: "tangan",
      bidang_dorong: "tangan",
    };
    dunia.forEach((anchor) => {
      const tujuan = pasanganPeran[anchor.peran];
      if (!tujuan) return;
      if (!anchor.kompatibel_dengan.includes("tokoh." + tujuan)) {
        throw new Error("Anchor " + anchor.id + " tidak kompatibel dengan tokoh." + tujuan);
      }
      if (!anchor.aturan_koneksi.some((aturan) => aturan.peran_tujuan === tujuan)) {
        throw new Error("Anchor " + anchor.id + " tidak memiliki aturan koneksi " + tujuan);
      }
    });
    const peran = (nama) => dunia.filter((anchor) => anchor.peran === nama);
    const dudukan = peran("dudukan")[0];
    if (!dudukan) throw new Error("Metadata aset berkait wajib menyediakan anchor peran dudukan");
    const tepi = peran("tepi_depan")[0] || null;
    const orientasi = dudukan.orientasi;
    return {
      universal: true,
      sudut: Math.abs(orientasi) >= 45 ? "samping" : "depan",
      arah: orientasi < 0 ? -1 : 1,
      skala: v(o.s, tl, d, 1),
      duduk: dudukan.posisi,
      pijak: peran("pijakan").slice(0, 2).map((a) => a.posisi),
      pegang: peran("pegangan").slice(0, 2).map((a) => a.posisi),
      tepi_depan: tepi && tepi.posisi,
      bidang_dorong: peran("bidang_dorong").map((a) => a.posisi),
      anchor: dunia,
    };
  }

  function kaitDunia(S, b, tl, d) {
    const kid = b.kait != null ? b.kait : b.kendaraan_id;
    if (kid == null) return null;
    const aset = (S.benda || []).find((q) => q.id != null && String(q.id) === String(kid));
    const universal = aset && kaitDuniaAset(aset, tl, d);
    if (universal) return universal;
    const R = S.ruang && (typeof S.ruang === "string" ? { jenis: S.ruang } : S.ruang);
    if (R && R.jenis === "mobil" && JOK_MOBIL[kid] != null) {
      const jx = JOK_MOBIL[kid], st = (S.benda || []).find((o) => o.jenis === "setir");
      const pegang = kid === "jok_depan" && st ? [[v(st.x, tl, d, 0) - 10, v(st.y, tl, d, 0) - 60], [v(st.x, tl, d, 0) + 6, v(st.y, tl, d, 0) + 40]] : null;
      return { sudut: "samping", arah: 1, skala: 1, duduk: [jx + 10, 1402], pijak: [[jx + 128, 1556], [jx + 142, 1556]], pegang };
    }
    const o = aset;
    const K = o && KAIT[o.jenis];
    if (!K) return null;
    const ox = v(o.x, tl, d, 540), oy = v(o.y, tl, d, 1500), os = v(o.s, tl, d, 1), ar = o.arah === -1 ? -1 : 1;
    const W = (p) => [ox + ar * p[0] * os, oy + p[1] * os];
    return { sudut: K.sudut, arah: ar, skala: os * K.skala, duduk: W(K.duduk), pijak: K.pijak && K.pijak.map(W), pegang: K.pegang && K.pegang.map(W) };
  }
  function keT(p, J) { // titik lokal boneka -> bingkai lengan (kebalikan T = translate(0 turun) rotate(badan 0 -200))
    const a = -(J.badan || 0) * Math.PI / 180, x0 = p[0], y0 = p[1] - J.turun + 200;
    return [x0 * Math.cos(a) - y0 * Math.sin(a), x0 * Math.sin(a) + y0 * Math.cos(a) - 200];
  }
  function putarTitik(p, derajat) {
    const a = derajat * Math.PI / 180, x = p[0], y = p[1] + 200;
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a) - 200];
  }
  function tanganDunia(catatan, b) {
    const H = catatan && catatan.sendi && catatan.sendi.lengan && catatan.sendi.lengan[1] && catatan.sendi.lengan[1][2];
    if (!H) return null;
    let p = putarTitik(H, catatan.sendi.badan || 0);
    p[1] += (catatan.sendi.turun || 0) + (catatan.sendi.geserY || 0);
    p = putarTitik(p, catatan.guling || 0);
    p[1] += catatan.tubuh || 0;
    const cermin = b.cermin || b.profil === "kiri";
    const sk = catatan.s;
    return [catatan.x + p[0] * sk * (cermin ? -1 : 1), catatan.y + p[1] * sk];
  }
  function targetTanganLokal(tujuan, x, y, sk, cermin, tubuh, J) {
    let p = [(tujuan[0] - x) / (sk * (cermin ? -1 : 1)), (tujuan[1] - y) / sk];
    p[1] -= tubuh;
    p = putarTitik(p, -(J.guling || 0));
    p[1] -= J.turun || 0;
    return putarTitik(p, -(J.badan || 0));
  }
  function posisiTanganBawaan(b, t, d) {
    const J = poseKini(b, t, false), x = v(b.x, t, d, 540), y = v(b.y, t, d, 1500);
    const sk = v(b.s, t, d, 1), samping = b.profil === "kanan" || b.profil === "kiri" || b.profil === true;
    const barangKecil = ["surat", "kendi", "gelas", "karung_kecil", "gulungan", "roti", "koin"].includes(J.pegang);
    const sudutTangan = samping && barangKecil ? [40, 90] : (J.ra || [8, 4]);
    const a1 = (samping ? Math.abs(sudutTangan[0]) : sudutTangan[0]) * Math.PI / 180;
    const a2 = (samping ? Math.abs(sudutTangan[1]) : sudutTangan[1]) * Math.PI / 180;
    const S = [samping ? 42 : 62, -360], E = [S[0] + Math.sin(a1) * 85, S[1] + Math.cos(a1) * 85];
    let H = [E[0] + Math.sin(a2) * 80, E[1] + Math.cos(a2) * 80];
    H = putarTitik(H, J.badan || 0); H[1] += (J.turun || 0);
    const cermin = b.cermin || b.profil === "kiri";
    return [x + H[0] * sk * (cermin ? -1 : 1), y + H[1] * sk];
  }
    return { KAIT, kaitDunia, anchorDuniaAset, ik2, keT, putarTitik, tanganDunia, targetTanganLokal, posisiTanganBawaan };
  };
})();
