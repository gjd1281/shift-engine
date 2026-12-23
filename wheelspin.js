/* ============================================================================
   wheelspin.js — spin the roster wheel like a fidget to look ahead (or back)
   ----------------------------------------------------------------------------
   WHY: 15 Dec 2026, Gavin: "Problem with app. Can't see future past the wheel.
   Make it spinnable like a fidget?"
   The wheel only ever showed one cycle starting today. Now:
     - drag around the wheel (or flick it) and it turns with your finger;
     - let go fast and it keeps spinning, slows down, and clicks onto a day;
     - while it moves, the centre shows the day under the pointer live
       ("In 39 days · Night · Fri 23 Jan 2027");
     - when it stops, the dates around the ring re-number from that day, so
       you can keep spinning months ahead;
     - a "Back to today" button appears under the wheel.
   A plain tap on a segment still does what it always did (the 3-second peek).

   HOW IT FITS: index.html owns the drawing. It exposes window.seWheel:
     days()        roster cycle length (e.g. 28)
     offset()      days from today now at the pointer (0 = today)
     setOffset(k)  redraw the ring with day k at the pointer
     preview(k)    update only the centre text while the wheel is moving
   This file only handles the finger, the momentum and the button.

   PAGE SCROLLING (changed 15 Dec 10:57 after Gavin: "It's very glitchy"):
   the ring itself now owns the finger (touch-action: none) — with pan-y the
   iPhone kept grabbing circular drags as page scrolls and the wheel jumped.
   To scroll the page, swipe on the centre of the wheel (a scroll pad sits
   there) or anywhere off the wheel.

   15 Dec fixes for "glitchy": (1) touch-action none + centre scroll pad,
   (2) the date/letter labels stay upright while it spins instead of tipping
   over and snapping back, (3) flick speed capped and a bit more friction.
   ========================================================================== */
