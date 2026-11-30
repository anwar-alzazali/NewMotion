/* Solver IK dua ruas bersama; perilaku tanpa batas identik dengan kontrak lama. */
(function () {
  window.buatRendererRig = function ({ clamp }) {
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
    return { selesaikanDuaRuas, ik2 };
  };
})();
