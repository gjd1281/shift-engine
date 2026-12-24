/* ============================================================================
   photos.js — real photo backgrounds, plus "My photo"
   ----------------------------------------------------------------------------
   WHY: Gavin, 25 Dec 2026: "Can we make real backgrounds for the app? Beach,
        Paris, and more?" then "keep old ones. Give more options".
   WHAT IT DOES
     1. Adds one world per photo to window.seScenes, the same way scenes.js adds
        the painted ones. worlds.js then treats them like any other mode.
     2. Keeps the photo behind the tyre readable: dark at the top for the
        headline, darker again on night shift, fading into the page at the bottom.
     3. "My photo": the user's own picture, shrunk and kept on this phone only.
   FILES: bg/<id>.webp   900 x 1500, fetched only when that place is picked
          bg/<id>-s.webp 220 x 320 tile, fetched when the picker opens
          bg/CREDITS.txt who took each one. All are CC0 (free to use in a paid
          app, no credit needed; we list them anyway).
   STORES: 'ultimate-shift-engine.myphoto' = the user's own photo (JPEG data URL).
           backup.js picks it up by its name, so it is in the backup file.
   LOADS: after scenes2.js, before worlds.js.
   ADD A PLACE: drop the two files in bg/, add a line to PLACES, bump versions.
   ========================================================================== */
(function () {
  'use strict';
  var S = window.seScenes; if (!S) return;
  var MINE = 'ultimate-shift-engine.myphoto', BG = '#1B1613';   // BG matches The Pit's page colour
  var PLACES = [['beach', 'Beach'], ['paris', 'Paris'], ['island', 'Island'], ['snow', 'Snow'], ['surf', 'Surf'], ['hawaii', 'Hawaii'],
    ['newyork', 'New York'], ['london', 'London'], ['venice', 'Venice'], ['fuji', 'Mount Fuji'], ['hongkong', 'Hong Kong'], ['desert', 'Red dunes'],
    ['rainforest', 'Rainforest'], ['waterfall', 'Waterfall'], ['lights', 'Northern Lights'], ['autumn', 'Autumn'], ['sunrise', 'Sunrise'], ['boats', 'Boats']];
  var pics = {};                                           // id -> Image, filled the first time it is needed

  function mine() { try { return localStorage.getItem(MINE); } catch (e) { return null; } }
  function src(id) { return id === 'mine' ? (own || mine() || '') : 'bg/' + id + '.webp'; }
  var own = null;                                          // this session's copy, in case storage is full

  /* ---------- 1. fetch a photo, then ask worlds.js to redraw ---------- */
  function get(id) {
    var im = pics[id]; if (im) return im;
    im = pics[id] = new Image();
    im.onload = function () { if (window.seWorlds) window.seWorlds.refresh(); };
    im.onerror = function () { delete pics[id]; };         // no signal: plain sky for now, tried again on the next redraw
    im.src = src(id); return im;
  }

  /* ---------- 2. one painter for every photo and every kind of day ---------- */
  function painter(id, type) {
    return function (c, L) {
      var im = get(id), W = L.W, H = L.H, g;
      g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#22485F'); g.addColorStop(1, '#7FA7B5'); c.fillStyle = g; c.fillRect(0, 0, W, H);   // shows until the photo lands
      if (im.complete && im.naturalWidth) {
        var z = Math.max(W / im.naturalWidth, H / im.naturalHeight), w = im.naturalWidth * z, h = im.naturalHeight * z;
        c.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
      }
      if (type === 'N') { c.fillStyle = 'rgba(8,12,38,.5)'; c.fillRect(0, 0, W, H); }          // night shift: lights down
      g = c.createLinearGradient(0, 0, 0, L.TT); g.addColorStop(0, 'rgba(8,10,16,.5)'); g.addColorStop(.75, 'rgba(8,10,16,.3)'); g.addColorStop(1, 'rgba(8,10,16,0)'); c.fillStyle = g; c.fillRect(0, 0, W, L.TT);
      g = c.createLinearGradient(0, H - 130 * L.u, 0, H); g.addColorStop(0, 'rgba(27,22,19,0)'); g.addColorStop(1, BG); c.fillStyle = g; c.fillRect(0, H - 130 * L.u, W, 130 * L.u + 1);
    };
  }
  function world(id) {
    var w = { bg: BG, ink: {}, rock: [BG, BG, BG, BG], live: function () { /* a photo stands still */ } };
    ['D', 'N', 'P', 'O', 'T'].forEach(function (t) { w.ink[t] = '#FFFFFF'; w[t] = painter(id, t); });
    S.worlds['ph-' + id] = w;
  }
  PLACES.forEach(function (p) { world(p[0]); }); world('mine');

  /* ---------- 3. the user's own photo: cut to the phone's shape, then stored ---------- */
  function save(file, done) {                              // done(problem text or '')
    var u = URL.createObjectURL(file), im = new Image();
    im.onerror = function () { URL.revokeObjectURL(u); done('That file didn\u2019t open as a photo. Try another one.'); };
    im.onload = function () {
      var W = 900, H = 1500, c = document.createElement('canvas'), z = Math.max(W / im.naturalWidth, H / im.naturalHeight), note = '';
      c.width = W; c.height = H; c.getContext('2d').drawImage(im, (W - im.naturalWidth * z) / 2, (H - im.naturalHeight * z) / 2, im.naturalWidth * z, im.naturalHeight * z);
      URL.revokeObjectURL(u); own = c.toDataURL('image/jpeg', .74); delete pics.mine;
      try { localStorage.setItem(MINE, own); } catch (e) { note = 'It\u2019s on, but this phone is out of room to keep it. It will be gone when you close the app.'; }
      done(note);
    };
    im.src = u;
  }

  window.sePhotos = {
    places: PLACES.map(function (p) { return { id: 'ph-' + p[0], name: p[1], tile: 'bg/' + p[0] + '-s.webp' }; }),
    mine: function () { return own || mine(); }, save: save,
    find: function (q) { var hit = null; PLACES.forEach(function (p) { if (q.indexOf(p[1].toLowerCase()) > -1) hit = 'ph-' + p[0]; }); return hit; }   // for talk.js
  };
})();