(function () {
  'use strict';

  var MIN_OFF = -365;          // furthest back you can spin (1 year)
  var MAX_OFF = 730;           // furthest ahead (2 years)
  var FRICTION = 0.93;         // per 16 ms frame: closer to 1 = spins longer (was .95, felt wild)
  var MAX_SPEED = 1.2;         // deg per ms: cap on a flick so it can't go haywire
  var STOP_SPEED = 0.01;       // deg per ms: below this the momentum ends
  var TAP_SLOP = 6;            // px of movement before a touch counts as a drag

  var svg = document.getElementById('ring');
  if (!svg || !window.seWheel) return;          // roster tab not present
  var api = window.seWheel;

  /* ---- 1. "Back to today" / hint line under the wheel ---------------------- */
  var ringbox = svg.parentNode;                 // .ringbox (svg + centre overlay)
  var bar = document.createElement('div');
  bar.id = 'wsBar';
  bar.style.cssText = 'text-align:center;margin:2px 0 8px;min-height:30px';
  ringbox.parentNode.insertBefore(bar, ringbox.nextSibling);

  function paintBar() {
    var k = api.offset();
    if (!k) {
      bar.innerHTML = '<span style="font-size:12px;color:var(--muted)">↻ Spin the ' + (window.seTyre ? 'tyre' : 'wheel') + ' to look ahead</span>';
      return;
    }
    bar.innerHTML = '<button type="button" id="wsToday" style="font:600 13px/1 inherit;padding:8px 14px;' +
      'border-radius:20px;border:1px solid var(--line);background:transparent;color:var(--text);cursor:pointer">' +
      '↺ Back to today</button>';
    bar.querySelector('#wsToday').addEventListener('click', function () {
      // Stop any coasting first, or the spin would finish after this and undo it
      // (caught in testing 15 Dec: Back to today mid-spin landed on "In 51 days").
      cancelAnimationFrame(anim); drag = null; swallowClick = false;
      api.setOffset(0); paintBar();
    });
  }
  paintBar();
  api.repaint = paintBar;                       // talk.js turns the wheel to a day, then refreshes this line

  /* ---- 2. Finger tracking --------------------------------------------------- */
  svg.style.touchAction = 'none';               // the ring owns the finger (see header)
  // Centre scroll pad: a see-through circle over the middle of the wheel that lets
  // the page scroll as normal. Taps there did nothing before either (the centre
  // text ignores taps), so nothing is lost.
  var pad = document.createElement('div');
  pad.style.cssText = 'position:absolute;left:30%;top:30%;width:40%;height:40%;border-radius:50%;' +
    'touch-action:pan-y;z-index:1';
  ringbox.appendChild(pad);

  var drag = null;          // live drag state
  var anim = 0;             // requestAnimationFrame id for momentum / snap
  var swallowClick = false; // a drag must not also count as a tap on a segment

  function spinEl() { return svg.querySelector('#ringSpin'); }
  function step() { return 360 / api.days(); }

  // Angle of a point around the wheel's centre, in degrees (clockwise from +x)
  function angleAt(x, y) {
    var b = svg.getBoundingClientRect();
    return Math.atan2(y - (b.top + b.height / 2), x - (b.left + b.width / 2)) * 180 / Math.PI;
  }
  // Is the finger on the ring band (not the centre, not the empty corners)?
  function onRing(x, y) {
    var b = svg.getBoundingClientRect(), half = b.width / 2;
    var dx = x - (b.left + half), dy = y - (b.top + b.height / 2);
    var r = Math.sqrt(dx * dx + dy * dy) / half;   // 0 centre .. 1 edge of the 300-unit box
    return r > 0.5 && r < 1.0;                     // ring 0.57-0.73, dates ~0.84
  }

  // Rotation shown = where the wheel sits for the current offset + how far we've turned.
  // index.html draws offset k at rotate(-(index of that day) * step); we add `turn` on top.
  function baseRot() {
    var sp = spinEl(); if (!sp) return 0;
    var m = /rotate\((-?[\d.]+)deg\)/.exec(sp.style.transform || '');
    return m ? parseFloat(m[1]) : 0;
  }
  // Every letter/date sits in <g transform="rotate(A x y)"> so it reads upright for the
  // wheel's resting angle. While turning we add -turn to each, so they stay upright.
  function grabLabels() {
    var sp = spinEl(), out = [];
    if (!sp) return out;
    var gs = sp.querySelectorAll('g[transform]');
    for (var i = 0; i < gs.length; i++) {
      var m = /rotate\((-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\)/.exec(gs[i].getAttribute('transform'));
      if (m) out.push({ el: gs[i], a: parseFloat(m[1]), x: m[2], y: m[3] });
    }
    return out;
  }
  function show(turn) {
    var sp = spinEl(); if (!sp) return;
    sp.style.transition = 'none';
    sp.style.transform = 'rotate(' + (drag.rot0 + turn).toFixed(2) + 'deg)';
    for (var i = 0; i < drag.labels.length; i++) {
      var L = drag.labels[i];
      L.el.setAttribute('transform', 'rotate(' + (L.a - turn).toFixed(2) + ' ' + L.x + ' ' + L.y + ')');
    }
    // Clockwise turn brings EARLIER days to the pointer, so the offset goes down.
    var k = clamp(drag.off0 - Math.round(turn / step()));
    if (k !== drag.shown) { drag.shown = k; api.preview(k); }
  }
  function clamp(k) { return Math.max(MIN_OFF, Math.min(MAX_OFF, k)); }

  // Limit the turn so the offset can't go past the ends
  function limitTurn(turn) {
    var s = step();
    var minTurn = (drag.off0 - MAX_OFF) * s, maxTurn = (drag.off0 - MIN_OFF) * s;
    return Math.max(minTurn, Math.min(maxTurn, turn));
  }

  svg.addEventListener('pointerdown', function (e) {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (!onRing(e.clientX, e.clientY)) return;
    cancelAnimationFrame(anim);
    if (drag && drag.settling) finish(drag.turn);           // grabbed it mid-spin: settle first
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, a: angleAt(e.clientX, e.clientY),
             turn: 0, moved: false, rot0: baseRot(), off0: api.offset(), shown: api.offset(), labels: grabLabels(),
             samples: [{ t: e.timeStamp, turn: 0 }] };
  });

  svg.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id || drag.settling) return;
    if (!drag.moved) {
      if (Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) < TAP_SLOP) return;
      drag.moved = true;
      try { svg.setPointerCapture(e.pointerId); } catch (err) {}
    }
    var a = angleAt(e.clientX, e.clientY), d = a - drag.a;
    if (d > 180) d -= 360; else if (d < -180) d += 360;     // crossing the ±180° seam
    drag.a = a;
    drag.turn = limitTurn(drag.turn + d);
    drag.samples.push({ t: e.timeStamp, turn: drag.turn });
    if (drag.samples.length > 6) drag.samples.shift();
    show(drag.turn);
  });

  function release(e) {
    if (!drag || e.pointerId !== drag.id || drag.settling) return;
    if (!drag.moved) { drag = null; return; }               // plain tap: let the click through
    swallowClick = true;
    // Speed over the last ~100 ms of movement (deg per ms)
    var s = drag.samples, last = s[s.length - 1], first = s[0];
    for (var i = s.length - 1; i >= 0; i--) { if (last.t - s[i].t > 100) break; first = s[i]; }
    var dt = Math.max(1, last.t - first.t), v = (last.turn - first.turn) / dt;
    if (e.type === 'pointercancel') v = 0;                  // gesture cancelled by the phone
    v = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, v));       // tame wild flicks
    momentum(v);
  }
  svg.addEventListener('pointerup', release);
  svg.addEventListener('pointercancel', release);

  // A drag ends with a click event on the segment under the finger — eat it.
  svg.addEventListener('click', function (e) {
    if (swallowClick) { swallowClick = false; e.stopPropagation(); e.preventDefault(); }
  }, true);

  /* ---- 3. Fidget momentum, then click onto the nearest day ----------------- */
  function momentum(v) {
    drag.settling = true;
    var prev = performance.now();
    function frame(now) {
      var dt = Math.min(50, now - prev); prev = now;
      if (Math.abs(v) > STOP_SPEED) {
        var t = limitTurn(drag.turn + v * dt);
        if (t === drag.turn) v = 0;                         // hit the 2-year / 1-year end
        drag.turn = t; v *= Math.pow(FRICTION, dt / 16);
        show(drag.turn);
        anim = requestAnimationFrame(frame);
      } else snap();
    }
    anim = requestAnimationFrame(frame);
  }

  function snap() {
    var s = step(), target = Math.round(drag.turn / s) * s, from = drag.turn, t0 = performance.now();
    function frame(now) {
      var p = Math.min(1, (now - t0) / 160), e = 1 - Math.pow(1 - p, 3);   // ease-out
      drag.turn = from + (target - from) * e;
      show(drag.turn);
      if (p < 1) anim = requestAnimationFrame(frame); else finish(target);
    }
    anim = requestAnimationFrame(frame);
  }

  // Redraw the ring for the new day at the pointer (same picture, new date numbers)
  function finish(turn) {
    var k = clamp(drag.off0 - Math.round(turn / step()));
    drag = null;
    api.setOffset(k);
    paintBar();
  }
})();
