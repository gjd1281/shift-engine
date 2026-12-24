/* ============================================================================
   backup.js — "Back up and restore": move everything to a new phone or icon   (23 Dec 2026)
   ----------------------------------------------------------------------------
   WHY:  An iPhone keeps an old home screen icon until the app is removed and added
         again, and a home screen app has its own storage, so the fresh copy starts
         EMPTY: no roster, pay, tickets, photo or Founding Crew status. Same when
         somebody changes phones. Nothing is kept on a server, so the only way
         across is a file the person holds themselves.
   WHAT
     BACK UP   Gathers this app's saved settings plus every attached file into one
               file, then hands it to the phone's share sheet (Save to Files, email).
     RESTORE   Reads that file, says what's in it, asks, then swaps it in and reloads.
   TWO TAPS TO SAVE, on purpose: reading the attached files takes a moment, and an
         iPhone only opens the share sheet straight from a tap. First tap gets the
         file ready, second tap saves it.
   ALL OR NOTHING: if any part of a restore fails, what was there before goes back.
   window.seHold = true tells index.html's save() to stop. Without it the app writes
         its OLD roster over the restored one as the page closes.
   ONLY THIS APP'S KEYS (see OURS): the web address is shared with Duffs Way.
   NOT IN THE FILE: the Docs tab list, because the app doesn't keep those between
         visits (they live in memory only).
   PRIVACY: the file holds pay, tickets and photos in plain form, and says so.
   ========================================================================== */
