/* ============================================================================
   growth.js — The Ultimate Shift Engine: FOUNDING CREW + SEND TO A MATE
   ----------------------------------------------------------------------------
   WHAT:  Two growth features, bolted on like the other add-ons (one
          <script> tag in index.html, nothing inside index.html changes):
            1. FOUNDING CREW — phones that ALREADY had the app set up before
               this file shipped (Gavin's original roll-out) are stamped
               Founding Crew, free for life, with a gold badge under the
               header. Brand-new phones are stamped founder:false (they'll
               be asked to pay once the paywall is switched on).
            2. SEND TO A MATE — a button beside it that opens the iPhone
               share sheet (Messages, Messenger, WhatsApp…) with the app link
               and a short pitch. Falls back to copying the link.
   WHY:   Gavin's call (3 Dec 2026): "paid from start" for new users, free
          for the people he already rolled it out to.
   HOW IT KNOWS WHO'S EXISTING: on the first run, an existing user's phone
          already holds the main settings key ('ultimate-shift-engine.v1').
          A new phone doesn't (main settings only save after the first tap).
          FOUNDER_CUTOFF is a safety net: an existing user who doesn't open
          the app until after that date isn't auto-stamped (Gavin can give
          them a free unlock code instead).
   WHERE: Its own slim row directly under the header (not inside it) so the
          "The Ultimate / Shift Engine" title never gets squeezed or wraps,
          even on a 320px iPhone SE.
   DATA:  Uses its OWN localStorage key (FKEY) so the main settings snapshot
          ('ultimate-shift-engine.v1') keeps exactly the same shape.
          NOTE: the in-app "Clear everything" only removes the main key, so a
          Founder stamp deliberately SURVIVES a reset. Clearing Safari's
          website data does remove it.
   SAFE:  Does nothing when a mate opens someone's shared roster link (#r=…):
          the app marks that with body.viewmode, which this checks.
   ============================================================================ */
(function () {
  'use strict';

  /* ---------- run once only (stops duplicate buttons if loaded twice) ---------- */
  if (window.__seGrowth) return;
  window.__seGrowth = true;

  /* ---------- SETTINGS (the only lines you'd normally change) ---------- */
  var FOUNDER_CUTOFF = '2027-01-31';          // last day an EXISTING phone can be auto-stamped (YYYY-MM-DD)
  var MAIN_KEY = 'ultimate-shift-engine.v1';  // the app's own settings key (read only, never written here)
  var APP_URL = 'https://gjd1281.github.io/shift-engine/';
  var FKEY = 'ultimate-shift-engine.founder'; // separate key, see DATA note above

  /* ---------- helpers ---------- */
  function todayISO() {
    var d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  // Wrapped in try: Safari private mode and some in-app browsers block storage.
  function getStamp() { try { return JSON.parse(localStorage.getItem(FKEY) || 'null'); } catch (e) { return null; } }
  function setStamp(v) {
    try { localStorage.setItem(FKEY, JSON.stringify(v)); return localStorage.getItem(FKEY) !== null; }
    catch (e) { return false; }
  }
  // "2026-12-03" -> "3 Dec 2026"; returns '' for anything malformed instead of throwing.
  function nice(iso) {
    if (typeof iso !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '';
    var p = iso.split('-').map(Number);
    return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  /* ---------- skip shared-roster view mode ----------
     index.html's tryViewMode() adds body.viewmode and strips the #r= hash
     before this file runs, so the class is the reliable signal. */
  if (document.body.classList.contains('viewmode')) return;

  /* ---------- 1. FOUNDING CREW stamp ----------
     ISO dates compare correctly as plain strings, so no Date maths needed.
     The badge only shows if the stamp actually SAVED, so a phone with
     storage blocked is never promised something it won't remember. */
  function hadSettings() { try { return localStorage.getItem(MAIN_KEY) !== null; } catch (e) { return false; } }
  var stamp = getStamp();
  if (!stamp) {
    // First run of growth.js on this phone: decide once, then never again.
    var existing = hadSettings() && todayISO() <= FOUNDER_CUTOFF;
    var fresh = { founder: existing, since: todayISO() };
    if (setStamp(fresh)) stamp = fresh;
  }
  var isFounder = !!(stamp && stamp.founder === true);

  /* ---------- styles (gr- prefix; font set longhand because 'inherit'
     isn't allowed inside the font shorthand) ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.gr-wrap{display:flex;justify-content:flex-end;align-items:center;gap:8px;margin:-4px 0 12px}' +
    '.gr-badge,.gr-share{font-family:inherit;font-size:12px;line-height:1;border-radius:999px;cursor:pointer;white-space:nowrap}' +
    '.gr-badge{font-weight:700;letter-spacing:.3px;padding:7px 10px;border:0;' +
      'background:linear-gradient(96deg,#f5c542,#e0a526);color:#1a1405}' +
    '.gr-share{font-weight:600;padding:7px 12px;' +
      'background:var(--surface-2,#222);color:var(--text,#fff);border:1px solid var(--line,#444)}' +
    '.gr-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;max-width:88vw;' +
      'background:#111;color:#fff;padding:12px 16px;border-radius:12px;font-size:14px;line-height:1.4;' +
      'box-shadow:0 8px 24px rgba(0,0,0,.4);text-align:center}';
  document.head.appendChild(css);

  /* ---------- toast (one at a time: a new one replaces the old) ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg, ms) {
    if (toastEl) toastEl.remove();
    clearTimeout(toastTimer);
    toastEl = document.createElement('div');
    toastEl.className = 'gr-toast'; toastEl.textContent = msg;
    document.body.appendChild(toastEl);
    toastTimer = setTimeout(function () { if (toastEl) { toastEl.remove(); toastEl = null; } }, ms || 3200);
  }

  /* ---------- the row, placed right after the existing <header> ---------- */
  var header = document.querySelector('header');
  if (!header || !header.parentNode) return;   // layout not found: fail quietly
  var wrap = document.createElement('div');
  wrap.className = 'gr-wrap';

  if (isFounder) {
    var badge = document.createElement('button');
    badge.className = 'gr-badge'; badge.type = 'button';
    badge.textContent = '★ Founding Crew';
    badge.addEventListener('click', function () {
      var since = nice(stamp.since);
      toast('You\'re Founding Crew' + (since ? ' (since ' + since + ')' : '') +
        '. Thanks for being one of the first. It\'s free for life on this phone.', 5000);
    });
    wrap.appendChild(badge);
  }

  /* ---------- 2. SEND TO A MATE ----------
     navigator.share must run inside the tap itself (iOS drops it otherwise),
     so it's the first thing the click handler does, with no awaits before it. */
  var share = document.createElement('button');
  share.className = 'gr-share'; share.type = 'button';
  share.textContent = 'Send to a mate';
  var url = APP_URL + '?ref=mate';
  var text = 'Shift Engine: roster wheel, pay check and ticket wallet for shift workers, built by a Bowen Basin operator. ' +
    'Open it and add it to your home screen: ';
  share.addEventListener('click', function () {
    if (navigator.share) {
      navigator.share({ title: 'The Ultimate Shift Engine', text: text, url: url }).catch(function () { /* user cancelled */ });
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(text + url).then(
        function () { toast('Link copied. Paste it to your mates.'); },
        function () { toast(url, 6000); });
    } else {
      toast(url, 6000);
    }
  });
  wrap.appendChild(share);

  header.parentNode.insertBefore(wrap, header.nextSibling);
})();
