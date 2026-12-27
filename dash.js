/* Trade OS – Home, sidebar & live layer (add-on)
   - violet / mint / rose palette with a soft ambient glow and glass cards
   - sidebar on the computer, slide-out menu on the phone
   - Home: greeting, things for today, key numbers, total P&L chart, today & sessions,
     red folders (live, high impact only), weekly prep & skips, recent trades
   - Performance: the app's detailed overview (KPIs, discipline, equity, edge)
   Everything re-renders by itself when the journal changes (on this or the other device). */
(function () {
  'use strict';
  /* ---------- small round flags, drawn here: no outside service, works offline ---------- */
  var FLAGS = (function () {
    var R = function (x, y, w, h, c) { return '<path fill="' + c + '" d="M' + x + ' ' + y + 'h' + w + 'v' + h + 'h-' + w + 'z"/>'; };
    var star = function (cx, cy, r, c) { var d = ''; for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .42 : r; d += (i ? 'L' : 'M') + (cx + q * Math.cos(a)).toFixed(1) + ' ' + (cy + q * Math.sin(a)).toFixed(1); } return '<path fill="' + c + '" d="' + d + 'z"/>'; };
    var jack = function (s) { return '<g transform="scale(' + s + ')">' + R(0, 0, 24, 24, '#1F3A8A') + '<path stroke="#fff" stroke-width="5" d="M0 0l24 24M24 0L0 24"/><path stroke="#D22F3C" stroke-width="2" d="M0 0l24 24M24 0L0 24"/>' + R(8, 0, 8, 24, '#fff') + R(0, 8, 24, 8, '#fff') + R(9.7, 0, 4.6, 24, '#D22F3C') + R(0, 9.7, 24, 4.6, '#D22F3C') + '</g>'; };
    var cross = function (bg, o, i) { return R(0, 0, 24, 24, bg) + R(6, 0, 6, 24, o) + R(0, 9, 24, 6, o) + (i ? R(7.5, 0, 3, 24, i) + R(0, 10.5, 24, 3, i) : ''); };
    var us = R(0, 0, 24, 24, '#fff'); for (var i = 0; i < 4; i++) us += R(0, i * 6.86, 24, 3.43, '#CF3340'); us += R(0, 0, 13, 13.7, '#27407F'); [[3, 3], [7, 3], [11, 3], [5, 6.8], [9, 6.8], [3, 10.6], [7, 10.6], [11, 10.6]].forEach(function (p) { us += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1" fill="#fff"/>'; });
    var eu = R(0, 0, 24, 24, '#1D3FA0'); for (var k = 0; k < 12; k++) eu += star(12 + 7.2 * Math.sin(k * Math.PI / 6), 12 - 7.2 * Math.cos(k * Math.PI / 6), 1.8, '#FFD43B');
    var coin = function (a, b, c) { return '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient></defs>' + R(0, 0, 24, 24, 'url(#g)') + '<path fill="' + c + '" d="M7.6 8h8.8l2.6 8H5z"/><path fill="#fff" opacity=".45" d="M7.6 8h8.8l.6 1.9H7z"/>'; };
    var F = {
      USD: us, EUR: eu, GBP: jack(1), JPY: R(0, 0, 24, 24, '#fff') + '<circle cx="12" cy="12" r="6" fill="#D0233A"/>',
      CHF: R(0, 0, 24, 24, '#DA2B32') + '<path fill="#fff" d="M9.8 5h4.4v4.8H19v4.4h-4.8V19H9.8v-4.8H5V9.8h4.8z"/>',
      CAD: R(0, 0, 24, 24, '#fff') + R(0, 0, 6, 24, '#D8303B') + R(18, 0, 6, 24, '#D8303B') + '<path fill="#D8303B" d="M12 5.5l1.3 2.4 1.5-.6-.5 3.2 1.8-1.4.4 1.2 1.6-.2-.9 2.3.7.5-3.4 2.5.4 1.3-2.6-.4V19h-.6v-2.7l-2.6.4.4-1.3-3.4-2.5.7-.5-.9-2.3 1.6.2.4-1.2 1.8 1.4-.5-3.2 1.5.6z"/>',
      AUD: R(0, 0, 24, 24, '#1B2F7A') + jack(.5) + star(6.5, 18, 3.1, '#fff') + star(17.5, 6, 1.9, '#fff') + star(20.4, 11, 1.7, '#fff') + star(15, 12, 1.7, '#fff') + star(17.8, 18, 2, '#fff'),
      NZD: R(0, 0, 24, 24, '#16245E') + jack(.5) + [[17.5, 5.8], [20.6, 11], [14.6, 12], [17.6, 18.2]].map(function (p) { return star(p[0], p[1], 2.8, '#fff') + star(p[0], p[1], 1.9, '#D8303B'); }).join(''),
      SEK: cross('#1F5FA8', '#FFCC2E'), NOK: cross('#C7303C', '#fff', '#22356F'), DKK: cross('#C8323E', '#fff'),
      XAU: coin('#F9D976', '#C98A1B', '#8A5A0A'), XAG: coin('#EEF1F6', '#9AA3B2', '#5F6878')
    };
    F.CNH = F.CNY = R(0, 0, 24, 24, '#D8303B') + star(9, 12, 5, '#FFD43B');
    var css = '.tf{display:inline-block;width:16px;height:16px;border-radius:50%;flex:none;background:#2A2640 center/cover no-repeat;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);vertical-align:-3px;font:700 8px/16px -apple-system,BlinkMacSystemFont,system-ui,sans-serif;font-style:normal;text-align:center;color:#C9C6D8}' +
      '.tfp{display:inline-flex;flex:none;vertical-align:-3px;margin-right:8px}.tfp .tf{vertical-align:0}.tfp .tf+.tf{margin-left:-5px}.tfp .tf:first-child{z-index:1;position:relative;box-shadow:0 0 0 1.5px #0D0B16}.tfp.lg{vertical-align:-1px;margin-right:12px}.tfp.lg .tf{width:28px;height:28px;font-size:12px;line-height:28px}.tfp.lg .tf+.tf{margin-left:-9px}.tfp.lg .tf:first-child{box-shadow:0 0 0 2px #0D0B16}';
    Object.keys(F).forEach(function (c) { css += '.tf-' + c + '{background-image:url("data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">' + F[c] + '</svg>') + '")}'; });
    // one currency, or both sides of a pair (an index such as US30 or NAS100 shows its country)
    function one(c) { c = String(c || '').toUpperCase(); return F[c] ? '<i class="tf tf-' + c + '" aria-hidden="true"></i>' : ''; }
    function inner(pair) {
      var s = String(pair || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (/^(US30|NAS|USTEC|US100|US500|SPX|DJI)/.test(s)) return one('USD'); if (/^(GER|DAX|DE40|DE30|EU50)/.test(s)) return one('EUR'); if (/^(UK100|FTSE)/.test(s)) return one('GBP'); if (/^(JP225|NIK)/.test(s)) return one('JPY');
      var m = /^([A-Z]{3})([A-Z]{3})/.exec(s); if (!m || !(F[m[1]] || F[m[2]])) return '';
      return [m[1], m[2]].map(function (c) { return one(c) || '<i class="tf" aria-hidden="true">' + c.charAt(0) + '</i>'; }).join('');
    }
    function pair(p, big) { var h = inner(p); return h ? '<span class="tfp' + (big ? ' lg' : '') + '">' + h + '</span>' : ''; }
    window.TradeOSPairEl = function (p, big) { var h = inner(p); return h && window.React ? window.React.createElement('span', { className: 'tfp' + (big ? ' lg' : ''), dangerouslySetInnerHTML: { __html: h } }) : ''; };
    return { cur: one, pair: pair, css: css };
  })();

  var FONT = '-apple-system,BlinkMacSystemFont,system-ui,Segoe UI,Roboto,Helvetica Neue,Arial,sans-serif';
  var C = { ink: '#F4F3FA', mu: '#938FA8', dim: '#5F5B72', line: 'rgba(170,160,255,.10)', v: '#7C5CFF', v2: '#A08CFF', v3: '#C9BEFF',
    g: '#34D399', g2: '#6EE7B7', r: '#F2687F', r2: '#F78DA0', am: '#F6C26B', t: '#2DD4BF' };
  var NAME = window.TRADEOS_NAME || 'Marko';
  var CALK = 'tradeos-cal', FILTK = 'tradeos-cal-filter', SIDEK = 'tradeos-side', RANGEK = 'tradeos-range', MODEK = 'tradeos-mode';
  var CAL_TTL = 30 * 60 * 1000;
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var DAY3 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var DAYL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  /* ---------- helpers ---------- */
  function T() { return window.TradeOS; }
  function I() { return window.TradeOSInsights && window.TradeOSInsights.data; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(n, d) { return Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function usd(n, sign, d) { if (d == null) d = Math.abs(n) % 1 ? 2 : 0; return (n < 0 ? '−' : sign && n > 0 ? '+' : '') + '$' + num(n, d); }
  function rr(n) { return (n < 0 ? '−' : n > 0 ? '+' : '') + Math.abs(n).toFixed(1) + 'R'; }
  function col(n) { return n > 0 ? C.g : n < 0 ? C.r : C.mu; }
  function hm(d) { return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function dayLabel(d, now) {
    if (sameDay(d, now)) return 'Today';
    var tm = new Date(now); tm.setDate(tm.getDate() + 1); if (sameDay(d, tm)) return 'Tomorrow';
    return DAY3[d.getDay()] + ' ' + d.getDate() + ' ' + MON3[d.getMonth()];
  }
  function until(ms) {
    var m = Math.max(0, Math.round(ms / 60000));
    if (m < 60) return m + ' min';
    var h = Math.floor(m / 60); if (h < 24) return h + 'h ' + String(m % 60).padStart(2, '0') + 'm';
    return Math.floor(h / 24) + 'd ' + (h % 24) + 'h';
  }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSetRaw(k, v) { try { Storage.prototype.setItem.call(localStorage, k, v); } catch (e) {} }
  function badge(v, txt) { // ▲ / ▼ pill like the KPI cards in the reference
    var up = v >= 0; return '<span class="td-bd ' + (v === 0 ? 'n' : up ? 'u' : 'd') + '">' + (v === 0 ? '' : up ? '▲ ' : '▼ ') + txt + '</span>';
  }

  /* ---------- icons (simple line icons) ---------- */
  function ic(p) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var ICON = {
    home: ic('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>'),
    perf: ic('<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 6-7"/>'),
    trades: ic('<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/>'),
    cal: ic('<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>'),
    ana: ic('<path d="M6 20V11M12 20V4M18 20v-6"/>'),
    edge: ic('<path d="M9 3h6M10 3v6.5L4.5 19A1.5 1.5 0 0 0 5.8 21h12.4a1.5 1.5 0 0 0 1.3-2L14 9.5V3"/><path d="M7.5 15h9"/>'),
    recap: ic('<path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 4v5h-5"/>'),
    news: ic('<path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H9l2 2h8.5A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z"/>'),
    prep: ic('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
    skip: ic('<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>'),
    week: ic('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>'),
    acct: ic('<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 15h4"/>'),
    set: ic('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>'),
    menu: ic('<path d="M4 7h16M4 12h16M4 17h10"/>'),
    left: ic('<path d="m15 18-6-6 6-6"/>'),
    plus: ic('<path d="M12 5v14M5 12h14"/>'),
    calc: ic('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7h7M8.5 11h1M12 11h1M15.5 11h0M8.5 14.5h1M12 14.5h1M8.5 18h1M12 18h1M15.5 14.5v3.5"/>'),
    pay: ic('<circle cx="12" cy="12" r="9"/><path d="M15 9.2c-.6-.9-1.7-1.4-3-1.4-1.7 0-3 .9-3 2.1 0 2.9 6 1.5 6 4.3 0 1.2-1.3 2.1-3 2.1-1.4 0-2.6-.6-3.1-1.5M12 6v1.8M12 16.3V18"/>')
  };
  var FOLDER = '<svg class="td-fold" viewBox="0 0 14 11" aria-hidden="true"><path d="M1 2.2C1 1.5 1.5 1 2.2 1h3l1.3 1.4h5.3c.7 0 1.2.5 1.2 1.2v5.2c0 .7-.5 1.2-1.2 1.2H2.2C1.5 10 1 9.5 1 8.8z" fill="#F2687F"/></svg>';

  /* ---------- styles ---------- */
  var GLASS = 'background:linear-gradient(180deg,rgba(255,255,255,.05),rgba(255,255,255,.012)),rgba(15,13,26,.55)!important;border-color:rgba(170,160,255,.11)!important;' +
    '-webkit-backdrop-filter:blur(22px) saturate(140%);backdrop-filter:blur(22px) saturate(140%)';
  var SW = 252, SWC = 76;
  var css = '' +
    'html{background:#05040A!important}body{background:transparent!important}' +
    '#td-bg{position:fixed;inset:0;z-index:-1;pointer-events:none;overflow:hidden;background:#05040A}' +
    '#td-bg i{position:absolute;display:block;border-radius:50%;will-change:transform}' +
    '#td-bg .b1{width:78vmax;height:78vmax;left:-30vmax;top:-36vmax;background:radial-gradient(circle,rgba(124,92,255,.30) 0%,rgba(124,92,255,.10) 36%,transparent 66%);animation:tdA 30s ease-in-out infinite alternate}' +
    '#td-bg .b2{width:70vmax;height:70vmax;right:-28vmax;top:-30vmax;background:radial-gradient(circle,rgba(45,212,191,.17) 0%,rgba(45,212,191,.05) 38%,transparent 66%);animation:tdB 36s ease-in-out infinite alternate}' +
    '#td-bg .b3{width:60vmax;height:60vmax;left:20vmax;top:-26vmax;background:radial-gradient(circle,rgba(160,140,255,.10) 0%,transparent 62%);animation:tdC 42s ease-in-out infinite alternate}' +
    '#td-bg .b4{width:62vmax;height:62vmax;right:-22vmax;bottom:-38vmax;background:radial-gradient(circle,rgba(242,104,127,.08) 0%,transparent 62%);animation:tdA 48s ease-in-out infinite alternate-reverse}' +
    '#td-bg .gr{position:absolute;inset:0;border-radius:0;background:linear-gradient(180deg,transparent 0,transparent 50%,rgba(5,4,10,.6) 100%)}' +
    '@keyframes tdA{to{transform:translate(8vmax,6vmax) scale(1.08)}}@keyframes tdB{to{transform:translate(-8vmax,7vmax) scale(1.1)}}@keyframes tdC{to{transform:translate(-10vmax,8vmax)}}' +
    'main div[style*="background: rgb(19, 18, 26)"],main .ti-card,.td-card{' + GLASS + '}' +
    'header{background:rgba(8,7,15,.55)!important;border-bottom-color:rgba(170,160,255,.08)!important}' +
    '[data-tdh]{display:none!important}' +
    /* sidebar */
    'body.td-side{padding-left:' + SW + 'px}body.td-side.td-col{padding-left:' + SWC + 'px}' +
    '#td-side{position:fixed;left:0;top:0;bottom:0;width:' + SW + 'px;z-index:35;display:flex;flex-direction:column;gap:4px;padding:18px 14px 14px;box-sizing:border-box;font-family:' + FONT + ';color:' + C.ink + ';' +
      'background:linear-gradient(180deg,rgba(18,15,32,.72),rgba(10,9,18,.72));-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);border-right:1px solid rgba(170,160,255,.09);overflow-y:auto;scrollbar-width:none}' +
    '#td-side::-webkit-scrollbar{display:none}' +
    'body.td-col #td-side{width:' + SWC + 'px;padding-left:12px;padding-right:12px}' +
    '.td-brand{display:flex;align-items:center;gap:11px;padding:2px 6px 16px;min-height:38px}' +
    '.td-logo{width:34px;height:34px;border-radius:10px;flex:none;display:flex;align-items:flex-end;justify-content:center;gap:3px;padding-bottom:9px;box-sizing:border-box;background:linear-gradient(135deg,#8B6CFF,#5B3FE0);box-shadow:0 6px 18px rgba(124,92,255,.35),inset 0 1px 0 rgba(255,255,255,.25)}' +
    '.td-logo i{display:block;width:4px;border-radius:2px;background:#fff}' +
    '.td-brand b{font-size:16px;font-weight:700;letter-spacing:-.01em;display:block}.td-brand small{display:block;font-size:11px;color:' + C.mu + '}' +
    '.td-sec{font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:' + C.dim + ';padding:14px 10px 6px}' +
    '.td-nav{display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;color:#B3AFC6;font:500 14px ' + FONT + ';padding:9px 10px;border-radius:10px;cursor:pointer;text-align:left;position:relative;white-space:nowrap}' +
    '.td-nav:hover{background:rgba(255,255,255,.05);color:' + C.ink + '}' +
    '.td-nav.on{background:linear-gradient(90deg,rgba(124,92,255,.24),rgba(124,92,255,.08));color:' + C.ink + ';box-shadow:inset 0 0 0 1px rgba(160,140,255,.18)}' +
    '.td-nav.on svg{color:' + C.v3 + '}' +
    '.td-nav svg{flex:none}.td-nav span{flex:1;overflow:hidden;text-overflow:ellipsis}.td-nav .td-nb{flex:none}' +
    '.td-nb{font-size:11px;font-weight:700;min-width:20px;height:20px;border-radius:99px;display:inline-flex;align-items:center;justify-content:center;padding:0 6px;box-sizing:border-box;background:rgba(242,104,127,.18);color:' + C.r2 + '}' +
    '.td-nb.v{background:rgba(124,92,255,.2);color:' + C.v3 + '}' +
    'body.td-col .td-nav span,body.td-col .td-nav .td-nb,body.td-col .td-sec,body.td-col .td-brand div,body.td-col .td-mini{display:none}' +
    'body.td-col .td-nav{justify-content:center;padding:10px 0}body.td-col .td-brand{justify-content:center;padding-left:0;padding-right:0}' +
    '.td-mini{margin-top:auto;border-radius:14px;padding:13px 14px;background:rgba(255,255,255,.04);border:1px solid rgba(170,160,255,.10);font-size:12px;color:' + C.mu + '}' +
    '.td-mini b{display:block;color:' + C.ink + ';font-size:13px;font-weight:600;margin-bottom:2px}' +
    '.td-mini .td-pb{margin-top:10px}' +
    '.td-col-btn{margin-top:10px;display:flex;align-items:center;gap:10px;border:0;background:none;color:' + C.dim + ';font:500 12px ' + FONT + ';cursor:pointer;padding:8px 10px;border-radius:10px}' +
    '.td-col-btn:hover{color:' + C.ink + ';background:rgba(255,255,255,.04)}body.td-col .td-col-btn{justify-content:center}body.td-col .td-col-btn svg{transform:rotate(180deg)}body.td-col .td-col-btn span{display:none}' +
    'body.td-col .td-mini+.td-col-btn{margin-top:auto}' +
    /* phone menu */
    '.td-mbtn{width:44px;height:44px;flex:none;border-radius:14px;border:1px solid rgba(170,160,255,.14);background:rgba(20,17,36,.6);color:' + C.ink + ';display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}' +
    '#td-drawer{position:fixed;inset:0;z-index:2147481000;display:flex}' +
    '#td-drawer .sc{position:absolute;inset:0;background:rgba(3,2,8,.6);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);animation:tdFade .2s}' +
    '#td-drawer .pn{position:relative;width:84%;max-width:320px;height:100%;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 18px) 14px calc(env(safe-area-inset-bottom,0px) + 18px);display:flex;flex-direction:column;gap:2px;overflow-y:auto;font-family:' + FONT + ';color:' + C.ink + ';' +
      'background:linear-gradient(180deg,#14112A,#0A0914);border-right:1px solid rgba(170,160,255,.12);box-shadow:20px 0 60px rgba(0,0,0,.5);animation:tdIn .25s cubic-bezier(.2,.8,.2,1)}' +
    '@keyframes tdIn{from{transform:translateX(-100%)}}@keyframes tdFade{from{opacity:0}}' +
    /* layout */
    '#td-home{display:flex;flex-direction:column;gap:16px;min-width:0}' +
    '.td-g2{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:16px}' +
    '.td-g2r{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2fr);gap:16px}' +
    '.td-g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}' +
    '.td-g3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}' +
    '@media (max-width:1100px){.td-g4{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '@media (max-width:900px){.td-g2,.td-g2r,.td-g3{grid-template-columns:minmax(0,1fr)}}' +
    '@media (max-width:640px){.td-g4{gap:12px}}' +
    '.td-card{border:1px solid;border-radius:18px;padding:18px 20px;color:' + C.ink + ';font-family:' + FONT + ';font-variant-numeric:tabular-nums;min-width:0;position:relative}' +
    '.td-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px;min-width:0}' +
    '.td-h b{font-size:15px;font-weight:600;letter-spacing:-.01em;display:flex;align-items:center;gap:8px}.td-h span{font-size:12px;color:' + C.mu + '}.td-h span.td-big{font-size:30px}@media (max-width:640px){.td-h span.td-big{font-size:26px}}' +
    '.td-lnk{border:0;background:none;color:' + C.v2 + ';font:600 13px ' + FONT + ';cursor:pointer;padding:0}' +
    '.td-bd{display:inline-flex;align-items:center;font-size:11px;font-weight:700;padding:3px 7px;border-radius:7px;white-space:nowrap}' +
    '.td-bd.u{background:rgba(52,211,153,.14);color:' + C.g2 + '}.td-bd.d{background:rgba(242,104,127,.14);color:' + C.r2 + '}.td-bd.n{background:rgba(255,255,255,.07);color:' + C.mu + '}' +
    /* live strip */
    '.td-tick{display:flex;align-items:center;height:40px;border-radius:12px;overflow:hidden;font-family:' + FONT + ';font-size:13px;color:#D5D2E4;border:1px solid;' + GLASS + '}' +
    '.td-live{flex:none;display:flex;align-items:center;gap:7px;padding:0 14px;height:100%;font-weight:700;font-size:11px;letter-spacing:.1em;color:' + C.ink + ';border-right:1px solid ' + C.line + '}' +
    '.td-live i,.td-dot{width:7px;height:7px;border-radius:50%;background:' + C.g + ';box-shadow:0 0 0 0 rgba(52,211,153,.6);animation:tdPulse 2s infinite;flex:none;display:inline-block}' +
    '.td-dot.r{background:' + C.r + ';box-shadow:0 0 0 0 rgba(242,104,127,.6);animation-name:tdPulseR}.td-dot.off{background:#5F5B72;animation:none}' +
    '@keyframes tdPulse{70%{box-shadow:0 0 0 7px rgba(52,211,153,0)}100%{box-shadow:0 0 0 0 rgba(52,211,153,0)}}' +
    '@keyframes tdPulseR{70%{box-shadow:0 0 0 7px rgba(242,104,127,0)}100%{box-shadow:0 0 0 0 rgba(242,104,127,0)}}' +
    '.td-vp{flex:1;min-width:0;overflow:hidden;height:100%;-webkit-mask-image:linear-gradient(90deg,transparent,#000 40px,#000 calc(100% - 40px),transparent);mask-image:linear-gradient(90deg,transparent,#000 40px,#000 calc(100% - 40px),transparent)}' +
    '.td-track{display:flex;width:max-content;height:100%;align-items:center;will-change:transform;font-variant-numeric:tabular-nums}.td-tset{display:flex;align-items:center;flex:none}' +
    '.td-it{display:inline-flex;align-items:center;gap:8px;padding:0 22px;white-space:nowrap;position:relative}' +
    '.td-it+.td-it:before{content:"";position:absolute;left:0;top:50%;width:3px;height:3px;border-radius:50%;background:#3B3948;transform:translateY(-50%)}' +
    '.td-it b{color:' + C.ink + ';font-weight:600}.td-it em{font-style:normal;color:' + C.mu + '}' +
    '.td-cur{display:inline-flex;align-items:center;justify-content:center;height:20px;min-width:36px;padding:0 6px;border-radius:6px;background:rgba(160,140,255,.12);color:' + C.ink + ';font:700 11px ' + FONT + ';letter-spacing:.04em}' +
    '.td-fold{width:14px;height:11px;flex:none}' +
    /* greeting */
    '.td-greet{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;flex-wrap:wrap;padding:4px 2px 0}' +
    '.td-gl{display:flex;align-items:center;gap:12px;min-width:0}' +
    '.td-hi{font-size:30px;font-weight:700;letter-spacing:-.03em;line-height:1.1;color:' + C.ink + ';font-family:' + FONT + '}' +
    '.td-sub{font-size:14px;color:' + C.mu + ';margin-top:6px;font-family:' + FONT + '}.td-sub b{color:' + C.ink + ';font-weight:600}' +
    '.td-gr{display:flex;align-items:center;gap:8px;font-family:' + FONT + '}' +
    '.td-chip{display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:600;padding:6px 11px;border-radius:99px;background:rgba(160,140,255,.10);color:#D5D2E4;white-space:nowrap;border:1px solid rgba(170,160,255,.10)}' +
    '.td-th{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:1px solid;border-radius:14px;padding:12px 14px;color:' + C.ink + ';font-family:' + FONT + ';cursor:pointer;transition:transform .15s,border-color .15s;' + GLASS + '}' +
    '.td-th:hover{border-color:rgba(170,160,255,.24)!important;transform:translateY(-1px)}' +
    '.td-ic{width:34px;height:34px;border-radius:11px;flex:none;display:flex;align-items:center;justify-content:center;font-size:15px}' +
    '.td-th div{flex:1;min-width:0}.td-th b{display:block;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.td-th small{display:block;font-size:12px;color:' + C.mu + ';margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    /* KPI cards */
    '.td-kpi{display:flex;flex-direction:column;gap:10px;cursor:default}' +
    '.td-kl{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:13px;color:' + C.mu + '}' +
    '.td-kv{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;min-height:40px;overflow:hidden}' +
    '.td-kv b{font-size:27px;font-weight:700;letter-spacing:-.03em;line-height:1;white-space:nowrap}.td-kv b small{font-size:13px;font-weight:500;color:' + C.mu + ';margin-left:5px;letter-spacing:0}' +
    '.td-ks{font-size:12px;color:' + C.dim + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.td-pb{height:6px;border-radius:6px;background:rgba(255,255,255,.07);overflow:hidden}.td-pb i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#7C5CFF,#2DD4BF)}' +
    '.td-mb{display:flex;align-items:flex-end;gap:4px;height:34px}.td-mb i{display:block;width:9px;border-radius:3px;min-height:3px}' +
    '@media (max-width:640px){.td-kv b{font-size:22px}.td-card{padding:15px 16px}.td-kpi .td-spark{display:none}}' +
    /* chart */
    '.td-ch{position:relative;height:250px;margin:6px -4px 0;touch-action:pan-y;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.td-ch svg{display:block;width:100%;height:100%;overflow:visible}' +
    '@media (max-width:640px){.td-ch{height:190px}}' +
    '.td-tip{position:absolute;pointer-events:none;transform:translate(-50%,-115%);background:rgba(20,17,36,.92);border:1px solid rgba(170,160,255,.2);border-radius:10px;padding:7px 10px;font-size:12px;white-space:nowrap;opacity:0;transition:opacity .12s}' +
    '.td-tip b{display:block;font-size:14px}.td-tip span{color:' + C.mu + '}' +
    '.td-seg{display:flex;gap:3px;background:rgba(255,255,255,.05);border-radius:99px;padding:3px}' +
    '.td-seg button{border:0;background:none;color:' + C.mu + ';font:600 11px ' + FONT + ';padding:5px 10px;border-radius:99px;cursor:pointer}' +
    '.td-seg button[aria-pressed=true]{background:rgba(124,92,255,.28);color:' + C.ink + '}' +
    '.td-big{font-size:30px;font-weight:700;letter-spacing:-.03em;line-height:1}' +
    '.td-cs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:14px;padding-top:14px;border-top:1px solid ' + C.line + '}' +
    '.td-cs div{font-size:12px;color:' + C.mu + '}.td-cs b{display:block;font-size:16px;color:' + C.ink + ';font-weight:600;margin-top:3px}' +
    /* today */
    '.td-today{display:flex;flex-direction:column;gap:16px}' +
    '.td-tw{display:flex;align-items:center;gap:18px}' +
    '.td-ring{position:relative;width:118px;height:118px;flex:none}.td-ring svg{display:block}' +
    '.td-ring div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}' +
    '.td-ring b{font-size:20px;font-weight:700;letter-spacing:-.02em}.td-ring small{font-size:11px;color:' + C.mu + ';margin-top:2px}' +
    '.td-st{flex:1;display:grid;gap:9px;min-width:0}' +
    '.td-st div{display:flex;justify-content:space-between;gap:8px;font-size:13px}.td-st span{color:' + C.mu + '}.td-st b{font-weight:600;white-space:nowrap}' +
    '.td-sess{display:grid;gap:7px}.td-sr{display:grid;grid-template-columns:64px 1fr;align-items:center;gap:10px;font-size:11px;color:' + C.mu + '}' +
    '.td-sr .ln{position:relative;height:8px;border-radius:4px;background:rgba(255,255,255,.05)}.td-sr .ln i{position:absolute;top:0;bottom:0;border-radius:4px}' +
    '.td-sr.on{color:' + C.ink + ';font-weight:600}' +
    '.td-now{position:absolute;top:-4px;bottom:-4px;width:2px;border-radius:2px;background:' + C.ink + ';box-shadow:0 0 8px rgba(255,255,255,.6)}' +
    '.td-sx{display:grid;grid-template-columns:64px 1fr;gap:10px;font-size:10px;color:' + C.dim + '}.td-sx div{display:flex;justify-content:space-between}' +
    /* news */
    '.td-nl{display:flex;flex-direction:column;max-height:300px;overflow-y:auto;margin:0 -8px;padding:0 8px}' +
    '.td-day{font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:' + C.dim + ';padding:12px 0 6px}.td-day:first-child{padding-top:0}' +
    '.td-ev{display:grid;grid-template-columns:44px auto minmax(0,1fr) auto;align-items:center;gap:10px;padding:9px 10px;margin:0 -10px;border-radius:10px;font-size:13px}' +
    '.td-ev.nx{background:rgba(242,104,127,.09);box-shadow:inset 0 0 0 1px rgba(242,104,127,.24)}.td-ev.past{opacity:.42}' +
    '.td-ev time{color:#D5D2E4;font-weight:600}.td-ev div{min-width:0}.td-ev div b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.td-ev div small{display:block;font-size:11px;color:' + C.mu + ';margin-top:1px}' +
    '.td-ev .cd{font-size:12px;color:' + C.mu + ';white-space:nowrap;display:flex;align-items:center;gap:6px}.td-ev.nx .cd{color:' + C.r2 + ';font-weight:600}' +
    '.td-note{font-size:13px;color:' + C.mu + ';padding:14px 0;line-height:1.45}' +
    '.td-foot{display:flex;justify-content:space-between;gap:8px;font-size:11px;color:' + C.dim + ';margin-top:10px}.td-foot span:last-child{white-space:nowrap}' +
    /* prep gallery */
    '.td-prep{display:flex;flex-direction:column}.td-prep .td-gal{flex:1}' +
    '.td-gal{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(220px,1fr);gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;margin:0 -4px;padding:2px 4px 6px;scrollbar-width:none}' +
    '.td-gal::-webkit-scrollbar{display:none}@media (max-width:640px){.td-gal{grid-auto-columns:78%}}' +
    '.td-tile{position:relative;aspect-ratio:4/3;height:100%;min-height:0;border-radius:14px;overflow:hidden;border:1px solid ' + C.line + ';background:#0C0B14;cursor:pointer;scroll-snap-align:start;padding:0;text-align:left;font-family:' + FONT + ';color:' + C.ink + '}' +
    '.td-tile img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .4s}.td-tile:hover img{transform:scale(1.04)}' +
    '.td-tile .ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:30px;font-weight:800;letter-spacing:-.02em;color:rgba(255,255,255,.12);background:radial-gradient(120% 90% at 0% 0%,rgba(124,92,255,.25),transparent 60%),radial-gradient(100% 80% at 100% 100%,rgba(45,212,191,.14),transparent 60%),#0C0B14}' +
    '.td-tile .ov{position:absolute;left:0;right:0;bottom:0;padding:34px 12px 11px;background:linear-gradient(180deg,transparent,rgba(6,5,12,.85));display:flex;flex-direction:column;gap:6px}' +
    '.td-tile .ov b{font-size:15px;font-weight:700;letter-spacing:-.01em}.td-tile .ov small{font-size:12px;color:#C9C6D8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.td-tag{position:absolute;left:10px;top:10px;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:4px 8px;border-radius:99px;background:rgba(6,5,12,.55);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:' + C.ink + '}' +
    '.td-bias{display:flex;flex-wrap:wrap;gap:4px}.td-bias span{font-size:10px;font-weight:700;padding:3px 6px;border-radius:6px;background:rgba(255,255,255,.1)}' +
    '.td-bias .bull{background:rgba(52,211,153,.2);color:' + C.g2 + '}.td-bias .bear{background:rgba(242,104,127,.2);color:' + C.r2 + '}.td-bias .range{color:#C9C6D8}' +
    '.td-add{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;border-style:dashed;border-color:rgba(124,92,255,.45);background:rgba(124,92,255,.06);color:' + C.v3 + ';font-size:13px;font-weight:600}.td-add span{font-size:24px;font-weight:400}' +
    /* recent trades */
    '.td-tr{display:grid;grid-template-columns:62px minmax(0,1.2fr) 64px minmax(0,1fr) 64px 84px;align-items:center;gap:10px;padding:10px 8px;margin:0 -8px;border-radius:10px;font-size:13px;cursor:pointer;border:0;background:none;color:' + C.ink + ';font-family:' + FONT + ';width:calc(100% + 16px);text-align:left}' +
    '.td-tr:hover{background:rgba(255,255,255,.04)}.td-tr+.td-tr{border-top:1px solid ' + C.line + '}' +
    '.td-tr .dt{color:' + C.mu + ';font-size:12px}.td-tr .pr{font-weight:600}.td-tr .su{color:' + C.mu + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.td-tr .n{text-align:right;font-weight:600}' +
    '.td-dir{font-size:10.5px;font-weight:700;padding:3px 7px;border-radius:6px;text-align:center;letter-spacing:.03em}.td-dir.l{background:rgba(52,211,153,.14);color:' + C.g2 + '}.td-dir.s{background:rgba(242,104,127,.14);color:' + C.r2 + '}' +
    '@media (max-width:640px){.td-tr{grid-template-columns:minmax(0,1fr) auto auto;gap:4px 10px}.td-tr .dt,.td-tr .su{display:none}.td-tr .rr{display:none}}' +
    '.td-dots{display:flex;flex-wrap:wrap;gap:5px;margin-top:10px}.td-dots i{width:13px;height:13px;border-radius:4px}' +
    '.td-btns{display:flex;gap:8px;margin-top:16px}.td-btn{flex:1;height:38px;border-radius:11px;border:1px solid rgba(170,160,255,.16);background:rgba(124,92,255,.10);color:' + C.ink + ';font:600 13px ' + FONT + ';cursor:pointer}' +
    '.td-btn:hover{background:rgba(124,92,255,.2)}' +
    '.td-perfbar{display:flex;align-items:center;gap:10px;font-family:' + FONT + '}.td-perfbar button{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(170,160,255,.14);background:rgba(20,17,36,.5);color:' + C.ink + ';font:600 13px ' + FONT + ';padding:8px 12px;border-radius:99px;cursor:pointer}' +
    '.td-perfbar b{font-size:13px;color:' + C.mu + ';font-weight:600;letter-spacing:.1em;text-transform:uppercase}' +
    '.td-prow{display:grid;grid-template-columns:minmax(0,1.6fr) 84px minmax(0,1.3fr) 76px 84px 84px 30px;align-items:center;gap:10px;padding:11px 0;border-top:1px solid ' + C.line + ';font-size:13px}' +
    '.td-prow.hd{border-top:0;padding-top:0;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:' + C.dim + '}' +
    '.td-prow .nm b{display:block;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.td-prow .nm small{display:block;font-size:11px;color:' + C.mu + ';margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.td-prow .pd{color:' + C.mu + ';font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.td-prow .n,.td-erow .n{text-align:right;font-weight:600;white-space:nowrap}' +
    '@media (max-width:760px){.td-prow{grid-template-columns:minmax(0,1fr) auto auto 30px}.td-prow .pd,.td-prow>div:nth-child(4),.td-prow>div:nth-child(5){display:none}}' +
    '.td-erow{display:grid;grid-template-columns:62px auto minmax(0,1fr) auto 30px;align-items:center;gap:10px;padding:10px 0;border-top:1px solid ' + C.line + ';font-size:13px}.td-erow:first-of-type{border-top:0}' +
    '.td-erow .dt{font-size:12px;color:' + C.mu + '}.td-erow .ac{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '.td-ib{width:30px;height:30px;border-radius:9px;border:0;background:rgba(255,255,255,.05);color:' + C.mu + ';cursor:pointer;font-size:13px}.td-ib:hover{background:rgba(255,255,255,.1);color:' + C.ink + '}' +
    '#td-modal{position:fixed;inset:0;z-index:2147481500;display:flex;align-items:center;justify-content:center;padding:16px;font-family:' + FONT + '}' +
    '#td-modal .sc{position:absolute;inset:0;background:rgba(3,2,8,.66);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}' +
    '#td-modal .bx{position:relative;width:100%;max-width:400px;max-height:calc(100vh - 32px);overflow-y:auto;box-sizing:border-box;background:linear-gradient(180deg,#1A1630,#100E1C);border:1px solid rgba(170,160,255,.16);border-radius:20px;padding:22px;color:' + C.ink + ';box-shadow:0 30px 80px rgba(0,0,0,.6)}' +
    '#td-modal h3{margin:0 0 14px;font-size:18px;font-weight:700;letter-spacing:-.01em}' +
    '#td-modal label{display:block;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:' + C.mu + ';margin:12px 0 6px}' +
    '#td-modal input,#td-modal select{display:block;width:100%;box-sizing:border-box;height:44px;border-radius:12px;background:rgba(5,4,10,.6);border:1px solid rgba(170,160,255,.16);color:' + C.ink + ';padding:0 12px;font:400 15px ' + FONT + ';color-scheme:dark}' +
    '#td-modal input:focus,#td-modal select:focus{outline:none;border-color:rgba(160,140,255,.7);box-shadow:0 0 0 3px rgba(124,92,255,.2)}' +
    '.td-kinds{margin-bottom:4px}.td-kinds button{flex:1;padding:8px 4px}' +
    '.td-2c{display:grid;grid-template-columns:1fr 1fr;gap:10px}.td-mnote{font-size:13px;color:' + C.mu + ';margin:10px 0 0;line-height:1.45}' +
    '.td-merr{min-height:18px;font-size:12px;color:' + C.r2 + ';margin-top:10px}.td-mb2{display:flex;gap:10px;margin-top:6px}.td-btn.y{background:linear-gradient(135deg,#8B6CFF,#6A4BF0);border-color:transparent}' +
    '.td-alert{display:inline-flex;align-items:center;gap:6px;border:1px solid rgba(170,160,255,.16);background:rgba(255,255,255,.04);color:' + C.mu + ';font:600 11px ' + FONT + ';padding:6px 10px;border-radius:99px;cursor:pointer;white-space:nowrap}' +
    '.td-alert.on{background:rgba(52,211,153,.12);border-color:rgba(52,211,153,.3);color:' + C.g2 + '}' +
    '.td-sm{display:none}@media (max-width:640px){.td-lg{display:none}.td-sm{display:inline}.td-perfbar b{font-size:11px}}' +
    '.td-cf{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}@media (max-width:640px){.td-cf{grid-template-columns:repeat(2,minmax(0,1fr))}}' +
    '.td-cf label{display:flex;flex-direction:column;gap:6px;font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:' + C.mu + '}' +
    '.td-cf input,.td-cf select{height:44px;border-radius:12px;background:rgba(5,4,10,.6);border:1px solid rgba(170,160,255,.16);color:' + C.ink + ';padding:0 12px;font:500 15px ' + FONT + ';color-scheme:dark;min-width:0;text-transform:none;letter-spacing:0}' +
    '.td-cf input:focus,.td-cf select:focus{outline:none;border-color:rgba(160,140,255,.7);box-shadow:0 0 0 3px rgba(124,92,255,.2)}' +
    '.td-calcres{margin-top:18px;padding-top:18px;border-top:1px solid ' + C.line + '}' +
    '.td-lot{display:flex;align-items:baseline;gap:10px;margin-bottom:16px}.td-lot span{font-size:13px;color:' + C.mu + '}.td-lot b{font-size:44px;font-weight:700;letter-spacing:-.03em;background:linear-gradient(90deg,#C9BEFF,#6EE7B7);-webkit-background-clip:text;background-clip:text;color:transparent}.td-lot small{font-size:12px;color:' + C.dim + '}' +
    '.td-tps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.td-tps div{padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.04);font-size:12px;color:' + C.mu + '}.td-tps b{display:block;font-size:15px;color:' + C.ink + ';margin-top:3px}' +
    '.td-btn:disabled{opacity:.4;cursor:default}' +
    '.td-rrow{display:flex;align-items:center;justify-content:space-between;gap:12px}.td-rrow b{font-size:14px;font-weight:600}.td-rrow small{display:block;font-size:12px;color:' + C.mu + ';margin-top:2px}' +
    '.td-step{display:flex;align-items:center;gap:4px;background:rgba(255,255,255,.05);border-radius:12px;padding:4px}.td-step button{width:34px;height:34px;border:0;border-radius:9px;background:rgba(255,255,255,.06);color:' + C.ink + ';font:600 18px ' + FONT + ';cursor:pointer}.td-step b{min-width:34px;text-align:center}' +
    '.td-stop{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 14px;border-radius:12px;background:rgba(52,211,153,.07);border:1px solid rgba(52,211,153,.2);font-size:13px}.td-stop span{color:' + C.mu + '}' +
    '.td-stop.hit,#td-modal .td-stop{background:rgba(242,104,127,.09);border-color:rgba(242,104,127,.3)}' +
    '.td-wrow{display:grid;grid-template-columns:90px minmax(0,1fr) auto;align-items:center;gap:10px;padding:10px 0;border-top:1px solid ' + C.line + ';font-size:13px}.td-wrow small{color:' + C.mu + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
    '#td-wprep{margin-top:16px}' +
    '.td-reuse{display:flex;flex-direction:column;align-items:flex-start;gap:3px;width:100%;margin-bottom:10px;padding:12px 14px;border-radius:14px;border:1px dashed rgba(124,92,255,.5);background:rgba(124,92,255,.07);color:' + C.v3 + ';font:600 14px ' + FONT + ';cursor:pointer;text-align:left}.td-reuse span{font-size:12px;font-weight:500;color:' + C.mu + '}' +
    '.td-curs{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.td-curs button .tf{margin:0 6px 0 -4px}.td-ev .td-cur{gap:5px;padding:0 7px 0 4px;min-width:56px;justify-content:flex-start}.td-curs button{height:32px;padding:0 12px;border-radius:99px;border:1px solid rgba(170,160,255,.14);background:transparent;color:' + C.mu + ';font:600 12px ' + FONT + ';cursor:pointer}' +
    '.td-curs button[aria-pressed=true]{background:rgba(124,92,255,.22);border-color:rgba(124,92,255,.55);color:' + C.ink + '}.td-curs button.ot{box-shadow:inset 0 0 0 1px rgba(45,212,191,.5)}' +
    '.td-ev.ot .td-cur{background:rgba(124,92,255,.35);box-shadow:0 0 0 1px rgba(160,140,255,.6)}.td-ev small .td-bd{margin-left:4px;padding:1px 6px;font-size:10px}' +
    '.td-help{width:40px;height:40px;flex:none;border-radius:12px;border:1px solid rgba(170,160,255,.16);background:rgba(20,17,36,.5);color:' + C.v3 + ';font:700 16px ' + FONT + ';cursor:pointer;display:inline-flex;align-items:center;justify-content:center}' +
    '.td-help:hover{background:rgba(124,92,255,.2)}' +
    '@media (max-width:640px){.td-hi{font-size:25px}.td-tick{height:38px;font-size:12px}.td-it{padding:0 16px}.td-greet .td-gr{display:none}}' +
    '@media (prefers-reduced-motion:reduce){#td-bg i,.td-live i,.td-dot{animation:none!important}.td-vp{overflow-x:auto}}';
  function ensureCss() {
    if (document.getElementById('td-style')) return;
    var st = document.createElement('style'); st.id = 'td-style'; st.textContent = css + FLAGS.css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- background ---------- */
  function ensureBg() {
    if (!document.body) return;
    var bg = document.getElementById('td-bg');
    if (!bg) { bg = document.createElement('div'); bg.id = 'td-bg'; bg.setAttribute('data-td', ''); bg.innerHTML = '<i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i><i class="gr"></i>'; }
    if (bg.parentElement !== document.body) document.body.insertBefore(bg, document.body.firstChild);
    var main = document.querySelector('main'), root = main && main.parentElement;
    if (root && root.style.background && root.style.getPropertyValue('background') !== 'transparent') root.style.setProperty('background', 'transparent', 'important');
  }

  /* ---------- forex sessions ---------- */
  var SESS = [
    { n: 'Sydney', tz: 'Australia/Sydney', o: 7, c: 16, col: '#2DD4BF' },
    { n: 'Tokyo', tz: 'Asia/Tokyo', o: 9, c: 18, col: '#F472B6' },
    { n: 'London', tz: 'Europe/London', o: 8, c: 17, col: '#A08CFF' },
    { n: 'New York', tz: 'America/New_York', o: 8, c: 17, col: '#34D399' }
  ];
  var fmts = {};
  function zone(tz, d) {
    var f = fmts[tz] || (fmts[tz] = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour12: false, weekday: 'short', hour: '2-digit', minute: '2-digit' }));
    var o = {}; f.formatToParts(d).forEach(function (p) { o[p.type] = p.value; });
    return { wd: o.weekday, h: +o.hour % 24, m: +o.minute };
  }
  function fxOpen(d) {
    var z = zone('America/New_York', d);
    if (z.wd === 'Sat') return false;
    if (z.wd === 'Sun') return z.h >= 17;
    if (z.wd === 'Fri') return z.h < 17;
    return true;
  }
  function sessOpen(s, d) {
    if (!fxOpen(d)) return false;
    var z = zone(s.tz, d); if (z.wd === 'Sat' || z.wd === 'Sun') return false;
    return z.h >= s.o && z.h < s.c;
  }
  // which of your own sessions fits a time (from New York's open on it counts as New York)
  window.TradeOSSessionFor = function (v, list) {
    var d = new Date(v); if (isNaN(d) || !list || !list.length) return '';
    var on = function (k) { var s = SESS[k], z = zone(s.tz, d); return z.h >= s.o && z.h < s.c; };
    var re = on(3) ? /new.?york|^ny|^us/i : on(2) ? /london|europe|^eu/i : /asia|tokyo|sydney/i;
    return list.find(function (n) { return re.test(n); }) || '';
  };
  function nextFlip(fn, now) {
    var cur = fn(now), t = new Date(Math.ceil(now.getTime() / 300000) * 300000);
    for (var i = 0; i < 2400; i++) { if (fn(t) !== cur) return t; t = new Date(t.getTime() + 300000); }
    return null;
  }
  function sessions(now) {
    return SESS.map(function (s) { return { n: s.n, col: s.col, open: sessOpen(s, now), next: nextFlip(function (d) { return sessOpen(s, d); }, now), s: s }; });
  }
  function sessBand(s, now) { // session hours as local (this device) hours of today: [start, end] in 0..24
    var base = new Date(now); base.setHours(0, 0, 0, 0); var out = [], inS = false, st = 0;
    for (var m = 0; m <= 24 * 60; m += 15) {
      var d = new Date(base.getTime() + m * 60000), z = zone(s.tz, d), o = z.h >= s.o && z.h < s.c;
      if (o && !inS) { inS = true; st = m; } if ((!o || m === 24 * 60) && inS) { inS = false; out.push([st / 60, m / 60]); }
    }
    return out;
  }

  /* ---------- journal numbers ---------- */
  function model() {
    var i = I(), t = T(); if (!i || !t) return null;
    var d = i.load(); if (!d) return null;
    var S = d.settings || {}, a = i.activeAccount(d), all = i.enriched(d);
    var mine = a ? all.filter(function (x) { return x.acct === a.id; }) : all;
    var now = new Date(), today = i.ymd(now);
    // results count on the day a trade is closed; the number of trades = opened or closed today
    var todayClosed = mine.filter(function (x) { return x.r != null && String(x.bd).slice(0, 10) === today; });
    var todayT = mine.filter(function (x) { return String(x.date).slice(0, 10) === today || todayClosed.indexOf(x) >= 0; });
    var ws = i.weekStart(now), lws = i.addDays(ws, -7), week = [0, 0, 0, 0, 0], weekN = [0, 0, 0, 0, 0], weekR = 0, lastWeekR = 0;
    mine.forEach(function (x) {
      if (x.r == null) return;
      if (x.bt >= lws && x.bt < ws) lastWeekR += x.r;
      if (x.bt < ws) return;
      var di = (x.bt.getDay() + 6) % 7; if (di < 5) { week[di] += x.r; weekN[di]++; }
      weekR += x.r;
    });
    var closed = mine.filter(function (x) { return x.r != null; });
    var open = mine.filter(function (x) { return x.r == null; });
    var R = d.reviews || { prep: [], skips: [], weeks: {} };
    var cur = {}, since = new Date(now.getTime() - 30 * 864e5);
    function addPair(p) {
      var s = String(p || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
      if (/^XAU|^XAG|^US30|^NAS|^SPX|^US500|^US100|^DJ|^WTI|^USOIL|^BTC|^ETH/.test(s)) { cur.USD = 1; return; }
      if (/^GER|^DAX|^DE40/.test(s)) { cur.EUR = 1; return; }
      if (/^UK100/.test(s)) { cur.GBP = 1; return; }
      if (/^JP225/.test(s)) { cur.JPY = 1; return; }
      if (s.length >= 6) { cur[s.slice(0, 3)] = 1; cur[s.slice(3, 6)] = 1; }
    }
    (R.prep || []).forEach(function (p) { addPair(p.pair); });
    all.forEach(function (x) { if (x.dt >= since) addPair(x.pair); });
    if (!Object.keys(cur).length) (S.pairs || []).forEach(addPair);
    return {
      d: d, S: S, a: a, now: now, all: all, mine: mine, closed: closed, todayT: todayT, todayClosed: todayClosed,
      todayPnl: todayClosed.reduce(function (s, x) { return s + x.pnl; }, 0),
      todayR: todayClosed.reduce(function (s, x) { return s + x.r; }, 0),
      week: week, weekN: weekN, weekR: weekR, lastWeekR: lastWeekR, open: open, R: R, cur: cur,
      ch: i.challenge(d), start: a ? +a.start || 0 : 0
    };
  }

  /* ---------- economic calendar (red folders) ---------- */
  var CAL = null, calErr = '', calBusy = false;
  try { CAL = JSON.parse(lsGet(CALK) || 'null'); } catch (e) { CAL = null; }
  setTimeout(function () { if (CAL && CAL.events) histMerge(CAL.events); }, 0);
  function filterMode() { return lsGet(FILTK) === 'all' ? 'all' : 'mine'; }
  function events(m, mode) {
    var ev = (CAL && CAL.events) || [];
    if ((mode || filterMode()) === 'mine' && m) { var oc0 = openCurs(m), mc = Object.keys(oc0).length ? oc0 : m.cur; if (Object.keys(mc).length) ev = ev.filter(function (e) { return mc[e.cur]; }); }
    return ev.map(function (e) { return { title: e.title, cur: e.cur, t: new Date(e.t), forecast: e.forecast, previous: e.previous, actual: e.actual }; });
  }
  async function fetchCal(force) {
    if (calBusy) return;
    if (!force && CAL && Date.now() - CAL.at < CAL_TTL) return;
    var cloud = window.__tosCloud;
    if (!cloud || !cloud.signedIn()) { calErr = CAL ? '' : 'signin'; return; }
    calBusy = true;
    try {
      var r = await cloud.invoke('quotes', { action: 'calendar' });
      if (!r || !Array.isArray(r.events)) throw { code: (r && r.error) || 'bad' };
      CAL = { at: Date.now(), events: r.events }; calErr = ''; histMerge(r.events);
      lsSetRaw(CALK, JSON.stringify(CAL));
    } catch (e) {
      calErr = e && e.code === 'action' ? 'update' : 'net';
    } finally { calBusy = false; render(true); }
  }

  /* ---------- things for today ---------- */
  var TONE = { r: ['rgba(242,104,127,.15)', C.r2], a: ['rgba(246,194,107,.14)', '#F8D49A'], v: ['rgba(124,92,255,.18)', C.v3], g: ['rgba(52,211,153,.14)', C.g2] };
  function things(m, ev) {
    var out = [], now = m.now, ch = m.ch;
    var todays = ev.filter(function (e) { return sameDay(e.t, now) && e.t.getTime() > now.getTime() - 30 * 60000; });
    if (todays.length) {
      var nx = todays.find(function (e) { return e.t > now; }) || todays[0], soon = nx.t - now;
      out.push({ p: 1, tone: 'r', ic: FOLDER, go: 'news',
        title: todays.length === 1 ? nx.cur + ' ' + nx.title + ' at ' + hm(nx.t) : todays.length + ' red folders today · next ' + hm(nx.t),
        sub: soon <= 0 ? 'Releasing now · wait for the dust to settle' : soon < 30 * 60000 ? 'In ' + until(soon) + ' · no new entries around the release' : 'In ' + until(soon) + ' · ' + todays.map(function (e) { return e.cur; }).filter(function (c, i, a) { return a.indexOf(c) === i; }).join(', ') + ' pairs will move' });
    }
    if (stopHit(m)) { var lt = lossesToday(m); out.push({ p: 0, tone: 'r', ic: '■', go: 'calc', title: 'Daily stop: ' + lt.length + ' losses today', sub: 'Your rule says stop for today · ' + usd(lt.reduce(function (s, x) { return s + x.pnl; }, 0), true) }); }
    if (ch && m.a && +m.a.dailyLoss) {
      var used = Math.max(0, -m.todayPnl) / +m.a.dailyLoss;
      if (used >= 0.5) out.push({ p: 2, tone: used >= 0.8 ? 'r' : 'a', ic: '!', title: 'Daily loss limit ' + Math.round(used * 100) + '% used', sub: usd(ch.dayLeft) + ' left today · ' + (ch.lossesToday > 0 ? ch.lossesToday + ' more loss' + (ch.lossesToday > 1 ? 'es' : '') + ' max' : 'stop for today') });
    }
    if (m.open.length) out.push({ p: 3, tone: 'v', ic: '↗', go: 'trades', title: m.open.length + ' open trade' + (m.open.length > 1 ? 's' : ''), sub: m.open.map(function (x) { return x.pair; }).slice(0, 3).join(' · ') + ' · log the result when it closes' });
    var wd = now.getDay(), prep = m.R.prep || [];
    var freshPrep = prep.some(function (p) { var ts = +String(p.id || '').replace(/\D/g, ''); return ts && now - ts < 6 * 864e5; });
    if (!prep.length || ((wd === 0 || wd === 1) && !freshPrep)) out.push({ p: 4, tone: 'v', ic: '◎', go: 'prep', title: wd === 0 || wd === 6 ? 'Weekly prep for the new week' : 'Do your weekly prep', sub: prep.length ? 'Update bias and zones of your watchlist' : 'Add the pairs you watch with bias and zones' });
    var ws = I().ymd(I().weekStart(now)), wk = (m.R.weeks || {})[ws];
    if ((wd === 0 || wd >= 5) && !(wk && wk.focus)) out.push({ p: 5, tone: 'v', ic: '✎', go: 'week', title: 'Week review pending', sub: 'Look back and set one focus for next week' });
    var pend = (m.R.skips || []).filter(function (q) { return !q.outcome; }).length;
    if (pend) out.push({ p: 6, tone: 'v', ic: '⤼', go: 'skip', title: pend + ' skip' + (pend > 1 ? 's' : '') + ' without outcome', sub: 'Missed winner, dodged loser or no setup?' });
    if (ch && ch.target) {
      if (ch.toGo > 0) out.push({ p: 7, tone: 'g', ic: '◆', title: usd(ch.toGo) + ' to your profit target', sub: (ch.winsNeeded ? '≈ ' + ch.winsNeeded + ' win' + (ch.winsNeeded > 1 ? 's' : '') + ' · ' : '') + 'room for ' + ch.lossesLeft + ' loss' + (ch.lossesLeft === 1 ? '' : 'es') + ' in a row' });
      else out.push({ p: 7, tone: 'g', ic: '✓', title: 'Profit target reached', sub: 'Protect it · check the payout rules' });
    }
    if (!todays.length) {
      var tm = new Date(now); tm.setDate(tm.getDate() + 1);
      var tom = ev.filter(function (e) { return sameDay(e.t, tm); });
      if (tom.length) out.push({ p: 8, tone: 'a', ic: FOLDER, go: 'news', title: 'Tomorrow: ' + tom[0].cur + ' ' + tom[0].title + (tom.length > 1 ? ' +' + (tom.length - 1) : ''), sub: 'At ' + hm(tom[0].t) + ' · plan around it' });
    }
    return out.sort(function (a, b) { return a.p - b.p; });
  }

  /* ---------- Home pieces ---------- */
  function greetHtml(m, list) {
    var h = m.now.getHours();
    var hi = h < 5 ? 'Late night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    var date = DAYL[m.now.getDay()] + ', ' + m.now.getDate() + ' ' + MON3[m.now.getMonth()];
    var n = Math.min(list.length, 3);
    var head = list.length ? '<b>' + n + (n === 1 ? ' thing needs' : ' things need') + ' you</b> today' : '<b>All clear.</b> Stick to the plan';
    var ss = sessions(m.now), op = ss.filter(function (s) { return s.open; });
    var chip = !fxOpen(m.now) ? '<span class="td-chip"><span class="td-dot off"></span>Forex closed</span>'
      : '<span class="td-chip"><span class="td-dot"></span>' + (op.length ? op.map(function (s) { return s.n; }).join(' · ') + ' open' : 'Between sessions') + '</span>';
    return '<div class="td-gl">' + (isPhone() ? '<button type="button" class="td-mbtn" data-menu aria-label="Menu">' + ICON.menu + '</button>' : '') +
      '<div><div class="td-hi">' + hi + ', ' + esc(NAME) + '</div><div class="td-sub">' + date + ' · ' + head + '</div></div></div>' +
      '<div class="td-gr">' + chip + '<span class="td-chip">' + hm(m.now) + ' Zurich</span></div>';
  }
  function thingsHtml(list) {
    if (!list.length) return '';
    return list.slice(0, 3).map(function (x) {
      var t = TONE[x.tone] || TONE.v;
      return '<button type="button" class="td-th" data-go="' + (x.go || '') + '"><span class="td-ic" style="background:' + t[0] + ';color:' + t[1] + '">' + x.ic + '</span>' +
        '<div><b>' + esc(x.title) + '</b><small>' + esc(x.sub) + '</small></div></button>';
    }).join('');
  }
  function spark(vals, color, w, h) {
    w = w || 96; h = h || 34; if (vals.length < 2) return '';
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals), rg = mx - mn || 1;
    var pts = vals.map(function (v, i) { return [(i / (vals.length - 1)) * w, h - 3 - ((v - mn) / rg) * (h - 6)]; });
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var id = 'sp' + Math.random().toString(36).slice(2, 7);
    return '<svg class="td-spark" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" style="overflow:visible;flex:none"><defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + color + '" stop-opacity=".35"/><stop offset="1" stop-color="' + color + '" stop-opacity="0"/></linearGradient></defs>' +
      '<path d="' + d + ' L' + w + ' ' + h + ' L0 ' + h + 'Z" fill="url(#' + id + ')"/><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }
  function kpiHtml(m) {
    var ch = m.ch, start = m.start;
    var bal = ch ? ch.bal : start + m.closed.reduce(function (s, x) { return s + x.pnl; }, 0);
    var b = start, path = [start]; m.closed.forEach(function (x) { b += x.pnl; path.push(b); });
    var pct = start ? (bal - start) / start * 100 : 0;
    var k1 = '<div class="td-card td-kpi"><div class="td-kl"><span>Balance</span>' + (start ? badge(pct, Math.abs(pct).toFixed(2) + '%') : '') + '</div>' +
      '<div class="td-kv"><b>' + usd(bal, false, 2) + '</b>' + spark(path.slice(-30), C.v2, 72, 32) + '</div><div class="td-ks">' + (m.a ? esc(m.a.name) + ' · started at ' + usd(start) : 'All accounts') + '</div></div>';
    var k2;
    if (ch && ch.target) {
      var p = Math.round(ch.prog * 100);
      k2 = '<div class="td-card td-kpi"><div class="td-kl"><span>Profit target</span>' + badge(1, p + '%').replace('▲ ', '') + '</div>' +
        '<div class="td-kv"><b>' + (ch.toGo > 0 ? usd(ch.toGo) + '<small>to go</small>' : 'Reached') + '</b></div>' +
        '<div class="td-pb"><i style="width:' + p + '%"></i></div><div class="td-ks">' + usd(ch.profit, true) + ' of ' + usd(ch.target) + (ch.winsNeeded ? ' · ≈ ' + ch.winsNeeded + ' win' + (ch.winsNeeded > 1 ? 's' : '') : '') + '</div></div>';
    } else {
      var net = m.closed.reduce(function (s, x) { return s + x.pnl; }, 0);
      k2 = '<div class="td-card td-kpi"><div class="td-kl"><span>Net P&amp;L</span></div><div class="td-kv"><b style="color:' + col(net) + '">' + usd(net, true) + '</b></div><div class="td-ks">' + m.closed.length + ' closed trades</div></div>';
    }
    var dW = m.weekR - m.lastWeekR, mx = Math.max.apply(null, m.week.map(Math.abs).concat([0.5])), di = (m.now.getDay() + 6) % 7;
    var bars = m.week.map(function (v, i) {
      var h = m.weekN[i] ? Math.max(14, Math.abs(v) / mx * 100) : 9;
      var bg = !m.weekN[i] ? 'rgba(255,255,255,.08)' : v >= 0 ? 'linear-gradient(180deg,#6EE7B7,#34D399)' : 'linear-gradient(180deg,#F78DA0,#F2687F)';
      return '<i style="height:' + h + '%;background:' + bg + (i === di ? ';box-shadow:0 0 0 1px rgba(255,255,255,.5)' : '') + '" title="' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'][i] + ': ' + (m.weekN[i] ? rr(v) : 'no trades') + '"></i>';
    }).join('');
    var k3 = '<div class="td-card td-kpi"><div class="td-kl"><span>This week</span>' + badge(dW, (dW >= 0 ? '+' : '−') + Math.abs(dW).toFixed(1) + 'R') + '</div>' +
      '<div class="td-kv"><b style="color:' + col(m.weekR) + '">' + rr(m.weekR) + '</b><div class="td-mb">' + bars + '</div></div><div class="td-ks">vs ' + rr(m.lastWeekR) + ' last week</div></div>';
    var risk = m.open.reduce(function (s, x) { return s + (+x.risk || 0); }, 0);
    var k4 = '<div class="td-card td-kpi"><div class="td-kl"><span>Open trades</span>' + (m.open.length ? '<span class="td-bd n">live</span>' : '') + '</div>' +
      '<div class="td-kv"><b>' + m.open.length + '<small>' + (m.open.length ? (m.open.length > 1 ? 'positions' : 'position') : 'flat') + '</small></b></div>' +
      '<div class="td-ks">' + (m.open.length ? m.open.slice(0, 3).map(function (x) { return esc(x.pair) + ' ' + (x.dir === 'long' ? '▲' : '▼'); }).join(' · ') + (risk ? ' · ' + usd(risk) + ' at risk' : '') : 'No open risk right now') + '</div></div>';
    return k1 + k2 + k3 + k4;
  }
  var RANGES = [['W', 7], ['M', 30], ['Y', 365], ['All', 0]];
  function chartModel(m) {
    var rg = lsGet(RANGEK) || 'M', days = (RANGES.find(function (x) { return x[0] === rg; }) || RANGES[1])[1];
    var from = days ? new Date(m.now.getTime() - days * 864e5) : null;
    var list = m.closed.filter(function (x) { return !from || x.bt >= from; });
    var before = m.closed.filter(function (x) { return from && x.bt < from; }).reduce(function (s, x) { return s + x.pnl; }, 0);
    var pts = [{ t: from ? from.getTime() : (list[0] ? list[0].bt.getTime() - 3600e3 : m.now.getTime() - 864e5), v: 0 }], cum = 0;
    list.forEach(function (x) { cum += x.pnl; pts.push({ t: x.bt.getTime(), v: cum, x: x }); });
    if (pts.length === 1) pts.push({ t: m.now.getTime(), v: 0 });
    return { rg: rg, list: list, pts: pts, sum: cum, before: before, st: T().stats(list) };
  }
  function chartSvg(cm, W, H) {
    var pts = cm.pts, t0 = pts[0].t, t1 = Math.max(pts[pts.length - 1].t, t0 + 1);
    var vs = pts.map(function (p) { return p.v; }), mn = Math.min(0, Math.min.apply(null, vs)), mx = Math.max(0, Math.max.apply(null, vs));
    if (mx - mn < 1) { mx += 1; mn -= 1; } var pad = (mx - mn) * 0.12; mx += pad; mn -= pad;
    var L = 46, Rr = 8, Tp = 10, B = 24, iw = W - L - Rr, ih = H - Tp - B;
    function X(t) { return L + (t - t0) / (t1 - t0) * iw; } function Y(v) { return Tp + (mx - v) / (mx - mn) * ih; }
    var d = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p.t).toFixed(1) + ' ' + Y(p.v).toFixed(1); }).join(' ');
    var y0 = Y(0), grid = '';
    for (var k = 0; k <= 3; k++) { var v = mn + (mx - mn) * k / 3, y = Y(v); grid += '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(170,160,255,.07)"/><text x="' + (L - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" fill="#5F5B72" font-size="11">' + (v < 0 ? '−' : '') + '$' + Math.abs(Math.round(v)).toLocaleString('en-US') + '</text>'; }
    var xl = ''; for (var j = 0; j <= 3; j++) { var tt = t0 + (t1 - t0) * j / 3, dd = new Date(tt); xl += '<text x="' + X(tt).toFixed(1) + '" y="' + (H - 4) + '" text-anchor="' + (j === 0 ? 'start' : j === 3 ? 'end' : 'middle') + '" fill="#5F5B72" font-size="11">' + dd.getDate() + ' ' + MON3[dd.getMonth()] + '</text>'; }
    var last = pts[pts.length - 1], lc = cm.sum >= 0 ? '#A08CFF' : '#F78DA0';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none"><defs><linearGradient id="tdcg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + lc + '" stop-opacity=".38"/><stop offset=".7" stop-color="' + lc + '" stop-opacity=".05"/><stop offset="1" stop-color="' + lc + '" stop-opacity="0"/></linearGradient>' +
      '<filter id="tdglow" x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
      grid + '<line x1="' + L + '" x2="' + (W - Rr) + '" y1="' + y0.toFixed(1) + '" y2="' + y0.toFixed(1) + '" stroke="rgba(170,160,255,.22)" stroke-dasharray="3 4"/>' +
      '<path d="' + d + ' L' + X(last.t).toFixed(1) + ' ' + (Tp + ih) + ' L' + L + ' ' + (Tp + ih) + 'Z" fill="url(#tdcg)"/>' +
      '<path d="' + d + '" fill="none" stroke="' + lc + '" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" filter="url(#tdglow)"/>' +
      '<circle cx="' + X(last.t).toFixed(1) + '" cy="' + Y(last.v).toFixed(1) + '" r="4.5" fill="' + lc + '" stroke="#0C0B14" stroke-width="2"/>' + xl +
      '<line class="td-cx" x1="0" x2="0" y1="' + Tp + '" y2="' + (Tp + ih) + '" stroke="rgba(255,255,255,.25)" style="opacity:0"/><circle class="td-cd" r="5" fill="#fff" style="opacity:0"/>' +
      '<rect x="' + L + '" y="0" width="' + iw + '" height="' + H + '" fill="transparent" data-hover/></svg>';
  }
  function chartHtml(m) {
    var cm = chartModel(m), st = cm.st;
    var seg = '<div class="td-seg" role="group" aria-label="Range">' + RANGES.map(function (r) { return '<button type="button" data-range="' + r[0] + '" aria-pressed="' + (cm.rg === r[0]) + '">' + r[0] + '</button>'; }).join('') + '</div>';
    var pctTxt = m.start ? (cm.sum / m.start * 100) : 0;
    return '<div class="td-h" style="align-items:flex-start;margin-bottom:6px"><div><div style="font-size:13px;color:' + C.mu + ';margin-bottom:8px">Total P&amp;L · ' + ({ W: 'last 7 days', M: 'last 30 days', Y: 'last 12 months', All: 'all time' })[cm.rg] + '</div>' +
      '<div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap"><span class="td-big" style="color:' + col(cm.sum) + '">' + usd(cm.sum, true, 2) + '</span>' + badge(cm.sum, (st.tot >= 0 ? '+' : '−') + Math.abs(st.tot).toFixed(1) + 'R') + (m.start ? '<span style="font-size:12px;color:' + C.mu + '">' + (pctTxt >= 0 ? '+' : '−') + Math.abs(pctTxt).toFixed(2) + '% of account</span>' : '') + '</div></div>' + seg + '</div>' +
      '<div class="td-ch" data-chart><div class="td-tip"></div></div>' +
      '<div class="td-cs"><div>Trades<b>' + st.n + '</b></div><div>Win rate<b>' + (st.n ? Math.round(st.wr * 100) + '%' : '—') + '</b></div><div>Profit factor<b>' + (st.n ? T().pfText(st.pf) : '—') + '</b></div><div>Expectancy<b style="color:' + col(st.exp || 0) + '">' + (st.n ? rr(st.exp) : '—') + '</b></div></div>';
  }
  function drawChart(root, m) {
    var box = root.querySelector('[data-chart]'); if (!box) return;
    var cm = chartModel(m), W = Math.max(280, box.clientWidth), H = box.clientHeight || 250;
    var tip = box.querySelector('.td-tip'); box.innerHTML = chartSvg(cm, W, H); box.appendChild(tip);
    var svg = box.querySelector('svg'), hov = svg.querySelector('[data-hover]'), cx = svg.querySelector('.td-cx'), cd = svg.querySelector('.td-cd');
    var pts = cm.pts, t0 = pts[0].t, t1 = Math.max(pts[pts.length - 1].t, t0 + 1);
    var vs = pts.map(function (p) { return p.v; }), mn = Math.min(0, Math.min.apply(null, vs)), mx = Math.max(0, Math.max.apply(null, vs));
    if (mx - mn < 1) { mx += 1; mn -= 1; } var pad = (mx - mn) * 0.12; mx += pad; mn -= pad;
    var L = 46, iw = W - L - 8, ih = H - 34;
    function move(ev) {
      var r = svg.getBoundingClientRect(), x = ev.clientX - r.left, t = t0 + (x - L) / iw * (t1 - t0), best = pts[0];
      pts.forEach(function (p) { if (Math.abs(p.t - t) < Math.abs(best.t - t)) best = p; });
      var px = L + (best.t - t0) / (t1 - t0) * iw, py = 10 + (mx - best.v) / (mx - mn) * ih, dd = new Date(best.t);
      cx.setAttribute('x1', px); cx.setAttribute('x2', px); cx.style.opacity = 1; cd.setAttribute('cx', px); cd.setAttribute('cy', py); cd.style.opacity = 1;
      tip.innerHTML = '<b style="color:' + col(best.v) + '">' + usd(best.v, true, 2) + '</b><span>' + dd.getDate() + ' ' + MON3[dd.getMonth()] + (best.x ? ' · ' + esc(best.x.pair) + ' ' + rr(best.x.r) : '') + '</span>';
      var hw = tip.offsetWidth / 2; tip.style.left = Math.max(hw, Math.min(W - hw, px)) + 'px'; tip.style.top = py + 'px'; tip.style.opacity = 1;
    }
    function out() { cx.style.opacity = 0; cd.style.opacity = 0; tip.style.opacity = 0; }
    // finger or mouse: slide through the chart; a vertical swipe scrolls the page and never leaves the tooltip hanging
    var tm = 0;
    hov.addEventListener('pointerdown', function (e) { clearTimeout(tm); move(e); });
    hov.addEventListener('pointermove', function (e) { clearTimeout(tm); move(e); });
    hov.addEventListener('pointerup', function (e) { if (e.pointerType !== 'mouse') { clearTimeout(tm); tm = setTimeout(out, 2500); } });
    hov.addEventListener('pointercancel', out);
    hov.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') out(); });
  }
  function ring(frac, color) {
    var r = 50, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac));
    return '<svg width="118" height="118" viewBox="0 0 118 118"><defs><linearGradient id="tdrg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="' + color + '"/><stop offset="1" stop-color="' + (color === C.g ? '#2DD4BF' : color) + '"/></linearGradient></defs><circle cx="59" cy="59" r="' + r + '" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="9"/>' +
      '<circle cx="59" cy="59" r="' + r + '" fill="none" stroke="url(#tdrg)" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 59 59)" style="filter:drop-shadow(0 0 6px ' + color + '70)"/></svg>';
  }
  function todayHtml(m, ev) {
    var a = m.a, lim = a ? +a.dailyLoss || 0 : 0;
    var left = lim ? Math.max(0, lim - Math.max(0, -m.todayPnl)) : 0, frac = lim ? left / lim : 0;
    var rc = frac > 0.5 ? C.g : frac > 0.2 ? C.am : C.r;
    var nx = ev.find(function (e) { return e.t > m.now; });
    var nowH = m.now.getHours() + m.now.getMinutes() / 60, open = fxOpen(m.now);
    var lanes = SESS.map(function (s) {
      var on = sessOpen(s, m.now);
      return '<div class="td-sr' + (on ? ' on' : '') + '"><span>' + s.n + '</span><div class="ln">' + (open || true ? sessBand(s, m.now).map(function (b) { return '<i style="left:' + (b[0] / 24 * 100).toFixed(2) + '%;width:' + ((b[1] - b[0]) / 24 * 100).toFixed(2) + '%;background:' + s.col + ';opacity:' + (on ? 0.95 : 0.35) + '"></i>'; }).join('') : '') +
        '<span class="td-now" style="left:' + (nowH / 24 * 100).toFixed(2) + '%"></span></div></div>';
    }).join('');
    return '<div class="td-h" style="margin-bottom:0"><b>Today</b><span>' + (open ? 'Market open' : 'Forex closed') + '</span></div>' +
      '<div class="td-tw">' +
        (lim ? '<div class="td-ring">' + ring(frac, rc) + '<div><b style="color:' + rc + '">' + usd(left) + '</b><small>left today</small></div></div>'
             : '<div class="td-ring">' + ring(0, C.v) + '<div><b>' + m.todayT.length + '</b><small>trades</small></div></div>') +
        '<div class="td-st">' +
          '<div><span>Trades</span><b>' + m.todayT.length + '</b></div>' +
          '<div><span>P&amp;L</span><b style="color:' + col(m.todayPnl) + '">' + usd(m.todayPnl, true) + '</b></div>' +
          '<div><span>R</span><b style="color:' + col(m.todayR) + '">' + rr(m.todayR) + '</b></div>' +
          '<div><span>Next news</span><b>' + (nx ? (sameDay(nx.t, m.now) ? hm(nx.t) : DAY3[nx.t.getDay()] + ' ' + hm(nx.t)) : '—') + '</b></div>' +
        '</div></div>' +
      '<div><div class="td-h" style="margin-bottom:10px"><span>Sessions · your time</span><span>' + hm(m.now) + '</span></div><div class="td-sess">' + lanes +
        '<div class="td-sx"><span></span><div><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div></div></div></div>';
  }
  function newsHtml(m) {
    var mode = filterMode(), ev = events(m, mode), now = m.now;
    var seg = '<div class="td-seg" role="group" aria-label="Filter"><button type="button" data-filt="mine" aria-pressed="' + (mode === 'mine') + '">' + (m.open.length ? 'Open trades' : 'My pairs') + '</button><button type="button" data-filt="all" aria-pressed="' + (mode === 'all') + '">All</button></div>';
    var head = '<div class="td-h"><b>' + FOLDER + 'Red folders</b><span style="display:flex;gap:6px;align-items:center">' + alertBtn() + seg + '</span></div>' + (pushMsg ? '<div class="td-note" style="padding:0 0 10px;color:' + C.am + '">' + esc(pushMsg) + '</div>' : '');
    if (!CAL || !CAL.events) {
      var msg = calErr === 'update' ? 'Update the <b>quotes</b> function in Supabase once (see the guide) to get the live calendar.'
        : calErr === 'signin' ? 'Sign in with Cloud sync (Settings) to load the live calendar.'
        : calErr === 'net' ? 'Could not load the calendar right now. It retries by itself.' : 'Loading this week’s high-impact news…';
      return head + '<div class="td-note">' + msg + '</div>';
    }
    var past = ev.filter(function (e) { return e.t < now && !sameDay(e.t, now); });
    var rest = ev.filter(function (e) { return !(e.t < now && !sameDay(e.t, now)); });
    var nxt = rest.find(function (e) { return e.t > now - 2 * 60000; });
    var html = '', lastDay = '';
    rest.forEach(function (e) {
      var dl = dayLabel(e.t, now); if (dl !== lastDay) { html += '<div class="td-day">' + dl + '</div>'; lastDay = dl; }
      var isPast = e.t < now - 2 * 60000, isNx = e === nxt;
      var fp = [e.actual ? 'A ' + e.actual : '', e.forecast ? 'F ' + e.forecast : '', e.previous ? 'P ' + e.previous : ''].filter(Boolean).join(' · ');
      html += '<div class="td-ev' + (isNx ? ' nx' : '') + (isPast ? ' past' : '') + '"><time>' + hm(e.t) + '</time><span class="td-cur">' + FLAGS.cur(e.cur) + esc(e.cur) + '</span>' +
        '<div><b>' + esc(e.title) + '</b>' + (fp ? '<small>' + esc(fp) + '</small>' : '') + '</div>' +
        '<span class="cd">' + (isPast ? 'done' : (isNx ? '<span class="td-dot r"></span>' : '') + (e.t - now <= 0 ? 'now' : 'in ' + until(e.t - now))) + '</span></div>';
    });
    if (!rest.length) html = '<div class="td-note">' + (ev.length ? 'All red folders of this week are out.' : mode === 'mine' ? 'No red folders for your pairs this week.' : 'No high-impact news this week.') + '</div>';
    return head + '<div class="td-nl">' + html + '</div>' +
      '<div class="td-foot"><span>' + (past.length ? past.length + ' earlier this week' : 'High impact only') + (mode === 'mine' ? ' · ' + Object.keys(Object.keys(openCurs(m)).length ? openCurs(m) : m.cur).sort().join(' ') : '') + '</span><button type="button" class="td-lnk" data-nav="news" style="font-size:12px">All news →</button></div>';
  }
  var imgCache = {};
  function prepHtml(m) {
    var prep = m.R.prep || [], skips = (m.R.skips || []).slice(0, 2), tf = (m.S.timeframes || []).map(function (q) { return q.name; });
    var arrow = { bull: '▲', bear: '▼', range: '↔' };
    var tiles = prep.map(function (p) {
      var b = p.bias || {}, keys = tf.length ? tf.filter(function (k) { return b[k]; }) : Object.keys(b);
      return '<button type="button" class="td-tile" data-go="prep">' + (p.img ? '<img alt="" data-img="' + esc(p.img) + '"' + (imgCache[p.img] ? ' src="' + imgCache[p.img] + '"' : '') + '>' : '<span class="ph">' + esc(p.pair || '') + '</span>') +
        '<span class="td-tag">Weekly prep</span><span class="ov"><b>' + esc(p.pair || '—') + '</b>' + (keys.length ? '<span class="td-bias">' + keys.map(function (k) { return '<span class="' + esc(b[k]) + '">' + esc(k) + ' ' + (arrow[b[k]] || '') + '</span>'; }).join('') + '</span>' : '') +
        (p.zones ? '<small>' + esc(p.zones) + '</small>' : '') + '</span></button>';
    });
    skips.forEach(function (q) {
      var oc = q.outcome === 'missed' ? ['Missed winner', C.r2] : q.outcome === 'dodged' ? ['Dodged loser', C.g2] : q.outcome === 'nosetup' ? ['No setup formed', '#C9C6D8'] : ['No outcome yet', '#C9C6D8'];
      tiles.push('<button type="button" class="td-tile" data-go="skip">' + (q.img ? '<img alt="" data-img="' + esc(q.img) + '"' + (imgCache[q.img] ? ' src="' + imgCache[q.img] + '"' : '') + '>' : '<span class="ph">' + esc(q.pair || '') + '</span>') +
        '<span class="td-tag" style="color:#F8D49A">Skipped</span><span class="ov"><b>' + esc(q.pair || '—') + (q.setup ? ' <span style="font-weight:500;color:#C9C6D8;font-size:12px">· ' + esc(q.setup) + '</span>' : '') + '</b>' +
        '<small style="color:' + oc[1] + '">' + oc[0] + (q.reason ? ' · <span style="color:#C9C6D8">' + esc(q.reason) + '</span>' : '') + '</small></span></button>');
    });
    if (!prep.length) tiles.push('<button type="button" class="td-tile td-add" data-go="prep"><span>+</span>Add your weekly prep</button>');
    if (!skips.length) tiles.push('<button type="button" class="td-tile td-add" data-go="skip" style="border-color:rgba(246,194,107,.4);background:rgba(246,194,107,.05);color:#F8D49A"><span>+</span>Log a skipped trade</button>');
    var ns = (m.R.skips || []).length;
    return '<div class="td-h"><b>Weekly prep &amp; skips</b><button type="button" class="td-lnk" data-go="prep">Open →</button></div>' +
      '<div class="td-gal">' + tiles.join('') + '</div>' +
      '<div class="td-foot"><span>' + prep.length + ' pair' + (prep.length === 1 ? '' : 's') + ' on your watchlist · ' + ns + (ns === 1 ? ' skip' : ' skips') + ' logged</span></div>';
  }
  function recentHtml(m) {
    var list = m.mine.slice().sort(function (a, b) { return b.dt - a.dt; }).slice(0, 6);
    var rows = list.map(function (x) {
      var open = x.r == null;
      return '<button type="button" class="td-tr" data-go="trades"><span class="dt">' + x.dt.getDate() + ' ' + MON3[x.dt.getMonth()] + '</span><span class="pr">' + FLAGS.pair(x.pair) + esc(x.pair) + '</span>' +
        '<span class="td-dir ' + (x.dir === 'long' ? 'l' : 's') + '">' + (x.dir === 'long' ? 'LONG' : 'SHORT') + '</span><span class="su">' + esc(x.setup || '—') + '</span>' +
        '<span class="n rr" style="color:' + (open ? C.mu : col(x.r)) + '">' + (open ? '—' : rr(x.r)) + '</span><span class="n" style="color:' + (open ? C.v3 : col(x.pnl)) + '">' + (open ? 'open' : usd(x.pnl, true)) + '</span></button>';
    }).join('');
    return '<div class="td-h"><b>Recent trades</b><button type="button" class="td-lnk" data-go="trades">All trades →</button></div>' + (rows || '<div class="td-note">No trades yet. Log your first one with + New trade.</div>');
  }
  function offPlan(m) {
    var off = m.closed.filter(function (x) { return !I().onPlan(x); }); if (!off.length) return '';
    var c = off.reduce(function (s, x) { return s + x.pnl; }, 0), r = off.reduce(function (s, x) { return s + x.r; }, 0);
    return '<div style="margin-top:14px;padding:11px 12px;border-radius:12px;background:' + (c < 0 ? 'rgba(242,104,127,.08)' : 'rgba(255,255,255,.04)') + ';font-size:12px;color:' + C.mu + ';display:flex;justify-content:space-between;gap:8px" data-tour="offplan"><span>Off-plan trades (' + off.length + ')</span><b style="color:' + col(c) + '">' + usd(c, true) + ' · ' + rr(r) + '</b></div>';
  }
  function discHtml(m) {
    var onPlan = I().onPlan, cl = m.closed.slice(-20), streak = 0;
    for (var i = m.closed.length - 1; i >= 0; i--) { if (onPlan(m.closed[i])) streak++; else break; }
    var wk = m.closed.filter(function (x) { return x.bt >= I().weekStart(m.now); }), wp = wk.length ? Math.round(wk.filter(onPlan).length / wk.length * 100) : null;
    var dots = cl.map(function (x) { return '<i title="' + esc(x.pair) + ' · ' + (onPlan(x) ? 'on plan' : 'off plan') + '" style="background:' + (onPlan(x) ? 'linear-gradient(135deg,#6EE7B7,#34D399)' : 'linear-gradient(135deg,#F78DA0,#F2687F)') + '"></i>'; }).join('');
    return '<div class="td-h"><b>Discipline</b><span>last ' + cl.length + ' trades</span></div>' +
      '<div style="display:flex;gap:22px"><div><div style="font-size:12px;color:' + C.mu + '">On-plan streak</div><div class="td-big" style="margin-top:6px">' + streak + '<span style="font-size:13px;color:' + C.mu + ';font-weight:500;margin-left:5px">' + (streak === 1 ? 'trade' : 'trades') + '</span></div></div>' +
      '<div><div style="font-size:12px;color:' + C.mu + '">This week</div><div class="td-big" style="margin-top:6px">' + (wp == null ? '—' : wp + '%') + '</div></div></div>' +
      '<div class="td-dots">' + dots + '</div>' + offPlan(m) +
      '<div class="td-btns"><button type="button" class="td-btn" data-go="recap">Recaps</button><button type="button" class="td-btn" data-go="perf">Performance →</button></div>';
  }
  function loadImgs(root) {
    var t = T(); if (!t || !t.getImg) return;
    root.querySelectorAll('img[data-img]').forEach(function (im) {
      var id = im.getAttribute('data-img'); if (imgCache[id]) { if (!im.src) im.src = imgCache[id]; return; }
      t.getImg(id).then(function (v) { if (v) { imgCache[id] = v; root.querySelectorAll('img[data-img="' + id.replace(/"/g, '') + '"]').forEach(function (x) { x.src = v; }); } }).catch(function () {});
    });
  }
  function tickerItems(m, ev) {
    var now = m.now, items = [];
    items.push('<span class="td-it"><b>' + hm(now) + '</b><em>Zurich</em></span>');
    if (!fxOpen(now)) { var o = nextFlip(fxOpen, now); items.push('<span class="td-it"><span class="td-dot off"></span><b>Forex closed</b>' + (o ? '<em>opens in ' + until(o - now) + '</em>' : '') + '</span>'); }
    else sessions(now).forEach(function (s) {
      if (s.open) items.push('<span class="td-it"><span class="td-dot"></span><b>' + s.n + '</b><em>open · closes in ' + until(s.next - now) + '</em></span>');
      else if (s.next && s.next - now < 6 * 3600000) items.push('<span class="td-it"><b style="color:#C9C6D8">' + s.n + '</b><em>opens in ' + until(s.next - now) + '</em></span>');
    });
    ev.filter(function (e) { return e.t > now - 5 * 60000; }).slice(0, 8).forEach(function (e) {
      var soon = e.t - now < 3600000;
      items.push('<span class="td-it">' + FOLDER + '<span class="td-cur">' + esc(e.cur) + '</span><b>' + esc(e.title) + '</b><em' + (soon ? ' style="color:' + C.r2 + ';font-weight:600"' : '') + '>' + dayLabel(e.t, now) + ' ' + hm(e.t) + ' · ' + (e.t <= now ? 'now' : 'in ' + until(e.t - now)) + '</em></span>');
    });
    if (!ev.length && CAL) items.push('<span class="td-it">' + FOLDER + '<em>No more red folders for your pairs this week</em></span>');
    items.push('<span class="td-it"><em>Today</em><b style="color:' + col(m.todayPnl) + '">' + usd(m.todayPnl, true) + '</b><em>' + m.todayT.length + ' trade' + (m.todayT.length === 1 ? '' : 's') + '</em></span>');
    items.push('<span class="td-it"><em>Week</em><b style="color:' + col(m.weekR) + '">' + rr(m.weekR) + '</b></span>');
    if (m.ch && m.ch.target) items.push('<span class="td-it"><em>Challenge</em><b style="color:' + C.v3 + '">' + Math.round(m.ch.prog * 100) + '%</b><em>' + (m.ch.toGo > 0 ? usd(m.ch.toGo) + ' to go' : 'target reached') + '</em></span>');
    return items.join('');
  }

  /* ---------- extras: payouts & account history (own column in Supabase, never touched by the app) ---------- */
  var XK = 'tradeos-x', XDK = 'tradeos-x-dirty';
  var X = (function () { try { return JSON.parse(lsGet(XK) || 'null'); } catch (e) { return null; } })() || {};
  function normX() { X.entries = X.entries || []; X.firms = X.firms || {}; X.manual = X.manual || []; X.updated = X.updated || 0; }
  normX();
  var xBusy = false;
  async function pushX() {
    var c = window.__tosCloud; if (!c || !c.signedIn() || xBusy) return;
    xBusy = true;
    try { await c.setExtras(X); try { localStorage.removeItem(XDK); } catch (e) {} } catch (e) { setTimeout(pushX, 15000); } finally { xBusy = false; }
  }
  async function pullX() {
    var c = window.__tosCloud; if (!c || !c.signedIn()) return;
    if (lsGet(XDK) === '1') return pushX();
    try {
      var r = await c.getExtras();
      if (r && (r.updated || 0) > (X.updated || 0)) { X = r; normX(); lsSetRaw(XK, JSON.stringify(X)); lastPay = ''; render(true); renderPay(); }
    } catch (e) {}
  }
  function saveX() { X.updated = Date.now(); lsSetRaw(XK, JSON.stringify(X)); lsSetRaw(XDK, '1'); pushX(); lastPay = ''; renderPay(); }
  var KIND = { payout: ['Payout', C.g2, 'rgba(52,211,153,.14)'], fee: ['Challenge fee', C.v3, 'rgba(124,92,255,.18)'], reset: ['Reset', '#F8D49A', 'rgba(246,194,107,.14)'], other: ['Other cost', '#C9C6D8', 'rgba(255,255,255,.08)'] };
  function payModel() {
    var d = I() && I().load(); var S = (d && d.settings) || {};
    var accts = (S.accounts || []).map(function (a) { return { id: a.id, name: a.name, size: +a.start || 0, status: a.status || 'active', opened: a.opened, closed: a.closedAt, firm: X.firms[a.id] || '', app: true }; })
      .concat(X.manual.map(function (a) { return { id: a.id, name: a.name, size: +a.size || 0, status: a.status || 'failed', opened: a.opened, closed: a.closed, firm: a.firm || '', app: false }; }));
    var ent = X.entries.slice().sort(function (a, b) { return String(a.date).localeCompare(String(b.date)); });
    var paid = 0, spent = 0; ent.forEach(function (e) { if (e.kind === 'payout') paid += +e.amount || 0; else spent += +e.amount || 0; });
    accts.forEach(function (a) {
      a.cost = 0; a.paid = 0;
      ent.forEach(function (e) { if (e.acct === a.id) { if (e.kind === 'payout') a.paid += +e.amount || 0; else a.cost += +e.amount || 0; } });
      a.net = a.paid - a.cost;
    });
    var cnt = function (k) { return accts.filter(function (a) { return a.status === k; }).length; };
    return { accts: accts, ent: ent, paid: paid, spent: spent, net: paid - spent, np: cnt('passed'), nf: cnt('failed'), na: cnt('active') };
  }
  var STAT = { active: ['Active', C.v3, 'rgba(124,92,255,.18)'], passed: ['Passed', C.g2, 'rgba(52,211,153,.14)'], funded: ['Funded', C.t, 'rgba(45,212,191,.14)'], failed: ['Failed', C.r2, 'rgba(242,104,127,.14)'], archived: ['Archived', '#C9C6D8', 'rgba(255,255,255,.08)'] };
  function chip(arr) { return '<span class="td-bd" style="background:' + arr[2] + ';color:' + arr[1] + '">' + arr[0] + '</span>'; }
  function fdate(v) { if (!v) return '—'; var d = new Date(v); return isNaN(d) ? '—' : d.getDate() + ' ' + MON3[d.getMonth()] + ' ' + String(d.getFullYear()).slice(2); }
  function netChart(pm, W, H) {
    var pts = [{ t: pm.ent.length ? new Date(pm.ent[0].date).getTime() - 864e5 : Date.now() - 864e5, v: 0 }], cum = 0;
    pm.ent.forEach(function (e) { cum += (e.kind === 'payout' ? 1 : -1) * (+e.amount || 0); pts.push({ t: new Date(e.date).getTime(), v: cum, e: e }); });
    pts.push({ t: Math.max(Date.now(), pts[pts.length - 1].t + 1), v: cum });
    var t0 = pts[0].t, t1 = pts[pts.length - 1].t, vs = pts.map(function (p) { return p.v; });
    var mn = Math.min(0, Math.min.apply(null, vs)), mx = Math.max(0, Math.max.apply(null, vs)); if (mx - mn < 1) { mx += 1; mn -= 1; }
    var pad = (mx - mn) * 0.15; mx += pad; mn -= pad;
    var L = 52, R = 8, Tp = 10, B = 22, iw = W - L - R, ih = H - Tp - B;
    var X_ = function (t) { return L + (t - t0) / (t1 - t0 || 1) * iw; }, Y_ = function (v) { return Tp + (mx - v) / (mx - mn) * ih; };
    var d = ''; pts.forEach(function (p, i) { d += i ? ' L' + X_(p.t).toFixed(1) + ' ' + Y_(pts[i - 1].v).toFixed(1) + ' L' + X_(p.t).toFixed(1) + ' ' + Y_(p.v).toFixed(1) : 'M' + X_(p.t).toFixed(1) + ' ' + Y_(p.v).toFixed(1); });
    var lc = cum >= 0 ? C.g : C.r2, grid = '';
    for (var k = 0; k <= 2; k++) { var v = mn + (mx - mn) * k / 2, y = Y_(v); grid += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="rgba(170,160,255,.07)"/><text x="' + (L - 8) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" fill="#5F5B72" font-size="11">' + usd(Math.round(v)) + '</text>'; }
    var dots = pts.filter(function (p) { return p.e && p.e.kind === 'payout'; }).map(function (p) { return '<circle cx="' + X_(p.t).toFixed(1) + '" cy="' + Y_(p.v).toFixed(1) + '" r="4.5" fill="' + C.g + '" stroke="#0C0B14" stroke-width="2"><title>Payout ' + usd(+p.e.amount) + '</title></circle>'; }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" style="width:100%;height:100%;display:block;overflow:visible"><defs><linearGradient id="tdng" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + lc + '" stop-opacity=".28"/><stop offset="1" stop-color="' + lc + '" stop-opacity="0"/></linearGradient></defs>' + grid +
      '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y_(0).toFixed(1) + '" y2="' + Y_(0).toFixed(1) + '" stroke="rgba(170,160,255,.25)" stroke-dasharray="3 4"/>' +
      '<path d="' + d + ' L' + X_(t1).toFixed(1) + ' ' + Y_(0).toFixed(1) + ' L' + L + ' ' + Y_(0).toFixed(1) + 'Z" fill="url(#tdng)"/><path d="' + d + '" fill="none" stroke="' + lc + '" stroke-width="2.2" stroke-linejoin="round"/>' + dots + '</svg>';
  }
  function payHtml() {
    var pm = payModel(), roi = pm.spent ? pm.net / pm.spent * 100 : 0, done = pm.np + pm.nf, rate = done ? Math.round(pm.np / done * 100) : null;
    var k = '<div class="td-g4" data-tour="pay-kpi">' +
      '<div class="td-card td-kpi" data-tour="pay-paid"><div class="td-kl"><span>Paid out</span>' + (function (n) { return n ? chip(KIND.payout).replace('Payout', n + '×') : ''; })(pm.ent.filter(function (e) { return e.kind === 'payout'; }).length) + '</div><div class="td-kv"><b style="color:' + C.g + '">' + usd(pm.paid) + '</b></div><div class="td-ks">all payouts you received</div></div>' +
      '<div class="td-card td-kpi" data-tour="pay-spent"><div class="td-kl"><span>Spent</span></div><div class="td-kv"><b>' + usd(pm.spent) + '</b></div><div class="td-ks">challenge fees, resets &amp; other costs</div></div>' +
      '<div class="td-card td-kpi" data-tour="pay-net"><div class="td-kl"><span>Net result</span>' + (pm.spent ? badge(roi, Math.abs(roi).toFixed(0) + '% ROI') : '') + '</div><div class="td-kv"><b style="color:' + col(pm.net) + '">' + usd(pm.net, true) + '</b></div><div class="td-ks">paid out minus spent</div></div>' +
      '<div class="td-card td-kpi" data-tour="pay-rate"><div class="td-kl"><span>Accounts</span>' + (rate != null ? '<span class="td-bd n">' + rate + '% pass</span>' : '') + '</div><div class="td-kv"><b>' + pm.accts.length + '</b></div><div class="td-ks">' + pm.np + ' passed · ' + pm.nf + ' failed · ' + pm.na + ' active</div></div></div>';
    var chart = '<div class="td-card" data-tour="pay-chart"><div class="td-h"><b>Trading business · net over time</b><span>steps = payouts and costs</span></div><div class="td-ch" style="height:210px" data-paychart></div></div>';
    var rows = pm.accts.map(function (a) {
      return '<div class="td-prow"><div class="nm"><b>' + esc(a.name) + '</b><small>' + esc(a.firm || (a.app ? 'tap ✎ to add firm & cost' : '')) + (a.size ? ' · ' + usd(a.size) : '') + '</small></div>' +
        '<div>' + chip(STAT[a.status] || STAT.archived) + '</div><div class="pd">' + fdate(a.opened) + ' → ' + (a.status === 'active' ? 'today' : fdate(a.closed)) + '</div>' +
        '<div class="n">' + (a.cost ? '−' + usd(a.cost).replace('$', '$') : '—') + '</div><div class="n" style="color:' + (a.paid ? C.g : C.mu) + '">' + (a.paid ? usd(a.paid) : '—') + '</div>' +
        '<div class="n" style="color:' + col(a.net) + '">' + (a.cost || a.paid ? usd(a.net, true) : '—') + '</div>' +
        '<button type="button" class="td-ib" data-pay="acct" data-id="' + esc(a.id) + '" title="Edit" aria-label="Edit ' + esc(a.name) + '">✎</button></div>';
    }).join('');
    var tbl = '<div class="td-card" data-tour="pay-accts"><div class="td-h"><b>Accounts &amp; challenges</b><button type="button" class="td-lnk" data-pay="past">+ Past account</button></div>' +
      '<div class="td-prow hd"><div>Account</div><div>Status</div><div class="pd">Period</div><div class="n">Cost</div><div class="n">Paid out</div><div class="n">Net</div><div></div></div>' +
      (rows || '<div class="td-note">No accounts yet.</div>') + '</div>';
    var list = pm.ent.slice().reverse().map(function (e) {
      var a = pm.accts.find(function (x) { return x.id === e.acct; }), kd = KIND[e.kind] || KIND.other;
      return '<div class="td-erow"><span class="dt">' + fdate(e.date) + '</span>' + chip(kd) + '<span class="ac">' + esc(a ? a.name : '—') + (e.note ? ' · <span style="color:' + C.mu + '">' + esc(e.note) + '</span>' : '') + '</span>' +
        '<span class="n" style="color:' + (e.kind === 'payout' ? C.g : C.ink) + '">' + (e.kind === 'payout' ? '+' : '−') + usd(+e.amount || 0) + '</span><button type="button" class="td-ib" data-pay="del" data-id="' + esc(e.id) + '" aria-label="Delete entry">✕</button></div>';
    }).join('');
    var ent = '<div class="td-card" data-tour="pay-list"><div class="td-h"><b>Payouts &amp; costs</b><button type="button" class="td-lnk" data-pay="add">+ Add</button></div>' +
      (list || '<div class="td-note">Add your challenge fees and payouts. Then you see if trading pays off overall.</div>') + '</div>';
    return '<div class="td-perfbar"><button type="button" data-nav="home">' + ICON.left + 'Home</button><b>Payouts &amp; history</b><span style="flex:1"></span><button type="button" data-pay="add" style="background:linear-gradient(135deg,#8B6CFF,#6A4BF0);border-color:transparent">' + ICON.plus + '<span class="td-lg">Add payout / cost</span><span class="td-sm">Add</span></button></div>' +
      k + chart + tbl + ent;
  }
  var pay = null, lastPay = '';
  function renderPay() {
    if (!pay || !pay.isConnected) return;
    var h = payHtml(); if (h === lastPay) return;
    pay.innerHTML = h; lastPay = h;
    var box = pay.querySelector('[data-paychart]'); if (box && !X.entries.length) { box.style.height = 'auto'; box.innerHTML = '<div class="td-note">Your net result over time appears here once you add a payout or a cost.</div>'; } else if (box) box.innerHTML = netChart(payModel(), Math.max(300, box.clientWidth), box.clientHeight || 210);
  }
  function modal(title, bodyHtml, onSave) {
    closeModal();
    var m = document.createElement('div'); m.id = 'td-modal'; m.setAttribute('data-td', ''); m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="sc" data-x></div><form class="bx"><h3>' + title + '</h3>' + bodyHtml + '<div class="td-merr"></div><div class="td-mb2"><button type="button" class="td-btn" data-x>Cancel</button><button type="submit" class="td-btn y">Save</button></div></form>';
    m.addEventListener('click', function (e) { if (e.target.hasAttribute('data-x')) closeModal(); var sg = e.target.closest('[data-kind]'); if (sg) { m.querySelectorAll('[data-kind]').forEach(function (x) { x.setAttribute('aria-pressed', x === sg); }); } });
    m.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); var err = onSave(m); if (err) m.querySelector('.td-merr').textContent = err; else closeModal(); });
    document.body.appendChild(m);
    setTimeout(function () { var f = m.querySelector('input'); if (f) f.focus(); }, 40);
  }
  function closeModal() { var m = document.getElementById('td-modal'); if (m) m.remove(); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });
  function acctOptions(sel) {
    return payModel().accts.map(function (a) { return '<option value="' + esc(a.id) + '"' + (a.id === sel ? ' selected' : '') + '>' + esc(a.name) + '</option>'; }).join('') + '<option value=""' + (sel === '' ? ' selected' : '') + '>No account</option>';
  }
  function today() { return I().ymd(new Date()); }
  function onPay(b) {
    var act = b.getAttribute('data-pay'), id = b.getAttribute('data-id');
    var d = I().load(), activeId = d && d.settings && d.settings.activeAccount;
    if (act === 'add') {
      modal('Add payout or cost',
        '<div class="td-seg td-kinds" role="group">' + ['payout', 'fee', 'reset', 'other'].map(function (k, i) { return '<button type="button" data-kind="' + k + '" aria-pressed="' + (i === 0) + '">' + KIND[k][0] + '</button>'; }).join('') + '</div>' +
        '<label>Amount ($)</label><input name="amt" inputmode="decimal" placeholder="e.g. 250">' +
        '<label>Date</label><input name="date" type="date" value="' + today() + '">' +
        '<label>Account</label><select name="acct">' + acctOptions(activeId) + '</select>' +
        '<label>Note (optional)</label><input name="note" maxlength="80" placeholder="e.g. 1st payout, 80% split">',
        function (m) {
          var amt = parseFloat(String(m.querySelector('[name=amt]').value).replace(/[^0-9.,]/g, '').replace(',', '.'));
          if (!(amt > 0)) return 'Enter an amount above 0.';
          var kind = (m.querySelector('[data-kind][aria-pressed=true]') || {}).getAttribute ? m.querySelector('[data-kind][aria-pressed=true]').getAttribute('data-kind') : 'payout';
          X.entries.push({ id: 'e' + Date.now().toString(36), kind: kind, amount: Math.round(amt * 100) / 100, date: m.querySelector('[name=date]').value || today(), acct: m.querySelector('[name=acct]').value, note: m.querySelector('[name=note]').value.trim() });
          saveX();
        });
    } else if (act === 'past') {
      modal('Add a past account',
        '<label>Name</label><input name="name" maxlength="40" placeholder="e.g. Eightcap 5K">' +
        '<label>Prop firm</label><input name="firm" maxlength="40" placeholder="e.g. Eightcap">' +
        '<div class="td-2c"><div><label>Size ($)</label><input name="size" inputmode="decimal" placeholder="5000"></div><div><label>Challenge fee ($)</label><input name="fee" inputmode="decimal" placeholder="49"></div></div>' +
        '<label>Status</label><select name="status"><option value="failed">Failed</option><option value="passed">Passed</option><option value="funded">Funded</option><option value="archived">Archived</option></select>' +
        '<div class="td-2c"><div><label>Opened</label><input name="opened" type="date"></div><div><label>Closed</label><input name="closed" type="date"></div></div>',
        function (m) {
          var v = function (n) { return m.querySelector('[name=' + n + ']').value.trim(); };
          if (!v('name')) return 'Give the account a name.';
          var aid = 'm' + Date.now().toString(36), fee = parseFloat(v('fee').replace(',', '.'));
          X.manual.push({ id: aid, name: v('name'), firm: v('firm'), size: parseFloat(v('size')) || 0, status: v('status'), opened: v('opened'), closed: v('closed') });
          if (fee > 0) X.entries.push({ id: 'e' + Date.now().toString(36), kind: 'fee', amount: fee, date: v('opened') || today(), acct: aid, note: 'Challenge' });
          saveX();
        });
    } else if (act === 'acct') {
      var a = payModel().accts.find(function (x) { return x.id === id; }); if (!a) return;
      var man = X.manual.find(function (x) { return x.id === id; });
      modal('Edit ' + esc(a.name),
        '<label>Prop firm</label><input name="firm" maxlength="40" value="' + esc(a.firm) + '" placeholder="e.g. Eightcap">' +
        (a.cost ? '' : '<label>Challenge fee ($)</label><input name="fee" inputmode="decimal" placeholder="adds a cost entry">') +
        (man ? '<label>Status</label><select name="status">' + ['failed', 'passed', 'funded', 'archived'].map(function (s) { return '<option value="' + s + '"' + (man.status === s ? ' selected' : '') + '>' + STAT[s][0] + '</option>'; }).join('') + '</select>' : '<p class="td-mnote">Status and dates come from the journal (Accounts &amp; career).</p>') +
        (man ? '<button type="button" class="td-lnk" data-delacct style="color:' + C.r2 + ';margin-top:6px">Delete this account</button>' : ''),
        function (m) {
          var firm = m.querySelector('[name=firm]').value.trim();
          if (man) { man.firm = firm; man.status = m.querySelector('[name=status]').value; } else X.firms[id] = firm;
          var fe = m.querySelector('[name=fee]'), fee = fe ? parseFloat(fe.value.replace(',', '.')) : 0;
          if (fee > 0) X.entries.push({ id: 'e' + Date.now().toString(36), kind: 'fee', amount: fee, date: (a.opened || today()).slice(0, 10), acct: id, note: 'Challenge' });
          saveX();
        });
      var del = document.querySelector('#td-modal [data-delacct]');
      if (del) del.addEventListener('click', function () { X.manual = X.manual.filter(function (x) { return x.id !== id; }); X.entries = X.entries.filter(function (e) { return e.acct !== id; }); saveX(); closeModal(); });
    } else if (act === 'del') {
      var e = X.entries.find(function (x) { return x.id === id; }); if (!e) return;
      modal('Delete this entry?', '<p class="td-mnote">' + (KIND[e.kind] || KIND.other)[0] + ' · ' + usd(+e.amount) + ' · ' + fdate(e.date) + '</p>', function () { X.entries = X.entries.filter(function (x) { return x.id !== id; }); saveX(); });
      var y = document.querySelector('#td-modal .td-btn.y'); if (y) { y.textContent = 'Delete'; y.style.background = 'linear-gradient(135deg,#F2687F,#E0566F)'; }
    }
  }

  /* ---------- news push ---------- */
  var PUSHK = 'tradeos-push';
  function pushState() { try { return JSON.parse(lsGet(PUSHK) || 'null'); } catch (e) { return null; } }
  function pushSupport() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      var ios = /iPhone|iPad|iPod/.test(navigator.userAgent), standalone = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
      return ios && !standalone ? 'install' : 'no';
    }
    return 'ok';
  }
  function b64u(s) { var p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) o[i] = b.charCodeAt(i); return o; }
  var pushMsg = '';
  async function pushOn() {
    var c = window.__tosCloud;
    if (!c || !c.signedIn()) { pushMsg = 'Sign in with Cloud sync first.'; return render(true); }
    try {
      var perm = await Notification.requestPermission();
      if (perm !== 'granted') { pushMsg = 'Notifications are blocked. Allow them in the settings of your phone/browser.'; return render(true); }
      var reg = await navigator.serviceWorker.ready;
      var k = await c.invoke('quotes', { action: 'push-key' });
      var sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(k.key) });
      var m = model(), j = sub.toJSON();
      await c.invoke('quotes', { action: 'push-sub', sub: j, currencies: m ? Object.keys(m.cur) : [], lead: 15 });
      lsSetRaw(PUSHK, JSON.stringify({ endpoint: j.endpoint, lead: 15, at: Date.now() }));
      pushMsg = ''; await c.invoke('quotes', { action: 'push-test', endpoint: j.endpoint }).catch(function () {});
    } catch (e) { pushMsg = e && e.code === 'action' ? 'Update the quotes function (see guide).' : 'Could not turn on alerts. Try again.'; }
    render(true);
  }
  async function pushOff() {
    var st = pushState(), c = window.__tosCloud;
    try { var reg = await navigator.serviceWorker.ready, s = await reg.pushManager.getSubscription(); if (s) await s.unsubscribe(); } catch (e) {}
    if (st && c && c.signedIn()) c.invoke('quotes', { action: 'push-unsub', endpoint: st.endpoint }).catch(function () {});
    try { localStorage.removeItem(PUSHK); } catch (e) {}
    render(true);
  }
  function pushRefresh() { // keep the currencies of your pairs up to date (once a day)
    var st = pushState(), c = window.__tosCloud, m = model();
    if (!st || !c || !c.signedIn() || !m || Date.now() - (st.at || 0) < 864e5) return;
    navigator.serviceWorker.ready.then(function (reg) { return reg.pushManager.getSubscription(); }).then(function (s) {
      if (!s) { try { localStorage.removeItem(PUSHK); } catch (e) {} return; }
      return c.invoke('quotes', { action: 'push-sub', sub: s.toJSON(), currencies: Object.keys(m.cur), lead: st.lead || 15 }).then(function () { st.at = Date.now(); lsSetRaw(PUSHK, JSON.stringify(st)); });
    }).catch(function () {});
  }
  function alertBtn() {
    var sup = pushSupport(), on = !!pushState();
    if (sup === 'no') return '';
    return '<button type="button" class="td-alert' + (on ? ' on' : '') + '" data-alert="' + (sup === 'install' ? 'install' : on ? 'off' : 'on') + '" title="' + (on ? 'Alerts on · tap to turn off' : 'Push 15 min before red folders') + '">' +
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>' + (on ? '15 min' : 'Alerts') + '</button>';
  }

  /* ---------- live FX rates & lot size ---------- */
  var RATEK = 'tradeos-rates', RATE_SYMS = ['EURUSD', 'GBPUSD', 'AUDUSD', 'NZDUSD', 'USDJPY', 'USDCHF', 'USDCAD', 'XAUUSD'];
  var RATES = (function () { try { return JSON.parse(lsGet(RATEK) || 'null'); } catch (e) { return null; } })() || { at: 0, r: {} };
  var rateBusy = false;
  async function fetchRates(force) {
    var c = window.__tosCloud; if (rateBusy || !c || !c.signedIn()) return;
    if (!force && Date.now() - (RATES.at || 0) < 20 * 60000) return;
    rateBusy = true;
    try {
      var res = await c.invoke('quotes', { action: 'quotes', symbols: RATE_SYMS.map(function (s) { return s === 'XAUUSD' ? 'GC=F' : s + '=X'; }) });
      var r = {}; RATE_SYMS.forEach(function (s) { var q = res && res.quotes && res.quotes[s === 'XAUUSD' ? 'GC=F' : s + '=X']; if (q && q.price) r[s] = q.price; });
      if (Object.keys(r).length) { RATES = { at: Date.now(), r: r }; lsSetRaw(RATEK, JSON.stringify(RATES)); lastCalc = ''; renderCalc(); }
    } catch (e) {} finally { rateBusy = false; }
  }
  function pairInfo(pair) {
    var s = String(pair || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (/^XAU/.test(s)) return { base: 'XAU', quote: 'USD', contract: 100, pip: 0.1, name: 'XAU/USD' };
    if (/^XAG/.test(s)) return { base: 'XAG', quote: 'USD', contract: 5000, pip: 0.01, name: 'XAG/USD' };
    if (/^[A-Z]{6}$/.test(s)) { var q = s.slice(3); return { base: s.slice(0, 3), quote: q, contract: 100000, pip: q === 'JPY' ? 0.01 : 0.0001, name: s.slice(0, 3) + '/' + q }; }
    return null;
  }
  function quoteToUsd(info, price) { // value of 1 unit of the quote currency in USD
    var q = info.quote, r = RATES.r || {};
    if (q === 'USD') return { v: 1, src: '' };
    if (r['USD' + q]) return { v: 1 / r['USD' + q], src: 'USD/' + q + ' ' + r['USD' + q].toFixed(q === 'JPY' ? 2 : 4) };
    if (r[q + 'USD']) return { v: r[q + 'USD'], src: q + '/USD ' + r[q + 'USD'].toFixed(4) };
    if (info.base === 'USD' && price > 0) return { v: 1 / price, src: 'your entry price' };
    return null;
  }
  function lotCalc(pair, entry, sl, risk) {
    var info = pairInfo(pair); if (!info || !(entry > 0) || !(sl > 0) || !(risk > 0) || entry === sl) return null;
    var conv = quoteToUsd(info, entry); if (!conv) return null;
    var dist = Math.abs(entry - sl), perLot = dist * info.contract * conv.v; // $ lost per 1.00 lot at the stop
    var raw = risk / perLot, lots = Math.floor(raw * 100 + 1e-9) / 100;
    return { info: info, lots: lots, raw: raw, pips: dist / info.pip, pipValue: info.pip * info.contract * conv.v, actual: lots * perLot, conv: conv };
  }
  window.TradeOSLots = function (pair, entry, sl, risk) { var c = lotCalc(pair, entry, sl, risk); return c && c.lots > 0 ? c.lots : null; };

  /* ---------- daily stop rule ---------- */
  function rules() { X.rules = X.rules || {}; if (X.rules.maxLosses == null) X.rules.maxLosses = 2; return X.rules; }
  function lossesToday(m) { return m ? m.todayClosed.filter(function (x) { return x.r < 0; }) : []; }
  function stopHit(m) { var n = rules().maxLosses; return n > 0 && lossesToday(m).length >= n; }
  window.TradeOSGuard = function (open) {
    var m = model();
    if (!m || !stopHit(m)) return open();
    var ls = lossesToday(m), sum = ls.reduce(function (s, x) { return s + x.pnl; }, 0);
    modal('Daily stop reached',
      '<div class="td-stop"><b>' + ls.length + ' losses today</b><span style="color:' + C.r2 + '">' + usd(sum, true) + ' · ' + rr(ls.reduce(function (s, x) { return s + x.r; }, 0)) + '</span></div>' +
      '<p class="td-mnote">Your rule: stop after ' + rules().maxLosses + ' losses in a day. Close the charts — the next good setup comes tomorrow.</p>' +
      '<p class="td-mnote" style="font-size:12px">Logging a trade from an earlier day? Use “Log a past trade”.</p>',
      function () { open(); });
    var bx = document.querySelector('#td-modal .bx'), y = bx.querySelector('.td-btn.y'), x0 = bx.querySelector('.td-btn[data-x]');
    if (y) { y.textContent = 'Log a past trade'; y.classList.remove('y'); }
    if (x0) { x0.textContent = 'OK, I stop for today'; x0.classList.add('y'); }
  };

  /* ---------- weekly prep cycle: Friday 23:00 closes the week ---------- */
  function normP(p) { return String(p || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); }
  function weekEnd(ws) { var e = new Date(ws.getTime() + 4 * 864e5); e.setHours(23, 0, 0, 0); return e; }
  function prepSkips() {
    var app = window.__tosApp, i = I(); if (!app || !app.state || !app.state.data || !i) return;
    X.prepDone2 = X.prepDone2 || {};
    var now = new Date(), changed = false;
    [i.addDays(i.weekStart(now), -7), i.weekStart(now)].forEach(function (ws) {
      var key = i.ymd(ws), end = weekEnd(ws), we = new Date(ws.getTime() + 7 * 864e5);
      if (X.prepDone2[key] || now < end || now - end > 14 * 864e5) return;
      var d = app.state.data, prep = (d.reviews && d.reviews.prep) || [];
      var items = prep.filter(function (p) { var ts = +String(p.id || '').replace(/\D/g, ''); return p.pair && (!ts || ts < end.getTime()); });
      X.prepDone2[key] = 1; changed = true;
      if (!items.length) return;
      var traded = {}; (d.trades || []).forEach(function (t) { var dt = new Date(t.date); if (dt >= ws && dt < we) traded[normP(t.pair)] = 1; });
      var have = {}; (d.reviews.skips || []).forEach(function (q) { var dt = new Date(q.date); if (dt >= ws && dt < we) have[normP(q.pair)] = 1; });
      var add = items.filter(function (p) { return !traded[normP(p.pair)] && !have[normP(p.pair)]; })
        .map(function (p, k) { return { id: 's' + Date.now().toString(36) + k, date: i.ymd(end) + 'T22:00', pair: p.pair, setup: 'Weekly prep', reason: 'On your weekly prep, not traded' + (p.zones ? ' · ' + p.zones : ''), img: p.img || null, outcome: '', source: 'prep' }; });
      var ids = {}; items.forEach(function (p) { ids[p.id] = 1; });
      app.upd(function (D) {
        if (add.length) D.reviews.skips = add.concat(D.reviews.skips || []);
        D.reviews.prep = (D.reviews.prep || []).filter(function (p) { return !ids[p.id]; });
        D.reviews.prepArchive = [{ week: key, at: Date.now(), items: JSON.parse(JSON.stringify(items)) }].concat((D.reviews.prepArchive || []).filter(function (a) { return a.week !== key; })).slice(0, 26);
      });
    });
    if (changed) saveX();
  }
  function prepOfWeek(key) { // items of a week: archive, or the live list for the running week
    var app = window.__tosApp, d = app && app.state && app.state.data; if (!d) return null;
    var ar = (d.reviews.prepArchive || []).find(function (a) { return a.week === key; });
    if (ar) return { items: ar.items, closed: true };
    if (key === I().ymd(I().weekStart(new Date()))) return { items: d.reviews.prep || [], closed: false };
    return null;
  }
  function weekPrepCard() { // shown in Review -> Week review
    var app = window.__tosApp, i = I(); if (!app || !i) return null;
    var ws = i.weekStart(new Date()); ws.setDate(ws.getDate() + (app.state.weekOff || 0) * 7);
    var key = i.ymd(ws), we = new Date(ws.getTime() + 7 * 864e5), wp = prepOfWeek(key);
    if (!wp || !wp.items.length) return '<div class="td-h" style="margin:0"><b>Weekly prep</b><span>No prep saved for this week</span></div>';
    var d = app.state.data, rows = wp.items.map(function (p) {
      var tr = (d.trades || []).filter(function (t) { var dt = new Date(t.date); return dt >= ws && dt < we && normP(t.pair) === normP(p.pair); }).map(T().en);
      var sk = (d.reviews.skips || []).find(function (q) { var dt = new Date(q.date); return dt >= ws && dt < we && normP(q.pair) === normP(p.pair); });
      var st;
      if (tr.length) { var r = tr.reduce(function (s, x) { return s + (x.r || 0); }, 0), open = tr.some(function (x) { return x.r == null; }); st = '<span class="td-bd ' + (open ? 'n' : r >= 0 ? 'u' : 'd') + '">Traded · ' + (open ? 'open' : rr(r)) + '</span>'; }
      else if (sk) st = sk.outcome === 'missed' ? '<span class="td-bd d">Skipped · missed winner</span>' : sk.outcome === 'dodged' ? '<span class="td-bd u">Skipped · dodged loser</span>' : sk.outcome === 'nosetup' ? '<span class="td-bd n">No setup formed</span>' : '<span class="td-bd n">Skipped · mark the outcome</span>';
      else st = '<span class="td-bd n">' + (wp.closed ? 'Not traded' : 'On your watchlist') + '</span>';
      return '<div class="td-wrow"><b>' + esc(p.pair) + '</b><small>' + esc(p.zones || '') + '</small>' + st + '</div>';
    }).join('');
    var nT = wp.items.filter(function (p) { return (d.trades || []).some(function (t) { var dt = new Date(t.date); return dt >= ws && dt < we && normP(t.pair) === normP(p.pair); }); }).length;
    return '<div class="td-h"><b>Weekly prep</b><span>' + nT + ' of ' + wp.items.length + ' pairs traded</span></div>' + rows;
  }
  function reuseBtnHtml() { // on Weekly prep: take over last week's pairs
    var app = window.__tosApp, d = app && app.state && app.state.data; if (!d) return '';
    var ar = (d.reviews.prepArchive || [])[0]; if (!ar || !ar.items.length) return '';
    var cur = {}; (d.reviews.prep || []).forEach(function (p) { cur[normP(p.pair)] = 1; });
    var miss = ar.items.filter(function (p) { return !cur[normP(p.pair)]; }); if (!miss.length) return '';
    return '<button type="button" class="td-reuse" data-reuse>↺ Use last week’s pairs again <span>' + miss.map(function (p) { return esc(p.pair); }).join(' · ') + '</span></button>';
  }
  function reuse() {
    var app = window.__tosApp, d = app && app.state && app.state.data; if (!d) return;
    var ar = (d.reviews.prepArchive || [])[0]; if (!ar) return;
    var cur = {}; (d.reviews.prep || []).forEach(function (p) { cur[normP(p.pair)] = 1; });
    var base = Date.now();
    app.upd(function (D) { ar.items.filter(function (p) { return !cur[normP(p.pair)]; }).forEach(function (p, k) { D.reviews.prep.push({ id: 'p' + (base + k), pair: p.pair, bias: JSON.parse(JSON.stringify(p.bias || {})), zones: p.zones || '', img: p.img || null }); }); });
    if (app.toast) app.toast('Pairs from last week added — update bias and zones');
  }
  function reviewExtras() { // place the prep card / reuse button on the Review pages
    var key = state.key;
    var wk = document.getElementById('td-wprep'), focus = null, w = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT), n;
    var addBtn = null;
    while ((n = w.nextNode())) {
      var tx = n.nodeValue.trim();
      if (tx === 'One focus for next week' && n.parentElement.getClientRects().length) focus = n.parentElement;
      if (tx === '+ Add pair to watchlist' && n.parentElement.getClientRects().length) addBtn = n.parentElement.closest('button') || n.parentElement;
    }
    if (focus) {
      var cardEl = focus; for (var x = focus; x && x.tagName !== 'MAIN'; x = x.parentElement) { var cs = getComputedStyle(x); if (parseFloat(cs.borderTopLeftRadius) >= 12 && cs.borderTopWidth !== '0px') { cardEl = x; break; } }
      if (!wk) { wk = document.createElement('div'); wk.id = 'td-wprep'; wk.className = 'td-card'; wk.setAttribute('data-td', ''); }
      var h = weekPrepCard(); if (h != null && wk.getAttribute('data-h') !== h) { wk.innerHTML = h; wk.setAttribute('data-h', h); }
      if (wk.previousElementSibling !== cardEl) cardEl.parentElement.insertBefore(wk, cardEl.nextSibling);
    } else if (wk) wk.remove();
    var rb = document.getElementById('td-reuse');
    if (addBtn) {
      var html = reuseBtnHtml();
      if (!html) { if (rb) rb.remove(); }
      else {
        if (!rb) { rb = document.createElement('div'); rb.id = 'td-reuse'; rb.setAttribute('data-td', ''); rb.addEventListener('click', function (e) { if (e.target.closest('[data-reuse]')) reuse(); }); }
        if (rb.getAttribute('data-h') !== html) { rb.innerHTML = html; rb.setAttribute('data-h', html); }
        if (rb.nextElementSibling !== addBtn) addBtn.parentElement.insertBefore(rb, addBtn);
      }
    } else if (rb) rb.remove();
  }

  /* ---------- red folders: history, page, warnings ---------- */
  var HISTK = 'tradeos-cal-hist', NVK = 'tradeos-news-view';
  var MAJORS = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'NZD'];
  function evKey(e) { return e.cur + '|' + e.title + '|' + e.t; }
  function histMerge(list) {
    var h; try { h = JSON.parse(lsGet(HISTK) || '[]'); } catch (e) { h = []; }
    var map = {}; h.concat(list || []).forEach(function (e) { if (e && e.t) map[evKey(e)] = e; });
    var cut = Date.now() - 120 * 864e5, out = Object.keys(map).map(function (k) { return map[k]; }).filter(function (e) { return e.t > cut; }).sort(function (a, b) { return a.t - b.t; });
    lsSetRaw(HISTK, JSON.stringify(out)); return out;
  }
  function allEvents() {
    var h; try { h = JSON.parse(lsGet(HISTK) || '[]'); } catch (e) { h = []; }
    var map = {}; h.concat((CAL && CAL.events) || []).forEach(function (e) { map[evKey(e)] = e; });
    return Object.keys(map).map(function (k) { var e = map[k]; return { title: e.title, cur: e.cur, t: new Date(e.t), forecast: e.forecast, previous: e.previous, actual: e.actual }; }).sort(function (a, b) { return a.t - b.t; });
  }
  function pairCurs(pair) { var s = normP(pair); if (/^XAU|^XAG|^US30|^NAS|^SPX|^US500|^US100/.test(s)) return ['USD']; return s.length >= 6 ? [s.slice(0, 3), s.slice(3, 6)] : []; }
  function openCurs(m) { var o = {}; (m ? m.open : []).forEach(function (x) { pairCurs(x.pair).forEach(function (c) { (o[c] = o[c] || []).push(x.pair); }); }); return o; }
  window.TradeOSNewsFor = function (pair, date) {
    var cs = pairCurs(pair); if (!cs.length || !CAL) return '';
    var now = Date.now(); if (date && new Date(date).getTime() < now - 12 * 3600e3) return ''; // logging an old trade
    var ev = allEvents().filter(function (e) { return cs.indexOf(e.cur) >= 0 && e.t > now - 10 * 60000 && e.t < now + 36 * 3600e3; });
    if (!ev.length) return '';
    var f = ev[0], nd = new Date();
    return f.cur + ' news ' + dayLabel(f.t, nd).replace('Today', 'today').replace('Tomorrow', 'tomorrow') + ' ' + hm(f.t) + ' · ' + f.title + (ev.length > 1 ? ' · +' + (ev.length - 1) + ' more' : '') + '. Plan your stop and exit around it.';
  };
  function nv() { try { return JSON.parse(lsGet(NVK) || 'null') || { view: 'week', cur: 'all' }; } catch (e) { return { view: 'week', cur: 'all' }; } }
  var news = null, lastNewsPg = '';
  function newsPageHtml() {
    var m = model(); if (!m) return '';
    var v = nv(), now = m.now, ws = I().weekStart(now), we = new Date(ws.getTime() + 7 * 864e5), oc = openCurs(m);
    var all = allEvents(), mine = Object.keys(oc).length ? oc : m.cur;
    var byCur = function (e) { return v.cur === 'all' ? true : v.cur === 'mine' ? !!mine[e.cur] : e.cur === v.cur; };
    var list = all.filter(function (e) { return v.view === 'past' ? e.t < ws : v.view === 'next' ? e.t >= we : e.t >= ws && e.t < we; }).filter(byCur);
    if (v.view === 'past') list = list.reverse();
    var nx = all.find(function (e) { return e.t > now; }), wk = all.filter(function (e) { return e.t >= ws && e.t < we; });
    var wkMine = wk.filter(function (e) { return mine[e.cur]; }).length, wkLeft = wk.filter(function (e) { return e.t > now; }).length;
    var ocTxt = Object.keys(oc).length ? Object.keys(oc).map(function (c) { var n2 = all.find(function (e) { return e.cur === c && e.t > now; }); return '<span style="display:inline-flex;align-items:center;gap:7px;margin-right:16px;white-space:nowrap">' + FLAGS.cur(c) + '<b style="font-size:15px;letter-spacing:0">' + c + '</b><span style="font-size:13px;font-weight:500;color:' + C.mu + '">' + (n2 ? dayLabel(n2.t, now) + ' ' + hm(n2.t) : 'no news') + '</span></span>'; }).join('') : 'No open trades';
    var stats = '<div class="td-g3">' +
      '<div class="td-card td-kpi"><div class="td-kl"><span>Next red folder</span>' + (nx ? '<span class="td-bd d">in ' + until(nx.t - now) + '</span>' : '') + '</div><div class="td-kv"><b style="font-size:20px">' + (nx ? FLAGS.cur(nx.cur).replace('class="tf', 'style="width:20px;height:20px;margin-right:8px" class="tf') + esc(nx.cur + ' ' + nx.title) : '—') + '</b></div><div class="td-ks">' + (nx ? dayLabel(nx.t, now) + ' ' + hm(nx.t) : 'Nothing scheduled') + '</div></div>' +
      '<div class="td-card td-kpi"><div class="td-kl"><span>This week</span></div><div class="td-kv"><b>' + wk.length + '<small>red folders</small></b></div><div class="td-ks">' + wkMine + ' for your pairs · ' + wkLeft + ' still to come</div></div>' +
      '<div class="td-card td-kpi"><div class="td-kl"><span>Your open trades</span>' + (m.open.length ? '<span class="td-bd n">' + m.open.map(function (x) { return esc(x.pair); }).join(' · ') + '</span>' : '') + '</div><div class="td-kv"><b style="font-size:16px;font-weight:600;white-space:normal;line-height:1.4">' + ocTxt + '</b></div><div class="td-ks">next news per currency</div></div></div>';
    var views = '<div class="td-seg" role="group" aria-label="Period">' + [['past', 'Past'], ['week', 'This week'], ['next', 'Upcoming']].map(function (x) { return '<button type="button" data-nv="' + x[0] + '" aria-pressed="' + (v.view === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>';
    var curs = '<div class="td-curs">' + [['all', 'All'], ['mine', Object.keys(oc).length ? 'Open trades' : 'My pairs']].concat(MAJORS.map(function (c) { return [c, c]; })).map(function (x) {
      return '<button type="button" data-nc="' + x[0] + '" aria-pressed="' + (v.cur === x[0]) + '"' + (oc[x[0]] ? ' class="ot"' : '') + '>' + FLAGS.cur(x[0]) + x[1] + '</button>'; }).join('') + '</div>';
    var nxt = all.find(function (e) { return e.t > now - 2 * 60000; }), html = '', lastDay = '';
    list.forEach(function (e) {
      var dl = dayLabel(e.t, now); if (dl !== lastDay) { html += '<div class="td-day">' + dl + '</div>'; lastDay = dl; }
      var past = e.t < now - 2 * 60000, isNx = nxt && evKey({ cur: e.cur, title: e.title, t: e.t.getTime() }) === evKey({ cur: nxt.cur, title: nxt.title, t: nxt.t.getTime() });
      var fp = [e.actual ? 'A ' + e.actual : '', e.forecast ? 'F ' + e.forecast : '', e.previous ? 'P ' + e.previous : ''].filter(Boolean).join(' · ');
      var inT = oc[e.cur] ? '<span class="td-bd" style="background:rgba(124,92,255,.2);color:' + C.v3 + '">In trade · ' + esc(oc[e.cur].join(', ')) + '</span>' : '';
      html += '<div class="td-ev' + (isNx ? ' nx' : '') + (past ? ' past' : '') + (oc[e.cur] ? ' ot' : '') + '"><time>' + hm(e.t) + '</time><span class="td-cur">' + FLAGS.cur(e.cur) + esc(e.cur) + '</span>' +
        '<div><b>' + esc(e.title) + '</b>' + (fp || inT ? '<small>' + esc(fp) + (inT ? ' ' + inT : '') + '</small>' : '') + '</div>' +
        '<span class="cd">' + (past ? 'done' : (isNx ? '<span class="td-dot r"></span>' : '') + (e.t - now <= 0 ? 'now' : 'in ' + until(e.t - now))) + '</span></div>';
    });
    if (!list.length) html = '<div class="td-note">' + (!CAL ? (calErr === 'signin' ? 'Sign in with Cloud sync to load the calendar.' : 'Loading the calendar…') : v.view === 'past' ? 'No earlier red folders saved yet. The app keeps every week from now on.' : v.view === 'next' ? 'Next week’s calendar is published on the weekend.' : 'No red folders for this filter.') + '</div>';
    return '<div class="td-perfbar"><button type="button" data-nav="home">' + ICON.left + 'Home</button><b>Red folders</b><span style="flex:1"></span>' + alertBtn() + '</div>' +
      (pushMsg ? '<div class="td-note" style="padding:0;color:' + C.am + '">' + esc(pushMsg) + '</div>' : '') + stats +
      '<div class="td-card" data-tour="news-list"><div class="td-h" style="flex-wrap:wrap"><b>' + FOLDER + 'High impact news</b>' + views + '</div>' + curs +
      '<div class="td-nl" style="max-height:none">' + html + '</div>' +
      '<div class="td-foot"><span>Only high-impact news (red folders) · times in your time zone</span><span>' + (CAL ? 'Updated ' + hm(new Date(CAL.at)) : '') + '</span></div></div>';
  }
  function renderNewsPg() {
    if (!news || !news.isConnected) return;
    var h = newsPageHtml(); if (h === lastNewsPg) return;
    news.innerHTML = h; lastNewsPg = h;
  }

  /* ---------- risk & lot size page ---------- */
  var calc = null, lastCalc = '', CF = { pair: '', entry: '', sl: '', tp: '', riskPct: '', acct: '' };
  function calcModel() {
    var d = I() && I().load(), S = (d && d.settings) || {}, accts = (S.accounts || []).filter(function (a) { return (a.status || 'active') === 'active'; });
    var acct = accts.find(function (a) { return a.id === (CF.acct || S.activeAccount); }) || accts[0];
    var bal = acct && window.__tosApp && window.__tosApp.balanceOf ? window.__tosApp.balanceOf(acct.id) : acct ? +acct.start || 0 : 0;
    var pct = CF.riskPct !== '' ? parseFloat(String(CF.riskPct).replace(',', '.')) : +S.riskPct || 0.5;
    var risk = bal * pct / 100, pair = CF.pair || (S.pairs || [])[0] || 'EUR/USD';
    var e = parseFloat(String(CF.entry).replace(',', '.')), sl = parseFloat(String(CF.sl).replace(',', '.')), tp = parseFloat(String(CF.tp).replace(',', '.'));
    return { S: S, accts: accts, acct: acct, bal: bal, pct: pct, risk: risk, pair: pair, e: e, sl: sl, tp: tp, r: lotCalc(pair, e, sl, risk) };
  }
  function calcHtml() {
    var c = calcModel(), r = c.r, m = model(), ru = rules(), ls = lossesToday(m), dir = c.sl < c.e ? 1 : -1;
    var opt = function (v, l, on) { return '<option value="' + esc(v) + '"' + (on ? ' selected' : '') + '>' + esc(l) + '</option>'; };
    var dec = r ? (r.info.quote === 'JPY' || r.info.base === 'XAU' ? 3 : 5) : 5;
    var crv = r && c.tp > 0 ? Math.abs(c.tp - c.e) / Math.abs(c.e - c.sl) : null;
    var tps = r ? [1, 2, 3].map(function (k) { return '<div><span>1 : ' + k + '</span><b>' + (c.e + dir * k * Math.abs(c.e - c.sl)).toFixed(dec) + '</b></div>'; }).join('') : '';
    var info = pairInfo(c.pair);
    var res = r ? '<div class="td-lot"><span>Lot size</span><b>' + r.lots.toFixed(2) + '</b><small>' + (r.lots <= 0 ? 'Stop too wide for this risk' : 'lots · rounded down') + '</small></div>' +
        '<div class="td-cs" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:0;border-top:0;padding-top:0">' +
        '<div>Risk<b>' + usd(c.risk, false, 2) + ' <small style="color:' + C.mu + ';font-weight:500">' + c.pct + '%</small></b></div>' +
        '<div>Stop distance<b>' + r.pips.toFixed(1) + ' pips</b></div>' +
        '<div>Pip value / lot<b>' + usd(r.pipValue, false, 2) + '</b></div>' +
        '<div>Real risk with ' + r.lots.toFixed(2) + '<b>' + usd(r.actual, false, 2) + '</b></div></div>' +
        (crv ? '<div class="td-note" style="padding:12px 0 0">Your target gives <b style="color:' + C.ink + '">1 : ' + crv.toFixed(1) + '</b></div>' : '') +
        '<div class="td-h" style="margin:16px 0 8px"><span>Take profit for</span></div><div class="td-tps">' + tps + '</div>' +
        '<div class="td-foot"><span>' + (r.conv.src ? 'Rate: ' + esc(r.conv.src) : 'Quote currency is USD') + '</span><span>' + (RATES.at ? 'Updated ' + hm(new Date(RATES.at)) : '') + '</span></div>' +
        '<div class="td-btns"><button type="button" class="td-btn y" data-calc="use"' + (r.lots > 0 ? '' : ' disabled') + '>Start a trade with these values</button></div>'
      : '<div class="td-note">' + (!info ? 'This calculator covers forex pairs and gold/silver. For indices, the lot value depends on your broker’s contract size.' : !(c.e > 0 && c.sl > 0) ? 'Enter entry and stop loss — the right lot size appears here.' : 'Live rate for ' + esc(info.quote) + ' not loaded yet. Sign in with Cloud sync, it loads by itself.') + '</div>';
    var form = '<div class="td-card"><div class="td-h"><b>Lot size calculator</b><span>' + (c.acct ? esc(c.acct.name) + ' · ' + usd(c.bal, false, 2) : '') + '</span></div>' +
      '<div class="td-cf">' +
        '<label>Account<select data-cf="acct">' + c.accts.map(function (a) { return opt(a.id, a.name, c.acct && a.id === c.acct.id); }).join('') + '</select></label>' +
        '<label>Pair<input data-cf="pair" list="td-pairs" value="' + esc(c.pair) + '" autocomplete="off"><datalist id="td-pairs">' + (c.S.pairs || []).map(function (p) { return '<option value="' + esc(p) + '">'; }).join('') + '</datalist></label>' +
        '<label>Risk %<input data-cf="riskPct" inputmode="decimal" value="' + esc(CF.riskPct !== '' ? CF.riskPct : c.pct) + '"></label>' +
        '<label>Entry<input data-cf="entry" inputmode="decimal" placeholder="0.00000" value="' + esc(CF.entry) + '"></label>' +
        '<label>Stop loss<input data-cf="sl" inputmode="decimal" placeholder="0.00000" value="' + esc(CF.sl) + '"></label>' +
        '<label>Take profit · optional<input data-cf="tp" inputmode="decimal" placeholder="—" value="' + esc(CF.tp) + '"></label>' +
      '</div><div class="td-calcres">' + res + '</div></div>';
    var n = ru.maxLosses, hit = m && stopHit(m);
    var stepper = '<div class="td-step"><button type="button" data-rule="-" aria-label="Fewer">−</button><b>' + (n > 0 ? n : 'Off') + '</b><button type="button" data-rule="+" aria-label="More">+</button></div>';
    var rulesCard = '<div class="td-card"><div class="td-h"><b>Daily stop rule</b></div>' +
      '<div class="td-rrow"><div><b>Stop after losses in a day</b><small>“+ New trade” warns you once the limit is hit</small></div>' + stepper + '</div>' +
      '<div class="td-stop' + (hit ? ' hit' : '') + '" style="margin-top:14px"><b>' + (n > 0 ? (hit ? 'Stop reached for today' : ls.length + ' of ' + n + ' losses today') : 'Rule is off') + '</b><span>' + (hit ? 'Done for today' : n > 0 ? 'Keep going, stay sharp' : '') + '</span></div>' +
      (m && m.ch ? '<div class="td-rrow" style="margin-top:14px"><div><b>Daily loss limit left</b><small>from your account rules</small></div><b style="color:' + (m.ch.dayLeft > 0 ? C.g : C.r2) + '">' + usd(m.ch.dayLeft) + '</b></div>' : '') +
      '<p class="td-mnote" style="font-size:12px">Two losses in a row usually means the market or your head is off today. The rule protects your account from the third and fourth trade.</p></div>';
    return '<div class="td-perfbar"><button type="button" data-nav="home">' + ICON.left + 'Home</button><b>Risk &amp; lot size</b></div>' +
      '<div class="td-g2" data-tour="calc">' + form + rulesCard + '</div>';
  }
  function renderCalc(force) {
    if (!calc || !calc.isConnected) return;
    var h = calcHtml(); if (h === lastCalc && !force) return;
    var ae = document.activeElement, key = ae && ae.getAttribute && ae.getAttribute('data-cf'), sel = key && ae.selectionStart;
    calc.innerHTML = h; lastCalc = h;
    if (key) { var el = calc.querySelector('[data-cf="' + key + '"]'); if (el) { el.focus(); try { el.setSelectionRange(sel, sel); } catch (e) {} } }
  }
  function onCalcInput(e) {
    var k = e.target.getAttribute && e.target.getAttribute('data-cf'); if (!k) return;
    CF[k] = e.target.value; var res = calc.querySelector('.td-calcres');
    var tmp = document.createElement('div'); tmp.innerHTML = calcHtml(); var nr = tmp.querySelector('.td-calcres');
    if (res && nr) res.innerHTML = nr.innerHTML; // only the result updates while typing
    if (k === 'acct' || k === 'pair') { lastCalc = ''; renderCalc(); }
  }
  function onCalc(b) {
    if (b.hasAttribute('data-rule')) { var ru = rules(); ru.maxLosses = Math.max(0, Math.min(5, ru.maxLosses + (b.getAttribute('data-rule') === '+' ? 1 : -1))); saveX(); lastCalc = ''; renderCalc(); render(true); return; }
    if (b.getAttribute('data-calc') === 'use') {
      var c = calcModel(), app = window.__tosApp; if (!c.r || !app) return;
      window.TradeOSGuard(function () {
        app.openNew();
        setTimeout(function () { app.setD({ acct: c.acct ? c.acct.id : undefined, pair: c.pair, entry: String(c.e), sl: String(c.sl), tp: c.tp > 0 ? String(c.tp) : '', lots: c.r.lots.toFixed(2), risk: String(Math.round(c.risk)), dir: c.sl < c.e ? 'long' : 'short' }); }, 30);
      });
    }
  }

  /* ---------- navigation ---------- */
  function isPhone() { return !document.querySelector('header'); }
  function visible(b) { return b.getClientRects().length > 0; }
  function btns(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)).filter(function (b) { return !b.closest('[data-td],#td-drawer'); }); }
  function clickBtn(txt, sel, allowHidden) {
    var c = btns(sel || 'button').filter(function (b) { return b.textContent.trim() === txt && (allowHidden || visible(b)); });
    if (c.length) { c[c.length - 1].click(); return true; } return false;
  }
  function avatarBtn() {
    var h = document.querySelector('header');
    if (h) { var bs = h.querySelectorAll('button'); return bs[bs.length - 1]; }
    var c = btns('main button').filter(function (b) { return visible(b) && b.textContent.trim().length === 1 && b.getBoundingClientRect().top < 140; });
    return c[c.length - 1] || null;
  }
  var state = { key: 'home', mode: { perf: 'perf', pay: 'pay', calc: 'calc', news: 'news' }[lsGet(MODEK)] || 'home' };
  function setMode(md) { state.mode = md; lsSetRaw(MODEK, md); }
  function appTab(label) { // desktop: hidden top tabs; phone: bottom bar + segment
    if (!isPhone()) return clickBtn(label, 'header nav button', true);
    var grp = { Overview: 'Overview', Trades: 'Trades', Calendar: 'Trades', Analytics: 'Insights', 'Edge Lab': 'Insights', Review: 'Review' }[label];
    if (!clickBtn(grp, 'nav button')) return false;
    if (grp !== label) setTimeout(function () { clickBtn(label, 'main button'); }, 220);
    return true;
  }
  function go(key) {
    closeDrawer();
    var reviewSub = { prep: 'Weekly prep', skip: 'Skip log', week: 'Week review' }[key];
    state.key = key;
    if (key === 'home' || key === 'perf' || key === 'pay' || key === 'calc' || key === 'news') { setMode(key); appTab('Overview'); window.scrollTo(0, 0); schedule(); }
    else if (key === 'recap') { state.key = state.prevKey || 'home'; if (window.TradeOSInsights) window.TradeOSInsights.open('week', 0); }
    else if (reviewSub) { appTab('Review'); window.scrollTo(0, 0); setTimeout(function () { clickBtn(reviewSub, 'main button'); }, 260); }
    else if (key === 'settings' || key === 'career') {
      var av = avatarBtn(); if (av) av.click(); window.scrollTo(0, 0);
      if (key === 'career') setTimeout(function () { clickBtn('Career & history →', 'main button'); }, 300);
    }
    else appTab({ trades: 'Trades', cal: 'Calendar', ana: 'Analytics', edge: 'Edge Lab' }[key]);
    if (key !== 'recap') state.prevKey = state.key;
    renderNav();
  }
  function detectKey() { // follow navigation done inside the app itself
    if (isPhone()) return state.key;
    var on = btns('header nav button').filter(function (b) { return b.style.color === 'rgb(244, 243, 250)' || b.style.color === 'rgb(245, 245, 247)'; })[0];
    if (!on) return /settings|career/.test(state.key) ? state.key : /^(home|perf|pay|calc|news)$/.test(state.key) ? '' : state.key;
    var t = on.textContent.trim();
    if (t === 'Overview') return state.mode === 'home' ? 'home' : state.mode;
    if (t === 'Review') return /prep|skip|week/.test(state.key) ? state.key : 'prep';
    return { Trades: 'trades', Calendar: 'cal', Analytics: 'ana', 'Edge Lab': 'edge' }[t] || state.key;
  }
  var NAV = [
    ['Overview', [['home', 'Home', 'home'], ['perf', 'Performance', 'perf']]],
    ['Journal', [['trades', 'Trades', 'trades'], ['cal', 'Calendar', 'cal'], ['news', 'Red folders', 'news'], ['calc', 'Risk & lot size', 'calc']]],
    ['Insights', [['ana', 'Analytics', 'ana'], ['edge', 'Edge Lab', 'edge'], ['recap', 'Recaps', 'recap']]],
    ['Routine', [['prep', 'Weekly prep', 'prep'], ['skip', 'Skip log', 'skip'], ['week', 'Week review', 'week']]],
    ['Account', [['pay', 'Payouts & history', 'pay'], ['career', 'Accounts & career', 'acct'], ['settings', 'Settings', 'set']]]
  ];
  function navHtml(m, cur) {
    var pend = m ? (m.R.skips || []).filter(function (q) { return !q.outcome; }).length : 0;
    var todayNews = m ? events(m).filter(function (e) { return sameDay(e.t, m.now) && e.t > m.now; }).length : 0;
    var wkPend = false;
    if (m) { var wd = m.now.getDay(), wk = (m.R.weeks || {})[I().ymd(I().weekStart(m.now))]; wkPend = (wd === 0 || wd >= 5) && !(wk && wk.focus); }
    var badges = { skip: pend ? '<span class="td-nb">' + pend + '</span>' : '', news: todayNews ? '<span class="td-nb">' + todayNews + '</span>' : '', week: wkPend ? '<span class="td-nb v">•</span>' : '',
      trades: m && m.open.length ? '<span class="td-nb v">' + m.open.length + '</span>' : '' };
    return NAV.map(function (sec) {
      return '<div class="td-sec">' + sec[0] + '</div>' + sec[1].map(function (it) {
        return '<button type="button" class="td-nav' + (cur === it[0] ? ' on' : '') + '" data-nav="' + it[0] + '" title="' + it[1] + '">' + ICON[it[2]] + '<span>' + it[1] + '</span>' + (badges[it[0]] || '') + '</button>';
      }).join('');
    }).join('');
  }
  function miniHtml(m) {
    if (!m || !m.ch || !m.ch.target) return '';
    var p = Math.round(m.ch.prog * 100), sync = /synced/.test(window.__tosLabel || '');
    return '<div class="td-mini"><b>' + esc(m.a.name) + '</b>' + (m.ch.toGo > 0 ? usd(m.ch.toGo) + ' to target · ' + p + '%' : 'Target reached') +
      '<div class="td-pb"><i style="width:' + p + '%"></i></div><div style="margin-top:9px;display:flex;align-items:center;gap:6px"><span class="td-dot' + (sync ? '' : ' off') + '" style="width:6px;height:6px' + (sync ? '' : '') + '"></span>' + (sync ? 'Cloud sync on' : 'On this device') + '</div></div>';
  }
  var side = null, lastNav = '';
  function renderNav() {
    var m = model(), cur = detectKey();
    var html = navHtml(m, cur) + '|' + miniHtml(m);
    if (side && html !== lastNav) {
      side.querySelector('.td-navs').innerHTML = navHtml(m, cur);
      side.querySelector('.td-minibox').innerHTML = miniHtml(m);
      lastNav = html;
    }
    var dr = document.getElementById('td-drawer'); if (dr) dr.querySelector('.td-navs').innerHTML = navHtml(m, cur);
  }
  function brand() { return '<div class="td-brand"><span class="td-logo"><i style="height:7px"></i><i style="height:12px"></i><i style="height:16px"></i></span><div><b>Trade OS</b><small>Trading journal</small></div></div>'; }
  function ensureSide() {
    var desk = !!document.querySelector('header');
    document.body.classList.toggle('td-side', desk);
    if (!desk) { if (side) { side.remove(); side = null; } return; }
    if (!side) {
      side = document.createElement('aside'); side.id = 'td-side'; side.setAttribute('data-td', ''); side.setAttribute('aria-label', 'Navigation');
      side.innerHTML = brand() + '<div class="td-navs"></div><div class="td-minibox" style="margin-top:auto"></div><button type="button" class="td-col-btn" data-col>' + ICON.left + '<span>Collapse</span></button>';
      side.addEventListener('click', onClick); lastNav = '';
    }
    if (side.parentElement !== document.body) document.body.appendChild(side);
    var col = lsGet(SIDEK) === 'col' || window.innerWidth < 1180;
    document.body.classList.toggle('td-col', col);
    // hide the app's own logo and top tabs (the sidebar replaces them)
    var h = document.querySelector('header'), row = h && h.firstElementChild;
    if (row) { var lg = row.querySelector(':scope > button'), nv = row.querySelector(':scope > nav'); if (lg && !lg.hasAttribute('data-tdh')) lg.setAttribute('data-tdh', ''); if (nv && !nv.hasAttribute('data-tdh')) nv.setAttribute('data-tdh', ''); }
    renderNav();
  }
  function openDrawer() {
    closeDrawer();
    var d = document.createElement('div'); d.id = 'td-drawer'; d.setAttribute('data-td', ''); d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<div class="sc" data-close></div><nav class="pn">' + brand() + '<div class="td-navs"></div><div class="td-minibox" style="margin-top:auto;padding-top:14px">' + miniHtml(model()) + '</div></nav>';
    d.addEventListener('click', function (e) { if (e.target.hasAttribute('data-close')) closeDrawer(); else onClick(e); });
    var sx = null; d.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    d.addEventListener('touchend', function (e) { if (sx != null && sx - e.changedTouches[0].clientX > 60) closeDrawer(); sx = null; });
    document.body.appendChild(d); renderNav();
  }
  function closeDrawer() { var d = document.getElementById('td-drawer'); if (d) d.remove(); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDrawer(); });
  // tapping the app's own "Overview" means Home
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('button'); if (!b || b.closest('[data-td],#td-drawer') || !e.isTrusted) return;
    var t = b.textContent.trim();
    if (t === 'Overview') { setMode('home'); state.key = 'home'; }
    else if ({ Trades: 1, Calendar: 1, Analytics: 1, 'Edge Lab': 1, Insights: 1, Review: 1, 'Weekly prep': 1, 'Skip log': 1, 'Week review': 1 }[t]) {
      state.key = { Trades: 'trades', Calendar: 'cal', Analytics: 'ana', 'Edge Lab': 'edge', Insights: 'ana', Review: 'prep', 'Weekly prep': 'prep', 'Skip log': 'skip', 'Week review': 'week' }[t];
    }
    setTimeout(renderNav, 60);
  }, true);

  /* ---------- mount ---------- */
  var home = null, perfbar = null, last = {};
  function buildHome() {
    home = document.createElement('div'); home.id = 'td-home'; home.setAttribute('data-td', '');
    home.innerHTML = '<div class="td-tick" aria-label="Live market"><div class="td-live"><i></i>LIVE</div><div class="td-vp"><div class="td-track"></div></div></div>' +
      '<div class="td-greet" data-p="greet"></div><div class="td-g3" data-p="things"></div>' +
      '<div class="td-g4" data-p="kpi"></div>' +
      '<div class="td-g2"><div class="td-card" data-p="chart"></div><div class="td-card td-today" data-p="today"></div></div>' +
      '<div class="td-g2r"><div class="td-card" id="td-news" data-p="news"></div><div class="td-card td-prep" data-p="prep"></div></div>' +
      '<div class="td-g2"><div class="td-card" data-p="recent"></div><div class="td-card" data-p="disc"></div></div>';
    home.addEventListener('click', onClick); last = {};
  }
  function put(name, html, after) {
    if (last[name] === html) return false;
    var el = home.querySelector('[data-p="' + name + '"]'); if (!el) return false;
    var keep = {}; el.querySelectorAll('.td-nl,.td-gal').forEach(function (x) { keep[x.className] = [x.scrollTop, x.scrollLeft]; });
    el.innerHTML = html; last[name] = html;
    el.querySelectorAll('.td-nl,.td-gal').forEach(function (x) { var k = keep[x.className]; if (k) { x.scrollTop = k[0]; x.scrollLeft = k[1]; } });
    if (after) after(el); return true;
  }
  var lastChartW = 0;
  function render(force) {
    if (force) lastNewsPg = ''; renderNewsPg();
    if (!home || !home.isConnected) return;
    var m = model(); if (!m) return;
    if (force) last = {};
    var ev = events(m), list = things(m, ev);
    put('greet', greetHtml(m, list));
    var th = thingsHtml(list); put('things', th); home.querySelector('[data-p="things"]').style.display = th ? '' : 'none';
    put('kpi', kpiHtml(m));
    var chEl = home.querySelector('[data-p="chart"]'), cw = chEl.clientWidth;
    if (!put('chart', chartHtml(m), function (el) { drawChart(el, m); }) && cw !== lastChartW) drawChart(chEl, m);
    lastChartW = cw;
    put('today', todayHtml(m, ev));
    put('news', newsHtml(m));
    put('prep', prepHtml(m), loadImgs);
    put('recent', recentHtml(m));
    put('disc', discHtml(m));
    var k = tickerItems(m, ev);
    if (last.tick !== k) {
      last.tick = k; tickerSet(home.querySelector('.td-track'), k);
    } else tickerFit(home.querySelector('.td-track'));
  }

  /* ---------- live ticker: runs through without stopping ----------
     New times and prices are swapped in while it keeps running: the item that is at the left edge stays exactly where it is. */
  var TK = { an: null, w: 0, n: 0, vw: 0 }, TKV = 38; // px per second
  function tickX() { return TK.an && TK.w ? (((TK.an.currentTime || 0) / 1000 * TKV) % TK.w) : 0; }
  function tickerSet(tr, k) {
    var x = tickX(), set = tr.firstElementChild, at = null, off = 0, key = function (el) { var b = el.querySelector('b,em'); return b ? b.textContent : ''; };
    if (set) for (var i = 0; i < set.children.length; i++) { var c = set.children[i], l = c.offsetLeft - set.offsetLeft; if (l <= x && x < l + c.offsetWidth) { at = { i: i, k: key(c), n: set.children.length }; off = (x - l) / (c.offsetWidth || 1); break; } }
    tr.innerHTML = '<div class="td-tset">' + k + '</div>'; TK.w = 0;
    if (at) {
      var s2 = tr.firstElementChild, ch = s2.children, el = ch.length === at.n ? ch[at.i] : null;
      if (!el) for (var j = 0; j < ch.length; j++) if (key(ch[j]) === at.k) { el = ch[j]; break; }
      if (el) x = el.offsetLeft - s2.offsetLeft + off * el.offsetWidth;
    }
    tickerFit(tr, x);
  }
  function tickerFit(tr, x) {
    var set = tr && tr.firstElementChild; if (!set) return;
    var w = set.getBoundingClientRect().width, vw = tr.parentElement.clientWidth; if (!w || !vw) return;
    if (TK.w && Math.abs(TK.w - w) < 0.5 && TK.vw === vw) return;
    if (x == null) x = tickX();
    while (tr.children.length > 1) tr.lastChild.remove();
    if (window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches) { TK.w = w; TK.vw = vw; return; }
    for (var i = Math.ceil(vw / w); i > 0; i--) { var c = set.cloneNode(true); c.setAttribute('aria-hidden', 'true'); tr.appendChild(c); }
    var old = TK.an;
    TK.an = tr.animate([{ transform: 'translate3d(0,0,0)' }, { transform: 'translate3d(' + -w + 'px,0,0)' }], { duration: w / TKV * 1000, iterations: Infinity });
    TK.an.currentTime = ((x % w) + w) % w / TKV * 1000; TK.w = w; TK.vw = vw;
    if (old) old.cancel();
  }
  function mark(el, on) { if (!el) return; if (on) { if (!el.hasAttribute('data-tdh')) el.setAttribute('data-tdh', ''); } else if (el.hasAttribute('data-tdh')) el.removeAttribute('data-tdh'); }
  function mount() {
    if (!document.body) return;
    ensureCss(); ensureBg();
    if (!T()) return;
    ensureSide();
    var row = document.getElementById('ti-row');
    if (!row || !row.parentElement) { if (home) home.remove(); if (perfbar) perfbar.remove(); if (pay) pay.remove(); if (calc) calc.remove(); if (news) news.remove(); try { reviewExtras(); } catch (e) {} return; }
    var host = row.parentElement, head = row.previousElementSibling;
    while (head && head.hasAttribute('data-td')) head = head.previousElementSibling;
    var appEls = [head, row]; for (var n = row.nextElementSibling; n; n = n.nextElementSibling) if (!n.hasAttribute('data-td')) appEls.push(n);
    var anchor = head || row;
    if (state.mode === 'pay') {
      if (home) home.remove(); if (perfbar) perfbar.remove(); if (calc) calc.remove(); if (news) news.remove();
      appEls.forEach(function (e) { mark(e, true); });
      if (!pay) { pay = document.createElement('div'); pay.id = 'td-pay'; pay.setAttribute('data-td', ''); pay.style.cssText = 'display:flex;flex-direction:column;gap:16px;min-width:0'; pay.addEventListener('click', onClick); lastPay = ''; }
      if (pay.parentElement !== host || pay.nextElementSibling !== anchor) host.insertBefore(pay, anchor);
      renderPay();
      return;
    }
    if (pay) pay.remove();
    if (state.mode === 'calc') {
      if (home) home.remove(); if (perfbar) perfbar.remove(); if (news) news.remove();
      appEls.forEach(function (e) { mark(e, true); });
      if (!calc) { calc = document.createElement('div'); calc.id = 'td-calc'; calc.setAttribute('data-td', ''); calc.style.cssText = 'display:flex;flex-direction:column;gap:16px;min-width:0'; calc.addEventListener('click', onClick); calc.addEventListener('input', onCalcInput); calc.addEventListener('change', onCalcInput); lastCalc = ''; }
      if (calc.parentElement !== host || calc.nextElementSibling !== anchor) host.insertBefore(calc, anchor);
      renderCalc(); fetchRates();
      return;
    }
    if (calc) calc.remove();
    if (state.mode === 'news') {
      if (home) home.remove(); if (perfbar) perfbar.remove();
      appEls.forEach(function (e) { mark(e, true); });
      if (!news) { news = document.createElement('div'); news.id = 'td-newspg'; news.setAttribute('data-td', ''); news.style.cssText = 'display:flex;flex-direction:column;gap:16px;min-width:0'; news.addEventListener('click', onClick); lastNewsPg = ''; }
      if (news.parentElement !== host || news.nextElementSibling !== anchor) host.insertBefore(news, anchor);
      renderNewsPg();
      return;
    }
    if (news) news.remove();
    if (state.mode === 'perf') {
      if (home) home.remove();
      appEls.forEach(function (e) { mark(e, false); });
      if (!perfbar) {
        perfbar = document.createElement('div'); perfbar.className = 'td-perfbar'; perfbar.setAttribute('data-td', '');
        perfbar.innerHTML = '<button type="button" data-nav="home">' + ICON.left + 'Home</button><b>Performance</b>';
        perfbar.addEventListener('click', onClick);
      }
      if (perfbar.parentElement !== host || perfbar.nextElementSibling !== anchor) host.insertBefore(perfbar, anchor);
    } else {
      if (perfbar) perfbar.remove();
      if (!home) buildHome();
      appEls.forEach(function (e) { mark(e, true); });
      if (home.parentElement !== host || home.nextElementSibling !== anchor) host.insertBefore(home, anchor);
      render();
    }
  }

  /* ---------- clicks ---------- */
  function onClick(e) {
    var b = e.target.closest('[data-go],[data-filt],[data-range],[data-nav],[data-menu],[data-col],[data-pay],[data-alert],[data-help],[data-rule],[data-calc],[data-nv],[data-nc]'); if (!b) return;
    if (b.hasAttribute('data-nv') || b.hasAttribute('data-nc')) { var v0 = nv(); if (b.hasAttribute('data-nv')) v0.view = b.getAttribute('data-nv'); else v0.cur = b.getAttribute('data-nc'); lsSetRaw(NVK, JSON.stringify(v0)); lastNewsPg = ''; renderNewsPg(); return; }
    if (b.hasAttribute('data-rule') || b.hasAttribute('data-calc')) { onCalc(b); return; }
    if (b.hasAttribute('data-pay')) { onPay(b); return; }
    if (b.hasAttribute('data-help')) { if (window.TradeOSTour) window.TradeOSTour.start(); return; }
    if (b.hasAttribute('data-alert')) { var al = b.getAttribute('data-alert'); if (al === 'on') pushOn(); else if (al === 'off') pushOff(); else { pushMsg = 'On iPhone: add Trade OS to your Home Screen first, then turn alerts on there.'; render(true); } return; }
    if (b.hasAttribute('data-menu')) { openDrawer(); return; }
    if (b.hasAttribute('data-col')) { lsSetRaw(SIDEK, document.body.classList.contains('td-col') ? 'open' : 'col'); ensureSide(); setTimeout(function () { render(); }, 50); return; }
    if (b.hasAttribute('data-filt')) { lsSetRaw(FILTK, b.getAttribute('data-filt')); render(true); return; }
    if (b.hasAttribute('data-range')) { lsSetRaw(RANGEK, b.getAttribute('data-range')); last.chart = ''; render(); return; }
    var k = b.getAttribute('data-nav') || b.getAttribute('data-go');
    if (k) go(k);
  }

  /* ---------- wiring ---------- */
  var mt = 0;
  function schedule() { if (mt) return; mt = setTimeout(function () { mt = 0; try { mount(); } catch (e) { console.warn('[Trade OS dash]', e); } }, 150); }
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) { var t = muts[i].target; if (!(t.closest && t.closest('[data-td],#ti-ov,#td-drawer'))) { schedule(); return; } }
  }).observe(document, { childList: true, subtree: true });
  window.addEventListener('tradeos:data', function () { last = {}; lastNav = ''; lastCalc = ''; schedule(); });
  (function prepStart() { if (window.__tosApp && window.__tosApp.state && window.__tosApp.state.data) { setTimeout(function () { try { prepSkips(); } catch (e) {} }, 4000); setInterval(function () { try { prepSkips(); } catch (e) {} }, 30 * 60000); } else setTimeout(prepStart, 500); })();
  window.addEventListener('resize', function () { schedule(); });
  setInterval(function () { if (document.visibilityState === 'visible') { render(); renderNav(); } }, 20000);
  var calTries = 0;
  (function calStart() {
    var c = window.__tosCloud;
    if (c && c.signedIn()) { fetchCal(); pullX(); pushRefresh(); fetchRates(); return; }
    if (calTries++ < 30) setTimeout(calStart, 2000); else { calErr = CAL ? '' : 'signin'; render(true); }
  })();
  setInterval(function () { if (document.visibilityState === 'visible') fetchCal(); }, 15 * 60 * 1000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { fetchCal(); pullX(); render(); } });
  window.TradeOSDash = { refresh: function () { render(true); }, reloadNews: function () { return fetchCal(true); }, go: go, mode: function () { return state.mode; }, key: function () { return detectKey(); }, isPhone: isPhone, avatarBtn: avatarBtn };
  schedule();
})();
