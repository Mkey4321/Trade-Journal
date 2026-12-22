/* Trade OS – Insights add-on
   Challenge tracker (on the Overview) and Recaps: weekly recap, month & year wrapped,
   discipline streak and a weekday × session heatmap.
   Reads the journal the app saves on this device and uses the app's own maths
   (TradeOS.en / TradeOS.stats), so every number matches the rest of the app. */
(function () {
  'use strict';
  var KEY = 'tradeos-v1';
  var CLR = { bg: '#000000', card: '#13121A', card2: '#17161F', line: '#25232F', line2: '#2E2C3A', ink: '#F4F3FA', mu: '#938FA8', dim: '#5F5B72', g: '#34D399', r: '#F2687F', a: '#7C5CFF', am: '#F6C26B' };
  var FONT = '-apple-system,BlinkMacSystemFont,system-ui,Segoe UI,Roboto,Helvetica Neue,Arial,sans-serif';
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var MON3 = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  /* ---------- helpers ---------- */
  function T() { return window.TradeOS; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(n, d) { return Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function usd(n, sign, d) { d = d == null ? 0 : d; return (n < 0 ? '−' : sign ? '+' : '') + '$' + num(n, d); }
  function rr(n, d) { d = d == null ? 1 : d; return (n < 0 ? '−' : '+') + Math.abs(n).toFixed(d) + 'R'; }
  function pct(n) { return Math.round(n * 100) + '%'; }
  function col(n) { return n > 0 ? CLR.g : n < 0 ? CLR.r : CLR.mu; }
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function weekStart(d) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); var wd = (x.getDay() + 6) % 7; x.setDate(x.getDate() - wd); return x; }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function shortDate(d) { return MON3[d.getMonth()] + ' ' + d.getDate(); }
  function dayIdx(d) { return (d.getDay() + 6) % 7; }
  var onPlan = function (x) { return x.sys && !x.broken && x.motiveOk !== false && x.mindOk !== false; };

  var cache = { raw: null, d: null };
  function load() {
    var raw = null; try { raw = localStorage.getItem(KEY); } catch (e) {}
    if (!raw) return null;
    if (raw === cache.raw) return cache.d;
    try { var d = JSON.parse(raw); cache = { raw: raw, d: d }; return d; } catch (e) { return null; }
  }
  function enriched(d) {
    var t = T(); if (!t || !d) return [];
    return (d.trades || []).map(function (x) { return t.en(x); }).sort(function (a, b) { return a.bt - b.bt; }); // by closing date
  }
  function statsOf(list) { return T().stats(list); }
  function activeAccount(d) {
    var S = d.settings || {}; return (S.accounts || []).find(function (a) { return a.id === S.activeAccount; }) || null;
  }

  /* ---------- styles ---------- */
  var css = '' +
    '.ti-row{margin:0;display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:16px}' +
    '@media (max-width:900px){.ti-row{grid-template-columns:minmax(0,1fr)}}' +
    '.ti-card{background:' + CLR.card + ';border:1px solid ' + CLR.line + ';border-radius:16px;padding:18px 20px;color:' + CLR.ink + ';font-family:' + FONT + ';font-variant-numeric:tabular-nums;min-width:0}' +
    '.ti-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}' +
    '.ti-h b{font-size:15px;font-weight:600;letter-spacing:-.01em}.ti-h span{font-size:12px;color:' + CLR.mu + '}' +
    '.ti-tag{font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:' + CLR.mu + '}' +
    '.ti-grid4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px}' +
    '@media (max-width:640px){.ti-grid4{grid-template-columns:repeat(2,minmax(0,1fr));gap:16px 14px}}' +
    '.ti-k{font-size:12px;color:' + CLR.mu + ';margin-bottom:6px}.ti-v{font-size:24px;font-weight:700;letter-spacing:-.02em;line-height:1.1}.ti-v small{font-size:13px;font-weight:500;color:' + CLR.mu + ';margin-left:4px;letter-spacing:0}' +
    '.ti-s{font-size:12px;color:' + CLR.dim + ';margin-top:6px;line-height:1.35}' +
    '.ti-bar{height:4px;border-radius:4px;background:' + CLR.line + ';margin-top:10px;overflow:hidden}.ti-bar i{display:block;height:100%;border-radius:4px}' +
    '.ti-rc{display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;text-align:left;width:100%;transition:border-color .15s}.ti-rc:hover{border-color:' + CLR.line2 + '}' +
    '.ti-rc .ti-v{font-size:26px}.ti-go{display:flex;align-items:center;justify-content:space-between;margin-top:14px;font-size:13px;font-weight:600;color:#A08CFF}' +
    '.ti-pill{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;padding:3px 8px;border-radius:99px;background:rgba(124,92,255,.14);color:#C2B6FF}' +
    /* overlay */
    '#ti-ov{position:fixed;inset:0;z-index:2147482000;background:rgba(0,0,0,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;justify-content:center;align-items:stretch;padding:24px}' +
    '#ti-ov .ti-pane{width:100%;max-width:1100px;background:' + CLR.bg + ';border:1px solid ' + CLR.line + ';border-radius:22px;display:flex;flex-direction:column;overflow:hidden;color:' + CLR.ink + ';font-family:' + FONT + ';font-variant-numeric:tabular-nums}' +
    '@media (max-width:700px){#ti-ov{padding:0}#ti-ov .ti-pane{border-radius:0;border:0;padding-top:env(safe-area-inset-top,0px)}}' +
    '.ti-top{display:flex;align-items:center;gap:12px;padding:16px 20px;border-bottom:1px solid ' + CLR.line + '}' +
    '.ti-top h2{margin:0;font-size:17px;font-weight:700;letter-spacing:-.01em;flex:1}' +
    '.ti-x{width:34px;height:34px;border-radius:50%;border:0;background:' + CLR.card2 + ';color:' + CLR.ink + ';font-size:18px;cursor:pointer;display:flex;align-items:center;justify-content:center}' +
    '.ti-tabs{display:flex;gap:4px;padding:12px 20px 0;overflow-x:auto}' +
    '.ti-tab{border:0;background:transparent;color:' + CLR.mu + ';font:600 14px ' + FONT + ';padding:8px 14px;border-radius:99px;cursor:pointer;white-space:nowrap}' +
    '.ti-tab[aria-selected=true]{background:' + CLR.card2 + ';color:' + CLR.ink + '}' +
    '.ti-body{flex:1;overflow-y:auto;padding:16px 20px 32px;-webkit-overflow-scrolling:touch}' +
    '.ti-nav{display:flex;align-items:center;gap:10px;margin:4px 0 16px}' +
    '.ti-nav b{font-size:20px;font-weight:700;letter-spacing:-.02em;flex:1}' +
    '.ti-nb{width:34px;height:34px;border-radius:10px;border:1px solid ' + CLR.line + ';background:' + CLR.card + ';color:' + CLR.ink + ';font-size:16px;cursor:pointer}.ti-nb:disabled{opacity:.3;cursor:default}' +
    '.ti-scope{display:flex;gap:4px;background:' + CLR.card + ';border:1px solid ' + CLR.line + ';border-radius:99px;padding:3px}' +
    '.ti-scope button{border:0;background:transparent;color:' + CLR.mu + ';font:600 12px ' + FONT + ';padding:6px 11px;border-radius:99px;cursor:pointer}' +
    '.ti-scope button[aria-pressed=true]{background:' + CLR.line2 + ';color:' + CLR.ink + '}' +
    '.ti-kpis{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px;margin-bottom:12px}' +
    '@media (max-width:700px){.ti-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.ti-kpis>:first-child{grid-column:1/-1}}' +
    '.ti-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}' +
    '@media (max-width:700px){.ti-cards{grid-template-columns:minmax(0,1fr)}}' +
    '.ti-wide{grid-column:1/-1}' +
    '.ti-big{font-size:40px;font-weight:800;letter-spacing:-.03em;line-height:1}' +
    '.ti-hero{background:linear-gradient(135deg,#24195A 0%,#13121A 70%);border-color:#3A2C82}' +
    '.ti-tr{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;border-top:1px solid ' + CLR.line + ';font-size:14px}.ti-tr:first-child{border-top:0}' +
    '.ti-tr span{color:' + CLR.mu + '}.ti-tr b{font-weight:600}' +
    '.ti-empty{padding:40px 10px;text-align:center;color:' + CLR.mu + ';font-size:14px}' +
    '.ti-dots{display:flex;flex-wrap:wrap;gap:5px;margin-top:12px}.ti-dots i{width:14px;height:14px;border-radius:4px}' +
    '.ti-hm{display:grid;gap:4px;margin-top:6px}.ti-hm div{border-radius:8px;min-height:46px;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:12px;line-height:1.25;text-align:center}' +
    '.ti-hm .lab{min-height:0;color:' + CLR.mu + ';font-size:11px;font-weight:600;background:none!important}' +
    '.ti-focus{background:' + CLR.card2 + ';border-radius:12px;padding:12px 14px;font-size:14px;line-height:1.45;margin-top:8px}' +
    '.ti-focus small{display:block;font-size:11px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:' + CLR.mu + ';margin-bottom:4px}' +
    '.ti-les{font-size:14px;line-height:1.45;padding:10px 0;border-top:1px solid ' + CLR.line + '}.ti-les:first-child{border-top:0}.ti-les small{display:block;color:' + CLR.mu + ';font-size:12px;margin-bottom:2px}';
  function ensureCss() {
    if (document.getElementById('ti-style')) return;
    var st = document.createElement('style'); st.id = 'ti-style'; st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- challenge tracker ---------- */
  function challenge(d) {
    var a = activeAccount(d); if (!a) return null;
    var all = enriched(d).filter(function (t) { return t.acct === a.id; });
    var closed = all.filter(function (t) { return t.r != null; });
    var start = +a.start || 0, bal = start;
    closed.forEach(function (t) { bal += t.pnl; });
    var today = ymd(new Date());
    var todayPnl = closed.filter(function (t) { return String(t.bd).slice(0, 10) === today; }).reduce(function (s, t) { return s + t.pnl; }, 0);
    var riskPct = +((d.settings || {}).riskPct) || 1;
    var risk = Math.max(1, Math.round(bal * riskPct / 100));
    var ddLeft = +a.maxDD ? Math.max(0, +a.maxDD - (start - bal)) : 0; // fixed limit below the starting balance, profit adds room
    var dayLeft = Math.max(0, (+a.dailyLoss || 0) - Math.max(0, -todayPnl));
    var profit = bal - start, target = +a.target || 0, toGo = Math.max(0, target - profit);
    var wins = closed.filter(function (t) { return t.pnl > 0; });
    var avgWin = wins.length ? wins.reduce(function (s, t) { return s + t.pnl; }, 0) / wins.length : risk * 2;
    var days = {}; all.forEach(function (t) { days[String(t.date).slice(0, 10)] = 1; });
    return {
      a: a, bal: bal, profit: profit, target: target, toGo: toGo, prog: target ? Math.min(1, Math.max(0, profit / target)) : 0,
      risk: risk, riskPct: riskPct, ddLeft: ddLeft, lossesLeft: Math.floor(ddLeft / risk), dayLeft: dayLeft, lossesToday: Math.floor(dayLeft / risk),
      winsNeeded: toGo > 0 ? Math.ceil(toGo / Math.max(1, avgWin)) : 0, avgWin: avgWin, avgFromData: wins.length > 0,
      tradingDays: Object.keys(days).length, since: a.opened ? new Date(a.opened) : null, maxDD: +a.maxDD || 0
    };
  }
  function challengeCard(c) {
    var safe = c.lossesLeft >= 5 ? CLR.g : c.lossesLeft >= 3 ? CLR.am : CLR.r;
    var reached = c.target && c.toGo <= 0;
    return '<div class="ti-card">' +
      '<div class="ti-h"><b>Challenge tracker</b><span>' + esc(c.a.name) + (c.a.type ? ' · ' + esc(c.a.type) : '') + '</span></div>' +
      '<div class="ti-grid4">' +
        '<div><div class="ti-k">Profit target</div>' +
          (reached ? '<div class="ti-v" style="color:' + CLR.g + '">Reached</div>' : '<div class="ti-v">' + usd(c.toGo) + '<small>to go</small></div>') +
          '<div class="ti-bar"><i style="width:' + Math.round(c.prog * 100) + '%;background:' + CLR.a + '"></i></div>' +
          '<div class="ti-s">' + usd(c.profit, true) + ' of ' + usd(c.target) + ' · ' + Math.round(c.prog * 100) + '%</div></div>' +
        '<div><div class="ti-k">Losses you can afford</div><div class="ti-v" style="color:' + safe + '">' + c.lossesLeft + '<small>in a row</small></div>' +
          '<div class="ti-s">at ' + c.riskPct + '% risk (' + usd(c.risk) + ') before max drawdown · ' + c.lossesToday + ' today</div></div>' +
        '<div><div class="ti-k">To reach target</div><div class="ti-v">' + (reached ? '0' : '≈ ' + c.winsNeeded) + '<small>wins</small></div>' +
          '<div class="ti-s">at ' + (c.avgFromData ? 'your average win' : 'a 2R win') + ' of ' + usd(c.avgWin) + '</div></div>' +
        '<div><div class="ti-k">Trading days</div><div class="ti-v">' + c.tradingDays + '<small>days</small></div>' +
          '<div class="ti-s">' + (c.since ? 'since ' + shortDate(c.since) : 'with a trade logged') + '</div></div>' +
      '</div></div>';
  }

  /* ---------- weekly numbers ---------- */
  function scopeTrades(d, scope) {
    var a = activeAccount(d), all = enriched(d);
    return scope === 'acct' && a ? all.filter(function (t) { return t.acct === a.id; }) : all;
  }
  function weekData(list, ws) {
    var we = addDays(ws, 7);
    var wt = list.filter(function (t) { return t.r != null && t.bt >= ws && t.bt < we; });
    return { ws: ws, we: we, trades: wt, st: statsOf(wt), plan: wt.length ? wt.filter(onPlan).length / wt.length : null };
  }
  function recapCard(d) {
    var list = scopeTrades(d, 'acct');
    var now = new Date(), ws = weekStart(now);
    var cur = weekData(list, ws), use = cur;
    // early in the week: show last week's recap
    if (!cur.trades.length || dayIdx(now) <= 0) { var prev = weekData(list, addDays(ws, -7)); if (prev.trades.length) use = prev; }
    var lbl = use.ws.getTime() === ws.getTime() ? 'This week' : 'Last week';
    return '<button type="button" class="ti-card ti-rc" data-ti-open="week" data-ti-off="' + (use === cur ? 0 : -1) + '">' +
      '<div><div class="ti-h"><b>Recaps</b><span class="ti-pill">Week · Month · Year</span></div>' +
      '<div class="ti-k">' + lbl + ' · ' + shortDate(use.ws) + ' – ' + shortDate(addDays(use.we, -1)) + '</div>' +
      (use.trades.length ? '<div class="ti-v" style="color:' + col(use.st.tot) + '">' + rr(use.st.tot) + '<small>' + use.trades.length + ' trade' + (use.trades.length === 1 ? '' : 's') + (use.plan != null ? ' · ' + pct(use.plan) + ' on plan' : '') + '</small></div>'
        : '<div class="ti-v" style="color:' + CLR.mu + '">No trades yet</div>') +
      '</div><div class="ti-go"><span>Open recaps</span><span>→</span></div></button>';
  }

  /* ---------- mount on the Overview ---------- */
  function findText(txt) {
    var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { if (n.nodeValue.trim() === txt) return n.parentElement; }
    return null;
  }
  var mountT = 0, lastHtml = '';
  function mount() {
    if (!T() || !document.body) return;
    var d = load(); if (!d) return;
    var g = findText('Account guard'), e = findText('Equity curve');
    var row = document.getElementById('ti-row');
    if (!g || !e) { if (row) row.remove(); return; }
    var ag = [], x = g; while (x) { ag.push(x); x = x.parentElement; }
    var common = null; x = e; while (x) { if (ag.indexOf(x) >= 0) { common = x; break; } x = x.parentElement; }
    if (!common) return;
    var guardCard = ag[ag.indexOf(common) - 1]; if (!guardCard) return;
    var c = challenge(d);
    var html = (c ? challengeCard(c) : '') + recapCard(d);
    ensureCss();
    if (!row || !row.isConnected) {
      if (row) row.remove();
      row = document.createElement('div'); row.id = 'ti-row'; row.className = 'ti-row';
      row.addEventListener('click', function (ev) { var b = ev.target.closest('[data-ti-open]'); if (b) openRecap(b.getAttribute('data-ti-open'), +b.getAttribute('data-ti-off') || 0); });
    }
    // our row sits just above the app's card grid (outside it, so the app's own layout is untouched)
    var host = common.parentElement; if (!host) return;
    if (row.parentElement !== host || (row.compareDocumentPosition(common) & Node.DOCUMENT_POSITION_PRECEDING)) host.insertBefore(row, common);
    if (html !== lastHtml || !row.innerHTML) { row.innerHTML = html; lastHtml = html; }
    row.style.gridTemplateColumns = c ? '' : 'minmax(0,1fr)';
  }
  // throttle (not debounce): the app animates numbers, so mutations can keep coming for a while
  function schedule() { if (mountT) return; mountT = setTimeout(function () { mountT = 0; try { mount(); } catch (e) { console.warn('[Trade OS insights]', e); } }, 120); }
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) { var t = muts[i].target; if (!(t.closest && t.closest('#ti-row,#ti-ov,[data-td]'))) { schedule(); return; } }
  }).observe(document, { childList: true, subtree: true, characterData: true }); // the bundler swaps the <html> element, so watch the document itself
  window.addEventListener('tradeos:data', function () { lastHtml = ''; schedule(); if (OV.el) renderOv(); });
  window.addEventListener('resize', schedule);

  /* ---------- recap overlay ---------- */
  var OV = { el: null, tab: 'week', off: 0, mOff: 0, yOff: 0, scope: 'acct' };
  function openRecap(tab, off) {
    ensureCss();
    OV.tab = tab || 'week'; OV.off = off || 0;
    var d = load(); OV.scope = d && activeAccount(d) ? OV.scope : 'all';
    if (!OV.el) {
      OV.el = document.createElement('div'); OV.el.id = 'ti-ov'; OV.el.setAttribute('role', 'dialog'); OV.el.setAttribute('aria-modal', 'true');
      OV.el.addEventListener('click', onOvClick);
      document.body.appendChild(OV.el);
      document.addEventListener('keydown', onKey, true);
      document.documentElement.style.overflow = 'hidden';
    }
    renderOv();
  }
  function closeRecap() {
    if (!OV.el) return; OV.el.remove(); OV.el = null;
    document.removeEventListener('keydown', onKey, true); document.documentElement.style.overflow = '';
  }
  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); closeRecap(); } }
  function onOvClick(e) {
    if (e.target === OV.el) return closeRecap();
    var b = e.target.closest('button'); if (!b) return;
    var a = b.getAttribute('data-a'), v = b.getAttribute('data-v');
    if (a === 'close') return closeRecap();
    if (a === 'tab') { OV.tab = v; }
    else if (a === 'scope') { OV.scope = v; }
    else if (a === 'prev') { if (OV.tab === 'week') OV.off--; else if (OV.tab === 'month') OV.mOff--; else OV.yOff--; }
    else if (a === 'next') { if (OV.tab === 'week') OV.off = Math.min(0, OV.off + 1); else if (OV.tab === 'month') OV.mOff = Math.min(0, OV.mOff + 1); else OV.yOff = Math.min(0, OV.yOff + 1); }
    else return;
    renderOv();
    var body = OV.el && OV.el.querySelector('.ti-body'); if (body && a !== 'scope') body.scrollTop = 0;
  }
  function renderOv() {
    var d = load(); if (!d || !OV.el) return;
    var acct = activeAccount(d);
    var list = scopeTrades(d, OV.scope);
    var body = OV.tab === 'week' ? vWeek(d, list) : OV.tab === 'month' ? vPeriod(list, 'month') : OV.tab === 'year' ? vPeriod(list, 'year') : vDisc(d, list);
    var tabs = [['week', 'Week'], ['month', 'Month'], ['year', 'Year'], ['disc', 'Discipline']];
    var scroll = OV.el.querySelector('.ti-body'); var st = scroll ? scroll.scrollTop : 0;
    OV.el.innerHTML = '<div class="ti-pane">' +
      '<div class="ti-top"><h2>Recaps</h2>' +
        (acct ? '<div class="ti-scope" role="group" aria-label="Accounts"><button type="button" data-a="scope" data-v="acct" aria-pressed="' + (OV.scope === 'acct') + '">' + esc(acct.name) + '</button><button type="button" data-a="scope" data-v="all" aria-pressed="' + (OV.scope === 'all') + '">All accounts</button></div>' : '') +
        '<button type="button" class="ti-x" data-a="close" aria-label="Close">×</button></div>' +
      '<div class="ti-tabs" role="tablist">' + tabs.map(function (t) { return '<button type="button" class="ti-tab" role="tab" data-a="tab" data-v="' + t[0] + '" aria-selected="' + (OV.tab === t[0]) + '">' + t[1] + '</button>'; }).join('') + '</div>' +
      '<div class="ti-body">' + body + '</div></div>';
    var nb = OV.el.querySelector('.ti-body'); if (nb && st) nb.scrollTop = st;
  }
  function nav(label, canNext) {
    return '<div class="ti-nav"><button type="button" class="ti-nb" data-a="prev" aria-label="Previous">‹</button><b>' + label + '</b><button type="button" class="ti-nb" data-a="next" aria-label="Next"' + (canNext ? '' : ' disabled') + '>›</button></div>';
  }
  function kpi(k, v, color, sub) { return '<div class="ti-card"><div class="ti-k">' + k + '</div><div class="ti-v"' + (color ? ' style="color:' + color + '"' : '') + '>' + v + '</div>' + (sub ? '<div class="ti-s">' + sub + '</div>' : '') + '</div>'; }
  function tradeRow(t, label) {
    if (!t) return '';
    return '<div class="ti-card"><div class="ti-k">' + label + '</div><div class="ti-v" style="color:' + col(t.r) + '">' + rr(t.r, 2) + '<small>' + usd(t.pnl, true) + '</small></div>' +
      '<div class="ti-s">' + esc(t.pair) + ' · ' + (t.dir === 'short' ? 'Short' : 'Long') + (t.setup ? ' · ' + esc(t.setup) : '') + ' · ' + shortDate(t.dt) + '</div></div>';
  }
  function bars(vals, labels) {
    var mx = Math.max.apply(null, vals.map(function (v) { return Math.abs(v); }).concat([0.0001]));
    var W = 100 / vals.length;
    return '<div style="display:flex;align-items:stretch;height:150px;gap:6px;margin-top:6px">' + vals.map(function (v, i) {
      var h = Math.abs(v) / mx * 50;
      return '<div style="flex:1;display:flex;flex-direction:column;align-items:center;min-width:0"><div style="flex:1;width:100%;position:relative">' +
        '<div style="position:absolute;left:0;right:0;top:50%;border-top:1px solid ' + CLR.line + '"></div>' +
        (v ? '<div title="' + rr(v) + '" style="position:absolute;left:18%;right:18%;border-radius:4px;background:' + col(v) + ';' + (v > 0 ? 'bottom:50%;height:' + h + '%' : 'top:50%;height:' + h + '%') + '"></div>' : '') +
        '</div><div style="font-size:11px;color:' + CLR.mu + ';margin-top:6px">' + labels[i] + '</div><div style="font-size:11px;font-weight:600;color:' + (v ? col(v) : CLR.dim) + '">' + (v ? rr(v) : '–') + '</div></div>';
    }).join('') + '</div>';
  }

  function vWeek(d, list) {
    var ws = addDays(weekStart(new Date()), OV.off * 7), w = weekData(list, ws), p = weekData(list, addDays(ws, -7));
    var label = shortDate(w.ws) + ' – ' + shortDate(addDays(w.we, -1)) + ', ' + addDays(w.we, -1).getFullYear();
    var weeks = (d.reviews || {}).weeks || {};
    var focusPrev = (weeks[ymd(addDays(ws, -7))] || {}).focus, focusNow = (weeks[ymd(ws)] || {}).focus;
    var out = nav(label, OV.off < 0);
    if (!w.trades.length) return out + '<div class="ti-card ti-empty">No closed trades this week.' + (focusPrev ? '<div class="ti-focus" style="text-align:left;margin-top:16px"><small>Focus for this week</small>' + esc(focusPrev) + '</div>' : '') + '</div>';
    var s = w.st, ps = p.st, dR = s.tot - ps.tot;
    out += '<div class="ti-kpis">' +
      kpi('Net result', rr(s.tot), col(s.tot), usd(s.pnl, true) + (p.trades.length ? ' · ' + (dR >= 0 ? '+' : '−') + Math.abs(dR).toFixed(1) + 'R vs last week' : '')) +
      kpi('Trades', String(s.n), null, s.wins + 'W · ' + s.losses + 'L') +
      kpi('Win rate', pct(s.wr), null, p.trades.length ? 'last week ' + pct(ps.wr) : '') +
      kpi('Profit factor', T().pfText(s.pf), null, 'avg ' + rr(s.exp, 2) + ' / trade') +
      kpi('On plan', w.plan != null ? pct(w.plan) : '–', w.plan == null ? null : w.plan >= 0.8 ? CLR.g : w.plan >= 0.5 ? CLR.am : CLR.r, w.trades.filter(onPlan).length + ' of ' + w.trades.length + ' trades') +
      '</div>';
    var byDay = [0, 0, 0, 0, 0, 0, 0]; w.trades.forEach(function (t) { byDay[dayIdx(t.bt)] += t.r; });
    var show = byDay[5] || byDay[6] ? 7 : 5;
    var best = w.trades.reduce(function (a, b) { return !a || b.r > a.r ? b : a; }, null), worst = w.trades.reduce(function (a, b) { return !a || b.r < a.r ? b : a; }, null);
    var sess = {}; w.trades.forEach(function (t) { var k = t.session || '—'; sess[k] = (sess[k] || 0) + t.r; });
    var sessKeys = Object.keys(sess).sort(function (a, b) { return sess[b] - sess[a]; });
    out += '<div class="ti-cards">' +
      '<div class="ti-card ti-wide"><div class="ti-h"><b>R per day</b><span>closed trades</span></div>' + bars(byDay.slice(0, show), DAYS.slice(0, show)) + '</div>' +
      (w.trades.length === 1 ? tradeRow(best, 'Trade of the week').replace('class="ti-card"', 'class="ti-card ti-wide"')
        : tradeRow(best, best.r > 0 ? 'Best trade' : 'Best result') + tradeRow(worst, worst.r < 0 ? 'Worst trade' : 'Weakest result')) +
      '<div class="ti-card"><div class="ti-h"><b>By session</b></div>' + sessKeys.map(function (k) { return '<div class="ti-tr"><span>' + esc(k) + '</span><b style="color:' + col(sess[k]) + '">' + rr(sess[k]) + '</b></div>'; }).join('') + '</div>' +
      '<div class="ti-card"><div class="ti-h"><b>Your focus</b></div>' +
        '<div class="ti-focus"><small>Focus you set for this week</small>' + (focusPrev ? esc(focusPrev) : '<span style="color:' + CLR.mu + '">None set</span>') + '</div>' +
        '<div class="ti-focus"><small>Focus for next week</small>' + (focusNow ? esc(focusNow) : '<span style="color:' + CLR.mu + '">Set it in Review → Week</span>') + '</div></div>' +
      '</div>';
    return out;
  }

  function streaks(list) {
    var bestWin = 0, cw = 0, bestPlan = 0, cp = 0;
    list.forEach(function (t) { cw = t.r > 0 ? cw + 1 : 0; bestWin = Math.max(bestWin, cw); cp = onPlan(t) ? cp + 1 : 0; bestPlan = Math.max(bestPlan, cp); });
    return { win: bestWin, plan: bestPlan, curPlan: cp };
  }
  function vPeriod(list, kind) {
    var now = new Date(), from, to, label, canNext;
    if (kind === 'month') { from = new Date(now.getFullYear(), now.getMonth() + OV.mOff, 1); to = new Date(from.getFullYear(), from.getMonth() + 1, 1); label = MONTHS[from.getMonth()] + ' ' + from.getFullYear(); canNext = OV.mOff < 0; }
    else { from = new Date(now.getFullYear() + OV.yOff, 0, 1); to = new Date(from.getFullYear() + 1, 0, 1); label = String(from.getFullYear()); canNext = OV.yOff < 0; }
    var pt = list.filter(function (t) { return t.r != null && t.bt >= from && t.bt < to; });
    var out = nav(label, canNext);
    if (!pt.length) return out + '<div class="ti-card ti-empty">No closed trades in ' + label + '.</div>';
    var s = statsOf(pt), on = pt.filter(onPlan), off = pt.filter(function (t) { return !onPlan(t); });
    var sOn = statsOf(on), sOff = statsOf(off), stk = streaks(pt);
    // best sub-period
    var sub = {}, subLabel = kind === 'month' ? 'Best week' : 'Best month';
    pt.forEach(function (t) { var k = kind === 'month' ? ymd(weekStart(t.bt)) : t.bt.getMonth(); sub[k] = (sub[k] || 0) + t.r; });
    var bestKey = Object.keys(sub).sort(function (a, b) { return sub[b] - sub[a]; })[0];
    var bestLbl = kind === 'month' ? 'Week of ' + shortDate(new Date(bestKey + 'T00:00')) : MONTHS[+bestKey];
    var best = pt.reduce(function (a, b) { return !a || b.r > a.r ? b : a; }, null);
    function group(key) { var g = {}; pt.forEach(function (t) { var k = key(t) || '—'; (g[k] = g[k] || []).push(t); }); return Object.keys(g).map(function (k) { var st = statsOf(g[k]); return { k: k, n: g[k].length, r: st.tot, wr: st.wr }; }); }
    var pairs = group(function (t) { return t.pair; }), most = pairs.slice().sort(function (a, b) { return b.n - a.n || b.r - a.r; })[0], bestPair = pairs.slice().sort(function (a, b) { return b.r - a.r; })[0];
    var sessions = group(function (t) { return t.session; }).sort(function (a, b) { return b.r - a.r; });
    var wdays = group(function (t) { return DAYS[dayIdx(t.dt)]; }).sort(function (a, b) { return b.r - a.r; });
    var lessons = pt.filter(function (t) { return t.lesson && String(t.lesson).trim(); }).slice(-3).reverse();
    var cost = sOff.tot;
    var out2 = '<div class="ti-cards">' +
      '<div class="ti-card ti-wide ti-hero"><div class="ti-tag">Your ' + (kind === 'month' ? MONTHS[from.getMonth()] : from.getFullYear()) + '</div>' +
        '<div class="ti-big" style="margin-top:10px;color:' + col(s.tot) + '">' + rr(s.tot) + '</div>' +
        '<div class="ti-s" style="font-size:14px;color:' + CLR.mu + '">' + usd(s.pnl, true) + ' · ' + s.n + ' trades · ' + pct(s.wr) + ' win rate · PF ' + T().pfText(s.pf) + '</div></div>';
    if (kind === 'year') {
      var mv = []; for (var m = 0; m < 12; m++) mv.push(sub[m] || 0);
      out2 += '<div class="ti-card ti-wide"><div class="ti-h"><b>R per month</b></div>' + bars(mv, MON3.map(function (x) { return x.slice(0, 1); })) + '</div>';
    }
    out2 += kpi(subLabel, rr(sub[bestKey]), col(sub[bestKey]), bestLbl) +
      tradeRow(best, 'Best trade') +
      kpi('Most traded pair', esc(most.k), null, most.n + ' trades · ' + rr(most.r) + (bestPair && bestPair.k !== most.k ? ' · best: ' + esc(bestPair.k) + ' ' + rr(bestPair.r) : '')) +
      kpi('Best session & day', esc(sessions[0].k) + ' · ' + esc(wdays[0].k), null, rr(sessions[0].r) + ' in ' + esc(sessions[0].k) + ' · ' + rr(wdays[0].r) + ' on ' + esc(wdays[0].k)) +
      '<div class="ti-card"><div class="ti-k">Following your plan</div>' +
        (off.length ? '<div class="ti-v" style="color:' + col(cost) + '">' + rr(cost) + '<small>off-plan</small></div><div class="ti-s">' + off.length + ' off-plan trade' + (off.length === 1 ? '' : 's') + ' (' + usd(sOff.pnl, true) + ') · on plan: ' + rr(sOn.tot) + ' in ' + on.length + '</div>'
          : '<div class="ti-v" style="color:' + CLR.g + '">100%<small>on plan</small></div><div class="ti-s">Every trade followed your plan</div>') + '</div>' +
      kpi('Streaks', stk.win + '<small>wins in a row</small>', null, 'Longest on-plan streak: ' + stk.plan + ' trades') +
      (lessons.length ? '<div class="ti-card ti-wide"><div class="ti-h"><b>Your lessons</b></div>' + lessons.map(function (t) { return '<div class="ti-les"><small>' + esc(t.pair) + ' · ' + shortDate(t.dt) + '</small>' + esc(t.lesson) + '</div>'; }).join('') + '</div>' : '') +
      '</div>';
    return out + out2;
  }

  function vDisc(d, list) {
    var closed = list.filter(function (t) { return t.r != null; });
    if (!closed.length) return '<div class="ti-card ti-empty">No closed trades yet.</div>';
    var stk = streaks(closed), last = closed.slice(-30);
    var next = [5, 10, 15, 20, 30, 50, 75, 100].find(function (m) { return m > stk.curPlan; }) || stk.curPlan + 25;
    var out = '<div class="ti-cards">' +
      '<div class="ti-card ti-hero"><div class="ti-tag">On-plan streak</div><div class="ti-big" style="margin-top:10px">' + stk.curPlan + '<span style="font-size:18px;font-weight:600;color:' + CLR.mu + ';margin-left:8px">trades</span></div>' +
        '<div class="ti-s" style="font-size:13px">Best ever: ' + stk.plan + ' · next milestone: ' + next + '</div>' +
        '<div class="ti-bar"><i style="width:' + Math.round(stk.curPlan / next * 100) + '%;background:' + CLR.g + '"></i></div></div>' +
      '<div class="ti-card"><div class="ti-h"><b>Last ' + last.length + ' trades</b><span>oldest → newest</span></div>' +
        '<div class="ti-dots">' + last.map(function (t) { return '<i title="' + esc(t.pair) + ' ' + shortDate(t.dt) + (onPlan(t) ? ' · on plan' : ' · off plan') + '" style="background:' + (onPlan(t) ? CLR.g : CLR.r) + ';opacity:' + (t.r > 0 ? 1 : 0.55) + '"></i>'; }).join('') + '</div>' +
        '<div class="ti-s" style="margin-top:12px">Green = on plan, red = off plan. Faded = losing trade.</div></div>';
    // heatmap weekday × session
    var sessions = ((d.settings || {}).sessions || []).slice();
    closed.forEach(function (t) { if (t.session && sessions.indexOf(t.session) < 0) sessions.push(t.session); });
    if (!sessions.length) sessions = ['—'];
    var useDays = closed.some(function (t) { return dayIdx(t.dt) > 4; }) ? 7 : 5;
    var cell = {}, mx = 0.0001;
    closed.forEach(function (t) { var k = dayIdx(t.dt) + '|' + (t.session || '—'); var c = cell[k] || (cell[k] = { r: 0, n: 0, w: 0 }); c.r += t.r; c.n++; if (t.r > 0) c.w++; });
    Object.keys(cell).forEach(function (k) { mx = Math.max(mx, Math.abs(cell[k].r)); });
    var grid = '<div class="ti-hm" style="grid-template-columns:44px repeat(' + sessions.length + ',minmax(0,1fr))"><div class="lab"></div>' + sessions.map(function (s) { return '<div class="lab">' + esc(s) + '</div>'; }).join('');
    for (var i = 0; i < useDays; i++) {
      grid += '<div class="lab">' + DAYS[i] + '</div>';
      sessions.forEach(function (s) {
        var c = cell[i + '|' + s];
        if (!c) { grid += '<div style="background:' + CLR.card2 + ';color:' + CLR.dim + '">–</div>'; return; }
        var a = 0.15 + 0.6 * Math.abs(c.r) / mx, rgb = c.r >= 0 ? '34,197,94' : '239,68,68';
        grid += '<div title="' + c.n + ' trades · ' + Math.round(c.w / c.n * 100) + '% win rate" style="background:rgba(' + rgb + ',' + a.toFixed(2) + ');color:' + CLR.ink + '"><b style="font-weight:700">' + rr(c.r) + '</b><span style="opacity:.75">' + c.n + ' · ' + Math.round(c.w / c.n * 100) + '%</span></div>';
      });
    }
    grid += '</div>';
    var bestCell = Object.keys(cell).sort(function (a, b) { return cell[b].r - cell[a].r; })[0], worstCell = Object.keys(cell).sort(function (a, b) { return cell[a].r - cell[b].r; })[0];
    function cl(k) { var p = k.split('|'); return DAYS[+p[0]] + ' · ' + p[1]; }
    out += '<div class="ti-card ti-wide"><div class="ti-h"><b>When you trade best</b><span>total R · trades · win rate</span></div>' + grid +
      '<div class="ti-s" style="margin-top:12px;font-size:13px">Best: <b style="color:' + CLR.g + '">' + esc(cl(bestCell)) + ' ' + rr(cell[bestCell].r) + '</b>' +
      (cell[worstCell].r < 0 ? ' · Weakest: <b style="color:' + CLR.r + '">' + esc(cl(worstCell)) + ' ' + rr(cell[worstCell].r) + '</b>' : '') + '</div></div>' +
      '</div>';
    return out;
  }

  window.TradeOSInsights = { open: openRecap, close: closeRecap, refresh: function () { lastHtml = ''; mount(); },
    data: { load: load, enriched: enriched, challenge: challenge, activeAccount: activeAccount, weekStart: weekStart, ymd: ymd, addDays: addDays, onPlan: onPlan } };
  var tries = 0; (function waitApp() { if (T()) { schedule(); return; } if (tries++ < 400) setTimeout(waitApp, 50); })();
})();