(function () {
  'use strict';
  var box = document.getElementById('shareSec'); if (!box || !window.Promise) return;
  var OURS = /^(ultimate-shift-engine\.|se\.crib\.|se_holidays|shift-from-hell|pitboss-|backroom\.|gcOnce:se-|skipgc$)/;
  var V1 = 'ultimate-shift-engine.v1', STAMP = 'ultimate-shift-engine.founder', LAST = 'ultimate-shift-engine.backup';
  var DB = 'shiftEngineFiles', STORES = ['files', 'meta'];            // same names and version as attachments.js
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function many(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function when(iso) { var d = new Date(iso); return isNaN(d) ? 'an unknown date' : d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(/,/g, ''); }

  /* ---------- the attached files (IndexedDB) ---------- */
  function db() { return new Promise(function (ok, no) { var r = indexedDB.open(DB, 2); r.onupgradeneeded = function () { STORES.forEach(function (s) { if (!r.result.objectStoreNames.contains(s)) r.result.createObjectStore(s); }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
  function readAll(d, store) { return new Promise(function (ok, no) { var out = {}, t = d.transaction(store, 'readonly'), c = t.objectStore(store).openCursor(); c.onsuccess = function () { var x = c.result; if (x) { out[x.key] = x.value; x.continue(); } }; t.oncomplete = function () { ok(out); }; t.onerror = t.onabort = function () { no(t.error); }; }); }
  function toText(blob) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1] || ''); }; r.onerror = function () { no(r.error); }; r.readAsDataURL(blob); }); }
  function toBlob(b64, type) { var s = atob(b64), a = new Uint8Array(s.length), i; for (i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: type }); }
  function files() {
    return db().then(function (d) { return Promise.all([readAll(d, 'files'), readAll(d, 'meta')]).then(function (r) { d.close(); var keys = Object.keys(r[0]); return keys.reduce(function (p, k) { return p.then(function (out) { var raw = r[0][k], b = raw && raw.blob ? raw.blob : raw, m = r[1][k] || {}; if (!b || !b.size) return out; return toText(b).then(function (t) { out.push({ k: k, name: m.name || raw.name || 'file', type: b.type || m.type || '', size: b.size, saved: m.saved || Date.now(), data: t }); return out; }); }); }, Promise.resolve([])); }); });
  }
  // Swap every stored file for these ones, in one go: it all lands or none of it does
  function putFiles(list) {
    var ready = list.map(function (f) { return { k: f.k, b: toBlob(f.data, f.type), m: { name: f.name, size: f.size, type: f.type, saved: f.saved } }; });
    return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction(STORES, 'readwrite'), F = t.objectStore('files'), M = t.objectStore('meta'); F.clear(); M.clear(); ready.forEach(function (f) { F.put(f.b, f.k); M.put(f.m, f.k); }); t.oncomplete = function () { d.close(); ok(); }; t.onerror = t.onabort = function () { d.close(); no(t.error); }; }); });
  }

  /* ---------- settings (localStorage) ---------- */
  function settings() { var o = {}, i, k; for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (OURS.test(k)) o[k] = localStorage.getItem(k); } return o; }
  function putSettings(o) { Object.keys(settings()).forEach(function (k) { localStorage.removeItem(k); }); Object.keys(o).forEach(function (k) { localStorage.setItem(k, o[k]); }); }

  /* ---------- a fingerprint, so a half-copied file is caught before anything is touched ---------- */
  function print(text) { if (!window.crypto || !crypto.subtle || !window.TextEncoder) return Promise.resolve(''); return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)).then(function (h) { return [].map.call(new Uint8Array(h), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }); }

  /* ---------- make the file ---------- */
  function make() {
    return files().then(function (f) {
      var made = new Date().toISOString(), body = JSON.stringify({ ls: settings(), files: f });
      return print(body).then(function (sum) {
        var text = JSON.stringify({ app: 'shift-engine', v: 1, made: made, sum: sum, body: body }), d = new Date();
        // .txt because some phones refuse to share a .json file
        return new File([text], 'Shift Engine backup ' + d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') + '.txt', { type: 'text/plain' });
      });
    });
  }

  /* ---------- read a file back: returns { made, ls, files } or throws words to show ---------- */
  function read(text) {
    var o, b; try { o = JSON.parse(text); } catch (e) { throw new Error('That isn\u2019t a Shift Engine backup. Look for a file called \u201cShift Engine backup\u201d.'); }
    if (!o || o.app !== 'shift-engine' || typeof o.body !== 'string') throw new Error('That isn\u2019t a Shift Engine backup. Look for a file called \u201cShift Engine backup\u201d.');
    if (o.v !== 1) throw new Error('That backup came from a newer version. Close the app, open it again and have another go.');
    return print(o.body).then(function (sum) {
      if (o.sum && sum && o.sum !== sum) throw new Error('That file is damaged or only half copied. Try saving the backup again.');
      try { b = JSON.parse(o.body); } catch (e) { throw new Error('That file is damaged. Try saving the backup again.'); }
      return { made: o.made, ls: tidy(b.ls || {}), files: (Array.isArray(b.files) ? b.files : []).filter(function (f) { return f && typeof f.k === 'string' && typeof f.data === 'string'; }).map(function (f) { return { k: f.k, name: String(f.name || 'file').replace(/[<>"]/g, ''), type: String(f.type || '').replace(/[^\w.+\/-]/g, ''), size: +f.size || 0, saved: +f.saved || Date.now(), data: f.data }; }) };
    });
  }
  // The app writes some of these words straight into the page, so nothing that could act as code gets in
  function tidy(ls) {
    var out = {}, v; Object.keys(ls).forEach(function (k) { if (OURS.test(k) && typeof ls[k] === 'string') out[k] = ls[k].replace(/</g, '\u2039'); });
    if (!out[V1]) throw new Error('There\u2019s no roster in that file.');
    try { v = JSON.parse(out[V1]); } catch (e) { throw new Error('That file is damaged. Try saving the backup again.'); }
    if (!v || !/^[DNOTP]{2,120}$/.test(v.pattern || '')) throw new Error('There\u2019s no roster in that file.');
    if (v.photoData && !/^data:image\/[\w.+-]+;base64,[A-Za-z0-9+\/=]+$/.test(v.photoData)) v.photoData = null;
    v.tickets = (Array.isArray(v.tickets) ? v.tickets : []).filter(function (t) { return t && t.n; }).map(function (t) { t.n = String(t.n); t.d = /^\d{4}-\d\d-\d\d$/.test(t.d) ? t.d : ''; return t; });
    if (v.machines) Object.keys(v.machines).forEach(function (m) { if (/["']/.test(m)) delete v.machines[m]; });
    out[V1] = JSON.stringify(v);
    // Free trial: keep the earlier start date, so a restore never adds or takes days. Founding Crew stays Founding Crew.
    try { var a = JSON.parse(out[STAMP] || 'null'), b = JSON.parse(localStorage.getItem(STAMP) || 'null'); if (b && b.founder === true || !a) out[STAMP] = JSON.stringify(b || a); else if (a.founder !== true && b && b.since < a.since) out[STAMP] = JSON.stringify(b); if (out[STAMP] === 'null') delete out[STAMP]; } catch (e) { /* leave the stamp as it came */ }
    return out;
  }
  function restore(r) {
    var before = settings(); window.seHold = true;                    // from here the app must not save over us
    return new Promise(function (ok) { putSettings(r.ls); ok(); }).then(function () { return putFiles(r.files); }).catch(function (e) { try { putSettings(before); } catch (x) { /* it fitted a moment ago */ } window.seHold = false; throw e; });
  }

  /* ---------- the panel, in Share & save ---------- */
  document.head.appendChild(el('style', '', '.bk{margin-top:18px;padding-top:18px;border-top:1px solid var(--line)}.bk h3{margin:0 0 6px;font:750 18px/1.2 Archivo,system-ui,sans-serif;color:var(--text)}.bk p{margin:0 0 12px;font-size:15px;line-height:1.45;color:var(--muted)}.bk .bk-r{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bk .bk-r button:only-child,.bk .bk-r .wide{grid-column:1/-1}.bk .bk-s{margin:12px 0 0;color:var(--text);font-weight:600}.bk input{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden}body.viewmode .bk,body.viewmode .bk-in{display:none}'));
  var p = box.appendChild(el('div', 'bk')), row, say, pick = el('input'); p.id = 'bkBox';
  p.appendChild(el('h3', '', 'Back up and restore')); p.appendChild(el('p', '', 'Everything in one file: roster, pay, tickets and their photos, your why, gym, games and your unlock. Use it for a new phone or a fresh icon. It has your pay in it, so keep it to yourself.'));
  row = p.appendChild(el('div', 'bk-r')); say = p.appendChild(el('p', 'bk-s')); say.setAttribute('role', 'status');
  pick.type = 'file'; pick.setAttribute('aria-label', 'Choose your backup file'); pick.tabIndex = -1; p.appendChild(pick);
  function btn(cls, text, tap) { var b = row.appendChild(el('button', cls, text)); b.type = 'button'; b.addEventListener('click', tap); return b; }
  function home(words) {
    row.innerHTML = ''; btn('ghost aDay', 'Back up', prepare); btn('ghost', 'Restore', function () { pick.click(); });
    var l; try { l = localStorage.getItem(LAST); } catch (e) { l = ''; } say.textContent = words || (l ? 'Last backed up ' + when(l) + '.' : '');
  }
  function prepare() {
    row.innerHTML = ''; say.textContent = 'Getting it ready\u2026';
    make().then(function (f) {
      var mb = f.size / 1048576; say.textContent = 'Ready (' + (mb < .1 ? 'under 0.1' : mb.toFixed(1)) + ' MB). Tap Save the file, then pick Save to Files.';
      btn('ghost aDay wide', 'Save the file', function () { hand(f); });
    }).catch(function () { home('Couldn\u2019t read everything on this phone. Close the app, open it again and have another go.'); });
  }
  function done() { try { localStorage.setItem(LAST, new Date().toISOString()); } catch (e) { /* only a note to self */ } home('Saved. Open the Files app and check it\u2019s there before you remove anything.'); }
  function hand(f) {
    var ok = false; try { ok = !!(navigator.canShare && navigator.canShare({ files: [f] })); } catch (e) { ok = false; }
    if (ok) { navigator.share({ files: [f] }).then(done, function (e) { if (e && e.name === 'AbortError') say.textContent = 'Not saved yet. Tap Save the file to try again.'; else down(f); }); return; }
    down(f);
  }
  function down(f) { var a = el('a'), u = URL.createObjectURL(f); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); done(); }

  pick.addEventListener('change', function () {
    var f = pick.files && pick.files[0]; pick.value = ''; if (!f) return; open(); say.textContent = 'Reading it\u2026';
    var r = new FileReader(); r.onerror = function () { home('Couldn\u2019t open that file. Try again.'); };
    r.onload = function () {
      Promise.resolve().then(function () { return read(String(r.result)); }).then(function (b) {
        var v = JSON.parse(b.ls[V1]), n = v.tickets.filter(function (t) { return t.d; }).length; row.innerHTML = '';
        say.textContent = 'Backup from ' + when(b.made) + ': your roster, ' + many(n, 'ticket date') + ' and ' + many(b.files.length, 'file') + '. It replaces what\u2019s in this copy of the app.';
        btn('ghost aDay', 'Put it back', function () { row.innerHTML = ''; say.textContent = 'Putting it back\u2026'; restore(b).then(function () { location.reload(); }, function () { home('That didn\u2019t fit on this phone, so nothing was changed. Free up some space and try again.'); }); });
        btn('ghost', 'Cancel', function () { home('Nothing changed.'); });
      }).catch(function (e) { home(e && e.message || 'Couldn\u2019t read that file.'); });
    };
    r.readAsText(f);
  });
  function open() { var t = document.querySelector('#mainNav [data-tab=roster]'); if (t && t.getAttribute('aria-selected') !== 'true') t.click(); p.scrollIntoView({ block: 'center' }); }
  home(); window.seBackup = { open: open };

  /* ---------- a fresh copy still on the sample roster: a way in straight under the tyre ---------- */
  var under = document.querySelector('.wd-poster'); if (under && document.getElementById('htOpen')) { var q = el('button', 'mt-btn bk-in', 'Got a backup? Restore it'); q.type = 'button'; q.addEventListener('click', function () { pick.click(); }); under.parentNode.insertBefore(q, under); }
})();
