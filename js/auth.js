/*
 * auth.js — real accounts with Supabase (2026-12-01).
 *
 * Login: Google, or a one-time login link by email (Apple later). The browser only knows the public
 * "publishable" key; every table is locked so a learner reads only their own rows, and credits /
 * free uses change ONLY through the server function charge() (see supabase/schema.sql).
 *
 * While logged in, js/state.js takes the balance, the credit history and today's free uses from here.
 * History, saved notes and the native-request list are saved on the server too (2026-12-01), so they show
 * on every device the learner logs in from.
 * If the Supabase library can't load, the site keeps working as a guest.
 */
(function (root) {
  "use strict";
  var SB_URL = "https://mgzhnxntdqwlautwzrhu.supabase.co";
  var SB_KEY = "sb_publishable_Ysb7orGhf80hmWYNMmAcmg_f87O8Bxy"; /* public by design */
  var BACK_KEY = "nk_back_hash";

  /* 2026-12-22: ad links look like nuancekorean.com/?from=ph-insta. Only that name is kept here (30 days), and it is
     saved on the account once, right after sign-up (server: note_source). It is removed from the address bar. */
  var FROM_KEY = "nk_from_v1";
  (function () {
    var m = /[?&]from=([A-Za-z0-9_-]{1,32})(?=&|$)/.exec(location.search);
    if (!m) return;
    try { localStorage.setItem(FROM_KEY, JSON.stringify({ s: m[1].toLowerCase(), at: Date.now() })); } catch (e) {}
    try {
      var rest = location.search.slice(1).split("&").filter(function (x) { return x && x.indexOf("from=") !== 0; }).join("&");
      history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "") + location.hash);
    } catch (e) {}
  })();
  function sendSource() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(FROM_KEY) || "null"); } catch (e) {}
    if (!d || !d.s) return;
    function done() { try { localStorage.removeItem(FROM_KEY); } catch (e) {} }
    if (Date.now() - d.at > 30 * 864e5) { done(); return; }
    sb.rpc("note_source", { p_from: d.s }).then(function (r) { if (!r.error) done(); }, function () {});
  }

  var sb = null;
  try {
    if (root.supabase && root.supabase.createClient) {
      sb = root.supabase.createClient(SB_URL, SB_KEY, {
        auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
    }
  } catch (e) { sb = null; }

  var listeners = [], current = null, loadedFor = null, shownFor = null;
  function notify(evt) { listeners.forEach(function (f) { try { f(evt); } catch (e) {} }); }
  function tz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch (e) { return "UTC"; } }
  /* Where Google / the email link brings the learner back: this page without the #hash (the hash is restored after). */
  function backUrl() { return location.origin + location.pathname; }
  function remember() { try { sessionStorage.setItem(BACK_KEY, location.hash || "#check"); } catch (e) {} }
  function hasBack() { try { return !!sessionStorage.getItem(BACK_KEY); } catch (e) { return false; } }
  function restoreUrl() {
    var back = "#check";
    try { back = sessionStorage.getItem(BACK_KEY) || location.hash || "#check"; sessionStorage.removeItem(BACK_KEY); } catch (e) {}
    if (/[?&](code|error)=/.test(location.search)) history.replaceState(null, "", backUrl() + back);
    return back;
  }

  function ST() { return root.JE && root.JE.state; }

  /* Profile + today's free uses + credit history → state.js */
  function load(user, why) {
    if (!sb || !user) return Promise.resolve();
    return Promise.all([
      sb.from("profiles").select("credits, created_at").eq("id", user.id).maybeSingle(),
      sb.rpc("free_left", { tz: tz() }),
      sb.from("credit_ledger").select("id, delta, kind, note, created_at").order("created_at", { ascending: false }).limit(100),
      sb.from("history").select("id, kind, data, created_at").order("created_at", { ascending: false }).limit(500),
      sb.from("notes").select("id, source, text, data, bookmarked, saved_at").order("saved_at", { ascending: false }).limit(200),
      sb.from("requests").select("id, kind, text, ask, preset, created_at, refunded_at, cost").order("created_at", { ascending: false }).limit(50)
    ]).then(function (r) {
      var prof = r[0].data, free = r[1].data || {}, ledger = r[2].data || [];
      /* null = could not read (keep what this browser has); [] = really empty */
      var hist = r[3].error ? null : r[3].data || [], notes = r[4].error ? null : r[4].data || [], reqs = r[5].error ? null : r[5].data || [];
      if (!prof) return;
      if (!current || current.id !== user.id) return; /* logged out or switched while this was loading (2026-12-30) */
      var st = ST();
      if (st) st.serverSet({
        id: user.id, email: user.email, joinedAt: Date.parse(prof.created_at) || Date.now(),
        credits: prof.credits, freeCheck: free.free_check, freeAi: free.free_ai, ledger: ledger,
        history: hist, notes: notes, requests: reqs
      });
      /* 2026-12-30: Supabase says SIGNED_IN again each time the learner comes back to this tab. The numbers above are fresh,
         but the page is not redrawn then: that wiped the answer on the screen. */
      if (why === "back" && shownFor === user.id) return;
      shownFor = user.id;
      notify(why && why !== "back" ? why : "loaded");
    });
  }

  if (sb) {
    sb.auth.onAuthStateChange(function (event, session) {
      var u = session && session.user;
      current = u || null;
      /* Supabase asks not to call it again inside this callback: do the loading a moment later. */
      setTimeout(function () {
        if (u) {
          /* this browser still shows another account: clear it before loading this one (2026-12-30) */
          var old = ST() && ST().get().user;
          if (old && old.server && old.id !== u.id) ST().serverClear();
          var first = loadedFor !== u.id;
          loadedFor = u.id;
          if (first) sendSource();
          /* Back from Google / the email link: return to the screen the learner was on. */
          if (event === "SIGNED_IN" && hasBack()) { var back = restoreUrl(); if (location.hash !== back) location.hash = back; }
          if (first || event === "SIGNED_IN" || event === "USER_UPDATED") load(u, !first && event === "SIGNED_IN" ? "back" : event === "SIGNED_IN" ? "signedIn" : "loaded");
        } else {
          loadedFor = null; shownFor = null;
          if (/[?&](code|error)=/.test(location.search)) restoreUrl();
          var st = ST();
          if (st && st.serverClear()) notify("signedOut");
        }
      }, 0);
    });
  }

  var api = {
    available: !!sb,
    user: function () { return current; },
    onChange: function (f) { listeners.push(f); },
    google: function () {
      if (!sb) return Promise.resolve({ error: { message: "unavailable" } });
      remember();
      return sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: backUrl() } });
    },
    emailLink: function (email) {
      if (!sb) return Promise.resolve({ error: { message: "unavailable" } });
      remember();
      return sb.auth.signInWithOtp({ email: email, options: { emailRedirectTo: backUrl(), shouldCreateUser: true } });
    },
    /* 2026-12-12: the same email also carries a one-time code; typing it logs in on any device or browser (no PKCE link needed). */
    verifyCode: function (email, code) {
      if (!sb) return Promise.resolve({ error: { message: "unavailable" } });
      return sb.auth.verifyOtp({ email: email, token: code, type: "email" });
    },
    signOut: function () { return sb ? sb.auth.signOut() : Promise.resolve(); },
    /* kind: check / ai / voice / custom. Resolves the server's answer ({ok, credits, free_check, free_ai} or {ok:false, error}). */
    charge: function (kind, note, req) {
      if (!sb) return Promise.resolve({ ok: false, error: "unavailable" });
      return sb.rpc("charge", { kind: kind, tz: tz(), note: note ? String(note).slice(0, 300) : null, p_req: req || null })
        .then(function (r) { return r.error ? { ok: false, error: r.error.message } : r.data; },
              function () { return { ok: false, error: "network" }; });
    },
    /* ---- history / notes on the server (only the owner can read or write their rows) ---- */
    addHistory: function (entry) {
      if (!sb || !current) return Promise.resolve(false);
      var data = {}; for (var k in entry) if (k !== "srv" && k !== "owner") data[k] = entry[k];
      return sb.from("history").insert({ id: entry.id, kind: entry.kind === "voice" ? "voice" : "check", data: data, created_at: new Date(entry.at).toISOString() })
        .then(function (r) { return !r.error; }, function () { return false; });
    },
    saveNote: function (note) {
      if (!sb || !current) return Promise.resolve(false);
      var data = {}; for (var k in note) if (k !== "srv" && k !== "owner") data[k] = note[k];
      return sb.from("notes").upsert({ id: note.id, source: note.source || "check", text: note.text, data: data, bookmarked: !!note.bookmarked, saved_at: new Date(note.savedAt || Date.now()).toISOString() }, { onConflict: "user_id,source,text" })
        .then(function (r) { return !r.error; }, function () { return false; });
    },
    removeHistory: function (id) {
      if (!sb || !current) return Promise.resolve(false);
      return sb.from("history").delete().eq("id", id).then(function (r) { return !r.error; }, function () { return false; });
    },
    removeNote: function (id) {
      if (!sb || !current) return Promise.resolve(false);
      return sb.from("notes").delete().eq("id", id).then(function (r) { return !r.error; }, function () { return false; });
    },
    /* 1:1 lessons booked on Cal.com (2026-12-15): rows the cal-webhook function saved for this login email. */
    lessons: function () {
      if (!sb || !current) return Promise.resolve({ ok: false, error: "not_logged_in" });
      return sb.from("lessons").select("uid,event_slug,minutes,start_at,end_at,status,paid,meet_url,replaced_by,cancelled_by,refund_status").order("start_at", { ascending: false }).limit(100)
        .then(function (r) { return r.error ? { ok: false, error: r.error.message } : { ok: true, rows: r.data || [] }; },
              function () { return { ok: false, error: "network" }; });
    },
    /* any server function this account may call (refundable, request_refund …) */
    rpc: function (name, args) {
      if (!sb || !current) return Promise.resolve({ ok: false, error: "not_logged_in" });
      return sb.rpc(name, args || {}).then(function (r) { return r.error ? { ok: false, error: r.error.message } : r.data; },
                                           function () { return { ok: false, error: "network" }; });
    },
    /* PayPal credit packs (2026-12-23): the paypal-pay Edge Function. pay({do:"create"|"capture"|"refund", …}) */
    pay: function (body) {
      if (!sb || !current) return Promise.resolve({ ok: false, error: "login" });
      body.back = backUrl();
      return sb.functions.invoke("paypal-pay", { body: body }).then(function (r) {
        var ctx = r.error && r.error.context;
        if (ctx && typeof ctx.json === "function") /* 4xx/5xx: the function's own error code */
          return ctx.json().then(function (b) { return b && b.error ? b : { ok: false, error: "network" }; },
            function () { return { ok: false, error: "network" }; });
        return r.error ? { ok: false, error: "network" } : (r.data || { ok: false, error: "network" });
      }, function () { return { ok: false, error: "network" }; });
    },
    refresh: function () { return current ? load(current, "loaded") : Promise.resolve(); },
    /* Only the paid native requests, without redrawing the page: a request sent from another device shows up here
       while this page stays open (2026-12-15 owner test). null = could not read. */
    myRequests: function () {
      if (!sb || !current) return Promise.resolve(null);
      var me = current.id;
      return sb.from("requests").select("id, kind, text, ask, preset, created_at, refunded_at, cost").order("created_at", { ascending: false }).limit(50)
        .then(function (r) { return r.error || !current || current.id !== me ? null : r.data || []; }, function () { return null; });
    },
    deleteMe: function () {
      if (!sb) return Promise.resolve({ error: { message: "unavailable" } });
      return sb.rpc("delete_me").then(function (r) {
        if (r.error) return r;
        return sb.auth.signOut().then(function () { return {}; });
      });
    }
  };

  root.JE = root.JE || {};
  root.JE.auth = api;
})(this);
