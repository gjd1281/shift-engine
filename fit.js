/* ============================================================================
   fit.js — the Fit tab: Get moving and Meal plan, matched to today's shift (23 Dec 2026)
   ----------------------------------------------------------------------------
   WHY: Gavin, 23 Dec 2026: "What about a nutritionist tab? What about adding
        gym tab?" One tab with two halves, so the bottom bar isn't crowded.
        Sessions and shift eating come from his own Lean & Mean app (v3).
   WHAT
     GET MOVING  Reads the roster and says what to do today and when: A or B at the
             camp gym, a room session, a home session, pool or rest. Tick the
             sets, a rest timer runs, the last weight is remembered.
     MEAL PLAN   Seven days of meals off the roster, with Swap for another idea,
             the mess plate, and a crib bag list.
   NAMED "MEAL PLAN" (Gavin, 23 Dec 2026: not "Tucker"), NOT "NUTRITIONIST": nobody qualified is behind it, so the app
     mustn't sound like there is. General advice only.
   LEFT OUT ON PURPOSE: calories, weigh-ins, body targets and photos. They can
     do harm to people who have trouble with food, and nobody here needs them.
   ADVICE CHECKED 23 Dec 2026
     Strength 2 or more days a week .... health.gov.au 24-hour movement guidelines
     Half veg, quarter protein, quarter carbs ... baker.edu.au portion guide
     Main meal before a night shift, light midnight to 6 am, small breakfast
     before day sleep .... cdc.gov/niosh shift work training; livelighter.com.au
   STORES (this phone only): 'ultimate-shift-engine.fit'
     { kg:{exercise:weight}, log:[{d:'YYYY-MM-DD', s:'A', n:sets}], bag:{item:1} }
   ========================================================================== */
