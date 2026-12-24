/* ============================================================================
   worlds.js — modes: the roster wheel as a haul truck tyre in a living scene
   ----------------------------------------------------------------------------
   WHY: Gavin, 23 Dec 2026: "more modes eg: movie topics" then "I think it's
        plain and we need to stand out".
   WHAT IT DOES
     1. Turns the ring into a haul truck tyre (SVG, index.html calls seTyre).
     2. Paints a scene behind it that matches the day under the marker. Spin the
        tyre and the world changes with it. Pictures come from scenes.js.
     3. Headline in plain words: how many sleeps till home.
     4. Modes: The Pit, Space Mission, Monster Movie, Camp Life, Wasteland, Outback Western,
        plus the real photos in photos.js.
     5. Poster maker: your countdown as a movie poster to save or send.
     6. Tabs move to the bottom of the screen, with icons, where thumbs reach.
   STORES (this phone only): 'ultimate-shift-engine.world' = mode name,
          'ultimate-shift-engine.tick' = '0' when the click sound is off.
   NEEDS: window.seWheel + seRoster (index.html), seIsHome (hometools.js).
   GOTCHA: wheeldates.js puts a weekday on any element whose only text is a
          number 1-31, so the big number carries an empty <span>.
   ========================================================================== */
(function () {
  'use strict';
  var S = window.seScenes, api = window.seWheel, RO = window.seRoster;
  var $ = function (id) { return document.getElementById(id); };
  var svg = $('ring'), ringbox = svg && svg.parentNode, roster = $('tab-roster'), body = document.body;
  if (!S || !api || !RO || !svg || !roster) return;

  var KEY = 'ultimate-shift-engine.world', TICK = 'ultimate-shift-engine.tick';
  var URL_SHOWN = 'gjd1281.github.io/shift-engine/get', URL_SHARE = 'https://gjd1281.github.io/shift-engine/get/?utm_source=app&utm_campaign=poster';
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked: lasts till reload */ } }

  /* ==========================================================================
     1. THE MODES
     say.*(n) returns the headline: { n: big number or '', a, b: two short lines }
     ========================================================================== */
  function s(n, one, many) { return n === 1 ? one : many; }
  var MODES = {
    pit: { name: 'The Pit', title: ['The Pit'], font: 'Pit Display', num: 118, big: 53, tag: 'One swing. One way out.',
      seg: { D: '#F6B62A', N: '#2F62B8', O: '#3D8F5A', T: '#F0603A', P: '#A583D6' },
      say: { work: function (n) { return { n: n, a: s(n, 'sleep', 'sleeps'), b: 'till home' }; }, home: function (n) { return n > 1 ? { n: n, a: 'days left', b: 'at home' } : { n: '', a: 'Last day', b: 'at home' }; }, out: { a: 'Heading', b: 'home' }, back: { a: 'Back', b: 'to work' } } },
    space: { name: 'Space Mission', title: ['Space', 'Mission'], font: 'Space Display', num: 82, big: 27, tag: 'In space, nobody does your washing.',
      seg: { D: '#FF9E6B', N: '#5B6CF0', O: '#1F8FB3', T: '#D65DB1', P: '#9A7BF0' },
      say: { work: function (n) { return { n: n, a: s(n, 'sleep to', 'sleeps to'), b: 'splashdown' }; }, home: function (n) { return n > 1 ? { n: n, a: 'days left', b: 'on Earth' } : { n: '', a: 'Last day', b: 'on Earth' }; }, out: { a: 'Coming', b: 'home' }, back: { a: 'Lift off', b: 'today' } } },
    monster: { name: 'Monster Movie', title: ['It came from', 'the highwall'], font: 'Monster Display', num: 100, big: 34, tag: 'It only comes out on night shift.',
      seg: { D: '#FFCB2E', N: '#6A3FD0', O: '#2F9C72', T: '#FF4D5E', P: '#3FB7C9' },
      say: { work: function (n) { return { n: n, a: s(n, 'sleep till', 'sleeps till'), b: 'you\u2019re safe' }; }, home: function (n) { return n > 1 ? { n: n, a: 'days left', b: 'of peace' } : { n: '', a: 'Last day', b: 'of peace' }; }, out: { a: 'Don\u2019t', b: 'look back' }, back: { a: 'It knows', b: 'you\u2019re back' } } }
  };
  // 23 Dec 2026, Gavin: "I need a few more options … Camp life!!" (pictures in scenes2.js)
  MODES.camp = { name: 'Camp Life', title: ['Camp', 'Life'], font: 'Camp Display', num: 112, big: 45, tag: 'Nobody touches the sauce.',
    seg: { D: '#F3B63A', N: '#2E6FA3', O: '#3E9A6A', T: '#D9402F', P: '#B8679F' },
    say: { work: function (n) { return { n: n, a: s(n, 'sleep till', 'sleeps till'), b: 'my own bed' }; }, home: function (n) { return n > 1 ? { n: n, a: 'days left', b: 'at home' } : { n: '', a: 'Last day', b: 'at home' }; }, out: { a: 'Heading', b: 'home' }, back: { a: 'Back to', b: 'camp' } } };
  MODES.waste = { name: 'Wasteland', title: ['The long', 'red road'], font: 'Waste Display', num: 104, big: 42, tag: 'Fuel is low. Smoko is sacred.',
    seg: { D: '#F2A03A', N: '#5B4A8C', O: '#4F9440', T: '#C4402A', P: '#8A7A5E' },
    say: { work: function (n) { return { n: n, a: s(n, 'sleep till', 'sleeps till'), b: 'green grass' }; }, home: function (n) { return n > 1 ? { n: n, a: 'days of', b: 'green grass' } : { n: '', a: 'Last day', b: 'at home' }; }, out: { a: 'Ride', b: 'for home' }, back: { a: 'Back into', b: 'the dust' } } };
  MODES.west = { name: 'Outback Western', title: ['High noon', 'at smoko'], font: 'West Display', num: 92, big: 33, tag: 'This crib room ain\u2019t big enough for the both of us.',
    seg: { D: '#E9A93C', N: '#3C5E9E', O: '#74893A', T: '#C44E2E', P: '#A06A9A' },
    say: { work: function (n) { return { n: n, a: s(n, 'sleep till', 'sleeps till'), b: 'I ride home' }; }, home: function (n) { return n > 1 ? { n: n, a: 'days left', b: 'at the ranch' } : { n: '', a: 'Last day', b: 'at the ranch' }; }, out: { a: 'Into the', b: 'sunset' }, back: { a: 'Saddle', b: 'up' } } };
  var ORDER = ['pit', 'camp', 'monster', 'space', 'waste', 'west'], WORD = { D: 'Day shift', N: 'Night shift', O: 'Home', T: 'Travel day', P: 'PJ day' };
  // 25 Dec 2026: real photo backgrounds (photos.js). They wear The Pit's lettering and colours, so skin(m) says whose styles to use.
  var PH = window.sePhotos, PHOTO = {};
  if (PH) PH.places.concat([{ id: 'ph-mine', name: 'My photo' }]).forEach(function (p) {
    PHOTO[p.id] = p; MODES[p.id] = { name: p.name, title: [p.name], font: 'Pit Display', num: 118, big: 53, tag: 'Same roster. Better view.', seg: MODES.pit.seg, say: MODES.pit.say };
  });
  function skin(m) { return PHOTO[m] ? 'pit' : m; }
  var mode = read(KEY); if (!MODES[mode] || mode === 'ph-mine' && !PH.mine()) mode = 'pit';   // 'classic' (the old look) was retired 23 Dec 2026: anyone on it lands in The Pit

  /* ==========================================================================
     2. DAYS (whole calendar days, never + 24 hours: daylight saving)
     ========================================================================== */
  function day(k) { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + k); }
  function kind(k) { var d = day(k); return window.seIsHome && window.seIsHome(d) ? 'O' : RO.typeOn(d); }
  function nice(d) { return d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' }).replace(/,/g, ''); }
  function story() {                                       // what the headline says about today
    var t = kind(0), say = MODES[mode].say, n = 1, them = body.classList.contains('viewmode'), out;
    if (t === 'O') { while (n < 400 && kind(n) === 'O') n++; out = say.home(n); out.sub = (kind(n) === 'T' ? 'Travel day ' : 'Back at work ') + nice(day(n)); return out; }
    while (n < 400 && kind(n) !== 'O') n++;
    if (n === 400) return { n: '', a: WORD[t].split(' ')[0], b: WORD[t].split(' ')[1] || '', sub: 'No home days on this roster' };
    if (t === 'T') { var next = 1; while (next < 60 && kind(next) === 'T') next++; out = kind(next) === 'O' ? say.out : say.back; out = { n: '', a: out.a, b: out.b }; }
    else out = say.work(n);
    out.sub = (t === 'T' ? '' : WORD[t] + ' today. ') + (them ? 'Their first' : 'First') + ' day home: ' + nice(day(n));
    if (t === 'N' && kind(1) !== 'N') out.sub = 'Last night shift. Sleep before you drive.';
    return out;
  }

  /* ==========================================================================
     3. STYLES. Everything hangs off body.world.
     ========================================================================== */
  function vars(v) { return Object.keys(v).map(function (k) { return '--' + k + ':' + v[k]; }).join(';'); }
  var css = document.createElement('style');
  css.textContent = [
    '@font-face{font-family:"Pit Display";src:url(fonts/pit.woff2) format("woff2");font-weight:900;font-display:swap}',
    '@font-face{font-family:"Space Display";src:url(fonts/space.woff2) format("woff2");font-display:swap}',
    '@font-face{font-family:"Monster Display";src:url(fonts/monster.woff2) format("woff2");font-display:swap}',
    'body.w-pit{' + vars({ bg: '#1B1613', bg2: '#1B1613', glow: '#1B1613', surface: '#26201C', 'surface-2': '#312924', line: '#4C3F37', text: '#F8F1E6', muted: '#C2B1A2', ink: '#1B1206', day: '#F6B62A', day2: '#F0932B', night: '#6BA6EC', night2: '#2F62B8', off: '#3D8F5A', home: '#74D48C', travel: '#F0603A', pj: '#A583D6' }) + '}',
    'body.w-space{' + vars({ bg: '#140F26', bg2: '#140F26', glow: '#140F26', surface: '#1E1838', 'surface-2': '#292048', line: '#43396E', text: '#F3F0FF', muted: '#B3ABD6', ink: '#1C0D12', day: '#FF9E6B', day2: '#FF7E5B', night: '#8F9BFF', night2: '#5B6CF0', off: '#1F8FB3', home: '#62D6F3', travel: '#D65DB1', pj: '#9A7BF0' }) + '}',
    'body.w-monster{' + vars({ bg: '#1D0F24', bg2: '#1D0F24', glow: '#1D0F24', surface: '#2B1935', 'surface-2': '#382143', line: '#5B3869', text: '#FFF4DE', muted: '#D0B2D3', ink: '#260A2A', day: '#FFCB2E', day2: '#FF9A2E', night: '#A583F2', night2: '#6A3FD0', off: '#2F9C72', home: '#5FDDA6', travel: '#FF4D5E', pj: '#3FB7C9' }) + '}',
    '@font-face{font-family:"Camp Display";src:url(fonts/camp.woff2) format("woff2");font-display:swap}@font-face{font-family:"Waste Display";src:url(fonts/waste.woff2) format("woff2");font-display:swap}@font-face{font-family:"West Display";src:url(fonts/west.woff2) format("woff2");font-display:swap}',
    'body.w-camp{' + vars({ bg: '#132320', bg2: '#132320', glow: '#132320', surface: '#1B302C', 'surface-2': '#243D38', line: '#3A5A53', text: '#FFF6E2', muted: '#B2CBC2', ink: '#24140C', day: '#F3B63A', day2: '#F08F3A', night: '#6FB2E6', night2: '#2E6FA3', off: '#3E9A6A', home: '#7BDCA4', travel: '#D9402F', pj: '#C77BB0' }) + '}',
    'body.w-waste{' + vars({ bg: '#1F120C', bg2: '#1F120C', glow: '#1F120C', surface: '#2C1B12', 'surface-2': '#392418', line: '#5A3A28', text: '#FFF0D9', muted: '#D0AE92', ink: '#240F07', day: '#F2A03A', day2: '#E36F2A', night: '#A592E6', night2: '#5B4A8C', off: '#4F9440', home: '#9BD86F', travel: '#D8553A', pj: '#B5A17E' }) + '}',
    'body.w-west{' + vars({ bg: '#20130F', bg2: '#20130F', glow: '#20130F', surface: '#2E1D17', 'surface-2': '#3B271F', line: '#5E4133', text: '#FFF2DB', muted: '#D2B49A', ink: '#26110B', day: '#E9A93C', day2: '#D97F33', night: '#86A8EA', night2: '#3C5E9E', off: '#74893A', home: '#BCD468', travel: '#D8613C', pj: '#C48FBE' }) + '}',
    'body.world{background:var(--bg);--ink-sky:#fff;padding-bottom:calc(92px + env(safe-area-inset-bottom))}',
    'body.world .wrap{position:relative;z-index:1}',
    // the painted scene: full width, behind everything, shorter on the other tabs
    '#wdScene{display:none;position:absolute;top:0;left:0;right:0;overflow:hidden;z-index:0}body.world #wdScene{display:block}#wdScene canvas{position:absolute;top:0;left:0;display:block}',
    'body.world:not(.on-roster) #wdScene{height:calc(74px + env(safe-area-inset-top))!important}',
    // top line sits on the sky
    'body.world header{padding:calc(16px + env(safe-area-inset-top)) 0 0;margin:0;min-height:calc(60px + env(safe-area-inset-top))}body.world:not(.on-roster) header{margin-bottom:32px}',
    'body.world .brandTop{display:none}body.world .brandBot{margin:0;font:400 20px/1 var(--disp);letter-spacing:0;background:none;color:var(--ink-sky);-webkit-text-fill-color:var(--ink-sky);transition:color .3s}',
    'body.w-pit .brandBot{font-weight:900!important;font-size:27px!important}body.w-space .brandBot{font-size:15px!important}body.world .brandBot{white-space:nowrap}body.w-camp .brandBot{font-size:23px!important}body.w-monster .brandBot{font-size:17px!important}@media(max-width:374px){body.world .brandBot{font-size:16px!important}body.w-pit .brandBot{font-size:22px!important}body.w-monster .brandBot{font-size:14px!important}body.w-space .brandBot{font-size:11.5px!important}}',
    'body.world .viewBanner{background:var(--surface);color:var(--text);border:0;border-radius:14px;margin:8px 0 12px}html.world{scroll-padding-bottom:calc(84px + env(safe-area-inset-bottom))}',
    'body.world #hellFrame,body.world #bossFrame{height:calc(100dvh - 236px)!important;min-height:420px!important}',   // room for the bottom tabs
    '.wd-top{display:none;gap:8px}body.world .wd-top{display:flex}',
    'body.world .wd-top button,body.world #editBtn{min-height:44px;min-width:44px;padding:0 15px;border:0;border-radius:22px;background:rgba(20,14,16,.78);color:#fff;font:600 14px/1 Archivo,system-ui,sans-serif;letter-spacing:0;text-transform:none;cursor:pointer}',
    // headline
    '.wd-head{display:none;color:var(--ink-sky);height:134px;padding-top:6px;transition:color .3s}body.world .wd-head{display:block}',
    '.wd-lock{display:flex;align-items:center;gap:12px;height:100px;font-family:var(--disp)}.wd-n{line-height:.78}.wd-n:empty{display:none}.wd-ab{line-height:.94}.wd-ab span{display:block;white-space:nowrap}',
    'body.w-pit .wd-lock{font-weight:900}body.w-monster .wd-lock{transform:rotate(-3deg);transform-origin:left center}',
    '.wd-sub{margin:7px 0 0;font:600 15px/1.35 Archivo,system-ui,sans-serif}',
    'body.world .ringbox{margin:84px 0 0}body.world .ring{overflow:visible}',
    // tyre lettering and hub
    'body.world .ring text{font-family:Archivo,system-ui,sans-serif;font-weight:700;font-size:9.4px;fill:#EFE8DC}body.world .ring text.now{fill:var(--day);font-weight:800}body.world .ring text.seglab{font-size:12.5px;font-weight:800;fill:#fff}',
    'body.world .core .kicker,body.world .core .sub{font:600 13px/1.25 Archivo,system-ui,sans-serif;letter-spacing:0;text-transform:none;color:#CFC6BC}body.world .core .big{font-family:var(--disp);font-size:var(--corebig);line-height:1;margin:5px 0 4px}body.w-pit .core .big{font-weight:900}body.world .core{padding:0 88px}body.world .core.hasPhoto .big{font-size:calc(var(--corebig)*.58)}',
    'body.world #wsBar{min-height:52px!important;margin:16px 0 0!important;display:flex;align-items:center;justify-content:center}body.world #wsBar span{font-size:15px!important;color:#F4E9DC!important}body.world #wsToday{min-height:44px;background:rgba(20,14,16,.78)!important;border-color:transparent!important;color:#fff!important;font-size:15px!important;padding:0 18px!important}',
    '.wd-poster{display:none}body.world .wd-poster{display:block;width:100%;min-height:56px;margin:14px 0 4px;border:0;border-radius:12px;background:var(--day);color:var(--ink);font:900 24px/1 var(--disp);cursor:pointer}body.w-space .wd-poster{font-size:15px;font-weight:400}body.w-monster .wd-poster,body.w-west .wd-poster{font-size:19px;font-weight:400}body.w-camp .wd-poster,body.w-waste .wd-poster{font-weight:400}',
    // tabs along the bottom
    'body.world nav#mainNav{position:fixed;z-index:50;left:0;right:0;bottom:0;margin:0;padding:6px 6px calc(6px + env(safe-area-inset-bottom));border:0;border-top:1px solid var(--line);border-radius:0;background:var(--surface);max-width:none;justify-content:center;grid-template-columns:repeat(7,minmax(0,72px))}',
    'body.world nav#mainNav button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;min-height:54px;padding:0;border:0;border-radius:12px;font:600 12px/1 Archivo,system-ui,sans-serif;letter-spacing:0;text-transform:none;color:var(--muted)}body.world nav#mainNav button[aria-selected=true]{background:var(--day);color:var(--ink);box-shadow:none}',
    'nav#mainNav svg{display:none}body.world nav#mainNav svg{display:block;width:23px;height:23px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    'body.world .gr-wrap{margin:12px 0 14px}body.world .gr-share{min-height:44px;padding:0 18px;font-size:15px}body.world .gr-badge{min-height:44px;padding:0 14px;font-size:14px}body.world #segCasual,body.world #segPerm,body.world #skSingle,body.world #skMulti,body.world [data-sub],body.world .wx-gps,body.world .wx-card button,body.world #wokeDay{min-height:44px}body.world .u2,body.world .td,body.world .quota,body.world .fmeta,body.world .mono,body.world .lab,body.world .packList{font-size:13px!important}body.world .ghost.aTravel{color:#1a0b06}body.world #tab-skills label,body.world #tab-skills .pl{font-size:13px}body.world .gr-toast{bottom:calc(92px + env(safe-area-inset-bottom))}body.world h2{font:700 19px/1.2 Archivo,system-ui,sans-serif;letter-spacing:0;text-transform:none;color:var(--text)}',
    // the older buttons and small labels further down, in plain sentence case to match
    'body.world button.ghost,body.world label.ghost,body.world button.solid,body.world #photoRow label,body.world #photoRow button{font:700 15px/1.15 Archivo,system-ui,sans-serif;letter-spacing:0;text-transform:none;border:0;border-radius:12px;min-height:48px;background:var(--acc,var(--day));box-shadow:none;text-shadow:none}body.world button.solid{color:var(--ink)}body.world button.ghost::before,body.world label.ghost::before,body.world #photoRow label::before,body.world #photoRow button::before{display:none}',
    'body.world .preset,body.world .mach,body.world .cell .lab,body.world .theme .tn,body.world .subhead,body.world .legend div,body.world .upday,body.world .upmeta,body.world .payhero .lab,body.world .count .u,body.world table,body.world .crewIn{font-family:Archivo,system-ui,sans-serif;letter-spacing:0;text-transform:none}body.world .preset,body.world .mach{font-size:14px;font-weight:600;min-height:40px}body.world .cell .lab,body.world .subhead,body.world .legend div,body.world .payhero .lab,body.world .count .u{font-size:13px}body.world .upday,body.world .upmeta{font-size:13.5px}body.world .theme .tn{font-size:12px}body.world .cell,body.world .payhero,body.world .count,body.world .verdict{border-radius:12px}',
    'body.world .subtabs button,body.world .seg button{font-family:Archivo,system-ui,sans-serif;font-size:14px;letter-spacing:0;text-transform:none}',
    // mode picker and poster sheet
    '.wd-sheet{position:fixed;inset:0;z-index:9990;display:flex;align-items:flex-end;justify-content:center;background:rgba(8,5,8,.72)}.wd-in{width:100%;max-width:480px;max-height:94vh;overflow:auto;padding:18px 18px calc(20px + env(safe-area-inset-bottom));border-radius:20px 20px 0 0;background:var(--surface);color:var(--text)}',
    '.wd-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 14px}.wd-bar h3{margin:0;font:800 21px/1.1 Archivo,system-ui,sans-serif}.wd-b{min-height:46px;padding:0 18px;border-radius:12px;border:1px solid var(--line);background:var(--surface-2);color:var(--text);font:700 15px/1.1 Archivo,system-ui,sans-serif;cursor:pointer}.wd-b.go{border:0;background:var(--day);color:var(--ink)}',
    '.wd-modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}.wd-modes button{padding:0;border:3px solid transparent;border-radius:12px;overflow:hidden;background:var(--surface-2);color:var(--text);cursor:pointer;font:700 13px/1.2 Archivo,system-ui,sans-serif}.wd-modes button[aria-pressed=true]{border-color:var(--day)}.wd-modes canvas{display:block;width:100%}.wd-modes span{display:block;padding:9px 3px;min-height:49px;display:grid;place-items:center}',
    '.wd-row{display:flex;flex-wrap:wrap;gap:10px;margin-top:14px}.wd-row>*{flex:1 1 140px}.wd-ck{display:flex;align-items:center;gap:10px;min-height:46px;font:600 15px/1.2 Archivo,system-ui,sans-serif}.wd-ck input{width:22px;height:22px;accent-color:var(--day);flex:none}',
    '.wd-pic{display:block;width:100%;max-width:330px;margin:0 auto;border-radius:10px;-webkit-touch-callout:default}.wd-field{display:block;margin-top:14px;font:600 15px/1.3 Archivo,system-ui,sans-serif}.wd-field input{display:block;width:100%;min-height:46px;margin-top:6px;padding:0 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:600 16px/1 Archivo,system-ui,sans-serif}.wd-tip{margin:12px 0 0;font:500 14px/1.45 Archivo,system-ui,sans-serif;color:var(--muted)}',
    // photo backgrounds: soft shadow so the headline reads on any picture, and the picker's sections
    'body.photo.on-roster .wd-head,body.photo.on-roster .brandBot{text-shadow:0 2px 14px rgba(0,0,0,.6),0 1px 2px rgba(0,0,0,.45)}',
    '.wd-in h4{margin:18px 0 10px;font:800 16px/1.2 Archivo,system-ui,sans-serif}.wd-in h4:first-of-type{margin-top:0}.wd-modes img{display:block;width:100%;aspect-ratio:11/16;object-fit:cover;background:var(--surface)}.wd-add{display:flex;align-items:center;justify-content:center;width:100%;aspect-ratio:11/16;font:300 46px/1 Archivo,system-ui,sans-serif;color:var(--muted)}',
    '.wd-top button:focus-visible,.wd-poster:focus-visible,.wd-sheet button:focus-visible{outline:3px solid var(--night);outline-offset:2px}',
    '@media(max-width:389px){.wd-top{gap:5px}body.world .wd-top button,body.world #editBtn{padding:0 11px}}'
  ].join('\n');
  document.head.appendChild(css);

  /* ==========================================================================
     4. THE TYRE. index.html's drawRing() asks for these pieces while a world is on.
     Units are the wheel's own 300 x 300 box.
     ========================================================================== */
  function lugs() {                                        // chunky tread blocks, one path, turns with the wheel
    var d = '', n = 40, i;
    for (i = 0; i < n; i++) {
      var a = i / n * Math.PI * 2, p = [[-9.4, 137], [5.8, 137], [9.4, 152], [-5.4, 152]].map(function (q) { return (150 + Math.sin(a) * q[1] + Math.cos(a) * q[0]).toFixed(1) + ' ' + (150 - Math.cos(a) * q[1] + Math.sin(a) * q[0]).toFixed(1); });
      d += 'M' + p.join('L') + 'Z';
    }
    return d;
  }
  var LUGS = lugs(), NUTS = '', q;
  for (q = 0; q < 20; q++) NUTS += '<circle cx="' + (150 + Math.cos(q / 20 * 6.2832) * 74.5).toFixed(1) + '" cy="' + (150 + Math.sin(q / 20 * 6.2832) * 74.5).toFixed(1) + '" r="2.8"/>';
  var tyre = {
    still: function () {
      return '<defs><radialGradient id="wdR" cx=".36" cy=".3" r=".78"><stop offset="0" stop-color="#4E4B4D"/><stop offset=".7" stop-color="#2C2A2C"/><stop offset="1" stop-color="#151415"/></radialGradient>' +
        '<linearGradient id="wdM" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#EFEAE0"/><stop offset=".5" stop-color="#8B867F"/><stop offset="1" stop-color="#D6D0C5"/></linearGradient></defs>';
    },
    turning: function () {                                 // tread and wheel nuts turn, light stays put
      return '<path d="' + LUGS + '" fill="#1B1A1C"/><circle cx="150" cy="150" r="145.5" fill="url(#wdR)"/><g fill="none" stroke="#fff" stroke-opacity=".11" stroke-width="1.6"><circle cx="150" cy="150" r="140"/><circle cx="150" cy="150" r="113.5"/></g>' +
        '<circle cx="150" cy="150" r="85" fill="url(#wdM)"/><circle cx="150" cy="150" r="80" fill="#4B4744"/><g fill="#DCD6CB">' + NUTS + '</g><circle cx="150" cy="150" r="68.5" fill="#211E1D"/>';
    },
    paint: function (t) { return MODES[mode].seg[t]; },   // solid day colours, so white letters read on all but D
    marker: function () { return '<path d="M150 12 L137 -13 L163 -13 Z" fill="var(--day)" stroke="#17120F" stroke-width="3" stroke-linejoin="round"/>'; }
  };

  /* ==========================================================================
     5. PAGE PIECES
     ========================================================================== */
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  var scene = el('div'); scene.id = 'wdScene'; scene.setAttribute('aria-hidden', 'true');
  var cv = scene.appendChild(el('canvas')), cx = cv.getContext('2d'); body.insertBefore(scene, body.firstChild);
  var head = el('div', 'wd-head', '<div class="wd-lock"><span class="wd-n"></span><span class="wd-ab"><span></span><span></span></span></div><p class="wd-sub"></p>');
  roster.insertBefore(head, ringbox);
  var top = el('div', 'wd-top'), modeBtn = top.appendChild(el('button', '', 'Modes')), edit = $('editBtn'); modeBtn.type = 'button';
  edit.parentNode.insertBefore(top, edit); top.appendChild(edit);
  var posterBtn = el('button', 'wd-poster', 'Make my movie poster'); posterBtn.type = 'button';
  var wsBar = $('wsBar'); wsBar.parentNode.insertBefore(posterBtn, wsBar.nextSibling);
  // The trial strip, "Send to a mate" and the sample bar move under the tyre so the picture comes first
  var home = {}; ['.pw-strip', '.gr-wrap'].forEach(function (c) { var e = document.querySelector(c); if (e) home[c] = { e: e, p: e.parentNode, n: e.nextSibling }; });
  function place() {
    var on = mode !== 'classic', f = $('fatigue');
    Object.keys(home).forEach(function (c) { var h = home[c]; if (!h.e.isConnected) return; if (on) posterBtn.parentNode.insertBefore(h.e, c === '.pw-strip' ? posterBtn : posterBtn.nextSibling); else h.p.insertBefore(h.e, h.p.querySelector(':scope>nav')); });   // the trial card goes first, straight under the tyre
    if (f) { if (on) posterBtn.parentNode.insertBefore(f, posterBtn.nextSibling); else roster.insertBefore(f, head); }   // "Before you drive" stays right under the tyre
    var bar = document.querySelector('.ht-bar'); if (bar && on) roster.insertBefore(bar, head);
  }
  var ICON = {
    roster: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.4"/><path d="M12 3v5.6M12 15.4V21M3 12h5.6M15.4 12H21"/>',
    pay: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.4 12h.01M17.6 12h.01"/>',
    log: '<path d="M9 4 4 20M15 4l5 16M12 5v2.6M12 11v2.6M12 17v2.6"/>',
    fit: '<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',
    skills: '<path d="M4 17a8 8 0 0 1 16 0M2.6 17h18.8M9.6 9.4V6h4.8v3.4"/>',
    docs: '<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6"/>',
    crib: '<path d="M5 9h11v6.5A4.5 4.5 0 0 1 11.500 20h-2A4.500 4.500 0 0 1 5 15.500zM16 10.500h1.500a2.500 2.500 0 0 1 0 5H16M8.500 3v2.500M12.500 3v2.500"/>'
  };
  document.querySelectorAll('#mainNav button').forEach(function (b) {
    b.insertAdjacentHTML('afterbegin', '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICON[b.dataset.tab] || '') + '</svg>');
    b.addEventListener('click', function () { tabState(); size(); });
  });
  function tabState() { body.classList.toggle('on-roster', roster.classList.contains('on')); }

  /* ==========================================================================
     6. THE SCENE: one still picture per kind of day, cross-faded, moving bits on top
     ========================================================================== */
  var L = null, dpr = 1, still = {}, now = null, was = null, fade = 1, showing = 0, raf = 0, last = 0, clock = 0;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;

  function size() {
    if (mode === 'classic') return;
    if (!roster.classList.contains('on')) { if (fade < 1) { fade = 1; draw(); } return; }   // other tabs show a strip of sky: finish any fade first
    var b = svg.getBoundingClientRect(), h = head.getBoundingClientRect(), oy = body.getBoundingClientRect().top, W = document.documentElement.clientWidth;
    if (!b.width) return;
    var R = b.width * 152 / 300, ty = b.top - oy + b.height / 2, u = R / 177, G = ty + R - 5 * u, H = Math.round(G + 104 * u);
    var n = { W: W, H: H, cx: b.left + b.width / 2, ty: ty, R: R, u: u, TT: ty - R, G: G, S0: h.bottom - oy };
    if (L && n.W === L.W && n.H === L.H && Math.abs(n.ty - L.ty) < .5) { run(); return; }
    L = n; still = {}; dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.width = W + 'px'; cv.style.height = scene.style.height = H + 'px';
    draw(); run();
  }
  function picture(t) {
    if (!still[t]) { var c = still[t] = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; var x = c.getContext('2d'); x.scale(dpr, dpr); S.paint(x, mode, t, L); }
    return still[t];
  }
  function layer(t, a) { cx.globalAlpha = a; cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(picture(t), 0, 0); cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function draw() {
    if (!L || !now) return;
    if (was && fade < 1) { layer(was, 1); layer(now, fade); } else layer(now, 1);
    cx.globalAlpha = 1; if (fade >= 1) S.live(cx, mode, now, L, calm ? .35 : clock);
  }
  function frame(t) {                                      // about 30 pictures a second, and only while it can be seen
    raf = 0; if (!wanted()) return;
    var dt = Math.min(.1, (t - last) / 1000);
    if (t - last > 30) { last = t; clock += dt; if (fade < 1) fade = Math.min(1, fade + dt / .28); draw(); }
    raf = requestAnimationFrame(frame);
  }
  function wanted() { return mode !== 'classic' && !document.hidden && roster.classList.contains('on') && L && window.scrollY < L.H && (!calm || fade < 1); }
  function run() { if (!raf && wanted()) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  window.addEventListener('scroll', run, { passive: true }); document.addEventListener('visibilitychange', run); window.addEventListener('resize', size);
  if (window.ResizeObserver) { var ro = new ResizeObserver(size); ro.observe(roster); }

  // Show the world for the day k days from today
  function show(k) {
    showing = k; if (mode === 'classic') return;
    var t = kind(k), M = MODES[mode], w = k ? { n: '', a: WORD[t].split(' ')[0], b: WORD[t].split(' ')[1] || (t === 'O' ? 'that day' : ''), sub: (k === 1 ? 'Tomorrow, ' : k === -1 ? 'Yesterday, ' : '') + day(k).toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/,/g, '') } : story();
    if (t === 'O' && RO.typeOn(day(k)) !== 'O') {          // rostered on, but leave is booked: say so in both places
      if (k) w.a = 'On leave'; $('coreBig').textContent = 'Leave'; $('coreBig').style.color = 'var(--home)';
    }
    if (t !== now) { was = now; now = t; fade = was && !calm ? 0 : 1; }
    body.style.setProperty('--ink-sky', S.worlds[mode].ink[t]);
    var N = head.querySelector('.wd-n'), ab = head.querySelectorAll('.wd-ab span');
    N.innerHTML = w.n === '' ? '' : w.n + '<span></span>'; N.style.fontSize = (String(w.n).length > 1 ? .86 : 1) * M.num + 'px';
    ab[0].textContent = w.a; ab[1].textContent = w.b; ab[0].parentNode.style.fontSize = M.big + 'px';
    // two-figure countdowns: shrink the line-up to fit narrow phones
    var room = head.clientWidth, used = ab[0].parentNode.offsetLeft - head.querySelector('.wd-lock').offsetLeft + Math.max(ab[0].getBoundingClientRect().width, ab[1].getBoundingClientRect().width), z = room && used > room * .97 ? room * .97 / used : 1;
    if (z < 1) [N, ab[0].parentNode].forEach(function (e) { e.style.fontSize = parseFloat(e.style.fontSize) * z + 'px'; });
    head.querySelector('.wd-sub').textContent = w.sub; draw(); run();
  }

  /* ---------- the click as each day goes past (follows the phone's silent switch) ---------- */
  var ac = null;
  function tick() {
    if (read(TICK) === '0' || !ac || ac.state !== 'running') return;
    var t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = 'square'; o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(70, t + .03);
    g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.0001, t + .045); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + .05);
  }
  svg.addEventListener('pointerdown', function () { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) { ac = null; } });

  /* ---------- listen in on the wheel: same object wheelspin.js uses ---------- */
  var pv = api.preview, so = api.setOffset;
  api.preview = function (k) { pv(k); if (mode !== 'classic') { if (k !== showing) tick(); show(k); } };
  api.setOffset = function (k) { so(k); show(k); };
  var ht = window.seHomeTools;                             // index.html calls this after every roster change
  window.seHomeTools = function () { if (ht) ht(); place(); show(api.offset()); size(); };
  document.addEventListener('click', function () { setTimeout(function () { if (mode !== 'classic') { place(); show(api.offset()); } }, 160); });  // leave added, sample bar opened or closed

  /* ==========================================================================
     7. SWITCHING MODE
     ========================================================================== */
  function set(m, first) {
    mode = m; if (!first) write(KEY, m);
    var on = m !== 'classic'; ORDER.forEach(function (k) { body.classList.toggle('w-' + k, k === skin(m)); }); body.classList.toggle('photo', !!PHOTO[m]); body.classList.toggle('world', on); document.documentElement.classList.toggle('world', on);
    window.seTyre = on ? tyre : null; still = {}; L = null; was = null; now = null; fade = 1;
    if (on) {
      body.style.setProperty('--disp', '"' + MODES[m].font + '",Impact,sans-serif'); body.style.setProperty('--corebig', { pit: '58px', space: '25px', monster: '34px', camp: '46px', waste: '40px', west: '32px' }[skin(m)]);
      if (document.fonts) Promise.all([document.fonts.load('900 40px "' + MODES[m].font + '"'), document.fonts.load('900 13px "Pit Display"')]).then(function () { still = {}; size(); show(showing); });   // road signs use Pit Display
    }
    if (!on) { body.style.removeProperty('--disp'); body.style.removeProperty('--corebig'); }   // Classic keeps its own lettering
    var hint = document.querySelector('#wsBar span'); if (hint) hint.textContent = '↻ Spin the ' + (on ? 'tyre' : 'wheel') + ' to look ahead';
    tabState(); place(); api.setOffset(api.offset()); size();
  }

  function sheet(title) {
    var o = el('div', 'wd-sheet', '<div class="wd-in" role="dialog" aria-modal="true"><div class="wd-bar"><h3></h3><button type="button" class="wd-b">Close</button></div></div>');
    o.querySelector('h3').textContent = title; body.appendChild(o);
    function shut() { o.remove(); } o.shut = shut;
    o.querySelector('.wd-b').addEventListener('click', shut); o.addEventListener('click', function (e) { if (e.target === o) shut(); });
    o.box = o.firstChild; return o;
  }
  // A layout for a picture of any size, tyre included
  function frameOf(W, H, ty, R, S0) { return { W: W, H: H, cx: W / 2, ty: ty, R: R, u: R / 177, TT: ty - R, G: ty + R - 5 * R / 177, S0: S0 }; }
  function cycle() { var p = RO.get().pattern.split(''), out = [], i; for (i = 0; i < p.length; i++) out.push(kind(i)); return out; }

  modeBtn.addEventListener('click', function () { pick(); });
  function pick() {                                        // the titles need every mode's lettering first
    Promise.all(ORDER.map(function (m) { return document.fonts ? document.fonts.load('900 40px "' + MODES[m].font + '"') : 0; })).catch(function () {}).then(picker);
  }
  function picker() {
    var o = sheet('Pick your background'), g, b;
    if (PH) {                                              // real places first, then the painted worlds
      o.box.appendChild(el('h4', '', 'Real places')); g = o.box.appendChild(el('div', 'wd-modes'));
      var file = o.box.appendChild(el('input')), say = o.box.appendChild(el('p', 'wd-tip')); file.type = 'file'; file.accept = 'image/*'; file.style.display = 'none'; file.id = 'wdMine';
      file.addEventListener('change', function () { if (file.files[0]) PH.save(file.files[0], function (note) { if (note && !PH.mine()) { say.textContent = note; return; } set('ph-mine'); if (note) say.textContent = note; else { o.shut(); window.scrollTo(0, 0); } }); file.value = ''; });
      var tile = function (id, name, pic, tap) {
        b = g.appendChild(el('button')); b.type = 'button'; b.setAttribute('aria-pressed', id === mode);
        if (pic) { var i = b.appendChild(el('img')); i.alt = ''; i.src = pic; } else b.appendChild(el('span', 'wd-add', '+'));
        b.appendChild(el('span', '', name)); b.addEventListener('click', tap || function () { set(id); o.shut(); window.scrollTo(0, 0); });
      };
      tile('ph-mine', 'My photo', PH.mine(), PH.mine() ? null : function () { file.click(); });
      PH.places.forEach(function (p) { tile(p.id, p.name, p.tile); });
      if (PH.mine()) { b = o.box.appendChild(el('button', 'wd-b', 'Change my photo')); b.type = 'button'; b.style.marginTop = '12px'; b.addEventListener('click', function () { file.click(); }); }
      o.box.appendChild(el('h4', '', 'Painted'));
    }
    g = o.box.appendChild(el('div', 'wd-modes'));
    ORDER.forEach(function (m) {
      var b = g.appendChild(el('button')), c = b.appendChild(el('canvas')), x; b.type = 'button'; b.setAttribute('aria-pressed', m === mode);
      c.width = 330; c.height = 480; x = c.getContext('2d'); S.paint(x, m, m === 'space' ? 'N' : 'D', frameOf(330, 480, 322, 122, 128)); S.live(x, m, m === 'space' ? 'N' : 'D', frameOf(330, 480, 322, 122, 128), 2.3); S.tyre(x, 165, 322, 122, cycle(), MODES[m].seg);
      lettering(x, m, MODES[m].title, 165, 34, 290, 62, S.worlds[m].ink[m === 'space' ? 'N' : 'D']);
      b.appendChild(el('span', '', MODES[m].name)); b.addEventListener('click', function () { set(m); o.shut(); window.scrollTo(0, 0); });
    });
    var r = o.box.appendChild(el('div', 'wd-row'));
    var k = r.appendChild(el('label', 'wd-ck', '<input type="checkbox"> Click as it spins')), i = k.querySelector('input'); i.checked = read(TICK) !== '0'; i.addEventListener('change', function () { write(TICK, i.checked ? '1' : '0'); });
  }

  /* ==========================================================================
     8. POSTER MAKER (1080 x 1350: fills a Facebook or Instagram post)
     ========================================================================== */
  // Centred display lettering, shrunk to fit the width
  function lettering(x, m, lines, cx0, y, maxW, px, col) {
    x.save(); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'top';
    var f = function (z) { return (skin(m) === 'pit' ? '900 ' : '400 ') + z + 'px "' + MODES[m].font + '",Impact,sans-serif'; }, z = px;
    x.font = f(z); var w = Math.max.apply(null, lines.map(function (t) { return x.measureText(t).width; })); if (w > maxW) z = z * maxW / w; x.font = f(z);
    lines.forEach(function (t, i) { x.fillText(t, cx0, y + i * z * .98); }); x.restore(); return y + lines.length * z * .98;
  }
  function poster(name, photo, done) {
    var M = MODES[mode], c = document.createElement('canvas'), x = c.getContext('2d'), t = kind(0), st = story(), ink = S.worlds[mode].ink[t], W = 1080, H = 1350, F = 'Archivo,system-ui,sans-serif';
    c.width = W; c.height = H;
    Promise.all([document.fonts ? document.fonts.load('900 90px "' + M.font + '"') : 0, document.fonts ? document.fonts.load('800 40px Archivo') : 0]).catch(function () {}).then(function () {
      var R = 342, ty = 772, l = frameOf(W, 1212, ty, R, 372); x.fillStyle = S.worlds[mode].bg; x.fillRect(0, 0, W, H); S.paint(x, mode, t, l); S.live(x, mode, t, l, 2.35); S.tyre(x, W / 2, ty, R, cycle(), M.seg);
      x.fillStyle = S.worlds[mode].bg; x.fillRect(0, 1210, W, H - 1210);
      // headline: the countdown itself
      var y = 58, one = (st.n === '' ? '' : st.n + ' ') + st.a; x.textAlign = 'center'; x.textBaseline = 'top'; lettering(x, mode, [one, st.b], W / 2, y, 960, { pit: 152, space: 92, monster: 122, camp: 140, waste: 124, west: 112 }[skin(mode)], ink);
      // hub: photo if they asked for it, otherwise today's shift
      x.save(); x.beginPath(); x.arc(W / 2, ty, R * .44, 0, 7); x.clip();
      if (photo) { var z = Math.min(photo.naturalWidth, photo.naturalHeight); x.drawImage(photo, (photo.naturalWidth - z) / 2, (photo.naturalHeight - z) / 2, z, z, W / 2 - R * .44, ty - R * .44, R * .88, R * .88); }
      x.restore(); if (!photo) lettering(x, mode, WORD[t].split(' ')[1] ? WORD[t].split(' ') : [WORD[t]], W / 2, ty - (WORD[t].split(' ')[1] ? (skin(mode) === 'pit' ? 88 : 60) : (skin(mode) === 'pit' ? 50 : 34)), 250, skin(mode) === 'pit' ? 92 : mode === 'camp' ? 66 : 54, { D: M.seg.D, N: '#A9C4FF', O: '#7BE09A', T: '#FF8A6B', P: '#CDB4FF' }[t]);
      // billing block
      x.textAlign = 'center'; x.fillStyle = '#FFF6E8'; if (name) { x.font = '800 46px ' + F; x.fillText('Starring ' + name, W / 2, 1150, 980); }
      x.font = '600 35px ' + F; x.fillText(M.tag, W / 2, name ? 1214 : 1186, 980);
      x.fillStyle = M.seg.D; x.font = '800 38px ' + F; x.fillText('When are you home? ' + URL_SHOWN, W / 2, 1278, 1020);
      done(c);
    });
  }
  posterBtn.addEventListener('click', function () {
    var o = sheet('Your movie poster'), img = o.box.appendChild(el('img', 'wd-pic')), blob = null, ph = $('corePhoto'), has = $('core').classList.contains('hasPhoto') && ph && ph.src; img.alt = 'Your countdown as a movie poster';
    var f = o.box.appendChild(el('label', 'wd-field', 'Starring<input type="text" maxlength="24" placeholder="Your name (optional)" autocomplete="off">')), inp = f.querySelector('input'), ck = null, wait = 0;
    if (has) { ck = o.box.appendChild(el('label', 'wd-ck', '<input type="checkbox"> Put my why photo in the middle')).querySelector('input'); ck.addEventListener('change', make); }   // off unless they tick it: the picture may go public
    var r = o.box.appendChild(el('div', 'wd-row')), go = r.appendChild(el('button', 'wd-b go', 'Send poster')), tip = o.box.appendChild(el('p', 'wd-tip', 'Or hold your finger on the poster to save it.')); go.type = 'button';
    function make() { poster(inp.value.trim(), ck && ck.checked ? ph : null, function (c) { img.src = c.toDataURL('image/jpeg', .92); c.toBlob(function (b) { blob = b; }, 'image/jpeg', .92); }); }
    inp.addEventListener('input', function () { clearTimeout(wait); wait = setTimeout(make, 350); }); make();
    go.addEventListener('click', function () {             // the share sheet must open straight from the tap
      if (window.seSave && blob) { window.seSave(blob).then(function () { tip.textContent = 'Saved. Post it from there.'; }, function () { tip.textContent = 'Couldn\u2019t save it here. Hold your finger on the poster to save it, or take a screenshot.'; }); return; }   // private preview only
      var file = blob && window.File ? new File([blob], 'Shift Engine poster.jpg', { type: 'image/jpeg' }) : null;
      var data = file && navigator.canShare && navigator.canShare({ files: [file] }) ? { files: [file], text: 'When are you home? ' + URL_SHARE } : null;
      if (!data) { tip.textContent = 'This browser can\u2019t send it straight from here. Hold your finger on the poster, tap Save to Photos, then post it.'; return; }
      navigator.share(data).catch(function (e) { if (e && e.name !== 'AbortError') tip.textContent = 'Couldn\u2019t open sharing here. Hold your finger on the poster, tap Save to Photos, then post it.'; });
    });
  });

  // For talk.js: change mode, open the poster, turn the tyre to a day (within the wheel's own limits)
  window.seWorlds = {
    set: function (m) { if (MODES[m]) set(m); }, name: function (m) { return MODES[m] ? MODES[m].name : 'Classic'; },
    refresh: function () { still = {}; draw(); run(); },   // photos.js: the picture has arrived
    poster: function () { posterBtn.click(); }, turnTo: function (k) { if (mode !== 'classic' && k >= -365 && k <= 730) { api.setOffset(k); if (api.repaint) api.repaint(); } }
  };
  set(mode, true);

})();
