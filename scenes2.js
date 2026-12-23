/* ============================================================================
   scenes2.js — three more painted worlds: Camp Life, Wasteland, Outback Western
   ----------------------------------------------------------------------------
   WHY: Gavin, 23 Dec 2026: "I need a few more options … Camp life!!"
   Same rules as scenes.js (read its header first): each world has a picture for
   D day, N night, O home, T travel and P PJ day, plus live() for what moves.
   Camp Life matches the camp-life cartoons, sauce bottle and all.
   ALL ORIGINAL genre pictures: no film names, characters or brands.
   ========================================================================== */
(function () {
  'use strict';
  var S = window.seScenes; if (!S || !S.kit) return;
  var K = S.kit, W = S.worlds, TAU = K.TAU, poly = K.poly, box = K.box, disc = K.disc, line = K.line, glow = K.glow, sky = K.sky, hills = K.hills;

  /* ---------- props ---------- */
  function rr(c, x, y, w, h, r, fill) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); c.fillStyle = fill; c.fill(); }
  function sauce(c, x, y, s, rot) {                         // squeeze bottle of tomato sauce, nozzle at 0,-92
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    poly(c, [[-5, -92], [5, -92], [12, -62], [-12, -62]], '#F4F0E4'); box(c, -15, -64, 30, 8, '#F4F0E4');
    rr(c, -22, -57, 44, 78, 11, '#D92B1E'); rr(c, -18, -53, 8, 68, 4, 'rgba(255,255,255,.28)'); box(c, -22, -36, 44, 30, '#FFF3D6');
    c.fillStyle = '#B51E14'; c.font = '400 14px "Camp Display",Impact,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SAUCE', 0, -20); c.restore();
  }
  function pie(c, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s); poly(c, [[-31, -13], [31, -13], [23, 9], [-23, 9]], '#C9CDD2'); for (var i = -4; i < 5; i++) line(c, [[i * 6.4, -11], [i * 5, 8]], '#9FA5AC', 1.3);
    c.beginPath(); c.ellipse(0, -13, 35, 11, 0, 0, TAU); c.fillStyle = '#B9722E'; c.fill(); c.beginPath(); c.ellipse(0, -16, 31, 9, 0, 0, TAU); c.fillStyle = '#E5A24A'; c.fill();
    c.beginPath(); c.ellipse(1, -18, 15, 5.4, 0, 0, TAU); c.fillStyle = '#D92B1E'; c.fill(); c.restore();
  }
  function esky(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); rr(c, -24, -26, 48, 26, 4, '#2D7DB8'); rr(c, -26, -34, 52, 11, 4, '#F6F3EA'); box(c, -8, -20, 16, 3, 'rgba(255,255,255,.6)'); c.restore(); }
  function dog(c, x, y, s, col, tan, wag) {                 // kelpie sitting, waiting at the gate
    c.save(); c.translate(x, y); c.scale(s, s);
    c.save(); c.translate(15, -5); c.rotate(-.55 + wag); line(c, [[0, 0], [15, -9], [21, -20]], col, 5.5); c.restore();
    c.beginPath(); c.ellipse(4, -15, 13, 17, .25, 0, TAU); c.fillStyle = col; c.fill(); c.beginPath(); c.ellipse(-4, -14, 6, 11, .1, 0, TAU); c.fillStyle = tan; c.fill();
    box(c, -10, -12, 5, 13, col); box(c, -3, -12, 5, 13, col); box(c, -12, -1, 8, 3, tan); box(c, -4, -1, 8, 3, tan);
    disc(c, -5, -37, 10, col); poly(c, [[-13, -42], [-15, -57], [-5, -46]], col); poly(c, [[-3, -46], [5, -57], [5, -42]], col); poly(c, [[-13, -39], [-25, -33], [-22, -28], [-9, -30]], tan); disc(c, -24, -33, 2.4, '#15100E'); disc(c, -9, -39, 1.8, '#15100E');
    c.beginPath(); c.moveTo(-19, -29); c.quadraticCurveTo(-18, -20, -14, -28); c.fillStyle = '#F2718B'; c.fill(); c.restore();
  }
  function mesa(c, x, y, w, h, col, lip) { poly(c, [[x, y], [x + w * .14, y - h * .8], [x + w * .2, y - h], [x + w * .82, y - h], [x + w * .88, y - h * .78], [x + w, y]], col); poly(c, [[x + w * .2, y - h], [x + w * .82, y - h], [x + w * .86, y - h * .84], [x + w * .16, y - h * .84]], lip); }
  function mill(c, x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); line(c, [[-13, 0], [-2.4, -84]], col, 2.4); line(c, [[13, 0], [2.4, -84]], col, 2.4); for (var i = 0; i < 5; i++) { var a = 11.6 - i * 2.1, b = 11.6 - (i + 1) * 2.1; line(c, [[-a, -i * 16], [b, -(i + 1) * 16]], col, 1.3); line(c, [[a, -i * 16], [-b, -(i + 1) * 16]], col, 1.3); } c.restore(); }
  function blades(c, x, y, s, col, rot) { c.save(); c.translate(x, y - 86 * s); c.scale(s, s); poly(c, [[0, -2], [24, -8], [24, 8], [0, 2]], col); c.rotate(rot); for (var i = 0; i < 12; i++) { c.rotate(TAU / 12); poly(c, [[-1, -5], [1, -5], [4.2, -21], [-4.2, -21]], col); } disc(c, 0, 0, 3.4, col); c.restore(); }
  function skull(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); box(c, -2.4, -6, 4.8, 46, '#6B4630'); c.beginPath(); c.moveTo(-10, -18); c.bezierCurveTo(-26, -20, -32, -30, -31, -40); c.bezierCurveTo(-26, -30, -18, -27, -8, -27); c.lineTo(8, -27); c.bezierCurveTo(18, -27, 26, -30, 31, -40); c.bezierCurveTo(32, -30, 26, -20, 10, -18); c.lineTo(6, 6); c.lineTo(-6, 6); c.closePath(); c.fillStyle = '#F6ECD6'; c.fill(); disc(c, -5, -14, 3, '#3A241A'); disc(c, 5, -14, 3, '#3A241A'); c.restore(); }
  function ringer(c, x, y, s, col) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.ellipse(0, -13, 11, 15, .15, 0, TAU); c.fillStyle = col; c.fill(); disc(c, 3, -32, 6.4, col); c.beginPath(); c.ellipse(3, -36, 15, 3, -.06, 0, TAU); c.fill(); rr(c, -4, -46, 14, 11, 4, col); poly(c, [[-6, -6], [20, -8], [21, 0], [-10, 0]], col); c.restore(); }
  function flame(c, x, y, s, t, warm) {
    glow(c, x, y - 12 * s, (74 + Math.sin(t * 9) * 5) * s, '255,160,60', .6); [-9, 0, 9].forEach(function (d) { line(c, [[x + (d - 13) * s, y + 1 * s], [x + (13 - d) * s, y - 3 * s]], '#4A2A1C', 4.5 * s); });
    [['#FF6A1F', 1], ['#FFB52E', .66], ['#FFF0B0', .34]].forEach(function (f, i) { var h = (34 + Math.sin(t * (11 + i * 3) + i) * 5) * f[1] * s, w = 13 * f[1] * s, l = Math.sin(t * 7 + i * 2) * 4 * s; c.beginPath(); c.moveTo(x - w, y - 2 * s); c.bezierCurveTo(x - w, y - h * .55, x - w * .2 + l, y - h * .7, x + l, y - h); c.bezierCurveTo(x + w * .4 + l, y - h * .6, x + w, y - h * .5, x + w, y - 2 * s); c.closePath(); c.fillStyle = f[0]; c.fill(); });
  }
  function hulk(c, L, x, y, s, rot, col, dark) {            // dead haul truck, nose down in the sand
    c.save(); c.translate(x, y); c.rotate(rot); K.truck(c, 0, 0, s, 1, col, dark); c.restore();
  }
  function spikes(c, L, y, dir, col) { var u = L.u; for (var i = 0; i < 6; i++) { var x = dir > 0 ? L.W - i * 15 * u : i * 15 * u; line(c, [[x, y + 26 * u], [x - dir * 17 * u, y - (13 + (i % 3) * 8) * u]], col, 4 * u); } }

  /* ==========================================================================
     CAMP LIFE
     ========================================================================== */
  W.camp = {
    bg: '#132320', ink: { D: '#2C120F', N: '#FFF3D6', P: '#FFF3D6', O: '#2C120F', T: '#FFF3D6' }, rock: ['#8A6A3E', '#5F4C31', '#B98A4B', '#253A33'],
    row: function (c, L, a, b, lit) { var u = L.u; K.donga(c, -20 * u, L.TT + 66 * u, 1.75 * u, a, b, lit[0]); K.donga(c, L.W - 72 * u, L.TT + 62 * u, 1.75 * u, a, b, lit[1]); },
    D: function (c, L) {                                    // smoko: sauce v pie, dawn over the dongas
      var u = L.u; sky(c, L, ['#F79C86', '#FCC893', '#FFF0C9']); glow(c, L.cx, L.TT + 8 * u, 170 * u, '255,250,215', .95); disc(c, L.cx, L.TT + 12 * u, 46 * u, '#FFF9DD');
      hills(c, L, L.TT + 44 * u, 24 * u, 90 * u, 31, '#D9A06E'); this.row(c, L, '#F2E6C8', '#4F8C7E', ['#FFF6C8', '#7FA6A8']); K.ground(c, L, '#C79A57', this.rock, this.bg);
      pie(c, L.W - 46 * u, L.TT + 22 * u, 1.12 * u); sauce(c, 54 * u, L.TT + 26 * u, 1.02 * u, .52);
    },
    N: function (c, L) {                                    // heading out while the camp sleeps
      var u = L.u; sky(c, L, ['#0D1C3A', '#1D3F5E', '#3C7378']); K.stars(c, L, 110, 19, '#FFFFFF'); disc(c, L.W * .66, L.S0 + 32 * u, 26 * u, '#FFF3C9'); glow(c, L.W * .66, L.S0 + 32 * u, 90 * u, '255,243,201', .4);
      [[-8, -6, 5], [7, 5, 7], [-3, 11, 3.500]].forEach(function (k) { disc(c, L.W * .66 + k[0] * u, L.S0 + (32 + k[1]) * u, k[2] * u, '#EBDCA8'); });
      hills(c, L, L.TT + 44 * u, 24 * u, 90 * u, 31, '#17384A'); this.row(c, L, '#4C6A6B', '#23444A', ['#1B3038', '#FFE08A']); glow(c, L.W - 22 * u, L.TT + 32 * u, 46 * u, '255,224,138', .55);
      K.ground(c, L, '#2C4A44', ['#233C38', '#1B302E', '#3F5A4C', '#172927'], this.bg); K.sign(c, 34 * u, L.TT + 74 * u, 1.3 * u, ['SHH', 'ZZZ']);
    },
    P: function (c, L) {                                    // PJ: barbie and fairy lights
      var u = L.u; sky(c, L, ['#28336E', '#8A4C86', '#F0805F', '#FFCB80']); hills(c, L, L.TT + 44 * u, 24 * u, 90 * u, 31, '#5A3860'); this.row(c, L, '#D8BE9A', '#5C4A58', ['#FFE08A', '#FFE08A']);
      var p = [], i; for (i = 0; i <= 24; i++) { var f = i / 24; p.push([L.W * f, L.S0 + (6 + Math.sin(f * Math.PI * 2 % Math.PI) * 34) * u]); } line(c, p, '#2A1C38', 1.5 * u);
      p.forEach(function (q, k) { if (k % 2) { disc(c, q[0], q[1] + 5 * u, 4.4 * u, ['#FFD45E', '#FF7A5C', '#7FE0C2'][k % 3]); glow(c, q[0], q[1] + 5 * u, 15 * u, '255,220,140', .5); } });
      K.ground(c, L, '#8E6A45', this.rock, this.bg); esky(c, 32 * u, L.TT + 84 * u, 1.1 * u);
      var x = L.W - 40 * u, y = L.TT + 78 * u; line(c, [[x - 16 * u, y], [x - 22 * u, y + 28 * u]], '#201A1E', 3 * u); line(c, [[x + 16 * u, y], [x + 22 * u, y + 28 * u]], '#201A1E', 3 * u); rr(c, x - 28 * u, y - 14 * u, 56 * u, 16 * u, 4 * u, '#2B2428'); [-16, -4, 9].forEach(function (d) { rr(c, x + d * u, y - 19 * u, 11 * u, 5 * u, 2.400 * u, '#B5522E'); });
    },
    O: function (c, L) {                                    // home: the dog hears you first
      var u = L.u; sky(c, L, ['#7FC7DE', '#C6E6DA', '#FFF1C4']); disc(c, L.W * .70, L.S0 + 30 * u, 24 * u, '#FFFBE2'); glow(c, L.W * .70, L.S0 + 30 * u, 120 * u, '255,251,226', .9);
      hills(c, L, L.TT + 38 * u, 30 * u, 100 * u, 17, '#8DBB8A'); hills(c, L, L.TT + 74 * u, 22 * u, 70 * u, 29, '#5E9E63'); K.gum(c, L.W - 62 * u, L.TT + 62 * u, 1.05 * u, '#6B4A36', '#3F7F4E', '#62A35A');
      K.ground(c, L, '#74B45A', ['#4E8A44', '#8A6A3E', '#5F4C31', '#253A33'], this.bg); K.house(c, 4 * u, L.TT + 74 * u, 1.16 * u, { stump: '#6B4433', trim: '#FFFDF2', wall: '#F2B9A0', light: '#FFF6B8', roof: '#3F7F86' });
    },
    T: function (c, L) {                                    // swag, esky, windows down
      var u = L.u, hz = L.TT - 46 * u; sky(c, L, ['#2C3C78', '#B0588A', '#FF9466', '#FFDC96'], hz); hills(c, L, hz + 2 * u, 20 * u, 80 * u, 41, '#6B3D62'); K.road(c, L, hz, '#B9854B', '#37403F', this.bg, this.rock); K.poles(c, L, hz, '#2A2436'); K.sign(c, L.W - 32 * u, L.TT + 62 * u, 1.35 * u, ['NOT', 'YET']);
      K.ute(c, L.cx, hz + 21 * u, .95 * u, '#F3B63A'); box(c, L.cx - 8 * u, hz - 5 * u, 9 * u, 6 * u, '#2D7DB8'); box(c, L.cx + 1 * u, hz - 6 * u, 8 * u, 7 * u, '#5E8A4E');
    },
    live: function (c, type, L, t) {
      var u = L.u, i, f;
      if (type === 'T') { K.dashes(c, L, L.TT - 46 * u, t, '#F4EFE2'); return; }
      if (type === 'D') {                                   // the squirt: a long red arc from the nozzle to the pie
        var k = (t % 3.4) / 1.9; if (k > 1) return; var x0 = 101 * u, y0 = L.TT - 55 * u, x1 = L.W - 46 * u, y1 = L.TT + 2 * u;
        for (i = 0; i < 26; i++) { f = k * 1.5 - i * .02; if (f < 0 || f > 1) continue; var x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f - Math.sin(f * Math.PI) * 24 * u; disc(c, x, y, (5.2 - i * .08) * u, '#D92B1E'); }
      }
      if (type === 'N') {
        c.fillStyle = '#FFF3D6'; c.textAlign = 'left'; for (i = 0; i < 3; i++) { f = (t / 4 + i / 3) % 1; c.globalAlpha = Math.sin(f * Math.PI); c.font = '400 ' + (11 + f * 13) * u + 'px "Camp Display",Impact,sans-serif'; c.fillText('z', (52 + f * 22) * u, L.TT + (-2 - f * 46) * u); } c.globalAlpha = 1;
        for (i = 0; i < 4; i++) disc(c, L.W - 22 * u + Math.cos(t * (3 + i) + i * 2) * (12 + i * 3) * u, L.TT + 32 * u + Math.sin(t * (4 + i * .7) + i) * (9 + i * 2) * u, 1.700 * u, '#FFF6D0');
      }
      if (type === 'P') for (i = 0; i < 6; i++) { f = (t / 5 + i / 6) % 1; c.globalAlpha = (1 - f) * .34; disc(c, L.W - 40 * u + Math.sin(t + i * 2) * 7 * u * f, L.TT + (56 - f * 78) * u, (5 + f * 15) * u, '#F4E6DC'); }
      c.globalAlpha = 1; if (type === 'O') dog(c, L.W - 31 * u, L.TT + 93 * u, 1.05 * u, '#2A211F', '#C98A4B', Math.sin(t * 13) * .5);
    }
  };

  /* ==========================================================================
     WASTELAND
     ========================================================================== */
  W.waste = {
    bg: '#1F120C', ink: { D: '#2A0F08', N: '#FFE2A8', P: '#FFE2A8', O: '#1E2A12', T: '#FFE9C4' }, rock: ['#8A3D1C', '#5E2A18', '#C9732E', '#33190F'],
    D: function (c, L) {
      var u = L.u; sky(c, L, ['#E8772E', '#F7A541', '#FFD98A']); disc(c, L.cx + 40 * u, L.TT - 14 * u, 62 * u, '#FFF0C2'); glow(c, L.cx + 40 * u, L.TT - 14 * u, 190 * u, '255,236,180', .8);
      hills(c, L, L.TT + 30 * u, 46 * u, 120 * u, 53, '#D9752F'); hills(c, L, L.TT + 66 * u, 26 * u, 90 * u, 7, '#B9531F'); K.ground(c, L, '#A8481C', this.rock, this.bg);
      hulk(c, L, 40 * u, L.TT + 74 * u, 2.7 * u, .16, '#7A2F16', '#2A130C'); spikes(c, L, L.TT + 90 * u, 1, '#4A1D0F'); line(c, [[L.W - 26 * u, L.TT + 84 * u], [L.W - 22 * u, L.TT - 6 * u]], '#3A170D', 4 * u); poly(c, [[L.W - 21 * u, L.TT - 5 * u], [L.W - 62 * u, L.TT + 3 * u], [L.W - 50 * u, L.TT + 13 * u], [L.W - 64 * u, L.TT + 22 * u], [L.W - 22 * u, L.TT + 24 * u]], '#9E2A16');
    },
    N: function (c, L) {
      var u = L.u; sky(c, L, ['#160B1E', '#4A1C26', '#A53F22']); K.stars(c, L, 70, 33, '#FFE2C0', L.S0 + 30 * u); disc(c, L.W * .72, L.S0 + 40 * u, 32 * u, '#F2C07A'); glow(c, L.W * .72, L.S0 + 40 * u, 100 * u, '255,180,100', .4);
      hills(c, L, L.TT + 30 * u, 46 * u, 120 * u, 53, '#3E1A1E'); hills(c, L, L.TT + 66 * u, 26 * u, 90 * u, 7, '#2C1216'); K.ground(c, L, '#4A2018', ['#3A1912', '#2A130F', '#6B3018', '#22120D'], this.bg);
      hulk(c, L, 40 * u, L.TT + 74 * u, 2.7 * u, .16, '#241014', '#120709'); spikes(c, L, L.TT + 112 * u, 1, '#1A0B0D'); rr(c, L.W - 52 * u, L.TT + 62 * u, 30 * u, 36 * u, 3 * u, '#2A1512'); box(c, L.W - 52 * u, L.TT + 74 * u, 30 * u, 3 * u, '#5A2A1C');
    },
    P: function (c, L) { this.N(c, L); },
    O: function (c, L) {                                    // the green place at last
      var u = L.u; sky(c, L, ['#8FD0C8', '#CDEBC2', '#FFF3BE']); disc(c, L.W * .72, L.S0 + 30 * u, 24 * u, '#FFFCE0'); mesa(c, -40 * u, L.TT + 70 * u, 210 * u, 92 * u, '#C98A4F', '#E0AC6B'); mesa(c, L.W - 150 * u, L.TT + 74 * u, 210 * u, 70 * u, '#B87A45', '#D79B5C');
      hills(c, L, L.TT + 74 * u, 24 * u, 70 * u, 29, '#6FA84C'); K.ground(c, L, '#4F9440', ['#3B7533', '#8A3D1C', '#5E2A18', '#33190F'], this.bg); K.gum(c, 34 * u, L.TT + 86 * u, 1.3 * u, '#5B3A24', '#2F7A3C', '#56A04A'); mill(c, L.W - 38 * u, L.TT + 90 * u, 1.1 * u, '#4A3A2C');
    },
    T: function (c, L) {
      var u = L.u, hz = L.TT - 46 * u; sky(c, L, ['#7A2A18', '#D9602A', '#FFB54E'], hz); disc(c, L.cx, hz, 54 * u, '#FFE9A8'); hills(c, L, hz + 3 * u, 12 * u, 90 * u, 41, '#7A2F18'); K.road(c, L, hz, '#B5521F', '#3A2A26', this.bg, this.rock); K.poles(c, L, hz, '#2E130C'); K.sign(c, L.W - 32 * u, L.TT + 62 * u, 1.35 * u, ['LAST', 'FUEL']);
      K.ute(c, L.cx, hz + 21 * u, .95 * u, '#5A3A30');
    },
    live: function (c, type, L, t) {
      var u = L.u, r = K.rng(9), i;
      if (type === 'T') K.dashes(c, L, L.TT - 46 * u, t * 1.5, '#E9C9A0');
      if (type === 'N' || type === 'P') flame(c, L.W - 37 * u, L.TT + 64 * u, .9 * u, t);
      if (type === 'O') { blades(c, L.W - 38 * u, L.TT + 90 * u, 1.1 * u, '#4A3A2C', t * 1.3); return; }
      for (i = 0; i < 26; i++) { var y = L.S0 + r() * (L.G - L.S0), sp = .10 + r() * .22, x = ((r() + t * sp) % 1.2 - .1) * L.W; c.globalAlpha = .16 + r() * .2; c.fillStyle = '#FFE0B0'; c.fillRect(x, y, (16 + r() * 50) * u, (1 + r() * 1.600) * u); } c.globalAlpha = 1;
    }
  };

  /* ==========================================================================
     OUTBACK WESTERN
     ========================================================================== */
  W.west = {
    bg: '#20130F', ink: { D: '#2B1410', N: '#FFE9C0', P: '#FFE9C0', O: '#2B1410', T: '#2B1410' }, rock: ['#A34F2B', '#6E3220', '#D99B55', '#3A1F17'],
    D: function (c, L) {                                    // high noon
      var u = L.u; sky(c, L, ['#58B8B4', '#B9DDC0', '#FBE6AE']); disc(c, L.W * .62, L.S0 + 26 * u, 25 * u, '#FFFBE0'); glow(c, L.W * .62, L.S0 + 26 * u, 130 * u, '255,251,224', .95);
      mesa(c, -30 * u, L.TT + 66 * u, 200 * u, 98 * u, '#D27A48', '#E89A5E'); mesa(c, L.W - 170 * u, L.TT + 70 * u, 220 * u, 74 * u, '#C46A3E', '#DD8A52'); hills(c, L, L.TT + 82 * u, 16 * u, 90 * u, 7, '#C98548');
      K.ground(c, L, '#D08F4C', this.rock, this.bg); mill(c, L.W - 36 * u, L.TT + 84 * u, 1.12 * u, '#4A2A20'); skull(c, 38 * u, L.TT + 66 * u, 1.12 * u);
    },
    N: function (c, L) {                                    // yarns round the fire
      var u = L.u; sky(c, L, ['#0B1230', '#2A2558', '#7A3F5E']); K.stars(c, L, 200, 61, '#FFFFFF'); disc(c, L.W * .30, L.S0 + 34 * u, 30 * u, '#FFEFC6'); glow(c, L.W * .30, L.S0 + 34 * u, 100 * u, '255,239,198', .4);
      mesa(c, -30 * u, L.TT + 66 * u, 200 * u, 80 * u, '#2E2148', '#3E2C58'); mesa(c, L.W - 170 * u, L.TT + 70 * u, 220 * u, 74 * u, '#281C40', '#382750'); K.ground(c, L, '#3E2430', ['#331D26', '#25151B', '#6E3E30', '#231512'], this.bg);
      ringer(c, 20 * u, L.TT + 96 * u, 1.35 * u, '#140C16');
    },
    P: function (c, L) { this.N(c, L); },
    O: function (c, L) {                                    // homestead
      var u = L.u; sky(c, L, ['#F2A15A', '#FBC97A', '#FFEDB8']); disc(c, L.cx + 30 * u, L.TT + 6 * u, 60 * u, '#FFF6D0'); glow(c, L.cx + 30 * u, L.TT + 6 * u, 180 * u, '255,250,210', .9); hills(c, L, L.TT + 50 * u, 26 * u, 100 * u, 17, '#B8894A'); hills(c, L, L.TT + 80 * u, 16 * u, 70 * u, 29, '#8F9A4E');
      K.ground(c, L, '#9DA552', ['#6E7A38', '#A34F2B', '#6E3220', '#3A1F17'], this.bg); K.house(c, 4 * u, L.TT + 74 * u, 1.16 * u, { stump: '#5B3A2A', trim: '#F6E7C8', wall: '#C98F56', light: '#FFF1B0', roof: '#8C4A35' }); mill(c, L.W - 38 * u, L.TT + 90 * u, 1.12 * u, '#4A2A20');
    },
    T: function (c, L) {                                    // off into the sunset
      var u = L.u, hz = L.TT - 46 * u; sky(c, L, ['#E8683F', '#F9A055', '#FFDF9A'], hz); disc(c, L.cx, hz - 4 * u, 74 * u, '#FFF1BE'); mesa(c, -60 * u, hz + 4 * u, 190 * u, 40 * u, '#A8472F', '#C45E3A'); mesa(c, L.W - 120 * u, hz + 4 * u, 190 * u, 34 * u, '#A8472F', '#C45E3A');
      K.road(c, L, hz, '#C07A3E', '#4A3430', this.bg, this.rock); K.poles(c, L, hz, '#3A1A16'); K.sign(c, L.W - 32 * u, L.TT + 62 * u, 1.35 * u, ['GIDDY', 'UP']); K.ute(c, L.cx, hz + 21 * u, .95 * u, '#7A3A2A');
    },
    live: function (c, type, L, t) {
      var u = L.u, i;
      if (type === 'T') K.dashes(c, L, L.TT - 46 * u, t, '#F4E4C4');
      if (type === 'D') { blades(c, L.W - 36 * u, L.TT + 84 * u, 1.12 * u, '#4A2A20', t * .9); for (i = 0; i < 2; i++) { var a = t * .5 + i * 2.6, x = L.W * .4 + Math.cos(a) * 64 * u, y = L.S0 + (22 + i * 9) * u + Math.sin(a) * 9 * u, f = Math.sin(t * 5 + i) * 3; line(c, [[x - 9 * u, y - (2 + f) * u], [x, y], [x + 9 * u, y - (2 + f) * u]], '#2B1410', 2 * u); } }
      if (type === 'O') blades(c, L.W - 38 * u, L.TT + 90 * u, 1.12 * u, '#4A2A20', t * .9);
      if (type === 'N' || type === 'P') { flame(c, L.W - 30 * u, L.TT + 93 * u, 1.1 * u, t); for (i = 0; i < 9; i++) { var g = (t / 3 + i / 9) % 1; c.globalAlpha = 1 - g; disc(c, L.W - 30 * u + Math.sin(i * 7 + t * 2) * 14 * u * g, L.TT + (70 - g * 110) * u, 1.500 * u, '#FFC45E'); } c.globalAlpha = 1; }
    }
  };
})();
