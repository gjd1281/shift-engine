/* ============================================================================
   paywall.js — The Ultimate Shift Engine: FREE TRIAL → PAID UNLOCK
   ----------------------------------------------------------------------------
   WHAT:  New users get the whole app free for TRIAL_DAYS (one full 28-day
          roster cycle — "a taste"), with a small countdown strip. After
          that, a full-screen card asks them to buy, and they type the unlock
          code from their receipt to carry on. Founding Crew (stamped by
          growth.js) never see any of this.
   WHY:   Gavin's call (3 Dec 2026): paid app for new users, give people a
          taste first, free for life for his original roll-out.
   EARLY BUYERS (19 Dec 2026): the trial strip has an "Already bought? Enter
          code" link, so people who pay DURING the trial can unlock right away
          (before this, the code box only showed once the trial was over).
   NEW LOOK (23 Dec 2026, Gavin: "Incorporate trial period to new setup"):
          the trial is now a proper card under the tyre: days left, the last free
          day, and 28 wheel nuts that go dark one a day. It turns gold for the last
          7 days and says what happens next, so nobody is surprised by the lock.
          Trial LENGTH, PRICE and who is free did not change, and anyone already
          part-way through keeps the days they have left.
          window.seTrial tells hometools.js (setup), talk.js (Ask Dusty) where the
          person is up to: { state, left, last } (state: trial, over, paid, founder).
   DORMANT UNTIL SET UP: does NOTHING while BUY_URL is empty. Switch on by
          filling BUY_URL (the Gumroad product link) and CODE_HASHES.
   CODES: Only SHA-256 hashes of unlock codes live here (this repo is public),
          so reading the code doesn't reveal a working code. Codes are
          compared trimmed + UPPER-CASE. To add a code: sha256 of the
          upper-case code, lower-case hex, into CODE_HASHES.
   DEPENDS ON: growth.js (loaded first) for the stamp in FKEY:
          { founder: true|false, since: 'YYYY-MM-DD' }. 'since' = trial start.
   FAIL-SAFE: storage blocked / no stamp / no crypto → never locks anyone out.
   ============================================================================ */
