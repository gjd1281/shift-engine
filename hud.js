/* ============================================================================
   hud.js — the "cab display": every page after the tyre, and the tyre's fit   (23 Dec 2026)
   ----------------------------------------------------------------------------
   WHY:  Gavin, 23 Dec 2026, on his iPhone: "The wheel is covered at bottom!! No other
         pages look better!! Make it look futuristic. It looks like Commodore 64."
         Two faults: (1) the tyre was sized to the screen's WIDTH only, so in Safari
         (shorter screen) it ran under the tab bar; (2) Pay, Log, Fit, Skills, Docs and
         Crib still had the old boxes and typewriter lettering.
   WHAT
     1. FIT      The tyre is sized to the space between the headline and the tab bar.
     2. LOOK     One dark glass style for every page: wide lettering, big figures, soft
                 light in the mode's own colour. This is the only look now.
     2b. MEDICAL Gavin, 23 Dec 2026: "Make medicals a priority". A card straight under the
                 tyre counts the medical down (or asks for the date), a dot goes on the
                 Skills tab when it's inside 60 days, and it leads the Skills page.
     3. DIALS    Pay: a dial of the cycle. Log: hours per shift and hours-awake dial.
                 Skills: a dial for the medical, a ring for each other ticket. Crib: picture tiles.
                 They only READ what the page already works out. No sums live here
                 except angles, so they can't disagree with the page.
   NEEDS: worlds.js first (it adds body.world). Uses seScenes for the Crib pictures.
   GOTCHA: a bare 1-31 as an element's only text gets a weekday stamped on it by
         wheeldates.js, so figures here carry an empty <span> or a unit.
   GOTCHA: iPhone Safari changes the screen height as you scroll. The tyre is fitted to
         100svh (the smallest height), or it would keep changing size under your thumb.
   ========================================================================== */
