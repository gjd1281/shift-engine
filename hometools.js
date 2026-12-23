/* ============================================================================
   hometools.js — "Am I home?" + "Make this roster mine"   (23 Dec 2026)
   ----------------------------------------------------------------------------
   WHY: Gavin, 23 Dec 2026: "make it better".
     1. AM I HOME?  The launch page promises "Know if you're home that weekend",
        but the app only answered that by spinning the wheel. Now: pick any date,
        get the answer, send it to someone. Also lists the next full weekends
        home. On a roster someone shared with you it asks "Are they home?".
     2. QUICK SETUP  A new phone opens on a SAMPLE roster that looked like the
        user's own, with the picker about three screens down. Now a slim bar
        above the wheel says it's a sample; one tap opens: pick your roster,
        then tap the square you're on today. No questions up front: the bar
        never covers the wheel and can be ignored.

   NEEDS: window.seRoster from index.html (presets, get, set, typeOn, install)
          and growth.js loaded first (its stamp says who is Founding Crew).
          index.html calls window.seHomeTools() at the end of every renderAll().
   STORES: 'ultimate-shift-engine.setup' = '1' once the roster is confirmed.
          Nothing is sent anywhere unless the user taps Send.
   GOTCHA: wheeldates.js puts a weekday on ANY element whose only text is a
          number 1-31, so nothing here is ever a bare number.
   ========================================================================== */
