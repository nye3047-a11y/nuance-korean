/*
 * state.js — demo account state kept in the browser (localStorage).
 *
 * This is a stand-in for the real backend in CLAUDE.md §4. Shapes are kept
 * close to the planned tables so swapping to an API later is mostly a matter
 * of replacing load/save:
 *   user      → users        { email, joinedAt }
 *   notes     → saved notes  [{ id, source: "check"|"voice", text, corrected, issues[], situation, level, bookmarked, savedAt }]
 *   credits   → credits      { balance, usage[], purchases[] }
 *   requests  → tutor voice  [{ id, text, ask, status, at }]
 *   history   → queries      [{ id, kind: "check"|"voice", mode?: "ai"|"tutor", text, corrected?, issues?, preset?, ask?, at }]
 *   settings  → user prefs   { lang, defaultPreset, autoSave }
 * Guests: everything stays in this browser (demo).
 * Logged in with a real account (js/auth.js, 2026-12-01): the balance, the credit history and today's
 * free uses come from the server, and every spend goes through the server's charge() (the local numbers
 * are only a copy; the server has the final say). History, saved notes and the native-request list are
 * also saved on the server (2026-12-01): this browser keeps a copy, and items saved before logging in are
 * uploaded once at the next login. Logging out removes the account's copy from this browser.
 */
