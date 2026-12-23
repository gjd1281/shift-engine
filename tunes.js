/* ============================================================================
   tunes.js — "Music": buttons across the top, one tap to your own music app   (23 Dec 2026)
   ----------------------------------------------------------------------------
   WHY:  Gavin, 23 Dec 2026: "Can we add links to music?" For the drive, the gym
         and getting to sleep after nights. Same evening: "Music on demand" and
         "Add music buttons to link on top for visual look".
   ON TOP: a strip of picture buttons under the header on every tab but Crib (the
         games need the height). First tap ever asks which music app; after that
         it goes straight there. "Any song" opens the page with a search box.
   PICTURES: drawn here in flat shapes. No band, album or music-company artwork.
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
   OPENS FROM: the strip on top, and Ask Dusty (talk.js) through
         window.seTunes.open('words to search for').
   ========================================================================== */
(function () {
  'use strict';
  var KEY = 'ultimate-shift-engine.tunes', MAX_OWN = 12;
  var APPS = [
    ['s', 'Spotify', 'https://open.spotify.com/search/'],
    ['a', 'Apple Music', 'https://music.apple.com/au/search?term='],
    ['y', 'YouTube Music', 'https://music.youtube.com/search?q=']
  ];
  // [name, words under it, what to search for, picture]
  var MOODS = [['The drive', 'Sing-alongs', 'aussie road trip', 'drive'], ['Pub rock', 'Turn it up', 'aussie pub rock', 'rock'], ['Gym', 'Get moving', 'gym workout rock', 'gym'], ['Country', 'Windows down', 'australian country', 'country'], ['Crib break', 'Feet up', 'chill acoustic', 'crib'], ['Off to sleep', 'After night shift', 'deep sleep music', 'sleep']];
  /* ---------- pictures: 120 x 120 flat shapes ---------- */
  function rays(c) { var d = ''; for (var i = 0; i < 12; i += 2) { var a = i / 12 * 6.283, b = (i + 1) / 12 * 6.283; d += 'M60 62L' + (60 + Math.cos(a) * 110).toFixed(0) + ' ' + (62 + Math.sin(a) * 110).toFixed(0) + 'L' + (60 + Math.cos(b) * 110).toFixed(0) + ' ' + (62 + Math.sin(b) * 110).toFixed(0) + 'Z'; } return '<path d="' + d + '" fill="' + c + '"/>'; }
  var ART = {
    drive: '<path fill="#F2683C" d="M0 0h120v120H0z"/><path fill="#FF9A4A" d="M0 34h120v36H0z"/><circle cx="60" cy="64" r="25" fill="#FFE08A"/><path fill="#3A1C2C" d="M0 66h120v54H0z"/><path fill="#17131C" d="M54 66h12l34 54H20z"/><path fill="#FFE08A" d="M59 71h2l1 9h-4zM57.500 86h5l1.500 12h-8zM55 104h10l2 16H53z"/>',
    rock: '<path fill="#7A1230" d="M0 0h120v120H0z"/>' + rays('#A81E3C') + '<path fill="#FFC93A" d="M70 10L32 68h22l-9 42 43-60H64z"/>',
    gym: '<path fill="#1F7A5C" d="M0 0h120v120H0z"/><path fill="#2B9B74" d="M0 78L120 26v94H0z"/><g fill="#F4F7EE"><path d="M38 55h44v10H38z"/><rect x="25" y="34" width="13" height="52" rx="4"/><rect x="82" y="34" width="13" height="52" rx="4"/><rect x="13" y="44" width="10" height="32" rx="4"/><rect x="97" y="44" width="10" height="32" rx="4"/></g>',
    country: '<path fill="#5BB7D6" d="M0 0h120v120H0z"/><circle cx="88" cy="34" r="16" fill="#FFE9A8"/><path fill="#D98A3A" d="M0 82q34-18 64-6t56-6v50H0z"/><path fill="#A85A24" d="M0 100q40-14 120-4v24H0z"/><path d="M38 96l8-54 8 54M42 72h8" fill="none" stroke="#3B2418" stroke-width="3"/><g fill="#3B2418"><path d="M46 42l-4-20h8zM46 42l-4 20h8zM46 42l-20-4v8zM46 42l20-4v8zM46 42L30 30l5-5zM46 42l16 12-5 5zM46 42l12-16 5 5zM46 42L34 58l-5-5z"/></g>',
    crib: '<path fill="#E0A32E" d="M0 0h120v120H0z"/><path fill="#EDBB55" d="M0 0h120v44H0z"/><path fill="#fff" d="M30 48h50v34a16 16 0 0 1-16 16H46a16 16 0 0 1-16-16z"/><path d="M80 56h8a11 11 0 0 1 0 22h-8" fill="none" stroke="#fff" stroke-width="7"/><path d="M44 38q-6-8 0-15t0-13M62 38q-6-8 0-15t0-13" fill="none" stroke="#7A4A0C" stroke-width="4" stroke-linecap="round"/>',
    sleep: '<path fill="#1B2A6B" d="M0 0h120v120H0z"/><path fill="#28398A" d="M0 74q30-14 60 0t60 0v46H0z"/><path fill="#FFE9A8" d="M74 22a32 32 0 1 0 20 50 27 27 0 1 1-20-50z"/><g fill="#fff"><circle cx="24" cy="28" r="2.500"/><circle cx="98" cy="24" r="2.500"/><circle cx="104" cy="52" r="2"/><circle cx="20" cy="58" r="2"/></g>',
    find: '<path fill="#6A3FD0" d="M0 0h120v120H0z"/><circle cx="52" cy="52" r="24" fill="none" stroke="#fff" stroke-width="10"/><path d="M70 70l24 24" stroke="#fff" stroke-width="12" stroke-linecap="round"/>'
  };
  function art(k) { return '<svg viewBox="0 0 120 120" aria-hidden="true" focusable="false">' + ART[k] + '</svg>'; }
  var OK_SITES = ['open.spotify.com', 'spotify.link', 'music.apple.com', 'music.youtube.com', 'youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be', 'soundcloud.com', 'on.soundcloud.com'];

  /* ---------- storage ---------- */
  function load() { var d; try { d = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { d = {}; } return { app: APPS.some(function (a) { return a[0] === d.app; }) ? d.app : 's', picked: APPS.some(function (a) { return a[0] === d.app; }), own: (Array.isArray(d.own) ? d.own : []).filter(function (o) { return o && o.n && clean(o.u); }) }; }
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
    // the strip on top, and the picture tiles on the page
    '.tn-strip{display:flex;gap:8px;margin:10px -18px 0;padding:0 18px 2px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.tn-strip::-webkit-scrollbar{display:none}body.world:not(.on-roster) .tn-strip{margin:-4px -18px 14px}.tn-strip[hidden],body.viewmode .tn-strip,body.se-over .tn-strip{display:none}.tn-chip{flex:none;display:flex;align-items:center;gap:9px;min-height:44px;padding:4px 15px 4px 5px;border:0;border-radius:14px;background:rgba(20,14,16,.78);color:#fff;font:700 14.5px/1 Archivo,system-ui,sans-serif;white-space:nowrap;text-decoration:none;cursor:pointer}.tn-chip svg{width:36px;height:36px;border-radius:10px;flex:none}.tn-chip:focus-visible{outline:3px solid var(--night,#4f8cff);outline-offset:-3px}',
    '.tn-g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.tn-t{position:relative;display:block;border-radius:22px;overflow:hidden;color:#fff;text-decoration:none;aspect-ratio:1.18;background:#222}.tn-t svg{position:absolute;inset:0;width:100%;height:100%}.tn-t svg{object-fit:cover}.tn-t::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 35%,rgba(6,9,15,.86))}.tn-t span{position:absolute;z-index:1;left:14px;right:52px;bottom:12px}.tn-t b{display:block;font-size:18px;line-height:1.15}.tn-t small{display:block;font-size:14px;color:#E4E8F0}.tn-t i{position:absolute;z-index:1;right:10px;bottom:11px;width:38px;height:38px;border-radius:50%;background:var(--day,#ffb23e)}.tn-t i::before{content:"";position:absolute;left:14px;top:11px;border-left:13px solid var(--ink,#1a1206);border-top:8px solid transparent;border-bottom:8px solid transparent}',
    '.tn-f{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin:18px 0 0}.tn-f .tn-in{margin:0;min-height:56px;font-size:18px;font-weight:600;border-radius:16px}.tn-f .tn-b{min-height:56px;border-radius:16px;border:0;background:var(--day,#ffb23e);color:var(--ink,#1a1206)}.tn-ask{margin:16px 0 0;font-size:17px;font-weight:700}',
    'body.viewmode .tn-open{display:none}'   // looking at a mate's roster: keep the page about them
  ].join('')));

  /* ---------- the page ---------- */
  // find = words to put in the search box; first = came from a top button before a music app was chosen
  function open(find, first) {
    find = typeof find === 'string' ? find : '';
    var old = document.querySelector('.tn-o'); if (old) old.remove();
    var held = '', back = document.activeElement, d = load(), o = el('div', 'tn-o'), w = o.appendChild(el('div', 'tn-w')); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Music');
    function shut() { o.remove(); document.documentElement.style.overflow = held; if (back && back.focus) back.focus({ preventScroll: true }); }
    var h = w.appendChild(el('div', 'tn-h')); h.appendChild(el('h2', '', 'Music')); var x = h.appendChild(btn('tn-b', 'Close', shut)); o.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
    if (first) w.appendChild(el('p', 'tn-ask', 'Which one do you use? Tap it once and we\u2019ll remember.'));
    var seg = w.appendChild(el('div', 'tn-seg')), list = w.appendChild(el('div')); seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', 'Your music app');
    APPS.forEach(function (a) { var b = seg.appendChild(btn('', a[1], function () { d.app = a[0]; d.picked = true; save(d); strip(); draw(); })); b.dataset.a = a[0]; });
    function link(name, sub, url) { var a = el('a', 'tn-l'), t = a.appendChild(el('span')); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; t.appendChild(el('b', '', name)); if (sub) t.appendChild(el('small', '', sub)); a.appendChild(el('i', '', 'Open')); return a; }
    function draw(msg) {
      [].forEach.call(seg.children, function (b) { b.setAttribute('aria-pressed', d.picked && b.dataset.a === d.app); }); list.innerHTML = '';
      var app = APPS.filter(function (a) { return a[0] === d.app; })[0]; var f = list.appendChild(el('form', 'tn-f')), q = f.appendChild(el('input', 'tn-in')); q.type = 'search'; q.value = find; q.maxLength = 80; q.placeholder = 'Any song, band or playlist'; q.setAttribute('aria-label', 'Song, band or playlist'); q.autocomplete = 'off'; f.appendChild(el('button', 'tn-b', 'Play')).type = 'submit';
      q.addEventListener('input', function () { find = q.value; });
      // a real link, clicked for them: opening a page any other way gets blocked on some phones
      f.addEventListener('submit', function (e) { e.preventDefault(); if (!q.value.trim()) { q.focus(); return; } d.app = app[0]; save(d); var a = el('a'); a.href = app[2] + encodeURIComponent(q.value.trim()); a.target = '_blank'; a.rel = 'noopener noreferrer'; a.style.display = 'none'; o.appendChild(a); a.click(); a.remove(); });
      list.appendChild(el('h3', '', 'What are you up to?')); var g = list.appendChild(el('div', 'tn-g'));
      MOODS.forEach(function (m) { var a = g.appendChild(el('a', 'tn-t')), t; a.href = app[2] + encodeURIComponent(m[2]); a.target = '_blank'; a.rel = 'noopener noreferrer'; a.innerHTML = art(m[3]).replace('<svg', '<svg preserveAspectRatio="xMidYMid slice"'); t = a.appendChild(el('span')); t.appendChild(el('b', '', m[0])); t.appendChild(el('small', '', m[1])); a.appendChild(el('i')); a.addEventListener('click', function () { d.app = app[0]; save(d); strip(); }); });
      list.appendChild(el('p', 'tn-n', 'Set it going before you drive. It opens in ' + app[1] + ' with your own account, or in your browser if you haven\u2019t got the app.'));
      list.appendChild(el('h3', '', 'Your playlists'));
      d.own.forEach(function (p, i) { var r = list.appendChild(el('div', 'tn-r')); r.appendChild(link(p.n, '', p.u)); var rm = r.appendChild(btn('tn-b', 'Remove', function () { d.own.splice(i, 1); save(d); strip(); draw(); })); rm.setAttribute('aria-label', 'Remove ' + p.n); });
      var n = list.appendChild(el('input', 'tn-in')), u = list.appendChild(el('input', 'tn-in')); n.type = u.type = 'text'; n.maxLength = 40; n.placeholder = 'Name, like Night shift mix'; n.setAttribute('aria-label', 'Playlist name'); u.placeholder = 'Paste the playlist link'; u.setAttribute('aria-label', 'Playlist link'); u.inputMode = 'url'; u.autocapitalize = 'off'; u.autocomplete = 'off';
      var say = el('p', 'tn-n', msg || 'In your music app, tap Share on a playlist, copy the link and paste it here.'); say.setAttribute('role', 'status');
      list.appendChild(btn('tn-b tn-go', 'Add playlist', function () {
        var url = clean(u.value); if (!url) { say.textContent = u.value.trim() ? 'That link won\u2019t work here. Use one from Spotify, Apple Music, YouTube or SoundCloud.' : 'Paste a playlist link first.'; u.focus(); return; }
        if (d.own.length >= MAX_OWN) { say.textContent = 'That\u2019s ' + MAX_OWN + ' already. Remove one first.'; return; }
        d.own.push({ n: n.value.trim() || 'My playlist', u: url }); var ok = save(d); strip(); draw(ok ? 'Added. It\u2019s in the buttons on top as well.' : 'Added for now, but this browser is blocking storage, so it won\u2019t be here next time.');
      })); list.appendChild(say);
    }
    draw(); document.body.appendChild(o); held = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; x.focus({ preventScroll: true });
  }
  window.seTunes = { open: open };

  /* ---------- the strip on top ---------- */
  var bar = el('div', 'tn-strip'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Music');
  function strip() {
    var d = load(), app = APPS.filter(function (a) { return a[0] === d.app; })[0], x = bar.scrollLeft; bar.innerHTML = '';
    var f = bar.appendChild(btn('tn-chip tn-open', '', function () { open('', !load().picked); var q = document.querySelector('.tn-f input'); if (q && load().picked) q.focus({ preventScroll: true }); })); f.innerHTML = art('find'); f.appendChild(document.createTextNode('Any song'));
    d.own.slice(0, 3).forEach(function (p) { chip(p.n, p.u, 'crib'); });          // their own playlists come first
    MOODS.forEach(function (m) { chip(m[0], app[2] + encodeURIComponent(m[2]), m[3]); });
    function chip(name, url, pic) {
      var a = bar.appendChild(el('a', 'tn-chip tn-open')); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.innerHTML = art(pic); a.appendChild(document.createTextNode(name)); a.setAttribute('aria-label', name + ', opens your music app');
      a.addEventListener('click', function (e) { if (!load().picked && url.indexOf('/search') > -1) { e.preventDefault(); open('', true); } });
    }
    bar.scrollLeft = x;
  }
  var header = document.querySelector('header'); if (header) header.parentNode.insertBefore(bar, header.nextSibling); strip();
  [].forEach.call(document.querySelectorAll('#mainNav button'), function (b) { b.addEventListener('click', function () { bar.hidden = b.dataset.tab === 'crib'; }); });
})();
