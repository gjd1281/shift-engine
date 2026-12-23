/* ============================================================================
   mates.js — "I'm worried about someone": help lines and how to help  (23 Dec 2026)
   ----------------------------------------------------------------------------
   WHY: Gavin, 23 Dec 2026: "I want a help line attached and help a mate advice."
   WHERE: a button under the tyre, a link at the foot of every tab, the talk
          button (when someone says they're struggling), and the trial-over lock
          screen, so help never sits behind the paywall. Works in every mode.
   RULES FOR THIS FILE
     - Plain words, no jokes, no movie styling, no sound, no pop-ups.
     - NOTHING HERE IS COUNTED. Don't add stats events to this page or its
       buttons: who opened it is nobody's business.
     - Never name or describe a method of suicide or self-harm.
     - Phone numbers are written out as well as linked. Works with no internet
       (a phone signal is still needed to ring).
   NUMBERS CHECKED 23 Dec 2026 (all listed as 24 hours, 7 days):
     MATES 1300 642 111 ............ qbcc.qld.gov.au, coalminesinquiry.qld.gov.au
     Lifeline 13 11 14, text 0477 13 11 14 ... aihw.gov.au crisis support page
     Beyond Blue 1300 22 4636, MensLine 1300 78 99 78 ... healthdirect.gov.au
     Suicide Call Back 1300 659 467, 13YARN 13 92 76 .... healthdirect.gov.au
   ADVICE drawn from healthdirect.gov.au (suicide warning signs), lifeline.org.au
     (I'm worried about someone), health.qld.gov.au (how to talk to someone at
     risk) and mensline.org.au (helping a mate), put in our own words.
   RE-CHECK the numbers every 6 months and change CHECKED below.
   ========================================================================== */
