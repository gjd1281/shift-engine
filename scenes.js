/* ============================================================================
   scenes.js — the painted worlds behind the roster wheel   (23 Dec 2026)
   ----------------------------------------------------------------------------
   WHY: Gavin, 23 Dec 2026: "I think it's plain and we need to stand out", after
        asking for movie modes. Each MODE is a world. Each world has a scene for
        every kind of day, so spinning the wheel changes the world behind it.
   WHAT: window.seScenes.paint(ctx, world, type, L)  draws one still picture
         window.seScenes.live(ctx, world, type, L, t) draws the moving bits on top
         window.seScenes.tyre(ctx, ...)               the haul truck tyre, for posters
         world = 'pit' | 'space' | 'monster'
         type  = D day, N night, O home, T travel, P PJ day (off, still at camp)
   L (layout), all in px of the canvas being drawn on:
         W,H size · cx,ty tyre centre · R tyre radius · u = R/177 (drawing scale)
         TT tyre top · G ground line · S0 first clear row under the headline
   ALL ORIGINAL: genre pictures only. No film titles, characters, logos or brands.
   NO LIBRARIES, no downloads: everything is drawn with canvas shapes.
   ========================================================================== */
(function () {
  'use strict';
  var TAU = Math.PI * 2;

  /* ---------- drawing helpers ---------- */
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function poly(c, pts, fill) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = fill; c.fill(); }
  function box(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
  function disc(c, x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = fill; c.fill(); }
  function line(c, pts, col, w) { c.beginPath(); pts.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
  function grad(c, y0, y1, cols) { var g = c.createLinearGradient(0, y0, 0, y1); cols.forEach(function (k, i) { g.addColorStop(i / (cols.length - 1), k); }); return g; }
  function glow(c, x, y, r, rgb, a) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  function sky(c, L, cols, to) { c.fillStyle = grad(c, 0, to || L.TT + 90 * L.u, cols); c.fillRect(0, 0, L.W, L.H); }
  function stars(c, L, n, seed, col, to) { var r = rng(seed); for (var i = 0; i < n; i++) { c.globalAlpha = .35 + r() * .65; disc(c, r() * L.W, r() * (to || L.TT + 60 * L.u), (.5 + r() * r() * 1.5) * L.u, col); } c.globalAlpha = 1; }
  // Rolling skyline: a row of humps from the left edge to the right
  function hills(c, L, y, amp, step, seed, fill) {
    var r = rng(seed), x = -step; c.beginPath(); c.moveTo(-9, L.H); c.lineTo(-9, y);
    while (x < L.W + step) { var h = amp * (.35 + r() * .65); c.quadraticCurveTo(x + step / 2, y - h, x + step, y - r() * amp * .15); x += step; }
    c.lineTo(L.W + step, L.H); c.closePath(); c.fillStyle = fill; c.fill();
  }

  /* ---------- the ground the tyre stands on, then rock layers down to the page ---------- */
  function ground(c, L, floor, layers, bg, seed) {
    var u = L.u, y = L.ty + L.R * .52, r = rng(seed || 7);
    c.beginPath(); c.moveTo(0, y + 14 * u); c.quadraticCurveTo(L.cx, y - 16 * u, L.W, y + 10 * u); c.lineTo(L.W, L.H); c.lineTo(0, L.H); c.closePath(); c.fillStyle = floor; c.fill();
    c.save(); c.translate(L.cx, L.G); c.scale(1, .11);                     // soft shadow under the tyre
    glow(c, 0, 0, L.R * 1.02, '0,0,0', .62); c.restore();
    var top = L.G + 13 * u, h = (L.H - top) / layers.length;
    layers.concat([bg]).forEach(function (col, i) {                         // strata, wavy like a real highwall
      var yy = i === layers.length ? L.H - h * .25 : top + i * h; c.beginPath(); c.moveTo(0, L.H + 1); c.lineTo(0, yy + r() * 5 * u);
      for (var k = 1; k <= 6; k++) c.lineTo(L.W * k / 6, yy + (r() - .5) * 11 * u);
      c.lineTo(L.W, L.H + 1); c.closePath(); c.fillStyle = col; c.fill();
    });
  }

  /* ==========================================================================
     THINGS IN THE SCENES
     ========================================================================== */
  // Benched pit wall climbing out to one side of the picture (dir 1 = right side, -1 = left)
  function wall(c, L, dir, y0, cols, seam) {
    var u = L.u, edge = dir > 0 ? L.W : 0, n = 6, bh = 37 * u;
    for (var i = n; i >= 0; i--) {
      var w = (34 + i * 34) * u, y = y0 + i * bh, x = edge - dir * w, s = 13 * u;
      poly(c, [[edge, y], [x, y], [x - dir * s, y + bh], [edge, y + bh]], cols[i % cols.length]);
      poly(c, [[edge, y + bh * .30], [x - dir * s * .30, y + bh * .34], [x - dir * s * .52, y + bh * .52], [edge, y + bh * .47]], i === 1 || i === 4 ? seam : cols[(i + 2) % cols.length]);
      poly(c, [[edge, y], [x, y], [x - dir * 2 * u, y + 4 * u], [edge, y + 4 * u]], 'rgba(255,240,210,.33)');   // lit bench edge
    }
  }
  // Walking dragline: body left, boom reaching over the tyre
  function dragline(c, L, body, dark, glass, lamp) {
    var u = L.u, x = 4 * u, y = L.TT + 34 * u, tip = [L.W - 34 * u, L.S0 + 14 * u], mast = [x + 52 * u, y - 72 * u];
    line(c, [mast, tip], dark, 1.3 * u); line(c, [mast, [x + 10 * u, y - 24 * u]], dark, 1.6 * u);
    line(c, [[x + 38 * u, y - 24 * u], mast, [x + 66 * u, y - 24 * u]], dark, 3 * u);
    var a = [x + 74 * u, y - 14 * u], b = [x + 78 * u, y - 3 * u], n = 15, pts = [];          // lattice boom
    line(c, [a, tip], dark, 2.6 * u); line(c, [b, tip], dark, 2.6 * u);
    for (var i = 0; i <= n; i++) { var f = i / n, s = i % 2 ? a : b; pts.push([s[0] + (tip[0] - s[0]) * f, s[1] + (tip[1] - s[1]) * f]); }
    line(c, pts, dark, 1.2 * u);
    var by = L.TT + 12 * u; line(c, [tip, [tip[0] - 1 * u, by]], dark, 1.2 * u);              // rope and bucket
    line(c, [[tip[0] - 14 * u, by + 12 * u], [tip[0] - 1 * u, by], [tip[0] + 13 * u, by + 12 * u]], dark, 1.4 * u);
    poly(c, [[tip[0] - 16 * u, by + 11 * u], [tip[0] + 15 * u, by + 11 * u], [tip[0] + 12 * u, by + 30 * u], [tip[0] - 10 * u, by + 30 * u]], body);
    box(c, tip[0] - 16 * u, by + 11 * u, 31 * u, 4 * u, dark);
    poly(c, [[x - 8 * u, y - 26 * u], [x + 62 * u, y - 26 * u], [x + 78 * u, y - 14 * u], [x + 78 * u, y + 14 * u], [x - 8 * u, y + 14 * u]], body);
    box(c, x - 8 * u, y + 4 * u, 86 * u, 10 * u, 'rgba(0,0,0,.22)'); box(c, x + 60 * u, y - 14 * u, 14 * u, 11 * u, glass);
    for (i = 0; i < 4; i++) box(c, x + (4 + i * 13) * u, y - 17 * u, 8 * u, 8 * u, lamp || 'rgba(0,0,0,.28)');
    poly(c, [[x + 2 * u, y + 14 * u], [x + 70 * u, y + 14 * u], [x + 78 * u, y + 25 * u], [x - 6 * u, y + 25 * u]], dark);
    if (lamp) { disc(c, tip[0], tip[1], 2.6 * u, '#FF5238'); glow(c, tip[0], tip[1], 14 * u, '255,82,56', .8); }
  }
  // Rigid haul truck, side on. dir 1 drives right
  function truck(c, x, y, s, dir, col, tyre, lights) {
    c.save(); c.translate(x, y); c.scale(s * dir, s);
    if (lights) { var g = c.createLinearGradient(20, 0, 78, 0); g.addColorStop(0, 'rgba(255,240,190,.75)'); g.addColorStop(1, 'rgba(255,240,190,0)'); poly(c, [[19, -9], [78, -17], [78, 5], [19, -6]], g); }
    poly(c, [[-25, -27], [21, -29], [23, -25], [11, -23], [5, -12], [-15, -11], [-28, -20]], col);      // tray
    poly(c, [[8, -21], [18, -21], [19, -8], [6, -8]], col); box(c, 11, -19, 6, 5, lights ? '#FFE7A3' : '#28363F');
    box(c, -20, -11, 39, 4, 'rgba(0,0,0,.55)');
    [[-11, 0], [12, 0]].forEach(function (w) { disc(c, w[0], -6, 7.4, tyre); disc(c, w[0], -6, 3, col); });
    c.restore();
  }
  function tower(c, x, y, h, u, face) {                                     // lighting tower with a cone of light
    var g = c.createLinearGradient(x, y - h, x + face * 60 * u, y + 20 * u); g.addColorStop(0, 'rgba(255,244,205,.6)'); g.addColorStop(1, 'rgba(255,244,205,0)');
    poly(c, [[x, y - h], [x + face * 118 * u, y - 4 * u], [x + face * 24 * u, y + 34 * u]], g);
    line(c, [[x, y], [x, y - h]], '#0B0E1C', 2.4 * u); box(c, x - 8 * u, y - h - 5 * u, 16 * u, 7 * u, '#FFF6D6'); glow(c, x, y - h, 30 * u, '255,246,214', .9);
  }
  // Highset Queenslander: stumps, verandah, corrugated roof, lights on
  function house(c, x, y, s, p) {
    c.save(); c.translate(x, y); c.scale(s, s);
    for (var i = 0; i < 6; i++) box(c, 6 + i * 23, -26, 4, 26, p.stump);
    box(c, 3, -28, 124, 4, p.trim); box(c, 8, -62, 114, 34, p.wall);
    for (i = 0; i < 14; i++) box(c, 8 + i * 8.2, -62, 1, 34, 'rgba(0,0,0,.10)');
    [[17, 15], [84, 15]].forEach(function (w) { box(c, w[0], -56, w[1], 18, p.trim); box(c, w[0] + 1.5, -54.5, w[1] - 3, 15, p.light); });
    box(c, 56, -58, 15, 30, p.trim); box(c, 58, -56, 11, 28, p.light);
    for (i = 0; i < 7; i++) box(c, 5 + i * 19.4, -62, 2.6, 36, p.trim);
    box(c, 5, -42, 119, 2, p.trim); for (i = 0; i < 30; i++) if (i < 12 || i > 16) box(c, 7 + i * 4, -41, 1, 12, p.trim);
    poly(c, [[-5, -61], [24, -90], [106, -90], [135, -61]], p.roof);
    for (i = 0; i < 13; i++) line(c, [[1 + i * 10.6, -62], [27 + i * 6.4, -89]], 'rgba(0,0,0,.13)', 1);
    poly(c, [[55, -28], [73, -28], [84, 0], [70, 0]], p.trim); for (i = 0; i < 5; i++) line(c, [[58 + i * 2.6, -23 + i * 5], [73 + i * 2.2, -23 + i * 5]], 'rgba(0,0,0,.35)', 1.2);
    c.restore();
  }
  function gum(c, x, y, s, trunk, leaf, leaf2) {                            // gum tree
    c.save(); c.translate(x, y); c.scale(s, s);
    line(c, [[0, 0], [3, -34], [-3, -62]], trunk, 6); line(c, [[2, -36], [20, -66]], trunk, 4); line(c, [[0, -50], [-18, -72]], trunk, 3);
    [[-22, -78, 16], [-4, -86, 19], [18, -80, 17], [28, -68, 12], [-32, -68, 10], [6, -70, 14]].forEach(function (b, i) { disc(c, b[0], b[1], b[2], i % 2 ? leaf2 : leaf); });
    c.restore();
  }
  function hoist(c, x, y, s, col) {                                         // clothes hoist with the hi-vis drying
    c.save(); c.translate(x, y); c.scale(s, s);
    line(c, [[0, 0], [0, -52]], col, 2.6); line(c, [[-30, -50], [0, -40], [30, -50]], col, 1.8); line(c, [[-30, -50], [0, -58], [30, -50], [0, -47], [-30, -50]], col, 1.2);
    [[-26, '#FF7A1F'], [-10, '#F5E04A'], [9, '#FF7A1F'], [21, '#3E6DB5']].forEach(function (k) { box(c, k[0], -49, 9, 13, k[1]); box(c, k[0], -43.5, 9, 1.8, 'rgba(255,255,255,.85)'); });
    c.restore();
  }
  function donga(c, x, y, s, wallc, roof, light) {                          // camp room with an air con and a light on
    c.save(); c.translate(x, y); c.scale(s, s);
    box(c, 0, -30, 52, 27, wallc); box(c, -2, -33, 56, 4, roof); box(c, 2, -3, 48, 3, 'rgba(0,0,0,.5)');
    box(c, 7, -25, 9, 22, '#4B3E3A'); box(c, 22, -24, 13, 9, light); box(c, 39, -23, 9, 7, '#D9DDDD'); box(c, 40.5, -21, 6, 3.4, '#7E8789');
    c.restore();
  }
  function ute(c, x, y, s, col, seen) {                                     // from behind, tail lights on
    c.save(); c.translate(x, y); c.scale(s, s);
    poly(c, [[-11, -21], [11, -21], [14, -11], [-14, -11]], col); box(c, -9.5, -19.5, 19, 7, seen || '#25323C'); box(c, -16, -12, 32, 10, col);
    box(c, -14, -3, 6, 5, '#15151A'); box(c, 8, -3, 6, 5, '#15151A'); box(c, -15, -10, 4, 4, '#FF3B2E'); box(c, 11, -10, 4, 4, '#FF3B2E');
    c.restore();
  }
  /* The monster: a goanna the size of a highwall. Points are in its own 250 x 170 box, facing right. */
  function goannaPath(c) {
    c.beginPath(); c.moveTo(-60, 190); c.bezierCurveTo(-42, 120, -10, 74, 40, 46); c.bezierCurveTo(62, 32, 82, 22, 104, 17);
    c.bezierCurveTo(116, 9, 132, 9, 142, 20); c.bezierCurveTo(168, 24, 200, 32, 221, 43); c.bezierCurveTo(234, 49, 236, 61, 225, 65);
    c.bezierCurveTo(196, 77, 160, 84, 134, 85); c.bezierCurveTo(118, 98, 104, 112, 98, 136); c.bezierCurveTo(94, 154, 92, 170, 92, 190); c.closePath();
  }
  function goanna(c, x, y, s, p) {
    c.save(); c.translate(x, y); c.scale(s, s);
    goannaPath(c); c.fillStyle = p.skin; c.fill(); c.save(); c.clip();
    c.beginPath(); c.moveTo(236, 58); c.bezierCurveTo(196, 70, 150, 76, 116, 70); c.bezierCurveTo(92, 82, 66, 120, 40, 200); c.lineTo(140, 200); c.lineTo(240, 90); c.closePath(); c.fillStyle = p.belly; c.fill();
    for (var b = 0; b < 7; b++) {                                           // bands of spots across the neck
      for (var k = 0; k < 7; k++) { var px = 70 - b * 19 + k * 5, py = 36 + b * 17 + k * 11; if (k < 6) disc(c, px, py, 4.6 - k * .35, k % 3 === 1 ? p.dark : p.spot); }
    }
    [[92, 28], [104, 36], [90, 42], [150, 34], [164, 38], [178, 41], [156, 46], [172, 51], [190, 48], [118, 52]].forEach(function (q, i) { disc(c, q[0], q[1], i % 2 ? 2.4 : 3.2, p.spot); });
    c.restore();
    c.beginPath(); c.moveTo(229, 59); c.bezierCurveTo(196, 69, 156, 74, 118, 65); c.strokeStyle = p.dark; c.lineWidth = 3; c.stroke();     // mouth
    for (var t = 0; t < 9; t++) { var tx = 214 - t * 10.5, ty = 63.4 + Math.sin(t / 8 * 1.7) * 7; poly(c, [[tx - 3.4, ty], [tx + 3.4, ty - 1], [tx, ty + 8]], '#FFF6DE'); }
    disc(c, 219, 49, 2.6, p.dark);
    disc(c, 131, 33, 12.5, p.dark); disc(c, 131, 33, 10, p.eye); c.beginPath(); c.ellipse(132, 33, 2.4, 8.4, 0, 0, TAU); c.fillStyle = '#120A14'; c.fill();
    line(c, [[116, 21], [146, 24]], p.dark, 4.5);                           // angry brow
    c.restore();
  }
  function planet(c, x, y, r, a, b, ring) {
    var g = c.createRadialGradient(x - r * .4, y - r * .45, r * .1, x, y, r); g.addColorStop(0, a); g.addColorStop(1, b);
    function hoop(from, to) { c.save(); c.translate(x, y); c.rotate(-.32); c.scale(1, .24); c.beginPath(); c.arc(0, 0, r * 1.62, from, to); c.strokeStyle = ring; c.lineWidth = r * .26; c.stroke(); c.restore(); }
    if (ring) hoop(Math.PI, TAU); disc(c, x, y, r, g);
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); for (var i = -3; i < 4; i++) { c.save(); c.translate(x, y); c.rotate(-.32); box(c, -r, i * r * .29, r * 2, r * .09, 'rgba(255,255,255,.10)'); c.restore(); } c.restore();
    if (ring) hoop(0, Math.PI);
  }
  function dome(c, x, y, r, col, lit) {
    c.beginPath(); c.arc(x, y, r, Math.PI, 0); c.closePath(); c.fillStyle = col; c.fill();
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = r * .05; [-.5, 0, .5].forEach(function (k) { c.beginPath(); c.ellipse(x, y, Math.abs(k) * r * 1.1 + .01, r, 0, Math.PI, 0); c.stroke(); });
    box(c, x - r * 1.08, y - r * .1, r * 2.16, r * .2, '#E9E6F2'); box(c, x - r * .2, y - r * .42, r * .4, r * .42, lit);
  }

  /* Straight road running to the horizon behind the tyre */
  function road(c, L, hz, verge, tar, bg, layers) {
    var u = L.u; box(c, 0, hz, L.W, L.H - hz, verge);
    poly(c, [[L.cx - 5 * u, hz], [L.cx + 5 * u, hz], [L.cx + 330 * u, L.G + 20 * u], [L.cx - 330 * u, L.G + 20 * u]], tar);
    [-1, 1].forEach(function (d) { poly(c, [[L.cx + d * 4.4 * u, hz], [L.cx + d * 5 * u, hz], [L.cx + d * 312 * u, L.G + 20 * u], [L.cx + d * 296 * u, L.G + 20 * u]], '#F4EFE2'); });
    c.save(); c.translate(L.cx, L.G); c.scale(1, .11); glow(c, 0, 0, L.R * 1.02, '0,0,0', .7); c.restore();
    var top = L.G + 13 * u, h = (L.H - top) / layers.length, r = rng(5);
    layers.concat([bg]).forEach(function (col, i) { var yy = i === layers.length ? L.H - h * .25 : top + i * h; c.beginPath(); c.moveTo(0, L.H + 1); c.lineTo(0, yy); for (var k = 1; k <= 6; k++) c.lineTo(L.W * k / 6, yy + (r() - .5) * 10 * u); c.lineTo(L.W, L.H + 1); c.closePath(); c.fillStyle = col; c.fill(); });
  }
  function poles(c, L, hz, col) {
    var u = L.u; for (var i = 6; i >= 0; i--) { var f = Math.pow(.62, i), x = L.cx - (26 + 240 * f) * u, h = (8 + 150 * f) * u, y = hz + (3 + 130 * f) * u;
      line(c, [[x, y], [x, y - h]], col, Math.max(1, 5 * f * u)); line(c, [[x - 20 * f * u, y - h * .9], [x + 20 * f * u, y - h * .9]], col, Math.max(1, 3.4 * f * u)); }
  }
  function sign(c, x, y, s, word) {                                         // yellow diamond road sign
    c.save(); c.translate(x, y); c.scale(s, s); box(c, -1.6, -20, 3.2, 40, '#6A6A6E'); poly(c, [[0, -62], [22, -40], [0, -18], [-22, -40]], '#17171A'); poly(c, [[0, -59], [19, -40], [0, -21], [-19, -40]], '#FFC91F');
    c.fillStyle = '#17171A'; c.textAlign = 'center'; c.textBaseline = 'middle'; word.forEach(function (w, i) { c.font = '900 ' + (w.length > 4 ? 11 : 13) + 'px "Pit Display", Impact, sans-serif'; c.fillText(w, 0, -45 + i * 12); }); c.restore();
  }

  /* ==========================================================================
     THE WORLDS. bg = page colour under the picture. ink = headline colour.
     ========================================================================== */
  var W = {};

  W.pit = {
    bg: '#1B1613', ink: { D: '#1A1512', N: '#FFF4DC', P: '#FFF4DC', O: '#2A1022', T: '#FFF4DC' }, rock: ['#8D4125', '#6B3221', '#D29A5C', '#3A2520'],
    D: function (c, L) {
      var u = L.u; sky(c, L, ['#5CB9E8', '#9AD8EE', '#FCE9BE']); glow(c, L.W * .72, L.S0 + 38 * u, 130 * u, '255,250,225', .95); disc(c, L.W * .72, L.S0 + 38 * u, 23 * u, '#FFFBE8');
      hills(c, L, L.TT + 32 * u, 34 * u, 62 * u, 11, '#D7B28E'); hills(c, L, L.TT + 58 * u, 30 * u, 47 * u, 23, '#C08A5E');
      wall(c, L, 1, L.TT + 62 * u, ['#D98F49', '#BF5D31', '#E5B576', '#A24A2B'], '#241D1E'); wall(c, L, -1, L.TT + 74 * u, ['#C96D38', '#E0A25E', '#A94E2D', '#D98F49'], '#241D1E');
      dragline(c, L, '#F6B920', '#2F2522', '#BFE6F2'); ground(c, L, '#B8653A', this.rock, this.bg);
    },
    N: function (c, L) {
      var u = L.u; sky(c, L, ['#0A1130', '#1A2A60', '#45508C']); stars(c, L, 130, 5, '#FFFFFF');
      glow(c, L.W * .58, L.S0 + 22 * u, 70 * u, '255,243,207', .35); c.save(); c.translate(L.W * .58, L.S0 + 22 * u); c.rotate(-.5); c.beginPath(); c.arc(0, 0, 19 * u, -1.9, 1.9); c.quadraticCurveTo(12 * u, 0, Math.cos(1.9) * 19 * u, -Math.sin(1.9) * 19 * u); c.fillStyle = '#FFF3CF'; c.fill(); c.restore();
      hills(c, L, L.TT + 32 * u, 34 * u, 62 * u, 11, '#2A3568'); hills(c, L, L.TT + 58 * u, 30 * u, 47 * u, 23, '#1D264E');
      wall(c, L, 1, L.TT + 62 * u, ['#34355F', '#262A52', '#444069', '#2B2447'], '#0B0C18'); wall(c, L, -1, L.TT + 74 * u, ['#2C2F5A', '#3E3B66', '#242649', '#34355F'], '#0B0C18');
      dragline(c, L, '#C98F1E', '#0B0E1C', '#FFE7A3', '#FFE08A'); ground(c, L, '#3A2B40', ['#33202A', '#241823', '#5A3F3B', '#211A1D'], this.bg);
      tower(c, L.W - 24 * u, L.TT + 98 * u, 66 * u, u, -1); tower(c, 22 * u, L.ty + L.R * .56, 74 * u, u, 1);
    },
    P: function (c, L) {                                                    // PJ day: camp at dusk
      var u = L.u; sky(c, L, ['#2B2A6B', '#8A4B8C', '#F58B62', '#FFD089']); stars(c, L, 40, 9, '#FFFFFF', L.S0);
      hills(c, L, L.TT + 40 * u, 26 * u, 90 * u, 31, '#6A3B63');
      donga(c, 2 * u, L.TT + 44 * u, 1.5 * u, '#D9C7A8', '#8F5B46', '#FFE08A'); donga(c, L.W - 84 * u, L.TT + 38 * u, 1.5 * u, '#C9B596', '#7C4C3C', '#3B3350');
      gum(c, L.W - 14 * u, L.TT + 46 * u, 1.1 * u, '#3A2238', '#3E3A4E', '#4B4458');
      ground(c, L, '#7E4338', this.rock, this.bg);
    },
    O: function (c, L) {                                                    // home: highset house, last light
      var u = L.u; sky(c, L, ['#F0805C', '#FBAE66', '#FFE3A0']); glow(c, L.cx + 30 * u, L.TT + 14 * u, 190 * u, '255,250,210', .95); disc(c, L.cx + 30 * u, L.TT + 14 * u, 62 * u, '#FFF3C4');
      hills(c, L, L.TT + 38 * u, 30 * u, 100 * u, 17, '#C97558'); hills(c, L, L.TT + 74 * u, 22 * u, 70 * u, 29, '#7E8F4B');
      gum(c, L.W - 34 * u, L.TT + 84 * u, 1.25 * u, '#5B3A2C', '#4E7C3E', '#6E9A48');
      ground(c, L, '#6FA048', ['#4C7A35', '#7A4A2B', '#5B3524', '#33241F'], this.bg);
      house(c, 4 * u, L.TT + 74 * u, 1.16 * u, { stump: '#6B4433', trim: '#FFFDF2', wall: '#F2DFA8', light: '#FFF6B8', roof: '#B5432E' });
      hoist(c, L.W - 44 * u, L.ty + L.R * .74, 1.05 * u, '#5E5A55');
    },
    T: function (c, L) {                                                    // the drive
      var u = L.u, hz = L.TT - 46 * u; sky(c, L, ['#33296B', '#9C4A86', '#FF8A5B', '#FFD48A'], hz); hills(c, L, hz + 2 * u, 20 * u, 80 * u, 41, '#6E3761');
      road(c, L, hz, '#B0603A', '#3B3540', this.bg, this.rock); poles(c, L, hz, '#2E1D33'); sign(c, L.W - 32 * u, L.TT + 62 * u, 1.35 * u, ['SLOW', 'DOWN']);
      ute(c, L.cx, hz + 21 * u, .95 * u, '#F4F1EA');
    },
    live: function (c, type, L, t) {
      var u = L.u;
      if (type === 'D' || type === 'N') {                                   // trucks hauling out along the bench
        var span = 150 * u, f = (t / 15) % 1, n = type === 'N';
        truck(c, L.W + 30 * u - f * span, L.TT + 135 * u + f * 8 * u, .82 * u, -1, n ? '#B88420' : '#F6B920', '#17181C', n);
        if (!n) { c.globalAlpha = .28; for (var i = 1; i < 5; i++) disc(c, L.W + 30 * u - f * span + (16 + i * 9) * u, L.TT + 131 * u - i * 2 * u, (4 + i * 2.2) * u, '#F3D9B0'); c.globalAlpha = 1; }
      }
      if (type === 'T') dashes(c, L, L.TT - 46 * u, t, '#F4EFE2');
    }
  };
  // Centre line rushing towards you
  function dashes(c, L, hz, t, col) {
    c.save(); c.beginPath(); c.rect(0, 0, L.W, L.G); c.clip();
    for (var i = 0; i < 9; i++) { var f = ((i + t * 1.6) % 9) / 9, a = Math.pow(f, 2.6), b = Math.pow(Math.min(1, f + .05), 2.6), d = L.G + 20 * L.u - hz; poly(c, [[L.cx - (.5 + a * 9) * L.u, hz + a * d], [L.cx + (.5 + a * 9) * L.u, hz + a * d], [L.cx + (.5 + b * 9) * L.u, hz + b * d], [L.cx - (.5 + b * 9) * L.u, hz + b * d]], col); }
    c.restore();
  }

  W.space = {
    bg: '#140F26', ink: { D: '#2B0F1D', N: '#FFFFFF', P: '#FFFFFF', O: '#FFFFFF', T: '#FFFFFF' }, rock: ['#5A2B45', '#3F2140', '#84405A', '#271A38'],
    D: function (c, L) {                                                    // red planet open cut
      var u = L.u; sky(c, L, ['#F2A07E', '#F9C49A', '#FFE7C2']); disc(c, L.W * .80, L.S0 + 26 * u, 13 * u, '#FFFDF2'); glow(c, L.W * .80, L.S0 + 26 * u, 80 * u, '255,253,242', .9);
      planet(c, L.W * .26, L.S0 + 20 * u, 17 * u, '#F7D9C6', '#D98E78');
      hills(c, L, L.TT + 30 * u, 60 * u, 84 * u, 13, '#D98466'); hills(c, L, L.TT + 62 * u, 40 * u, 66 * u, 37, '#B9584B');
      wall(c, L, 1, L.TT + 70 * u, ['#B24B45', '#8E3440', '#D3745A', '#7A2B3E'], '#2A1230'); wall(c, L, -1, L.TT + 96 * u, ['#9C3D42', '#C96552', '#7A2B3E', '#B24B45'], '#2A1230');
      dome(c, 56 * u, L.TT + 70 * u, 42 * u, 'rgba(214,240,250,.75)', '#FFE08A'); dome(c, 112 * u, L.TT + 74 * u, 19 * u, 'rgba(214,240,250,.75)', '#3B4F78');
      ground(c, L, '#A2453F', this.rock, this.bg);
    },
    N: function (c, L) {                                                    // dark side
      var u = L.u; sky(c, L, ['#0C0820', '#1B1246', '#3A2378']); stars(c, L, 190, 77, '#FFFFFF');
      planet(c, L.W * .70, L.S0 + 50 * u, 58 * u, '#FFC38A', '#7A2F8C', 'rgba(255,214,170,.55)');
      hills(c, L, L.TT + 34 * u, 60 * u, 84 * u, 13, '#2C1C5C'); hills(c, L, L.TT + 66 * u, 40 * u, 66 * u, 37, '#1F1446');
      wall(c, L, 1, L.TT + 78 * u, ['#33205F', '#26184B', '#43296F', '#1D123A'], '#080512'); wall(c, L, -1, L.TT + 96 * u, ['#2B1B54', '#3B2468', '#1F1440', '#33205F'], '#080512');
      dome(c, 56 * u, L.TT + 70 * u, 42 * u, 'rgba(124,220,255,.62)', '#FFF1B0'); glow(c, 56 * u, L.TT + 54 * u, 80 * u, '124,220,255', .4);
      ground(c, L, '#2A1A4E', ['#241642', '#1C1236', '#3A245C', '#18112C'], this.bg);
    },
    P: function (c, L) { this.N(c, L); },
    O: function (c, L) {                                                    // splashdown
      var u = L.u; sky(c, L, ['#0B1B4D', '#1F64B8', '#6CC5EE', '#D9F4FA']); stars(c, L, 60, 3, '#FFFFFF', L.S0);
      var x = L.cx + 78 * u, y = L.TT - 2 * u;
      [[-34, -44], [34, -44], [0, -58]].forEach(function (p, i) { var px = x + p[0] * u, py = y + p[1] * u, r = 25 * u; line(c, [[px - r, py], [x, y], [px + r, py]], '#EAF6FB', 1 * u); c.beginPath(); c.arc(px, py, r, Math.PI, 0); c.closePath(); c.fillStyle = '#FFFFFF'; c.fill(); for (var k = 0; k < 3; k++) { c.beginPath(); c.moveTo(px, py - r); c.lineTo(px - r + k * r * .8, py); c.lineTo(px - r + (k * .8 + .4) * r, py); c.closePath(); c.fillStyle = '#FF6A2B'; c.fill(); } });
      poly(c, [[x - 8 * u, y], [x + 8 * u, y], [x + 18 * u, y + 28 * u], [x - 18 * u, y + 28 * u]], '#E8E6EE'); poly(c, [[x - 18 * u, y + 28 * u], [x + 18 * u, y + 28 * u], [x + 13 * u, y + 34 * u], [x - 13 * u, y + 34 * u]], '#6B4A3A'); disc(c, x, y + 15 * u, 5 * u, '#25406E');
      [[40, 28, 26], [66, 20, 30], [98, 30, 24], [20, 36, 20]].forEach(function (k) { disc(c, k[0] * u, L.TT + k[1] * u, k[2] * u, 'rgba(255,255,255,.92)'); });
      [[8, 78, 24], [L.W / u - 24, 74, 28], [L.W / u - 52, 86, 20]].forEach(function (k) { disc(c, k[0] * u, L.TT + k[1] * u, k[2] * u, 'rgba(255,255,255,.75)'); });
      var y0 = L.ty + L.R * .1; box(c, 0, y0, L.W, L.H, grad(c, y0, L.G, ['#2E9AC9', '#0F4F8A']));
      var r = rng(8); for (var i = 0; i < 46; i++) { var wy = y0 + r() * (L.G - y0), ww = (10 + r() * 34) * u; c.fillStyle = 'rgba(255,255,255,.30)'; c.fillRect(r() * L.W, wy, ww, 1.8 * u); }
      ground2(c, L, ['#0F4F8A', '#0D3B72', '#132A5C', '#171B42'], this.bg);
    },
    T: function (c, L) { sky(c, L, ['#090620', '#1A1050', '#4B2A9A']); glow(c, L.cx, L.TT + 30 * L.u, 230 * L.u, '190,170,255', .8); ground2(c, L, ['#2A1A5E', '#22164A', '#1B1238', '#170F2C'], this.bg); },
    live: function (c, type, L, t) {
      var u = L.u, r = rng(21), i;
      if (type === 'T') for (i = 0; i < 70; i++) {                          // warp streaks from behind the tyre
        var a = r() * TAU, f = (r() + t * (.25 + r() * .25)) % 1, d0 = (40 + f * f * 420) * u, d1 = d0 + (6 + f * f * 95) * u, y = L.TT + 30 * u, p = [L.cx + Math.cos(a) * d0, y + Math.sin(a) * d0], q = [L.cx + Math.cos(a) * d1, y + Math.sin(a) * d1];
        if (p[1] < L.G + 10 * u) { c.globalAlpha = Math.min(1, f * 2.2); line(c, [p, q], i % 5 ? '#FFFFFF' : '#8FE3FF', (.7 + f * 2) * u); }
      }
      if (type === 'D' || type === 'N' || type === 'P') for (i = 0; i < 3; i++) { var x = L.W + 20 * u - ((t / 17 + i * .33) % 1) * 150 * u; c.save(); c.translate(x, L.TT + 144 * u); c.scale(u, u); box(c, -13, -12, 26, 7, '#EDEAF6'); box(c, -4, -19, 12, 8, '#8FE3FF'); disc(c, -8, -3, 4.4, '#1A1028'); disc(c, 1, -3, 4.4, '#1A1028'); disc(c, 9.6, -3, 4.4, '#1A1028'); c.restore(); }
      c.globalAlpha = 1;
    }
  };
  function ground2(c, L, layers, bg) {                                      // same layers, no floor (sea, deep space)
    c.save(); c.translate(L.cx, L.G); c.scale(1, .11); glow(c, 0, 0, L.R * 1.02, '0,0,0', .5); c.restore();
    var top = L.G + 13 * L.u, h = (L.H - top) / layers.length; layers.concat([bg]).forEach(function (col, i) { var yy = i === layers.length ? L.H - h * .25 : top + i * h; c.beginPath(); c.moveTo(0, L.H + 1); c.lineTo(0, yy); for (var k = 1; k <= 24; k++) c.lineTo(L.W * k / 24, yy + Math.sin(k * 1.1 + i * 2) * 3.4 * L.u); c.lineTo(L.W, L.H + 1); c.closePath(); c.fillStyle = col; c.fill(); });
  }

  /* Drive-in monster picture: flat poster colours and rays */
  var SKIN = { skin: '#2C8C74', belly: '#F2C66B', dark: '#123B3A', spot: '#F7DE8A', eye: '#FFD21F' }, DARKSKIN = { skin: '#25195A', belly: '#3E2A7C', dark: '#0F0828', spot: '#6A4FC0', eye: '#FFE73B' };
  function rays(c, L, x, y, a, b) { box(c, 0, 0, L.W, L.H, a); for (var i = 0; i < 18; i++) { var t = i / 18 * TAU; poly(c, [[x, y], [x + Math.cos(t) * 2600, y + Math.sin(t) * 2600], [x + Math.cos(t + TAU / 36) * 2600, y + Math.sin(t + TAU / 36) * 2600]], b); } }
  W.monster = {
    bg: '#1D0F24', ink: { D: '#2A0B2E', N: '#FFE73B', P: '#FFE73B', O: '#2A0B2E', T: '#FFE73B' }, rock: ['#7A2B4A', '#5A1F42', '#C4563F', '#341637'],
    D: function (c, L) {
      var u = L.u; rays(c, L, L.cx, L.TT + 60 * u, '#FFC93C', '#FFB01F'); goanna(c, L.cx - 92 * u, L.TT - 84 * u, 1.06 * u, SKIN);
      hills(c, L, L.TT + 74 * u, 26 * u, 58 * u, 23, '#E0702F'); wall(c, L, 1, L.TT + 80 * u, ['#C9502E', '#A33A35', '#EB8A3C', '#8A2B3D'], '#2A0B2E'); wall(c, L, -1, L.TT + 92 * u, ['#B5432F', '#EB8A3C', '#8A2B3D', '#C9502E'], '#2A0B2E');
      ground(c, L, '#A8413A', this.rock, this.bg);
    },
    N: function (c, L) {
      var u = L.u; rays(c, L, L.cx + 60 * u, L.TT + 60 * u, '#3A1C78', '#432389'); stars(c, L, 50, 12, '#FFFFFF', L.S0 + 40 * u);
      [[.10, .42], [.95, -.36]].forEach(function (k) { var x = L.W * k[0], y = L.TT + 96 * u, g = c.createLinearGradient(x, y, x + k[1] * 330 * u, L.S0 - 60 * u); g.addColorStop(0, 'rgba(255,248,200,.75)'); g.addColorStop(1, 'rgba(255,248,200,0)'); poly(c, [[x - 5 * u, y], [x + 5 * u, y], [x + (k[1] * 330 + 46) * u, L.S0 - 80 * u], [x + (k[1] * 330 - 30) * u, L.S0 - 80 * u]], g); });
      goanna(c, L.cx - 92 * u, L.TT - 84 * u, 1.06 * u, DARKSKIN); glow(c, L.cx + 47 * u, L.TT - 49 * u, 46 * u, '255,231,59', .75);
      hills(c, L, L.TT + 74 * u, 26 * u, 58 * u, 23, '#241050'); wall(c, L, 1, L.TT + 80 * u, ['#33186A', '#241050', '#452380', '#1A0B3A'], '#0A0418'); wall(c, L, -1, L.TT + 92 * u, ['#2B1360', '#3D1F78', '#1F0E46', '#33186A'], '#0A0418');
      ground(c, L, '#2B1454', ['#251048', '#1E0D3A', '#4A2378', '#1D0F2C'], this.bg);
    },
    P: function (c, L) { this.N(c, L); },
    O: function (c, L) {                                                    // everyone safe, monster asleep over the hill
      var u = L.u; rays(c, L, L.cx, L.TT + 40 * u, '#8FE0C4', '#A9EACF'); disc(c, L.W * .82, L.S0 + 24 * u, 21 * u, '#FFF6D2');
      // sleeping goanna: a long humped back, tail and shut eye along the ridge
      c.save(); c.translate(L.cx - 8 * u, L.TT + 26 * u); c.scale(u, u); c.beginPath(); c.moveTo(-30, 40); c.bezierCurveTo(-20, -30, 40, -62, 92, -44); c.bezierCurveTo(120, -58, 160, -40, 178, -16); c.bezierCurveTo(190, -4, 184, 10, 168, 12); c.lineTo(60, 60); c.closePath(); c.fillStyle = SKIN.skin; c.fill(); c.clip();
      for (var b = 0; b < 9; b++) for (var k = 0; k < 4; k++) disc(c, -12 + b * 13 + k * 3, 4 - Math.sin(b / 9 * 3) * 34 + k * 12, 4 - k * .5, k % 2 ? SKIN.dark : SKIN.spot); c.restore();
      c.save(); c.translate(L.cx - 8 * u, L.TT + 26 * u); c.scale(u, u); c.beginPath(); c.arc(140, -25, 7, .2, Math.PI - .2); c.strokeStyle = SKIN.dark; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(181, -3); c.quadraticCurveTo(158, 6, 140, 0); c.stroke(); c.restore();
      hills(c, L, L.TT + 58 * u, 20 * u, 80 * u, 29, '#3FA56B'); ground(c, L, '#57B867', ['#2F8A55', '#7A3B4A', '#5A1F42', '#341637'], this.bg);
      house(c, 4 * u, L.TT + 74 * u, 1.1 * u, { stump: '#6A2B45', trim: '#FFFDF2', wall: '#FFC93C', light: '#FFF6B8', roof: '#E0483A' }); hoist(c, L.W - 44 * u, L.ty + L.R * .74, 1.05 * u, '#4A2B4F');
    },
    T: function (c, L) {                                                    // it's right behind you
      var u = L.u, hz = L.TT - 46 * u; rays(c, L, L.cx, hz, '#D63A5A', '#E24A62'); disc(c, L.cx + 92 * u, hz - 6 * u, 48 * u, '#FFC93C'); goanna(c, L.cx - 2 * u, hz - 47 * u, .62 * u, { skin: '#3A1450', belly: '#6B2468', dark: '#1D0A2C', spot: '#A2407E', eye: '#FFE73B' });
      road(c, L, hz, '#7A1F52', '#2E1238', this.bg, this.rock); poles(c, L, hz, '#2A0B2E'); sign(c, L.W - 32 * u, L.TT + 74 * u, 1.35 * u, ['LEG', 'IT']);
    },
    live: function (c, type, L, t) {
      var u = L.u;
      if (type === 'T') { dashes(c, L, L.TT - 46 * u, t * 1.7, '#FFE7C9'); ute(c, L.cx + Math.sin(t * 3) * 2 * u, L.TT - 24 * u, 1 * u, '#FFFFFF'); return; }
      if (type === 'O') { c.fillStyle = '#2A0B2E'; for (var i = 0; i < 3; i++) { var f = (t / 4 + i / 3) % 1; c.globalAlpha = Math.sin(f * Math.PI); c.font = (12 + f * 14) * u + 'px "Monster Display", Impact, sans-serif'; c.textAlign = 'left'; c.fillText('z', L.cx + (170 + f * 14) * u - 20 * u, L.TT + (-10 - f * 60) * u); } c.globalAlpha = 1; return; }
      var k = (t % 2.6) / .7, e = k < 1 ? Math.sin(k * Math.PI) : 0;        // tongue flick every couple of seconds
      if (e > .02) { c.save(); c.translate(L.cx - 92 * u, L.TT - 84 * u); c.scale(1.06 * u, 1.06 * u); var w = Math.sin(t * 26) * 5 * e, x = 229, y = 60; line(c, [[x, y], [x + 26 * e, y + 2 + w]], '#E8306A', 4); line(c, [[x + 26 * e, y + 2 + w], [x + 44 * e, y - 6 + w * 1.6]], '#E8306A', 2.6); line(c, [[x + 26 * e, y + 2 + w], [x + 44 * e, y + 10 + w * 1.6]], '#E8306A', 2.6); c.restore(); }
      truck(c, L.W + 30 * u - ((t / 6) % 1) * 150 * u, L.TT + 146 * u, .82 * u, -1, type === 'D' ? '#FFFFFF' : '#C9B8F0', '#1D0A2C', type === 'N');
    }
  };

  /* ==========================================================================
     THE TYRE, drawn for posters (the live one is SVG, in worlds.js)
     ========================================================================== */
  function tyre(c, cx, cy, R, days, seg, opt) {
    var n = days.length, i, a; c.save(); c.translate(cx, cy);
    for (i = 0; i < 40; i++) { a = i / 40 * TAU; c.save(); c.rotate(a); poly(c, [[-R * .062, -R * .90], [R * .038, -R * .90], [R * .062, -R], [-R * .036, -R]], '#1C1B1D'); c.restore(); }
    var g = c.createRadialGradient(-R * .3, -R * .4, R * .2, 0, 0, R * .96); g.addColorStop(0, '#4A484A'); g.addColorStop(.75, '#2C2A2C'); g.addColorStop(1, '#161516'); disc(c, 0, 0, R * .955, g);
    c.strokeStyle = 'rgba(255,255,255,.10)'; c.lineWidth = R * .012; [.915, .745].forEach(function (k) { c.beginPath(); c.arc(0, 0, R * k, 0, TAU); c.stroke(); });
    for (i = 0; i < n; i++) { a = -Math.PI / 2 + (i - .5) / n * TAU; c.beginPath(); c.arc(0, 0, R * .645, a + .02, a + TAU / n - .02); c.strokeStyle = seg[days[i]]; c.lineWidth = R * .16; c.lineCap = 'butt'; c.stroke(); }
    rim(c, R); c.restore();
  }
  function rim(c, R) {
    var g = c.createLinearGradient(-R * .5, -R * .5, R * .5, R * .5); g.addColorStop(0, '#E9E4DA'); g.addColorStop(.5, '#8C8780'); g.addColorStop(1, '#D3CDC2'); disc(c, 0, 0, R * .555, g); disc(c, 0, 0, R * .515, '#4B4744');
    for (var i = 0; i < 20; i++) { var a = i / 20 * TAU; disc(c, Math.cos(a) * R * .478, Math.sin(a) * R * .478, R * .019, '#D9D3C8'); } disc(c, 0, 0, R * .44, '#211E1D');
  }

  window.seScenes = {
    worlds: W,
    paint: function (c, world, type, L) { var w = W[world]; c.save(); w[type](c, L); c.restore(); },
    live: function (c, world, type, L, t) { c.save(); W[world].live(c, type, L, t); c.restore(); },
    tyre: tyre,
    // drawing kit, so more worlds can live in their own file (scenes2.js)
    kit: { TAU: TAU, rng: rng, poly: poly, box: box, disc: disc, line: line, grad: grad, glow: glow, sky: sky, stars: stars, hills: hills, ground: ground, wall: wall, truck: truck, house: house, gum: gum, hoist: hoist, donga: donga, ute: ute, road: road, poles: poles, sign: sign, dashes: dashes }
  };
})();
