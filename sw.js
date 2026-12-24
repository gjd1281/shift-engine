/* The Ultimate Shift Engine — service worker

   ⚠️  BUMP VERSION EVERY TIME YOU CHANGE ANY FILE.
   That one line is what forces every phone to pull the new code. Forget it
   and the crew keep running whatever they cached, no matter what you commit.

   Strategy:
     index.html  -> network first, cache as backup.  New code arrives on the
                    next open, and it still works with no signal.
     everything  -> cache first, quietly refreshed in the background.
     else
*/

var VERSION = 'v33-2026-12-25';  // v10: stats.js (GoatCounter visitor counter); v11: stats.js?v=2 tap events + launch page; v12: stats.js?v=3 private stats panel; v13: stats.js?v=4 first-use + paid funnel; v14: wheelspin.js (spin the wheel); v15: Shift From Hell in Crib; v16: wheelspin.js?v=2 de-glitch; v17: stats.js?v=5 counts Home Screen opens; v18: paywall.js?v=3 code box during the trial; v19: Pit Boss in Crib; v20: date shows in the wheel centre, builder dates spaced; v21: paywall.js?v=4 crew unlock code; v22: launch page headline + wheel clip; v23: wheeldates.js?v=4 weekdays survive slow spins; v25: hometools.js (Am I home? + quick setup), daylight-saving date fix; v26: worlds.js + scenes.js + scenes2.js (tyre, movie modes, poster), mates.js (help lines), talk.js (ask Dusty), fit.js (gym + tucker), tunes.js (music links), paywall.js?v=7 (trial card), wheelspin.js?v=3, hometools.js?v=2; v33: Shift Hold'em in Crib
var CACHE = 'shift-engine-' + VERSION;

var PHOTOS = 'shift-engine-bg';   // photo backgrounds: kept through updates, so a picked photo still shows with no signal

var ASSETS = [
  './',
  './index.html',
  './attachments.js',
  './crib.js',
  './crib-banter.js',
  './growth.js?v=3',
  './paywall.js?v=9',
  './hometools.js?v=3',
  './scenes.js?v=1',
  './scenes2.js?v=1',
  './photos.js?v=1',
  './worlds.js?v=5',
  './mates.js?v=3',
  './fit.js?v=3',
  './talk.js?v=5',
  './tunes.js?v=3',
  './hud.js?v=3',
  './backup.js?v=2',
  './fonts/camp.woff2',
  './fonts/waste.woff2',
  './fonts/west.woff2',
  './fonts/pit.woff2',
  './fonts/space.woff2',
  './fonts/monster.woff2',
  './wheeldates.js?v=5',
  './holidays.js?v=3',
  './weather.js?v=1',
  './stats.js?v=5',
  './wheelspin.js?v=3',
  './shift-from-hell.html',
  './pit-boss.html',
  './shift-holdem.html',
  './manifest.webmanifest',
  './icon-tyre-180.png',
  './icon-tyre-192.png'
  // add './backup.js' and './leaderboard.js' here when you commit them
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE)
      .then(function (c) {
        // addAll fails the whole install if one file 404s, so do them singly
        return Promise.all(ASSETS.map(function (url) {
          return c.add(url).catch(function () { /* missing file, skip it */ });
        }));
      })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys()
      .then(function (names) {
        return Promise.all(names.map(function (n) {
          if (n !== CACHE && n !== PHOTOS) return caches.delete(n);
        }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;

  var url = new URL(req.url);

  // let anything off-site through untouched (fonts, etc)
  if (url.origin !== location.origin) return;

  var isPage = req.mode === 'navigate' ||
               url.pathname.endsWith('/') ||
               url.pathname.endsWith('index.html');

  if (isPage) {
    // network first — so a new index.html is picked up straight away
    e.respondWith(
      fetch(req)
        .then(function (res) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
          return res;
        })
        .catch(function () {
          return caches.match(req).then(function (hit) {
            return hit || caches.match('./index.html');
          });
        })
    );
    return;
  }

  // photo backgrounds never change under the same name: once fetched, kept
  if (url.pathname.indexOf('/bg/') > -1) {
    e.respondWith(caches.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res && res.status === 200) { var copy = res.clone(); caches.open(PHOTOS).then(function (c) { c.put(req, copy); }); }
        return res;
      });
    }));
    return;
  }

  // everything else: cache first, refreshed in the background
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req)
        .then(function (res) {
          if (res && res.status === 200) {
            var copy = res.clone();
            caches.open(CACHE).then(function (c) { c.put(req, copy); });
          }
          return res;
        })
        .catch(function () { return hit; });
      return hit || net;
    })
  );
});