(function () {
  'use strict';
  var body = document.body, $ = function (id) { return document.getElementById(id); }, RO = window.seRoster; if (!RO) return;
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
  var W = 'body.world ', P = 'body.world .panel:not(#tab-roster) ', R = 'body.world #tab-roster>section ', A = 'Archivo,-apple-system,system-ui,sans-serif';

  /* ==========================================================================
     1. LOOK
     ========================================================================== */
  document.head.appendChild(el('style', '', [
    // colours: the mode still picks the accents (--day, --night, --home), the pages underneath are one deep blue-black
    'body.world{--bg:#06090F;--surface:#0E141E;--surface-2:#182130;--line:rgba(190,212,255,.14);--text:#F3F7FD;--muted:#A9B6C9;--ink:#10131A;--glass:linear-gradient(160deg,rgba(150,185,255,.105),rgba(150,185,255,.035));background:radial-gradient(120vw 70vh at 100% 0,color-mix(in srgb,var(--night) 20%,transparent),transparent 70%),radial-gradient(110vw 60vh at 0 100%,color-mix(in srgb,var(--day) 11%,transparent),transparent 70%),#06090F;background-attachment:fixed;padding-bottom:calc(112px + env(safe-area-inset-bottom))}',
    // the painted sky melts into the page instead of stopping at a line
    W + '#wdScene::after{content:"";position:absolute;left:0;right:0;bottom:0;height:110px;background:linear-gradient(rgba(6,9,15,0),#06090F)}body.world:not(.on-roster) #wdScene{height:calc(230px + env(safe-area-inset-top))!important;-webkit-mask-image:linear-gradient(#000 18%,transparent);mask-image:linear-gradient(#000 18%,transparent);opacity:.5}body.world:not(.on-roster) .brandBot{color:#fff;-webkit-text-fill-color:#fff}body.world:not(.on-roster) #wdScene::after{display:none}body.world:not(.on-roster) header{margin-bottom:16px}',
    // lettering: no typewriter, no shouting
    P + ':is(button,input,select,label,span,div,p,b,td,th,a,li,small,strong,i),' + R + ':is(button,input,select,label,span,div,p,b,td,th,a,li,small,strong,i){font-family:' + A + '!important;letter-spacing:0!important;text-transform:none!important}',
    P + 'h2,' + R + 'h2,' + W + '.hd-t{margin:0 0 12px;padding:0;border:0;font:750 20px/1.2 ' + A + ';font-stretch:118%;color:var(--text)}' + P + '.hint,' + R + '.hint{margin:0 0 12px;font-size:15px;line-height:1.45;color:var(--muted)}',
    // every section is a pane of glass
    W + '.panel>section,' + P + '.sub>section{margin:0 0 14px!important;padding:20px 18px;border:1px solid var(--line);border-radius:26px;background:var(--glass);box-shadow:inset 0 1px 0 rgba(255,255,255,.09),0 18px 40px rgba(0,0,0,.28)}',
    // fields
    W + '.panel .field{min-height:60px;padding:7px 0;border-color:var(--line)}' + W + '.panel .field:last-of-type{border-bottom:0}' + W + '.panel .field label{font-size:16px;font-weight:600}' + W + '.panel .field .unit{font-size:15px}',
    W + '.panel :is(input[type=number],input[type=date],input[type=time],input[type=text],select){-webkit-appearance:none;appearance:none;min-height:46px;padding:0 14px;border:1px solid var(--line);border-radius:14px;background:rgba(4,8,15,.62);color:var(--text);font-size:17px;font-weight:700;font-variant-numeric:tabular-nums;color-scheme:dark;box-shadow:inset 0 2px 7px rgba(0,0,0,.35)}' + W + '.panel :is(input,select):focus{outline:2px solid var(--day);outline-offset:2px}',
    // switches, chips, buttons
    W + '.panel .seg{margin:0 0 12px;padding:5px;gap:5px;border:1px solid var(--line);border-radius:18px;background:rgba(4,8,15,.55);overflow:visible}' + W + '.panel .seg button{min-height:46px;border-radius:13px;font-size:16px;font-weight:700}' + W + '.panel .seg button[aria-pressed=true]{background:var(--day);color:var(--ink);box-shadow:0 0 24px color-mix(in srgb,var(--day) 45%,transparent)}',
    W + '.panel :is(.preset,.mach){min-height:44px;padding:0 16px;border:1px solid var(--line);border-radius:999px;background:rgba(150,185,255,.07);color:var(--text);font-size:15px;font-weight:600}' + W + '.panel :is(.preset,.mach)[aria-pressed=true]{border-color:var(--day);background:color-mix(in srgb,var(--day) 20%,transparent);color:var(--text);box-shadow:0 0 18px color-mix(in srgb,var(--day) 30%,transparent)}',
    W + '.panel :is(button.ghost,label.ghost,button.solid,.wx-card button,.fx-b,.mt-btn){min-height:52px;border:1px solid var(--line);border-radius:17px;background:rgba(150,185,255,.09);color:var(--text)!important;font-size:16px;font-weight:700;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}' + W + '.panel :is(button.solid,.fx-b.go,.aDay,.aHome,#htSend){border:0;background:var(--day);color:var(--ink)!important;box-shadow:0 8px 26px color-mix(in srgb,var(--day) 32%,transparent)}' + W + '.panel .aBad{color:#FF8E96!important}' + W + '.panel label.ghost{display:flex;align-items:center;justify-content:center;line-height:1.2!important}',
    // figures
    P + '.cell{padding:15px 14px;border:1px solid var(--line);border-radius:19px;background:rgba(4,8,15,.42)}' + P + '.cell .lab,' + P + '.lab{font-size:14px!important;color:var(--muted)}' + P + '.cell .val{margin:5px 0 3px;font-size:25px!important;font-weight:800;font-stretch:112%;font-variant-numeric:tabular-nums;color:var(--text)}' + P + '.note{font-size:14px!important;line-height:1.35;color:var(--muted)}' + P + '.paygrid{gap:10px}',
    P + ':is(.count,.awake,.verdict,.profile,.packBox,.scoreHero,.payhero){border:1px solid var(--line);border-left-width:1px!important;border-radius:20px;background:rgba(4,8,15,.42);padding:18px}' + P + ':is(.count .n,.scoreHero .n2){font-size:54px;font-weight:800;font-stretch:116%;background:none;-webkit-text-fill-color:currentColor;color:var(--day)}' + P + '.count .u,' + P + '.verdict .body,' + P + '.count .when{font-size:15px;color:var(--muted)}' + P + '.verdict .head{font-size:24px;font-weight:800;font-stretch:112%}' + P + '.verdict.ok{border-color:var(--home)}' + P + '.verdict.bad{border-color:#FF6673}',
    P + '.bar{height:9px;border-radius:9px;background:rgba(150,185,255,.14)}' + P + '.bar i{border-radius:9px;background:var(--day);box-shadow:0 0 16px var(--day)}',
    P + '.warn{margin:14px 0 0;padding:13px 15px;border:0;border-radius:16px;background:rgba(150,185,255,.075);font-size:14.5px;line-height:1.45;color:var(--muted)}',
    // payslip table
    P + 'table{font-size:16px}' + P + 'th{padding:0 0 8px;border:0;font-size:14px;font-weight:600;color:var(--muted)}' + P + 'td{padding:6px 0;border-color:var(--line);font-weight:600;white-space:nowrap}' + P + 'td input[type=time]{width:88px;min-height:44px;padding:0 3px;font-size:15px;text-align:center}' + P + 'td input::-webkit-calendar-picker-indicator{display:none}' + P + '.hrs{font-size:15px}',
    // tickets, files, lists
    P + '.drop::before{content:"";display:block;width:46px;height:46px;margin:0 auto 12px;background:var(--day);-webkit-mask:var(--doc) center/contain no-repeat;mask:var(--doc) center/contain no-repeat;--doc:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%23000\' stroke-width=\'1.7\' stroke-linecap=\'round\' stroke-linejoin=\'round\'%3E%3Cpath d=\'M6 3h8l4 4v14H6zM14 3v4h4M12 11v6M9 14h6\'/%3E%3C/svg%3E")}' + P + '.td::first-letter{text-transform:uppercase}' + P + '.td.warn,' + P + '.td.soon{color:#FFB74A}' + P + '.td.bad{color:#FF8E96}' + P + '.td{margin-left:0!important;display:inline-block;margin-top:5px;padding:4px 11px!important;border:0!important;border-radius:99px;background:color-mix(in srgb,currentColor 15%,transparent);font-size:14px!important;font-weight:700}' + P + ':is(#ticketList,#docList,#resumeBox,#hoursList) :is(button,label,a.open){min-height:44px;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--line);border-radius:14px;background:rgba(150,185,255,.08);color:var(--text);font-size:15px!important;font-weight:600}',
    P + '.drop{padding:34px 16px;border:1.5px dashed color-mix(in srgb,var(--day) 60%,transparent);border-radius:22px;background:color-mix(in srgb,var(--day) 8%,transparent);color:var(--text);font-size:19px;font-weight:700}' + P + '.drop .mono{font-size:14.5px!important;font-weight:500;color:var(--muted)}' + P + '.empty{padding:8px 0;font-size:15px}' + W + '.panel .field>div{display:flex;align-items:center;white-space:nowrap;flex:none}' + W + '.panel .field>label{min-width:0}' + W + '.panel input[type=date]{width:152px;padding:0 10px;font-size:15.5px}' + W + '.panel input[type=time]{width:150px}' + W + '#tab-roster :is(input,select,.kicker,.lab){font-family:' + A + '!important;letter-spacing:0!important;text-transform:none!important}' + P + '.hd-none{display:none}',
    // Fit
    P + '.fx-seg{border-radius:18px;padding:5px;background:rgba(4,8,15,.55)}' + P + '.fx-seg button{border-radius:13px}' + P + '.fx-now{border-radius:26px;padding:22px 20px;background:linear-gradient(135deg,var(--day),var(--day2));box-shadow:0 18px 44px color-mix(in srgb,var(--day) 26%,transparent)}' + P + '.fx-now b{font-weight:800;font-stretch:112%;font-size:27px}' + P + ':is(.fx-pick,.fx-x,.fx-w){border-radius:20px;background:var(--glass);border-color:var(--line)}' + P + '.fx-w{border-color:rgba(255,102,115,.5)}' + P + '.fx-now .fx-b{background:#0B0F16;color:var(--day)!important;border:0}',
    P + '#tab-fit h2,body.world #tab-fit.panel:not(#tab-roster) h2{margin-top:24px}',
    // short screens (small iPhones in Safari): a smaller headline leaves room for the tyre
    '@media(max-height:600px){body.world .wd-head{height:100px}body.world .wd-lock{height:72px;zoom:.74}body.world .wd-sub{margin-top:2px}}',
    // tab bar: floating glass, the lit icon is where you are
    W + 'nav#mainNav{left:10px;right:10px;bottom:calc(8px + env(safe-area-inset-bottom)*.72);max-width:520px;margin:0 auto;padding:6px;border:1px solid rgba(190,212,255,.18);border-radius:26px;background:rgba(13,18,28,.95);-webkit-backdrop-filter:blur(18px) saturate(1.5);backdrop-filter:blur(18px) saturate(1.5);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 14px 34px rgba(0,0,0,.5)}' + W + 'nav#mainNav button{min-height:54px;border-radius:19px;color:#B7C2D3}' + W + 'nav#mainNav button[aria-selected=true]{background:color-mix(in srgb,var(--day) 20%,transparent);color:var(--day);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--day) 45%,transparent)}' + W + 'nav#mainNav button[aria-selected=true] svg{filter:drop-shadow(0 0 7px var(--day))}',
    // Roster page: glass for what sits under the tyre
    W + ':is(.ht-bar,.ht-card,.pw-strip,.wx-card){border-radius:24px;background:var(--glass),#0B111A;border:1px solid var(--line)}' + W + '.pw-strip.soon{border:2px solid #f5c542}' + W + '.wd-poster{border-radius:18px;box-shadow:0 10px 30px color-mix(in srgb,var(--day) 30%,transparent)}',
    // 2. FIT: --tyre and --gap are set below
    W + '.wrap{overflow-x:clip}' + W + '.ringbox{width:var(--tyre,100%);margin:var(--gap,84px) auto 0}' + W + '.ringbox .core{transform:scale(var(--hub,1))}',
    // dials
    '.hd{display:none}body.world .hd{display:block;margin:0 0 14px;padding:20px 18px 18px;border:1px solid var(--line);border-radius:30px;background:radial-gradient(90% 70% at 50% 30%,color-mix(in srgb,var(--day) 13%,transparent),transparent),var(--glass);box-shadow:inset 0 1px 0 rgba(255,255,255,.1),0 20px 46px rgba(0,0,0,.34);text-align:center}.hd svg{display:block;width:100%;height:auto;overflow:visible}.hd text{font-family:' + A + ';text-anchor:middle;fill:#F3F7FD}.hd .s{fill:#A9B6C9;font-size:14px;font-weight:600}.hd .n{font-weight:800;font-stretch:114%;font-variant-numeric:tabular-nums}.hd p{margin:6px 0 0;font-size:15.5px;line-height:1.4;color:var(--muted)}',
    '.md{display:none}body.world:not(.viewmode) .md{display:grid;grid-template-columns:84px minmax(0,1fr);gap:16px;align-items:center;margin:14px 0 12px;padding:16px;border:1px solid var(--line);border-radius:24px;background:var(--glass),#0B111A;color:var(--text);font:500 15.5px/1.4 ' + A + '}.md svg{display:block;width:84px;height:84px;overflow:visible}.md text{font-family:' + A + ';text-anchor:middle;fill:#F3F7FD}.md b{display:block;font-size:19px;line-height:1.2;font-weight:800;margin-bottom:3px}.md p{margin:0;color:var(--muted)}.md button,.md .md-d{min-height:46px;margin-top:11px;padding:0 17px;border:1px solid var(--line);border-radius:15px;background:rgba(150,185,255,.09);color:var(--text);font:700 15.5px/1 ' + A + '}.md .md-r{display:flex;gap:8px}.md .md-go{border:0;background:var(--day);color:var(--ink)}.md .md-d{-webkit-appearance:none;appearance:none;flex:1;min-width:0;max-width:170px;padding:0 10px;background:rgba(4,8,15,.62);color-scheme:dark}.md.soon{border-color:#FFB74A!important}.md.over{border-color:#FF6673!important}.md :focus-visible{outline:2px solid var(--day);outline-offset:2px}body.world nav#mainNav button.md-dot{position:relative}body.world nav#mainNav button.md-dot::after{content:"";position:absolute;top:6px;right:calc(50% - 17px);width:10px;height:10px;border-radius:50%;background:#FFB74A;box-shadow:0 0 0 2px #0D121C}body.world nav#mainNav button.md-dot.over::after{background:#FF6673}',
    '.hd-r{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.hd-r div{font-size:14px;line-height:1.25;color:var(--text);font-weight:600;overflow-wrap:anywhere}.hd-r svg{margin-bottom:8px}' + W + '#tab-pay .payhero{display:none}' + W + '#tab-log .awake :is(.big2,.u2,.meter,.scale){display:none}.hd-in{display:none}body.world .hd-in{display:block;margin:0 0 10px}body.world .awake .verdict2{font-size:16px;line-height:1.45;text-align:center}',
    // crib: picture tiles instead of a grid of boxes
    W + '.subtabs{grid-template-columns:1fr 1fr!important;gap:10px;margin:0 0 14px;border:0;border-radius:0;overflow:visible;background:none}' + W + '.subtabs button{position:relative;display:flex;align-items:flex-end;min-height:104px!important;padding:12px 14px;border:1px solid var(--line)!important;border-radius:22px;overflow:hidden;background:#0E141E!important;color:#fff!important;font-size:17px!important;font-weight:800;line-height:1.1;text-align:left;box-shadow:none}' + W + '.subtabs canvas{position:absolute;inset:0;width:100%;height:100%;opacity:.82}' + W + '.subtabs button::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 25%,rgba(4,7,12,.88))}' + W + '.subtabs span{position:relative;z-index:1}' + W + '.subtabs button[aria-selected=true]{border:2px solid var(--day)!important;box-shadow:0 0 26px color-mix(in srgb,var(--day) 36%,transparent)}',
    W + '.gameWrap{border-radius:22px;border-color:var(--line);overflow:hidden}' + W + ':is(#hellFrame,#bossFrame){border-radius:22px!important}' + P + '.hud{font-size:20px;font-weight:800}',
    '@media(prefers-reduced-motion:no-preference){.hd .arc{animation:hdarc .9s cubic-bezier(.2,.8,.2,1)}}@keyframes hdarc{from{stroke-dashoffset:var(--full)}}'
  ].join('\n')));

  /* ==========================================================================
     2. FIT: the tyre always sits clear of the tab bar
     ========================================================================== */
  var ring = document.querySelector('.ringbox'), nav = $('mainNav'), ruler = body.appendChild(el('i')); ruler.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none'; ruler.setAttribute('aria-hidden', 'true');
  var last = '', busy = false;
  function fit() {
    if (busy || !ring || !body.classList.contains('world') || !body.classList.contains('on-roster')) return;
    var H = ruler.offsetHeight || innerHeight, wide = ring.parentNode.clientWidth, lowest = H - nav.offsetHeight - 10 - (innerHeight - nav.getBoundingClientRect().bottom > 0 ? Math.min(40, innerHeight - nav.getBoundingClientRect().bottom) : 8);
    var before = ring.previousElementSibling; while (before && !before.offsetHeight) before = before.previousElementSibling;
    var top = before ? before.getBoundingClientRect().bottom + scrollY : 200, gap = Math.max(34, Math.min(84, (lowest - top) * .17)), size = Math.max(200, Math.min(wide, (lowest - top - gap) / 1.012)), key = Math.round(size) + '/' + Math.round(gap);
    if (key === last) return; last = key; ring.style.setProperty('--tyre', Math.round(size) + 'px'); ring.style.setProperty('--gap', Math.round(gap) + 'px'); ring.style.setProperty('--hub', (size / 354).toFixed(3));
    busy = true; dispatchEvent(new Event('resize')); busy = false;      // worlds.js repaints the scene round the new size
  }

  /* ==========================================================================
     3. DIALS
     ========================================================================== */
  function xy(a, r, c) { a = (a - 90) * Math.PI / 180; return (c + Math.cos(a) * r).toFixed(1) + ' ' + (c + Math.sin(a) * r).toFixed(1); }
  function arc(from, to, r, c) { return 'M' + xy(from, r, c) + 'A' + r + ' ' + r + ' 0 ' + (to - from > 180 ? 1 : 0) + ' 1 ' + xy(to, r, c); }
  // a dial from 225 round to 135: k = 0..1 full, words in the middle
  function dial(k, colour, small, big, foot, size) {
    var c = 150, r = 118, a0 = -130, a1 = 130, len = r * 260 * Math.PI / 180, t = ''; k = Math.max(0, Math.min(1, k || 0));
    for (var i = 0; i <= 52; i++) { var a = a0 + i * 5, on = i / 52 <= k; t += '<path d="M' + xy(a, 136, c) + 'L' + xy(a, i % 13 ? 142 : 147, c) + '" stroke="' + (on ? colour : 'rgba(190,212,255,.26)') + '" stroke-width="' + (i % 13 ? 1.6 : 2.6) + '"/>'; }
    return '<svg viewBox="0 0 300 250" role="img" aria-label="' + (small + ': ' + big + '. ' + foot).replace(/"/g, '') + '"><defs><filter id="hdg" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="7"/></filter></defs><g fill="none" stroke-linecap="round">' + t +
      '<path d="' + arc(a0, a1, r, c) + '" stroke="rgba(190,212,255,.12)" stroke-width="15"/>' + (k > .003 ? '<path d="' + arc(a0, a0 + 260 * k, r, c) + '" stroke="' + colour + '" stroke-width="15" opacity=".55" filter="url(#hdg)"/><path class="arc" style="--full:' + (len * k).toFixed(0) + '" d="' + arc(a0, a0 + 260 * k, r, c) + '" stroke="' + colour + '" stroke-width="15" stroke-dasharray="' + (len * k + 2).toFixed(0) + ' 9999"/>' : '') + '</g>' +
      '<text class="s" x="150" y="112">' + small + '</text><text class="n" x="150" y="163" font-size="' + (size || 46) + '">' + big + '</text><text class="s" x="150" y="190">' + foot + '</text></svg>';
  }
  function txt(id) { var e = $(id); return e ? e.textContent.trim() : ''; }
    function place(tab, cls) { var p = $('tab-' + tab), e = p.querySelector(':scope>.' + cls); if (!e) { e = el('div', 'hd ' + cls); p.insertBefore(e, p.firstChild); } return e; }

  function pay() {
    var e = place('pay', 'hd-pay'), g = RO.get(), n = g.pattern.length, a = (g.anchor || '').split('-').map(Number), d = new Date(), day = a[0] ? ((Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(a[0], a[1] - 1, a[2])) / 864e5) % n) + n) % n + 1 : 1, amt = txt('cycleAmt'), has = /[1-9]/.test(amt);
    e.innerHTML = dial(day / n, 'var(--day)', 'Gross per cycle', has ? amt : 'Add your rate', 'Day ' + day + ' of ' + n, has ? (amt.length > 7 ? 34 : 41) : 27) + '<p>' + (has ? txt('cycleNote').replace(/ \u00b7 /g, ', ') : 'Put your hourly rate in below and this fills in.') + '</p>';
  }
  function log() {
    var e = place('log', 'hd-log'), rows = [].slice.call(document.querySelectorAll('#swipeBody tr')).map(function (r) { return { d: (r.cells[0] || {}).textContent || '', h: parseFloat((r.cells[r.cells.length - 1] || {}).textContent) || 0, n: !!r.querySelector('.N') }; }), sum = rows.reduce(function (t, r) { return t + r.h; }, 0), w = 260 / Math.max(rows.length, 1), s = '';
    rows.forEach(function (r, i) { var h = Math.min(1, r.h / 14) * 104, x = 20 + i * w + w * .22, b = w * .56, col = r.n ? 'var(--night)' : 'var(--day)'; s += '<rect x="' + x.toFixed(1) + '" y="100" width="' + b.toFixed(1) + '" height="104" rx="9" fill="rgba(190,212,255,.09)"/><rect x="' + x.toFixed(1) + '" y="' + (204 - h).toFixed(1) + '" width="' + b.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="9" fill="' + col + '"/><text class="s" x="' + (x + b / 2).toFixed(1) + '" y="' + (196 - 0) + '" style="fill:#10131A;font-weight:800;font-size:13px">' + (r.h ? r.h.toFixed(1) : '') + '</text><text class="s" x="' + (x + b / 2).toFixed(1) + '" y="225" style="font-size:12.5px">' + r.d.trim() + '</text>'; });
    e.innerHTML = '<svg viewBox="0 0 300 234" role="img" aria-label="' + sum.toFixed(1) + ' hours over your last ' + rows.length + ' shifts"><text class="s" x="150" y="16">Your last ' + rows.length + ' shifts</text><text class="n" x="150" y="66" font-size="48">' + sum.toFixed(1) + ' hrs</text>' + s + '</svg><p>' + txt('vHead') + '</p>';
    var box = document.querySelector('#tab-log .awake'), g = box && (box.querySelector('.hd-in') || box.insertBefore(el('div', 'hd hd-in'), box.firstChild)); if (g) { g.style.cssText = 'padding:0;border:0;background:none;box-shadow:none'; var hrs = parseFloat(txt('awakeHrs')) || 0; g.innerHTML = dial(hrs / 28, hrs >= 17 ? '#FF6673' : hrs >= 13 ? '#FFB74A' : 'var(--home)', 'Awake for', hrs ? hrs.toFixed(1) + ' hrs' : 'Set a time', hrs >= 17 ? 'Do not drive' : hrs >= 13 ? 'Getting risky' : 'OK so far', 42); }
  }
  // Every dated ticket: { n: name, g: days left, m: is it a medical, w: 'Fri 19 Feb 2027' }
  function dated() {
    var t0 = new Date(); t0 = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate());
    return (window.seTickets ? window.seTickets.list() : []).filter(function (t) { return /^\d{4}-\d\d-\d\d$/.test(t.d || ''); }).map(function (t) { var a = t.d.split('-').map(Number), d = new Date(a[0], a[1] - 1, a[2]); return { n: String(t.n || 'Ticket'), m: t.medical, g: Math.round((d - t0) / 864e5), w: d.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).replace(/,/g, '') }; }).sort(function (a, b) { return a.g - b.g; });
  }
  function tone(g) { return g < 0 ? '#FF6673' : g <= 60 ? '#FFB74A' : 'var(--home)'; }
  function advice(g) { return g < 0 ? 'Talk to your supervisor before your next shift.' : g <= 30 ? 'Book it now. Spots fill up.' : g <= 60 ? 'Time to book it in.' : 'All good. We\u2019ll flag it 60 days out.'; }

  /* ---------- the medical card, straight under the tyre ---------- */
  var card = el('section', 'md'), under = document.querySelector('.wd-poster'); card.setAttribute('aria-label', 'Your medical'); if (under) under.parentNode.insertBefore(card, under);
  function medical() {
    var m = dated().filter(function (t) { return t.m; })[0], b = nav.querySelector('[data-tab=skills]'), key = m ? m.g + m.w : 'none';
    b.classList.toggle('md-dot', !!m && m.g <= 60); b.classList.toggle('over', !!m && m.g < 0);
    if (card.dataset.k === key) return; card.dataset.k = key;
    card.className = 'md' + (m && m.g < 0 ? ' over' : m && m.g <= 60 ? ' soon' : '');
    var L = 2 * Math.PI * 42, k = m ? Math.max(.02, Math.min(1, m.g / 365)) : 0, col = m ? tone(m.g) : 'var(--day)';
    card.innerHTML = '<svg viewBox="0 0 110 110" aria-hidden="true"><g fill="none" stroke-width="10" transform="rotate(-90 55 55)"><circle cx="55" cy="55" r="42" stroke="rgba(190,212,255,.14)"/>' + (m ? '<circle cx="55" cy="55" r="42" stroke="' + col + '" stroke-linecap="round" stroke-dasharray="' + (L * k).toFixed(0) + ' 999"/>' : '') + '</g>' +
      (m ? '<text x="55" y="59" font-size="28" font-weight="800">' + Math.abs(m.g) + '<tspan></tspan></text><text x="55" y="76" font-size="13" font-weight="600" style="fill:#A9B6C9">' + (m.g < 0 ? 'days over' : m.g === 1 ? 'day' : 'days') + '</text>' : '<path d="M55 36v38M36 55h38" stroke="var(--day)" stroke-width="10" stroke-linecap="round"/>') + '</svg><div></div>';
    var d = card.lastChild; d.appendChild(el('b', '', m ? (m.g < 0 ? 'Your medical has run out' : m.g === 0 ? 'Your medical runs out today' : 'Medical runs out ' + m.w) : 'When does your medical run out?')); d.appendChild(el('p', '', m ? advice(m.g) : 'Put the date in once and we\u2019ll count it down for you.'));
    if (m) { var c = d.appendChild(el('button', '', m.g <= 60 ? 'Update the date' : 'See all my tickets')); c.type = 'button'; c.addEventListener('click', function () { b.click(); }); }
    else {                                                 // a Save button, because iPhones can fill in today's date the moment the picker opens
      var r = d.appendChild(el('div', 'md-r')), i = r.appendChild(el('input', 'md-d')), go = r.appendChild(el('button', 'md-go', 'Save')); i.type = 'date'; go.type = 'button'; i.setAttribute('aria-label', 'Medical runs out on');
      go.addEventListener('click', function () { if (!/^20\d\d-/.test(i.value) || !window.seTickets) { i.focus(); return; } window.seTickets.setMedical(i.value); medical(); });
    }
  }
  function skills() {
    var e = place('skills', 'hd-skills'), all = dated(), M = all.filter(function (t) { return t.m; })[0], T = all.filter(function (t) { return t !== M; }).slice(0, 3);
    // the medical gets the big dial, everything else gets a ring
    e.innerHTML = M ? dial(M.g / 365, tone(M.g), 'Your medical', M.g < 0 ? 'Run out' : M.g + (M.g === 1 ? ' day' : ' days'), M.g < 0 ? 'Ran out ' + M.w : 'Runs out ' + M.w, 42) + '<p>' + advice(M.g) + '</p>' : dial(0, 'var(--day)', 'Your medical', 'No date yet', 'Add it below', 32) + '<p>Put it in once. It counts down and warns you 60 days out.</p>';
    if (!T.length) return;
    e.appendChild(el('h3', 'hd-t', 'Your tickets')).style.cssText = 'margin:22px 0 14px'; var r = e.appendChild(el('div', 'hd-r'));
    T.forEach(function (t) { var col = tone(t.g), k = Math.max(.02, Math.min(1, t.g / 365)), L = 2 * Math.PI * 42, c = r.appendChild(el('div')); c.innerHTML = '<svg viewBox="0 0 110 110" role="img" aria-label="' + (t.g < 0 ? 'Ran out ' + -t.g + ' days ago' : t.g + ' days left') + '"><g fill="none" stroke-width="9" transform="rotate(-90 55 55)"><circle cx="55" cy="55" r="42" stroke="rgba(190,212,255,.13)"/><circle cx="55" cy="55" r="42" stroke="' + col + '" stroke-linecap="round" stroke-dasharray="' + (L * k).toFixed(0) + ' 999" style="filter:drop-shadow(0 0 6px ' + col + ')"/></g><text class="n" x="55" y="59" font-size="27">' + Math.abs(t.g) + '<tspan></tspan></text><text class="s" x="55" y="75" style="font-size:12px">' + (t.g < 0 ? 'days over' : t.g === 1 ? 'day' : 'days') + '</text></svg>'; c.appendChild(document.createTextNode(t.n)); });
  }
  // Crib: each game gets a painted scene
  function crib() {
    var best = $('bestScore'); if (best) best.classList.toggle('hd-none', !/\d/.test(best.textContent));   // no score yet: no giant dash
    var S = window.seScenes, bs = document.querySelectorAll('#tab-crib .subtabs button'); if (!S || !bs.length || bs[0].querySelector('canvas')) return;
    [['pit', 'D'], ['monster', 'N'], ['waste', 'D'], ['west', 'N'], ['space', 'N']].forEach(function (s, i) { var b = bs[i], t, c; if (!b) return; t = b.textContent; b.textContent = ''; c = b.appendChild(el('canvas')); c.width = 344; c.height = 208; c.setAttribute('aria-hidden', 'true'); b.appendChild(el('span')).textContent = t; try { S.paint(c.getContext('2d'), s[0], s[1], { W: 344, H: 208, cx: 172, ty: 250, R: 130, u: .74, TT: 120, G: 176, S0: 0 }); } catch (e) { c.remove(); } });
  }

  /* ---------- keep the dials in step with the page ---------- */
  var DRAW = { pay: pay, log: log, skills: skills, crib: crib }, wait = 0;
  function redraw(name) { if (!body.classList.contains('world')) return; try { medical(); } catch (e) { /* never stop the page */ } if (name === 'roster') { fit(); return; } if (DRAW[name]) try { DRAW[name](); } catch (e) { /* a dial must never stop the page */ } }
  function open() { var b = document.querySelector('#mainNav [aria-selected=true]'); return b ? b.dataset.tab : ''; }
  function later(ms) { clearTimeout(wait); wait = setTimeout(function () { redraw(open()); }, ms); }
  [].forEach.call(nav.querySelectorAll('button'), function (b) { b.addEventListener('click', function () { setTimeout(function () { redraw(b.dataset.tab); }, 0); }); });
  document.addEventListener('input', function () { later(220); }); document.addEventListener('change', function () { later(60); }); document.addEventListener('click', function () { later(260); });
  addEventListener('resize', function () { if (!busy) later(120); }); if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { later(30); });
  if (window.MutationObserver) new MutationObserver(function () { last = ''; later(30); }).observe(body, { attributes: true, attributeFilter: ['class'] });
  redraw('roster'); later(400);
})();
