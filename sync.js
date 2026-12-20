/* Trade OS cloud sync layer (Supabase).
   The app itself stays untouched: it keeps writing its journal to
   localStorage ('tradeos-v1') and its screenshots to IndexedDB. This layer
   mirrors both to Supabase so the journal is the same on phone and PC:
     - table public.journal: one row per user with the journal JSON
     - storage bucket 'screenshots': <user id>/<image id> */
(function () {
  'use strict';
  var KEY = 'tradeos-v1', DIRTY = 'tradeos-sync-dirty', LINKED = 'tradeos-cloud-linked', DEVK = 'tradeos-device';
  var BUCKET = 'screenshots', TABLE = 'journal';
  var SP = Storage.prototype, oSet = SP.setItem, oGet = SP.getItem, oRem = SP.removeItem;
  function lsGet(k) { try { return oGet.call(window.localStorage, k); } catch (e) { return null; } }
  function lsSet(k, v) { try { oSet.call(window.localStorage, k, v); } catch (e) {} }
  function lsRem(k) { try { oRem.call(window.localStorage, k); } catch (e) {} }
  var dev = lsGet(DEVK); if (!dev) { dev = Math.random().toString(36).slice(2, 10); lsSet(DEVK, dev); }

  var S = { sb: null, user: null, uploaded: {}, pendingDel: {}, rev: null, syncedStr: null,
    pushing: false, again: false, timer: null, latest: null, applying: false, released: false, mode: 'init', retry: 0 };
  window.__tosLabel = 'stored on this device';

  /* ---------- UI: status pill, dialogs ---------- */
  var FONT = "Inter,system-ui,-apple-system,sans-serif";
  var css = '#tos-pill{position:fixed;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 10px);z-index:2147483000;display:flex;align-items:center;gap:8px;padding:7px 12px;border-radius:999px;background:#13121A;border:1px solid #2E2C3A;color:#D5D2E4;font:500 12px/1 ' + FONT + ';box-shadow:0 8px 24px rgba(0,0,0,.45);transition:opacity .25s;pointer-events:none;opacity:0;max-width:calc(100vw - 32px)}' +
    '#tos-pill.on{opacity:1;pointer-events:auto}#tos-pill i{width:7px;height:7px;border-radius:50%;background:#938FA8;flex:none}' +
    '#tos-pill.ok i{background:#34D399}#tos-pill.busy i{background:#7C5CFF;animation:tosP 1s infinite}#tos-pill.warn i{background:#F6C26B}#tos-pill.err i{background:#F2687F}' +
    '#tos-pill button{border:0;border-radius:999px;background:#7C5CFF;color:#fff;font:600 12px ' + FONT + ';padding:5px 10px;cursor:pointer}' +
    '@keyframes tosP{50%{opacity:.35}}@media (prefers-reduced-motion:reduce){#tos-pill.busy i{animation:none}}' +
    '.tos-ov{position:fixed;inset:0;z-index:2147483001;background:rgba(3,6,12,.72);display:flex;align-items:center;justify-content:center;padding:16px}' +
    '.tos-ov>div{width:100%;max-width:380px;background:#13121A;border:1px solid #2E2C3A;border-radius:18px;padding:22px;color:#F4F3FA;font:400 14px/1.5 ' + FONT + ';box-shadow:0 24px 60px rgba(0,0,0,.55)}' +
    '.tos-ov h2{margin:0 0 4px;font:700 18px ' + FONT + ';letter-spacing:-.01em}.tos-ov p{margin:0 0 16px;color:#B3AFC6;font-size:13px}' +
    '.tos-ov label{display:block;font:600 11px ' + FONT + ';letter-spacing:.06em;text-transform:uppercase;color:#938FA8;margin:0 0 6px}' +
    '.tos-ov input{display:block;width:100%;box-sizing:border-box;height:44px;border-radius:12px;background:#000000;border:1px solid #2E2C3A;color:#F4F3FA;padding:0 14px;font:400 15px ' + FONT + ';margin:0 0 14px}' +
    '.tos-ov input:focus{outline:none;border-color:rgba(124,92,255,.7);box-shadow:0 0 0 3px rgba(124,92,255,.15)}' +
    '.tos-ov .b{display:flex;gap:10px}.tos-ov button{flex:1;height:44px;border-radius:12px;font:600 13px ' + FONT + ';cursor:pointer;border:1px solid #2E2C3A;background:#17161F;color:#F4F3FA}' +
    '.tos-ov button.y{border:0;background:#7C5CFF;color:#fff}.tos-ov button.y.d{background:#F2687F}.tos-ov button:disabled{opacity:.55;cursor:default}' +
    '.tos-ov button:focus-visible{outline:2px solid #B7A9FF;outline-offset:2px}.tos-ov .lnk{display:block;width:100%;margin-top:12px;border:0;background:none;color:#B7A9FF;height:auto;font-weight:500}' +
    '.tos-ov .msg{min-height:18px;margin:-4px 0 12px;font-size:12px;color:#F6C26B}.tos-ov .msg.e{color:#F78DA0}.tos-ov .msg.g{color:#6EE7B7}';
  var pill, pillT;
  function ensureUI() {
    if (!document.getElementById('tos-style')) { var st = document.createElement('style'); st.id = 'tos-style'; st.textContent = css; (document.head || document.documentElement).appendChild(st); }
    if (!pill || !document.body || !document.body.contains(pill)) { pill = document.createElement('div'); pill.id = 'tos-pill'; pill.setAttribute('role', 'status'); if (document.body) document.body.appendChild(pill); }
  }
  // The bundler swaps the whole <html> element, so re-attach the UI when that happens.
  new MutationObserver(function () {
    if (pill && !document.documentElement.contains(pill)) { pill = null; ensureUI(); if (S.lastStatus) status.apply(null, S.lastStatus); }
    if (S.openDialog && !document.documentElement.contains(S.openDialog)) { ensureUI(); document.body.appendChild(S.openDialog); }
  }).observe(document, { childList: true });
  function status(kind, text, ms, btn) {
    S.lastStatus = [kind, text, ms, btn];
    try { ensureUI(); } catch (e) { return; }
    if (!pill) return;
    clearTimeout(pillT);
    pill.className = 'on ' + kind; pill.textContent = '';
    pill.appendChild(document.createElement('i'));
    var s = document.createElement('span'); s.textContent = text; pill.appendChild(s);
    if (btn) { var b = document.createElement('button'); b.type = 'button'; b.textContent = btn[0]; b.onclick = btn[1]; pill.appendChild(b); }
    if (ms) pillT = setTimeout(function () { pill.className = kind; S.lastStatus = null; }, ms);
  }
  function el(tag, attrs, text) { var e = document.createElement(tag); for (var k in attrs || {}) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; }
  function dialog(build) {
    ensureUI(); closeDialog();
    var wrap = el('div', { class: 'tos-ov', role: 'dialog', 'aria-modal': 'true' }), box = el('div');
    wrap.appendChild(box); build(box);
    wrap.addEventListener('click', function (e) { if (e.target === wrap && !wrap.dataset.locked) closeDialog(); });
    document.body.appendChild(wrap); S.openDialog = wrap;
    setTimeout(function () { var f = box.querySelector('input,button.y'); if (f) f.focus(); }, 30);
    return wrap;
  }
  function closeDialog() { if (S.openDialog) { S.openDialog.remove(); S.openDialog = null; } }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.openDialog && !S.openDialog.dataset.locked) { e.stopPropagation(); closeDialog(); } }, true);

  var allowConfirm = false, lastTarget = null;
  document.addEventListener('click', function (e) { if (e.isTrusted) lastTarget = e.target; }, true);
  window.confirm = function (msg) {
    if (allowConfirm) { allowConfirm = false; return true; }
    var target = lastTarget, m = String(msg || 'Are you sure?');
    var danger = /delete|discard|replace|clear/i.test(m);
    dialog(function (box) {
      box.appendChild(el('p', { style: 'color:#F4F3FA;font-size:14px;margin-bottom:18px' }, m));
      var row = el('div', { class: 'b' }), no = el('button', { type: 'button' }, 'Cancel');
      var yes = el('button', { type: 'button', class: 'y' + (danger ? ' d' : '') }, /replace/i.test(m) ? 'Replace' : /discard/i.test(m) ? 'Discard' : danger ? 'Delete' : 'OK');
      no.onclick = closeDialog;
      yes.onclick = function () { closeDialog(); if (!target || !document.contains(target)) return; allowConfirm = true; try { target.click(); } finally { setTimeout(function () { allowConfirm = false; }, 0); } };
      row.appendChild(no); row.appendChild(yes); box.appendChild(row);
    });
    return false;
  };
  window.alert = function (m) { status('warn', String(m), 4000); };

  /* ---------- helpers ---------- */
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function dataURLtoBlob(u) {
    var m = /^data:([^;,]+)?(;base64)?,(.*)$/.exec(u); if (!m) return null;
    var type = m[1] || 'image/jpeg', raw = m[2] ? atob(m[3]) : decodeURIComponent(m[3]);
    var a = new Uint8Array(raw.length); for (var i = 0; i < raw.length; i++) a[i] = raw.charCodeAt(i);
    return new Blob([a], { type: type });
  }
  function blobToDataURL(b) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(b); }); }
  function safeName(id) { return String(id).replace(/[^A-Za-z0-9_\-]/g, function (c) { return '~' + c.charCodeAt(0).toString(16); }); }
  function imgPath(id) { return S.user.id + '/' + safeName(id); }
  function ok(r) { if (r && r.error) throw r.error; return r; }
  async function withRetry(fn) {
    for (var i = 0; ; i++) {
      try { return await fn(); } catch (e) {
        var st = e && (e.status || e.statusCode);
        var transient = !st || st >= 500 || st == 429 || /fetch|network|timeout/i.test(String(e && e.message));
        if (i < 4 && transient) { await sleep(400 * Math.pow(2, i) + Math.random() * 300); continue; }
        throw e;
      }
    }
  }
  function imgRefs(d) {
    var ids = {};
    (d.trades || []).forEach(function (t) { (t.images || []).forEach(function (im) { if (im && im.id) ids[im.id] = 1; }); });
    var rv = d.reviews || {};
    (rv.prep || []).forEach(function (p) { if (p && p.img) ids[p.img] = 1; });
    (rv.skips || []).forEach(function (p) { if (p && p.img) ids[p.img] = 1; });
    return ids;
  }
  function configured() {
    var c = window.TRADEOS_SUPABASE || {};
    return c.url && c.key && !/PASTE_/.test(c.url + c.key) && window.supabase && typeof window.supabase.createClient === 'function';
  }

  /* ---------- remote read ---------- */
  async function listUploaded() {
    var map = {}, off = 0;
    for (;;) {
      var r = ok(await withRetry(function () { return S.sb.storage.from(BUCKET).list(S.user.id, { limit: 1000, offset: off }); }));
      (r.data || []).forEach(function (f) { if (f && f.name) map[f.name] = 1; });
      if (!r.data || r.data.length < 1000) break;
      off += 1000;
    }
    return map;
  }
  async function pullRow() {
    var r = ok(await withRetry(function () { return S.sb.from(TABLE).select('data,rev').eq('user_id', S.user.id).maybeSingle(); }));
    return r.data || null;
  }

  /* ---------- push ---------- */
  function schedulePush(ms) {
    if (!S.sb || !S.user) return;
    clearTimeout(S.timer);
    S.timer = setTimeout(push, ms == null ? 900 : ms);
  }
  async function uploadImages(d) {
    var refs = imgRefs(d);
    for (var id in refs) {
      var name = safeName(id);
      if (S.uploaded[name]) continue;
      var v = null; try { v = await origGetImg(id); } catch (e) {}
      if (!v || typeof v !== 'string' || v.indexOf('data:') !== 0) continue;
      var blob = dataURLtoBlob(v); if (!blob) continue;
      await withRetry(function () { return S.sb.storage.from(BUCKET).upload(imgPath(id), blob, { contentType: blob.type, upsert: true }).then(ok); });
      S.uploaded[name] = 1;
    }
  }
  async function cleanupImages(d) {
    var refs = imgRefs(d), gone = [];
    for (var id in S.pendingDel) { if (!refs[id] && S.uploaded[safeName(id)]) gone.push(id); delete S.pendingDel[id]; }
    if (!gone.length) return;
    try {
      await S.sb.storage.from(BUCKET).remove(gone.map(imgPath)).then(ok);
      gone.forEach(function (id) { delete S.uploaded[safeName(id)]; });
    } catch (e) { console.warn('[Trade OS sync] screenshot cleanup', e); }
  }
  async function push() {
    if (!S.sb || !S.user || !S.latest) return;
    if (S.pushing) { S.again = true; return; }
    S.pushing = true;
    var str;
    status('busy', 'Saving…');
    try {
      do {
        S.again = false; str = S.latest;
        var d = JSON.parse(str);
        await uploadImages(d);
        if (str !== S.syncedStr) {
          var rev = Date.now().toString(36) + ':' + dev;
          await withRetry(function () {
            return S.sb.from(TABLE).upsert({ user_id: S.user.id, data: d, rev: rev, updated_at: new Date().toISOString() }, { onConflict: 'user_id' }).then(ok);
          });
          S.syncedStr = str; S.rev = rev;
        }
        await cleanupImages(d);
      } while (S.again);
      if (S.latest === str) lsRem(DIRTY);
      lsSet(LINKED, '1');
      S.retry = 0;
      status('ok', 'Synced', 1400);
    } catch (e) {
      console.warn('[Trade OS sync]', e);
      var st = e && (e.status || e.statusCode), auth = st == 401 || st == 403 || /JWT|auth/i.test(String(e && e.message));
      if (auth) { status('err', 'Signed out. Sign in again to sync.', 0, ['Sign in', showLogin]); }
      else {
        status('warn', 'Not synced yet. Changes are safe on this device, retrying…', 0);
        S.retry = Math.min(S.retry + 1, 6);
        setTimeout(function () { schedulePush(0); }, 2000 * Math.pow(2, S.retry));
      }
    } finally { S.pushing = false; }
  }

  /* ---------- hook the app's storage ---------- */
  SP.setItem = function (k, v) {
    var err = null;
    try { oSet.call(this, k, v); } catch (e) { err = e; }
    if (this === window.localStorage && k === KEY) {
      try { window.dispatchEvent(new Event('tradeos:data')); } catch (e) {}
    }
    if (this === window.localStorage && k === KEY && !S.applying) {
      S.latest = String(v);
      if (S.user || lsGet(LINKED) === '1') lsSet(DIRTY, '1');
      schedulePush();
    }
    if (err) throw err;
  };

  var realTO = null, origGetImg = null;
  function patchTO(T) {
    var oPut = T.putImg, oGetI = T.getImg, oDel = T.delImg, oDl = T.download;
    origGetImg = oGetI;
    T.getImg = async function (id) {
      var v = null; try { v = await oGetI(id); } catch (e) {}
      if (v || !S.sb || !S.user || !S.uploaded[safeName(id)]) return v;
      try {
        var r = ok(await withRetry(function () { return S.sb.storage.from(BUCKET).download(imgPath(id)); }));
        var du = await blobToDataURL(r.data);
        try { await oPut(id, du); } catch (e) {}
        return du;
      } catch (e) { console.warn('[Trade OS sync] screenshot download', e); return v; }
    };
    T.putImg = async function (id, val) { await oPut(id, val); delete S.pendingDel[id]; };
    T.delImg = async function (id) { try { await oDel(id); } catch (e) {} S.pendingDel[id] = 1; schedulePush(); };
    T.download = function (name, text, mime) {
      // In an installed iPhone app a plain download often does nothing: use the share sheet there.
      var standalone = (window.navigator.standalone === true) || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
      if (standalone && /iPhone|iPad|iPod/.test(navigator.userAgent) && navigator.canShare && window.File) {
        try {
          var f = new File([text], name, { type: mime || 'application/octet-stream' });
          if (navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: name }).catch(function () {}); return; }
        } catch (e) {}
      }
      return oDl(name, text, mime);
    };
  }
  Object.defineProperty(window, 'TradeOS', {
    configurable: true,
    get: function () { return S.released ? realTO : undefined; },
    set: function (v) { realTO = v; try { patchTO(v); } catch (e) { console.warn(e); } }
  });
  function release(mode) {
    if (S.released) return;
    S.released = true; S.mode = mode;
    window.__tosLabel = mode === 'cloud' ? 'synced across your devices' : 'stored on this device';
    if (mode === 'offline' || mode === 'timeout') status('warn', 'Offline. Changes stay on this device and sync next time.', 6000);
  }

  /* ---------- check for changes made on the other device ---------- */
  var lastCheck = 0;
  async function checkRemote(force) {
    if (!S.sb || !S.user || S.pushing || lsGet(DIRTY) === '1' || (!force && Date.now() - lastCheck < 15000)) return;
    lastCheck = Date.now();
    try {
      var r = ok(await S.sb.from(TABLE).select('rev').eq('user_id', S.user.id).maybeSingle());
      var rev = r.data ? r.data.rev : null;
      if (rev && rev !== S.rev && rev.split(':')[1] !== dev) remoteChanged();
    } catch (e) {}
  }
  /* Load changes from the other device by itself when you are not in the middle of something:
     nothing typed or opened (no sheet, menu or dialog) and no tap for a few seconds.
     Otherwise show the "Load" pill and try again a little later. */
  var lastAct = Date.now(), pendT = null;
  ['pointerdown', 'keydown', 'input', 'wheel', 'touchstart'].forEach(function (t) { document.addEventListener(t, function () { lastAct = Date.now(); }, { capture: true, passive: true }); });
  function busyNow() {
    var a = document.activeElement;
    if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return true;
    if (S.openDialog || document.getElementById('ti-ov') || document.getElementById('td-drawer') || document.getElementById('td-modal') || document.getElementById('td-tour')) return true;
    var ov = document.querySelectorAll('div[style*="inset: 0"],div[style*="inset:0"]');
    for (var i = 0; i < ov.length; i++) { var e = ov[i]; if (!e.closest('#td-bg') && e.getClientRects().length && getComputedStyle(e).position === 'fixed') return true; }
    return false;
  }
  function remoteChanged() {
    clearTimeout(pendT);
    var hidden = document.visibilityState !== 'visible';
    var onOverview = !!document.getElementById('ti-row');
    if (!busyNow() && (hidden || (onOverview && Date.now() - lastAct > 8000))) { loadRemote(true); return; }
    status('busy', 'Updated on another device', 0, ['Load', function () { loadRemote(); }]);
    pendT = setTimeout(remoteChanged, 5000);
  }
  async function loadRemote(auto) {
    clearTimeout(pendT);
    if (lsGet(DIRTY) === '1') { status('warn', 'Saving your changes first…', 2500); return; }
    status('busy', auto === true ? 'New entry from your other device…' : 'Loading…');
    try {
      var row = await pullRow();
      if (row) { S.applying = true; lsSet(KEY, JSON.stringify(row.data)); S.applying = false; lsRem(DIRTY); }
      try { sessionStorage.setItem('tradeos-scroll', String(window.scrollY || 0)); } catch (e) {}
      location.reload();
    } catch (e) { status('warn', 'Could not load. Try again in a moment.', 4000); }
  }
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') checkRemote(); });
  window.addEventListener('focus', function () { checkRemote(); });
  setInterval(function () { if (document.visibilityState === 'visible') checkRemote(); }, 30000);

  /* ---------- connect: pull remote, merge with this device ---------- */
  async function connect(afterLogin) {
    var remote;
    try {
      var res = await Promise.all([pullRow(), listUploaded()]);
      remote = res[0]; S.uploaded = res[1];
    } catch (e) {
      console.warn('[Trade OS sync] pull failed', e);
      return false;
    }
    var local = lsGet(KEY), dirty = lsGet(DIRTY) === '1';
    if (remote) {
      var rs = JSON.stringify(remote.data);
      S.syncedStr = rs; S.rev = remote.rev;
      if (dirty && local) { S.latest = local; schedulePush(50); }
      else if (local !== rs) {
        // The app already started with this device's copy (slow network): offer to load instead of swapping data under it.
        if (S.released && !afterLogin) { status('busy', 'Updated on another device', 0, ['Load', loadRemote]); lsSet(LINKED, '1'); return true; }
        S.applying = true; lsSet(KEY, rs); S.applying = false;
        if (afterLogin) { lsSet(LINKED, '1'); location.reload(); return true; }
      }
    } else if (local) { S.latest = local; schedulePush(50); }
    lsSet(LINKED, '1');
    window.__tosLabel = 'synced across your devices';
    live();
    return true;
  }
  /* Instant updates: Supabase Realtime tells this device as soon as the other one saves.
     Needs the journal table in the realtime publication (setup.sql); without it the 30 s check still works. */
  var liveCh = null;
  function live() {
    if (liveCh || !S.sb || !S.user || !S.sb.channel) return;
    try {
      liveCh = S.sb.channel('journal-' + S.user.id)
        .on('postgres_changes', { event: '*', schema: 'public', table: TABLE, filter: 'user_id=eq.' + S.user.id }, function (p) {
          var rev = p && p.new && p.new.rev;
          if (rev && rev !== S.rev && String(rev).split(':')[1] !== dev && !S.pushing && lsGet(DIRTY) !== '1') remoteChanged();
        })
        .subscribe();
    } catch (e) { liveCh = null; }
  }

  /* ---------- sign in ---------- */
  function showLogin() {
    if (!S.sb) return;
    var mode = 'in';
    dialog(function (box) {
      var h = el('h2', null, 'Sign in to Trade OS'), p = el('p', null, 'Your journal syncs between phone and computer.');
      var l1 = el('label', { for: 'tos-em' }, 'Email'), em = el('input', { id: 'tos-em', type: 'email', autocomplete: 'email', inputmode: 'email', autocapitalize: 'off' });
      var l2 = el('label', { for: 'tos-pw' }, 'Password'), pw = el('input', { id: 'tos-pw', type: 'password', autocomplete: 'current-password', minlength: '8' });
      var msg = el('div', { class: 'msg', 'aria-live': 'polite' });
      var row = el('div', { class: 'b' }), later = el('button', { type: 'button' }, 'Later'), go = el('button', { type: 'button', class: 'y' }, 'Sign in');
      var sw = el('button', { type: 'button', class: 'lnk' }, 'No account yet? Create one');
      function setMode(m) {
        mode = m; msg.textContent = ''; msg.className = 'msg';
        h.textContent = m === 'in' ? 'Sign in to Trade OS' : 'Create your account';
        go.textContent = m === 'in' ? 'Sign in' : 'Create account';
        pw.setAttribute('autocomplete', m === 'in' ? 'current-password' : 'new-password');
        sw.textContent = m === 'in' ? 'No account yet? Create one' : 'Already have an account? Sign in';
      }
      sw.onclick = function () { setMode(mode === 'in' ? 'up' : 'in'); };
      later.onclick = closeDialog;
      async function submit() {
        var e = em.value.trim(), w = pw.value;
        if (!e || !w) { msg.className = 'msg e'; msg.textContent = 'Enter email and password.'; return; }
        if (mode === 'up' && w.length < 8) { msg.className = 'msg e'; msg.textContent = 'Use at least 8 characters.'; return; }
        go.disabled = true; msg.className = 'msg'; msg.textContent = mode === 'in' ? 'Signing in…' : 'Creating account…';
        try {
          var r = mode === 'in'
            ? await S.sb.auth.signInWithPassword({ email: e, password: w })
            : await S.sb.auth.signUp({ email: e, password: w, options: { emailRedirectTo: location.origin + location.pathname } });
          if (r.error) throw r.error;
          if (!r.data.session) { setMode('in'); em.value = e; msg.className = 'msg g'; msg.textContent = 'Check your email and confirm the account, then sign in here.'; go.disabled = false; return; }
          S.user = r.data.session.user;
          msg.textContent = 'Loading your journal…';
          var done = await connect(true);
          closeDialog();
          status(done ? 'ok' : 'warn', done ? 'Synced' : 'Signed in, but the cloud is not reachable right now.', 2500);
        } catch (err) {
          go.disabled = false; msg.className = 'msg e';
          var t = String(err && err.message || err);
          msg.textContent = /invalid login/i.test(t) ? 'Wrong email or password.' : /signups? not allowed|disabled/i.test(t) ? 'New sign-ups are turned off for this app.' : /registered|exists/i.test(t) ? 'This email already has an account. Sign in instead.' : t;
        }
      }
      go.onclick = submit;
      pw.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') submit(); });
      row.appendChild(later); row.appendChild(go);
      [h, p, l1, em, l2, pw, msg, row, sw].forEach(function (x) { box.appendChild(x); });
    });
  }
  function showAccount() {
    if (!S.sb) return status('warn', 'Cloud sync is not set up (config.js).', 4000);
    if (!S.user) return showLogin();
    dialog(function (box) {
      box.appendChild(el('h2', null, 'Cloud sync'));
      box.appendChild(el('p', null, 'Signed in as ' + (S.user.email || 'you') + '. Your journal and screenshots sync between your devices.'));
      var row = el('div', { class: 'b' }), now = el('button', { type: 'button', class: 'y' }, 'Sync now'), out = el('button', { type: 'button' }, 'Sign out');
      now.onclick = function () { closeDialog(); if (lsGet(DIRTY) === '1') { S.latest = lsGet(KEY); schedulePush(0); } else checkRemote(true).then(function () { if (!S.lastStatus || S.lastStatus[1] !== 'Updated on another device') status('ok', 'Up to date', 1600); }); };
      out.onclick = async function () {
        out.disabled = true;
        try { await S.sb.auth.signOut(); } catch (e) {}
        lsRem(LINKED); lsRem(DIRTY); S.user = null; closeDialog();
        window.__tosLabel = 'stored on this device';
        status('ok', 'Signed out. Your journal stays on this device.', 3000, ['Sign in', showLogin]);
      };
      row.appendChild(out); row.appendChild(now); box.appendChild(row);
    });
  }
  window.TradeOSCloud = { open: showAccount };

  // Add a "Cloud sync" button to the app's Settings, next to Export/Import backup.
  function injectSettingsButton() {
    var btns = document.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.textContent.trim() !== 'Import backup') continue;
      var host = b.parentNode;
      if (!host || host.querySelector('[data-tos-cloud]')) continue;
      var c = b.cloneNode(false);
      c.setAttribute('data-tos-cloud', '1'); c.removeAttribute('sc-camel-on-click');
      c.textContent = S.user ? 'Cloud sync · ' + (S.user.email || 'signed in') : 'Cloud sync · sign in';
      c.style.whiteSpace = 'nowrap'; c.style.overflow = 'hidden'; c.style.textOverflow = 'ellipsis';
      c.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); showAccount(); });
      host.appendChild(c);
    }
  }
  var injT = null;
  new MutationObserver(function () { clearTimeout(injT); injT = setTimeout(injectSettingsButton, 120); })
    .observe(document.documentElement, { childList: true, subtree: true });

  /* ---------- start ---------- */
  async function init() {
    if (!configured()) { console.warn('[Trade OS sync] config.js not filled in – running local only'); return release('none'); }
    var c = window.TRADEOS_SUPABASE;
    S.sb = window.supabase.createClient(c.url, c.key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, storageKey: 'tradeos-auth' } });
    window.__tosCloud = {
      signedIn: function () { return !!(S.sb && S.user); },
      invoke: async function (fn, body) {
        if (!S.sb || !S.user) throw { code: 'signin' };
        var r = await S.sb.functions.invoke(fn, { body: body });
        if (r.error) {
          var j = null; try { j = await r.error.context.json(); } catch (e) {}
          throw { code: (j && j.error) || 'net' };
        }
        return r.data;
      },
      // extra data of the add-ons (payouts, history): own column, so the app never overwrites it
      getExtras: async function () {
        if (!S.sb || !S.user) throw { code: 'signin' };
        var r = ok(await S.sb.from(TABLE).select('extras').eq('user_id', S.user.id).maybeSingle());
        return r.data ? r.data.extras : null;
      },
      setExtras: async function (obj) {
        if (!S.sb || !S.user) throw { code: 'signin' };
        ok(await S.sb.from(TABLE).update({ extras: obj }).eq('user_id', S.user.id));
        return true;
      }
    };
    S.sb.auth.onAuthStateChange(function (ev, session) {
      if (ev === 'SIGNED_OUT') S.user = null;
      else if (session && session.user) S.user = session.user;
    });
    var tmo = setTimeout(function () { release('timeout'); }, 15000);
    var sess = null;
    try { var r = await S.sb.auth.getSession(); sess = r.data && r.data.session; } catch (e) {}
    if (!sess) {
      clearTimeout(tmo); release('none');
      if (lsGet('tradeos-login-skip') !== '1') { lsSet('tradeos-login-skip', '1'); setTimeout(showLogin, 600); }
      else status('warn', 'Not signed in. Journal only on this device.', 5000, ['Sign in', showLogin]);
      return;
    }
    S.user = sess.user;
    status('busy', 'Loading your journal…');
    var done = await connect(false);
    clearTimeout(tmo);
    if (!done) { if (!S.released) release('offline'); return; }
    if (S.released) return; // came back after the timeout: the app already started with local data; sync continues in the background
    release('cloud');
    status('ok', 'Synced', 1200);
    restoreScroll();
  }
  function restoreScroll() {
    var y = null; try { y = sessionStorage.getItem('tradeos-scroll'); sessionStorage.removeItem('tradeos-scroll'); } catch (e) {}
    if (y && +y > 0) setTimeout(function () { window.scrollTo(0, +y); }, 900);
  }
  init();

  /* ---------- offline support (installed app) ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(function () {}); });
  }
})();
