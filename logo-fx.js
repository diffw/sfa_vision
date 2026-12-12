/*
 * SFA.Vision animated logo — "Typefaces, 1455 → Today".
 * Ported from the LogoFx component on the "SFA.Vision 官网" design canvas
 * (effect: typefaces, autocycle every 2 s, particle body on hover, eye that
 * follows the pointer and blinks), plus the docking header from the Main
 * artboard. Plain JS, no dependencies.
 */
(function () {
  'use strict';

  var root = document.querySelector('[data-logofx]');
  if (!root) return;

  // ---------------------------------------------------------------- setup
  var logo = root.querySelector('.logofx-svg');
  var pc = root.querySelector('.logofx-canvas');
  var btn = root.querySelector('.logofx-btn');
  var pupil = logo.querySelector('#fx-pupil');
  var eyeG = logo.querySelector('#fx-eye-g');
  var typeG = logo.querySelector('#fx-type');
  var SVGNS = 'http://www.w3.org/2000/svg';

  var letterEls = [];
  logo.querySelectorAll('[data-letter]').forEach(function (p) {
    letterEls[+p.getAttribute('data-letter')] = p;
  });
  if (letterEls.length !== 10) return;

  // Same order as the design: 0–9 letters (n o i s i V . A F S), 10 chevron, 11 eye, 12 pupil.
  var FX_P = letterEls.map(function (p) { return p.getAttribute('d'); });
  FX_P.push(logo.querySelector('#fx-chev').getAttribute('d'));
  FX_P.push(logo.querySelector('#fx-eye-outer').getAttribute('d'));
  FX_P.push(pupil.getAttribute('d'));
  var FX_PATH2D = null; // built lazily (canvas only)

  // The logo's ink follows the light/dark theme (the --logo colour in styles.css).
  // The SVG just uses currentColor; the particle canvas needs the colour itself,
  // read again whenever the theme changes (i18n.js sends 'sfa:theme').
  var INK = 'currentColor';
  var canvasInk = '#000000';
  function readInk() {
    try {
      var v = getComputedStyle(document.documentElement).getPropertyValue('--logo').trim();
      if (v) canvasInk = v;
    } catch (e) {}
  }
  readInk();
  document.addEventListener('sfa:theme', readInk);
  var FX_RED = '#A3271F';
  var INTERVAL_S = 2;
  var TF_TEXT = 'SFA.Vision';
  // The faces play in this order, then back to the logo. The three classic
  // serifs (both EB Garamonds, Libre Baskerville) never sit next to each other,
  // nor do the three plain sans faces (Archivo, Jost, JetBrains Mono): faces
  // that look alike read as no change. Keep that when adding or moving one.
  var TF = [
    { label: 'SFA.VISION · TODAY' },
    { fam: 'UnifrakturMaguntia', w: 400, st: 'normal', label: 'TEXTURA · GUTENBERG BIBLE, c.1455', red: true },
    { fam: 'Archivo', w: 700, st: 'normal', label: 'GROTESQUE · AKZIDENZ-GROTESK, 1898' },
    { fam: 'EB Garamond', w: 500, st: 'italic', label: 'ITALIC · ALDUS MANUTIUS, 1501' },
    { fam: 'Gasoek One', w: 400, st: 'normal', label: 'EXPRESSIVE · GASOEK ONE' },
    { fam: 'EB Garamond', w: 600, st: 'normal', label: 'GARALDE · CLAUDE GARAMOND, c.1540' },
    { fam: 'JetBrains Mono', w: 700, st: 'normal', label: 'CODE · THE AGE OF AI' },
    { fam: 'Playwrite MX', w: 400, st: 'normal', label: 'HANDWRITING · PLAYWRITE MX' },
    { fam: 'Libre Baskerville', w: 700, st: 'normal', label: 'TRANSITIONAL · JOHN BASKERVILLE, 1757' },
    { fam: 'Danfo', w: 400, st: 'normal', label: 'EXPRESSIVE · DANFO' },
    { fam: 'Jost', w: 600, st: 'normal', label: 'GEOMETRIC · FUTURA, 1927' },
    { fam: 'Monoton', w: 400, st: 'normal', label: 'NEON · MONOTON' },
    { fam: 'Zilla Slab', w: 700, st: 'normal', label: 'SLAB SERIF · THE EGYPTIANS, c.1815' }
  ];
  var TF_COLORS = ['#A3271F', '#B8862B', '#3E7FA6', '#2F7A55', '#6B4FA0', '#D9663F', '#1F8A8A', '#B03A7A', '#C9A227', '#4A5BC4', '#7A8C2E', '#E0715F'];
  var TF_STEP = 32, TF_END = 9 * 32 + 300;

  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function eo(t) { t = cl(t); return 1 - Math.pow(1 - t, 3); }
  function tfFont(f) { return "font-family: '" + f.fam + "', serif; font-weight: " + f.w + '; font-style: ' + f.st + '; '; }
  // Hidden layers carry no text, so the heading only ever reads "SFA.Vision".
  function setText(el, txt) { if (el.textContent !== txt) el.textContent = txt; }
  // Scale (sx, sy) around (cx, cy), then shift by dy — written as an SVG transform
  // attribute. Safari ignores CSS `transform-box: fill-box` on SVG text, so the
  // pivot point is spelled out here instead of left to CSS.
  var TEXT_CY = 8; // glyphs are sized so caps sit from y=0 to the baseline at y=16
  function around(cx, cy, sx, sy, dy) {
    return 'translate(' + cx.toFixed(2) + ' ' + (cy + (dy || 0)).toFixed(2) + ') scale(' + sx.toFixed(3) + ' ' + sy.toFixed(3) + ') translate(' + (-cx).toFixed(2) + ' ' + (-cy).toFixed(2) + ')';
  }
  function setTf(el, t) {
    if (t) { if (el.getAttribute('transform') !== t) el.setAttribute('transform', t); }
    else if (el.hasAttribute('transform')) el.removeAttribute('transform');
  }

  // Text layers: for each visible letter v (0 = S … 9 = n) an outgoing (a) and incoming (b) <text>.
  var textA = [], textB = [];
  for (var v0 = 0; v0 < 10; v0++) {
    [textA, textB].forEach(function (arr) {
      var t = document.createElementNS(SVGNS, 'text');
      t.setAttribute('y', '16');
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('style', 'display: none');
      typeG.appendChild(t);
      arr.push(t);
    });
  }

  var mq = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduced = !!(mq && mq.matches);

  // ---------------------------------------------------------------- state
  var st = { tfCur: 0, tfFrom: 0, tfT: -1, px: 0, py: 0, eyeSy: 1 };
  var tfM = null, tfT0 = null, tfPending = false, tfAutoT = 0, loopRaf = 0;
  var boxes = null;
  var cur = { x: 0, y: 0 }, target = { x: 0, y: 0 }, eyeRaf = 0, blinkRaf = 0, idleT = 0;
  var ptr = { x: -1e4, y: -1e4, in: false };

  function geo() {
    var r = logo.getBoundingClientRect(), w = root.offsetWidth;
    if (!r.width || !w) return null;
    return { r: r, k: w / r.width, w: w, h: logo.clientHeight || w * 16 / 155 };
  }

  function measureBoxes() {
    try {
      boxes = letterEls.map(function (p) {
        var b = p.getBBox();
        return { x: b.x, y: b.y, w: b.width, h: b.height };
      });
    } catch (e) { boxes = null; }
  }
  function origCx(v) { var b = boxes && boxes[9 - v]; return b ? b.x + b.w / 2 : 52 + v * 10; }

  // ---------------------------------------------------------------- render
  function renderEye() {
    pupil.setAttribute('transform', 'translate(' + st.px + ' ' + st.py + ')');
    eyeG.setAttribute('transform', 'translate(34.19 8) scale(1 ' + st.eyeSy + ') translate(-34.19 -8)');
  }

  function renderType() {
    var TT = st.tfT, Mx = tfM, tr = TT >= 0, curF = st.tfCur, from = st.tfFrom;
    for (var v = 0; v < 10; v++) {
      var lt = tr ? TT - v * TF_STEP : 99999;
      // the original vector letter
      var po = curF === 0 ? 1 : 0, pS = '', pT = '', p;
      if (tr) {
        if (from === 0 && lt < 120) { p = cl(lt / 120); po = 1 - p; pT = 'translate(0 ' + (-3 * eo(p)).toFixed(2) + ')'; pS = '; filter: blur(' + (0.7 * p).toFixed(2) + 'px)'; }
        else if (curF === 0) {
          if (lt < 190) po = 0;
          else { p = cl((lt - 190) / 110); po = 1; var bb = boxes && boxes[9 - v]; var s0 = 1.14 - 0.14 * eo(p); pT = bb ? around(bb.x + bb.w / 2, bb.y + bb.h / 2, s0, s0, 0) : ''; }
        }
        else po = 0;
      }
      letterEls[9 - v].setAttribute('style', 'opacity: ' + po.toFixed(3) + pS);
      setTf(letterEls[9 - v], pT);

      // outgoing typeface
      var aS = 'display: none', aT = '', ax = 0;
      if (tr && from !== 0 && lt < 120 && Mx && Mx[from]) {
        var fa = TF[from];
        p = cl(lt / 120);
        ax = Mx[from].cx[v];
        aS = tfFont(fa) + 'font-size: ' + Mx[from].fs.toFixed(2) + 'px; fill: ' + (fa.red && v === 0 ? FX_RED : INK) + '; opacity: ' + (1 - p).toFixed(3) + '; filter: blur(' + (0.7 * p).toFixed(2) + 'px)';
        aT = around(ax, TEXT_CY, Mx[from].k, Mx[from].k, -3 * eo(p));
      }
      // incoming typeface (with the shuffle through random faces and colours)
      var bS = 'display: none', bT = '', bx = 0;
      if (Mx && (curF !== 0 || (tr && lt < 190))) {
        var tgt = Mx[curF] ? Mx[curF] : null;
        bx = tgt ? tgt.cx[v] : origCx(v);
        if (tr && lt < 35) bS = 'display: none';
        else if (tr && lt < 190) {
          var ri = 1 + ((Math.floor(TT / 30) * 7 + v * 13) % (TF.length - 1));
          var fr = TF[ri], mm = Mx[ri];
          p = cl((lt - 35) / 60);
          bS = tfFont(fr) + 'font-size: ' + mm.fs.toFixed(2) + 'px; fill: ' + TF_COLORS[(Math.floor(TT / 30) * 5 + v * 7 + (curF * 3)) % TF_COLORS.length] + '; opacity: ' + p.toFixed(3);
          bT = around(bx, TEXT_CY, mm.k, mm.k, 2 * (1 - eo(p)));
        } else if (curF !== 0) {
          var fb = TF[curF];
          p = tr ? cl((lt - 190) / 110) : 1;
          var s1 = 1.14 - 0.14 * eo(p);
          bS = tfFont(fb) + 'font-size: ' + Mx[curF].fs.toFixed(2) + 'px; fill: ' + (fb.red && v === 0 ? FX_RED : INK);
          bT = around(bx, TEXT_CY, s1 * Mx[curF].k, s1 * Mx[curF].k, 0);
        }
      }
      textA[v].setAttribute('x', ax.toFixed(2));
      textA[v].setAttribute('style', aS);
      setTf(textA[v], aS === 'display: none' ? '' : aT);
      setText(textA[v], aS === 'display: none' ? '' : TF_TEXT[v]);
      textB[v].setAttribute('x', bx.toFixed(2));
      textB[v].setAttribute('style', bS);
      setTf(textB[v], bS === 'display: none' ? '' : bT);
      setText(textB[v], bS === 'display: none' ? '' : TF_TEXT[v]);
    }
  }

  // ---------------------------------------------------------------- typeface cycle
  // The letters start at x = 52.23 and may reach the right edge of the logo box
  // (x = 155), which lines up with the cards and text below. On a narrow screen
  // they also stay a small margin clear of the screen edge.
  var TEXT_X = 52.23, TEXT_MAX = 155 - 52.23;
  var EDGE_PX = 12;
  var slotEl = root.closest('.logo-slot') || root;
  var tfRoom = Infinity;
  function roomUnits() {
    var r = slotEl.getBoundingClientRect(), w = slotEl.offsetWidth;
    if (!w) return TEXT_MAX;
    var room = (document.documentElement.clientWidth - EDGE_PX - r.left) / (w / 155) - TEXT_X;
    return Math.min(TEXT_MAX, Math.max(60, Math.floor(room * 10) / 10));
  }

  // Each typeface is set with its capitals as tall as the logo (16 units). A face
  // whose line would run past the room is shrunk as a whole, its proportions kept,
  // and centred on the logo's middle line. `k` is that size, 1 = full height.
  function tfMeasure() {
    var c = document.createElement('canvas').getContext('2d');
    tfRoom = roomUnits();
    tfM = TF.map(function (f) {
      if (!f.fam) return null;
      c.font = f.st + ' ' + f.w + ' 100px "' + f.fam + '"';
      var capA = (c.measureText('H').actualBoundingBoxAscent || 70) / 100;
      var fs = 16 / capA;
      // Letters are drawn one by one, centred on their slot, so lay them out the
      // same way and find where the ink of the furthest letter ends.
      var centres = [], x = 0, reach = 0;
      TF_TEXT.split('').forEach(function (ch) {
        var mt = c.measureText(ch), w = mt.width * fs / 100;
        var inkR = (mt.actualBoundingBoxRight != null ? mt.actualBoundingBoxRight : mt.width) * fs / 100;
        centres.push(x + w / 2);
        reach = Math.max(reach, x + inkR);
        x += w;
      });
      var k = Math.min(1, tfRoom / reach);
      return { fs: fs, k: k, cx: centres.map(function (c0) { return TEXT_X + c0 * k; }) };
    });
    if (tfPending) { tfPending = false; tfClick(); }
  }

  function tfSchedule() {
    clearTimeout(tfAutoT);
    if (reduced) return;
    tfAutoT = setTimeout(function () {
      if (document.hidden) { tfSchedule(); return; }
      tfClick();
    }, Math.max(0.8, INTERVAL_S) * 1000);
  }

  function tfClick() {
    tfSchedule();
    if (!tfM) { tfPending = true; return; }
    var next = (st.tfCur + 1) % TF.length;
    if (pLive && PS && !pointerNearLogo()) {
      // Pointer has left: hand back to the vector logo, so the particle loop
      // stops instead of being re-kicked by every automatic change.
      pSettle();
    }
    if (pLive && PS && !PARTICLE_SWITCH) {
      // Particles are showing (the pointer is over the logo): let them settle
      // for a moment, then hand back to the vector logo and change the typeface
      // with the coloured flash, as at any other time (pStep does the hand-over).
      if (!pSwitchAt) pSwitchAt = performance.now();
      pKick();
      return;
    }
    if (pLive && PS) {
      // particles are showing: blow them into the next typeface
      tfT0 = null;
      st.tfFrom = st.tfCur; st.tfCur = next; st.tfT = -1;
      renderType();
      var g = geo(), l = g ? pLocal(g) : { x: 0, y: 0 };
      var hold = pDown ? Math.min(1, (performance.now() - pDownT) / 700) : (pLastHold || 0);
      pLastHold = 0;
      pMorph(next, l.x, l.y, 5 + hold * 12);
      return;
    }
    tfFlash(next);
  }

  // The coloured flash: letters fade over, one by one, to the next typeface.
  function tfFlash(next) {
    pSwitchAt = 0;
    tfT0 = reduced ? null : performance.now();
    st.tfFrom = st.tfCur; st.tfCur = next; st.tfT = reduced ? -1 : 0;
    renderType();
    kickLoop(true);
  }

  function loop() {
    loopRaf = 0;
    if (tfT0 == null) return;
    var T = performance.now() - tfT0;
    if (T >= TF_END) { tfT0 = null; st.tfT = -1; renderType(); return; }
    st.tfT = T;
    renderType();
    kickLoop();
  }
  function kickLoop(force) { if (!loopRaf && (!reduced || force)) loopRaf = requestAnimationFrame(loop); }

  // ---------------------------------------------------------------- eye
  // Paused for now: the eye neither follows the pointer nor blinks (the blink
  // squashes it flat and back). Set to true to bring both back as they were.
  var EYE_MOTION = false;

  // How far the white pupil may travel, by direction: 0° (right) to 90° (down)
  // in 5° steps; the eye is symmetric, so the other three quarters mirror it.
  // Each value, in logo units, is the most that still leaves at least 16px of
  // black between the pupil and the eye's outer edge on the full-size (900px)
  // logo, measured from #fx-pupil and #fx-eye-outer. Smaller logos keep the
  // same proportion.
  var EYE_REACH = [2.965, 2.747, 2.577, 2.445, 2.342, 2.264, 2.208, 2.17, 2.15, 2.146,
    2.158, 2.179, 2.198, 2.217, 2.232, 2.246, 2.256, 2.262, 2.264];
  function eyeReach(dx, dy) {
    var a = Math.atan2(Math.abs(dy), Math.abs(dx)) / (Math.PI / 36), i = Math.min(17, Math.floor(a));
    return EYE_REACH[i] + (EYE_REACH[i + 1] - EYE_REACH[i]) * (a - i);
  }

  function eyeTick() {
    cur.x += (target.x - cur.x) * 0.14; cur.y += (target.y - cur.y) * 0.14;
    var done = Math.abs(target.x - cur.x) < 0.005 && Math.abs(target.y - cur.y) < 0.005;
    if (done) { cur.x = target.x; cur.y = target.y; }
    st.px = +cur.x.toFixed(3); st.py = +cur.y.toFixed(3);
    renderEye();
    eyeRaf = done ? 0 : requestAnimationFrame(eyeTick);
  }
  function kickEye() { if (!eyeRaf && !reduced) eyeRaf = requestAnimationFrame(eyeTick); }

  function blinkOnce() {
    var t0 = performance.now();
    cancelAnimationFrame(blinkRaf);
    (function go() {
      var p = Math.min(1, (performance.now() - t0) / 200);
      st.eyeSy = +(1 - 0.94 * Math.sin(Math.PI * p)).toFixed(3);
      renderEye();
      if (p < 1) blinkRaf = requestAnimationFrame(go);
    })();
  }

  // ---------------------------------------------------------------- particle body
  var pLive = false, PS = null, pRaf = 0, pPrev = null, pSpeed = 0, pDown = false, pDownT = 0, pLastHold = 0;
  // The pointer still scatters the logo into particles, but the typeface no
  // longer changes as a particle burst: it always uses the coloured flash.
  // Set to true to bring the particle burst back as it was.
  var PARTICLE_SWITCH = false;
  var pSwitchAt = 0; // when a typeface change began waiting for the particles to settle

  function pOn() { return !reduced; }

  function paths2d() {
    if (!FX_PATH2D) FX_PATH2D = FX_P.map(function (d) { return new Path2D(d); });
    return FX_PATH2D;
  }

  // Draws the logo in logo units scaled by k into context o (already translated).
  function pDraw(o, k, fontIdx, ink) {
    ink = ink || '#000';
    var P = paths2d();
    o.save();
    o.scale(k, k);
    o.fillStyle = ink;
    o.fill(P[10]);
    o.fill(P[11]);
    o.globalCompositeOperation = 'destination-out';
    o.save(); o.translate(st.px || 0, st.py || 0); o.fill(P[12]); o.restore();
    o.globalCompositeOperation = 'source-over';
    var M = tfM;
    if (fontIdx === 0 || !M || !M[fontIdx]) {
      for (var i = 0; i < 10; i++) o.fill(P[i]);
    } else {
      var f = TF[fontIdx], m = M[fontIdx];
      o.font = f.st + ' ' + f.w + ' ' + m.fs + 'px "' + f.fam + '"';
      o.textAlign = 'center'; o.textBaseline = 'alphabetic';
      for (var v = 0; v < 10; v++) {
        o.save();
        o.translate(m.cx[v], TEXT_CY); o.scale(m.k, m.k);
        o.fillStyle = (f.red && v === 0) ? (ink === '#000' ? '#FF0000' : FX_RED) : ink;
        o.fillText(TF_TEXT[v], 0, 16 - TEXT_CY);
        o.restore();
      }
    }
    o.restore();
  }

  function pBuild(fontIdx, fromPrev) {
    var g = geo();
    if (!g || !pc) return false;
    var PAD = 40, W = g.w + PAD + 110, H = g.h + PAD * 2, k = g.w / 155;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    pc.width = Math.round(W * dpr); pc.height = Math.round(H * dpr);
    var off = document.createElement('canvas');
    off.width = Math.ceil(W); off.height = Math.ceil(H);
    var o = off.getContext('2d', { willReadFrequently: true });
    o.translate(PAD, PAD);
    pDraw(o, k, fontIdx);
    var data = o.getImageData(0, 0, off.width, off.height).data;
    var step = Math.max(1.6, g.w / 560);
    var hx = [], hy = [], col = [];
    for (var y = PAD - 6; y < PAD + g.h + 6; y += step) {
      for (var x = PAD - 6; x < W - 2; x += step) {
        var ix = (Math.round(y) * off.width + Math.round(x)) * 4;
        if (data[ix + 3] > 110) { hx.push(x); hy.push(y); col.push(data[ix] > 150 && data[ix + 1] < 90 ? 1 : 0); }
      }
    }
    var n = hx.length, prev = fromPrev ? PS : null;
    var S = {
      n: n, step: step, W: W, H: H, dpr: dpr, PAD: PAD, font: fontIdx,
      hx: Float32Array.from(hx), hy: Float32Array.from(hy),
      x: new Float32Array(n), y: new Float32Array(n),
      vx: new Float32Array(n), vy: new Float32Array(n),
      kk: new Float32Array(n), dd: new Float32Array(n),
      col: Uint8Array.from(col), mv: new Uint8Array(n)
    };
    for (var i = 0; i < n; i++) {
      S.kk[i] = 0.028 + Math.random() * 0.03;
      S.dd[i] = 0.84 + Math.random() * 0.06;
      if (prev && prev.n) {
        var j = Math.floor(i * prev.n / n);
        S.x[i] = prev.x[j]; S.y[i] = prev.y[j]; S.vx[i] = prev.vx[j]; S.vy[i] = prev.vy[j];
      } else { S.x[i] = S.hx[i]; S.y[i] = S.hy[i]; }
    }
    PS = S;
    return true;
  }

  function pSetLive(on) {
    if (on === pLive) return;
    pLive = on;
    pc.style.opacity = on ? '1' : '0';
    logo.style.opacity = on ? '0' : '1';
  }
  function pLocal(g) { return { x: (ptr.x - g.r.left) * g.k + 40, y: (ptr.y - g.r.top) * g.k + 40 }; }
  function pNear(g, margin) {
    var r = g.r, m = margin / g.k;
    return ptr.in && ptr.x > r.left - m && ptr.x < r.right + m && ptr.y > r.top - m && ptr.y < r.bottom + m;
  }
  function pKick() { if (!pRaf && pOn()) pRaf = requestAnimationFrame(pStep); }
  function pointerNearLogo() { var g = geo(); return !!g && pNear(g, 40); }
  function pSettle() {
    var S = PS;
    if (S) for (var i = 0; i < S.n; i++) { S.x[i] = S.hx[i]; S.y[i] = S.hy[i]; S.vx[i] = 0; S.vy[i] = 0; }
    pPrev = null; pSpeed = 0;
    pSetLive(false);
  }

  function pMorph(newFont, cx, cy, power) {
    if (!PS) return;
    pBuild(newFont, true);
    var S = PS;
    for (var i = 0; i < S.n; i++) {
      var dx = S.x[i] - cx, dy = S.y[i] - cy, d = Math.hypot(dx, dy) || 1;
      var f = power * Math.exp(-d / 140);
      S.vx[i] += (dx / d) * f + (Math.random() - 0.5) * 1.2;
      S.vy[i] += (dy / d) * f * 0.8 + (Math.random() - 0.5) * 1.2;
    }
    pKick();
  }

  function pStep() {
    pRaf = 0;
    var g = geo();
    if (!g || !pOn()) { pSetLive(false); return; }
    var near = pNear(g, 40);
    if (!pLive) {
      if (!near) { pPrev = null; return; }
      if (tfT0 != null) { pPrev = null; return; } // the coloured flash is playing
      if (!PS || PS.font !== st.tfCur || Math.abs(PS.W - (g.w + 150)) > 1) {
        if (!pBuild(st.tfCur, false)) return;
      }
      pSetLive(true);
    }
    var S = PS;
    var l = pLocal(g);
    var ax = l.x, ay = l.y, mvx = 0, mvy = 0, seg = 0;
    if (pPrev && near) { ax = pPrev.x; ay = pPrev.y; mvx = l.x - ax; mvy = l.y - ay; seg = Math.hypot(mvx, mvy); }
    pPrev = near ? { x: l.x, y: l.y } : null;
    pSpeed = pSpeed * 0.75 + Math.min(seg, 80) * 0.25;
    var sp = pSpeed;
    var hold = pDown ? Math.min(1, (performance.now() - pDownT) / 700) : 0;
    var R = (13 + Math.min(58, sp * 1.7)) * (1 + hold * 0.9);
    var F = (sp < 0.6 ? 0 : Math.min(4.8, (sp - 0.6) * 0.17)) * (1 + hold * 1.4);
    var len2 = seg * seg || 1, dirx = seg ? mvx / seg : 0, diry = seg ? mvy / seg : 0;
    var minX = Math.min(ax, l.x) - R, maxX = Math.max(ax, l.x) + R, minY = Math.min(ay, l.y) - R, maxY = Math.max(ay, l.y) + R;
    var motion = 0, i;
    for (i = 0; i < S.n; i++) {
      var x = S.x[i], y = S.y[i];
      if (near && x > minX && x < maxX && y > minY && y < maxY) {
        var t = seg ? ((x - ax) * mvx + (y - ay) * mvy) / len2 : 1;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        var qx = ax + mvx * t, qy = ay + mvy * t;
        var dx = x - qx, dy = y - qy, d = Math.hypot(dx, dy);
        if (d < R) {
          if (d < 0.01) { var a = Math.random() * 6.283; dx = Math.cos(a); dy = Math.sin(a); d = 1; }
          var fall = 1 - d / R, f = fall * fall * F * (0.75 + 0.5 * S.kk[i] / 0.058);
          S.vx[i] += (dx / d) * f + dirx * f * 0.45;
          S.vy[i] += (dy / d) * f + diry * f * 0.45;
        }
      }
      S.vx[i] = (S.vx[i] + (S.hx[i] - x) * S.kk[i]) * S.dd[i];
      S.vy[i] = (S.vy[i] + (S.hy[i] - y) * S.kk[i]) * S.dd[i];
      x += S.vx[i]; y += S.vy[i];
      S.x[i] = x; S.y[i] = y;
      var mo = Math.abs(x - S.hx[i]) + Math.abs(y - S.hy[i]) + Math.abs(S.vx[i]) + Math.abs(S.vy[i]);
      if (mo > motion) motion = mo;
    }
    // draw: crisp logo, holes where particles left home, displaced particles on top
    var ctx = pc.getContext('2d');
    ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
    ctx.clearRect(0, 0, S.W, S.H);
    var kk = (S.W - 150) / 155;
    ctx.save(); ctx.translate(S.PAD, S.PAD); pDraw(ctx, kk, S.font, canvasInk); ctx.restore();
    var sz = S.step + 0.7, hs = S.step + 1.3;
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    for (i = 0; i < S.n; i++) {
      var dsp = Math.abs(S.x[i] - S.hx[i]) + Math.abs(S.y[i] - S.hy[i]);
      S.mv[i] = (dsp > 0.6 || Math.abs(S.vx[i]) + Math.abs(S.vy[i]) > 0.35) ? 1 : 0;
      if (S.mv[i]) ctx.fillRect(S.hx[i] - hs / 2, S.hy[i] - hs / 2, hs, hs);
    }
    ctx.globalCompositeOperation = 'source-over';
    for (var pass = 0; pass < 2; pass++) {
      ctx.fillStyle = pass ? FX_RED : canvasInk;
      for (i = 0; i < S.n; i++) {
        if (!S.mv[i] || S.col[i] !== pass) continue;
        var vv = Math.abs(S.vx[i]) + Math.abs(S.vy[i]);
        var sz2 = vv > 0.4 ? sz * Math.max(0.55, 1 - vv * 0.06) : sz;
        ctx.fillRect(S.x[i] - sz2 / 2, S.y[i] - sz2 / 2, sz2, sz2);
      }
    }
    if (pSwitchAt && (motion < 1 || performance.now() - pSwitchAt > 700)) {
      pSettle();
      tfFlash((st.tfCur + 1) % TF.length);
      return;
    }
    if (!near && motion < 0.25) {
      for (i = 0; i < S.n; i++) { S.x[i] = S.hx[i]; S.y[i] = S.hy[i]; S.vx[i] = 0; S.vy[i] = 0; }
      pSetLive(false);
      pSpeed = 0;
      return;
    }
    pRaf = requestAnimationFrame(pStep);
  }

  // ---------------------------------------------------------------- input
  function onMove(e) {
    clearTimeout(touchT);
    ptr = { x: e.clientX, y: e.clientY, in: true };
    var g = geo();
    if (!g) return;
    var cx = g.r.left + g.r.width * (34.19 / 155), cy = g.r.top + g.r.height / 2;
    // The pupil turns toward the pointer and, once the pointer is a little way
    // off (about 90% at 280px), sits close to the rim.
    if (EYE_MOTION) {
      var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy) || 1;
      var far = eyeReach(dx, dy) * (1 - Math.exp(-d / 120));
      target = { x: far * dx / d, y: far * dy / d };
      kickEye();
    }
    pKick();
  }
  function onLeave() {
    ptr = { x: -1e4, y: -1e4, in: false };
    target = { x: 0, y: 0 };
    kickEye();
    pKick();
  }
  function onDown(e) {
    clearTimeout(touchT);
    var g = geo();
    if (!g || !pOn()) return;
    ptr = { x: e.clientX, y: e.clientY, in: true };
    if (!pNear(g, 20)) return;
    pDown = true; pDownT = performance.now();
    pKick();
  }
  var touchT = 0;
  function onUp(e) {
    if (pDown) pLastHold = Math.min(1, (performance.now() - pDownT) / 700);
    pDown = false;
    // A finger that lifts has left the screen (a mouse has not): let the tap's
    // particle burst play, then treat the pointer as gone so the loop can rest.
    if (e && e.pointerType && e.pointerType !== 'mouse') {
      clearTimeout(touchT);
      touchT = setTimeout(onLeave, 700);
    }
  }

  btn.addEventListener('click', tfClick);

  // ---------------------------------------------------------------- mount
  measureBoxes();
  renderEye();
  renderType();

  var fl = document.fonts && document.fonts.load
    ? Promise.all(TF.filter(function (f) { return f.fam; }).map(function (f) {
        return document.fonts.load(f.st + ' ' + f.w + ' 100px "' + f.fam + '"', TF_TEXT).catch(function () { return null; });
      }))
    : Promise.resolve();
  fl.then(function () { tfMeasure(); tfSchedule(); }, function () { tfMeasure(); tfSchedule(); });

  // Screen width changed (rotation, window resize): re-fit the typefaces.
  var refitT = 0;
  window.addEventListener('resize', function () {
    clearTimeout(refitT);
    refitT = setTimeout(function () {
      var room = roomUnits();
      if (!tfM || room === tfRoom || Math.abs(room - tfRoom) < 0.5) return;
      tfMeasure();
      if (!pLive) PS = null; // particles rebuild from the new shapes next time
      renderType();
    }, 150);
  }, { passive: true });

  if (!reduced) {
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    document.documentElement.addEventListener('mouseleave', onLeave);
    var idle = function () { blinkOnce(); idleT = setTimeout(idle, 6500 + Math.random() * 3000); };
    if (EYE_MOTION) idleT = setTimeout(idle, 4000);
  }

  // ---------------------------------------------------------------- docking header
  var slot = document.querySelector('.logo-slot');
  var wrap = document.querySelector('.logo-wrap');
  var bar = document.querySelector('.topbar');
  if (slot && wrap && bar) {
    var dock = { on: false, left: 0, w: 900 }, sRaf = 0;
    var applyDock = function () {
      if (dock.on) {
        // 220px wide, or a little less on the narrowest phones so it clears
        // the bar's two buttons (84px) on the right
        var w = dock.w || 900;
        var tw = Math.min(220, Math.max(140, (window.innerWidth || 0) - dock.left * 2 - 96));
        var sc = tw / w;
        wrap.style.setProperty('--dock-top', Math.round(32 - w * 16 / 155 * sc / 2) + 'px');
        wrap.style.setProperty('--dock-left', dock.left + 'px');
        wrap.style.setProperty('--dock-w', w + 'px');
        wrap.style.setProperty('--dock-scale', sc.toFixed(4));
      }
      wrap.classList.toggle('is-compact', dock.on);
      bar.classList.toggle('is-on', dock.on);
    };
    var onScroll = function () {
      if (sRaf) return;
      sRaf = requestAnimationFrame(function () {
        sRaf = 0;
        var r = slot.getBoundingClientRect();
        var on = r.bottom < 0;
        var left = Math.round(r.left), w = Math.round(slot.offsetWidth);
        if (on !== dock.on || (on && (left !== dock.left || w !== dock.w))) {
          dock = { on: on, left: left, w: w };
          applyDock();
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
  }
})();
