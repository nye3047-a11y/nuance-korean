/*
 * audiostore.js — keeps the learner's own voice recordings in this browser (IndexedDB),
 * so History and Native feedback can play them again after a reload.
 *
 *   JE.audio.saveFromUrl(key, objectUrl)  copy a recording (blob URL) into storage
 *   JE.audio.get(key) → Promise<Blob|null>
 *
 * Stays on this device only (nothing is uploaded from here). Keeps the newest MAX recordings.
 * Later this moves to the server (CLAUDE.md §4, audio_clips).
 */
(function (root) {
  "use strict";
  var DB = "nk_audio_v1", STORE = "clips", MAX = 100;
  var dbp = null;

  function open() {
    if (dbp) return dbp;
    dbp = new Promise(function (ok, fail) {
      if (!root.indexedDB) { fail(new Error("no indexedDB")); return; }
      var rq = root.indexedDB.open(DB, 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore(STORE); };
      rq.onsuccess = function () { ok(rq.result); };
      rq.onerror = function () { fail(rq.error); };
    });
    return dbp;
  }
  function tx(mode, fn) {
    return open().then(function (db) {
      return new Promise(function (ok, fail) {
        var t = db.transaction(STORE, mode), st = t.objectStore(STORE), out = fn(st);
        t.oncomplete = function () { ok(out && "result" in out ? out.result : undefined); };
        t.onerror = function () { fail(t.error); };
      });
    });
  }

  function put(key, blob) {
    return tx("readwrite", function (st) { return st.put({ blob: blob, at: Date.now() }, key); }).then(prune, function () {});
  }
  /* Drop the oldest recordings beyond MAX. */
  function prune() {
    return tx("readonly", function (st) { return st.getAllKeys(); }).then(function (keys) {
      if (!keys || keys.length <= MAX) return;
      return tx("readonly", function (st) { return st.getAll(); }).then(function (vals) {
        var rows = keys.map(function (k, i) { return { k: k, at: vals[i] && vals[i].at || 0 }; }).sort(function (a, b) { return a.at - b.at; });
        var drop = rows.slice(0, rows.length - MAX);
        return tx("readwrite", function (st) { drop.forEach(function (r) { st.delete(r.k); }); });
      });
    }).catch(function () {});
  }

  root.JE = root.JE || {};
  root.JE.audio = {
    saveFromUrl: function (key, url) {
      if (!key || !url || !root.fetch) return Promise.resolve(false);
      return fetch(url).then(function (r) { return r.blob(); }).then(function (b) { return put(key, b).then(function () { return true; }); })
        .catch(function () { return false; });
    },
    remove: function (key) { return key ? tx("readwrite", function (st) { return st.delete(key); }).catch(function () {}) : Promise.resolve(); },
    putBlob: function (key, blob) { return key && blob ? put(key, blob) : Promise.resolve(); },
    get: function (key) {
      if (!key) return Promise.resolve(null);
      return tx("readonly", function (st) { return st.get(key); }).then(function (v) { return v && v.blob || null; }, function () { return null; });
    }
  };
})(this);
