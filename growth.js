/* ============================================================================
   growth.js — The Ultimate Shift Engine: FOUNDING CREW + SEND TO A MATE
   ----------------------------------------------------------------------------
   WHAT:  Two growth features, bolted on like the other add-ons (one
          <script> tag in index.html, nothing inside index.html changes):
            1. FOUNDING CREW — anyone using the app on or before FOUNDER_CUTOFF
               is stamped a Founding Crew member on this phone, free for life.
               A small gold "★ Founding Crew" badge shows under the header.
            2. SEND TO A MATE — a button beside it that opens the iPhone
               share sheet (Messages, Messenger, WhatsApp…) with the app link
               and a short pitch. Falls back to copying the link.
   WHY:   Gavin's plan (3 Dec 2026): keep the app free for everyone already on
          it, grow it crew-to-crew, and only charge new users for a Pro tier
          later. The cutoff turns "free for life" into a reason to share now.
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
  var FOUNDER_CUTOFF = '2027-01-31';          // last day to join free for life (YYYY-MM-DD)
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
  var stamp = getStamp();
  if (!stamp && todayISO() <= FOUNDER_CUTOFF) {
    var fresh = { founder: true, since: todayISO() };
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
        '. Free for life on this phone. Mates who join by ' + nice(FOUNDER_CUTOFF) + ' get the same.', 5000);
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
  var text = 'Shift Engine: free roster wheel, pay check and ticket wallet built by an operator for shift workers. ' +
    (todayISO() <= FOUNDER_CUTOFF ? 'Free for life if you\'re on it by ' + nice(FOUNDER_CUTOFF) + '. ' : '') +
    'Add it to your home screen: ';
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
