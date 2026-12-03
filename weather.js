/* ============================================================================
   weather.js — The Ultimate Shift Engine: TODAY'S WEATHER, ROSTER-AWARE
   ----------------------------------------------------------------------------
   WHAT:  A small card above the Holidays card on the Roster screen:
            "☀️ 26° · Biloela"
            "26° and sunny. Great fishing weather, but you're here."
          The one-liner changes with BOTH the weather AND what today is on
          your roster (Day / Night / Home / Travel / PJ), so a sunny home day
          says "get the boat out" and a sunny day shift says "shame you're
          at work". Plain English, a bit of cheek.
   WHY:   Crew feedback via Gavin, 3 Dec 2026 (Tegan): "incorporate a weather
          thing … like 26 cloudy no chance of Netflix or 26 great weather for
          fishing but you're here … in English, just basic".
   DATA:  MET Norway Locationforecast 2.0 (api.met.no). Chosen because it is
          free INCLUDING commercial use (Shift Engine is now a paid app) under
          CC BY 4.0, needs no key or sign-up, and allows simple browser
          requests from low-volume sites, identified by the page's Origin.
          Open-Meteo was NOT used: its free tier is non-commercial only.
          Attribution "Weather: MET Norway" is shown on the card (licence).
   WHERE: Town is picked once (Bowen Basin / CQ presets) or "Use my location"
          (asks the phone's permission only when tapped, never on load).
          Saved in localStorage 'ultimate-shift-engine.weather' — its own key,
          so the main settings snapshot shape is unchanged.
   CALLS: Forecast cached for 30 minutes per phone, so normal use is a few
          requests a day per user (MET asks for low volume and no hammering).
   SAFE:  Off in shared-roster view mode. Any failure (offline, blocked,
          bad data) shows "Weather unavailable" — never breaks the roster.
   ============================================================================ */