(function () {
  'use strict';
  var R = window.seRoster, ringbox = document.querySelector('.ringbox');
  if (!R || !ringbox) return;                          // roster tab not there: do nothing

  var FLAG = 'ultimate-shift-engine.setup', STAMP = 'ultimate-shift-engine.founder';
  var LAUNCH = 'https://gjd1281.github.io/shift-engine/get/?utm_source=app&utm_campaign=am-i-home';
  var WORD = { D: 'Day shift', N: 'Night shift', P: 'PJ day', O: 'Home', T: 'Travel day' };
  var LETTER = { D: 'D', N: 'N', P: 'PJ', O: '🏡', T: 'T' };
  var COLOUR = { D: 'var(--day)', N: 'var(--night)', P: 'var(--pj)', O: 'var(--home)', T: 'var(--travel)' };

  /* ---------- small helpers ---------- */
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  // new Date(y,m,d+n), never +n*24h: a daylight-saving day is 23 or 25 hours long
  function plus(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function nice(d, year) {
    var o = { weekday: 'short', day: 'numeric', month: 'short' }; if (year) o.year = 'numeric';
    return d.toLocaleDateString('en-AU', o).replace(/,/g, '');
  }
  function viewing() { return document.body.classList.contains('viewmode'); }
  // Leave from the Holidays card counts as off work. Public holidays and swaps don't: you may still be on.
  function onLeave(d) {
    if (viewing()) return false;                       // that's this phone's leave, not theirs
    // Check every record: isHoliday() keeps one per day, so Christmas Day inside annual leave hid the leave
    var day = iso(d);
    return !!window.SEHolidays && window.SEHolidays.getAll().some(function (h) {
      return ['annual', 'rdo', 'lsl', 'unpaid'].indexOf(h.type) > -1 && h.start <= day && day <= (h.end || h.start);
    });
  }
  function isHome(d) { return R.typeOn(d) === 'O' || onLeave(d); }

  /* ---------- styles (ht- prefix, theme colours) ---------- */
  document.head.appendChild(el('style', '', [
    '.ht-bar,.ht-card{background:var(--surface-2);border:1px solid var(--line);border-radius:14px;color:var(--text)}',
    '.ht-bar{margin:12px 0 0;padding:10px 12px;border-color:var(--day)}',
    '.ht-top{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:14px;line-height:1.3}',
    '.ht-btn{font:700 14px/1.2 inherit;font-family:inherit;min-height:44px;padding:0 16px;border:0;border-radius:999px;cursor:pointer;white-space:nowrap;',
      'background:linear-gradient(96deg,var(--day),var(--day2));color:var(--ink)}',
    '.ht-btn.alt{background:none;border:1px solid var(--line);color:var(--text)}',
    '.ht-step{margin:14px 0 8px;font-size:15px;font-weight:700}',
    '.ht-chips{display:flex;flex-wrap:wrap;gap:8px}',
    '.ht-chips button{min-height:44px;padding:0 14px;border-radius:999px;border:1px solid var(--line);background:var(--surface);color:var(--text);font-family:inherit;font-size:14px;cursor:pointer}',
    '.ht-chips button[aria-pressed=true]{background:var(--day);border-color:var(--day);color:var(--ink);font-weight:700}',
    '.ht-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}',
    '.ht-grid button{min-height:44px;padding:0;border-radius:8px;border:2px solid var(--c);background:var(--surface);color:var(--c);font-family:inherit;font-size:16px;font-weight:700;cursor:pointer}',
    '.ht-grid button[aria-pressed=true]{background:var(--c);color:var(--ink);outline:3px solid var(--text);outline-offset:1px}',
    '.ht-note{margin:10px 0 0;font-size:14px;line-height:1.45;color:var(--muted)}.ht-note b{color:var(--text)}',
    '.ht-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}',
    '.ht-card{margin:18px 0 0;padding:16px}',
    '.ht-card h3{margin:0;font-size:18px;font-weight:700}',
    '.ht-pick{display:flex;align-items:center;justify-content:space-between;gap:10px}',
    '.ht-pick input{min-height:44px;width:auto;font-size:16px;color-scheme:dark}',
    '.ht-ans{margin:14px 0 0;font-size:22px;line-height:1.25;font-weight:700}',
    '.ht-list{margin:14px 0 0;padding:12px 0 0;border-top:1px solid var(--line);font-size:14px;line-height:1.6;color:var(--muted)}',
    '.ht-list b{display:block;color:var(--text)}',
    'body[data-ht-light] .ht-pick input{color-scheme:light}'
  ].join('')));

  /* ==========================================================================
     1. AM I HOME?
     ========================================================================== */
  var card = el('div', 'ht-card',
    '<div class="ht-pick"><h3 id="htTitle"></h3><input type="date" id="htDate" aria-label="Pick a date"></div>' +
    '<p class="ht-ans" id="htAns" role="status"></p><p class="ht-note" id="htMore" style="margin-top:4px"></p>' +
    '<div class="ht-row"><button type="button" class="ht-btn alt" id="htSend">Send the answer</button></div>' +
    '<div class="ht-list" id="htList"></div>');
  // Sits under the wheel and its "Spin the wheel" line, above Weather
  var spinBar = ringbox.nextElementSibling;
  ringbox.parentNode.insertBefore(card, spinBar && !spinBar.classList.contains('legend') ? spinBar.nextSibling : ringbox.nextSibling);
  var dateIn = card.querySelector('#htDate');
  (function () { var t = today(); dateIn.value = iso(plus(t, (6 - t.getDay() + 7) % 7 || 7)); })();   // start on the coming Saturday
  dateIn.addEventListener('input', renderHome);

  function picked() {
    var p = dateIn.value.split('-').map(Number);
    return p.length === 3 && p[0] > 2000 ? new Date(p[0], p[1] - 1, p[2]) : null;    // cleared or half-typed date
  }
  // Plain answer for a day. "who" is I (your own roster) or they (one shared with you).
  function answer(d) {
    var they = viewing(), type = R.typeOn(d);
    if (onLeave(d) && type !== 'O') return { good: true, line: 'Yes. On leave 🌴', text: "I'm on leave " + nice(d, true) };
    if (type === 'O') return { good: true, line: 'Yes. ' + (they ? "They're home 🏡" : "You're home 🏡"), text: "I'm home " + nice(d, true) + ' 🏡' };
    if (type === 'T') return { good: false, line: 'Travel day. Part of it, anyway.', text: "I'm travelling " + nice(d, true) };
    if (type === 'P') return { good: false, line: 'PJ day. Off, but still in the block.', text: "I've got a PJ day " + nice(d, true) };
    return { good: false, line: 'No. ' + WORD[type] + '.', text: "I'm on " + (type === 'D' ? 'days' : 'nights') + ' ' + nice(d, true) };
  }

  function renderHome() {
    var they = viewing(), d = picked(), ans = card.querySelector('#htAns'), more = card.querySelector('#htMore'), send = card.querySelector('#htSend');
    card.querySelector('#htTitle').textContent = they ? 'Are they home?' : 'Am I home?';
    send.parentNode.style.display = they || !d ? 'none' : '';
    if (!d) { ans.textContent = 'Pick a date.'; ans.style.color = ''; more.textContent = ''; }
    else {
      var a = answer(d);
      ans.textContent = a.line; ans.style.color = a.good ? 'var(--home)' : 'var(--text)';
      more.textContent = nice(d, true);
      if (!a.good) {                                   // not home: say when the next home day is
        for (var k = 1; k < 120; k++) if (isHome(plus(d, k))) { more.textContent += '. Next day home: ' + nice(plus(d, k)) + '.'; break; }
      }
    }
    // Next 4 weekends with BOTH days home, looking up to a year ahead
    var t = today(), sat = plus(t, (6 - t.getDay() + 7) % 7), out = [];
    for (var w = 0; w < 52 && out.length < 4; w++) {
      var s = plus(sat, w * 7);
      if (isHome(s) && isHome(plus(s, 1))) out.push(nice(s) + ' and ' + nice(plus(s, 1)));
    }
    card.querySelector('#htList').innerHTML = '<b>Next full weekends home</b>' + (out.length ? out.join('<br>') : 'None in the next year on this roster.');
  }

  // Share sheet must open straight from the tap (iOS drops it otherwise)
  card.querySelector('#htSend').addEventListener('click', function () {
    var d = picked(), btn = this; if (!d) return;
    var msg = answer(d).text + '. Worked out with Shift Engine:';
    function say(t) { btn.textContent = t; setTimeout(function () { btn.textContent = 'Send the answer'; }, 2500); }
    if (navigator.share) navigator.share({ text: msg, url: LAUNCH }).catch(function () { /* cancelled */ });
    else if (navigator.clipboard) navigator.clipboard.writeText(msg + ' ' + LAUNCH).then(function () { say('Copied'); }, function () { say("Couldn't copy"); });
  });

  /* ==========================================================================
     2. QUICK SETUP
     Still on the sample = never confirmed, not Founding Crew, sample pattern
     untouched, and Day 1 still equal to the "Started casual" date: the app fills
     both with the same day on a new phone, so they only differ once someone sets one.
     ========================================================================== */
  function onSample() {
    if (viewing() || read(FLAG)) return false;
    var s; try { s = JSON.parse(read(STAMP) || 'null'); } catch (e) { s = null; }
    var g = R.get();
    return !!s && !s.founder && g.pattern === R.presets[0].p && g.anchor === document.getElementById('startDate').value;
  }
  function confirmed() { try { localStorage.setItem(FLAG, '1'); } catch (e) { /* storage blocked */ } }

  var bar = null, choice = -1, spot = -1;
  function buildBar() {
    var T = window.seTrial || {}, free = T.state === 'trial' && T.left === 28 ? '<br>Everything\u2019s free for 28 days. No card needed.' : '';   // paywall.js loads first
    bar = el('div', 'ht-bar', '<div class="ht-top"><span><b>This is a sample roster.</b><br>Pick yours, then tap today.' + free + '</span>' +
      '<button type="button" class="ht-btn" id="htOpen">Set mine</button></div><div id="htBody" hidden></div>');
    ringbox.parentNode.insertBefore(bar, ringbox);
    bar.querySelector('#htOpen').addEventListener('click', function () {
      bar.querySelector('.ht-top').hidden = true; bar.querySelector('.ht-top').style.display = 'none';
      bar.querySelector('#htBody').hidden = false; drawSetup();
    });
  }
  // "2nd of 3 night shifts" style position, so the right square is easy to check
  function runInfo(p, i) {
    var n = p.length, a = 0, b = 0;
    while (a < n - 1 && p[(i - a - 1 + n) % n] === p[i]) a++;
    while (b < n - 1 && p[(i + b + 1) % n] === p[i]) b++;
    return { at: a + 1, of: Math.min(n, a + b + 1), ahead: b + 1 };
  }
  function drawSetup() {
    var body = bar.querySelector('#htBody'); body.innerHTML = '';
    var head = body.appendChild(el('div', 'ht-pick', '<div class="ht-step" style="margin:0">1. Pick your roster</div>'));
    head.style.marginBottom = '8px';
    var close = head.appendChild(el('button', 'ht-btn alt')); close.type = 'button'; close.textContent = 'Close';
    close.addEventListener('click', function () { bar.remove(); bar = null; choice = spot = -1; refresh(); });
    var chips = body.appendChild(el('div', 'ht-chips'));
    R.presets.forEach(function (p, i) {
      var b = chips.appendChild(el('button')); b.type = 'button'; b.textContent = p.n; b.setAttribute('aria-pressed', i === choice);
      b.addEventListener('click', function () { choice = i; spot = -1; drawSetup(); });
    });
    var other = chips.appendChild(el('button')); other.type = 'button'; other.textContent = "Mine's different";
    other.addEventListener('click', function () {        // the full tap-to-edit builder further down the page
      confirmed(); bar.remove(); bar = null;
      document.getElementById('patternSec').scrollIntoView({ behavior: 'smooth' });
    });
    if (choice < 0) return;

    var p = R.presets[choice].p;
    body.appendChild(el('div', 'ht-step', "2. Tap the square you're on today"));
    var grid = body.appendChild(el('div', 'ht-grid'));
    p.split('').forEach(function (t, i) {
      var b = grid.appendChild(el('button')); b.type = 'button'; b.textContent = LETTER[t]; b.style.setProperty('--c', COLOUR[t]);
      var r = runInfo(p, i);
      b.setAttribute('aria-label', WORD[t] + ', ' + r.at + ' of ' + r.of); b.setAttribute('aria-pressed', i === spot);
      b.addEventListener('click', function () { spot = i; drawSetup(); });
    });
    body.appendChild(el('p', 'ht-note', 'It runs left to right, like a calendar. D is days, N is nights, T is travel.'));
    if (spot < 0) return;

    var run = runInfo(p, spot), next = plus(today(), run.ahead), nt = p[(spot + run.ahead) % p.length];
    body.appendChild(el('p', 'ht-note', '<b>Today: ' + WORD[p[spot]] + ', ' + run.at + ' of ' + run.of + '.</b><br>Next: ' + WORD[nt] + ' from ' + nice(next) + '.'));
    var row = body.appendChild(el('div', 'ht-row'));
    var yes = row.appendChild(el('button', 'ht-btn')); yes.type = 'button'; yes.id = 'htYes'; yes.textContent = "That's right";
    yes.addEventListener('click', function () {
      var back = document.querySelector('#wsBar button'); if (back) back.click();   // wheel spun away? bring it back to today
      confirmed(); R.set(choice, spot);                // nothing is saved until this tap
      if (bar) { bar.remove(); bar = null; } window.scrollTo(0, 0); welcome();
      var standalone = navigator.standalone || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
      if (!standalone) R.install();                      // already on the home screen? no need to nag
    });
    row.appendChild(el('span', 'ht-note', 'Not right? Tap another square.')).style.alignSelf = 'center';
  }

  // Roster's in: say once, plainly, how long it's free for. Only for people on the trial.
  function welcome() {
    var T = window.seTrial || {}; if (T.state !== 'trial') return;
    var w = el('div', 'ht-bar', '<div class="ht-top"><span><b>You\u2019re set.</b><br>Everything\u2019s free to the end of ' + T.last + '. Your roster stays on this phone.</span><button type="button" class="ht-btn">Got it</button></div>');
    w.querySelector('button').addEventListener('click', function () { w.remove(); }); var at = document.querySelector('.wd-head') || ringbox; at.parentNode.insertBefore(w, at);
  }

  /* ---------- keep both in step with the roster ---------- */
  // Finishing the full setup (Edit) also counts as setting your own roster
  var done = document.getElementById('sDone'); if (done) done.addEventListener('click', function () { confirmed(); setTimeout(refresh, 60); });   // and takes the "sample" bar away
  function refresh() {
    renderHome();
    var open = bar && !bar.querySelector('#htBody').hidden;
    if (!open) { if (onSample()) { if (!bar) buildBar(); } else if (bar) { bar.remove(); bar = null; } }
  }
  window.seHomeTools = refresh;
  window.seIsHome = isHome;                            // worlds.js: home or on leave
  // Leave added or removed in the Holidays sheet doesn't redraw the roster, so recheck after taps
  document.addEventListener('click', function () { setTimeout(renderHome, 120); });
  refresh();
})();
