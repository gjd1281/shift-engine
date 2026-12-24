/* ============================================================================
   talk.js — the Talk button: ask the app about your roster    (23 Dec 2026)
   ----------------------------------------------------------------------------
   WHY: Gavin, 23 Dec 2026: "talk mode with Jarvis", then "What about the talk
        button?". The helper is called DUSTY, not Jarvis, because this app is
        sold and that name belongs to a film character.
   HOW IT WORKS
     - answer(words) reads the question and works it out from THIS phone's
       roster. No AI service, no cost, works with no signal once typed.
     - The mic uses the phone's own speech-to-text (SpeechRecognition). Some
       phones send that sound to Apple or Google to turn into words: the panel
       says so. No mic, or not allowed? Typing works, and so does the mic key on
       the phone's own keyboard.
     - It talks back with the phone's own voice, with a switch to turn it off.
   SAFETY: if the words sound like someone is struggling, it drops the jokes,
     stays silent (rooms at camp have thin walls) and opens the help lines.
   NEEDS: seRoster (index.html), seIsHome (hometools.js), seMates (mates.js),
     seWorlds (worlds.js) for changing mode and making a poster.
   ========================================================================== */
(function () {
  'use strict';
  var RO = window.seRoster; if (!RO) return;
  var VOICE = 'ultimate-shift-engine.voice', $ = function (id) { return document.getElementById(id); };
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function write(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked */ } }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  /* ==========================================================================
     1. DAYS
     ========================================================================== */
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function plus(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }                 // calendar days, daylight-saving safe
  function gap(d) { return Math.round((d - today()) / 864e5); }
  function kind(d) { return window.seIsHome && window.seIsHome(d) ? 'O' : RO.typeOn(d); }
  function leave(d) { return kind(d) === 'O' && RO.typeOn(d) !== 'O'; }
  function long(d) { var o = { weekday: 'long', day: 'numeric', month: 'long' }; if (d.getFullYear() !== today().getFullYear()) o.year = 'numeric'; return d.toLocaleDateString('en-AU', o).replace(/,/g, ''); }
  function next(test, from) { for (var i = from || 0; i < 800; i++) if (test(plus(today(), i))) return plus(today(), i); return null; }
  function num(n, one) { return n + ' ' + one + (n === 1 ? '' : 's'); }
  var ON = { D: 'on day shift', N: 'on night shift', P: 'on a PJ day', T: 'travelling', O: 'home' };

  var MON = 'jan feb mar apr may jun jul aug sep oct nov dec'.split(' '), DAY = 'sun mon tue wed thu fri sat'.split(' ');
  function easter(y) { var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30, e = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - d - c % 4) % 7, f = d + e - 7 * Math.floor((a + 11 * d + 22 * e) / 451) + 114; return new Date(y, Math.floor(f / 31) - 1, f % 31 + 1); }
  function nth(y, m, wd, n) { var d = new Date(y, m, 1); return new Date(y, m, 1 + (wd - d.getDay() + 7) % 7 + (n - 1) * 7); }
  function soon(make) { var y = today().getFullYear(), d = make(y); return d < today() ? make(y + 1) : d; }   // this year's, or next year's if it's gone
  var NAMED = [                                             // Australian dates people ask about
    [/christmas eve|xmas eve/, function (y) { return new Date(y, 11, 24); }], [/christmas|xmas/, function (y) { return new Date(y, 11, 25); }], [/boxing day/, function (y) { return new Date(y, 11, 26); }],
    [/new year'?s? eve|nye/, function (y) { return new Date(y, 11, 31); }], [/new year/, function (y) { return new Date(y, 0, 1); }], [/australia day/, function (y) { return new Date(y, 0, 26); }],
    [/valentine/, function (y) { return new Date(y, 1, 14); }], [/good friday/, function (y) { return plus(easter(y), -2); }], [/easter monday/, function (y) { return plus(easter(y), 1); }], [/easter/, easter],
    [/anzac/, function (y) { return new Date(y, 3, 25); }], [/mother'?s'? day/, function (y) { return nth(y, 4, 0, 2); }], [/father'?s'? day/, function (y) { return nth(y, 8, 0, 1); }],
    [/halloween/, function (y) { return new Date(y, 9, 31); }], [/melbourne cup|cup day/, function (y) { return nth(y, 10, 2, 1); }]
  ];
  // The day a question is about, or null
  function when(q) {
    var m, d, y, i; if (/day after tomorrow/.test(q)) return plus(today(), 2); if (/tomorrow/.test(q)) return plus(today(), 1); if (/\b(today|tonight|right now)\b/.test(q)) return today(); if (/yesterday/.test(q)) return plus(today(), -1);
    y = (q.match(/\b(20\d\d)\b/) || [])[1] || (/\bnext year\b/.test(q) ? String(today().getFullYear() + 1) : undefined);
    for (i = 0; i < NAMED.length; i++) if (NAMED[i][0].test(q)) return y ? NAMED[i][1](+y) : soon(NAMED[i][1]);
    var mo = '(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*';
    if ((m = q.match(new RegExp('\\b(\\d{1,2})(?:st|nd|rd|th)?(?: of)? ' + mo + '\\b'))) || (m = q.match(new RegExp('\\b' + mo + ' (?:the )?(\\d{1,2})(?:st|nd|rd|th)?\\b')))) {
      var dd = +(isNaN(m[1]) ? m[2] : m[1]), mm = MON.indexOf(isNaN(m[1]) ? m[1] : m[2]); d = function (yy) { return new Date(yy, mm, dd); };
      if (dd < 1 || dd > new Date(y ? +y : 2028, mm + 1, 0).getDate()) return null; return y ? d(+y) : soon(d);
    }
    if ((m = q.match(/\b(\d{1,2})[\/.](\d{1,2})(?:[\/.](\d{2,4}))?\b/)) && +m[2] <= 12 && +m[2] > 0 && +m[1] > 0 && +m[1] <= 31) { var yr = m[3] ? (+m[3] < 100 ? 2000 + +m[3] : +m[3]) : 0; if (+m[1] > new Date(yr || 2028, +m[2], 0).getDate()) return null; return yr ? new Date(yr, m[2] - 1, +m[1]) : soon(function (yy) { return new Date(yy, m[2] - 1, +m[1]); }); }   // day first, Australian way
    if ((m = q.match(/\bin (\d+|a|one|two|three|four|five|six) (day|week|month|sleep)/))) { var n = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 }[m[1]] || +m[1], t = today(); return m[2] === 'month' ? new Date(t.getFullYear(), t.getMonth() + n, t.getDate()) : plus(t, n * (m[2] === 'week' ? 7 : 1)); }
    if ((m = q.match(/\bthe (\d{1,2})(?:st|nd|rd|th)\b/)) && +m[1] >= 1 && +m[1] <= 31) return next(function (x) { return x.getDate() === +m[1]; });
    if ((m = q.match(/\b(next )?(sun|mon|tues?|wed(?:nes)?|thu(?:rs)?|fri|sat(?:ur)?)(?:day)?\b/))) { var w = DAY.indexOf(m[2].slice(0, 3)); d = next(function (x) { return x.getDay() === w; }, 1); return m[1] ? plus(d, 7) : d; }
    return null;
  }

  /* ==========================================================================
     2. ANSWERS. Returns { say: words, open: function to run, quiet: true = never read aloud }
     ========================================================================== */
  var JOKES = ['Why did the haul truck knock off early? It was wheely tyred.', 'What\u2019s a night shift operator\u2019s favourite date? The one with their pillow.', 'My crib lid\u2019s gone missing. I\u2019m not blaming the new starter, but he\u2019s got two.', 'The camp gym has a great machine. It does chips, chocolate and soft drink.', 'I asked the dozer how it was going. It said it was being pushed around.', 'How do you know someone works seven on, seven off? Don\u2019t worry, they\u2019ll tell you.'], joke = 0;
  // Struggling themselves / worried about someone. Checked before anything else, and kept WIDE on purpose:
  // opening the help page when it wasn't needed costs a tap, missing someone could cost far more.
  // 23 Dec 2026: rebuilt after the tester found plain cries for help that got a joke or a roster answer.
  // plain() irons out no-apostrophe typing and common misspellings before any of these are tried.
  function plain(q) {
    return q.replace(/\bwan+a\b/g, 'want to').replace(/\bgon+a\b/g, 'going to').replace(/\b(do|does|did|is|was|are|would|could|should|have|has)nt\b/g, '$1n\'t').replace(/\bcant\b|\bcan not\b|\bcannot\b/g, 'can\'t').replace(/\bwont\b/g, 'won\'t').replace(/\bdo not\b/g, 'don\'t')
      .replace(/\bi ?am\b|\bim\b/g, 'i\'m').replace(/\bi have\b|\bive\b/g, 'i\'ve').replace(/\blifes\b/g, 'life\'s').replace(/\bmy self\b/g, 'myself').replace(/\bsu[iy]?[csz]+[iy]?[csz]?[iy]?d(e|al|ed)?\b/g, 'suicid$1').replace(/\bdepr[ei]s+(ed|ion|ing)?\b/g, 'depress$1').replace(/\bstr[uo]g+[ae]?l(ing|ed|e)?\b/g, 'struggl$1').replace(/\banx[a-z]*|\baxiety\b/g, 'anxi');
  }
  var DANGER = new RegExp(['suicid', 'kill(ed|ing|s)? (my|him|her|them)sel', '\\bkms\\b', 'end(ed|ing)? (it all|my life|his life|her life|their life|things)', '(want|wants|wanted|wanting|going|ready|about|try|tried|trying|think|thinking|talk|talks|talking|plan|planning|feel like|threaten\\w*)( to| of| about)? (just )?end(ing)? it\\b', 'want (it|this) (all |just )?(to )?(end|stop|be over)', '(take|taking|took|taken) (my|his|her|their) (own )?life',
    '(want|wants|wanted|wanting|wish|wishes|going|rather|ready)( to| i was| i were| he was| she was)? (die|be dead|dead)\\b', 'better off (dead|without me)', '(don\'t|doesn\'t|didn\'t) want to (be here|be alive|be around|live|wake up|exist|go on)', '(never|not|n\'t) wak(e|ing) up', '(never|not|n\'t) (been )?born', 'want(s)? to disappear', '(reason|point)( to| in| of| for)?( me)? (live|living|life|go on|going on|being here|being alive|being around|carrying on|keep going|trying)\\b', '(no|what(\'s| is|s) the|(see|seeing) (the|a|any|much)) (reason|point)( (to|in|of) (it|it all|any of it|any of this|anything|this)| any ?more)? $', '(give|giving|given) up on (life|everything|it all|myself)', 'better (off )?without me',
    '(done|had enough|tired|sick|over|finished)( with| of)? (life|living|everything|being alive|being here|it all)\\b', 'life (is|\'s|isn\'t|ain\'t)?( not|n\'t)? ?worth', 'not worth living', '(no ?body|no ?one)( would|\'d| will| is going to|\'s going to)? miss me', '\\b(a|such a|just a) burden', '(no|can\'t see a|don\'t see a|can\'t see any) way out', 'end of (my|the|me) (rope|tether)', '(top|neck|cut|cutting|hurt|hurting|harm|harming|shoot|hang|do|off) (my|him|her|them)sel(f|ves)?', 'self.?harm', '\\boverdos', 'can\'t go on\\b',
    '(run|ran|drive|driving|crash|crashing|roll) (my|the|this|a)? ?(ute|truck|car|dumpy)? ?(off (the|a) |into a (tree|pole))', 'jump(ing)? off (the|a) '].join('|'));
  var TOUGH = new RegExp(['can\'t (cope|do this|take (it|this|much|any)|keep (doing|going)|stop crying)', '\\bcrying\\b', '(not|n\'t) (ok|okay|coping|myself|travelling|traveling|doing (so |too |real |very )?(good|well|great|flash))\\b', 'struggl', 'depress', '\\banxi', 'panic', 'hopeless', 'worthless', 'lonely', 'so alone', 'miserable', 'hate (my (life|job)|myself)', 'my life(\'s| is) (a joke|a mess|shit|crap|over|ruined|stuffed)', 'life sucks', '(no ?one|no ?body) (cares|gives a)', 'doing it (tough|hard)', '(dark|bad|rough) (place|patch|trot)', 'burn(t|ed) out', 'breaking (down|point)', 'falling apart', 'losing (it|my mind|the plot)',
    'mental health', 'help ?line', 'lifeline', 'beyond blue', 'need (some |real )?help (?!with|find|work|set|read|on |to |in |us|chang|log|add|get)', '\\bhelp me (?!with|find|work|set|read|on |to |in |chang|log|add|get|pick|see)', 'need (to talk|someone)', 'talk to someone', 'feel(ing|s)? (really |so |pretty |a bit |very )?(low|down|sad|shit|crap|terrible|awful|empty|numb|like (shit|crap|rubbish|nothing|a failure|giving up))', 'had enough $'].join('|'));
  // Someone has died. Not "is your mate in danger": they've lost them, and the lines are for the person asking too.
  var LOSS = /\b(he|she|they|mate|friend|brother|sister|dad|mum|father|mother|son|daughter|wife|husband|partner|cousin|uncle|bloke|fella|workmate|someone|crew)\b.{0,28}(killed (him|her|them)sel|took (his|her|their) own life|(died|dead) (by|from) suicid|suicided|passed away)|lost .{0,24}suicid/;
  // Whose trouble is it? Someone can mention a mate or partner and still be talking about themselves.
  var SELFD = /(kill|hurt|harm|cut|top|neck|do|off|hang|shoot)(ing)? myself|\bkms\b|(end|take|taking|ending) my (own )?life|miss me\b|without me\b|\bi('m|'ve| was)?\b ?(\w+ ){0,3}?(want|wish|going|feel like|thinking|ready|tired|sick|done|over|had enough|suicid|can't go on|don't want|can't see|burden|a burden|disappear|overdos)\b/;
  var SELFT = /\bi('m|'ve| feel| felt| can't)?\b.{0,30}(struggl|depress|anxi|not ok|n't ok|not coping|cope|crying|lonely|alone|low\b|down\b|sad\b|empty|numb|hopeless|worthless|miserable|go on\b|do this|hate|like (shit|crap|rubbish|nothing)|take (it|this|much))/;
  var WORRY = /(worried|concerned|worry|worrying|scared) (about|that|my|for|he|she|they)\b|look out for|help a mate|check on|\bi (think|reckon|know|heard) (my|he|she|they|the|a|one)\b/;
  var PERSON = /\b(my|a|our|one of the|the) (best |good |old |young )?(mates?|friend|wife|husband|partner|missus|girlfriend|boyfriend|son|daughter|brother|sister|roomie|roommate|workmate|supervisor|dad|mum|kid|kids|crew|bloke|fella|boys)\b|\b(he|she|they|him|her|them)('?s|'?re)?\b/;
  function whose(q) {                                       // 'me', 'mate', 'loss' or '' when nothing sounds wrong
    var d = DANGER.test(q), t = TOUGH.test(q); if (LOSS.test(q) && !/\bi('m)? (want|going)/.test(q)) return 'loss';
    if (WORRY.test(q) && !/(kill|hurt|harm|top|neck|cut) myself|my own life/.test(q)) return 'mate'; if (d && SELFD.test(q)) return 'me'; if (SELFT.test(q) && (d || t)) return 'me';
    if ((d || t || /(not|n't) (himself|herself|right|themselves)|gone quiet|really quiet/.test(q)) && PERSON.test(q)) return 'mate'; return d || t ? 'me' : '';
  }
  function mates(v) { return function () { if (window.seMates) window.seMates.open(v); }; }

  // work = they asked "am I working", so home is a No and a shift is a Yes
  function weekend(sat, work) {
    var a = kind(sat), b = kind(plus(sat, 1)), n = long(sat) + ' and ' + long(plus(sat, 1)).split(' ')[0]; if (a === 'O' && b === 'O') return (work ? 'No' : 'Yes') + '. You\u2019re home both days, ' + n + '.';
    if (a === 'O' || b === 'O') return 'Half of it. You\u2019re ' + ON[a] + ' ' + long(sat) + ' and ' + ON[b] + ' on the Sunday.'; return (work ? 'Yes' : 'No') + '. You\u2019re ' + (a === b ? ON[a] : ON[a] + ' then ' + ON[b]) + ', ' + n + '.';
  }
  function nextHome() {
    if (kind(today()) === 'O') { var e = next(function (d) { return kind(d) !== 'O'; }, 1); if (e && gap(e) === 1) return 'Today\u2019s your last day home. You\u2019re ' + ON[kind(e)] + ' tomorrow, ' + long(e) + '.'; return e ? 'You\u2019re home now. You\u2019ve got till ' + long(plus(e, -1)) + ', then you\u2019re ' + ON[kind(e)] + ' ' + long(e) + '.' : 'You\u2019re home, and I can\u2019t see any shifts coming up.'; }
    var d = next(function (x) { return kind(x) === 'O'; }, 1); return d ? num(gap(d), 'sleep') + '. Your first day home is ' + long(d) + '.' : 'I can\u2019t see any days home on this roster.';
  }
  function saved() { try { return JSON.parse(read('ultimate-shift-engine.v1') || '{}'); } catch (e) { return {}; } }

  // On a roster someone shared with you, talk about them, not you
  function answer(words) {
    var a = reply(words); if (!a.quiet && document.body.classList.contains('viewmode')) a.say = theirs(a.say); return a;
  }
  function theirs(t) { return t.replace(/You\u2019re/g, 'They\u2019re').replace(/you\u2019re/g, 'they\u2019re').replace(/You\u2019ve/g, 'They\u2019ve').replace(/You were/g, 'They were').replace(/\bYour\b/g, 'Their').replace(/\byour\b/g, 'their'); }
  function reply(words) {
    var q = ' ' + String(words || '').toLowerCase().replace(/[\u2018\u2019]/g, '\'').replace(/[?!,]/g, ' ').replace(/\s+/g, ' ').trim() + ' ', d, m, x, p;
    if (!q.trim()) return { say: 'Ask me when you\u2019re home, or when your next night shift is.' };

    /* --- people first --- */
    var s = plain(q); m = whose(s);
    if (m === 'loss') return { say: 'I\u2019m really sorry. That\u2019s a lot to carry, and you don\u2019t have to carry it on your own. These lines are there for you too, at any hour.', open: mates('me'), quiet: true };
    if (m === 'mate') return { say: 'Good on you for looking out for them. Here\u2019s how to start, and who to ring. If they\u2019re in danger, call 000 and stay with them.', open: mates('mate'), quiet: true };
    if (m && DANGER.test(s)) return { say: 'I\u2019m glad you said that. I\u2019m only an app, and you deserve a real person right now. Call 000 if you\u2019re in danger, or Lifeline on 13 11 14. Tell someone near you too, and ask them to stay with you.', open: mates('me'), quiet: true };
    if (m) return { say: 'That sounds rough, and I\u2019m glad you said it. I\u2019m only an app, so here are real people you can talk to at any hour. MATES know this work: 1300 642 111.', open: mates('me'), quiet: true };

    /* --- sloppy spelling of days, so the wrong day is never answered --- */
    [[/\b(tom+or+ow|tommorow|tomorow|tmrw?|tomoz|2moro+w?)\b/g, 'tomorrow'], [/\b(chris+[ys]|chris+ie|cris+y|chrismas|chrismass|christmass|crismas|xmass)\b/g, 'christmas'], [/\bwe[nd]+[es]*s?day\b/g, 'wednesday'], [/\bsat[eu]?r?d[ae]?y\b/g, 'saturday'], [/\bth[ur]+[rsu]*day\b/g, 'thursday'], [/\btu[es]*day\b/g, 'tuesday'], [/\bfir?day\b/g, 'friday'], [/\bsundy\b/g, 'sunday'], [/\bfeb[ru]*ary\b/g, 'february'], [/\bthis (arvo|afternoon|morning)\b/g, 'today']].forEach(function (r) { q = q.replace(r[0], r[1]); });

    /* --- things to do --- */
    var world = window.seWorlds; m = q.match(/\b(camp|sauce|space|monster|goanna|pit|waste ?land|western|cowboy)\b/);
    if (world && m && /\b(mode|change|switch|go|put|make it|show me|give me|movie|look)\b/.test(q)) { x = { sauce: 'camp', goanna: 'monster', wasteland: 'waste', 'waste land': 'waste', western: 'west', cowboy: 'west' }[m[1]] || m[1]; return { say: 'Done. ' + world.name(x) + ' it is.', open: function () { world.set(x); } }; }
    // "change the background to Paris" (photos.js)
    x = window.sePhotos && /\b(background|mode|change|switch|picture)\b/.test(q) && window.sePhotos.find(q);
    if (world && x) return { say: 'Done. ' + world.name(x) + ' it is.', open: function () { world.set(x); } };
    if (/\bposter\b/.test(q) && world) return { say: 'Lights, camera, smoko. Here\u2019s your poster.', open: world.poster };

    /* --- music: "play cold chisel" opens the Music page with it ready to go. A tap is still needed: phones block pages that open an app by themselves --- */
    m = q.trim().match(/^(?:can you |please |just )*(?:play|put on|chuck on) (?:me )?(?:some |a bit of )?(.+)$/); x = m ? m[1].trim() : '';
    if (window.seTunes && x && !/^(music|songs?|tunes|something|anything|a song|a game|games?)$|\b(trucks|pit boss|shift from hell|game|mode|weather)\b/.test(x)) return { say: 'Got it. One more tap and it\u2019s on.', open: function () { shut(); window.seTunes.open(x); } };

    /* --- gym and food --- */
    var F = window.seFit;
    if (F && /\b(gym|training|train today|workout|work out(?! (if|when|how|what|whether|my|the|which))|exercise|weights|stretch|get (me )?moving)\b/.test(q)) { x = F.plan(); return { say: x.head + '. ' + x.words, open: function () { F.show('gym'); shut(); } }; }
    if (F && /\b(eat|food|tucker|hungry|starving|dinner|lunch|breakfast|snack|crib|meal|diet|nutrition\w*)\b/.test(q)) { x = F.meal(); return { say: x[0] + ': ' + x[1].toLowerCase() + '. ' + x[2], open: function () { F.show('meals'); shut(); } }; }

    /* --- the free trial --- */
    if (window.seTrial && /\b(trial|unlock|subscri\w*|price|cost)\b/.test(q)) { x = window.seTrial; return { say: x.state === 'founder' ? 'You\u2019re Founding Crew, so it\u2019s free for life on this phone.' : x.state === 'paid' ? 'It\u2019s paid for and yours for good. No subscription.' : (x.left === 1 ? 'Today\u2019s your last free day.' : 'You\u2019ve got ' + x.left + ' days left. Everything\u2019s free to the end of ' + x.last + '.') + ' After that it\u2019s ' + x.price + ', once, to keep it.' }; }
    if (window.seTunes && /\b(music|song|songs|tunes|playlist|spotify|radio)\b/.test(q)) return { say: 'Pick something and I\u2019ll open it in your music app.', open: function () { shut(); window.seTunes.open(); } };

    /* --- backup --- */
    if (window.seBackup && /\b(back ?up|restore|new phone|change phones?|changing phones?)\b/.test(q)) return { say: 'Back up and restore is on the Roster tab, under Share and save. Back up on the old one, restore on the new one.', open: function () { shut(); window.seBackup.open(); } };

    /* --- pay, tickets, weather --- */
    if (/\b(pay|paid|earn|money|wage|gross|make this)\b/.test(q)) {
      p = $('cycleAmt'); x = p ? p.textContent.trim() : ''; if (!+(($('rate') || {}).value || 0)) return { say: 'Put your hourly rate in on the Pay tab and I can tell you.', open: tab('pay') };
      return { say: 'About ' + x + ' before tax for a full cycle: ' + ($('cycleNote') ? $('cycleNote').textContent.replace(/ \u00b7 /g, ', ') : '') + '. That\u2019s an estimate off the rate you put in, so check it against your payslip.', quiet: true };
    }
    if (/\b(medical|ticket|licen[cs]e|induction|first aid|cpr|expir)/.test(q)) {
      x = (saved().tickets || []).filter(function (t) { return t && t.d; }).map(function (t) { var a = t.d.split('-').map(Number); return { n: t.n, d: new Date(a[0], a[1] - 1, a[2]) }; }).sort(function (a, b) { return a.d - b.d; });
      m = x.filter(function (t) { return t.n.toLowerCase().split(/\W+/).some(function (w) { return w.length > 2 && q.indexOf(w) > -1; }); }); if (m.length) x = m;
      if (!x.length) return { say: 'I haven\u2019t got a date for that. Add it on the Skills tab and I\u2019ll count it down.', open: tab('skills') };
      return { say: x.slice(0, 3).map(function (t) { var g = gap(t.d); return t.n + (g < 0 ? ' ran out ' + num(-g, 'day') + ' ago.' : g === 0 ? ' runs out today.' : ' runs out ' + long(t.d) + ', ' + num(g, 'day') + ' away.'); }).join(' ') };
    }
    if (/\b(weather|rain|hot|storm|temperature|umbrella)\b/.test(q)) { p = document.querySelector('.wx-line'); return { say: p && p.textContent ? p.textContent : 'Pick your town on the weather card under the wheel, then ask me again.' }; }

    /* --- roster --- */
    var work = /\b(work|working|away|rostered)\b|\b(am i|will i be|are we) on\b(?! (holiday|leave))/.test(q) && !/\b(home|off|free)\b/.test(q);
    if (/\bdays? off\b/.test(q) && !/\bhow many\b/.test(q) && !when(q.replace(/\bnext days?\b/, ' '))) return { say: nextHome() };
    if (/\b(finish|finishing|last|end|done with|off)\b.*\b(nights?|days|day shifts?|swing)\b/.test(q) && !/\bday off\b|\bnext\b/.test(q)) {   // "when do I finish nights?" is the END of the run, not the next one
      x = /night/.test(q) ? 'N' : /swing/.test(q) ? '' : 'D'; p = function (z) { var k = kind(z); return x ? k === x : k !== 'O'; }; d = next(p); m = d && next(function (z) { return !p(z); }, gap(d));
      if (m) { d = plus(m, -1); return { say: 'Your last ' + (x === 'N' ? 'night shift' : x ? 'day shift' : 'day of the swing') + ' is ' + long(d) + (gap(d) ? '' : ', today') + '. The next day you\u2019re ' + ON[kind(m)] + '.', day: d }; }
    }
    if ((m = q.match(/\b(?:in|during|for|all of) (january|february|march|april|may|june|july|august|september|october|november|december|jan|feb|mar|apr|jun|jul|aug|sept?|oct|nov|dec)\b/)) && !/\d{1,2}(st|nd|rd|th)?\b(?! ?0)/.test(q.replace(/\b20\d\d\b/, ''))) {   // a whole month: count the days home
      var mi = MON.indexOf(m[1].slice(0, 3)), t1 = today(), yy = +((q.match(/\b(20\d\d)\b/) || [])[1] || (/next year/.test(q) || mi < t1.getMonth() ? t1.getFullYear() + 1 : t1.getFullYear())), len = new Date(yy, mi + 1, 0).getDate(), cnt = 0, f1 = null;
      for (var k1 = 1; k1 <= len; k1++) { d = new Date(yy, mi, k1); if (kind(d) === 'O') { cnt++; if (!f1 && d >= t1) f1 = d; } }
      return { say: 'In ' + new Date(yy, mi, 1).toLocaleDateString('en-AU', { month: 'long', year: 'numeric' }) + ' you\u2019re home ' + num(cnt, 'day') + ' out of ' + len + '.' + (f1 ? ' The first is ' + long(f1) + '.' : ''), day: f1 };
    }
    if (/\bhow many\b.*\b(shift|night|day shift|swing|cycle)/.test(q) && !/sleep|till|until|off\b|home/.test(q)) { p = RO.get().pattern.split(''); x = function (k) { return p.filter(function (c) { return c === k; }).length; }; return { say: num(x('D') + x('N'), 'shift') + ' in your ' + p.length + '-day cycle: ' + num(x('D'), 'day shift') + ' and ' + num(x('N'), 'night shift') + '.' }; }
    if (/\bnext\b.*\bweekend\b.*\b(home|off)|\bweekend\b.*\bnext\b.*\b(home|off)|when.*weekend.*(home|off)|when.*(home|off).*weekend/.test(q) && !/\bam i\b|\bwill i\b/.test(q)) { d = next(function (z) { return z.getDay() === 6 && kind(z) === 'O' && kind(plus(z, 1)) === 'O'; }); return { say: d ? 'Your next full weekend home is ' + long(d) + '.' : 'I can\u2019t see a full weekend home on this roster.' }; }
    if (/\bweekend\b/.test(q)) { d = when(q.replace(/\b(this|next|the)? ?weekend\b/, ' ')); if (d) d = next(function (z) { return z.getDay() === 6; }, gap(d) - (d.getDay() === 0 ? 1 : 0)) || d; else { var t0 = today(); d = t0.getDay() === 0 ? plus(t0, -1) : next(function (z) { return z.getDay() === 6; }); if (/next weekend/.test(q)) d = plus(d, 7); } if (/after next/.test(q)) d = plus(next(function (z) { return z.getDay() === 6; }), 14); return { say: weekend(d, work), day: d }; }
    if ((m = q.match(/\b(night|day) ?shift|\bnights\b|\bnext (night|day)s?\b/)) && /\b(next|when|first|start|back on)\b/.test(q)) { x = /night/.test(m[0]) ? 'N' : 'D'; d = next(function (z) { return kind(z) === x; }, kind(today()) === x && /next/.test(q) ? 1 : 0); return { say: d ? 'Your next ' + (x === 'N' ? 'night' : 'day') + ' shift is ' + long(d) + (gap(d) ? ', in ' + num(gap(d), 'day') : ', today') + '.' : 'There are no ' + (x === 'N' ? 'night' : 'day') + ' shifts on this roster.', day: d }; }
    if (/\b(back (at|to|on)|go back|start work|start back|next (shift|swing)|return to work|fly (in|out)|drive (in|up|out)|travel day)\b/.test(q)) { x = /travel|fly|drive/.test(q) ? 'T' : ''; d = next(function (z) { var k = kind(z); return x ? k === 'T' : k === 'D' || k === 'N'; }, 0); return { say: d ? (x ? 'Your next travel day is ' : 'Your next shift is ') + long(d) + (x ? '' : ', ' + (kind(d) === 'N' ? 'nights' : 'days')) + '.' : 'I can\u2019t see one coming up on this roster.', day: d }; }
    d = when(q);
    if (d) {
      x = kind(d); var past = gap(d) < 0, is = gap(d) === 0, they = leave(d) ? 'on leave' : ON[x], lead = /^ ?(what|which|when)\b/.test(q) ? '' : /\b(home|off|free|there|around|make it)\b/.test(q) ? (x === 'O' ? 'Yes. ' : 'No. ') : work && x !== 'T' && x !== 'P' ? (x === 'O' ? 'No. ' : 'Yes. ') : '';
      m = lead + (is ? 'You\u2019re ' : past ? 'You were ' : 'You\u2019re ') + they + (is ? ' today' : ' ' + long(d)) + '.';
      if (x !== 'O' && !past) { p = next(function (z) { return kind(z) === 'O'; }, gap(d)); if (p) m += ' First day home after that is ' + long(p) + '.'; } return { say: m, day: d };
    }
    // They named a day but I couldn't read it. Say so, instead of answering a different question
    if (/\b(home|off|free|work|working|on|there)\b/.test(q) && (/\d/.test(q) || /\b(home|off|free|working|work|on shift) (on|for|at|in|over|by|around) (?!the (moment|minute)|time|now|all|this (one|swing)|a )\S+/.test(q)) && !/how (long|many)/.test(q)) return { say: 'I couldn\u2019t work out which day you mean. Try a date, like \u201c14 February\u201d, or a day, like \u201cSaturday\u201d.' };
    if (/\b(sleeps?|home|days off|how long|knock ?off|finish)\b/.test(q)) return { say: nextHome() };
    if (/\b(what am i|which shift|what shift|am i (on|working)|working)\b/.test(q)) return { say: 'You\u2019re ' + (leave(today()) ? 'on leave' : ON[kind(today())]) + ' today.' };

    /* --- small talk --- */
    if (/\bkilling me\b|dead tired|\b(knackered|stuffed|buggered|exhausted)\b/.test(q)) return { say: 'Fair enough. Have a sleep before you drive anywhere. ' + nextHome() };
    // Only when someone ASKS for a joke. "My life is a joke" is not asking for one.
    if (/\b(tell|give|got|know|hear|another|crack|want)\b.{0,16}\bjokes?\b|^ ?jokes?( please)? ?$|make me laugh|something funny|^ ?(i'?m )?bored ?$/.test(q)) return { say: JOKES[joke++ % JOKES.length] };
    if (/\b(your name|who are you|jarvis|dusty)\b/.test(q)) return { say: 'I\u2019m Dusty. I know your roster back to front. Ask me when you\u2019re home.' };
    if (/\b(thanks|thank you|cheers|legend|good on)\b/.test(q)) return { say: 'No worries.' };
    if (/\b(hello|hey|hi|g'? ?day|morning|evening)\b/.test(q)) return { say: 'G\u2019day. ' + nextHome() };
    return { say: 'I didn\u2019t catch that. Try \u201cAm I home on the 14th of February?\u201d or \u201cWhen\u2019s my next night shift?\u201d If you\u2019re doing it tough, tap Help lines below.' };
  }
  function tab(n) { return function () { var b = document.querySelector('[data-tab="' + n + '"]'); if (b) b.click(); shut(); }; }

  /* ==========================================================================
     3. THE PANEL
     ========================================================================== */
  document.head.appendChild(el('style', '', [
    '.tk-o{position:fixed;inset:0;z-index:9995;display:flex;align-items:flex-end;justify-content:center;background:rgba(8,5,8,.72)}.tk{display:flex;flex-direction:column;width:100%;max-width:480px;height:min(620px,88dvh);padding:16px 16px calc(14px + env(safe-area-inset-bottom));border-radius:20px 20px 0 0;background:var(--surface);color:var(--text);font:500 16px/1.45 Archivo,system-ui,sans-serif}',
    '.tk-h{display:flex;align-items:center;gap:10px}.tk-h h3{margin:0;flex:1;font:800 21px/1.1 Archivo,system-ui,sans-serif}.tk button{font-family:inherit;cursor:pointer}.tk-b{min-height:46px;padding:0 15px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2);color:var(--text);font-size:15px;font-weight:700}',
    '.tk-log{flex:1;overflow:auto;display:flex;flex-direction:column;gap:9px;padding:14px 0}.tk-log p{margin:0;max-width:88%;padding:11px 14px;border-radius:16px;overflow-wrap:anywhere}.tk-log .d{align-self:flex-start;background:var(--surface-2);border-bottom-left-radius:4px}.tk-log .y{align-self:flex-end;background:var(--day);color:var(--ink);font-weight:600;border-bottom-right-radius:4px}.tk-log .d:last-child{font-size:18px}',
    '.tk-c{display:flex;gap:8px;overflow-x:auto;padding:0 0 12px;flex:none;-webkit-overflow-scrolling:touch}.tk-c button{flex:none;min-height:44px;padding:0 14px;border:1px solid var(--line);border-radius:999px;background:none;color:var(--text);font-size:15px;font-weight:600}',
    '.tk-f{display:flex;gap:8px;flex:none}.tk-f input{flex:1;min-width:0;min-height:52px;padding:0 14px;border:1px solid var(--line);border-radius:14px;background:var(--bg);color:var(--text);font:500 16px/1 Archivo,system-ui,sans-serif}.tk-mic{flex:none;width:52px;height:52px;border:0;border-radius:50%;background:var(--day);color:var(--ink);display:grid;place-items:center}.tk-mic svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}.tk-mic.on{background:#D93A2B;color:#fff}',
    '@media(prefers-reduced-motion:no-preference){.tk-mic.on{animation:tkp 1.1s ease-in-out infinite}}@keyframes tkp{50%{box-shadow:0 0 0 9px rgba(217,58,43,.28)}}.tk-help{flex:none;min-height:44px;margin:6px 0 0;padding:0;border:0;background:none;color:var(--text);font-size:15px;font-weight:700;text-align:left;text-decoration:underline}.tk-n{margin:2px 0 0;font-size:13px;line-height:1.4;color:var(--muted);flex:none}.tk :focus-visible{outline:3px solid var(--night);outline-offset:2px}'
  ].join('')));
  var MIC = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3M9 21h6"/></svg>', GO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M12.500 6l6 6-6 6"/></svg>';
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition, noMic = !SR, o = null, rec = null, parts = {};

  function shut() { stop(); hush(); if (o) { o.remove(); o = null; } }
  function hush() { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { /* no voice on this phone */ } }
  function speak(t) {
    if (read(VOICE) === '0' || !window.speechSynthesis || !window.SpeechSynthesisUtterance) return; hush();
    var u = new SpeechSynthesisUtterance(t.replace(/[^\u0000-\u024f\u2018-\u201d$]/g, ' ')), v = speechSynthesis.getVoices().filter(function (x) { return /en[-_]AU/i.test(x.lang); })[0]; u.lang = 'en-AU'; if (v) u.voice = v; u.rate = 1; try { speechSynthesis.speak(u); } catch (e) { /* stays on screen */ }
  }
  function line(who, t) { var p = parts.log.appendChild(el('p', who, t)); parts.log.scrollTop = parts.log.scrollHeight; return p; }
  function ask(t) {
    t = String(t || '').trim(); if (!t) return; line('y', t); parts.inp.value = ''; swap();
    var a = answer(t); line('d', a.say); if (!a.quiet) speak(a.say); else hush();
    if (a.open) setTimeout(function () { a.open(); if (!a.quiet) shut(); }, a.quiet ? 1500 : Math.min(3200, 900 + a.say.length * 18));   // leave time to read it
    else if (a.day && window.seWorlds) window.seWorlds.turnTo(gap(a.day));    // the tyre turns to the day being talked about
  }
  function stop() { if (rec) { var r = rec; rec = null; try { r.abort(); } catch (e) { /* already stopped */ } } if (parts.mic) { parts.mic.classList.remove('on'); swap(); } }
  function listen() {
    if (rec) { stop(); return; } hush();
    try { if (read(VOICE) !== '0' && window.speechSynthesis) speechSynthesis.speak(new SpeechSynthesisUtterance(' ')); } catch (e) { /* no voice */ }   // iPhones only allow a voice that was started by a tap
    var heard = '';
    try { rec = new SR(); } catch (e) { sorry(); return; }
    var me = rec; rec.lang = 'en-AU'; rec.interimResults = true; rec.maxAlternatives = 1; parts.mic.classList.add('on'); parts.mic.setAttribute('aria-label', 'Stop listening'); parts.inp.placeholder = 'Listening\u2026';
    rec.onresult = function (e) { var t = '', done = false; for (var i = 0; i < e.results.length; i++) { t += e.results[i][0].transcript; done = e.results[i].isFinal; } heard = t; parts.inp.value = t; if (done) { stop(); ask(t); heard = ''; } };
    rec.onerror = function (e) { if (rec !== me) return; stop(); if (/not-allowed|service|audio-capture|language/.test(e.error || '')) sorry(); else if (e.error === 'no-speech') line('d', 'I didn\u2019t hear anything. Have another go.'); };
    rec.onend = function () { if (rec !== me) return; stop(); if (heard) ask(heard); };
    try { rec.start(); } catch (e) { stop(); sorry(); }
  }
  function sorry() { noMic = true; swap(); line('d', 'I can\u2019t use the mic here. Tap the box below, then tap the mic on your phone\u2019s keyboard and talk.'); }
  function swap() { if (!parts.mic) return; var send = noMic || parts.inp.value.trim(); if (!parts.mic.classList.contains('on')) { parts.mic.innerHTML = send ? GO : MIC; parts.mic.setAttribute('aria-label', send ? 'Send' : 'Talk'); parts.inp.placeholder = noMic ? 'Type, or use the keyboard mic' : 'Tap the mic, or type'; } }

  function open() {
    if (o) return; o = el('div', 'tk-o'); var b = o.appendChild(el('div', 'tk')), h = b.appendChild(el('div', 'tk-h')); b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-label', 'Ask Dusty');
    h.appendChild(el('h3', '', 'Ask Dusty')); var v = h.appendChild(el('button', 'tk-b')), x = h.appendChild(el('button', 'tk-b', 'Close')); v.type = x.type = 'button';
    function vl() { v.textContent = read(VOICE) === '0' ? 'Voice off' : 'Voice on'; } vl(); v.addEventListener('click', function () { write(VOICE, read(VOICE) === '0' ? '1' : '0'); vl(); hush(); }); x.addEventListener('click', shut);
    o.addEventListener('click', function (e) { if (e.target === o) shut(); }); o.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
    parts.log = b.appendChild(el('div', 'tk-log')); parts.log.setAttribute('aria-live', 'polite');
    var c = b.appendChild(el('div', 'tk-c')); ['When am I home?', 'Am I home this weekend?', 'Next night shift?', 'Am I home at Easter?', 'What\u2019s on my meal plan?', 'Get me moving', 'When\u2019s my medical due?', 'Play some music', 'Tell me a joke', 'I\u2019m worried about someone'].forEach(function (t) { var k = c.appendChild(el('button', '', t)); k.type = 'button'; k.addEventListener('click', function () { ask(t); }); });
    var f = b.appendChild(el('form', 'tk-f')); parts.inp = f.appendChild(el('input')); parts.inp.type = 'text'; parts.inp.autocomplete = 'off'; parts.inp.setAttribute('aria-label', 'Your question'); parts.inp.enterKeyHint = 'send'; parts.mic = f.appendChild(el('button', 'tk-mic')); parts.mic.type = 'button';
    parts.inp.addEventListener('input', swap); f.addEventListener('submit', function (e) { e.preventDefault(); ask(parts.inp.value); });
    parts.mic.addEventListener('click', function () { if (rec) { stop(); return; } if (parts.inp.value.trim()) ask(parts.inp.value); else if (noMic) parts.inp.focus(); else listen(); });
    var hb = b.appendChild(el('button', 'tk-help', 'Help lines, any hour')); hb.type = 'button'; hb.addEventListener('click', mates('mate'));   // always there, in case I miss what someone's telling me
    b.appendChild(el('p', 'tk-n', 'Answers come from the roster on this phone. When you use the mic, your phone turns speech into words, and some phones use Apple or Google to do it.'));
    document.body.appendChild(o); swap(); line('d', answer('hello').say);
  }
  window.seTalk = { open: open, answer: answer };

  /* ---------- the buttons: top of the screen in a mode, under the wheel in Classic ---------- */
  var topbar = document.querySelector('.wd-top'), t1 = el('button', 'wd-talk', 'Talk'); t1.type = 'button'; t1.addEventListener('click', open); if (topbar) topbar.insertBefore(t1, topbar.firstChild);
  var mb = document.querySelector('.mt-btn'), t2 = el('button', 'mt-btn tk-classic', 'Ask Dusty'); t2.type = 'button'; t2.addEventListener('click', open); if (mb) mb.parentNode.insertBefore(t2, mb);
  document.head.appendChild(el('style', '', 'body.world .tk-classic{display:none}'));
})();