(function (root) {
  "use strict";
  var KEY = "kgk_state_v1";
  var STARTER_CREDITS = 20;
  var FREE_CHECK = 5, FREE_AI = 3; /* free uses per day */
  var COST_AI = 1; /* Speak out loud after the 3 free ones (2026-12-11: free-only for a day, then 1 credit; was 2 as AI Voice Check) */
  var MAX_NOTES = 200, MAX_USAGE = 100, MAX_HISTORY = 500;

  function blank() {
    return {
      user: null,
      notes: [],
      requests: [],
      history: [],
      notifs: [],   /* bell inbox (2026-12-10): [{ id, owner, kind, text, fix, note, href, at, read }] */
      reports: [],  /* reports sent from this browser: [{ id, owner, kind: "check"|"site", text, at, done }] */
      freeAiUsed: 0,
      daily: { day: "", check: 0, ai: 0 },
      credits: { balance: 0, usage: [], purchases: [] },
      settings: { lang: null, defaultPreset: null, autoSave: true }
    };
  }

  var lastRaw = null; /* what this page last read from or wrote to the browser's storage */
  function read() {
    try { var raw = localStorage.getItem(KEY); lastRaw = raw; return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function write(st) {
    try { var raw = JSON.stringify(st); localStorage.setItem(KEY, raw); lastRaw = raw; } catch (e) { /* private mode: state lives for this page only */ }
  }

  /* Load, filling any missing fields; also pulls in data from the older demo keys. */
  function load() {
    var st = read() || blank(), b = blank();
    for (var k in b) if (!st[k]) st[k] = b[k];
    for (var c in b.credits) if (!st.credits[c]) st.credits[c] = b.credits[c];
    for (var s in b.settings) if (st.settings[s] === undefined) st.settings[s] = b.settings[s];
    try {
      var oldUser = localStorage.getItem("jm_user"), oldLang = localStorage.getItem("je_lang");
      if (oldUser && !st.user) st.user = { email: oldUser, joinedAt: Date.now() };
      if (oldLang && !st.settings.lang) st.settings.lang = oldLang;
      localStorage.removeItem("jm_user"); localStorage.removeItem("je_lang"); localStorage.removeItem("jm_hist");
    } catch (e) { /* ignore */ }
    return st;
  }

  var state = load();
  /* Real account (Supabase): null for guests. freeCheck / freeAi = today's free uses left, from the server. */
  var server = null, dropped = false;
  /* 2026-12-30: the site open in two tabs. Every save writes the whole state, so a tab must first take in what the other tab
     saved; otherwise its older copy came back (a notice already read rang again). Called before every use of the state. */
  function sync() {
    var raw = null;
    try { raw = localStorage.getItem(KEY); } catch (e) { return false; }
    if (!raw || raw === lastRaw) return false;
    state = load();
    if (server && (!state.user || state.user.id !== server.id)) { server = null; dropped = true; } /* logged out or switched in the other tab */
    return true;
  }
  /* Tell the page that the account or the numbers changed (app.js redraws the header etc.). */
  function changed() { try { root.dispatchEvent(new Event("nk-state")); } catch (e) {} }
  /* Spend on the server. The page already updated its copy; the server's answer replaces it. */
  /* Resolves the server's answer, so a paid request is sent to the sheet only after the server made its row
     (the sheet checks that, 2026-12-02). A refused charge also removes the request it was paying for. */
  function serverCharge(kind, note, req) {
    if (!root.JE || !root.JE.auth) return Promise.resolve({ ok: false });
    var payer = server && server.id;
    return root.JE.auth.charge(kind, note, req).then(function (r) {
      sync();
      if (!server || server.id !== payer) return r || { ok: false }; /* logged out, or another account by now */
      if (r && r.ok) {
        state.credits.balance = r.credits; server.freeCheck = r.free_check; server.freeAi = r.free_ai;
        save(); changed();
      } else {
        if (req) { state.requests = state.requests.filter(function (x) { return x.id !== req.id; }); save(); }
        try { root.dispatchEvent(new CustomEvent("nk-charge-failed", { detail: r })); } catch (e) {}
        root.JE.auth.refresh();
      }
      return r || { ok: false };
    });
  }
  var pendingReq = null; /* id made when paying for a native request, used by addRequest right after */
  var lastPaid = null;   /* the server's answer to the last paid request (a promise) */
  function save() { write(state); }
  /* Today's date in the visitor's local time zone, e.g. "2026-11-26". */
  function localDay() {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  }
  /* Today's counters; a new local day starts them at 0 again. */
  function today() {
    var day = localDay();
    if (!state.daily || state.daily.day !== day) { state.daily = { day: day, check: 0, ai: 0 }; save(); }
    return state.daily;
  }
  /* 20 random letters/digits (crypto when available). */
  function longId() {
    var chars = "abcdefghijklmnopqrstuvwxyz0123456789", out = "", a = new Uint8Array(20), c = root.crypto || root.msCrypto;
    if (c && c.getRandomValues) c.getRandomValues(a); else for (var i = 0; i < 20; i++) a[i] = Math.floor(Math.random() * 256);
    for (var j = 0; j < 20; j++) out += chars[a[j] % 36];
    return out;
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  /* uuid for rows saved on the server (history, notes) */
  function uuid() {
    var c = root.crypto || root.msCrypto;
    if (c && c.randomUUID) return c.randomUUID();
    var b = new Uint8Array(16);
    if (c && c.getRandomValues) c.getRandomValues(b); else for (var i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256);
    b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
    var h = Array.prototype.map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    return h.slice(0, 8) + "-" + h.slice(8, 12) + "-" + h.slice(12, 16) + "-" + h.slice(16, 20) + "-" + h.slice(20);
  }
  function A() { return root.JE && root.JE.auth; }
  /* Merge the server's history / notes / requests with this browser's copy (called at every account load). */
  /* 2026-12-30: one browser, two learners. Items not on the server yet carry their owner's email: only that account gets
     them. Another account's items wait in state.held until that account logs in here again; unmarked old ones are kept
     only if the same account was still logged in. */
  function keepOwn(email, same) {
    var held = state.held || {};
    state.held = {};
    ["history", "notes", "requests"].forEach(function (k) {
      var away = [], mine = [];
      (state[k] || []).concat(held[k] || []).forEach(function (x) {
        if (x.srv ? same : x.owner ? x.owner === email : same) mine.push(x);
        else if (!x.srv && x.owner) away.push(x);
      });
      state[k] = mine; state.held[k] = away.slice(0, 50);
    });
  }
  function mergeServer(info) {
    if (info.history) {
      var local = state.history.filter(function (e) { return !e.srv; }); /* saved before logging in */
      var hist = info.history.map(function (r) {
        var e = {}; for (var k in (r.data || {})) e[k] = r.data[k];
        e.id = r.id; e.at = Date.parse(r.created_at) || e.at; e.kind = e.kind || r.kind; e.srv = true; return e;
      });
      local.forEach(function (e) {
        var keepAudio = e.audioKey || (e.hasAudio && e.mode === "ai" ? e.id : null);
        e.id = uuid(); if (keepAudio) e.audioKey = keepAudio; e.srv = true;
        if (A()) A().addHistory(e);
        hist.push(e);
      });
      hist.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
      state.history = hist.slice(0, MAX_HISTORY);
    }
    if (info.notes) {
      var localN = state.notes.filter(function (n) { return !n.srv; });
      var notes = info.notes.map(function (r) {
        var n = {}; for (var k in (r.data || {})) n[k] = r.data[k];
        n.id = r.id; n.source = r.source; n.text = r.text; n.bookmarked = r.bookmarked; n.savedAt = Date.parse(r.saved_at) || n.savedAt; n.srv = true; return n;
      });
      localN.forEach(function (n) {
        var same = notes.filter(function (x) { return x.text === n.text && x.source === (n.source || "check"); })[0];
        if (same) return; /* the account already has this sentence */
        n.id = uuid(); n.source = n.source || "check"; n.srv = true;
        if (A()) A().saveNote(n);
        notes.push(n);
      });
      notes.sort(function (a, b) { return (b.savedAt || 0) - (a.savedAt || 0); });
      state.notes = notes.slice(0, MAX_NOTES);
    }
    if (info.requests) {
      /* the server knows which requests the account paid for; replies still come from the Google Sheet by id */
      var have = {}; state.requests.forEach(function (q) { have[q.id] = q; q.srv = q.srv || false; });
      info.requests.forEach(function (r) {
        var ra = r.refunded_at ? Date.parse(r.refunded_at) : 0; /* credits came back automatically (2026-12-10) */
        if (have[r.id]) { have[r.id].srv = true; have[r.id].cost = r.cost || have[r.id].cost; have[r.id].refundedAt = ra || have[r.id].refundedAt || 0; have[r.id].paidAt = Date.parse(r.created_at) || have[r.id].at; return; }
        state.requests.push({ id: r.id, kind: r.kind === "custom" ? "custom" : undefined, text: r.text, ask: r.ask || "", preset: r.preset || undefined, status: "waiting", at: Date.parse(r.created_at) || Date.now(), paidAt: Date.parse(r.created_at) || 0, refundedAt: ra, cost: r.cost || undefined, srv: true });
      });
      /* a paid request the server no longer has (deleted test rows) must not stay in this browser as "waiting";
         one sent in the last 10 minutes may simply not be in this answer yet (2026-12-22) */
      if (info.requests.length < 50) {
        var onServer = {}; info.requests.forEach(function (r) { onServer[r.id] = true; });
        state.requests = state.requests.filter(function (q) { return !q.srv || onServer[q.id] || Date.now() - (q.at || 0) < 600000; });
      }
      state.requests.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    }
  }

  var api = {
    longId: longId,
    get: function () { return state; },
    isServer: function () { return !!server; },

    /* ----- real account (called by js/auth.js) ----- */
    serverSet: function (info) {
      keepOwn(info.email, !!(state.user && state.user.email === info.email));
      server = { id: info.id, freeCheck: info.freeCheck, freeAi: info.freeAi };
      state.user = { email: info.email, joinedAt: info.joinedAt, server: true, id: info.id };
      state.credits.balance = info.credits;
      state.credits.usage = (info.ledger || []).filter(function (x) { return x.delta < 0; }).map(function (x) {
        return { id: "s" + x.id, kind: x.kind === "voice" ? "tutor" : x.kind === "check" ? "" : x.kind, text: x.note || "", credits: x.delta, at: Date.parse(x.created_at) };
      });
      state.credits.purchases = (info.ledger || []).filter(function (x) { return x.delta > 0; }).map(function (x) {
        return { id: "s" + x.id, kind: x.kind === "welcome" ? "welcome" : x.kind === "purchase" ? "topup" : x.kind === "refund" ? "refund" : "admin", credits: x.delta, amount: x.kind === "purchase" ? ({ 100: 10, 220: 20, 480: 40 }[x.delta] || 0) : 0, at: Date.parse(x.created_at) };
      });
      mergeServer(info);
      save(); changed();
    },
    /* requests read again from the server while the page is open (another device may have sent one) */
    mergeRequests: function (rows) {
      if (!rows || !server) return 0;
      var sig = function () { return state.requests.map(function (q) { return q.id + (q.refundedAt ? "r" : ""); }).join(); };
      var before = sig();
      mergeServer({ requests: rows });
      if (sig() === before) return 0;
      save(); changed();
      return 1;
    },
    /* Returns true if a real account was logged out here. */
    serverClear: function () {
      if (!server && !dropped && !(state.user && state.user.server)) return false;
      server = null; dropped = false;
      state.user = null; state.credits = { balance: 0, usage: [], purchases: [] };
      /* the account's history, notes and requests stay on the server, not in this browser */
      state.history = state.history.filter(function (e) { return !e.srv; });
      state.notes = state.notes.filter(function (n) { return !n.srv; });
      state.requests = state.requests.filter(function (q) { return !q.srv; });
      save(); changed();
      return true;
    },

    /* ----- account ----- */
    login: function (email) {
      var first = !state.user || state.user.email !== email;
      state.user = { email: email, joinedAt: Date.now() };
      if (first && !state.credits.purchases.length && !state.credits.usage.length) {
        state.credits.balance = STARTER_CREDITS;
        state.credits.purchases.push({ id: uid(), kind: "welcome", credits: STARTER_CREDITS, amount: 0, at: Date.now() });
      }
      save();
    },
    logout: function () {
      if (server || (state.user && state.user.server)) { if (root.JE && root.JE.auth) root.JE.auth.signOut(); api.serverClear(); return; }
      state.user = null; save();
    },
    resetDemo: function () { var lang = state.settings.lang, used = state.freeAiUsed, daily = state.daily; state = blank(); state.settings.lang = lang; state.freeAiUsed = used; state.daily = daily; save(); },

    /* ----- settings ----- */
    setSetting: function (k, v) { state.settings[k] = v; save(); },

    /* ----- credits ----- */
    canSpend: function () { return !state.user || state.credits.balance > 0; },
    /* One credit per check while logged in. Guests use the free demo. */
    spend: function (text) {
      if (!state.user) return true;
      if (server) {
        if (state.credits.balance <= 0) return false;
        state.credits.balance -= 1; save();
        serverCharge("check", text);
        return true;
      }
      if (state.credits.balance <= 0) return false;
      state.credits.balance -= 1;
      state.credits.usage.unshift({ id: uid(), text: text, credits: -1, at: Date.now() });
      state.credits.usage = state.credits.usage.slice(0, MAX_USAGE);
      save();
      return true;
    },
    /* Paid features (voice checks). kind is a short label key shown in the usage log. */
    /* After spendN for a native request: resolves {ok:true,…} once the server took the credits. */
    paid: function () { return lastPaid || Promise.resolve({ ok: false }); },
    spendN: function (n, kind, text, extra) {
      if (!state.user || state.credits.balance < n) return false;
      if (server) {
        /* The server creates the request row together with the charge, so the request id is made here. */
        pendingReq = { id: longId(), text: text };
        state.credits.balance -= n; save();
        /* the note / question and tone go to the server too, so other devices show them (2026-12-14) */
        extra = extra || {};
        lastPaid = serverCharge(kind === "tutor" ? "voice" : kind, text, { id: pendingReq.id, text: text, cost: n, /* the price shown: the server refuses if it is not the price now */
          ask: String(extra.ask || "").slice(0, 500), preset: String(extra.preset || "").slice(0, 40) });
        return true;
      }
      lastPaid = Promise.resolve({ ok: false, error: "demo" }); /* demo wallet: nothing real is sent */
      state.credits.balance -= n;
      state.credits.usage.unshift({ id: uid(), kind: kind, text: text, credits: -n, at: Date.now() });
      state.credits.usage = state.credits.usage.slice(0, MAX_USAGE);
      save();
      return true;
    },
    /* ----- daily free uses (same for every country) -----
       Check: 5 a day, AI Voice Check: 3 a day, for guests and logged-in users alike.
       They come back at midnight in the visitor's own time zone (the device clock),
       so Japan resets at Japan's midnight, New York at New York's, and so on.
       Kept in this browser only: clearing site data also resets them (needs a server to enforce). */
    FREE_CHECK: FREE_CHECK,
    FREE_AI: FREE_AI,
    freeCheckLeft: function () { return server ? Math.max(0, server.freeCheck || 0) : Math.max(0, FREE_CHECK - today().check); },
    useFreeCheck: function () {
      if (api.freeCheckLeft() <= 0) return false;
      if (server) { server.freeCheck--; serverCharge("check"); return true; }
      today().check++; save(); return true;
    },
    freeAiLeft: function () { return server ? Math.max(0, server.freeAi || 0) : Math.max(0, FREE_AI - today().ai); },
    useFreeAi: function () {
      if (api.freeAiLeft() <= 0) return false;
      if (server) { server.freeAi--; serverCharge("ai"); return true; }
      today().ai++; save(); return true;
    },
    /* AI Voice Check after today's free ones: COST_AI credits (logged-in accounts only, the server charges). */
    COST_AI: COST_AI,
    canPayAi: function () { return !!(server && state.credits.balance >= COST_AI); },
    payAi: function (text) {
      if (!api.canPayAi()) return false;
      state.credits.balance -= COST_AI; save();
      serverCharge("ai", text);
      return true;
    },
    /* Native voice feedback requests. id is a long random code: the site asks the
       request sheet only for its own codes, so nobody can guess another learner's reply.
       reply (from the sheet, once "Done"): { audio: Drive file id, comment, at }. */
    /* extra (optional): { kind: "custom", preset } for a written question from Check (2026-11-30). */
    addRequest: function (text, ask, extra) {
      var paid = pendingReq && pendingReq.text === text;
      var id = paid ? pendingReq.id : longId();
      pendingReq = null;
      var req = { id: id, text: text, ask: ask || "", status: "waiting", at: Date.now() };
      if (state.user) req.owner = state.user.email;
      if (paid && server) req.srv = true; /* charge() made the same row on the server */
      if (extra) Object.keys(extra).forEach(function (k) { req[k] = extra[k]; });
      state.requests.unshift(req);
      state.requests = state.requests.slice(0, 50);
      save();
      return req;
    },
    /* Replies fetched from the sheet: [{ id, status, audio?, comment? }]. Returns how many are newly answered. */
    applyReplies: function (list) {
      var fresh = 0;
      (list || []).forEach(function (r) {
        var q = state.requests.filter(function (x) { return x.id === r.id; })[0];
        if (!q) return;
        if (r.status === "done") {
          if (q.status !== "done") {
            fresh++; q.seen = false;
            api.notify({ id: "reply-" + q.id, kind: q.kind === "custom" ? "custom" : "voice", text: q.text || "", note: r.comment || "", fix: r.fixed || "", href: "#my-native" });
          }
          q.status = "done";
          q.reply = { audio: r.audio || "", comment: r.comment || "", fixed: r.fixed || "", at: q.reply && q.reply.at || Date.now() };
        }
      });
      save();
      return fresh;
    },
    /* kind "custom" | "voice": only the list on screen (2026-12-22) */
    markRepliesSeen: function (kind) {
      var any = false;
      state.requests.forEach(function (q) { if (q.status === "done" && q.seen === false && (!kind || (q.kind === "custom" ? "custom" : "voice") === kind)) { q.seen = true; any = true; } });
      if (any) save();
    },
    /* ----- bell notifications (2026-12-10) -----
       Kept in this browser, one list per account (owner = email). id makes each event appear once. */
    notifList: function () {
      var me = state.user ? state.user.email : null;
      /* 2026-12-15: sentence-correction ("fix") notices removed: operator sheet reviews are not learner requests. */
      if ((state.notifs || []).some(function (n) { return n.kind === "fix"; })) { state.notifs = state.notifs.filter(function (n) { return n.kind !== "fix"; }); save(); }
      return (state.notifs || []).filter(function (n) { return me && n.owner === me; });
    },
    unreadCount: function () { return api.notifList().filter(function (n) { return !n.read; }).length; },
    notify: function (n) {
      if (!state.user || !n || !n.id) return false;
      state.notifs = state.notifs || [];
      var me = state.user.email;
      if (state.notifs.some(function (x) { return x.id === n.id && x.owner === me; })) return false;
      /* newly corrected sentences: an unread notice grows instead of a second one (2026-12-29) */
      if (n.kind === "fixed") state.notifs = state.notifs.filter(function (x) {
        if (x.owner !== me || x.kind !== "fixed" || x.read) return true;
        n.count = (n.count || 1) + (x.count || 1);
        if ((x.what || "fix") !== (n.what || "fix")) n.what = "mix";
        return false;
      });
      n.owner = me; n.at = n.at || Date.now(); n.read = false;
      state.notifs.unshift(n);
      state.notifs = state.notifs.slice(0, 200);
      save(); changed();
      return true;
    },
    markNotifRead: function (id) {
      var me = state.user && state.user.email, any = false;
      (state.notifs || []).forEach(function (n) { if (n.owner === me && (!id || n.id === id) && !n.read) { n.read = true; any = true; } });
      if (any) { save(); changed(); }
    },
    markRefunded: function (id) {
      (state.requests || []).forEach(function (q) { if (q.id === id) q.refundedAt = Date.now(); });
      save(); changed();
    },
    /* reports this browser sent, so the bell can tell the learner when one was handled */
    addReport: function (r) {
      state.reports = state.reports || [];
      r.owner = state.user ? state.user.email : ""; r.at = Date.now(); r.done = false;
      state.reports.unshift(r);
      state.reports = state.reports.slice(0, 50);
      /* 2026-12-15: also a hidden History row (kind "report"), so My page › Reports shows it on every device */
      if (state.user) api.addHistory({ kind: "report", rkind: r.kind, rid: r.id, text: r.text || "" });
      save();
    },
    /* every report of this account: this browser's list + the History rows from other devices, newest first */
    myReports: function () {
      var me = state.user ? state.user.email : null, seen = {}, out = [], st = state.reportStatus || {};
      if (!me) return out;
      (state.reports || []).forEach(function (r) { if (r.owner === me && !seen[r.id]) { seen[r.id] = 1; out.push({ id: r.id, kind: r.kind, text: r.text, at: r.at, done: r.done || !!(st[r.id] && st[r.id].done), note: st[r.id] ? st[r.id].note : "" }); } });
      (state.history || []).forEach(function (e) {
        if (e.kind !== "report" || !e.rid || seen[e.rid]) return;
        seen[e.rid] = 1; out.push({ id: e.rid, kind: e.rkind, text: e.text, at: e.at, done: !!(st[e.rid] && st[e.rid].done), note: st[e.rid] ? st[e.rid].note : "" });
      });
      return out.sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    },
    openReports: function () { return api.myReports().filter(function (r) { return !r.done; }); },
    reportDone: function (id, note) {
      (state.reports || []).forEach(function (r) { if (r.id === id) r.done = true; });
      state.reportStatus = state.reportStatus || {};
      state.reportStatus[id] = { done: true, note: note || "" };
      save();
    },
    /* Everything the user checked (Check and Voice Feedback), newest first. Logged-in only. */
    /* 2026-12-15: the same sentence + tone checked earlier today (Korea date) is checked again for free */
    /* checkedToday(text) without a tone: checked today in any tone (2026-12-22: other tones are free too) */
    checkedToday: function (text, preset) {
      var any = arguments.length < 2;
      function day(t) { try { return new Date(t).toLocaleDateString("en-CA", { timeZone: "Asia/Seoul" }); } catch (e) { return new Date(t).toDateString(); } }
      var d = day(Date.now()), p = preset || null;
      return (state.history || []).some(function (e) { return e.kind === "check" && e.text === text && (any || (e.preset || null) === p) && e.at && day(e.at) === d; });
    },
    addHistory: function (entry) {
      if (!state.user) return;
      entry.id = server ? uuid() : uid(); entry.at = Date.now(); entry.owner = state.user.email;
      if (server) { entry.srv = true; if (A()) A().addHistory(entry); }
      state.history.unshift(entry);
      state.history = state.history.slice(0, MAX_HISTORY);
      save();
      return entry;
    },
    /* 2026-12-23: remove one record. Real accounts: the server row goes first, so it cannot come back on the next visit. */
    removeHistory: function (id) {
      var gone = server && A() && A().removeHistory ? A().removeHistory(id) : Promise.resolve(true);
      return gone.then(function (ok) {
        if (ok) { sync(); state.history = (state.history || []).filter(function (e) { return e.id !== id; }); save(); }
        return ok;
      });
    },
    topUp: function (pack) {
      if (server) return false; /* real accounts: no demo top-up (payments come later) */
      state.credits.balance += pack.credits;
      state.credits.purchases.unshift({ id: uid(), kind: "topup", credits: pack.credits, amount: pack.price, at: Date.now() });
      save();
    },

    /* ----- saved notes (오답노트) ----- */
    /* source: "check" (Check page, the default) or "voice" (AI Voice Check). */
    findNote: function (text, source) {
      var src = source || "check";
      return state.notes.filter(function (n) { return n.text === text && (n.source || "check") === src; })[0] || null;
    },
    /* Adds or updates a note for this sentence. bookmarked: user pressed "Save to notes". */
    saveNote: function (result, text, situation, bookmarked, source) {
      var existing = api.findNote(text, source);
      var note = existing || { id: server ? uuid() : uid(), bookmarked: false };
      note.source = source || "check";
      if (state.user) note.owner = state.user.email;
      note.text = text;
      note.corrected = result.correctedText;
      note.issues = result.issues.map(function (i) { return { rule: i.rule, wrong: i.wrong, right: i.right, card: i.card, confidence: i.confidence }; });
      note.advice = result.advice.slice();
      note.level = result.context.level;
      note.situation = { preset: situation.preset || null, text: situation.text || "" };
      note.bookmarked = note.bookmarked || !!bookmarked;
      note.savedAt = Date.now();
      if (!existing) state.notes.unshift(note);
      state.notes = state.notes.slice(0, MAX_NOTES);
      if (server) {
        if (!/^[0-9a-f-]{36}$/.test(note.id)) note.id = uuid();
        note.srv = true; if (A()) A().saveNote(note);
      }
      save();
      return note;
    },
    removeNote: function (id) {
      if (server && A()) A().removeNote(id);
      state.notes = state.notes.filter(function (n) { return n.id !== id; });
      save();
    }
  };

  /* sync() once at the start of every outside call (not in the calls these functions make to each other) */
  var depth = 0;
  Object.keys(api).forEach(function (k) {
    var f = api[k];
    if (typeof f !== "function") return;
    api[k] = function () {
      if (!depth) sync();
      depth++;
      try { return f.apply(api, arguments); } finally { depth--; }
    };
  });
  /* the other tab saved something: show it here too (bell number, credits) */
  if (root.addEventListener) root.addEventListener("storage", function (e) { if (e.key === KEY && sync()) changed(); });

  root.JE = root.JE || {};
  root.JE.state = api;
})(this);
