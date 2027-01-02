/*
 * app.js — Nuance Korean: screens, router, header, simulated account.
 * Coding rules (CLAUDE.md §10): user input goes out through textContent only;
 * Korean text gets lang="ko"; UI strings come from js/i18n.js.
 * Account data (notes, credits, settings) lives in js/state.js.
 */
(function () {
  "use strict";
  var JE = window.JE, I18N = JE.I18N, CARDS = JE.CARDS, analyzer = JE.analyzer, ST = JE.state;
  var LANGS = [["en", "EN"], ["ja", "日本語"], ["zh", "简体"], ["zh-Hant", "繁體"]];
  /* Situation picker (2026-11-30): row 1 = speech level, row 2 = ending nuance.
     Stored as one key: "polite", "polite+soft", "+recall", "casual+custom" … (js/analyzer.js splitPreset). */
  var LEVEL_KEYS = ["casual", "polite", "formal"];
  var NUANCE_KEYS = ["soft", "explain", "ask", "recall", "custom"];
  var NUANCE_FORM = { soft: "-지/-죠", explain: "-거든요", ask: "-아/어 주세요", recall: "-더라고요" };
  /* Trial (2026-12-04, user may go back): the Ending nuance row is no longer picked before Check.
     The result shows "Same sentence, different feel" variants instead, and Custom (ask a native) moves under the result.
     false = the old two-row picker again. The full old files are in archive/2026-12-04-before-variants/. */
  var VARIANT_MODE = true;
  /* Old one-row chips (history, notes, trending, settings) map onto the new rows. */
  var LEGACY_PRESET = { friend: { level: "casual" }, family: { level: "casual" }, work: { level: "formal" }, diary: {}, custom: { nuance: "custom" } };
  function splitKey(k) {
    if (!k) return { level: null, nuance: null };
    var m = String(k).match(/^([a-z]*)\+([a-z]+)$/);
    if (m && (!m[1] || LEVEL_KEYS.indexOf(m[1]) >= 0) && NUANCE_KEYS.indexOf(m[2]) >= 0) return { level: m[1] || null, nuance: m[2] };
    if (LEVEL_KEYS.indexOf(k) >= 0) return { level: k, nuance: null };
    var L = LEGACY_PRESET[k] || {};
    return { level: L.level || null, nuance: L.nuance || null };
  }
  function presetKey(l, n) { return n ? (l || "") + "+" + n : (l || null); }
  /* Readable label for a stored situation key (new or old). */
  function presetLabel(k) {
    var S = s(), sp = splitKey(k);
    if (!sp.level && !sp.nuance) return S.presets[k] || "";
    var out = [];
    if (sp.level) out.push(S.levelChips[sp.level][0]);
    if (sp.nuance) out.push(S.nuanceChips[sp.nuance][0]);
    return out.join(" · ");
  }
  var SUPPORT_EMAIL = "support@nuancekorean.com";
  /* 2026-12-11: the italki home link was a placeholder; lessons are booked by email until a real booking page exists. */
  var BOOKING_URL = "mailto:" + SUPPORT_EMAIL + "?subject=" + encodeURIComponent("Lesson request");
  /* 1:1 lessons booked and paid on our own (2026-12-14, after italki said no): Cal.com booking page per
     lesson length, PayPal at booking, Google Meet link made by Cal.com. Paste each Cal.com event link into
     cal; while it is empty the button falls back to an email request. Lessons are NOT sold through Creem. */
  var LESSONS = [
    { min: 30, price: 15, cal: "https://cal.com/nuancekorean/lesson-30" },
    { min: 50, price: 25, cal: "https://cal.com/nuancekorean/lesson-50" }
  ];
  var LESSON_HOURS = [[1, 15, 18], [2, 15, 18], [3, 15, 18], [5, 13, 19]]; /* [weekday 0=Sun, from, to] in Korea time */
  var LESSON_CANCEL_H = 12;
  /* 2026-12-28 (owner): no 1:1 lessons for learners living in the EU or the UK (tax and consumer rules not settled).
     The learner says where they live before the calendar opens; Cal.com asks once more. */
  var LESSON_CLOSED = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE GF GP MQ RE MC GB".split(" ");
  var HOME_KEY = "nk_home_v1";

  /* ---------- small helpers ---------- */
  var $ = function (q) { return document.querySelector(q); };
  function h(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== undefined) e.textContent = txt;
    return e;
  }
  /* 2026-12-11: keep a grammar hyphen on the same line as its Korean form (-지요, not "-" / "지요"). */
  function nbHyphen(t) {
    if (t.indexOf("-") >= 0) t = t.replace(/(^|[\s(“"'‘/·,])-(?=[가-힣ㄱ-ㅎ(])/g, "$1\u2011");
    /* and no break at the slash inside a form like -았/었는데 */
    if (t.indexOf("/") >= 0) t = t.replace(/([가-힣ㄱ-ㅎ)])\/(?=[\u2011-]?[가-힣ㄱ-ㅎ(])/g, "$1/\u2060");
    return t;
  }
  /* iPhone Safari broke “You’ll” into “You’ / ll” even with word joiners (owner's screenshot, 2026-12-28): the word goes into <nobr>.
     Inside a flex or grid box each piece would become its own item, so the text is left alone there. */
  function keepShort(node) {
    var m, p = node.parentNode;
    if (node.data.indexOf("’") < 0 || !p || p.nodeName === "NOBR" || p.nodeName === "TITLE" || p.nodeName === "OPTION") return;
    if (/flex|grid/.test(getComputedStyle(p).display)) return;
    while ((m = /[A-Za-z]+’[A-Za-z]+/.exec(node.data))) {
      var word = node.splitText(m.index), box = document.createElement("nobr");
      node = word.splitText(m[0].length);
      p.replaceChild(box, word);
      box.appendChild(word);
    }
  }
  /* Applied to every text node the page adds (results are drawn after Check, so a one-time pass is not enough).
     Text inputs are untouched: their value is not a text node. */
  function fixHyphens(root) {
    if (root.nodeType === 3) { var t = nbHyphen(root.data); if (t !== root.data) root.data = t; keepShort(root); return; }
    if (root.nodeType !== 1 || /^(TEXTAREA|INPUT|SCRIPT|STYLE)$/.test(root.tagName)) return;
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n, list = [];
    while ((n = tw.nextNode())) list.push(n);
    list.forEach(fixHyphens);
  }
  if (window.MutationObserver && document.body) {
    fixHyphens(document.body);
    new MutationObserver(function (ms) { ms.forEach(function (m) { m.addedNodes.forEach(fixHyphens); }); })
      .observe(document.body, { childList: true, subtree: true });
  }
  function ko(el) { el.setAttribute("lang", "ko"); return el; }
  function btn(cls, txt, onclick) {
    var b = h("button", "btn " + (cls || ""), txt);
    b.type = "button";
    if (onclick) b.onclick = onclick;
    return b;
  }
  function link(cls, txt, href) { var a = h("a", cls, txt); a.href = href; return a; }
  function section(cls) {
    var sec = h("section", cls || ""), w = h("div", "wrap");
    sec.appendChild(w);
    return { el: sec, inner: w };
  }
  /* A small note paragraph that ends with a link to the privacy page (opens in a new tab so dialogs stay open). */
  function privNote(txt) {
    var p = h("p", "note", txt + " ");
    var a = link("", s().privacyLink, "#privacy"); a.target = "_blank"; a.rel = "noopener";
    p.appendChild(a);
    return p;
  }
  /* "Terms of service · Refund policy" links (2026-12-02), shown next to prices. */
  function legalLinks(newTab) { /* newTab: inside a popup, so the popup stays open */
    var p = h("p", "note legal-links");
    p.appendChild(link("", s().termsLink, "#terms"));
    p.appendChild(document.createTextNode(" · "));
    p.appendChild(link("", s().refundLink, "#refund"));
    if (newTab) p.querySelectorAll("a").forEach(function (a) { a.target = "_blank"; a.rel = "noopener"; });
    return p;
  }
  /* Japanese and Chinese have no spaces, so a title could break inside a word: keep each phrase (up to 、。？！， or a "|" in the text) on one line. */
  function phrased(el, text) {
    if (lang === "en") { el.textContent = text; return el; }
    (String(text).match(/[^、。？！，|]+[、。？！，]*/g) || [text]).forEach(function (x) { el.appendChild(h("span", "ph", x)); });
    return el;
  }
  function heroBlock(view, eyebrow, title, lead) {
    var hero = section("hero");
    if (eyebrow) hero.inner.appendChild(h("p", "eyebrow", eyebrow));
    hero.inner.appendChild(phrased(h("h1"), title));
    if (lead) hero.inner.appendChild(h("p", "lead", lead));
    view.appendChild(hero.el);
    return hero.inner;
  }
  function playSvg() {
    var ns = "http://www.w3.org/2000/svg", svg = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
    svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true");
    p.setAttribute("d", "M8 5v14l11-7z"); svg.appendChild(p);
    return svg;
  }
  function toast(m) {
    /* 2026-12-23: a popup (dialog) covers the whole page, so the message moves into the open popup and back when it closes */
    var t = toast.el || (toast.el = $("#toast")), open = document.querySelectorAll("dialog[open]"), host = open.length ? open[open.length - 1] : document.body;
    if (t.parentNode !== host) {
      host.appendChild(t);
      if (host !== document.body) host.addEventListener("close", function () { if (t.parentNode === host) document.body.appendChild(t); }, { once: true });
    }
    t.textContent = m; t.hidden = false;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(function () { t.hidden = true; }, Math.max(2600, String(m).length * 60)); /* long messages stay longer */
  }
  function speak(text) {
    if (!("speechSynthesis" in window)) { toast(s().noVoice); return; }
    var u = new SpeechSynthesisUtterance(text);
    u.lang = "ko-KR"; u.rate = 0.9;
    u.onerror = function () { toast(s().noVoice); };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }
  function fmtDate(t) {
    try { return new Date(t).toLocaleString(s().dateFmt, { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }); }
    catch (e) { return new Date(t).toISOString().slice(0, 16).replace("T", " "); }
  }
  function money(n) { return n ? "$" + n.toFixed(2) : s().free; }

  /* ---------- language ---------- */
  function pickLang() {
    var saved = ST.get().settings.lang, codes = LANGS.map(function (l) { return l[0]; });
    if (codes.indexOf(saved) >= 0) return saved;
    var full = navigator.language || "en", nav = full.slice(0, 2);
    if (nav === "zh" && /hant|-(tw|hk|mo)\b/i.test(full) && codes.indexOf("zh-Hant") >= 0) return "zh-Hant";
    return codes.indexOf(nav) >= 0 ? nav : "en";
  }
  var lang = pickLang();
  function s() { return I18N[lang]; }
  /* Traditional Chinese is made from the Simplified text (js/zh-hant.js). */
  function tr(obj) { return !obj ? "" : obj[lang] || (lang === "zh-Hant" && obj.zh ? JE.toHant(obj.zh) : obj.en); }
  function setLang(l) { lang = l; ST.setSetting("lang", l); closeSheet(); applyStatic(); route(); }
  function user() { return ST.get().user; }

  /* ---------- header, mobile sheet ---------- */
  function currentRoute() { return location.hash.slice(1) || "check"; }
  function navKey() {
    var r = currentRoute();
    if (r.indexOf("card-") === 0) return "cards";
    if (r.indexOf("my") === 0) return "my";
    return r;
  }
  /* flat = true for the mobile sheet (every item listed); the desktop bar groups Trending + Grammar cards under "More" (2026-12-22). */
  function navEl(flat) {
    var n = h("nav", "main"), key = navKey();
    n.setAttribute("aria-label", "Main");
    function item(x) {
      var a = link(x[0] === key ? "on" : "", s()[x[1]], "#" + x[0]);
      if (x[0] === key) a.setAttribute("aria-current", "page");
      return a;
    }
    var main = [["check", "navCheck"], ["voice", "navVoice"], ["lessons", "navLessons"], ["pricing", "navPricing"]];
    var more = [["trending", "navTrending"], ["cards", "navCards"]];
    /* More › Report (2026-12-01): opens the site report popup, not a page. */
    function reportItem(after) {
      var r = link("", s().navReport, "#");
      r.onclick = function (e) { e.preventDefault(); if (after) after(); openSiteReport(); };
      return r;
    }
    if (flat) { /* phone menu: the four main pages, then the rest smaller in two columns */
      main.forEach(function (x) { n.appendChild(item(x)); });
      var sub = h("div", "nav-sub");
      more.forEach(function (x) { sub.appendChild(item(x)); });
      sub.appendChild(reportItem(closeSheet)); n.appendChild(sub);
      return n;
    }
    main.forEach(function (x) { n.appendChild(item(x)); });
    var inMore = more.some(function (x) { return x[0] === key; });
    var dd = h("div", "nav-more");
    var b = h("button", "nav-more-btn" + (inMore ? " on" : ""), s().navMore);
    b.type = "button"; b.setAttribute("aria-haspopup", "true"); b.setAttribute("aria-expanded", "false");
    var list = h("div", "nav-more-list");
    more.forEach(function (x) { list.appendChild(item(x)); });
    list.appendChild(reportItem(function () { setOpen(false); }));
    function setOpen(o) { dd.classList.toggle("open", o); b.setAttribute("aria-expanded", o ? "true" : "false"); }
    /* Hover opens it (CSS); click/tap and keyboard also work. */
    b.onclick = function (e) { e.stopPropagation(); setOpen(!dd.classList.contains("open")); };
    dd.onmouseleave = function () { setOpen(false); };
    dd.addEventListener("focusout", function (e) { if (!dd.contains(e.relatedTarget)) setOpen(false); });
    dd.addEventListener("keydown", function (e) { if (e.key === "Escape") { setOpen(false); b.focus(); } });
    dd.appendChild(b); dd.appendChild(list);
    n.appendChild(dd);
    return n;
  }
  function langSeg() {
    var seg = h("div", "seg"); seg.setAttribute("role", "group"); seg.setAttribute("aria-label", "Language");
    LANGS.forEach(function (l) {
      var b = h("button", "tab", l[1]); b.type = "button";
      b.setAttribute("aria-pressed", l[0] === lang ? "true" : "false");
      b.onclick = function () { setLang(l[0]); };
      seg.appendChild(b);
    });
    return seg;
  }
  function actionsEl() {
    var wrap = h("div", "actions");
    wrap.appendChild(langSeg());
    /* Compact language picker, shown instead of the segment on narrow desktops. */
    var sel = h("select", "lang-select"); sel.setAttribute("aria-label", "Language");
    LANGS.forEach(function (l) { var o = h("option", null, l[1]); o.value = l[0]; if (l[0] === lang) o.selected = true; sel.appendChild(o); });
    sel.onchange = function () { setLang(sel.value); };
    wrap.appendChild(sel);
    var a = h("div", "auth"), u = user();
    /* My page sits beside the account buttons in every state; guests see its login prompt. */
    var my = link("btn my-btn" + (navKey() === "my" ? " on" : ""), s().navMy, "#my-history");
    if (navKey() === "my") my.setAttribute("aria-current", "page");
    if (u) a.appendChild(bellEl());
    a.appendChild(my);
    if (u) {
      var cr = link("tag credit", s().creditsLeft(ST.get().credits.balance), "#my-credits");
      a.appendChild(cr);
      a.appendChild(btn("", s().logout, function () { ST.logout(); closeSheet(); applyStatic(); if (navKey() === "my") location.hash = "#check"; else route(); toast(s().loggedOut); }));
    } else {
      a.appendChild(btn("link", s().login, function () { closeSheet(); openDlg("login"); }));
      a.appendChild(btn("pri", s().signup, function () { closeSheet(); openDlg("signup"); }));
    }
    wrap.appendChild(a);
    return wrap;
  }
  /* ---------- bell: learner notifications (2026-12-10) ----------
     Native corrections of checked sentences, replies to questions / recordings, handled reports.
     Kept in this browser per account (js/state.js notifs); checked on load and when the tab comes back. */
  function bellEl() {
    var S = s(), n = ST.unreadCount(), wrap = h("div", "bell");
    var b = h("button", "bell-btn");
    b.type = "button"; b.setAttribute("aria-haspopup", "true"); b.setAttribute("aria-expanded", "false");
    b.setAttribute("aria-label", S.bellLabel + (n ? " · " + S.bellUnread(n) : ""));
    b.title = S.bellLabel;
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';
    if (n) b.appendChild(h("span", "bell-count", n > 99 ? "99+" : String(n)));
    var panel = h("div", "bell-panel"); panel.hidden = true;
    panel.addEventListener("click", function (e) { e.stopPropagation(); });
    b.onclick = function (e) {
      e.stopPropagation();
      var open = panel.hidden;
      closeBells();
      if (open) { fillBell(panel); panel.hidden = false; b.setAttribute("aria-expanded", "true"); wrap.classList.add("open"); }
    };
    wrap.appendChild(b); wrap.appendChild(panel);
    return wrap;
  }
  function closeBells() {
    document.querySelectorAll(".bell.open").forEach(function (w) {
      w.classList.remove("open"); w.querySelector(".bell-panel").hidden = true; w.querySelector(".bell-btn").setAttribute("aria-expanded", "false");
    });
  }
  function notifTitle(n) {
    var S = s();
    return n.kind === "fixed" ? (n.what === "note" ? S.ntNoted : n.what === "mix" ? S.ntReviewed : S.ntFixed)(n.count || 1) : n.kind === "custom" ? S.ntCustom : n.kind === "voice" ? S.ntVoice : n.kind === "siteReport" ? S.ntSiteReport : n.kind === "refund" ? S.ntRefund : n.kind === "refundPaid" ? S.ntRefundPaid : S.ntReport;
  }
  function fillBell(panel) {
    var S = s(), list = ST.notifList();
    panel.textContent = "";
    var head = h("div", "bell-head");
    head.appendChild(h("b", null, S.bellTitle));
    if (list.some(function (x) { return !x.read; })) head.appendChild(btn("link", S.bellAllRead, function () { ST.markNotifRead(); }));
    panel.appendChild(head);
    if (!list.length) { panel.appendChild(h("p", "bell-empty", S.bellEmpty)); return; }
    var ul = h("ul", "bell-list");
    list.slice(0, 30).forEach(function (n) {
      var li = h("li"), a = h("a", "bell-item" + (n.read ? "" : " unread"));
      a.href = n.href || "#my-history";
      a.appendChild(h("span", "bt", notifTitle(n)));
      if (n.text) a.appendChild(ko(h("span", "bs", n.text)));
      if (n.fix) a.appendChild(ko(h("span", "bf", "→ " + n.fix)));
      var note = n.note || (n.kind === "report" || n.kind === "siteReport" ? S.ntReportDone : n.kind === "refundPaid" ? S.rfPaidNote : "");
      if (note) a.appendChild(h("span", "bn", note));
      a.appendChild(h("span", "bd", fmtDate(n.at)));
      a.onclick = function () {
        /* a reply or returned credits: open the list (questions or voice) that holds this request */
        if (/^(reply|refund)-/.test(n.id || "")) nativeWant = n.id.replace(/^(reply|refund)-/, "");
        if (n.kind === "fixed") nativeWant = "fixed";
        ST.markNotifRead(n.id); closeBells(); closeSheet();
        if (nativeWant && location.hash === "#my-native") route();
      };
      li.appendChild(a); ul.appendChild(li);
    });
    panel.appendChild(ul);
  }
  /* Look for new events: teacher answers that differ from what a learner was shown, replies, handled reports. */
  var lastNotifCheck = 0;
  /* 2026-12-29 (owner): the bell rings when My page › Native feedback › Native corrected gets longer. One notice for all new
     sentences together, and none for an answer the learner has already seen (shown at the check, or in that list).
     (2026-12-15 to 12-29 there was no notice at all: the older one rang once per sentence and explained nothing.) */
  var NC_TOLD = "nk_nc_told_v1";
  function scanTeacherFixes() {
    if (!user()) return;
    var told = ncStore(NC_TOLD), fresh = correctedList().filter(function (x) { return x.fresh && !told[ncKey(x)]; });
    if (!fresh.length) return;
    ncAdd(NC_TOLD, fresh);
    /* what: "fix" = corrected, "note" = the answer agrees with the site but has a teacher's note (2026-12-30), "mix" = both */
    var notes = fresh.filter(function (x) { return x.noteOnly; }).length, one = fresh[0];
    ST.notify({ id: "fixed-" + Date.now(), kind: "fixed", what: !notes ? "fix" : notes === fresh.length ? "note" : "mix", count: fresh.length,
      text: one.text, fix: one.noteOnly ? "" : one.t.answer, note: one.t.note || "", href: "#my-native" });
  }
  function checkNotifs(force) {
    if (!user() && JE.sheet && JE.sheet.flushQueue) JE.sheet.flushQueue("", null); /* a guest's Notify me that could not be sent */
    if (!user() || !JE.sheet) return;
    if (!force && Date.now() - lastNotifCheck < 120000) return;
    lastNotifCheck = Date.now();
    if (JE.sheet.refresh) JE.sheet.refresh(); /* a page left open: read the teacher's answers again (at most every 30 minutes) */
    scanTeacherFixes();
    /* first pick up requests sent from another device, then ask the sheet for replies to all of them */
    var mine = JE.auth && JE.auth.myRequests ? JE.auth.myRequests() : Promise.resolve(null);
    mine.then(function (rows) {
      if (rows) ST.mergeRequests(rows);
      if (user() && JE.sheet.flushQueue) JE.sheet.flushQueue(user().email, rows ? rows.map(function (q) { return q.id; }) : null);
      notifyCreditsBack();
      var ids = (ST.get().requests || []).filter(function (q) { return q.status !== "done" || !q.reply; }).map(function (q) { return q.id; });
      if (ids.length && JE.sheet.fetchReplies) JE.sheet.fetchReplies(ids).then(function (rs) { if (rs.length) ST.applyReplies(rs); });
    });
    var rids = ST.openReports().map(function (r) { return r.id; });
    if (rids.length && JE.sheet.fetchReports) JE.sheet.fetchReports(rids).then(function (rs) {
      var byId = {}; ST.openReports().forEach(function (r) { byId[r.id] = r; });
      rs.forEach(function (r) {
        var mine = byId[r.id];
        if (!mine || r.status !== "done") return;
        var nk = mine.kind === "site" ? "siteReport" : mine.kind === "refund" ? "refundPaid" : "report";
        ST.notify({ id: "report-" + r.id, kind: nk, text: mine.text || "", note: r.note || "", href: nk === "refundPaid" ? "#my-credits" : "#my-reports" });
        ST.reportDone(r.id, r.note || "");
      });
    });
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) checkNotifs(false); });
  window.addEventListener("online", function () { checkNotifs(true); });

  function renderChrome() {
    var top = $("#navTop"), act = $("#actionsTop"), sheet = $("#sheet");
    var n = navEl(); n.id = "navTop"; top.replaceWith(n);
    var ac = actionsEl(); ac.id = "actionsTop"; act.replaceWith(ac);
    sheet.textContent = "";
    sheet.appendChild(navEl(true)); sheet.appendChild(actionsEl());
    $("#menuBtn").textContent = sheet.hidden ? s().menu : s().close;
    $("#menuBtn").classList.toggle("has-unread", !!(user() && ST.unreadCount())); /* bell sits inside the mobile menu */
  }
  /* One page-wide listener: a click outside closes any open "More" menu. */
  document.addEventListener("click", function () {
    closeBells();
    document.querySelectorAll(".nav-more.open").forEach(function (d) { d.classList.remove("open"); d.querySelector("button").setAttribute("aria-expanded", "false"); });
  });
  $("#footReport").onclick = function (e) { e.preventDefault(); openSiteReport(); };
  function closeSheet() { $("#sheet").hidden = true; $("#menuBtn").setAttribute("aria-expanded", "false"); $("#menuBtn").textContent = s().menu; }
  $("#menuBtn").onclick = function () {
    var sh = $("#sheet"), open = sh.hidden;
    sh.hidden = !open;
    this.setAttribute("aria-expanded", open ? "true" : "false");
    this.textContent = open ? s().close : s().menu;
  };

  function applyStatic() {
    document.documentElement.lang = lang;
    Array.prototype.forEach.call(document.querySelectorAll("[data-i18n]"), function (el) {
      el.textContent = s()[el.getAttribute("data-i18n")];
    });
    setDlgMode(mode);
    renderChrome();
  }

  /* ---------- auth (real accounts, 2026-12-01): Google or an email login link, via js/auth.js ----------
     One dialog for both "Log in" and "Sign up": the account is made the first time someone logs in. */
  var mode = "login", afterLogin = null, AUTH = JE.auth;
  var dlgWhy = null, codeOn = false, againAt = 0, againTimer = null; /* login window (2026-12-29) */
  function setDlgMode(m) {
    mode = m;
    var S = s();
    /* 2026-12-29: codeOn = the code step; dlgWhy = why the window opened (it used to be a message hidden behind it) */
    $("#dlgTitle").textContent = "";
    phrased($("#dlgTitle"), codeOn ? S.authCodeTitle : dlgWhy && dlgWhy.title ? dlgWhy.title : m === "signup" ? S.authSignupTitle : S.authLoginTitle);
    $("#dlgLead").textContent = codeOn ? S.authCodeSent(codeEmail) : IN_APP ? S.authInApp : S.authLead;
    var w = $("#dlgWhy"); w.textContent = ""; w.hidden = codeOn || !dlgWhy;
    if (dlgWhy) { if (dlgWhy.count) w.appendChild(h("b", null, dlgWhy.count)); if (dlgWhy.text) w.appendChild(h("p", null, dlgWhy.text)); }
    $("#authNoteTxt").hidden = codeOn;
    $("#otpHelp").textContent = S.authCodeHelp; paintAgain();
    var lg = $("#authLegal"); lg.textContent = ""; lg.hidden = codeOn;
    [[S.termsLink, "#terms"], [S.privacyLink, "#privacy"]].forEach(function (x, i) {
      if (i) lg.appendChild(document.createTextNode(" · "));
      var a = link("", x[0], x[1]); a.target = "_blank"; a.rel = "noopener"; lg.appendChild(a);
    });
    $("#gTxt").textContent = S.authGoogle;
    $("#orTxt").textContent = S.authOr;
    $("#dlgGo").textContent = S.authEmailBtn;
    $("#authNoteTxt").textContent = S.authNoteReal;
    $("#otpLbl").textContent = S.authCodeLbl;
    $("#otpGo").textContent = S.authCodeBtn;
    $("#otpBack").textContent = S.authCodeBack;
  }
  /* 2026-12-12 login code: step 1 = email form, step 2 = type the code from the email */
  var codeEmail = "";
  /* 2026-12-23: Google refuses its login inside other apps' built-in browsers, so offer the email code only. */
  var IN_APP = /Instagram|FBAN|FBAV|FB_IAB|Barcelona|\bLine\/|KAKAOTALK|musical_ly|Bytedance|TikTok|Twitter|Snapchat|LinkedInApp|MicroMessenger|Reddit\/|; wv\)/i.test(navigator.userAgent || "");
  /* "Send the code again": the mail server takes one request a minute for each address */
  function paintAgain() {
    clearTimeout(againTimer);
    var b = $("#otpAgain"), n = Math.ceil((againAt - Date.now()) / 1000);
    b.disabled = n > 0; b.textContent = s().authCodeAgain + (n > 0 ? " (" + n + ")" : "");
    if (n > 0) againTimer = setTimeout(paintAgain, 1000);
  }
  function showCodeStep(on) {
    codeOn = on; setDlgMode(mode);
    $("#authForm").hidden = on; $("#codeForm").hidden = !on;
    $("#gBtn").hidden = on || IN_APP; document.querySelector("#dlg .auth-or").hidden = on || IN_APP;
    if (on) { $("#otp").value = ""; setTimeout(function () { $("#otp").focus(); }, 50); }
  }
  function dlgMsg(txt, bad) { var m = $("#dlgMsg"); m.textContent = txt || ""; m.hidden = !txt; m.className = "note sp auth-msg" + (bad ? " bad" : ""); }
  /* why: { title, count, text } or just a text (2026-12-29) */
  function openDlg(m, then, why) {
    afterLogin = then || null; dlgWhy = typeof why === "string" ? { text: why } : why || null; mode = m;
    dlgMsg(""); showCodeStep(false); if (!$("#dlg").open) $("#dlg").showModal();
  }
  $("#dlgCancel").onclick = function () { $("#dlg").close(); };
  $("#gBtn").onclick = function () {
    if (!AUTH || !AUTH.available) { dlgMsg(s().authUnavailable, true); return; }
    dlgMsg(s().authGoing);
    AUTH.google().then(function (r) { if (r && r.error) dlgMsg(s().authFailed, true); });
  };
  $("#authForm").onsubmit = function (e) {
    e.preventDefault();
    var email = $("#em").value.trim();
    if (!AUTH || !AUTH.available) { dlgMsg(s().authUnavailable, true); return; }
    $("#dlgGo").disabled = true;
    AUTH.emailLink(email).then(function (r) {
      $("#dlgGo").disabled = false;
      if (r && r.error) dlgMsg(/rate|limit/i.test(r.error.message || "") ? s().authTooMany : s().authFailed, true);
      else { codeEmail = email; againAt = Date.now() + 60000; dlgMsg(""); showCodeStep(true); }
    });
  };
  $("#otpAgain").onclick = function () {
    againAt = Date.now() + 60000; paintAgain(); dlgMsg("");
    AUTH.emailLink(codeEmail).then(function (r) {
      if (r && r.error) dlgMsg(/rate|limit/i.test(r.error.message || "") ? s().authTooMany : s().authCodeNotSent, true);
      else dlgMsg(s().authCodeAgainOk);
    });
  };
  $("#codeForm").onsubmit = function (e) {
    e.preventDefault();
    var code = $("#otp").value.replace(/\D/g, "");
    if (code.length < 6) { dlgMsg(s().authCodeBad, true); return; }
    $("#otpGo").disabled = true;
    AUTH.verifyCode(codeEmail, code).then(function (r) {
      $("#otpGo").disabled = false;
      if (r && r.error) dlgMsg(/rate|limit/i.test(r.error.message || "") ? s().authTooMany : s().authCodeBad, true);
      /* success: onAuthStateChange fires "signedIn", which closes the dialog */
    });
  };
  $("#otpBack").onclick = function () { dlgMsg(""); showCodeStep(false); };
  /* The account (or its numbers) changed: redraw. */
  if (AUTH) AUTH.onChange(function (why) {
    if (why === "signedIn" || why === "loaded") restoreDraft();
    /* 2026-12-31: the saved login had expired, so a sentence from a search page goes on as a guest's */
    if (why === "signedOut" && arrived && currentRoute() === "check") { restoreDraft(); autoRun = "check"; keepDraft("check"); arrived = false; }
    applyStatic();
    if (why === "signedIn") { toast(s().welcome); var then = afterLogin; afterLogin = null; if ($("#dlg").open) $("#dlg").close(); if (then) { then(); return; } }
    if (why === "loaded" && user() && $("#dlg").open) $("#dlg").close(); /* the login was already there */
    if (why === "signedOut" && navKey() === "my") { location.hash = "#check"; return; }
    route();
    if (why === "signedIn" || why === "loaded") checkNotifs(true);
  });
  window.addEventListener("nk-state", function () { renderChrome(); });
  window.addEventListener("nk-charge-failed", function (e) {
    var err = e.detail && e.detail.error;
    toast(err === "not_enough_credits" ? s().notEnough(1) : err === "no_free_left" ? s().aiFreeDone : s().chargeFailed);
  });
  /* A real account saved in this browser but the login library could not load: show as a guest. */
  if ((!AUTH || !AUTH.available) && ST.get().user && ST.get().user.server) ST.serverClear();

  function cardById(id) { return CARDS.filter(function (c) { return c.id === id; })[0]; }
  function typeLabel(type) { return type === "particle" ? s().particle : s().ending; }
  function typeTag(type) { return h("span", "tag " + (type === "particle" ? "part" : "end"), typeLabel(type)); }
  function cardItem(d) {
    var a = h("a", "item"); a.href = "#card-" + d.id;
    var r = h("div", "row"); r.appendChild(typeTag(d.type)); a.appendChild(r);
    a.appendChild(ko(h("h3", null, d.title)));
    a.appendChild(h("p", null, tr(d.summary)));
    if (d.reviewed) r.appendChild(h("span", "tag ok", s().reviewedBadge)); /* only cards a native teacher checked (§3.2) */
    a.appendChild(h("span", "more", s().readCard));
    return a;
  }
  function unique(arr) { return arr.filter(function (x, i) { return arr.indexOf(x) === i; }); }

  /* ---------- check screen ---------- */
  var SAMPLES = [
    { text: "어제 친구를 만나는데 너무 재미있었어요.", preset: null },
    { text: "저는 책를 읽어요.", preset: null },
    { text: "학교에 공부해요.", preset: null },
    { text: "피곤해서 쉬세요.", preset: null },
    { text: "어제 영화 봤어.", preset: "formal" },
    { text: "그 식당 음식이 정말 맛있었어.", preset: "polite+recall" }
  ];
  /* 2026-12-22 (owner): the example sentences are free for everyone, without login. They are not saved to
     History or the sheet, so they don't count in Trending or "Your top 2 mistakes". */
  function isSample(text) { var t = normSentence(text); return SAMPLES.some(function (x) { return x.text === t; }); }
  function hasKorean(text) { return /[가-힣]/.test(text); }
  /* On a phone the answer is below the button: move to it after a check (2026-12-22). */
  function showAnswer(res, input) {
    if (input) input.blur(); /* closes the phone keyboard */
    setTimeout(function () {
      var r = res.getBoundingClientRect();
      if (r.width < window.innerWidth * 0.6) return; /* two columns: already beside the button */
      var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      res.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    }, 30);
  }
  /* Translations for corrected sample sentences (shown only on an exact match). */
  var KNOWN = {
    "어제 친구를 만났는데 너무 재미있었어요.": { en: "I met a friend yesterday, and it was so much fun.", ja: "昨日友達に会ったのですが、とても楽しかったです。", zh: "昨天见了朋友，非常开心。" },
    "저는 책을 읽어요.": { en: "I read a book.", ja: "私は本を読みます。", zh: "我读书。" },
    "학교에서 공부해요.": { en: "I study at school.", ja: "学校で勉強します。", zh: "我在学校学习。" },
    "피곤하니까 쉬세요.": { en: "You're tired, so get some rest.", ja: "疲れているので、休んでください。", zh: "你累了，休息一下吧。" }
  };
  var draft = { text: SAMPLES[0].text, level: null, nuance: null, preset: null, custom: "", checked: null };
  /* Checking needs an account (2026-12-01). Logging in with Google or an email link reloads the page,
     so the typed sentence and situation are kept in sessionStorage and put back afterwards;
     a Check pressed before login runs by itself once the account is loaded. */
  var DRAFT_KEY = "nk_draft_before_login", autoRun = null;
  function keepDraft(run) {
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ text: draft.text, level: draft.level, nuance: draft.nuance, voice: voiceDraft.text, run: run || null })); } catch (e) {}
  }
  /* the answer itself and the "In other tones" lines */
  function guardSits(sit) { return [sit, {}, { preset: "casual" }, { preset: "polite" }, { preset: "formal" }, Object.assign({}, sit, { noAsk: true })]; }
  function needLogin(run, msg) {
    if (user()) return false;
    keepDraft(run);
    openDlg("login", null, msg || s().loginToCheck);
    return true;
  }
  /* 2026-12-29 (owner): a guest's own sentence shows only HOW MANY things there are to fix; the answer needs a free login.
     The numbers are the same as the badges in the result. Words missing from the dictionary arrive a moment later. */
  function guestPeek(res, text, sit) {
    var S = s(), a = analyzer.analyze(text, sit), t = teacherAnswer(text, sit), bad, tone;
    if (t && normSentence(t.answer) === normSentence(text)) { bad = 0; tone = 0; }
    else if (t && JE.sheet.normText(t.answer) !== JE.sheet.normText(a.correctedText)) { bad = 1; tone = 0; }
    else { tone = a.issues.filter(isStyle).length; bad = a.issues.length - tone; }
    var sure = !!t || nativeConfirmed(text, sit.preset), why = { title: S.peekTitle, text: S.peekLead };
    var box = h("div", "guest-try guest-peek"), line = phrased(h("h3"), "");
    function put(c) {
      why.count = c; line.textContent = ""; phrased(line, c);
      if ($("#dlg").open && dlgWhy === why) setDlgMode(mode);
    }
    var asks = !t && !sure && askOpen(a);
    put(asks && !bad && !tone ? S.peekAsk : bad || tone ? S.peekFound(bad, tone) : sure ? S.peekNone : S.peekDone);
    box.appendChild(line); box.appendChild(h("p", null, S.peekLead));
    box.appendChild(btn("pri", S.peekBtn, function () { keepDraft("check"); openDlg("login", null, why); }));
    res.textContent = ""; res.appendChild(box);
    keepDraft("check"); openDlg("login", null, why);
    if (!bad && !tone && !sure && !asks && JE.spell) JE.spell.suspects(text, analyzer.analyze(text, {})).then(function (w) {
      if (box.isConnected && JE.spell.status() === "ready") put(w.length ? S.peekWords(w.length) : S.peekNone);
    });
  }
  function restoreDraft() {
    var d = null;
    try { d = JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null"); } catch (e) {}
    if (!d) return;
    if (typeof d.text === "string") draft.text = d.text;
    if (d.level !== undefined) draft.level = d.level;
    if (d.nuance !== undefined) draft.nuance = d.nuance;
    if (typeof d.voice === "string") voiceDraft.text = d.voice;
    setPreset(presetKey(draft.level, draft.nuance)); /* keep draft.preset in step with the restored rows */
    /* keep it until the account is there, so a run waiting for login isn't lost */
    if (user()) { try { sessionStorage.removeItem(DRAFT_KEY); } catch (e) {} autoRun = d.run; }
  }
  function setPreset(k) {
    var sp = splitKey(k);
    if (sp.nuance === "custom") sp.nuance = null; /* Custom is now a question to a native speaker, not a filter */
    if (VARIANT_MODE) sp.nuance = null; /* nuance shows as variants in the result instead */
    draft.level = sp.level; draft.nuance = sp.nuance; draft.preset = presetKey(sp.level, sp.nuance);
  }
  setPreset(ST.get().settings.defaultPreset || null);
  function situation() { return { preset: draft.preset, text: draft.nuance === "custom" ? draft.custom : "" }; }

  /* Hover / focus tips on particles, endings and fixes (Check result). */
  var PART_CARD = { "은": "eun-neun", "는": "eun-neun", "이": "i-ga", "가": "i-ga", "을": "eul-reul", "를": "eul-reul", "에": "e-eseo", "에서": "e-eseo",
    "로": "euro", "으로": "euro", "하고": "hago-rang", "랑": "hago-rang", "이랑": "hago-rang", "와": "hago-rang", "과": "hago-rang" };
  function endCard(t) {
    if (/니까$/.test(t) || /서$/.test(t)) return "aseo-nikka";
    if (/[았었였]는데$/.test(t)) return "past-neunde";
    if (/는데$/.test(t)) return "neunde";
    /* 2026-11-30 cards */
    if (/거든(요)?$/.test(t)) return "geodeunyo";
    if (/잖아(요)?$/.test(t)) return "janayo";
    if (/(네|네요|군요)$/.test(t)) return "neyo";
    if (/(더라|더라고|더라고요|더군요)$/.test(t)) return "deoragoyo";
    if (/(지|죠|지요)$/.test(t)) return "ji-jyo";
    return null;
  }
  /* Card ids related to a sentence: cards of its fixes, then of the particles / endings in it and in the fixed sentence. */
  function relatedCardIds(text, sit) {
    var a = analyzer.analyze(text, sit), ids = [];
    function add(id) { if (id && cardById(id) && ids.indexOf(id) < 0) ids.push(id); }
    a.issues.forEach(function (it) { var c = issueCard(it); if (c) add(c.id); });
    [a.orig, a.fixed].forEach(function (groups) {
      (groups || []).forEach(function (g) {
        g.forEach(function (seg) {
          if (seg.c === "part") add(PART_CARD[seg.t]);
          else if (seg.c === "end") add(endCard(wordOf(g)));
        });
      });
    });
    return ids;
  }
  /* The card for an issue: its own card, or (ending nuance / -었지) the card of the new ending. */
  function issueCard(it) {
    if (it.card) return cardById(it.card);
    if (it.rule === "nuance" && it.nuance === "recall" && /었(지|죠)$/.test(it.right || "")) return cardById("deoragoyo");
    if (it.rule === "nuance" || it.rule === "jiNews") { var id = endCard(String(it.right || "")); return id ? cardById(id) : null; }
    return null;
  }
  function wordOf(g) { return g.map(function (x) { return x.t; }).join("").replace(/[.,!?。、？！]+$/, ""); }
  function issueFor(issues, word, side) {
    var hit = null;
    issues.forEach(function (it) {
      var w = side === "ok" ? it.right : it.wrong;
      if (!hit && w && (w === word || word.indexOf(w) >= 0 || w.indexOf(word) >= 0)) hit = it;
    });
    return hit;
  }
  /* 2026-12-22 (owner): a tone or nuance change is not a grammar mistake. These rules get a yellow "Tone / nuance"
     badge and a yellow mark on the whole word (봤지 → 봤습니다); particles, endings and spelling stay red. */
  var STYLE_RULES = { level: 1, jiNews: 1, nuance: 1, pronoun: 1, honTo: 1, honVerb: 1, honSelf: 1, verbEnd: 1, advOrder: 1, noPart: 1 };
  function isOrder(it) { return it.rule === "verbEnd" || it.rule === "advOrder"; }
  function isStyle(it) { return !!STYLE_RULES[it.rule]; }
  function toneGroups(groups, issues, side) {
    return groups.map(function (g) {
      if (!g.some(function (x) { return x.c === side; })) return g;
      var full = g.map(function (x) { return x.t; }).join(""), word = wordOf(g);
      var hits = issues.filter(function (it) {
        var w = side === "ok" ? it.right : it.wrong;
        return w && (w === word || word.indexOf(w) >= 0 || w.indexOf(word) >= 0);
      });
      if (!word || !hits.length || !hits.every(isStyle)) return g;
      return [{ t: word, c: side === "bad" ? "tone" : "ok" }, { t: full.slice(word.length) }];
    });
  }
  /* 2026-12-28 word check (js/spell.js): words that are not in the dictionary get a grey dotted line and a "check the
     spelling" note under the sentence. Never a correction and never counted as a mistake (names and foreign words are
     missing too). Only words the rules left alone; it arrives a moment after the answer. */
  /* 2026-12-29 (owner): right under the answer, say that mistakes may remain and link to the written question.
     Not shown when a native speaker confirmed the sentence. */
  function missNote(text) {
    var S = s(), box = h("div", "miss-note"), b = h("button", "miss-link", S.missAsk);
    box.appendChild(h("p", null, text));
    b.type = "button"; b.setAttribute("aria-haspopup", "dialog");
    b.appendChild(h("span", "miss-cost", " · " + S.costLbl(COST_CUSTOM)));
    b.onclick = function () { openCustomAsk(S.missQuestion); };
    box.appendChild(b);
    return box;
  }
  /* ---------- "What did you mean?" (2026-12-31, owner) ----------
     Some fixes depend on the meaning, so the learner chooses it. The choice is kept in this browser only (a short code of
     the sentence, not the sentence), so History shows the same answer. */
  var MEAN_KEY = "nk_meaning_v1", means = {};
  try { means = JSON.parse(localStorage.getItem(MEAN_KEY) || "{}") || {}; } catch (e) { means = {}; }
  function meanKey(text, kind) {
    var t = kind + "|" + normSentence(text), x = 5381, y = 52711, i;
    for (i = 0; i < t.length; i++) { x = (x * 33 ^ t.charCodeAt(i)) >>> 0; y = (y * 31 + t.charCodeAt(i)) >>> 0; }
    return x.toString(36) + y.toString(36);
  }
  function setMeaning(text, kind, pick) {
    var k = meanKey(text, kind), all;
    delete means[k]; if (pick !== null) means[k] = pick;
    all = Object.keys(means); if (all.length > 300) all.slice(0, all.length - 300).forEach(function (x) { delete means[x]; });
    try { localStorage.setItem(MEAN_KEY, JSON.stringify(means)); } catch (e) {}
  }
  analyzer.setAsk(function (text, kind) { var p = means[meanKey(text, kind)]; return typeof p === "number" ? p : null; });
  /* the sentence on screen still has an open question (or still needs the learner's own change) */
  var MEAN_OWN = { met: 1, when: 1, later: 1, to: 1, fix: 1 };
  function askOpen(a) { return (a.asks || []).filter(function (q) { return q.pick === null || q.pick === 2 || (q.pick === 1 && MEAN_OWN[q.kind]); })[0] || null; }
  /* the sentence if every open question is answered yes */
  function accepted(text, sit) { return analyzer.analyze(text, Object.assign({}, sit, { noAsk: true })).correctedText; }
  function askNow(a) { return (a.asks || []).filter(function (q) { return q.pick === null; })[0] || null; }
  function meanOpts(q) { var S = s(); return S.mean[q.kind].opts(S.meanWho[q.noun] || (q.kind === "to" ? q.noun : S.meanWhoElse), q); }
  /* one box per answered question, then the first question that is still open (never two questions at a time) */
  function meaningBoxes(res, text, sit, a) {
    (a.asks || []).forEach(function (q) { if (q.pick !== null) res.appendChild(meaningBox(res, text, sit, q)); });
    var q = askNow(a);
    if (q) res.appendChild(meaningBox(res, text, sit, q));
  }
  function meaningBox(res, text, sit, q) {
    var S = s(), M = S.mean[q.kind], fix = q.kind === "fix", box = h("div", "mean-box"), opts = meanOpts(q);
    var id = fix ? "fix:" + q.rule + ":" + q.wrong : q.kind;
    function choose(p) {
      setMeaning(text, id, p);
      renderResult(res, text, sit, false);
      var next = p === null ? res.querySelector(".mean-box .mean-opt") : [].filter.call(res.querySelectorAll(".mean-box"), function (x) { return x.dataset.ask === id; })[0];
      if (next && p !== null) next = res.querySelector(".mean-opt") || next.querySelector(".mean-again");
      if (next) next.focus({ preventScroll: true });
    }
    box.dataset.ask = id;
    if (q.pick === null) {
      var title = fix ? S.meanFixTitle : S.meanTitle;
      box.setAttribute("role", "group"); box.setAttribute("aria-label", title);
      box.appendChild(phrased(h("h3"), title));
      if (fix) {
        var line0 = ko(h("p", "mean-pair")); line0.appendChild(h("span", null, q.wrong)); line0.appendChild(h("span", "arrow", " → ")); line0.appendChild(h("b", null, q.right)); box.appendChild(line0);
        var why = issueText(S, { rule: q.rule, wrong: q.wrong, right: q.right }).replace(/^[“「"][^”」"]*[”」"]\s*→\s*[“「"][^”」"]*[”」"]\s*[:：]\s*/, "");
        box.appendChild(h("p", null, why.charAt(0).toUpperCase() + why.slice(1)));
      }
      box.appendChild(h("p", null, fix ? S.meanFixLead : S.meanLead));
      var list = h("div", "mean-opts");
      opts.concat(S.meanUnsure).forEach(function (t, i) { list.appendChild(btn(i === 2 ? "mean-opt mean-skip" : "mean-opt", t, function () { choose(i); })); });
      box.appendChild(list);
      return box;
    }
    box.classList.add("done");
    var line = h("p", "mean-said");
    if (q.pick < 2 && !fix) { line.appendChild(h("span", "mean-lbl", S.meanSaid + " ")); line.appendChild(h("b", null, opts[q.pick])); }
    else line.appendChild(h("span", null, fix && q.pick === 0 ? S.meanFixed(q.wrong, q.right) : fix && q.pick === 1 ? S.meanKept(q.wrong) : S.meanLeft));
    box.appendChild(line);
    if (q.pick === 1 && M.tip) box.appendChild(h("p", "mean-tip", M.tip(q.wrong, q.when, q.noun)));
    var row = h("div", "mean-row"), again = h("button", "miss-link mean-again", S.meanChange); again.type = "button";
    again.onclick = function () { choose(null); };
    row.appendChild(again);
    if (q.pick === 2 || (fix && q.pick === 1)) {
      var n = h("button", "miss-link", S.missAsk); n.type = "button"; n.setAttribute("aria-haspopup", "dialog");
      n.appendChild(h("span", "miss-cost", " · " + S.costLbl(COST_CUSTOM)));
      n.onclick = function () { openCustomAsk(S.missQuestion); }; row.appendChild(n);
    }
    box.appendChild(row);
    return box;
  }
  /* ---------- "When does this happen?" (2026-12-31, owner) ----------
     Three optional buttons under the answer. The learner says when it happens; the last word is compared with that.
     Kept only while the page is open; nothing is sent. */
  var whenPick = {};
  function whenBox(res, text, main) {
    var f = analyzer.whenForms(main); if (!f) return;
    var S = s(), W = S.when, key = normSentence(text), box = h("div", "mean-box when-box"), chips = h("div", "when-chips"), out = h("div", "when-out");
    box.setAttribute("role", "group"); box.setAttribute("aria-label", W.title);
    box.appendChild(phrased(h("h3"), W.title));
    out.setAttribute("aria-live", "polite");
    var bs = ["past", "now", "later"].map(function (k) {
      var b = h("button", "chip", W[k]); b.type = "button";
      b.onclick = function () { whenPick[key] = whenPick[key] === k ? null : k; paint(); };
      chips.appendChild(b); return [k, b];
    });
    function say(t) { out.appendChild(h("p", null, t)); }
    function show(word, why) {
      var fixed = main.replace(new RegExp(f.last.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "([.!~…\\s]*)$"), word + "$1"), fx = h("div", "fix");
      fx.appendChild(sentenceEl(wordDiff(main, fixed, "ok"))); out.appendChild(fx); say(why);
    }
    function paint() {
      var k = whenPick[key]; out.textContent = "";
      bs.forEach(function (x) { x[1].setAttribute("aria-pressed", String(x[0] === k)); });
      if (!k) return;
      var bad = k === "past" ? f.laterWord : f.pastWord; /* 내일 … and "it already happened" */
      if (bad) { say(k === "past" ? W.clashLater(bad) : k === "now" ? W.clashPastNow(bad) : W.clashPast(bad)); return; }
      if (k === "past") f.now === "past" ? say(W.fits(f.last)) : show(f.past, W.toPast(f.last, f.past));
      else if (k === "now") f.now === "now" ? say(W.fits(f.last)) : show(f.pres, W.toNow(f.last, f.pres));
      else if (!f.later) say(f.now === "now" ? W.laterState(f.last) : W.laterAsk);
      else if (f.now === "now") show(f.later, W.laterBoth(f.last, f.later));
      else show(f.later, W.toLater(f.last, f.later));
    }
    box.appendChild(chips); box.appendChild(out); paint();
    /* a new form that is not in the dictionary is never offered */
    function add() { if (res.contains(mark)) mark.replaceWith(box); }
    var mark = h("span"); res.appendChild(mark);
    if (!JE.spell || JE.spell.status() === "off") { add(); return; }
    var ws = [f.past, f.pres, f.later].filter(function (x) { return x && x !== f.last; }).join(" ");
    Promise.race([JE.spell.unknown(ws), new Promise(function (d) { setTimeout(function () { d([]); }, 2500); })]).then(function (bad) { if (!bad.length) add(); });
  }
  /* 2027-01-01 "Which word did you mean?": up to 3 words for a word the dictionary does not know. The learner chooses (never changed for them),
     and the sentence is checked again with that word, free. Kept only until the page closes; nothing is sent.
     chosen: written sentence → sentence with the words chosen; picked: that sentence → { orig, list }; kept: words the learner says are right; skipped: "not sure" (both asked again when Check is pressed). */
  var chosen = {}, picked = {}, keptWords = {}, skipped = {};
  function pickedBox(res, text, sit, after) {
    var mine = picked[text], S = s();
    if (!mine) return after;
    var d = h("div", "mean-box done pick-box"), l = h("p", "mean-said"), row = h("div", "mean-row"), back = h("button", "miss-link mean-again", S.meanChange);
    l.appendChild(h("span", "mean-lbl", S.pickSaid + " "));
    mine.list.forEach(function (x, i) { if (i) l.appendChild(document.createTextNode(", ")); var k = ko(h("span", null, x.was + " → ")); k.appendChild(h("b", null, x.now)); l.appendChild(k); });
    back.type = "button";
    back.onclick = function () { delete chosen[mine.orig]; skipped = {}; renderResult(res, mine.orig, sit, false); };
    row.appendChild(back); d.appendChild(l); d.appendChild(row);
    after.insertAdjacentElement("afterend", d);
    return d;
  }
  /* note: the "check the spelling" box. It waits while we ask, and stays away when every word is settled. */
  function wordChoice(res, text, sit, bad, after, note) {
    if (!JE.choice || !JE.meaning) return;
    var S = s(), at = after.nextElementSibling && after.nextElementSibling.classList.contains("pick-box") ? after.nextElementSibling : after, open = 0;
    /* 2027-01-01 (owner): "Same sentence, different feel" repeats the unread word, so it waits until the learner has picked one.
       "It's right as I wrote it" brings it back; "none of these" keeps it hidden. No words to offer (names): nothing is hidden. */
    function waitCards(on) { var f = res.querySelector(".variants-fold"); if (f) f.hidden = on; }
    (function next(i, moved) {
      while (i < bad.length && (keptWords[bad[i]] || skipped[bad[i]])) { if (skipped[bad[i]]) open++; i++; }
      if (i >= bad.length) { note.hidden = !open && bad.every(function (w) { return keptWords[w]; }); waitCards(bad.some(function (w) { return skipped[w] && !keptWords[w]; })); return; }
      var w = bad[i];
      var end = text.indexOf(w) + w.length;
      JE.choice.pick(w, lang, !!(JE.particle && JE.particle.takesObj && JE.particle.takesObj(text, end)), /^ +[가-힣]/.test(text.slice(end))).then(function (c) {
        if (!after.isConnected) return;
        if (!c.length) { open++; next(i + 1, moved); return; }
        note.hidden = true; waitCards(true);
        var box = h("div", "mean-box pick-box"), p = ko(h("p", "mean-pair")), list = h("div", "mean-opts");
        box.setAttribute("role", "group"); box.setAttribute("aria-label", S.pickTitle);
        box.appendChild(phrased(h("h3"), S.pickTitle));
        p.appendChild(h("b", null, w)); p.appendChild(h("span", "arrow", " → ?")); box.appendChild(p);
        box.appendChild(h("p", null, S.pickLead));
        c.forEach(function (o, n) {
          var b = btn("mean-opt pick-opt", "", function () {
            var t = text.replace(new RegExp("(^|[^가-힣])" + w + "(?![가-힣])"), function (m, a) { return a + o.w; }), m = picked[text], orig = m ? m.orig : text;
            if (t === text) t = text.replace(w, o.w);
            function show() {
              if (!after.isConnected) return;
              picked[t] = { orig: orig, list: (m ? m.list : []).concat({ was: w, now: o.w }) }; chosen[orig] = t;
              renderResult(res, orig, sit, false);
              var f = res.querySelector(".mean-again"); if (f) f.focus({ preventScroll: true });
            }
            JE.spell.guard(t, guardSits(sit)).then(show, show);
          });
          b.appendChild(ko(h("span", "pick-w", o.w)));
          if (o.m.length) {
            var tip = h("span", "pick-tip"); tip.id = "pick-" + i + "-" + n; b.setAttribute("aria-describedby", tip.id);
            o.m.slice(0, 2).forEach(function (y) { var r = h("span", "pick-row"), g = h("span", null, y.t); r.appendChild(ko(h("b", null, y.w))); g.setAttribute("lang", lang); r.appendChild(g); tip.appendChild(r); });
            b.appendChild(tip);
          }
          list.appendChild(b);
        });
        function done() { box.remove(); next(i + 1, true); }
        list.appendChild(btn("mean-opt", S.pickKeep, function () { keptWords[w] = 1; done(); }));
        list.appendChild(btn("mean-opt mean-skip", S.pickSkip, function () { skipped[w] = 1; open++; done(); }));
        box.appendChild(list);
        if (c.some(function (o) { return o.m.length; })) {
          var src = h("p", "note pick-src", S.pickSource + " · "), la = h("a", null, "CC BY-SA 2.0 KR");
          la.href = "https://creativecommons.org/licenses/by-sa/2.0/kr/"; la.target = "_blank"; la.rel = "noopener"; src.appendChild(la); box.appendChild(src);
        }
        at.insertAdjacentElement("afterend", box);
        if (moved) { var first = box.querySelector(".mean-opt"); if (first) first.focus({ preventScroll: true }); }
      });
    })(0);
  }
  /* 2027-01-01 (owner): press a blue particle → compare it with the ones learners mix up; choosing one checks the sentence again, free (same box as the word choice). */
  function markParts(sent, text) {
    var at = 0, some = false;
    [].forEach.call(sent.childNodes, function (n) {
      var t = partText(n);
      if (n.nodeType === 1 && n.classList.contains("part") && JE.particle.compare(text, at, t)) { n.classList.add("part-can"); n.setAttribute("role", "button"); some = true; }
      at += t.length;
    });
    return some;
  }
  function partText(n) { return (n.nodeType === 3 ? n.data : n.firstChild ? n.firstChild.data || "" : "").replace(/\u2060/g, ""); }
  var PART_EX = { topic: "저는 학생이에요.", subj: "비가 와요.", obj: "책을 읽어요.", e: "학교에 가요.", eseo: "학교에서 공부해요.", ro: "버스로 가요.", ege: "친구에게 선물을 줘요.", wa: "친구하고 놀아요.", "do": "저도 가요." };
  function particleCompare(res, text, sit, sentP) {
    if (res._part) { res.removeEventListener("click", res._part); res.removeEventListener("keydown", res._part); res._part = null; }
    if (!JE.particle || !markParts(sentP, text)) return;
    var S = s(), hint = h("p", "note part-hint", S.partHint), panel = null, on = null;
    sentP.insertAdjacentElement("afterend", hint);
    function sent() { return res.querySelector(".sentence"); }
    function close() { if (panel) panel.remove(); panel = null; if (on) on.classList.remove("part-on"); on = null; sent().classList.remove("picking"); }
    function open(sp) {
      var same = sp === on; close(); if (same) return;
      var at = 0, n = sp.previousSibling; while (n) { at += partText(n).length; n = n.previousSibling; }
      var c = JE.particle.compare(text, at, partText(sp));
      if (!c) return;
      on = sp; sp.classList.add("part-on"); sent().classList.add("picking"); sp.blur();
      panel = h("div", "mean-box part-box"); panel.setAttribute("role", "group"); panel.setAttribute("aria-label", S.partTitle);
      panel.appendChild(h("h3", null, S.partTitle));
      function row(cls, w, k, tag) {
        var b = cls ? btn(cls, "") : h("div", "part-now"), top = h("span", "part-top"); top.appendChild(ko(h("b", null, w))); if (tag) top.appendChild(h("span", "part-tag", tag)); b.appendChild(top);
        b.appendChild(h("span", "part-m", S.partKinds[k][0])); var ex = h("span", "part-x"); ex.appendChild(ko(h("span", null, PART_EX[k]))); ex.appendChild(h("span", null, " " + S.partKinds[k][1])); b.appendChild(ex);
        return b;
      }
      var list = h("div", "mean-opts"); list.appendChild(row(null, c.was, c.k, S.partYou));
      c.list.forEach(function (o) {
        var back = analyzer.analyze(o.text, Object.assign({}, sit, { noAsk: true })).issues.some(function (i) { return String(i.wrong).indexOf(o.w) >= 0 && !isStyle(i); });
        var b = row("mean-opt part-opt", o.w, o.k, back ? S.partNo : "");
        b.onclick = function () {
          var m = picked[text], orig = m ? m.orig : text;
          function show() { picked[o.text] = { orig: orig, list: (m ? m.list : []).concat({ was: c.was, now: o.w }) }; chosen[orig] = o.text; renderResult(res, orig, sit, false); var f = res.querySelector(".mean-again"); if (f) f.focus({ preventScroll: true }); }
          JE.spell.guard(o.text, guardSits(sit)).then(show, show);
        };
        list.appendChild(b);
      });
      panel.appendChild(list); panel.appendChild(h("p", "note", S.partFree));
      var x = h("button", "miss-link", S.partKeep); x.type = "button"; x.onclick = close; panel.appendChild(x);
      hint.insertAdjacentElement("afterend", panel);
    }
    /* the sentence may be redrawn by the dictionary check, so listen on its box; one listener per drawing */
    res._part = function (e) {
      if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
      var sp = e.target.closest && e.target.closest(".part-can"); if (!sp || sp.parentNode !== sent()) return;
      e.preventDefault(); open(sp);
    };
    res.addEventListener("click", res._part); res.addEventListener("keydown", res._part);
  }
  function wordCheck(res, text, a, sent, status, clean, sit) {
    if (!JE.spell) return;
    JE.spell.suspects(text, analyzer.analyze(text, {})).then(function (bad) {
      if (!bad.length || !sent.isConnected) return;
      var S = s(), marked = toneGroups(a.orig, a.issues, "bad").map(function (g) {
        var full = g.map(function (x) { return x.t; }).join(""), w = bad.filter(function (x) { return full.replace(/[^가-힣]+/g, "") === x; })[0];
        /* a tone change (yellow, or only its ending marked) gives way to the dotted line; a real fix stays red */
        var it = w && issueFor(a.issues, w, "bad");
        if (!w || (it && !isStyle(it) && g.some(function (x) { return x.c === "bad"; }))) return g;
        var i = full.indexOf(w);
        return [{ t: full.slice(0, i) }, { t: w, c: "unk" }, { t: full.slice(i + w.length) }];
      });
      var again = sentenceEl(marked, a.issues); sent.replaceWith(again); if (JE.particle) markParts(again, text);
      var tag = h("span", "tag status unk-tag", S.spTag(bad.length));
      if (clean) { status.textContent = ""; clean.querySelector("p").textContent = S.missMore; }
      status.appendChild(tag);
      var box = h("div", "word-check"), p = h("p", "wc-words");
      bad.forEach(function (w, i) { if (i) p.appendChild(document.createTextNode(", ")); p.appendChild(ko(h("b", null, w))); });
      box.appendChild(p);
      /* say why there is no answer for these words (2026-12-29): no Try this at all, or a Try this that keeps them as written */
      box.appendChild(h("p", "wc-why", (res.querySelector(".fix") ? S.spLeft : S.spNoFix)(bad.length)));
      box.appendChild(h("p", "note", S.spNote(bad.length)));
      status.insertAdjacentElement("afterend", box);
      wordChoice(res, text, sit, bad, status, box);
      /* "Particles and endings look fine" does not go with a word we could not read */
      var ask = res.querySelector(".ask-more.unsure");
      if (ask) { ask.classList.remove("unsure"); ask.querySelector("h3").replaceWith(phrased(h("h3"), S.askMoreTitle)); ask.querySelector("p").textContent = S.askMoreBody; }
    });
  }
  function segTip(seg, g, issues) {
    var S = s(), head, body = [], card = null, lvl = null, tip = h("span", "tip");
    if (seg.c === "unk") { head = S.spTipTitle; body.push(S.spTip); }
    else if (seg.c === "bad" || seg.c === "ok" || seg.c === "tone") {
      head = seg.c === "bad" ? S.tipBad : seg.c === "tone" ? S.tipTone : S.tipOk;
      var it = issueFor(issues, wordOf(g), seg.c === "ok" ? "ok" : "bad");
      if (it) { body.push(issueText(S, it)); card = issueCard(it); }
      if (it && seg.c === "tone" && isOrder(it)) head = S.tipOrder;
      if (it && seg.c === "tone" && it.rule === "noPart") head = S.tipPartOut;
    } else {
      head = seg.c === "part" ? S.particle : S.ending;
      card = cardById(seg.c === "part" ? PART_CARD[seg.t] : endCard(wordOf(g)));
      if (card) body.push(tr(card.summary));
      else {
        if (seg.c === "end") lvl = /니다$/.test(seg.t) ? S.levelName.formal : /요$/.test(seg.t) ? S.levelName.polite : null;
        body.push(seg.c === "part" ? S.tipPart : S.tipEnd);
      }
    }
    tip.setAttribute("role", "tooltip"); tip.setAttribute("lang", lang);
    tip.appendChild(h("b", null, head));
    if (card && seg.c !== "bad" && seg.c !== "ok" && seg.c !== "tone") tip.appendChild(ko(h("span", "tip-ko", card.title)));
    if (card && card.reviewed) tip.appendChild(h("span", "tip-ok", S.reviewedBadge));
    if (lvl) tip.appendChild(h("span", "tip-ko", lvl));
    body.forEach(function (t) { tip.appendChild(h("span", null, t)); });
    return tip;
  }
  function sentenceEl(groups, issues) {
    var p = ko(h("p", "sentence" + (issues ? " tips" : "")));
    groups.forEach(function (g) {
      g.forEach(function (seg) {
        if (!seg.t) return;
        if (seg.c && issues) {
          var sp = h("span", seg.c + " seg-tip", seg.t); sp.tabIndex = 0;
          sp.appendChild(segTip(seg, g, issues)); p.appendChild(sp);
        } else if (seg.c) p.appendChild(h("span", seg.c, seg.t));
        else p.appendChild(document.createTextNode(seg.t));
      });
    });
    return p;
  }

  function situationPicker(onChange) {
    var S = s(), f = h("div", "field sit-picker");
    var lab = h("label", null, S.sitLabel + " "); lab.appendChild(h("span", "opt", "(" + S.sitOptional + ")"));
    lab.id = "sitLbl"; f.appendChild(lab);
    var customWrap = h("div", "custom-sit"), input = h("input");
    input.id = "sit"; input.type = "text"; input.autocomplete = "off"; input.maxLength = 120;
    input.placeholder = S.customPh; input.value = draft.custom;
    var cl = h("label", null, S.customLabel); cl.setAttribute("for", "sit");
    customWrap.appendChild(cl); customWrap.appendChild(input);
    var none = h("p", "sit-none", S.sitNoneHint);
    var rows = [];
    function chip(label, form, on) {
      var b = h("button", "chip"); b.type = "button";
      b.appendChild(document.createTextNode(label));
      if (form) { b.appendChild(document.createTextNode(" ")); b.appendChild(ko(h("span", "chip-form", "(" + form + ")"))); }
      b.onclick = on;
      return b;
    }
    function row(titleKey, keys, table, field) {
      var wrap = h("div", "sit-row"), id = "sitRow-" + field;
      var t = h("p", "sit-row-title", S[titleKey]); t.id = id; wrap.appendChild(t);
      var chips = h("div", "sit-chips"); chips.setAttribute("role", "group"); chips.setAttribute("aria-labelledby", id);
      keys.forEach(function (k) {
        /* Custom: not a toggle — opens "Ask a native speaker" (3 credits, answer in My page) */
        if (k === "custom") {
          var cb = chip(table[k][0], "", function () { openCustomAsk(); });
          cb.classList.add("chip-ask"); cb.appendChild(h("span", "chip-cost", S.costLbl(COST_CUSTOM)));
          cb.setAttribute("aria-haspopup", "dialog");
          chips.appendChild(cb); return;
        }
        var b = chip(table[k][0], table[k][1], function () {
          draft[field] = draft[field] === k ? null : k; /* tap again to clear */
          draft.preset = presetKey(draft.level, draft.nuance);
          paint();
          onChange();
        });
        b.setAttribute("data-k", k); chips.appendChild(b);
      });
      wrap.appendChild(chips); rows.push({ el: chips, field: field });
      return wrap;
    }
    function paint() {
      if (input.value !== draft.custom) input.value = draft.custom;
      rows.forEach(function (r) {
        Array.prototype.forEach.call(r.el.children, function (b) {
          if (b.getAttribute("data-k")) b.setAttribute("aria-pressed", b.getAttribute("data-k") === draft[r.field] ? "true" : "false");
        });
      });
      customWrap.hidden = true; /* free-text situation moved into the Custom popup (2026-11-30) */
      none.hidden = !!(draft.level || draft.nuance);
    }
    f.appendChild(row("sitLevelTitle", LEVEL_KEYS, S.levelChips, "level"));
    if (!VARIANT_MODE) f.appendChild(row("sitNuanceTitle", NUANCE_KEYS, S.nuanceChips, "nuance"));
    f.appendChild(customWrap);
    f.appendChild(none);
    var tm = null;
    input.oninput = function () { draft.custom = input.value; clearTimeout(tm); tm = setTimeout(onChange, 350); };
    input.onkeydown = function (e) { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); onChange(); } };
    paint();
    f.sync = paint;
    return f;
  }

  /* 2026-12-23: a text box grows with its text (or placeholder) instead of hiding lines; max 360px, then it scrolls. */
  function grow(ta) {
    ta.style.height = "";
    if (ta.scrollHeight > ta.clientHeight + 1) ta.style.height = Math.min(ta.scrollHeight + ta.offsetHeight - ta.clientHeight, 360) + "px";
  }
  function growSoon(ta) { setTimeout(function () { grow(ta); }, 0); }
  /* 2026-12-23: sentence boxes take up to 300 characters.
     The counter shows only near the limit; at the limit it says so, because a longer paste is cut. */
  var TEXT_MAX = 300;
  /* 2027-01-01 (owner): one sentence this long (spaces included) gets a line under the box: split it into shorter ones */
  var LONG_ONE = 40;
  function hasLong(t) { return String(t).split(/[.!?…。！？\n]+/).some(function (x) { return x.trim().length >= LONG_ONE; }); }
  function limitText(ta) {
    ta.maxLength = TEXT_MAX;
    if (ta.value.length > TEXT_MAX) ta.value = ta.value.slice(0, TEXT_MAX);
    var box = h("div", "text-notes"), tip = h("p", "long-tip"), c = h("div", "char-count"); c.setAttribute("aria-live", "polite");
    tip.setAttribute("role", "status"); box.appendChild(tip); box.appendChild(c);
    box.paint = function () {
      var lg = hasLong(ta.value);
      tip.hidden = !lg; if (lg !== !!tip.textContent) tip.textContent = lg ? s().longTip : "";
      var n = ta.value.length, full = n >= TEXT_MAX;
      c.hidden = n < TEXT_MAX - 60;
      c.classList.toggle("full", full);
      c.textContent = c.hidden ? "" : n + " / " + TEXT_MAX + (full ? " · " + s().textFull : "");
    };
    box.paint();
    return box;
  }
  function vCheck(view) {
    var heroIn = heroBlock(view, null, s().heroTitle, s().heroLead);
    /* 2026-12-09: the AI-then-native box (crossCheck) was removed; the ✅ meaning is one line in the notice */
    /* Scope notice on the right: particles and endings only, word spelling isn't checked (user request 2026-12-04) */
    /* 2026-12-15 (owner test): computer = title + lead on the left, notice on the right, so the Check box is on the first screen;
       phone = the notice moves under the Check box (noticeBelow). The lead breaks after each sentence on a phone. */
    var heroRow = h("div", "hero-row"), heroMain = h("div", "hero-main"), lead0 = heroIn.querySelector(".lead"), h1 = heroIn.querySelector("h1");
    if (h1) heroMain.appendChild(h1);
    if (lead0) {
      var parts = String(s().heroLead).replace(/([.!?])\s+/g, "$1\n").split("\n"); /* no look-behind: older iPhone Safari cannot parse it */
      if (parts.length > 1) { lead0.textContent = ""; parts.forEach(function (t, i) { lead0.appendChild(h("span", "ln", (i ? " " : "") + t)); }); }
      else if (lang !== "en") { lead0.textContent = ""; phrased(lead0, s().heroLead); }
      heroMain.appendChild(lead0);
    }
    function noticeBox(cls) {
      var n = h("aside", "hero-notice " + cls);
      n.setAttribute("aria-label", s().noticeTitle);
      n.appendChild(h("p", "n-title", s().noticeTitle));
      n.appendChild(h("p", null, s().noticeBody));
      n.appendChild(h("p", "n-ok", s().noticeOk));
      return n;
    }
    heroRow.appendChild(heroMain); heroRow.appendChild(noticeBox("top"));
    heroIn.appendChild(heroRow);

    var tool = section(), g = h("div", "grid two"), c = h("div", "card cream");
    var f1 = h("div", "field");
    /* label + price box (same look as the AI Voice Check box): 5 free a day, then 1 credit (2026-12-02) */
    var head = h("div", "row between check-head");
    head.appendChild(h("label", null, s().yourSentence)).setAttribute("for", "s");
    var price = h("div", "cost"); price.appendChild(h("b", null, s().aiFreeBadge)); price.appendChild(h("span", null, s().checkFreeSub));
    head.appendChild(price);
    f1.appendChild(head);
    var ta = ko(h("textarea")); ta.id = "s"; ta.spellcheck = false; ta.rows = 3; ta.value = draft.text;
    var tw = h("div", "ta-wrap"), clr = h("button", "ta-clear", "×"); clr.type = "button";
    clr.setAttribute("aria-label", s().clearSentence); clr.title = s().clearSentence;
    clr.onclick = function () { ta.value = ""; draft.text = ""; grow(ta); cnt.paint(); show(); ta.focus(); };
    tw.appendChild(ta); tw.appendChild(clr); f1.appendChild(tw);
    var cnt = limitText(ta); draft.text = ta.value; f1.appendChild(cnt);
    var samples = h("div", "row sample");
    samples.appendChild(h("span", null, s().tryExample));
    SAMPLES.forEach(function (x, i) {
      var b = h("button", null, String(i + 1)); b.type = "button";
      b.onclick = function () {
        /* Start clean: new text, the sample's own situation, no leftover custom note or old result. */
        ta.value = x.text; draft.text = x.text; grow(ta); cnt.paint(); setPreset(x.preset); draft.custom = "";
        picker.sync(); show();
      };
      samples.appendChild(b);
    });
    f1.appendChild(samples);
    c.appendChild(f1);

    /* Changing who it's for clears the answer until Check is pressed again. */
    var picker = situationPicker(function () { show(); });
    c.appendChild(picker);

    var go = btn("acc wide lg", s().check, function () { run(true); });
    go.style.marginTop = "24px";
    c.appendChild(go);
    /* Daily free checks: 5 a day, back at midnight in the visitor's own time zone. */
    var freeNote = h("p", "note sp free-left"); c.appendChild(freeNote);
    function paintFreeCheck() {
      if (!user()) { freeNote.textContent = s().checkLoginFirst(ST.FREE_CHECK); return; }
      var n = ST.freeCheckLeft();
      freeNote.textContent = n ? s().checkFreeLeft(n, ST.FREE_CHECK) : (user() ? s().checkFreeDoneUser(ST.FREE_CHECK) : s().checkFreeDone(ST.FREE_CHECK));
    }
    paintFreeCheck();
    if (JE.sheet && JE.sheet.enabled) c.appendChild(privNote(s().sheetNote));

    var res = h("div", "card result-card"); res.id = "res"; res.setAttribute("aria-live", "polite");
    g.appendChild(c); g.appendChild(res); tool.inner.appendChild(g); tool.inner.appendChild(noticeBox("below")); view.appendChild(tool.el);

    ta.onkeydown = function (e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); run(true); } };
    growSoon(ta);
    ta.oninput = function () { draft.text = ta.value; grow(ta); cnt.paint(); clr.hidden = !ta.value; if (draft.checked || peeked) show(); if (JE.spell) JE.spell.warm(); };

    /* Grammar cards for the checked sentence (2026-11-30, replaces "Popular grammar cards"):
       the cards of its fixes first, then of every particle / ending marked in the sentence and in Try this. */
    var pop = section("band"), head = h("div", "section-head");
    head.appendChild(h("h2", null, s().relatedCards));
    head.appendChild(link("btn", s().seeAll, "#cards"));
    pop.inner.appendChild(head);
    var relNote = h("p", "note"), l = h("div", "grid three list");
    pop.inner.appendChild(relNote); pop.inner.appendChild(l); view.appendChild(pop.el);
    function paintRelated(text) {
      l.textContent = ""; relNote.textContent = "";
      pop.el.hidden = !text; /* 2026-12-11: shown only after Check */
      if (!text) return;
      var ids = relatedCardIds(text, situation());
      if (!ids.length) { relNote.textContent = s().relatedNone; return; }
      ids.forEach(function (id) { var d = cardById(id); if (d) l.appendChild(cardItem(d)); });
    }

    /* charge: a real check pressed by the user (spends a credit, auto-saves).
       Re-renders after a language or situation change don't charge again. */
    function run(charge) {
      draft.text = ta.value;
      var text = ta.value.trim();
      var pressed = charge;
      if (pressed) { chosen = {}; keptWords = {}; skipped = {}; }
      /* 2026-12-22: nothing to check without Korean letters, so no login and no free check used */
      if (pressed && text && !hasKorean(text)) {
        draft.checked = null; res.textContent = ""; res.appendChild(h("p", "empty", s().needKorean)); paintRelated(null);
        toast(s().needKorean); ta.focus(); return;
      }
      /* 2026-12-31 safety net: look up the changed words first (about 0.1 s, never more than 2.5 s), so a made-up word is never the answer */
      if (pressed && guardBusy) return;
      if (pressed && text && JE.spell && JE.spell.guard && guarded !== checkedKey()) {
        var key0 = guarded = checkedKey(); go.disabled = guardBusy = true;
        JE.spell.guard(text, guardSits(situation())).then(function () { go.disabled = guardBusy = false; if (document.body.contains(res) && checkedKey() === key0) run(true); });
        return;
      }
      var sample = pressed && text && isSample(text);
      if (sample) charge = false;
      if (charge && text && !user()) { peeked = true; draft.checked = null; paintRelated(null); guestPeek(res, text, situation()); showAnswer(res, ta); return; }
      /* 2026-12-15 / 2026-12-22 (owner decisions): the same sentence again today is free in any tone, no new History row.
         A tone not checked yet today still goes to the sheet once, so the teacher can judge it. */
      var again = !!(charge && text && ST.checkedToday(text));
      if (again) {
        toast(s().recheckFree); charge = false;
        if (!ST.checkedToday(text, situation().preset) && !toneSent[checkedKey()]) { toneSent[checkedKey()] = true; logCheck(text); }
      }
      if (charge && text && !ST.useFreeCheck()) {
        /* Today's free checks are used up: guests are asked to sign up, members pay 1 credit. */
        if (!user()) { renderFreeUsedUp(res); paintFreeCheck(); return; }
        if (!ST.spend(text)) { renderNoCredits(res); renderChrome(); paintFreeCheck(); openTopUp("check", 1); return; }
      }
      if (charge) paintFreeCheck();
      draft.checked = text ? checkedKey() : null;
      if (charge && text) {
        var sit0 = situation(), a0 = analyzer.analyze(text, Object.assign({}, sit0, { dict: true })), t0 = teacherAnswer(text, sit0);
        ST.addHistory({ kind: "check", text: text, corrected: t0 ? t0.answer : a0.correctedText, issues: t0 ? (normSentence(t0.answer) === normSentence(text) ? 0 : 1) : a0.issues.length, preset: sit0.preset || null, custom: sit0.text || "", tnote: t0 && t0.note || "" });
        logCheck(text);
      }
      renderResult(res, text, situation(), charge || again);
      paintRelated(text);
      if (charge) renderChrome();
      if (pressed && text) showAnswer(res, ta);
    }
    /* One row in the teacher's Google Sheet (no name or email). */
    function logCheck(text) {
      if (!JE.sheet) return;
      var sit0 = situation(), a0 = analyzer.analyze(text, Object.assign({}, sit0, { dict: true })), t0 = teacherAnswer(text, sit0);
      var row = {
        text: text, preset: sit0.preset || "",
        answer: a0.correctedText,
        result: (t0 ? "[already confirmed] " : "") + (a0.issues.length ? "Incorrect · " + a0.issues.length : askOpen(a0) ? "Asked" : "Correct") +
          (askNow(a0) ? " · Asked: " + askNow(a0).wrong + " → " + askNow(a0).right + "?" : ""),
        rules: unique(a0.issues.map(function (i) { return i.rule; }).concat((a0.asks || []).map(function (q) { return "ask:" + (q.kind === "fix" ? q.rule : q.kind); }))).join(", "),
        lang: lang,
        /* the "Same sentence, different feel" cards → sheet column D, numbered (2026-12-04) */
        others: VARIANT_MODE ? nuanceVariants(text, sit0, a0.correctedText, true, askNow(a0) ? accepted(text, sit0) : null).map(function (v) { return { nuance: v.nuance, text: v.sentence }; }) : []
      };
      /* dotted words (not in the dictionary) go into Site result too, so the teacher sees what the rules could not fix (2027-01-01) */
      var words = JE.spell && JE.spell.suspects && !t0 ? JE.spell.suspects(text, analyzer.analyze(text, {})).catch(function () { return []; }) : Promise.resolve([]);
      Promise.race([words, new Promise(function (d) { setTimeout(function () { d([]); }, 4000); })]).then(function (ws) {
        if (ws && ws.length) row.result += " · Word to check: " + ws.slice(0, 8).join(", ");
        JE.sheet.log(row);
      });
    }
    /* The answer shows only after Check: same sentence + same situation as the last Check. */
    function checkedKey() { var sit = situation(); return ta.value.trim() + "\u0000" + (sit.preset || "") + "\u0000" + (sit.text || ""); }
    var guarded = null, guardBusy = false;
    var peeked = false; /* a guest sees the number of fixes (guestPeek) */
    function show() {
      peeked = false; draft.text = ta.value; clr.hidden = !ta.value;
      if (draft.checked && draft.checked === checkedKey()) { renderResult(res, ta.value.trim(), situation(), false); paintRelated(ta.value.trim()); return; }
      draft.checked = null;
      res.textContent = "";
      /* the same sentence in another tone is free today: say so instead of just clearing the answer */
      var t = ta.value.trim(), free = t && (isSample(t) || (user() && ST.checkedToday(t)));
      res.appendChild(h("p", "empty", free ? (isSample(t) ? s().pressCheckSample : s().pressCheckFree) : s().pressCheck));
      paintRelated(null);
    }
    refreshCheck = function () { if (document.body.contains(res) && !peeked) show(); };
    show();
    if (autoRun === "check") { autoRun = null; run(true); }
  }
  var toneSent = {};
  /* A newer teacher list arrived from the Google Sheet: redraw the open answer. */
  var refreshCheck = null, refreshTrending = null;
  if (JE.sheet) JE.sheet.onUpdate(function () { if (refreshCheck) refreshCheck(); if (refreshTrending) refreshTrending(); if (refreshNative) refreshNative(); scanTeacherFixes(); });

  function renderFreeUsedUp(res) {
    var S = s();
    res.textContent = "";
    res.appendChild(h("p", "empty", S.checkFreeDone(ST.FREE_CHECK)));
    var r = h("div", "row sp");
    r.appendChild(btn("pri", S.signup, function () { openDlg("signup", function () { route(); }); }));
    r.appendChild(link("btn link", S.seePlans, "#pricing"));
    res.appendChild(r);
  }
  function renderNoCredits(res) {
    res.textContent = "";
    res.appendChild(h("p", "empty", s().outOfCredits));
    var r = h("div", "row sp");
    r.appendChild(link("btn pri", s().topUpNow, "#my-credits"));
    r.appendChild(link("btn link", s().seePlans, "#pricing"));
    res.appendChild(r);
  }

  /* ✅ [Native Confirmed]: only for sentences in data/native-confirmed.js (CLAUDE.md §3.2). */
  function normSentence(t) { return String(t || "").trim().replace(/\s+/g, " "); }
  /* The teacher's judged answer from the Google Sheet (js/sheet.js), or null. */
  /* The teacher's answer: a judged row in the Google Sheet first, then an entry with an answer in
     data/native-confirmed.js (works offline and in the Artifact too, 2026-11-30). */
  function teacherAnswer(text, sit) {
    var fromSheet = JE.sheet && sit ? JE.sheet.find(text, sit.preset, sit.text) : null;
    if (fromSheet) return fromSheet;
    var norm = JE.sheet ? JE.sheet.normText : normSentence, key = norm(text), pre = sit && sit.preset || null;
    var hit = (JE.NATIVE_CONFIRMED || []).filter(function (c) { return c.answer && norm(c.text) === key && (c.preset || null) === pre; })[0];
    return hit ? { text: hit.text, preset: hit.preset || null, answer: hit.answer, note: hit.note || "", at: hit.at || "" } : null;
  }
  function nativeConfirmed(text, preset) {
    var key = normSentence(text);
    return (JE.NATIVE_CONFIRMED || []).some(function (c) {
      return normSentence(c.text) === key && (c.preset || null) === (preset || null);
    });
  }
  function nativeBadge() {
    var S = s(), b = h("span", "native-ok");
    b.tabIndex = 0; b.setAttribute("role", "img"); b.setAttribute("aria-label", S.nativeOkLabel + ". " + S.nativeOkBody);
    b.appendChild(h("span", "mark", "✅"));
    var tip = h("span", "tip"); tip.setAttribute("aria-hidden", "true");
    tip.appendChild(h("b", null, "[" + S.nativeOkLabel + "]"));
    tip.appendChild(h("span", null, S.nativeOkBody));
    b.appendChild(tip);
    return b;
  }
  /* 2026-12-22 (owner): the yellow badge explains itself on hover, tap or keyboard focus. */
  /* order = the word order suggestions (rules verbEnd, advOrder), or nothing for tone: word order has its own name and explanation (2027-01-02) */
  function toneBadge(n, order) {
    var S = s(), b = h("span", "tag status warn tone-badge", (order === "part" ? S.statusPart : order ? S.statusOrder : S.statusTone)(n)), id = order === "part" ? "partTip" : order ? "orderTip" : "toneTip";
    b.tabIndex = 0;
    var q = h("span", "q", "?"); q.setAttribute("aria-hidden", "true"); b.appendChild(q);
    var tip = h("span", "tip"); tip.id = id; tip.setAttribute("role", "tooltip");
    tip.appendChild(h("b", null, S.toneTipTitle)); tip.appendChild(h("span", null, order === "part" ? S.partTipBody : order ? [["verbEnd", S.orderTipBody], ["advOrder", S.orderTipAdv]].filter(function (x) { return order.some(function (i) { return i.rule === x[0]; }); }).map(function (x) { return x[1]; }).join(" ") : S.toneTipBody));
    b.setAttribute("aria-describedby", id); b.appendChild(tip);
    return b;
  }
  /* "Same sentence, different feel" (2026-12-04 trial): the sentence run through each ending nuance
     in the chosen tone. Only endings that really change and suit the sentence are shown:
     questions get only -죠?, Ask only for requests or 같이·우리·함께 sentences.
     A teacher verdict in the sheet for "sentence + tone + nuance" (the old picker key) is shown with ✅. */
  var VARIANT_ORDER = ["soft", "explain", "recall", "ask"];
  function variantIntent(sentence) {
    var w = normSentence(sentence).replace(/[.!。~]+$/, ""), q = /[?？]$/.test(w);
    w = w.replace(/[?？]+$/, "");
    if (/잖아(요)?$/.test(w)) return "known";
    if (/(네|네요|군요)$/.test(w) && !q) return "noticed";
    if (/(더라|더라고요|더군요)$/.test(w)) return "saw";
    if (/[았었였]었(지|죠|지요)$/.test(w)) return "lookback";
    if (/거든(요)?$/.test(w) && !q) return "reason";
    if (q && /까(요)?$/.test(w)) return "suggest";
    if (q && /(래|래요|겠습니까|어때|어때요)$/.test(w)) return "gentle";
    if (!q && /(줘|주세요|주십시오)$/.test(w)) return "request";
    if (/(지|죠|지요)$/.test(w)) return q ? "check" : "agree";
    return null;
  }
  /* rulesOnly: the cards as the rules make them, without teacher answers (sent to the sheet's column D). */
  function registerOf(sentence) {
    var w = normSentence(sentence).replace(/[.!?？。~"'”’)…]+$/, "").split(/\s+/).pop() || "";
    var l = analyzer.speechLevel(w);
    return l === "polite" || l === "formal" ? "polite" : "casual";
  }
  /* base (2027-01-01): the corrected sentence the cards are made from, when that is not simply what the rules answer
     (the teacher's answer, or the accepted answer to a question); without it a card would repeat the learner's mistake. */
  function nuanceVariants(text, sit, mainAnswer, rulesOnly, base) {
    base = base || text;
    var lv = splitKey(sit.preset).level, t = normSentence(base);
    var q = /[?？]$/.test(t), core = t.replace(/[.!?？。~]+$/, "");
    var isRequest = !q && /(세요|십시오|주세요|줘)$/.test(core);
    var together = /(^|\s)(같이|우리|함께)(\s|$)/.test(core);
    var seen = [normSentence(mainAnswer), t], out = [];
    VARIANT_ORDER.forEach(function (k) {
      if (q && k !== "soft") return;
      if (k === "ask" && !(isRequest || together)) return;
      var key = presetKey(lv, k), teacher = rulesOnly ? null : teacherAnswer(text, { preset: key, text: "" });
      var made = function (src) {
        var a = analyzer.analyze(src, { preset: key, text: "", dict: true }), nu = a.context.nuance || {};
        var it = a.issues.filter(function (i) { return i.rule === "nuance"; })[0];
        if (!it || nu.fail || nu.fits || nu.formalPlain) return null;
        if (src !== text && !a.issues.every(isStyle)) return null; /* the rules would change the confirmed sentence */
        return { a: a, nu: nu, it: it };
      };
      var m = made(base) || (teacher && base !== text ? made(text) : null);
      if (!m) return;
      var a = m.a, nu = m.nu, it = m.it;
      if (teacher && teacher.hide) return; /* the teacher hid this card (sheet column L: "n x") */
      /* A card always speaks in the card's tone (2026-12-08, user): the chosen tone, or the sentence's own
         (저는 … -다 → 해요체). A teacher answer in the other register (반말 vs 존댓말) was approved for an older
         card: show the rule card without ✅ instead. */
      if (teacher && nu.to && registerOf(teacher.answer) !== (nu.to === "casual" || nu.to === "plain" ? "casual" : "polite")) teacher = null;
      var sentence = teacher ? teacher.answer : a.correctedText, intent = variantIntent(sentence);
      if (!intent) return;
      if (!teacher && !analyzer.cardFits(base, k, sentence)) return; /* the ending does not suit this sentence (2026-12-29) */
      var ns = normSentence(sentence);
      if (seen.indexOf(ns) >= 0) return;
      seen.push(ns);
      out.push({ key: key, nuance: k, issue: it, teacher: teacher, sentence: sentence, intent: intent });
    });
    return out;
  }
  function variantsEl(res, text, sit, mainAnswer, unsure, open, base) {
    var S = s(), list = open ? [] : nuanceVariants(text, sit, mainAnswer, false, base);
    if (list.length) {
      /* 2026-12-10 user: folded like the Nuance note */
      var fold = document.createElement("details"); fold.className = "nuance-fold variants-fold";
      var sum = document.createElement("summary"); sum.className = "h"; sum.textContent = S.variantTitle; fold.appendChild(sum);
      fold.appendChild(h("p", "note v-lead", S.variantLead));
      var box = h("div", "variants");
      list.forEach(function (v) {
        var it = S.variantIntents[v.intent], c = h("div", "variant");
        var hd = h("div", "v-head"); hd.appendChild(h("span", null, it[0]));
        if (v.teacher) hd.appendChild(nativeBadge());
        c.appendChild(hd);
        var se = sentenceEl(wordDiff(mainAnswer, v.sentence, "ok")); se.classList.add("small"); c.appendChild(se);
        c.appendChild(h("p", "v-why", it[1]));
        if (v.teacher && v.teacher.note) c.appendChild(h("p", "v-why", S.teacherNote + ": " + v.teacher.note));
        var card = issueCard(v.issue);
        if (card) {
          var a = link("v-card", S.openCard + ": ", "#card-" + card.id);
          a.appendChild(ko(h("span", null, card.title)));
          if (card.reviewed) a.appendChild(document.createTextNode(" ✅"));
          c.appendChild(a);
        }
        box.appendChild(c);
      });
      fold.appendChild(box);
      res.appendChild(fold);
    }
    /* a guest just saw an example's answer: invite them to check their own sentence (2026-12-22) */
    if (!user()) {
      var gt = h("div", "guest-try");
      gt.appendChild(phrased(h("h3"), S.guestTryTitle)); gt.appendChild(h("p", null, S.guestTryBody(ST.FREE_CHECK)));
      gt.appendChild(btn("pri", S.guestTryBtn, function () { openDlg("signup", function () { route(); }); }));
      res.appendChild(gt);
    }
    /* Custom question to a native speaker, moved here from the picker (8 credits). */
    var ask = h("div", "ask-more");
    ask.appendChild(h("span", "ask-icon", "?"));
    var txt = h("div", "ask-text");
    /* unsure (2026-12-08): the rules changed nothing in a long sentence. They only check particles, endings and
       common spelling, so word choice / order may still need a fix: say so in the same box. */
    if (unsure) ask.classList.add("unsure");
    txt.appendChild(phrased(h("h3"), unsure ? S.askMoreTitleUnsure : S.askMoreTitle));
    txt.appendChild(h("p", null, unsure ? S.askMoreBodyUnsure : S.askMoreBody));
    ask.appendChild(txt);
    var b = btn("pri", S.askMoreBtn, function () { openCustomAsk(); });
    b.setAttribute("aria-haspopup", "dialog");
    b.appendChild(h("span", "chip-cost", S.costLbl(COST_CUSTOM)));
    ask.appendChild(b);
    res.appendChild(ask);
  }
  /* 2026-12-22 (owner): the same answer in the other tones, one line each under Try this.
     base = what is converted: the learner's sentence, or the teacher's answer (strict: skip if the rules disagree with it). */
  function levelOf(t) { return analyzer.speechLevel(normSentence(t).replace(/["'“”‘’)\]\s.,!?？。！~…]+$/, "").split(/\s+/).pop() || ""); }
  /* Only sentences that clearly end in a plain statement, question or request. Left out: unfinished sentences (-는데,
     -서, -고 …), endings with their own nuance (-거든요, -잖아요, -네요, -죠 …), misspelled 에요 and 산다 (buy or live?). */
  function toneSafe(main) {
    var t = normSentence(main), q = /[?？]\s*$/.test(t), w = t.replace(/["'“”‘’)\]\s.!?？。！~…]+$/, "").split(/\s+/).pop() || "", lv = analyzer.speechLevel(w);
    if (/[,，、:;(]$/.test(t)) return false;
    if (lv === "formal") return (/(니다|시오)$/.test(w) && (w !== "삽니다" || /[을를에서]\s/.test(t))) || (q && /니까$/.test(w));
    if (lv === "plain") return w !== "산다" || /[을를에서]\s/.test(t);
    if (lv === "polite") return !/(거든요|잖아요|네요|군요|죠|지요|더라고요|더라구요|데요|니까요|고요|구요|나요|까요|서요|면요|게요|래요|자요|[^이]에요|이예요)$/.test(w);
    if (lv === "casual") return /(야|아|어|여|해|돼|와|워|줘|봐|가|져|려|쳐|켜|껴|써|커|꺼|떠|라|파|나빠|바빠|예뻐|기뻐|슬퍼|아파|고파|내|보내|지내|끝내|매|세)$/.test(w) && !/(아서|어서|해서|려고|거야\?|지|네|든|데)$/.test(w);
    return false;
  }
  function maybeCommand(main) {
    var w = normSentence(main).replace(/[.!~…]+$/, "").split(/\s+/).pop() || "";
    if (/(다|시오|세요|예요|이에요|거야|이야|겠어|겠어요)$/.test(w) || /[ㅆ]/.test(w)) return false;
    var past = w.split("").some(function (c) { var k = c.charCodeAt(0) - 0xAC00; return k >= 0 && k < 11172 && k % 28 === 20; }); /* ㅆ */
    return !past && !/(^|\s)\S*[은는이가](\s|$)|(^|\s)(난|전)\s/.test(normSentence(main).split(/\s+/).slice(0, -1).join(" ") + " ");
  }
  function otherTones(base, main, askText, strict) {
    var mainLevel = levelOf(main), seen = [normSentence(main)], out = [];
    if (!mainLevel || !toneSafe(main)) return out;
    ["formal", "polite", "casual"].forEach(function (lv) {
      if (lv === mainLevel) return;
      var a = analyzer.analyze(base, { preset: lv, text: "", dict: true }), t = teacherAnswer(askText, { preset: lv, text: "" });
      if (strict && !a.issues.every(isStyle)) return;
      /* "빨리 와." may be a command: 옵니다 would change it to a statement, so -습니다 needs a clear subject or a past ending */
      if (lv === "formal" && maybeCommand(main)) return;
      if (t && levelOf(t.answer) !== lv) t = null;
      var sentence = t ? t.answer : a.correctedText, ns = normSentence(sentence);
      if (levelOf(sentence) !== lv || seen.indexOf(ns) >= 0) return; /* could not be turned into that tone */
      seen.push(ns);
      out.push({ level: lv, sentence: sentence, teacher: t });
    });
    return out;
  }
  function tonesEl(res, base, main, askText, strict) {
    var S = s(), list = otherTones(base, main, askText, strict);
    if (!list.length) return;
    res.appendChild(h("div", "h", S.tonesTitle));
    var box = h("div", "tones");
    list.forEach(function (o) {
      var r = h("div", "tone-row"), chip = S.levelChips[o.level], l = h("div", "tone-lbl", chip[0] + " ");
      l.appendChild(ko(h("span", "chip-form", "(" + chip[1] + ")")));
      if (o.teacher) l.appendChild(nativeBadge());
      r.appendChild(l);
      var se = sentenceEl(wordDiff(main, o.sentence, "ok")); se.classList.add("small"); r.appendChild(se);
      box.appendChild(r);
    });
    res.appendChild(box);
  }
  function renderResult(res, text, sit, charge) {
    var S = s();
    res.textContent = "";
    text = chosen[text] || text; /* the learner told us which word they meant */
    if (!text) { res.appendChild(h("p", "empty", S.typeToBegin)); return; }
    var a = analyzer.analyze(text, Object.assign({}, sit, { dict: true })), n = a.issues.length, ctx = a.context;
    var levelIssue = a.issues.some(function (i) { return i.rule === "level" || ((i.rule === "jiNews" || i.rule === "nuance") && i.from !== i.to); });
    /* The teacher's answer differs from the rules' answer: show the teacher's. */
    var teacher = teacherAnswer(text, sit);
    /* a native speaker already answered: no question, and the usual explanation when it is the same answer */
    var base = null; /* then the cards and the other tones come from the answer, not from the sentence with the open question */
    if (a.asks && (teacher || nativeConfirmed(text, sit.preset))) { a = analyzer.analyze(text, Object.assign({}, sit, { noAsk: true })); n = a.issues.length; ctx = a.context; base = a.correctedText; }
    if (teacher && JE.sheet.normText(teacher.answer) !== JE.sheet.normText(a.correctedText)) { renderTeacherResult(res, text, sit, charge, a, teacher); return; }

    var head = h("div", "h", S.checked);
    if (teacher || nativeConfirmed(text, sit.preset)) head.appendChild(nativeBadge());
    res.appendChild(head);
    var sentP = sentenceEl(toneGroups(a.orig, a.issues, "bad"), a.issues);
    res.appendChild(sentP);

    /* Result status: Correct (green) / Incorrect · n (red). Replaces the situation tag (user request 2026-11-25). */
    var assumed = h("div", "row"); assumed.style.marginTop = "8px";
    /* 2026-12-22: "✓ Correct" only when a native speaker confirmed it; otherwise "No issues found" (the rules can miss mistakes). */
    var sure = !!teacher || nativeConfirmed(text, sit.preset);
    var nStyle = a.issues.filter(isStyle).length, nBad = n - nStyle;
    if (nBad) assumed.appendChild(h("span", "tag status bad", S.statusIncorrect(nBad)));
    var order = a.issues.filter(isOrder), nOrder = order.length;
    var nPart = a.issues.filter(function (i) { return i.rule === "noPart"; }).length;
    if (nStyle > nOrder + nPart) assumed.appendChild(toneBadge(nStyle - nOrder - nPart));
    if (nPart) assumed.appendChild(toneBadge(nPart, "part"));
    if (nOrder) assumed.appendChild(toneBadge(nOrder, order));
    var open = askOpen(a);
    if (open) assumed.appendChild(h("span", "tag status warn", open.pick === 1 && open.kind !== "fix" ? S.meanTagFix : S.meanTag));
    else if (!n) assumed.appendChild(h("span", "tag status " + (sure ? "ok" : "unsure"), sure ? S.statusCorrect : S.statusNoIssues));
    /* "Assumed: already happened (past)" tag removed 2026-12-11 (user): WHY already explains a past-tense fix. */
    res.appendChild(assumed);
    var cleanNote = null;
    if (a.asks) meaningBoxes(res, text, sit, a);
    /* same place as the other questions (owner, 2026-12-31); with a fix, right under the corrected sentence it is about */
    var askWhen = !teacher && !open && !a.issues.some(function (i) { return /^(tense|pastWord|future|futureGet|ifFuture|dictVerb|goGet)$/.test(i.rule); });
    if (askWhen && !n) whenBox(res, text, a.correctedText);
    if (!n && !sure && !open) { cleanNote = missNote(S.missClean); res.appendChild(cleanNote); }
    pickedBox(res, text, sit, assumed); particleCompare(res, text, sit, sentP);
    if (!sure) wordCheck(res, text, a, sentP, assumed, cleanNote, sit);

    /* Two options (2026-11-30, user: 피곤하니까 쉬어 is fine too): when an ending nuance changed the ending,
       also show the tone-only answer first, if it differs from both the nuance answer and the learner's sentence. */
    var simple = null;
    if (n && ctx.nuance && a.issues.some(function (i) { return i.rule === "nuance"; })) {
      var lv = splitKey(sit.preset).level;
      var a2 = analyzer.analyze(text, { preset: presetKey(lv, null), text: sit.text || "" });
      if (normSentence(a2.correctedText) !== normSentence(a.correctedText) && normSentence(a2.correctedText) !== normSentence(text)) simple = a2;
    }
    if (n) {
      res.appendChild(h("div", "h", S.tryThis));
      if (simple) {
        res.appendChild(h("div", "opt-lbl", "1 · " + S.optSimple));
        var f1 = h("div", "fix"); f1.appendChild(sentenceEl(toneGroups(simple.fixed, simple.issues, "ok"), simple.issues)); res.appendChild(f1);
        res.appendChild(h("div", "opt-lbl", "2 · " + S.nuanceChips[ctx.nuance.key][0]));
      }
      var f = h("div", "fix");
      f.appendChild(sentenceEl(toneGroups(a.fixed, a.issues, "ok"), a.issues));
      var known = KNOWN[a.correctedText];
      if (known) f.appendChild(h("p", "translation", tr(known)));
      res.appendChild(f);
      if (simple) res.appendChild(h("p", "note opt-note", S.optNote(S.nuanceChips[ctx.nuance.key][0])));
    }
    if (askWhen && n) whenBox(res, text, a.correctedText);
    if (n && !sure) res.appendChild(missNote(S.missFixed));
    if (!open) tonesEl(res, base || text, a.correctedText, text, false);
    if (n || a.advice.length) {
      res.appendChild(h("div", "h", S.why));
      var ul = h("ul", "why");
      a.issues.forEach(function (it) {
        var txt = it.rule === "level" ? S.msgLevel(it.wrong, it.right, it.to)
          : it.rule === "jiNews" ? S.msgJi(it.wrong, it.right, it.to)
          : it.rule === "nuance" ? S.msgNuance(it.wrong, it.right, it.nuance, it.to, it.formalPlain)
          : it.rule === "pronoun" ? S.msgPronoun(it.wrong, it.right, it.to)
          : it.meant ? S.mean[it.meant].why(it.wrong, it.right, it.rule)
          : S.msg[it.rule](it.wrong, it.right, it.fromSituation);
        var li = h("li", null, txt);
        if (it.confidence === "low" && !teacher) li.appendChild(h("span", "tag warn", S.needsReview)); /* the teacher already reviewed it */
        ul.appendChild(li);
      });
      /* Option 1's own change (e.g. 쉬세요 → 쉬어) when it isn't already explained above. */
      if (simple) simple.issues.forEach(function (it) {
        if (it.rule !== "level" && it.rule !== "pronoun") return;
        if (a.issues.some(function (x) { return x.wrong === it.wrong && x.right === it.right; })) return;
        ul.appendChild(h("li", null, "1 · " + (it.rule === "level" ? S.msgLevel(it.wrong, it.right, it.to) : S.msgPronoun(it.wrong, it.right, it.to))));
      });
      a.advice.forEach(function (k) {
        var txt = { tooCasual: S.adviceTooCasual, tooStiff: S.adviceTooStiff, diaryStyle: S.adviceDiaryStyle }[k] || S.nuanceAdvice[k] || "";
        var li = h("li", null, txt);
        li.appendChild(h("span", "tag warn", S.needsReview));
        ul.appendChild(li);
      });
      res.appendChild(ul);
    }

    /* Nuance note: how the change (or the speech level) shifts the tone. */
    var rules = unique(a.issues.map(function (i) { return i.rule; }));
    var nu = ctx.nuance;
    if (rules.length || ctx.level || nu) {
      /* 2026-12-10 user: folded by default (WHY already explains the fix); open to see how it feels. */
      var fold = document.createElement("details"); fold.className = "nuance-fold";
      var sum = document.createElement("summary"); sum.className = "h"; sum.textContent = S.nuanceTitle; fold.appendChild(sum);
      var box = h("div", "nuance");
      /* The chosen ending nuance first: does it fit, and how it compares with the other endings. */
      if (nu && !nu.fail) {
        if (nu.fits) box.appendChild(h("p", null, S.nuanceFits(S.nuanceChips[nu.key][0])));
        box.appendChild(h("p", null, S.nuanceCompare[nu.key]));
        if (nu.formalPlain) box.appendChild(h("p", null, S.nuanceFormalPlain));
      }
      rules.forEach(function (r) { if (S.nuance[r]) box.appendChild(h("p", null, S.nuance[r])); });
      if (levelIssue) box.appendChild(h("p", null, S.levelShift[ctx.appliedLevel]));
      else if (ctx.level && !(nu && !nu.fail)) box.appendChild(h("p", null, S.level[ctx.level]));
      fold.appendChild(box);
      if (box.childNodes.length) res.appendChild(fold);
    }

    if (teacher && teacher.note) res.appendChild(teacherNoteEl(teacher));
    /* Long sentence (25+ letters, spaces not counted) where the rules found nothing, and no native check yet */
    var unsure = !n && !open && !teacher && !nativeConfirmed(text, sit.preset) && String(text).replace(/[\s.,!?~…"'“”‘’]/g, "").length >= 25;
    if (VARIANT_MODE) variantsEl(res, text, sit, a.correctedText, unsure, open, base);

    /* Listen button removed from Check results (2026-11-30, user: overlaps Voice Feedback). */

    var row = h("div", "row sp res-actions");
    if (n) {
      var withCard = a.issues.filter(function (i) { return issueCard(i); })[0];
      var card = withCard && issueCard(withCard);
      if (card) {
        var b = link("btn res-card", S.openCard + ": ", "#card-" + card.id);
        b.appendChild(ko(h("span", null, card.title)));
        if (card.reviewed) b.appendChild(h("span", "tag ok card-ok", S.reviewedBadge));
        row.appendChild(b);
      }
    }
    var note = user() ? ST.findNote(text) : null;
    var save = btn("", note && note.bookmarked ? "✓ " + S.savedNote : S.saveNote);
    save.disabled = !!(note && note.bookmarked);
    save.onclick = function () {
      function doSave() {
        ST.saveNote(a, text, sit, true);
        save.textContent = "✓ " + S.savedNote; save.disabled = true;
        toast(S.savedToast);
      }
      if (user()) doSave();
      else { openDlg("login", function () { route(); }, S.loginToSave); }
    };
    row.appendChild(save);
    /* Report a problem (2026-11-30): popup → one row in the sheet's "Reports" tab. Shown for Correct results too. */
    var repBtn = btn("", S.report, function () { openReport(text, sit, a, repBtn); });
    row.appendChild(repBtn);
    res.appendChild(row);

    if (user()) {
      var credit = h("p", "note sp"); credit.appendChild(link(null, S.creditsLeft(ST.get().credits.balance), "#my-credits"));
      res.appendChild(credit);
    }
  }

  /* Word-level diff (longest common subsequence) for the teacher's fix: changed words get cls. */
  function wordDiff(from, to, cls) {
    var a = normSentence(from).split(" "), b = normSentence(to).split(" "), i, j;
    var L = []; for (i = 0; i <= a.length; i++) { L.push([]); for (j = 0; j <= b.length; j++) L[i].push(0); }
    for (i = a.length - 1; i >= 0; i--) for (j = b.length - 1; j >= 0; j--)
      L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    var keepA = {}, keepB = {}; i = 0; j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { keepA[i] = keepB[j] = true; i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
    }
    var mine = cls === "bad" ? a : b, keep = cls === "bad" ? keepA : keepB, groups = [];
    mine.forEach(function (w, k) {
      if (k) groups.push([{ t: " " }]);
      groups.push([{ t: w, c: keep[k] ? null : cls }]);
    });
    return groups;
  }
  function teacherNoteEl(teacher) {
    var box = h("div", "nuance");
    box.appendChild(h("p", null, s().teacherNote + ": " + teacher.note));
    return box;
  }
  /* Check result when the teacher's answer (Google Sheet) differs from the rules' answer. */
  function renderTeacherResult(res, text, sit, charge, a, teacher) {
    var S = s(), same = normSentence(teacher.answer) === normSentence(text);
    var head = h("div", "h", S.checked);
    head.appendChild(nativeBadge());
    res.appendChild(head);
    res.appendChild(sentenceEl(same ? [[{ t: normSentence(text) }]] : wordDiff(text, teacher.answer, "bad")));
    var st = h("div", "row"); st.style.marginTop = "8px";
    st.appendChild(h("span", "tag status " + (same ? "ok" : "bad"), same ? S.statusCorrect : S.statusIncorrect(1)));
    res.appendChild(st); pickedBox(res, text, sit, st);
    if (!same) {
      res.appendChild(h("div", "h", S.tryThis));
      var f = h("div", "fix"); f.appendChild(sentenceEl(wordDiff(text, teacher.answer, "ok"))); res.appendChild(f);
    }
    tonesEl(res, teacher.answer, teacher.answer, text, true);
    res.appendChild(h("div", "h", S.why));
    var ul = h("ul", "why"); ul.appendChild(h("li", null, same ? S.teacherSaysCorrect : S.teacherFixed)); res.appendChild(ul);
    if (teacher.note) res.appendChild(teacherNoteEl(teacher));
    if (VARIANT_MODE) variantsEl(res, text, sit, teacher.answer, false, null, teacher.answer);

    /* Notes keep the teacher's sentence as the correction. */
    var forNote = { correctedText: teacher.answer, issues: same ? [] : a.issues, advice: [], context: a.context };
    var row = h("div", "row sp");
    var note = user() ? ST.findNote(text) : null;
    var save = btn("", note && note.bookmarked ? "✓ " + S.savedNote : S.saveNote);
    save.disabled = !!(note && note.bookmarked);
    save.onclick = function () {
      function doSave() { ST.saveNote(forNote, text, sit, true); save.textContent = "✓ " + S.savedNote; save.disabled = true; toast(S.savedToast); }
      if (user()) doSave();
      else { openDlg("login", function () { route(); }, S.loginToSave); }
    };
    row.appendChild(save);
    res.appendChild(row);
    if (user()) {
      var credit = h("p", "note sp"); credit.appendChild(link(null, S.creditsLeft(ST.get().credits.balance), "#my-credits"));
      res.appendChild(credit);
    }
  }

  /* ---------- grammar cards ---------- */
  var cardFilter = "all";
  function vCards(view) {
    var hero = heroBlock(view, null, s().cardsTitle, s().cardsLead);
    /* 2027-01-01 (owner): the English guide pages (tools/build-grammar-pages.py) in one box; a new guide needs a line here and in i18n */
    var gb = h("nav", "guides"); gb.setAttribute("aria-label", s().guidesTitle);
    var gh = h("div", "guides-h"); gh.appendChild(h("h2", "h", s().guidesTitle));
    if (s().guidesNote) gh.appendChild(h("span", "note", s().guidesNote));
    gb.appendChild(gh);
    var gl = h("div", "guides-list");
    [["korean-particles/", "조사"], ["korean-verb-conjugation/", "동사 활용"], ["korean-honorifics/", "높임말"], ["korean-sentence-structure/", "문장 구조"]].forEach(function (x, i) {
      var g = s().guides[i], a = link("guide-link", null, x[0]), t = h("span", "guide-t"), k = h("small", null, x[1]);
      k.lang = "ko"; t.appendChild(h("b", null, g[0])); t.appendChild(k);
      a.appendChild(t); a.appendChild(h("span", "guide-d", g[1])); gl.appendChild(a);
    });
    gb.appendChild(gl); hero.appendChild(gb);
    var sec = section();
    var chips = h("div", "chips"), l = h("div", "grid three list");
    l.style.marginTop = "24px";
    [["all", s().all], ["particle", s().particles], ["ending", s().endings]].forEach(function (x) {
      var b = h("button", "tab", x[1]); b.type = "button";
      b.setAttribute("aria-pressed", x[0] === cardFilter ? "true" : "false");
      b.onclick = function () {
        cardFilter = x[0];
        Array.prototype.forEach.call(chips.querySelectorAll("button"), function (y) { y.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true"); draw();
      };
      chips.appendChild(b);
    });
    function draw() {
      l.textContent = "";
      CARDS.forEach(function (d) { if (cardFilter === "all" || d.type === cardFilter) l.appendChild(cardItem(d)); });
    }
    sec.inner.appendChild(chips); sec.inner.appendChild(l); view.appendChild(sec.el); draw();
  }
  function vCard(view, id) {
    var d = cardById(id);
    if (!d) { vCards(view); return; }
    var hero = section("hero"), w = hero.inner; w.classList.add("detail");
    w.appendChild(link("back", s().backToCards, "#cards"));
    var tags = h("div", "row sp"); tags.appendChild(typeTag(d.type));
    /* Only reviewed cards may show a "reviewed" badge (CLAUDE.md §3.2). */
    tags.appendChild(d.reviewed ? h("span", "tag ok", s().reviewedBadge) : h("span", "tag warn", s().draftBadge));
    w.appendChild(tags);
    w.appendChild(ko(h("h1", null, d.title)));
    w.appendChild(h("p", "lead", tr(d.summary)));

    var c = h("div", "card"); c.style.marginTop = "40px";
    c.appendChild(h("div", "h", s().howToAttach));
    var rows = h("div", "rows");
    d.form_rules.forEach(function (r) {
      var x = h("div");
      x.appendChild(h("span", null, tr(r.label)));
      x.appendChild(ko(h("span", null, r.ko)));
      rows.appendChild(x);
    });
    c.appendChild(rows);

    c.appendChild(h("div", "h", s().commonMistake));
    var m = h("div", "fix mistake");
    var pw = ko(h("p", "sentence")); pw.appendChild(h("span", "x", "✕")); pw.appendChild(document.createTextNode(d.common_mistake.wrong));
    var pr = ko(h("p", "sentence")); pr.appendChild(h("span", "v", "✓")); pr.appendChild(document.createTextNode(d.common_mistake.right));
    m.appendChild(pw); m.appendChild(pr);
    m.appendChild(h("p", "translation", tr(d.common_mistake.why)));
    c.appendChild(m);

    c.appendChild(h("div", "h", s().examples));
    d.examples.forEach(function (e) {
      var x = h("div", "ex"), b = h("button", "icon-btn"); b.type = "button";
      b.setAttribute("aria-label", s().listen);
      b.appendChild(playSvg());
      b.onclick = function () { speak(e.ko); };
      var tx = h("div");
      tx.appendChild(ko(h("span", null, e.ko)));
      tx.appendChild(h("small", null, tr(e.tr)));
      x.appendChild(b); x.appendChild(tx); c.appendChild(x);
    });
    w.appendChild(c);
    cardQuiz(w, d);
    cardNext(w, d);
    view.appendChild(hero.el);
  }
  /* End of a grammar card (2026-12-22): a short fill-in question (data: card.quiz = [sentence with ___, right, wrong]) … */
  function cardQuiz(w, d) {
    var qs = d.quiz || [], at = 0, S = s();
    if (!qs.length) return;
    var box = h("div", "card card-quiz mk-quiz"); w.appendChild(box);
    function draw(focus) {
      box.textContent = "";
      var q = qs[at], cut = q[0].split("___");
      var top = h("div", "mk-qhead"); top.appendChild(h("h2", null, S.cardQuizTitle)); if (qs.length > 1) top.appendChild(h("span", null, (at + 1) + " / " + qs.length)); box.appendChild(top);
      var line = ko(h("p", "sentence")), gap = h("span", "mk-gap", "\u00a0?\u00a0");
      line.appendChild(document.createTextNode(cut[0])); line.appendChild(gap); line.appendChild(document.createTextNode(cut[1])); box.appendChild(line);
      var opts = h("div", "row mk-opts"), out = h("div", "mk-out"); out.setAttribute("aria-live", "polite");
      var pick = [q[1], q[2]]; if ((q[0].length + at) % 2) pick.reverse();
      pick.forEach(function (word) {
        var b = ko(btn("mk-opt", word, function () {
          Array.prototype.forEach.call(opts.children, function (y) { y.disabled = true; if (y._w === q[1]) y.classList.add("yes"); });
          if (word !== q[1]) b.classList.add("no");
          gap.textContent = q[1]; gap.classList.add("done");
          out.appendChild(h("p", "mk-res", word === q[1] ? S.mkRight : S.mkWrong));
          if (at + 1 < qs.length) { var nx = btn("mk-more", S.mkMore, function () { at++; draw(true); }); out.appendChild(nx); nx.focus({ preventScroll: true }); }
        }));
        b._w = word; opts.appendChild(b);
      });
      box.appendChild(opts); box.appendChild(out);
      if (focus) opts.firstChild.focus({ preventScroll: true });
    }
    draw();
  }
  /* … then where to go next: check a sentence, or the previous / next card. */
  function cardNext(w, d) {
    var S = s(), i = CARDS.indexOf(d), n = CARDS.length;
    var nav = h("nav", "card-nav"); nav.setAttribute("aria-label", S.cardNavLbl);
    function go(cls, c, label) { var a = link("btn " + cls, "", "#card-" + c.id); a.appendChild(h("small", null, label)); a.appendChild(ko(h("span", null, c.title))); nav.appendChild(a); }
    go("prev", CARDS[(i - 1 + n) % n], S.cardPrev);
    go("next pri", CARDS[(i + 1) % n], S.cardNext);
    w.appendChild(nav);
    w.appendChild(link("btn link card-try", S.cardTry, "#check"));
  }

  /* ---------- lessons ---------- */
  function vLessons(view) {
    var S = s();
    var top = heroBlock(view, S.lessonsEyebrow, S.lessonsTitle, S.lessonsLead);
    var cta = h("div", "row"); cta.style.marginTop = "32px";
    cta.appendChild(toPlansBtn("btn pri lg"));
    top.appendChild(cta);

    /* Three lesson-type cards (Conversation coaching / Writing feedback / Particle & ending clinic) removed 2026-12-14:
       lessons are live Meet sessions, and the lead line now says what a lesson covers. */

    /* "How lessons work" removed 2026-12-11 (overlapped the three lesson types above). */

    /* About Tutor (draft until the tutor adds name, photo and their own words) + sample feedback */
    var sample = section("band"), sg = h("div", "tutor-solo");
    var intro = h("div", "about-tutor");
    var head = h("div", "row"); var av = h("img", "avatar photo"); av.src = "img/tutor.jpg"; av.alt = ""; av.width = 96; av.height = 96; head.appendChild(av);
    var nm = h("div"); nm.appendChild(h("p", "eyebrow", S.tutorTitle)); nm.appendChild(h("h2", null, S.tutorName)); head.appendChild(nm);
    intro.appendChild(head);
    S.tutorBio.forEach(function (x) { intro.appendChild(h("p", "lead", x)); });
    var fl = h("ul", "facts"); S.tutorFacts.forEach(function (x) { fl.appendChild(h("li", null, x)); }); intro.appendChild(fl);
    /* Example feedback cards removed 2026-12-14 (user request); the tutor intro now stands alone with a photo. */
    sg.appendChild(intro);
    sg.className = "tutor-book";
    sg.appendChild(bookingCard()); /* 2026-12-15: Cal.com calendar right of the tutor intro */
    sg.appendChild(lessonPlans()); /* 2026-12-23: left column under the intro on a computer, below the calendar on a phone */
    sample.inner.appendChild(sg); view.appendChild(sample.el);

    /* Bottom "Book a lesson" band removed 2026-12-14: the price cards right above already have the Book buttons. */
  }
  /* ---------- booking calendar (Cal.com inline embed, 2026-12-15) ---------- */
  var CAL_ORIGIN = "https://app.cal.com";
  var bookLen = 30;
  function calLink(L) { return L.cal ? L.cal.replace(/^https:\/\/cal\.com\//, "") : ""; }
  function loadCalEmbed() {
    /* Cal.com's own loader: queues calls until embed.js has loaded */
    (function (C, A, L) {
      var p = function (a, ar) { a.q.push(ar); }; var d = C.document;
      C.Cal = C.Cal || function () {
        var cal = C.Cal; var ar = arguments;
        if (!cal.loaded) { cal.ns = {}; cal.q = cal.q || []; var sc = d.createElement("script"); sc.src = A; sc.onerror = function () { cal.failed = true; }; d.head.appendChild(sc); cal.loaded = true; }
        if (ar[0] === L) {
          var api = function () { p(api, arguments); }; var namespace = ar[1]; api.q = api.q || [];
          if (typeof namespace === "string") { cal.ns[namespace] = cal.ns[namespace] || api; p(cal.ns[namespace], ar); p(cal, ["initNamespace", namespace]); }
          else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
    })(window, CAL_ORIGIN + "/embed/embed.js", "init");
  }
  function isDark() {
    var t = document.documentElement.getAttribute("data-theme");
    return t ? t === "dark" : !!(window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches);
  }
  function bookingCard() {
    var S = s(), card = h("div", "card book-card"); card.id = "book";
    card.appendChild(h("h3", null, S.bkTitle));
    card.appendChild(h("p", "note", S.bkLead));
    /* 2026-12-15: PayPal blocks Korea-to-Korea payments → bank transfer by email */
    var kr = h("p", "note book-kr"), kp = S.bkKorea.split("{email}");
    kr.appendChild(document.createTextNode(kp[0]));
    var ka = h("a", null, SUPPORT_EMAIL); ka.href = "mailto:" + SUPPORT_EMAIL + "?subject=" + encodeURIComponent("Lesson by bank transfer (Korea)");
    kr.appendChild(ka); kr.appendChild(document.createTextNode(kp[1] || ""));
    card.appendChild(kr);
    var seg = h("div", "book-len"); seg.setAttribute("role", "tablist");
    var holder = h("div", "cal-holder");
    var foot = h("p", "note book-foot");
    function draw() {
      var L = LESSONS.filter(function (x) { return x.min === bookLen; })[0] || LESSONS[0];
      Array.prototype.forEach.call(seg.children, function (b) { var on = +b.getAttribute("data-min") === L.min; b.classList.toggle("on", on); b.setAttribute("aria-selected", on ? "true" : "false"); });
      holder.textContent = "";
      var ns = "lesson" + L.min, box = h("div", "cal-inline"); box.id = "cal-inline-" + L.min;
      var wait = h("p", "note cal-wait", S.bkLoading); holder.appendChild(wait); holder.appendChild(box);
      if (!calLink(L)) { wait.textContent = ""; holder.appendChild(link("btn pri", S.lpEmail(L.min), "mailto:" + SUPPORT_EMAIL + "?subject=" + encodeURIComponent("Lesson request (" + L.min + " min)"))); return; }
      loadCalEmbed();
      var cfg = { layout: "month_view", theme: isDark() ? "dark" : "light" };
      var u = user(); if (u && u.email) cfg.email = u.email;
      Cal("init", ns, { origin: CAL_ORIGIN });
      Cal.ns[ns]("inline", { elementOrSelector: box, calLink: calLink(L), config: cfg });
      Cal.ns[ns]("ui", { hideEventTypeDetails: true, showTimezoneWhenEventDetailsHidden: true, layout: "month_view", cssVarsPerTheme: { light: { "cal-brand": "#cc785c" }, dark: { "cal-brand": "#d4886c" } } });
      Cal.ns[ns]("on", { action: "linkReady", callback: function () { if (wait.parentNode) wait.remove(); } });
      Cal.ns[ns]("on", { action: "linkFailed", callback: function () { failed(L); } });
      Cal.ns[ns]("on", { action: "bookingSuccessfulV2", callback: function () { toast(S.bkDone); } });
      setTimeout(function () { if (wait.parentNode && (window.Cal && Cal.failed || !box.querySelector("iframe"))) failed(L); }, 15000);
      function failed(L2) {
        if (!holder.isConnected) return;
        wait.textContent = S.bkFailed + " ";
        var a = link(null, S.bkOpenPage, L2.cal); a.target = "_blank"; a.rel = "noopener"; wait.appendChild(a);
      }
    }
    LESSONS.forEach(function (L) {
      var b = btn("seg-btn", S.bkLen(L.min, L.price), function () { if (bookLen !== L.min) { bookLen = L.min; draw(); } });
      b.setAttribute("data-min", L.min); b.setAttribute("role", "tab"); seg.appendChild(b);
    });
    if (!user()) {
      /* 2026-12-15: only logged-in learners book here, so the booking uses (and locks) their login email */
      var gate = h("div", "book-gate");
      gate.appendChild(h("p", null, S.bkLoginFirst));
      gate.appendChild(btn("pri", S.login, function () { openDlg("login", function () { route(); }); }));
      card.appendChild(gate);
      return card;
    }
    var f = h("div", "field book-home"), fl = h("label", null, S.bkHome); fl.setAttribute("for", "bookHome"); f.appendChild(fl);
    var home = h("select"); home.id = "bookHome"; home.appendChild(new Option(S.buyPick, ""));
    countryNames().forEach(function (c) { home.appendChild(new Option(c.name, c.code)); });
    try { home.value = localStorage.getItem(HOME_KEY) || ""; } catch (e) {}
    if (home.selectedIndex < 0) home.value = "";
    f.appendChild(home); card.appendChild(f);
    var closed = h("div", "buy-closed"); closed.setAttribute("aria-live", "polite"); card.appendChild(closed);
    function gateHome() {
      var no = LESSON_CLOSED.indexOf(home.value) >= 0, ok = !!home.value && !no;
      closed.textContent = "";
      if (no) closed.appendChild(h("p", null, S.bkClosed));
      seg.hidden = holder.hidden = foot.hidden = !ok;
      if (ok) draw(); else holder.textContent = "";
    }
    home.addEventListener("change", function () { try { localStorage.setItem(HOME_KEY, home.value); } catch (e) {} gateHome(); });
    card.appendChild(seg); card.appendChild(holder);
    foot.appendChild(document.createTextNode(S.bkSameEmail + " "));
    foot.appendChild(link(null, S.bkMine, "#my-lessons"));
    card.appendChild(foot);
    setTimeout(gateHome, 0);
    return card;
  }
  function toPlansBtn(cls) {
    return btn(cls, s().lpSeeBtn, function () { var el = $("#lesson-plans"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); });
  }
  /* Lesson lengths + prices, open hours (Korea time and the learner's own time), cancellation rules. */
  function lessonPlans() {
    var S = s(), box = h("div", "plans-col"), sec = { el: box, inner: box }; box.id = "lesson-plans";
    sec.inner.appendChild(h("h2", null, S.lpTitle));
    sec.inner.appendChild(h("p", "lead flush", S.lpLead));
    var g = h("div", "grid two lesson-plans"); g.style.marginTop = "24px";
    LESSONS.forEach(function (L) {
      var c = h("div", "card lesson-plan");
      c.appendChild(h("p", "eyebrow", S.lpMin(L.min)));
      c.appendChild(h("div", "lp-price", "$" + L.price));
      c.appendChild(h("p", "note", S.lpFor[L.min] || ""));
      var url = L.cal || ("mailto:" + SUPPORT_EMAIL + "?subject=" + encodeURIComponent("Lesson request (" + L.min + " min)"));
      var a = L.cal ? btn("btn pri", S.lpBook(L.min, L.price), function () {
        /* 2026-12-15: open the calendar on this page with this length */
        bookLen = L.min; var b2 = document.querySelector('.book-len [data-min="' + L.min + '"]'); if (b2) b2.click();
        var el = $("#book"); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }) : link("btn pri", S.lpEmail(L.min), url);
      c.appendChild(a);
      g.appendChild(c);
    });
    sec.inner.appendChild(g);

    var g2 = h("div", "plans-more"); g2.style.marginTop = "24px";
    var hrs = h("div", "card lesson-hours");
    hrs.appendChild(h("h3", null, S.lpHoursTitle));
    var here = (Intl.DateTimeFormat().resolvedOptions().timeZone || ""), seoul = here === "Asia/Seoul";
    var loc = lang === "ja" ? "ja-JP" : lang === "zh" ? "zh-CN" : lang === "zh-Hant" ? "zh-TW" : "en-US";
    function at(day, hour, tz, withDay) {
      /* 2026-01-04 is a Sunday; hour is Korea time (UTC+9) */
      var d = new Date(Date.UTC(2026, 0, 4 + day, hour - 9));
      var o = { hour: "numeric", minute: "2-digit", timeZone: tz };
      if (withDay) o.weekday = "short";
      return d.toLocaleString(loc, o);
    }
    var tb = h("table", "lp-table"), hr = h("tr");
    hr.appendChild(h("th", null, S.lpKst)); if (!seoul) hr.appendChild(h("th", null, S.lpYours));
    var thead = h("thead"); thead.appendChild(hr); tb.appendChild(thead);
    var tbody = h("tbody");
    LESSON_HOURS.forEach(function (x) {
      var tr = h("tr");
      tr.appendChild(h("td", null, at(x[0], x[1], "Asia/Seoul", true) + " – " + at(x[0], x[2], "Asia/Seoul")));
      if (!seoul) tr.appendChild(h("td", null, at(x[0], x[1], here, true) + " – " + at(x[0], x[2], here, true)));
      tbody.appendChild(tr);
    });
    tb.appendChild(tbody); hrs.appendChild(tb);
    hrs.appendChild(h("p", "note", S.lpHoursNote));
    var pol = h("div", "card lesson-rules");
    pol.appendChild(h("h3", null, S.lpRulesTitle));
    var ul = h("ul", "facts"); S.lpRules(LESSON_CANCEL_H).concat([S.lpNoEu]).forEach(function (x) { ul.appendChild(h("li", null, x)); });
    pol.appendChild(ul);
    g2.appendChild(hrs); g2.appendChild(pol);
    sec.inner.appendChild(g2);
    return sec.el;
  }
  /* ---------- voice feedback ---------- */
  var COST_TUTOR = 30; /* 2026-12-02: was 5, then 15 */
  /* Pay for a feature: guests log in first; empty wallets go to top-up. */
  function payFor(n, kind, text, then, extra) {
    var S = s();
    if (!user()) { openDlg("login", function () { route(); }, S.loginToUse); return; }
    if (!ST.spendN(n, kind, text, extra)) { openTopUp(kind === "custom" ? "custom" : "voice", n); return; }
    renderChrome(); then();
  }
  /* Custom on Check: write the situation / question, a native Korean teacher answers in writing (COST_CUSTOM credits).
     The row goes to the "Custom questions" tab; the answer shows in My page → Native feedback. */
  var COST_CUSTOM = 15; /* 2026-12-30: was 8 (3 until 2026-12-02). Same number: supabase charge(), i18n costRows + terms 4 */
  /* What this request really cost when it was sent (server column requests.cost), for "credits come back" texts. */
  function reqCost(q) { return q.cost || (q.kind === "custom" ? COST_CUSTOM : COST_TUTOR); }
  var ASK_MAX = 500; /* custom question length (200 until 2026-12-23; server and sheet keep 500+) */
  /* 2026-12-23: a paid request waits in an outbox (js/sheet.js) until the sheet shows it, so a dropped connection cannot lose it. */
  function sentOrLater(ok) { if (!ok) toast(s().sendLater); return ok; }
  /* reports and Notify me: same outbox, nothing to pay (2026-12-23) */
  function deliverFree(type, req, files) {
    if (!JE.sheet || !JE.sheet.queue) return Promise.resolve(false);
    JE.sheet.queue(type, req, files);
    return JE.sheet.sendQueued(req.id, "").then(sentOrLater).then(function (ok) {
      setTimeout(function () { JE.sheet.flushQueue(user() ? user().email : "", null); }, 75000);
      return ok;
    });
  }
  function deliver(type, req, audioUrl) {
    if (!ST.isServer() || !JE.sheet || !JE.sheet.queue) return; /* demo wallet: nothing real is sent */
    JE.sheet.queue(type, req);
    ST.paid().then(function (r) {
      if (!r || !r.ok) return; /* not sure it was paid: checkNotifs sends it only if the server lists the request */
      JE.sheet.queuePaid(req.id);
      JE.sheet.sendQueued(req.id, audioUrl).then(sentOrLater);
      setTimeout(function () { if (user()) JE.sheet.flushQueue(user().email, null); }, 75000);
    });
  }
  function openCustomAsk(first) { /* first = a question already written for the learner (they can change it) */
    var S = s(), d = $("#askDlg"), ta = $("#s") || $("#vs"); /* #vs = Speak out loud (2026-12-23) */
    if (!d) { d = document.createElement("dialog"); d.id = "askDlg"; d.className = "tutor-dlg"; document.body.appendChild(d); }
    d.textContent = "";
    d.setAttribute("aria-labelledby", "askDlgTitle");
    var t2 = h("div", "row between"); var t = h("h2", null, S.customAskTitle); t.id = "askDlgTitle";
    t2.appendChild(t); t2.appendChild(costPill(COST_CUSTOM)); d.appendChild(t2);
    d.appendChild(h("p", null, S.customAskBody));
    var turn = h("p", "turnaround"); turn.appendChild(h("span", "dot")); turn.appendChild(h("span", "t", S.tutorTurnaround)); d.appendChild(turn);
    var text = ta ? ta.value.trim() : "";
    var sendBox = h("div", "tutor-sending");
    sendBox.appendChild(h("div", "h", S.tutorSendingLbl));
    if (text) sendBox.appendChild(ko(h("p", "sentence small", text)));
    else sendBox.appendChild(h("p", "tutor-missing", S.customAskNeedSentence));
    if (draft.level) sendBox.appendChild(h("span", "tag n", S.levelChips[draft.level][0] + " (" + S.levelChips[draft.level][1] + ")"));
    d.appendChild(sendBox);
    var tf = h("div", "field tutor-ask");
    var al = h("label", null, S.customAskQLbl); al.setAttribute("for", "askQ"); tf.appendChild(al);
    var q = h("textarea"); q.id = "askQ"; q.rows = 3; q.maxLength = ASK_MAX; q.placeholder = S.customAskQPh; tf.appendChild(q);
    var qc = h("div", "char-count", "0 / " + ASK_MAX); tf.appendChild(qc);
    q.oninput = function () { qc.textContent = q.value.length + " / " + ASK_MAX; grow(q); }; if (first) { q.value = first; q.oninput(); } growSoon(q);
    d.appendChild(tf);
    var row = h("div", "row sp");
    row.appendChild(btn("pri", S.customAskBtn(COST_CUSTOM), function () {
      var ask = q.value.trim();
      if (!text) { d.close(); toast(S.needSentence); if (ta) ta.focus(); return; }
      if (!ask) { toast(S.customAskNeedQ); q.focus(); return; }
      d.close();
      var sit0 = situation();
      payFor(COST_CUSTOM, "custom", text, function () {
        var sit = situation(), a = analyzer.analyze(text, sit);
        var req = ST.addRequest(text, ask, { kind: "custom", preset: sit.preset || "" });
        toast(S.customAskSent);
        var level = draft.level ? S.levelChips[draft.level][0] + " (" + S.levelChips[draft.level][1] + ")" : "", who = user() ? user().email : "";
        /* Sent only after the server took the credits (the sheet checks the request id with the server). */
        deliver("customQuestion", { id: req.id, text: text, ask: ask, learner: who, level: level, answer: a.correctedText, lang: lang }, "");
      }, { ask: ask, preset: sit0.preset || "" });
    }));
    row.appendChild(btn("", S.upLater, function () { d.close(); }));
    d.appendChild(row);
    d.appendChild(h("p", "note", S.customAskWhere));
    d.appendChild(privNote(S.customAskConsent));
    d.showModal();
    q.focus();
  }

  /* Report a problem: what looks wrong + optional comment → sheet "Reports" tab (no name or email). */
  var REPORT_KINDS = ["wrongFix", "missed", "explain", "other"];
  function openReport(text, sit, a, repBtn) {
    if (needLogin(null, s().loginToReport)) return; /* 2026-12-14: reports only from logged-in learners (we email the answer) */
    var S = s(), d = $("#reportDlg");
    if (!d) { d = document.createElement("dialog"); d.id = "reportDlg"; d.className = "tutor-dlg"; document.body.appendChild(d); }
    d.textContent = "";
    d.setAttribute("aria-labelledby", "reportDlgTitle");
    var t = h("h2", null, S.reportTitle); t.id = "reportDlgTitle"; d.appendChild(t);
    d.appendChild(h("p", null, S.reportBody));
    var box = h("div", "tutor-sending");
    box.appendChild(h("div", "h", S.reportSentenceLbl));
    box.appendChild(ko(h("p", "sentence small", text)));
    if (a.correctedText !== text) {
      box.appendChild(h("div", "h", S.reportAnswerLbl));
      box.appendChild(ko(h("p", "sentence small", a.correctedText)));
    }
    var lbl = presetLabel(sit.preset);
    if (lbl) box.appendChild(h("span", "tag n", lbl));
    d.appendChild(box);
    var f1 = h("div", "field tutor-ask");
    var l1 = h("label", null, S.reportKindLbl); l1.setAttribute("for", "repKind"); f1.appendChild(l1);
    var sel = h("select"); sel.id = "repKind";
    REPORT_KINDS.forEach(function (k) { var o = h("option", null, S.reportKinds[k]); o.value = k; sel.appendChild(o); });
    if (!a.issues.length) sel.value = "missed";
    f1.appendChild(sel); d.appendChild(f1);
    var f2 = h("div", "field");
    var l2 = h("label", null, S.reportCommentLbl); l2.setAttribute("for", "repNote"); f2.appendChild(l2);
    var q = h("textarea"); q.id = "repNote"; q.rows = 3; q.maxLength = 500; q.placeholder = S.reportCommentPh; f2.appendChild(q);
    d.appendChild(f2);
    var row = h("div", "row sp");
    row.appendChild(btn("pri", S.reportSend, function () {
      if (sel.value === "other" && !q.value.trim()) { toast(S.reportNeedComment); q.focus(); return; }
      d.close();
      var nIss = a.issues.length;
      var repId = ST.longId();
      if (user()) ST.addReport({ id: repId, kind: "check", text: text });
      deliverFree("report", {
        id: repId, text: text, preset: sit.preset || "", answer: a.correctedText,
        result: nIss ? "Incorrect · " + nIss : "Correct",
        rules: unique(a.issues.map(function (i) { return i.rule; })).join(", "),
        problem: sel.value, comment: q.value.trim(), lang: lang, learner: user() ? user().email : ""
      });
      toast(S.toastReport);
      if (repBtn) { repBtn.textContent = "✓ " + S.reportDone; repBtn.disabled = true; }
    }));
    row.appendChild(btn("", S.upLater, function () { d.close(); }));
    d.appendChild(row);
    d.appendChild(privNote(S.reportPrivacy));
    d.showModal();
    sel.focus();
  }

  /* ---------- Notify me (2026-12-02) ----------
     Buying credits isn't open yet: a learner leaves an email for a pack → "Waitlist" tab (google/Code.gs).
     Packs already asked for in this browser are remembered so the button shows "We'll email you". */
  var WAIT_KEY = "nk_waitlist_v1";
  function waitlisted() { try { return JSON.parse(localStorage.getItem(WAIT_KEY) || "[]"); } catch (e) { return []; } }
  function notifyBtn(i, cls) {
    var S = s(), p = S.packs[i];
    if (waitlisted().indexOf(p.credits) >= 0) { var b0 = btn(cls, "✓ " + S.notifyDone); b0.disabled = true; return b0; }
    var b = btn(cls, S.notifyBtn, function () { openNotify(i, b); });
    return b;
  }
  function openNotify(i, srcBtn, country) {
    var S = s(), p = S.packs[i], d = $("#notifyDlg");
    if (!d) { d = document.createElement("dialog"); d.id = "notifyDlg"; d.className = "tutor-dlg"; document.body.appendChild(d); }
    d.textContent = "";
    d.setAttribute("aria-labelledby", "notifyTitle");
    var t = h("h2", null, country ? S.notifyTitleC : S.notifyTitle); t.id = "notifyTitle"; d.appendChild(t);
    d.appendChild(h("p", null, country ? S.notifyBodyC : S.notifyBody)); /* country: sales are open, just not there (2026-12-28) */
    var box = h("div", "tutor-sending");
    box.appendChild(h("div", "h", S.notifyPackLbl));
    box.appendChild(h("p", null, S.packNames[i] + " · " + S.packLabel(p) + " · $" + p.price));
    d.appendChild(box);
    var f = h("div", "field tutor-ask");
    var l = h("label", null, S.email); l.setAttribute("for", "notifyEmail"); f.appendChild(l);
    var em = h("input"); em.id = "notifyEmail"; em.type = "email"; em.autocomplete = "email"; em.maxLength = 120;
    em.value = user() ? user().email : ""; f.appendChild(em);
    d.appendChild(f);
    var row = h("div", "row sp");
    row.appendChild(btn("pri", S.notifySend, function () {
      var v = em.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { toast(S.notifyBadEmail); em.focus(); return; }
      d.close();
      deliverFree("waitlist", {
        id: ST.longId(), email: v, pack: (["starter", "value", "pro"][i] || "") + (country ? " · " + country : ""), price: "$" + p.price, credits: p.credits,
        lang: lang, loggedIn: !!user()
      });
      var w = waitlisted(); if (w.indexOf(p.credits) < 0) w.push(p.credits);
      try { localStorage.setItem(WAIT_KEY, JSON.stringify(w)); } catch (e) {}
      toast(country ? S.notifyThanksC : S.notifyThanks);
      if (srcBtn) { srcBtn.textContent = "✓ " + S.notifyDone; srcBtn.disabled = true; }
    }));
    row.appendChild(btn("", S.upLater, function () { d.close(); }));
    d.appendChild(row);
    d.appendChild(privNote(S.notifyPrivacy));
    d.showModal();
    (em.value ? d.querySelector(".btn.pri") : em).focus();
  }

  /* ---------- Buying credits with PayPal (2026-12-23) ----------
     BUY_LIVE true: sales are open (2026-12-24). false brings back "Notify me" on nuancekorean.com.
     Countries are closed unless the server lists them (pay_open_countries); the server checks the PayPal account's
     country again just before it takes the money. */
  var BUY_LIVE = true;
  function buyOpen() { return BUY_LIVE || !/(^|\.)nuancekorean\.com$/.test(location.hostname); }
  function buyBtn(i, cls) {
    if (!buyOpen()) return notifyBtn(i, cls);
    var p = s().packs[i];
    return btn(cls, s().buyBtn(p.price), function () { openBuy(i); });
  }
  var buyReset = null;
  window.addEventListener("pageshow", function (e) { if (e.persisted && buyReset) buyReset(); });
  function openBuy(i) {
    var S = s(), p = S.packs[i], d = $("#buyDlg");
    if (!user() || !ST.isServer()) { openDlg("login", function () { openBuy(i); }, S.buyLoginFirst); return; }
    if (!d) { d = document.createElement("dialog"); d.id = "buyDlg"; d.className = "tutor-dlg"; document.body.appendChild(d); }
    d.textContent = "";
    d.setAttribute("aria-labelledby", "buyTitle");
    var t2 = h("div", "row between"); var t = h("h2", null, S.buyTitle); t.id = "buyTitle"; t2.appendChild(t);
    if (!BUY_LIVE) t2.appendChild(h("span", "tag", S.buyTest));
    d.appendChild(t2);
    var box = h("div", "tutor-sending");
    box.appendChild(h("div", "h", S.buyPackLbl));
    box.appendChild(h("p", null, S.packNames[i] + " · " + S.packLabel(p) + " · $" + p.price));
    d.appendChild(box);
    d.appendChild(h("p", null, S.buyPaypal));
    var f = h("div", "field tutor-ask"), l = h("label", null, S.buyCountry); l.setAttribute("for", "buyCountry"); f.appendChild(l);
    var sel = h("select"); sel.id = "buyCountry"; sel.appendChild(new Option(S.buyPick, ""));
    countryNames().forEach(function (c) { sel.appendChild(new Option(c.name, c.code)); });
    try { sel.value = localStorage.getItem(COUNTRY_KEY) || ""; } catch (e) {}
    if (sel.selectedIndex < 0) sel.value = "";
    f.appendChild(sel); d.appendChild(f);
    var why = h("div", "buy-closed"); why.setAttribute("aria-live", "polite"); d.appendChild(why);
    var ul = h("ul", "buy-points");
    S.buyPoints.forEach(function (x) { ul.appendChild(h("li", null, x)); });
    d.appendChild(ul);
    var row = h("div", "row sp"), open = null;
    var go = btn("pri", S.buyGo, function () {
      go.disabled = true; go.textContent = S.buyWorking;
      AUTH.pay({ do: "create", pack: p.credits, country: sel.value }).then(function (r) {
        if (r && r.ok && r.url) { location.href = r.url; return; }
        go.textContent = S.buyGo;
        if (r && r.error === "country") { open = (open || []).filter(function (x) { return x !== sel.value; }); paint(); return; }
        go.disabled = false;
        toast(S.payErr[r && r.error] || S.payErr.network);
      });
    });
    function paint() {
      why.textContent = "";
      go.disabled = !(open && sel.value && open.indexOf(sel.value) >= 0);
      if (!sel.value || !open || !go.disabled) return;
      why.appendChild(h("p", null, S.buyClosed(sel.options[sel.selectedIndex].text)));
      why.appendChild(btn("", S.notifyBtn, function () { d.close(); openNotify(i, null, sel.value); }));
    }
    sel.addEventListener("change", function () { try { localStorage.setItem(COUNTRY_KEY, sel.value); } catch (e) {} paint(); });
    paint();
    function loadOpen() {
      AUTH.rpc("pay_open_countries").then(function (r) {
        if (Array.isArray(r)) { open = r; paint(); return; }
        why.textContent = "";
        why.appendChild(h("p", null, S.buyListFail));
        why.appendChild(btn("", S.buyRetry, function () { why.textContent = ""; loadOpen(); }));
      });
    }
    loadOpen();
    /* Back button from PayPal: Safari and Firefox show this page as it was left, so wake the button up again. */
    buyReset = function () { go.textContent = S.buyGo; paint(); };
    row.appendChild(go);
    row.appendChild(btn("", S.upLater, function () { d.close(); }));
    d.appendChild(row);
    d.appendChild(legalLinks(true));
    d.showModal();
    (sel.value && !go.disabled ? go : sel).focus();
  }
  /* Country names in the page's language, from the browser (codes PayPal knows; closed ones are listed too). */
  var COUNTRY_KEY = "nk_country_v1", PAY_KEY = "nk_paypal_v1";
  var COUNTRY_CODES = ("AL DZ AD AO AI AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BA BW BR BN BG BF BI KH CM CA CV KY TD CL CN CO KM CG CD CR CI HR CY CZ DK DJ DM DO EC EG SV ER EE SZ ET FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GT GN GW GY HN HK HU IS IN ID IE IL IT JM JP JO KZ KE KI KW KG LA LV LB LS LI LT LU MO MK MG MW MY MV ML MT MH MQ MR MU MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NO OM PK PW PA PG PY PE PH PL PT QA RE RO RU RW WS SM ST SA SN RS SC SL SG SK SI SB SO ZA KR ES LK KN LC VC SR SE CH TW TJ TZ TH TG TO TT TN TR TM TC TV UG UA AE GB US UY UZ VU VE VN VG YE ZM ZW").split(" ");
  function countryNames() {
    var dn = null;
    try { dn = new Intl.DisplayNames([lang === "zh" ? "zh-Hans" : lang], { type: "region" }); } catch (e) {}
    return COUNTRY_CODES.map(function (c) { return { code: c, name: (dn && dn.of(c)) || c }; })
      .sort(function (a, b) { return a.name.localeCompare(b.name, lang); });
  }
  /* Back from PayPal: ?paypal=done&token=<order> → the server takes the money and adds the credits. The order is kept in
     this browser until the server gives a clear answer, so a lost connection is tried again on the next visit. */
  function paidReturn() {
    var q, S = s(), w = null; try { q = new URLSearchParams(location.search); } catch (e) { return; }
    var back = q.get("paypal"), id = q.get("token") || "";
    if (back) {
      history.replaceState(null, "", location.origin + location.pathname + "#my-credits");
      if (back !== "done") { toast(S.payCancel); return; }
      if (/^[A-Z0-9]{10,30}$/.test(id)) try { localStorage.setItem(PAY_KEY, JSON.stringify({ id: id, at: Date.now() })); } catch (e) {}
    }
    try { w = JSON.parse(localStorage.getItem(PAY_KEY) || "null"); } catch (e) {}
    if (!w && back) w = { id: id, at: Date.now() };
    if (!w || !w.id) return;
    function done() { try { localStorage.removeItem(PAY_KEY); } catch (e) {} }
    if (Date.now() - w.at > 3 * 3600e3) { done(); return; } /* PayPal approvals run out after about 3 hours */
    if (back) toast(S.paidWait);
    var tries = 0;
    (function step() {
      tries++;
      if (!ST.isServer()) { if (tries < 20) setTimeout(step, 1000); return; } /* the login is still loading */
      AUTH.pay({ do: "capture", id: w.id }).then(function (r) {
        var e = r && r.error;
        if (r && r.ok) {
          done(); toast(S.paidDone(r.pack));
          AUTH.refresh().then(function () { route(); }); return;
        }
        if ((e === "network" || e === "server" || e === "paypal") && tries < 24) { tries = Math.max(tries, 21); setTimeout(step, 4000); return; }
        if (e !== "network" && e !== "server" && e !== "paypal") done();
        toast(e === "country" ? S.payCountry : S.payErr[e] || S.payErr.unsure);
      });
    })();
  }

  /* ---------- Site report (More › Report, 2026-12-01) ----------
     Message (images can be pasted into it) + area + attachments (screen capture, screenshot / video upload)
     → google/Code.gs "siteReport": a row in the "Site reports" tab, files in a Drive folder. */
  var SR_AREAS = ["check", "voice", "trending", "cards", "lessons", "pricing", "my", "login", "other"];
  var SR_MAX_FILES = 3, SR_MAX_BYTES = 10 * 1024 * 1024, SR_MAX_TOTAL = 15 * 1024 * 1024;
  function srDevice() {
    var u = navigator.userAgent || "";
    var os = /iPhone|iPad/.test(u) ? "iOS" : /Android/.test(u) ? "Android" : /Mac/.test(u) ? "Mac" : /Windows/.test(u) ? "Windows" : /Linux/.test(u) ? "Linux" : "Other";
    var br = /Edg\//.test(u) ? "Edge" : /Chrome\//.test(u) ? "Chrome" : /Firefox\//.test(u) ? "Firefox" : /Safari\//.test(u) ? "Safari" : "Browser";
    return os + " · " + br + " · " + window.innerWidth + "px";
  }
  function srSize(n) { return n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB"; }
  function openSiteReport(pre) {
    if (needLogin(null, s().loginToReport)) return; /* 2026-12-14: reports only from logged-in learners */
    var S = s(), d = $("#siteReportDlg"), files = [];
    pre = pre && typeof pre === "object" && !pre.type ? pre : {};
    if (!d) { d = document.createElement("dialog"); d.id = "siteReportDlg"; d.className = "tutor-dlg site-report"; document.body.appendChild(d); }
    d.textContent = "";
    d.setAttribute("aria-labelledby", "srTitle");
    var top = h("div", "sr-top");
    var back = h("button", "sr-icon", "←"); back.type = "button"; back.setAttribute("aria-label", S.upLater); back.onclick = function () { d.close(); };
    var t = h("h2", null, S.srTitle); t.id = "srTitle";
    var x = h("button", "sr-icon", "✕"); x.type = "button"; x.setAttribute("aria-label", S.close); x.onclick = function () { d.close(); };
    top.appendChild(back); top.appendChild(t); top.appendChild(x); d.appendChild(top);

    var ta = h("textarea"); ta.id = "srText"; ta.rows = 4; ta.maxLength = 2000; ta.placeholder = S.srPh;
    ta.setAttribute("aria-label", S.srPh); d.appendChild(ta);
    d.appendChild(h("p", "note sr-hint", S.srPasteHint));

    var af = h("div", "field sr-area");
    var al = h("label", null, S.srAreaLbl); al.setAttribute("for", "srArea"); af.appendChild(al);
    var sel = h("select"); sel.id = "srArea";
    SR_AREAS.forEach(function (k) { var o = h("option", null, S.srAreas[k]); o.value = k; sel.appendChild(o); });
    var cur = pre.area || navKey(); sel.value = SR_AREAS.indexOf(cur) >= 0 ? cur : "other";
    if (pre.text) ta.value = pre.text;
    af.appendChild(sel); d.appendChild(af);

    d.appendChild(h("h3", "sr-h", S.srAttach));
    var listEl = h("div", "sr-files");
    function paintFiles() {
      listEl.textContent = "";
      files.forEach(function (f, i) {
        var row = h("div", "sr-file");
        if (/^image\//.test(f.type)) { var im = h("img"); im.src = URL.createObjectURL(f.blob); im.alt = ""; row.appendChild(im); }
        else row.appendChild(h("span", "sr-thumb", "▶"));
        row.appendChild(h("span", "sr-name", f.name + " · " + srSize(f.blob.size)));
        var rm = h("button", "sr-icon small", "✕"); rm.type = "button"; rm.setAttribute("aria-label", S.srRemove);
        rm.onclick = function () { files.splice(i, 1); paintFiles(); };
        row.appendChild(rm); listEl.appendChild(row);
      });
    }
    function addFile(blob, name) {
      if (!blob) return;
      if (!/^(image|video)\//.test(blob.type)) { toast(S.srOnlyMedia); return; }
      if (files.length >= SR_MAX_FILES) { toast(S.srTooMany(SR_MAX_FILES)); return; }
      var total = files.reduce(function (n, f) { return n + f.blob.size; }, 0);
      if (blob.size > SR_MAX_BYTES || total + blob.size > SR_MAX_TOTAL) { toast(S.srTooBig); return; }
      files.push({ blob: blob, type: blob.type, name: name || (blob.type.split("/")[0] + "-" + (files.length + 1) + "." + (blob.type.split("/")[1] || "bin").split(";")[0]) });
      paintFiles();
    }
    ta.addEventListener("paste", function (e) {
      var items = (e.clipboardData && e.clipboardData.items) || [];
      Array.prototype.forEach.call(items, function (it) { if (it.kind === "file" && /^image\//.test(it.type)) { e.preventDefault(); addFile(it.getAsFile(), "pasted-" + (files.length + 1) + ".png"); } });
    });

    var cap = h("button", "sr-act"); cap.type = "button";
    cap.appendChild(h("span", "sr-ico", "⤒")); cap.appendChild(h("span", null, S.srCapture));
    cap.onclick = function () {
      var md = navigator.mediaDevices;
      if (!md || !md.getDisplayMedia) { toast(S.srCaptureNo); return; }
      d.close();
      md.getDisplayMedia({ video: true, audio: false }).then(function (stream) {
        var v = document.createElement("video"); v.srcObject = stream; v.muted = true; v.playsInline = true;
        return v.play().then(function () {
          return new Promise(function (ok) { setTimeout(ok, 400); });
        }).then(function () {
          var c = document.createElement("canvas"); c.width = v.videoWidth; c.height = v.videoHeight;
          c.getContext("2d").drawImage(v, 0, 0);
          stream.getTracks().forEach(function (tr) { tr.stop(); });
          return new Promise(function (ok) { c.toBlob(ok, "image/png"); });
        });
      }).then(function (blob) { d.showModal(); addFile(blob, "screen-" + (files.length + 1) + ".png"); },
        function () { d.showModal(); toast(S.srCaptureNo); });
    };
    var up = h("label", "sr-act");
    up.appendChild(h("span", "sr-ico", "▣")); up.appendChild(h("span", null, S.srUpload));
    var fi = h("input"); fi.type = "file"; fi.accept = "image/*,video/*"; fi.multiple = true; fi.className = "sr-input";
    fi.onchange = function () { Array.prototype.forEach.call(fi.files || [], function (f) { addFile(f, f.name); }); fi.value = ""; };
    up.appendChild(fi);
    d.appendChild(cap); d.appendChild(up); d.appendChild(listEl);

    var send = btn("pri sr-send", S.srSend, function () {
      var text = ta.value.trim();
      if (!text) { toast(S.srNeedText); ta.focus(); return; }
      send.disabled = true; send.textContent = S.srSending;
      Promise.all(files.map(function (f) {
        return new Promise(function (ok) {
          var fr = new FileReader();
          fr.onload = function () { ok({ name: f.name, mime: f.type, data: String(fr.result).split(",")[1] || "" }); };
          fr.onerror = function () { ok(null); };
          fr.readAsDataURL(f.blob);
        });
      })).then(function (enc) {
        var srId = ST.longId();
        if (user()) ST.addReport({ id: srId, kind: "site", text: text.slice(0, 120) });
        var payload = { id: srId, text: text, area: sel.value, page: location.hash || "#check", lang: lang,
          learner: user() ? user().email : "", device: srDevice(), files: enc.filter(Boolean) };
        var fl = payload.files; delete payload.files; /* attachments are too big for localStorage: kept in IndexedDB until sent */
        return deliverFree("siteReport", payload, fl);
      }).then(function (ok) { d.close(); toast(ok ? S.srSent : S.sendLater); });
    });
    d.appendChild(send);
    d.appendChild(privNote(S.srPrivacy));
    d.showModal();
    ta.focus();
  }

  /* Free AI checks used up: in-page popup. onNative (optional) adds a native-speaker option
     that opens the Native Korean Voice Feedback popup instead (2026-11-27). */
  /* Out-of-credits popup (2026-12-02): shown when a Sentence Check, AI Voice Check or native request
     can't be paid. Balance, when the free checks come back (midnight KST), the 3 packs and what each buys.
     Packs can't be bought yet, so each pack button is "Notify me" (same waitlist as Pricing). */
  function kstLeft() {
    var now = Date.now(), k = new Date(now + 9 * 3600000);
    var next = Date.UTC(k.getUTCFullYear(), k.getUTCMonth(), k.getUTCDate() + 1) - 9 * 3600000;
    var m = Math.max(1, Math.round((next - now) / 60000));
    return { h: Math.floor(m / 60), m: m % 60 };
  }
  /* ---------- refunds (2026-12-10, user decision: by the remaining balance) ----------
     Money refund: unused credits from packs bought in the last 14 days (Supabase refundable()). One button:
     the server takes those credits off the balance and makes a refund id, the sheet adds a "To do" row in
     the Refunds tab, the owner sends the money and sets Done → the learner's bell.
     Credits back for a native request with no answer in 72 hours: a button on that card in Native feedback. */
  function refundState(q) {
    if (q.refundedAt) return "done";
    if (q.status === "done" || q.reply || !q.srv) return "answered";
    return "wait";
  }
  /* Credits of an unanswered request come back by themselves after 72 hours (the sheet's hourly timer, 2026-12-22):
     tell the learner once in the bell. The same thing also goes out by email. */
  function notifyCreditsBack() {
    var S = s();
    (ST.get().requests || []).forEach(function (q) {
      if (!q.srv || !q.refundedAt || Date.now() - q.refundedAt > 30 * 864e5) return;
      ST.notify({ id: "refund-" + q.id, kind: "refund", text: q.text || "", note: S.rfDoneNote(reqCost(q)), at: q.refundedAt, href: "#my-native" });
    });
  }
  /* The refund box under Payments & purchases. */
  function refundBox() {
    var S = s(), box = h("div", "card refund-box");
    box.appendChild(h("h3", "title", S.rfTitle));
    var amt = h("div", "rf-amount"); box.appendChild(amt);
    box.appendChild(h("p", "note", S.rfShort));
    var row = h("div", "row sp"), go = btn("", S.rfBtn, null); go.disabled = true; row.appendChild(go);
    var full = link("btn link", S.rfFull, "#refund"); row.appendChild(full);
    box.appendChild(row);
    function paint(r) {
      amt.textContent = "";
      var n = r && r.ok ? r.credits || 0 : 0, money = r && r.ok ? Number(r.amount) || 0 : 0;
      amt.appendChild(h("span", "rf-lbl", S.rfNow));
      amt.appendChild(h("b", null, "$" + money.toFixed(2)));
      amt.appendChild(h("span", "note", S.rfCredits(n)));
      if (n > 0 && S.rfTax) amt.appendChild(h("span", "note", S.rfTax));
      if (r && r.bonus > 0) amt.appendChild(h("span", "note rf-bonus", S.rfBonus(r.bonus)));
      if (r && r.blocked) amt.appendChild(h("span", "note rf-bonus", S.rfBlocked));
      go.disabled = !(n > 0);
      go.className = "btn" + (n > 0 ? " pri" : "");
      go.onclick = function () { openRefund(n, money, r && r.bonus); };
    }
    paint(null);
    if (ST.isServer() && AUTH && AUTH.rpc) AUTH.rpc("refundable").then(paint);
    return box;
  }
  function openRefund(n, money, bonus) {
    var S = s(), d = $("#refundDlg");
    if (!d) { d = document.createElement("dialog"); d.id = "refundDlg"; d.className = "tutor-dlg refund-dlg"; document.body.appendChild(d); }
    d.textContent = "";
    d.setAttribute("aria-labelledby", "refundTitle");
    var t = h("h2", null, S.rfDlgTitle); t.id = "refundTitle"; d.appendChild(t);
    var sum = h("div", "rf-sum");
    sum.appendChild(h("b", null, "$" + money.toFixed(2)));
    sum.appendChild(h("span", null, S.rfCredits(n)));
    d.appendChild(sum);
    if (S.rfTax) d.appendChild(h("p", "note", S.rfTax));
    if (bonus > 0) d.appendChild(h("p", "note", S.rfBonus(bonus)));
    var ul = h("ul", "rf-points"); S.rfPoints.forEach(function (x) { ul.appendChild(h("li", null, x)); }); d.appendChild(ul);
    var row = h("div", "row sp");
    var go = btn("pri", S.rfConfirm, function () {
      go.disabled = true; go.textContent = S.rfChecking;
      AUTH.rpc("request_refund").then(function (r) {
        if (!r || !r.ok) { go.disabled = false; go.textContent = S.rfConfirm; toast(S.rfErr[r && r.error] || S.rfErr.failed); return; }
        ST.addReport({ id: r.id, kind: "refund", text: "$" + Number(r.amount).toFixed(2) + " · " + S.rfCredits(r.credits) });
        /* PayPal sends the unused share back right away (paypal-pay "refund"); the sheet row is written after,
           so it shows Done for those and To do for anything that failed. */
        var sent = Promise.race([AUTH.pay({ do: "refund", id: r.id }),
          new Promise(function (res) { setTimeout(function () { res(null); }, 25000); })]); /* never leave the dialog stuck */
        sent.then(function (c) {
          deliverFree("moneyRefund", { id: r.id, learner: user() ? user().email : "" });
          d.close();
          toast(c && c.ok && c.auto && !c.manual ? S.rfSentAuto : S.rfSent);
          if (AUTH.refresh) AUTH.refresh();
        });
      });
    });
    row.appendChild(go);
    row.appendChild(btn("link", S.upLater, function () { d.close(); }));
    d.appendChild(row);
    d.showModal();
  }

  function openTopUp(kind, need) {
    var S = s(), d = $("#topUpDlg");
    if (!d) { d = document.createElement("dialog"); d.id = "topUpDlg"; d.className = "tutor-dlg topup-dlg"; document.body.appendChild(d); }
    d.textContent = "";
    d.setAttribute("aria-labelledby", "topUpTitle");
    var bal = (ST.get().credits || {}).balance || 0;
    var t = h("h2", null, S.topTitle[kind]); t.id = "topUpTitle"; d.appendChild(t);
    var free = kind === "check" ? ST.FREE_CHECK : kind === "ai" ? ST.FREE_AI : 0;
    d.appendChild(h("p", null, S.topLead(free, need, bal)));
    if (free) { var kl = kstLeft(); d.appendChild(h("p", "note topup-reset", S.topReset(kl.h, kl.m))); }
    var g = h("div", "topup-packs"), base = S.packs[0].credits / S.packs[0].price;
    S.packs.forEach(function (p, i) {
      var c = h("div", "topup-pack" + (i === 1 ? " featured" : ""));
      var top = h("div", "row between");
      top.appendChild(h("b", null, S.packNames[i]));
      if (i === 1) top.appendChild(h("span", "tag coral", S.featured));
      c.appendChild(top);
      c.appendChild(h("div", "topup-price", "$" + p.price));
      var cr = h("div", "pack-credits"); cr.appendChild(h("b", null, S.packLabel(p)));
      var bonus = Math.round((p.credits / p.price / base - 1) * 100);
      if (bonus > 0) cr.appendChild(h("span", "bonus", S.packBonus(bonus)));
      c.appendChild(cr);
      c.appendChild(h("p", "topup-uses", S.topUses[kind](Math.floor((p.credits + bal) / need))));
      var done = !buyOpen() && waitlisted().indexOf(p.credits) >= 0;
      var b = buyOpen() ? btn(i === 1 ? "pri wide" : "wide", S.buyBtn(p.price), function () { d.close(); openBuy(i); })
        : btn(i === 1 ? "pri wide" : "wide", done ? "✓ " + S.notifyDone : S.notifyBtn, function () { d.close(); openNotify(i); });
      if (done) b.disabled = true;
      c.appendChild(b);
      g.appendChild(c);
    });
    d.appendChild(g);
    if (!buyOpen()) d.appendChild(h("p", "note", S.buySoonNote));
    var row = h("div", "row sp");
    row.appendChild(btn("", S.upPricing, function () { d.close(); location.hash = "#pricing"; }));
    row.appendChild(btn("link", S.upLater, function () { d.close(); }));
    d.appendChild(row);
    d.showModal();
  }
  function openUpsell(onNative) {
    var S = s(), d = $("#upsell");
    if (!d) { d = document.createElement("dialog"); d.id = "upsell"; document.body.appendChild(d); }
    d.textContent = "";
    var t = h("h2", null, S.upTitle); t.id = "upsellTitle"; d.appendChild(t);
    d.setAttribute("aria-labelledby", "upsellTitle");
    d.appendChild(h("p", null, S.upBody));
    if (onNative) {
      var nat = h("div", "native-prompt");
      nat.appendChild(h("b", null, S.nativePromptTitle));
      nat.appendChild(h("p", null, S.nativeUpBody));
      nat.appendChild(btn("pri", S.nativePromptBtn(COST_TUTOR), function () { d.close(); onNative(); }));
      d.appendChild(nat);
    }
    var row = h("div", "row sp");
    row.appendChild(btn(onNative ? "" : "pri", S.upPricing, function () { d.close(); location.hash = "#pricing"; }));
    row.appendChild(btn(onNative ? "link" : "", S.upLater, function () { d.close(); }));
    d.appendChild(row);
    d.showModal();
  }
  function costPill(n) {
    var p = h("div", "cost");
    p.appendChild(h("b", null, s().costLbl(n)));
    p.appendChild(h("span", null, s().perUse));
    return p;
  }
  /* Voice input shared by both blocks: a recording made here or an uploaded file. */
  var voiceDraft = { text: "", url: null, name: null };
  /* Voice limits (2026-12-02): 60 s recordings; uploads up to 10 MB and 60 s.
     60 s of compressed audio (m4a, mp3, webm) is about 0.5-1 MB; 60 s of stereo WAV is about 10 MB. Apps Script accepts up to 15 MB. */
  var REC_MAX_SEC = 60, UP_MAX_BYTES = 10 * 1024 * 1024;
  function recorder(onState) {
    var r = { rec: null, on: false };
    r.start = function () {
      /* 2026-12-23: no pretend recordings. Without a microphone the learner gets help text and nothing is saved. */
      var md = navigator.mediaDevices;
      if (!md || !md.getUserMedia || !window.MediaRecorder) { onState("nomic"); return; }
      r.on = true; onState("ask");
      md.getUserMedia({ audio: true }).then(function (stream) {
        if (!r.on) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
        var chunks = [];
        try { r.rec = new MediaRecorder(stream); }
        catch (e) { stream.getTracks().forEach(function (t) { t.stop(); }); throw e; }
        r.rec.ondataavailable = function (e) { chunks.push(e.data); };
        r.rec.onstop = function () {
          stream.getTracks().forEach(function (t) { t.stop(); });
          onState("done", new Blob(chunks, { type: r.rec.mimeType || "audio/webm" }));
        };
        r.rec.start(); onState("rec");
        /* 60-second cap with a running timer (2026-12-02) */
        var t0 = Date.now();
        r.tick = setInterval(function () { onState("tick", null, Math.floor((Date.now() - t0) / 1000)); }, 500);
        r.cap = setTimeout(function () { if (r.on) { toast(s().recMaxHit); r.stop(); } }, REC_MAX_SEC * 1000);
      }).catch(function (e) {
        if (!r.on) return; /* already cancelled */
        r.on = false; onState(e && /NotAllowed|Security/.test(e.name) ? "blocked" : "nomic");
      });
    };
    r.stop = function () {
      r.on = false;
      clearInterval(r.tick); clearTimeout(r.cap);
      if (r.rec && r.rec.state === "recording") r.rec.stop();
      else onState("idle");
    };
    return r;
  }

  /* Native voice feedback costs more than the welcome credits. While credits are not on sale (2026-12-23),
     only a learner who already has enough can ask; everyone else is offered the written question instead. */
  function voiceOpen() {
    return (typeof buyOpen === "function" && buyOpen()) || !!(user() && ((ST.get().credits || {}).balance || 0) >= COST_TUTOR);
  }
  function voiceSoonButtons() {
    var S = s(), row = h("div", "row voice-soon");
    var b = btn("pri", S.voiceWriteBtn, function () { openCustomAsk(); });
    b.setAttribute("aria-haspopup", "dialog"); b.appendChild(h("span", "chip-cost", S.costLbl(COST_CUSTOM)));
    row.appendChild(b);
    var done = waitlisted().length > 0;
    var n = btn("", done ? "✓ " + S.notifyDone : S.voiceSoonNotify, function () { openNotify(0); });
    n.disabled = done; row.appendChild(n);
    return row;
  }
  /* Record-or-upload block bound to one state object {url, name}. Returns {el, has()}. */
  function voiceInput(st) {
    var S = s(), wrap = h("div", "voice-box");
    wrap.appendChild(h("div", "h first", S.voiceInLbl));
    var ctr = h("div", "row voice-in");
    var recBtn = btn("", S.recordBtn);
    var up = h("label", "btn upload"); up.appendChild(document.createTextNode(S.uploadBtn));
    var file = h("input"); file.type = "file"; file.accept = "audio/*"; up.appendChild(file);
    var status = h("span", "rec-status");
    ctr.appendChild(recBtn); ctr.appendChild(h("span", "or", S.orLbl)); ctr.appendChild(up); ctr.appendChild(status);
    wrap.appendChild(ctr);
    wrap.appendChild(h("p", "note voice-limits", S.voiceLimits));
    var help = h("p", "mic-help"); help.setAttribute("role", "alert"); help.hidden = true; wrap.appendChild(help);
    var player = h("audio"); player.controls = true; player.hidden = true; wrap.appendChild(player);
    function has() { return !!st.url; }
    function paint() {
      player.hidden = !st.url;
      if (st.url) player.src = st.url;
      status.textContent = !has() ? "" : st.name ? S.audioFromFile(st.name) : S.audioFromRec;
    }
    function setAudio(blob, name) {
      if (st.url) URL.revokeObjectURL(st.url);
      st.url = blob ? URL.createObjectURL(blob) : null;
      st.name = name || null; help.hidden = true;
      paint();
    }
    var rec = recorder(function (state, blob, secs) {
      if (state === "tick") { var m = Math.min(secs, REC_MAX_SEC); status.textContent = S.recTimer(Math.floor(m / 60) + ":" + ("0" + (m % 60)).slice(-2)); return; }
      var on = state === "rec" || state === "ask";
      recBtn.textContent = on ? S.stopBtn : S.recordBtn;
      recBtn.classList.toggle("recording", on);
      if (on) { status.textContent = state === "ask" ? S.micAsk : S.recording; help.hidden = true; }
      if (state === "done" && blob && blob.size) setAudio(blob, null);
      else if (!on) paint(); /* keeps an earlier recording, if there is one */
      if (state === "blocked" || state === "nomic") { help.textContent = state === "blocked" ? S.micBlocked : S.micNone; help.hidden = false; }
    });
    recBtn.onclick = function () { if (rec.on) rec.stop(); else rec.start(); };
    file.onchange = function () {
      var f = file.files && file.files[0]; file.value = "";
      if (!f) return;
      if (f.type && !/^audio\//.test(f.type)) { toast(S.upOnlyAudio); return; }
      if (f.size > UP_MAX_BYTES) { toast(S.upTooBig); return; }
      /* check the length; some files report no duration (Infinity / NaN), those pass on size alone */
      var probe = new Audio(), u = URL.createObjectURL(f), done = false;
      function finish(ok) { if (done) return; done = true; URL.revokeObjectURL(u); if (ok) setAudio(f, f.name); else toast(S.upTooLong); }
      probe.preload = "metadata";
      probe.onloadedmetadata = function () { var d = probe.duration; finish(!(isFinite(d) && d > REC_MAX_SEC + 1)); };
      probe.onerror = function () { finish(true); };
      setTimeout(function () { finish(true); }, 4000);
      probe.src = u;
    };
    paint();
    return { el: wrap, has: has };
  }
  var tutorDraft = { text: "", url: null, name: null };

  function issueText(S, it) {
    return it.rule === "level" ? S.msgLevel(it.wrong, it.right, it.to)
      : it.rule === "jiNews" ? S.msgJi(it.wrong, it.right, it.to)
      : it.rule === "nuance" ? S.msgNuance(it.wrong, it.right, it.nuance, it.to, it.formalPlain)
      : it.rule === "pronoun" ? S.msgPronoun(it.wrong, it.right, it.to)
      : it.meant ? S.mean[it.meant].why(it.wrong, it.right, it.rule)
      : S.msg[it.rule](it.wrong, it.right, it.fromSituation);
  }

  /* Voice Feedback: left = your voice + what you said, right = instant AI answer (5 free). Tutor below. */
  function vVoice(view) {
    var S = s();
    heroBlock(view, null, S.voiceTitle, S.voiceLead);
    var tool = section(), g = h("div", "grid two");
    var pf = h("div", "card cream practice");

    var vin = voiceInput(voiceDraft); pf.appendChild(vin.el);

    var lab = h("label", "said-lbl", S.practiceLbl); lab.setAttribute("for", "vs"); pf.appendChild(lab);
    var ta = ko(h("textarea")); ta.id = "vs"; ta.rows = 2; ta.spellcheck = false; ta.placeholder = S.practicePh; ta.value = voiceDraft.text;
    var cnt = limitText(ta); voiceDraft.text = ta.value;
    ta.oninput = function () { voiceDraft.text = ta.value; grow(ta); cnt.paint(); }; growSoon(ta);
    pf.appendChild(ta); pf.appendChild(cnt);

    var go = btn("acc wide lg", S.runAiFree, function () { runAi(); });
    go.style.marginTop = "24px";
    pf.appendChild(go);
    var left = h("p", "note sp"); pf.appendChild(left);
    /* Ask a Native: request a native voice check any time, without using the free AI checks first (2026-12-02 comment) */
    /* 2026-12-11 user: same coral box as "Ask a native" under Sentence Check results, so it stands out. */
    var an = h("div", "ask-more ask-native");
    an.appendChild(h("span", "ask-icon", "?"));
    var anTxt = h("div", "ask-text");
    anTxt.appendChild(h("h3", null, S.askNativeTitle));
    var anOpen = voiceOpen();
    if (!anOpen) anTxt.appendChild(h("span", "tag n", S.voiceSoonTag));
    anTxt.appendChild(h("p", null, anOpen ? S.askNativeBody : S.voiceSoonBody));
    an.appendChild(anTxt);
    if (anOpen) {
      var anBtn = btn("pri", S.askMoreBtn, openTutor); /* login is asked when they press the request button (payFor) */
      anBtn.setAttribute("aria-haspopup", "dialog");
      anBtn.appendChild(h("span", "chip-cost", S.costLbl(COST_TUTOR)));
      an.appendChild(anBtn);
    } else an.appendChild(voiceSoonButtons());
    pf.appendChild(an);

    var res = h("div", "card result-card voice-result"); res.setAttribute("aria-live", "polite");
    g.appendChild(pf); g.appendChild(res);
    tool.inner.appendChild(g); view.appendChild(tool.el);

    function ready() {
      if (!vin.has()) { toast(S.aiNeedRecord); return false; }
      if (!ta.value.trim()) { toast(S.needSentence); ta.focus(); return false; }
      if (!hasKorean(ta.value)) { toast(S.needKorean); ta.focus(); return false; }
      return true;
    }
    function paintFree() {
      if (!user()) { left.textContent = S.aiLoginFirst; go.textContent = S.runAiFree; return; }
      var n = ST.freeAiLeft();
      left.textContent = n ? S.aiFreeLeft(n) : S.aiFreeDone;
      /* 2026-12-11 Speak out loud: 3 free a day, then 1 credit (COST_AI) if the wallet has enough, else the top-up popup */
      go.textContent = n ? S.runAiFree : ST.canPayAi() ? S.runAiBtn(ST.COST_AI) : S.runAiOut;
    }
    function empty() {
      res.textContent = "";
      var top = h("div", "row between"); top.appendChild(h("div", "h", S.voiceResultTitle));
      var free = h("div", "cost"); free.appendChild(h("b", null, S.aiFreeBadge)); free.appendChild(h("span", null, S.aiFreeSub)); top.appendChild(free);
      res.appendChild(top);
      res.appendChild(h("p", "empty", S.voiceEmpty));
    }
    var guardedVoice = null;
    function runAi() {
      if (needLogin(null)) return;
      if (!ST.freeAiLeft() && !ST.canPayAi()) { openTopUp("ai", ST.COST_AI); return; }
      if (!ready()) return;
      if (go.disabled) return;
      if (JE.spell && JE.spell.guard && guardedVoice !== ta.value.trim()) {
        var t0 = guardedVoice = ta.value.trim(); go.disabled = true;
        JE.spell.guard(t0, guardSits(situation())).then(function () { go.disabled = false; if (document.body.contains(res) && ta.value.trim() === t0) runAi(); });
        return;
      }
      if (!ST.useFreeAi() && !ST.payAi(ta.value.trim())) { paintFree(); openTopUp("ai", ST.COST_AI); return; }
      paintFree(); renderChrome();
      var text = ta.value.trim(), a = analyzer.analyze(text, Object.assign({}, situation(), { noAsk: true })), n = a.issues.length;
      var hEntry = ST.addHistory({ kind: "voice", mode: "ai", text: text, corrected: a.correctedText, issues: n, preset: situation().preset || null, hasAudio: !!voiceDraft.url });
      /* keep this recording in the browser so History can play it again */
      if (hEntry && voiceDraft.url && JE.audio) { hEntry.audioKey = hEntry.id; JE.audio.saveFromUrl(hEntry.id, voiceDraft.url); }
      /* 2026-12-15 (owner test): notes are saved only with the button, never automatically */
      res.textContent = "";
      res.appendChild(h("div", "h", S.voiceResultTitle));
      res.appendChild(h("div", "h", S.youSaid));
      res.appendChild(sentenceEl(a.orig));
      var tags = h("div", "row sp");
      tags.appendChild(h("span", "tag status " + (n ? "bad" : "unsure"), n ? S.issues(n) : S.statusNoIssues));
      res.appendChild(tags);
      var say = n ? a.correctedText : text;
      if (n) {
        res.appendChild(h("div", "h", S.tryThis));
        var fx = h("div", "fix"); fx.appendChild(sentenceEl(a.fixed)); res.appendChild(fx);
      }
      /* the AI answer is spoken right away (no separate replay button) */
      if (n) {
        res.appendChild(h("div", "h", S.why));
        var ul = h("ul", "why");
        a.issues.forEach(function (it) {
          var li = h("li", null, issueText(S, it));
          if (it.confidence === "low") li.appendChild(h("span", "tag warn", S.needsReview));
          ul.appendChild(li);
        });
        res.appendChild(ul);
      }
      /* listen and compare: example voice (browser text-to-speech) and the learner's own recording */
      res.appendChild(h("div", "h", S.sayListenLbl));
      var lr = h("div", "row sp");
      lr.appendChild(playBtn(S.playModel, function () { speak(say); }, "ai"));
      var recUrl = voiceDraft.url;
      if (recUrl) lr.appendChild(playBtn(S.playMineNow, function (b) {
        if (b._audio && !b._audio.paused) { b._audio.pause(); b.classList.remove("on"); return; }
        window.speechSynthesis && window.speechSynthesis.cancel();
        var au = b._audio || (b._audio = new Audio(recUrl));
        au.currentTime = 0; au.onended = function () { b.classList.remove("on"); };
        b.classList.add("on"); au.play().catch(function () { b.classList.remove("on"); toast(S.recordingGone); });
      }));
      res.appendChild(lr);
      res.appendChild(h("p", "note sp", S.sayTip));
      var vsave = btn("", S.saveNote); vsave.style.marginTop = "12px";
      vsave.onclick = function () { ST.saveNote(a, text, situation(), true, "voice"); vsave.textContent = "✓ " + S.savedNote; vsave.disabled = true; toast(S.savedToast); };
      res.appendChild(vsave);
      res.appendChild(nativePrompt());
      speak(say);
      paintFree();
      showAnswer(res, ta);
    }
    empty(); paintFree();

    /* --- Native Korean Voice Feedback (2026-11-27): not shown on the first view.
       After an AI answer, a "Want more feedback from a native speaker?" box appears under it,
       and its button opens the Native card as a popup. The popup sends the recording and
       sentence already entered on the left (no second input box). --- */
    function nativePrompt() {
      var box = h("div", "native-prompt");
      box.appendChild(h("b", null, S.nativePromptTitle));
      if (!voiceOpen()) { box.appendChild(h("p", null, S.voiceSoonBody)); box.appendChild(voiceSoonButtons()); return box; }
      box.appendChild(h("p", null, S.nativePromptBody));
      box.appendChild(btn("pri", S.nativePromptBtn(COST_TUTOR), openTutor));
      return box;
    }
    function openTutor() {
      var d = $("#tutorDlg");
      if (!d) { d = document.createElement("dialog"); d.id = "tutorDlg"; d.className = "tutor-dlg"; document.body.appendChild(d); }
      d.textContent = "";
      d.setAttribute("aria-labelledby", "tutorDlgTitle");
      var t2 = h("div", "row between"); var t = h("h2", null, S.tutorVoiceTitle); t.id = "tutorDlgTitle";
      t2.appendChild(t); t2.appendChild(costPill(COST_TUTOR)); d.appendChild(t2);
      d.appendChild(h("p", null, S.tutorVoiceBody));
      var turn = h("p", "turnaround"); turn.appendChild(h("span", "dot")); turn.appendChild(h("span", "t", S.tutorTurnaround)); d.appendChild(turn);
      /* What will be sent */
      var sendBox = h("div", "tutor-sending");
      sendBox.appendChild(h("div", "h", S.tutorSendingLbl));
      var hasRec = vin.has(), said = ta.value.trim();
      if (hasRec && said) sendBox.appendChild(ko(h("p", "sentence small", said)));
      else sendBox.appendChild(h("p", "tutor-missing", hasRec ? S.tutorNeedSentence : S.tutorNeedLeft));
      d.appendChild(sendBox);
      var tf = h("div", "field tutor-ask");
      var al = h("label", null, S.tutorAskLbl); al.setAttribute("for", "ask"); tf.appendChild(al);
      var ask = h("input"); ask.id = "ask"; ask.type = "text"; ask.maxLength = 160; ask.placeholder = S.tutorAskPh; tf.appendChild(ask);
      d.appendChild(tf);
      var row = h("div", "row sp");
      row.appendChild(btn("pri", S.tutorUseThis(COST_TUTOR), function () {
        if (!vin.has()) { d.close(); toast(S.tutorNeedLeft); pf.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
        var text = ta.value.trim();
        if (!text) { d.close(); toast(S.needSentence); ta.focus(); return; }
        d.close();
        var note0 = ask.value.trim();
        payFor(COST_TUTOR, "tutor", text, function () {
          var note = note0;
          var reqId = ST.addRequest(text, note).id;
          var hEntry = ST.addHistory({ kind: "voice", mode: "tutor", text: text, ask: note, hasAudio: !!voiceDraft.url, audioKey: reqId });
          if (voiceDraft.url && JE.audio) JE.audio.saveFromUrl(reqId, voiceDraft.url);
          toast(S.tutorSent);
          /* Real delivery: recording → teacher's Drive folder, one "To do" row → request sheet. */
          var sendReq = { id: reqId, text: text, ask: note, learner: user() ? user().email : "",
            preset: situation().preset || "", lang: lang, filename: voiceDraft.name || "" };
          /* Sent only after the server took the credits (the sheet checks the request id with the server). */
          deliver("voiceRequest", sendReq, voiceDraft.url || "");
        }, { ask: note0, preset: situation().preset || "" });
      }));
      row.appendChild(btn("", S.upLater, function () { d.close(); }));
      d.appendChild(row);
      d.appendChild(h("p", "note", S.tutorUsesLeft));
      d.appendChild(privNote(S.tutorConsent));
      d.showModal();
    }
  }

  /* ---------- trending questions ---------- */
  /* The list lives in data/trending.js (sample now, real traffic later).
     Each sentence is run through the checker, so the fix and the reason come from the rules. */
  function vTrending(view) {
    var S = s(), T = JE.TRENDING || { items: [] }, live = T.source === "traffic";
    refreshTrending = function () { if (document.body.contains(view) && location.hash === "#trending") route(); };
    heroBlock(view, null, S.trendingTitle, S.trendingLead);
    var sec = section();
    var src = h("div", "trend-source");
    src.appendChild(h("span", "tag " + (live ? "ok" : "n"), live ? S.trendLiveTag(T.windowDays) : S.trendSampleTag));
    var srcNote = live ? S.trendLiveNote(T.updatedAt || "") : S.trendSampleNote;
    if (srcNote) src.appendChild(h("p", "note", srcNote));
    sec.inner.appendChild(src);
    var l = h("div", "grid two list");
    T.items.slice(0, 5).forEach(function (t, i) {
      var sit = { preset: t.preset || null, text: "" };
      var a = analyzer.analyze(t.text, Object.assign({}, sit, { noAsk: true }));
      var it = a.issues[0], d = it && it.card ? cardById(it.card) : null;
      /* The teacher's answer from the Google Sheet wins when it differs from the rules. */
      var teacher = teacherAnswer(t.text, sit);
      var byTeacher = teacher && JE.sheet.normText(teacher.answer) !== JE.sheet.normText(a.correctedText);
      var c = h("article", "item trend");
      var r = h("div", "row"); r.appendChild(h("span", "num", "#" + (i + 1)));
      if (d) r.appendChild(typeTag(d.type)); else if (it) r.appendChild(h("span", "tag end", typeLabel("ending")));
      if (t.preset) r.appendChild(h("span", "tag n", presetLabel(t.preset)));
      if (live && t.sample) r.appendChild(h("span", "tag n", S.trendSampleTag));
      if (teacher || nativeConfirmed(t.text, t.preset)) r.appendChild(nativeBadge());
      if (live && t.count) r.appendChild(h("span", "count", S.trendCount(t.count))); /* last: its own line on a phone (2026-12-15) */
      c.appendChild(r);
      if (byTeacher) {
        var same = normSentence(teacher.answer) === normSentence(t.text);
        var w2 = sentenceEl(same ? [[{ t: normSentence(t.text) }]] : wordDiff(t.text, teacher.answer, "bad")); w2.classList.add("trend-wrong"); c.appendChild(w2);
        if (!same) {
          var fx2 = h("div", "trend-fix"); fx2.appendChild(h("span", "arrow", "→"));
          var r2 = sentenceEl(wordDiff(t.text, teacher.answer, "ok")); r2.classList.add("small"); fx2.appendChild(r2);
          c.appendChild(fx2);
        }
        var nu2 = h("div", "nuance"); var p2 = h("p"); p2.appendChild(h("b", null, S.trendWhy + " · "));
        p2.appendChild(document.createTextNode((same ? S.teacherSaysCorrect : S.teacherFixed) + (teacher.note ? " " + teacher.note : "")));
        nu2.appendChild(p2); c.appendChild(nu2);
      } else {
      var wrong = sentenceEl(a.orig); wrong.classList.add("trend-wrong"); c.appendChild(wrong);
      if (it) {
        var fx = h("div", "trend-fix"); fx.appendChild(h("span", "arrow", "→"));
        var right = sentenceEl(a.fixed); right.classList.add("small"); fx.appendChild(right);
        c.appendChild(fx);
        /* every fix gets its reason, not only the first (2026-12-23) */
        var nu = h("div", "nuance");
        a.issues.forEach(function (x, n) { var p = h("p"); if (!n) p.appendChild(h("b", null, S.trendWhy + " · ")); p.appendChild(document.createTextNode(issueText(S, x))); nu.appendChild(p); });
        c.appendChild(nu);
      }
      }
      var act = h("div", "row sp");
      act.appendChild(btn("pri", S.tryInCheckBtn, function () {
        draft.text = t.text; setPreset(t.preset || null); draft.custom = ""; draft.checked = null;
        location.hash = "#check"; toast(S.loadedToast);
      }));
      if (d) act.appendChild(link("btn link", S.readAnswer, "#card-" + d.id));
      c.appendChild(act);
      l.appendChild(c);
    });
    sec.inner.appendChild(l); view.appendChild(sec.el);
  }
  function bookingLink(cls) {
    return link(cls, s().bookBtn, BOOKING_URL);
  }

  /* ---------- pricing ---------- */
  /* Pricing = credit packs, no subscription (2026-12-02, user chose "A"):
     badges → free every day → 3 packs → what credits buy → FAQ → classes / lessons line. */
  function vPricing(view) {
    var S = s();
    var top = heroBlock(view, S.pricingEyebrow, S.pricingTitle, S.pricingLead);
    var badges = h("div", "price-badges");
    S.priceBadges.forEach(function (x) { badges.appendChild(h("span", null, "✓ " + x)); });
    top.appendChild(badges);

    var sec = section();
    /* free every day */
    var free = h("div", "card cream free-strip");
    var fl = h("div");
    fl.appendChild(h("h2", "title", S.freeTitle));
    var ul = h("ul");
    S.freeItems(ST.FREE_CHECK, ST.FREE_AI).forEach(function (x) { ul.appendChild(h("li", null, x)); });
    fl.appendChild(ul);
    fl.appendChild(h("p", "note", S.freeNote));
    free.appendChild(fl);
    if (!user()) free.appendChild(btn("pri", S.freeCta, function () { openDlg("signup", function () { route(); }); }));
    sec.inner.appendChild(free);

    /* packs */
    var g = h("div", "grid three packs-grid"), base = S.packs[0].credits / S.packs[0].price;
    S.packs.forEach(function (p, i) {
      var featured = i === 1;
      var c = h("div", "card plan pack-plan" + (featured ? " featured" : ""));
      var t = h("div", "row");
      t.appendChild(h("h2", "name", S.packNames[i]));
      if (featured) t.appendChild(h("span", "tag coral", S.featured));
      c.appendChild(t);
      c.appendChild(h("div", "price", "$" + p.price));
      var cr = h("div", "pack-credits"); cr.appendChild(h("b", null, S.packLabel(p)));
      var bonus = Math.round((p.credits / p.price / base - 1) * 100);
      if (bonus > 0) cr.appendChild(h("span", "bonus", S.packBonus(bonus)));
      c.appendChild(cr);
      c.appendChild(h("p", "per-credit", S.perCredit("$" + (p.price / p.credits).toFixed(2))));
      c.appendChild(h("p", "uses-lbl", S.packUsesLbl));
      var u = h("ul");
      S.packUses({ check: p.credits, ai: Math.floor(p.credits / ST.COST_AI), voice: Math.floor(p.credits / COST_TUTOR), custom: Math.floor(p.credits / COST_CUSTOM) })
        .forEach(function (x) { u.appendChild(h("li", null, x)); });
      c.appendChild(u);
      c.appendChild(buyBtn(i, (featured ? "pri" : "") + " wide"));
      g.appendChild(c);
    });
    sec.inner.appendChild(g);
    if (!buyOpen()) sec.inner.appendChild(h("p", "note sp", S.buySoonNote));

    /* what credits buy + FAQ */
    var g2 = h("div", "grid two pricing-more");
    var costs = h("div", "card");
    costs.appendChild(h("h3", "title", S.costsTitle));
    var ct = h("table", "list-table"), cb = h("tbody");
    S.costRows.forEach(function (r) { var tr = h("tr"); tr.appendChild(h("td", null, r[0])); tr.appendChild(h("td", "num-cell", typeof r[1] === "number" ? S.costLbl(r[1]) : r[1])); cb.appendChild(tr); });
    ct.appendChild(cb); costs.appendChild(ct);
    g2.appendChild(costs);
    var faq = h("div", "card faq");
    faq.appendChild(h("h3", "title", S.faqTitle));
    S.faq.forEach(function (x) {
      var d = h("details"); d.appendChild(h("summary", null, x[0])); d.appendChild(h("p", null, x[1])); faq.appendChild(d);
    });
    g2.appendChild(faq);
    sec.inner.appendChild(g2);
    sec.inner.appendChild(h("p", "note sp", S.priceTaxNote)); /* PayPal, USD */

    /* classes / lessons */
    var cls = h("p", "note sp class-line");
    cls.appendChild(document.createTextNode(S.classLine + " "));
    cls.appendChild(link("", S.classLessons, "#lessons"));
    cls.appendChild(document.createTextNode(" · "));
    var rep = link("", S.classContact, "#pricing"); rep.onclick = function (e) { e.preventDefault(); openSiteReport(); };
    cls.appendChild(rep);
    sec.inner.appendChild(cls);
    sec.inner.appendChild(legalLinks());
    view.appendChild(sec.el);
  }

  /* ---------- my page ---------- */
  var RULE_TAG = { noPart: "subj", cantDo: "style", passVerb: "style", poseSeo: "style", goIng: "style", adnPlan: "style", goTo: "style", gradu: "obj", negOrder: "style", countOrder: "style", verbEnd: "style", advOrder: "style", jiPast: "style", butJoin: "style", timeE: "place", dictPart: "objSubj", selfSsi: "style", thingSi: "style", whenNoun: "obj", lendBorrow: "style", thingE: "place", geBoda: "style", geMaryeon: "style", likeHow: "style", through: "obj", keonyeong: "topicSubj", nightTime: "place", partShape: "topicSubj", myForm: "topicSubj", wantSay: "style", suShape: "style", juda: "style", advForm: "style", haeNoun: "style", negPair: "style", mustHae: "style", julAlda: "style", beNoun: "style", kkayo: "style", verbPair: "style", useTool: "obj", whoForm: "topicSubj", adnShape: "style", wantGo: "style", whenShape: "style", jiNot: "style", malda: "style", notNoun: "style", anPlace: "style", sinoUnit: "style", counterFor: "style", timeNoE: "place", honVerb: "style", honSelf: "style", frObj: "obj", frMeet: "obj", frSubj: "topicSubj", frTo: "obj", frWith: "obj", frAt: "place", frPlace: "place", frWhen: "place", frBy: "place", frFrom: "obj", stemMix: "style", topic: "topicSubj", subj: "topicSubj", obj: "obj", place: "place", tense: "past", adj: "past", reason: "reason", level: "style", pronoun: "style", spell: "past", spellNida: "style", spellWord: "style", learned: "style", dblPart: "topicSubj", helpObj: "obj", likeObj: "obj", eatObj: "obj", thingTopic: "topicSubj", pastAfter: "past", letsSelf: "style", futureGet: "past", goGet: "past", beoryeoSeo: "reason", irreg: "past", vowelJoin: "past", nativeNum: "style", motAdj: "style", qTopic: "topicSubj", quote: "style", nikkaFeel: "reason", giveMe: "style", placeAt: "place", reoRyeogo: "reason", nde: "past", callTo: "obj", timeTake: "topicSubj", carryObj: "obj", byMeans: "place", withPerson: "obj", transObj: "obj", pastWord: "past", likeAdj: "style", expAdn: "past", pastAdn: "past", adjAdn: "past", lDrop: "past", ryeomyeon: "reason", becauseN: "obj", endPart: "obj", yeotda: "style", missPerson: "topicSubj", borrowOnce: "style", beAdj: "style", asSoonAs: "style", pastBecause: "reason", jiTime: "topicSubj", timeAt: "place", interestIn: "obj", adnNoun: "style", giveTo: "obj", untilPart: "topicSubj", askTo: "obj", thanCmp: "obj", sendTo: "obj", giveToN: "obj", wordsOf: "topicSubj", teachLearn: "style", pastBut: "past", futureIf: "past", thanksBecause: "reason", adjHada: "style", goSeo: "reason", sickState: "past", aboutE: "place", giveTake: "obj", answerTo: "obj", toPerson: "obj", ifFuture: "past", angryAt: "style", likeMind: "style", jiSince: "past", futureBecause: "past", notPastPlan: "past", haveSubj: "topicSubj", usedTo: "obj", agreeTo: "obj", sendWith: "obj", meetObj: "obj", helpSo: "topicSubj", mistakeIn: "place", promiseWith: "obj", honTo: "style", promiseDo: "style", lookUp: "obj", futureBut: "past", rainSeo: "style", photoFor: "style", meetSeo: "style", skillObj: "obj", funSubj: "topicSubj", toGive: "obj", doPart: "topicSubj", forExample: "style", anSpell: "style", iraseo: "style", pastOnce: "past", loseObj: "obj", giBecause: "style", midEnd: "style", jamaja: "style", lDropDa: "style", noObj: "topicSubj", thingObj: "obj", honSi: "style", adnPres: "style", mustBe: "style", giBefore: "style", futAdn: "past", adnNow: "past", langRo: "obj", geDoe: "style", becomeJi: "style", doorPass: "style", catchAct: "style", hearPass: "style", sitState: "style", sleepObj: "style", dblObj: "obj", feelSelf: "style", challengeE: "obj", hardMeet: "style" };
  var RULE_KIND = { noPart: "particle", cantDo: "ending", passVerb: "ending", poseSeo: "ending", goIng: "ending", adnPlan: "ending", goTo: "ending", gradu: "particle", negOrder: "ending", countOrder: "ending", verbEnd: "ending", advOrder: "ending", jiPast: "ending", butJoin: "ending", timeE: "particle", dictPart: "particle", selfSsi: "ending", thingSi: "ending", whenNoun: "particle", lendBorrow: "ending", thingE: "particle", geBoda: "ending", geMaryeon: "ending", likeHow: "ending", through: "particle", keonyeong: "particle", nightTime: "particle", partShape: "particle", myForm: "particle", wantSay: "ending", suShape: "ending", juda: "ending", advForm: "ending", haeNoun: "ending", negPair: "ending", mustHae: "ending", julAlda: "ending", beNoun: "ending", kkayo: "ending", verbPair: "ending", useTool: "particle", whoForm: "particle", adnShape: "ending", wantGo: "ending", whenShape: "ending", jiNot: "ending", malda: "ending", notNoun: "ending", anPlace: "ending", sinoUnit: "ending", counterFor: "ending", timeNoE: "particle", honVerb: "ending", honSelf: "ending", frObj: "particle", frMeet: "particle", frSubj: "particle", frTo: "particle", frWith: "particle", frAt: "particle", frPlace: "particle", frWhen: "particle", frBy: "particle", frFrom: "particle", stemMix: "ending", endPart: "particle", topic: "particle", subj: "particle", obj: "particle", place: "particle", tense: "ending", adj: "ending", reason: "ending", level: "ending", pronoun: "particle", spell: "ending", spellNida: "ending", dblPart: "particle", helpObj: "particle", likeObj: "particle", eatObj: "particle", feelGood: "ending", formFix: "ending", dictVerb: "ending", thingTopic: "particle", pastAfter: "ending", letsSelf: "ending", futureGet: "ending", goGet: "ending", beoryeoSeo: "ending", irreg: "ending", vowelJoin: "ending", nativeNum: "particle", motAdj: "particle", qTopic: "particle", quote: "ending", nikkaFeel: "ending", giveMe: "ending", placeAt: "particle", reoRyeogo: "ending", nde: "ending", callTo: "particle", timeTake: "particle", carryObj: "particle", byMeans: "particle", withPerson: "particle", transObj: "particle", pastWord: "ending", likeAdj: "ending", expAdn: "ending", pastAdn: "ending", adjAdn: "ending", lDrop: "ending", ryeomyeon: "ending", becauseN: "particle", yeotda: "ending", missPerson: "particle", borrowOnce: "ending", beAdj: "ending", asSoonAs: "ending", pastBecause: "ending", jiTime: "particle", timeAt: "particle", interestIn: "particle", adnNoun: "ending", giveTo: "particle", untilPart: "particle", askTo: "particle", thanCmp: "particle", sendTo: "particle", giveToN: "particle", wordsOf: "particle", teachLearn: "ending", pastBut: "ending", futureIf: "ending", thanksBecause: "ending", adjHada: "ending", goSeo: "ending", sickState: "ending", aboutE: "particle", giveTake: "particle", answerTo: "particle", toPerson: "particle", ifFuture: "ending", angryAt: "ending", likeMind: "ending", jiSince: "ending", futureBecause: "ending", notPastPlan: "ending", haveSubj: "particle", usedTo: "particle", agreeTo: "particle", sendWith: "particle", meetObj: "particle", helpSo: "particle", mistakeIn: "particle", promiseWith: "particle", honTo: "particle", promiseDo: "ending", lookUp: "particle", futureBut: "ending", rainSeo: "ending", photoFor: "ending", meetSeo: "ending", skillObj: "particle", funSubj: "particle", toGive: "particle", doPart: "particle", forExample: "ending", anSpell: "ending", iraseo: "ending", pastOnce: "ending", loseObj: "particle", giBecause: "ending", midEnd: "ending", jamaja: "ending", lDropDa: "ending", noObj: "particle", thingObj: "particle", honSi: "ending", adnPres: "ending", mustBe: "ending", giBefore: "ending", futAdn: "ending", adnNow: "ending", langRo: "particle", geDoe: "ending", becomeJi: "ending", doorPass: "ending", catchAct: "ending", hearPass: "ending", sitState: "ending", sleepObj: "ending", dblObj: "particle", feelSelf: "ending", challengeE: "particle", hardMeet: "ending" };
  function noteKinds(n) { return unique(n.issues.map(function (i) { return RULE_KIND[i.rule]; }).filter(Boolean)); }
  function noteTags(n) {
    var t = n.issues.map(function (i) { return RULE_TAG[i.rule]; });
    if (n.advice && n.advice.length) t.push("style");
    return unique(t);
  }

  function vMy(view, tab) {
    var S = s();
    var top = heroBlock(view, null, S.myTitle, user() ? user().email : null);
    if (!user()) {
      top.appendChild(h("p", "lead", S.myLogin));
      var b = btn("pri lg", S.login, function () { openDlg("login", function () { route(); }); });
      b.style.marginTop = "24px"; top.appendChild(b);
      return;
    }
    /* 2026-12-22 four menus: notes live inside History (Saved), credits / reports / settings inside Account. Old addresses still open. */
    if (tab === "notes") { historyFilter = "saved"; tab = "history"; }
    var sub = tab === "account" ? "credits" : tab;
    if (ACCOUNT_TABS.indexOf(sub) >= 0) tab = "account";
    var tabs = h("div", "my-tabs"); tabs.setAttribute("role", "tablist");
    [["history", S.tabHistory], ["native", S.tabNative], ["lessons", S.tabLessons], ["account", S.tabAccount]].forEach(function (x) {
      var a = link("tab", x[1], "#my-" + x[0]);
      a.setAttribute("role", "tab");
      a.setAttribute("aria-selected", x[0] === tab ? "true" : "false");
      if (x[0] === tab) a.classList.add("on");
      tabs.appendChild(a);
    });
    top.appendChild(tabs);
    /* 2026-12-11 support email in the user dashboard (payment-provider review asks for it). */
    var sup = h("p", "note my-support");
    sup.appendChild(document.createTextNode(S.mySupportPre));
    sup.appendChild(link(null, SUPPORT_EMAIL, "mailto:" + SUPPORT_EMAIL));
    sup.appendChild(document.createTextNode(S.mySupportPost));
    var sec = section(); view.appendChild(sec.el);
    if (tab === "native") myNative(sec.inner);
    else if (tab === "lessons") myLessons(sec.inner);
    else if (tab === "account") {
      sec.inner.appendChild(accountNav(sub));
      if (sub === "reports") myReports(sec.inner);
      else if (sub === "settings") mySettings(sec.inner);
      else myCredits(sec.inner);
      sec.inner.appendChild(sup); /* only under Account, below the content (2026-12-22) */
    }
    else { topMistakes(sec.inner); myHistory(sec.inner); }
  }
  var ACCOUNT_TABS = ["credits", "reports", "settings"];
  function accountNav(sub) {
    var S = s(), nav = h("div", "chips account-nav");
    [["credits", S.tabCredits], ["reports", S.tabReports], ["settings", S.tabSettings]].forEach(function (x) {
      var b = h("button", "tab", x[1]); b.type = "button";
      b.setAttribute("aria-pressed", x[0] === sub ? "true" : "false");
      b.onclick = function () { location.hash = "#my-" + x[0]; };
      nav.appendChild(b);
    });
    return nav;
  }

  /* ---------- My page: the learner's two most repeated mistakes (2026-12-22) ----------
     Built from the saved history, in this browser: every sentence is checked again without a tone and each correction is put
     into a confusion the learner can recognise (에 or 에서). Counted once per different sentence; tone changes and one-off
     spelling fixes are not counted, nor sentences where a native speaker gave another answer. */
  var PATTERN_OF = {
    frObj: "objSubj", frSubj: "objSubj", frMeet: "person", frTo: "person", frWith: "person", frPlace: "place",
    place: "place", placeTo: "place", placeAt: "place",
    likeObj: "objSubj", eatObj: "objSubj", adjSubj: "objSubj", transObj: "objSubj", missPerson: "objSubj", timeTake: "objSubj", carryObj: "objSubj",
    helpObj: "person", callTo: "person", withPerson: "person",
    feelGood: "like", likeAdj: "like",
    tense: "time", pastWord: "time", future: "time", futureGet: "time",
    reason: "because", nikkaFeel: "because", pastBecause: "because", thanksBecause: "because", pastBut: "time", askTo: "person", giveTake: "person", ifFuture: "time", futureBut: "time", rainSeo: "because", skillObj: "objSubj", funSubj: "objSubj", toGive: "person", loseObj: "objSubj", noObj: "objSubj", thingObj: "objSubj", giBecause: "because", notPastPlan: "time", futureBecause: "time", haveSubj: "objSubj", meetObj: "person", sendWith: "person", mistakeIn: "place",
    irreg: "change", vowelJoin: "change", lDrop: "change", spell: "change", pastSeo: "change",
    dictVerb: "finish", formFix: "finish", spellNida: "finish",
    adj: "nde", nde: "nde", quote: "quote", nativeNum: "number", motAdj: "motAn"
  };
  var PATTERN_KO = { place: ["에", "에서"], objSubj: ["이/가", "을/를"], person: ["에게", "을/를"], like: ["좋다", "좋아하다"], time: ["-아요", "-았어요"],
    because: ["-아서", "-(으)니까"], quote: ["-다고", "-라고"], motAn: ["안", "못"], dwae: ["되", "돼"] };
  var SHAPE_PAIRS = { "을를": 1, "를을": 1, "은는": 1, "는은": 1, "이가": 1, "가이": 1 };
  function patternOf(it) {
    var w = String(it.wrong || ""), r = String(it.right || "");
    if (it.rule === "obj" || it.rule === "topic" || it.rule === "subj") {
      return w.length > 1 && w.slice(0, -1) === r.slice(0, -1) && SHAPE_PAIRS[w.slice(-1) + r.slice(-1)] ? "batchim" : null;
    }
    if (it.rule === "spellWord") return /[돼됐]/.test(r) && /[되됬]/.test(w) ? "dwae" : null;
    return PATTERN_OF[it.rule] || null;
  }
  /* the corrected sentence cut around the corrected word, or null when the word can't be found as a whole word */
  function cutAround(full, word) {
    var from = 0, i;
    while ((i = full.indexOf(word, from)) >= 0) {
      if ((i === 0 || /[\s"'“‘(]/.test(full[i - 1])) && !/[가-힣]/.test(full[i + word.length] || "")) return [full.slice(0, i), full.slice(i + word.length)];
      from = i + 1;
    }
    return null;
  }
  function findMistakes() {
    var seen = {}, by = {}, total = 0, sentences = 0, nrm = JE.sheet ? JE.sheet.normText : normSentence;
    (ST.get().history || []).slice().sort(function (a, b) { return new Date(b.at) - new Date(a.at); }).forEach(function (i) {
      if (!(i.kind === "check" || (i.kind === "voice" && i.mode !== "tutor")) || !i.text) return;
      var key = nrm(i.text); if (seen[key]) return; seen[key] = 1; sentences++;
      var a = analyzer.analyze(i.text, { preset: null, text: "" });
      if (!a.issues.length) return;
      var t = teacherAnswer(i.text, { preset: i.preset || null, text: i.custom || "" }) || teacherAnswer(i.text, { preset: null, text: "" });
      if (t && t.answer && nrm(t.answer) !== nrm(a.correctedText) && nrm(t.answer) !== nrm(i.corrected || "")) return;
      var here = {};
      a.issues.forEach(function (it) {
        if (isStyle(it)) return;
        total++;
        var p = patternOf(it); if (!p || here[p]) return; here[p] = 1;
        (by[p] = by[p] || []).push({ at: i.at, text: i.text, full: a.correctedText, wrong: it.wrong, right: it.right });
      });
    });
    var top = Object.keys(by).filter(function (p) { return by[p].length > 1; }).map(function (p) { return { id: p, hits: by[p] }; })
      .sort(function (a, b) { return b.hits.length - a.hits.length || new Date(b.hits[0].at) - new Date(a.hits[0].at); }).slice(0, 2);
    return { top: top, total: total, sentences: sentences };
  }
  function topMistakes(w) {
    var S = s(), f = findMistakes(), box = h("div", "mistakes");
    w.appendChild(box);
    if (!f.top.length) {
      box.className += " none";
      box.appendChild(h("h2", null, S.mkTitle)); box.appendChild(h("p", null, S.mkEmpty));
      box.appendChild(link("btn pri", S.mkGoCheck, "#check"));
      return;
    }
    box.appendChild(h("h2", null, f.top.length > 1 ? S.mkTitle : S.mkTitleOne));
    box.appendChild(h("p", "note", S.mkFrom(f.sentences)));
    var grid = h("div", "mk-grid"); box.appendChild(grid);
    f.top.forEach(function (m, n) { grid.appendChild(mistakeCard(m, n, f.sentences)); });
    if (f.top.length < 2) { var nx = h("div", "mk-card mk-next"); nx.appendChild(h("p", null, S.mkNext)); nx.appendChild(link("btn", S.mkGoCheck, "#check")); grid.appendChild(nx); }
    var ln = lessonNote(S.lnMistakes); if (ln) box.appendChild(ln);
  }
  /* the big heading: the two particles the learner mixes most (은/는, 이/가 or 을/를), or their own word for verb-shape mistakes */
  function pairFor(m) {
    if (m.id === "batchim") {
      var c = {}, best = null;
      m.hits.forEach(function (x) { var k = [x.wrong.slice(-1), x.right.slice(-1)].sort(function (a, b) { return "은이을".indexOf(b) - "은이을".indexOf(a); }).join(","); c[k] = (c[k] || 0) + 1; if (!best || c[k] > c[best]) best = k; });
      return best.split(",");
    }
    if (/^(change|finish|nde|number)$/.test(m.id)) return [m.hits[0].wrong, m.hits[0].right];
    return PATTERN_KO[m.id];
  }
  function mistakeCard(m, n, sentences) {
    var S = s(), T = S.mkPatterns[m.id], c = h("article", "mk-card" + (n ? "" : " first")), hits = m.hits;
    var top = h("div", "mk-top"); top.appendChild(h("span", "mk-rank", String(n + 1))); top.appendChild(h("span", null, S.mkCount(hits.length))); c.appendChild(top);
    var big = ko(h("p", "mk-big")), pair = pairFor(m);
    big.appendChild(h("span", null, pair[0])); big.appendChild(h("span", "vs", "vs")); big.appendChild(h("span", null, pair[1])); c.appendChild(big);
    var bar = h("div", "mk-bar"), fill = h("i"); fill.style.width = Math.max(4, Math.round(100 * hits.length / Math.max(1, sentences))) + "%"; bar.setAttribute("aria-hidden", "true"); bar.appendChild(fill); c.appendChild(bar);
    c.appendChild(h("p", "mk-tip", T));

    var quiz = h("div", "mk-quiz"); c.appendChild(quiz);
    /* the learner's own sentences become the questions, the most recent first */
    var qs = hits.map(function (x) { var cut = cutAround(x.full, x.right); return cut && { x: x, cut: cut }; }).filter(Boolean), at = 0;
    function draw(focus) {
      quiz.textContent = "";
      var q = qs[at % qs.length], x = q.x;
      var head = h("div", "mk-qhead"); head.appendChild(h("span", null, S.mkQuiz)); if (qs.length > 1) head.appendChild(h("span", null, (at % qs.length + 1) + " / " + qs.length)); quiz.appendChild(head);
      var line = ko(h("p", "sentence")), gap = h("span", "mk-gap", "\u00a0?\u00a0");
      line.appendChild(document.createTextNode(q.cut[0])); line.appendChild(gap); line.appendChild(document.createTextNode(q.cut[1])); quiz.appendChild(line);
      var opts = h("div", "row mk-opts"), out = h("div", "mk-out"); out.setAttribute("aria-live", "polite");
      var pick = [x.wrong, x.right]; if ((x.text.length + at) % 2) pick.reverse();
      pick.forEach(function (word) {
        var b = ko(btn("mk-opt", word, function () {
          Array.prototype.forEach.call(opts.children, function (y) { y.disabled = true; if (y.textContent === x.right) y.classList.add("yes"); });
          if (word !== x.right) b.classList.add("no");
          gap.textContent = x.right; gap.classList.add("done");
          out.appendChild(h("p", "mk-res", word === x.right ? S.mkRight : S.mkWrong));
          var was = h("p", "mk-was"); was.appendChild(h("span", null, S.mkYouWrote + " ")); was.appendChild(ko(h("span", null, x.text))); out.appendChild(was);
          if (qs.length > 1) { var nx = btn("mk-more", S.mkMore, function () { at++; draw(true); }); out.appendChild(nx); nx.focus({ preventScroll: true }); }
        }));
        opts.appendChild(b);
      });
      quiz.appendChild(opts); quiz.appendChild(out);
      if (focus) opts.firstChild.focus({ preventScroll: true });
    }
    if (qs.length) draw(); else quiz.remove();
    return c;
  }

  /* My page › Reports (2026-12-15 owner test): reports sent from Report a problem, More › Report and refund requests,
     with the operator's note once the sheet row is answered. */
  function myReports(w) {
    var S = s();
    w.appendChild(h("p", "lead flush", S.rpLead));
    var list = h("div", "hist"); list.style.marginTop = "24px"; w.appendChild(list);
    function draw() {
      list.textContent = "";
      var rs = ST.myReports();
      if (!rs.length) { list.appendChild(h("p", "empty", S.rpEmpty)); return; }
      rs.forEach(function (r) {
        var c = h("article", "card native-item" + (r.done ? " done" : ""));
        var top = h("div", "row between"), tags = h("div", "row");
        tags.appendChild(h("span", "tag " + (r.done ? "ok" : "warn"), r.done ? S.rpDone : S.rpWaiting));
        tags.appendChild(h("span", "tag n", S.rpKind[r.kind] || S.rpKind.site));
        top.appendChild(tags); top.appendChild(h("span", "when", fmtDate(r.at)));
        c.appendChild(top);
        if (r.text) { var t = h("p", r.kind === "check" ? "sentence" : "q-text", r.text); if (r.kind === "check") ko(t); c.appendChild(t); }
        if (r.done) { c.appendChild(h("div", "h", S.rpReply)); c.appendChild(h("p", "q-text", r.note || S.ntReportDone)); }
        list.appendChild(c);
      });
    }
    draw();
    var ids = ST.myReports().map(function (r) { return r.id; });
    if (ids.length && JE.sheet && JE.sheet.fetchReports) JE.sheet.fetchReports(ids).then(function (rs) {
      var changed = false;
      rs.forEach(function (r) { if (r.status === "done") { ST.reportDone(r.id, r.note || ""); changed = true; } });
      if (changed && document.body.contains(list)) draw();
    });
  }

  /* My page › Lessons (2026-12-15): bookings the cal-webhook function saved for this login email.
     Change time / cancel go to Cal.com's own pages for that booking; inside LESSON_CANCEL_H hours they are hidden. */
  function myLessons(w) {
    var S = s();
    var top = h("div", "row ml-top");
    top.appendChild(h("p", "lead flush", S.mlLead));
    top.appendChild(link("btn pri", S.mlBook, "#lessons"));
    w.appendChild(top);
    var box = h("div", "ml-list"); box.appendChild(h("p", "note", S.mlLoading)); w.appendChild(box);
    var here = Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Seoul";
    var loc = lang === "ja" ? "ja-JP" : lang === "zh" ? "zh-CN" : lang === "zh-Hant" ? "zh-TW" : "en-US";
    function when(d, tz, withTz) {
      var o = { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: tz };
      if (withTz) o.timeZoneName = "short";
      return d.toLocaleString(loc, o);
    }
    if (!AUTH || !AUTH.lessons) { box.textContent = ""; box.appendChild(h("p", "note", S.mlError)); return; }
    AUTH.lessons().then(function (r) {
      box.textContent = "";
      if (!r || !r.ok) { box.appendChild(h("p", "note", S.mlError)); return; }
      var now = Date.now(), up = [], past = [], gone = [];
      r.rows.forEach(function (x) {
        var end = new Date(x.end_at || x.start_at).getTime();
        if (x.status === "cancelled" || x.status === "rescheduled") gone.push(x);
        else if (end < now) past.push(x);
        else up.push(x);
      });
      var t = function (x) { return new Date(x.start_at).getTime(); };
      up.sort(function (a, b) { return t(a) - t(b); }); past.sort(function (a, b) { return t(b) - t(a); }); gone.sort(function (a, b) { return t(b) - t(a); }); /* soonest first, then newest */
      if (!r.rows.length) {
        box.appendChild(h("p", "empty", S.mlEmpty));
        box.appendChild(h("p", "note", S.mlEmptyHint));
        return;
      }
      [[S.mlUpcoming, up, "up"], [S.mlPast, past, "past"], [S.mlCancelled, gone, "gone"]].forEach(function (grp) {
        if (!grp[1].length) return;
        box.appendChild(h("h3", "ml-h", grp[0]));
        grp[1].forEach(function (x) { box.appendChild(lessonCard(x, grp[2])); });
      });
      if (!up.length) box.appendChild(h("p", "note", S.mlEmptyHint));
    });
    function lessonCard(x, grp) {
      var start = new Date(x.start_at), c = h("div", "card ml-card ml-" + grp);
      var st = grp === "past" ? "done" : x.status;
      var head = h("div", "ml-head");
      head.appendChild(h("strong", null, S.mlMin(x.minutes || (x.event_slug === "lesson-50" ? 50 : 30))));
      head.appendChild(h("span", "tag " + (st === "booked" ? "ok" : st === "awaiting_payment" ? "warn" : "n"), (S.mlStatus && S.mlStatus[st]) || st));
      c.appendChild(head);
      c.appendChild(h("p", "ml-when", when(start, here, true)));
      if (here !== "Asia/Seoul") c.appendChild(h("p", "note", S.mlKst(when(start, "Asia/Seoul"))));
      if (grp === "gone" && x.status === "cancelled" && x.paid) {
        /* 2026-12-15: PayPal refund result from cal-webhook */
        var rk = x.refund_status === "refunded" ? "refunded" : x.refund_status === "bank_done" ? "bankDone" : x.refund_status === "none_late" ? "late" : x.refund_status === "bank" ? "bank" : x.refund_status ? "pending" : null;
        if (rk) c.appendChild(h("p", "note" + (rk === "refunded" || rk === "bankDone" ? " ok" : ""), S.mlRefund[rk]));
      }
      if (grp !== "up") return c;
      var acts = h("div", "row ml-acts");
      var hoursLeft = (start.getTime() - Date.now()) / 36e5;
      if (x.status === "awaiting_payment") {
        c.appendChild(h("p", "note warn", S.mlPayHint));
        var pay = link("btn pri", S.mlOpenBooking, "https://cal.com/booking/" + encodeURIComponent(x.uid)); pay.target = "_blank"; pay.rel = "noopener"; acts.appendChild(pay);
        c.appendChild(acts); return c; /* not paid yet: nothing to change or refund */
      } else if (x.meet_url && /^https:\/\//.test(x.meet_url)) {
        var j = link("btn pri", S.mlJoin, x.meet_url); j.target = "_blank"; j.rel = "noopener"; acts.appendChild(j);
      } else c.appendChild(h("p", "note", S.mlJoinSoon));
      if (hoursLeft >= LESSON_CANCEL_H) {
        var rs = link("btn", S.mlReschedule, "https://cal.com/reschedule/" + encodeURIComponent(x.uid)); rs.target = "_blank"; rs.rel = "noopener";
        var cn = link("btn", S.mlCancel, "https://cal.com/booking/" + encodeURIComponent(x.uid) + "?cancel=true"); cn.target = "_blank"; cn.rel = "noopener";
        acts.appendChild(rs); acts.appendChild(cn);
        c.appendChild(acts);
        c.appendChild(h("p", "note", S.mlCancelRule(LESSON_CANCEL_H)));
      } else {
        c.appendChild(acts);
        var tl = h("p", "note");
        tl.appendChild(document.createTextNode(S.mlTooLate(LESSON_CANCEL_H) + " "));
        tl.appendChild(link(null, SUPPORT_EMAIL, "mailto:" + SUPPORT_EMAIL + "?subject=" + encodeURIComponent("Lesson " + x.uid)));
        c.appendChild(tl);
      }
      return c;
    }
  }

  /* Native feedback (2026-11-27): only the native voice feedback requests and the teacher's replies.
     Replies come from the request sheet (Status "Done" + a Drive link), fetched for this browser's own ids. */
  /* 2026-12-22: my sentence → the site's answer → the native speaker's answer, side by side (stacked on a phone).
     The site's answer is worked out again with today's rules. Green in step 2 = what the site changed;
     green in step 3 = what differs from the site's answer. */
  function compareEl(text, preset, fixed, fillYou, fillNative) {
    var S = s(), nrm = JE.sheet ? JE.sheet.normText : normSentence, box = h("div", "cmp");
    var a = analyzer.analyze(text, { preset: preset || null, text: "", noAsk: true }), site = a.correctedText;
    function step(n, title, cls) {
      var el = h("div", "cmp-step" + (cls ? " " + cls : "")), hd = h("div", "cmp-h");
      hd.appendChild(h("span", "cmp-n", String(n))); hd.appendChild(h("span", null, title)); el.appendChild(hd); box.appendChild(el); return el;
    }
    var you = step(1, S.cmpYou);
    you.appendChild(sentenceEl([[{ t: normSentence(text) }]]));
    if (preset && presetLabel(preset)) you.appendChild(h("span", "tag n", presetLabel(preset)));
    if (fillYou) fillYou(you);
    var st = step(2, S.cmpSite);
    st.appendChild(sentenceEl(a.issues.length ? wordDiff(text, site, "ok") : [[{ t: normSentence(text) }]]));
    if (a.issues.length) {
      var ch = h("div", "row cmp-changes");
      a.issues.forEach(function (i) { var t = ko(h("span", "change")); t.appendChild(h("s", null, i.wrong)); t.appendChild(document.createTextNode(" → ")); t.appendChild(h("b", null, i.right)); ch.appendChild(t); });
      st.appendChild(ch);
    } else st.appendChild(h("p", "note", S.statusNoIssues));
    var nat = step(3, S.cmpNative, "native");
    if (fixed) {
      var same = nrm(fixed) === nrm(site), right = nrm(fixed) === nrm(text);
      nat.appendChild(sentenceEl(same ? [[{ t: normSentence(fixed) }]] : wordDiff(site, fixed, "ok")));
      nat.appendChild(h("span", "tag " + (right || same ? "ok" : "coral"), right ? S.cmpRight : same ? S.cmpSame : S.cmpDiff));
    }
    if (fillNative) fillNative(nat);
    return box;
  }
  /* 2026-12-22 (owner): two lists, sentence questions and voice feedback. Until the learner picks one, the list with a new
     reply opens, else the one with the latest request. nativeWant: the request a bell notification points to. */
  var nativeWant = null, refreshNative = null;
  function nativeKind(q) { return q.kind === "custom" ? "custom" : "voice"; }
  /* 2026-12-29 (owner): third list, "✅ Native corrected": sentences the learner only checked, where the teacher's answer in the
     sheet (free review) differs from the site's, or (2026-12-30) agrees but has a note. "New" = not shown yet in this browser. */
  var NC_SEEN = "nk_nc_seen_v1";
  function ncStore(k) { try { return JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch (e) { return {}; } }
  function ncAdd(k, list) {
    var m = ncStore(k), all; list.forEach(function (x) { m[ncKey(x)] = 1; });
    all = Object.keys(m); if (all.length > 1500) all.slice(0, all.length - 1500).forEach(function (y) { delete m[y]; });
    try { localStorage.setItem(k, JSON.stringify(m)); } catch (e) { /* storage off */ }
  }
  function ncKey(x) { return [user() ? user().email : "", normSentence(x.text), x.preset || "", x.t.answer].concat(x.t.note ? [x.t.note] : []).join("|"); }
  function correctedList() {
    var nrm = JE.sheet ? JE.sheet.normText : normSentence, had = {}, out = [], seen = ncStore(NC_SEEN);
    (ST.get().history || []).forEach(function (e) {
      if (e.kind !== "check" || !e.text) return;
      var k = nrm(e.text) + "|" + (e.preset || "");
      if (had[k]) return; had[k] = 1;
      var t = teacherAnswer(e.text, { preset: e.preset || null, text: e.custom || "" });
      if (!t || !t.answer) return;
      var agrees = nrm(t.answer) === nrm(analyzer.analyze(e.text, { preset: e.preset || null, text: "", noAsk: true }).correctedText);
      if (agrees && !t.note) return;
      var x = { id: e.id, text: e.text, preset: e.preset, at: e.at, t: t, noteOnly: agrees };
      /* e.tnote = the note shown at the check (older entries have none: then only a different answer proves it was shown) */
      var noteShown = !t.note || (e.tnote === undefined ? !agrees : e.tnote === t.note);
      x.fresh = !seen[ncKey(x)] && !(nrm(e.corrected || "") === nrm(t.answer) && noteShown);
      out.push(x);
    });
    return out;
  }
  function markCorrectedSeen(list) {
    if (!list.some(function (x) { return x.fresh; })) return;
    ncAdd(NC_SEEN, list);
    ST.notifList().forEach(function (n) { if (n.kind === "fixed" && !n.read) ST.markNotifRead(n.id); }); /* seen here: the bell needn't ring */
  }
  /* 2027-01-02 (owner): one quiet line that leads to the 1:1 lessons, where a learner has just been helped. Once per
     screen; not for learners who said they live where lessons are closed. The guide pages have the same box
     (LESSON in tools/build-grammar-pages.py). */
  function lessonNote(text) {
    var home = ""; try { home = localStorage.getItem(HOME_KEY) || ""; } catch (e) {}
    if (home && LESSON_CLOSED.indexOf(home) >= 0) return null;
    var S = s(), box = h("div", "lesson-note"), pic = h("img"), t = h("div", "ln-text");
    pic.src = "img/tutor.jpg"; pic.alt = ""; pic.width = pic.height = 52; pic.loading = "lazy";
    t.appendChild(h("p", "ln-t", text)); t.appendChild(h("p", "note", S.lnSub(LESSONS[0].price)));
    box.appendChild(pic); box.appendChild(t); box.appendChild(link("btn", S.lnBtn, "#lessons"));
    return box;
  }
  function myNative(w) {
    var S = s(), picked = null, limit = HIST_PAGE, showNew = {}; /* showNew: "New" stays on the cards until the page is left */
    var lead = h("p", "lead flush", S.nativeLead); w.appendChild(lead);
    var tabs = h("div", "chips"); tabs.style.marginTop = "24px"; w.appendChild(tabs);
    var list = h("div", "hist native-list"); list.style.marginTop = "24px"; w.appendChild(list);
    var status = h("p", "note"); w.insertBefore(status, list);
    if (nativeWant === "fixed") picked = "fixed";
    var want = (ST.get().requests || []).filter(function (q) { return q.id === nativeWant; })[0]; nativeWant = null;
    if (want) picked = nativeKind(want);
    function current() {
      var all = ST.get().requests || [], q = all.filter(isNew)[0] || all.slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); })[0];
      return picked || (q ? nativeKind(q) : correctedList().length ? "fixed" : "custom");
    }
    function isNew(q) { return q.status === "done" && q.seen === false; }
    function draw() {
      list.textContent = ""; tabs.textContent = "";
      var all = ST.get().requests || [], kind = current();
      [["custom", S.nativeTabText], ["voice", S.nativeTabVoice]].forEach(function (x) {
        var mine = all.filter(function (q) { return nativeKind(q) === x[0]; });
        var b = h("button", "tab", x[1] + " · " + mine.length); b.type = "button";
        b.setAttribute("aria-pressed", x[0] === kind ? "true" : "false");
        if (x[0] !== kind && mine.some(isNew)) b.appendChild(h("span", "tag coral tab-new", S.nativeNew));
        b.onclick = function () { picked = x[0]; draw(); ST.markRepliesSeen(picked); var on = tabs.querySelector('[aria-pressed="true"]'); if (on) on.focus({ preventScroll: true }); };
        tabs.appendChild(b);
      });
      var fixedOnes = correctedList(), fb = h("button", "tab", "✅ " + S.nativeTabFixed + " · " + fixedOnes.length); fb.type = "button";
      fb.setAttribute("aria-pressed", kind === "fixed" ? "true" : "false");
      if (kind !== "fixed" && fixedOnes.some(function (x) { return x.fresh; })) fb.appendChild(h("span", "tag coral tab-new", S.nativeNew));
      fb.onclick = function () { picked = "fixed"; draw(); var on = tabs.querySelector('[aria-pressed="true"]'); if (on) on.focus({ preventScroll: true }); };
      tabs.appendChild(fb);
      lead.textContent = kind === "fixed" ? S.nativeLeadFixed : S.nativeLead;
      if (kind === "fixed") {
        if (!fixedOnes.length) { list.appendChild(h("p", "empty", S.nativeEmptyFixed)); return; }
        fixedOnes.slice(0, limit).forEach(function (x) {
          var c = h("article", "card native-item done"), top = h("div", "row between"), tags = h("div", "row");
          tags.appendChild(h("span", "tag ok", S.nativeFixedTag));
          if (x.fresh) showNew[ncKey(x)] = 1;
          if (showNew[ncKey(x)]) tags.appendChild(h("span", "tag coral", S.nativeNew));
          top.appendChild(tags); top.appendChild(h("span", "when", S.nativeCheckedOn(fmtDate(x.at)))); c.appendChild(top);
          c.appendChild(compareEl(x.text, x.preset, x.t.answer, null, function (nat) { if (x.t.note) nat.appendChild(h("p", "cmp-memo", x.t.note)); }));
          list.appendChild(c);
          if (x === fixedOnes[0]) { var fn = lessonNote(S.lnNative); if (fn) c.appendChild(fn); }
        });
        if (fixedOnes.length > limit) { var mr = h("div", "row hist-more"); mr.appendChild(btn("", S.showMore(Math.min(HIST_PAGE, fixedOnes.length - limit)), function () { limit += HIST_PAGE; draw(); })); list.appendChild(mr); }
        markCorrectedSeen(fixedOnes);
        return;
      }
      var reqs = all.filter(function (q) { return nativeKind(q) === kind; });
      if (!reqs.length) {
        list.appendChild(h("p", "empty", kind === "custom" ? S.nativeEmptyText : S.nativeEmptyVoice));
        list.appendChild(link("btn pri", kind === "custom" ? S.nativeGoCheck : S.nativeGoVoice, kind === "custom" ? "#check" : "#voice"));
        return;
      }
      var answered = reqs.filter(function (q) { return q.status === "done" && q.reply; })[0]; /* the first answered card shown */
      reqs.forEach(function (q) {
        var c = h("article", "card native-item" + (q.status === "done" ? " done" : ""));
        var top = h("div", "row between");
        var tags = h("div", "row");
        var isQ = q.kind === "custom";
        var back = refundState(q) === "done" && q.status !== "done"; /* credits already returned: not "waiting" any more */
        if (!back) tags.appendChild(h("span", "tag " + (q.status === "done" ? "ok" : "warn"), q.status === "done" ? (isQ ? S.customAnswered : S.nativeDone) : S.reqWaiting));
        if (q.status === "done" && q.seen === false) tags.appendChild(h("span", "tag coral", S.nativeNew));
        top.appendChild(tags); top.appendChild(h("span", "when", fmtDate(q.at)));
        c.appendChild(top);
        if (isQ && q.ask) { c.appendChild(h("div", "h", S.customYourQ)); c.appendChild(h("p", "q-text", q.ask)); }
        else if (q.ask) c.appendChild(h("p", "note", S.nativeNoteLbl + ": " + q.ask));
        c.appendChild(compareEl(q.text, q.preset, q.status === "done" && q.reply ? q.reply.fixed : null, function (you) {
          if (isQ) return;
          /* not in this browser (another device) → the copy the request sheet keeps (2026-12-14) */
          var mine = h("div", "row play-row"); mine.appendChild(playBtn(S.playMine, function (b) { playStored(q.id, b, function () { return JE.sheet.fetchMyAudio(q.id); }, S.recordingGone); })); you.appendChild(mine);
        }, function (nat) {
          if (q.status === "done" && q.reply) {
            if (q.reply.audio) {
              /* The reply audio comes from the request sheet (not Drive's embedded player, which
                 other sites and Safari cannot load) and is kept in this browser after the first play. */
              var rr = h("div", "row play-row");
              rr.appendChild(playBtn(S.playNative, function (b) { playStored("reply-" + q.id, b, function () { return JE.sheet.fetchReplyAudio(q.id); }); }, "native"));
              rr.appendChild(h("span", "tag n native-src", S.nativeVoiceBadge));
              nat.appendChild(rr);
            }
            if (q.reply.comment) nat.appendChild(h("p", "cmp-memo", q.reply.comment));
            return;
          }
          nat.classList.add("empty");
          if (!back) nat.appendChild(h("p", "note", isQ ? S.customWaitingNote : S.nativeWaitingNote));
          /* no answer in 72 hours → credits come back by themselves (2026-12-22) */
          var rs = refundState(q);
          if (rs === "wait") nat.appendChild(h("p", "note", S.rfAuto(reqCost(q))));
          else if (rs === "done") nat.appendChild(h("span", "tag ok", "✓ " + S.rfReturned(reqCost(q))));
        }));
        list.appendChild(c);
        if (q === answered) { var ln = lessonNote(S.lnNative); if (ln) c.appendChild(ln); }
      });
    }
    draw();
    refreshNative = function () { if (document.body.contains(list)) draw(); }; /* a newer list of the teacher's answers arrived */
    /* Pick up requests sent from another device, then ask the request sheet for replies and redraw;
       new replies get a "New" tag once. */
    status.textContent = S.nativeChecking;
    var mine = JE.auth && JE.auth.myRequests ? JE.auth.myRequests() : Promise.resolve(null);
    mine.then(function (rows) {
      if (rows && ST.mergeRequests(rows) && document.body.contains(list)) draw();
      notifyCreditsBack();
      var ids = (ST.get().requests || []).filter(function (q) { return q.status !== "done" || !q.reply; }).map(function (q) { return q.id; });
      if (!ids.length || !JE.sheet || !JE.sheet.fetchReplies) { status.textContent = ""; ST.markRepliesSeen(current()); return; }
      JE.sheet.fetchReplies(ids).then(function (rs) {
        var fresh = ST.applyReplies(rs);
        status.textContent = fresh ? S.nativeGotNew(fresh) : "";
        if (!document.body.contains(list)) return;
        var k = picked = current(); draw();
        ST.markRepliesSeen(k);
      });
    });
  }

  /* History: every Check and Voice Feedback the user ran, split by category. */
  var historyFilter = "all";
  var HIST_PAGE = 20;
  function myHistory(w) {
    var S = s(), items = (ST.get().history || []).filter(function (i) { return i.kind !== "report"; });
    var lead = h("p", "lead flush"); w.appendChild(lead);
    var chips = h("div", "chips"); chips.style.marginTop = "24px";
    var list = h("div", "hist"); list.style.marginTop = "24px";
    var more = h("div", "row hist-more"), limit = HIST_PAGE;
    w.appendChild(chips); w.appendChild(list); w.appendChild(more);
    /* 20 cards at a time (2026-12-23): 500 cards made a very long, slow page */
    function page(all, card) { all.slice(0, limit).forEach(function (x) { list.appendChild(card(x)); }); moreBtn(all, card); }
    function moreBtn(all, card) {
      more.textContent = "";
      if (all.length <= limit) return;
      more.appendChild(btn("", S.showMore(Math.min(HIST_PAGE, all.length - limit)), function () {
        var from = limit; limit += HIST_PAGE;
        all.slice(from, limit).forEach(function (x) { list.appendChild(card(x)); });
        moreBtn(all, card);
        var first = list.children[from]; if (first) { first.tabIndex = -1; first.focus({ preventScroll: true }); }
      }));
    }
    function draw() {
      var notes = ST.get().notes || [], saved = historyFilter === "saved";
      chips.textContent = ""; list.textContent = ""; more.textContent = "";
      [["all", S.histAll], ["check", S.histCheck], ["voice", S.histVoice], ["saved", S.histSaved]].forEach(function (x) {
        var n = x[0] === "saved" ? notes.length : x[0] === "all" ? items.length : items.filter(function (i) { return i.kind === x[0]; }).length;
        var b = h("button", "tab", x[1] + " · " + n); b.type = "button";
        b.setAttribute("aria-pressed", x[0] === historyFilter ? "true" : "false");
        b.onclick = function () { historyFilter = x[0]; limit = HIST_PAGE; draw(); };
        chips.appendChild(b);
      });
      lead.textContent = saved ? S.notesLead : S.historyLead;
      list.className = saved ? "notes" : "hist";
      if (saved) {
        if (!notes.length) { list.appendChild(h("p", "empty", S.notesEmptySaved)); return; }
        page(notes, function (n) { return noteCard(n, draw); });
        return;
      }
      var shown = items.filter(function (i) { return historyFilter === "all" || i.kind === historyFilter; });
      if (!shown.length) { list.appendChild(h("p", "empty", items.length ? S.histEmptyFilter : S.histEmpty)); return; }
      page(shown, function (i) {
        return historyCard(i, function () {
          if (!window.confirm(S.histRemoveAsk)) return;
          ST.removeHistory(i.id).then(function (ok) {
            if (!ok) { toast(S.histRemoveFail); return; }
            if (i.kind === "voice" && i.mode !== "tutor" && JE.audio && JE.audio.remove) JE.audio.remove(i.audioKey || i.id);
            items = items.filter(function (x) { return x.id !== i.id; });
            draw(); toast(S.histRemoved);
          });
        });
      });
    }
    draw();
  }
  /* History card: highlighter on the changed parts + grammar-card blocks (replaces "Check again"). */
  var FORM_CHIP = { formal: "-ㅂ니다", polite: "-아요/어요", casual: "-아/어", plain: "-다" };
  function hlSentence(groups, want) {
    var p = ko(h("p", "sentence"));
    groups.forEach(function (g) {
      g.forEach(function (seg) {
        if (!seg.t) return;
        if (seg.c === want) p.appendChild(h("mark", "hl", seg.t));
        else p.appendChild(document.createTextNode(seg.t));
      });
    });
    return p;
  }
  function grammarBlocks(issues) {
    var S = s(), wrap = h("div", "gblocks"), seen = {};
    issues.forEach(function (it) {
      var card = issueCard(it), label, key;
      if (card) { key = "c:" + card.id; label = card.title.replace(/\s+/g, ""); }
      else if (it.rule === "level" && FORM_CHIP[it.to]) { key = "l:" + it.to; label = FORM_CHIP[it.to]; }
      else if (it.rule === "spell") { key = "spell"; label = "-았/었-"; }
      else if (it.rule === "spellNida") { key = "spellNida"; label = "-ㅂ니다/-습니다"; }
      else if (it.rule === "spellWord") { key = "spellWord"; label = "맞춤법"; }
      else if (it.rule === "learned") { key = "learned"; label = "원어민 수정"; }
      else if (it.rule === "feelGood") { key = "feelGood"; label = "좋다/좋아하다"; }
      else if (it.rule === "formFix") { key = "formFix"; label = "-ㄴ다/-습니다"; }
      else if (it.rule === "dictVerb") { key = "dictVerb"; label = "-ㄴ다/-는다"; }
      else if (it.rule === "pastAfter") { key = "pastAfter"; label = "-(으)ㄴ 후에"; }
      else if (it.rule === "letsSelf") { key = "letsSelf"; label = "-ㅂ니다/-ㅂ시다"; }
      else if (it.rule === "futureGet" || it.rule === "future") { key = "future"; label = "-(으)ㄹ 거예요"; }
      else if (it.rule === "goGet") { key = "goGet"; label = "가다/-어지다"; }
      else if (it.rule === "beoryeoSeo") { key = "beoryeoSeo"; label = "-아/어 버리다"; }
      else if (it.rule === "irreg" || it.rule === "vowelJoin") { key = "irreg"; label = "불규칙 활용"; }
      else if (it.rule === "nativeNum") { key = "nativeNum"; label = "한 개/두 명"; }
      else if (it.rule === "motAdj") { key = "motAdj"; label = "안/못"; }
      else if (it.rule === "quote") { key = "quote"; label = "-다고/-냐고/-자고"; }
      else if (it.rule === "giveMe") { key = "giveMe"; label = "주다/드리다"; }
      else if (it.rule === "reoRyeogo") { key = "reoRyeogo"; label = "-(으)러/-(으)려고"; }
      else if (it.rule === "nde") { key = "nde"; label = "-는데"; }
      else if (it.rule === "callTo") { key = "callTo"; label = "에게/한테"; }
      else if (it.rule === "pastWord") { key = "pastWord"; label = "-았/었-"; }
      else if (it.rule === "likeAdj") { key = "likeAdj"; label = "좋다/좋아하다"; }
      else if (it.rule === "borrowOnce" || it.rule === "lendBorrow") { key = "borrowOnce"; label = "빌리다/빌려주다"; }
      else if (it.rule === "beAdj") { key = "beAdj"; label = "재미있다"; }
      else if (it.rule === "asSoonAs") { key = "asSoonAs"; label = "-자마자"; }
      else if (it.rule === "jiTime") { key = "jiTime"; label = "-(으)ㄴ 지"; }
      else if (it.rule === "timeAt") { key = "timeAt"; label = "에/부터"; }
      else if (it.rule === "interestIn") { key = "interestIn"; label = "에 관심이 있다"; }
      else if (it.rule === "adnNoun") { key = "adnNoun"; label = "-(으)ㄴ + 명사"; }
      else if (it.rule === "giveTo") { key = "giveTo"; label = "에게/에게서"; }
      else if (it.rule === "untilPart") { key = "untilPart"; label = "까지"; }
      else if (it.rule === "askTo") { key = "askTo"; label = "에게/께"; }
      else if (it.rule === "thanCmp") { key = "thanCmp"; label = "보다"; }
      else if (it.rule === "sendTo") { key = "sendTo"; label = "에게"; }
      else if (it.rule === "giveToN") { key = "giveToN"; label = "에게/에게서"; }
      else if (it.rule === "wordsOf") { key = "wordsOf"; label = "선생님 말씀"; }
      else if (it.rule === "teachLearn") { key = "teachLearn"; label = "배우다/가르치다"; }
      else if (it.rule === "pastBut") { key = "pastBut"; label = "-았/었지만"; }
      else if (it.rule === "futureIf") { key = "futureIf"; label = "-(으)면"; }
      else if (it.rule === "adjHada") { key = "adjHada"; label = "친절하다"; }
      else if (it.rule === "goSeo") { key = "goSeo"; label = "가서/와서"; }
      else if (it.rule === "sickState") { key = "sickState"; label = "-아/어 있다"; }
      else if (it.rule === "aboutE") { key = "aboutE"; label = "에 대해서"; }
      else if (it.rule === "giveTake") { key = "giveTake"; label = "와/과"; }
      else if (it.rule === "answerTo") { key = "answerTo"; label = "에 대답하다"; }
      else if (it.rule === "toPerson") { key = "toPerson"; label = "에게/에게서"; }
      else if (it.rule === "ifFuture") { key = "ifFuture"; label = "-(으)ㄹ 거예요"; }
      else if (it.rule === "angryAt") { key = "angryAt"; label = "화를 내다"; }
      else if (it.rule === "likeMind") { key = "likeMind"; label = "마음에 들다"; }
      else if (it.rule === "jiPast") { key = "jiSince"; label = "-(으)ㄴ 지"; }
      else if (it.rule === "butJoin") { key = "butJoin"; label = "-지만"; }
      else if (it.rule === "timeE") { key = "timeE"; label = "에"; }
      else if (it.rule === "jiSince") { key = "jiSince"; label = "-(으)ㄴ 지"; }
      else if (it.rule === "futureBecause") { key = "futureBecause"; label = "-(으)ㄹ 것이다"; }
      else if (it.rule === "notPastPlan") { key = "notPastPlan"; label = "-(으)ㄹ 거예요"; }
      else if (it.rule === "usedTo") { key = "usedTo"; label = "에 익숙하다"; }
      else if (it.rule === "agreeTo") { key = "agreeTo"; label = "에 동의하다"; }
      else if (it.rule === "sendWith") { key = "sendWith"; label = "에게"; }
      else if (it.rule === "helpSo") { key = "helpSo"; label = "-도록"; }
      else if (it.rule === "promiseWith") { key = "promiseWith"; label = "와/과의"; }
      else if (it.rule === "adnShape") { key = "adnShape"; label = "-(으)ㄴ / -는"; }
      else if (it.rule === "wantGo") { key = "wantGo"; label = "-고 싶다"; }
      else if (it.rule === "whenShape") { key = "whenShape"; label = "-(으)ㄹ 때 / -(으)ㄴ 후에"; }
      else if (it.rule === "jiNot") { key = "jiNot"; label = "-지 않다"; }
      else if (it.rule === "malda") { key = "malda"; label = "-지 말다"; }
      else if (it.rule === "notNoun") { key = "notNoun"; label = "이/가 아니다"; }
      else if (it.rule === "anPlace") { key = "anPlace"; label = "안"; }
      else if (it.rule === "cantDo") { key = "cantDo"; label = "안 / 못"; }
      else if (it.rule === "passVerb") { key = "passVerb"; label = "막다 / 막히다"; }
      else if (it.rule === "poseSeo") { key = "poseSeo"; label = "-아/어서"; }
      else if (it.rule === "goIng") { key = "goIng"; label = "-고 있다"; }
      else if (it.rule === "adnPlan") { key = "adnPlan"; label = "-(으)ㄹ + 명사"; }
      else if (it.rule === "goTo") { key = "goTo"; label = "-(으)러 가다"; }
      else if (it.rule === "gradu") { key = "gradu"; label = "을/를"; }
      else if (it.rule === "negOrder") { key = "negOrder"; label = "안 / 못"; }
      else if (it.rule === "countOrder") { key = "countOrder"; label = "사과 세 개"; }
      else if (isOrder(it)) { key = "verbEnd"; label = "어순"; }
      else if (it.rule === "sinoUnit") { key = "sinoUnit"; label = "일 년 / 십 분"; }
      else if (it.rule === "counterFor") { key = "counterFor"; label = "마리 / 권 / 개"; }
      else if (it.rule === "timeNoE") { key = "timeNoE"; label = "에"; }
      else if (it.rule === "honVerb") { key = "honVerb"; label = "높임말"; }
      else if (it.rule === "honSelf") { key = "honSelf"; label = "-(으)시-"; }
      else if (it.rule === "useTool") { key = "useTool"; label = "(으)로"; }
      else if (it.rule === "whoForm") { key = "whoForm"; label = "누구 / 누가"; }
      else if (it.rule === "partShape") { key = "partShape"; label = "와/과 · (으)로 · (이)랑"; }
      else if (it.rule === "myForm") { key = "myForm"; label = "제 / 내"; }
      else if (it.rule === "wantSay") { key = "wantSay"; label = "-고 싶어 하다"; }
      else if (it.rule === "suShape") { key = "suShape"; label = "-(으)ㄹ 수 있다"; }
      else if (it.rule === "juda") { key = "juda"; label = "-아/어 주다"; }
      else if (it.rule === "advForm") { key = "advForm"; label = "-게 / 많이"; }
      else if (it.rule === "haeNoun") { key = "haeNoun"; label = "하다"; }
      else if (it.rule === "negPair") { key = "negPair"; label = "안 / 없다"; }
      else if (it.rule === "mustHae") { key = "mustHae"; label = "-아/어야 하다"; }
      else if (it.rule === "julAlda") { key = "julAlda"; label = "-(으)ㄹ 줄 알다"; }
      else if (it.rule === "beNoun") { key = "beNoun"; label = "이에요 / 예요"; }
      else if (it.rule === "keonyeong") { key = "keonyeong"; label = "은/는커녕"; }
      else if (it.rule === "nightTime") { key = "nightTime"; label = "밤에 · 때"; }
      else if (it.rule === "likeHow") { key = "likeHow"; label = "-는 것처럼"; }
      else if (it.rule === "through") { key = "through"; label = "을/를 통해서"; }
      else if (it.rule === "thingE") { key = "thingE"; label = "에 · 에게"; }
      else if (it.rule === "geBoda") { key = "geBoda"; label = "-는 것보다"; }
      else if (it.rule === "geMaryeon") { key = "geMaryeon"; label = "-게 마련이다"; }
      else if (it.rule === "kkayo") { key = "kkayo"; label = "-(으)ㄹ까요?"; }
      else if (it.rule === "verbPair") { key = "verbPair"; label = "낱말 짝"; }
      else if (it.rule === "honTo") { key = "honTo"; label = "께"; }
      else if (it.rule === "promiseDo") { key = "promiseDo"; label = "약속을 하다"; }
      else if (it.rule === "futureBut") { key = "futureBut"; label = "-더라도"; }
      else if (it.rule === "photoFor") { key = "photoFor"; label = "-아/어 주다"; }
      else if (it.rule === "meetSeo") { key = "meetSeo"; label = "-아/어서"; }
      else if (it.rule === "toGive") { key = "toGive"; label = "에게 / 에게서"; }
      else if (it.rule === "doPart") { key = "doPart"; label = "도"; }
      else if (it.rule === "forExample") { key = "forExample"; label = "예를 들어"; }
      else if (it.rule === "anSpell") { key = "anSpell"; label = "안 / 않"; }
      else if (it.rule === "iraseo") { key = "iraseo"; label = "-(이)라서"; }
      else if (it.rule === "pastOnce") { key = "pastOnce"; label = "-았/었-"; }
      else if (it.rule === "giBecause") { key = "giBecause"; label = "-기 때문에"; }
      else if (it.rule === "midEnd") { key = "midEnd"; label = "-아/어서"; }
      else if (it.rule === "jamaja") { key = "jamaja"; label = "-자마자"; }
      else if (it.rule === "lDropDa") { key = "lDropDa"; label = "-ㄴ다"; }
      else if (it.rule === "honSi") { key = "honSi"; label = "-(으)시-"; }
      else if (it.rule === "adnPres") { key = "adnPres"; label = "-는"; }
      else if (it.rule === "mustBe") { key = "mustBe"; label = "-(으)ㄹ 게 틀림없다"; }
      else if (it.rule === "giBefore") { key = "giBefore"; label = "-기 전에"; }
      else if (it.rule === "futAdn") { key = "futAdn"; label = "-(으)ㄹ"; }
      else if (it.rule === "adnNow") { key = "adnNow"; label = "-는"; }
      else if (it.rule === "geDoe") { key = "geDoe"; label = "-게 되다"; }
      else if (it.rule === "becomeJi") { key = "becomeJi"; label = "-아/어지다"; }
      else if (it.rule === "doorPass") { key = "doorPass"; label = "닫히다 / 열리다"; }
      else if (it.rule === "catchAct") { key = "catchAct"; label = "잡다 / 잡히다"; }
      else if (it.rule === "hearPass") { key = "hearPass"; label = "듣다 / 들리다"; }
      else if (it.rule === "frTo" || it.rule === "frFrom") { key = "frTo"; label = "에게/한테"; }
      else if (it.rule === "frAt" || it.rule === "frWhen") { key = "frAt"; label = "에"; }
      else if (it.rule === "stemMix") { key = "stemMix"; label = "활용"; }
      else if (it.rule === "sitState") { key = "sitState"; label = "-아/어 있다"; }
      else if (it.rule === "sleepObj") { key = "sleepObj"; label = "잠을 자다"; }
      else if (it.rule === "dblObj") { key = "dblObj"; label = "을/를"; }
      else if (it.rule === "feelSelf") { key = "feelSelf"; label = "기쁘다 / 기뻐하다"; }
      else if (it.rule === "challengeE") { key = "challengeE"; label = "에"; }
      else if (it.rule === "hardMeet") { key = "hardMeet"; label = "겪다"; }
      else if (it.rule === "expAdn") { key = "expAdn"; label = "-(으)ㄴ 적이 있다"; }
      else if (it.rule === "pastAdn") { key = "pastAdn"; label = "-(으)ㄴ + 명사"; }
      else if (it.rule === "adjAdn") { key = "adjAdn"; label = "-(으)ㄴ / -게"; }
      else if (it.rule === "lDrop") { key = "lDrop"; label = "ㄹ 탈락"; }
      else if (it.rule === "ryeomyeon") { key = "ryeomyeon"; label = "-(으)면 안 되다"; }
      else if (it.rule === "endPart") { key = "endPart"; label = "문장 끝 조사"; }
      else if (it.rule === "selfSsi") { key = "selfSsi"; label = "씨 / 님"; }
      else if (it.rule === "thingSi") { key = "thingSi"; label = "있으시다"; }
      else if (it.rule === "whenNoun") { key = "whenNoun"; label = "N 때"; }
      else if (it.rule === "becauseN") { key = "becauseN"; label = "N 때문"; }
      else if (it.rule === "yeotda") { key = "yeotda"; label = "-였다"; }
      else if (it.rule === "jiNews") { key = "ji"; label = "-지"; }
      else if (it.rule === "nuance" && NUANCE_FORM[it.nuance]) {
        var rr = String(it.right || "");
        label = /(래요?|겠습니까)$/.test(rr) ? "-(으)ㄹ래요" : it.nuance === "ask" && /(까요?|시지요)$/.test(rr) ? "-(으)ㄹ까요" : /더군요$/.test(rr) ? "-더군요"
          : /잖아요?$/.test(rr) ? "-잖아요" : /네요?$/.test(rr) ? "-네요" : /군요$/.test(rr) ? "-군요" : /게 어때$/.test(rr) ? "-는 게 어때"
          : it.nuance === "recall" && /었(지|죠)$/.test(rr) ? "-었었죠" : it.nuance === "recall" && /나요?$/.test(rr) ? "-었나요" : NUANCE_FORM[it.nuance];
        key = "n:" + label;
      }
      else if (it.rule === "pronoun") { key = "pron"; label = "저/나"; }
      else return;
      if (seen[key]) return; seen[key] = 1;
      var b;
      if (card) { b = link("gblock", "(" + label + ")" + (card.reviewed ? " ✅" : ""), "#card-" + card.id); b.title = S.openCard + ": " + card.title + (card.reviewed ? " · " + S.reviewedBadge : ""); }
      else { b = h("span", "gblock none", "(" + label + ")"); b.title = S.histNoCard; }
      wrap.appendChild(ko(b));
    });
    return wrap.children.length ? wrap : null;
  }
  function historyCard(i, remove) {
    var c = historyBody(i);
    if (remove) { var rr = h("div", "hist-remove"); rr.appendChild(btn("link", s().remove, remove)); c.appendChild(rr); }
    return c;
  }
  function historyBody(i) {
    var S = s(), c = h("div", "card hist-item" + (i.kind === "voice" ? " voice" : ""));
    var top = h("div", "row between");
    var tags = h("div", "row");
    tags.appendChild(h("span", "tag " + (i.kind === "voice" ? "end" : "part"), i.kind === "voice" ? S.histVoice : S.histCheck));
    if (i.mode === "tutor") tags.appendChild(h("span", "tag n", S.histTutor));
    if (i.preset) tags.appendChild(h("span", "tag n", presetLabel(i.preset)));
    /* 2026-12-23: green "Correct" only for a sentence a native speaker confirmed, same as the Check result */
    var histSure = i.kind === "check" && (nativeConfirmed(i.text, i.preset) || !!teacherAnswer(i.text, { preset: i.preset || null, text: i.custom || "" }));
    var ha = i.mode !== "tutor" && typeof i.issues === "number" ? analyzer.analyze(i.text, { preset: i.preset || null, text: splitKey(i.preset).nuance === "custom" ? (i.custom || "") : "", noAsk: i.kind === "voice" }) : null;
    if (ha) i = Object.assign({}, i, { issues: ha.issues.length }); /* count what the card shows now, not what the checker knew then (2026-12-30) */
    if (typeof i.issues === "number") tags.appendChild(h("span", "tag status " + (i.issues ? "bad" : histSure ? "ok" : ha && askOpen(ha) ? "warn" : "unsure"), i.issues ? S.issues(i.issues) : histSure ? S.statusCorrect : ha && askOpen(ha) ? S.meanTag : S.statusNoIssues));
    top.appendChild(tags);
    top.appendChild(h("span", "note", fmtDate(i.at)));
    c.appendChild(top);
    var a = i.mode === "tutor" ? null : analyzer.analyze(i.text, { preset: i.preset || null, text: splitKey(i.preset).nuance === "custom" ? (i.custom || "") : "", noAsk: i.kind === "voice" });
    /* A native speaker corrected this sentence after it was checked (2026-12-10): show their answer. */
    var tn = i.kind === "check" ? teacherAnswer(i.text, { preset: i.preset || null, text: i.custom || "" }) : null, nrm = JE.sheet ? JE.sheet.normText : normSentence;
    if (tn && tn.answer && a && a.asks) a = analyzer.analyze(i.text, { preset: i.preset || null, text: "", noAsk: true });
    if (tn && tn.answer && a && nrm(tn.answer) !== nrm(a.correctedText)) {
      var same = nrm(tn.answer) === nrm(i.text);
      c.appendChild(compareEl(i.text, i.preset, tn.answer, null, function (nat) { if (tn.note) nat.appendChild(h("p", "cmp-memo", tn.note)); }));
      var old = tags.querySelector(".tag.status"); /* the native speaker's answer decides */
      var tf = h("span", "tag status " + (same ? "ok" : "bad"), same ? S.statusCorrect : S.issues(1));
      if (old) old.replaceWith(tf); else tags.appendChild(tf);
      if (same) tags.appendChild(nativeBadge());
      return c;
    }
    if (a && a.issues.length) {
      c.appendChild(hlSentence(a.orig, "bad"));
      var fx = hlSentence(a.fixed, "ok"); fx.className += " fixline";
      fx.insertBefore(h("span", "arrow", "→ "), fx.firstChild); c.appendChild(fx);
    } else {
      c.appendChild(ko(h("p", "sentence", i.text)));
      if (i.corrected && i.corrected !== i.text) {
        var fx2 = h("p", "sentence fixline"); fx2.appendChild(h("span", "arrow", "→ "));
        fx2.appendChild(ko(h("span", null, i.corrected))); c.appendChild(fx2);
      }
    }
    var foot = h("div", "row");
    if (i.mode === "tutor") {
      var rq = ST.get().requests.filter(function (x) { return x.id === (i.audioKey || i.id); })[0]; /* answered ones said "Waiting" for ever (2026-12-30) */
      if (rq && rq.reply) { var ra = h("a", "tag ok", S.nativeDone); ra.href = "#my-native"; ra.addEventListener("click", function () { nativeWant = rq.id; }); foot.appendChild(ra); }
      else if (!rq || !rq.refundedAt) foot.appendChild(h("span", "tag warn", S.reqWaiting));
    }
    if (i.ask) foot.appendChild(h("span", "note", S.histAsk + " " + i.ask));
    var gb = a ? grammarBlocks(a.issues) : null;
    if (gb) { gb.setAttribute("aria-label", S.histCards); foot.appendChild(gb); }
    if (foot.childNodes.length) c.appendChild(foot);
    /* Voice Feedback: play my own recording, and (AI check) the AI answer read aloud. */
    if (i.kind === "voice") {
      var lr = h("div", "row play-row");
      if (i.hasAudio) lr.appendChild(playBtn(S.playMine, function (b) {
        var key = i.audioKey || i.id;
        playStored(key, b, i.mode === "tutor" && JE.sheet ? function () { return JE.sheet.fetchMyAudio(key); } : null, S.recordingGone);
      }));
      else lr.appendChild(h("span", "note", S.noRecordingSaved));
      if (i.mode !== "tutor") lr.appendChild(playBtn(S.playAi, function () { speak(i.corrected || i.text); }, "ai"));
      c.appendChild(lr);
    }
    return c;
  }

  /* Small play button used in History / Native feedback. kind "ai" gets the AI voice look. */
  function playBtn(label, onclick, kind) {
    var b = h("button", "btn play-btn" + (kind ? " " + kind : "")); b.type = "button";
    var ib = h("span", "icon-btn"); ib.appendChild(playSvg()); b.appendChild(ib);
    b.appendChild(h("span", null, label));
    b.onclick = function () { onclick(b); };
    return b;
  }
  /* Plays a recording kept by js/audiostore.js; a second click stops it. */
  var playing = null;
  /* load (optional): fetches the audio when it isn't stored yet (the teacher's reply); it is then kept. */
  function playStored(key, b, load, goneMsg) {
    if (playing) { playing.audio.pause(); var was = playing.btn; playing.btn.classList.remove("on"); playing = null; if (was === b) return; }
    if (!JE.audio) { toast(s().recordingGone); return; }
    b.classList.add("loading");
    JE.audio.get(key).then(function (blob) {
      if (blob || !load) return blob;
      return load().then(function (fresh) { if (fresh) JE.audio.putBlob(key, fresh); return fresh; });
    }).then(function (blob) {
      b.classList.remove("loading");
      if (!blob) { toast(goneMsg || (load ? s().replyAudioGone : s().recordingGone)); return; }
      var au = new Audio(URL.createObjectURL(blob));
      playing = { audio: au, btn: b }; b.classList.add("on");
      au.onended = function () { b.classList.remove("on"); if (playing && playing.audio === au) playing = null; };
      au.play().catch(function () { b.classList.remove("on"); playing = null; toast(s().recordingGone); });
    });
  }

  function noteCard(n, redraw) {
    var S = s(), c = h("article", "card note-card");
    var meta = h("div", "row");
    meta.appendChild(h("span", "tag " + (n.bookmarked ? "coral-soft" : "n"), n.bookmarked ? "★ " + S.bookmarkedLbl : S.autoLbl));
    if (n.situation && n.situation.preset) meta.appendChild(h("span", "tag n", presetLabel(n.situation.preset)));
    noteTags(n).forEach(function (t) { var tg = h("span", "tag", S.noteTags[t]); if (t !== "past" && t !== "style") tg.setAttribute("lang", "ko"); meta.appendChild(tg); });
    meta.appendChild(h("span", "when", fmtDate(n.savedAt)));
    c.appendChild(meta);

    var orig = ko(h("p", "sentence"));
    if (!n.issues.every(isStyle)) { orig.appendChild(h("span", "x", "✕")); } /* no ✕ when only the tone changed */
    orig.appendChild(document.createTextNode(n.text));
    c.appendChild(orig);
    if (n.issues.length) {
      var fx = ko(h("p", "sentence fixed-line")); fx.appendChild(h("span", "v", "✓")); fx.appendChild(document.createTextNode(n.corrected));
      c.appendChild(fx);
      var changes = h("div", "row");
      n.issues.forEach(function (i) {
        var t = ko(h("span", "change"));
        t.appendChild(h("s", null, i.wrong)); t.appendChild(document.createTextNode(" → ")); t.appendChild(h("b", null, i.right));
        changes.appendChild(t);
      });
      c.appendChild(changes);
    } else {
      c.appendChild(h("span", "tag ok", S.noMistakes));
    }
    var rules = unique(n.issues.map(function (i) { return i.rule; }));
    if (rules.length || n.level) {
      var box = h("div", "nuance");
      rules.forEach(function (r) {
        var t = r === "level" ? S.levelShift[(n.issues.filter(function (i) { return i.rule === "level"; })[0] || {}).to] : S.nuance[r];
        if (t) box.appendChild(h("p", null, t));
      });
      if (!rules.length && n.level) box.appendChild(h("p", null, S.level[n.level]));
      c.appendChild(box);
    }
    var act = h("div", "row");
    if (n.issues.length) {
      var card = cardById(n.issues[0].card);
      if (card) { var a = link("btn", S.openCard + ": ", "#card-" + card.id); a.appendChild(ko(h("span", null, card.title))); act.appendChild(a); }
    }
    act.appendChild(btn("link", S.remove, function () { ST.removeNote(n.id); redraw(); }));
    c.appendChild(act);
    return c;
  }

  function myCredits(w) {
    var S = s(), cr = ST.get().credits;
    /* two columns that fill on their own (no gap under the shorter card); on a phone CSS orders the cards */
    var g = h("div", "grid two cr-grid"), left = h("div", "pay-col"), right = h("div", "pay-col");
    g.appendChild(left); g.appendChild(right); w.appendChild(g);
    var bal = h("div", "card dark-card balance");
    bal.appendChild(h("div", "h", S.balanceLbl));
    var num = h("div", "big", String(cr.balance)); num.appendChild(h("small", null, S.creditsUnit(cr.balance)));
    bal.appendChild(num);
    bal.appendChild(h("p", "teacher-note", S.perCheck));
    var r = h("div", "row sp"); r.appendChild(link("btn on-dark", S.seePlans, "#pricing")); bal.appendChild(r);
    left.appendChild(bal);

    var up = h("div", "card");
    up.appendChild(h("h3", "title", S.topUpTitle));
    var packs = h("div", "packs");
    S.packs.forEach(function (p, i) {
      var row = h("div", "pack" + (i === 1 ? " best" : ""));
      var t = h("div"); t.appendChild(h("b", null, S.packLabel(p))); t.appendChild(h("span", null, "$" + p.price));
      row.appendChild(t);
      if (ST.isServer()) row.appendChild(buyBtn(i, i === 1 ? "pri" : ""));
      else row.appendChild(btn(i === 1 ? "pri" : "", S.buyDemo, function () { ST.topUp(p); toast(S.boughtToast(p.credits)); renderChrome(); route(); }));
      packs.appendChild(row);
    });
    up.appendChild(packs);
    up.appendChild(h("p", "note sp", S.billingNote));
    up.appendChild(legalLinks());
    up.classList.add("cr-up"); right.appendChild(up);

    var use = table(S.usageTitle, cr.usage, function (u) {
      var what = u.kind === "ai" ? S.usageAi + " · " + u.text : u.kind === "tutor" ? S.usageTutor + " · " + u.text : u.kind === "custom" ? S.usageCustom + " · " + u.text : u.text;
      return [fmtDate(u.at), what, String(u.credits)];
    }, [1]);
    use.classList.add("cr-use");
    var pay = table(S.purchasesTitle, cr.purchases, function (p) {
      return [fmtDate(p.at), p.kind === "welcome" ? S.purchaseWelcome : p.kind === "admin" ? S.purchaseAdmin : p.kind === "refund" ? S.purchaseRefund : S.purchaseTopup, "+" + p.credits, p.kind === "refund" ? "–" : money(p.amount)];
    }, []);
    /* Refund box right under Payments & purchases (2026-12-10): opens the refund guide. */
    pay.classList.add("cr-pay"); right.appendChild(pay);
    var rf = refundBox(); rf.classList.add("cr-rf"); right.appendChild(rf);

    var costs = h("div", "card cr-costs");
    costs.appendChild(h("h3", "title", S.costsTitle));
    var ct = h("table", "list-table"), cb = h("tbody");
    S.costRows.forEach(function (r) { var tr = h("tr"); tr.appendChild(h("td", null, r[0])); tr.appendChild(h("td", "num-cell", typeof r[1] === "number" ? S.costLbl(r[1]) : r[1])); cb.appendChild(tr); });
    ct.appendChild(cb); costs.appendChild(ct);
    left.appendChild(costs); left.appendChild(use);
  }
  function table(title, rows, cells, koCols) {
    var c = h("div", "card");
    c.appendChild(h("h3", "title", title));
    if (!rows.length) { c.appendChild(h("p", "empty", s().nothingYet)); return c; }
    var t = h("table", "list-table"), tb = h("tbody");
    rows.slice(0, 20).forEach(function (r) {
      var tr = h("tr");
      cells(r).forEach(function (v, i) { var td = h("td", null, v); if (koCols.indexOf(i) >= 0) ko(td); tr.appendChild(td); });
      tb.appendChild(tr);
    });
    t.appendChild(tb); c.appendChild(t);
    return c;
  }

  function mySettings(w) {
    var S = s(), st = ST.get();
    var g = h("div", "grid two");
    var a = h("div", "card settings");
    a.appendChild(h("h3", "title", S.setLangTitle));
    a.appendChild(h("p", "note", S.setLangHelp));
    var seg = langSeg(); seg.classList.add("big-seg"); a.appendChild(seg);

    var f = h("div", "field"); f.style.marginTop = "32px";
    f.appendChild(h("label", null, S.setDefaultPreset)).setAttribute("for", "defPreset");
    var sel = h("select"); sel.id = "defPreset";
    var o0 = h("option", null, S.setNone); o0.value = ""; sel.appendChild(o0);
    LEVEL_KEYS.forEach(function (k) {
      var o = h("option", null, S.levelChips[k][0] + (S.levelChips[k][1] ? " (" + S.levelChips[k][1] + ")" : "")); o.value = k; sel.appendChild(o);
    });
    sel.value = splitKey(st.settings.defaultPreset).level || "";
    sel.onchange = function () { ST.setSetting("defaultPreset", sel.value || null); setPreset(sel.value || null); };
    f.appendChild(sel); a.appendChild(f);

    g.appendChild(a);

    var b = h("div", "card settings");
    b.appendChild(h("h3", "title", S.setAccountTitle));
    var rows = h("div", "rows");
    var r1 = h("div"); r1.appendChild(h("span", null, S.setEmail)); r1.appendChild(h("span", "long-word", st.user.email)); rows.appendChild(r1);
    var r2 = h("div"); r2.appendChild(h("span", null, S.balanceLbl)); r2.appendChild(h("span", null, st.credits.balance + " " + S.creditsUnit(st.credits.balance))); rows.appendChild(r2);
    b.appendChild(rows);
    var act = h("div", "row sp");
    act.appendChild(btn("", S.logout, function () { ST.logout(); applyStatic(); location.hash = "#check"; toast(S.loggedOut); }));
    var real = ST.isServer();
    if (!real) {
      act.appendChild(btn("", S.setPassword, function () { toast(S.setPasswordDemo); }));
      act.appendChild(btn("link danger", S.setReset, function () { ST.resetDemo(); setPreset(null); applyStatic(); location.hash = "#check"; toast(S.resetDone); }));
    }
    b.appendChild(act);
    var del = h("div", "danger-zone");
    del.appendChild(h("b", null, S.setDelete));
    del.appendChild(h("p", "note", ST.isServer() ? S.setDeleteNoteReal : S.setDeleteNote));
    del.appendChild(btn("danger-btn", S.setDelete, function () {
      if (!real) { ST.resetDemo(); setPreset(null); applyStatic(); location.hash = "#check"; toast(S.resetDone); return; }
      if (!window.confirm(S.deleteConfirm)) return;
      AUTH.deleteMe().then(function (r) {
        if (r && r.error) { toast(S.chargeFailed); return; }
        if (JE.sheet && JE.sheet.clearQueue) JE.sheet.clearQueue();
        ST.resetDemo(); setPreset(null); applyStatic(); location.hash = "#check"; toast(S.deletedReal);
      });
    }));
    b.appendChild(del);
    if (!real) b.appendChild(h("p", "note sp", S.authNote)); /* "New here?" is for the login window only (2026-12-23) */
    g.appendChild(b);
    w.appendChild(g);
  }

  /* ---------- privacy (2026-12-01), terms + refund policy (2026-12-02): same text-page layout ---------- */
  function vPrivacy(view) { vLegal(view, "privacy"); }
  function vLegal(view, key) {
    var P = s()[key];
    var top = heroBlock(view, P.eyebrow, P.title, P.lead);
    top.appendChild(h("p", "note", P.updated));
    var sec = section("privacy"), box = h("div", "prose");
    if (P.note) box.appendChild(h("p", "note", P.note));
    P.sections.forEach(function (x) {
      if (x.h) box.appendChild(h("h2", null, x.h));
      (x.p || []).forEach(function (t) { box.appendChild(h("p", null, t)); });
      if (x.li) { var ul = h("ul"); x.li.forEach(function (t) { ul.appendChild(h("li", null, t)); }); box.appendChild(ul); }
    });
    sec.inner.appendChild(box); view.appendChild(sec.el);
  }

  /* ---------- router ---------- */
  function route() {
    var r = currentRoute(), view = $("#view");
    if (r === "history") { location.hash = "#my-history"; return; }
    view.textContent = "";
    renderChrome();
    if (r === "cards") vCards(view);
    else if (r.indexOf("card-") === 0) vCard(view, r.slice(5));
    else if (r === "lessons") vLessons(view);
    else if (r === "voice") vVoice(view);
    else if (r === "trending") vTrending(view);
    else if (r === "pricing") vPricing(view);
    else if (r === "privacy") vPrivacy(view);
    else if (r === "terms" || r === "refund") vLegal(view, r);
    else if (r === "my" || r.indexOf("my-") === 0) vMy(view, r.slice(3) || "history");
    else vCheck(view);
    document.title = pageTitle(r, view);
  }
  /* 2026-12-23: each page has its own browser-tab name (history, bookmarks). */
  function pageTitle(r, view) {
    var S = s(), site = "Nuance Korean", h1 = view.querySelector("h1");
    var t = r === "lessons" ? S.navLessons : r === "pricing" ? S.navPricing : r.indexOf("my") === 0 ? S.navMy
      : /^(cards|card-.+|voice|trending|privacy|terms|refund)$/.test(r) && h1 ? h1.textContent.replace(/[\u2060|]/g, "") : "";
    return t ? t + " · " + site : site + " · " + S.homeTitle;
  }

  /* phone Back button: a popup belongs to the page it was opened on (2026-12-23) */
  function closePopups() { document.querySelectorAll("dialog[open]").forEach(function (d) { d.close(); }); }
  window.addEventListener("hashchange", function () { closeSheet(); closePopups(); route(); window.scrollTo(0, 0); });
  applyStatic();
  paidReturn();
  /* 2026-12-28: a sentence typed on /korean-grammar-checker/ (tools/build-grammar-pages.py) waits under DRAFT_KEY with go: 1.
     A guest finds it in the box and gets the login window once, as if Check had been pressed here. A logged-in learner's
     sentence runs when the account is loaded (AUTH.onChange). */
  var arrived = false;
  try { arrived = !!(JSON.parse(sessionStorage.getItem(DRAFT_KEY) || "null") || {}).go; } catch (e) {}
  if (!user()) { restoreDraft(); if (arrived && currentRoute() === "check") { autoRun = "check"; keepDraft("check"); } } /* 2026-12-29: runs once; an example shows its answer, an own sentence the number of fixes */
  route();
  checkNotifs(true);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && document.querySelector(".bell.open")) closeBells(); });
  /* 2027-01-01: the teacher's review window (google/Review.html) opens the site hidden with ?review=1 and asks what a learner sees
     for a sentence. Nothing is saved or sent; the answer depends only on the sentence and the tone. */
  function teachView(text, preset, base) {
    var sit = { preset: preset || null, text: "" };
    function cards(main, from) { return nuanceVariants(text, sit, main, true, from).map(function (v) { return { nuance: v.nuance, text: v.sentence }; }); }
    if (base) return Promise.resolve({ others: cards(base, base) }); /* the cards for the sentence the teacher is typing */
    return JE.spell.guard(text, guardSits(sit)).catch(function () {}).then(function () {
      return JE.spell.suspects(text, analyzer.analyze(text, {})).catch(function () { return []; });
    }).then(function (bad) {
      var a = analyzer.analyze(text, Object.assign({}, sit, { dict: true })), q = askNow(a), at = 0, parts = [], used = {};
      [].forEach.call(sentenceEl(toneGroups(a.orig, a.issues, "bad"), a.issues).childNodes, function (n) {
        var t = partText(n), pos = at; at += t.length;
        if (!JE.particle || n.nodeType !== 1 || !n.classList.contains("part")) return;
        var word = (text.slice(0, pos).match(/[가-힣]*$/) || [""])[0] + t;
        if (bad.indexOf(word) >= 0) return; /* a dotted word shows words, not particles */
        var c = JE.particle.compare(text, pos, t); if (!c || used[c.was]) return; used[c.was] = 1;
        parts.push({ was: c.was, k: c.k, list: c.list.map(function (o) {
          return { w: o.w, k: o.k, text: o.text, no: analyzer.analyze(o.text, Object.assign({}, sit, { noAsk: true })).issues.some(function (i) { return String(i.wrong).indexOf(o.w) >= 0 && !isStyle(i); }) };
        }) });
      });
      var words = JE.choice && JE.meaning ? bad.map(function (w) {
        return JE.choice.pick(w, "en", !!(JE.particle && JE.particle.takesObj && JE.particle.takesObj(text, text.indexOf(w) + w.length))).then(function (c) {
          return { w: w, list: c.map(function (o) { return { w: o.w, m: o.m.slice(0, 2).map(function (y) { return y.w + ": " + y.t; }) }; }) };
        }).catch(function () { return { w: w, list: [] }; });
      }) : [];
      return Promise.all(words).then(function (ws) {
        /* accept: the sentence if the learner takes what the site suggests (the question, the first word offered) */
        var acc = q ? accepted(text, sit) : a.correctedText;
        ws.forEach(function (x) { if (x.list[0]) acc = acc.replace(x.w, function () { return x.list[0].w; }); });
        if (acc === a.correctedText) acc = "";
        /* the sentence the learner ends up with, its other mistakes corrected too (2027-01-01) */
        parts.forEach(function (p) { p.list.forEach(function (o) { var t = o.text; ws.forEach(function (x) { if (x.list[0]) t = t.replace(x.w, function () { return x.list[0].w; }); }); o.text = analyzer.analyze(t, Object.assign({}, sit, { noAsk: true })).correctedText; }); });
        return { text: text, answer: a.correctedText, accept: acc, othersOwn: cards(text, text),
          result: (a.issues.length ? "Incorrect · " + a.issues.length : askOpen(a) ? "Asked" : "Correct") + (q ? " · Asked: " + q.wrong + " → " + q.right + "?" : "") + (bad.length ? " · Word to check: " + bad.slice(0, 8).join(", ") : ""),
          rules: unique(a.issues.map(function (i) { return i.rule; }).concat((a.asks || []).map(function (x) { return "ask:" + (x.kind === "fix" ? x.rule : x.kind); }))).join(", "),
          ask: q ? { wrong: q.wrong, right: q.right } : null,
          others: cards(acc || a.correctedText, acc || null), parts: parts, words: ws };
      });
    });
  }
  if (/[?&]review=1/.test(location.search) && window.parent !== window) {
    window.addEventListener("message", function (e) {
      var d = e.data; if (e.source !== window.parent || !d || typeof d.teach !== "string") return;
      teachView(d.teach.slice(0, 500), d.preset, d.base ? String(d.base).slice(0, 500) : "").then(function (v) { e.source.postMessage({ id: d.id, view: v }, "*"); }, function (x) { e.source.postMessage({ id: d.id, error: String(x) }, "*"); });
    });
    window.parent.postMessage({ teachReady: 1 }, "*");
  }
})();