(function () {
  'use strict';
  var CHECKED = '23 December 2026';
  var LINES = [                                             // [name, number shown, number dialled, who it's for]
    ['MATES', '1300 642 111', '1300642111', 'Mining, energy and construction workers, and their families'],
    ['Lifeline', '13 11 14', '131114', 'Anyone, for anything. You can also text 0477 13 11 14'],
    ['Beyond Blue', '1300 22 4636', '1300224636', 'Feeling low, anxious or worn out'],
    ['MensLine', '1300 78 99 78', '1300789978', 'Blokes, relationships and family'],
    ['Suicide Call Back Service', '1300 659 467', '1300659467', 'Thinking about suicide, worried about someone, or lost someone'],
    ['13YARN', '13 92 76', '139276', 'Aboriginal and Torres Strait Islander crisis support']
  ];
  var MATE = [                                              // [heading, words]
    ['Notice the change', 'Gone quiet, snappy, not sleeping, drinking more, skipping dinner, or talking like nothing will get better.'],
    ['Pick a quiet spot', 'Side by side is easier than face to face. In the ute, on a walk, or after dinner.'],
    ['Ask, then listen', '\u201cYou haven\u2019t seemed yourself lately. What\u2019s going on?\u201d Let them talk. You don\u2019t have to fix it, and don\u2019t laugh it off.'],
    ['Worried about suicide? Ask straight out', '\u201cAre you thinking about suicide?\u201d Asking won\u2019t put the idea in their head. It shows you care and you can handle the answer.'],
    ['If they say yes', 'Stay with them, or get someone you both trust to. Ring one of these lines together. If they\u2019re in danger, call 000. Don\u2019t promise to keep it a secret.'],
    ['Check back in', 'Tomorrow, and again next swing. It matters more than saying the perfect thing.'],
    ['Look after yourself too', 'You can ring any of these lines for advice on helping someone else.']
  ];
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  document.head.appendChild(el('style', '', [
    '.mt-o{position:fixed;inset:0;z-index:10050;overflow:auto;-webkit-overflow-scrolling:touch;background:#F7F5F0;color:#1C2024;font:500 16px/1.5 Archivo,-apple-system,system-ui,sans-serif}',
    '.mt-w{max-width:480px;margin:0 auto;padding:calc(16px + env(safe-area-inset-top)) 18px calc(32px + env(safe-area-inset-bottom))}',
    '.mt-h{display:flex;align-items:center;justify-content:space-between;gap:12px}.mt-o .mt-h h2{all:unset;font:800 25px/1.15 Archivo,-apple-system,system-ui,sans-serif;color:#1C2024!important}',
    '.mt-o button,.mt-o a{font-family:inherit;touch-action:manipulation}.mt-x{min-height:46px;padding:0 18px;border:1px solid #B9BEC4;border-radius:12px;background:#fff;color:#1C2024;font-size:16px;font-weight:700}',
    '.mt-000{display:block;margin:16px 0 0;padding:15px 16px;border-radius:14px;background:#B3202A;color:#fff;text-decoration:none;font-weight:600}.mt-000 b{display:block;font-size:21px;line-height:1.25}',
    '.mt-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:18px 0 0;padding:4px;border-radius:14px;background:#E2E0D9}.mt-tabs button{min-height:50px;padding:4px 8px;border:0;border-radius:11px;background:none;color:#3E444B;font-size:16px;font-weight:700;line-height:1.2}.mt-tabs button[aria-selected=true]{background:#fff;color:#1C2024;box-shadow:0 1px 3px rgba(0,0,0,.18)}',
    '.mt-o h3{margin:24px 0 8px;font:800 19px/1.25 Archivo,-apple-system,system-ui,sans-serif;color:#1C2024}.mt-o p{margin:0 0 10px}',
    '.mt-l{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:64px;margin:0 0 8px;padding:11px 14px;border-radius:14px;background:#fff;border:1px solid #D9D7D0;color:#1C2024;text-decoration:none}.mt-l b{display:block;font-size:17px;line-height:1.3}.mt-l small{display:block;font-size:14px;line-height:1.35;color:#565D65}.mt-l strong{flex:none;font-size:17px;font-weight:800;color:#0B5C8C;white-space:nowrap}',
    '.mt-l.first{background:#0B5C8C;border-color:#0B5C8C;color:#fff}.mt-l.first small,.mt-l.first strong{color:#fff}',
    '.mt-s{margin:0;padding:0;list-style:none}.mt-s li{padding:12px 0;border-top:1px solid #D9D7D0}.mt-s b{display:block;font-size:17px;line-height:1.3;margin-bottom:2px}',
    '.mt-m{display:block;width:100%;min-height:54px;margin:0 0 8px;padding:11px 14px;border:1px solid #0B5C8C;border-radius:14px;background:#fff;color:#0B4F78;font-size:16px;font-weight:600;line-height:1.35;text-align:left}.mt-f{margin-top:22px!important;font-size:14px;line-height:1.5;color:#565D65}',
    '.mt-o :focus-visible{outline:3px solid #0B5C8C;outline-offset:2px}',
    '.mt-btn{display:block;width:100%;min-height:52px;margin:10px 0 0;padding:0 16px;border:1px solid var(--line,#555);border-radius:12px;background:var(--surface-2,#222);color:var(--text,#fff);font:700 16px/1.2 Archivo,system-ui,sans-serif;cursor:pointer}',
    '.mt-foot{display:block;width:100%;min-height:48px;margin:6px 0 0;padding:0;border:0;background:none;color:inherit;font:600 15px/1.4 Archivo,system-ui,sans-serif;text-align:left;text-decoration:underline;cursor:pointer}'
  ].join('')));

  /* ---------- sending a message: share sheet straight from the tap, else copy ---------- */
  function send(btn, words) {
    var was = btn.textContent; function say(t) { btn.textContent = t; setTimeout(function () { btn.textContent = was; }, 3500); }
    function copy() { if (navigator.clipboard) navigator.clipboard.writeText(words).then(function () { say('Copied. Paste it into a message.'); }, function () { say('Couldn\u2019t copy. Type it out: ' + words); }); else say('Type it out: ' + words); }
    if (navigator.share) navigator.share({ text: words }).catch(function (e) { if (e && e.name !== 'AbortError') copy(); }); else copy();
  }
  function msg(words) { var b = el('button', 'mt-m', '\u201c' + words + '\u201d'); b.type = 'button'; b.addEventListener('click', function () { send(b, words); }); return b; }
  function lines(box) {
    box.appendChild(el('h3', '', 'Someone to ring, any hour'));
    LINES.forEach(function (l, i) { var a = el('a', 'mt-l' + (i ? '' : ' first')), t = el('span'); a.href = 'tel:' + l[2]; t.appendChild(el('b', '', l[0])); t.appendChild(el('small', '', l[3])); a.appendChild(t); a.appendChild(el('strong', '', l[1])); box.appendChild(a); });
  }

  // One line at the very top of the "worried" page, so help is there before any reading. The full list is further down.
  function first(box) { var l = LINES[0], a = el('a', 'mt-l first'), t = el('span'); a.style.marginTop = '16px'; a.href = 'tel:' + l[2]; t.appendChild(el('b', '', 'Talk it through with MATES')); t.appendChild(el('small', '', 'Any hour. They\u2019ll help you help them')); a.appendChild(t); a.appendChild(el('strong', '', l[1])); box.appendChild(a); }

  /* ---------- the page. view = 'mate' (helping someone) or 'me' ---------- */
  function open(view) {
    var old = document.querySelector('.mt-o'); if (old) old.remove();
    var held = '', back = document.activeElement, o = el('div', 'mt-o'), w = o.appendChild(el('div', 'mt-w')); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Help lines and helping a mate');
    var h = w.appendChild(el('div', 'mt-h')); h.appendChild(el('h2', '', 'You\u2019re not on your own')); var x = h.appendChild(el('button', 'mt-x', 'Close')); x.type = 'button';
    function shut() { o.remove(); document.documentElement.style.overflow = held; if (back && back.focus) back.focus({ preventScroll: true }); }
    x.addEventListener('click', shut); o.addEventListener('keydown', function (e) { if (e.key === 'Escape') shut(); });
    var z = w.appendChild(el('a', 'mt-000')); z.href = 'tel:000'; var zb = z.appendChild(el('b')), zt = z.appendChild(el('span'));
    var tabs = w.appendChild(el('div', 'mt-tabs')), body = w.appendChild(el('div')); tabs.setAttribute('role', 'tablist');
    var T = [['mate', 'I\u2019m worried about someone'], ['me', 'I\u2019m doing it tough']].map(function (t) { var b = tabs.appendChild(el('button', '', t[1])); b.type = 'button'; b.setAttribute('role', 'tab'); b.addEventListener('click', function () { draw(t[0]); }); return b; });
    function draw(v) {
      T[0].setAttribute('aria-selected', v === 'mate'); T[1].setAttribute('aria-selected', v === 'me'); body.innerHTML = '';
      zb.textContent = v === 'mate' ? 'Someone in danger? Call 000' : 'In danger right now? Call 000'; zt.textContent = 'On site, call it in on the emergency channel as well.' + (v === 'mate' ? ' Stay with them.' : '');
      if (v === 'mate') {
        first(body); body.appendChild(el('h3', '', 'How do I help?')); var ul = body.appendChild(el('ul', 'mt-s'));
        MATE.forEach(function (m) { var li = ul.appendChild(el('li')); li.appendChild(el('b', '', m[0])); li.appendChild(document.createTextNode(m[1])); });
        body.appendChild(el('h3', '', 'Not sure how to start? Send this'));
        body.appendChild(msg('Hey mate, haven\u2019t seen much of you this swing. Want to grab dinner tonight?')); body.appendChild(msg('You\u2019ve been on my mind. How are you really going?')); lines(body);
      } else {
        var p = body.appendChild(el('p')); p.style.marginTop = '20px'; p.appendChild(el('b', '', 'You don\u2019t have to sort this out on your own.'));
        body.appendChild(el('p', '', 'If you\u2019re thinking about suicide, or you don\u2019t feel safe, call 000 or Lifeline on 13 11 14 now. Tell someone near you as well, like a roomie, your supervisor or camp reception, and ask them to stay with you.'));
        lines(body); body.appendChild(el('h3', '', 'Not that bad, but not good either?')); body.appendChild(el('p', '', 'That\u2019s still worth a call. You don\u2019t have to be in crisis. Your GP can help too, and many employers pay for free counselling (often called EAP). Ask your supervisor or HR for the number.'));
        body.appendChild(el('h3', '', 'Tell one person')); body.appendChild(msg('I\u2019m not OK and I don\u2019t want to be on my own. Can you come over or ring me now?')); body.appendChild(msg('Not travelling too well. Can you give me a ring tonight?'));
      }
      body.appendChild(el('p', 'mt-f', 'Nothing you open or tap on this page is recorded by Shift Engine. Every line here is listed as open 24 hours, 7 days. Numbers checked ' + CHECKED + '. Advice based on Healthdirect, Lifeline, MensLine and Queensland Health. This page isn\u2019t a counselling service.'));
      o.scrollTop = 0;
    }
    draw(view === 'me' ? 'me' : 'mate'); document.body.appendChild(o); held = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden'; x.focus({ preventScroll: true });
  }
  window.seMates = { open: open };

  /* ---------- ways in ---------- */
  function button(cls, words) { var b = el('button', cls, words); b.type = 'button'; b.addEventListener('click', function () { open(); }); return b; }
  var under = document.querySelector('.wd-poster') || document.getElementById('wsBar');
  if (under) under.parentNode.insertBefore(button('mt-btn mt-w1', 'I\u2019m worried about someone'), under.nextSibling);
  var wrap = document.querySelector('.wrap'); if (wrap) wrap.appendChild(button('mt-foot', 'Doing it tough, or worried about someone? Help lines'));
  window.seMates.link = function () { return button('mt-foot', 'Help lines (always free)'); };
  var lock = document.querySelector('.pw-card'); if (lock) lock.appendChild(window.seMates.link());   // paywall.js runs first; if the lock comes up later it asks for this itself
})();
