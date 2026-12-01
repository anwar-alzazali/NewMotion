/* Renderer kamera: zoom dasar, hentakan zoom, dan guncangan teredam. */
(function () {
  window.buatRendererKamera = function ({ v, balik }) {
    function kamera(S, tl, d) {
      let z = v(S.kamera && S.kamera.z, tl, d, 1), kx = v(S.kamera && S.kamera.x, tl, d, 540), ky = v(S.kamera && S.kamera.y, tl, d, 960);
      ((S.kamera && S.kamera.hentak) || []).forEach(([th, bs]) => { if (tl >= th) z *= 1 + bs * balik((tl - th) / 0.16, 1.6); });
      ((S.kamera && S.kamera.guncang) || []).forEach(([th, px]) => { const q = tl - th; if (q >= 0 && q < 0.4) { kx += (px * Math.exp(-q * 12) * Math.sin(q * 70)) / z; ky += (px * Math.exp(-q * 12) * Math.cos(q * 55)) / z; } });
      return { z, kx, ky };
    }
    return { kamera };
  };
})();
