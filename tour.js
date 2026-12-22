/* Trade OS – Guide (explain mode)
   Highlights one card at a time and explains in a short box what each number means.
   Starts by itself the first time you open a page (can be turned off), and any time with the "?" button. */
(function () {
  'use strict';
  var FONT = '-apple-system,BlinkMacSystemFont,system-ui,Segoe UI,Roboto,Helvetica Neue,Arial,sans-serif';
  var SEENK = 'tradeos-tour-seen', AUTOK = 'tradeos-tour-auto';
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { Storage.prototype.setItem.call(localStorage, k, v); } catch (e) {} }
  function seen() { try { return JSON.parse(lsGet(SEENK) || '{}'); } catch (e) { return {}; } }
  function markSeen(p) { var s = seen(); s[p] = 1; lsSet(SEENK, JSON.stringify(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* ---------- finding things on the page ---------- */
  function vis(el) { return el && el.getClientRects().length > 0; }
  function q(sel) { var e = document.querySelector(sel); return vis(e) ? e : null; }
  function cardOf(el) {
    var main = document.querySelector('main') || document.body;
    for (var x = el; x && x !== main && x !== document.body; x = x.parentElement) {
      var cs = getComputedStyle(x);
      if (parseFloat(cs.borderTopLeftRadius) >= 12 && cs.borderTopWidth !== '0px' && x.offsetWidth > 120) return x;
    }
    return el;
  }
  function byText(txt, re) { // visible element whose own text matches, outside our add-on
    var w = document.createTreeWalker(document.querySelector('main') || document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) {
      var t = n.nodeValue.trim(); if (!t) continue;
      if ((re ? re.test(t) : t === txt) && vis(n.parentElement) && !n.parentElement.closest('#td-home,#td-pay,#td-side')) return n.parentElement;
    }
    return null;
  }
  function card(txt, re) { var e = byText(txt, re); return e ? cardOf(e) : null; }
  function kpi(i) { return q('#td-home [data-p="kpi"] > :nth-child(' + i + ')'); }

  /* ---------- the guides (German, short) ---------- */
  var TOURS = {
    home: { name: 'Home', steps: [
      [function () { return q('#td-home .td-tick'); }, 'Live-Laufband', 'Zeigt live, welche Forex-Session offen ist und wann sie schliesst, die nächsten <b>roten Ordner</b> deiner Währungen mit Countdown und dein Heute, die Woche und den Challenge-Stand. Es läuft ohne Unterbruch durch.'],
      [function () { return q('#td-home [data-p="things"]'); }, 'Dinge für heute', 'Die App sucht die wichtigsten Punkte für heute automatisch: News deiner Paare, Tageslimit, offene Trades, Weekly Prep, Week Review, Skips ohne Resultat und was bis zum Ziel fehlt. Antippen bringt dich direkt hin.'],
      [function () { return kpi(1); }, 'Balance', 'Kontostand des aktiven Kontos: Startkapital plus alle geschlossenen Trades. Das Badge zeigt die Veränderung in % seit dem Start, die Mini-Kurve die letzten 30 Trades.'],
      [function () { return kpi(2); }, 'Profit target', 'So viel Gewinn fehlt dir noch bis zum Challenge-Ziel. Balken und % zeigen, wie weit du bist. <b>≈ 3 wins</b> heisst: so viele Gewinner brauchst du noch, gemessen an deinem durchschnittlichen Gewinn.'],
      [function () { return kpi(3); }, 'This week', 'Summe deiner Trades dieser Woche in <b>R</b>. 1R ist dein Risiko pro Trade, −1R also ein voller Stop-Loss. Das Badge vergleicht mit letzter Woche, die Balken zeigen Mo–Fr.'],
      [function () { return kpi(4); }, 'Open trades', 'Positionen, die noch kein Resultat haben. <b>at risk</b> ist das ungefähre Risiko dieser Trades bei deinem Standard-Risiko.'],
      [function () { return q('#td-home [data-p="chart"]'); }, 'Total P&L', 'Dein Gewinn oder Verlust im gewählten Zeitraum (W/M/Y/All). Darunter: <b>Win rate</b> = Anteil Gewinner, <b>Profit factor</b> = Gewinne ÷ Verluste (über 1 profitabel, über 2 sehr gut), <b>Expectancy</b> = was ein Trade im Schnitt in R bringt.'],
      [function () { return q('#td-home [data-p="today"]'); }, 'Today', 'Der Ring zeigt, wie viel vom <b>Tagesverlust-Limit</b> noch übrig ist: grün = genug, gelb = Vorsicht, rot = fast aufgebraucht. Unten die vier Sessions in deiner Zeit, der weisse Strich ist jetzt.'],
      [function () { return q('#td-news'); }, 'Red folders', 'High-Impact-News, die den Markt stark bewegen. <b>My pairs</b> zeigt nur Währungen, die du handelst. F = Forecast (Erwartung), P = Previous (letzter Wert), A = Actual. Mit <b>Alerts</b> kommt 15 Minuten vorher eine Push-Nachricht.'],
      [function () { return q('#td-home [data-p="prep"]'); }, 'Weekly prep & skips', 'Deine Watchlist mit Bias pro Timeframe (▲ bullish, ▼ bearish, ↔ Range) und Zonen, dazu deine letzten Skips mit Resultat.'],
      [function () { return q('#td-home [data-p="recent"]'); }, 'Recent trades', 'Deine letzten 6 Trades mit Richtung, Setup und Resultat in R und in Dollar. Antippen öffnet die Trade-Liste.'],
      [function () { return q('#td-home [data-p="disc"]'); }, 'Discipline', '<b>On-plan streak</b> = so viele Trades in Folge nach Plan (Checkliste erfüllt, keine Regel gebrochen, Motiv und Mindset ok). Die Kästchen sind die letzten 20 Trades. <b>Off-plan</b> zeigt, was dich Trades ausserhalb des Plans gekostet haben.'],
      [function () { return q('.td-help'); }, 'Hilfe jederzeit', 'Mit diesem <b>?</b> startest du die Erklärung für die Seite, auf der du gerade bist. Jede Seite hat ihre eigene.']
    ] },
    perf: { name: 'Performance', steps: [
      [function () { return card('Challenge tracker'); }, 'Challenge tracker', '<b>Profit target</b> = Rest bis zum Ziel. <b>Losses you can afford</b> = so viele Verluste in Folge (bei deinem Risiko), bevor der Max Drawdown erreicht ist, „9 today“ bis zum Tageslimit. <b>To reach target</b> = nötige Gewinner. <b>Trading days</b> = Tage mit mindestens einem Trade.'],
      [function () { return card('Recaps'); }, 'Recaps', 'Wochen-, Monats- und Jahresrückblick: beste und schlechteste Trades, Sessions, Paare und Disziplin. Öffnen mit einem Klick.'],
      [function () { return card('Total P&L'); }, 'Total P&L', 'Gesamtgewinn des Kontos in Dollar, das Badge in % seit dem Start. „43 closed · 1 open“ = geschlossene und offene Trades.'],
      [function () { return card('Win rate'); }, 'Win rate', 'Anteil Gewinner an allen geschlossenen Trades (25W · 18L = 25 Gewinner, 18 Verlierer). Allein sagt sie wenig: mit gutem Chance-Risiko-Verhältnis bist du auch mit 40 % profitabel.'],
      [function () { return card('Profit factor'); }, 'Profit factor', 'Summe aller Gewinne geteilt durch Summe aller Verluste. Unter 1 = Verlust, ab 1.5 gut, ab 2 sehr gut. Die Kurve zeigt den Wert über die jeweils letzten 15 Trades.'],
      [function () { return card('Expectancy / trade'); }, 'Expectancy', 'Was dir ein Trade im Schnitt bringt, in R (darunter ungefähr in Dollar). Positiv heisst: dein System hat einen Vorteil.'],
      [function () { return card('Discipline score'); }, 'Discipline score', 'Anteil der letzten 20 Trades nach Plan (11/20 = 55 %). Das Badge vergleicht mit den 20 Trades davor, jeder Balken ist ein Trade.'],
      [function () { return card('Account guard'); }, 'Account guard', 'Deine Prop-Firm-Limits live: <b>Daily loss limit</b> = was du heute noch verlieren darfst, <b>Max drawdown</b> = wie viel bis zur festen Grenze unter deinem Startkapital bleibt (so rechnet Eightcap), <b>Profit target</b> = Rest bis zum Ziel.'],
      [function () { return card('Equity curve'); }, 'Equity curve', 'Verlauf deines Kontos im gewählten Zeitraum. Fahre über die Kurve, um einzelne Tage zu sehen.'],
      [function () { return card('Edge by setup'); }, 'Edge by setup', 'Welche Setups Geld bringen: Total R pro Setup, dein bestes Setup und wie viele Trades in Setups mit positiver Erwartung (+EV) waren.']
    ] },
    pay: { name: 'Payouts & history', steps: [
      [function () { return q('[data-tour="pay-paid"]'); }, 'Paid out', 'Summe aller Auszahlungen, die du von Prop-Firmen bekommen hast.'],
      [function () { return q('[data-tour="pay-spent"]'); }, 'Spent', 'Alles, was dich Trading gekostet hat: Challenge-Gebühren, Resets und andere Kosten wie Tools oder Abos.'],
      [function () { return q('[data-tour="pay-net"]'); }, 'Net result', 'Auszahlungen minus Kosten: lohnt sich dein Trading unter dem Strich? <b>ROI</b> = Rendite auf deine Kosten (100 % = das Doppelte zurück).'],
      [function () { return q('[data-tour="pay-rate"]'); }, 'Accounts', 'Anzahl deiner Konten. <b>Pass rate</b> = bestanden ÷ (bestanden + verloren).'],
      [function () { return q('[data-tour="pay-chart"]'); }, 'Net over time', 'Dein Trading als Business: jede Stufe ist eine Auszahlung (hoch) oder eine Ausgabe (runter). Das Ziel ist, dauerhaft über der gestrichelten Null-Linie zu bleiben.'],
      [function () { return q('[data-tour="pay-accts"]'); }, 'Accounts & challenges', 'Alle Konten mit Prop-Firma, Status, Zeitraum, Kosten, Auszahlungen und Netto. Mit ✎ trägst du Firma und Gebühr ein, mit <b>+ Past account</b> frühere Konten, die nicht im Journal sind.'],
      [function () { return q('[data-tour="pay-list"]'); }, 'Payouts & costs', 'Alle Einträge nach Datum. <b>+ Add</b> für eine neue Auszahlung oder Ausgabe, ✕ löscht einen Eintrag.']
    ] },
    trades: { name: 'Trades', steps: [
      [function () { var i = q('main input[placeholder^="Search pair"]'); return i ? i.parentElement : null; }, 'Filter', 'Suche nach Paar, Begründung oder Lektion und filtere nach Wins/Losses/Open, Strategy/Off-plan, Zeitraum, Paar, Session und Setup.'],
      [function () { return byText('', /^\d+ trades · /); }, 'Zusammenfassung', 'Anzahl Trades, Summe in R und Win rate für genau die gefilterten Trades.'],
      [function () { var e = byText('T · M'); return e ? e.parentElement : null; }, 'Spalten', '<b>T</b> = technische Checkliste erfüllt (✓) oder nicht (✕). <b>M</b> = Mindset-Check klar (✓) oder nicht klar (!). <b>Type</b>: Strategy = nach Plan, Off-plan = ausserhalb. <b>R</b> = Resultat in R. Tippe auf einen Trade für alle Details.']
    ] },
    cal: { name: 'Calendar', steps: [
      [function () { return byText('', /^(January|February|March|April|May|June|July|August|September|October|November|December) \d{4}$/); }, 'Monat wählen', 'Mit ‹ › wechselst du den Monat, mit Month/Year die Ansicht.'],
      [function () { return byText('', /^\d+ trades · \d+% WR$/); }, 'Monatssumme', 'Ergebnis des Monats in Dollar und R, Anzahl Trades und Win rate.'],
      [function () { var e = byText('Week'); return e ? cardOf(e) : null; }, 'Kalender', 'Jeder Tag zeigt P&L in Dollar, R und Anzahl Trades. Grün = Gewinn-Tag, rot = Verlust-Tag. Rechts die Summe der Woche.']
    ] },
    ana: { name: 'Analytics', steps: [
      [function () { return card('Performance by'); }, 'Performance by', 'Deine Resultate aufgeteilt nach Paar, Wochentag, Session, Setup, Haltedauer (Holding), Richtung, Konto, Trend, Motiv und Mindset. So siehst du, wo du Geld verdienst und wo du es verlierst.'],
      [function () { return card('Cost of breaking the plan'); }, 'Cost of breaking the plan', 'Trades nach Plan gegenüber Trades mit Regelbruch: was dich das Abweichen vom Plan gekostet hat.'],
      [function () { return card('Emotion vs. result'); }, 'Emotion vs. result', 'Wie deine Emotion vor dem Trade mit dem Resultat zusammenhängt, zum Beispiel ob Trades mit „Anxious“ schlechter laufen.'],
      [function () { return card('R distribution'); }, 'R distribution', 'Verteilung deiner Resultate in R. Ideal: viele kleine Verluste (−1R) und einige grosse Gewinner.'],
      [function () { return card('Captured vs. max R'); }, 'Captured vs. max R', 'Wie viel vom maximal möglichen Move (MFE) du mitgenommen hast. Ein tiefer Wert heisst, dass du oft zu früh aussteigst.']
    ] },
    edge: { name: 'Edge Lab', steps: [
      [function () { return card('Edge by setup'); }, 'Edge by setup', 'Jedes Setup mit <b>R · WR · PF · EXP · N</b> = Total R, Win rate, Profit factor, Expectancy und Anzahl Trades. Hier siehst du, welches Setup wirklich funktioniert.'],
      [function () { return card('Strategy vs. off-plan'); }, 'Strategy vs. off-plan', 'Resultate deiner Trades nach Plan gegenüber denen ausserhalb.'],
      [function () { return card('Mindset clear vs. not clear'); }, 'Mindset', 'Trades mit klarem Mindset-Check gegenüber Trades, bei denen eine Frage nicht ok war.'],
      [function () { return card('With trend vs. counter-trend (CTT)'); }, 'Trend', 'Mit dem Trend gegenüber gegen den Trend (Counter-Trend-Trades).'],
      [function () { return card('Performance by pattern & entry signal'); }, 'Pattern & entry signal', 'Welche Muster und Einstiegssignale die besten Resultate liefern.'],
      [function () { return card('Performance by entry motive'); }, 'Entry motive', 'Resultate nach deinem Grund für den Einstieg: Strategie, FOMO, Angst, Revenge oder Langeweile.']
    ] },
    prep: { name: 'Weekly prep', steps: [
      [function () { return byText('', /^Bias per timeframe/); }, 'Weekly prep', 'Für jedes Paar deiner Watchlist: Bias pro Timeframe antippen (Bullish → Bearish → Range), Zonen notieren und einen Chart-Screenshot hinzufügen. Die Paare erscheinen auch auf Home.']
    ] },
    skip: { name: 'Skip log', steps: [
      [function () { return card('Skip quality'); }, 'Skip quality', 'Bewertet deine ausgelassenen Trades: <b>Dodged</b> = Verlierer vermieden (gut), <b>Missed</b> = Gewinner verpasst, <b>Pending</b> = noch ohne Resultat. Skip quality ist der Anteil guter Skips.'],
      [function () { return card('Log a skipped setup'); }, 'Skip eintragen', 'Wenn du ein Setup bewusst nicht nimmst: Paar, Setup, Grund und Screenshot eintragen. Später markierst du, ob es ein Gewinner oder Verlierer geworden wäre.']
    ] },
    news: { name: 'Red folders', steps: [
      [function () { return q('#td-newspg .td-g3'); }, 'Überblick', 'Der nächste rote Ordner mit Countdown, wie viele diese Woche anstehen (und wie viele davon deine Paare betreffen) und für deine offenen Trades die nächste News pro Währung.'],
      [function () { return q('#td-newspg .td-seg'); }, 'Zeitraum', '<b>This week</b> zeigt die ganze Woche, Vergangenes ist grau. <b>Past</b> zeigt frühere Wochen, die App speichert jede Woche automatisch. <b>Upcoming</b> zeigt nächste Woche, sobald sie am Wochenende veröffentlicht ist.'],
      [function () { return q('#td-newspg .td-curs'); }, 'Währungen', 'Filtere nach einer Währung. <b>Open trades</b> zeigt nur die Währungen deiner offenen Trades, ein grüner Rand markiert Währungen, in denen du gerade drin bist.'],
      [function () { return q('#td-newspg .td-nl'); }, 'Die News', 'F = Forecast, P = Previous, A = Actual. Bist du in einem Trade mit dieser Währung, steht „In trade“ dabei. Die nächste News leuchtet rot. Mit <b>Alerts</b> oben kommt 15 Minuten vorher ein Push.']
    ] },
    calc: { name: 'Risk & lot size', steps: [
      [function () { return q('#td-calc .td-cf'); }, 'Eingaben', 'Konto, Paar, Risiko in % (vorausgefüllt mit deinem Standard), Entry und Stop Loss. Take Profit ist freiwillig.'],
      [function () { return q('#td-calc .td-calcres'); }, 'Lot size', 'Die richtige Lot-Grösse für dein Risiko, abgerundet, damit du nie mehr riskierst. Dazu Stop in Pips, Pip-Wert pro Lot, echtes Risiko mit den gerundeten Lots und die TP-Preise für 1:1, 1:2 und 1:3. Mit dem Knopf unten startest du direkt einen Trade mit diesen Werten.'],
      [function () { var c = q('#td-calc .td-step'); return c ? c.closest('.td-card') : null; }, 'Daily stop rule', 'Nach so vielen Verlusten an einem Tag warnt dich „+ New trade“ und auf Home steht „Daily stop“. Mit − und + änderst du die Zahl, ganz links schaltest du die Regel aus.']
    ] },
    week: { name: 'Week review', steps: [
      [function () { return card('Best decision'); }, 'Week review', 'Am Ende der Woche: deine beste und schlechteste Entscheidung festhalten.'],
      [function () { return card('One focus for next week'); }, 'Ein Fokus', 'Ein einziger Fokus für nächste Woche, zum Beispiel „nur A+-Setups“. Er erscheint in deinem Wochenrückblick.']
    ] }
  };

  /* ---------- styles ---------- */
  var css = '' +
    '#td-tour{position:fixed;inset:0;z-index:2147482500;font-family:' + FONT + '}' +
    '#td-tour .bl{position:absolute;inset:0}' +
    '#td-tour .hole{position:absolute;border-radius:18px;box-shadow:0 0 0 9999px rgba(4,3,9,.74),0 0 0 2px rgba(160,140,255,.9),0 0 30px 4px rgba(124,92,255,.45);transition:all .35s cubic-bezier(.2,.8,.2,1);pointer-events:none}' +
    '#td-tour .tc{position:absolute;text-align:left;width:min(380px,calc(100vw - 24px));box-sizing:border-box;background:linear-gradient(180deg,#1C1834,#110F1F);border:1px solid rgba(170,160,255,.22);border-radius:18px;padding:16px 18px 14px;color:#F4F3FA;box-shadow:0 24px 60px rgba(0,0,0,.55);transition:top .35s cubic-bezier(.2,.8,.2,1),left .35s cubic-bezier(.2,.8,.2,1)}' +
    '#td-tour .tg{font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#A08CFF;display:flex;justify-content:space-between}' +
    '#td-tour h4{margin:6px 0 6px;font-size:17px;font-weight:700;letter-spacing:-.01em}' +
    '#td-tour p{margin:0;font-size:14px;line-height:1.5;color:#D5D2E4}#td-tour p b{color:#F4F3FA}' +
    '#td-tour .dots{display:flex;gap:5px;margin:14px 0 12px;flex-wrap:wrap}#td-tour .dots button{width:7px;height:7px;border-radius:99px;border:0;padding:0;background:rgba(255,255,255,.18);cursor:pointer;transition:width .2s}' +
    '#td-tour .dots button.on{width:20px;background:linear-gradient(90deg,#8B6CFF,#2DD4BF)}' +
    '#td-tour .bt{display:flex;align-items:center;gap:8px}#td-tour .bt span{flex:1}' +
    '#td-tour .bt button{height:36px;border-radius:10px;border:1px solid rgba(170,160,255,.18);background:rgba(255,255,255,.05);color:#F4F3FA;font:600 13px ' + FONT + ';padding:0 14px;cursor:pointer}' +
    '#td-tour .bt .nx{background:linear-gradient(135deg,#8B6CFF,#6A4BF0);border-color:transparent}' +
    '#td-tour .bt .sk{border:0;background:none;color:#938FA8;padding:0 4px}' +
    '#td-tour .off{display:block;margin-top:10px;border:0;background:none;color:#5F5B72;font:500 11px ' + FONT + ';cursor:pointer;padding:0}' +
    '@media (max-width:640px){#td-tour .tc{left:12px!important;right:12px;width:auto;top:auto!important;bottom:calc(env(safe-area-inset-bottom,0px) + 12px)}}' +
    '@media (prefers-reduced-motion:reduce){#td-tour .hole,#td-tour .tc{transition:none}}';
  function ensureCss() { if (!document.getElementById('td-tour-style')) { var s = document.createElement('style'); s.id = 'td-tour-style'; s.textContent = css; document.head.appendChild(s); } }

  /* ---------- engine ---------- */
  var cur = null; // { page, steps, i, el }
  function page() { var D = window.TradeOSDash; return D && D.key ? D.key() : 'home'; }
  function start(p, auto) {
    p = p || page(); var t = TOURS[p]; if (!t) return false;
    var steps = t.steps.map(function (s) { return { find: s[0], title: s[1], text: s[2] }; }).filter(function (s) { try { return !!s.find(); } catch (e) { return false; } });
    if (!steps.length) return false;
    stop(); ensureCss();
    var o = document.createElement('div'); o.id = 'td-tour'; o.setAttribute('data-td', ''); o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Guide');
    o.innerHTML = '<div class="bl"></div><div class="hole"></div><div class="tc" tabindex="-1"></div>';
    o.addEventListener('click', onClick);
    document.body.appendChild(o);
    cur = { page: p, name: t.name, steps: steps, i: 0, o: o, auto: !!auto };
    show(0);
    return true;
  }
  function stop(done) {
    if (!cur) return;
    markSeen(cur.page);
    if (cur.o) cur.o.remove();
    cur = null;
    window.removeEventListener('scroll', place, true);
  }
  function show(i) {
    if (!cur) return;
    cur.i = Math.max(0, Math.min(cur.steps.length - 1, i));
    var s = cur.steps[cur.i], el = null; try { el = s.find(); } catch (e) {}
    cur.el = el;
    var n = cur.steps.length, last = cur.i === n - 1;
    var tc = cur.o.querySelector('.tc');
    tc.innerHTML = '<div class="tg"><span>Guide · ' + esc(cur.name) + '</span><span>' + (cur.i + 1) + ' / ' + n + '</span></div><h4>' + esc(s.title) + '</h4><p>' + s.text + '</p>' +
      '<div class="dots">' + cur.steps.map(function (x, j) { return '<button type="button" data-j="' + j + '" class="' + (j === cur.i ? 'on' : '') + '" aria-label="Step ' + (j + 1) + '"></button>'; }).join('') + '</div>' +
      '<div class="bt"><button type="button" class="sk" data-a="skip">' + (last ? 'Close' : 'Skip') + '</button><span></span>' + (cur.i ? '<button type="button" data-a="back">Back</button>' : '') +
      '<button type="button" class="nx" data-a="next">' + (last ? 'Done' : 'Next') + '</button></div>' +
      (cur.auto && cur.i === 0 ? '<button type="button" class="off" data-a="off">Don’t start guides by themselves (the ? button still works)</button>' : '');
    if (el) {
      var r = el.getBoundingClientRect(), vh = window.innerHeight;
      if (r.top < 80 || r.bottom > vh - (window.innerWidth <= 640 ? 260 : 40)) el.scrollIntoView({ behavior: 'smooth', block: window.innerWidth <= 640 ? 'start' : 'center' });
    }
    window.addEventListener('scroll', place, true);
    setTimeout(place, 10); setTimeout(place, 420);
    setTimeout(function () { var b = tc.querySelector('.nx'); if (b) b.focus({ preventScroll: true }); }, 30);
  }
  function place() {
    if (!cur) return;
    var hole = cur.o.querySelector('.hole'), tc = cur.o.querySelector('.tc'), el = cur.el;
    if (!el || !el.isConnected) { hole.style.cssText = 'left:50%;top:40%;width:0;height:0'; tc.style.left = Math.max(12, (window.innerWidth - tc.offsetWidth) / 2) + 'px'; tc.style.top = '40%'; return; }
    var r = el.getBoundingClientRect(), pad = 6, br = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 12;
    hole.style.left = (r.left - pad) + 'px'; hole.style.top = (r.top - pad) + 'px'; hole.style.width = (r.width + pad * 2) + 'px'; hole.style.height = (r.height + pad * 2) + 'px'; hole.style.borderRadius = (br + pad) + 'px';
    if (window.innerWidth <= 640) return;
    var w = tc.offsetWidth, h = tc.offsetHeight, vw = window.innerWidth, vh = window.innerHeight, top;
    if (r.bottom + 14 + h < vh) top = r.bottom + 14; else if (r.top - 14 - h > 0) top = r.top - 14 - h; else top = Math.max(12, Math.min(vh - h - 12, r.top + 12));
    var left = Math.max(12, Math.min(vw - w - 12, r.left));
    tc.style.top = top + 'px'; tc.style.left = left + 'px';
  }
  function onClick(e) {
    var b = e.target.closest('[data-a],[data-j]'); if (!b) return;
    if (b.hasAttribute('data-j')) return show(+b.getAttribute('data-j'));
    var a = b.getAttribute('data-a');
    if (a === 'next') { if (cur.i >= cur.steps.length - 1) stop(true); else show(cur.i + 1); }
    else if (a === 'back') show(cur.i - 1);
    else if (a === 'skip') stop();
    else if (a === 'off') { lsSet(AUTOK, 'off'); b.textContent = 'Guides start only with the ? button now.'; }
  }
  document.addEventListener('keydown', function (e) {
    if (!cur) return;
    if (e.key === 'Escape') { e.stopPropagation(); stop(); }
    else if (e.key === 'ArrowRight') show(cur.i + 1);
    else if (e.key === 'ArrowLeft') show(cur.i - 1);
  }, true);
  window.addEventListener('resize', function () { place(); });

  /* ---------- the ? button and first-visit guides ---------- */
  function ensureHelp() {
    var D = window.TradeOSDash; if (!D || !D.avatarBtn) return;
    var av = D.avatarBtn(); if (!av || !av.parentElement) return;
    var b = document.getElementById('td-helpbtn');
    if (!b) { b = document.createElement('button'); b.type = 'button'; b.id = 'td-helpbtn'; b.className = 'td-help'; b.setAttribute('data-td', ''); b.setAttribute('aria-label', 'Explain this page'); b.title = 'Explain this page'; b.textContent = '?'; b.addEventListener('click', function () { start(); }); }
    if (b.nextElementSibling !== av) av.parentElement.insertBefore(b, av);
  }
  var lastPage = '', autoT = 0;
  function tick() {
    ensureHelp();
    var p = page();
    if (p !== lastPage) { lastPage = p; clearTimeout(autoT); } // guides start only with the ? button
  }
  var tt = 0;
  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) { var t = muts[i].target; if (!(t.closest && t.closest('#td-tour'))) { if (!tt) tt = setTimeout(function () { tt = 0; tick(); }, 300); return; } }
  }).observe(document, { childList: true, subtree: true });
  document.addEventListener('click', function () { setTimeout(tick, 400); }, true);
  window.TradeOSTour = { start: function (p) { return start(p); }, stop: stop, pages: Object.keys(TOURS), reset: function () { lsSet(SEENK, '{}'); lsSet(AUTOK, 'on'); } };
})();
