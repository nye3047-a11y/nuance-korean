/*
 * Word check (2026-12-28): finds words that are not in the Korean dictionary (dict/, see dict/README.txt).
 * It never corrects and never counts as a mistake: names, foreign words and rare words are often missing too.
 * The dictionary (about 1.2 MB) loads in a worker when the learner starts typing; if anything fails, the check is just off.
 */
(function (root) {
  "use strict";
  var JE = root.JE || (root.JE = {});

  /* Good words the dictionary lacks: foreign words, places, common names of things. Particles after them are fine too. */
  var EXTRA = ("알람 텀블러 테이블 페이스북 인스타그램 인스타 유튜브 유튜버 틱톡 카카오톡 카톡 라인 넷플릭스 구글 네이버 트위터 " +
    "아이돌 케이팝 팬미팅 콘서트 굿즈 세븐틴 방탄소년단 블랙핑크 빅뱅 빅스 엑소 트와이스 뉴진스 스트레이키즈 아이브 에스파 포켓몬 " +
    "명동 홍대 강남 이태원 신촌 신천 합정 성수 잠실 여의도 종로 동대문 남대문 인사동 북촌 해운대 " +
    "하노이 호치민 다낭 냐짱 방콕 치앙마이 도쿄 오사카 교토 후쿠오카 삿포로 베이징 상하이 홍콩 마카오 타이베이 싱가포르 쿠알라룸푸르 마닐라 세부 자카르타 발리 뭄바이 델리 " +
    "런던 파리 베를린 로마 마드리드 바르셀로나 모스크바 뉴욕 시카고 보스턴 시애틀 하와이 토론토 밴쿠버 시드니 멜버른 " +
    "말레이시아 필리핀 인도네시아 베트남 태국 캄보디아 미얀마 라오스 몽골 우즈베키스탄 카자흐스탄 네팔 스리랑카 방글라데시 스웨덴 노르웨이 핀란드 덴마크 " +
    "쌀국수 분짜 반미 마라탕 훠궈 똠얌꿍 락사 버블티 카페라테 카페라떼 아메리카노 라떼 스무디 초콜릿 망고 바닐라 파스타 스파게티 " +
    "비행기표 버스표 기차표 영화표 와이파이 이어폰 블루투스 키오스크 앱 어플 이모티콘 브이로그 웹툰 레전드 텐데 어학당 오버워치 스튜디오 루돌프 " +
    "먹방 흰밥 혼밥 찹쌀밥 밥사발 심리병 핑크색 시위자 시위자들 마리아 안나 레오 철수 영희 민수 민정 지민 지수 수진 민지 유진 현우 서연 김철수 김민수").split(" ");
  var PART = "(?:은|는|이|가|을|를|의|에|에서|에게|한테|께|께서|와|과|랑|이랑|하고|도|만|까지|부터|으로|로|보다|처럼|마다|밖에|이나|나|에는|에도|에서는|에서도|에만|뿐만|이다|다|이에요|예요|이예요|이랑|입니다|이었어요|였어요|이야|야|이라서|라서|이라고|라고|요|이고|인데|들|들은|들이|들을|씩)?";
  var EXTRA_RE = new RegExp("^(?:" + EXTRA.sort(function (a, b) { return b.length - a.length; }).join("|") + ")" + PART + "$");
  var OK = { "오늘따라": 1, "텐데요": 1, "텐데": 1, "혼자서도": 1, "아직까지": 1, "층간": 1, "치근": 1, "있": 1, "열두": 1, "어려서부터": 1, "드시지만": 1, "개씩": 1, "번씩": 1, "명씩": 1, "잔씩": 1, "마리씩": 1, "권씩": 1, "병씩": 1, "장씩": 1, "시간씩": 1, "살씩": 1, "분씩": 1, "반씩": 1, "반쯤": 1, "시쯤": 1, "시쯤에": 1, "번쯤": 1, "번쯤은": 1, "그뿐만": 1, "싶냐고": 1, "듯한다": 1, "풀어준다": 1, "하노라면": 1, "모를뿐더러": 1, "너가": 1, "둘이서": 1, "셋이서": 1, "넷이서": 1, "다섯이서": 1 };
  "어요 어 다 어서 습니다 고 는데 지만 으면 으니까 네요 을 던".split(" ").forEach(function (y) { OK["켰" + y] = 1; }); /* 켰어요 (2026-12-29) */

  /* Other ways a missing word may still be fine: any one group, all of its words known. */
  function tries(w) {
    var out = [], m;
    if ((m = /^(살|원|개월|층|시간)짜리(.*)$/.exec(w))) out.push([m[1], "아이" + (m[2] || "가")]); /* 세 살짜리 (2026-12-29) */
    if ((m = /^(.+느냐)(?:에|가|는|를|와|도|고|에만)$/.exec(w))) out.push([m[1]]);     /* 올라가느냐에 달렸다 */
    if ((m = /^(.+게)끔$/.exec(w))) out.push([m[1]]);                                /* 있게끔 */
    if ((m = /^(.+)뿐더러$/.exec(w))) out.push([m[1]]);                              /* 있을뿐더러 */
    if ((m = /^(.+다)거나$/.exec(w))) out.push([m[1]]);                             /* 공부한다거나 → 공부한다 (2026-12-29) */
    if ((m = /^갖다((?:주|준|줘|줬|줄|드).*)$/.exec(w))) out.push([m[1]]);           /* 갖다줬어요 */
    if ((m = /^(.+[가-힣])(?:질|질까요?|질게요?|집니다|집니까|지지만|지곤|지지요?|진다)$/.exec(w))) out.push([m[1] + "지는"]); /* 좋아질 → 좋아지는 */
    if ((m = /^(.{2,})(?:씩|들|쯤|쯤에|쯤은)$/.exec(w))) out.push([m[1]]);           /* 시간씩, 중요하다고들 */
    if ((m = /^(.{2,})(?:님께서|님의|님께|님이|님은|님도)$/.exec(w))) out.push([m[1]]);
    if ((m = /^(.{2,})(?:이나|뿐만|에다가?|에는|에라는|께서|이도)$/.exec(w))) out.push([m[1]]);
    if ((m = /^(.{2,})([드][려릴립렸리].*)$/.exec(w))) out.push([m[1], m[2]]);        /* 연락드리겠습니다 */
    if ((m = /^(.{2,})(하|할|합|한|해|했|되|될|됩|된|돼|됐|받)(.*)$/.exec(w))) {       /* 식사하실래요: 식사하다 is a word and 하실래요 is an ending */
      var base = /[되될됩된돼됐]/.test(m[2]) ? "되다" : m[2] === "받" ? "받다" : "하다";
      out.push(base === "받다" ? [m[1], m[2] + m[3]] : [m[1] + base, m[2] + m[3]]);
    }
    if ((m = /^(.+[가-힣])(?:대요?|대서|대도|댔어요?|답니다|단다)$/.exec(w)) && (m[1].charCodeAt(m[1].length - 1) - 44032) % 28 === 4) out.push([m[1] + "다"]); /* 보인대요 → 보인다 */
    if ((m = /^(.+)실래요?$/.exec(w))) out.push([m[1] + "세요"]);                     /* 하실래요 → 하세요 */
    /* no space before 있다/싶다/수 있다: we don't check spacing, but the word itself must be right (쉬고있다 fine, 쉰고있다 not) */
    if ((m = /^(.+고)((?:있|싶|계시|계세|계십).*)$/.exec(w))) out.push([m[1], m[2]]);
    if ((m = /^(.+)수((?:있|없).*)$/.exec(w)) && (m[1].charCodeAt(m[1].length - 1) - 44032) % 28 === 8) out.push([m[1], m[2]]);
    /* a helping verb written without the space (들어가보면, 놀러가거나) */
    if ((m = /^(.+[아어와워해여려가러])((?:보|봐|봤|볼|주|준|줘|줬|줄|가|간|갔|갈|버리|버렸|놓|놨|두|둬).*)$/.exec(w)) && m[2].length > 1) out.push([m[1], m[2]]);
    /* two nouns written together (봉사활동에) */
    for (var i = 2; i <= w.length - 2; i++) {
      var b = w.slice(i);
      if (/^(하|할|합|한|해|했|되|된|됐|돼|보다|이|었|았|였|에|으|지|다고|라고|도|는|은)/.test(b)) continue;
      if (/^(어요|아요|어서|아서|네요|세요|까요?|습니다|고|면|니까|려고|자|겠.*)$/.test(b)) continue; /* 만난어요 is not two nouns */
      if (w.slice(0, i).length >= 2 && b.length >= 2) out.push([w.slice(0, i) + "을|" + w.slice(0, i) + "를", b]);
    }
    return out;
  }

  var worker = null, state = "idle", seq = 0, waiting = {}, known = {};
  function off() { state = "off"; Object.keys(waiting).forEach(function (k) { waiting[k](null); }); waiting = {}; if (worker) worker.terminate(); worker = null; }
  function warm() {
    if (state !== "idle") return;
    if (!root.Worker || !root.DecompressionStream || !root.WebAssembly || !/^http/.test(location.protocol) ||
        (navigator.deviceMemory && navigator.deviceMemory < 2)) { state = "off"; return; }
    state = "loading";
    try {
      worker = new Worker("dict/worker.js", { type: "module" });
      worker.onerror = off;
      worker.onmessage = function (e) {
        var d = e.data;
        if (d.ready) { state = "ready"; return; }
        if (d.failed) { off(); return; }
        if (waiting[d.id]) { waiting[d.id](d.known); delete waiting[d.id]; }
      };
    } catch (err) { off(); }
  }
  /* A phone or Safari may stop a background worker: no answer in 10 seconds (30 while loading) → start it again, twice at most. */
  var restarts = 0;
  function ask(words) {
    return new Promise(function (done) {
      if (state === "idle") warm();
      if (state === "off") { done(null); return; }
      var id = ++seq; waiting[id] = done; worker.postMessage({ id: id, words: words });
      setTimeout(function () {
        if (!waiting[id]) return;
        delete waiting[id];
        if (restarts++ < 2) { if (worker) worker.terminate(); worker = null; state = "idle"; ask(words).then(done); }
        else { off(); done(null); }
      }, state === "ready" ? 10000 : 30000);
    });
  }
  function learn(words) {
    var need = words.filter(function (w, i) { return !(("$" + w) in known) && words.indexOf(w) === i; });
    if (!need.length) return Promise.resolve(true);
    return ask(need).then(function (r) { if (!r) return false; need.forEach(function (w, i) { known["$" + w] = r[i]; }); return true; });
  }
  function isKnown(w) { return known["$" + w]; }
  /* Words of the text that no rule accepts, in order. [] when all is fine or the check is off. */
  function unknown(text) {
    var words = (String(text).match(/[0-9A-Za-z]*[가-힣]+/g) || []).filter(function (w, i, a) {
      return !/^[0-9A-Za-z]/.test(w) && !OK[w] && !EXTRA_RE.test(w) && a.indexOf(w) === i;
    });
    /* "제 이름은 마리아예요", "민수 씨": a name is not a spelling question */
    if (/이름[은이]?\s/.test(text)) words = words.filter(function (w) { return !/(예요|이에요|입니다|라고|이야|야)$/.test(w); });
    words = words.filter(function (w) { return !new RegExp(w + "\\s?씨").test(text); });
    return learn(words).then(function (ok) {
      if (!ok) return [];
      var left = words.filter(function (w) { return !isKnown(w); });
      if (!left.length) return [];
      var t = left.map(tries), all = [];
      t.forEach(function (gs) { gs.forEach(function (g) { g.forEach(function (x) { all = all.concat(x.split("|")); }); }); });
      return learn(all).then(function (ok2) {
        if (!ok2) return [];
        return left.filter(function (w, i) {
          return !t[i].some(function (g) { return g.every(function (x) { return x.split("|").some(isKnown); }); });
        });
      });
    });
  }
  function list(x) { return String(x || "").match(/[0-9A-Za-z]*[가-힣]+/g) || []; }
  /* The words to point out in a checked sentence (plain = analyze(text) without a tone): unknown words the rules left alone,
     and words the rules changed whose new form is unknown too (어제 쉰고있다 → 쉰고있었다). */
  function suspects(text, plain) {
    var after = list(plain.correctedText);
    return Promise.all([unknown(text), unknown(plain.correctedText)]).then(function (r) {
      var odd = JE.analyzer && JE.analyzer.oddForm, own = list(text);
      var extra = odd ? own.filter(function (w, i) { return r[0].indexOf(w) < 0 && own.indexOf(w) === i && odd(w, own[i + 1]); }) : [];
      return r[0].concat(extra).filter(function (w) {
        if (after.indexOf(w) >= 0) return true;
        return plain.issues.some(function (it) {
          return list(it.wrong).indexOf(w) >= 0 && list(it.right).some(function (x) { return r[1].indexOf(x) >= 0; });
        });
      });
    });
  }
  JE.spell = { suspects: suspects, warm: warm, unknown: unknown, status: function () { return state; } };
})(this);
