/* Runtime rig 2D: hierarki, transformasi, IK dua ruas, dan geometri sendi. */
(function () {
  window.buatRendererRig = function ({ clamp }) {
    const rad = (derajat) => derajat * Math.PI / 180;
    const putar = (p, sudut) => {
      const a = rad(sudut), c = Math.cos(a), s = Math.sin(a);
      return [p[0] * c - p[1] * s, p[0] * s + p[1] * c];
    };
    const tambah = (a, b) => [a[0] + b[0], a[1] + b[1]];

    function validasi(rig) {
      const galat = [], daftar = Array.isArray(rig && rig.ruas) ? rig.ruas : [];
      const ids = daftar.map((r) => r.id);
      if (ids.some((id) => typeof id !== "string" || !id.trim())) galat.push("id_tidak_sah");
      if (new Set(ids).size !== ids.length) galat.push("id_duplikat");
      const dikenal = new Set(ids);
      daftar.forEach((r) => {
        if (r.induk != null && !dikenal.has(r.induk)) galat.push(r.id + ":induk_hilang");
        if (!(Number.isFinite(r.panjang) && r.panjang > 0)) galat.push(r.id + ":panjang_tidak_sah");
        if (!Array.isArray(r.pivot) || r.pivot.length !== 2 || !r.pivot.every(Number.isFinite)) galat.push(r.id + ":pivot_tidak_sah");
        if (!Number.isFinite(r.sudut || 0) || !Number.isFinite(r.batas_min == null ? -180 : r.batas_min) ||
            !Number.isFinite(r.batas_maks == null ? 180 : r.batas_maks)) galat.push(r.id + ":sudut_tidak_sah");
        if ((r.sudut || 0) < (r.batas_min == null ? -180 : r.batas_min) ||
            (r.sudut || 0) > (r.batas_maks == null ? 180 : r.batas_maks)) galat.push(r.id + ":batas_terlanggar");
      });
      const induk = new Map(daftar.map((r) => [r.id, r.induk]));
      ids.forEach((id) => {
        const jejak = new Set(); let kini = id;
        while (kini != null && induk.has(kini)) {
          if (jejak.has(kini)) { galat.push(id + ":siklus"); break; }
          jejak.add(kini); kini = induk.get(kini);
        }
      });
      return [...new Set(galat)];
    }

    function evaluasi(rig) {
      const galat = validasi(rig);
      if (galat.length) throw new Error("Rig tidak sah: " + galat.join(", "));
      const daftar = new Map(rig.ruas.map((r) => [r.id, r])), dunia = new Map();
      function hitung(id) {
        if (dunia.has(id)) return dunia.get(id);
        const r = daftar.get(id), lokal = r.pivot, induk = r.induk == null ? null : hitung(r.induk);
        const posisi = induk ? tambah(induk.posisi, putar(lokal, induk.sudut)) : lokal.slice();
        const hasil = { posisi, sudut: (induk ? induk.sudut : 0) + (r.sudut || 0), panjang: r.panjang };
        dunia.set(id, hasil); return hasil;
      }
      rig.ruas.forEach((r) => hitung(r.id));
      return dunia;
    }

    function urutkanLapisan(ruas) {
      return ruas.map((r, i) => ({ r, i }))
        .sort((a, b) => (a.r.lapisan || 0) - (b.r.lapisan || 0) || a.i - b.i)
        .map((x) => x.r.id);
    }

    // Solver dua tulang tunggal untuk seluruh anggota tubuh; status jangkauan tidak dibuang.
    function selesaikanDuaRuas(A, target, l1, l2, arahTekuk = 1, batas = {}) {
      const dx = target[0] - A[0], dy = target[1] - A[1], jarakAsli = Math.hypot(dx, dy);
      const eps = 0.5, minimum = Math.abs(l1 - l2) + eps, maksimum = l1 + l2 - eps;
      const jarak = clamp(jarakAsli, minimum, maksimum);
      const sudutArah = Math.atan2(dy, dx);
      const cosA = clamp((l1*l1 + jarak*jarak - l2*l2) / (2*l1*jarak), -1, 1);
      const sudut = Math.acos(cosA) * (arahTekuk < 0 ? -1 : 1);
      const sikuAwal = [A[0] + Math.cos(sudutArah + sudut) * l1, A[1] + Math.sin(sudutArah + sudut) * l1];
      const ujungTarget = [A[0] + Math.cos(sudutArah) * jarak, A[1] + Math.sin(sudutArah) * jarak];
      const atasAwal = Math.atan2(sikuAwal[1] - A[1], sikuAwal[0] - A[0]) * 180 / Math.PI;
      const bawahAwal = (Math.atan2(ujungTarget[1] - sikuAwal[1], ujungTarget[0] - sikuAwal[0]) -
        Math.atan2(sikuAwal[1] - A[1], sikuAwal[0] - A[0])) * 180 / Math.PI;
      const aMin = batas.min == null ? -180 : batas.min, aMaks = batas.maks == null ? 180 : batas.maks;
      const sudutAtas = clamp(atasAwal, aMin, aMaks);
      const sudutBawah = clamp(bawahAwal, batas.bawah_min == null ? -180 : batas.bawah_min,
        batas.bawah_maks == null ? 180 : batas.bawah_maks);
      const radAtas = sudutAtas * Math.PI / 180;
      const radBawah = radAtas + sudutBawah * Math.PI / 180;
      const siku = [A[0] + Math.cos(radAtas) * l1, A[1] + Math.sin(radAtas) * l1];
      const ujung = [siku[0] + Math.cos(radBawah) * l2, siku[1] + Math.sin(radBawah) * l2];
      const sisa = Math.hypot(target[0] - ujung[0], target[1] - ujung[1]);
      return { pangkal: A.slice(), siku, ujung, panjang: [l1, l2],
        terjangkau: sisa <= 0.5,
        sisa, sudut: [sudutAtas, sudutBawah] };
    }
    function ik2(A, P, l1, l2, atas) {
      const hasil = selesaikanDuaRuas(A, P, l1, l2, atas ? -1 : 1);
      return [hasil.siku, hasil.ujung];
    }

    // Jalur kubik melewati siku; garis singgung kedua sisi sejajar sehingga sambungan halus.
    function jalurMelaluiSendi(S, E, H, lebar = 36) {
      const unit = (a, b) => {
        const dx=b[0]-a[0], dy=b[1]-a[1], d=Math.hypot(dx,dy)||1;
        return [dx/d,dy/d];
      };
      const u0=unit(S,E), u1=unit(E,H), panjang=Math.min(Math.hypot(E[0]-S[0],E[1]-S[1]),Math.hypot(H[0]-E[0],H[1]-E[1]))*0.28;
      const c1=[E[0]-u0[0]*panjang,E[1]-u0[1]*panjang], c2=[E[0]+u1[0]*panjang,E[1]+u1[1]*panjang];
      return `<path d="M ${S[0]} ${S[1]} C ${S[0]+u0[0]*panjang} ${S[1]+u0[1]*panjang} ${c1[0]} ${c1[1]} ${E[0]} ${E[1]} C ${c2[0]} ${c2[1]} ${H[0]-u1[0]*panjang} ${H[1]-u1[1]*panjang} ${H[0]} ${H[1]}" stroke-width="${lebar}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    return { validasi, evaluasi, urutkanLapisan, selesaikanDuaRuas, ik2, jalurMelaluiSendi, putar, tambah };
  };
})();
