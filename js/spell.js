/*
 * Word check (2026-12-28): finds words that are not in the Korean dictionary (dict/, see dict/README.txt).
 * It never corrects and never counts as a mistake: names, foreign words and rare words are often missing too.
 * The dictionary (about 1.2 MB) loads in a worker when the learner starts typing; if anything fails, the check is just off.
 */
(function (root) {
  "use strict";
  var JE = root.JE || (root.JE = {});

  /* Good words the dictionary lacks: foreign words, places, common names of things. Particles after them are fine too. */
  var EXTRA = ("리스크 버스킹 클렌징 케어 짚라인 커리어 타투 할로윈 꽃가게 포모도로 무자녀 가라테 래퍼 지드래곤 셀렝게 콕스바자르 세인트마틴 문화국 위치상 좋아요 셰프 멘토링 멘토 스터디 네트워킹 메시 투어 실버 고령층 젊은층 노년층 유병률 울란바타르 이니셔티브 스킬 레시피 상영회 형제간 고급차 신재생 저맥락 고맥락 오너 것뿐 멘탈 소셜 모차렐라 영등포 소울메이트 유산소 해약금 조미료 옷값 사용률 신시대 세르반테스 한국어능력시험 친엄마 아프로디테 페낭 나시르막 해운대 해동용궁사 쌤 열공 폰 스타일리시 베네치아 해례본 캠퍼스 " +
    "알람 텀블러 테이블 페이스북 인스타그램 인스타 유튜브 유튜버 틱톡 카카오톡 카톡 라인 넷플릭스 구글 네이버 트위터 " +
    "아이돌 케이팝 팬미팅 콘서트 굿즈 세븐틴 방탄소년단 블랙핑크 빅뱅 빅스 엑소 트와이스 뉴진스 스트레이키즈 아이브 에스파 포켓몬 " +
    "명동 홍대 강남 이태원 신촌 신천 합정 성수 잠실 여의도 종로 동대문 남대문 인사동 북촌 해운대 " +
    "하노이 호치민 다낭 냐짱 방콕 치앙마이 도쿄 오사카 교토 후쿠오카 삿포로 베이징 상하이 홍콩 마카오 타이베이 싱가포르 쿠알라룸푸르 마닐라 세부 자카르타 발리 뭄바이 델리 " +
    "런던 파리 베를린 로마 마드리드 바르셀로나 모스크바 뉴욕 시카고 보스턴 시애틀 하와이 토론토 밴쿠버 시드니 멜버른 " +
    "말레이시아 필리핀 인도네시아 베트남 태국 캄보디아 미얀마 라오스 몽골 우즈베키스탄 카자흐스탄 네팔 스리랑카 방글라데시 스웨덴 노르웨이 핀란드 덴마크 " +
    "쌀국수 분짜 반미 마라탕 훠궈 똠얌꿍 락사 버블티 카페라테 카페라떼 아메리카노 라떼 스무디 초콜릿 망고 바닐라 파스타 스파게티 " +
    "비행기표 버스표 기차표 영화표 와이파이 이어폰 블루투스 키오스크 앱 어플 이모티콘 브이로그 웹툰 레전드 텐데 어학당 오버워치 스튜디오 루돌프 " +
    "누군가 사감 사감님 먹방 흰밥 혼밥 찹쌀밥 밥사발 심리병 핑크색 시위자 시위자들 마리아 마이클 케이 제임스 데이비드 토마스 사라 에밀리 소피아 안나 레오 철수 영희 민수 민정 지민 지수 수진 민지 유진 현우 서연 김철수 김민수").split(" ");
  var PART = "(?:은|는|이|가|을|를|의|에|에서|에게|한테|께|께서|와|과|랑|이랑|하고|도|만|까지|부터|으로|로|보다|처럼|마다|밖에|이나|나|에는|에도|에서는|에서도|에만|뿐만|이다|다|이에요|예요|이예요|이랑|입니다|이었어요|였어요|이야|야|이라서|라서|이라고|라고|요|이고|인데|들|들은|들이|들을|씩)?";
  var EXTRA_RE = new RegExp("^(?:" + EXTRA.sort(function (a, b) { return b.length - a.length; }).join("|") + ")(?:들)?" + PART + "$");
  var OK = { "그치만": 1, "그럼요": 1, "그러게요": 1, "그쵸": 1, "춥대요": 1, "뭘로": 1, "그러니깐": 1, "그러잖아도": 1, "오늘따라": 1, "텐데요": 1, "텐데": 1, "혼자서도": 1, "아직까지": 1, "층간": 1, "치근": 1, "있": 1, "열두": 1, "어려서부터": 1, "드시지만": 1, "개씩": 1, "번씩": 1, "명씩": 1, "잔씩": 1, "마리씩": 1, "권씩": 1, "병씩": 1, "장씩": 1, "시간씩": 1, "살씩": 1, "분씩": 1, "반씩": 1, "반쯤": 1, "시쯤": 1, "시쯤에": 1, "번쯤": 1, "번쯤은": 1, "그뿐만": 1, "싶냐고": 1, "듯한다": 1, "풀어준다": 1, "하노라면": 1, "모를뿐더러": 1, "너가": 1, "둘이서": 1, "셋이서": 1, "넷이서": 1, "다섯이서": 1 };
  "어요 어 다 어서 습니다 고 는데 지만 으면 으니까 네요 을 던".split(" ").forEach(function (y) { OK["켰" + y] = 1; }); /* 켰어요 (2026-12-29) */

  /* Other ways a missing word may still be fine: any one group, all of its words known. */
  function tries(w) {
    var out = [], m;
    /* 아무하고나, 게임했어 (2027-01-01) */
    /* 시간 절약뿐, 열쇠라고도, 있다더라, 팔로우하고, 며칠간 (2027-01-01) */
    if ((m = /^(.{2,})뿐$/.exec(w)) || (m = /^(.{2,}?)이?라고도$/.exec(w)) || (m = /^(.+다)더라(고요?)?$/.exec(w)) || (m = /^(며칠|몇년|수년|한동안)간(은|의)?$/.exec(w))) out.push([m[1]]);
    if ((m = /^(?:팔로우|오픈|클릭|다운로드|업로드|버스킹)([하해했할한합].*)$/.exec(w))) out.push(["공부" + m[1]]);
    if ((m = /^(.+)에게서(도|는)?$/.exec(w))) out.push([m[1] + "에게"]);
    /* 너한테만, 너랑은, 서울에서부턴, 하니깐, 온댔어요, 먹재요, 어디냬요, 하랬어요, 방학때, 어릴땐, 어딜가요 (2027-01-01) */
    if ((m = /^(.+(?:한테|에게|랑|하고|에서))(?:만|은|는|도|부턴|까진)$/.exec(w)) || (m = /^(.{2,})(?:때|땐|때는|때마다|때도)$/.exec(w)) || (m = /^(?:어딜|뭘|누굴)(.{2,})$/.exec(w))) out.push([m[1]]);
    if ((m = /^(.+니)깐$/.exec(w))) out.push([m[1] + "까"]);
    if ((m = /^(.+)댔(?:어요?|다|습니다|는데)$/.exec(w))) out.push([m[1] + "다"]);
    if ((m = /^(.+)재(?:요|서)?$/.exec(w))) out.push([m[1] + "자"]);
    if ((m = /^(.+)냬(?:요|서)?$/.exec(w))) out.push([m[1] + "냐"]);
    if ((m = /^(.+)랬(?:어요?|다|습니다|는데)$/.exec(w))) out.push([m[1] + "라"]);
    if ((m = /^(.{1,}만)은$/.exec(w))) out.push([m[1]]); /* 밥만은 */
    if ((m = /^(.+)하고나$/.exec(w))) out.push([m[1]]);
    if ((m = /^(?:게임|데이트)([하해했할한합].*)$/.exec(w))) out.push(["공부" + m[1]]);
    /* everyday words the dictionary lacks (2026-12-30 full test): 별로예요, 데려다줬어요, 갔다왔어요, 회식해요, 켰거든요 */
    if (/^별로(예요|야|였어요?|입니다|네요?|잖아요?|거든요?|라서|라고|지만|인데요?)$/.test(w) || /^(데려|모셔|바래|태워|가져|갖)다(주|준|줄|줘|줬|드리|드려|드렸|드릴)/.test(w) || /^(갔다|왔다)(왔|와|오|온|올|옵|갔|가|간|갈)/.test(w) || /^회식(하|해|했|합|한|할)/.test(w) || /^켰(잖|거든|지|죠|었|네|던|을|는|고|으)/.test(w)) return [[]];
    if (/^(열|스물|서른|마흔|쉰|예순|일흔|여든|아흔)(하나|한|둘|두|셋|세|넷|네|다섯|여섯|일곱|여덟|아홉)(이|을|은|도|만|이서)?$/.test(w) ||
        /^[일이삼사오육칠팔구십백천만]*[일이삼사오육칠팔구십백천만유시](일|월|년|분|시|층|번|호|원|개월)(이에요|입니다|이야|이다|에|에는|까지|부터|은|이|을|도|쯤|째)?$/.test(w) ||
        /^(년|개월|달|주|일|시간|분|층|살|원|명)(째|쯤|씩)(이에요|예요|입니다|에|에는|은|는|로)?$/.test(w) || /^(켜|꺼)져(서|도|요|야)?$/.test(w) || /^(드|주무|계)(십시오|십니다|십니까)$/.test(w) || /^스캔(하|해|했|합|한|할)/.test(w) || /^(저|나|너|우리)만(은|이|의|을|도)$/.test(w)) return [[]];
    if ((m = /^(.*[좋많싫없있같맛크작높])대(요|서)?$/.exec(w))) out.push([m[1] + "다"]);          /* 좋대요 → 좋다 */
    if ((m = /^(.+다)(니까요?|면서요?|던데요?|더니)$/.exec(w))) out.push([m[1]]);               /* 온다니까 → 온다 */
    if ((m = /^(.+[아어해와워려져라]서)(가|는|도|만|인지)$/.exec(w))) out.push([m[1]]);        /* 없어서가 아니라 */
    if ((m = /^(.+에서)나$/.exec(w))) out.push([m[1]]);                 /* 지하철에서나 버스에서나 (2026-12-31) */
    if ((m = /^(.*[있없])(거니와|으면야)$/.exec(w))) out.push([m[1] + "다"]);
    if ((m = /^(.+니다)라고$/.exec(w))) out.push([m[1]]);                /* 좋겠습니다라고 */
    if ((m = /^(.*[보지골발알찾사해])(여|어|라|려|아)?(준|줄|주는)$/.exec(w)) && /^(보여|지어|골라|발라|알려|찾아|사|해)$/.test(m[1] + (m[2] || ""))) out.push(["아이"]);
    if (/^(어떤지|왜인지|누군지|뭔지)(를|도|는|가)$|^게임(하는|하면|하다|하고|해서|했어요|해요|할|한)$|^빡(세게|센|세다)$|^영민(한|하다|하고)$|^다왔(어요|거든요|다|습니다)$/.test(w)) out.push(["아이"]);
    if ((m = /^(.+)에다가?$/.exec(w))) out.push([m[1]]);                /* 밥에다가 (2026-12-30) */
    if ((m = /^(.{2,})(이라도|라도|부터|에서부터)$/.exec(w))) out.push([m[1]]);                /* 조금씩이라도, 집에서부터 */
    if ((m = /^(.+)(으시|시)(지만|는데|고|면|니까|네요|죠|지요)$/.exec(w))) out.push([m[1] + (m[2] === "으시" ? "으세요" : "세요")]);
    if ((m = /^(살|원|개월|층|시간)짜리(.*)$/.exec(w))) out.push([m[1], "아이" + (m[2] || "가")]); /* 세 살짜리 (2026-12-29) */
    if ((m = /^(.+느냐)(?:에|가|는|를|와|도|고|에만)$/.exec(w))) out.push([m[1]]);     /* 올라가느냐에 달렸다 */
    if ((m = /^(.+게)끔$/.exec(w))) out.push([m[1]]);                                /* 있게끔 */
    if ((m = /^(.+)뿐더러$/.exec(w))) out.push([m[1]]);                              /* 있을뿐더러 */
    if ((m = /^(.+?)이?라(든가|든지)$/.exec(w))) out.push([m[1]]);                    /* 학비라든가 (2026-12-31) */
    if ((m = /^(.+)겠거니$/.exec(w))) out.push([m[1] + "겠다"]);                    /* 깨끗하겠거니 (2026-12-31) */
    if ((m = /^(.*[있없겠])건만$/.exec(w))) out.push([m[1] + "지만"]);                /* 있건만 */
    if ((m = /^(.+)하려거든$/.exec(w))) out.push([m[1] + "하려고"]);
    if ((m = /^(.+니다)만$/.exec(w)) || (m = /^(.+면)은$/.exec(w))) out.push([m[1]]); /* 보았습니다만, 하면은 */
    if ((m = /^(.+)리라는$/.exec(w))) out.push([m[1] + "니까"]);                     /* 많아지리라는 */
    if (/^(하려거든|교수님|만들어갈|오래오래|예뻐진|끼친다면야)$|^(외모지상주의|인출기|무슬림|캠핑카)(가|를|는|에서|이|이다|이니까|들이?)?$|^(있|없|좋|많)냐고$|한테서(도|는)$/.test(w)) out.push(["나무"]);
    if ((m = /^(.*(?:니|인데))만큼$/.exec(w))) out.push([m[1] + "까"]);              /* 원인이니만큼 */
    if ((m = /^(.+[아어해와워려]지)면서도?$/.exec(w))) out.push([m[1] + "는"]);     /* 약해지면서 */
    if (/^(함께라면|아직까지는?|지금까지와|알려준|알려줄)$|^(것|이것|그것)만큼은$|^호텔리어(가|로|는|를)?$/.test(w)) out.push(["나무"]);
    if ((m = /^(먹|읽|찾|받|앉|입)냐고$/.exec(w))) out.push([m[1] + "는"]);
    if (w === "멈춰섭니다") out.push(["멈춰"]);
    if ((m = /^(.*[아어와워해여려가러내])((?:줍|드립|줄게|드릴게).*)$/.exec(w)) && m[1].length) out.push([m[1] === "보내" ? "보내다" : m[1], m[2]]); /* 해줍니다, 보내줄게 */
    if ((m = /^(짜증|유학)(나|가)(요?)$/.exec(w))) out.push([m[1] + (m[2] === "나" ? "이" : "을")]);
    if ((m = /^(.*려)야$/.exec(w))) out.push([m[1] + "고"]);                        /* 먹으려야 (2026-12-31) */
    if ((m = /^(.+다)(거나|든가|든지)$/.exec(w))) out.push([m[1]]);                             /* 공부한다거나 → 공부한다 (2026-12-29) */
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
  /* Safety net (2026-12-31): before an answer is shown, look up every word the rules changed. A new form that is not a word is
     blocked in the analyzer (kept in this browser), so the learner never sees a made-up word as the correction. */
  var BLOCK_KEY = "nk_blocked_v1", blockedList = [];
  try { blockedList = JSON.parse(root.localStorage.getItem(BLOCK_KEY) || "[]"); if (!Array.isArray(blockedList)) blockedList = []; } catch (e) { blockedList = []; }
  if (blockedList.length && JE.analyzer && JE.analyzer.setBlocked) JE.analyzer.setBlocked(blockedList);
  var ENDP = /^(은|는|이|가|을|를|와|과|랑|이랑|로|으로|에|에서|에게|한테|께|도|만|의|라서|이라서|예요|이에요|야|이야|입니다|이다|다)$/;
  function sameStem(a, b) { /* 마이클가 → 마이클이: only the particle changed, the name itself is not our question */
    for (var i = Math.min(a.length, b.length); i > 0; i--) if (a.slice(0, i) === b.slice(0, i)) break;
    for (; i > 0; i--) if (ENDP.test(a.slice(i)) && ENDP.test(b.slice(i))) return true;
    return false;
  }
  function badChanges(text, sits) {
    var AN = JE.analyzer, all = [];
    sits.forEach(function (sit) { AN.changedWords(AN.analyze(text, sit)).forEach(function (c) { if (!sameStem(c.was, c.now)) all.push(c); }); });
    if (!all.length) return Promise.resolve([]);
    return unknown(all.map(function (c) { return c.now; }).join(" ")).then(function (bad) {
      return all.filter(function (c) { return bad.indexOf(c.now) >= 0; }).map(function (c) { return c.was + ">" + c.now; });
    });
  }
  /* Resolves when the answer may be shown (at most `ms` later: a slow phone is not kept waiting). */
  function guard(text, sits, ms) {
    if (!JE.analyzer || !JE.analyzer.changedWords || state === "off") return Promise.resolve(false);
    return Promise.race([badChanges(text, sits), new Promise(function (d) { setTimeout(function () { d([]); }, ms || 2500); })]).then(function (bad) {
      bad = bad.filter(function (k, i) { return bad.indexOf(k) === i && blockedList.indexOf(k) < 0; });
      if (!bad.length) return false;
      blockedList = blockedList.concat(bad).slice(-300);
      try { root.localStorage.setItem(BLOCK_KEY, JSON.stringify(blockedList)); } catch (e) {}
      JE.analyzer.setBlocked(blockedList);
      return true;
    }, function () { return false; });
  }
  JE.spell = { known: function (ws) { return learn(ws).then(function () { return ws.filter(isKnown); }); }, guard: guard, badChanges: badChanges, suspects: suspects, warm: warm, unknown: unknown, status: function () { return state; } };
})(this);