(function () {
  'use strict';
  if (window.__sePaywall) return;           // run once only
  window.__sePaywall = true;

  /* ---------- SETTINGS ---------- */
  var BUY_URL = 'https://976280580532.gumroad.com/l/shiftengine';  // Gumroad product (empty = paywall OFF)
  var PRICE_TEXT = 'A$9.99, one-off';        // shown on the buttons; match the Gumroad price
  var TRIAL_DAYS = 28;                       // one full roster cycle
  var CODE_HASHES = [                       // sha256 hex of each valid UPPER-CASE unlock code
    '3f9ffe606af22cc07884fea0dc015e1d8abefd5c56f9d82f8a8cd6f79c62235a', // code #1, on the Gumroad receipt (3 Dec 2026)
    // Code #2 = FREE code for Gavin's crew (20 Dec 2026). Kept separate from the paying
    // customers' code so it can be switched off alone: delete this line (and the comma
    // above), then bump the versions. Phones already unlocked stay unlocked.
    '7a0d0a181e744cd665601b393c1fab7e8a06909ae89a53db0878ba255d7ebfad',
    // Code #3 = one-off FREE code for one mate (21 Dec 2026). The app can't count uses, so
    // once his phone is unlocked delete this line (and the comma above) and bump the versions.
    // That kills the code for anyone else; his phone stays unlocked.
    '67449975c86dc17e314622c995c55e5083d6ae03f52b148df3cb56bd6f138cfd'
  ];
  var FKEY = 'ultimate-shift-engine.founder';
  var PKEY = 'ultimate-shift-engine.pro';    // set to {pro:true,at:'YYYY-MM-DD'} once unlocked

  if (!BUY_URL) return;                                         // dormant
  var viewing = document.body.classList.contains('viewmode');   // looking at a roster someone shared

  /* ---------- helpers ---------- */
  function read(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  // whole days between two YYYY-MM-DD dates (local, DST-safe via Math.round)
  function daysBetween(a, b) {
    var p = a.split('-').map(Number), q = b.split('-').map(Number);
    return Math.round((new Date(q[0], q[1] - 1, q[2]) - new Date(p[0], p[1] - 1, p[2])) / 86400000);
  }
  function sha256Hex(str) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(str)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
    });
  }

  /* ---------- who gets what ---------- */
  var stamp = read(FKEY);
  if (!stamp || stamp.founder === true) { if (stamp) window.seTrial = { state: 'founder' }; return; }   // founder, or unknown (fail-safe)
  if ((read(PKEY) || {}).pro === true) { window.seTrial = { state: 'paid' }; return; }                  // already paid
  if (typeof stamp.since !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(stamp.since)) return;
  var used = daysBetween(stamp.since, todayISO());
  var left = TRIAL_DAYS - used;                                 // counts today: 28 on the first day, 1 on the last
  // Last free day = start + 27. new Date(y,m,d+n), never +n*24h: daylight saving makes some days 23 hours
  var s0 = stamp.since.split('-').map(Number), last = new Date(s0[0], s0[1] - 1, s0[2] + TRIAL_DAYS - 1);
  var lastText = last.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/,/g, '');
  var PRICE = PRICE_TEXT.split(',')[0];
  window.seTrial = { state: left > 0 ? 'trial' : 'over', left: left, last: lastText, price: PRICE };

  /* ---------- styles (pw- prefix, theme variables with fallbacks) ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.pw-strip{display:flex;justify-content:space-between;align-items:center;gap:10px;margin:0 0 12px;padding:9px 12px;' +
      'border-radius:12px;background:var(--surface-2,#1d1a28);border:1px solid var(--line,#333);font-size:13px}' +
    '.pw-strip b{color:var(--text,#fff)}' +
    // 23 Dec 2026: code link tucked under the countdown, so the strip is one row and the wheel sits higher
    '.pw-strip{flex-wrap:wrap;padding:6px 12px}.pw-left{display:flex;flex-direction:column}.pw-more{width:100%;min-width:0}.pw-more .pw-row{margin-top:2px}' +
    '.pw-link{min-height:32px;font-size:13px!important;padding:0;border:0;background:none;font:inherit;text-align:left;' +
      'color:var(--muted,#aaa);text-decoration:underline;cursor:pointer}' +
    '.pw-btn{font-family:inherit;font-size:13px;font-weight:700;border:0;border-radius:999px;padding:9px 14px;cursor:pointer;' +
      'background:linear-gradient(96deg,#f5c542,#e0a526);color:#1a1405;text-decoration:none;display:inline-block;white-space:nowrap}' +
    '.pw-over{position:fixed;inset:0;z-index:9998;background:rgba(8,6,14,.96);display:flex;align-items:center;justify-content:center;padding:22px}' +
    '.pw-card{max-width:380px;width:100%;background:var(--surface,#15121f);border:1px solid var(--line,#333);border-radius:18px;padding:24px;color:var(--text,#fff)}' +
    '.pw-card h2{margin:0 0 8px;font-size:22px;line-height:1.2}' +
    '.pw-card p{margin:0 0 16px;color:var(--muted,#aaa);font-size:14px;line-height:1.5}' +
    '.pw-card .pw-btn{width:100%;text-align:center;font-size:16px;padding:14px}' +
    '.pw-row{display:flex;gap:8px;margin-top:18px}' +
    '.pw-row input{flex:1;width:0;min-width:0;box-sizing:border-box;font:inherit;font-size:16px;padding:12px;border-radius:10px;border:1px solid var(--line,#444);' +
      'background:var(--surface-2,#1d1a28);color:var(--text,#fff);text-transform:uppercase}' +
    '.pw-row button{flex:none;font:inherit;font-weight:700;padding:0 14px;border-radius:10px;border:1px solid var(--line,#444);background:var(--surface-2,#1d1a28);color:var(--text,#fff)}' +
    '.pw-msg{min-height:20px;margin-top:10px;font-size:13px;color:#f08a8a}' +
    /* 23 Dec 2026: the trial card and the lock screen in the new look */
    '.pw-strip{padding:14px 16px;border-radius:14px;font-size:15px;line-height:1.35;color:var(--text,#fff)}.pw-strip.soon{border:2px solid #f5c542;padding:13px 15px}' +
    '.pw-left{flex:1 1 150px;min-width:0}.pw-left b{display:block;font-size:20px;line-height:1.2}.pw-left small{display:block;margin-top:3px;font-size:14px;color:var(--muted,#aaa)}' +
    '.pw-strip .pw-btn{padding:13px 16px;font-size:15px}.pw-nuts{display:flex;gap:2px;width:100%}.pw-nuts i{flex:1 1 0;max-width:15px;aspect-ratio:1;background:var(--line,#444);clip-path:polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%)}.pw-nuts i.on{background:#f5c542}' +
    '.pw-link{font-size:14px!important;min-height:40px}.pw-over{background:rgba(8,6,14,.72);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);overflow:auto}.pw-card{margin:auto;font-size:16px}.pw-over .pw-card h2{border:0;padding:0;font-size:27px!important;color:var(--text,#fff)!important}.pw-over .pw-card p{font-size:16px;color:var(--text,#fff)}' +
    '.pw-card ul{margin:0 0 18px;padding:0;list-style:none;font-size:15.5px;line-height:1.4}.pw-card li{padding:9px 0;border-top:1px solid var(--line,#333)}@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.pw-over{background:rgba(8,6,14,.96)}}';
  document.head.appendChild(css);

  /* ---------- unlock-code box (used on both the strip and the lock card) ---------- */
  function codeBox(onDone) {
    var wrap = document.createElement('div');
    wrap.innerHTML = '<div class="pw-row"><input placeholder="Unlock code" autocomplete="off" autocapitalize="characters" aria-label="Unlock code">' +
      '<button type="button">Unlock</button></div><div class="pw-msg" role="status"></div>';
    var input = wrap.querySelector('input'), btn = wrap.querySelector('button'), msg = wrap.querySelector('.pw-msg');
    function tryCode() {
      var code = input.value.trim().toUpperCase();
      if (!code) { msg.textContent = 'Type the code from your receipt.'; return; }
      if (!window.crypto || !crypto.subtle) { msg.textContent = 'This browser can\'t check codes. Open the app in Safari.'; return; }
      sha256Hex(code).then(function (h) {
        if (CODE_HASHES.indexOf(h) === -1) { msg.textContent = 'That code didn\'t match. Check it and try again.'; return; }
        write(PKEY, { pro: true, at: todayISO() }); window.seTrial = { state: 'paid' };   // Ask Dusty reads this
        onDone();
      });
    }
    btn.addEventListener('click', tryCode);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') tryCode(); });
    return wrap;
  }

  /* ---------- during the trial: the countdown card (worlds.js puts it straight under the tyre) ---------- */
  function showStrip() {
    var strip = document.createElement('div');
    var soon = left <= 7, nuts = '';
    for (var i = 0; i < TRIAL_DAYS; i++) nuts += '<i' + (i < left ? ' class="on"' : '') + '></i>';   // one wheel nut per day left
    strip.className = 'pw-strip' + (soon ? ' soon' : '');
    strip.innerHTML = '<div class="pw-left"><span>Free trial <b>' + (left === 1 ? 'Last day' : left + ' days left') + '</b></span><small>' +
      (soon ? 'Free to the end of ' + lastText + '. After that it\u2019s ' + PRICE + ', once, to keep it.' : 'Everything\u2019s unlocked to the end of ' + lastText + '.') + '</small></div>';
    var buy = document.createElement('a');
    buy.className = 'pw-btn'; buy.href = BUY_URL; buy.target = '_blank'; buy.rel = 'noopener';
    buy.textContent = 'Keep it for ' + PRICE;
    strip.appendChild(buy);
    var row = document.createElement('div'); row.className = 'pw-nuts'; row.setAttribute('aria-hidden', 'true'); row.innerHTML = nuts; strip.appendChild(row);

    // Already paid? Tap to open the code box inside the strip. Class is pw-link, NOT
    // pw-btn, because stats.js counts every .pw-btn tap as a "buy" tap.
    var link = document.createElement('button'), more = document.createElement('div');
    link.type = 'button'; link.className = 'pw-link';
    link.textContent = 'Already bought? Enter code';
    link.setAttribute('aria-expanded', 'false');
    more.className = 'pw-more'; more.hidden = true;
    more.appendChild(codeBox(function () {                      // right code: say thanks, then clear the strip
      strip.innerHTML = '<span role="status"><b>Unlocked for good.</b> Thanks for buying Shift Engine.</span>';
      setTimeout(function () { strip.remove(); }, 5000);
    }));
    link.addEventListener('click', function () {
      more.hidden = !more.hidden;
      link.setAttribute('aria-expanded', String(!more.hidden));
      if (!more.hidden) more.querySelector('input').focus();
    });
    strip.appendChild(link); strip.appendChild(more);
    var after = document.querySelector('.gr-wrap') || document.querySelector('header');
    if (after && after.parentNode) after.parentNode.insertBefore(strip, after.nextSibling);
  }

  /* ---------- after the trial: full-screen lock card ---------- */
  function showLock() {
    var over = document.createElement('div');
    over.className = 'pw-over';
    over.setAttribute('role', 'dialog'); over.setAttribute('aria-modal', 'true');
    over.innerHTML = '<div class="pw-card">' +
      '<h2>That\u2019s your 28 days</h2>' +
      '<p>Hope Shift Engine earned its spot on your home screen. Pay once and it\u2019s yours for good. No subscription.</p>' +
      '<ul><li>Your roster, pay, tickets and docs are still here, right where you left them</li><li>Every mode, the poster maker and Ask Dusty</li><li>Workouts and meal plan, music and the crib games</li></ul>' +
      '<a class="pw-btn" target="_blank" rel="noopener"></a>' +
      '<p style="margin:14px 0 0">Bought it? Your unlock code is on your receipt.</p></div>';
    var buy = over.querySelector('.pw-btn');
    buy.href = BUY_URL; buy.textContent = 'Keep it for ' + PRICE + ', once';
    // Nothing behind the card can be tapped, tabbed to or read out while it's up. Pages added
    // later (the help lines) still work, because they aren't in this list.
    var behind = Array.prototype.filter.call(document.body.children, function (e) { return !/^(SCRIPT|STYLE)$/.test(e.tagName); });
    var page = document.querySelector('.wrap'); if (page) page.style.visibility = 'hidden';   // blurred words could still be read, so only the painted scene shows
    function open() { if (page) page.style.visibility = ''; behind.forEach(function (e) { e.inert = false; }); document.documentElement.style.overflow = ''; over.remove(); }
    behind.forEach(function (e) { e.inert = true; }); document.documentElement.style.overflow = 'hidden';
    over.querySelector('.pw-card').appendChild(codeBox(open));
    if (window.seMates && window.seMates.link) over.querySelector('.pw-card').appendChild(window.seMates.link());   // the lock must never cut anyone off from the help lines
    document.body.appendChild(over);
  }

  // A shared roster opens for anyone, trial over or not: a partner may only ever want that. But once
  // the trial's over it's just the roster, and "Make this roster mine" brings the lock back
  // (index.html calls seRecheck). Before 23 Dec 2026 any shared link got round the lock.
  if (viewing) {
    window.seRecheck = function () { if ((read(PKEY) || {}).pro !== true) { document.body.classList.remove('se-over'); if (left > 0) showStrip(); else showLock(); } };
    if (left <= 0) { document.body.classList.add('se-over'); css.textContent += 'body.se-over nav#mainNav,body.se-over .wd-talk,body.se-over .tk-classic,body.se-over .wd-poster{display:none!important}'; }
  } else if (left > 0) showStrip(); else showLock();
})();