(function () {
  'use strict';
  var RO = window.seRoster, box = document.getElementById('tab-fit'); if (!RO || !box) return;
  var KEY = 'ultimate-shift-engine.fit';
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY) || '{}'); return { kg: d.kg || {}, log: Array.isArray(d.log) ? d.log : [], bag: d.bag || {} }; } catch (e) { return { kg: {}, log: [], bag: {} }; } }
  function save(d) { try { localStorage.setItem(KEY, JSON.stringify(d)); return true; } catch (e) { return false; } }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function btn(cls, text, tap) { var b = el('button', cls, text); b.type = 'button'; b.addEventListener('click', tap); return b; }

  /* ---------- days (calendar days, daylight-saving safe) ---------- */
  function day(k) { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + (k || 0)); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function kind(k) { var d = day(k); return window.seIsHome && window.seIsHome(d) ? 'O' : RO.typeOn(d); }
  function runDay() { var n = 0, t = kind(0); while (n < 60 && kind(-n - 1) === t) n++; return n + 1; }       // 1 = first day of this run

  /* ==========================================================================
     1. SESSIONS (from Lean & Mean). kg = has a weight, s = timed hold in seconds
     ========================================================================== */
  var SES = {
    A: { n: 'Session A', w: 'Camp gym: legs, chest and row', warm: '5 minutes on the bike or treadmill, then 10 squats and 10 arm circles. First set of each goes light.', ex: [
      ['legpress', 'Leg press', '8 to 12', 1, 1, 'Feet shoulder width. Don\u2019t lock your knees at the top.'], ['chest', 'Chest press machine', '8 to 12', 1, 1, 'Handles at mid-chest. Take 2 seconds on the way back.'], ['cablerow', 'Seated cable row', '10 to 12', 1, 1, 'Chest up, pull to your belly, squeeze your shoulder blades.'], ['legcurl', 'Leg curl machine', '10 to 12', 1, 0, 'Slow on the way back.'], ['crunch', 'Cable crunch', '12 to 15', 1, 0, 'Kneel, rope by your ears, ribs to hips.']] },
    B: { n: 'Session B', w: 'Camp gym: legs, back and shoulders', warm: '5 minutes on the bike or treadmill, then 10 squats and 10 arm circles. First set of each goes light.', ex: [
      ['legext', 'Leg extension', '10 to 12', 1, 1, 'Pause for a second at the top.'], ['pulldown', 'Lat pulldown', '10 to 12', 1, 1, 'Bar to your upper chest, elbows down and back.'], ['shoulder', 'Shoulder press machine', '8 to 12', 1, 1, 'Stop just short of locking out.'], ['pullthru', 'Cable pull-through', '12', 1, 0, 'Hinge at the hips, stand tall. Skip it if your back\u2019s sore from the seat.'], ['facepull', 'Cable face pull', '15', 1, 0, 'Rope to eye level, elbows high. Good after a day in the seat.']] },
    R: { n: 'Room session', w: 'No gear, in your room', warm: 'March on the spot for 2 minutes, 10 arm circles each way, 10 slow half squats.', ex: [
      ['pushup', 'Push-ups', '6 to 15', 0, 1, 'Too hard? Put your hands on the bed or desk.'], ['bwsquat', 'Squats', '15 to 20', 0, 1, 'Sit back like there\u2019s a chair behind you.'], ['wallsit', 'Wall sit', '30 to 45 seconds', 0, 1, 'Back flat on the wall. Only go as low as is comfortable.'], ['crunches', 'Crunches', '15 to 20', 0, 0, 'Hands by your ears. Don\u2019t pull your neck.'], ['bridge', 'Glute bridge', '15', 0, 0, 'On your back, feet flat, drive your hips up.']] },
    H: { n: 'Home session', w: 'No gear, on your days off', warm: '5 minute brisk walk, then 10 arm circles and 10 leg swings each side.', ex: [
      ['pushup', 'Push-ups', '6 to 15', 0, 1, 'Too hard? Hands on the kitchen bench.'], ['lunge', 'Reverse lunges', '8 to 12 each leg', 0, 1, 'Step back, knee towards the floor. Hold a chair if you need to.'], ['wallsit', 'Wall sit', '30 to 45 seconds', 0, 1, 'Back flat on the wall, knees over ankles.'], ['bridge', 'Glute bridge', '15', 0, 0, 'Great for a back that\u2019s been in a seat all swing.'], ['plank', 'Plank', '20 to 40 seconds', 0, 0, 'Elbows under shoulders. Knees down if you need to.']] },
    // once: one round, no rest timer, and it doesn't count towards the two sessions a week
    S: { n: '5 minute stretch', w: 'Loosen up after the seat, any day', once: 1, warm: 'No warm-up needed. Go gently, breathe, and stop short of pain.', ex: [
      ['neck', 'Neck turns', '5 each side', 0, 1, 'Slowly look over each shoulder.'], ['rolls', 'Shoulder rolls', '10 backwards', 0, 1, 'Big circles, let your jaw go loose.'], ['open', 'Chest opener', '20 seconds', 0, 1, 'Hands behind your back, lift your chest.'], ['hip', 'Hip stretch', '30 seconds each side', 0, 1, 'One long step forward, back leg straight, push your hips forward.'], ['ham', 'Hamstring stretch', '30 seconds each side', 0, 1, 'Heel on a step, back straight, lean forward.']] }
  };
  function nextAB() { var l = load().log; for (var i = l.length - 1; i >= 0; i--) { if (l[i].s === 'A') return 'B'; if (l[i].s === 'B') return 'A'; } return 'A'; }

  // What to do today: { s: session or '', head, words }. Train on odd days of a run, recover on even ones.
  function plan() {
    var t = kind(0), n = runDay(), was = kind(-1), done = load().log.some(function (x) { return x.d === iso(day(0)) && x.s !== 'S'; });
    if (done) return { s: '', head: 'Done for today', words: 'Good work. Eat, drink water, and get your sleep in.' };
    if (t === 'T') return { s: 'S', head: 'Travel day. No gym', words: 'Stop every 2 hours, get out and walk for 5 minutes. Do this when you get in.' };
    if (t !== 'N' && was === 'N') return { s: '', head: 'Just off nights. Sleep first', words: 'No session today. A walk this afternoon is plenty.' };
    if (t === 'N') return n % 2 ? { s: nextAB(), head: SES[nextAB()].n + ', about 3 pm', words: 'Once you\u2019ve slept and eaten, before you head out. Never straight after a night shift.' } : { s: 'S', head: 'Easy day', words: 'Pool or a 20 minute walk before dinner. Save your legs for the shift.' };
    if (t === 'P') return { s: nextAB(), head: SES[nextAB()].n + ', whenever suits', words: 'You\u2019ve got the day. Finish off with an easy swim if camp has a pool.' };
    if (t === 'O') return n % 2 ? { s: 'S', head: 'Rest day', words: 'Get outside with the family. A walk counts.' } : { s: 'H', head: 'Home session', words: 'About 25 minutes, no gear. Get it done before the day gets away.' };
    return n % 2 ? { s: nextAB(), head: SES[nextAB()].n + ', after knock-off', words: 'About 40 minutes. Too wrecked? Do the 15 minute version.' } : { s: 'S', head: 'Easy day', words: 'Pool, a walk or a stretch. Your muscles get stronger while you rest.' };
  }

  /* ==========================================================================
     2. MEALS. [when, meal, [three choices]]
     ========================================================================== */
  // Each meal has three choices. The date picks one, so the week isn't the same thing every day; Swap shows the next.
  var EAT = {
    D: { n: 'Day shift', head: 'Eat before the bus', rows: [
      ['Before the bus', 'Breakfast', ['Eggs on toast and a piece of fruit.', 'Oats with yoghurt and banana.', 'Baked beans on toast with an egg.']],
      ['First crib', 'Something solid', ['Chicken and salad wrap.', 'Tuna and corn sandwich.', 'Ham, cheese and tomato roll, plus fruit.']],
      ['Second crib', 'Lunch', ['Last night\u2019s leftovers with salad.', 'Rice box with chicken and veg.', 'Pasta salad with tuna or egg.']],
      ['Knock-off', 'Snack', ['Yoghurt and fruit.', 'A banana and a handful of nuts.', 'Cheese and crackers.']],
      ['Mess', 'Dinner', ['Grilled chicken, half a plate of veg, and potato.', 'Roast or steak, half a plate of veg, and rice.', 'Fish, a big salad and a bread roll.']]], tip: 'Coffee: have your last one by early afternoon so you can sleep.' },
    N: { n: 'Night shift', head: 'Big feed before, light after midnight', rows: [
      ['When you wake', 'A proper meal', ['Eggs, toast, yoghurt and fruit.', 'Omelette with ham and veg, plus toast.', 'Oats, fruit and a couple of boiled eggs.']],
      ['Before shift', 'Main meal', ['Roast or steak, half a plate of veg, and potato.', 'Chicken stir-fry with veg and rice.', 'Spag bol with a big salad.']],
      ['First crib', 'Keep it light', ['Chicken and salad wrap.', 'Tuna and crackers.', 'Soup and a bread roll.']],
      ['After midnight', 'Small and easy', ['Yoghurt and fruit.', 'A boiled egg and a handful of nuts.', 'A banana and some cheese.']],
      ['Back at camp', 'Small breakfast', ['Toast with peanut butter.', 'A small bowl of cereal.', 'Toast with an egg.']]], tip: 'Coffee: first half of the shift only, so it\u2019s worn off by bedtime.' },
    T: { n: 'Travel day', head: 'Pack the esky', rows: [
      ['Before you leave', 'Eat first', ['Eggs on toast.', 'Oats with fruit.', 'Baked beans on toast.']],
      ['In the esky', 'Pack it', ['Water, sandwiches, fruit and nuts.', 'Water, chicken wraps and a couple of apples.', 'Water, boiled eggs, cheese, crackers and fruit.']],
      ['Every 2 hours', 'Stop', ['Eat and drink out of the car, and walk around.', 'Piece of fruit, a drink of water, 5 minute walk.', 'Half a sandwich, water, stretch your legs.']],
      ['When you get in', 'Normal dinner', ['Meat, veg and some rice. Nothing huge if it\u2019s straight to bed.', 'Omelette and salad.', 'Soup and toast.']]], tip: 'Coffee won\u2019t fix being tired. If you\u2019re drifting, pull over and sleep.' },
    O: { n: 'Home', head: 'Eat well, enjoy it', rows: [
      ['Breakfast', 'With the family', ['Eggs, toast and fruit.', 'Pancakes with yoghurt and berries.', 'Bacon and egg roll, plus fruit.']],
      ['Lunch', 'Easy one', ['Chicken and salad sandwich.', 'Leftovers and a big salad.', 'Toasted wrap with ham, cheese and tomato.']],
      ['Dinner', 'Same plate', ['Whatever\u2019s on the barbie, half a plate of salad, and potatoes.', 'Fish, veg and rice.', 'Tacos with plenty of salad and beans.']]], tip: 'It\u2019s your time off. Enjoy a beer and a takeaway, just not every night.' }
  };
  EAT.P = { n: 'PJ day', head: 'Slow day, good feed', rows: EAT.O.rows.map(function (r) { return r[1] === 'With the family' ? ['Breakfast', 'Sleep in, then eat', r[2]] : r; }), tip: 'Slow day, same water. Fill the bottle.' };
  function nth(k) { return Math.round(Date.UTC(day(k).getFullYear(), day(k).getMonth(), day(k).getDate()) / 864e5); }   // a number that goes up by one a day
  function pickMeal(r, k, i) { return r[2][(nth(k) + i) % r[2].length]; }
  var BAG = ['Big water bottle', 'Fruit', 'Tuna or chicken pouches', 'Boiled eggs', 'Yoghurt', 'Nuts', 'Wholegrain crackers or wraps', 'Electrolyte tablets for hot days'];

  /* ==========================================================================
     3. LOOKS (fx- prefix, theme colours, works in Classic too)
     ========================================================================== */
  document.head.appendChild(el('style', '', [
    '#tab-fit{font-family:Archivo,system-ui,sans-serif;font-size:16px;line-height:1.45}.fx-seg{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;margin:0 0 14px;border-radius:14px;background:var(--surface);border:1px solid var(--line)}.fx-seg button{min-height:46px;border:0;border-radius:11px;background:none;color:var(--muted);font:700 16px/1 Archivo,system-ui,sans-serif;cursor:pointer}.fx-seg button[aria-selected=true]{background:var(--day);color:var(--ink)}',
    '.fx-now{padding:18px;border-radius:16px;background:var(--day);color:var(--ink)}.fx-now small{display:block;font-size:14px;font-weight:600}.fx-now b{display:block;margin:3px 0 5px;font-family:var(--disp,Archivo),Archivo,sans-serif;font-size:27px;line-height:1.08}.fx-now p{margin:0;font-weight:500}',
    '.fx-b{min-height:50px;width:100%;margin:12px 0 0;padding:0 16px;border:1px solid var(--line);border-radius:12px;background:var(--surface-2);color:var(--text);font:700 16px/1.2 Archivo,system-ui,sans-serif;cursor:pointer}.fx-now .fx-b,.fx-b.go{border:0;background:var(--ink);color:var(--day)}.fx-b.go{background:var(--day);color:var(--ink)}',
    '#tab-fit h2{all:unset;display:block;margin:26px 0 10px;font:800 20px/1.2 Archivo,system-ui,sans-serif;color:var(--text)}.fx-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.fx-pick{min-height:66px;padding:10px 12px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--text);text-align:left;font:500 14px/1.3 Archivo,system-ui,sans-serif;cursor:pointer}.fx-pick b{display:block;font-size:16px}.fx-pick[aria-pressed=true]{border:2px solid var(--day);padding:9px 11px}',
    '.fx-x{margin:0 0 10px;padding:14px;border-radius:14px;background:var(--surface-2);border:1px solid var(--line)}.fx-x h3{margin:0;font:700 18px/1.2 Archivo,system-ui,sans-serif}.fx-x p{margin:3px 0 0;color:var(--muted);font-size:15px;line-height:1.4}.fx-sets{display:flex;align-items:center;gap:9px;margin-top:11px}.fx-set{width:50px;height:50px;flex:none;border:2px solid var(--line);border-radius:50%;background:none;color:var(--text);font:700 16px/1 Archivo,system-ui,sans-serif;cursor:pointer}.fx-set[aria-pressed=true]{background:var(--home);border-color:var(--home);color:#0D1F14}',
    '.fx-kg{margin-left:auto;display:flex;align-items:center;gap:7px;color:var(--muted);font-size:15px}.fx-kg input{width:76px;min-height:48px;text-align:center;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--text);font:700 17px/1 Archivo,system-ui,sans-serif}',
    '.fx-days{display:flex;gap:8px;margin:14px -18px 6px;padding:0 18px;overflow-x:auto;scrollbar-width:none}.fx-days::-webkit-scrollbar{display:none}.fx-day{flex:none;min-height:56px;padding:8px 15px;border:1px solid var(--line);border-radius:16px;background:var(--surface);color:var(--text);text-align:left;cursor:pointer;font-size:14px}.fx-day b{display:block;font-size:16px;white-space:nowrap}.fx-day small{font-size:13.5px;color:var(--muted);white-space:nowrap}.fx-day[aria-pressed=true]{background:var(--day);border-color:var(--day);color:var(--ink)}.fx-day[aria-pressed=true] small{color:var(--ink)}',
    '.fx-l.fx-m li{grid-template-columns:minmax(0,1fr) auto;align-items:center}.fx-m span{display:block}.fx-m b{font-size:17px;line-height:1.3;margin:2px 0}.fx-m small{font-size:14px;color:var(--muted)}.fx-sw{min-height:44px;padding:0 15px;border:1px solid var(--line);border-radius:999px;background:var(--surface-2);color:var(--text);font-size:15px;font-weight:700;cursor:pointer}.fx-pick.wide{grid-column:1/-1}',
    '.fx-t{position:sticky;bottom:calc(84px + env(safe-area-inset-bottom));z-index:3;display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 0 0;padding:10px 10px 10px 18px;border-radius:999px;background:#17181C;color:#fff;box-shadow:0 6px 20px rgba(0,0,0,.45);font-weight:700}.fx-t button{min-height:44px;padding:0 16px;border:0;border-radius:999px;background:rgba(255,255,255,.16);color:#fff;font:700 15px/1 Archivo,system-ui,sans-serif}',
    '.fx-l{margin:0;padding:0;list-style:none}.fx-l li{display:grid;grid-template-columns:104px minmax(0,1fr);gap:12px;padding:12px 0;border-top:1px solid var(--line)}.fx-l li:first-child{border-top:0;padding-top:2px}.fx-l span{color:var(--day);font-weight:700;font-size:15px}.fx-l b{display:block}.fx-n{margin:12px 0 0;color:var(--muted);font-size:14.5px;line-height:1.5}',
    '.fx-plate{display:grid;grid-template-columns:128px minmax(0,1fr);gap:16px;align-items:center}.fx-plate svg{width:128px;height:128px}.fx-plate p{margin:0 0 8px}.fx-plate p:last-child{margin:0}.fx-plate b{display:block}.fx-plate i{display:inline-block;width:12px;height:12px;margin-right:7px;border-radius:3px}',
    '.fx-c{display:flex;align-items:center;gap:12px;min-height:48px;border-top:1px solid var(--line)}.fx-c:first-child{border-top:0}.fx-c input{width:24px;height:24px;flex:none;accent-color:var(--home)}.fx-c input:checked+span{color:var(--muted);text-decoration:line-through}.fx-w{margin:18px 0 0;padding:14px;border-radius:14px;border:1px solid var(--bad);font-size:15px}#tab-fit :focus-visible{outline:3px solid var(--night);outline-offset:2px}',
    'nav#mainNav{grid-template-columns:repeat(7,1fr)}body.world nav#mainNav{grid-template-columns:repeat(7,minmax(0,72px))}@media(max-width:374px){body.world nav#mainNav button{font-size:11px}}'
  ].join('')));

  /* ==========================================================================
     4. SCREENS
     ========================================================================== */
  var sub = 'gym', ses = '', quick = false, timer = 0, ends = 0;
  function draw() {
    clearInterval(timer); box.innerHTML = ''; var seg = box.appendChild(el('div', 'fx-seg')); seg.setAttribute('role', 'tablist');
    [['gym', 'Get moving'], ['meals', 'Meal plan']].forEach(function (t) { var b = seg.appendChild(btn('', t[1], function () { sub = t[0]; draw(); })); b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', sub === t[0]); });
    sub === 'gym' ? gym() : meals();
  }
  function count(days) { var from = iso(day(-days)); return load().log.filter(function (x) { return x.d > from && x.s !== 'S'; }).length; }

  function gym() {
    var p = plan(), now = box.appendChild(el('div', 'fx-now')), n = count(7), names = { D: 'Day shift', N: 'Night shift', O: 'Home', T: 'Travel day', P: 'PJ day' };
    now.appendChild(el('small', '', names[kind(0)] + ' today')); now.appendChild(el('b', '', p.head)); now.appendChild(el('p', '', p.words));
    if (p.s && !ses) now.appendChild(btn('fx-b', 'Start ' + SES[p.s].n.toLowerCase().replace('session a', 'session A').replace('session b', 'session B'), function () { start(p.s); }));
    box.appendChild(el('p', 'fx-n', (n ? n + (n === 1 ? ' session' : ' sessions') + ' in the last 7 days.' : 'Nothing logged in the last 7 days.') + ' Aim for 2.'));
    if (ses) { session(); return; }
    box.appendChild(el('h2', '', 'Or pick one')); var g = box.appendChild(el('div', 'fx-row'));
    Object.keys(SES).forEach(function (k) { var b = g.appendChild(btn('fx-pick', '', function () { start(k); })); if (k === 'S') b.classList.add('wide'); b.appendChild(el('b', '', SES[k].n)); b.appendChild(document.createTextNode(SES[k].w)); });
    rules();
  }
  function start(k) { ses = k; quick = false; draw(); var h = box.querySelector('h2'); if (h) h.scrollIntoView({ block: 'start', behavior: 'smooth' }); }
  function session() {
    var S = SES[ses], d = load(), sets = S.once ? 1 : quick ? 2 : 3, list = S.ex.filter(function (e) { return !quick || e[4]; }), ticks = 0;
    box.appendChild(el('h2', '', S.n + (quick ? ', 15 minute version' : ''))); box.appendChild(el('p', 'fx-n', (S.once ? '' : 'Warm up first: ') + S.warm)).style.margin = '0 0 12px';
    list.forEach(function (e) {
      var c = box.appendChild(el('div', 'fx-x')); c.appendChild(el('h3', '', e[1])); c.appendChild(el('p', '', (S.once ? '' : sets + ' sets of ') + e[2] + '. ' + e[5])); var r = c.appendChild(el('div', 'fx-sets'));
      for (var i = 1; i <= sets; i++) (function (i) { var b = r.appendChild(btn('fx-set', '', function () { var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); ticks += on ? 1 : -1; if (on && !S.once) rest(/second/.test(e[2]) ? 60 : 90); })); b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', e[1] + ', set ' + i); b.appendChild(el('span', '', i + '')).appendChild(el('span')); })(i);   // inner span: stops wheeldates.js stamping a weekday on 1, 2, 3
      if (e[3]) { var k = r.appendChild(el('label', 'fx-kg')), inp = k.appendChild(el('input')); inp.type = 'text'; inp.inputMode = 'decimal'; inp.maxLength = 6; inp.value = d.kg[e[0]] || ''; inp.placeholder = '\u2013'; inp.setAttribute('aria-label', e[1] + ' weight in kilos'); k.appendChild(document.createTextNode('kg')); inp.addEventListener('input', function () { var x = load(); x.kg[e[0]] = inp.value.trim(); save(x); }); }
    });
    var msg = el('p', 'fx-n'); msg.setAttribute('role', 'status');
    var t = box.appendChild(el('div', 'fx-t')); t.hidden = true; t.style.display = 'none'; t.appendChild(el('span', 'fx-tt')); t.appendChild(btn('', 'Skip', function () { clearInterval(timer); t.style.display = 'none'; }));
    box.appendChild(btn('fx-b go', 'Finish session', function () { if (!ticks) { msg.textContent = 'Tap the numbers as you finish each set, then tap this.'; return; } var x = load(); x.log.push({ d: iso(day(0)), s: ses, n: ticks }); x.log = x.log.slice(-400); if (!save(x)) { msg.textContent = 'Couldn\u2019t save. This browser is blocking storage.'; return; } ses = ''; draw(); window.scrollTo(0, 0); }));
    if (!S.once) box.appendChild(btn('fx-b', quick ? 'Full session' : 'Wrecked? 15 minute version', function () { quick = !quick; draw(); })); box.appendChild(btn('fx-b', 'Leave it for now', function () { ses = ''; draw(); window.scrollTo(0, 0); })); box.appendChild(msg); rules();
  }
  function rest(secs) {
    var t = box.querySelector('.fx-t'), l = box.querySelector('.fx-tt'); clearInterval(timer); ends = Date.now() + secs * 1000; t.hidden = false; t.style.display = '';
    (function go() { var s = Math.max(0, Math.round((ends - Date.now()) / 1000)); l.textContent = s ? 'Rest ' + Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') : 'Go. Next set'; if (!s) { clearInterval(timer); try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) { /* iPhones don't */ } } else if (!go.on) { go.on = 1; timer = setInterval(go, 500); } })();
  }
  function rules() {
    var w = box.appendChild(el('div', 'fx-w')); w.appendChild(el('b', '', 'Stop if it\u2019s sharp, in a joint, or you feel crook.'));
    w.appendChild(document.createTextNode(' Chest pain, trouble breathing or feeling faint: call 000. Severe muscle pain with very dark urine after training: see a doctor the same day. Got an injury or a health condition, or new to this? Check with your GP first.'));
  }

  /* ---------- the meal plan: seven days off the roster, tap a day, tap Swap for another idea ---------- */
  var mealDay = 0;
  function meals() {
    var DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], E = EAT[kind(mealDay)] || EAT.D, d0 = day(mealDay), now = box.appendChild(el('div', 'fx-now'));
    now.appendChild(el('small', '', E.n + (mealDay === 0 ? ' today' : mealDay === 1 ? ' tomorrow' : ' on ' + DN[d0.getDay()]))); now.appendChild(el('b', '', E.head)); now.appendChild(el('p', '', E.tip));
    var days = box.appendChild(el('div', 'fx-days')); days.setAttribute('role', 'group'); days.setAttribute('aria-label', 'Pick a day');
    for (var k = 0; k < 7; k++) (function (k) { var d = day(k), b = days.appendChild(btn('fx-day', '', function () { mealDay = k; var y = window.scrollY, x = days.scrollLeft; draw(); window.scrollTo(0, y); box.querySelector('.fx-days').scrollLeft = x; })); b.appendChild(el('b', '', k ? DN[d.getDay()] + ' ' + d.getDate() : 'Today')); b.appendChild(el('small', '', (EAT[kind(k)] || EAT.D).n)); b.setAttribute('aria-pressed', k === mealDay); })(k);
    var l = box.appendChild(el('ul', 'fx-l fx-m'));
    E.rows.forEach(function (r, i) { var li = l.appendChild(el('li')), d = li.appendChild(el('div')), at = (nth(mealDay) + i) % r[2].length; d.appendChild(el('span', '', r[0])); var what = d.appendChild(el('b', '', pickMeal(r, mealDay, i))); d.appendChild(el('small', '', r[1])); var sw = li.appendChild(btn('fx-sw', 'Swap', function () { at = (at + 1) % r[2].length; what.textContent = r[2][at]; })); sw.setAttribute('aria-label', 'Swap ' + r[1].toLowerCase()); });
    box.appendChild(el('h2', '', 'Build your mess plate')); var p = box.appendChild(el('div', 'fx-plate'));
    p.innerHTML = '<svg viewBox="0 0 128 128" role="img" aria-label="Plate: half vegetables, a quarter protein, a quarter carbs"><circle cx="64" cy="64" r="62" fill="#F4F1E8"/><path d="M61 14a50 50 0 0 0 0 100z" fill="#4E9A4B"/><path d="M67 14a50 50 0 0 1 47 47H67z" fill="#B5522E"/><path d="M67 67h47a50 50 0 0 1-47 47z" fill="#E5B458"/></svg><div><p><b><i style="background:#4E9A4B"></i>Half veg or salad</b>Hit the salad bar first.</p><p><b><i style="background:#B5522E"></i>Quarter protein</b>About the size of your palm.</p><p><b><i style="background:#E5B458"></i>Quarter carbs</b>About the size of your fist.</p></div>';
    box.appendChild(el('h2', '', 'Crib bag')); var b = box.appendChild(el('div')), d = load();
    BAG.forEach(function (x) { var c = b.appendChild(el('label', 'fx-c')), i = c.appendChild(el('input')); i.type = 'checkbox'; i.checked = !!d.bag[x]; c.appendChild(el('span', '', x)); i.addEventListener('change', function () { var s = load(); if (i.checked) s.bag[x] = 1; else delete s.bag[x]; save(s); }); });
    box.appendChild(btn('fx-b', 'Untick for next swing', function () { var s = load(); s.bag = {}; save(s); var y = window.scrollY; draw(); window.scrollTo(0, y); }));
    box.appendChild(el('p', 'fx-n', 'General advice for healthy adults, not a diet plan. If you have diabetes, a health condition, allergies or take medicine, ask your GP or an Accredited Practising Dietitian what suits you.'));
  }
  // For talk.js: the meal that fits the time of day
  function meal() { var t = kind(0), E = EAT[t] || EAT.D, h = new Date().getHours(), i = t === 'N' ? (h >= 6 && h < 11 ? 4 : h < 6 ? 3 : h < 16 ? 0 : h < 19 ? 1 : 2) : t === 'D' ? (h < 7 ? 0 : h < 11 ? 1 : h < 15 ? 2 : h < 18 ? 3 : 4) : t === 'T' ? (h < 9 ? 0 : h < 18 ? 1 : 3) : (h < 10 ? 0 : h < 15 ? 1 : 2); i = Math.min(i, E.rows.length - 1); return [E.rows[i][0], E.rows[i][1], pickMeal(E.rows[i], 0, i)]; }

  window.seFit = { plan: plan, meal: meal, show: function (s) { sub = s === 'meals' ? 'meals' : 'gym'; mealDay = 0; var b = document.querySelector('[data-tab="fit"]'); if (b) b.click(); draw(); } };
  var tabBtn = document.querySelector('[data-tab="fit"]'); var drawn = iso(day(0)); if (tabBtn) tabBtn.addEventListener('click', function () { if (ses && sub === 'gym' && drawn === iso(day(0))) return; drawn = iso(day(0)); draw(); });   // fresh each time in case the day or roster changed, but never in the middle of a session: that wiped the ticked sets
  draw();
})();
