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
      if (!rig || rig.versi !== 1) galat.push("versi_tidak_didukung");
      if (!rig || ![1, 2].includes(rig.ruas_badan)) galat.push("ruas_badan_tidak_sah");
      const ids = daftar.map((r) => r.id);
      if (ids.some((id) => typeof id !== "string" || !id.trim())) galat.push("id_tidak_sah");
      if (new Set(ids).size !== ids.length) galat.push("id_duplikat");
      const dikenal = new Set(ids);
      daftar.forEach((r) => {
        if (r.induk != null && !dikenal.has(r.induk)) galat.push(r.id + ":induk_hilang");
        if (!(Number.isFinite(r.panjang) && r.panjang > 0)) galat.push(r.id + ":panjang_tidak_sah");
        if (!Array.isArray(r.pivot) || r.pivot.length !== 2 || !r.pivot.every(Number.isFinite)) galat.push(r.id + ":pivot_tidak_sah");
        const sudut = r.sudut == null ? 0 : r.sudut;
        const batasMin = r.batas_min == null ? -180 : r.batas_min;
        const batasMaks = r.batas_maks == null ? 180 : r.batas_maks;
        if (![sudut, batasMin, batasMaks].every((nilai) => typeof nilai === "number" && Number.isFinite(nilai)) ||
            batasMin > batasMaks) galat.push(r.id + ":sudut_tidak_sah");
        if (typeof sudut === "number" && typeof batasMin === "number" && typeof batasMaks === "number" &&
            (sudut < batasMin || sudut > batasMaks)) galat.push(r.id + ":batas_terlanggar");
        if (!Number.isInteger(r.arah_tekuk) || ![-1, 1].includes(r.arah_tekuk)) galat.push(r.id + ":arah_tekuk_tidak_sah");
        if (!Number.isInteger(r.lapisan)) galat.push(r.id + ":lapisan_tidak_sah");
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
        const sudut = (induk ? induk.sudut : 0) + (r.sudut || 0);
        const ujung = tambah(posisi, putar([r.panjang, 0], sudut));
        const hasil = {
          posisi, ujung, sudut, panjang: r.panjang,
          bagian: r.bagian || "umum", lapisan: r.lapisan || 0
        };
        dunia.set(id, hasil); return hasil;
      }
      rig.ruas.forEach((r) => hitung(r.id));
      return dunia;
    }

    // Adapter semantik: mengubah ruas hasil hierarki menjadi titik anatomi kanonis.
    // Nama bagian adalah kontrak, bukan alias bebas; setiap titik hanya boleh dimiliki satu ruas.
    const BAGIAN_ANATOMI = new Set([
      "badan_atas", "badan_bawah",
      "bahu_kiri", "siku_kiri", "pergelangan_tangan_kiri",
      "bahu_kanan", "siku_kanan", "pergelangan_tangan_kanan",
      "pinggul_kiri", "lutut_kiri", "pergelangan_kaki_kiri",
      "pinggul_kanan", "lutut_kanan", "pergelangan_kaki_kanan",
    ]);

    function petakanBagian(rig) {
      const dunia = evaluasi(rig), peta = new Map();
      rig.ruas.forEach((ruas) => {
        const bagian = ruas.bagian;
        if (!BAGIAN_ANATOMI.has(bagian)) {
          throw new Error("Bagian anatomi tidak dikenal: " + String(bagian));
        }
        if (peta.has(bagian)) {
          throw new Error("Bagian anatomi ganda: " + bagian);
        }
        const titik = dunia.get(ruas.id);
        peta.set(bagian, {
          pangkal: titik.posisi.slice(),
          ujung: titik.ujung.slice(),
          sudut: titik.sudut,
          panjang: titik.panjang,
          lapisan: titik.lapisan,
        });
      });
      return peta;
    }

    function titikAnggota(peta, jenis, sisi) {
      if (!(peta instanceof Map)) throw new Error("Peta anatomi rig tidak sah");
      if (!["lengan", "kaki"].includes(jenis) || !["kiri", "kanan"].includes(sisi)) {
        throw new Error("Jenis anggota rig tidak dikenal");
      }
      const awalan = jenis === "lengan" ? "" : "";
      const nama = jenis === "lengan"
        ? ["bahu_", "siku_", "pergelangan_tangan_"]
        : ["pinggul_", "lutut_", "pergelangan_kaki_"];
      const [atas, bawah, ujung] = nama.map((bagian) => peta.get(bagian + sisi));
      if (!atas || !bawah || !ujung) {
        throw new Error("Ruas anatomi " + jenis + " " + sisi + " belum lengkap");
      }
      const dekat = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= 0.01;
      if (!dekat(atas.ujung, bawah.pangkal) || !dekat(bawah.ujung, ujung.pangkal)) {
        throw new Error("Sambungan ruas anatomi " + jenis + " " + sisi + " terputus");
      }
      return {
        pangkal: atas.pangkal.slice(),
        sendi: atas.ujung.slice(),
        ujung: ujung.pangkal.slice(),
        arahUjung: ujung.ujung.slice(),
      };
    }

    function urutkanLapisan(ruas) {
      return ruas.map((r, i) => ({ r, i }))
        .sort((a, b) => (a.r.lapisan || 0) - (b.r.lapisan || 0) || a.i - b.i)
        .map((x) => x.r.id);
    }

    function selesaikanDuaRuas(A, P, l1, l2, atas, batas = null) {
      const dx = P[0] - A[0], dy = P[1] - A[1];
      const jarakAsli = Math.hypot(dx, dy);
      const D = Math.min(l1 + l2 - 0.5, Math.max(Math.abs(l1 - l2) + 0.5, jarakAsli));
      const arah = Math.atan2(dy, dx);
      const sudut = Math.acos(clamp(
        (l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1
      ));
      const kandidat = [
        [A[0] + Math.cos(arah + sudut) * l1, A[1] + Math.sin(arah + sudut) * l1],
        [A[0] + Math.cos(arah - sudut) * l1, A[1] + Math.sin(arah - sudut) * l1],
      ];
      const sikuAwal = (kandidat[0][1] < kandidat[1][1]) === !!atas
        ? kandidat[0] : kandidat[1];
      const ujungAwal = [A[0] + Math.cos(arah) * D, A[1] + Math.sin(arah) * D];

      if (!batas) {
        return {
          pangkal: A.slice(), siku: sikuAwal, ujung: ujungAwal,
          panjang: [l1, l2],
          terjangkau: jarakAsli >= Math.abs(l1 - l2) + 0.5 && jarakAsli <= l1 + l2 - 0.5,
          sisa: Math.max(0, jarakAsli - (l1 + l2 - 0.5),
            Math.abs(l1 - l2) + 0.5 - jarakAsli),
          sudut: [
            Math.atan2(sikuAwal[1] - A[1], sikuAwal[0] - A[0]) * 180 / Math.PI,
            Math.atan2(ujungAwal[1] - sikuAwal[1], ujungAwal[0] - sikuAwal[0]) * 180 / Math.PI
              - Math.atan2(sikuAwal[1] - A[1], sikuAwal[0] - A[0]) * 180 / Math.PI,
          ],
        };
      }

      // Batas diterapkan pada sudut lokal ruas, lalu geometri dihitung ulang.
      const sudutAtasAwal = Math.atan2(sikuAwal[1] - A[1], sikuAwal[0] - A[0]) * 180 / Math.PI;
      const sudutBawahAwal = Math.atan2(ujungAwal[1] - sikuAwal[1], ujungAwal[0] - sikuAwal[0]) * 180 / Math.PI
        - sudutAtasAwal;
      const normal = (v) => ((v + 180) % 360 + 360) % 360 - 180;
      const atasSudut = clamp(sudutAtasAwal, batas.min == null ? -180 : batas.min,
        batas.maks == null ? 180 : batas.maks);
      const bawahSudut = clamp(normal(sudutBawahAwal),
        batas.bawah_min == null ? -180 : batas.bawah_min,
        batas.bawah_maks == null ? 180 : batas.bawah_maks);
      const radAtas = atasSudut * Math.PI / 180;
      const radBawah = radAtas + bawahSudut * Math.PI / 180;
      const siku = [A[0] + Math.cos(radAtas) * l1, A[1] + Math.sin(radAtas) * l1];
      const ujung = [siku[0] + Math.cos(radBawah) * l2, siku[1] + Math.sin(radBawah) * l2];
      const sisa = Math.hypot(P[0] - ujung[0], P[1] - ujung[1]);
      return { pangkal: A.slice(), siku, ujung, panjang: [l1, l2],
        terjangkau: sisa < 0.01, sisa, sudut: [atasSudut, bawahSudut] };
    }

    // Kompatibilitas: sama persis dengan aturan lama, termasuk pilihan sendi berdasarkan y layar.
    function ik2(A, P, l1, l2, atas) {
      const hasil = selesaikanDuaRuas(A, P, l1, l2, atas);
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
    return { validasi, evaluasi, petakanBagian, titikAnggota, urutkanLapisan, selesaikanDuaRuas, ik2, jalurMelaluiSendi, putar, tambah };
  };
})();
