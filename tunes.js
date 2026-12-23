/* ============================================================================
   tunes.js — "Music": one tap to your own music app   (23 Dec 2026)
   ----------------------------------------------------------------------------
   WHY:  Gavin, 23 Dec 2026: "Can we add links to music?" For the drive, the gym
         and getting to sleep after nights.
   WHAT: A page with a pick of music app (Spotify, Apple Music, YouTube Music,
         remembered) and a list of moods. Each one is a plain link that opens a
         search in that app. People can add links to their own playlists too.
   WHY SEARCH LINKS, not fixed playlists: playlists get renamed and taken down.
         A search keeps working. All three link styles were opened and showed
         results on 23 Dec 2026.
   NO COST, NO SIGN-UP HERE: people use the account they already have. Nothing
         plays inside Shift Engine and nothing is sent to it.
   SAFE: only https links to the music sites in OK_SITES are kept, so nobody can
         paste something nasty into a mate's phone.
   STORES (this phone only): 'ultimate-shift-engine.tunes' { app:'s', own:[{n,u}] }
   OPENS FROM: Roster tab, the Gym page (fit.js) and Ask Dusty (talk.js), all
         through window.seTunes.open().
   ========================================================================== */
(function () {
  'use strict';
  var KEY = 'ultimate-shift-engine.tunes', MAX_OWN = 12;
  var APPS = [
    ['s', 'Spotify', 'https://open.spotify.com/search/'],
    ['a', 'Apple Music', 'https://music.apple.com/au/search?term='],
    ['y', 'YouTube Music', 'https://music.youtube.com/search?q=']
  ];
  var MOODS = [['The drive', 'Long road, sing-alongs', 'aussie road trip'], ['Pub rock', 'Turn it up', 'aussie pub rock'], ['Gym', 'For session A or B', 'gym workout rock'], ['Country', 'Windows down', 'australian country'], ['Off to sleep', 'After night shift', 'deep sleep music']];
  var OK_SITES = ['open.spotify.com', 'spotify.link', 'music.apple.com', 'music.youtube.com', 'youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'soundcloud.com', 'on.soundcloud.com'];

  /* ---------- storage ---------- */
  function load() { var d; try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { d = {}; } return { app: APPS.some(function (a) { return a[0] === d.app; }) ? d.app : 's', own: (Array.isArray(d.own) ? d.own : []).filter(function (o) { return o && o.n && clean(o.u); }) }; }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } }
  // Share sheets often paste "Title https://link", so pick the link out of whatever was pasted
  function clean(text) { var m = String(text || '').match(/https:\/\/[^\s"'<>]+/i), u; if (!m) return ''; try { u = new URL(m[0]); } catch (e) { return ''; } return u.protocol === 'https:' && !u.username && OK_SITES.indexOf(u.hostname.toLowerCase()) > -1 ? u.href : ''; }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function btn(cls, text, tap) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', tap); return b; }

  /* ---------- looks (tn- prefix, theme colours so it suits every mode) ---------- */
  document.head.appendChild(el('style', '', [
    '.tn-o{position:fixed;inset:0;z-index:10040;overflow:auto;-webkit-overflow-scrolling:touch;background:var(--bg,#111);color:var(--text,#fff);font:500 16px/1.45 Archivo,-apple-system,system-ui,sans-serif}.tn-w{max-width:480px;margin:0 auto;padding:calc(16px + env(safe-area-inset-top)) 18px calc(32px + env(safe-area-inset-bottom))}',
    '.tn-h{display:flex;align-items:center;justify-content:space-between;gap:12px}.tn-o h2,.tn-o h3{all:unset;display:block;color:var(--text,#fff)}.tn-o .tn-h h2{font:800 27px/1.15 Archivo,system-ui,sans-serif!important}.tn-o h3{margin:24px 0 10px;font:800 19px/1.25 Archivo,system-ui,sans-serif}.tn-o button,.tn-o a,.tn-o input{font-family:inherit;touch-action:manipulation}',
    '.tn-b{min-height:48px;padding:0 18px;border:1px solid var(--line,#555);border-radius:12px;background:var(--surface-2,#222);color:var(--text,#fff);font-size:16px;font-weight:700}.tn-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;margin:18px 0 0;padding:4px;border-radius:14px;background:var(--surface,#1b1b1b);border:1px solid var(--line,#555)}.tn-seg button{min-height:50px;padding:4px;border:0;border-radius:11px;background:none;color:var(--muted,#bbb);font-size:15px;font-weight:700;line-height:1.15}.tn-seg button[aria-pressed=true]{background:var(--day,#ffb23e);color:var(--ink,#1a1206)}',
    '.tn-l{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:64px;margin:0 0 8px;padding:10px 16px;border-radius:14px;background:var(--surface-2,#222);border:1px solid var(--line,#555);color:var(--text,#fff);text-decoration:none}.tn-l b{display:block;font-size:18px;line-height:1.25;overflow-wrap:anywhere}.tn-l small{display:block;font-size:14.5px;color:var(--muted,#bbb)}.tn-l i{flex:none;font-style:normal;font-weight:700;color:var(--day,#ffb23e)}',
    '.tn-r{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin:0 0 8px}.tn-r .tn-l{margin:0}.tn-in{width:100%;min-height:50px;margin:0 0 8px;padding:0 14px;border:1px solid var(--line,#555);border-radius:12px;background:var(--surface,#1b1b1b);color:var(--text,#fff);font-size:16px}.tn-go{width:100%;border:0;background:var(--day,#ffb23e);color:var(--ink,#1a1206)}.tn-n{margin:10px 0 0;color:var(--muted,#bbb);font-size:14.5px}.tn-o :focus-visible{outline:3px solid var(--night,#4f8cff);outline-offset:2px}',
    'body.viewmode .tn-open{display:none}'   // looking at a mate's roster: keep the page about them
  ].join('')));

  /* ---------- the page ---------- */
  function open() {
    var old = document.querySelector('.tn-o'); if (old) old.remove();
    var held = '', back = document.activeElement, d = load(), o = el('div', 'tn-o'), w = o.appendChild(el('div', 'tn-w')); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Music');
    function shut() { o.remove(); document.documentElement.style.overflow = held; if (back && back.focus) back.focus({ preventScroll: true }); }
    var h = w.appendChild(el('div', 'tn-h')); h.appendChild(el('h2', '', 'Music')); var x = h.appendChild(btn('tn-b', 'Close', shut)); o.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
    var seg = w.appendChild(el('div', 'tn-seg')), list = w.appendChild(el('div')); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Your music app');
    APPS.forEach(function (a) { var b = seg.appendChild(btn('', a[1], function () { d.app = a[0]; save(d); draw(); })); b.dataset.a = a[0]; });
    function link(name, sub, url) { var a = el('a', 'tn-l'), t = a.appendChild(el('span')); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; t.appendChild(el('b', '', name)); if (sub) t.appendChild(el('small', '', sub)); a.appendChild(el('i', '', 'Open')); return a; }
    function draw(msg) {
      [].forEach.call(seg.children, function (b) { b.setAttribute('aria-pressed', b.dataset.a === d.app); }); list.innerHTML = '';
      var app = APPS.filter(function (a) { return a[0] === d.app; })[0]; list.appendChild(el('h3', '', 'What are you up to?'));
      MOODS.forEach(function (m) { list.appendChild(link(m[0], m[1], app[2] + encodeURIComponent(m[2]))); });
      list.appendChild(el('p', 'tn-n', 'Set it going before you drive. It opens in ' + app[1] + ' with your own account, or in your browser if you haven\u2019t got the app.'));
      list.appendChild(el('h3', '', 'Your playlists'));
      d.own.forEach(function (p, i) { var r = list.appendChild(el('div', 'tn-r')); r.appendChild(link(p.n, '', p.u)); var rm = r.appendChild(btn('tn-b', 'Remove', function () { d.own.splice(i, 1); save(d); draw(); })); rm.setAttribute('aria-label', 'Remove ' + p.n); });
      var n = list.appendChild(el('input', 'tn-in')), u = list.appendChild(el('input', 'tn-in')); n.type = u.type = 'text'; n.maxLength = 40; n.placeholder = 'Name, like Night shift mix'; n.setAttribute('aria-label', 'Playlist name'); u.placeholder = 'Paste the playlist link'; u.setAttribute('aria-label', 'Playlist link'); u.inputMode = 'url'; u.autocapitalize = 'off'; u.autocomplete = 'off';
      var say = el('p', 'tn-n', msg || 'In your music app, tap Share on a playlist, copy the link and paste it here.'); say.setAttribute('role', 'status');
      list.appendChild(btn('tn-b tn-go', 'Add playlist', function () {
        var url = clean(u.value); if (!url) { say.textContent = u.value.trim() ? 'That link won\u2019t work here. Use one from Spotify, Apple Music, YouTube or SoundCloud.' : 'Paste a playlist link first.'; u.focus(); return; }
        if (d.own.length >= MAX_OWN) { say.textContent = 'That\u2019s ' + MAX_OWN + ' already. Remove one first.'; return; }
        d.own.push({ n: n.value.trim() || 'My playlist', u: url }); draw(save(d) ? 'Added.' : 'Added for now, but this browser is blocking storage, so it won\u2019t be here next time.');
      })); list.appendChild(say);
    }
    draw(); document.body.appendChild(o); held = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; x.focus({ preventScroll: true });
  }
  window.seTunes = { open: open };

  /* ---------- way in on the Roster tab, under "Look out for a mate" ---------- */
  var mates = document.querySelectorAll('.mt-btn'), last = mates[mates.length - 1]; if (last) last.parentNode.insertBefore(btn('mt-btn tn-open', 'Music for the drive', open), last.nextSibling);
})();
