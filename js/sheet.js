/*
 * sheet.js — connects Check to the teacher's Google Sheet (google/Code.gs).
 *
 *   JE.sheet.log(entry)   a Check (sentence, tone, site answer, the cards shown). No name or email.
 *                         The sheet keeps one row per sentence + tone and counts the checks (2026-12-04).
 *   JE.sheet.find(text, preset)  the teacher's judged answer for this sentence, or null.
 *   JE.sheet.onUpdate(fn) called when a newer list arrives from the sheet.
 *   JE.TRENDING           replaced with the sheet's top 5 of the last 3 months (see applyTrending).
 *
 * SHEET_URL: the Apps Script web app URL (ends in /exec). Empty = the sheet is off
 * and the site works exactly as before.
 * The judged list is cached in localStorage so it shows at once on the next visit.
 * Later this moves to the `queries` / `reviews` tables (CLAUDE.md §4).
 */
(function (root) {
  "use strict";
  var SHEET_URL = "https://script.google.com/macros/s/AKfycbzUxDtSp_BLRdAM9EmqkSlJrQBNFzPgTOqElv3YFB8GqKzB2zcHbyW7qDUkOiY39EYQsg/exec";
  var CACHE_KEY = "nk_sheet_confirmed_v1";

  var TREND_KEY = "nk_sheet_trending_v1", TREND_TOP = 5;
  var LEARNED_KEY = "nk_sheet_learned_v1"; /* word rules the teacher approved in the sheet popup (2026-12-22) */
  var items = [], listeners = [], trend = null;
  function useLearned(list) { var A = root.JE && root.JE.analyzer; if (A && A.setLearned) A.setLearned(list); }
  try { useLearned(JSON.parse(localStorage.getItem(LEARNED_KEY) || "[]")); } catch (e) { /* storage off */ }
  try { items = JSON.parse(localStorage.getItem(CACHE_KEY) || "[]") || []; } catch (e) { items = []; }
  try { trend = JSON.parse(localStorage.getItem(TREND_KEY) || "null"); } catch (e) { trend = null; }
  /* The hand-picked list in data/trending.js, used when the sheet has no data yet. */
  var SAMPLE = (root.JE && root.JE.TRENDING) || { source: "sample", windowDays: 90, items: [] };

  /* Same sentence = same matchKey(). Keep identical to google/Code.gs:
     spaces and sentence-end punctuation are ignored, Tone & relationship + Ending Nuance must
     match (old keys friend/family/work map to casual/formal; Custom is not a situation).
     The UI language is not part of the key. */
  function normText(t) {
    return String(t == null ? "" : t)
      .replace(/[\uFF01-\uFF5E]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); })
      .replace(/\u3002/g, ".")
      .replace(/\s+/g, " ")
      .replace(/\s+([.,!?~\u2026])/g, "$1")
      .replace(/[\s.,!?~\u2026]+$/, "")
      .trim();
  }
  var OLD_PRESET = { friend: "casual", family: "casual", work: "formal", custom: "" };
  function normPreset(p) {
    p = String(p == null ? "" : p).trim().toLowerCase();
    if (OLD_PRESET.hasOwnProperty(p)) return OLD_PRESET[p];
    var i = p.indexOf("+"), tone = i < 0 ? p : p.slice(0, i), nu = i < 0 ? "" : p.slice(i + 1);
    if (nu === "custom") nu = "";
    return nu ? tone + "+" + nu : tone;
  }
  function matchKey(text, preset) {
    return normText(text) + "\u0000" + normPreset(preset);
  }

  /* Every POST carries a random id for this browser (cid). The sheet script uses it only to limit how many
     rows one browser can add per hour (anti-spam, 2026-12-01). It is not saved in the sheet. */
  function clientId() {
    var k = "nk_cid_v1", id = "";
    try { id = root.localStorage.getItem(k) || ""; } catch (e) {}
    if (!/^[a-z0-9]{12,40}$/.test(id)) {
      id = (root.JE && root.JE.state && root.JE.state.longId) ? root.JE.state.longId() : Math.random().toString(36).slice(2) + Date.now().toString(36);
      id = id.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 40);
      try { root.localStorage.setItem(k, id); } catch (e) {}
    }
    return id;
  }
  function payload(obj) { obj.cid = clientId(); return JSON.stringify(obj); }

  function log(entry) {
    if (!SHEET_URL || !root.fetch) return;
    try {
      /* text/plain + no-cors: a "simple" request Apps Script accepts from any page. We don't need the reply. */
      fetch(SHEET_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: payload(entry) })
        .catch(function () {});
    } catch (e) { /* offline or blocked: the check still works */ }
  }

  /* What the learner chose under the answer (word, particle, meaning, when) → column N of the same row (2027-01-01).
     Sent a few seconds after the last choice, so a changed mind sends only the last one. No name or email. */
  var picks = {}, pickSent = {}, pickTimer = null;
  function choice(text, preset, id, p) {
    if (!SHEET_URL || !root.fetch || !text) return;
    var k = text + "\u0000" + (preset || ""), g = picks[k] = picks[k] || { text: text, preset: preset || "", list: {} };
    if (p && pickSent[k + "\u0000" + id] !== JSON.stringify(p)) g.list[id] = p; else delete g.list[id];
    clearTimeout(pickTimer); pickTimer = setTimeout(sendPicks, 6000);
  }
  function sendPicks() {
    clearTimeout(pickTimer); pickTimer = null;
    var all = picks; picks = {};
    Object.keys(all).forEach(function (k) {
      var g = all[k], ids = Object.keys(g.list).slice(0, 8);
      if (!ids.length) return;
      ids.forEach(function (id) { pickSent[k + "\u0000" + id] = JSON.stringify(g.list[id]); });
      try {
        fetch(SHEET_URL, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain;charset=utf-8" },
          body: payload({ type: "choice", text: g.text, preset: g.preset, picks: ids.map(function (id) { return g.list[id]; }) }) }).catch(function () {});
      } catch (e) {}
    });
  }
  if (root.addEventListener) root.addEventListener("pagehide", sendPicks);

  /* Trending #1–#5: the sheet's most-checked sentences (last 3 months). Empty slots are
     filled from the sample list and marked sample:true. No sheet data → the sample list. */
  function applyTrending() {
    root.JE = root.JE || {};
    var live = trend && Array.isArray(trend.items) ? trend.items.filter(function (x) { return x && x.text; }) : [];
    if (!live.length) { root.JE.TRENDING = { source: "sample", windowDays: SAMPLE.windowDays || 90, updatedAt: null, items: SAMPLE.items.slice(0, TREND_TOP) }; return; }
    /* 2026-12-22 (owner): one place per sentence (tones added together, the most-checked tone is shown),
       and the site's own example sentences (data/trending.js, exclude) don't count. */
    var list = [], seen = {};
    (SAMPLE.exclude || []).forEach(function (t) { seen[normText(t)] = {}; });
    live.forEach(function (x) {
      var k = normText(x.text);
      if (seen[k]) { seen[k].count += x.count || 0; return; }
      seen[k] = { text: x.text, preset: x.preset || null, count: x.count || 0 }; list.push(seen[k]);
    });
    list = list.sort(function (a, b) { return b.count - a.count; }).slice(0, TREND_TOP);
    /* a sample that repeats a listed sentence's word (커피을 …) adds nothing new (2026-12-23) */
    function words(t) { return normText(t).split(" ").filter(function (w) { return w.length > 2; }); }
    function repeats(t) { return words(t).some(function (w) { return list.some(function (y) { return words(y.text).indexOf(w) >= 0; }); }); }
    SAMPLE.items.forEach(function (x) {
      if (list.length < TREND_TOP && !seen[normText(x.text)] && !repeats(x.text)) list.push({ text: x.text, preset: x.preset || null, count: null, sample: true });
    });
    root.JE.TRENDING = { source: "traffic", windowDays: trend.windowDays || 90, updatedAt: trend.updatedAt || null, items: list };
  }

  /* Native voice request: the recording (base64) + sentence + note go to google/Code.gs,
     which saves the file in the Drive folder and adds a "To do" row to the request sheet. */
  function sendRequest(req) {
    if (!SHEET_URL || !root.fetch) return Promise.resolve(false);
    function post(audio, mime) {
      req.type = "voiceRequest"; req.audio = audio || ""; req.mime = mime || "";
      return fetch(SHEET_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: payload(req) })
        .then(function () { return true; }, function () { return false; });
    }
    if (!req.audioUrl) return post();
    return fetch(req.audioUrl).then(function (r) { return r.blob(); }).then(function (blob) {
      return new Promise(function (ok) {
        var fr = new FileReader();
        fr.onload = function () { ok(String(fr.result).split(",")[1] || ""); };
        fr.onerror = function () { ok(""); };
        fr.readAsDataURL(blob);
      }).then(function (b64) { delete req.audioUrl; return post(b64, blob.type); });
    }, function () { delete req.audioUrl; return post(); });
  }

  /* Custom question from Check (3 credits): one "To do" row in the "Custom questions" tab. */
  function sendCustom(req) {
    if (!SHEET_URL || !root.fetch) return Promise.resolve(false);
    req.type = "customQuestion";
    return fetch(SHEET_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: payload(req) })
      .then(function () { return true; }, function () { return false; });
  }

  /* ---------- outbox for paid native requests (2026-12-23) ----------
     The sheet's answer to a POST can't be read (no-cors), so a request stays in localStorage until ?replies=<id> lists it.
     Sending twice is safe: the sheet skips an id it already has and refuses an id that was not paid.
     paid: true = the server took the credits. After 47 hours it is dropped (the sheet takes requests up to 2 days old;
     a request without an answer gets its credits back after 72 hours anyway). Recordings are read from js/audiostore.js. */
  var OUT_KEY = "nk_outbox_v1", OUT_MAX_AGE = 47 * 3600000, OUT_WAIT = 60000, flushing = false;
  function outbox() { try { return JSON.parse(localStorage.getItem(OUT_KEY) || "[]") || []; } catch (e) { return []; } }
  function saveOutbox(l) { try { if (l.length) localStorage.setItem(OUT_KEY, JSON.stringify(l)); else localStorage.removeItem(OUT_KEY); } catch (e) { /* storage off */ } }
  var filesOf = {}; /* attachments of this visit */
  function done(id) {
    if (memory[id] && memory[id].files && root.JE.audio && root.JE.audio.remove) root.JE.audio.remove("files-" + id);
    delete memory[id]; delete filesOf[id];
    saveOutbox(outbox().filter(function (x) {
      if (x.id === id && x.files && root.JE.audio && root.JE.audio.remove) root.JE.audio.remove("files-" + id);
      return x.id !== id;
    }));
  }
  function filesFor(it) {
    if (!it.files) return Promise.resolve([]);
    if (filesOf[it.id]) return Promise.resolve(filesOf[it.id]);
    return (root.JE.audio ? root.JE.audio.get("files-" + it.id) : Promise.resolve(null)).then(function (b) { return b ? b.text().then(JSON.parse) : []; }).catch(function () { return []; });
  }
  var memory = {}; /* this visit's requests, when storage is off */
  /* 2026-12-23 also for reports ("report", "siteReport": looked up with ?reports=) and "waitlist" (no lookup; the sheet skips
     the same email + pack). Those need no payment, so they are ready at once and wait up to 7 days. Attachments stay in IndexedDB. */
  function isFree(type) { return /^(report|siteReport|waitlist|moneyRefund)$/.test(type); }
  function queue(type, req, files) {
    var it = { id: req.id, type: type, req: req, learner: req.learner || "", at: Date.now(), last: 0, tries: 0, paid: isFree(type) };
    if (files && files.length) {
      it.files = true; filesOf[it.id] = files;
      if (root.JE.audio) root.JE.audio.putBlob("files-" + it.id, new Blob([JSON.stringify(files)], { type: "application/json" }));
    }
    memory[it.id] = it;
    saveOutbox(outbox().filter(function (x) { return x.id !== it.id; }).concat([it]).slice(-20));
  }
  function markOut(id, k, v) { if (memory[id]) memory[id][k] = v; var l = outbox(); l.forEach(function (x) { if (x.id === id) x[k] = v; }); saveOutbox(l); }
  function queuePaid(id) { markOut(id, "paid", true); }
  function sendQueued(id, audioUrl) {
    var it = outbox().filter(function (x) { return x.id === id; })[0] || memory[id];
    if (!it) return Promise.resolve(false);
    markOut(id, "last", Date.now()); markOut(id, "tries", (it.tries || 0) + 1);
    var req = JSON.parse(JSON.stringify(it.req));
    if (it.type === "customQuestion") return sendCustom(req);
    if (it.type === "report") return sendReport(req);
    if (it.type === "waitlist") return sendWaitlist(req).then(function (ok) { if (ok) done(id); return ok; });
    if (it.type === "moneyRefund") return moneyRefund(id).then(function (d) { if (d && d.ok) done(id); return !!(d && d.ok); });
    if (it.type === "siteReport") return filesFor(it).then(function (fl) { req.files = fl; return sendSiteReport(req); });
    if (audioUrl) { req.audioUrl = audioUrl; return sendRequest(req); }
    return (root.JE.audio ? root.JE.audio.get(id) : Promise.resolve(null)).then(function (blob) {
      if (!blob) return false; /* no recording in this browser: don't send an empty request */
      var u = URL.createObjectURL(blob); req.audioUrl = u;
      return sendRequest(req).then(function (ok) { URL.revokeObjectURL(u); return ok; });
    });
  }
  /* Looks up this learner's waiting requests in the sheet: there → done; clearly missing → send again.
     paidIds: request ids the account server lists (made together with the charge), or null when unknown. */
  function flushQueue(learner, paidIds) {
    if (flushing || !SHEET_URL || !root.fetch) return Promise.resolve(0);
    var now = Date.now(), all = outbox(), fresh = all.filter(function (x) { return now - x.at < (isFree(x.type) ? 7 * 86400000 : OUT_MAX_AGE) && (x.tries || 0) < 15; });
    if (fresh.length !== all.length) saveOutbox(fresh);
    (paidIds || []).forEach(function (id) { if (fresh.some(function (x) { return x.id === id && !x.paid; })) queuePaid(id); });
    /* a report with attachments may still be uploading: wait 5 minutes before asking about it (the sheet can't skip a double report) */
    var mine = outbox().filter(function (x) { return x.paid && (x.type === "waitlist" || x.learner === learner) && now - x.last > (x.type === "siteReport" ? 5 : 1) * OUT_WAIT; });
    if (!mine.length) return Promise.resolve(0);
    flushing = true;
    function lookup(param, key, list) { /* → the ones the sheet clearly does not have */
      if (!list.length) return Promise.resolve([]);
      return fetch(SHEET_URL + "?" + param + "=" + encodeURIComponent(list.map(function (x) { return x.id; }).join(",")) + "&t=" + now)
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d || !Array.isArray(d[key])) return []; /* no clear answer: try later */
          var there = {}; d[key].forEach(function (x) { there[x.id] = true; });
          list.forEach(function (x) { if (there[x.id]) done(x.id); });
          return list.filter(function (x) { return !there[x.id]; });
        }, function () { return []; });
    }
    function kind(re) { return mine.filter(function (x) { return re.test(x.type); }); }
    return Promise.all([lookup("replies", "replies", kind(/^(voiceRequest|customQuestion)$/)), lookup("reports", "reports", kind(/^(report|siteReport)$/))])
      .then(function (r) {
        var missing = r[0].concat(r[1], kind(/^(waitlist|moneyRefund)$/));
        return missing.reduce(function (p, x) { return p.then(function () { return sendQueued(x.id, ""); }); }, Promise.resolve()).then(function () { return missing.length; });
      })
      .then(function (n) { flushing = false; return n; }, function () { flushing = false; return 0; });
  }
  function clearQueue() { outbox().forEach(function (x) { done(x.id); }); memory = {}; filesOf = {}; saveOutbox([]); }

  /* Report a problem (2026-11-30): one "To do" row in the "Reports" tab. No name or email. */
  function sendReport(rep) {
    if (!SHEET_URL || !root.fetch) return Promise.resolve(false);
    rep.type = "report";
    return fetch(SHEET_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: payload(rep) })
      .then(function () { return true; }, function () { return false; });
  }

  /* More › Report (2026-12-01): message + area + attachments (base64) → "Site reports" tab + Drive folder. */
  function sendSiteReport(rep) {
    if (!SHEET_URL || !root.fetch) return Promise.resolve(false);
    rep.type = "siteReport";
    return fetch(SHEET_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: payload(rep) })
      .then(function () { return true; }, function () { return false; });
  }

  /* Pricing › Notify me (2026-12-02): email + pack → "Waitlist" tab (demand check before payments open). */
  function sendWaitlist(w) {
    if (!SHEET_URL || !root.fetch) return Promise.resolve(false);
    w.type = "waitlist";
    return fetch(SHEET_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: payload(w) })
      .then(function () { return true; }, function () { return false; });
  }

  /* Replies for this browser's own requests (by their random ids). Resolves [] on any error. */
  function fetchReplies(ids) {
    ids = (ids || []).filter(Boolean).slice(0, 50);
    if (!SHEET_URL || !root.fetch || !ids.length) return Promise.resolve([]);
    return fetch(SHEET_URL + "?replies=" + encodeURIComponent(ids.join(",")) + "&t=" + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (d) { return d && Array.isArray(d.replies) ? d.replies : []; }, function () { return []; });
  }

  /* Status and note for this browser's own reports (by their random ids, 2026-12-10). Resolves [] on any error. */
  function fetchReports(ids) {
    ids = (ids || []).filter(Boolean).slice(0, 50);
    if (!SHEET_URL || !root.fetch || !ids.length) return Promise.resolve([]);
    return fetch(SHEET_URL + "?reports=" + encodeURIComponent(ids.join(",")) + "&t=" + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (d) { return d && Array.isArray(d.reports) ? d.reports : []; }, function () { return []; });
  }

  /* Automatic refund for one native request (2026-12-10). The sheet script checks for an answer and asks
     Supabase to return the credits. Resolves { ok, credits, balance } or { ok:false, error }. */
  function requestRefund(id) {
    if (!SHEET_URL || !root.fetch || !id) return Promise.resolve({ ok: false, error: "offline" });
    return fetch(SHEET_URL + "?refund=" + encodeURIComponent(id) + "&cid=" + encodeURIComponent(clientId()) + "&t=" + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (d) { return d || { ok: false, error: "failed" }; }, function () { return { ok: false, error: "offline" }; });
  }

  /* Money refund request (made by Supabase request_refund) → a "To do" row in the Refunds tab. */
  function moneyRefund(id) {
    if (!SHEET_URL || !root.fetch || !id) return Promise.resolve({ ok: false, error: "offline" });
    return fetch(SHEET_URL + "?moneyRefund=" + encodeURIComponent(id) + "&cid=" + encodeURIComponent(clientId()) + "&t=" + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (d) { return d || { ok: false }; }, function () { return { ok: false, error: "offline" }; });
  }

  /* The teacher's reply audio for one request, as a Blob (or null). */
  function fetchReplyAudio(id) { return fetchAudio("audio", id); }
  /* The learner's own recording of a native request (2026-12-14), for other devices. */
  function fetchMyAudio(id) { return fetchAudio("mine", id); }
  function fetchAudio(param, id) {
    if (!SHEET_URL || !root.fetch || !id) return Promise.resolve(null);
    return fetch(SHEET_URL + "?" + param + "=" + encodeURIComponent(id) + "&t=" + Date.now())
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.data) return null;
        var bin = atob(d.data), arr = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        return new Blob([arr], { type: d.mime || "audio/mp4" });
      }, function () { return null; });
  }

  var loadedAt = 0;
  function refresh() { if (loadedAt && Date.now() - loadedAt > 30 * 60000) load(); }
  function load() {
    if (!SHEET_URL || !root.fetch) return;
    loadedAt = Date.now();
    fetch(SHEET_URL + "?t=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || !Array.isArray(d.items)) return;
      if (d.trending && Array.isArray(d.trending.items)) {
        trend = d.trending; applyTrending();
        try { localStorage.setItem(TREND_KEY, JSON.stringify(trend)); } catch (e) { /* storage off */ }
      }
      if (Array.isArray(d.learned)) {
        useLearned(d.learned);
        try { localStorage.setItem(LEARNED_KEY, JSON.stringify(d.learned)); } catch (e) { /* storage off */ }
      }
      items = d.items.filter(function (x) { return x && x.text && (x.answer || x.hide); }); /* hide: a card the teacher hid (2026-12-04) */
      try { localStorage.setItem(CACHE_KEY, JSON.stringify(items)); } catch (e) { /* storage off */ }
      listeners.forEach(function (fn) { try { fn(); } catch (e) { /* ignore */ } });
    }).catch(function () { /* keep the cached list */ });
  }

  function find(text, preset, custom) {
    /* an index, rebuilt when a newer list arrives: My page looks up every checked sentence (2026-12-29) */
    if (indexOf !== items) {
      index = Object.create(null); indexOf = items;
      items.forEach(function (x) { index[matchKey(x.text, x.preset)] = x; });
    }
    return index[matchKey(text, preset)] || null;
  }
  var index = null, indexOf = null;

  root.JE = root.JE || {};
  root.JE.sheet = {
    enabled: !!SHEET_URL,
    log: log,
    choice: choice,
    find: find,
    refresh: refresh,
    sendRequest: sendRequest,
    sendCustom: sendCustom,
    queue: queue, queuePaid: queuePaid, sendQueued: sendQueued, flushQueue: flushQueue, clearQueue: clearQueue,
    sendReport: sendReport,
    sendSiteReport: sendSiteReport,
    sendWaitlist: sendWaitlist,
    fetchReplies: fetchReplies,
    fetchReplyAudio: fetchReplyAudio,
    fetchMyAudio: fetchMyAudio,
    fetchReports: fetchReports,
    requestRefund: requestRefund,
    moneyRefund: moneyRefund,
    matchKey: matchKey,
    normText: normText,
    onUpdate: function (fn) { listeners.push(fn); }
  };
  applyTrending();
  load();
})(this);