(function () {
  'use strict';
  if (window.__seWeather) return;            // run once only
  window.__seWeather = true;
  if (document.body.classList.contains('viewmode')) return;

  /* ---------- SETTINGS ---------- */
  var WKEY = 'ultimate-shift-engine.weather';
  var CACHE_MIN = 30;
  // Preset towns (approximate centre coordinates; plenty for a forecast).
  var TOWNS = [
    ['Biloela (Callide)', -24.40, 150.51], ['Blackwater', -23.58, 148.88],
    ['Moranbah', -22.00, 148.05], ['Dysart', -22.59, 148.35],
    ['Middlemount', -22.81, 148.70], ['Emerald', -23.53, 148.16],
    ['Tieri', -23.04, 148.35], ['Glenden', -21.35, 148.11],
    ['Rockhampton', -23.38, 150.51], ['Mackay', -21.14, 149.19],
    ['Gladstone', -23.85, 151.26], ['Yeppoon', -23.13, 150.74]
  ];

  /* ---------- storage (try-wrapped: some in-app browsers block it) ---------- */
  function load() { try { return JSON.parse(localStorage.getItem(WKEY) || 'null') || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(WKEY, JSON.stringify(o)); } catch (e) { /* ignore */ } }
  var st = load();

  /* ---------- today's roster type, read from the wheel's centre text ----------
     index.html writes NAME[type].split(' ')[0] into #coreBig:
     Day / Night / PJ / Home / Travel. Reading the DOM avoids touching
     index.html's private code. */
  function rosterToday() {
    var el = document.getElementById('coreBig');
    var t = el ? el.textContent.trim().toLowerCase() : '';
    if (t === 'day' || t === 'night' || t === 'home' || t === 'travel' || t === 'pj') return t;
    return 'home';
  }

  /* ---------- MET symbol_code -> our 5 plain buckets + emoji + words ---------- */
  function bucket(code) {
    code = code || '';
    if (/thunder/.test(code)) return 'storm';
    if (/rain|sleet|snow|showers/.test(code)) return 'rain';
    if (/^cloudy|fog/.test(code)) return 'cloudy';
    if (/partlycloudy|fair/.test(code)) return 'fair';
    return 'sunny';                           // clearsky_* and anything unknown
  }
  var EMOJI = { sunny: '☀️', fair: '🌤️', cloudy: '☁️', rain: '🌧️', storm: '⛈️' };
  var WORDS = { sunny: 'sunny', fair: 'fine', cloudy: 'cloudy', rain: 'raining', storm: 'stormy' };

  /* ---------- the one-liners (Tegan's examples are the day-shift lines) ---------- */
  function line(r, b, hi, lo) {
    var t = hi + '°';
    if (r === 'day') {
      if (hi >= 35) return t + ' today. Drink water, then drink some more.';
      return {
        sunny: t + ' and sunny. Great fishing weather, but you\'re here.',
        fair: t + ' and nice out. Shame you\'re at work.',
        cloudy: t + ' and cloudy. No Netflix for you today, you\'re on.',
        rain: t + ' and rain about. Wet weather gear on and watch the haul roads.',
        storm: t + ' with storms about. Listen out for lightning calls.'
      }[b];
    }
    if (r === 'night') {
      var n = 'Down to ' + lo + '° tonight';
      return {
        sunny: n + ' and clear. Long one under the lights.',
        fair: n + '. Long one under the lights.',
        cloudy: n + ' and cloudy. Grab a coffee before crib.',
        rain: n + ' and rain about. Wet weather gear in the ute.',
        storm: n + ' with storms about. Listen out for lightning calls.'
      }[b];
    }
    if (r === 'travel') return t + ' and ' + WORDS[b] + ' for the drive. Take it easy on the road.';
    if (r === 'pj') return 'PJ day. ' + t + ' and ' + WORDS[b] + ' outside.';
    // home
    if (hi >= 35) return t + ' today. Pool, shade and a cold drink.';
    return {
      sunny: t + ' and sunny. Get the boat out.',
      fair: t + ' and fine. Good day to knock over a few jobs.',
      cloudy: t + ' and cloudy. Perfect Netflix weather.',
      rain: t + ' and raining. Couch day, you\'ve earned it.',
      storm: t + ' with storms about. Stay in and put the footy on.'
    }[b];
  }

  /* ---------- styles ---------- */
  var css = document.createElement('style');
  css.textContent =
    '.wx-card{display:block;width:100%;box-sizing:border-box;margin:14px 0 0;padding:14px 16px;border-radius:12px;' +
      'border:1px solid var(--line,#333);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}' +
    '.wx-top{display:flex;align-items:baseline;gap:8px;font-size:20px;font-weight:700}' +
    '.wx-top small{font-size:13px;font-weight:500;opacity:.7}' +
    '.wx-line{margin-top:4px;font-size:15px;line-height:1.4}' +
    '.wx-src{margin-top:6px;font-size:11px;opacity:.55}' +
    '.wx-pick{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}' +
    '.wx-pick button{font:inherit;font-size:13px;padding:8px 11px;border-radius:999px;border:1px solid var(--line,#444);' +
      'background:transparent;color:inherit;cursor:pointer}' +
    '.wx-pick .wx-gps{border-color:var(--day,#ffb23e)}';
  document.head.appendChild(css);

  /* ---------- the card, placed above the Holidays card (or the legend) ---------- */
  var card = document.createElement('div');
  card.className = 'wx-card';
  card.setAttribute('role', 'button');
  card.tabIndex = 0;
  var anchor = document.getElementById('se-hol-card') || document.querySelector('.legend');
  if (!anchor || !anchor.parentNode) return;           // layout not found: fail quietly
  anchor.parentNode.insertBefore(card, anchor);

  var picking = false;
  function showPicker() {
    picking = true;
    card.innerHTML = '<div class="wx-top">🌤️ Weather <small>pick your town</small></div><div class="wx-pick"></div>';
    var box = card.querySelector('.wx-pick');
    var gps = document.createElement('button');
    gps.type = 'button'; gps.className = 'wx-gps'; gps.textContent = '📍 Use my location';
    gps.addEventListener('click', function (e) {
      e.stopPropagation();
      if (!navigator.geolocation) { gps.textContent = 'Location not available'; return; }
      gps.textContent = 'Finding you…';
      navigator.geolocation.getCurrentPosition(function (p) {
        setPlace('Here', p.coords.latitude, p.coords.longitude);
      }, function () { gps.textContent = 'Location blocked: pick a town'; }, { timeout: 10000, maximumAge: 3600000 });
    });
    box.appendChild(gps);
    TOWNS.forEach(function (t) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = t[0];
      b.addEventListener('click', function (e) { e.stopPropagation(); setPlace(t[0].replace(/ \(.*\)/, ''), t[1], t[2]); });
      box.appendChild(b);
    });
  }
  function setPlace(name, lat, lon) {
    st = { name: name, lat: +(+lat).toFixed(4), lon: +(+lon).toFixed(4) };   // MET asks for max 4 decimals
    save(st); picking = false; refresh(true);
  }
  card.addEventListener('click', function () { if (!picking) showPicker(); });

  /* ---------- fetch + paint ---------- */
  function paint() {
    if (!st.wx) return;
    var r = rosterToday(), w = st.wx;
    card.innerHTML =
      '<div class="wx-top">' + EMOJI[w.b] + ' ' + w.hi + '°<small>' + esc(st.name) + '</small></div>' +
      '<div class="wx-line">' + esc(line(r, w.b, w.hi, w.lo)) + '</div>' +
      '<div class="wx-src">Weather: MET Norway · tap to change town</div>';
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  function refresh(force) {
    if (st.lat == null) { showPicker(); return; }
    var fresh = st.wx && (Date.now() - st.wx.at) < CACHE_MIN * 60000;
    if (fresh && !force) { paint(); return; }
    if (st.wx) paint(); else card.innerHTML = '<div class="wx-top">🌤️ …<small>' + esc(st.name) + '</small></div>';
    // Simple GET with no custom headers = no CORS preflight (MET's rule for browser apps).
    fetch('https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=' + st.lat + '&lon=' + st.lon)
      .then(function (res) { if (!res.ok) throw new Error(res.status); return res.json(); })
      .then(function (j) {
        var ts = j.properties.timeseries.slice(0, 13);            // next ~12 hours
        var temps = ts.map(function (x) { return x.data.instant.details.air_temperature; });
        var first = ts[0].data, sym = (first.next_1_hours || first.next_6_hours || {}).summary;
        st.wx = { at: Date.now(), hi: Math.round(Math.max.apply(null, temps)),
                  lo: Math.round(Math.min.apply(null, temps)), b: bucket(sym && sym.symbol_code) };
        save(st); paint();
      })
      .catch(function () {
        if (!st.wx) card.innerHTML = '<div class="wx-top">🌤️ Weather unavailable<small>' + esc(st.name) + '</small></div>' +
          '<div class="wx-src">Check your signal · tap to change town</div>';
      });
  }

  refresh(false);
  // Keep the line right if the day rolls over or the roster is edited while open.
  setInterval(function () { if (!picking) refresh(false); }, 10 * 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden && !picking) refresh(false); });
})();
