/*
 * analyzer.js — rule-based particle (조사) and ending (어미) checker.
 *
 * This is NOT AI. It is a small set of hand-written rules so the site works
 * before the AI judging step exists. Every issue carries a `confidence`
 * ("high" or "low"); low-confidence issues are shown as "needs review".
 *
 * Works in the browser (window.JE.analyzer) and in Node (module.exports),
 * so tests/run-tests.js can run it without a browser.
 */
(function (root) {
  "use strict";

  /* ---------- Hangul helpers ---------- */
  var JONG_L = 8, JONG_B = 17, JONG_S = 19, JONG_SS = 20, JONG_N = 4;

  function isH(ch) {
    if (!ch) return false;
    var c = ch.charCodeAt(0);
    return c >= 0xAC00 && c <= 0xD7A3;
  }
  function parts(ch) {
    var c = ch.charCodeAt(0) - 0xAC00;
    return { cho: Math.floor(c / 588), jung: Math.floor((c % 588) / 28), jong: c % 28 };
  }
  function mk(cho, jung, jong) {
    return String.fromCharCode(0xAC00 + (cho * 21 + jung) * 28 + jong);
  }
  function last(s) { return s.charAt(s.length - 1); }
  function hasFinal(ch) { return isH(ch) && parts(ch).jong !== 0; }
  function withJong(ch, jong) { var p = parts(ch); return mk(p.cho, p.jung, jong); }
  /* ㅏ(0) or ㅗ(8) in a syllable decides 아 vs 어 */
  function brightVowel(ch) { var j = parts(ch).jung; return j === 0 || j === 8 || j === 2; } /* 얇아, 얕아 (2027-01-01) */

  /* ---------- Verb / adjective conjugation ---------- */

  /* Irregular stems whose past form can't be built by the vowel rules. */
  var PAST_IRREGULAR = {
    "섧": "설웠", "붇": "불었", "눋": "눌었", "듣": "들었", "걷": "걸었", "묻": "물었", "싣": "실었", "깨닫": "깨달았",
    "돕": "도왔", "곱": "고왔",
    "짓": "지었", "낫": "나았", "붓": "부었", "잇": "이었",
    "따르": "따랐", "치르": "치렀", "들르": "들렀", "푸르": "푸르렀",
    "그렇": "그랬", "이렇": "이랬", "저렇": "저랬", "어떻": "어땠", "하얗": "하얬", "파랗": "파랬", "빨갛": "빨갰", "노랗": "노랬", "까맣": "까맸", "긋": "그었", "젓": "저었"
  };
  /* ㅂ-irregular stems (ㅂ → 우/워). 돕/곱 are listed above. */
  var B_IRREGULAR = /(롭|스럽|밉|부드럽|두껍|가렵|어둡|싱겁|지겹|아깝|어지럽|간지럽|미끄럽|아쉽|그립|춥|덥|어렵|쉽|맵|가깝|무겁|가볍|귀엽|즐겁|반갑|아름답|고맙|굽|눕|(?:^|[^수어])줍|부럽|시끄럽|더럽|뜨겁|차갑|무섭|깝|렵|겹|엽|껍|텁|땁|겁|럽|롭|답|랍|납|미덥|우습|섭|갑|따습|아니꼽)$/;

  /* Returns the past stem ending in ㅆ (만나 → 만났, 듣 → 들었), or null. */
  function pastStem(stem) {
    if (!stem) return null;
    if (/^(동트|움트|싹트|크나크)$/.test(stem)) return stem.slice(0, -1) + (/트$/.test(stem) ? "텄" : "컸");
    for (var k in PAST_IRREGULAR) {
      if (k === "그렇" && /(둥|덩)그렇$/.test(stem)) continue; /* 둥그렇 → 둥그레 */
      if (stem.slice(-k.length) === k) return stem.slice(0, -k.length) + PAST_IRREGULAR[k];
    }
    var l = last(stem), head = stem.slice(0, -1);
    if (!isH(l)) return null;
    if (l === "하") return head + "했";
    var p = parts(l);
    if (p.jong === JONG_B && B_IRREGULAR.test(stem)) return head + withJong(l, 0) + "웠";
    /* 동그랗 → 동그랬, 뿌옇 → 뿌옜, 시커멓 → 시커멨 (2027-01-01) */
    if (head && /[랗얗옇맣멓겋갛렇]$/.test(stem)) return head + mk(p.cho, /^(아무|그|이|저|요|고|조)렇$/.test(stem) ? 1 : { 0: 1, 2: 3, 4: 5, 6: 7 }[p.jung], JONG_SS);
    /* 르-irregular: 모르 → 몰랐, 부르 → 불렀 */
    if (l === "르" && head.length && isH(last(head)) && parts(last(head)).jong === 0) {
      var prev = last(head);
      return head.slice(0, -1) + withJong(prev, JONG_L) + (brightVowel(prev) ? "랐" : "렀");
    }
    if (p.jong !== 0) return stem + (brightVowel(l) ? "았" : "었");
    switch (p.jung) {
      case 0: case 1: case 4: case 5: case 6: return head + mk(p.cho, p.jung, JONG_SS); /* ㅏ ㅐ ㅓ ㅔ ㅕ */
      case 8: return head + mk(p.cho, 9, JONG_SS);   /* ㅗ → ㅘ  보 → 봤 */
      case 11: return head + mk(p.cho, 10, JONG_SS); /* ㅚ → ㅙ  되 → 됐 */
      case 13: return head + mk(p.cho, 14, JONG_SS); /* ㅜ → ㅝ  배우 → 배웠 */
      case 20: return head + mk(p.cho, 6, JONG_SS);  /* ㅣ → ㅕ  마시 → 마셨 */
      case 18: /* ㅡ → ㅏ/ㅓ by the previous syllable: 바쁘 → 바빴, 쓰 → 썼 */
        var bright = head.length && isH(last(head)) && brightVowel(last(head));
        return head + mk(p.cho, bright ? 0 : 4, JONG_SS);
      case 16: case 19: return stem + "었";          /* ㅟ ㅢ  쉬 → 쉬었 */
      default: return null;
    }
  }

  /* -는데 drops the ㄹ of ㄹ-stems: 놀다 → 노는데. Map the dropped form back. */
  var B_NIDA_L = { "빠": "빨", "기": "길", "머": "멀", "노": "놀", "만드": "만들", "아": "알", "여": "열", "우": "울", "파": "팔", "부": "불", "도": "돌", "미": "밀",
    "드": "들", "힘드": "힘들", "줄어드": "줄어들", "흔드": "흔들", "잠드": "잠들", "푸": "풀", "버": "벌", "다": "달", "써": "썰", "드무": "드물" };
  var HON_L_MORE = {};
  var L_DROP = { "노": "놀", "만드": "만들", "아": "알", "여": "열", "우": "울", "파": "팔", "거": "걸", "부": "불" };

  /* Adjectives take -(으)ㄴ데, not -는데. Listed stems only, to stay safe. */
  var ADJECTIVES = [
    "좋", "많", "작", "높", "넓", "괜찮", "싫", "짧", "같", "춥", "덥", "어렵", "쉽", "맵",
    "가깝", "무겁", "가볍", "귀엽", "즐겁", "반갑", "예쁘", "바쁘", "아프", "슬프", "기쁘", "크",
    "비싸", "싸", "피곤하", "조용하", "따뜻하", "시원하", "행복하", "친절하", "깨끗하", "복잡하",
    "멀", "길", "달", "빠르", "다르", "느리", "건강하", "유명하", "편하", "불편하", "고프", "싶", "아쉽", "그립", "나쁘", "부드럽", "아름답", "어둡", "두껍", "외롭", "시끄럽", "더럽", "뜨겁", "차갑"
  ];
  function isAdjective(stem) {
    for (var i = 0; i < ADJECTIVES.length; i++) if (stem === ADJECTIVES[i] || stem.slice(-ADJECTIVES[i].length) === ADJECTIVES[i] && ADJECTIVES[i].length >= 2) return true;
    return false;
  }
  /* 2026-11-30: words that may sit between a noun and its predicate, and "is this word an adjective form?" */
  /* Verbs whose -아/어서 reason is a finished event (감기에 걸려서 → 걸렸으니까). A whitelist: weather, states and
     unknown verbs keep the present -(으)니까 (비가 와서 → 오니까, 길이 막혀서 → 막히니까). */
  var DONE_VERBS = /^(놓치|깨지|고장나|걸리|늦|합격하|불합격하|싸우|그치|남|다치|잃어버리|잊어버리|말하|끝나|떨어지|도착하|시작하)$/;
  var ADVERBS = /^(너무|더|제일|가장|정말|진짜|아주|좀|잘|많이|조금|꽤|참|무척|엄청|되게)$/;
  var ADJ_STEMS = ["맛있", "재미있", "멋있", "맛없", "재미없", "되"].concat(ADJECTIVES);
  function adjWord(word) {
    var wd = String(word || "").replace(/[.,!?~]+$/, "");
    for (var i = 0; i < ADJ_STEMS.length; i++) {
      var a = ADJ_STEMS[i], f = a === "되" ? "돼" : inf(a);
      if (a.length < 2 && !/^(되|좋|많|작|높|넓|짧|춥|덥|맵|멀|싫)$/.test(a)) continue; /* other 1-syllable stems (길, 달, 싸, 크) clash with nouns/verbs */
      if (f && (wd === f || wd === f + "요" || wd === f + "서" || wd === f + "도")) return true;
      if (wd === a + "습니다" || wd === a + "다" || wd === a + "지만") return true;
      var pa = a.length >= 2 || /^(많|좋|싫)$/.test(a) ? pastStem(a) : null; /* 쓰레기를 많았다 (2026-12-08 review) */
      if (pa && (wd === pa + "다" || wd === pa + "어요" || wd === pa + "습니다" || wd === pa + "어")) return true;
    }
    return false;
  }
  /* Adjective + -(으)ㄴ데: 좋 → 좋은데, 크 → 큰데, 춥 → 추운데, 멀 → 먼데 */
  function adjNde(stem) {
    var l = last(stem), head = stem.slice(0, -1), p = parts(l);
    if (p.jong === JONG_B && B_IRREGULAR.test(stem)) return head + withJong(l, 0) + "운데";
    if (p.jong === JONG_L) return head + withJong(l, JONG_N) + "데";
    if (p.jong === 0) return head + withJong(l, JONG_N) + "데";
    return stem + "은데";
  }

  /* ---------- Word lists ---------- */
  var PARTICLES = ["에서", "에게", "한테", "부터", "까지", "으로", "이랑", "하고", "에", "를", "을", "은", "는", "이", "가", "도", "와", "과", "랑", "의", "로", "만"];

  /* Words that end like a particle but aren't one (highlighting only). */
  var NOT_PARTICLE = {
    "체이": 1, "아이": 1, "나이": 1, "오이": 1, "사이": 1, "차이": 1, "많이": 1, "같이": 1, "똑같이": 1, "높이": 1,
    "길이": 1, "깊이": 1, "넓이": 1, "없이": 1, "어린이": 1, "고양이": 1, "원숭이": 1, "놀이": 1,
    "정도": 1, "온도": 1, "포도": 1, "지도": 1, "속도": 1, "태도": 1, "제도": 1, "인도": 1,
    "회의": 1, "주의": 1, "도로": 1, "서로": 1, "바로": 1, "새로": 1, "주로": 1, "진로": 1,
    "사과": 1, "결과": 1, "효과": 1, "학과": 1, "과": 1, "마을": 1, "가을": 1, "노을": 1, "하늘": 1,
    "그만": 1, "이만": 1, "하지만": 1, "그렇지만": 1,
    /* 모으다 / ㅅ-irregular verbs before a noun: 모은 돈, 지을 집 (learner corpus, 2026-12-04). 나은 / 나을: see 더 나은 below */
    "모은": 1, "모을": 1, "지은": 1, "지을": 1, "이은": 1, "이을": 1, "그은": 1, "그을": 1, "부은": 1, "부을": 1
  };
  /* Nouns that really end in 가 after a consonant (작가 = writer, not 작 + 가). */
  /* Words that really end in 이 after a vowel, so 이 is not a particle there. */
  var I_WORDS = /(데이|하이|아이|오이|나이|사이|차이|어린이|가까이|로이|고이|보이|쓰이|모이|누이|^디제이|^브이제이|^제이(?!$)|^그이|^저이|플레이|스프레이|하노이|오토바이|하와이|파이|타이|바이|헤이|게이|웨이|에세이|오디세이|엑스레이|릴레이|봅슬레이|디스플레이|갈릴레이|헤이세이|케이|더치페이|(?:밸런타인|발렌타인|화이트|크리스마스)데이|에이|드라이|후라이|프라이|플라이|사무라이|상하이|우루과이|파라과이|티브이|톨스토이|어버이|넝마주이|대동소이|유일무이|추이|기꺼이|^재이|(?:꼬치|생선|통|통닭|닭|갈비|고기|삼겹살|오징어|조개|고구마|초벌|숯불|소금)구이|^구이)$/; /* 에세이, 엑스레이, 생선구이 (2026-12-29); not 친구 + 이 */ /* 자유로이, 하노이 (2026-12-04 corpus) */
  /* 저/나/너 + 가 → 제가/내가/네가 (the pronoun itself changes). */
  var PRON_GA = { "저": "제", "나": "내", "너": "네" };
  /* Nouns ending in 받침 that learners write with 는 (이름는 → 이름은). Only these are
     judged, because 받침 + 는 is usually a verb ending (먹는, 있는, 읽는).
     Left out on purpose: nouns that are also verb stems (신, 안, 감, 빗).
     집 is low confidence because 집는 can be the verb 집다 (to pick up). */
  var NEUN_NOUNS = /^(?:.*님|.*생|이름|사람|책|방|밥|물|집|돈|옷|손|발|빵|컵|펜|문|산|강|길|봄|여름|겨울|가을|날|오늘|내일|주말|시간|가방|한국|한국말|서울|부산|음식|음악|수업|가족|남편|아들|딸|형|공원|식당|병원|은행|사진|생일|직업|꿈|맛|저녁|점심|아침|시험|문법|발음|영화관|지하철|핸드폰|전화|회사원|선물|상황)$/;
  var GA_NOUNS = /(^생가|주택가|번화가|대학가|상점가|식당가|유흥가|먹자골목가|작가|국가|평가|참가|증가|물가|전문가|음악가|정치가|사업가|예술가|소설가|건축가|발명가|화가|작곡가|연주가|평론가|사진가|운동가|혁명가|기업가|자본가|탐험가|만화가|미술가|성악가|단가|대가|장가|뭔가|누군가|언젠가|어딘가|무언가|바닷가|강가|냇가|창가|호숫가|우물가|갯가|해변가|시냇가|골목가|영양가|물가|평균가)$/;

  var PAST_WORDS = /어제|그저께|그제|지난|아까|작년|재작년|어렸을|옛날|방금|그때/;
  var PAST_WORDS_SURE = /어제|그저께|그제|지난|아까|작년|재작년|어렸을|옛날|방금/; /* 그때 can also be a future "then" (2026-12-04 corpus) */
  /* Words that usually start telling news about a recent day (not a shared memory). */
  var NEWS_WORDS = /어제|그저께|그제|아까|방금|주말|오늘/;
  var FUTURE_WORDS = /(^|\s)(내일|모레|내년|다음 ?주|다음 ?달|나중에)/;

  /* Counts and counters (사과 세 개를) */
  var COUNT_WORDS = /^([0-9]+|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|스무|몇|여러)$/;
  /* Things that must not get -(으)시- (커피가 나오셨습니다 ✕) and the plain forms */
  var THINGS = /^(커피|음료|음식|주문|주문하신 ?메뉴|메뉴|물건|택배|가격|사이즈|영수증|계산|자리|라떼|케이크|요리|상품|제품|아메리카노|카푸치노|에스프레소|[가-힣]+라떼|녹차|주스|빵|피자|치킨|햄버거|스테이크|냉면|국수|김밥|[가-힣]*(볶음밥|비빔밥|찌개))$/;
  var HON_THING = { "나오셨습니다": "나왔습니다", "나오셨어요": "나왔어요", "나오세요": "나와요", "나오십니다": "나옵니다",
    "되셨습니다": "됐습니다", "되셨어요": "됐어요", "되세요": "돼요", "되십니다": "됩니다" };

  /* 시간이 계세요? → 있으세요? (2027-01-01): 계시다 is for a person who is somewhere; a thing someone has takes 있으시다 */
  var HAVE_THING = /^(시간|질문|약속|문제|일정|계획|관심|여유|볼일|용무|예약|회의|수업|경험|취미|고민|걱정|의견|생각|말씀|돈|카드|쿠폰|표|티켓|우산|펜|영수증|명함|여권|신분증|점)$/;
  function notStay(v) { var m = v.match(/^계(세요|시[가-힣]*|십니[가-힣]+|신[가-힣]*|셔[가-힣]*|셨[가-힣]+|실[가-힣]*)$/); return m ? "있으" + m[1].replace(/^시는/, "신") : null; }

  /* Places + an action verb → 에서 (학교에 공부해요 → 학교에서 공부해요) */
  var PLACES = /^(학교|집|회사|도서관|길|거리|카페|커피숍|식당|공원|시장|가게|방|교실|헬스장|체육관|백화점|은행|병원|학원|편의점|마트|영화관|회의실|사무실|부엌|기숙사|한국|서울|부산|일본|중국|미국|바다|호텔|공항|요가원|스튜디오|소파|침대|거실|안방|[가-힣]{2,}역)$/;
  var ACTIONS = /^(공부|일[하해했합]|먹|놀|운동|읽|배[우워웠]|가르(?:쳐요$|쳤|칩니다|치고$)|쉬|요리|마[시셔셨]|만[나났]|기다[리려렸]|노래|춤|샤워|산책|쇼핑|청소|일을|책을|밥을|커피를|요가|필라테스|수업|아르바이트|알바|자고$|자요$|잤|잡니다|자는$|뛰(?!어[가갔갈오왔올들])|뛴|뜁|달리|달려(?![가갔갈오왔올])|달렸)/; /* 뛰다·달리다 (2026-12-15 owner test: 공원에 뛰다 → 공원에서); 뛰어가다·달려오다 are motion */

  /* Request / suggestion endings. 세요 alone can also be an honorific statement, so it is low confidence. */
  var COMMAND_STRONG = /(십시오|마세요|마십시오|하자|자|자요|어라|아라|해라)$/;
  /* 갑시다, 먹읍시다 (let's): the syllable before 시다 has ㅂ. 마시다 / 모시다 are plain verbs (2026-12-04 corpus). */
  function letsEnding(w) { return /시다$/.test(w) && w.length >= 3 && isH(w.charAt(w.length - 3)) && parts(w.charAt(w.length - 3)).jong === JONG_B; }
  /* Someone honoured is the subject (할머니는 … 주무세요): -(으)세요 is an honorific statement, not a request. */
  var HON_PERSON = /^(할머니|할아버지|어머니|아버지|부모님|선생님|교수님|사장님|부장님|손님|어르신|엄마|아빠)(께서|께서는|는|은|가|이|도|하고|랑|와|과)$/;
  var COMMAND_WEAK = /세요$/;

  /* Words ending in 서 that are not "reason" -아/어서: conjunctions, nouns, and
     verbs where -아/어서 usually means "and then" (가서 공부하세요 is correct). */
  var NOT_SEO = /^(그래서|이래서|저래서|그러니까)$|과서$|^(나|들어|올라|내려|데려|가져|찾아)?가서$|^(만나서|앉아서|서서|일어나서|만들어서|씻어서|사서|찾아서|와서|나와서|들어와서|조심해서|열어서|나가서|모아서|모여서|합쳐서|합해서|나눠서|나누어서|협력해서|힘내서|줄여서|이용해서|활용해서|사용해서|서둘러서)$/; /* 조심해서 가세요 = carefully (2026-11-30 100-sentence test) */

  /* Contracted -아/어서 forms whose stems can't be read from the vowel alone. */
  var SEO_EXCEPTIONS = {
    "바빠": "바쁘", "아파": "아프", "고파": "고프", "슬퍼": "슬프", "기뻐": "기쁘", "예뻐": "예쁘",
    "커": "크", "써": "쓰", "꺼": "끄", "떠": "뜨", "몰라": "모르", "달라": "다르", "빨라": "빠르",
    "불러": "부르", "추워": "추우", "더워": "더우", "어려워": "어려우", "쉬워": "쉬우", "매워": "매우",
    "무거워": "무거우", "가까워": "가까우", "들어": null, "걸어": null
  };

  /* Endings to highlight (purple). Order matters only for the shared tail. */
  var ENDINGS = /(?:(?:았|었|했|였|겠)?(?:어요|아요|해요|여요|워요|와요|어서|아서|해서|었는데|았는데|습니다)|세요|으세요|이에요|예요|에요|으니까|니까|으면|면서|지만|습니다|니다|는데|은데)$/;

  /* ---------- Situation reading ---------- */
  var SIT_PAST = /yesterday|last (week|month|year|night|weekend|time)|\bago\b|earlier today|this morning|when i was|the other day|昨日|一昨日|先週|先月|去年|昨年|この前|昨天|前天|上周|上个月|上星期|以前|刚才|어제|지난|작년|아까|그때/i;
  var SIT_FORMAL = /teacher|professor|boss|manager|supervisor|customer|client|interview|stranger|elder|senior|in-law|grand(ma|pa|mother|father)|co-?worker|colleague|先生|上司|お客|面接|目上|教授|部長|社長|老师|領導|领导|客户|面试|长辈|同事|선생님|교수|상사|사장|손님|면접|어른|부장|팀장|회사 사람/i;
  var SIT_CASUAL = /close friend|best friend|\bfriend|sibling|brother|sister|boyfriend|girlfriend|partner|classmate|roommate|友達|友だち|親友|兄|姉|弟|妹|彼氏|彼女|朋友|好友|同学|男朋友|女朋友|弟弟|妹妹|哥哥|姐姐|친구|동생|반말|남자친구|여자친구/i;

  /* Preset situations picked from chips. listener drives speech-level advice. */
  var PRESETS = {
    friend: { listener: "casual" },
    work: { listener: "formal" },
    family: { listener: "family" },
    polite: { listener: "formal" },
    diary: { listener: "diary" },
    custom: { listener: null }
  };

  /*
   * situation can be a plain string (custom text only) or
   * { preset: "friend" | "work" | "family" | "polite" | "diary" | "custom" | null, text: "..." }.
   * The preset wins for the listener; the text can still add "past" and, for
   * custom, the listener.
   */
  /* New two-row picker (2026-11-30): preset = "<level>", "<level>+<nuance>" or "+<nuance>".
     level: casual (반말) / polite (해요체) / formal (합니다체·하십시오체). nuance: soft / explain / ask / recall / custom. */
  var LEVELS = { casual: 1, polite: 1, formal: 1 };
  var NUANCES = { soft: 1, explain: 1, ask: 1, recall: 1, custom: 1 };
  var LEVEL_LISTENER = { casual: "casual", polite: "formal", formal: "formal" };
  function splitPreset(p) {
    p = String(p || "");
    var m = p.match(/^([a-z]*)\+([a-z]+)$/);
    if (m && (!m[1] || LEVELS[m[1]]) && NUANCES[m[2]]) return { level: m[1] || null, nuance: m[2] };
    if (LEVELS[p]) return { level: p, nuance: null };
    return null;
  }
  function readSituation(situation) {
    var sit = typeof situation === "string" || !situation ? { preset: null, text: situation || "" } : situation;
    var sp = splitPreset(sit.preset);
    if (sp) {
      var tx = (sit.text || "").trim();
      var fromTx = !tx ? null : SIT_FORMAL.test(tx) ? "formal" : SIT_CASUAL.test(tx) ? "casual" : null;
      return {
        given: true, preset: sit.preset, text: tx, past: !!tx && SIT_PAST.test(tx),
        level: sp.level, nuance: sp.nuance,
        listener: sp.level ? LEVEL_LISTENER[sp.level] : fromTx
      };
    }
    var preset = PRESETS.hasOwnProperty(sit.preset) ? sit.preset : null;
    var t = (preset === "custom" || !preset ? sit.text || "" : sit.text || "").trim();
    var fromText = !t ? null : SIT_FORMAL.test(t) ? "formal" : SIT_CASUAL.test(t) ? "casual" : null;
    var listener = preset && PRESETS[preset].listener ? PRESETS[preset].listener : fromText;
    return {
      given: !!preset || !!t,
      preset: preset,
      text: t,
      past: !!t && SIT_PAST.test(t),
      listener: listener
    };
  }

  /* Speech level of the last word: formal (습니다), polite (요), plain (다), casual (반말). */
  var SAID = /^(?!군대$|.*[침무세]대$)(.*[가-힣])?([간온한된산본난준진친먹읽찾는]|[았었했갔왔됐봤샀있없겠]|[좋싫같많싶작맛])대$/;
  function speechLevel(word) {
    if (word === "아니다") return "plain"; /* not -ㅂ니다 (2026-12-24) */
    if (/(니다|니까|시오)$/.test(word) || letsEnding(word)) return "formal"; /* 갑시다 is 하십시오체-level "let's", not the -다 style (2026-12-09) */
    if (/(요|죠)$/.test(word)) return "polite";
    if (/다$/.test(word)) return "plain";
    if (isH(last(word))) return "casual";
    return null;
  }


  /* ---------- Speech level conversion (반말 / 해요체 / 합니다체 / 일기체 -다) ---------- */

  /* Infinitive (아/어 form) of a stem: 먹 → 먹어, 하 → 해, 춥 → 추워. */
  function inf(stem) {
    var ps = pastStem(stem);
    if (!ps) return null;
    return ps.slice(0, -1) + withJong(last(ps), 0);
  }
  /* Stem from an infinitive: 먹어 → 먹, 해 → 하, 봐 → 보, 추워 → 춥. null when unsure. */
  /* Irregular forms back to the stem, only when conjugating it gives the same form again (2026-12-23):
     골라 → 고르 (골랍니다 ✕), 나빠 → 나쁘 (나빱니다 ✕), 도와 → 돕, 지어 → 짓, 그래 → 그렇, 새로워 → 새롭 */
  var INF_STEM = { "나빠": "나쁘", "모아": "모으", "잠가": "잠그", "담가": "담그", "따라": "따르", "들러": "들르", "치러": "치르", "푸르러": "푸르",
    "도와": "돕", "고와": "곱", "지어": "짓", "나아": "낫", "그어": "긋", "저어": "젓", "부어": "붓", "이어": "잇", "실어": "싣", "깨달아": "깨닫", /* 짐을 실어요 → 싣습니다 (십니다 ✕) (2026-12-29) */
    "그래": "그렇", "이래": "이렇", "저래": "저렇", "어때": "어떻", "하얘": "하얗", "파래": "파랗", "빨개": "빨갛", "노래": "노랗", "까매": "까맣",
    "동그래": "동그랗", "커다래": "커다랗", "조그매": "조그맣", "뽀얘": "뽀얗", "둥그레": "둥그렇" };
  function irregularStem(body) {
    var st = null, l = last(body), h = body.charAt(body.length - 2);
    for (var k in INF_STEM) if (body === k || (k.length === 2 && /^(도와|모아|따라|잠가|담가|들러)$/.test(k) && body.slice(-2) === k)) st = body.slice(0, -k.length) + INF_STEM[k];
    if (!st && !/놀라$/.test(body) && /[라러]/.test(l) && h && isH(h) && parts(h).jong === JONG_L) st = body.slice(0, -2) + withJong(h, 0) + "르";
    if (!st && l === "워" && h && isH(h) && !hasFinal(h)) { var b = body.slice(0, -2) + withJong(h, JONG_B); if (B_IRREGULAR.test(b)) st = b; }
    return st && inf(st) === body ? st : null;
  }
  /* 2026-12-23: a last word that is a noun, not a verb. 한국어 → 한국습니다, 의사 → 의삽니다, 영화 → 영홉니다, 학교에서 → 학교에섭니다 ✕.
     A verb whose 아/어 form looks like its stem (가, 만나, 보내) must be on this list; everything else ending in that vowel is left alone. */
  var SAME_INF = /^(가|사|자|서|타|나|싸|차|짜|파|까|따|깨|내|세|새|빼|매|메|베|떼|재|대|패|캐|개|배|건너|삼가|자라|모자라|바라|놀라|맞서|나서|앞서|비싸|값싸|잠자|주무셔)$|(만나|떠나|일어나|끝나|태어나|나타나|지나|생겨나|깨어나|늘어나|벗어나|어긋나|살아나|혼나|화나|빛나|신나|보내|지내|끝내|꺼내|해내|이겨내|만들어내|알아내|찾아내|나가|들어가|올라가|내려가|돌아가|걸어가|뛰어가|따라가|가져가|데려가|지나가|다녀가|찾아가|넘어가|날아가|건너가|살아가|이어가|놀러가|다가가|빠져나가|일어서|들어서|돌아서|올라서|앞장서|물러서|늘어서|갈아타|올라타|기대|헤매|포개|건네|없애|달래|보태|지새|[가-힣]?내내|화내|짜증내|힘내|겁내|소리내|[못안잘]가|[못안잘]자|[못안]사|[못안]내|잘나가)$/;
  /* compounds of 나 / 가 / 내 / 타 / 서 / 차, listed one by one because 누나, 바나나, 영어가, 언니가 end the same way (2026-12-23) */
  var SAME_INF2 = /^((짜증|기억|생각|화|땀|열|겁|소문|고장|냄새|티|불|혼|탈|들통|윤|빛|바닥|야단|끝장|달아|피어|자라|거듭|되살아|튀어|새어|솟아)나|(유학|이사|여행|출장|구경|이민|소풍|산책|휴가|옮겨|쫓아|흘러|끌려|밀려|몰려|떠내려|뛰쳐나|튀어나|새어나|기어|달려|실려|잡혀|앞서|뒤따라|타고|[가-힣]+러)가|(빼|밀어|골라|쫓아|잡아|뽑아|퍼|견뎌|밝혀|얻어|이뤄|지어|드러|털어|덜어|받아|살려|불러|오려|그려|막아|참아|버텨|생각해|기억해|떠나보)내|(옮겨|불|애|속)타|(멈춰|줄|갈라|다가|비켜|둘러)서|(꽉|가득|벅|힘|알|걷어)차|얽매)$/;
  var NOT_INF = /(한국어|중국어|외국어|모국어|국어|일본어|독일어|영어|스페인어|러시아어|프랑스어|베트남어|태국어|아랍어|몽골어|단어|언어|용어|숙어|속어|은어|외래어|고유어|원어|문어|연어|붕어|장어|상어|인어|악어|고등어|잉어)$|(과|화|좌)$|(샤워|타워|파워)$|(소녀|손녀|자녀|남녀|선녀|효녀|해녀|하녀)$|(배려|고려|격려|우려|염려)$|^(올해|새해|지난해|이해|오해|손해|피해|방해|동해|서해|남해)$|^노래$/;
  /* 갈까, 갈래, 했나, 있나, 하지 마: endings that take 요 as they are */
  function endingLike(b) {
    var l = b.slice(-1), h = b.charAt(b.length - 2);
    if (b === "마") return true;
    if (!h || !isH(h)) return false;
    var j = parts(h).jong;
    return (/[까래]/.test(l) && j === JONG_L) || (l === "가" && j === JONG_N) || (l === "나" && (j === JONG_SS || /[는있없]/.test(h)));
  }
  /* ㄹ stems that lose ㄹ before ㅂ니다 / 세요 / 는: 드나듭니다 → 드나들 (드나다요 ✕). Found with the dictionary check of 2027-01-01; add a new verb here. */
  ("드나들 장가들 접어들 모여들 몰려들 병들 시들 거들 끼어들 뛰어들 달려들 물들 붙들 정들 빠져들 스며들 파고들 움츠러들 오그라들 쪼그라들 조여들 덤벼들 떠받들 넘나들 이끌 기울 남아돌 뛰어놀 서툴 사고팔 잘살 못살 먹고살 깨물 다물 둥글 가늘 거닐 공들 낯설 손들 뒤흔들 누그러들 굴러들 되팔 떠다밀 뛰놀 뒤틀 " +
    "공들 나들 곁들 골병들 역성들 찌들 시중들 맞들 받들 철들 편들 깃들 길들 대들 멍들 죄어들 졸아들 찾아들 휘어들 걸려들 날아들 내흔들 녹아들 돌아들 밀려들 숨어들 추켜들 말려들 껴들 끌려들 수그러들 잦아들 쳐들 타들 흘러들 기어들 먹혀들 배어들 사그라들 비껴들 오므라들 우그러들 치켜들 " +
    "싸돌 밑돌 에돌 떠돌 헛돌 겉돌 나돌 되돌 뒤돌 감돌 맴돌 싸고돌 웃돌 휘돌 허물 아물 앙물 여물 저물 가물 맞물 빼물 악다물 디밀 떼밀 치밀 떠밀 들이밀 까불 내불 들까불 보풀 부풀 되살 얹혀살 붙어살 막살 헛살 내몰 휘몰 비뚤 삐뚤 비틀 통틀 헝클 휩쓸 " +
    "궁글 동글 둥글 뒹굴 나뒹굴 성글 영글 옹글 휘둥글 기나길 노닐 엄살떨 궁상떨 휘말 닫아걸 내걸 내리깔 한눈팔 잡아끌 목매달 줄달 잇달").split(" ").forEach(function (w) {
    var d = w.slice(0, -1) + withJong(last(w), 0);
    B_NIDA_L[d] = w; L_DROP[d] = w; HON_L_MORE[d] = w;
  });
  /* dropped forms that are also other words: the verb people mean most, or the one the noun before it settles */
  function lNida(b, prev) {
    prev = prev || "";
    if (B_NIDA_L[b]) return B_NIDA_L[b];
    if (b === "머무" || b === "서두") return b + "르"; /* 머물러요, 서둘러요 */
    if (b === "더") return /[을를]$/.test(prev) ? "덜" : null; /* 날씨가 덥니다 is 덥습니다 misspelled */
    if (/^(터|떠드|매다|너|내미|베푸)$/.test(b)) return HON_L[b];
    if (b === "트") return /(싹|동|움|눈|살)이$/.test(prev) ? null : "틀";
    if (b === "거치") return /[을를서]$/.test(prev) ? null : "거칠";
    if (b === "까") return /(이불|자리|돗자리|카펫|앱|방석|프로그램)[을를]$/.test(prev) ? "깔" : null;
    if (b === "나") return /^(새가|새들이|비행기가|하늘을|나비가)$/.test(prev) ? "날" : null;
    if (b === "끄") return /(수레|의자|관심|시간|차)[을를]$/.test(prev) ? "끌" : null;
    return { "무": "물", "떠": "떨", "조": "졸", "느": "늘", "어": "얼", "비": "빌", "모": "몰", "고": "골" }[b] || null;
  }
  var DEUL = /(힘|흔|만|떠|줄어|잠|병|시|거|모여|몰려|끼어|뛰어|달려|물|붙|빠져|접어|드나|스며|파고|정|철)들어$|(깨|다)물어$/;
  function stemFromInf(body) {
    if (DEUL.test(body)) return body.slice(0, -1); /* 힘들어 → 힘들어요 / 힘듭니다 (2027-01-01) */
    if (/하여$/.test(body)) return body.slice(0, -1);
    if (/놔$/.test(body)) return body.slice(0, -1) + "놓"; /* 놔요 → 놓습니다 (놉니다 ✕) */
    if (!body || NOT_INF.test(body)) return null;
    var irr = irregularStem(body);
    if (irr) return irr;
    if (/해$/.test(body)) return body.slice(0, -1) + "하";
    var l = last(body), head = body.slice(0, -1);
    if (!isH(l)) return null;
    if (l === "워" && head && isH(last(head)) && !hasFinal(last(head))) {
      var b = head.slice(0, -1) + withJong(last(head), JONG_B);
      if (B_IRREGULAR.test(b)) return b;
    }
    if (SEO_EXCEPTIONS.hasOwnProperty(body)) {
      var e = SEO_EXCEPTIONS[body];
      return e && !/우$/.test(e) ? e : null;
    }
    var cmp = body.match(/^(.+)(고파|아파|바빠|슬퍼|기뻐|예뻐)$/); /* 배고파 → 배고프 (배고팝니다 ✕) (2026-12-23) */
    if (cmp) return cmp[1] + SEO_EXCEPTIONS[cmp[2]];
    if ((l === "아" || l === "어") && head && isH(last(head)) && hasFinal(last(head))) {
      if (/(들어|걸어|물어)$/.test(body)) return null; /* 듣/들, 걷/걸, 묻/물 can't be told apart */
      return head;
    }
    var p = parts(l);
    if (p.jong !== 0) return null;
    /* 쉬어 → 쉬, 뛰어 → 뛰, 띄어 → 띄 (쉬업니다, 쉬어잖아요 ✕) (2026-12-22) */
    if (l === "어" && head && isH(last(head)) && /^(11|16|19)$/.test(String(parts(last(head)).jung))) return head;
    switch (p.jung) {
      case 0: case 1: case 4: case 5: return SAME_INF.test(body) || SAME_INF2.test(body) || endingLike(body) ? body : null;               /* 가 서 내 세 */
      case 9: return head + mk(p.cho, 8, 0);                     /* 봐 → 보 */
      case 14: return head + mk(p.cho, 13, 0);                   /* 줘 → 주 */
      case 6: if (/^[켜펴]$/.test(body)) return body; /* 불을 켜요 → 켭니다 (킵니다 ✕) (2026-12-29) */
        return head + mk(p.cho, 20, 0);                    /* 마셔 → 마시 */
      case 10: return head + mk(p.cho, 11, 0);                   /* 돼 → 되 */
      default: return null;
    }
  }
  function isDescriptive(stem) { return isAdjective(stem) || /[있없]$/.test(stem); }

  /* Reads the final predicate: { kind: "past", P } | { kind: "pres", stem } | { kind: "cop", noun } | { kind: "hon", stem } */
  /* Sentence-final 반말 endings that carry a nuance and must be kept: 재미있지 → 재미있죠, 맛있네 → 맛있네요. */
  var SFX = /^(.+?)(지요|죠|지|네요|네|거든요|거든|잖아요|잖아)$/;
  var PET_JI = /^(강아|아버|할아버|바|청바|돼|편|휴|먼|반|거|이미|메시|소시|페이|패키|간|단|토|묘|낙|상|시|수|중)지$/; /* nouns in -지 (강아죠 ✕) */
  function parseSfx(word, q) {
    var m = word.match(SFX);
    if (!m || !isH(last(m[1])) || PET_JI.test(word)) return null;
    var body = m[1], sfx = m[2].replace(/요$/, "").replace(/^죠$/, "지");
    if (parts(last(body)).jong === JONG_SS) return { kind: "sfx", sfx: sfx, past: true, P: body };
    /* 지·네 also end many nouns (바지, 가지): only trust a known predicate stem, or 지 in a question (가지?). */
    /* 바람이 많이 부네요, 시간이 빨리 지나가네요 → 붑니다, 지나갑니다 (부넵니다 ✕) (2026-12-23). 동네요, 그네요 are nouns */
    if (sfx === "네" && !isDescriptive(body) && !/(^|[가-힣])(동|그|너|우리|언니|누나|오빠|친구|이모|삼촌)$/.test(body) && (/네요$/.test(word) || HON_L[body] || body === "부" || DICT_VERBS.test(body))) return { kind: "sfx", sfx: sfx, past: false, stem: body === "부" ? "불" : body === "머" ? "멀" : HON_L[body] || body, near: body };
    if ((sfx === "지" || sfx === "네") && !isDescriptive(body) && !/하$/.test(body) && !(sfx === "지" && q)) return null;
    return { kind: "sfx", sfx: sfx, past: false, stem: body };
  }

  /* place + 에(서) + 산다/삽니다 = live, except at a shop (= buy) */
  function livesAt(prev) { return /([가-힣](와|과|랑|하고)|혼자|혼자서|같이|함께|따로|잘)$/.test(prev || "") || /(에서|에)$/.test(prev || "") && !/(가게|마트|시장|백화점|편의점|슈퍼|서점|상점|쇼핑몰|인터넷|온라인|사이트)(에서|에)$/.test(prev); }
  /* -자 / -(으)ㅂ시다 = let's (2026-12-22, owner's 50 mixed sentences). Many nouns end in 자, so only known verbs count. */
  var LETS_VERB = /(^|[가-힣])(하|가|보|먹|마시|놀|쉬|만나|떠나|읽|듣|걷|타|앉|살|배우|만들|찾|기다리|말|고르|나누|모이|일어나|돕|뛰|부르|씻|입|열|닫|끝내|나오|자|주|되|시키|버리|놓|두|잊|참|이기|지키|쓰|보내|바꾸)$/;
  var LETS_NOUN = /^(타자|주자|살자|자자|가자미|보자기|하자)$/;
  function parseLets(word, prev) {
    var m;
    if ((m = word.match(/^(.+)읍시다$/)) && hasFinal(last(m[1]))) return { kind: "lets", stem: m[1] };
    if (letsEnding(word)) {
      var b = word.slice(0, -2), st = b.slice(0, -1) + withJong(last(b), 0);
      if (st === "마") return { kind: "lets", stem: "말" };
      return { kind: "lets", stem: /^(만드|노|여|우|파|거)$/.test(st) ? (B_NIDA_L[st] || st) : st };
    }
    if ((m = word.match(/^(.+)자$/)) && LETS_VERB.test(m[1]) && !(LETS_NOUN.test(word) && !/(을|를|같이|이제|그만|빨리|만|좀)$/.test(prev || ""))) return { kind: "lets", stem: m[1] };
    return null;
  }
  /* casual / 해요체 command: 언제든지 질문해, 천천히 생각해 봐, 이야기해 줘, 하지 마. cs = the words of this sentence, i = the last one */
  var SELF_OR_HABIT = /^(나는|저는|난|전|내가|제가|나도|저도|우리는|우리가|매일|보통|항상|늘|자주|가끔)$/;
  function lastClause(cs, i) {
    var cl = 0;
    for (var k = 0; k < i; k++) if (/(면|니까|는데|은데|지만|고|도록)$/.test(cs[k])) cl = k + 1;
    return cs.slice(cl, i);
  }
  function hasSubject(tail) {
    return tail.some(function (x) { return x.length >= 2 && /[은는이가]$/.test(x) && !/(에는|에서는|으로는|부터는)$/.test(x) && !/^(오늘은|내일은|지금은|그때|많이|같이|깊이|높이|굳이|일일이|있는|없는|있었던)$/.test(x) && splitParticle(x) && /^(은|는|이|가)$/.test(splitParticle(x).p); });
  }
  /* 해요체 / 반말 that invites (2026-12-22, owner's second 50): "lets" = 같이 전시회 보러 가요, 다음에는 다른 방법으로 해 봐요.
     "amb" = 이번 주말에는 집에서 푹 쉬어요 (an invitation, advice or a plan: we can't tell). null = a statement. */
  var WITH_ME = /^(저랑|나랑|저하고|나하고|저와|나와)$/;
  var LETS_SMALL = /^(이야기|얘기|이야기를|얘기를|이야기나|얘기나|좀|잠깐|잠깐만|잠시|우리|같이|함께|따로|둘이서|이따가|나중에|다음에|오늘|내일|지금|이제|한번|다시|점심|저녁|밥|커피|차|영화|한잔|점심을|저녁을|밥을|커피를|차를|영화를|그럼|그러면)$/;
  function inviteKind(word, cs, i, pr) {
    if (!pr || pr.kind !== "pres" || isDescriptive(pr.stem)) return null;
    var before = cs.slice(0, i), tail = lastClause(cs, i);
    if (/^(하|되)$/.test(pr.stem) && /야$/.test(cs[i - 1] || "")) return null; /* 일찍 일어나야 해요 = have to (2026-12-23) */
    /* 다음에는 꼭 다시 만나요, 내일 봐요 (nothing but time words and adverbs) = a goodbye, "let's" (2026-12-23) */
    if (/^(만나|보)$/.test(pr.stem) && before.length && before.every(function (x) { return /^(다음에|다음에는|다음에도|다음엔|담에|담에는|담엔|낼|나중에|내일|모레|이따가|이따|곧|또|꼭|다시|한번|그때|그럼|다음|주에|이번|주말에|우리|거기서|거기에서)$/.test(x); })) return "lets";
    if (before.some(function (x) { return SELF_OR_HABIT.test(x) || /마다$/.test(x); }) || hasSubject(tail)) return null;
    /* 저랑 이야기 좀 해요, 저랑 같이 가요 (nothing else in the sentence) = "let's" (2026-12-29) */
    if (/^(하|이야기하|얘기하|가|먹|마시|보|놀|산책하|운동하|공부하)$/.test(pr.stem) && before.length && before.every(function (x) { return WITH_ME.test(x) || LETS_SMALL.test(x); }) &&
        (pr.stem !== "하" || /^(이야기|얘기)/.test(before.join(" ").replace(/^.*?(이야기|얘기)/, "$1"))) &&
        (before.some(function (x) { return WITH_ME.test(x); }) || (/(이야기|얘기)/.test(before.join(" ") + pr.stem) && before.some(function (x) { return /^(좀|잠깐|잠깐만)$/.test(x); })))) return "lets";
    /* long sentences and -려고 / 말고 tell a fact or a plan, not an invitation */
    if (cs.length > 8 || before.some(function (x) { return /려고$/.test(x) || x === "말고"; })) return null;
    /* 같이 must open the clause (할머니하고 할아버지 같이 …, 친구와 같이 … are statements); 우리 집 / 우리 강아지 = "my" */
    var go = /^(가|보|먹|마시|놀|쉬|만나|타|걷|떠나|나가|출발하|시작하|산책하|운동하|공부하|연습하|이야기하|얘기하|준비하|노력하)$/.test(pr.stem);
    var together = go && before.some(function (x, k) {
      return (/^(같이|함께)$/.test(x) && (k === 0 || /(면|는데|은데|니까|에|에는|때|오늘|내일|오늘은|내일은|우리|다)$/.test(before[k - 1]))) ||
        (x === "우리" && k === 0 && /^(다|좀|조금|이제|지금|오늘|내일|빨리|일찍|천천히|한번|다시|다음에|이번에)$/.test(before[1] || ""));
    });
    if (together) return "lets";
    if (/^봐요$/.test(word) && /[아어해워와려여켜쳐춰눠러라가]$/.test(cs[i - 1] || "") && before.some(function (x) { return /^(다음에는|다음엔|이번에는|이번엔|오늘은|내일은)$/.test(x); })) return "lets";
    if (/요$/.test(word) && (pr.stem === "쉬" || before.some(function (x) { return /^(푹|편하게|천천히|일찍)$/.test(x); })) && (/^(이번에는|이번엔|다음에는|다음엔|오늘은|내일은)$/.test(before[0] || "") || (/^(이번|다음)$/.test(before[0] || "") && /에는$/.test(before[1] || "")))) return "amb";
    return null;
  }
  /* 반말 for humble / formal phrases: 시작하겠습니다 → 시작할게 (not 시작하겠어), 감사드립니다 → 고마워. null = use the normal form. */
  var GIVE_NOUN = /^(설명|안내|소개|답변|추천)$/, TALK_NOUN = /^(연락|전화|부탁|인사|보고|약속|문의)$/, GIVE_AUX = /^(도와|알려|보여|빌려|찾아|가르쳐|보내|들려)$/;
  function casualPhrase(pr, base, cs, i, polite) { /* polite: only the last part, 시작하겠습니다 → 시작할게요, 연락드리겠습니다 → 연락드릴게요 (not -겠어요) */
    if (!pr) return null;
    var elder = cs.some(function (x) { return HON_PERSON.test(x) || /(께|께서|께서는|님|님을)$/.test(x); });
    var will = pr.kind === "past" && /겠$/.test(pr.P), st = will ? pr.P.slice(0, -1) : pr.kind === "past" ? pr.P : pr.stem;
    if (!st) return null;
    /* 설명해 주시면 감사하겠습니다 = a polite request, not a promise: 감사하겠어요 / 고맙겠어 (감사할게 ✕) (2026-12-23) */
    if (will && /^(감사하|고맙)$/.test(st)) return polite ? st + "겠어요" : elder ? null : "고맙겠어";
    if (!polite && !elder && /^(수고|고생)하셨(습니다|어요)$/.test(base)) return base.slice(0, 2) + "했어";
    if (!polite && !elder && /^많으셨(습니다|어요)$/.test(base) && /^(수고|고생)/.test(cs[i - 1] || "")) return "많았어";
    if (polite && will && /^(먹|마시)$/.test(st) && cs[i - 1] === "잘" && i === 1) return base; /* 잘 먹겠습니다: a set phrase, said like this in 해요체 too (2026-12-23) */
    if (polite) elder = true; /* 해요체 keeps -드리다, 감사드려요, 죄송해요 */
    if (!elder && pr.kind === "pres") {
      if (/^(감사드리|감사하)$/.test(st)) return "고마워";
      if (/^(죄송하|죄송드리)$/.test(st)) return "미안해";
    }
    var m;
    if (!elder && pr.kind === "past" && !will && (m = st.match(/^(.*)드렸$/))) {
      if (GIVE_AUX.test(m[1])) return m[1] + "줬어";
      if (GIVE_NOUN.test(m[1])) return m[1] + "해 줬어";
      if (TALK_NOUN.test(m[1])) return m[1] + "했어";
      if (!m[1] && /[아어해워와려여켜쳐춰눠러라내]$/.test(cs[i - 1] || "")) return "줬어";
      return null;
    }
    if (!elder && (will || pr.kind === "pres") && (m = st.match(/^(.*)드리$/))) {
      if (GIVE_AUX.test(m[1])) return m[1] + "줄게";
      if (GIVE_NOUN.test(m[1])) return m[1] + "해 줄게";
      if (TALK_NOUN.test(m[1])) return m[1] + (will ? "할게" : "해");
      if (m[1] === "말씀") return will ? "말할게" : null;
      if (!m[1] && (will || /[아어해워와려여켜쳐춰눠러라내]$/.test(cs[i - 1] || ""))) return "줄게";
      return null;
    }
    /* a promise or announcement by the speaker; guesses (비가 오겠습니다, 늦겠습니다) and 알겠습니다 keep -겠- */
    if (will && /겠습니다$/.test(base) && cs[i - 1] !== "못" && !/^못/.test(st) && !isDescriptive(st) && !/(시|지|뵙|알|모르|늦|죽|나|내리|그치|개|흐리|맑|못하|않|야하|야 하)$/.test(st) &&
        !(st === "하" && /야$/.test(cs[i - 1] || "")) &&
        !cs.slice(0, i).some(function (x) { return /^(비|눈|날씨|기온|전국|지역|구름|바람)/.test(x); }) &&
        !lastClause(cs, i).some(function (x, k, arr) { return !arr.slice(k + 1).some(function (y) { return /^(후|후에|뒤에|전에|때|때에|때는|대로)$/.test(y); }) /* 회의가 끝난 후에 … 보내드릴게요 */ && !/^(제가|내가|저희가|우리가|같이|많이|깊이|열심히)$/.test(x) && /[이가]$/.test(x) && splitParticle(x) && /^(이|가)$/.test(splitParticle(x).p); })) return withL(st) + (polite ? "게요" : "게");
    return null;
  }
  /* 반말 to a friend drops -시-: 어디에서 오셨어? → 왔어?, 식사하실래? → 식사할래? (2026-12-23). 마시다 / 모시다 have their own 시.
     The caller checks that nobody respected is in the sentence. */
  function dropSi(word) {
    if (/^어떠(셔|십니까|세요)?$/.test(word)) return "어때"; /* 어떠세요? → 어때? (2026-12-31) */
    var m = String(word).match(/^([가-힣]+)(셨어|셨지|셨나|실래|시나|셔)$/);
    if (/있으신가$/.test(word)) return word.replace(/있으신가$/, "있나"); /* 있으신가요? → 있나? */
    if (/.신가$/.test(word) && !/계신가$/.test(word)) { var nb = word.slice(0, -2); return hasFinal(last(nb)) ? word : nb.slice(0, -1) + withJong(last(nb), JONG_N) + "가"; } /* 바쁘신가? → 바쁜가? */
    if (!m || /(마|모|계|드|주무|잡수|부)$/.test(m[1]) || /이$/.test(m[1])) return word;
    var st = m[1];
    if (/으$/.test(st) && st.length > 1 && hasFinal(st.charAt(st.length - 2))) st = st.slice(0, -1);
    else if (/우$/.test(st) && !/(배|싸|피|키|외|비|치|채|태|세|깨|재)우$/.test(st)) return word; /* 도우셨어 (돕다) */
    if (m[2] === "시나") return st + "나"; /* 아시나요? → 아나? */
    st = HON_L[st] || st;
    if (m[2] === "셔") return inf(st) || word;
    if (m[2] === "실래") return withL(st) + "래";
    var ps = pastStem(st);
    return ps ? ps + m[2].slice(1) : word;
  }
  function commandStem(word, cs, i) {
    var prev = i > 0 ? cs[i - 1] : "", w = word.replace(/요$/, "");
    if (/지$/.test(prev) && /^(마|말아|마라)$/.test(w)) return "마";
    if (/야$/.test(prev) || /[았었였했겠]어$/.test(w) || (/(다|니|래|까|지|네|자)$/.test(w) && w !== "자") || (isH(w.charAt(w.length - 2)) && parts(w.charAt(w.length - 2)).jong === JONG_SS)) return null;
    var cl = 0, tN = -1; cs.slice(0, i).forEach(function (x, z) { if (/^테니까$/.test(x)) tN = z; }); if (tN >= 0 && /^(쉬어|자|먹어|기다려|가|봐|앉아)$/.test(word) && !cs.slice(tN + 1, i).some(function (x) { return !/^(좀|먼저|푹|여기|여기서|천천히|조금만|빨리|얼른|그냥)$/.test(x); })) return stemFromInf(w); /* 내가 할 테니까 좀 쉬어 (2026-12-30) */
    /* the last clause: 모르는 부분이 있으면 | 언제든지 질문해 */
    /* 내가 도착할 때까지 여기에서 기다려 줘: "I" belongs to the time clause (2026-12-23) */
    var give = /^줘$/.test(w);
    for (var k = 0; k < i; k++) if (/(면|니까|는데|은데|지만|고|도록)$/.test(cs[k]) || (give && /^(때까지|때|전에|후에|동안)$/.test(cs[k]))) cl = k + 1;
    var tail = cs.slice(cl, i);
    if ((give ? tail : cs.slice(0, i)).some(function (x) { return /^(나는|저는|난|전|내가|제가|나도|저도|우리는|우리가|매일|보통|항상|늘|자주|가끔)$/.test(x) || /마다$/.test(x); })) return null;
    if (tail.some(function (x) { return x.length >= 2 && /[은는이가]$/.test(x) && !/^(다음에는|이번에는|오늘은|내일은|지금은|그때|많이|같이|깊이|높이|굳이|일일이|나중에는|있는|없는|있었던)$/.test(x) && splitParticle(x) && /^(은|는|이|가)$/.test(splitParticle(x).p); })) return null;
    var aux = /^(줘|봐)$/.test(w) && /[아어해워와려여켜쳐춰눠러라내]$/.test(prev);
    var cue = cs.slice(0, i).some(function (x) { return /^(언제든지|제발)$/.test(x) || (/^(어서|얼른|빨리)$/.test(x) && !/요$/.test(word)); }) || /지 말고( |$)/.test(cs.slice(0, i).join(" ")) ||
      (/^(연락해|전화해|말해|얘기해|이야기해)$/.test(word) && cs.slice(0, i).some(function (x) { return /면$/.test(x); })); /* 시간 되면 연락해 */
    /* 너무 늦기 전에 집에 돌아가, 시간이 있으니까 천천히 준비해 (2026-12-23) */
    if (!/요$/.test(word) && (/늦기 전에( |$)/.test(cs.slice(0, i).join(" ")) || (/니까$/.test(cs[cl - 1] || "") && tail.some(function (x) { return /^(천천히|얼른|어서|푹)$/.test(x); })))) cue = true;
    if (w === "해" && !/요$/.test(word) && prev === "조용히") cue = true; /* 조용히 해 → 조용히 하세요 / 하십시오 (합니다 ✕) (2026-12-23) */
    /* 우산 꼭 챙겨, 졸리면 먼저 자: a clear request to the listener → 챙기십시오 (챙깁니다 ✕) (2026-12-29) */
    if (!/요$/.test(word) && !cs.slice(0, i).some(function (x) { return /^(나|저|우리|내|제|나는|엄마|아빠|형|누나|언니|오빠)$/.test(x); }) &&
        (tail.some(function (x) { return /^(꼭|조심히|조심해서)$/.test(x); }) || (/테니까$/.test(cs[cl - 1] || "") && /^(쉬어|자|먹어|기다려|가|봐|앉아)$/.test(word)) || (/[가-힣]면$/.test(cs[cl - 1] || "") && tail.some(function (x) { return /^(먼저|얼른|그냥|푹|좀|바로|일찍)$/.test(x); })))) cue = true;
    if (!aux && !cue) return null;
    var st = stemFromInf(w);
    return st && !isDescriptive(st) ? st : null;
  }
  var soloWords = 0; /* number of words in the text being checked */
  /* Greetings and yes / no change as a whole word (2026-12-23). 안녕하세요 is fine in formal speech too. */
  var GREET = {
    "안녕하세요": { casual: "안녕" }, "안녕하십니까": { casual: "안녕", polite: "안녕하세요" },
    "안녕": { polite: "안녕하세요", formal: "안녕하십니까" },
    "응": { polite: "네", formal: "네" }, "아니": { polite: "아니요", formal: "아니요" },
    "아니요": { casual: "아니" }, "아뇨": { casual: "아니" }
  };
  var BYE = { "가세요": "가", "가십시오": "가", "계세요": "있어", "계십시오": "있어", "주무세요": "자", "주무십시오": "자" };
  var I_VERB = /^(끓|숙|보|돋보|엿보|끄덕|붙|덧붙|높|녹|쌓|놓|쓰|섞|모|기울|움직|반짝|망설|꺾|늘|서성|깜빡|깜박|속삭|출렁|깎|볶|끄떡|긁적|끄적|팔딱|노닥|뒤척|들먹|펄럭|가로놓|불붙|쏘아붙|놓아먹|내보|누|눅|쪼|꾀|조|졸|공들|받아들|끌어들|길들|곁들|뒤덮)$/;
  var I_VERB_OBJ = /^(들|벌|죽|속|절|덮|썩|줄|먹)$/; /* 벌입니다 could be a bee: only after 을/를 */
  var N_I = /(거북이|호랑이|지팡이|달팽이|곰팡이|[장쟁]이|젊은이|늙은이|떡볶이|목걸이|귀걸이|옷걸이|맏이|먹이|종이|구이|쌍둥이|막내둥이|뚱뚱이)$/;
  /* 내 이름은 마리아야, 이거 얼마야?, 좋은 날씨야 → -예요 / -입니다 (2027-01-01). 친구야! (calling someone) and 먹어야 stay. */
  function nounYa(word, cs, i, q) {
    var m = word.match(/^([가-힣]+)야$/), n = m && m[1];
    if (!n || hasFinal(last(n)) || /[해돼]$/.test(n) || stemFromInf(n) || /^(이|그|저|아|자|뭐|시|분|대|평|심)$/.test(n)) return null;
    if (n === "얼마") return { kind: "cop", noun: n };
    var b = cs.slice(0, i), pv = b[b.length - 1] || "", kin = /(친구|엄마|아빠|언니|오빠|누나|아가|바보|꼬마|애기)$/.test(n);
    var subj = b.some(function (x) { return x.length > 1 && /[은는이가]$/.test(x) && !/^(많이|같이|있는|없는)$/.test(x) && !/[하있없싶]는$/.test(x) && !/[싶좋많작같젊높넓깊늙짧싫]은$/.test(x) || /^(이거|그거|저거|이건|그건|저건|이게|그게|저게|여긴|여기|거기|저기|난|전|넌|우린|오늘|내일)$/.test(x); });
    var adn = !kin && isH(last(pv)) && (parts(last(pv)).jong === JONG_N || /^(내|제|네|우리|몇|무슨|어느|진짜|정말)$/.test(pv) || /의$/.test(pv));
    return subj || adn ? { kind: "cop", noun: n } : null;
  }
  function parsePredicate(word, q, prev) {
    var m, m0, sf = parseSfx(word, q);
    if (sf) return sf;
    if (word === "접니다") return { kind: "cop", noun: "저" }; /* it is me */
    if (word === "거세요" && /[이가]$/.test(prev || "")) return { kind: "pres", stem: "거세" }; /* 바람이 거세요 */
    /* 2026-12-23: short everyday words that have no verb to change (네요, 넵니다 ✕); greetings are handled in GREET */
    if (/^(네|예|넵|응|아니|아니요|아뇨|안녕|안녕하세요|안녕하십니까|여보세요|저기요|실례합니다|그래서요?)$/.test(word) || /^뵙겠/.test(word)) return null;
    if (soloWords === 1 && /^(배|차|파|새|개|매|내|대|패|깨)$/.test(word)) return null;
    if (/^안녕히$/.test(prev || "")) return null;
    if (q && (m = word.match(/^(.+)나요?$/)) && (HON_L[m[1]] || DICT_VERBS.test(m[1]) || m[1] === "사")) return { kind: "nde", word: word.replace(/요$/, "") }; /* 문을 여나요? → 여나? */
    if (/^자요?$/.test(word) && prev === "잘" && soloWords === 2) return { kind: "nde", word: "자" }; /* 잘 자(요) = good night: 잘 잡니다 ✕ */
    if (/(에서|한테서|에게서)요?$/.test(word)) return null; /* 학교에서요 */
    if (/[아어해와워려져여나가라러]서요?$/.test(word) && word.replace(/요$/, "").length > 1 && !/(일어|들어|돌아|올라|물러|늘어)서요?$|^(나|맞|앞)서요?$/.test(word)) return { kind: "nde", word: word.replace(/요$/, "") }; /* 피곤해서 → 피곤해서요 */
    if (/(는|은|던|텐|인|한|운|쁜|싼|큰|픈)데요?$/.test(word)) return { kind: "nde", word: word.replace(/요$/, "") }; /* 좋았을 텐데요: no 합니다체 form (텐뎁니다 ✕) (2026-12-23) */
    /* 마음에 들어요, 잠이 들어요, 힘이 들어요 = 들다 (듭니다); 들어요 alone could also be 듣다 (2026-12-22) */
    if (/^들어요?$/.test(word) && /^(마음에|맘에|눈에|잠이|힘이|힘도|나이가|정이|철이|돈이|시간이|비용이|감기가|감기에|생각이|기분이|느낌이|햇빛이|물이|단풍이)$/.test(prev || "")) return { kind: "pres", stem: "들" };
    /* 마음에 든다 → 들어요 (not 더요), 돈을 번다 → 벌어요, 집을 판다 → 팔아요 (2026-12-23) */
    if ((m = word.match(/^(든다|잠든다|번다|건다|푼다|판다)$/)) && (m[1] !== "판다" || /(을|를)$/.test(prev || "") && !/^(땅|구덩이|굴)을?를?$/.test(prev))) return { kind: "pres", stem: { "든다": "들", "잠든다": "잠들", "번다": "벌", "건다": "걸", "푼다": "풀", "판다": "팔" }[m[1]] };
    if (/^들어요?$/.test(word) && /^(처음|잘못|음악을|노래를|이야기를|얘기를|말을|소식을|소리를|수업을|강의를|라디오를)$/.test(prev || "")) return { kind: "pres", stem: "듣" }; /* 나도 처음 들어 → 들어요 / 듣습니다 */
    if (!q && (m = word.match(/^([가-힣]*)게요?$/)) && m[1] && parts(last(m[1])).jong === JONG_L && !/^(별)$/.test(m[1])) return { kind: "promise", L: m[1] }; /* 이야기해 줄게 */
    if ((m = word.match(/^(거|뭐|누구|어디|언제)야$/))) return { kind: "cop", noun: m[1] }; /* 일찍 잘 거야 → 거예요 */
    if ((m = parseLets(word, prev))) return m;
    /* 다 했니? / 어디 가니? → 했어요? / 가요? (2026-12-23). Only known stems: 어머니?, 언니? are nouns */
    if (q && (m = word.match(/^([가-힣]+)니$/)) && m[1] !== "아") {
      var ns = m[1], nl = last(ns);
      if (parts(nl).jong === JONG_SS) return { kind: "past", P: ns };
      if (/으$/.test(ns) && ns.length > 1 && hasFinal(ns.charAt(ns.length - 2))) ns = ns.slice(0, -1);
      ns = B_NIDA_L[ns] || ns;
      if (ns === "사" && (livesAt(prev) || /^(어디|어디서)$/.test(prev || ""))) ns = "살";
      if (isDescriptive(ns) || /하$/.test(ns) || HON_L[ns] || DICT_VERBS.test(ns)) return { kind: "pres", stem: HON_L[ns] || ns };
      return null;
    }
    if (/[가-힣]자$/.test(word) && !/잠자$/.test(word)) return null; /* 의자, 과자: nouns (의자요 ✕) */
    if ((m = word.match(/^(.+)십시오$/))) {
      if (/^안녕히$/.test(prev || "")) return null;
      var ss = /으$/.test(m[1]) && m[1].length > 1 && hasFinal(m[1].charAt(m[1].length - 2)) ? m[1].slice(0, -1) : m[1];
      return { kind: "sio", stem: ss };
    }
    if (/^(아니다|아니야|아니에요|아녜요|아닙니[다까])$/.test(word)) return { kind: "cop", noun: "아니" }; /* 아닙니다 → 아니에요 (아녀요 ✕) (2026-12-24) */
    if (/^겁니[다까]$/.test(word) && /(전화|말|시비|옷|그림|기대|희망|목숨|내기|시동|브레이크|목걸이|돈)[을를]$/.test(prev || "")) return { kind: "pres", stem: "걸" }; /* 전화를 겁니다 → 걸어요 (2026-12-29) */
    if (/^겁니[다까]$/.test(word)) return { kind: "cop", noun: "거" }; /* 겁니다 = 것입니다, not 거 + -ㅂ니다 (2026-12-04 corpus) */
    /* 라면을 끓입니다 → 끓여요, 산이 보입니다 → 보여요 (끓이에요 ✕): verbs whose stem ends in 이 (2026-12-29) */
    if ((m = word.match(/^([가-힣]+)입니[다까]$/)) && (I_VERB.test(m[1]) || (m[1] === "고" && /[이가]$/.test(prev || "")) || (I_VERB_OBJ.test(m[1]) && /[을를]$/.test(prev || "")))) return { kind: "pres", stem: m[1] + "이" };
    if ((m = word.match(/^(.+?)(이에요|예요|입니다|입니까|이야|이다)$/)) && m[1]) {
      var noun = m[1];
      if ((m0 = word.match(/^(희?[뿌부]|허)예요$/))) return { kind: "pres", stem: m0[1] + "옇" }; /* 하늘이 뿌예요 */
      if (m[2] === "이야" && !VOW_N.test(noun) && (!hasFinal(last(noun)) || I_WORDS.test(noun + "이") || NOT_PARTICLE[noun + "이"] || I_NOUN.test(noun) || N_I.test(noun + "이"))) noun += "이"; /* 아이야 → 아이예요, 고양이야 → 고양이예요 (2027-01-01) */
      if (/것이$/.test(noun) && /^이/.test(m[2])) noun = noun.slice(0, -1); /* 것이이다 */
      if (m[2] === "예요" && hasFinal(last(noun))) return null;
      return { kind: "cop", noun: noun };
    }
    var endings = ["습니다", "습니까", "어요", "어", "다"];
    for (var i = 0; i < endings.length; i++) {
      var e = endings[i];
      if (word.length > e.length && word.slice(-e.length) === e) {
        var body = word.slice(0, -e.length), c = last(body);
        if (isH(c) && parts(c).jong === JONG_SS) return { kind: "past", P: body };
      }
    }
    if ((m = word.match(/^(.+)습니[다까]$/))) return { kind: "pres", stem: m[1] };
    if ((m = word.match(/^(.+)니[다까]$/)) && isH(last(m[1])) && parts(last(m[1])).jong === JONG_B) {
      var bs0 = m[1].slice(0, -1) + withJong(last(m[1]), 0);
      if (bs0 === "사" && livesAt(prev)) return { kind: "pres", stem: "살" }; /* 부산에서 삽니다 → 살아요 (not 사요) (2026-12-22) */
      if (bs0 === "파" && /^(땅|구덩이|굴|우물|구멍)[을를]$/.test(prev || "")) return { kind: "pres", stem: "파" }; /* 땅을 팝니다 = dig */
      return { kind: "pres", stem: lNida(bs0, prev) || bs0 }; /* 깁니다 → 길 (not 기), 압니다 → 알 */
    }
    if ((m = word.match(/^(들|걸|물|실|깨달)으세요$/))) return { kind: "hon", stem: { "들": "듣", "걸": "걷", "물": "묻", "실": "싣", "깨달": "깨닫" }[m[1]] }; /* 들으세요 = 듣다 (들십시오 ✕, 2026-12-30) */
    if ((m = word.match(/^(그|지|나|부|저|이|퍼부|이어 ?지)으세요$/))) return { kind: "hon", stem: m[1] + "으", s: { "그": "그어", "지": "지어", "나": "나아", "부": "부어", "저": "저어", "이": "이어", "퍼부": "퍼부어" }[m[1]] }; /* 줄을 그으세요 = 긋다 (거 / 그십시오 ✕, 2026-12-30) */
    if ((m = word.match(/^(.+)으세요$/))) return { kind: "hon", stem: m[1] };
    if ((m = word.match(/^(.+)세요$/)) && !hasFinal(last(m[1]))) return { kind: "hon", stem: m[1] };
    if (/요$/.test(word)) { var st = stemFromInf(word.slice(0, -1)); return st ? { kind: "pres", stem: st } : null; }
    if ((m = word.match(/^(.+)는다$/))) return { kind: "pres", stem: m[1] };
    if (/다$/.test(word)) {
      var b2 = word.slice(0, -1), lc = last(b2);
      if (isH(lc) && parts(lc).jong === JONG_N && !isDescriptive(b2)) {
        var s0 = b2.slice(0, -1) + withJong(lc, 0);
        /* ㄹ stems: 만든다 → 만들, 논다 → 놀, (…에서) 산다 → 살 (사다 = buy is also 산다) (2026-12-08 review: 사잖아 ✕ → 살잖아) */
        if (/^(흔드|써|드무|버)$/.test(s0)) return { kind: "pres", stem: B_NIDA_L[s0] }; /* 손을 흔든다 → 흔들어요 (2026-12-29) */
        if (L_DROP[s0] && s0 !== "파") return { kind: "pres", stem: L_DROP[s0] };
        if (s0 === "사" && livesAt(prev)) return { kind: "pres", stem: "살" };
        return { kind: "pres", stem: s0 };
      }
      return isDescriptive(b2) || HA_ADJ.test(b2) ? { kind: "pres", stem: b2 } : null; /* 중요하다 → 중요해요 (2026-12-23) */
    }
    var st2 = stemFromInf(word);
    return st2 ? { kind: "pres", stem: st2 } : null;
  }

  function formalPres(stem, q) {
    var l = last(stem), head = stem.slice(0, -1), p = parts(l);
    var tail = q ? "까" : "다";
    if (p.jong === 0) return head + withJong(l, JONG_B) + "니" + tail;
    if (p.jong === JONG_L) return head + withJong(l, JONG_B) + "니" + tail; /* 놀 → 놉니다 */
    return stem + "습니" + tail;
  }
  function plainPres(stem) {
    if (isDescriptive(stem) || HA_ADJ.test(stem)) return stem + "다";
    var l = last(stem), head = stem.slice(0, -1), p = parts(l);
    if (p.jong === 0) return head + withJong(l, JONG_N) + "다";
    if (p.jong === JONG_L) return head + withJong(l, JONG_N) + "다";      /* 놀 → 논다 */
    return stem + "는다";
  }

  /* -세요 / -십시오 drops the ㄹ: 아세요 → 알아, 만드세요 → 만들어 */
  var HON_L = { "아": "알", "만드": "만들", "노": "놀", "여": "열", "우": "울", "파": "팔", "거": "걸", "힘드": "힘들",
    "도": "돌", "미": "밀", "부": "불", "써": "썰", "다": "달", "버": "벌", "흔드": "흔들", "푸": "풀", "줄어드": "줄어들", "빠": "빨", "터": "털", "떠드": "떠들", "매다": "매달", "너": "널", "내미": "내밀", "베푸": "베풀", "머무": "머물" }; for (var hk in HON_L_MORE) HON_L[hk] = HON_L_MORE[hk]; /* 오른쪽으로 도세요 → 돌아 (돠 ✕) (2026-12-29) */
  /* Renders the parsed predicate at a speech level. null when we can't. */
  /* 묻어요 is "bury" (regular): the 반말 is 묻어, not 물어 (= ask) (2026-12-29) */
  function bury(from, w) { return w && /^(파)?묻어/.test(from) ? w.replace(/^(파)?물어/, "$1묻어") : w; }
  function renderLevel(pr, target, q) {
    if (!pr) return null;
    if (pr.kind === "nde") return target === "casual" ? pr.word : target === "polite" ? pr.word + "요" : null;
    if (pr.kind === "cop") {
      var f = hasFinal(last(pr.noun));
      if (pr.noun === "아니" && target === "polite") return "아니에요";
      if (pr.noun === "아니" && target === "formal") return q ? "아닙니까" : "아닙니다";
      if (target === "casual") return pr.noun + (f ? "이야" : "야");
      if (target === "polite") return pr.noun + (f ? "이에요" : "예요");
      if (target === "formal") return pr.noun === "거" ? (q ? "겁니까" : "겁니다") : pr.noun + (q ? "입니까" : "입니다");
      return pr.noun + (f ? "이다" : "다");
    }
    if (pr.kind === "promise") {
      if (target === "casual") return pr.L + "게";
      if (target === "polite") return pr.L + "게요";
      if (target !== "formal") return null;
      if (/^(놀|만들|열|팔|울|풀|걸|들|밀|빌|돌|살|알)$/.test(pr.L)) return pr.L + "겠습니다";
      if (/을$/.test(pr.L) && pr.L.length > 1 && hasFinal(pr.L.charAt(pr.L.length - 2))) return parts(pr.L.charAt(pr.L.length - 2)).jong === JONG_L ? null : pr.L.slice(0, -1) + "겠습니다"; /* 먹을게 → 먹겠습니다; 걸을게 (걷다) unsure */
      if (/^(지을|나을|부을|이을|도울|누울|구울)$/.test(pr.L)) return null;
      return pr.L.slice(0, -1) + withJong(last(pr.L), 0) + "겠습니다"; /* 줄게 → 주겠습니다 (줄겝니다 ✕) */
    }
    if (pr.kind === "lets") {
      if (target === "casual") return pr.stem + "자";
      if (target === "polite") { var li = pr.stem === "말" ? "마" : inf(pr.stem); return li ? li + "요" : null; }  /* 같이 먹자 → 먹어요 */
      if (target === "formal") return hasFinal(last(pr.stem)) && parts(last(pr.stem)).jong !== JONG_L ? pr.stem + "읍시다" : pr.stem.slice(0, -1) + withJong(last(pr.stem), JONG_B) + "시다";
      return null;
    }
    if (pr.kind === "sio" || pr.kind === "cmd") {
      var irs = { "낫": "나", "짓": "지", "긋": "그", "젓": "저", "붓": "부", "잇": "이", "듣": "들", "걷": "걸", "돕": "도우", "눕": "누우", "굽": "구우" }[pr.stem];
      if (irs && target !== "casual") return irs + (/우$/.test(irs) ? "" : "으") + (target === "formal" ? "십시오" : "세요"); /* 빨리 나아 → 나으세요 (낫으세요 ✕) (2027-01-01) */
      var fc = hasFinal(last(pr.stem)) && parts(last(pr.stem)).jong !== JONG_L, cb = parts(last(pr.stem)).jong === JONG_L ? pr.stem.slice(0, -1) + withJong(last(pr.stem), 0) : pr.stem;
      if (/^(주무|드|계)$/.test(pr.stem) && target === "casual") return null;
      if (target === "casual") return pr.stem === "마" ? "마" : inf(HON_L[pr.stem] || pr.stem);
      if (pr.stem === "먹" && target !== "casual") return target === "formal" ? "드십시오" : "드세요";
      if (pr.stem === "자" && target !== "casual") return target === "formal" ? "주무십시오" : "주무세요";
      if (target === "polite") return cb + (fc ? "으세요" : "세요");       /* 질문해 → 질문하세요, 기다려 주십시오 → 주세요 */
      if (target === "formal") return cb + (fc ? "으십시오" : "십시오");   /* not the statement 질문합니다 */
      return null;
    }
    if (pr.kind === "past") {
      /* 문을 닫아 주시겠어요? → 줄래? */
      if (target === "casual" && q && /시겠$/.test(pr.P)) {
        var ws = pr.P.slice(0, -2);
        if (/으$/.test(ws) && ws.length > 1) ws = ws.slice(0, -1);
        if (ws) return withL(ws) + "래";
      }
      if (target === "casual") return pr.P + "어";
      if (target === "polite") return pr.P + "어요";
      if (target === "formal") return pr.P + (q ? "습니까" : "습니다");
      return pr.P + "다";
    }
    if (pr.kind === "sfx") {
      var bs = pr.past ? pr.P : pr.near || pr.stem; /* near: 부(네) of 불다 */
      if (target === "casual") return bs + pr.sfx;
      if (target === "polite") return bs + (pr.sfx === "지" ? "죠" : pr.sfx + "요");
      if (pr.sfx === "잖아") return null; /* no clean 합니다체 / -다 form */
      if (target === "formal" && pr.sfx === "지") return bs + "지요";
      if (target === "formal") return pr.past ? pr.P + (q ? "습니까" : "습니다") : formalPres(pr.stem, q);
      if (q) return null;
      return pr.past ? pr.P + "다" : plainPres(pr.stem);
    }
    if (pr.kind === "hon" && pr.honSubj) {
      /* 어머니께서는 … 준비하세요 tells what someone respected does: 준비하십니다 / 준비하셔, not the command 준비하십시오 (2026-12-22) */
      var hst = /^(듣|걷|묻|싣|깨닫)$/.test(pr.stem) ? withJongAt(pr.stem, JONG_L) + "으" : pr.stem + (hasFinal(last(pr.stem)) ? "으" : "");
      if (target === "casual") return hst + "셔";
      if (target === "formal") return hst + (q ? "십니까" : "십니다");
      return target === "plain" && !q ? hst + "신다" : null;
    }
    if (pr.kind === "hon") {
      if (/^(주무|드|계)$/.test(pr.stem)) return null; /* 주무세요 / 드세요 / 계세요 are special honorific verbs (주뭐 ✕) */
      if (target === "casual") return pr.s || (pr.stem === "도우" ? "도와" : pr.stem === "마" ? "마" : inf(HON_L[pr.stem] || pr.stem)); /* 아세요? → 알아? */
      if (target === "formal" && !q) return /^(듣|걷|묻|싣|깨닫)$/.test(pr.stem) ? withJongAt(pr.stem, JONG_L) + "으십시오" : pr.stem + (hasFinal(last(pr.stem)) && parts(last(pr.stem)).jong !== JONG_L ? "으십시오" : "십시오"); /* 쉬세요 → 쉬십시오 */
      return null; /* -(으)세요 is already respectful */
    }
    var i = /놓$/.test(pr.stem) ? pr.stem.slice(0, -1) + "놔" : inf(pr.stem); /* 저기 놔요 ↔ 놔 (놓아) */
    /* 어떻게 생각하십니까? → 생각하세요? (생각하셔요 is rarely said) (2026-12-23) */
    if (target === "polite" && /.시$/.test(pr.stem) && !/(마|모|부|적|쑤|성가)시$/.test(pr.stem)) return pr.stem.slice(0, -1) + "세요";
    if (target === "casual") return i;
    if (target === "polite") return i ? i + "요" : null;
    if (target === "formal") return formalPres(pr.stem, q);
    return q ? null : plainPres(pr.stem);
  }

  /* Which speech level the situation asks for, given the sentence's current level. null = keep. */
  function targetLevel(sit, level) {
    if (!level) return null;
    if (sit.level) return sit.level === level || (sit.level === "casual" && level === "plain") ? null : sit.level;
    if (!sit.level && sit.nuance && sit.listener && !sit.preset.match(/^[a-z]+\+/)) {
      /* Custom text only: its listener still decides the level */
      if (sit.listener === "casual") return level === "polite" || level === "formal" ? "casual" : null;
      return level === "casual" || level === "plain" ? "polite" : null;
    }
    var L = sit.listener, P = sit.preset;
    if (L === "casual") return level === "polite" || level === "formal" ? "casual" : null;
    if (L === "diary") return level !== "plain" ? "plain" : null;
    if (L === "family") return level === "formal" ? "polite" : null;
    if (L === "formal") {
      /* Coworker/Boss and Polite/Stranger: 해요체 is the natural spoken default (user review 2026-11-30).
         합니다체 input is kept as it is (fine for reports, meetings, interviews). */
      return level === "casual" || level === "plain" ? "polite" : null;
    }
    return null;
  }
  /* Questions to a boss sound more natural in 해요체 than in 합니까. */
  function adjustForQuestion(target, q) { return target === "formal" && q ? "polite" : target; }

  var PRON_DOWN = { "저는": "나는", "저도": "나도", "제가": "내가", "저를": "나를", "저한테": "나한테", "저랑": "나랑", "저의": "나의", "제": "내", "저": "나", "저희": "우리", "저희는": "우리는",
    "저에게": "나에게", "저에게는": "나에게는", "저에게도": "나에게도", "저한테는": "나한테는", "저한테도": "나한테도", "제게": "내게", "저하고": "나하고", "저와": "나와", "저보다": "나보다", "저만": "나만", "저희가": "우리가", "저희를": "우리를", "저희에게": "우리에게",
    "전": "난", "절": "날", "저한텐": "나한텐", "저보단": "나보단", "저에겐": "나에겐", "제겐": "내겐", "저흰": "우린", "저흴": "우릴" };
  /* 전 / 절 are short for 저는 / 저를 only here; 전 남자친구 (ex), 전 세계 (whole), 전 먹어요 (jeon?), 절 구경 (temple) stay (2027-01-01) */
  var ME_VERB = /^(도와|도우|도왔|기다|사랑|좋아|싫어|믿|이해|부르|불러|불렀|초대|만나|만났|데려|데리|잊|잡|놀리|놀려|무시|칭찬|소개|깨우|깨워)/;
  function notMe(core, real, i) {
    var nx = (real[i + 1] || {}).core || "", pv = real[i - 1];
    if (core === "절") return !ME_VERB.test(nx);
    if (core !== "전") return false;
    return !!pv && !/[.!?,…]/.test(pv.punct || "") && !/^(그럼|근데|그런데|그래서|사실|네|아니요|하지만|그리고)$/.test(pv.core) ||
      /^(부치|부쳐|부쳤|먹|세계|세기|세대|시대|정부|정권|시즌|주에|달에|해에|애인|동료|직원|총리|지역|과목|재산|가족|구간|좌석|메뉴|국민|날|남편|아내|남친|여친|남자친구|여자친구|직장|회사|주인|대통령|학년|학기|시간|단계|과정|체|국|품목|세대|인류|부|만들|시켜|시키|주문|좋아하는)/.test(nx);
  }
  /* 저 + these nouns is the demonstrative "that" (저 사람), not "I" */
  var DEM_NEXT = /^(사람|분|것|거|곳|쪽|집|건물|아이|애|남자|여자|친구|학생|책|차|산|나무|가게|식당|방|옷|강아지|고양이|하늘|위|아래|앞|뒤|옆|안|밖|때|날|길|문|건|게|정도|만큼|(가방|영화|신발|구두|모자|그림|사진|노래|카페|병원|은행|회사|선생님|아저씨|아주머니|아줌마|할머니|할아버지|의자|책상|컵|시계|우산|버스|택시|기차|자전거|비행기|자동차|꽃|별|드라마|간판|빵|케이크|치마|바지|셔츠)(은|는|이|가|도|만|만큼|보다|처럼)$|(가방|신발|구두|모자|시계|우산|케이크|치마|바지|셔츠)(을|를)$)/;
  var PRON_UP = { "나는": "저는", "나도": "저도", "내가": "제가", "나를": "저를", "나한테": "저한테", "나랑": "저랑", "나의": "저의", "내": "제", "난": "전", "나": "저",
    "나에게": "저에게", "나에게는": "저에게는", "나에게도": "저에게도", "나한테는": "저한테는", "나한테도": "저한테도", "내게": "제게", "나하고": "저하고", "나보다": "저보다", "나만": "저만",
    "날": "절", "나한텐": "저한텐", "나보단": "저보단", "나에겐": "저에겐", "내겐": "제겐" }; /* not 나와: also "come out" */

  /* ---------- Analysis ---------- */
  function splitParticle(core) {
    if (NOT_PARTICLE[core]) return null;
    for (var k = 0; k < PARTICLES.length; k++) {
      var s = PARTICLES[k];
      if (core.length > s.length && core.slice(-s.length) === s) {
        var stem = core.slice(0, -s.length);
        if (!isH(last(stem))) continue;
        if ((s === "이" || s === "가") && /(다|고|면|서|지|게)$/.test(stem)) continue; /* 갔다가, 먹다가 */
        if (s === "는" && hasFinal(last(stem)) && !NEUN_NOUNS.test(stem)) return null; /* 먹는, 있는: ending, not 은/는 */
        return { stem: stem, p: s };
      }
    }
    return null;
  }

  /* 바지가, 바다가, 라면이 (2027-01-01): nouns that end like a verb ending, so splitParticle leaves them alone. Colour only: no rule sees them. */
  var ENDS_LIKE = /^(.*(바지|편지|강아지|송아지|아버지|휴지|반지|돼지|잡지|먼지|가지|감자튀김|소시지|메시지|페이지|이미지|에너지|단지|거지|바다|캐나다|수다|사이다|가게|무게|지게|사고|광고|창고|냉장고|보고|경고|최고|교과서|보고서|계약서|설명서|신청서|순서|질서|비서|경찰서|부서|라면|화면|장면|냉면|표면|쫄면|자장면|짜장면|짬뽕라면))(이|가)$/;
  function nounMark(core) {
    var m = core.match(ENDS_LIKE);
    if (!m || /^(보고|사고|가지|거지|수다|최고|바다가가|단지)$/.test(m[1]) && !/^(사고|최고)가$/.test(core) || hasFinal(last(m[1])) !== (m[3] === "이")) return null;
    return [{ t: m[1] }, { t: m[3], c: "part" }];
  }
  /* 요리하는 것, 좋은 책, 먹어도 돼요 (2027-01-01): 는 / 은 / 도 here is a verb ending, not the particle, so it gets the ending colour and no particle help.
     A stem that is also a noun (배우, 나, 차, 사 …) counts only before a word that needs a verb in front (것, 때, 사람 …). */
  var ADN_NEXT = /^(것|거|게|건|걸|곳|때|사람|분|날|일|길|중|동안|데|이유|방법|친구|학생|버릇|습관|말|음식|책|영화|노래|아이|물|버스|시간|순간|생각)/;
  var ALSO_NOUN = /^(배우|나|저|너|차|사|가|자|보|타|오|아|주|서|비|이|기|지|켜|시|마|누|우|노|푸|추|드|파|내|두|버|치|세우|미치|하루|지하|부하|영하|이하|낙하|축하)$/;
  var EUN_STEM = /^(많|좋|같|높|낮|짧|얇|젊|넓|좁|싫|붉|밝|맑|늙|굵|검|깊|옳|옅|읽|먹|앉|찾|씻|닫|받|놓|넣|않|괜찮|작|적|귀찮|점잖|수많|똑같|싶|얻|남|닮|찍|잃|맞|낳|믿|맡|겪|쌓|넘|붙|낡|끓|젖|썩|굶)$/;
  function verbShape(stem, p, next) {
    if (p === "이" && /^(깨끗|따뜻|반듯|버젓|느긋|틈틈|곰곰|일일|겹겹|나날|많)$/.test(stem)) return "adv";
    if (p === "하고") return isVerbStem(stem + "하") || isDescriptive(stem + "하") ? "end" : null; /* 구경하고 싶어요, 조용하고: 하다, not 친구하고 */
    if (!next) return null;
    if (p === "을") return stem !== "남" && stem !== "검" && (EUN_STEM.test(stem) || stem === "있" || stem === "없") ? "end" : null; /* 먹을 곳 */
    if (p === "은") return EUN_STEM.test(stem) ? "end" : null;
    if (p === "도") return !/[국랑본일스]어$/.test(stem) && /[가-힣](어|아|여|해|와|워|봐|줘)$|^(가|와|자|사|해|봐|써|타)$/.test(stem) && /^(돼|되|됩|될|괜찮|좋)/.test(next) ? "end" : null;
    if (p !== "는") return null;
    if (ALSO_NOUN.test(stem)) return !/^(나|저|너)$/.test(stem) && ADN_NEXT.test(next) ? "end" : null;
    return isVerbStem(stem) || (stem.length > 1 && /[하되]$/.test(stem)) ? "end" : null; /* 추구하는, 계속되는 */
  }

  function fixParticle(stem, p) {
    var fin = hasFinal(last(stem));
    if (p === "을" && !fin) return { fix: "를", rule: "obj", card: "eul-reul", conf: "high" };
    if (p === "를" && fin) return { fix: "을", rule: "obj", card: "eul-reul", conf: "high" };
    if (p === "은" && !fin) return { fix: "는", rule: "topic", card: "eun-neun", conf: "high" };
    if (p === "는" && fin) return { fix: "은", rule: "topic", card: "eun-neun", conf: stem === "집" ? "low" : "high" };
    if ((p === "이" || p === "가") && PRON_GA[stem]) return { stem: PRON_GA[stem], fix: "가", rule: "subj", card: "i-ga", conf: "high" };
    if (p === "이" && !fin && !I_WORDS.test(stem + p)) return { fix: "가", rule: "subj", card: "i-ga", conf: "low" };
    /* 받침 ㄴ + 가 is usually the -(으)ㄴ가 / -는가 / -든가 ending (슬픈가 봐, 이상한 건가): not judged (2026-12-04 corpus) */
    if (p === "가" && /^(돈|손|산|문|눈|사진|시간|우산|직원|공원|병원|학원|라면|계란|외국인|한국인|회사원|남편)$/.test(stem)) return { fix: "이", rule: "subj", card: "i-ga", conf: "low" }; /* 돈가 없어요 */
    if (p === "가" && fin && !/^(담가|잠가)$/.test(stem + p) && !GA_NOUNS.test(stem + p) && parts(last(stem)).jong !== JONG_N) return { fix: "이", rule: "subj", card: "i-ga", conf: "low" };
    return null;
  }

  /* 피곤해서 → 피곤하니까, 먹어서 → 먹으니까, 가서 → 가니까. null when unsure. */
  /* -아/어서 = "and then, with that": 고기를 구워서 드세요, 사진을 찍어서 보내 주세요 (구우니까 ✕) (2026-12-29, long sentences).
     Verbs that prepare something for the next action. SEQ_OBJ ones also mean something else (값이 싸서, 돈이 적어서, 배가 불러서), so they need an object. */
  var SEQ_VERB = /^((구|데)워|(썰|접|섞|벗|볶|삶|깎|찍|뽑|묶|담|닦|풀|뜯|볶|씹|붙|읽|찢|꺾|갈|빻|심|엮|들|걸|뛰|집|얹|넣|놓|꽂|다듬|뒤집)[아어]|녹여|식혀|부숴|꺼내|보내|빼|떼|캐|끓여|두드려|바꿔|다려|잘라|비벼|데려와|데려가|가져와|가져가|벗겨|말려|소리쳐|골라|튀겨|부쳐|돌려|그려|옮겨|나눠|나누어|채워|외워|배워|빌려|키워|치워|눌러|뿌려|발라|갈아|버무려|저어|모셔|맡겨|합쳐|고쳐|던져|부어|이어|만들어|들러|물어봐|여쭤봐|여쭈어봐|찾아봐|구해|통해|더해|정해|(저장|복사|정리|예약|연락|전화|검색|준비|요리|계산|포장|신청|등록|작성|출력|인쇄|번역|확인|주문|스캔|편집|압축|촬영|녹음|소독|세탁|조절|운전|첨부|연결|분리|구분|설치|다운로드|업로드|캡처|선택|입력|기록|수정|변경|교환|환전|상의|의논|협력|집중|공부|연습)해)서$/;
  var SEQ_OBJ = /^(싸|적어|써|불러|쪄|까|짜|타|사|벌어|모아|따|펴|켜|열어|닫아)서$/;
  var SEQ_NOT = /(잃|잊|버려|놓쳐|다쳐|깨|깨뜨려|부서져|부숴|틀려|망쳐|좋아해|싫어해|사랑해|무서워해|걱정해|몰라|못해|잘해|봐|받아|먹어|마셔|끝내|마쳐|시작해|이겨|느껴|타|알아|취소해|졸업해|그만둬|앓아|참아|기다려|안 해|해)서$/;
  function thenSeo(cores, i) {
    var c = cores[i], p = cores[i - 1] || "";
    if (/[가-힣][이가]$/.test(p) && !/^(같이|많이|깊이|높이|일일이)$/.test(p)) return false; /* 살이 쪄서, 돈이 적어서 = because */
    if (SEQ_VERB.test(c)) return !(p === "다" || p === "이미" || p === "벌써"); /* 숙제를 다 … 해서 = finished */
    /* 아이를 깨워서, 마늘을 다져서: something is done to the object first. Verbs that tell what happened to the speaker stay reasons. */
    if (/[가-힣][을를]$/.test(p) && !SEQ_NOT.test(c)) return true;
    return SEQ_OBJ.test(c) && cores.slice(Math.max(0, i - 3), i).some(function (x) { return /[가-힣](을|를|에|로)$/.test(x) && !/^(따로|별로|바로|새로|서로|너무)$/.test(x); });
  }
  /* 비가 와서 길이 미끄러우니까 조심하세요: 와서 is the reason of the clause in the middle, not of the request (2026-12-29) */
  function midClause(cores, i) {
    return cores.slice(i + 1, -1).some(function (x) { return /(.니까|지만|.는데|은데|.면)$/.test(x) && !/^(라면|화면|장면|측면|정면|표면|냉면|쫄면|비빔면|가면|수면|그러면|그런데|하지만|그러니까|그렇지만)$/.test(x) || (isH(last(x)) && /데$/.test(x) && x.length > 1 && parts(x.charAt(x.length - 2)).jong === JONG_N && !/^(그런데|한데|가운데)$/.test(x)); });
  }
  function toNikka(core) {
    if (core === "어서") return null; /* 어서 오세요 = "come in", not a reason (2026-12-23) */
    if (!/서$/.test(core) || /(에서|께서|에게서|한테서|로서|부터서)$/.test(core) || core.length < 2 || NOT_SEO.test(core)) return null; /* 어머니께서 = particle (2026-12-04 corpus) */
    /* 블라인드 시험 2026-12-16: 열어버려서 / 열어 놓아서 = 열어서 + helper verb: same "then" meaning as 열어서 */
    var auxM = core.match(/^(.+?[아어])(버려|놓아|놔|둬|두어)서$/);
    if (auxM && NOT_SEO.test(auxM[1] + "서")) return null;
    var body = core.slice(0, -1); /* drop 서 */
    if (/해$/.test(body)) return body.slice(0, -1) + "하니까";
    if (SEO_EXCEPTIONS.hasOwnProperty(body)) return SEO_EXCEPTIONS[body] ? SEO_EXCEPTIONS[body] + "니까" : null;
    /* compound words: 배고파 → 배 + 고파 → 배고프 (2+ syllable keys only) */
    for (var k in SEO_EXCEPTIONS) {
      if (k.length >= 2 && body.length > k.length && body.slice(-k.length) === k)
        return SEO_EXCEPTIONS[k] ? body.slice(0, -k.length) + SEO_EXCEPTIONS[k] + "니까" : null;
    }
    var ir = irregularStem(body);
    if (ir && !hasFinal(last(ir))) return ir + "니까"; /* 골라서 → 고르니까 (골라니까 ✕) (2026-12-29) */
    var l = last(body), head = body.slice(0, -1);
    if (!isH(l)) return null;
    if ((l === "아" || l === "어") && head && isH(last(head)) && hasFinal(last(head))) {
      var sl = last(head), sp = parts(sl);
      if (sl === "있") return head + "으니까"; /* 있어서 / 맛있어서 → 있으니까 / 맛있으니까 */
      if (sp.jong === JONG_SS) return null; /* 갔어서: not a pattern we judge */
      if (sp.jong === JONG_L) return head.slice(0, -1) + withJong(sl, 0) + "니까"; /* 살아서 → 사니까 */
      return head + "으니까";
    }
    var p = parts(l);
    if (p.jong !== 0) return null;
    var base;
    switch (p.jung) {
      case 0: case 4: case 1: case 5: base = l; break;          /* 가 서 내 세 */
      case 9: base = mk(p.cho, 8, 0); break;                    /* 와 → 오, 봐 → 보 */
      case 14: base = mk(p.cho, 13, 0); break;                  /* 줘 → 주, 배워 → 배우 */
      case 6: base = mk(p.cho, 20, 0); break;                   /* 마셔 → 마시 */
      case 10: base = mk(p.cho, 11, 0); break;                  /* 돼 → 되 */
      default: return null;
    }
    return head + base + "니까";
  }

  function diffSegs(oldTok, newTok) {
    var i = 0;
    while (i < oldTok.length && i < newTok.length && oldTok.charAt(i) === newTok.charAt(i)) i++;
    return [{ t: newTok.slice(0, i) }, { t: newTok.slice(i), c: "ok" }];
  }

  /* Misspelled past forms: 와써/했써 → 왔어/했어, 오았·와었 → 왔, 가았·가었 → 갔. null when fine. */
  /* -ㅂ니다 / -습니다 written as it sounds (2026-12-04, learner corpus: 열심이 함니다, 노력을 했숨니다).
     Standard Korean has no ㅁ받침 + 니다, so this is safe:
       함니다 → 합니다, 감니다 → 갑니다, 씀니다 → 씁니다 (the ㅁ받침 becomes ㅂ)
       했슴니다 / 했숨니다 / 있음니다 / 했읍니다 → 했습니다 / 있습니다 (after a 받침 the ending is 습니다)
     니까 only when it is a question (함니까?), because -니까 is also the "because" ending. */
  function fixNidaSpell(core, question, before) {
    /* 2026-12-08 (native review): ㄹ stem + 습니다 / 니다 drops ㄹ (만들습니다 → 만듭니다, 살니다 → 삽니다),
       -ㄴ습니다 → -ㅂ니다 (풀린습니다 → 풀립니다; 신습니다 / 안습니다 are real verbs), 하니다 → 합니다, 이니다 → 입니다. */
    var mS = core.match(/^(.*)([가-힣])습니(다|까)$/);
    if (mS && (mS[3] === "다" || question)) {
      var cS = mS[2], pS = parts(cS);
      if (pS.jong === JONG_L) return mS[1] + withJong(cS, JONG_B) + "니" + mS[3];
      if (pS.jong === JONG_N && mS[1] && !/(신|안)$/.test(cS)) return mS[1] + withJong(cS, JONG_B) + "니" + mS[3];
    }
    var mN = core.match(/^(.*)([가-힣])니(다|까)$/);
    /* 먹었니다 → 먹었습니다, 먹어었니다 → 먹었습니다 (2026-12-23) */
    if (mN && parts(mN[2]).jong === JONG_SS && (mN[3] === "다" || question)) return mN[1].replace(mN[2] === "었" || mN[2] === "았" ? /[아어]$/ : /$^/, function (x, at) { return at > 0 && hasFinal(mN[1].charAt(at - 1)) ? "" : x; }) + mN[2] + "습니" + mN[3];
    if (mN && mN[2] !== "습" && (mN[3] === "다" || question)) {
      var cN = mN[2], pN = parts(cN);
      if (pN.jong === JONG_L) return mN[1] + withJong(cN, JONG_B) + "니" + mN[3];          /* 살니다 → 삽니다 */
      if (mN[1] && (cN === "하" || (cN === "이" && hasFinal(last(mN[1]))))) return mN[1] + withJong(cN, JONG_B) + "니" + mN[3]; /* 일하니다, 것이니다 */
    }
    var m = core.match(/^(.*?)([가-힣])(니다|니까)(요?)$/);
    if (!m || m[4] || (m[3] === "니까" && !question)) return null;
    /* 덥니다 → 덥습니다, 무겁니다 → 무겁습니다 (2027-01-01). 쉽니다 (쉬다), 맵니다 (매다), 굽니다, 춤을 춥니다 are right */
    if (/^[덥춥]$/.test(m[1] + m[2]) && before !== undefined && !/([을를]|^(춤[도만은]?|못|잘|같이|함께))$/.test(before)) return m[2] + "습" + m[3]; /* 날씨가 덥니다; 춤을 춥니다, 짐을 덥니다 stay */
    if (parts(m[2]).jong === JONG_B && /^(어렵|가깝|무겁|가볍|귀엽|즐겁|반갑|아름답|고맙|부럽|시끄럽|더럽|뜨겁|차갑|무섭|어둡|외롭|싱겁|새롭|안타깝|두렵|부끄럽|두껍|미끄럽|부드럽|아깝|지겹|우습|사납|자연스럽|사랑스럽)$/.test(m[1] + m[2])) return m[1] + m[2] + "습" + m[3];
    var head = m[1], ch = m[2], p = parts(ch), prev = head ? last(head) : "";
    var fix = null;
    var sumLike = (p.cho === 9 || p.cho === 11) && (p.jung === 18 || p.jung === 13); /* 스/수/으/우 + ㅁ or ㅂ */
    if (prev !== "돋" && sumLike && (p.jong === 16 || (p.jong === JONG_B && p.cho === 11)) && prev && hasFinal(prev)) fix = "습";  /* 했숨, 있음, 했읍 → 습 */
    else if (p.jong === 16) fix = withJong(ch, JONG_B);                                                          /* 함 → 합 */
    return fix ? head + fix + m[3] : null;
  }

  /* ---------- Common misspellings (2026-12-08, user decision: word spelling is checked now) ----------
     Built from the native speaker's sheet review (1,342 sentences) and common learner slips.
     Only forms that are never correct Korean, so a hit is a sure fix. */
  var SPELL_WORDS = [
    [/핼(?=(까|게|래)요?$|거예요$|거야$|수$|때$)/, "할"], [/^핼$/, "할"], [/^(숴|쉬어)었/, "쉬었"], [/^쉈(?=[다어습는지])/, "쉬었"], [/^숴(요|서)?$/, "쉬어$1"], /* 여행핼까요 → 할까요, 숴었다 → 쉬었다 (2026-12-23) */
    [/^않되요$/, "안 돼요"], [/^끝[아어](?=자마자|서|요$)/, "끝나"], [/^피(군|건)(?=[하해했한합])/, "피곤"], /* 끝아자마자 → 끝나자마자, 피군해서 → 피곤해서 (2026-12-23) */
    [/됬/g, "됐"], [/되요$/, "돼요"], [/되서$/, "돼서"],
    [/^열심[에이]$/, "열심히"], [/(데문에|떼문에|때무네|떄문에|때문애)/, "때문에"],
    [/^외냐/, "왜냐"], [/^왜냠하면/, "왜냐하면"],
    [/^얼런/, "얼른"], [/^취근/, "최근"], [/^소님/, "손님"], [/^마너/, "매너"], [/^점망/, "전망"], [/^현제/, "현재"],
    [/^유즘/, "요즘"], [/^사화적/, "사회적"], [/^게발/, "개발"], [/^드디오$/, "드디어"], [/^존쟁/, "존재"], [/^닐씨/, "날씨"],
    [/^건간/, "건강"], [/^가개/, "가게"], [/^줄업/, "졸업"], [/^사뀔/, "사귈"], [/^즌기/, "즐기"], [/^즌깁/, "즐깁"],
    [/다너왔/, "다녀왔"], [/다너오/, "다녀오"], [/^(엄마|아빠|.+님)게서/, "$1께서"], [/^제에[께게]$/, "저에게"], [/에께$/, "에게"],
    [/^두째/, "둘째"], [/^세째/, "셋째"], [/^이러나/, "일어나"], [/^이러났/, "일어났"], [/^부듯/, "뿌듯"], [/^삐싸/, "비싸"], [/^삐쌌/, "비쌌"],
    [/^몇일/, "며칠"], [/^금새$/, "금세"], [/^왠만/, "웬만"], [/^웬지$/, "왠지"], [/^오랫만/, "오랜만"],
    [/^설겆이/, "설거지"], [/^희안/, "희한"], [/^역활/, "역할"], [/^일일히$/, "일일이"], [/^깨끗히$/, "깨끗이"],
    [/^틈틈히$/, "틈틈이"], [/^곰곰히$/, "곰곰이"], [/^어의없/, "어이없"], [/^종아(하|해|했|합|한)/, "좋아$1"], [/^종아습/, "좋아습"],
    /* 2026-12-09 (native review, second pass) */
    [/^좋아자/, "좋아하"], [/^좋아잘$/, "좋아질"], [/^힘들(졌|져)/, "힘들어$1"], [/([가-힣][아어])진어(요?)$/, "$1져$2"], [/([가-힣][아어])져다$/, "$1졌다"],
    [/^떠부터$/, "때부터"], [/^셋기/, "세끼"], [/^여덜/, "여덟"], [/^재미었/, "재미있었"], [/^십(습니|어요|었)/, "싶$1"], [/([가-힣]{2})면소$/, "$1면서"],
    [/^(.*)전에부터$/, "$1전부터"], [/^대해만$/, "대해서만"], [/^일찍에$/, "일찍"], [/^사화(에|는|가|의|를|와|에서)$/, "사회$1"], [/^쩨일$/, "제일"],
    [/^가변워/, "가벼워"], [/^이루야$/, "이뤄야"], [/습나다$/, "습니다"], [/([았었였했셨])어습니다$/, "$1습니다"],
    /* 2026-12-15 (owner test before Reddit) */
    [/^마니$/, "많이"], [/^(.*)해면$/, "$1하면"], [/^가튼$/, "같은"], [/^가타(요|서)?$/, "같아$1"], [/^시러(요|서|도)?$/, "싫어$1"], [/^시렀/, "싫었"],
    [/^(재미|맛|멋)업(?=[어었습는고지다으을네])/, "$1없"], [/^도서간/, "도서관"], /* 2026-12-28 */
    [/저녘/g, "저녁"], [/불럽요$/, "불러요"], [/([가-힣])하요$/, "$1해요"],
    /* 2026-12-16 blind test */
    [/^외러(?=[워우웠울운])/, "외로"], [/^외럽/, "외롭"], /* 외러워요 → 외로워요 (2026-12-23) */
    [/고십/, "고싶"], [/겄/g, "겠"], [/^음식장/, "음식점"], [/^남새/, "냄새"], [/^렌틀/, "렌트"], [/^터들/, "터득"], [/^좋아난$/, "좋아하는"], [/^(따뜻|깨끗|조용|씩씩)타/, "$1하"], [/십시요$/, "십시오"], [/([^십\s])시요$/, "$1세요"]
  ];
  var MOTION_NEXT = /^(가|갑|갈|간|갔|와|왔|오|온|올|옵|다니|다녀)/;
  /* Returns { word, conf } or null. next = the following word (for 하로 가요, 셋 번째). */
  /* 의사이에요 → 의사예요, 마리아이에요 → 마리아예요: these end in a vowel and have no 이 of their own (사이, 아이, 차이, 나이 do) (2027-01-01) */
  var VOW_N = /(의|간호|요리|교|미용|변호|회|목|검|판|약|기)사$|(리아|시아|니아|디아|피아|바나나|누나|바보|파스타|비디오|라디오)$|(기|자동|녹|홍|주|열)차$/;
  var I_NOUN = /^(길|집들|[봄가을]*나들|남생|좀생)$/; /* 길이, 집들이, 나들이: the 이 is part of the noun (길은, 집들은 ✕) (2026-12-29) */
  var S_NOUN = /(씨앗|엿|쑥갓|삿갓|^갓|골리앗)을$/; /* nouns in ㅅ: 씨앗을, 물엿을 (씨았을 ✕) (2026-12-29) */
  function spellWord(core, next, prev) {
    if (REAL_WORD.test(core) || MADE.test(core + " " + (next || ""))) return null;
    var out = core;
    SPELL_WORDS.forEach(function (r) { out = out.replace(r[0], r[1]); });
    var m, conf = "high", rule = null;
    /* -(으)러 + 가다/오다: 먹어러 → 먹으러, 일하로 (가요) → 일하러, 놀어 / 놀려 (가요) → 놀러 */
    if ((m = out.match(/^(.*[가-힣])[아어]러$/)) && hasFinal(last(m[1]))) out = m[1] + (parts(last(m[1])).jong === JONG_L ? "" : "으") + "러";
    if (/하로$/.test(out) && MOTION_NEXT.test(next || "")) out = out.slice(0, -1) + "러";
    if (out === "놀어가는" && /^(시간|날|사람|날이|시간이|시간을)/.test(next || "")) return { word: "노는", rule: "spellWord", conf: "low" }; /* 놀어가는 시간이 없어요 (2026-12-31) */
    if (/^놀[어려]$/.test(out) && MOTION_NEXT.test(next || "")) out = "놀러";
    if ((m = out.match(/^놀[어려]([가와오갔왔갈올온간])(.*)$/))) out = "놀러" + m[1] + m[2];
    if (out === "셋" && /^번째/.test(next || "")) out = "세";
    /* 2026-12-09: 좋아지 수 → 좋아질 수, 좋아하질 (뿐만) → 좋아질 (좋아하질 않아 = 좋아하지를 stays), -ㄹ 깁니다 / 건다 → 겁니다 / 거다, 땀을 흘러 → 흘려 */
    if (/[아어]지$/.test(out) && next === "수") out = out.slice(0, -1) + "질";
    if (out === "좋아하질" && !/^(않|못|안)/.test(next || "")) out = "좋아질";
    if (/^(깁니다|건다)$/.test(out) && prev && !/[을를]$/.test(prev) && isH(last(prev)) && parts(last(prev)).jong === JONG_L) out = out === "깁니다" ? "겁니다" : "거다";
    if (/^흘러/.test(out) && /^땀(을|이)?$/.test(prev || "")) out = out.replace(/^흘러/, "흘려");
    if (out === "마십시다" && /지$/.test(prev || "")) out = "맙시다"; /* 먹지 마십시다 → 먹지 맙시다 (마시다 "drink" + -ㅂ시다 stays) */
    /* ㄹ dropped before -니까 / -세요: 살니까 → 사니까, 만들세요 → 만드세요 (2026-12-15 owner test) */
    if ((m = out.match(/^(.*)([가-힣])(니까요?|세요)$/)) && parts(m[2]).jong === JONG_L) out = m[1] + withJong(m[2], 0) + m[3];
    /* -ㄹ께(요) → -ㄹ게(요): 할께요 → 할게요 */
    if ((m = out.match(/^(.*[가-힣])께(요?)$/)) && parts(last(m[1])).jong === JONG_L) out = m[1] + "게" + m[2];
    /* past forms before a noun: 먹어던 → 먹었던, 해던 → 했던, 재미있었은 → 재미있었던 */
    if ((m = out.match(/^(.*[가-힣])([아어])던$/)) && hasFinal(last(m[1]))) out = m[1] + (m[2] === "아" ? "았" : "었") + "던";
    if (/해던$/.test(out)) out = out.replace(/해던$/, "했던");
    if ((m = out.match(/^(.*)([가-힣])은$/)) && parts(m[2]).jong === JONG_SS && !/[있겠]/.test(m[2])) {
      /* 봤은 후에 → 본 후에: -(으)ㄴ 후에 / 다음에 / 뒤에 / 지 takes no past tense (2026-12-08 user test). Before other nouns: 재미있었은 일 → 재미있었던 */
      var ps1 = /^(후|다음|뒤|지|적)/.test(next || "") ? stemFromPast(m[1] + m[2]) : null;
      if (ps1) { rule = "pastAfter"; var lj = parts(last(ps1)).jong; out = lj === 0 ? ps1.slice(0, -1) + withJong(last(ps1), JONG_N) : lj === JONG_L ? ps1.slice(0, -1) + withJong(last(ps1), JONG_N) : ps1 + "은"; }
      else if (m[1]) out = m[1] + m[2] + "던";
    }
    /* 먹엇다 → 먹었다, 햇는데 → 했는데, 깨끗하겟 → 깨끗하겠: ㅅ written for the past / future ㅆ (빼앗다 is a real verb) */
    if (!S_NOUN.test(core)) out = out.replace(/(^(?=[햇갓봣됏줫셧])|[^빼\s])(엇|앗|엿|웟|왓|햇|갓|봣|겟|됏|줫|셧)(다|어|어요|는데|고|지|던|습니다|을|으니까|으면|거니|거든|잖아)/, function (a, b, c, d) { return b === "무" && c === "엇" ? a : b + withJong(c, JONG_SS) + d; }); /* 무엇을 is right (무었을 ✕) (2026-12-23) */
    /* 집애 가서 → 집에: 애 typed for the particle 에 after a known place noun */
    if ((m = out.match(/^(.+)애$/)) && (PLACES.test(m[1]) || NEUN_NOUNS.test(m[1]))) out = m[1] + "에";
    /* 있어는데 → 있었는데 (could also be 있는데: low) */
    if ((m = out.match(/^(.*[가-힣])([아어])는데$/)) && hasFinal(last(m[1]))) { out = m[1] + (m[2] === "아" ? "았" : "었") + "는데"; conf = "low"; }
    /* 이에요 / 예요: 곳이예요 → 곳이에요, 영어이에요 → 영어예요 (standard: 받침 → 이에요, no 받침 → 예요) */
    if ((m = out.match(/^(.*[가-힣])이예요$/))) {
      /* 고양이예요 / 아이예요 / 민정이예요 are right (the noun ends in 이): only known nouns are judged */
      if (hasFinal(last(m[1]))) { if (I_NOUN.test(m[1])) return null; if (NEUN_NOUNS.test(m[1]) || /(곳|것|점)$/.test(m[1])) out = m[1] + "이에요"; }
      else if (VOW_N.test(m[1]) || !I_WORDS.test(m[1] + "이") && !NOT_PARTICLE[m[1] + "이"]) out = m[1] + "예요";
    }
    else if ((m = out.match(/^(.*[가-힣])예요$/)) && hasFinal(last(m[1])) && last(m[1]) !== "이") out = m[1] + "이에요";
    else if ((m = out.match(/^(.*[가-힣])이에요$/)) && !hasFinal(last(m[1])) && (VOW_N.test(m[1]) || !I_WORDS.test(m[1] + "이") && !NOT_PARTICLE[m[1] + "이"])) out = m[1] + "예요";
    return out !== core ? { word: out, conf: conf, rule: rule } : null;
  }

  /* Endings attached the wrong way (2026-12-08 native review, second batch). Returns { word, conf } or null.
     좋아습니다 → 좋습니다 (low: 좋았습니다 is also possible), 좋아면 → 좋으면, 좋아고 → 좋고 / 좋았고 (low),
     먹은다 → 먹는다, 운동하는다 → 운동한다, 샀는다 → 샀다, 싶는다 → 싶다, last word 먹다 / 되다 → 먹는다 / 된다 (low). */
  /* 배가 부르다 (full), 약이 쓰다 (bitter) are adjectives; 노래를 부르다, 글을 쓰다 are verbs */
  function adjByPrev(st, prev) { return /^(부르|쓰)$/.test(st) && /(이|가|은|는|도|너무|아주|정말|매우|진짜|좀|조금|더|많이|안)$/.test(prev || ""); }
  /* a past noun-modifying verb: 태어난, 준, 산, 먹은 (유명한, 작은 are adjectives) */
  function pastAdnVerb(c) {
    if (!isH(last(c)) || c.length > 6 || /[는던]$/.test(c)) return false;
    if (/은$/.test(c)) return c.length > 1 && hasFinal(c.charAt(c.length - 2)) && isVerbStem(c.slice(0, -1));
    if (parts(last(c)).jong !== JONG_N) return false;
    var st = c.slice(0, -1) + withJong(last(c), 0);
    return isVerbStem(st) || isVerbStem(c.slice(0, -1) + withJong(last(c), JONG_L)) || /(어나|아나|가르치|보내|사귀|빌리|잃어버리|다치|걸리|떨어지|생기|이사하|결혼하)$/.test(st);
  }
  function isVerbStem(st, prev) {
    if (isDescriptive(st) || HA_ADJ.test(st) || adjByPrev(st, prev)) return false;
    if (/하$/.test(st)) return haVerb(st, prev);
    return DICT_VERBS.test(st) || MIX_V.indexOf(st) >= 0 || (/[아어]지$/.test(st) && st.length >= 3);
  }
  function fixForm(core, isLast, pastCtx, prev, pastSure, prev2) {
    var m, ch;
    /* 것을 좋아습니다 → 좋아합니다 (an object: 좋아하다, 2026-12-09 review) */
    if ((m = core.match(/^(좋|싫)[아어]습니(다|까)$/)) && /(을|를)$/.test(prev || "")) return { word: (m[1] === "좋" ? "좋아합니" : "싫어합니") + m[2], conf: "high" };
    if ((m = core.match(/^(.+)[아어]습니(다|까)$/)) && isDescriptive(m[1])) return { word: m[1] + "습니" + m[2], conf: "low" };
    /* 만나습니다 → 만났습니다: a stem without 받침 cannot take 습니다; the writer was reaching for the past (low: 만납니다 also possible) */
    if ((m = core.match(/^(.*)([가-힣])습니다$/)) && m[1] && !hasFinal(m[2]) && /[ㅏㅓ]/.test("ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ".charAt(parts(m[2]).jung)) && !isDescriptive(m[1] + m[2]))
      return { word: m[1] + withJong(m[2], JONG_SS) + "습니다", conf: "low" };
    if ((m = core.match(/^(.+)[아어]면$/)) && isDescriptive(m[1])) return { word: m[1] + (parts(last(m[1])).jong === JONG_L ? "면" : "으면"), conf: "high" };
    if ((m = core.match(/^(좋|싫)[아어]고$/)) && /(을|를)$/.test(prev || "")) return { word: m[1] === "좋" ? "좋아하고" : "싫어하고", conf: "high" }; /* 음악을 좋아고 → 좋아하고 */
    if ((m = core.match(/^(.+)[아어]고$/)) && isDescriptive(m[1]) && m[1].length <= 3) return { word: (pastCtx ? pastStem(m[1]) : m[1]) + "고", conf: "low" };
    if ((m = core.match(/^(.*)([\uAC00-\uD7A3])은다$/)) && m[2] !== "있" && m[2] !== "없" && isAdjective(m[1] + m[2])) return { word: m[1] + m[2] + "다", conf: "high" }; /* 싶은다 → 싶다, 좋은다 → 좋다 (it became 싶는다 ✕, 2026-12-23) */
    /* 마음에 들는다 / 만들은다 → 든다 / 만든다: ㄹ drops before -ㄴ다; 음악을 들는다 → 듣는다 */
    if ((m = core.match(/^(.*)([\uAC00-\uD7A3])[는은]다$/)) && parts(m[2]).jong === JONG_L) {
      if (core === "들는다" && /(을|를)$/.test(prev || "")) return { word: "듣는다", rule: "spellWord", conf: "high" };
      return { word: m[1] + withJong(m[2], JONG_N) + "다", rule: "lDropDa", conf: "high" };
    }
    if ((m = core.match(/^(.*)([\uAC00-\uD7A3])은다$/)) && hasFinal(m[2]) && parts(m[2]).jong !== JONG_L && parts(m[2]).jong !== JONG_SS) return { word: m[1] + m[2] + "는다", conf: "high" };
    if ((m = core.match(/^(.*)([\uAC00-\uD7A3])는다$/))) {
      ch = m[2];
      if (!hasFinal(ch) && m[1] + ch !== "") return { word: m[1] + withJong(ch, JONG_N) + "다", conf: "high" };           /* 하는다 → 한다 */
      if (parts(ch).jong === JONG_SS && ch !== "있") return { word: m[1] + ch + "다", conf: "high" };                     /* 샀는다 → 샀다 */
      if (ch !== "있" && isAdjective(m[1] + ch)) return { word: m[1] + ch + "다", conf: "high" };                         /* 싶는다 → 싶다 */
    }
    /* A last word in the dictionary form (먹다, 되다) was left alone: the reviewer kept it more often than not.
       Two narrow cases are fixed (2026-12-09 review): verb + -지 않다 → 않는다 (하지 않다 → 하지 않는다; 많지 않다 / 싶지 않다 are adjectives and stay),
       -아/어야 하다 → 해야 한다 (먹어야 하다 → 먹어야 한다). */
    if (isLast && core === "않다" && prev && /지$/.test(prev) && prev.length > 1 && isVerbStem(prev.slice(0, -1), prev2)) return { word: "않는다", conf: "high" };
    if (isLast && core === "않다" && /^(.*을|.*를)$/.test(prev2 || "") && prev === "갖지") return { word: "않는다", conf: "high" }; /* known verbs only: 깔끔하지 않다, 맑지 않다 stay (2026-12-29) */
    if (isLast && core === "하다" && prev && /[아어여해]야$/.test(prev)) return { word: "한다", conf: "high" };
    /* Any other verb left in the dictionary form at the end → -ㄴ/는다 (user decision 2026-12-09: 먹다 → 먹는다, 마시다 → 마신다,
       안 되다 → 된다, 보곤 하다 → 한다, 모르다 → 모른다). Adjectives, 있다 / 없다, 이다 stay (행복하다, 학생이다).
       With a sure past word in the sentence (어렸을 때, 어제) the past is used instead (주다 → 줬다, low). */
    var dv = isLast && dictVerb(core, prev);
    if (dv) return pastSure ? { word: pastStem(dv) + "다", conf: "low", rule: "dictVerb" } : { word: plainPresent(dv), conf: "high", rule: "dictVerb" };
    return null;
  }
  /* -하다 adjectives not in ADJECTIVES (필요하다, 중요하다 …): never turned into -한다 */
  /* 2026-12-24: verbs that end like a short adjective (전화하다, 예약하다, 공급하다, 도착하다, 개선하다, 파악하다, 취직하다) are not adjectives */
  var HA_VERB = /[가-힣](화|약|급|선|착|악|강|직)하$|(개편|재편|자만|기만)하$/;
  var HA_REAL = /(온화|허약|쇠약|연약|빈약|미약|취약|나약|시급|위급|성급|긴급|조급|신선|침착|사악|열악|추악|험악|건강|완강|막강|바람직|솔직|정직|우직|강직|음직)하$/;
  var HA_ADJ_RE = /(만|듯|법|뻔|직|필요|중요|심심|위험|궁금|미안|죄송|부족|충분|가능|특별|이상|소중|대단|비슷|똑똑|간단|정확|확실|안전|당연|귀찮|착|상쾌|신기|곤란|불투명|필수|분명|솔직|화려|평범|편리|부지런|게으르|날씬|뚱뚱|훌륭|씩씩|유창|익숙|섭섭|서운|속상|우울|외롭|괴롭|답답|불안|만만|강|약|순수|성실|겸손|다양|독특|자유|중대|적당|유일|유용|무관|동일|친|급|흔|선|악|깨끗|따분|피곤|조용|행복|친절|복잡|건강|유명|편|불편|따뜻|시원|소박|활발|건전|엄격|억울|과감|용감|심각|비참|확고|진지|완벽|간절|미묘|무사|청결|불쌍|가난|부유|풍부|빈곤|고요|신선|화|든든|넉넉|싱싱|뻔뻔|당당|낯설|어색)하$/;
  /* 2026-12-29 (owner found 깜찍하다 → 깜찍한다 ✕): more -하다 adjectives. Words that are also a verb (고소하다, 유치하다) are left out. */
  var HA_MORE = {}; ("공공연 몰이해 몰인정 몰지각 무감동 부조리 부주의 유의미 " +
    "깜찍 깔끔 지루 쌀쌀 얌전 밍밍 느끼 지저분 꼼꼼 단순 다정 상냥 순진 냉정 엄숙 엉뚱 급격 거대 웅장 굉장 단단 딱딱 말랑말랑 촉촉 푹신 뾰족 매콤 달콤 새콤 새콤달콤 짭짤 담백 얼큰 싱싱 바삭 쫄깃 쫄깃쫄깃 산뜻 상큼 개운 포근 서늘 선선 화창 후덥지근 미지근 뜨끈 " +
    "뜨끈뜨끈 축축 눅눅 끈적끈적 한가 한적 막막 허전 허무 쓸쓸 서먹서먹 어색 창피 민망 난처 억울 초조 느긋 태연 나른 노곤 멍청 무식 무례 무능 유능 똘똘 영리 총명 현명 예민 민감 둔감 소심 냉담 무심 무관심 깐깐 단호 과묵 명랑 쾌활 거만 교만 비겁 비열 야비 교활 " +
    "음흉 사악 잔인 잔혹 냉혹 가혹 포악 난폭 매끈매끈 매끈 통통 토실토실 홀쭉 늘씬 뚜렷 또렷 희미 흐릿 선명 투명 막연 모호 애매 애매모호 명확 명백 적절 부적절 타당 부당 공평 불공평 공정 평등 불평등 동등 균등 유사 상이 흡사 밀접 무수 숱 막대 방대 광대 무한 " +
    "영원 완전 불완전 온전 멀쩡 말짱 허술 튼튼 견고 든든 굳건 견실 착실 근면 검소 알뜰 인색 풍성 넉넉 빽빽 촘촘 듬성듬성 울퉁불퉁 평평 납작 뭉툭 동글동글 둥글둥글 길쭉 넓적 널찍 아담 아늑 쾌적 답답 갑갑 깜깜 캄캄 컴컴 어두컴컴 환 훤 시급 절실 간절 애절 처절 " +
    "처참 참혹 끔찍 섬뜩 으스스 짜릿 황홀 근사 우아 고상 섹시 어마어마 무시무시 사소 미미 시시 엉성 심오 깊숙 난해 윤택 척박 비옥 울창 무성 황량 삭막 적막 고즈넉 한산 번잡 혼잡 소란 어수선 요란 시끌벅적 불길 불쾌 유쾌 통쾌 상쾌 경쾌 흐뭇 뿌듯 훈훈 푸근 애틋 " +
    "뭉클 먹먹 섭섭 야속 괘씸 뻔뻔 태평 무난 무던 원만 원활 수월 용이 거뜬 가뿐 홀가분 팽팽 느슨 헐렁 뻣뻣 뻐근 뻑뻑 미끌미끌 거북 더부룩 얼얼 따끔 아찔 묵직 육중 묘 기묘 이상야릇 신비 신성 거룩 위대 장엄 숭고 고귀 귀 진귀 희귀 흔 냉랭 싸늘 썰렁 저렴 천박 " +
    "무모 무의미 유익 무익 유해 무해 유효 무효 유리 불리 유력 무력 무기력 강력 강렬 격렬 치열 맹렬 열렬 왕성 무뚝뚝 순박 순수 청순 말끔 꾀죄죄 추레 허름 남루 초라 화사 은은 칙칙 거무스름 불그스름 노릇노릇 꾸준 여전 동일 일정 불규칙 균일 능숙 미숙 노련 생소 " +
    "친숙 익숙 친근 긴급 신속 민첩 날렵 급급 조급 성급 다급 느릿느릿 의아 황당 허황 무관 불가피 불가능 대등 특이 독특 희한 기발 참신 진부 상세 자세 세밀 정밀 섬세 간결 간략 장황 명료 난감 곤란 불행 불우 불운 궁핍 빈약 허약 연약 병약 출출 다습 흥건 자욱 " +
    "울긋불긋 알록달록 화려 수수 소탈 겸허 공손 정중 깍듯 무엄 당돌 맹랑 엉큼 뻘쭘 머쓱 후련 시원섭섭 찜찜 꺼림칙 불확실 확고 완고 고지식 고독 고단 평온 평안 안녕 화목 단란 돈독 각별 두둑 짤막 큼직 부실 건실 우수 탁월 월등 훌륭 완만 급박 긴박 위급 위독 " +
    "위태위태 아슬아슬 엄격 지독 고약 구수 비릿 시큼 떨떠름 씁쓸 쌉쌀 텁텁 칼칼 심심 걸쭉 몽롱 어리둥절 얼떨떨 멍멍 까마득 아득 아련 생생 또랑또랑").split(" ").forEach(function (w) { HA_MORE[w + "하"] = 1; });
  var HA_ADJ = { test: function (x) { return !!HA_MORE[x] || HA_ADJ_RE.test(x) && (!HA_VERB.test(x) || HA_REAL.test(x)); } };
  /* -하다 words that are surely verbs. An unknown -하다 word at the end is left as written: calling a right adjective wrong
     is worse than missing a rare verb. New verb: add the part before -하다 here. */
  var HA_DO = {}; ("중시 보호 공부 숙제 운동 요리 청소 빨래 설거지 산책 전화 이야기 얘기 생각 사랑 노력 준비 사용 이용 이해 오해 연습 복습 예습 여행 구경 관광 쇼핑 결혼 이혼 약혼 졸업 입학 퇴학 휴학 전학 유학 출발 도착 대답 질문 설명 부탁 약속 초대 방문 소개 인사 축하 감탄 칭찬 " +
    "비판 비난 비교 선택 결정 결심 계획 시작 계속 반복 중단 완료 완성 성공 실패 합격 불합격 도전 참가 참여 참석 결석 지각 출석 출근 퇴근 출장 취직 취업 퇴직 은퇴 근무 야근 회의 발표 보고 토론 상담 상의 의논 논의 대화 통화 연락 문자 답장 전달 배달 배송 주문 " +
    "예약 예매 취소 변경 교환 환불 구입 구매 판매 계산 결제 지불 저축 저금 투자 낭비 절약 이사 정리 정돈 수리 설치 조립 제작 생산 건설 개발 발명 발견 연구 조사 검사 검색 관찰 실험 분석 평가 채점 기록 메모 필기 번역 통역 해석 녹음 녹화 촬영 저장 삭제 복사 " +
    "인쇄 출력 입력 수정 편집 등록 가입 탈퇴 신청 접수 제출 신고 고백 거짓말 농담 장난 싸움 화해 용서 사과 후회 반성 걱정 고민 기대 기억 추억 상상 희망 추천 제안 요구 요청 거절 거부 허락 허용 금지 반대 찬성 동의 인정 주장 강조 표현 표시 의미 상징 포함 제외 " +
    "구성 관련 해당 존재 발생 증가 감소 변화 발전 성장 발달 향상 개선 악화 회복 치료 수술 입원 퇴원 진찰 처방 주사 예방 소독 샤워 목욕 세수 양치 양치질 화장 면도 이발 식사 외식 과식 소식 금식 다이어트 흡연 금연 음주 과음 운전 주차 승차 하차 환승 탑승 이륙 " +
    "착륙 등산 수영 축구 달리기 낚시 캠핑 게임 노래 연주 연기 공연 감상 독서 낭독 암기 외출 외박 귀가 귀국 출국 입국 이민 체류 거주 생활 자취 동거 출산 임신 양육 교육 지도 훈련 수업 강의 과외 봉사 기부 보호 보관 보존 유지 관리 운영 경영 지배 통제 감시 공격 " +
    "방어 수비 승리 패배 우승 항복 체포 석방 재판 투표 선거 당선 임명 해고 고용 채용 모집 지원 응원 격려 위로 협력 협조 협동 경쟁 방해 간섭 참견 무시 존경 존중 신뢰 의심 의존 질투 원망 포기 양보 희생 헌신 집중 몰두 열중 주의 조심 명심 확인 점검 체크 테스트 " +
    "클릭 다운로드 업로드 로그인 로그아웃 데이트 키스 포옹 악수 박수 재채기 기침 하품 잠수 휴식 기상 취침 명상 기도 예배 세배 성묘 제사 외면 마주 멸망 탄생 사망 자살 부상 충돌 폭발 붕괴 파괴 침입 도망 탈출 구조 구출 대피 이동 통과 진행 진출 진입 접근 후퇴 " +
    "전진 회전 정지 출연 데뷔 활동 활약 종사 담당 처리 해결 대처 대비 대응 적응 습득 실천 실행 시행 실시 수행 추진 달성 실현 획득 제공 공급 수입 수출 거래 계약 합의 체결 위반 정의 분류 구분 구별 분리 통합 결합 연결 접속 전공 전념 마감 마무리 시도 시청 청취 " +
    "목격 경험 체험 감동 감격 실망 절망 좌절 흥분 보충 추가 첨가 제거 절단 조절 조정 적용 활용 응용 소비 소모 보답 배려 대접 접대 환영 배웅 마중 작별 이별 재회 상봉 단속 처벌 폭행 협박 납치 유혹 자랑 잔소리 불평 항의 시위 파업 중얼중얼 산보 세차 세탁 다림질 " +
    "바느질 뜨개질 가위질 양념 냉동 해동 가열 조리 포장 개봉 분실 보행 질주 점프 스트레칭 조깅 서핑 드라이브 메이크업 샴푸 드라이 알바 아르바이트 인터뷰 면접 메일 채팅 팔로우 구독 방송 광고 홍보 후원 창업 개업 폐업 일 말 잘 원 권 통 변 향 대 피 정 전 청 구 " +
    "망 취 어찌 청혼 프러포즈").split(" ").forEach(function (w) { HA_DO[w] = 1; });
  function haVerb(st, prev) {
    var n = st.slice(0, -1), i;
    if (!n) return true;                                                    /* 보곤 하다, 숙제를 하다, 안 하다 */
    if (/[을를]$/.test(prev || "") && prev.length > 1) return true;         /* an object: 책을 대출하다, 수영을 못하다 */
    if (n === "못") return /지$/.test(prev || "") && !isDescriptive(prev.slice(0, -1)) && !HA_ADJ.test(prev.slice(0, -1)); /* 가지 못하다 (좋지 못하다 = adjective) */
    if (/^.*(좋아|싫어|워|뻐|퍼|파|귀찮아|힘들어|미안해|고파|싶어)$/.test(n)) return true; /* 좋아하다, 무서워하다 */
    if (HA_DO[n]) return true;
    for (i = 1; i <= n.length - 2; i++) if (HA_DO[n.slice(i)]) return true; /* 영어공부하다 */
    return false;
  }
  /* Verbs that may stand alone as the whole stem (exact match: 의사다 = 의사 + 다 must not become 의산다) */
  var DICT_VERBS = /^(먹|마시|되|안되|주|믿|모르|보|가|오|자|살|만들|알|듣|읽|쓰|배우|가르치|만나|팔|입|타|놀|끝나|울|웃|기다리|찾|받|보내|나오|나가|들어가|들어오|돌아가|돌아오|씻|버리|잊|잃|잡|열|닫|걷|뛰|앉|일어나|떠나|바꾸|고르|부르|빌리|바라|느끼|지내|즐기|쉬|싸우|그리|견디|이기|지키|키우|믿|던지|마치|시키|걸리|바뀌|생기|남|늘|줄)$/;
  function dictVerb(core, prev) {
    var m = String(core).match(/^([\uAC00-\uD7A3]+)다$/);
    if (!m) return null;
    var st = m[1], l = last(st);
    if (letsEnding(core) || /겠$/.test(st) || parts(l).jong === JONG_SS || parts(l).jong === JONG_N) return null; /* 먹었다, 하겠다, 갑시다, 한다 */
    if (isDescriptive(st) || HA_ADJ.test(st) || /(이|아니)$/.test(st)) return null;
    if (/하$/.test(st)) return haVerb(st, prev) ? st : null;    /* 하다, 공부하다, 보곤 하다 (prev word), 좋아하다 */
    if (/[아어]지$/.test(st) && st.length >= 3) return st;     /* 좋아지다, 많아지다 → 진다 */
    if (adjByPrev(st, prev)) return null;
    return DICT_VERBS.test(st) ? st : null;
  }
  function plainPresent(st) {
    var l = last(st), head = st.slice(0, -1), j = parts(l).jong;
    if (j === 0) return head + withJong(l, JONG_N) + "다";            /* 마시 → 마신다 */
    if (j === JONG_L) return head + withJong(l, JONG_N) + "다";       /* 살 → 산다, 만들 → 만든다 */
    return st + "는다";                                              /* 먹 → 먹는다 */
  }

  /* real verbs that look like a mistake: 공을 걷어차요, 모자를 덮어써요 (2027-01-01) */
  var MADE = /^(지우게|찌게|까게) (하[^지]|해|했|합|되|된|될|됐|돼|만들|놔)/; /* 글씨를 지우게 했어요 is not 지우개 */
  var REAL_WORD = /^(걷어[찼차찹찬치칩쳐쳤친칠붙채챘챌챈]|갈겨[써썼]|내려[써썼]|(가로|내)저[어었]|내리그[어었]|[덮뒤][가-힣]*어[써썼쓰씁쓴]|무릅[써썼쓰씁쓴]|휘저[어었]|한갓지)/;
  function fixPastSpell(core) {
    if (REAL_WORD.test(core)) return null;
    var out = core.replace(/(와었|와았|오았|오었)/g, "왔").replace(/(가았|가었)/g, "갔");
    out = out.replace(/와써/g, "왔어");
    out = out.replace(/([\uAC00-\uD7A3])써/g, function (m, ch) { return parts(ch).jong === JONG_SS ? ch + "어" : m; });
    return out !== core ? out : null;
  }

  /* ---------- Ending nuance (2nd chip row) ---------- */
  var NUANCE_ENDS = { soft: 1, explain: 1, ask: 1, recall: 1 };
  var ASK_DONE = /(주세요|주십시오|줘|줄래|줄래요|까요|까|시다)$/;
  function stemFromPast(P) { return stemFromInf(P.slice(0, -1) + withJong(last(P), 0)); }
  function withL(stem) { /* -(으)ㄹ: 가 → 갈, 놀 → 놀, 먹 → 먹을 */
    var l = last(stem), p = parts(l);
    if (p.jong === 0) return stem.slice(0, -1) + withJong(l, JONG_L);
    if (p.jong === JONG_L) return stem;
    return stem + "을";
  }
  /* Returns { word, punct?, formalPlain? } or { fail: adviceKey }. */
  /* Suggestion questions that are already soft (쉬는 게 어때?, 쉬지 그래?): 어때 / 그래 are not stems to add -지 / -거든 to
     (that made 어때지?, 그래지?). Soft / Ask keep them and only fit the level; Explain / Recall give advice. */
  /* the last clause, so 지금 in an earlier one does not count */
  /* -(으)ㄹ 생각 / 계획 (산책할 생각), not 좋은 생각 */
  function planBefore(t) { var m = String(t || "").match(/([가-힣])\s+(?:생각|계획|예정|작정)\S*\s*$/); return !!m && parts(m[1]).jong === JONG_L; }
  function clauseTail(t) { return " " + String(t || "").trim().replace(/[.!~…]+$/, "").split(/(?:지만|는데|은데|니까|아서|어서|해서|[.!?,])\s+/).pop(); }
  var SUGGEST_END = { "어때": "어때", "어때요": "어때", "어떻습니까": "어때", "그래": "그래", "그래요": "그래" };
  function renderNuance(pr, nu, T, q, text, base) {
    /* greetings, yes / no, bare nouns, question words without ? (안녕히 가실래요, 강아죠, 얼마잖아요 ✕) (2026-12-23) */
    if (/^(네|예|응|아니|오랜만.*|뵙겠.*)$/.test(base || "") || PET_JI.test(base || "") || /^\s*(안녕|어서 오|실례합|처음 뵙|여보세요)/.test(text || "") && String(text).trim().split(/\s+/).length <= 2 ||
        /^(얼마|뭐|무엇|어디|누구|언제)(예요|이에요|야|입니까|입니다|인가요|인가)$/.test(base || "")) return { fail: "nuanceNoPredicate" };
    /* A sentence that stops on a connecting ending (공부해서, 하는데, 입학하고 나서, 옆에서) has no final predicate to reshape (2026-12-08 review: all hidden) */
    if (/(서|는데|은데|던데|지만|면서|니까)$/.test(base || "")) return { fail: "nuanceNoPredicate" };
    /* 있나요? / 무슨 뜻인가요? are soft questions already: 있나죠, 뜻인가죠 ✕ (2026-12-23). Not 만나요?, 일어나요?, 가요? */
    var qb = String(base || "").replace(/요$/, "");
    if (q && ((/.나$/.test(qb) && !/(만나|일어나|태어나|깨어나|끝나|떠나|나타나|화나|생각나|혼나|빛나|신나|고장나|헤어나|벗어나)$/.test(qb)) || (/..가$/.test(qb) && parts(qb.charAt(qb.length - 2)).jong === JONG_N && !/(산가|안가)$/.test(qb)))) return { fail: "nuanceStatementOnly" };
    if (nu !== "soft" && nu !== "ask" && pr && pr.kind === "pres" && /만나서 반(갑|가)[가-힣]*[.!~]*$/.test(String(text || "").trim())) return { fail: "nuanceNoPredicate" }; /* greeting: 반갑거든요 ✕ */
    /* 저는 … 공부하고 있더라고요 ✕: -더라 is for what I saw, not what I am doing (2026-12-23) */
    if (nu === "recall" && !q && /(^|\s)(저는|나는|전(?! 세계| 국민| 직원| 지역)|난|제가|내가)\s/.test(text || "") && /고\s+있[가-힣]*[.!~]*$/.test(String(text || "").trim())) return { fail: "nuanceRecallSelf" };
    if (SUGGEST_END.hasOwnProperty(base || "")) {
      if (nu !== "ask") return { fail: "nuanceStatementOnly" }; /* 어때 / 그래 are suggestions: Ask / Request keeps them */
      var sk = SUGGEST_END[base];
      return { word: T === "casual" ? sk : T === "polite" ? sk + "요" : sk === "어때" ? "어떻습니까" : sk + "요", levelOnly: true, punct: "?" };
    }
    /* let's and commands keep their ending: 먹자잖아, 먹잘까, 생각해 보거든 ✕ (2026-12-22) */
    if (pr && pr.kind === "promise") return { fail: "nuanceNoPredicate" }; /* 줄게잖아 ✕ */
    if (nu === "soft" && pr && pr.stem === "듣" && /처음 들어요?[.!~]*$/.test(String(text || "").trim())) return { fail: "nuanceNoPredicate" }; /* 나도 처음 듣잖아 ✕ */
    /* set phrases and announcements: 감사드리지요, 죄송하지요, 알려드리지요 ✕ */
    if (pr && pr.kind === "pres" && /(감사하|감사드리|죄송하|미안하|고맙|축하하|축하드리|알려드리|부탁드리|말씀드리)$/.test(pr.stem)) return { fail: "nuanceNoPredicate" };
    if (pr && pr.kind === "nde") return { fail: "nuanceNoPredicate" }; /* 텐데잖아요 ✕ */
    if (/(수고|고생)\s*(많으셨|하셨|많았|했)[가-힣]*[.!~]*$/.test(String(text || "").trim())) return { fail: "nuanceNoPredicate" }; /* set phrase */
    if (pr && (pr.kind === "lets" || pr.kind === "sio")) return nu === "ask" ? { keep: true } : { fail: "nuanceStatementOnly" };
    var csN = String(text || "").trim().replace(/[.!?~…]+$/, "").split(/[.!?]\s+/).pop().split(/\s+/);
    /* 연락드리겠거든요, 제가 사겠거든요 ✕: a promise or announcement takes no -거든 (2026-12-23) */
    if (nu === "explain" && !q && pr && pr.kind === "past" && csN[csN.length - 1] === base && casualPhrase(pr, base, csN, csN.length - 1, true)) return { fail: "nuanceNoPredicate" };
    if (!q && pr && (pr.kind === "pres" || pr.kind === "past") && csN[csN.length - 1] === base && commandStem(base, csN, csN.length - 1)) {
      if (nu !== "ask") return { fail: "nuanceStatementOnly" };
      if (/(봐|마|줘)요?$/.test(base)) return { keep: true };
    }
    if (!q && nu !== "ask" && csN[csN.length - 1] === base && inviteKind(base, csN, csN.length - 1, pr)) return { fail: "nuanceStatementOnly" }; /* 같이 보러 가잖아요 ✕ */
    if (nu === "recall" && !q && /(^|\s)(나|저|난|전|나는|저는|내가|제가)\s/.test(text || "") && pr && pr.stem === "같" && /[가-힣] (것|거)$/.test(csN.slice(0, -1).join(" ")) && parts(last(csN[csN.length - 3] || "가")).jong === JONG_L) return { fail: "nuanceRecallSelf" }; /* 나 늦을 것 같더라 ✕ */
    if (q && /래요?$/.test(base || "") && parts((base || "").replace(/래요?$/, "").slice(-1) || "가").jong === JONG_L) return nu === "ask" ? { keep: true } : { fail: "nuanceStatementOnly" }; /* 갈래죠? ✕ */
    /* 내일 다시 이야기하죠 = a suggestion: 이야기하거든요 ✕ */
    if (nu === "explain" && !q && pr && pr.kind === "sfx" && pr.sfx === "지" && !pr.past && !isDescriptive(pr.stem) && !/[은는이가] /.test(csN.slice(0, -1).filter(function (x) { return !/^(오늘은|내일은|지금은|이번에는)$/.test(x); }).join(" ") + " ")) return { fail: "nuanceStatementOnly" };
    var isAsk = ASK_DONE.test(base || "") || (pr && pr.kind === "hon");
    /* The ending already carries the chosen nuance (좋네요 for Soft, 갔거든요 for Explain): keep it, only fit the level. */
    var b0 = base || "", core0 = b0.replace(/요$/, "").replace(/죠$/, "지");
    var already = nu === "soft" ? /(지|네|잖아)$/.test(core0)
      : nu === "explain" ? /(거든|데)$/.test(core0)
      : nu === "recall" ? /(더라|더라고)$/.test(core0) || (/었지$/.test(core0) && isH(core0.charAt(core0.length - 3)) && parts(core0.charAt(core0.length - 3)).jong === JONG_SS) /* 봤었지 */
      : false;
    if (already) {
      var w0 = T === "casual" ? core0
        : T === "polite" ? (/지$/.test(core0) ? core0.slice(0, -1) + "죠" : /더라$/.test(core0) ? core0 + "고요" : core0 + "요") /* 더라요 ✕ (2026-12-30) */
        : /지$/.test(core0) ? core0 + "요" : b0;   /* 합니다체 has no 네/거든/더라 form: keep */
      return { word: w0, levelOnly: true };
    }
    /* A -(으)세요 request (쉬세요, 열어 주세요) with Soft or Ask (2026-11-30, user report: every nuance gave the same 쉬어):
       Ask   → a suggestion / offer: 쉬는 게 어때? / 쉬실래요? / 쉬시겠습니까?  (Agree / React → advice, 2026-11-30)  (같이·우리·함께: 갈까? / 갈까요? / 가시지요.)
       Only the ending changes (minimal fix). Explain / Recall have no request form: advice below. */
    if (pr && pr.kind === "hon" && !q && (nu === "soft" || nu === "ask")) {
      var cs = pr.stem;
      if (pr.s) return nu === "ask" ? { keep: true } : { fail: "nuanceStatementOnly" };
      /* 할머니는 방에서 주무세요 = an honorific statement, not a request (2026-12-08 review: 주무실래요 hidden) */
      if (String(text || "").split(/\s+/).some(function (x) { return HON_PERSON.test(x); })) return { fail: "nuanceStatementOnly" };
      if (!cs || /^(마|계|주무|드)$/.test(cs) || /(있|없)$/.test(cs) || isDescriptive(cs)) return nu === "ask" ? { keep: true } : { fail: "nuanceStatementOnly" };
      var hs = /^(듣|걷|묻|싣|깨닫)$/.test(cs) ? withJongAt(cs, JONG_L) + "으시" : cs + (hasFinal(last(cs)) ? "으시" : "시");
      /* Agree / React (soft) has no form for a request (2026-11-30 chip rename): advice. -는 게 어때? moved to Ask / Request. */
      if (nu === "soft") return { fail: "nuanceStatementOnly" };
      if (/(같이|우리|함께)/.test(text || "")) return T === "formal" ? { word: hs + "지요" } : { word: withL(cs) + (T === "casual" ? "까" : "까요"), punct: "?" };
      if (T === "casual" && cs === "주" && /[아어해워와려여켜쳐춰눠러라내]\s+주세요[.!~]*$/.test(String(text || "").trim())) return { word: "줄래", punct: "?" }; /* 기다려 줄래? (주는 게 어때 ✕) (2026-12-23) */
      return T === "casual" ? { word: cs + "는 게 어때", punct: "?" } /* 쉬는 게 어때? (user's pick, friendlier than 쉴래?) */
        : { word: T === "polite" ? withL(hs) + "래요" : hs + "겠습니까", punct: "?" };
    }
    if (nu === "ask" && ASK_DONE.test(base || "")) return { keep: true }; /* already a request / suggestion: only the level may change */
    /* Soft / Explain / Recall reshape statements, not requests or suggestions (쉬세요, 갈까요) */
    if (nu !== "ask" && isAsk) return { fail: "nuanceStatementOnly" };
    if (!pr) return { fail: "nuanceNoPredicate" };
    var past = false, P = null, stem = null, cop = null;
    if (pr.kind === "cop") cop = pr.noun;
    else if (pr.kind === "past") { if (last(pr.P) === "있") stem = pr.P; else { past = true; P = pr.P; stem = stemFromPast(pr.P); } }
    else if (pr.kind === "sfx") { if (pr.past && last(pr.P) !== "있") { past = true; P = pr.P; stem = stemFromPast(pr.P); } else stem = pr.past ? pr.P : pr.stem; }
    else stem = pr.stem;
    var B = cop !== null ? cop + (hasFinal(last(cop)) ? "이" : "") : past ? P : stem;
    if (!B) return { fail: "nuanceNoPredicate" };
    /* -겠- (좋겠다, 보겠습니다) is a wish / guess / will: Agree and Past memory make 좋겠잖아, 좋겠었지 (2026-12-08 review: 18 of 28 hidden). Explain (-겠거든) stays. */
    if ((nu === "soft" || nu === "recall") && /겠$/.test(P || stem || "")) return { fail: "nuanceNoPredicate" };
    var desc = cop !== null || (stem && isDescriptive(stem));
    var formal = function () { var w = renderLevel(pr.kind === "sfx" ? (past ? { kind: "past", P: P } : { kind: "pres", stem: stem }) : pr, "formal", q); return w ? { word: w, formalPlain: true } : { fail: "nuanceNoPredicate" }; };

    /* Soft (2026-11-30, user: Casual + Soft must not always be -지). Picked by sentence type:
       question → -지? / -죠? / -지요?  (checking they agree)
       present adjective / 있다 / 없다 → -네 / -네요 / -네요 (formal too, 2026-12-09)  (how it feels or looks right now)
       past, noun+이다, present action → -잖아 / -잖아요 / -지요  (reminding them of something they know) */
    if (cop === "거" && nu === "recall" && !q) return { fail: "nuanceRecallSelf" }; /* -ㄹ 거더라(고요) ✕: a guess or plan is not something seen */
    if (cop === "거" && nu !== "explain" && /(^|[\s,])(나|저|난|전|나는|저는|내가|제가)\s/.test(text || "")) return { fail: nu === "recall" ? "nuanceRecallSelf" : "nuanceNoPredicate" }; /* 나 … 잘 거더라 / 잘 거잖아 ✕ */
    if (nu === "soft") {
      /* 2026-12-09 review (Agree cards): -(으)ㄹ 수 있다/없다, -는 것 같다, -고 있다 + -네 / -군요 (just noticed) were mostly
         hidden or changed (걸릴 수 있네, 같군요, 일하고 있군요: 15 ✓ / 26 ✕✎) → no card. With -잖아 (할 수 있었잖아) they were all ✓, so only the -네 path. */
      var tw = String(text || "").replace(/[.!?~…\s]+$/, "").split(/\s+/), prevW = tw.length > 1 ? tw[tw.length - 2] : "";
      var notNoticed = (/수$/.test(prevW) && /^(있|없)/.test(stem || "")) || (/(것|거)$/.test(prevW) && /^같/.test(stem || "")) || (/고$/.test(prevW) && /^있/.test(stem || ""));
      /* -고 싶다: only -네(요) (싶네요). No 싶지? / 싶었잖아 card (2026-12-09, user decision). */
      if (/싶/.test(stem || P || "") && (q || past)) return { fail: "nuanceNoPredicate" };
      if (q) return { word: B + (T === "casual" ? "지" : T === "polite" ? "죠" : "지요") };
      /* Telling your own news about a recent day (어제 … 재미있었어): -잖아 / -지 would mean the listener already
         knows it (was there). Keep plain -었어(요) and explain (2026-11-30, user: 재미있었잖아 sounded wrong).
         Shared memories (그때, 지난번) still take -잖아. */
      if (past && NEWS_WORDS.test(text || "")) return { fail: "nuanceSoftNews" };
      if (!past && desc && cop === null && stem) {
        if (notNoticed) return { fail: "nuanceNoPredicate" };
        /* Formal: -네요, not -군요 (2026-12-09, user decision: -군요 is rarely said in real life) */
        var sn = parts(last(stem)).jong === JONG_L ? stem.slice(0, -1) + withJong(last(stem), 0) : stem; /* 멀다 → 머네 */
        return { word: sn + (T === "casual" ? "네" : "네요") }; /* formal also 네요 */
      }
      return { word: B + (T === "casual" ? "잖아" : T === "polite" ? "잖아요" : "지요") };
    }
    if (nu === "explain") {
      if (T === "formal") return formal();
      return { word: B + (T === "casual" ? "거든" : "거든요") };
    }
    if (nu === "recall") {
      /* 합니다체-level recall: 재미있더라고요 (what you noticed yourself; -더군요 dropped 2026-12-04). A past action keeps the plain 봤습니다. */
      /* Recall (2026-11-30): never the same as Soft.
         question about the past → -었나? / -었나요? (trying to remember)   past action → -었었지 / -었었죠 (back then)
         adjective / 있다 / 이다 → -더라 / -더라고요 / -더라고요 (what you noticed yourself). Formal past action: plain -습니다. */
      if (q) {
        if (!past) return { fail: "nuanceRecallPast" };
        if (T === "formal") return formal();
        return { word: P + (T === "casual" ? "나" : "나요") };
      }
      /* 산책할 생각이더라고요 ✕: a plan is the speaker's own unless someone else is the topic (2026-12-22) */
      if (cop !== null && /^(생각|계획|예정|작정)$/.test(cop) && !past && planBefore(text) && !/(^|\s)(?!(?:비|눈|시간|수업|시험|일|학교|회사|날씨|저|나)(?:은|는|이|가)\s)[가-힣]*(친구|동생|언니|누나|오빠|형|씨|님|어머니|아버지|엄마|아빠|할머니|할아버지|사람|남편|아내|딸|아들|그|그녀|그들|학생|들)(은|는|이|가|도|께서|께서는)\s/.test(text || "")) return { fail: "nuanceRecallSelf" };
      if (cop !== null && /(^|\s)(저는|나는|전|난|제가|내가)\s/.test(text || "")) return { fail: "nuanceRecallSelf" }; /* 나는 학생이더라 ✕ */
      /* My own feelings take no -더라: 저는 행복하더라고요 ✕, (나는) 기쁘더라 ✕ (2026-12-09 review) */
      if (!past && stem && /(행복하|기쁘|슬프|외롭|우울하|괴롭|서운하|섭섭하|속상하)$/.test(stem) && /(^|\s)(저는|나는|전|난|제가|내가)\s/.test(text || "")) return { fail: "nuanceRecallSelf" };
      /* Formal (2026-12-04, user): -더군요 is rarely said in real life → -더라고요 (해요체, fine at work too). */
      if (T === "formal") return desc && (cop !== null || stem) ? { word: (cop !== null ? B : stem) + "더라고요" } : formal();
      if (past && /[가-힣]이었$/.test(P) && P.length > 3) return { word: P.slice(0, -1) + (T === "casual" ? "더라" : "더라고요") }; /* 휴관일이었 → 휴관일이더라고요, not 이었었죠 */
      if (past && /(^|\s)(지금|지금은|이제|이제는|요즘|요즘은|현재|현재는)\s/.test(clauseTail(text))) return { fail: "nuanceNoPredicate" }; /* 지금은 익숙해졌었죠 ✕: -었었- is about back then, not now (2026-12-22) */
      if (past && !desc) return { word: P + (T === "casual" ? "었지" : "었죠") };   /* 봤었죠: looking back at it */
      if (!past && !desc) return { fail: "nuanceRecallPast" };                  /* 마시더라고요 needs a past event */
      var S0 = cop !== null ? B : stem;
      if (!S0) return { fail: "nuanceNoPredicate" };
      return { word: S0 + (T === "casual" ? "더라" : "더라고요") };              /* 재미있더라고요 */
    }
    if (nu === "ask") {
      if (pr.kind === "hon") return { keep: true }; /* -(으)세요 is already a request */
      if (past || desc) return { fail: "nuanceAskVerb" };
      /* A statement (주말마다 친구와 같이 운동해요, 저는 가족과 같이 쇼핑을 합니다, 우리 아버지는 …) is not a suggestion: turning it into
         운동할까요? changed its meaning (2026-12-08 review: most of these cards hidden). Short requests / suggestions (창문 열어, 우리 같이 밥 먹어요) stay. */
      var tw = String(text || "").replace(/[.,!?~]/g, " ").split(/\s+/).filter(Boolean);
      if (/(보통|주말마다|매일|자주|항상|늘|가끔|마다)/.test(text || "") || tw.some(function (x) { return /(는|은|이|가|께서)$/.test(x) && !/^(우리|우리가|우리는|같이)$/.test(x); }) || /우리 (아버지|어머니|엄마|아빠|가족|팀|집|나라|친구|회사|학교)/.test(text || "")) return { fail: "nuanceAskVerb" };
      if (/(같이|우리|함께)/.test(text || "")) {
        var L0 = withL(stem);
        return { word: L0 + (T === "casual" ? "까" : "까요"), punct: "?" };         /* 같이 갈까요? */
      }
      var iv = inf(stem);
      if (!iv) return { fail: "nuanceNoPredicate" };
      return { word: iv + (T === "casual" ? " 줘" : T === "polite" ? " 주세요" : " 주십시오"), punct: q ? "." : undefined };
    }
    return { fail: "nuanceNoPredicate" };
  }

  /* ---------- 2026-12-16 blind test, rule batch (groups 1 + 2) ----------
     One word at a time. Returns { word, rule, conf, card? } or null. ctx = { cores, i, text, q }. */
  var IRR_B = /^(춥|덥|어렵|쉽|맵|가깝|무겁|가볍|귀엽|즐겁|반갑|아름답|고맙|눕|부럽|시끄럽|더럽|뜨겁|차갑|무섭|돕|싱겁|외롭|괴롭|새롭|지겹|아깝|두껍|그립|간지럽|어지럽|가렵|부드럽|아쉽|미끄럽|밉)/;
  var IRR_D = /^(듣|걷|싣|깨닫)/;            /* 묻 is left out: 묻다 "bury" is regular (묻어요) */
  var IRR_S = /^(낫|짓|붓|잇|젓)/;
  var IRR_H = /^(파랗|빨갛|노랗|하얗|까맣|그렇|이렇|저렇|어떻)/;
  var IRR_H_INF = { "파랗": "파래", "빨갛": "빨개", "노랗": "노래", "하얗": "하얘", "까맣": "까매", "그렇": "그래", "이렇": "이래", "저렇": "저래", "어떻": "어때" };
  var NAT_ONE = ["", "한", "두", "세", "네", "다섯", "여섯", "일곱", "여덟", "아홉"], NAT_TEN = { 1: "열", 2: "스물", 3: "서른", 4: "마흔", 5: "쉰" };
  var SINO = { "일": 1, "이": 2, "삼": 3, "사": 4, "오": 5, "육": 6, "칠": 7, "팔": 8, "구": 9 };
  function sinoNum(w) {
    var m = String(w).match(/^(?:([이삼사오육칠팔구])?(십))?([일이삼사오육칠팔구])?$/);
    if (!m || !w) return 0;
    return (m[2] ? (m[1] ? SINO[m[1]] : 1) * 10 : 0) + (m[3] ? SINO[m[3]] : 0);
  }
  function nativeNum(n) {
    if (n < 1 || n > 59) return null;
    var t = Math.floor(n / 10), o = n % 10;
    if (!o) return t === 2 ? "스무" : NAT_TEN[t];
    return (t ? NAT_TEN[t] : "") + NAT_ONE[o];
  }
  var COUNTERS = /^(개|살|명|마리|권|잔|병|시|장|그릇|켤레|벌)(이|을|은|를|가|는|로|의|도|만|에|씩|째|요|이에요|예요|이야|입니다|이었어요|밖에|이나|쯤|정도|이요)?$/;
  var MOT_NOT = /^못(생|하|되|된|돼|됐|난|지|해|했|할|함|합|마땅|살|쓰|잊|참|믿|미|본|들은|들어)/; /* 못생기다, 못하다, 못되다 … are words */
  function sentPred(cores, from) {
    /* the predicate a word belongs to: skip nouns with particles and adverbs */
    for (var k = from; k < cores.length; k++) {
      var c = cores[k];
      if (/^(생각|계획|예정|마음)/.test(c)) return null;
      if (/(을|를|이|가|은|는|에|에서|도|와|과|하고|랑|이랑|이나|나|의|로|으로|까지|부터|만|한테|에게|께)$/.test(c) && !/(어서|아서|으니|는데|러가|러와)$/.test(c)) continue;
      if (ADVERBS.test(c) || /^(매일|일찍|같이|자주|열심히|빨리|꼭|함께|혼자|다시|지금|오늘|내일|매주|주말마다|보통|항상|늘|또)$/.test(c)) continue;
      return c;
    }
    return null;
  }
  var MOTION_PRED = /^(나갑|나갈|나간|가|갑|갈|간|갔|와|왔|오|온|올|옵|다니|다녀|나가|나갔|나와|나왔|들어가|들어갔|들어오|들어와|들어왔|올라|내려|돌아|모이|모였|떠나|떠났|출발|놀러|가시|가셨|오시|오셨|여행)/;
  var DID_NOUN = {
    "만나": /^(친구|사람|남자|여자|분|선생님|학생|손님|선배|후배|동료|외국인)(들)?(이|가|은|는|도)$/,
    "먹": /^(음식|밥|빵|고기|김치|김밥|라면|비빔밥|불고기|떡볶이|케이크|과일|사과|피자|치킨|국수|냉면|삼겹살|점심|저녁)(이|가|은|는|도)$/,
    "마시": /^(커피|차|술|맥주|소주|주스|우유|물)(이|가|은|는|도)$/,
    "보": /^(영화|드라마|공연|뮤지컬|콘서트|연극|경기|시험)(이|가|은|는|도)$/,
    "읽": /^(책|소설|기사|만화)(이|가|은|는|도)$/,
    "사": /^(옷|신발|가방|책|빵|사과|과일|커피|선물|모자|바지|치마|우산|케이크)(이|가|은|는|도)$/
  };
  /* things that are given, held or had: they cannot be the one who does it */
  var THING_NOUN = /(시계|책|선물|돈|꽃|옷|가방|편지|사진|인형|반지|목걸이|카드|과자|사탕|초콜릿|지갑|신발|모자|우산|열쇠|표|장난감|물건|휴대폰|핸드폰|노트북|자전거)$/;
  function morphFix(core, ctx) {
    if (REAL_WORD.test(core)) return null;
    var m, out, next = ctx.cores[ctx.i + 1] || "", prev = ctx.cores[ctx.i - 1] || "";
    /* 2026-12-23. 나는도 → 나도: 도 takes the place of 은/는, 이/가, 을/를 */
    if ((m = core.match(/^(.+)이도$/)) && hasFinal(last(m[1])) && !I_NOUN.test(m[1]) && (NEUN_NOUNS.test(m[1]) || /^(방|집|옷|책|생각|마음|기분|시간|돈|일|밥|물|관심|시설|가격|음식|물건|건물|공원|식당|호텔|직원|교통|사람들|친구들|학생들|선생님|동생|형|한국말|발음|문법)$/.test(m[1]))) return { word: m[1] + "도", rule: "doPart", conf: "high" };
    /* 2026-12-23, from the sheet (the owner's corrections). 치우어써요 → 치웠어요 */
    if ((m = core.match(/^(.+)[아어]써(요?)$/)) && !/^(애|힘)$/.test(m[1])) { var ws = pastStem(m[1]); if (ws) return { word: ws + "어" + m[2], rule: "spellWord", conf: "high" }; }
    /* 밥을 먹은 전에 → 먹기 전에 */
    if (/^전에?(는|도)?$/.test(next) && (m = core.match(/^(?:(먹|읽|입|씻)(?:은|는)|(자|가|오|마시|보|나가|나오|시작하|일어나|만나|사|타|출발하|도착하|공부하|운동하|일하|결혼하|졸업하|끝나)는|(잔|간|온|마신|본|나간|나온|시작한|일어난|만난|출발한|도착한|공부한|운동한|일한|결혼한|졸업한|끝난))$/))) {
      var gb = m[1] || m[2] || m[3].slice(0, -1) + withJong(last(m[3]), 0);
      return { word: gb + "기", rule: "giBefore", conf: "high" };
    }
    /* 내일 먹은 음식 → 먹을 */
    if (/^(내일|모레)$/.test(prev) && !/^(후|다음|뒤|지|적)/.test(next) && next && (m = { "먹은": "먹을", "입은": "입을", "읽은": "읽을", "본": "볼", "만난": "만날", "마신": "마실", "쓴": "쓸" }[core])) return { word: m, rule: "futAdn", conf: "high" };
    /* 지금 읽은 책 → 읽는 (low), 어제 듣는 음악 → 들은 */
    if (prev === "지금" && core === "읽은" && /^(책|소설|만화|글|기사|신문)/.test(next)) return { word: "읽는", rule: "adnNow", conf: "low" };
    if (/^(어제|그저께|아까)$/.test(prev) && core === "듣는" && /^(음악|노래)/.test(next)) return { word: "들은", rule: "pastAdn", conf: "high" };
    /* 한국어에 말해 주세요 → 한국어로 */
    if ((m = core.match(/^(한국어|영어|일본어|중국어|한국말|반말|존댓말)에$/)) && /^(말하|말해|말했|이야기하|이야기해|이야기했|대답하|대답해|대답했|설명하|설명해|설명했|번역하|번역해|번역했|쓰세요|써|썼)/.test(next)) return { word: m[1] + "로", rule: "langRo", conf: "high", card: "euro" };
    /* 매운 음식을 잘 먹어졌어요 → 먹게 됐어요 */
    if ((m = core.match(/^(먹어|말해|읽어|마셔|이해해|사용해|공부해|요리해)(졌|져|집)(.+)$/)) && ctx.cores.slice(0, ctx.i).some(function (c) { return c === "잘" || /(을|를)$/.test(c); })) {
      var gd = { "먹어": "먹", "말해": "말하", "읽어": "읽", "마셔": "마시", "이해해": "이해하", "사용해": "사용하", "공부해": "공부하", "요리해": "요리하" }[m[1]];
      return { word: gd + "게 " + (m[2] === "졌" ? "됐" : m[2] === "져" ? "돼" : "됩") + m[3], rule: "geDoe", conf: "high" };
    }
    /* 밥을 먹은 습관 → 먹는 습관, 걱정한 마음 → 걱정하는 마음 (low): a habit or a feeling you have, not one finished action */
    if (/^(습관|버릇|취미)(이|을|은|도|과|와)?$|^(버릇|취미)(가|를|는)$/.test(next) && (m = core.match(/^(껴안은|먹은|읽은|씹은|뜯은|물어뜯은|마신|잔|본|쓴|공부한|운동한|산책한|청소한|연습한|일어난)$/))) {
      var hb = m[1], hs = /은$/.test(hb) ? hb.slice(0, -1) : hb.slice(0, -1) + withJong(last(hb), 0);
      return { word: hs + "는", rule: "adnPres", conf: "high" };
    }
    if (/^마음(이|을|은|도|과|으로|에)?$/.test(next) && (m = core.match(/^(걱정|응원|존경|배려)한$/))) return { word: m[1] + "하는", rule: "adnPres", conf: "low" };
    /* 나빠지게 틀림없다 → 나빠질 게 (low) */
    if (/^틀림/.test(next) && (m = core.match(/^(.+)지게$/))) {
      var mb = /[아어해여와워려]$/.test(m[1]) ? m[1] : isAdjective(m[1]) ? inf(m[1]) : null;
      if (mb) return { word: mb + "질 게", rule: "mustBe", conf: "low" };
    }
    /* 날씨가 좋은 때문에 → 좋기 때문에 (past: 좋았기 때문에), 비가 오는 때문에 → 오기 때문에 */
    if (next === "때문에") {
      var gs = null, gl = last(core), gh = core.slice(0, -1);
      if (gl === "은" && hasFinal(last(gh)) && isAdjective(gh)) gs = gh;
      else if (gl === "는" && gh && (/(하|있|없)$/.test(gh) || /^(오|가|먹|마시|보|읽|자|사|살|배우|모르|좋아하|싫어하|만나|기다리|나오|일어나)$/.test(gh))) gs = gh;
      else if (gl === "운" && gh && !hasFinal(last(gh)) && isAdjective(gh.slice(0, -1) + withJong(last(gh), JONG_B))) gs = gh.slice(0, -1) + withJong(last(gh), JONG_B);
      else if (isH(gl) && parts(gl).jong === JONG_N && isAdjective(gh + withJong(gl, 0))) gs = gh + withJong(gl, 0);
      if (gs) {
        var ge = ctx.cores[ctx.cores.length - 1] || "", gp = /[았었했였갔왔봤됐셨켰났섰줬웠](어요?|습니다|다|는데|지만)$/.test(ge) ? pastStem(gs) : null;
        return { word: (gp || gs) + "기", rule: "giBecause", conf: "high" };
      }
    }
    /* 늦게 일어났어 버스를 놓쳤어요 → 일어나서 (low): a 반말 ending in the middle of a sentence that ends in another style */
    if ((m = core.match(/^(.*[가-힣])어$/)) && parts(last(m[1])).jong === JONG_SS && !/[있겠]$/.test(m[1]) && next && !ctx.stop && !/["'“”‘’]/.test(ctx.text) && /(다|요)$/.test(ctx.cores[ctx.cores.length - 1]) &&
      !/^(그리고|그런데|근데|그래서|하지만|그럼|그러면|그래도|라고|하고|이라고|고|이제|왜|너|야|응|네|진짜|정말|요|봐.*|봤.*)$/.test(next)) {
      var ms = stemFromPast(m[1]), mi = ms ? inf(ms) : null;
      if (mi) return { word: mi + "서", rule: "midEnd", conf: "low" };
    }
    /* 먹어자마자 → 먹자마자 */
    if ((m = core.match(/^(.*[가-힣])[아어]자마자$/)) && hasFinal(last(m[1])) && parts(last(m[1])).jong !== JONG_L) return { word: m[1] + "자마자", rule: "jamaja", conf: "high" };
    if ((m = core.match(/^(나|저|너|우리|저희|친구|동생|언니|오빠|누나|엄마|아빠|어머니|아버지|한국어|영어)(는|를)도$/)) || ((m = core.match(/^(.+)(은|을)도$/)) && hasFinal(last(m[1])) && (NEUN_NOUNS.test(m[1]) || /^(형|선생님|부모님|동생|가족)$/.test(m[1])))) return { word: m[1] + "도", rule: "doPart", conf: "high" };
    /* 저녁밥을도 → 저녁밥도, 커피를도 → 커피도: any noun (가을도, 마을도, 겨를도 are whole words) (2026-12-30) */
    if ((m = core.match(/^(.*[가-힣])(을|를)도$/)) && hasFinal(last(m[1])) === (m[2] === "을") && !/겨$/.test(m[1])) return { word: m[1] + "도", rule: "doPart", conf: "high" };
    if (core === "제가도" || core === "내가도") return { word: core === "제가도" ? "저도" : "나도", rule: "doPart", conf: "high" };
    /* 예를 들었어 … → 예를 들어, 예를 들으면 → 들면 */
    if (prev === "예를" && next && (core === "들었어" || core === "들으면" || core === "들었으면")) return { word: core === "들었어" ? "들어" : "들면", rule: "forExample", conf: "high" };
    /* 않 된다 / 않돼요 → 안 (하지 않아요 keeps 않); 하지 안아요 → 않아요 */
    if (core === "않" && next && !/지$/.test(prev) && !/^(고|아|은|는|을|습|았|으)/.test(next)) return { word: "안", rule: "anSpell", conf: "high" };
    if (!/지$/.test(prev) && (m = core.match(/^않((?:되|돼|됐|됩|된|될|해|하|했|합|한|할|가|갔|갑|먹|좋|와|왔|옵).*)$/))) return { word: "안 " + m[1].replace(/^되요$/, "돼요").replace(/^되$/, "돼"), rule: "anSpell", conf: "high" };
    if (/(하|되|먹|오|보|좋|싶|있)지$/.test(prev) && (m = core.match(/^안(아요?|았.*|는다|습니다|고|은|으면|아서)$/))) return { word: "않" + m[1], rule: "anSpell", conf: "high" };
    /* 한 몇도 없다 → 한 명도 */
    if (core === "몇도" && prev === "한" && /^(없|안|못)/.test(next)) return { word: "명도", rule: "spellWord", conf: "high" };
    /* 7시이라서 → 7시라서 (아이라서, 고양이라서 are right) */
    if ((m = core.match(/^(.*[가-힣])이라서$/)) && !hasFinal(last(m[1])) && !new RegExp("^(?:" + I_WORDS.source + ")$").test(m[1] + "이") && !/(아이|어린이)$/.test(m[1] + "이") && !NOT_PARTICLE[m[1] + "이"]) return { word: m[1] + "라서", rule: "iraseo", conf: "high" };
    /* 먹어었어요 → 먹었어요: the past is added once */
    if ((m = core.match(/^(.*[가-힣])[아어]([았었])(어요?|습니다|다|는데|고|지만|던|을|으니까)$/)) && hasFinal(last(m[1]))) return { word: m[1] + m[2] + m[3], rule: "pastOnce", conf: "high" };
    /* 저녁까지에 일했어요 → 저녁까지 (it became 까지에서 ✕), 2026-12-23 second set of pairs */
    if ((m = core.match(/^(.+까지)에$/))) return { word: m[1], rule: "untilPart", conf: "high" };
    /* 저에게 한국어를 배워 줬어요 → 가르쳐 줬어요: you teach someone, you do not learn for them */
    if (ctx.cores.slice(0, ctx.i).some(function (c) { return /(에게|한테|께)$/.test(c); })) {
      if (core === "배워" && /^(줬|주었|주셨|줘|줍|주세|드렸|드려)/.test(next)) return { word: "가르쳐", rule: "teachLearn", conf: "high" };
      if ((m = core.match(/^배워((?:줬|주었|주셨|줘|줍|드렸|드려).*)$/))) return { word: "가르쳐" + m[1], rule: "teachLearn", conf: "high" };
    }
    /* irregular verbs and adjectives written as regular: 맵어서 → 매워서, 듣어요 → 들어요, 파랗아요 → 파래요, 낫았어요 → 나았어요, 모르아요 → 몰라요 */
    var stem = (m = core.match(IRR_B)) || (m = core.match(IRR_D)) || (m = core.match(IRR_S)) ? m[1] : null;
    if (stem && core !== stem + "으로") { /* 붓으로, 낫으로, 젓으로: nouns (2026-12-29) */
      var rest = core.slice(stem.length), r0 = rest.charAt(0);
      if (/^[아어]/.test(rest) && inf(stem)) out = inf(stem) + rest.slice(1);
      else if (/^[았었]/.test(rest) && pastStem(stem)) out = pastStem(stem) + rest.slice(1);
      else if (r0 === "으" && rest.length > 1) {
        var l0 = last(stem), h0 = stem.slice(0, -1), j0 = parts(l0).jong;
        out = j0 === JONG_B ? h0 + withJong(l0, 0) + "우" + rest.slice(1) : j0 === 7 ? h0 + withJong(l0, JONG_L) + rest : h0 + withJong(l0, 0) + rest;
      }
      if (stem === "걷" && (/^(내|낼|냈|냅|치|올리|차)/.test(ctx.cores[ctx.i + 1] || "") || /(소매|빨래|커튼|이불|돗자리|텐트|천막|돈|세금|회비|그물|바지|막)[을를]$/.test(prev))) out = null; /* 혐오를 걷어 내다 (2026-12-31) */
      if (out && out !== core) return { word: out, rule: "irreg", conf: stem === "걷" ? "low" : "high" };
      out = null;
    }
    if ((m = core.match(IRR_H)) && (rest = core.slice(m[1].length)) && /^(아|어|았|었)/.test(rest)) {
      var hi = IRR_H_INF[m[1]];
      out = /^[았었]/.test(rest) ? hi.slice(0, -1) + withJong(last(hi), JONG_SS) + rest.slice(1) : hi + rest.slice(1);
      return { word: out, rule: "irreg", conf: "high" };
    }
    /* 르: 모르아요 → 몰라요, 부르어 → 불러 (따르 / 치르 / 들르 are handled by pastStem) */
    if ((m = core.match(/^(.*[가-힣]르)([아어았었])(.*)$/)) && m[1].length >= 2) {
      var rf = /[았었]/.test(m[2]) ? pastStem(m[1]) : inf(m[1]);
      if (rf && rf !== m[1] + (/[았었]/.test(m[2]) ? m[2] : m[2])) return { word: rf + m[3], rule: "irreg", conf: "high" };
    }
    /* the same vowel twice: 만나아서 → 만나서, 서어요 → 서요, 쓰어요 → 써요, 바쁘아 → 바빠 (나아요 from 낫다 and 그어 from 긋다 are right) */
    if ((m = core.match(/^(.*?)([가-힣])([아어았었])(.*)$/)) && (m[1] + m[2]) !== "나" && (m[1] + m[2]) !== "그" && !hasFinal(m[2])) {
      var vj = parts(m[2]).jung, e = m[3], body = m[1] + m[2];
      var same = (vj === 0 && (/[아았]/.test(e) || (/[어었]/.test(e) && body !== "가"))) || /* 자었어요 / 자어요 → 잤어요 / 자요 (블라인드 3회차 2026-12-18) */ ((vj === 4 || vj === 6) && /[어었]/.test(e)) || (vj === 18 && body.length >= 1);
      /* 머었습니다 → 멌습니다 ✕: one syllable must be a real verb or adjective (2026-12-30) */
      if (same && /터$/.test(body)) same = false; /* 트윗터어서: a name, not a verb */
      if (same && body.length === 1 && !/^[가사자차타파하싸짜까따서커퍼켜펴쳐져셔쓰크끄뜨트]$/.test(body)) same = false;
      /* 프랑스어도, 핀란드어도, 자아도: a noun + 도, unless the part before is a known verb or adjective (2026-12-29) */
      if (same && /^(|도|야|라)$/.test(m[4]) && (/^자아/.test(core) || !(isDescriptive(body) || DICT_VERBS.test(body) || MIX_V.indexOf(body) >= 0 || MIX_A.indexOf(body) >= 0))) same = false;
      if (same && /^(|서|요|도|야|라|서요|어요|어|다|습니다|는데|고|지|던|으니까|을|ㄹ)$/.test(m[4]) && !/[았었]어서$/.test(core)) {
        var jf = /[았었]/.test(e) ? pastStem(body) : inf(body);
        if (jf && jf !== body + e && !/^저[어었]$/.test(body + e)) return { word: jf + m[4], rule: "vowelJoin", conf: "high" };
      }
    }
    /* Sino number before a counter: 삼 개 → 세 개, 십오 명 → 열다섯 명, 이십오 살 → 스물다섯 살; 십 월 → 시월 */
    if (COUNTERS.test(next) && core !== "이" && core !== "일" && sinoNum(core)) {
      var nn = sinoNum(core), nw = nativeNum(nn);
      /* 오십 명, 이십 개 are fine from twenty up; an age (오십 살) only gets "not sure" (2026-12-29) */
      if (nw && !(/^시/.test(next) && nn > 12) && !(nn >= 20 && !/^살/.test(next))) return { word: nw, rule: "nativeNum", conf: nn >= 20 ? "low" : "high" };
    }
    if (/^월/.test(next) && (core === "십" || core === "육")) return { word: core === "십" ? "시" : "유", rule: "nativeNum", conf: "high" };
    /* 못 + adjective: 못 좋아요 → 안 좋아요, 못추워요 → 안 추워요 */
    if (core === "못" && next && !(/^(춥니|추지)/.test(next) && /(춤|탱고|왈츠|댄스)/.test(ctx && ctx.text || "")) && (adjWord(next) || /^(춥|추워|추웠|덥|더워|좋|나쁘|나빠|크|커|작|많|적|비싸|싸|예쁘|예뻐|아프|아파|바쁘|바빠|피곤|따뜻|시원|조용|깨끗)/.test(next))) return { word: "안", rule: "motAdj", conf: "high" };
    if ((m = core.match(/^못(.+)$/)) && !MOT_NOT.test(core) && (adjWord(m[1]) || /^(추워|추웠|더워|더웠|좋아|좋았|나빠|커요|작아|많아|비싸|아파|바빠|예뻐|피곤|따뜻|시원|조용|깨끗)/.test(m[1]))) return { word: "안 " + m[1], rule: "motAdj", conf: "high" };
    /* question word + 은/는 in a question: 누구는 → 누가, 뭐는 → 뭐가 */
    if (ctx.q) {
      var QW = { "누구는": "누가", "뭐는": "뭐가", "무엇은": "무엇이", "어디는": "어디가", "언제는": "언제가" };
      if (QW.hasOwnProperty(core)) return { word: QW[core], rule: "qTopic", conf: "high", card: "i-ga" };
    }
    /* indirect quotes: 가냐라고 → 가냐고, 먹자라고 → 먹자고, 의사이라고 → 의사라고, 있다라고 → 있다고 (low), 오다고 → 온다고 */
    if ((m = core.match(/^(.+)(냐|자)라고$/)) && !/^(자|잘)$/.test(m[1] + (m[2] === "자" ? "" : "x")) &&
      !(m[2] === "자" && (/(남|여|부|효|기|학|과|의|모|환|제|타|피|독|저|신|강|약|승|패|영|왕|범죄|노동|소비|책임|지도|과학|기술|교육|사업|보호|배신|유|정|상|탁|액|글|숫|문|한|혼)$/.test(m[1]) || !isVerbStem(m[1])))) /* 불효자라고, 남자라고: a noun (2026-12-31) */ return { word: m[1] + m[2] + "고", rule: "quote", conf: "high" };
    if ((m = core.match(/^(.+)다라고$/)) && !/니$/.test(m[1])) /* 좋겠습니다라고 말했어요: the exact words, fine */ return { word: m[1] + "다고", rule: "quote", conf: "low" };
    if ((m = core.match(/^(.*[가-힣])이라고$/)) && !hasFinal(last(m[1])) && !new RegExp("^(?:" + I_WORDS.source + ")$").test(m[1] + "이") && !/(아이|어린이)$/.test(m[1] + "이") && !NOT_PARTICLE[m[1] + "이"]) return { word: m[1] + "라고", rule: "quote", conf: "high" };
    if ((m = core.match(/^(.+)다고$/)) && dictVerb(m[1] + "다") && !isDescriptive(m[1]) && !adjByPrev(m[1], ctx.cores[ctx.i - 1])) return { word: plainPresent(dictVerb(m[1] + "다")) + "고", rule: "quote", conf: "high" };
    /* -(으)니까 + greeting / apology: 만나니까 반갑습니다 → 만나서, 늦으니까 죄송합니다 → 늦어서 */
    if ((m = core.match(/^(.+?)(으니까|니까)$/)) && /^(반갑|반가|죄송|감사|고맙|고마|미안)/.test(next)) {
      var ns = m[1], nf;
      if (parts(last(ns)).jong === JONG_SS) nf = ns.slice(0, -1) + withJong(last(ns), 0) + "서";
      else nf = inf(ns) ? inf(ns) + "서" : null;
      if (nf) return { word: nf, rule: "nikkaFeel", conf: "high", card: "aseo-nikka" };
    }
    /* giving to me with 드리다 (= give to someone above you): 나한테 선물을 드리셨어요 → 주셨어요 */
    if (/^드(리|렸|려|립)/.test(core) && /(나한테|저한테|나에게|저에게|제게|내게)/.test(ctx.text)) {
      if (/(께|선생님에게|할머니에게|할아버지에게|부모님에게|부모님한테)$/.test(ctx.cores[ctx.i - 1] || "") || /(께|에게|한테)$/.test(ctx.cores[ctx.i - 2] || "") && !/^(나|저)(에게|한테)$/.test(ctx.cores[ctx.i - 2])) return null; /* 아주머니께 드렸다: given to someone else (2026-12-31) */
      out = core.replace(/^드리셨/, "주셨").replace(/^드리시/, "주시").replace(/^드렸/, "줬").replace(/^드려/, "줘").replace(/^드립/, "줍").replace(/^드리/, "주");
      if (out !== core) return { word: out, rule: "giveMe", conf: "high" };
    }
    /* N에서 + 있다 / 없다 / 앉다 / 걸려 있다 → 에 (group 2: low) */
    if ((m = core.match(/^(.+)에서$/))) {
      var pidx = -1;
      for (var q2 = ctx.i + 1; q2 < Math.min(ctx.cores.length, ctx.i + 4); q2++) {
        var cw = ctx.cores[q2];
        if (/^(있|없|앉|걸려|계시|계세|계십|계셨)/.test(cw)) { pidx = q2; break; }
        if (!(/(이|가|도)$/.test(cw) || ADVERBS.test(cw) || /^(지금|항상|보통|늘|오늘)$/.test(cw))) break;
      }
      var pw = pidx > 0 ? ctx.cores[pidx] : null;
      if (/^["'“‘]?현제/.test(core)) pw = null;
      if (/(점|면|의미|이유|관점|입장)$/.test(m[1])) pw = null; /* 그 점에서 가치가 있다 is right */
      if (pw && !/(는데|은데|고|서|면|지만|니까|는|던|을|은)$/.test(pw))
        return { word: m[1] + "에", rule: "placeAt", conf: "low", card: "e-eseo" };
    }
    /* -(으)러 + a verb that is not "go / come": 일어나러 알람을 맞췄어요 → 일어나려고, 살을 빼러 운동해요 → 빼려고 (group 2: low) */
    if ((m = core.match(/^(.+?)(으러|러)$/)) && ctx.i < ctx.cores.length - 1 && !/(여|이|그|저|더|별|따|드)$/.test(m[1] + (m[2] === "러" ? "" : "x"))) {
      var rs = m[1], okStem = m[2] === "으러" ? hasFinal(last(rs)) && parts(last(rs)).jong !== JONG_L : (!hasFinal(last(rs)) || parts(last(rs)).jong === JONG_L);
      var rp = null, motion = false;
      for (var q3 = ctx.i + 1; q3 < ctx.cores.length; q3++) {
        var cq = ctx.cores[q3];
        if (MOTION_PRED.test(cq) || /^(생각|계획|예정|마음)/.test(cq)) { motion = true; break; }
        if (/(요|다|니다|까|자|세요|어|아|았|었|서|고|면|려고|ㄹ게|을게)$/.test(cq) && !/(에서|부터|까지|에게|한테|로서)$/.test(cq) && !/(을|를|이|가|은|는|에|도|와|과|의)$/.test(cq.slice(-1) === "다" ? "" : cq.slice(-1) === "요" ? "" : cq.slice(-1))) { rp = cq; break; }
      }
      /* only a short, simple sentence: the predicate is the last word, at most 3 words away (longer learner sentences were often broken) */
      if (okStem && rp && !motion && rs !== "플" && !/(^|[^가-힣])(불|눌|둘|길|굴|찔|질|흘|갈|일|서둘|저질)$/.test(rs) && /* 불러 봤어요, 길러 봤어요: 부르다, 기르다 (2026-12-29) */ !/^들$/.test(rs) && q3 === ctx.cores.length - 1 && (q3 - ctx.i <= 3 || /^(일어나|이해하|잘하|외우)$/.test(rs))) return { word: rs + (m[2] === "으러" ? "으려고" : "려고"), rule: "reoRyeogo", conf: "low" };
    }
    /* 있은데 / 없은데 → 있는데 / 없는데; action verb + 은데 → 는데 (low) */
    if ((m = core.match(/^(.*)(있|없)은데$/))) return { word: m[1] + m[2] + "는데", rule: "nde", conf: "high" };
    if ((m = core.match(/^(먹|읽|찾|받|입|씻|앉|닫|잡|웃|놓|닦|잊)은데$/))) return { word: m[1] + "는데", rule: "nde", conf: "low" };
    /* ---- 2026-12-18 Checks re-review (native answers) ---- */
    var next2 = ctx.cores[ctx.i + 2] || "";
    /* 일하는 적이 있다 → 일한 적이: experience is -(으)ㄴ 적이 있다 / 없다 */
    if ((m = core.match(/^(.+)는$/)) && !/(있|없)$/.test(m[1]) && /^적(이|은|도|가)?$/.test(next) && /^(있|없)/.test(next2)) {
      var es = m[1], el = last(es);
      var ew = parts(el).jong === 0 ? es.slice(0, -1) + withJong(el, JONG_N) : parts(el).jong === JONG_L ? es.slice(0, -1) + withJong(el, JONG_N) : es + "은";
      return { word: ew, rule: "expAdn", conf: "high" };
    }
    /* 어제 만나는 친구가 → 어제 만난 친구가 (2026-12-22, owner): a finished one-time action before a noun takes -(으)ㄴ.
       Narrow on purpose, because 어제 자주 가는 식당, 어제 우는 아이 are fine: a past word right before the verb (only a place
       or 같이 may stand between), a few verbs with a matching noun, and the noun is the topic or subject. */
    if ((m = core.match(/^(만나|먹|마시|보|읽|사)는$/)) && DID_NOUN[m[1]].test(next) && !/^(있|없|많)/.test(next2)) {
      var pi = ctx.i - 1;
      while (pi >= 0 && ctx.i - pi <= 3 && (/^(같이|함께|처음|우연히)$/.test(ctx.cores[pi]) || /.(에서|하고|랑)$/.test(ctx.cores[pi]) || (/^앞|^옆|^근처/.test(ctx.cores[pi + 1] || "") && /[가-힣]/.test(ctx.cores[pi])))) pi--;
      if (pi >= 0 && (/^(어제|어젯밤에|그저께|그제|아까|지난주에?|지난달에?|지난번에|작년에?)$/.test(ctx.cores[pi]) || (/^(주|달|주말|번)에$/.test(ctx.cores[pi]) && ctx.cores[pi - 1] === "지난")))
        return { word: { "만나": "만난", "먹": "먹은", "마시": "마신", "보": "본", "읽": "읽은", "사": "산" }[m[1]], rule: "pastAdn", conf: "high" };
    }
    /* -하다 adjective + 는: 조용하는 곳 → 조용한 곳, 행복하는 살고 → 행복하게 살고 */
    if ((m = core.match(/^(.+)하는$/)) && HA_ADJ.test(m[1] + "하") && !/(만|듯|법|뻔|직)$/.test(m[1]) && next) {
      if (/^(살|지내|생활(하|해|했|한|할|합)|웃|놀|일하|공부하|자라|보내)/.test(next)) return { word: m[1] + "하게", rule: "adjAdn", conf: "high" };
      if (!/(을|를|이|가|은|는|에|에서|도)$/.test(next) || /^(것|거|곳|사람|날|때|일|시간|음식|분위기|마음|생활)/.test(next)) return { word: m[1] + "한", rule: "adjAdn", conf: "high" };
    }
    /* ㄹ verb + 을: 놀을지 → 놀지, 만들을 때 → 만들 때, 살을 거예요 → 살 거예요 (살을 빼다 = flesh: only before 때 / 거 / 수 …) */
    if ((m = core.match(/^(놀|만들|살|알|팔|울|빌|힘들|떠들|흔들|벌|열)을(지|지도|지요|까|까요|게요|게)?$/)) && (m[2] || /^(때|거|것|수|겁|건|줄)/.test(next))) {
      if (!(m[1] === "살" && !m[2] && /^(빼|뺀|뺄|뺐|뺍|빠|찌|쪘|찐|줄(이|여|일|인|였|입|지|어|었)|태우|태워|만지|만져|붙|찔|꼬집|데)/.test(next))) return { word: m[1] + (m[2] || ""), rule: "lDrop", conf: "high" };
    }
    /* 먹으려면 안 돼요 → 먹으면 안 돼요 */
    if ((m = core.match(/^(.+)려면$/)) && next === "안" && /^(되|돼|됩|된|됐)/.test(next2)) return { word: m[1] + "면", rule: "ryeomyeon", conf: "high" };
    /* 해물을 때문이에요 → 해물 때문이에요 */
    if ((m = core.match(/^(.+[가-힣])[을를]$/)) && /^때문/.test(next) && !/(먹|살|갈|할|볼|올)$/.test(m[1])) return { word: m[1], rule: "becauseN", conf: "high" };
    /* spelling seen in the review */
    if (/^(있|없)으$/.test(core) && /^때/.test(next)) return { word: core.slice(0, -1) + "을", rule: "spellWord", conf: "high" };
    if (core === "어는" && /^(회사|사람|날|곳|나라|학교|쪽|정도|분|식당|가게|도시|것|게|거)(에|이|가|을|를|은|는|도|에서|부터|의)?$/.test(next)) return { word: "어느", rule: "spellWord", conf: "high" };
    if (core === "달" && next === "한" && /^번/.test(next2)) return { word: "달에", rule: "spellWord", conf: "high" };
    /* 콘서트이었다 → 콘서트였다 (a noun ending in a vowel + 이었 is said 였; low) */
    if ((m = core.match(/^(.*[가-힣])이었(.*)$/)) && m[1].length >= 2 && !hasFinal(last(m[1])) && !/^(보|주|되|쓰|아|싸|쏘|꾸|뜨|띄)$|(내보|바라보|다보|러보|둘러싸|에워싸|휩싸|쪼|나누|때려누)$/.test(m[1])) return { word: m[1] + "였" + m[2], rule: "yeotda", conf: "low" };
    return null;
  }

  /* A particle stuck on a finished sentence: 좋아해요가. → 좋아해요., 먹었어요에게. → 먹었어요. (2026-12-22, owner's 50 sentences).
     Only at the end of a sentence, and only after a real 해요체 / 합니다체 ending: 요가, 필요가, 담요를, 가요를 are nouns. */
  var YO_NOUN = /^(필요|중요|수요|담요|동요|민요|소요|주요|개요|강요|고요|속요|노래요)$/;
  function endParticle(core, prev) {
    var m = core.match(/^(.+(?:요|니다))(가|이|를|을|에게|한테|은|는)$/);
    if (!m || YO_NOUN.test(m[1])) return null;
    if (m[1] === "가요" && !/(에|로|자주|매일|같이|안|못|꼭|빨리)$/.test(prev || "")) return null; /* 가요 = pop song */
    if (!parsePredicate(m[1], false, prev)) return null;
    return { word: m[1], p: m[2] };
  }

  /* ---------- Mixed-up conjugation (2026-12-28, owner: 쉰고있다, 쉰까 were missed) ----------
     Learners often glue an ending to the wrong form of a verb: 쉰고 있어요, 먹어지만, 해면, 갈고 싶어요, 가다요, 받어요.
     For common verbs and adjectives every such whole word is worked out once: { wrong word: right word }.
     A wrong word that is also a real word (잔고, 안고, 해고) is left out, or only used before the next word that settles it. */
  var MIX_V = ("피우 외우 키우 지우 쉬 가 오 먹 마시 자 보 읽 쓰 하 공부하 일하 만나 사 배우 가르치 기다리 듣 걷 돕 만들 살 모르 부르 앉 입 씻 찾 일어나 보내 타 주 받 놀 웃 울 끝나 " +
    "시작하 요리하 운동하 청소하 숙제하 산책하 전화하 이야기하 말하 생각하 좋아하 싫어하 사랑하 노력하 준비하 사용하 이해하 연습하 여행하 구경하 쇼핑하 결혼하 졸업하 출발하 도착하 대답하 질문하 설명하 부탁하 약속하 초대하 " +
    "나가 나오 들어가 들어오 돌아가 돌아오 올라가 내려가 다니 지내 외우 고르 빌리 바꾸 씹 끊 닦 열 닫 넣 놓 잊 잃 믿 느끼 떠나 남 늦 살피 버리 그리 부치 던지 넘어지 떨어지 헤어지 걸리 고치 마치 멈추 싸우 태어나 달리 뛰 던지 신 벗 팔 묻 알리 보이 잠자 춤추 되 익히").split(" ");
  var MIX_A = ("좋 크 작 많 적 예쁘 바쁘 아프 맛있 재미있 맛없 재미없 멋있 춥 덥 어렵 쉽 맵 가깝 무겁 가볍 귀엽 즐겁 어둡 외롭 고맙 아름답 행복하 피곤하 조용하 따뜻하 시원하 친절하 깨끗하 복잡하 유명하 편하 불편하 건강하 중요하 필요하 비싸 싸 길 멀 짧 높 넓 싫 슬프 기쁘 나쁘 배고프 빠르 다르 느리 힘들 있 없").split(" ");
  /* real words that look the same (한자, 해고, 연기, 달라고 …) */
  var MIX_SKIP = {}; ("온기 온기로 한기 한기로 한자 해기 해기로 해자 해고 해면 해지만 해네 잔고 본고 산고 산기 산기로 산자 논고 논자 논어요 논어서 연고 연기 연기로 연세요 연어요 연어서 운세요 판자 판세요 보일러 신세요 입니까 돕니까 춥니까 덥니까 맵니까 탈고 탈세요 탈러 달라고 달라면 몰라고 골라고 빌려고 빌려면 걸려고 걸려면 달려고 달려면 알려고 알려면 가을까요 가을까 가을게요 가을래요 남아기 남아기로 신어기 신어기로 와기 와기로 빨라고 갈러 갈잖아요 쓸러 줄러 돼지마 돼지만").split(" ").forEach(function (w) { MIX_SKIP[w] = 1; });
  var MIX_REAL = /^(갈|쓸|줄|잘|탈|빌|걸|살|알|들|길|멀)(고|지만|네요?|거든요|잖아요|겠.*|기|기로|자|면|[아어][요서]|[았었].*)$/; /* 갈다, 쓸다, 줄다 …: only -려고 (갈려고) is surely a slip */
  var mixTable = null;
  function adnForm(st) {
    var l = last(st), h = st.slice(0, -1), j = parts(l).jong;
    if (/[있없]$/.test(st)) return st + "는";
    if (/^(듣|걷|묻|싣|깨닫)$/.test(st)) return withJongAt(st, JONG_L) + "은";
    if (/^(짓|낫|붓|잇)$/.test(st)) return withJongAt(st, 0) + "은";
    if (st === "돕") return "도운";
    if (j === JONG_B && B_IRREGULAR.test(st)) return h + withJong(l, 0) + "운";
    if (j === 0 || j === JONG_L) return h + withJong(l, JONG_N);
    return st + "은";
  }
  function withJongAt(st, j) { return st.slice(0, -1) + withJong(last(st), j); }
  function buildMix() {
    var T = {}, N = {};
    function put(w, r) {
      if (!w || w === r || MIX_SKIP.hasOwnProperty(w) || MIX_REAL.test(w)) return;
      if (T[w] && T[w] !== r) { T[w] = ""; return; } /* 산고: 사고 or 살고? known to be wrong, right answer unsure */
      if (T[w] !== "") T[w] = r;
    }
    var rights = {};
    function one(st, adj) {
      var n = adnForm(st), i = inf(st), ps = pastStem(st);
      if (!n || !i || !ps) return;
      var L = parts(last(st)).jong === JONG_L, open = !hasFinal(last(st));
      var drop = L ? withJongAt(st, 0) : st;                      /* 만드네요 */
      var u = /[있없]$/.test(st) ? st + "으" : L ? st : /은$/.test(n) && n !== withJongAt(st, JONG_N) ? n.slice(0, -1) + "으" : withJongAt(n, 0); /* 먹으, 들으, 더우, 가 */
      var ud = L ? drop : u;
      var ul = L ? st : withJongAt(u, JONG_L);                    /* 쉴, 먹을, 만들 */
      var nida = open || L ? withJongAt(drop, JONG_B) + "니" : st + "습니";
      /* [ending glued by the learner, right word] */
      var C = [["고", st + "고"], ["지만", st + "지만"], ["네요", drop + "네요"], ["네", drop + "네"], ["거든요", st + "거든요"], ["잖아요", st + "잖아요"], ["겠어요", st + "겠어요"], ["겠습니다", st + "겠습니다"], ["겠다", st + "겠다"], ["기", st + "기"], ["기로", st + "기로"], ["지", st + "지"]];
      var E = [["면", u + "면"], ["으면", u + "면"], ["니까", ud + "니까"], ["으니까", ud + "니까"]];
      var A = [["어요", i + "요"], ["아요", i + "요"], ["었어요", ps + "어요"], ["았어요", ps + "어요"], ["었어", ps + "어"], ["았어", ps + "어"], ["었다", ps + "다"], ["았다", ps + "다"], ["었습니다", ps + "습니다"], ["았습니다", ps + "습니다"], ["었는데", ps + "는데"], ["았는데", ps + "는데"], ["었고", ps + "고"], ["았고", ps + "고"], ["었지만", ps + "지만"], ["았지만", ps + "지만"], ["어서", i + "서"], ["아서", i + "서"]];
      var S = [["습니다", nida + "다"], ["습니까", nida + "까"]];
      if (!adj) {
        C.push(["는데", drop + "는데"], ["자", st + "자"], ["지마", st + "지 마"], ["지마세요", st + "지 마세요"]);
        E.push(["려고", u + "려고"], ["으려고", u + "려고"], ["러", u + "러"], ["으러", u + "러"], ["세요", ud + "세요"], ["으세요", ud + "세요"], ["까요", ul + "까요"], ["까", ul + "까"], ["을까요", ul + "까요"], ["을까", ul + "까"], ["을게요", ul + "게요"], ["을래요", ul + "래요"]);
      }
      var all = C.concat(E, A, S);
      all.forEach(function (e) { rights[e[1]] = 1; });
      [i + "요", i + "서", i + "도", ps + "을", n + "데", n + "데요", n + "지", n + "가요", n + "다", st + "는다", st + "다", ul + "지", ul + "까", ul + "까요", ul + "게요", ul + "래요"].forEach(function (x) { rights[x] = 1; });
      var W = [n, ul === st ? null : ul, i === st ? null : i, adj || /[있없]$/.test(st) ? null : drop + "는"];
      W.forEach(function (w) {
        if (!w) return;
        all.forEach(function (e) {
          if (e[0] === "지") { if (w !== ul) N[w + "지"] = N[w + "지"] === undefined || N[w + "지"] === e[1] ? e[1] : ""; return; } /* 쉰지 않아요: only before 않다 / 못하다 / 말다 */
          if (/는$/.test(w) && /^(지만|지마|지마세요)$/.test(e[0])) return;            /* 쉬는지만 (only whether …) can be right */
          if (w === n && e[0] === "지만" && !/.하$/.test(st)) return;
          if (w === ul && /^(지만|까|까요|거든요|기|기로)$/.test(e[0])) return;
          if (w === i && /^지마/.test(e[0])) return;                                   /* 만들어지마 …: not sure */
          put(w + e[0], e[1]);
        });
      });
      put(st + "다요", i + "요");
      /* a finished ending with -지만 / -는데 / -서 on top (2026-12-29): 피곤해요지만 → 피곤하지만, 했어지만 → 했지만, 안 오는서 → 와서 */
      put(i + "요지만", st + "지만"); put(i + "요는데", adj && !/[있없]$/.test(st) ? n + "데" : drop + "는데");
      put(ps + "어지만", ps + "지만"); put(ps + "어요지만", ps + "지만"); put(ps + "어요는데", ps + "는데");
      if (!adj) put(drop + "는서", i + "서");
      /* 2026-12-29, second test: 들어면서, 먹었면서, 읽어거나, 바쁘도, 와도지만, 비싸지만도 */
      if (i !== st) { put(i + "면서", u + "면서"); put(i + "거나", st + "거나"); }
      if (L && st.length > 1) put(drop + "면서", u + "면서"); /* 만드면서 (2026-12-31) */
      put(n + "면서", u + "면서"); put(ps + "면서", u + "면서"); put(i + "도지만", i + "도"); put(st + "지만도", st + "지만");
      if (st.length > 1 && st !== "배우") { put(st + "도", i + "도"); put(st + "서", i + "서"); }
      if (open) put(st + "어도", i + "도");
      N[st + "다지"] = st + "지";
      if (!adj) [n, i === st ? null : i, drop + "는", open ? st : null].forEach(function (w) { if (w) N[w + "을"] = ul; }); /* 간을 거예요, 가을 거예요 → 갈 거예요 */
      /* the stem itself with an ending of the other kind: 받어요, 가으면, 먹면, 가습니다 */
      A.forEach(function (e) {
        var bright = brightVowel(last(st)), a = /^[아았]/.test(e[0]);
        if (/하$/.test(st) || a !== bright || /^[ㄱ-ㅎ]$/.test(st)) put(st + e[0], e[1]);
        else if (open && /^(0|4|18)$/.test(String(parts(last(st)).jung)) || st === "오") put(st + e[0], e[1]); /* 가아요, 쓰어요 */
      });
      if (open) E.forEach(function (e) { if (/^(으|을)/.test(e[0])) put(st + e[0], e[1]); });
      else if (!L) E.forEach(function (e) { if (!/^(으|을)/.test(e[0])) put(st + e[0], e[1]); });
      else E.forEach(function (e) { if (/^(으|을)/.test(e[0])) put(st + e[0], e[1]); });
      if (open || L) S.forEach(function (e) { put(st + e[0], e[1]); });
    }
    MIX_V.forEach(function (s) { one(s, false); });
    MIX_A.forEach(function (s) { one(s, true); });
    put("바쁜데서", "바빠서"); put("피곤한데서", "피곤해서"); put("배고픈데서", "배고파서");
    put("만들은", "만든"); put("놀은", "논"); put("울은", "운"); put("힘들은", "힘든"); put("멀은", "먼");
    Object.keys(rights).forEach(function (r) { delete T[r]; if (/지$/.test(r) && /는지$|[ㄱ-ㅎ]/.test(r) === false && N[r] === r) delete N[r]; });
    /* any other -하다 word (노래해었다, 인사한세요) goes like 공부하다; endings that can close a noun (해고, 한자, 해지) are left out */
    var H = {};
    Object.keys(T).forEach(function (k) { if (/^공부/.test(k) && T[k] && !/^(한|해|할|하는)(자|고|기|기로|네|지만|면|러)$|^하도$/.test(k.slice(2))) H[k.slice(2)] = T[k].slice(2); });
    return { T: T, N: N, H: H };
  }
  var MIX_GO = { "잔고": "자고", "본고": "보고", "산고": "", "논고": "놀고", "해고": "하고", "탈고": "타고", "연고": "열고", "몰라고": "모르고", "골라고": "고르고" };
  var MIX_LOW = /^(갈|쓸|줄|잘|탈)려고$|^(몰라|해)|한지만$/;
  /* null, or { word: right }, or { word: "" } when it is wrong but the right word is unsure */
  function mixLook(core, next) {
    if (!mixTable) mixTable = buildMix();
    var T = mixTable.T, N = mixTable.N, m;
    function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
    if (own(T, core)) return { word: T[core] };
    if ((/^(않|못(하|해|했|합))/.test(next || "") || (!/는지$/.test(core) && /^(마세|마요|마$|마라|말고|말아|말자|맙시|마십)/.test(next || ""))) && own(N, core) && /지$/.test(core)) return { word: N[core] };
    if (/^(거예|거에|거야|거다|거고|겁|거라|거지|것)/.test(next || "") && own(N, core) && /을$/.test(core)) return { word: N[core] };
    if (/^(있|싶)/.test(next || "") && own(MIX_GO, core)) return { word: MIX_GO[core], low: true };
    if ((m = core.match(/^(.+고)((?:있|싶|계시|계세|계십)[가-힣]+)$/)) && (own(T, m[1]) || own(MIX_GO, m[1]))) { /* 쉰고있다 → 쉬고 있다 */
      var g = own(T, m[1]) ? T[m[1]] : MIX_GO[m[1]];
      return { word: g ? g + " " + m[2] : "" };
    }
    if ((m = core.match(/^([가-힣]{2,6}?)((?:하|한|할|해)[가-힣]+)$/)) && own(mixTable.H, m[2])) return { word: m[1] + mixTable.H[m[2]] };
    if ((m = core.match(/^([가-힣]{2,6}?)(?:한|해|할)고((?:있|싶)[가-힣]+)$/))) return { word: m[1] + "하고 " + m[2] };
    if (/^(있|싶)/.test(next || "") && (m = core.match(/^([가-힣]{2,6})(한|해|할)고$/))) return { word: m[1] + "하고" };
    return null;
  }
  function mixFix(core, next) {
    var r = mixLook(core, next);
    return r && r.word ? { word: r.word, rule: "stemMix", conf: r.low || MIX_LOW.test(core) ? "low" : "high" } : null;
  }
  /* wrong for sure, right word unsure (산고 있어요: 사고 or 살고?) → js/spell.js points it out */
  function oddForm(core, next) { var r = mixLook(core, next); return !!(r && !r.word); }

  /* ---------- Which particle each verb takes (2026-12-28, owner: "만들어") ----------
     One table instead of one rule per sentence. Every verb below is conjugated once, so any tense or tone of it is recognised;
     the noun next to it is then compared with the particle that verb takes. Runs after all older particle rules and only on
     nouns they left alone. To teach a new verb: add its stem to the right line. */
  var FR = {
    /* needs an object, and only a person or an animal can do it: 책이 읽었어요 → 책을 */
    obj: "먹 마시 읽 배우 공부하 입 신 벗 사 빌리 씻 닦 외우 잃 잊 잃어버리 잊어버리 요리하 기다리 듣 보 찾 쓰 타 부르 이해하 준비하 사용하 연습하 구경하 사랑하 싫어하 믿 그리 버리 던지 고르 끓이 굽 켜 끄 만들 하 청소하 운전하 예약하 주문하 설명하 결정하 포기하 선택하 잡 모으 확인하 복습하 예습하 검색하 번역하 챙기 자르 섞 넣 꺼내 치 연주하 그만두 키우 기르 심 부치 보내 받 볶 썰 만지 정리하 기억하 생각하 걱정하 갖 고치 열 닫 놓치 구하 정하 바꾸 팔 즐기 원하 신청하 시키 가르치 자랑하 구입하 구매하 소개하 다운로드하 촬영하 녹음하 암기하 지키 못하 잘하 맞추 찾아보 취소하 끝내 시작하 먹어보 틀",
    /* the person is the object: 친구에게 만났어요 → 친구를 */
    meet: "만나 기다리 사랑하 좋아하 싫어하 존경하 미워하 그리워하 돌보 껴안 때리 데려오 데려가 모시 깨우 방문하 초대하 도와주 돕 칭찬하 위로하 격려하 응원하 찾 믿 무시하 안",
    /* speaks, writes or gives to a person: 선생님을 연락했어요 → 선생님에게 */
    to: "연락하 전화하 인사하 말하 말씀드리 답장하 사과하 고백하 거짓말하 조언하 충고하 물어보 부탁하 소리치 질문하 대답하 문자하 메일하 전하",
    give: "주 드리 보내 빌려주 알려주 보여주 가르쳐주 전해주 선물하 전하 사주 가르치 추천하 소개하 부탁하 설명하 물어보 말하",
    /* done together with someone: 친구를 싸웠어요 → 친구와 */
    along: "결혼하 이혼하 헤어지 싸우 다투 화해하 대화하 통화하 놀 친하 이야기하 얘기하 수다떨 연애하 데이트하",
    /* takes 에: 공항을 도착했어요 → 공항에 */
    at: "도착하 참석하 참가하 참여하 입학하 합격하 취직하 입사하 집중하 적응하 앉 눕 탑승하 가입하 출석하 속하 지각하",
    atLow: "성공하 실패하 들어가 만족하",
    /* no object at all: 문을 열렸어요 → 문이 */
    self: "끝나 생기 나타나 태어나 열리 닫히 들리 보이 변하 시작되 켜지 꺼지 깨지 없어지 사라지 망가지 계속되 막히 필요하 부족하 고장나 나 되 팔리 풀리 많아지 적어지 좋아지 나빠지 비슷하 아프 배고프 늘어나 줄어들 유행하 존재하 발생하 쌓이 바뀌 달라지 떨리 마르 식 녹",
    adj: "크 작 많 예쁘 바쁘 아프 맛있 재미있 맛없 재미없 멋있 춥 덥 어렵 쉽 맵 가깝 무겁 가볍 귀엽 즐겁 어둡 외롭 고맙 아름답 행복하 피곤하 조용하 따뜻하 시원하 친절하 깨끗하 복잡하 유명하 편하 불편하 건강하 중요하 필요하 비싸 길 멀 짧 높 넓 좋 싫 슬프 기쁘 나쁘 빠르 느리 힘들 시끄럽 더럽 부럽 무섭 그립 밝 좁 낮 두껍 얇 새롭 특별하 간단하 심하 똑똑하 착하 젊 부드럽 뜨겁 차갑 익숙하",
    /* what you do in a place: 도서관을 공부해요 → 도서관에서 */
    act: "공부하 일하 놀 운동하 쇼핑하 자 쉬 먹 마시 요리하 연습하 아르바이트하 알바하 수영하 노래하 춤추 이야기하 근무하 수업하 대화하 식사하 만나 기다리 사 읽 보 빌리 생활하 가르치 배우 구매하 구입하",
    /* going: 버스를 갔어요 → 버스로 */
    go: "가 오 다니 출근하 퇴근하 등교하 이동하 돌아가 돌아오 여행하 들어가 나가 올라가",
    live: "살",
    late: "늦",
    from: "받 배우 빌리 얻",
    /* a person or an animal does it without an object: 고양이를 자고 있어요 → 고양이가 */
    self1: "자 오 웃 울 일하 살 쉬 일어나 태어나 도착하 졸업하 넘어지 떠들",
    /* with an object already there, the person is the one who does it: 동생을 요리를 잘해요 → 동생이 */
    doer: "먹 마시 읽 하 잘하 못하 잊 잃 잊어버리 잃어버리 취소하 사 입 타 배우 공부하 보 듣 쓰 만들 청소하 요리하",
    not: "아니"
  };
  var FR_ANIMATE = /(친구|동생|언니|오빠|형|누나|엄마|아빠|어머니|아버지|부모님?|가족|선생님|사람|동료|룸메이트|남편|아내|아이|아기|선배|후배|씨|님|남자|여자|학생|유학생|직원|손님|의사|간호사|경찰|기사|이웃|교수|사장|부장|할머니|할아버지|이모|삼촌|고모|조카|아들|딸|형제|자매|남매|친척|애인|연인|커플|외국인|한국인|주인|가수|배우|작가|점원|남친|여친|여동생|남동생|아저씨|아줌마|아주머니|회원|팬|관광객|환자)$/;
  var FR_PRON = /^(저|나|너|우리|저희|그|그녀|누구|여러분|당신|얘|걔|쟤|이분|그분|저분|모두|서로)$/;
  var FR_ANIMAL = /^(강아지|고양이|개|새|동물|돼지|닭|곰|호랑이|토끼|물고기|벌레|모기|쥐|우리강아지)$/;
  /* things that never do the action themselves; machines, companies, films and body parts are left out on purpose */
  var FR_THING = {};
  ("밥 빵 고기 과일 사과 바나나 딸기 포도 수박 귤 오렌지 라면 김치 국 찌개 떡볶이 떡 김밥 비빔밥 불고기 삼겹살 갈비 냉면 국수 생선 계란 달걀 음식 피자 치킨 햄버거 샌드위치 케이크 아이스크림 과자 초콜릿 사탕 채소 야채 아침 점심 저녁 간식 도시락 반찬 커피 차 물 우유 주스 술 맥주 소주 와인 녹차 콜라 약 " +
   "책 소설 만화 만화책 잡지 신문 편지 이메일 메일 문자 메시지 글 일기 문장 단어 문법 한국어 영어 일본어 중국어 한국말 언어 외국어 수학 역사 과학 발음 한글 숙제 과제 공부 시험 수업 질문 대답 " +
   "음악 노래 드라마 라디오 뉴스 사진 그림 옷 바지 치마 셔츠 티셔츠 원피스 코트 양말 신발 구두 운동화 모자 장갑 안경 가방 지갑 우산 시계 반지 목걸이 선물 꽃 돈 표 티켓 카드 여권 열쇠 휴대폰 핸드폰 전화번호 번호 이름 주소 비밀번호 물건 짐 컵 접시 그릇 칼 연필 볼펜 펜 공책 의자 책상 침대 창문 문 불 방 집 설거지 빨래 청소 요리 운동 축구 농구 야구 테니스 수영 게임 피아노 기타 바이올린 춤 여행 산책 쇼핑 아르바이트 알바 일 이야기 말 약속 계획 준비 연습 인사 부탁 전화 자전거 택시 지하철 버스 기차 비행기 " +
   "것 거 자동차 텔레비전 티비 텀블러 화장품 샴푸 비누 수건 이불 베개 쓰레기 표현 내용 뜻 길 기회 알람 창문 에어컨 드레스 유니폼 교복 한복 돈가스 우동 파스타 아메리카노 라떼 영화 유튜브 공연 콘서트 글씨 한자 자막 번호표 티비 컴퓨터 노트북 추억 습관 취미 꿈").split(" ").forEach(function (x) { FR_THING[x] = 1; });
  /* 버스가 기다리고 있어요, 말이 보고 있어요: these can do these */
  var FR_CAN = { "버스": /./, "기차": /./, "비행기": /./, "택시": /./, "지하철": /./, "말": /^(먹|마시|보|기다리|듣)$/, "약": /^(듣|쓰)$/, "문": /^(하)$/, "길": /./, "것": /^(하|시키|보|잡)$/, "거": /./, "꿈": /^(하|부르|기다리)$/, "방": /^(하|받|기다리)$/, "집": /^(하|받|기다리|키우|보|팔|열|닫)$/, "전화": /^(받)$/, "자동차": /./, "기회": /^(기다리|하)$/, "시험": /^(기다리|시작하)$/, "비": /./, "자전거": /^(하)$/, "불": /^(하|잡)$/, "영화": /^(하|시작하|끝내|받|찾)$/, "공연": /^(하|시작하|받)$/, "콘서트": /^(하|시작하)$/, "컴퓨터": /^(?!사$|고치$|켜$|끄$|쓰$)/, "에어컨": /^(?!사$|고치$|켜$|끄$|틀$)/, "유튜브": /^(?!보$)/, "여행": /^(시작하)$/, "게임": /^(시작하)$/, "뉴스": /^(시작하|하|보내)$/, "드라마": /^(시작하|하|보내|받)$/, "노래": /^(시작하|받)$/, "축구": /^(시작하)$/, "야구": /^(시작하)$/, "농구": /^(시작하)$/, "역사": /^(시작하)$/, "이야기": /^(시작하)$/, "일": /^(시작하|기다리|보|잡|받|키우|찾)$/, "컵": /^(?!사$|씻$|닦$|찾$|버리$|잃어버리$)/, "수업": /^(기다리|시작하)$/, "선물": /^(기다리)$/, "음식": /^(기다리)$/ };
  /* look-alike verbs only with nouns that settle them: 돈이 들어요, 커피가 써요, 고기가 탔어요 are right */
  var FR_ONLY = { "듣": /^(음악|노래|라디오|뉴스|수업|이야기|발음|말|소리)$/, "쓰": /^(글|편지|일기|이메일|메일|문자|문장|단어|이름|주소|한글|숙제|표현|모자|안경|우산|돈|카드)$/, "타": /^(버스|지하철|택시|기차|비행기|자전거)$/ };
  /* 숙제가 했어요 → 숙제를: nouns that go with a plain 하다 */
  var FR_DO = /^(숙제|과제|공부|청소|빨래|설거지|요리|운동|축구|농구|야구|테니스|수영|게임|산책|쇼핑|여행|아르바이트|알바|일|이야기|말|약속|준비|연습|인사|부탁|질문|대답|전화|음식|춤|노래|피아노|화장|샤워|세수|목욕|생각|시험)$/;
  var FR_PLACE = /^(학교|집|회사|도서관|카페|커피숍|식당|공원|시장|교실|헬스장|체육관|백화점|은행|병원|학원|편의점|마트|영화관|극장|회의실|사무실|부엌|주방|기숙사|한국|서울|부산|제주도|일본|중국|미국|베트남|태국|바다|호텔|공항|거실|안방|방|대학교|대학|서점|미술관|박물관|수영장|운동장|놀이터|노래방|피시방|술집|빵집|약국|우체국|시골|고향|외국|해외|도시|[가-힣]{2,}역|[가-힣]{2,}대학교)$/;
  var FR_VEHICLE = /^(버스|지하철|택시|기차|비행기|자전거|배|자동차|오토바이|케이티엑스|전철|고속버스|시내버스|마을버스)$/;
  var FR_WHEN = /(요일|주말|지난주|지난달|작년|내년|평일|방학|새벽|오전|오후|[한두세네섯곱덟홉열]시|\d시|\d월|[일이삼사오육륙칠팔구십유시]월)$/;
  var FR_LONG = /(시간|분|초|일|주일|주|달|개월|년|동안|내내|종일|하루|이틀|사흘|나흘|며칠|밤|평생|번|시|날|때|만|정도|쯤)$/;
  var FR_SKIP = /^(때문|마|가|노|고|오늘|내일|어제|지금|이번|다음|처음|있|없|같|싶|먹|읽|좋|많|적|작|입|닫|받|앉|찾|믿|잊|잃|남|늦|씻|닦|벗|신|걸|들|살|만들|놀|울|웃|죽)$/;
  /* 영화에 봤어요 → 영화를: 에 only gives way when noun and verb clearly belong together (공책에 썼어요, 커피에 넣었어요 are right) */
  var FR_PAIR = [[/^(밥|빵|고기|과일|사과|바나나|딸기|포도|수박|라면|김치|떡볶이|김밥|비빔밥|불고기|삼겹살|냉면|국수|피자|치킨|햄버거|케이크|아이스크림|과자|음식|커피|물|우유|주스|술|맥주|소주|와인|녹차|콜라)$/, /^(먹|마시|주문하|만들|요리하)$/],
    [/^(한국어|영어|일본어|중국어|한국말|언어|외국어|수학|역사|과학|발음|한글|문법|단어)$/, /^(공부하|배우|하|잘하|못하|외우|가르치|연습하)$/],
    [/^(영화|드라마|뉴스|유튜브|텔레비전|티비|만화|공연)$/, /^(보)$/], [/^(음악|노래|라디오)$/, /^(듣|부르)$/], [/^(책|소설|신문|잡지|편지|만화책)$/, /^(읽)$/],
    [/^(옷|바지|치마|셔츠|티셔츠|원피스|코트|한복|교복)$/, /^(입|벗|사)$/], [/^(신발|구두|운동화|양말)$/, /^(신|벗|사)$/],
    [/^(숙제|공부|청소|빨래|설거지|요리|운동|축구|농구|야구|게임|쇼핑|아르바이트|알바)$/, /^(하)$/]];
  /* words between a noun and its verb that change nothing */
  var FR_BARE = /^(제|내|네|우리|이|그|저|한|두|세|새|좋은|큰|작은|생일|생일축하|축하|한국|한국어|영어|맛있는|재미있는|예쁜|비싼|많은|다른|같은|여러)$/;
  var frWords = null;
  /* every finished form of a stem (먹어요, 먹었습니다, 먹는다 …), linking forms (먹고, 먹어서 …) and forms that lead to a helper (먹지, 먹을 …) */
  function frForms(SRC) {
    SRC = SRC || FR; var W = {};
    Object.keys(SRC).forEach(function (g) {
      SRC[g].split(" ").forEach(function (st) {
        var i = inf(st), ps = pastStem(st), n = adnForm(st), adj = g === "adj" || /^(비슷하|친하|필요하|부족하|아프|배고프|아니)$/.test(st);
        if (st === "아니") { i = "아니에"; ps = "아니었"; }
        if (!i || !ps || !n) return;
        var L = parts(last(st)).jong === JONG_L, open = !hasFinal(last(st));
        var drop = L ? withJongAt(st, 0) : st, u = L ? st : /은$/.test(n) && n !== withJongAt(st, JONG_N) ? n.slice(0, -1) + "으" : /[있없]$/.test(st) ? st + "으" : withJongAt(n, 0);
        var ud = L ? drop : u, ul = L ? st : withJongAt(u, JONG_L), nida = open || L ? withJongAt(drop, JONG_B) + "니" : st + "습니";
        function add(w, k) { var o = Object.prototype.hasOwnProperty.call(W, w) ? W[w] : (W[w] = []); if (!o.some(function (x) { return x.st === st && x.k === k; })) o.push({ st: st, k: k, i: i }); }
        var pre = adj ? st + "다" : open || L ? withJongAt(drop, JONG_N) + "다" : st + "는다";
        [i + "요", i + "", nida + "다", nida + "까", pre, drop + "네요", drop + "네", st + "거든요", st + "거든", st + "잖아요", st + "잖아", st + "지요", st + "죠", st + "겠어요", st + "겠습니다", st + "겠어", ud + "세요", ud + "십니다", ud + "셨어요", ud + "셨습니다",
          ps + "어요", ps + "어", ps + "다", ps + "습니다", ps + "습니까", ps + "네요", ps + "거든요", ps + "거든", ps + "잖아요", ps + "지요", ps + "죠", ps + "더라고요"].forEach(function (w) { add(w, "fin"); });
        if (!adj) [st + "자", (open || L ? withJongAt(drop, JONG_B) + "시다" : st + "읍시다"), ul + "게요", ul + "게", ul + "까요", ul + "까", ul + "래요", ul + "래"].forEach(function (w) { add(w, "fin"); });
        [st + "고", i + "서", ud + "니까", u + "면", st + "지만", ps + "지만", ps + "고", ps + "는데", ps + "으니까", ps + "으면", st + "다가", u + "면서", st + "자마자", st + "거나", (adj ? n + "데" : drop + "는데")].forEach(function (w) { add(w, "con"); });
        add(st + "고", "go"); add(st + "지", "ji"); add(i, "i"); add(i + "야", "ya"); add(i + "도", "ya"); add(ul, "ul"); add(n, "n"); if (!adj) { add(st + "기", "gi"); add(n, "after"); add(ul, "when"); } add(u + "려고", "ryeo"); add(u + "면", "if"); add(st + "게", "ge");
        if (!adj) add(drop + "는", "n");
      });
    });
    return W;
  }
  var FR_AUX = { go: /^(있|계시|계세|계셨|싶)/, ji: /^(않|못하|못해|못했|못합|마$|마요|마세|말|마십)/, i: /^(보|봤|봐|봅|본|볼|주|줘|줬|준|줄|줍|드리|드려|드렸|드릴|드립|버리|버렸|버려|놓|놨|두|뒀|있|졌|져)/, ya: /^(하|해|했|합|한|할|돼|되|된|됐|됩)/, ul: /^(거|것|겁|수|생각|예정|계획)/, n: /^(것|거|적|편)/, ryeo: /^(하|해|했|합|한)/, gi: /^(전|때문|위해|위한|시작)/, after: /^(후|다음|뒤)/, when: /^(때|때는|때도|때마다)$/, "if": /^(안|돼|되|됩|좋겠)/, ge: /^(되|됐|돼|됩|된)/ };
  var FR_TAIL = /^(거|것|게|겁니다|수|수가|수도|적이|적도|생각|예정|계획|편|안|못|잘|좀|한번|꼭|거[예에야].*|거야|것이.*|것.*|있.*|없.*|같.*|싶.*|않.*|못[하해했합].*|보.*|봤.*|봐.*|봅.*|볼.*|본|주.*|줘.*|줬.*|준|줄|줍.*|드[리려렸릴립].*|버[리렸려].*|하.*|해.*|했.*|합.*|할|한|돼.*|되.*|됐.*|됩.*|된|좋겠.*|마.*|말.*|이에요|입니다|놓.*|놨.*|두.*|뒀.*|졌.*|져.*|계.*)$/;
  /* What the word at k does: its stem, whether its phrase closes the sentence, and which helper follows. null when unknown. */
  function frVerb(real, k) {
    var x = real[k], core = x && ((x.fix && x.fix.right) || x.core) || "", m;
    if (!frWords) frWords = frForms();
    if (!x || / /.test(core)) return null;
    core = core.replace(/^(안|못)(?=.{2,})/, function (a) { return Object.prototype.hasOwnProperty.call(frWords, core) ? a : ""; });
    if (!Object.prototype.hasOwnProperty.call(frWords, core)) {
      /* any other verb + 주다 (찍어 줬어요, 골라 주세요): something is done for a person */
      var hx = real[k + 1];
      if (hx && !x.punct && /[아어와워해여려러라겨켜쳐춰져꿔]$/.test(core) && /^(주|줘|줬|준다|줍|드려|드렸|드립)/.test(hx.core) && (k + 2 === real.length || /[.!?…]/.test(hx.punct || ""))) return { stems: ["-"], fin: true, con: false, pre: false, want: false, ben: true, end: k + 1 };
      return null;
    }
    var list = frWords[core], stop = /[.!?…]/, end = k;
    while (end < real.length - 1 && !stop.test(real[end].punct || "")) end++;
    var out = { stems: [], fin: false, con: false, pre: false, want: false, ben: false, end: end };
    var nx = k < end && !x.punct ? real[k + 1].core : "";
    list.forEach(function (e) {
      var ok = false;
      if (e.k === "fin") { if (k === end) { out.fin = true; ok = true; } }
      else if (e.k === "con") { if (nx && !(e.st + "고" === core && FR_AUX.go.test(nx))) { out.con = true; ok = true; } }
      else if (/^(gi|after|when)$/.test(e.k)) { if (nx && FR_AUX[e.k].test(nx)) { out.pre = true; ok = true; } }
      else if (nx && FR_AUX[e.k].test(nx) && !(e.k === "n" && !/^(적|편)/.test(nx) && !/^같/.test((real[k + 2] || {}).core || ""))) {
        var t = k + 1; while (t <= end && FR_TAIL.test(real[t].core) && !/[다라자냐]고$/.test(real[t].core)) t++;
        if (t > end && end - k <= 4 && /(요|다|까|어|아|야|지|죠|네|래|해|돼|줘|봐|마|자)$/.test(real[end].core) && !/다가$/.test(real[end].core)) {
          out.fin = true; ok = true;
          if (e.k === "go" && /^싶/.test(nx)) out.want = true;
          if (e.k === "i" && /^(주|줘|줬|준|줄|줍|드)/.test(nx)) out.ben = true;
          if (e.k === "ji" && /^싶/.test(nx)) out.want = true;
        }
      }
      if (ok && out.stems.indexOf(e.st) < 0) out.stems.push(e.st);
    });
    return out.stems.length ? out : null;
  }
  var frSets = null;
  function frIn(v, g) {
    if (!frSets) { frSets = {}; Object.keys(FR).forEach(function (x) { var o = frSets[x] = {}; FR[x].split(" ").forEach(function (s) { o[s] = 1; }); }); }
    return v.stems.every(function (s) { return frSets[g][s] === 1; });
  }

  /* ---------- Verbs outside the FR table (2027-01-01, owner: ask, do not correct) ----------
     js/verbs.js says which particles about 3,000 dictionary verbs take. A noun right before such a verb with a particle it
     never takes → a "did you mean this?" question (confidence low). Only on the Check screen (situation.dict). */
  var dictOn = false, dv = null;
  function dictVerb0(w) {
    var T = root.JE && root.JE.VERB_PART; if (!T) return null;
    if (!dv) {
      dv = { code: {}, skip: {} };
      var v = [], a = [];
      Object.keys(T.g).forEach(function (c) { T.g[c].split(" ").forEach(function (s) { dv.code[s] = c; (c.indexOf("a") >= 0 ? a : v).push(s); }); });
      T.skip.split(" ").forEach(function (x) { dv.skip[x] = 1; });
      dv.W = frForms({ v: v.join(" "), adj: a.join(" ") });
    }
    var has = Object.prototype.hasOwnProperty;
    if (!has.call(dv.W, w)) w = w.replace(/^(안|못)(?=..)/, "");
    if (!has.call(dv.W, w) || has.call(dv.skip, w) || /게$/.test(w)) return null;
    var L = dv.W[w], all = "", need = true, fin = false, go = false, ad = true;
    L.forEach(function (x) { var c = dv.code[x.st]; all += c; if (c.indexOf("n") < 0) need = false; if (c.indexOf("a") < 0) ad = false; if (x.k === "fin") fin = true; if (/^(fin|con|go|ji|i|ya|ryeo|if)$/.test(x.k)) go = true; });
    return go && !(ad && !fin) ? { all: all, need: need, turn: L.every(function (x) { return /^(줄어들|늘어나|쌓이|풀리|사라지|변하|바뀌|발전하|증가하|감소하|생기|나타나|일어나|늘|향상되)$|[아어해워와여]지$|커지$/.test(x.st); }) } : null;
  }
  var DICT_TIME = /(시간|분|초|날|일|주|달|월|년|번|때|시|동안|만|밤|아침|점심|저녁|오전|오후|요일|주말|전|후|정도|쯤|개|명|마리|하루|내내|수|바|데|평생|한참|며칠|조금|모두|전부)$/;
  function dictPart(real, setIssue) {
    real.forEach(function (w, i) {
      var sp = w.particle, st, k = i + 1, v, to = null, vow;
      if (!sp || w.fix || w.dropped || w.punct || DICT_TIME.test(st = sp.stem)) return;
      while (real[k] && !real[k].punct && ADVERBS.test(real[k].core)) k++;
      if (!real[k] || real[k].fix || real[k].dropped || (real[k + 1] && real[k + 1].fix && /^(싶|있|않|못)/.test(real[k + 1].core))) return;
      v = dictVerb0(real[k].core); if (!v) return;
      vow = !hasFinal(last(st));
      var person = FR_ANIMATE.test(st) || FR_PRON.test(st), thing = isThing(st) || st === "것", next = real[k + 1] ? real[k + 1].core : "";
      if (/^[을를]$/.test(sp.p) && v.all.indexOf("o") < 0) to = person && v.all.indexOf("g") >= 0 && !/^어울/.test(real[k].core) ? "에게" : person && v.all.indexOf("w") >= 0 ? (vow ? "와" : "과") : !person && v.all.indexOf("e") >= 0 && !v.turn ? "에" : vow ? "가" : "이";
      else if (/^[이가]$/.test(sp.p) && v.need && thing && !/^싶/.test(next) && !(Object.prototype.hasOwnProperty.call(FR_CAN, st) && /^(버스|기차|비행기|택시|지하철|자동차|컴퓨터)$/.test(st))) to = vow ? "를" : "을";
      else if (sp.p === "에" && v.need && thing && !/[egr]/.test(v.all)) to = vow ? "를" : "을";
      if (!to || (/^(저|나|너|제|내|네)$/.test(st) && /^[이가]$/.test(to))) return;
      setIssue(w, [{ t: st }, { t: sp.p, c: "bad" }], st + to, [{ t: st }, { t: to, c: "ok" }], { rule: "dictPart", card: null, conf: "low" });
    });
  }
  /* ---------- A particle that was left out (2027-01-02, owner: a yellow suggestion, never "wrong") ----------
     시험 있기 때문에 → 시험이 있기 때문에. Leaving it out is normal when people speak, so only in writing: the sentence ends in
     -다 / -ㅂ니다, or the noun stands right before -기 때문에. Never with Casual. Only nouns and verbs on these lists. */
  var NP_HAVE = /^(시험|수업|약속|시간|돈|숙제|과제|친구|사람|사람들|가족|동생|언니|오빠|형|누나|음식|자리|기회|취미|꿈|계획|질문|책|식당|카페|나라|문화|차이|차이점|장점|단점|회의|모임|행사|축제|외국인|직업|경험|추억|방법|이유|공원|바다|산|단어|선물|표|컴퓨터|휴대폰|자동차|물건|냉장고|침대|책상)$/;
  var NP_ADJ = { "날씨": /^(좋|나쁘|춥|덥|따뜻하|시원하|흐리)$/, "음식": /^(맛있|맛없|맵|비싸|싸|많)$/, "사람": /^(많|적|친절하)$/, "사람들": /^(많|적|친절하)$/, "숙제": /^(많|어렵|쉽)$/, "시험": /^(어렵|쉽|많)$/, "돈": /^(많|부족하|필요하)$/, "시간": /^(많|부족하|필요하)$/, "친구": /^(많|적|필요하)$/, "값": /^(비싸|싸)$/, "가격": /^(비싸|싸)$/, "발음": /^(어렵|쉽|좋)$/, "문법": /^(어렵|쉽)$/, "건강": /^(좋|나쁘)$/ };
  var NP_OBJ = "먹 마시 읽 배우 입 신 벗 사 빌리 씻 닦 외우 잃어버리 잊어버리 기다리 찾 보 부르 버리 고르 끓이 만들 보내 받 그리 찍 팔 듣 쓰 타 좋아하 싫어하 사랑하 키우 기르".split(" ");
  function noPart(real, setIssue, preset) {
    var has = Object.prototype.hasOwnProperty;
    if (!real.length || /^casual/.test(preset || "")) return;
    var end = real[real.length - 1], lv = speechLevel(end.core), written = lv === "plain" || lv === "formal" && !letsEnding(end.core) && !/시오$/.test(end.core);
    if (/\?/.test(end.punct || "") || real.some(function (x) { return /["'“”‘’「」<>《》:]/.test((x.core || "") + (x.punct || "")); })) return;
    real.forEach(function (w, i) {
      var c = w.core, k = i + 1, v, x, to = null, pv = real[i - 1], after, kind;
      if (!c || w.particle || w.fix || w.dropped || w.punct || !real[k]) return;
      if (/^(안|못|다|많이|자주|잘)$/.test(real[k].core) && !real[k].punct && real[k + 1]) k++;
      x = real[k]; if (x.fix || x.dropped) return;
      after = real[k + 1] && !x.punct ? real[k + 1].core : "";
      if (real.slice(k + 1, k + 3).some(function (z) { return /^(하고|라고|고)$/.test(z.core); }) && /(어|아|요|다|자|해)$/.test(x.core)) return; /* 밥 먹었어 하고 물었다 */
      if (!(written || /기$/.test(x.core) && /^때문/.test(after))) return;
      if (pv && !pv.punct && (/^(한|두|세|네|몇|다섯|여섯|일곱|여덟|아홉|열|[0-9]+)$/.test(pv.core) || (!pv.particle && isThing(pv.core) && isThing(c)) || pv.particle && /^[을를]$/.test(pv.particle.p))) return;
      if (/^(있|없)(다|습니다|었|는데|는|고|어서|으면|으니까|지만|기)/.test(x.core) && NP_HAVE.test(c)) kind = "s";
      else if ((v = verbInfo(x.core)) && v.stems.length) {
        if (has.call(NP_ADJ, c) && v.stems.every(function (s) { return NP_ADJ[c].test(s); })) kind = "s";
        else if (v.n && k === i + 1 && /^(살|볼|쓸)$/.test(x.core)) return;
        else if (v.stems.every(function (s) { return NP_OBJ.indexOf(s) >= 0 && !(has.call(FR_ONLY, s) && !FR_ONLY[s].test(c)); }) &&
          (c === "것" && /^(좋아하|싫어하|배우|보|먹|사)$/.test(v.stems[0]) || isThing(c) && !/^(아침|점심|저녁|일|말|약|길|문|불|방|거|물건)$/.test(c) && !/^(집|이름|번호)$/.test(c))) kind = "o";
        else if (k === i + 1 && v.stems.every(function (s) { return s === "만나"; }) && KIN.test(c)) kind = "o";
        else if (k === i + 1 && FR_PLACE.test(c) && v.stems.every(function (s) { return /^(가|오|다니|도착하)$/.test(s); })) kind = "e";
      }
      if (!kind || kind === "o" && /기(는|를|도|가|에|만|와)?$/.test(x.core) && !/^때문/.test(after)) return; /* 책 읽기, 한글 쓰기 대회 */
      to = kind === "e" ? "에" : hasFinal(last(c)) ? (kind === "s" ? "이" : "을") : (kind === "s" ? "가" : "를");
      setIssue(w, [{ t: c, c: "bad" }], c + to, [{ t: c }, { t: to, c: "ok" }], { rule: "noPart", card: kind === "s" ? "i-ga" : kind === "o" ? "eul-reul" : "e-eseo", conf: "high" });
    });
  }
  function frCheck(real, setIssue) {
    function T(i) { var st = real[i].particle.stem.replace(/^.*(?=(한국어|영어)$)/, ""); return st.length > 2 ? st.replace(/들$/, "") : st; }
    function person(st) { return FR_ANIMATE.test(st) || FR_PRON.test(st); }
    function pick(i, a, b) { return hasFinal(last(real[i].particle.stem)) ? a : b; }
    function put(i, to, rule, conf, card) {
      var w = real[i], st = w.particle.stem;
      if (st === "저" && to === "가") return;
      if (/^(제|내|네)$/.test(st)) st = { "제": "저", "내": "나", "네": "너" }[st];
      setIssue(w, [{ t: w.particle.stem }, { t: w.particle.p, c: "bad" }], st + to, [{ t: st }, { t: to, c: "ok" }], { rule: rule, card: card || null, conf: conf });
    }
    var FILL = /^(어제|오늘|내일|지금|이미|벌써|아직|다시|또|같이|함께|혼자|빨리|천천히|일찍|늦게|안|못|다|정말로|진짜로|별로|매일|자주|항상|보통|가끔|열심히|주말마다|매주|요즘|종종|늘|거의|먼저|아마|꼭|맛있게|재미있게|그냥|바로|직접|처음|한번)$/;
    /* the verb this noun belongs to: over adverbs, and (far) over other phrases such as 도서관에서 / 친구와 */
    function find(i, far) {
      var obj = -1;
      for (var k = i + 1; k < real.length; k++) {
        var x = real[k], b = real[k - 1];
        if (/[.!?…,]/.test(b.punct || "")) return null;
        if (/^때문에?$/.test(x.core)) return null; /* 한국어가 재미있기 때문에 공부해요: 한국어가 belongs to the reason (2026-12-29) */
        if (/^(이|가)$/.test(real[i].particle.p) && /^(마음에|맘에|귀에|눈에)$/.test(x.core)) return null; /* 노래가 마음에 들어요 (들다, not 듣다) (2026-12-29) */
        if (ADVERBS.test(x.core) || FILL.test(x.core)) continue;
        var v = frVerb(real, k);
        if (v) { v.at = k; v.obj = obj; return v; }
        if (far && FR_BARE.test(x.core) && k + 1 < real.length && !x.punct) continue;
        if (far && x.particle) {
          if (/^(을|를)$/.test(x.particle.p)) { if (obj >= 0) return null; obj = k; continue; }
          if (/^(에서|에|에게|한테|와|과|랑|이랑|하고|로|으로|부터|까지)$/.test(x.particle.p)) continue;
        }
        return null;
      }
      return null;
    }
    /* 친구를 전화해서 불렀어요: with a linking form the noun may belong to a later verb, unless that verb has its own object */
    function sure(v) {
      if (v.fin) return true;
      if (!v.con) return false;
      for (var k = v.at + 1; k <= v.end; k++) if (real[k].particle && /^(을|를)$/.test(real[k].particle.p)) return true;
      return false;
    }
    /* place (from 1) of 저는 / 나는 / 제가, and "is somebody already the one who does it?" */
    var self = 0;
    real.forEach(function (x, i) { if (!self && /^(저는|나는|전|난|제가|내가)$/.test(x.core)) self = i + 1; });
    function doer(i, end) { return real.some(function (x, n) { return n !== i && n <= end && (/^(전|난)$/.test(x.core) || /께서는?$/.test(x.core) || x.particle && (/^(은|는)$/.test(x.particle.p) || /^(이|가)$/.test(x.particle.p) && (person(x.particle.stem) || /^(제|내|네)$/.test(x.particle.stem)))); }); }
    function receiver(i, end) { return real.some(function (x, n) { return n !== i && n <= end && /(에게|한테|께)$/.test(x.core); }); }
    function toWho(st) { return /(님|할머니|할아버지)$/.test(st) ? "께" : "에게"; }
    real.forEach(function (w, i) {
      if (w.fix || !w.particle || w.punct) return;
      var p = w.particle.p, st = T(i), prev = i ? real[i - 1].core : "", v, o;
      if (FR_SKIP.test(st) || (real[i + 1] || {}).fix && !(real[i + 1] || {}).fix.right) return;
      var had, isP = person(st), animal = FR_ANIMAL.test(st), thing = Object.prototype.hasOwnProperty.call(FR_THING, st);
      if (p === "이" || p === "가") {
        v = find(i, true);
        if (!v || v.want || isP) return;
        var link = v.pre || v.con && /(고|지만|는데|면서|자마자|다가)$/.test(real[v.at].core) && !/^(나$|보)/.test((real[v.at + 1] || {}).core || "");
        if (!v.fin && !(thing && link)) return;
        /* 도서관이 공부해요 → 도서관에서 */
        if (FR_PLACE.test(st) && !thing && frIn(v, "act") && v.stems.indexOf("쉬") < 0 && !/^(한국|일본|중국|미국|베트남|태국|회사|은행|병원)$/.test(st)) return put(i, "에서", "frPlace", v.obj < 0 && !/^(공부하|놀|자|운동하)$/.test(v.stems[0]) ? "low" : "high", "e-eseo");
        if (v.obj >= 0 || animal) return;
        /* 책이 읽었어요 → 책을 */
        if (thing && frIn(v, "obj") && !(v.pre && real[v.at].core === "끈")) {
          if (v.stems.some(function (s) { return (FR_CAN[st] && FR_CAN[st].test(s) && !(FR_ONLY[s] && FR_ONLY[s].test(st))) || (FR_ONLY[s] && !FR_ONLY[s].test(st)) || (/^(하|못하|잘하)$/.test(s) && !FR_DO.test(st) && s === "하"); })) return;
          return put(i, pick(i, "을", "를"), "frObj", v.fin ? "high" : "low", "eul-reul");
        }
        /* 저는 돈가스덮밥이 먹었어요 → 을 (low): the doer is already 저는 */
        if (!thing && self && self < i + 1 && st.length > 1 && v.fin && /^(먹|마시|읽|배우|공부하|입|만들)$/.test(v.stems.length === 1 ? v.stems[0] : "")) return put(i, pick(i, "을", "를"), "frObj", "low", "eul-reul");
        return;
      }
      /* 때문을 / 먹기 전을 / 먹은 후에서 → 에 */
      if (st === "때문" && p === "을" || (p === "을" || p === "를" || p === "에서") && (/^전$/.test(st) && /기$/.test(prev) || /^(후|다음|뒤)$/.test(st) && /[가-힣]/.test(last(prev)) && isH(last(prev)) && parts(last(prev)).jong === JONG_N && prev.length > 1)) return put(i, "에", "frWhen", "high");
      /* 친구에게 함께 → 친구와 함께 */
      if (isP && /^(을|를|에게|한테|에)$/.test(p) && (real[i + 1] || {}).core === "함께" && !/(데려|데리|모시|모셔|초대|부르|불러)/.test(real.slice(i + 2).map(function (x) { return x.core; }).join(" "))) return put(i, pick(i, "과", "와"), "frWith", "high", "hago-rang");
      /* 날씨를 추우니까 → 날씨가, 날씨에 추워요 */
      if (/^(을|를|에)$/.test(p) && /^(날씨|기분)$/.test(st)) { v = find(i, false); if (v && frIn(v, "adj")) return put(i, pick(i, "이", "가"), "frSubj", "high", "i-ga"); }
      if (p === "을" || p === "를") {
        v = find(i, false);
        if (v && sure(v)) {
          /* 병원을 친구를 …: the verb's own object is already there */
          if (v.fin && frIn(v, "adj") && !FR_LONG.test(st) && !v.ben) {
            if (isP) return v.stems[0] === "크" ? undefined : put(i, pick(i, "이", "가"), "frSubj", "low", "i-ga");
            return put(i, pick(i, "이", "가"), "frSubj", /^(좋|싫)/.test(v.stems[0]) ? "low" : "high", "i-ga");
          }
          if (/^맛$/.test(st) && /^(보이)$/.test(v.stems[0] || "")) return;
          if (v.fin && frIn(v, "self") && !FR_LONG.test(st) && !v.ben && !(/^(보이|들리)$/.test(v.stems[0]) && (FR_PLACE.test(st) || /(모습|눈물|관심|반응|태도|모범|얼굴|표정|차이|변화|경향|특징|성장|증가|감소|시선)$/.test(st)))) return put(i, pick(i, "이", "가"), "frSubj", isP || /^(보이|들리)$/.test(v.stems[0]) ? "low" : "high", "i-ga");
          if (frIn(v, "not") && v.fin) return put(i, pick(i, "이", "가"), "frSubj", "high", "i-ga");
          if (isP && frIn(v, "along")) return put(i, pick(i, "과", "와"), "frWith", "high", "hago-rang");
          if (isP && frIn(v, "to") && !v.stems.some(function (s) { return s === "전하"; })) return put(i, toWho(st), "frTo", "high");
          if (frIn(v, "at") && !FR_LONG.test(st) && !/^(앉|눕)$/.test(v.stems[0])) return isP ? undefined : put(i, "에", "frAt", "high");
          if (/^(앉|눕)$/.test(v.stems[0]) && /(의자|침대|소파|바닥|자리|벤치|방석)$/.test(st)) return put(i, "에", "frAt", "high");
          if (frIn(v, "atLow") && !isP && !FR_LONG.test(st)) return put(i, "에", "frAt", "low");
          if (frIn(v, "late") && /(수업|학교|회사|약속|회의|기차|비행기|버스|영화|공연|시험)$/.test(st)) return put(i, "에", "frAt", "high");
          if (frIn(v, "live") && (FR_PLACE.test(st) || /(시|구|동|도|국|아파트|원룸)$/.test(st)) && !/^(시|구|동|도)$/.test(st)) return put(i, "에", "frAt", "high");
          if (FR_VEHICLE.test(st) && frIn(v, "go") && v.fin) return put(i, st === "지하철" || !hasFinal(last(st)) || parts(last(st)).jong === JONG_L ? "로" : "으로", "frBy", "high", "euro");
          if (FR_PLACE.test(st) && frIn(v, "act") && v.fin && !(/^(쉬|사|보|기다리|읽|먹|마시|빌리|만나)$/.test(v.stems[0]))) return put(i, "에서", "frPlace", "high", "e-eseo");
        }
        /* 친구를 선물을 줬어요 → 친구에게 ; 월요일을 친구를 만나요 → 월요일에 */
        v = find(i, true);
        if (v && v.obj === i + 1 || v && v.obj > i) {
          had = doer(i, v.end);
          if (isP && (frIn(v, "give") || v.ben)) return receiver(i, v.end) ? (had ? undefined : put(i, pick(i, "이", "가"), "frSubj", "high", "i-ga")) : put(i, toWho(st), "frTo", had ? "high" : "low");
          if (isP && /^(전화|질문|말|이야기|인사|부탁|고백|사과|연락)$/.test(real[v.obj].particle.stem) && /^(하|걸)$/.test(v.stems[0]) && had) return put(i, toWho(st), "frTo", "high");
          if (isP && /^(약속|결혼|데이트|싸움|대화)$/.test(real[v.obj].particle.stem) && v.stems[0] === "하") return put(i, pick(i, "과", "와"), "frWith", "high", "hago-rang");
          if (isP && v.fin && frIn(v, "from") && !v.want && had && !/^예$/.test(real[v.obj].particle.stem)) return put(i, "에게서", "frFrom", "low");
          if ((isP || animal) && v.fin && frIn(v, "doer") && !had) return put(i, pick(i, "이", "가"), "frSubj", "high", "i-ga");
          if (isP && v.fin && had && /^(하|보|먹|마시)$/.test(v.stems[0])) return put(i, pick(i, "과", "와"), "frWith", "low", "hago-rang");
          if (FR_WHEN.test(st) && v.fin) return put(i, "에", "frWhen", "high");
          if (FR_PLACE.test(st) && frIn(v, "act") && v.fin) return put(i, "에서", "frPlace", "high", "e-eseo");
        }
        /* 고양이를 소파에서 자고 있어요 → 고양이가 */
        if (v && v.fin && v.obj < 0 && !v.ben && (isP || animal) && frIn(v, "self1") && !doer(i, v.end)) return put(i, pick(i, "이", "가"), "frSubj", "high", "i-ga");
        if (v && v.obj < 0 && /^(아침|저녁|새벽)$/.test(st) && v.stems[0] === "일어나") return put(i, "에", "frWhen", "high");
        if (v && v.fin && v.obj < 0 && FR_WHEN.test(st) && (frIn(v, "go") || frIn(v, "along") || frIn(v, "at") || v.stems[0] === "공부하" || v.stems[0] === "일하" || v.stems[0] === "쉬" && !/주말$/.test(st))) return put(i, "에", "frWhen", "high");
        return;
      }
      if (p === "에게" || p === "한테") {
        v = find(i, false);
        /* 어제 친구에게 만났는데 …: unless a later verb is the one that takes 에게 (친구에게 만나서 선물을 줬어요) */
        var later = v && v.con && real.slice(v.at + 1).some(function (x, n) { var y = frVerb(real, v.at + 1 + n); return y && (y.ben || !frIn(y, "meet")) && (y.ben || frIn(y, "to") || frIn(y, "give") || frIn(y, "from")) || /고$/.test(x.core); });
        if (v && (v.fin || v.con && !later) && !v.ben && isP) {
          if (frIn(v, "along") && !frIn(v, "to") && !/^(이야기하|얘기하|수다떨)$/.test(v.stems[0])) return put(i, pick(i, "과", "와"), "frWith", "high", "hago-rang");
          if (frIn(v, "meet")) return put(i, pick(i, "을", "를"), "frMeet", "high", "eul-reul");
        }
        /* 학교에게 가요 → 학교에 */
        if (v && !isP && FR_PLACE.test(st) && (frIn(v, "go") || frIn(v, "at") || v.stems[0] === "전화하")) return put(i, "에", "frAt", "high");
        if (thing && v && frIn(v, "obj") && !animal) return put(i, pick(i, "을", "를"), "frObj", "high", "eul-reul");
        v = find(i, true);
        if (v && /^(꽃|나무|식물|화분|잔디)$/.test(st) && v.obj >= 0 && v.stems[0] === "주") return put(i, "에", "frAt", "low");
        return;
      }
      if (p === "에") {
        if (thing && !isP) {
          v = find(i, false);
          if (v && (v.fin || v.con || v.pre) && !v.want && !(i && real[i - 1].particle && /^[을를]$/.test(real[i - 1].particle.p)) && FR_PAIR.some(function (q) { return q[0].test(st) && v.stems.every(function (s) { return q[1].test(s); }); })) return put(i, pick(i, "을", "를"), "frObj", "high", "eul-reul");
          return;
        }
        /* 학교에 한국어를 가르쳐요 → 학교에서 */
        if (!isP && (FR_PLACE.test(st) || /^(여기|거기|저기|어디|곳)$/.test(st))) {
          v = find(i, true);
          if (v && v.fin && frIn(v, "act") && !v.ben && !/^(보|읽|사)$/.test(v.stems[0])) return put(i, "에서", "frPlace", "high", "e-eseo");
          return;
        }
        if (!isP || /^(대해|대한|따라|따르|의해|의한|비해|관해|관한|불과|속하|비하|맞는|맞게)/.test((real[i + 1] || {}).core || "")) return;
        v = find(i, true);
        if (!v) return;
        if (frIn(v, "along") && v.obj < 0) return put(i, pick(i, "과", "와"), "frWith", "high", "hago-rang");
        had = doer(i, v.end);
        if (receiver(i, v.end)) return had ? undefined : put(i, pick(i, "이", "가"), "frSubj", "low", "i-ga");
        if (frIn(v, "go")) return had && !/셨/.test(real[v.at].core) ? put(i, toWho(st), "frTo", "high") : undefined;
        if (frIn(v, "to") || frIn(v, "give") || v.ben || frIn(v, "from")) return put(i, toWho(st), "frTo", had || frIn(v, "to") ? "high" : "low");
        return;
      }
      if (p === "에서") {
        if (isP) { v = find(i, true); if (v && frIn(v, "from")) return put(i, "에게서", "frFrom", "high"); return; }
        if ((FR_WHEN.test(st) || /^(아침|저녁|주|밤|달)$/.test(st)) && !real.some(function (x) { return x.particle && x.particle.p === "까지"; })) {
          v = find(i, true);
          if (v && v.fin && !/^(가|오|시작되)$/.test(v.stems[0])) return put(i, "에", "frWhen", "high");
        }
      }
    });
  }

  /* Rules the teacher approved in the sheet (2026-12-22): { wrong, right, next } — one whole word, and when next is set
     only before a word that starts with it. They run after the built-in spelling rules. Bad entries are ignored. */
  var learned = {};
  function setLearned(list) {
    var n = 0; learned = {};
    (Array.isArray(list) ? list : []).slice(0, 2000).forEach(function (r) {
      var w = r && String(r.wrong || ""), t = r && String(r.right || ""), x = r && String(r.next || "");
      if (!r || !/^[가-힣]{2,20}$/.test(w) || !/^[가-힣]{1,20}$/.test(t) || w === t || (x && !/^[가-힣]{1,20}$/.test(x))) return;
      (learned["$" + w] = learned["$" + w] || []).push({ right: t, next: x }); n++;
    });
    return n;
  }
  function learnedFix(core, next) {
    var list = learned["$" + core];
    if (!list) return null;
    var hit = list.filter(function (r) { return r.next && String(next || "").indexOf(r.next) === 0; })[0] || list.filter(function (r) { return !r.next; })[0];
    return hit ? { word: hit.right, conf: "high", rule: "learned" } : null;
  }

  /* ---------- One-letter slips in common words (2026-12-29, owner's own test: 강아쥐가 넘무 귀여버요) ----------
     For everyday words every likely one-letter slip is worked out once: ㅐ/ㅔ, ㅓ/ㅗ, ㅡ/ㅜ, ㄱ/ㄲ/ㅋ, 받침 ㄴ/ㅇ/ㅁ … { wrong: right }.
     TYPO_SKIP = slips that are (or start) a real word or a name. Checked against dict/ (2026-12-29): after adding words here,
     run the list through the dictionary again and put the real words into TYPO_SKIP. */
  var TYPO_WORDS = ("강아지 고양이 친구 학교 학생 선생님 사람 가족 부모님 어머니 아버지 할머니 할아버지 언니 오빠 누나 동생 남자 여자 아이 아기 남편 아내 이름 나이 생일 선물 편지 사진 그림 노래 음악 영화 드라마 텔레비전 컴퓨터 핸드폰 휴대폰 전화 전화번호 인터넷 이메일 신문 잡지 공부 숙제 시험 문제 질문 대답 " +
    "수업 교실 도서관 책상 의자 연필 지우개 가방 공책 사전 한국 한국어 한국말 한국인 한글 일본 일본어 중국 중국어 미국 영어 외국인 외국어 외국 나라 도시 서울 부산 고향 회사 은행 병원 약국 시장 백화점 식당 커피숍 화장실 우체국 공항 공원 극장 가게 편의점 호텔 교회 아침 점심 저녁 오전 오후 오늘 " +
    "내일 어제 모레 주말 평일 지금 요즘 나중 처음 마지막 시간 시작 방학 휴가 여행 비행기 지하철 버스 택시 기차 자동차 자전거 정류장 월요일 화요일 수요일 목요일 금요일 토요일 일요일 음식 김치 불고기 비빔밥 떡볶이 라면 냉면 삼겹살 치킨 김밥 과일 사과 바나나 포도 수박 딸기 야채 채소 고기 생선 " +
    "계란 우유 커피 녹차 맥주 소주 주스 케이크 초콜릿 아이스크림 과자 설탕 소금 숟가락 젓가락 냉장고 요리 날씨 바람 구름 하늘 여름 가을 겨울 바다 나무 동물 머리 얼굴 다리 허리 무릎 어깨 손가락 감기 건강 약속 계획 생각 마음 기분 사랑 결혼 행복 걱정 스트레스 문화 역사 경제 사회 정치 교육 환경 " +
    "직업 회의 월급 의사 간호사 경찰관 가수 배우 운동 축구 야구 농구 수영 등산 산책 취미 낮잠 쇼핑 청소 빨래 설거지 이야기 이유 방법 때문 경험 연습 준비 노력 도움 부탁 추억 인생 세계 세상 물건 가격 옷장 바지 치마 신발 모자 안경 우산 시계 지갑 열쇠 침대 거실 부엌 아파트 너무 정말 진짜 아주 " +
    "매우 많이 조금 빨리 천천히 자주 가끔 항상 보통 갑자기 다시 먼저 같이 함께 혼자 아마 아직 벌써 이미 계속 특히 제일 가장 모두 열심히 일찍 조용히 깨끗이 그리고 그래서 그러면 그런데 그렇지만 하지만 그러나 왜냐하면 만약 어떻게 얼마나 언제 어디 누구 무엇 무슨 어느 어떤 여기 거기 저기 이렇게 " +
    "그렇게 그냥 별로 전혀 드디어 오랫동안 오랜만 옛날 옆집").split(" ");
  var TYPO_SKIP = {}; ("퍼스 가근 가금 가꿈 가소 가스 가실 가아지 가잔 가잠 가적 가정 가죽 가창 가케 각격 간강 간기 간헐 간호서 감아지 감키 갑방 갓수 갓이 강격 강기 강방 강수 강을 강장 강족 거래서 거리고 거수 거시 거울 거장 거키 건가 검강 검기 겉이 겨기 겨실 겨올 겨우 격정 견강 견제 결호 겸제 경울 경재 경찰과 경체 " +
    "경함 경허 경헌 계라 계랑 계석 계소 계숙 고귀 고름 고부 고얀이 고원 고육 고일 고자 고키 고형 고회 곡기 곤부 곰부 공기 공보 공양이 공언 공채 공하 공한 공함 공향 과이 과저 과차 광일 광자 교기 교시 교양이 교우 교유 교해 교향 교호 구기 구럼 구르 구른 구릉 구리고 국장 궁부 귀차 그기 그냐 " +
    "그라나 그라면 그라서 그란데 그래사 그래셔 그래소 그래써 그러게 그러데 그러며 그러지만 그런대 그렇지마 그려나 그르나 그르면 그른데 그름 그리 그리거 그린 그실 근요일 글러나 기리고 기림 기본 기부 기붕 기자 기처 기치 긴치 김지 까장 꼬기 나러 나모 나므 나씨 나위 나일 나자 나주 나준 나줌 나충 난자 " +
    "날라 낭무 낭이 낭자 낮자 낮장 낮점 낮참 내면 내이 냉일 너라 너래 너이 넘자 네일 노나 노라 노략 노려 노무 녹자 논구 놀래 농고 농력 누고 누래 눅구 느나 다씨 달기 달리 당리 당시 대다 대문 더디어 더움 도생 도씨 도우 도운 도웅 동무 동상 동서관 동시 두시 든산 등사 등삼 등상 등선 디디어 따기 " +
    "따리 따시 떨기 똥물 라며 라명 마리 마약 마우 마으 마은 마임 막주 만야 만이 맘약 매유 매주 머자 머저 멀리 모교일 모도 모듀 모드 모래 모리 모슨 모차 모투 몰건 묘자 무건 무두 무레 무선 무순 무스 무승 무신 무었 무자 무제 무화 문재 문체 문하 문호 물간 물거 물검 물견 물곤 물근 미곡 미구 " +
    "바라 바란 바랑 바스 바우 바치 바타 반법 발람 발래 발리 밤법 방람 방지 방하 배오 배유 버서 버시 벌로 벌서 벼로 별러 병일 보도 보스 보토 보톤 보퉁 부닥 부사 부상 부선 부타 부통 불공기 불교기 불구기 붕산 빠리 빠지 빨라 사가 사고 사렁 사울 사잔 사저 사점 사정 사존 사지 사짐 사책 사천 사친 " +
    "사해 사호 삭과 산물 산잭 산착 산채 살람 살랑 삼책 상각 상과 상랑 상선 상일 상전 상진 상책 상회 새선 새일 샘일 생가 생산 생서 생성 생손 생이 서금 서랑 서우 서율 서전 서주 서진 서회 선책 성물 성울 세게 세사 세산 세삼 세성 세쌍 섹계 소검 소근 소김 소박 소업 소영 소요일 소울 소조 소즈 " +
    "소추 속금 송금 송주 쇼피 수금 수바 수밖 수압 수양 수어 수여 수연 수염 수엽 수요이 수용일 수유일 수제 수주 숭영 시가 시감 시강 시건 시게 시문 시발 시잔 시잠 시적 시정 시착 시창 식간 식계 식다 식단 식탕 신팔 심문 심발 싸전 싸진 아경 아구 아귀 아끼 아나 아네 아느 아디 아머 아제 아조 아즈 " +
    "아지 아짐 아쭈 아추 아치 아친 아키 악기 안겨 안견 안내 안니 암마 앙기 앙마 앙이 애국 애국인 야고 야규 야그 야기 야속 야자 야재 야차 야쿠 야행 약사 약석 약소 약숙 양구 양어 양화 어까 어떠 어떰 어름 어마 어마나 어이 어자 어전 어체 어티 어행 어후 언체 언행 얼구 엄니 여구 여귀 여느 여른 " +
    "여림 여사 여아 여어 여제 여차 여키 여항 여해 여화 역기 역서 연섭 연스 연어 연제 연피 연화 열소 염어 염화 영기 영아 영오 영으 영자 영필 영하 영행 영호 오디 오리 오바 오산 오유 오잔 오저 오점 오정 오제 오존 오천 오파 오호 온니 온동 왜국 왜국어 왜국인 외구 외구인 외국으 외국이 외국임 요전 " +
    "요점 요즈 요쯤 용리 우동 우사 우삼 우상 우선 우요 우우 우전 우후 운도 운행 웃장 웅동 위미 유리 유산 유유 윤동 으깨 으악 으유 으자 은식 은제 음시 음억 음행 의서 의저 의차 이러게 이럼 이룸 이르 이른 이림 이본 이사 이생 이양기 이요 이우 이자 이찍 인상 인새 인샘 일번 일보 일본으 일봄 일봉 " +
    "일분 일용일 일직 일폰 임생 임식 자기 자조 자지 잠심 잡치 장말 장주 장치 재소 재일 저금 저말 저심 저음 저주 저치 저화 적기 전말 전심 전치 전하 전호 점말 점치 점화 접지 정기 정루장 정소 정심 정지 정취 정화 제이 조검 조그 조근 조긍 조기 조김 조스 존비 종국 종류장 종말 종용히 종치 주국 " +
    "주금 주마 주비 주서 주수 주시 주억 죽구 중곡 중곡어 중구 중구거 중국으 중극 중말 중비 중스 증류장 지가 지검 지겁 지근 지김 지마 지문 지업 지우가 지킨 진구 진자 진차 짐대 짜주 째소 쪼금 찌마 찜대 차소 차음 차주 착상 창소 채상 채서 채수 책사 책산 책삼 책성 처기 처소 천소 천화 첨소 첨심 " +
    "청말 청서 청수 청음 청치 체미 체일 초금 초억 초음 촉구 총소 추구 추말 추스 추악 추어 추역 취킨 층소 치갑 치구 치긴 치대 치미 치킴 친고 친대 침구 침마 칭킨 카피 커비 코기 코피 크림 타리 타시 태문 태시 토시 파다 파람 파지 팔래 팔리 퍼도 펴지 편일 편치 폄일 평원 평이 평지 포두 포토 표도 " +
    "푸도 풀고기 하교 하께 하느 하닐 하리 하상 하지마 하치만 학규 학새 한걸 한경 한곡 한구 한국마 한국으 한국이 한국임 한그 한길 한상 함상 항복 항사 항산 항삼 항성 해복 해사 해의 행보 허지만 헐리 호리 호사 호의 호자 혼차 홍자 화경 환견 환겸 황경 회서 회이 횡사 효가 후가 훈자 휴거 흉가 흐리").split(" ").forEach(function (w) { TYPO_SKIP[w] = 1; });
  var TYPO_HADA = /^(전화|공부|숙제|시험|질문|대답|수업|한국말|시작|여행|요리|건강|약속|계획|생각|사랑|결혼|행복|걱정|교육|회의|운동|축구|야구|농구|수영|등산|산책|쇼핑|청소|빨래|설거지|이야기|경험|연습|준비|노력|부탁|추억)$/;
  /* what may follow such a word: particles, 이다 */
  var TYPO_END = "(?:이|가|은|는|을|를|의|에|에서|에서는|에서도|에게|에게서|에는|에도|한테|한테서|께|께서|께서는|와|과|랑|이랑|하고|도|만|만큼|까지|부터|으로|로|보다|처럼|마다|밖에|이나|나|들|들이|들은|들을|들도|들과|들에게|들이랑|들하고|이에요|예요|이예요|입니다|입니까|이야|야|이었어요|였어요|이고|이지만|인데|인데요|요)?";
  var TV = { 1: [5, 0], 5: [1], 4: [8, 18, 0, 6], 8: [4, 12, 13], 18: [13, 4, 20], 13: [18, 8, 17], 11: [10, 15, 1, 8], 10: [11, 15], 15: [11, 10, 5], 16: [20, 5], 19: [20, 18], 20: [16], 6: [4, 2], 2: [6, 0], 12: [8, 17], 17: [13, 12], 9: [8, 0], 14: [4, 8], 0: [4], 7: [5], 3: [1] };
  var TC = { 0: [1, 15], 1: [0, 15], 15: [0, 1], 3: [4, 16], 4: [3, 16], 16: [3, 4], 7: [8, 17], 8: [7, 17], 17: [7, 8], 9: [10], 10: [9], 12: [13, 14], 13: [12, 14], 14: [12, 13] };
  var TF = { 4: [21, 16, 0], 21: [4, 16, 0], 16: [4, 21, 0], 8: [0], 1: [24, 2, 0], 2: [1], 17: [26, 0], 26: [17], 19: [7, 22, 20], 25: [19, 7], 6: [4], 20: [19], 22: [19, 7], 27: [0] };
  var T_COPY = { 0: 1, 2: 4, 5: 8, 6: 16, 7: 17, 9: 19 }, T_LINK = { 1: 0, 4: 2, 8: 5, 16: 6, 17: 7, 19: 9 };
  var typoTable = null, TYPO_RE = null;
  function buildTypos() {
    var T = {};
    function J(a, b, c) { return String.fromCharCode(0xAC00 + a * 588 + b * 28 + c); }
    TYPO_WORDS.forEach(function (w) {
      var seen = {};
      function add(v) { if (v === w || seen[v]) return; seen[v] = 1; T[v] = T[v] !== undefined && T[v] !== w ? "" : w; }
      for (var i = 0; i < w.length; i++) {
        var p = parts(w[i]), n = w[i + 1] ? parts(w[i + 1]) : null, a = w.slice(0, i), z = w.slice(i + 1);
        (TV[p.jung] || []).forEach(function (v) { add(a + J(p.cho, v, p.jong) + z); });
        (TC[p.cho] || []).forEach(function (v) { add(a + J(v, p.jung, p.jong) + z); });
        (TF[p.jong] || []).forEach(function (v) { add(a + J(p.cho, p.jung, v) + z); });
        if (!p.jong && n && T_COPY[n.cho]) add(a + J(p.cho, p.jung, T_COPY[n.cho]) + z);                         /* 너무 → 넘무 */
        if (!p.jong && n) add(a + J(p.cho, p.jung, 21) + z);
        if (n && n.cho === 11 && T_LINK[p.jong] !== undefined && !n.jong) add(a + J(p.cho, p.jung, 0) + J(T_LINK[p.jong], n.jung, 0) + w.slice(i + 2)); /* written as heard */
      }
    });
    TYPO_WORDS.forEach(function (w) { delete T[w]; });
    Object.keys(T).forEach(function (k) { if (!T[k] || TYPO_SKIP.hasOwnProperty(k)) delete T[k]; });
    return T;
  }
  /* Slips in common verbs, adjectives and set phrases. Third item "low" = the word also exists. */
  var B_BASE = "귀여|어려|추|더|무거|가벼|어두|가까|매|즐거|고마|쉬|무서|시끄러|부드러|아름다|뜨거|더러|싱거|반가|외로|부러|아쉬|두꺼";
  var TYPO_RX = [
    /* 2027-01-02: still missed in the old tests (teacher's answers) */
    [/맞췃/, "맞췄"], [/^알랐/, "알았"], [/^만금$/, "만큼"], [/^언제든지도$/, "언제든지"], [/^몰란다$/, "모른다"], [/^([가-힣]+)치먼$/, "$1치면"], [/^(치|해)먼$/, function (x) { return x === "치먼" ? "치면" : "하면"; }],
    [/열쇄/, "열쇠"], [/^보니가$/, "보니까"], [/^들드면$/, "들으면"], [/^([가-힣]*하)는대$/, "$1는데"], [/^종좋아/, "좋아"], [/^못핬/, "못했"], [/스[드트]레스트?(?=를|가|는|도|받|$)/, "스트레스"], [/쇼핑센테(?=에|는|가|를|로|$)/, "쇼핑센터"],
    [/프로책트/, "프로젝트"], [/^(밴드민턴|배드민톤|배트민턴|밴드민톤)/, "배드민턴"], [/^초래해한다$/, "초래한다"], [/^(공부|영화|친구|한국어|노래|숙제)[르럴]$/, "$1를"], [/휴개실/, "휴게실"], [/^이야했/, "이야기했"], [/^또같/, "똑같"],
    [/^(화사|훠사|훼사)(에서|에|를|는|도)$/, "회사$2"], [/^청리하/, "정리하"], [/^공금하/, "궁금하"], [/^공금해/, "궁금해"], [/^제는$/, "저는"], [/^버리었/, "버렸"], [/^걸었서$/, "걸어서"], [/^물어바/, "물어봐"],
    [/왔습니다까$/, "왔습니까"], [/^이거슨$/, "이것은"], [/^그래소$/, "그래서"], [/^(아므튼|암무튼)$/, "아무튼"], [/^암툰$/, "암튼"], [/뵈요$/, "봬요"], [/^칙구/, "친구"], [/^뭐든디$/, "뭐든지"], [/^도라마/, "드라마"], [/^글쎄여$/, "글쎄요"],
    [/^사과럴$/, "사과를"], [/^커필을$/, "커피를"], [/^같으$/, "같은"], [/^것고$/, "것과"], [/^별러$/, "별로"], [/^죽어더$/, "죽어도"],
    [/^힘들는데(도|요)?$/, "힘든데$1"],
    /* wrong short forms: one particle too many, or a letter off (2027-01-01) */
    [/^뭘[를을]$/, "뭘"], [/^난[은는]$/, "나는"], [/^넌[은는]$/, "너는"], [/^전는$/, "저는"], [/^([여거저])긴[은는]$/, "$1기는"], [/^([이그저])건[은는]$/, "$1건"], [/^([이그저])걸[을를]$/, "$1걸"],
    [/^(.+)에선[은는]$/, "$1에서는"], [/^([이그])개$/, "$1게"], [/^모(해요?|했어요?|하세요)$/, "뭐 $1"], [/^(내|제|네|우리|누구|친구|엄마|아빠|언니|오빠|누나|형|동생|선생님)꺼(예요|야|입니다)?$/, "$1 거$2"], [/^(내|제|네|우리|누구|친구|엄마|아빠|언니|오빠|누나|형|동생|선생님)꺼에요$/, "$1 거예요"],
    [/^무얼[를을]$/, "무얼"], [/^(언제|어디|뭐|누구)던(지)?$/, "$1든$2"], [/^머든(지)?$/, "뭐든$1"], [/^모든지$/, "뭐든지"],
    [/^니꺼(예요|야|입니다)?$/, "네 거$1"], [/^니꺼에요$/, "네 거예요"], [/^(내|제|네)께$/, "$1 게"], [/^[모머]라고(요?)$/, "뭐라고$1"], [/^(왜냐|그러|하|가|오|있으|없으|먹으|아니|좋으)믄$/, "$1면"],
    [/^칭[굴군](?=(랑|한테|한텐|하고|에게|들)$)/, "친구"], [/^맘애$/, "맘에"], [/^(주말|평일|아침|저녁|밤|나중|집|학교|회사|여름|겨울|봄|가을|한국)앤$/, "$1엔"], [/^(집|학교|회사|교실|한국|방)애선$/, "$1에선"],
    /* 2027-01-01, sentences in the Checks tab: 돼지가튼 사람 → 돼지 같은 */
    [/^(.+)가튼$/, "$1 같은"], [/^(초등|중|고등|대)?핵교(?=(가|는|를|에|에서|에서는|에는|도|로|랑|와|까지|부터|생.*)?$)/, "$1학교"], [/^공붜(?=(가|를|는|도|만|와|에|[하해했한할합].*)?$)/, "공부"], [/^요춍(?=(을|이|은|서.*|[하해했한할합드].*)?$)/, "요청"],
    /* 2027-01-01, 620 learner sentences */
    [/^외험/, "위험"], [/^새로을$/, "새로운"], [/^게으을$/, "게으름을"], [/^익속/, "익숙"], [/^아프로$/, "앞으로"], [/^[경겅]혐/, "경험"], [/^몇칠/, "며칠"], [/^그래고$/, "그리고"], [/^외러움/, "외로움"], [/^(.*(?:자|들|님))한데$/, "$1한테"],
    [/^사책(?=[하해했할한합])/, "산책"], [/^계[힉흭]/, "계획"], [/^옴악/, "음악"], [/^어러움/, "어려움"], [/^일아나/, "일어나"], [/^(준분|중분)(?=[하해했한할합히])/, "충분"], [/^충둥/, "충동"], [/^접척/, "접촉"],
    [/^추워저/, "추워져"], [/^좋아저/, "좋아져"], [/^가르처/, "가르쳐"], [/^만드렀/, "만들었"], [/^처다보/, "쳐다보"], [/^핼스/, "헬스"], [/^촐업/, "졸업"], [/^줄발(?=[하해했한할합])/, "출발"], [/^잠간(만)?$/, "잠깐$1"],
    [/^사우지$/, "싸우지"], [/^매날$/, "맨날"], [/^언라인/, "온라인"], [/^대뷔/, "데뷔"], [/^룸메이티/, "룸메이트"], [/^네일부터$/, "내일부터"],
    /* 2027-01-01, 464 learner sentences */
    [/^매을$/, "매일"], [/^(종아|총아|줗아|촣아|조아|좋아)합고$/, "좋아하고"], [/^(종아|총아|줗아|촣아|조아|좋아)하먼$/, "좋아하면"], [/^(.*하)먼$/, "$1면"], [/^사망료/, "사망률"], [/^아이다라고$/, "아니라고"],
    [/^(.*(?:님|어머니|아버지|할머니))게(?=(서|서는|서도|는|도)?$)/, "$1께"], [/^친고(?=(들.*|가|를|와|는|랑|하고|에게|한테)?$)/, "친구"], [/^진구들/, "친구들"], [/^친구틀/, "친구들"], [/^학국/, "한국"],
    [/^생할(?=(이|을|에|은|도|비.*|에서|의)?$)/, "생활"], [/^밎$/, "및"], [/^몆/, "몇"], [/^스마티폰/, "스마트폰"], [/^경체(?=(가|를|에|는|적.*|와|도|의)?$)/, "경제"], [/^가메라/, "카메라"], [/^할동/, "활동"], [/^키숙사/, "기숙사"],
    [/^볼편/, "불편"], [/^높인말/, "높임말"], [/^선렁탕/, "설렁탕"], [/^떄/, "때"], [/^(기준|발전|문화)애$/, "$1에"], [/^(저|나|누구|친구|엄마|동생)한데$/, "$1한테"], [/^(.+싶)숩/, "$1습"], [/^싶숩/, "싶습"],
    [/^됩습니다$/, "됩니다"], [/^(.+)쳐럼$/, "$1처럼"], [/^볼치병/, "불치병"], [/^위료/, "의료"], [/^또같이$/, "똑같이"], [/^위크숍/, "워크숍"], [/^자원봉상/, "자원봉사"], [/^저원봉사/, "자원봉사"],
    [/^위하서$/, "위해서"], [/^하요$/, "해요"], [/^같[애에](?=(요|서)?$)/, "같아"], [/^많이(가|를|을)$/, "많이"], [/^([가-힣]+게)히$/, "$1"], /* 2026-12-29, second wrong-sentence test */
    [/^안녕하세오$/, "안녕하세요"], [/^삿(?=(어|다|습|는데|지만))/, "샀"], [/^추카(?=(드|를|합|하|해|했|$))/, "축하"], [/^오랜만이예요$/, "오랜만이에요"], [/^(김치|된장|부대|순두부|동태|갈비|고추장)찌게/, "$1찌개"], [/^찌게(?=(를|가|는|도|랑|와|에|$))/, "찌개"], /* 2026-12-29 wrong-sentence test */
    [/^피료(?=[하한해했할합])/, "필요"], [/^(.*)못헤(?=요$|서$|도$)/, "$1못해"], [/^살어(?=(요|서|도)$)/, "살아"], [/^살었/, "살았"],
    [/^불진철(?=[하한해했함히])/, "불친절"], [/^종시(?=[하한해했합함할])/, "중시"], [/^학슴/, "학습"], [/^호홀하는$/, "소홀히 하는"], [/^호홀(?=[한했히])/, "소홀"], [/^아나라$/, "아니라"], /* 2026-12-29, learner sentences 3 */
    [/^사겼/, "사귀었"], [/^사겨(?=(요|서|도)?$)/, "사귀어"], [/^고냥$/, "그냥"], [/^자심감/, "자신감"], [/^일상생화를$/, "일상생활을"], [/^일상생화가$/, "일상생활이"],
    [/^일상생화는$/, "일상생활은"], [/^일상생화와$/, "일상생활과"], [/^일상생화/, "일상생활"], /* 2026-12-29, learner sentences */
    /* beginner typing (2026-12-30): 먹요, 좋아여, 시용하다, 숟가락콰, 빠을 */
    [/^(먹|읽|입|씻|찍|믿|넣|싶|웃|벗|늦|적)요$/, "$1어요"], [/^(앉|찾|받|닫|놓|많|작|좋|높|낮|맞|같)요$/, "$1아요"],
    [/^(조하|조아|총아|좋아)여$/, "좋아요"], [/([았었했갔왔있없봤샀됐]어|싶어|같아|많아|먹어|맛있어|이에|세)여$/, "$1요"], [/^총아(?=[하한해했할합])/, "좋아"],
    [/^긍금(?=하|해|했|한|합|증|$)/, "궁금"], [/^느치(?=(를|가|도|는|만)?$)/, "눈치"], [/^소화불양/, "소화불량"], [/^기죽사/, "기숙사"], [/^다른다$/, "다르다"], /* 2026-12-31 */
    [/^케임(?=(을|이|은|도|하|해|했|에|과|이나)|$)/, "게임"], [/^한는(?=데|$)/, "하는"], [/^만드(?=려고|려면|러$)/, "만들"], [/^왜나(?=면$|하면$)/, "왜냐"], /* 2026-12-31 */
    [/^싶는데(?=도|요)/, "싶은데"], [/^(매|추|더|어려|쉬|무거|가벼|귀여|고마|무서|아름다|뜨거|차가|가까|시끄러|즐거|외로|부드러|더러|미끄러)워는데/, "$1운데"], [/^죠용(?=하|한|해|히)/, "조용"], [/^북잡(?=하|한|해|했|합)/, "복잡"], [/^진철(?=하|한|해|했|합)/, "친절"], [/젔(?=다|어|습|는|던|고|지)/, "졌"], [/^줗/, "좋"], /* 2026-12-31 */
    [/^(더|추|매|어려|즐거|귀여|아름다|무서|가벼|무거|고마|쉬|뜨거|차가|시끄러|가까|새로|외로|부드러)워은$/, "$1운"], [/^(더|추|즐거|어려|아름다|귀여|무서|시끄러|새로)은$/, "$1운"],
    [/^저녀(?=(에게|한테|와|를|들.*|의|가|는|도)$)/, "자녀"], [/^마너(?=서|고|요|기|면)/, "만나"], [/^생겄/, "생겼"], [/^(어렀을|어렀은|어렸은)$/, "어렸을"], [/^(가|만나|쉬|놀)고나$/, "$1거나"], /* 사고나 (an accident or), 보고나 (a report or) need the word in front: typoFix */
    [/^앖/, "없"], [/^어떻십니까/, "어떠십니까"], [/^살아셨/, "사셨"], [/^늘어면서$/, "늘면서"], [/^피우하/, "피우"], [/^힘들으니/, "힘드니"], /* 2026-12-31 */
    [/^그렇니까/, "그러니까"], [/^매우지만$/, "맵지만"], [/^아렵/, "어렵"], [/^게으릅지만$/, "게으르지만"], [/^제한테(?=$|는|도|서)/, "저한테"], [/^없는다$/, "없다"], [/^보이다고$/, "보인다고"], [/^싶는$/, "싶은"], [/^(듣|(?!아무|누구|친구).{2,}하)고나$/, "$1거나"], [/(한테|에게)(에게|한테)$/, "$1"], /* 2026-12-31 */
    [/^벌는(?=$|데)/, "버는"], [/^힘든다(?=$|고|는|면|지만)/, "힘들다"], [/^오래동안/, "오랫동안"], [/^뒷쪽/, "뒤쪽"], [/^찾으로$/, "찾으러"], [/^직접으로$/, "직접"], [/^와이피이/, "와이파이"], [/^배은$/, "배운"], [/^싶다라는$/, "싶다는", "low"], /* 2026-12-31 */ /* 2026-12-31 */
    [/^좋따/, "좋다"], [/^즐운$/, "즐거운"], [/^숫가락/, "숟가락"], [/^덤밥/, "덮밥"], [/^하고나$/, "하거나"], [/^(먹|읽)(어|고)나$/, "$1거나"], [/^마(셔|시고)나$/, "마시거나"], /* 2026-12-31 */
    [/^뒤(긴|김)(?=$|[가-힣])/, "튀$1"], [/^복음밥/, "볶음밥"], [/([았었했갔왔됐]|습니)댜$/, "$1다"], [/^인도네시(?=(에|에서|는|가|를|의|와|랑|로|어|인)?$)/, "인도네시아"], /* 2026-12-30 */
    [/^정심(?=(에|에는|에도|을|은|이|때|시간|시간에|밥|밥을|으로|부터|까지)?$)/, "점심"], [/^찝(?=(에|에서|에는|에서는|으로|을|이|은|까지)$)/, "집"], [/^규척(?=(적|을|이|은|에|대로))/, "규칙"], /* 2026-12-30 */
    [/^(그렇서|그럿서|그랬서)$/, "그래서"], [/^간강(?=(에|에는|이|을|은|도|한|하|해|했|합|식품|검진)?$|하[가-힣]|해[가-힣]|합니|했)/, "건강"],
    [/^(친구|친구들|가족|가족들|우리|저희|여자|여자들|남자|남자들|사람들|학생들|아이들)기리/, "$1끼리"], [/(뽁|볶)끔(?=밥|면|$)|뽁음/, "볶음"],
    [/^저년(?=(에|에는|이면|마다|부터|까지|때|밥|밥을|식사|식사를)$)/, "저녁"], [/^사워(?=(서|요|도)$)/, "싸워"], [/^사웠/, "싸웠"], [/^덜아(?=(가|갔|간|갈|갑|와|왔|온|올|오|옵))/, "돌아"], /* 2026-12-30 */
    [/^이침(?=(에|에는|부터|마다|을|밥|밥을)$)/, "아침"], [/^아짐(?=(에|에는|부터|마다|을|밥|밥을)$)/, "아침"], [/^이타원(?=(에|에서|에는|은|이|을|도|으로|역.*)?$)/, "이태원"],
    [/^(.*(?:먹|읽|있|없|었|았|했|갔|왔|좋|많|앉|입|찍|받|씻|같|싶))업니(?=[다까]$)/, "$1습니"],
    [/^시용(?=[하한해했할합])/, "사용"], [/^사이애(?=(는|서)?$)/, "사이에"], [/^새룹/, "새롭"], [/^([가-힣]*(?:락|람|들|님|생|밥|국|책|집))콰$/, "$1과"], [/^빠(?=(을|이|은)$)/, "빵"],
    [/^채대로$/, "제대로"], [/^괸심/, "관심"], [/^사요(?=[하한해했할합])/, "사용"], [/매뉴(?!얼|팩|스|엘)/, "메뉴"],
    [/^머었/, "먹었"], [/^머어(?=(요|서|도)$)/, "먹어"], [/비밤밥|비빔빱/, "비빔밥"], [/^며치(만에|동안)$/, "며칠 $1"],
    [/^보토는$/, "보통은"], [/^보토$/, "보통"], [/^같찌$/, "같이"], [/쵸밥/, "초밥"], [/^거(에|애|얘)(요|여)$/, "거예요"], [/^([가-힣]+)승니(?=[다까]$)/, "$1습니"], /* 먹을 거에요, 있었승니다 (2026-12-30) */
    [/^코등학교/, "고등학교"], [/^개속$/, "계속"], [/^햬택/, "혜택"], [/^저음에(는|도)?$/, "처음에$1"], [/^나중게$/, "나중에"], [/^헤결/, "해결"], [/^싶씁니다$/, "싶습니다"], [/^잼있/, "재미있"], [/^촣(은|아|으|습|았|고|겠)/, "좋$1"], [/^갑자가$/, "갑자기"], [/^케다가$/, "게다가"], [/^(와냐|왜야)하(면|며)$/, "왜냐하면"], [/^그래써$/, "그래서"], [/^때부또$/, "때부터"], [/^때보따$/, "때부터"], [/^여즘/, "요즘"], [/^사귔/, "사귀었"], /* 2026-12-31 */
    [/^고냥이/, "고양이"], [/^깜(쮝|찎|직|칙|찢|찝)(?=[하한해했합할함])/, "깜찍"], /* 2026-12-29 */
    [/^조[아하](?=(요|서|도|하|해|했|한|할|합|지|져|졌))/, "좋아"], [/^조았/, "좋았"], [/^조은$/, "좋은"], [/^조습니/, "좋습니"], [/^조타$/, "좋다"],
    [/^(만아|마나)(?=(요|서|졌|져|지)$|졌|져)/, "많아"], [/^만았/, "많았"], [/^만습니/, "많습니"],
    [/^(이써|잇어|잇써|있써)(?=(요|서|도)?$)/, "있어"], [/^잇(?=(었|으면|습니|네요))/, "있"],
    [/^(업서|업써|없서|없써)(?=(요|서|도)?$|졌|져)/, "없어"],
    [/^(재미|맛|멋)(이써|잇어|이서|잇써|있써)(?=(요|서|도)?$)/, "$1있어"], [/^(재미|맛|멋)잇(?=[가-힣])/, "$1있"],
    [/^(마시써|마싯어|마싯써|마싰어|맛시써|맛싯어)/, "맛있어"], [/^(마싯|마싰|맛싯)(?=[는었습게다고네지])/, "맛있"], [/^재밋(?=[어었는게다고네습지])/, "재밌"], [/^재미써/, "재밌어"], [/^제(미있|미없|밌)/, "재$1"],
    [/^(괜찬|갠찮|겐찮|괘찮|괸찮|궨찮|갠찬|괜챦)(?=[아은습고지네을았])/, "괜찮"],
    [/^(기엽|귀옆)/, "귀엽"], [/^기여(?=[워웠운울])/, "귀여"],
    [new RegExp("^(기여|" + B_BASE + ")(?:버|브|보)(?=(요|서|도)$)"), "$1워"], [new RegExp("^(기여|" + B_BASE + ")(?:벘|벗)(?=[어다습는지])"), "$1웠"],
    [/^(귀여|어려|무거|가벼|어두|가까|즐거|고마|무서|시끄러|부드러|아름다|뜨거|더러|외로|부러|아쉬|추)와(?=(요|서|도)$)/, "$1워"], [/^기여(?=[워웠])/, "귀여"],
    [/^도워(?=(요|서|주|줘|줬|줄|준|드))/, "도와"],
    [/^(안년|안뇽|앙녕|않녕|안넝|안영|안녀)하(?=[세십새])/, "안녕하"], [/([하주가오드계보으마자쉬시])새요$/, "$1세요"], [/^게(?=세요$|십니)/, "계"],
    [/^방(?=갑|가워|가웠)/, "반"], [/^반가습/, "반갑습"],
    [/^머거(?=(요|서|도|봐|봤|보))/, "먹어"], [/^머것|^머걷|^머겄/, "먹었"], [/^먹거요$/, "먹어요"], [/^(일거|읽거)요$/, "읽어요"],
    [/^(가|나가|올라가|들어가|돌아가)써(?=(요|서)?$)/, "$1ㅆ어"], [/^(.*[해봐셔줘녀려겨켜쳐져춰워]|자|사|타|만나|끝나|일어나)써(?=(요|서)?$)/, "$1ㅆ어"],
    [/([았었했갔왔봤있없겠됐샀잤셨렸났])씁니(?=[다까]$)/, "$1습니"],
    [/^(어떡게|어떠케|어떡케|어떻해게)$/, "어떻게"], [/^그레(?=요$|도$|서$)/, "그래"], [/^그러치만$/, "그렇지만"], [/^왜야하면$/, "왜냐하면"],
    [/^(바|나)뻐(?=(요|서|도|졌|져)?$)/, "$1빠"], [/^(바|나)뻤/, "$1빴"], [/^아퍼(?=(요|서|도|졌)?$)/, "아파"], [/^아펐/, "아팠"], [/^배(고퍼|거파|구파|고빠)/, "배고파"], [/^배(고펐|거팠|구팠)/, "배고팠"],
    [/^슬[포파](?=(요|서|도|졌|져)$)/, "슬퍼"], [/^기뿌/, "기쁘"], [/^기(포|퍼|빠)(?=(요|서)$)/, "기뻐"], [/^(에|애)쁘/, "예쁘"], [/^(에뻐|애뻐|예퍼|예빠)/, "예뻐"], [/^(에뻤|애뻤|예펐|예빴)/, "예뻤"], [/^(에쁜|애쁜|예뿐|에뿐)$/, "예쁜"],
    [/^싶[퍼포파](?=(요|서|도)?$)/, "싶어"], [/^힘(드러|들러|더러)(?=(요|서|도)$)/, "힘들어"], [/^(힘둘|함들|힝들)(?=[어었고다지네])/, "힘들"], [/^힘드럿|^힘드렀/, "힘들었"],
    [/^비사(?=(요|서|다|지만|고|네요)$)/, "비싸"], [/^(실어|시러)(?=[하해했합한])/, "싫어"], [/^시른$/, "싫은"],
    [/^기달려/, "기다려"], [/^기달렸/, "기다렸"], [/^기달리/, "기다리"], [/^기달릴/, "기다릴"], [/^(모루|몰르|몰루)(?=[겠는고지])/, "모르"], [/^모라요$/, "몰라요"],
    [/^가르켜/, "가르쳐", "low"], [/^가르켰/, "가르쳤", "low"],
    [/^보와(?=(요|서)$)/, "봐"], [/^바요$/, "봐요"], [/^(도와|해|알려|보여|가르쳐|기다려|말해|빌려|사|전화해)조(?=(요|서)$)/, "$1줘"],
    [/^빨이$|^빨니$/, "빨리"], [/^(천천|조용|열심|꾸준|안녕)이$/, "$1히"], [/^열(씨|시)미$/, "열심히"],
    [/^(마자요|맛아요)$/, "맞아요"], [/^드러요$/, "들어요"], [/^아라요$/, "알아요"], [/^노라요$/, "놀아요"], [/^머러요$/, "멀어요"], [/^우서요$/, "웃어요"], [/^사라요$/, "살아요", "low"],
    [/^예기(?=[하해했])/, "얘기", "low"], [/^돼(?=(고|면|지만|니까|는)$)/, "되"], [/^옛쁘/, "예쁘"],
    [/^그런대$|^그러데$/, "그런데"], [/^진자$/, "진짜"], [/^벌서$/, "벌써"]
  ];
  var TYPO_NEXT = /^(가|갑|갈|갔|먹|놀|공부|하|해|했|살|보|봐|봤|운동|여행|산책|사진|영화|일|커피|쇼핑|밥|저녁|점심)/;
  /* 강아쥐이 → 강아지가: the particle follows the corrected word */
  var TAIL_PAIRS = [["이", "가"], ["은", "는"], ["을", "를"], ["과", "와"], ["이랑", "랑"], ["이나", "나"]];
  function fitTail(w, t) {
    var f = hasFinal(last(w));
    TAIL_PAIRS.some(function (x) { if (t === x[f ? 1 : 0]) { t = x[f ? 0 : 1]; return true; } return false; });
    if (t === "으로" && (!f || parts(last(w)).jong === JONG_L)) t = "로";
    else if (t === "로" && f && parts(last(w)).jong !== JONG_L) t = "으로";
    return t;
  }
  /* null or { word, conf }: runs before the other rules, so particles, tense and tone are judged on the right word */
  var shortSet = null;
  function shortNoun(n) {
    if (!shortSet) { shortSet = {}; TYPO_WORDS.concat(Object.keys(FR_THING), "우리 저희 너희 누구 어디 여기 거기 저기 이제 어제 요새 아까 언니 오빠 누나 엄마 아빠 이야기 얘기".split(" ")).forEach(function (w) { shortSet[w] = 1; }); delete shortSet["오이"]; }
    return Object.prototype.hasOwnProperty.call(shortSet, n);
  }
  /* 줄겁습니다 → 즐겁습니다, 여려워요 → 어려워요: one wrong letter in a common ㅂ adjective (2027-01-01). Add a stem to the list. */
  var bTypo = null;
  function adjTypo(core) {
    var m = core.match(/^([가-힣]+?)(습니[다까]|다|지만|고|지요?|죠|게|네요?|거든요?|잖아요?)$/), d, st, tail;
    if (m && parts(last(m[1])).jong === JONG_B) { st = m[1]; tail = m[2]; }
    else if ((d = core.match(/^([가-힣]+)(워요?|워서|워도|워졌[가-힣]+|운|운데요?|웠[가-힣]+|우니까|우면)$/)) && !hasFinal(last(d[1]))) { st = d[1].slice(0, -1) + withJong(last(d[1]), JONG_B); tail = null; }
    if (!st || st.length < 2) return null;
    if (!bTypo) {
      bTypo = {};
      var L = "어렵 즐겁 귀엽 무섭 무겁 가볍 아름답 반갑 고맙 시끄럽 더럽 뜨겁 차갑 부드럽 어둡 외롭 가깝 부럽 두껍 안타깝 부끄럽 두렵 그립 아쉽 새롭 자연스럽".split(" ");
      L.forEach(function (w) {
        for (var i = 0; i < w.length; i++) {
          var p = parts(w[i]), a = w.slice(0, i), z = w.slice(i + 1);
          (TV[p.jung] || []).forEach(function (v) { bTypo[a + mk(p.cho, v, p.jong) + z] = w; });
          (TC[p.cho] || []).forEach(function (c) { bTypo[a + mk(c, p.jung, p.jong) + z] = w; });
        }
      });
      bTypo["줄겁"] = "즐겁"; bTypo["여렵"] = "어렵";
      L.concat("차겁 서럽 어럽 지겹 무겁 사납 마렵 가렵 미덥 버겁 두텁 어지럽".split(" ")).forEach(function (w) { delete bTypo[w]; });
    }
    if (!Object.prototype.hasOwnProperty.call(bTypo, st)) return null;
    var right = bTypo[st];
    return { word: tail !== null ? right + tail : right.slice(0, -1) + withJong(last(right), 0) + d[2], conf: "high" };
  }
  function typoFix(core, next, prev, prev2) {
    if (REAL_WORD.test(core) || MADE.test(core + " " + (next || ""))) return null;
    var at = adjTypo(core);
    if (at && at.word !== core) return at;
    var i, r, out, m, p = prev || "";
    /* wrong short forms (2027-01-01): 절를 도와주세요 → 저를, 멀 먹어요 → 뭘 */
    if (/^(절|날|널)를$/.test(core) && ME_VERB.test(next || "")) return { word: { "절": "저를", "날": "나를", "널": "너를" }[core.charAt(0)], conf: "high" };
    if (/^[멀머모몰]$/.test(core) && /^(먹|마셔|마시|마셨|해요?$|하세요$|했어|하고$|하는|봐요?$|봤|샀|살 |좋아하|좋아해|배워|배우|읽|만들)/.test(next || "")) return { word: /[멀몰]/.test(core) ? "뭘" : "뭐", conf: "high" };
    if ((m = core.match(/^(.*[가-힣])서요$/)) && parts(last(m[1])).jong === JONG_SS) return { word: m[1] + "어요", conf: "high" }; /* 만났서요 */
    /* one particle too many after a short form: 노랠를 → 노래를, 언닌는 → 언니는, 학교엔는 → 학교에는, 어젠은 → 어제는 (2027-01-01) */
    if ((m = core.match(/^(.+)(를|는|은)$/)) && m[1].length > 1) {
      var sl = parts(last(m[1])).jong, sb = m[1].slice(0, -1) + withJong(last(m[1]), 0);
      if (sl === JONG_N && m[2] !== "를" && /(에|한테|에게|에서|부터|까지|보다|께|께서|으로)$/.test(sb) && (sb.length > 2 || /^(집|방|밤|낮|앞|뒤|옆|안|밖|위|밑|전|후|봄|속|끝|곳|산)에$/.test(sb))) return { word: sb + "는", conf: "high" };
      if (sl === JONG_N && m[2] === "은" && /^(어제|이제|요새|아까|그제|언제|우리|저희|너희)$/.test(sb)) return { word: sb + "는", conf: "high" };
      if ((sl === JONG_N && m[2] === "는" || sl === JONG_L && m[2] === "를") && !shortNoun(m[1]) && shortNoun(sb)) return { word: sb + m[2], conf: "high" };
    }
    /* 먹을께 없어요, 할게 많아요 → 먹을 게, 할 게; 내께 → 내 게 (연락할게요 stays) */
    if ((m = core.match(/^(.+)[께게]$/)) && parts(last(m[1])).jong === JONG_L && /^(있|없|많|너무|아직|정말|아무것도|하나도|뭐예|뭐가|뭐야)/.test(next || "")) return { word: m[1] + " 게", conf: "high" };
    if (/^[깨께]$/.test(core) && parts(last(p || "가")).jong === JONG_L && /^(있|없|많|너무|아직|뭐)/.test(next || "")) return { word: "게", conf: "high" };
    if (/^[밎몆떄]$/.test(core)) return { word: { "밎": "및", "몆": "몇", "떄": "때" }[core], conf: "high" };
    /* 만났엉ㅅ → 만났어: a stray letter typed after 엉 (만났엉ㅋㅋ, ㅎㅎ are chat style and stay) (2027-01-01) */
    if ((m = core.match(/^([가-힣]*[가-힣])엉[ㄱ-ㅊㅌㅍ]+$/)) && parts(last(m[1])).jong === JONG_SS) return { word: m[1] + "어", conf: "high" };
    if (!/^[가-힣]{2,}$/.test(core)) return null;
    /* 2026-12-31, corpus 으면 / 게 되 / 것 같 / 고 싶 / 을 때 */
    if (core === "다은" && /^(도시|나라|사람|사람들|곳|것|친구|친구들|학교|음식|문화|방법|지역|회사|날|일|언어|말|이유|문제|생각|책|옷)(이|가|은|는|을|를|에|에서|에게|으로|로|과|와|도|의)?$/.test(next || "")) return { word: "다른", conf: "high" };
    if ((m = core.match(/^(.*[가-힣])워을$/)) && /^(것|거|때|수|텐데|정도|만큼|거예요|겁니다)/.test(next || "")) return { word: m[1] + "울", conf: "high" }; /* 어려워을 것 → 어려울 */
    if (/^내(에게|한테)$/.test(core)) return { word: "나" + core.slice(1), conf: "high" };
    /* 2027-01-01: 경험을 쌀고 → 쌓고, 함게가 가기로 → 함께, 많을 발전 → 많은 */
    if ((m = core.match(/^쌀(고|아|아서|으면|기|지|는)$/)) && /(경험|지식|경력|실력|추억|우정|신뢰|스펙)을?$/.test(p)) return { word: "쌓" + m[1], conf: "high" };
    if (/^함[께게]가$/.test(core) && /^(가|오|와|갔|왔)/.test(next || "")) return { word: "함께", conf: "high" };
    if (core === "많을" && /^(발전|변화|사람|사람들|친구|친구들|도움|경험|관심|사랑|노력|문제|이야기|정보|나라|음식|돈|시간)(이|가|을|를|은|는|도|과|와)?$/.test(next || "")) return { word: "많은", conf: "high" };
    if (core === "안다라고" && /지(가|는|도)?$/.test(p)) return { word: "않다고", conf: "high" };
    if ((m = core.match(/^플(러|고|어|었어요|었다|려고|면)$/)) && /^스트레스(를|도|만)?$/.test(/^(다|많이|잘|좀|못)$/.test(p) ? prev2 || "" : p)) return { word: m[1] === "러" ? "풀어" : "풀" + m[1], conf: "high" };
    if (/^(것|거|게)$/.test(p) && (m = core.match(/^같(가|아다|다요|다서|압니다|아라고|는데|는데요)$/))) return { word: { "가": "같다", "아다": "같다", "다요": "같아요", "다서": "같아서", "압니다": "같습니다", "아라고": "같다고", "는데": "같은데", "는데요": "같은데요" }[m[1]], conf: "high" };
    if ((m = core.match(/^(것|기억|꿈|곳|날|일|시간|선생님|학생|사람)이였(다|던|어요|습니다|고|는데|지만|으면)$/))) return { word: m[1] + "이었" + m[2], conf: "high" };
    if (/^(어러슬|어렷을|오렸을|어였을)$/.test(core) && /^때/.test(next || "")) return { word: "어렸을", conf: "high" };
    /* ㄹ verbs before -으면 / -으니까 and 는: 알으면 → 알면, 놀으면서 → 놀면서, 만들는 → 만드는 (들으면 = 듣다, 걸으면 = 걷다 stay) */
    if ((m = core.match(/^(알|놀|만들|살|팔|열|울|벌|멀|길|힘들|흔들|떠들|풀|늘|줄|졸)으(면|면서|면서도|니까)$/))) return { word: m[2] === "니까" ? m[1].slice(0, -1) + withJong(last(m[1]), 0) + "니까" : m[1] + m[2], conf: "high" };
    if ((m = core.match(/^(알|놀|만들|살|팔|열|울|벌|흔들|떠들|풀)는(지)?$/)) && (m[2] || next)) return { word: m[1].slice(0, -1) + withJong(last(m[1]), 0) + "는" + (m[2] || ""), conf: "high" };
    if (core === "힘들는" && next) return { word: "힘든", conf: "high" };
    if ((m = core.match(/^쉬어써(요?)$/)) && /^(아주|매우|제일|가장|정말|진짜|너무|참)$/.test(p)) return { word: "쉬웠어" + m[1], conf: "low" }; /* 아주 쉬어써 = easy, not rested */
    if ((m = core.match(/^좋아해하(.+)$/))) return { word: m[1] === "는다" ? "좋아한다" : "좋아하" + m[1], conf: "high" };
    /* 2026-12-31, corpus 면서 / 까지 / 밖에 / 께서 / 만큼 */
    if (/^까지$/.test(core) && /^(여러|몇|여로|어러)$/.test(p)) return { word: "가지", conf: "high" }; /* 여러 까지 음식 */
    if (/^떼(까지|에|는)?$/.test(core) && p && isH(last(p)) && parts(last(p)).jong === JONG_L) return { word: core.replace("떼", "때"), conf: "high" };
    if (core === "저녀" && /^(한|두|세|네|[0-9]+)(명|$)/.test(next || "")) return { word: "자녀", conf: "high" };
    if (/^들면서$/.test(core) && /^(음악|노래|라디오)[을를]?$/.test(p)) return { word: "들으면서", conf: "high" };
    if (/^길으(세요|십니다)$/.test(core) && /^(머리|목|다리|손가락)(가|이)$/.test(p)) return { word: core.replace("길으", core === "길으세요" ? "기" : "기"), conf: "high" };
    if ((m = core.match(/^(.+)께서(하고|과|와|랑|이랑|만큼)$/))) return { word: m[1] + (/^[과와]$/.test(m[2]) ? (hasFinal(last(m[1])) ? "과" : "와") : /랑$/.test(m[2]) ? (hasFinal(last(m[1])) ? "이랑" : "랑") : m[2]), conf: "high" };
    if ((m = core.match(/^(어려|추|더|매|무서|즐거|아름다|귀여|쉬|가까|무거|가벼)운다(고|는)$/))) return { word: m[1].slice(0, -1) + withJong(last(m[1]), JONG_B) + "다" + m[2], conf: "high" };
    if ((m = core.match(/^(.*)([가-힣])는다(고|는|면)$/)) && !hasFinal(m[2])) return { word: m[1] + withJong(m[2], JONG_N) + "다" + m[3], conf: "high" }; /* 쓰는다는 */
    if ((m = core.match(/^(먹|읽|찾|받|앉|입)으냐고$/))) return { word: m[1] + "냐고", conf: "high" };
    /* 2026-12-31, corpus 니까 / 지만 / 에서 / 한테 / 처럼 */
    if ((m = core.match(/^(.*[가-힣])니까$/)) && parts(last(m[1])).jong === JONG_SS && last(m[1]) !== "겠") return { word: m[1] + "으니까", conf: "high" }; /* 찍었니까 */
    if ((m = core.match(/^(.*)해니까$/))) return { word: m[1] + "하니까", conf: "high" };
    if ((m = core.match(/^(.*[있없좋많싫])우니까$/))) return { word: m[1] + "으니까", conf: "high" };
    if ((m = core.match(/^(유사|중요|필요|복잡|편리|조용|건강|피곤|행복|친절|비슷)지만$/))) return { word: m[1] + "하지만", conf: "high" };
    if ((m = core.match(/^(요즘|주말|평일|아침|저녁)에서(는|만|도)$/))) return { word: m[1] + "에" + m[2], conf: "high" };
    if (core === "도우이" && (/^(많은|큰|좋은)$/.test(p) || /^(되|돼|됐|됩|필요)/.test(next || ""))) return { word: "도움이", conf: "high" };
    if (core === "살아고" && /^있는$/.test(next || "") && !/에서?$/.test(p)) return { word: "살아", conf: "low" }; /* 살아고 있는 개 */
    if (core === "걸어써" && /^(다니|다닐|다녀|다닙|가|갈|갔|왔|오)/.test(next || "")) return { word: "걸어서", conf: "high" };
    if (core === "걸을" && /^(말을|전화를)$/.test(p) && /^(있|없)/.test(next || "")) return { word: "걸 수", conf: "low" };
    if (/^아팠는$/.test(core) && /^동안/.test(next || "")) return { word: "아픈", conf: "high" };
    if (core === "잘습니다" && /[을를]$/.test(p)) return { word: "잘합니다", conf: "low" };
    if ((m = core.match(/^(.*)([가-힣])다고$/)) && parts(m[2]).jong === JONG_N && !/^(큰|간|한)$/.test(m[1] + m[2]) && (i = m[1] + withJong(m[2], 0)) && (/^(바쁘|나쁘|아프|기쁘|슬프|예쁘|고프|배고프|편하|불편하|비싸|싸|느리|힘들)$/.test(i))) return { word: i + "다고", conf: "high" }; /* 바쁜다고 */
    /* 2026-12-31, corpus 려고 / 으로 */
    if (/^(사|보)고나$/.test(core) && /[을를]$/.test(p)) return { word: core.charAt(0) + "거나", conf: "high" }; /* 장을 보고나 */
    if (/^마나(요|서|고|면)$/.test(core) && /[을를]$/.test(p)) return { word: core.replace("마나", "만나"), conf: "high" }; /* 외할머니를 마나요 */
    if (core === "드려고" && /[을를]$/.test(p)) return { word: "드리려고", conf: "high" };
    if (/^육가$/.test(core) && /^(폭등|상승|인상|하락)/.test(next || "")) return { word: "유가", conf: "low" };
    if ((m = core.match(/^([가-힣]{2,})려고$/)) && !/[하가이리기키시우추르치]$/.test(m[1]) && !isVerbStem(m[1]) && HA_DO[m[1]]) return { word: m[1] + "하려고", conf: "high" }; /* 환경을 보호려고 */
    if ((m = core.match(/^([가-힣])[아어]려고$/)) && hasFinal(m[1]) && (isVerbStem(m[1]) || /[쌓닦넣놓잡]/.test(m[1]))) return { word: m[1] + (parts(m[1]).jong === JONG_L ? "" : "으") + "려고", conf: "high" }; /* 쌓아려고 */
    for (i = 0; i < TYPO_RX.length; i++) {
      r = TYPO_RX[i];
      if (!r[0].test(core)) continue;
      if (/^잇(습니|네요)/.test(core) && /[을를]$/.test(p)) continue; /* 점을 잇습니다 (2026-12-29) */
      if (core === "돼지만" && !/(면|도|게|이|가|안|못|잘)$/.test(p)) continue; /* 돼지만 키워요 = only pigs */
      out = core.replace(r[0], r[1]);
      if ((m = out.match(/^(.*)([가-힣])ㅆ(.*)$/))) out = m[1] + withJong(m[2], JONG_SS) + m[3];
      out = out.replace(/^기여(?=[워웠])/, "귀여");
      if (out !== core) return { word: out, conf: r[2] || "high" };
    }
    /* the next or the previous word decides */
    if (/^모법(을|이|으로)?$/.test(core) && (/^(좋은|훌륭한|바람직한|나쁜)$/.test(p) || /^(보이|보여|되|돼|됐|된)/.test(next || ""))) return { word: core.replace("모법", "모범"), conf: "high" };
    if (/^문재(를|가)$/.test(core) && /^(해결|풀|풀어|풀었|생기|생겼|생겨|있|없|많|심각)/.test(next || "")) return { word: core.replace("문재", "문제"), conf: "high" };
    if (core === "가치" && /(와|과|랑|하고)$/.test(p) && TYPO_NEXT.test(next || "")) return { word: "같이", conf: "high" };
    /* 설거지를 하고 심지 않아요 → 싶지 (꽃을 사고 심지 않았어요 = 심다), 대표적일 음식 → 대표적인 (2026-12-30) */
    /* 식탕 위에 → 식탁 (식탕에서 can be 식당에서, so it only gets the dictionary's dotted line) (2026-12-30) */
    if (core === "식탕" && /^(위|옆|앞|밑|아래)/.test(next || "") || core === "식탕에" && /^(놓|놔|올려|올렸|두|둔|뒀|차려|차렸)/.test(next || "")) return { word: core.replace("탕", "탁"), conf: "high" };
    /* 무도 5000원이에요 → 모두 (2026-12-30) */
    if (core === "무도" && /^([0-9]|[일이삼사오육칠팔구]?[십백천만]+ ?원|얼마)/.test(next || "")) return { word: "모두", conf: "high" };
    /* 2026-12-31: 소가 된다란 뜻 → 된다는, 먹을래야 먹을 수 없다 → 먹으려야 (both low: common in speech), 쉬는 시간은 쉬워야 한다 → 쉬어야 */
    if (/(된|한|간|온|는|인|있|없|좋|않|같|많)다란$/.test(core) && /^(뜻|말|이야기|얘기|의미|생각|의견|속담)/.test(next || "")) return { word: core.slice(0, -1) + "는", conf: "low" };
    if ((m = core.match(/^([가-힣]*)([가-힣])래야$/)) && core !== "빨래야" && next && next.charAt(0) === core.charAt(0) && parts(m[2]).jong === JONG_L) {
      if (core === "살래야" && /[을를]$/.test(p)) return { word: "사려야", conf: "low" }; /* 명품을 살래야 = buy */
      if (m[2] === "을" && m[1]) return { word: m[1] + "으려야", conf: "low" };
      return { word: m[1] + (/(만들|놀|살|알|팔|열|울|풀)$/.test(m[1] + m[2]) ? m[2] : withJong(m[2], 0)) + "려야", conf: "low" };
    }
    if (core === "쉬워야" && /^(시간은|시간에|시간에는|날은|날에는|주말에|주말에는|주말은|푹|좀|집에서|잠깐|잠시)$/.test(p) && /^(한다|해요|합니다|돼요|된다|됩니다|하|해|돼)/.test(next || "")) return { word: "쉬어야", conf: "high" };
    if ((m = core.match(/^거이(다|고|며|지만|라고)$/)) && isH(last(p)) && parts(last(p)).jong === JONG_L) return { word: "것이" + m[1], conf: "high" };
    if ((m = core.match(/^영화권(에|에도|에서|에는)$/)) && (/서$/.test(m[1]) || /^(가|갔|갈|간|자주|못|안)/.test(next || ""))) return { word: "영화관" + m[1], conf: "high" };
    if (core === "봐는다") return { word: /(나|은가|는가)$/.test(p) ? "보다" : "본다", conf: "high" };
    if (/^[았었]어서$/.test(core) && p) return { word: "있어서", conf: "low" }; /* 떨어져 았어서 */
    if ((m = core.match(/^(.*하)려$/)) && m[1].length > 2 && /^(갔|가요|갑니다|간다|왔|와요|옵니다|온다)/.test(next || "")) return { word: m[1] + "러", conf: "low" }; /* 검사하려 갔다 */
    /* 2026-12-31, corpus -는데 */
    if (/^않는데(도|요)$/.test(core) && /^(많|좋|쉽|어렵|크|작|높|비싸|맛있|재미있|.*적이|필요하|편하|건강하|중요하|깨끗하|익숙하)지$/.test(p)) return { word: core.replace("않는", "않은"), conf: "low" };
    if (/^좋아는데(요)?$/.test(core) && /[을를]$/.test(p)) return { word: core.replace("좋아", "좋아하"), conf: "high" };
    if (core === "옷는" && (/^(모습|얼굴|소리|사람|아이|것|게)/.test(next || "") || /^(환하게|밝게|크게|자주|잘)$/.test(p))) return { word: "웃는", conf: "high" };
    if ((m = core.match(/^(.*[가-힣])가$/)) && parts(last(m[1])).jong === JONG_L && /^(봐|봐서|봐요|싶어|싶어서|싶다)$/.test(next || "") && !/(물|술)$/.test(m[1])) return { word: m[1] + "까", conf: "high" };
    if ((m = core.match(/^(.+)를(와|과|하고|이랑|랑)$/)) && m[1].length > 1) return { word: m[1] + (/[와과]/.test(m[2]) ? (hasFinal(last(m[1])) ? "과" : "와") : m[2] === "하고" ? "하고" : hasFinal(last(m[1])) ? "이랑" : "랑"), conf: "high" };
    /* 2026-12-31: 식비를 줄려고 → 줄이려고 (친구에게 줄려고 is 주려고), 집적 밥을 → 직접, 갑이 먹다 → 같이, 음식을 썩지 → 섞지, 먹지 마라는 말 → 말라는, 문화에 차이점은 → 문화의 */
    if (/^줄려(고|면)$/.test(core) && /(식비|생활비|교통비|전기세|살|체중|몸무게|양|소비|지출|쓰레기|스트레스|소금|설탕)(을|를|은|는|도)$/.test(p)) return { word: "줄이려" + core.slice(-1), conf: "high" };
    if (core === "집적" && /^(밥|요리|음식|만들|만든|가서|먹|봤|보고|봐|김치|빵)/.test(next || "")) return { word: "직접", conf: "high" };
    if (core === "갑이" && /^(먹|놀|갔|가요|가고|갈|공부|영화|밥|여행|살)/.test(next || "")) return { word: "같이", conf: "high" };
    if ((m = core.match(/^썩(지|고|고서|어서|어)$/)) && (/(음식|밥|비빔밥|재료|야채|채소|고기|소스|고추장|물|우유|계란|양념|면)(을|를)$/.test(p) || (/^(젓가락|숟가락|손)으로$/.test(p) && m[1] !== "어서"))) return { word: "섞" + m[1], conf: "high" };
    if (core === "마라는" && /지$/.test(p)) return { word: "말라는", conf: "high" };
    if (/^(문화|나라|언어|음식|두 나라)에$/.test(core) && /^차이점(은|을)$/.test(next || "")) return { word: core.slice(0, -1) + "의", conf: "high" };
    /* 코피를 마셔요 → 커피 (코피가 났어요 stays) (2026-12-30) */
    if (/^코피(를|만|도|는)?$/.test(core) && /^(먹|마시|마셔|마셨|마십|마신|마실)/.test(next || "")) return { word: core.replace("코피", "커피"), conf: "high" };
    if (core === "불어고" && /^노래(를|도|는)?$/.test(/^(다|같이|많이|잘|크게|함께)$/.test(p) ? prev2 || "" : p)) return { word: "부르고", conf: "high" }; /* 2026-12-30 */
    if (/^저년(을|은)?$/.test(core) && /^(먹|먹고|안|못|같이|준비|밥|식사|시간|늦게|일찍)/.test(next || "")) return { word: core.replace("저년", "저녁"), conf: "high" };
    /* 직당에서 밥을 먹어요 → 식당 (직당에서 일해요 can be 직장, so it only gets the dotted line) (2026-12-30) */
    if (/^직당(에|에서|에는|에서는)$/.test(core) && /^(밥|점심|저녁|아침|음식|먹|김밥|비빔밥|불고기|고기|라면|냉면|커피)/.test(next || "")) return { word: core.replace("직당", "식당"), conf: "high" };
    /* 야채를 많이 너은 밥 → 넣은 (너은 학생이에요 → 너는 stays with the particle rule); 으리 나라 → 우리 (2026-12-30) */
    if (core === "너은" && next && /(을|를|에)$|^(많이|더|가득|조금|잘|다|함께|같이|듬뿍)$/.test(p)) return { word: "넣은", conf: "high" };
    if (core === "으리" && /^(나라|집|가족|학교|반|엄마|아빠|선생님|동생|언니|오빠|형|누나|회사)/.test(next || "")) return { word: "우리", conf: "high" };
    if (core === "며치" && /^(전|동안|후|뒤|만에|간|째|있)/.test(next || "")) return { word: "며칠", conf: "high" };
    /* 놓아둔 체로 → 채로 (고운 체로 쳐요 = a sieve; 아는 체하다 is another word) (2026-12-30) */
    if (core === "체로" && isH(last(p)) && parts(last(p)).jong === 4 && !/^(고운|촘촘한|가는|큰|작은)$/.test(p) && !/^(치|쳐|쳤|친|칩|거르|걸러|거른|걸렀)/.test(next || "")) return { word: "채로", conf: "high" };
    if (core === "심지" && /^않/.test(next || "") && /^([가-힣]*하|먹|마시|가|오|보|자|만나|배우|읽|쓰|놀|쉬|듣|살)고$/.test(p) && !/(나무|꽃|씨앗|씨|모종|채소|고추|상추|벼|모)(를|을|는|은|도)?$/.test(prev2 || "")) return { word: "싶지", conf: "high" };
    if ((m = core.match(/^(대표적|전통적|일반적|일상적|세계적|역사적|기본적)일$/)) && next && !/^(때|수|것|거|건|게|걸|겁|지|뿐|만큼|정도|리|텐데|테니|테지|줄|듯|필요|가능성|경우|확률|만|까|뻔|땐|텐)/.test(next)) return { word: m[1] + "인", conf: "high" };
    if (core === "만은" && next && !/(에게|한테|에서)$/.test(p)) return { word: "많은", conf: "low" };
    if (core === "만이" && next && !/^(아니|있|없)/.test(next)) return { word: "많이", conf: "low" };
    if (/^시퍼(요|서|도)?$/.test(core) && /고$/.test(p)) return { word: core.replace("시퍼", "싶어"), conf: "high" };
    if (/^실어(요|서)$/.test(core) && /([이가은는]|너무|정말|진짜)$/.test(p) && p.length > 1) return { word: core.replace("실어", "싫어"), conf: "low" };
    if (/^업(어요|어서|습니다|었어요|네요|지만|는데)$/.test(core) && /[가-힣][이가도]$/.test(p)) return { word: core.replace("업", "없"), conf: "low" };
    if (/^낳(았|아|으)/.test(core) && /^(감기|병|몸|상처|두통|독감|배탈)(이|가|은|는|도)?$/.test(/^(다|거의|많이|벌써|이제|빨리)$/.test(p) ? prev2 || "" : p)) return { word: core.replace(/^낳았/, "나았").replace(/^낳아/, "나아").replace(/^낳으/, "나으"), conf: "high" };
    if (!typoTable) {
      typoTable = buildTypos();
      TYPO_RE = new RegExp("^" + TYPO_END + "$");
    }
    for (i = core.length; i >= 2; i--) {
      var h = core.slice(0, i), t = core.slice(i);
      if (!Object.prototype.hasOwnProperty.call(typoTable, h)) continue;
      out = typoTable[h];
      if (TYPO_RE.test(t)) t = fitTail(out, t);
      else if (!(TYPO_HADA.test(out) && /^(하|해|했|한|할|합)[가-힣]*$/.test(t))) continue;
      return { word: out + t, conf: "high" };
    }
    return null;
  }

  /* ---- 2026-12-29 (wrong-sentence test): slips that are wrong whatever the sentence means. analyze() puts them right before the
     other rules look. Each hit: { n: word index, to: [new words from n on], rule, conf } ---- */
  var NOT_COP = { "이에요": "아니에요", "예요": "아니에요", "입니다": "아닙니다", "이야": "아니야", "이다": "아니다", "이었어요": "아니었어요" };
  var MONTHS = { "하나": "일", "한": "일", "둘": "이", "두": "이", "셋": "삼", "세": "삼", "넷": "사", "네": "사", "다섯": "오", "여섯": "유", "일곱": "칠", "여덟": "팔", "아홉": "구", "열": "시" };
  var FULL_NUM = { "하나": "한", "둘": "두", "셋": "세", "넷": "네", "스물": "스무", "열하나": "열한", "열둘": "열두", "열셋": "열세", "열넷": "열네" };
  var NUM_SINO = { "하나": "일", "한": "일", "둘": "이", "두": "이", "셋": "삼", "세": "삼", "넷": "사", "네": "사", "다섯": "오", "여섯": "육", "일곱": "칠", "여덟": "팔", "아홉": "구", "열": "십", "스무": "이십" };
  var ANY_NUM = /^(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|열한|열두|스무|몇)$/;
  var HADA_NOUN = /^(공부|운동|일|요리|청소|빨래|전화|숙제|쇼핑|노래|수영|산책|운전|결혼|이야기|얘기|말|연습|예약|준비|식사|샤워|세수|설거지|여행|게임|질문|대답|졸업|취직|출근|퇴근|복습|예습|인사|주문|신청|연락)(하[가-힣]*|해[가-힣]*|했[가-힣]*|한|한다|할|합니다|합니까)$/;
  var WHO_NOUN = /^(학생|대학생|고등학생|중학생|초등학생|선생님|의사|간호사|회사원|직장인|가수|배우|요리사|경찰|군인|사람|한국인|일본인|중국인|미국인|외국인|남자|여자|친구|제 친구|가족|형제|부부|아이|어른)(이에요|예요|입니다|이야|야|이다|다|이었어요|였어요)$/;
  var COUNTRY = /^(한국|일본|중국|미국|영국|독일|프랑스|호주|캐나다|베트남|태국|인도|러시아|스페인|이탈리아|필리핀|말레이시아|싱가포르|홍콩|대만|브라질|멕시코|나쁜|서울|부산)$/;
  var TIME_NO_E = /^(어제|그제|그저께|오늘|내일|모레|매일|지금|언제)에$/;
  /* adjective stems for -는 / -은 before a noun; stems that are also verbs with -는 (크는 아이, 싸는, 적는, 쓰는) are left out */
  var ADN_A = ("예쁘 좋 많 작 맵 춥 덥 어렵 쉽 가깝 무겁 가볍 귀엽 즐겁 어둡 외롭 고맙 아름답 비싸 높 넓 짧 싫 슬프 기쁘 나쁘 아프 바쁘 배고프 빠르 다르 느리 힘드 어리 젊 얇 두껍 깊 낮 뜨겁 차갑 새롭 부드럽 시끄럽 더럽 무섭 부럽 그립 반갑 아쉽 똑같 어지럽 자연스럽 자랑스럽 사랑스럽 재미없 맛없 재미있 맛있 멋있").split(" ");
  var ADN_BAD = null, SLIP_V = null;
  function buildSlips() {
    ADN_BAD = {}; SLIP_V = { ryeo: {}, gi: {}, seo: {}, honUp: {}, honDown: {}, adn: {}, neun: {}, past: {}, ulneun: {} };
    ADN_A.forEach(function (st) {
      var full = st === "힘드" ? "힘들" : st, n = adnForm(full);
      if (/[있없]$/.test(st)) { ADN_BAD[st + "은"] = n; return; }
      [st + "는", st + "은"].forEach(function (w) { if (w !== n) ADN_BAD[w] = n; });
    });
    ADN_BAD["크은"] = "큰"; ADN_BAD["싸은"] = "싼"; ADN_BAD["없은"] = "없는";
    MIX_V.concat("꽂 깨 놓치 넘어지 잃어버리 잊어버리 청소하 요리하 운동하 전화하 말하 이야기하 나가 나오 들어가 들어오 다니 돌아가 돌아오 기다리 읽 부르 켜 끄 열 닫 떠나 외우 쉬 고르 그리 웃 울 신 벗 쓰 팔".split(" ")).forEach(function (st) {
      if (/[있없]$/.test(st)) return;
      var n = adnForm(st), i = inf(st), ps = pastStem(st); if (!n || !i || !ps) return;
      var L = parts(last(st)).jong === JONG_L, open = !hasFinal(last(st)), drop = L ? withJongAt(st, 0) : st;
      var u = L ? st : /은$/.test(n) ? n.slice(0, -1) + "으" : withJongAt(n, 0), ul = L ? st : withJongAt(u, JONG_L), ud = L ? drop : u;
      SLIP_V.neun[drop + "는"] = n; SLIP_V.past[ps] = st; SLIP_V.ulneun[ul] = drop + "는";
      SLIP_V.ryeo[u + "려고"] = st + "고"; SLIP_V.gi[st + "기"] = [ul, n]; SLIP_V.seo[i + "서"] = ul;
      var hv = /^(먹|마시)$/.test(st) ? "드" : st === "자" ? "주무시" : st === "말하" ? "말씀하" : ud, sm = st === "자" ? "주무" : hv;
      SLIP_V.honUp[i + "요"] = sm + "세요"; SLIP_V.honUp[ps + "어요"] = sm + "셨어요"; SLIP_V.honUp[ps + "습니다"] = sm + "셨습니다";
      SLIP_V.honUp[open || L ? withJongAt(drop, JONG_B) + "니다" : st + "습니다"] = sm + "십니다";
      if (!/^(먹|마시|자|말하)$/.test(st)) { SLIP_V.honDown[ud + "세요"] = i + "요"; SLIP_V.honDown[ud + "셨어요"] = ps + "어요"; SLIP_V.honDown[ud + "시겠어요"] = st + "겠어요"; SLIP_V.honDown[ud + "십니다"] = open || L ? withJongAt(drop, JONG_B) + "니다" : st + "습니다"; SLIP_V.honDown[ud + "셨습니다"] = ps + "습니다"; }
    });
    SLIP_V.honDown["주무세요"] = "자요"; SLIP_V.honDown["주무셨어요"] = "잤어요"; SLIP_V.honDown["계세요"] = "있어요"; SLIP_V.honDown["계셨어요"] = "있었어요"; SLIP_V.honDown["말씀하세요"] = "말해요"; SLIP_V.honDown["말씀하셨어요"] = "말했어요";
  }
  function own(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  /* words that may stand between the subject and its verb without starting another clause */
  var HON_MID = /(을|를|에|에서|에게|한테|께|으로|부터|까지|와|과)$/;
  var HON_MIDW = /^(지금|어제|오늘|내일|매일|아침|저녁|항상|자주|늘|보통|아직|벌써|일찍|늦게|많이|조금|잘|안|못|같이|함께|혼자|먼저|다시|열심히|천천히|빨리|제일|아주|정말|너무|요즘|커피|밥|저|제|우리)$/;
  var HON_WHO = /^(.*)(할머니|할아버지|선생님|교수님|사장님|부장님|과장님|원장님|회장님|어르신)(이|가|은|는|께서|께서는)$/;
  /* ---------- Word order (2027-01-02, owner) ----------
     negOrder   못 수영해요 → 수영 못 해요, 안 저는 가요 → 저는 안 가요
     countOrder 세 개 사과를 → 사과 세 개를 (친구가 두 명 있어요 before 있다 / 없다)
     verbEnd    저는 먹어요 밥을 → 저는 밥을 먹어요: real spoken Korean too, so app.js shows it as a yellow suggestion (STYLE_RULES). */
  var ORD_COUNT = {
    "개": /^(담배|그림|도장|케익|쿠키|도넛|인형|열쇠|반지|텔레비전|병|봉투|풍선|별|사과|배|귤|바나나|오렌지|레몬|빵|케이크|과자|사탕|초콜릿|계란|달걀|가방|의자|책상|컵|접시|공|상자|선물|문제|질문|김밥|만두|떡|햄버거|샌드위치|아이스크림|우산|모자|시계|인형|단어|숙제|컴퓨터|감자|고구마|양파|토마토|수박|볼펜|지우개|방|창문)$/,
    "명": /^(의사|부모님|요리사|간호사|기자|경찰|팬|관객|환자|노인|어린이|멤버|선수|작가|감독|교수님|교수|여학생|남학생|대학생|유학생|여동생|남동생|아주머니|아저씨|신입생|회원|친구|학생|사람|동생|언니|오빠|누나|형|아이|아들|딸|선생님|손님|외국인|가족|직원|남자|여자|아기|배우|가수)$/,
    "마리": /^(고양이|강아지|개|새|물고기|토끼|소|돼지|닭|말|생선|햄스터|거북이|오리)$/,
    "권": /^(책|공책|만화책|소설|잡지|사전|소설책|교과서)$/,
    "잔": /^(커피|물|차|맥주|소주|우유|주스|와인|술|녹차|콜라)$/,
    "병": /^(물|맥주|소주|우유|주스|와인|술|콜라)$/,
    "장": /^(사진|종이|표|티켓|영화표|편지지|카드|옷|셔츠|티셔츠)$/,
    "대": /^(차|자동차|자전거|컴퓨터|택시|버스|피아노|냉장고|세탁기|비행기)$/,
    "켤레": /^(신발|운동화|구두|양말|장갑|부츠|슬리퍼)$/, "그릇": /^(밥|국수|라면|국|냉면|비빔밥|국밥|죽|우동|찌개|짜장면)$/,
    "벌": /^(옷|한복|양복|바지|정장)$/, "송이": /^(꽃|장미|포도)$/ }; /* not 나라, 도시, 언어, 회사: 두 개 언어, 5개 도시 are fine */
  var ORD_TIME = /^(오늘|어제|내일|모레|그저께|지금|요즘|아까|그때|그때는|매일|매주|매년|주말마다|아침마다|저녁마다|자주|가끔|항상|보통|나중에|작년에|내년에|주말에|평일에|아침에|저녁에|밤에|점심에|오전에|오후에|[월화수목금토일]요일에|.*[0-9시]에|지난주에|다음에)$/;
  var ORD_HOW = /^(많이|열심히|빨리|천천히|조금|혼자|같이|함께|일찍|늦게|다시|잘)$/;
  var NEG_ADV = /^(자주|아직|혼자|잘|많이|빨리|열심히|같이|함께|일찍|다시|매일)$/;
  /* 먹을, 찾을, 잘 모를 = a verb before a noun, not "N을 / N를" */
  function verbUl(w) { var x = w.slice(0, -1); return /을$/.test(w) && (!hasFinal(last(x)) || MIX_V.indexOf(x) >= 0 || MIX_A.indexOf(x) >= 0 || isVerbStem(x) || adjWord(x + "은")); }
  /* ---------- 2027-01-02: what the old tests still missed, only the sure ones ---------- */
  var ABOUT_N = /(것|거|문제|점|일|사람|친구|가족|문화|역사|음식|여행|자연|환경|나라|한국|미래|공부|영화|책|사랑|건강|방법|반법|생활|사회|경제|학교|회사|교육|언어|한국어|인생|꿈|취미|날씨|기술|시험|직업|예절|음악)$/;
  var DO_NOW = { "읽어": "읽고", "먹어": "먹고", "마셔": "마시고", "공부해": "공부하고", "운동해": "운동하고", "요리해": "요리하고", "청소해": "청소하고", "일해": "일하고", "숙제해": "숙제하고", "배워": "배우고", "전화해": "전화하고", "이야기해": "이야기하고", "얘기해": "얘기하고", "기다려": "기다리고" };
  var POSE = { "앉고": "앉아서", "서고": "서서", "눕고": "누워서" };
  var WILL = { "가": "갈", "하": "할", "배우": "배울", "만나": "만날", "보": "볼", "먹": "먹을", "쉬": "쉴", "말하": "말할", "공부하": "공부할", "일하": "일할", "여행하": "여행할", "사용하": "사용할", "연습하": "연습할", "이야기하": "이야기할" };
  /* 2027-01-02 (owner): 다리를 다쳐서 축구를 안 했어요. Both 안 and 못 are right Korean, so the site only asks (Check screen). */
  var CANT_V = /^(?:(?:공부|운동|숙제|일|여행|요리|청소|빨래|연습|수영|참석|참가|전화|연락|대답|준비|출근|외출|산책|게임|쇼핑|예약|신청)?(?:했|해|합|한|하)|갔|가|갑|간|나갔|나가|나갑|왔|와|옵|먹|마셨|마셔|마십|마시|잤|자|잡니|만났|만나|샀|사|삽|봤|봐|봅|보았|읽|썼|써요|배웠|배워|배우|일어났|일어나|다녔|다녀|놀았|놀아|쉬었|쉬어|들었|탔|타요|끝냈|도와|냈|받았|받아|걸었|뛰었|찍|보냈|씻)/;
  var CANT_END = /(요|다|지만|는데|는데요|[었았했갔왔봤샀잤났셨]어)$|^(해|가|나가|사|자|봐|와|먹어|만나)$/;
  function cantReason(c, pv) {
    if (/^(다쳐서|아파서|바빠서|(?:너무)?바빠가지고|아프니까|바쁘니까|다쳤으니까|매진돼서|매진되어서|매진이라서|매진이어서|입원해서|입원했으니까|잃어버려서|잃어버렸으니까|늦잠자서)$/.test(c)) return true;
    /* step 1 of more reasons (2027-01-02): a cold, missed, lost, closed, a storm. Not 비가 와서, 피곤해서, 비싸서, 잊어버려서: 안 is natural there */
    if (/^(걸려서|걸렸으니까)$/.test(c)) return /^(목?감기|독감|코로나|병|몸살|장염|식중독|폐렴)(에)?$/.test(pv);
    if (/^(나서|났으니까)$/.test(c) && /^(열|몸살|배탈|사고|고장|병)(이|가)?$/.test(pv)) return true;
    if (/^(놓쳐서|놓쳤으니까)$/.test(c)) return /(버스|기차|비행기|지하철|막차|열차|배|시간)(를|을)?$/.test(pv);
    if (/^(일어나서|일어났으니까)$/.test(c)) return pv === "늦게";
    if (/^(자서|잤으니까)$/.test(c)) return /^늦잠(을)?$/.test(pv);
    if (/^(닫혀서|닫아서|닫혔으니까|닫았으니까)$/.test(c)) return /^(문|가게|식당|은행|병원|도서관|약국|학교)(이|가|을|를)?$/.test(pv);
    if (/^(끊겨서|끊겼으니까)$/.test(c)) return /^(버스|지하철|차|막차|전기|인터넷|길|다리)(이|가)?$/.test(pv);
    if (/^(막혀서|막혔으니까)$/.test(c)) return /^(길|차|도로)(이|가)?$/.test(pv);
    if (/^(취소돼서|취소되어서|취소됐으니까)$/.test(c)) return /^(비행기|버스|기차|예약|비행편|항공편)(이|가)?$/.test(pv);
    if (/^(와서|왔으니까|불어서|내려서)$/.test(c)) return /^(태풍|폭풍|폭설|폭우|홍수|눈보라)(이|가)?$/.test(pv);
    if (/^(없어서|없으니까|부족해서|모자라서)$/.test(c)) return /^(시간|돈|표|자리|재료|차|교통편|버스|여유|힘|기운|비자|여권|티켓)(이|가|도)?$/.test(pv);
    if (/^(많아서|많으니까)$/.test(c)) return /^(일|숙제|과제|할일)(이|가|도)?$/.test(pv);
    if (c === "때문에") return /^(아프기|아팠기|바쁘기|바빴기|다쳤기|놓쳤기|잃어버렸기|닫혔기|입원했기)$/.test(pv);
    return false;
  }
  function askCant(cores, puncts, i) {
    var c = cores[i], neg = c === "안", v = neg ? cores[i + 1] || "" : (cores[i - 1] || "").replace(/지$/, ""), b, j = neg ? i - 1 : i - 2;
    if (!neg && !(/^않았/.test(c) && /지$/.test(cores[i - 1] || ""))) return null;
    if (neg && /[.!?,…]/.test(puncts[i] || "") || !CANT_V.test(v) || !CANT_END.test(neg ? v : c)) return null;
    for (b = i; b < cores.length; b++) { if (/\?/.test(puncts[b] || "")) return null; if (/[.!…]/.test(puncts[b] || "")) break; }
    b = cores[j] || "";
    if (/.밖에$/.test(b) || /^(걱정|생각|말|말씀|기억)(을|를|도|은)?$/.test(b) || /^(잠|비|눈|전화|소리|생각|답|답장|기억|연락|버스|택시|기차)(이|가)$/.test(b) || /^(술|담배|커피|약속|아이스크림|찬물|밀가루)(을|를|은|는|도)?$/.test(b)) return null;
    for (; j >= 0 && j > i - 7 && !/[.!?…]/.test(puncts[j] || ""); j--) {
      if (b === "밖에" && /^(와서|왔으니까|불어서|내려서)$/.test(cores[j])) return null; /* 태풍이 와서 밖에 안 나갔어요 is a choice */
      if (cantReason(cores[j], cores[j - 1] || "")) return neg ? "못" : c.replace(/^않았/, "못했");
      if (/(서|고|지만|는데|니까|면|려고|도록|다가)$/.test(cores[j]) && !/에서$/.test(cores[j])) return null;
    }
    return null;
  }
  function moreSlips(cores, puncts) {
    var out = [], N = cores.length, m;
    function st(x) { return /[.!?,…]/.test(puncts[x] || ""); }
    function put(i, to, rule, conf, keep) { out.push({ n: i, to: to, rule: rule, conf: conf || "high", keep: keep || 0 }); }
    for (var i = 0; i < N; i++) {
      var c = cores[i], nx = st(i) ? "" : cores[i + 1] || "", nn = nx && !st(i + 1) ? cores[i + 2] || "" : "", pv = i && !st(i - 1) ? cores[i - 1] : "", end = !nn;
      if (!c) continue;
      if (dictOn && (m = askCant(cores, puncts, i))) { put(i, [m], "cantDo", "low"); continue; }
      /* 제이 좋아하는 → 제가; 스페인이 제 제일 좋아하는 나라 → 제가 */
      if (c === "제이" && /^(좋아|싫어|생각|제일|가장|살|태어|공부|배우|만든|쓴|하는|사는|아는)/.test(nx)) { put(i, ["제가"], "subj"); continue; }
      if (/^(제|내)$/.test(c) && /^(제일|가장)$/.test(nx) && /^(좋아하|싫어하|사랑하|좋아했|존경하)/.test(nn)) { put(i, [c + "가"], "subj"); continue; }
      /* 자연 대한, 공부 방법 대해서 → 에 */
      if (/^(대한|대해|대해서)$/.test(nx) && ABOUT_N.test(c)) { put(i, [c + "에"], "aboutE", "high", c.length); continue; }
      /* 냄새를 나는, 땀을 났어요 → 이/가 */
      if ((m = c.match(/^(.*(?:냄새|향기|땀|눈물|콧물|기침|생각|사고|고장|열))(을|를)$/)) && /^(나요|난다|납니다|나고|나서|나는|나면|나지만|나니까|났[가-힣]+)$/.test(nx)) { put(i, [m[1] + (hasFinal(last(m[1])) ? "이" : "가")], "noObj", "high", m[1].length); continue; }
      /* 보낼 전에 → 보내기 전에 */
      if (/^전에(는|도)?$/.test(nx) && (m = { "갈": "가기", "할": "하기", "볼": "보기", "잘": "자기", "올": "오기", "보낼": "보내기", "먹을": "먹기", "읽을": "읽기", "만날": "만나기", "시작할": "시작하기", "공부할": "공부하기", "일할": "일하기", "떠날": "떠나기", "나갈": "나가기", "마실": "마시기", "살": "사기", "일어날": "일어나기", "출발할": "출발하기" }[c]) && own({ "갈": 1, "할": 1, "볼": 1, "잘": 1, "올": 1, "보낼": 1, "먹을": 1, "읽을": 1, "만날": 1, "시작할": 1, "공부할": 1, "일할": 1, "떠날": 1, "나갈": 1, "마실": 1, "일어날": 1, "출발할": 1 }, c)) { put(i, [m], "giBefore"); continue; }
      /* 배우는 기회가 → 배울 기회; 주의해야 한 점 → 할 점 */
      if (/^기회(가|를|도|는|이다|예요)?$/.test(nx) && (m = c.match(/^(.+)는$/)) && own(WILL, m[1])) { put(i, [WILL[m[1]]], "adnPlan", "low") /* the teacher once left 배우는 기회 */; continue; }
      if (c === "한" && /[아어해여워와려]야$/.test(pv) && /^(점|것|일|말|공부|문제|숙제)(이|가|을|를|은|는|도|이다|이에요|예요|입니다)?$/.test(nx)) { put(i, ["할"], "adnPlan"); continue; }
      /* 지금 책을 읽어 있어요 → 읽고 있어요 */
      if (own(DO_NOW, c) && /^있(어요|습니다|다|어|었어요|었습니다|었다|는|는데|지만|으면)$/.test(nx)) { put(i, [DO_NOW[c]], "goIng"); continue; }
      /* 의자에 앉고 기다렸어요 → 앉아서; 도서관에 가고 책을 빌렸어요 → 가서 (a question) */
      if (own(POSE, c) && /(에|에서)$/.test(pv) && nx && !/^(있|싶|나서|나면)/.test(nx) && !/[은는이가도]$/.test(nx)) { put(i, [POSE[c]], "poseSeo", "low"); continue; }
      if (/^(가고|오고)$/.test(c) && /[가-힣]에$/.test(pv) && /[가-힣](을|를)$/.test(nx) && /^(빌렸|샀|찾았)/.test(nn) && /(요|니다|다)$/.test(nn) /* 학교에 가고 친구를 만났어요 can be two things */) { put(i, [c === "가고" ? "가서" : "와서"], "goSeo", "low"); continue; }
      /* 길이 막았어요 → 막혔어요, 전화가 끊었어요 → 끊겼어요, 생각이 바꿨어요 → 바뀌었어요, 산이 봐요 → 보여요 */
      if (/^(길|도로|코|하수구)(이|가)$/.test(c) && (m = nx.match(/^막았(.+)$/))) { put(i + 1, ["막혔" + m[1]], "passVerb"); i++; continue; }
      if (/^전화(가)$/.test(c) && (m = nx.match(/^끊었(.+)$/))) { put(i + 1, ["끊겼" + m[1]], "passVerb"); i++; continue; }
      if (/(생각|시간|날짜|번호|색|색깔|계절|날씨|주소|계획|이름|마음|분위기)(이|가)$/.test(c) && (m = nx.match(/^바[꿨꼈](.+)$/))) { put(i + 1, ["바뀌었" + m[1]], "passVerb"); i++; continue; }
      if (/^(산|바다|하늘|별|달|건물|강|섬)(이|가)$/.test(c) && /^(봐요|봅니다|봤어요|봤습니다)$/.test(nx)) { put(i + 1, [{ "봐요": "보여요", "봅니다": "보입니다", "봤어요": "보였어요", "봤습니다": "보였습니다" }[nx]], "passVerb"); i++; continue; }
      if (/(컴퓨터|휴대폰|핸드폰|차|자동차|냉장고|세탁기|기계|시계|에어컨|텔레비전|노트북)(이|가)$/.test(c) && (m = nx.match(/^고장했(.+)$/))) { put(i + 1, ["고장 났" + m[1]], "verbPair"); i++; continue; }
      /* 날씨가 추워 됐어요 → 추워졌어요 is two words in one: shown on the verb */
      if (/[을를]$/.test(c) && (m = nx.match(/^바뀌(기|고|었.*|면|는|려고|어요|어야)$/)) && /(번호|비밀번호|이름|색|색깔|계획|날짜|시간|생각|옷|돈|직업|주소|전화번호)(을|를)$/.test(c)) { put(i + 1, [m[1] === "어요" ? "바꿔요" : m[1] === "어야" ? "바꿔야" : /^었/.test(m[1]) ? "바꿨" + m[1].slice(1) : "바꾸" + m[1]], "catchAct"); i++; continue; }
      if ((m = c.match(/^(.*문제점?)(이|가)$/)) && /^해결(하|할|한|했|합)/.test(nx)) { put(i, [m[1] + (hasFinal(last(m[1])) ? "을" : "를")], "frObj", "high", m[1].length); continue; }
      if ((m = c.match(/^(경치|풍경|영화|드라마|사진|그림|공연)(이|가)$/)) && /^보(면|면서|러|고)$/.test(nx) && !/^(싶|볼수록)/.test(nn)) { put(i, [m[1] + (hasFinal(last(m[1])) ? "을" : "를")], "frObj", "high", m[1].length); continue; }
      if ((m = c.match(/^(.*(?:대학교|고등학교|중학교|초등학교|대학|학교|대학원))에서$/)) && /^졸업(하|할|한|했|합)/.test(nx)) { put(i, [m[1] + (hasFinal(last(m[1])) ? "을" : "를")], "gradu", "high", m[1].length); continue; }
      if ((m = c.match(/^(.*[가-힣])(을|를)만$/)) && !/^(마|가|노|겨|이|그|저)$/.test(m[1]) && !verbUl(c.slice(0, -1)) && !/^(하|한|할|해|했|합)/.test(nx)) { put(i, [m[1] + "만"], "partShape", "high", m[1].length); continue; }
      if (c === "마음에" && /^먹(었|고|은|기|어|는|을)/.test(nx) && !/음식|것/.test(nn)) { put(i, ["마음을"], "frObj", "high", 2); continue; }
      if (c === "공부를" && /^(가요|갑니다|간다|갔어요|갔습니다|갔다)$/.test(nx)) { put(i + 1, ["하러 " + nx], "goTo"); i++; continue; }
      if (c === "책을" && /^일고$/.test(nx)) { put(i + 1, ["읽고"], "spellWord"); i++; continue; }
      if (/^(음악|노래|소리|라디오|이야기|말)(을|를)$/.test(c) && nx === "들는") { put(i + 1, ["듣는"], "irreg"); i++; continue; }
      if (c === "것" && /^갔아/.test(nx)) { put(i + 1, [nx.replace("갔아", "같아")], "spellWord"); i++; continue; }
      if (c === "영하를" && /^(봐|봤|보)/.test(nx)) { put(i, ["영화를"], "spellWord"); continue; }
      if (c === "가치" && !i && /^(가요|가자|갈까요|해요|하자|먹어요|먹자|놀아요|놀자|가실래요|갑시다)$/.test(nx)) { put(i, ["같이"], "spellWord"); continue; }
      if (c === "갈대가" && /^(없|있|많)/.test(nx)) { put(i, ["갈 데가"], "spellWord"); continue; }
      if (c === "애기" && /^(좀|해|하|했)/.test(nx)) { put(i, ["얘기"], "spellWord"); continue; }
      /* 내가 좋아하는 음식이 김밥입니다 → 음식은 (a question: 이 is right as an answer to "which one?") */
      if ((m = c.match(/^(음식|장소|색|색깔|운동|과목|노래|영화|책|배우|가수|나라|도시|취미|날씨|과일)(이|가)$/)) && /^(좋아하는|싫어하는)$/.test(pv) && i === N - 2 && /(입니다|이에요|예요|이다|이야|야)$/.test(nx)) { put(i, [m[1] + (hasFinal(last(m[1])) ? "은" : "는")], "thingTopic", "low", m[1].length); continue; }
    }
    return out;
  }
  function orderSlips(cores, puncts) {
    var out = [], N = cores.length, i, j, k, k0, m;
    function st(x) { return /[.!?,…]/.test(puncts[x] || ""); }
    for (i = 0; i < N; i++) {
      var c = cores[i], pv = i && !st(i - 1) ? cores[i - 1] : "";
      if (!c || st(i)) continue;
      if (c === "못" && !/(은|는|을|를|이|가)?(벽|나무)$/.test(pv) && (m = (cores[i + 1] || "").match(HADA_NOUN)) && !/^(말|이야기|얘기)$/.test(m[1]) /* 못 이야기했지만: the teacher kept it */ &&
          !(/(을|를)$/.test(pv) && /^(연락|전화|질문|인사|대답)$/.test(m[1])) /* 부모님을 못 연락했다: the particle rule (께) comes first */) { out.push({ n: i, to: [m[1], "못 " + m[2]], rule: "negOrder" }); i++; continue; }
      /* 안 저는 가요, 못 김치를 먹어요: 안 / 못 goes right before the verb. 집 안 …, 그 안 … = inside */
      if (/^(안|못)$/.test(c) && (!pv || /(은|는|도|이|가|에|에서|을|를|하고|지만|고|서|면)$/.test(pv) || ORD_TIME.test(pv) || NEG_ADV.test(pv))) {
        for (j = i + 1; j < N && j <= i + 4 && !st(j) && (NEG_ADV.test(cores[j]) || /^(저는|나는|우리는|저희는)$|[가-힣](을|를|에|에서|에게|한테)$/.test(cores[j]) && !/^(쪽|주머니|마음)/.test(cores[j]) && !verbUl(cores[j]) ||
          j === i + 1 && !pv && /^(비|눈|잠|생각|기억|소리|전화|버스|택시|친구|동생|머리|배|바람)(이|가)$/.test(cores[j]));) j++;
        if (j > i + 1 && j < N && (j === N - 1 || st(j) || NEG_ADV.test(cores[i + 1]))) {
          var v = cores[j], hd = v.match(HADA_NOUN), pr = parsePredicate(v, false, "");
          if (pr && pr.kind !== "cop" && /(요|니다|다)$/.test(v) && !/^(있|없|모르|몰라|알|아니|않|못|안|싶|거|건|겁|것|정도|뻔|듯|만하)/.test(v) && !(c === "못" && adjWord(v))) {
            var mid = cores.slice(i + 1, j);
            out.push({ n: i, to: hd ? mid.concat([hd[1], c + " " + hd[2]]) : mid.concat([c, v]), rule: "negOrder" }); i = j; continue;
          }
        }
      }
      /* 많이 책을 읽어요 → 책을 많이 읽어요: possible, so only a yellow suggestion (advOrder). 많이 먹을 수 있어요 is a verb */
      if (/^(많이|잘)$/.test(c) && (m = (cores[i + 1] || "").match(/^([가-힣]+)(을|를)$/)) && !st(i + 1) && hasFinal(last(m[1])) === (m[2] === "을") && !verbUl(m[0])) {
        j = i + 2; if (/^(안|못)$/.test(cores[j] || "") && !st(j)) j++;
        var av = cores[j] || "", ap = av && !/^(거|겁|것|수|때|적|있|없)/.test(av) ? parsePredicate(av, false, "") : null;
        if (ap && ap.kind !== "cop" && !adjWord(av) || /^(읽|먹|마시|마셔|사|하|해|보|봐|가|배우|만나)[가-힣]*(고|서|면|니까|지만|는데)$/.test(av)) { out.push({ n: i, to: [cores[i + 1], c], rule: "advOrder" }); i++; continue; }
      }
      /* 세 개 사과를 샀어요 */
      var cu = c.match(/^([0-9]+|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|몇|여러)(개|명|마리|권|잔|병|장|대|켤레|그릇|벌|송이)$/), unit = cu ? cu[2] : COUNT_WORDS.test(c) && own(ORD_COUNT, cores[i + 1] || "") && !st(i + 1) ? cores[i + 1] : null, h = i + (cu ? 1 : 2), pn;
      if (unit && own(ORD_COUNT, unit) && (m = (cores[h] || "").match(/^(.+?)(들)?(을|를|이|가|은|는|도|만을|만)?$/)) && ORD_COUNT[unit].test(m[1]) &&
          /* 사과를 세 개 친구가 …, 친구 세 명 학생이 …: the number already belongs to the word before it */
          (!pv || /^(여기|거기|저기|당시|이따금|벌써|이미|겨우|모두|같이|혼자|총|동시에)$/.test(pv) || /[가-힣][을를]$/.test(pv) && /(을|를)$/.test(m[3] || "") && !ORD_COUNT[unit].test(pv.slice(0, -1)) || /(은|는|에|에서|에게|한테|하고|고|서|이|가|그|저|다른|면)$/.test(pv) && !(ORD_COUNT[unit].test(pv) || (pn = pv.match(/^(.+?)(들)?(은|는|이|가)$/)) && ORD_COUNT[unit].test(pn[1]) && !/^(명)$/.test(unit)) || ORD_TIME.test(pv)) &&
          !(unit === "명" && pv && /(이|가|은|는)$/.test(pv) && m[3] && /[이가은는]/.test(m[3]) && (pn = pv.match(/^(.+?)(들)?(은|는|이|가)$/)) && ORD_COUNT["명"].test(pn[1]))) {
        var u = unit, pt = m[3] || "", nv = cores[h + 1] || "", be = /^(있|없|많)/.test(nv), subj = /^[이가]$/.test(pt), jp;
        if (!pt && (st(h) || !/^(주세요|줘|주십시오|있|없|샀|사|마시|마셨|마셔|먹)/.test(nv))) continue;   /* 세 병 물 주세요 */
        jp = !pt ? "" : pt === "도" || /^만/.test(pt) ? pt : hasFinal(last(u)) ? { "을": "을", "를": "을", "이": "이", "가": "이", "은": "은", "는": "은" }[pt] : { "을": "를", "를": "를", "이": "가", "가": "가", "은": "는", "는": "는" }[pt];
        var num = cu ? [c] : [c, u];
        if (be && subj) out.push({ n: i, to: [m[1] + pt].concat(num), rule: "countOrder" });
        else { num[num.length - 1] += jp; out.push({ n: i, to: [m[1]].concat(num), rule: "countOrder" }); }
        i = h; continue;
      }
    }
    /* the verb in the middle: one plain sentence, and after the verb only objects, places and time words */
    for (k = 0; k < N - 1; k++) {
      var w = cores[k], lv = speechLevel(w);
      if (st(k)) return out;
      if (!/^(polite|formal|plain)$/.test(lv || "") || !/(요|니다|[었았했갔왔봤샀]다|[는]다)$/.test(w) || END_NOUN.test(w) && w !== "가요") continue;
      if (/\?/.test(puncts.join(""))) return out;
      var p2 = parsePredicate(w, false, cores[k - 1] || "");
      /* 배우고 있어요, 가고 싶어요, 먹을 거예요, 갈 수 있어요, 먹어 봤어요 move as one piece */
      var b1 = cores[k - 1] || "", b2 = cores[k - 2] || "", isL = function (x) { return isH(last(x)) && parts(last(x)).jong === JONG_L; }, back = 0;
      if (k && !st(k - 1)) {
        if (/^(있|싶)/.test(w) && /[가-힣]고$/.test(b1)) back = 1;
        else if (/^(거예요|거에요|겁니다|것입니다|게요)$/.test(w) && isL(b1)) back = 1;
        else if (/^(있|없)/.test(w) && b1 === "수" && isL(b2)) back = 2;
        else if (/^(해요|합니다|돼요|됩니다|했어요)$/.test(w) && /[가-힣]야$/.test(b1)) back = 1;
        else if (/^(봤|봐요|줬|줘요|주세요|주었|드렸)/.test(w) && /[아어해와워려여사내타켜]$/.test(b1)) back = 1;
      }
      if (N - k > 6 || k > 7 || !back && (!p2 || p2.kind === "cop" || adjWord(w) || /^(있|없|아니|싶|같)/.test(w))) return out;
      var chunks = [], cur = [];
      for (j = k + 1; j < N; j++) {
        if (st(j) && j < N - 1) return out;
        cur.push(cores[j]);
        if (ORD_TIME.test(cores[j]) || ORD_HOW.test(cores[j]) || /^(여기|거기|저기)(서)?$/.test(cores[j]) || /^.+(을|를|에|에서|에게|한테|께|하고|랑|와|과|으로|로)$/.test(cores[j]) && !/^(그리고|하지만|그래서|별로|바로|서로|새로|제대로)$/.test(cores[j])) { chunks.push(cur); cur = []; }
        else if (speechLevel(cores[j]) && /(요|니다|다|죠)$/.test(cores[j]) || /(고|서|면|니까|지만|는데)$/.test(cores[j])) return out;
      }
      if (cur.length || !chunks.length) return out;
      var rank = function (ch) { var x = ch[ch.length - 1]; return ORD_TIME.test(x) ? 0 : /(에서|^[여거저]기서)$/.test(x) ? 1 : ORD_HOW.test(x) ? 4 : /[을를]$/.test(x) ? 3 : 2; };
      if (chunks.every(function (ch) { return rank(ch) === 4; })) return out; /* 먹어요 많이 */
      chunks = chunks.map(function (ch, q) { return { c: ch, q: q }; }).sort(function (a, b) { return rank(a.c) - rank(b.c) || a.q - b.q; });
      for (i = k - back; i > 0 && !st(i - 1) && /^(안|못|잘|너무|정말|진짜|아주|많이|매우|꼭)$|[가-힣]게$/.test(cores[i - 1]);) i--;
      /* 사진을 찍었어요 친구와 → 친구와 사진을 찍었어요 */
      k0 = i;
      /* the object / place before the verb joins the sorting: 학교에 가야 해요 내일 → 내일 학교에 가야 해요 */
      for (var back2 = 0; back2 < 2 && i > 0 && !st(i - 1) && /[가-힣](을|를|에|에서|에게|한테|하고|로)$/.test(cores[i - 1]) && !ORD_TIME.test(cores[i - 1]); back2++) {
        for (j = i - 1; j > 0 && !st(j - 1) && i - j < 3 && /(있는|없는|하는|한|운|은|큰|많은|의)$|^(제|내|그|이|저|우리)$/.test(cores[j - 1]);) j--;
        if (j && !/(은|는|이|가|에|에서|도|을|를|에게|한테)$/.test(cores[j - 1]) && !ORD_TIME.test(cores[j - 1])) break;
        chunks.push({ c: cores.slice(j, i), q: -1 - back2 }); i = j;
      }
      chunks.sort(function (a, b) { return rank(a.c) - rank(b.c) || a.q - b.q; });
      if (/^(안|못)$/.test(cores[0])) return out;
      var to = [].concat.apply([], chunks.map(function (x) { return x.c; })).concat(cores.slice(k0, k + 1));
      if (out.some(function (o) { return o.n + o.to.length > i; })) return out;
      out.push({ n: i, to: to, rule: "verbEnd" });
      return out;
    }
    return out;
  }
  function slips(cores, puncts, sit) {
    if (!ADN_BAD) buildSlips();
    var out = [], N = cores.length;
    for (var i = 0; i < N; i++) {
      var c = cores[i], stop = /[.!?,…]/.test(puncts[i] || ""), nx = stop ? "" : cores[i + 1] || "", pv = i && !/[.!?,…]/.test(puncts[i - 1] || "") ? cores[i - 1] : "", nn = nx && !/[.!?,…]/.test(puncts[i + 1] || "") ? cores[i + 2] || "" : "", m;
      if (!c) continue;
      /* 맛있은 빵, 예쁘는 꽃, 맵은 음식 */
      if (nx && own(ADN_BAD, c)) { out.push({ n: i, to: [/^때(에|는|도)?$/.test(nx) && /^어리/.test(c) ? "어릴" : ADN_BAD[c]], rule: "adnShape" }); continue; }
      if (c === "크는" && /^(집|방|가방|차|도시|회사|나라|소리|가게|건물|학교|사이즈|옷|문제)(이|가|을|를|은|는|에|에서|도|예요|이에요)?$/.test(nx)) { out.push({ n: i, to: ["큰"], rule: "adnShape" }); continue; }
      if (c === "길은" && !/^(이|그|저|가는|오는|돌아가는)$/.test(pv) && /^(머리|치마|바지|다리|문장|편지|소매)(가|를|는|도|이|을|은)?$/.test(nx)) { out.push({ n: i, to: ["긴"], rule: "adnShape" }); continue; }
      /* 행복한다 → 행복하다: an adjective takes no -ㄴ다 (2026-12-30) */
      if ((m = c.match(/^(행복|친절|조용|피곤|건강|중요|필요|유명|편리|불편|편안|복잡|심심|깨끗|따뜻|시원|비슷|똑똑|착|이상|특별|부족|충분|다양|위험|안전|간단|가능|불가능|답답|우울|성실|불친절|불행)한다(고|는|면|며)?$/))) { out.push({ n: i, to: [m[1] + "하다" + (m[2] || "")], rule: "formFix" }); continue; }
      /* 가려고 싶어요 → 가고 */
      if (/^싶/.test(nx) && own(SLIP_V.ryeo, c)) { out.push({ n: i, to: [SLIP_V.ryeo[c]], rule: "wantGo" }); continue; }
      /* 가기 때 / 가서 때 → 갈 때, 보기 후에 → 본 후에 (읽기 다음에 쓰기 = names of lessons) */
      if (/^때(에|는|에는|도|마다|부터|까지)?$/.test(nx) && (own(SLIP_V.gi, c) || own(SLIP_V.seo, c))) { out.push({ n: i, to: [own(SLIP_V.gi, c) ? SLIP_V.gi[c][0] : SLIP_V.seo[c]], rule: "whenShape" }); continue; }
      if (/^후에(는)?$/.test(nx) && own(SLIP_V.gi, c) && !/^(읽|듣|쓰|말하|걷|달리)기$/.test(c)) { out.push({ n: i, to: [SLIP_V.gi[c][1]], rule: "whenShape" }); continue; }
      /* 밥을 먹는 후에 → 먹은 후에 (2026-12-30) */
      if (/^후에(는|도)?$/.test(nx) && own(SLIP_V.neun, c)) { out.push({ n: i, to: [SLIP_V.neun[c]], rule: "whenShape" }); continue; }
      /* 수업이 끝났고서 → 끝나고서, 꽂았고 말았다 → 꽂고 말았다 (2026-12-30) */
      if ((m = c.match(/^(.+)고서$/)) && own(SLIP_V.past, m[1])) { out.push({ n: i, to: [SLIP_V.past[m[1]] + "고서"], rule: "stemMix" }); continue; }
      if (/^말았(다|어요|습니다|어|는데|지만|고)?/.test(nx) && (m = c.match(/^(.+)고$/)) && own(SLIP_V.past, m[1])) { out.push({ n: i, to: [SLIP_V.past[m[1]] + "고"], rule: "stemMix" }); continue; }
      /* 맛있 않아요 → 맛있지 않아요 */
      if (/^않/.test(nx) && (MIX_A.indexOf(c) >= 0 || MIX_V.indexOf(c) >= 0 || ADN_A.indexOf(c) >= 0)) { out.push({ n: i, to: [c + "지"], rule: "jiNot" }); continue; }
      /* 늦지 않아 주세요 → 말아; 여기에 앉지 않으세요 → 마세요 (low: without a subject it can be about somebody respected) */
      if (/[가-힣]지$/.test(c) && nx === "않아" && /^(주세요|주십시오|줘|줘요|주시겠어요|주실래요)$/.test(nn)) { out.push({ n: i + 1, to: ["말아"], rule: "malda" }); i++; continue; }
      if (nx === "않으세요" && (m = c.match(/^(.+)지$/)) && !/시$/.test(m[1]) && i + 2 === N && !/\?/.test(puncts[i + 1] || "") && !isDescriptive(m[1]) && !HA_ADJ.test(m[1]) && !adjByPrev(m[1], pv) &&
          !cores.slice(0, i).some(function (x) { return /[가-힣](은|는|이|가|께서|도|고|서|면|지만|는데)$/.test(x) && !/에서$/.test(x) || /^(잘|요즘|별로|거의|전혀|보통|아직|이제|왜)$/.test(x); })) { out.push({ n: i + 1, to: ["마세요"], rule: "malda", conf: "low" }); i++; continue; }
      /* 안 한국 사람이에요 → 한국 사람이 아니에요, 안 공부했어요 → 공부 안 했어요 */
      if (c === "안") {
        var two = COUNTRY.test(nx) && (m = nn.match(WHO_NOUN)), one = !two && (m = nx.match(WHO_NOUN));
        if (two || one) {
          var tail = { "이에요": "아니에요", "예요": "아니에요", "입니다": "아닙니다", "이야": "아니야", "야": "아니야", "이다": "아니다", "다": "아니다", "이었어요": "아니었어요", "였어요": "아니었어요" }[m[2]], subj = m[1] + (hasFinal(last(m[1])) ? "이" : "가");
          out.push({ n: i, to: two ? [nx, subj, tail] : [subj, tail], rule: "notNoun" }); i += two ? 2 : 1; continue;
        }
        if ((m = nx.match(HADA_NOUN))) { out.push({ n: i, to: [m[1], "안 " + m[2]], rule: "anPlace" }); i++; continue; }
      }
      /* 둘 명 → 두 명, 하나 년 → 일 년, 고양이 두 개 → 두 마리, 책 네 개 → 네 권 */
      if (own(FULL_NUM, c) && pv !== "우리" && COUNTERS.test(nx) && !(nx === "살" && /^(거|건|겁|걸|수|것|때|게|만|생각|계획|예정|돈|사람|테)/.test(nn))) { out.push({ n: i, to: [FULL_NUM[c]], rule: "nativeNum" }); continue; }
      if (own(NUM_SINO, c) && /^년(이|을|은|도|동안|간|만에|전에|후에|정도|쯤)?$/.test(nx)) { out.push({ n: i, to: [NUM_SINO[c]], rule: "sinoUnit" }); continue; }
      if (own(NUM_SINO, c) && nx === "분" && /^(기다렸|기다려|걸려|걸렸|걸립|늦었|걸었|쉬었|잤|동안|후에|전에|정도)/.test(nn) && !/(님|손님|분|이|가)$/.test(pv)) { out.push({ n: i, to: [NUM_SINO[c]], rule: "sinoUnit", conf: "low" }); continue; }
      if (ANY_NUM.test(c) && (m = nx.match(/^개(가|를|는|도|예요|만|씩)?$/))) {
        var pet = /^(고양이|강아지|새|물고기|돼지|닭|토끼|원숭이|호랑이)$/.test(pv) || /^(고양이|강아지|토끼|돼지)[가를]$/.test(pv) && /^(있|키|봤|살)/.test(nn), bk = /^(책|소설책|만화책|교과서|잡지|사전|책을)$/.test(pv);
        if (pet) { out.push({ n: i + 1, to: ["마리" + (m[1] || "")], rule: "counterFor" }); i++; continue; }
        if (bk) { out.push({ n: i + 1, to: ["권" + ({ "가": "이", "를": "을", "는": "은", "예요": "이에요" }[m[1]] || m[1] || "")], rule: "counterFor", conf: "low" }); i++; continue; }
      }
      /* 내일에 시험이 있어요 → 내일 (오늘에 와서, 내일에 대해 stay) */
      if ((m = c.match(TIME_NO_E)) && nx && !/^(대|와서|와|이르|이른|비하|비해|관|만족|충실|감사|집중)/.test(nx) && !/(의|한|로운)$/.test(pv)) { out.push({ n: i, to: [m[1]], rule: "timeNoE" }); continue; }
    }
    out = out.concat(partSlips(cores, puncts, out));
    out = out.concat(pairSlips(cores, puncts, out));
    return out.concat(respect(cores, puncts, sit, out));
  }
  /* ---- 2026-12-29, second wrong-sentence test: particle and ending shapes, adverbs, quotes, and words that come in pairs ---- */
  var NOT_IS = { "있어요": "이에요", "있습니다": "입니다", "있었어요": "이었어요", "있어": "이야" };
  /* nouns ending in a consonant that learners join with 로 (난로, 종로, 통로 … are words, so a list) */
  var RO_NOUN = /^(.*(집|역|공항|식당|시장|병원|은행|공원|편의점|학원|백화점|도서관|영화관|한국|일본|중국|미국|영국|부산|대전|손|볼펜|펜|돈|젓가락|숟가락|방|밖|안|앞|왼쪽|오른쪽|쪽|한국말씀|이메일계정))로$/;
  var V_NOUN = "(친구|저|나|너|언니|오빠|누나|엄마|아빠|어머니|아버지|할머니|할아버지|선배|후배|커피|우유|주스|고양이|강아지|남자|여자|가수|배우|의사|아이|학교|회사|버스|택시|기차|의자|바지|모자|과자|치마|야채|채소|딸기|바나나|카메라|휴지|지우개|가족사|동료|식사|나라|목표|변화)";
  var GWA = new RegExp("^(.*" + V_NOUN + ")과$"), IRANG = new RegExp("^(.*(?:친구|언니|오빠|누나|엄마|아빠|선배|후배|커피|우유|주스|가수|배우|의사|학교|회사|버스|택시|기차|의자|바지|모자|과자|치마|야채|채소|딸기|바나나|카메라|휴지|지우개|동료))이랑$");
  var MY_THING = /^(이름|취미|생일|고향|직업|꿈|전공)(은|는|이|가)$/, MY_KIN = /^(동생|남동생|여동생|언니|오빠|누나|형|엄마|아빠|어머니|아버지|부모님|남편|아내|가족)(은|는|이|가)$/;
  var HAE_NOUN = /^(불|부|무|)(필요|중요|유명|친절|피곤|조용|편리|불편|복잡|깨끗|따뜻|시원|특별|가능|똑똑|심심|답답|훌륭|다양)(이에요|예요|이예요|입니다|이었어요|였어요)$/;
  var PAIR = [
    [/^(게임|컴퓨터게임)(을|를)$/, { "놀": "하", "치": "하" }], /* 2026-12-31 */
    [/^(신발|구두|운동화|양말|부츠|슬리퍼|샌들|스타킹)(을|를|도|만)?$/, { "입": "신", "쓰": "신" }],
    [/^(모자|안경|선글라스|마스크|가발)(을|를|도|만)?$/, { "입": "쓰", "신": "쓰" }],
    [/^(반지|장갑)(을|를|도)?$/, { "입": "끼", "신": "끼" }],
    [/^(옷|바지|치마|코트|셔츠|티셔츠|원피스|한복|교복|잠바|스웨터)(을|를|도)?$/, { "신": "입", "쓰": "입" }],
    [/^(피아노|기타|드럼|테니스|탁구|배드민턴|골프)(를|을)$/, { "놀": "치" }],
    [/^(축구|농구|야구|배구|게임|컴퓨터게임|운동|수영)(를|을)$/, { "놀": "하" }],
    [/^(샤워|목욕)(를|을)$/, { "가지": "하" }], [/^(시험)(를|을)$/, { "가지": "보" }],
    [/^(버스|택시|지하철|기차|비행기)(를|을)$/, { "가지": "타" }],
    [/^(꿈)(를|을)$/, { "보": "꾸" }, "low"], [/^(우산)(를|을)$/, { "열": "펴" }, "low"]
  ];
  var PF = null, FIN = null;
  function verbForms(st) {
    var L = parts(last(st)).jong === JONG_L, open = !hasFinal(last(st)), drop = L ? withJongAt(st, 0) : st, n = adnForm(st), i = inf(st), ps = pastStem(st);
    var u = L ? st : /은$/.test(n) ? n.slice(0, -1) + "으" : withJongAt(n, 0), ul = L ? st : withJongAt(u, JONG_L), ud = L ? drop : u;
    var ni = open || L ? withJongAt(drop, JONG_B) + "니" : st + "습니";
    return [i + "요", ps + "어요", ni + "다", ps + "습니다", ps + "어", ps + "다", i, i + "서", st + "고", st + "지만", drop + "는", drop + "는데", ps + "는데", u + "면", ud + "세요", ul, n, st + "지", ps + "고", ud + "니까", ni + "까", ps + "습니까"];
  }
  /* 먹었어요 → 안 먹었어요, 공부했어요 → 공부 안 했어요, 있어요 → 없어요, 알아요 → 몰라요 */
  function negate(v) {
    var m;
    if (/^있(어요|습니다|었어요|었습니다|어|다|네요)$/.test(v)) return v.replace(/^있/, "없");
    m = { "알아요": "몰라요", "압니다": "모릅니다", "알았어요": "몰랐어요", "알아": "몰라" };
    if (own(m, v)) return m[v];
    if ((m = v.match(HADA_NOUN)) && !/^(하고|하는|한|할)/.test(m[2])) return m[1] + " 안 " + m[2];
    if (own(FIN, v) || /^(좋아|싫어)(해요|합니다|했어요|했습니다|해)$/.test(v)) return "안 " + v;
    return null;
  }
  function buildPairs() {
    PF = {}; FIN = {};
    PAIR.forEach(function (p, k) { PF[k] = {}; Object.keys(p[1]).forEach(function (a) {
      var A = verbForms(a), B = verbForms(p[1][a]);
      A.forEach(function (f, q) { if (a !== "가지" || q < 7) PF[k][f] = B[q]; });
    }); });
    MIX_V.concat(["나가", "나오", "들어가", "다니", "끝내", "외우", "고르", "그리", "벗", "신", "자르", "꾸미"]).forEach(function (st) {
      if (/[있없]$/.test(st) || /^(모르|끝나|하|좋아하)$/.test(st)) return;
      var f = verbForms(st); f.slice(0, 7).forEach(function (x) { if (x.length > 1 || x === "가") FIN[x] = st; });
    });
    SLIP_V.want = {}; SLIP_V.su = {}; SLIP_V.dook = {}; SLIP_V.ra = {}; SLIP_V.adv = {}; SLIP_V.th = {};
    MIX_V.concat(["나가", "나오", "들어가", "다니", "끝내", "청소하", "요리하", "운동하", "말하", "전화하", "이야기하", "수영하", "운전하"]).forEach(function (st) {
      if (/[있없]$/.test(st)) return;
      var f = verbForms(st), L = parts(last(st)).jong === JONG_L, open = !hasFinal(last(st)), drop = L ? withJongAt(st, 0) : st;
      SLIP_V.want[f[6]] = st + "고";
      [st, drop + "는", f[6], f[16]].forEach(function (x) { if (x !== f[15] && x !== "하는") SLIP_V.su[x] = f[15]; });
      if (f[6] !== st) SLIP_V.dook[st + "도"] = f[6] + "도";
      var pl = open || L ? withJongAt(drop, JONG_N) : st + "는";
      SLIP_V.ra[pl + "라고"] = pl + "다고"; SLIP_V.th[f[0] + "라고"] = pl + "다고";
    });
    MIX_A.concat(ADN_A, ["조용하", "깨끗하", "친절하", "행복하", "편하", "건강하", "따뜻하"]).forEach(function (st) {
      if (st === "힘드" || st === "좋" || st === "같" || /^(적|배고프|아프|있|없)$/.test(st)) return;
      var n = adnForm(st), i = inf(st); if (!n || !i) return;
      SLIP_V.adv[n] = { "많": "많이", "빠르": "빨리", "조용하": "조용히" }[st] || st + "게";
    });
    MIX_A.concat(ADN_A, ["친절하", "좋"]).forEach(function (st) {
      if (st === "힘드" || /^(있|없)$/.test(st)) return; var i = inf(st); if (!i) return;
      SLIP_V.th[st + "고"] = st + "다고"; SLIP_V.th[i + "요라고"] = st + "다고";
    });
  }
  function geStem(v) { var l = v.slice(0, -1) + withJong(last(v), JONG_L); return !hasFinal(last(v)) && !isVerbStem(v) && isVerbStem(l) ? l : v; } /* 만드 → 만들 */
  var THROUGH = /(인터넷|유튜브|페이스북|인스타그램|블로그|카카오톡|친구|책|영화|드라마|뉴스|전화|이메일|경험|여행|음악|수업|대화|방송|신문|텔레비전|앱|소개|게임|운동|활동|선생님|언니|오빠|누나|동생|부모님)$/;
  function pairSlips(cores, puncts, taken) {
    if (!PF) buildPairs();
    var out = [], N = cores.length, all = cores.join(" ");
    function st(x) { return /[.!?,…]/.test(puncts[x] || ""); }
    function busy(i) { return taken.concat(out).some(function (t) { return t.n <= i && t.n + t.to.length > i; }); }
    function put(i, to, rule, conf, keep) { if (!busy(i)) out.push({ n: i, to: [to], rule: rule, conf: conf || "high", keep: keep || 0 }); }
    for (var i = 0; i < N; i++) {
      var c = cores[i], nx = st(i) ? "" : cores[i + 1] || "", nn = nx && !st(i + 1) ? cores[i + 2] || "" : "", pv = i && !st(i - 1) ? cores[i - 1] : "", m, k, e;
      if (!c || busy(i)) continue;
      /* 2026-12-30, learner sentences. 수업을 1시에 끝나자마자 → 수업이; 규칙으로 밥을 먹어요 → 규칙적으로; 힘이 내지 않아요 → 나지; 건강에 좋아지는 음식 → 좋은 */
      if ((m = c.match(/^(.*(?:수업|회의|시험|공연|방학|경기|콘서트|행사|강의|영화|숙제|일))(을|를)$/)) && hasFinal(last(m[1])) === (m[2] === "을")) {
        for (k = i + 1; k < N && k <= i + 2 && !st(k - 1) && /^(.*[0-9시분]에|늦게|일찍|빨리|벌써|다|이제|방금)$/.test(cores[k]);) k++;
        if (k < N && !st(k - 1) && /^끝(나(?!기)|났|난|납)/.test(cores[k])) { put(i, m[1] + (hasFinal(last(m[1])) ? "이" : "가"), "noObj", "high", m[1].length); continue; }
      }
      /* 라면을 끓었어요 → 끓였어요 (물이 끓었어요 stays); 나 너가 기다렸어 → 너를 (2027-01-02) */
      if ((m = c.match(/^끓었(.*)$/)) && /(라면|물|국|찌개|커피|차|죽|수프|탕|음식|국수|떡국|우유|카레)(을|를)$/.test(pv)) { put(i, "끓였" + m[1], "verbPair", "high"); continue; }
      if (/^(너가|네가)$/.test(c) && /^(나|나는|난|내가|저|저는)$/.test(pv) && /^(기다[려렸리릴]|사랑[해했하]|좋아[해했하]|믿[어었는])/.test(/^(많이|정말|진짜|계속|너무|오래)$/.test(nx) ? nn : nx)) { put(i, "너를", "transObj", /^(나|나는|난)$/.test(pv) ? "high" : "low"); continue; }
      /* 김밥을 불고기보다 더 건강해요 → 김밥이 (김밥을 불고기보다 더 좋아해요 stays); the end has to be an adjective */
      if ((m = c.match(/^(.+)(을|를)$/)) && hasFinal(last(m[1])) === (m[2] === "을") && (/[가-힣]{2,}보다$/.test(nx) || /^(이|그|저|제|내|우리|다른)$/.test(nx) && /[가-힣]{2,}보다$/.test(nn)) && MIX_V.indexOf(m[1]) < 0) {
        for (k = /보다$/.test(nx) ? i + 2 : i + 3; k < N && k <= i + 6 && !st(k - 1); k++) {
          var ae = cores[k].replace(/(요|서|고|지만|니까)$/, "");
          if (adjWord(cores[k]) || /^(.*(건강|편리|편|중요|유명|간단|복잡|시원|따뜻|깨끗|조용|친절|피곤|특별|다양|비슷|위험|안전))(해|했어|합니다|하다|했다|했습니다|하지만|하고|하니까)$/.test(cores[k].replace(/요$/, "")) || /^(커|컸어|작아|싸|비싸|비쌌어|길어|짧아|쉬워|어려워|매워|달아|짜|빨라|예뻐)$/.test(ae)) { put(i, m[1] + (hasFinal(last(m[1])) ? "이" : "가"), "adjSubj", "high", m[1].length); break; }
          if (!/^(더|훨씬|조금|좀|많이|아주|훨신|안|[가-힣]*에|[0-9]+|[일이삼사오육칠팔구십백천만]+|열량|칼로리|가격)$/.test(cores[k])) break;
        }
        if (busy(i)) continue;
      }
      if (c === "규칙으로" && !/^(이|그|저|새|같은|다른|어떤|무슨|학교|회사|기숙사)$|[은는한운된]$|의$/.test(pv) && /^(밥을|식사를|식사|생활|운동|먹|자고|자요|잠을|일어나|살아|약을)/.test(nx)) { put(i, "규칙적으로", "advForm", "high"); continue; }
      if (c === "내지" && pv === "힘이" && /^(않|못)/.test(nx)) { put(i, "나지", "verbPair", "high"); continue; }
      if (c === "좋아지는" && /^(건강|몸|피부|눈)에$/.test(pv) && /^(음식|운동|과일|차|채소|야채|약|습관|것|생활|재료|물|요리)(이|가|을|를|은|는|도|들을|들이|이에요|예요|입니다)?$/.test(nx)) { put(i, "좋은", "feelGood", "high"); continue; }
      /* --- particles --- */
      if ((m = c.match(/^(.+)로으로$/))) { put(i, m[1] + "로", "partShape", "high", m[1].length); continue; }
      if ((m = c.match(/^(.*[가-힣])으로$/)) && (!hasFinal(last(m[1])) || parts(last(m[1])).jong === JONG_L) && (m[1].length > 1 ? !/(모으|만들|배우|만나)$/.test(m[1]) : /[칼차배발코물불말글길]/.test(m[1]))) { put(i, m[1] + "로", "partShape", "high", m[1].length); continue; }
      if ((m = c.match(/^(.*[가-힣]들)이처럼$/)) || (m = c.match(/^(.*(?:국|나라|일본|서울))에처럼$/))) { put(i, m[1] + "처럼", "partShape", "high", m[1].length); continue; } /* 사람들이처럼, 한국에처럼 (2026-12-31) */
      if (/^지금까지/.test(nx) && (m = c.match(/^(.*(?:월|년|작년|어제|때))에서$/))) { put(i, m[1] + "부터", "partShape", "high", m[1].length); continue; } /* 9월에서 지금까지 */
      /* 코치가 저에게 많이 가르쳤고 → 저를 (teacher, 2026-12-31): nothing is taught in the sentence, so the person is the object. 가르쳐 주다 and 한국어를 … stay */
      if ((m = c.match(/^(저|나|우리|저희|학생|학생들|아이들|친구|친구들|동생)(에게|한테)$/)) && /^가르(쳤|칩|친다|쳐요)/.test(/^(많이|열심히|잘|정말|계속|항상|친절하게)$/.test(nx) ? nn : nx) &&
          !cores.slice(0, i).some(function (x) { return /[을를]$/.test(x); })) { put(i, m[1] + (hasFinal(last(m[1])) ? "을" : "를"), "frMeet", "high", m[1].length); continue; }
      /* SNS으로 → SNS로, AI으로 → AI로; L, M, N, R end in a consonant sound (홈으로) but R / L take 로 */
      if ((m = c.match(/^([A-Z]{1,6})으로$/)) && !/[MN]$/.test(m[1])) { put(i, m[1] + "로", "partShape", "high", m[1].length); continue; }
      /* 서쪽으로 있어요 → 서쪽에 (low) */
      if ((m = c.match(/^((?:동|서|남|북|오른|왼|앞|뒤|옆)쪽)으로$/)) && /^있(어요|습니다|다|어)$/.test(nx)) { put(i, m[1] + "에", "frAt", "low", m[1].length); continue; }
      if ((m = c.match(RO_NOUN))) { put(i, m[1] + "으로", "partShape", "high", m[1].length); continue; }
      if (nx && (m = c.match(/^([가-힣]+[가-힣])와$/)) && hasFinal(last(m[1])) && !/^(지금|오늘|내일|매일|일찍|처음|정말|다음|이번|방금|갑자기|혼자만)$/.test(m[1])) { put(i, m[1] + "과", "partShape", "high", m[1].length); continue; }
      if (nx && (m = c.match(GWA))) { put(i, m[1] + "와", "partShape", "high", m[1].length); continue; }
      if ((m = c.match(IRANG))) { put(i, m[1] + "랑", "partShape", "high", m[1].length); continue; }
      if (nx && (m = c.match(/^([가-힣]+[가-힣])랑$/)) && hasFinal(last(m[1])) && !/^(.*신|명|방|풍|낭)$/.test(m[1])) { put(i, m[1] + "이랑", "partShape", "high", m[1].length); continue; }
      /* 이야기하처럼, 이야기하는처럼 → 이야기하는 것처럼 (2026-12-29, learner sentences) */
      if ((m = c.match(/^(.+하)는?처럼$/)) && !/^(.*지하|부하|신하|귀하)$/.test(m[1])) { put(i, m[1] + "는 것처럼", "likeHow", "high", m[1].length); continue; }
      /* 학교에게 → 학교에: a place or an organization takes 에 (2026-12-29, learner sentences 3) */
      if ((m = c.match(/^(.*(?:학교|회사|병원|은행|정부|도시|나라|가게|식당|대사관|우체국|경찰서|구청|시청|사회|환경|건강|도서관))에게(는|도)?$/)) && !/^(가|갔|간|갈|갑|와|왔|오|온|올|옵|다녀|다니)/.test(nx)) { put(i, m[1] + "에" + (m[2] || ""), "thingE", "high", m[1].length); continue; }
      /* 가르치는 게보다 → 것보다 (나는 게보다 새우를 = a crab) */
      if (c === "게보다" && /.는$/.test(pv) && !/^(나|저|너|우리|저희|누나|언니|오빠)는$/.test(pv) && (isVerbStem(pv.slice(0, -1)) || isVerbStem(pv.slice(0, -2) + withJong(pv.charAt(pv.length - 2), JONG_L)))) { put(i, "것보다", "geBoda"); continue; }
      /* 쌓이는게 마련이다 → 쌓이게 (the spaced form is below, joinTwo) */
      if ((m = c.match(/^(.+)는게$/)) && /^마련(이|입)/.test(nx)) { put(i, geStem(m[1]) + "게", "geMaryeon", "high", m[1].length); continue; }
      /* 익숙하는지 → 익숙한지 */
      if ((m = c.match(/^(익숙|중요|필요|행복|편안|편리|불편|친절|유명|건강|안전|위험|복잡|간단|조용|깨끗|피곤|심각|충분|부족|비슷|가능|불가능|정확|적당|다양|특별|이상|똑똑|성실)하는지(는|가|도|를|에)?$/))) { put(i, m[1] + "한지" + (m[2] || ""), "adjAdn", "high", m[1].length); continue; }
      /* SNS 통해서, 친구 통해서 → 를 통해서 */
      /* 이상한 느낌 듭니다 → 느낌이 (2026-12-30) */
      if (c === "느낌" && !st(i) && /^(듭니다|들었습니다|든다|들었다|들어요|들었어요)$/.test(nx)) { put(i, "느낌이", "noObj", /요$/.test(nx) ? "low" : "high", 2); continue; }
      if (/^통(해|해서|하여|한)$/.test(nx) && (/[A-Za-z]$/.test(c) || THROUGH.test(c))) { put(i, c + (/[LMNRlmnr]$/.test(c) || hasFinal(last(c)) ? "을" : "를"), "through", "high", c.length); continue; }
      /* 머리를 아파서 → 머리가, 먹고 전에 → 먹기 전에, 한국에 오는 지 일 년 됐어요 → 온 지, 문을 닫아서 주세요 → 닫아, 열 시 자요 → 열 시에, 할 수 몰라요 → 할 줄 (2027-01-01) */
      if ((m = c.match(/^(배|머리|목|눈|다리|허리|손|발|어깨|무릎|팔|귀|등|가슴|몸|이|손목|발목)(을|를)$/)) && !st(i) && /^(아파|아프|아팠|아픕)(?!게)/.test(/^(너무|많이|조금|좀|정말|계속|갑자기|자주)$/.test(nx) && !st(i + 1) ? nn : nx)) { put(i, m[1] + (hasFinal(last(m[1])) ? "이" : "가"), "adjSubj", "high", m[1].length); continue; }
      if (/^전에(는|도)?$/.test(nx) && !/던$|^(말한|만난|본|산|간|배운|먹은|일한|다닌)$/.test(nn) && !st(i) && (m = c.match(/^(먹|자|가|오|마시|보|읽|입|씻|나가|나오|일어나|만나|사|타|시작하|출발하|도착하|공부하|운동하|일하|결혼하|졸업하|요리하|샤워하)고$/))) { put(i, m[1] + "기", "giBefore", "high"); continue; }
      if (nx === "지" && !st(i) && /^(벌써|이제|거의|약|[0-9].*|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|일|이|삼|사|오|육|칠|팔|구|십|몇|얼마|일주일|하루|오래)$/.test(nn) && /^(됐|되었|지났|돼|됩)/.test(cores[N - 1]) && (m = { "오는": "온", "사는": "산", "배우는": "배운", "공부하는": "공부한", "시작하는": "시작한", "만나는": "만난", "결혼하는": "결혼한", "일하는": "일한", "다니는": "다닌", "가는": "간", "먹는": "먹은", "졸업하는": "졸업한", "이사하는": "이사한" }[c])) { put(i, m, "jiPast", "high"); continue; }
      if (/^(닫아|열어|켜|꺼|기다려|말해|보여|읽어|빌려|들려|고쳐|바꿔|청소해|설명해|이야기해)서$/.test(c) && !st(i) && /^(주세요|주십시오|줘|줘요|주시겠어요)$/.test(nx)) { put(i, c.slice(0, -1), "juda", "high"); continue; }
      if (((/^(시|반)$/.test(c) && /^(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|열한|열두|시|[0-9]+)$/.test(pv)) || /^([0-9]+|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|열한|열두)시$/.test(c)) && !st(i) && i < N - 1 && /^(일어나|일어났|일어납|자요|잤|잡니다|도착|출발|끝나|끝났|끝납|시작해|시작했|시작합|만나|만났|만납)/.test(nx)) { put(i, c + "에", "timeE", "low", c.length); continue; }
      if (c === "수" && !st(i) && pv && isH(last(pv)) && parts(last(pv)).jong === JONG_L && /^(몰라|모르|모릅|몰랐|알아요|압니다)/.test(nx)) { put(i, "줄", "julAlda", "high"); continue; }
      if (c === "싶어서" && /^(해요|했어요|합니다|했습니다)$/.test(nx) && !cores.slice(0, i).some(function (x) { return /^(저는|나는|제가|내가|저도|나도|전|난)$/.test(x); })) { put(i, "싶어", "wantSay"); continue; }
      if (c === "물가" && !st(i) && /^(필요|차가|뜨거|시원|없어|없습|나와|나왔|맛있)/.test(nx)) { put(i, "물이", "subj", "low", 1); continue; }
      /* 스트레스가 풀 수 없었다 → 스트레스를. 스트레스가 풀려요 / 풀리다 is right */
      /* 힘이 받을 수 없다 → 힘을, 시간이 같이 보내면 → 시간을, 것 의미한다 → 것을, 닭고기를 놓이다 → 놓는다 (2026-12-30) */
      if ((m = c.match(/^(힘|도움|관심|위로|용기|사랑|칭찬|교육|느낌|인상|감동|상처)(이|가)$/)) && !st(i) && /^받(을|아|아서|아요|았어요|았다|았습니다|고|으면|습니다|는다|지)$/.test(nx)) { put(i, m[1] + (hasFinal(last(m[1])) ? "을" : "를"), "frObj", "high", m[1].length); continue; }
      /* 가능성이 줄일 수 있다 → 가능성을, 수업을 결석하다 → 수업에, 충분한 입다 → 충분히 (2027-01-01) */
      if (/^(가능성|비용|위험|부담|쓰레기|스트레스|소비|낭비|피해|사용량|체중)[이가]$/.test(c) && !st(i) && /^줄(이(는|고|기|려고|면|며|지|자)|일|여|여서|여야|였다|였어요|였습니다|입니다|인다)$/.test(nx)) { put(i, c.slice(0, -1) + (hasFinal(last(c.slice(0, -1))) ? "을" : "를"), "frObj", "high", c.length - 1); continue; }
      if (/^(수업|학교|회의|모임|강의|훈련)[을를]$/.test(c) && !st(i) && /^결석(하|해|했|한|할|합)/.test(nx)) { put(i, c.slice(0, -1) + "에", "frAt", "high", c.length - 1); continue; }
      if (c === "충분한" && !st(i) && /^(입|먹|자|쉬|쉴|쉰|마시|마셔|생각하|생각해|준비하|준비해|연습하|연습해)(고|어|어서|으면|면|어야|야|서|자|지|요|어요|었어요|었다)?$/.test(nx) && nx !== "자" && nx !== "쉬") { put(i, "충분히", "advForm", "high"); continue; }
      if (c === "시간이" && !st(i)) {
        var tv = /^(같이|함께|많이|잘|즐겁게|재미있게|행복하게)$/.test(nx) && !st(i + 1) ? nn : nx;
        if (/^(보내면|보내고|보내서|보내요|보냅니다|보낸다|보냈어요|보냈다|보냈습니다)$/.test(tv)) { put(i, "시간을", "frObj", "high", 2); continue; }
      }
      if (c === "것" && !st(i) && /^의미(한다|합니다|해요|했다|했어요|하고|하지만)$/.test(nx)) { put(i, "것을", "frObj", "high", 1); continue; }
      if (c === "놓이다" && i > 0 && (st(i) || i === N - 1) && !st(i - 1) && /[을를]$/.test(cores[i - 1])) { put(i, "놓는다", "catchAct", "high", 1); continue; }
      /* 영화표를 더 쌉니다 → 영화표가, 버그맨의 나오는 영화 → 버그맨이 (2026-12-31) */
      if ((m = c.match(/^(.*(?:표|티켓|학비|커피값|월세|택시|버스|과일))(을|를)$/)) && /^(더|훨씬|제일|가장|너무|아주)$/.test(nx) && /^비?(싸|싸요|쌉니다|싸다|쌌어요)$/.test(nn)) { put(i, m[1] + (hasFinal(last(m[1])) ? "이" : "가"), "adjSubj", "high", m[1].length); continue; }
      if ((m = c.match(/^(.{2,})의$/)) && nx === "나오는" && /^(영화|드라마|프로그램|방송|광고|공연|뮤직비디오)/.test(nn) && !/(영화|드라마|책|노래|소설|이야기|만화|방송)$/.test(m[1])) { put(i, m[1] + (hasFinal(last(m[1])) ? "이" : "가"), "frSubj", "high", m[1].length); continue; }
      /* 일이 때문에, 일을 때문에, 목소리가 때문에 → 일 때문에 (2026-12-31); 아이 때문에, 고양이 때문에 stay */
      if (/^때문(에|이)/.test(nx) && !st(i) && ((m = c.match(/^(일|열|.*생활|돈|시간|비|눈|시험|병|스트레스|날씨|목소리|회사|숙제|공부|감기|성격|건강|소음|기침|두통|수업|음식|여행|결혼|한국어|언어)(을|를|이|가)$/)))) { put(i, m[1], "becauseN", "high"); continue; }
      /* 저는 부모님이 같이 가요 → 부모님과 (low: 부모님이 같이 가면 좋겠어요 is right) */
      if (/^(저는|나는)$/.test(cores[i - 1] || "") && !st(i) && /^(같이|함께)$/.test(nx) && (m = c.match(/^(부모님|친구|가족|동생|언니|오빠|누나|형|남편|아내)(이|가)$/)) && !/(좋겠|좋아요|좋습니다)/.test(cores.join(" "))) { put(i, m[1] + (hasFinal(last(m[1])) ? "과" : "와"), "withPerson", "low", m[1].length); continue; }
      /* 소리를 나면서 먹어요 → 내면서, 소화의 도움이 된다 → 소화에 (2026-12-31) */
      if (/^(소리|냄새|연기)를$/.test(c) && !st(i) && /^나(면서|면|고|며)$/.test(nx)) { put(i + 1, "내" + nx.slice(1), "verbPair"); continue; }
      if (/^(소화|건강|공부|생활|연습|이해|다이어트|발전|회복|취업|성장|학습)의$/.test(c) && /^(큰|많은)?도움(이|은|도)$/.test(nx) && /^(되|돼|된|됐|됩|될|안|많이)/.test(nn)) { put(i, c.slice(0, -1) + "에", "spellWord", "high", c.length - 1); continue; }
      /* 밥을 먹을 경우가 많다 → 먹는 경우가 (2026-12-31) */
      if (/^경우(가|도)$/.test(nx) && /^(많|자주|종종|거의|적)/.test(nn) && !st(i)) { if (!ADN_BAD) buildSlips(); if (own(SLIP_V.ulneun, c)) { put(i, SLIP_V.ulneun[c], "adnPres", "low"); continue; } }
      if (c === "스트레스가" && (/^(풀고|풀기|풀면|풀어요|풀었어요|풀었다|풀었습니다|풀어야|풉니다|푼다|푸는|풀어)$/.test(nx) || (nx === "풀" && /^수/.test(nn)))) { put(i, "스트레스를", "transObj", "high", 4); continue; }
      if ((m = c.match(/^(.+)하고랑$/))) { put(i, m[1] + "하고", "partShape", "high", m[1].length); continue; }
      if (!/전에부터$/.test(c) && (m = c.match(/^(.+)(에|까지)부터$/))) { put(i, m[1] + "부터", "partShape", m[2] === "에" ? "high" : "low", m[1].length); continue; }
      if ((m = c.match(/^(저|나|너|우리|.*친구|.*선생님|엄마|아빠|.*동생|.*사람)의(의|와|과|랑|하고)$/))) { put(i, m[1] + (m[2] === "과" || m[2] === "와" ? (hasFinal(last(m[1])) ? "과" : "와") : m[2]), "partShape", "high", m[1].length); continue; }
      /* 저 이름은 → 제, 나 친구가 왔어요 → 내 (low; 저 언니 = that woman; 저 동생이 있어요 is fine) */
      if (/^(저|나)$/.test(c) && nx && !/\?/.test(puncts[N - 1] || "")) {
        if (MY_THING.test(nx) || ((MY_KIN.test(nx) || (c === "나" && /^친구(가|는)$/.test(nx))) && !/(있|없|많|생겼|보고|필요|좋|싫)/.test(cores.slice(i + 2).join(" ")))) { put(i, c === "저" ? "제" : "내", "myForm", MY_THING.test(nx) ? "high" : "low"); continue; }
      }
      /* --- endings --- */
      if ((m = c.match(/^(.*[가-힣])니까서$/))) { put(i, /이$/.test(m[1]) ? m[1] + "라서" : m[1] + "니까", "stemMix"); continue; }
      if ((m = c.match(/^(학생|대학생|고등학생|외국인|직장인|회사원|선생님|휴일|주말|방학|생일|공휴일|사람|여름|겨울|봄|가을|월요일|일요일|토요일)이서$/))) { put(i, m[1] + "이라서", "iraseo"); continue; }
      if (/^싶/.test(nx) && own(SLIP_V.want, c)) { put(i, SLIP_V.want[c], "wantGo"); continue; }
      if (/^싶어요$/.test(c) && /^(해요|했어요|합니다|했습니다|하세요)$/.test(nx)) { put(i, "싶어", "wantSay"); continue; }
      if (/^싶(어요|습니다|어)$/.test(c) && /^(선생님|의사|가수|배우|간호사|요리사|경찰|통역사|번역가|작가|디자이너|회사원|모델|아이돌|유튜버)(이|가)$/.test(pv)) { put(i, "되고 " + c, "wantGo", "low"); continue; }
      if (/^수(는|도|밖에)?$/.test(nx) && /^(있|없)/.test(nn)) {
        if (own(SLIP_V.su, c)) { put(i, SLIP_V.su[c], "suShape"); continue; }
        if ((m = c.match(/^([가-힣]{2,})(하|해)$/))) { put(i, m[1] + "할", "suShape"); continue; }
      }
      if (/^(돼|되|됩|될|괜찮)/.test(nx) && own(SLIP_V.dook, c)) { put(i, SLIP_V.dook[c], "stemMix"); continue; }
      if (/^(도와|가르쳐|알려)서$/.test(c) && /^(줬|주세|줘|주셨|주었|줄)/.test(nx)) { put(i, c.slice(0, -1), "juda"); continue; }
      if (/[아어해와워여려셔가나사타]야$/.test(c) && /^있(어요|습니다|었어요|었습니다)$/.test(nx) && !busy(i + 1)) { put(i + 1, { "있어요": "해요", "있습니다": "합니다", "있었어요": "했어요", "있었습니다": "했습니다" }[nx], "mustHae"); i++; continue; }
      if (c === "줄" && pv && isH(last(pv)) && parts(last(pv)).jong === JONG_L && /^(있|없)(어요|습니다|어|다|었어요)$/.test(nx)) {
        put(i + 1, { "있어요": "알아요", "있습니다": "압니다", "있어": "알아", "있다": "안다", "있었어요": "알았어요", "없어요": "몰라요", "없습니다": "모릅니다", "없어": "몰라", "없다": "모른다", "없었어요": "몰랐어요" }[nx], "julAlda"); i++; continue;
      }
      if ((m = c.match(/^(.*[가-힣])게(요?)$/)) && parts(last(m[1])).jong === JONG_L && /\?/.test(puncts[i] || "") && cores.slice(0, i).some(function (x) { return /^(우리|같이|함께)$/.test(x); })) { put(i, m[1] + "까" + m[2], "kkayo"); continue; }
      if ((m = c.match(HAE_NOUN))) { put(i, m[1] + m[2] + ({ "입니다": "합니다", "이었어요": "했어요", "였어요": "했어요" }[m[3]] || "해요"), "haeNoun"); continue; }
      /* --- adverbs: 글씨를 예쁜 썼어요 → 예쁘게; 많이 사람이 → 많은 (low) --- */
      if (own(SLIP_V.adv, c) && nx && !(pv && !st(i - 1) && own(FR_THING, pv)) /* 책 재미있는 샀어요: a word order mix-up, not 재미있게 */ && (own(FIN, nx) && !HADA_NOUN.test(nx) && !/^(사|가|가요|사요|보|자)$/.test(nx) || (/^(많은|조용한|깨끗한|빠른)$/.test(c) && HADA_NOUN.test(nx) && !/^일/.test(nx)) || /^(말해|말하)/.test(nx))) { put(i, SLIP_V.adv[c], "advForm"); continue; }
      if (c === "많이" && /^(사람|친구|학생|나라|외국인|손님|관광객)(들)?(이|가|을|를)$/.test(nx)) { put(i, "많은", "advForm", "low"); continue; }
      /* --- quotes --- */
      if ((m = c.match(/^(.*[있없])는다고$/))) { put(i, m[1] + "다고", "quote"); continue; }
      if ((m = c.match(/^(.+)이다고$/)) && hasFinal(last(m[1])) && !/^(.*(높|붙|죽|먹|줄|속|벌|직|녹|들|쌓))$/.test(m[1])) { put(i, m[1] + "이라고", "quote"); continue; }
      if ((m = c.match(/^(.*(?:의사|가수|배우|친구|남자|여자|요리사|간호사|아이|학교|회사))이다고$/))) { put(i, m[1] + "라고", "quote"); continue; }
      if (own(SLIP_V.ra, c)) { put(i, SLIP_V.ra[c], "quote"); continue; }
      if (/^생각(해요?|합니다|했어요?|했습니다|한다)$/.test(nx)) {
        if (own(SLIP_V.th, c)) { put(i, SLIP_V.th[c], "quote"); continue; }
        if ((m = c.match(/^([가-힣]{2,})해요라고$/))) { put(i, m[1] + (HA_ADJ.test(m[1] + "하") ? "하다고" : "한다고"), "quote"); continue; }
        if ((m = c.match(/^(.+)(이에요|예요)라고$/))) { put(i, m[1] + (m[2] === "예요" ? "라고" : "이라고"), "quote"); continue; }
      }
      /* --- words that go with a negative --- */
      if (!/\?/.test(puncts[N - 1] || "")) {
        for (e = i; e < N - 1 && !/[.!?…]/.test(puncts[e] || ""); e++);
        if (e > i && !busy(e)) {
          var mid = cores.slice(i + 1, e), neg = null;
          var clean = !/(^| )(안|못)( |$)|못하|못한|못했|없|않|모르|모른|몰라|몰랐|아니|싫/.test(cores.slice(i + 1, e + 1).join(" ")) && !mid.some(function (x) { return /(고|서|면|지만|는데|니까|려고|러|도록|기|다가)$/.test(x) && !/에서$/.test(x) || /[,]/.test(x); }) && !cores.slice(i, e).some(function (x, q) { return /,/.test(puncts[i + q] || ""); });
          if (clean) {
            if (/^.+밖에$/.test(c) && !/^(문|창|창문|집|방|교실|건물|성|대문|현관)밖에$/.test(c) && e === i + 1) neg = negate(cores[e]);
            else if (/^(아무도|아무것도|전혀)$/.test(c) || (c === "별로" && /^(좋아|있|재미있|먹|마[셔시]|가|봐|만나)/.test(cores[e])) || (c === "번도" && pv === "한")) neg = negate(cores[e]);
            else if (c === "아직" && /^(먹|읽|봤|갔|했|끝냈|샀|만났|마셨|배웠|공부했|숙제했|운동했)(었)?(어요|습니다|어)$/.test(cores[e])) neg = negate(cores[e]) || (/^했/.test(cores[e]) ? "안 " + cores[e] : null);
            if (neg) { put(e, neg, "negPair", c === "아직" ? "low" : "high"); continue; }
          }
        }
      }
      /* --- the verb that goes with this thing: 신발을 신다, 모자를 쓰다, 피아노를 치다 --- */
      if (nx) for (k = 0; k < PAIR.length; k++) {
        if (!PAIR[k][0].test(c)) continue;
        for (e = i + 1; e < N && P_ADV.test(cores[e]) && !st(e);) e++;
        if (e < N && own(PF[k], cores[e]) && !busy(e)) put(e, PF[k][cores[e]], "verbPair", PAIR[k][2]);
        break;
      }
    }
    return out;
  }

  /* Particles that the verb right after them rules out (2026-12-29, second half of the wrong-sentence test). Only where the words
     themselves decide it; 캐나다에 왔어요, 월요일에서 금요일까지, 배가 아프니까 갔어요 can be right and are left alone. */
  var KIN = /^(친구|남자친구|여자친구|엄마|아빠|언니|오빠|누나|형|동생|여동생|남동생|어머니|아버지|부모님|선생님|할머니|할아버지|선배|후배)$/;
  var P_ADV = /^(너무|더|제일|가장|정말|진짜|아주|좀|잘|많이|조금|안|못|자주|매일|항상|보통|가끔|빨리|열심히|다|같이|혼자)$/;
  function partSlips(cores, puncts, taken) {
    var out = [], N = cores.length;
    function st(x) { return /[.!?,…]/.test(puncts[x] || ""); }
    function put(i, stem, to, rule, card, conf) { out.push({ n: i, to: [stem + to], rule: rule, card: card, conf: conf, keep: stem.length }); }
    for (var i = 0; i < N; i++) {
      var c = cores[i], m, k, q; if (!c) continue;
      if (taken.some(function (t) { return t.n <= i && t.n + t.to.length > i; })) continue;
      /* 누구가 거예요 → 누구, 누구가 왔어요 → 누가 */
      if (c === "누구가") { out.push({ n: i, to: [/^(거|것|가방|책|차|집|옷)/.test(cores[i + 1] || "") && !st(i) ? "누구" : "누가"], rule: "whoForm" }); continue; }
      /* 친구들은과 → 친구들과 */
      if (/^집들이(도|에|과|의|하고)$/.test(c)) continue;
      if ((m = c.match(/^(.*들)(은|이|을)(과|도|에게|한테|의|하고)$/))) { put(i, m[1], m[3], "dblPart", null, "high"); continue; }
      if (st(i) || i === N - 1) continue;
      /* 음식을 사진을 찍어요 → 음식 사진을; 하는 것을 등이 있다 → 것 등이 (2026-12-30) */
      if ((m = c.match(/^(.+)(을|를)$/)) && hasFinal(last(m[1])) === (m[2] === "을") && MIX_V.indexOf(m[1]) < 0 && MIX_A.indexOf(m[1]) < 0 && /^사진을$/.test(cores[i + 1]) && !st(i + 1) && /^(찍|찰칵)/.test(cores[i + 2] || "")) { put(i, m[1], "", "dblObj", null, "high"); continue; }
      /* 친구들과 가족 함께 → 가족과 함께 (온 가족 함께, 가족 함께 stay) (2026-12-30) */
      if (i && !st(i - 1) && /^(가족|가족들|친구|친구들|부모님|선생님|동생|형|언니|오빠|누나|엄마|아빠|어머니|아버지|남편|아내)$/.test(c) && /[가-힣](과|와|하고|랑)$/.test(cores[i - 1]) && !/^(와|하고)$/.test(cores[i - 1]) && /^(함께|같이)$/.test(cores[i + 1])) { put(i, c, hasFinal(last(c)) ? "과" : "와", "withPerson", "hago-rang", "high"); continue; }
      /* 부모님 함께 → 부모님과 함께 (가족 함께, 엄마 아빠 함께 stay) (2026-12-30) */
      if (/^(부모님|선생님|할머니|할아버지|어머니|아버지|엄마|아빠|친구|친구들|동생|언니|오빠|누나|남편|아내)$/.test(c) && cores[i + 1] === "함께" && !(i && (st(i - 1) || KIN.test(cores[i - 1]) || /^(온|모든|여러|두|세|네)$/.test(cores[i - 1])))) { put(i, c, hasFinal(last(c)) ? "과" : "와", "withPerson", "hago-rang", "high"); continue; }
      /* 건강 위해서 → 건강을 위해서 */
      if (/^위(해|해서|하여|한)$/.test(cores[i + 1]) && /^(건강|가족|친구|친구들|미래|꿈|공부|취업|취직|성공|행복|사랑|나라|부모님|환경|사회|자신|시험|합격|발전|여행|아이|아이들|학생|학생들|사람들|목표|결혼|평화)$/.test(c)) { put(i, c, hasFinal(last(c)) ? "을" : "를", "frObj", "eul-reul", "high"); continue; }
      /* 한국에는 밥을 먹을 때 … → 한국에서는 (학교에는 밥을 먹을 곳이 있어요 stays) */
      if ((m = c.match(/^(.+)에는$/)) && PLACES.test(m[1]) && /(밥|빵|아침|점심|저녁|고기|음식|김치|라면|국수|커피|차|술)(을|를)$/.test(cores[i + 1]) && !st(i + 1) &&
          (/^(먹을|마실)$/.test(cores[i + 2] || "") && !st(i + 2) && /^때(는|에|에는|마다)?$/.test(cores[i + 3] || "") || i + 3 === N && /^(먹|마시|마셔|마십|마셨|마신다)(어요|었어요|습니다|었습니다|는다|었다|어|었어|요|니다|다)?$/.test(cores[i + 2] || ""))) { put(i, m[1], "에서는", "place", "e-eseo", "high"); continue; }
      if (c === "것을" && /^등(이|을|은|의|도)$/.test(cores[i + 1])) { put(i, "것", "", "partShape", null, "high"); continue; }
      for (k = i + 1; k < N && P_ADV.test(cores[k]) && !st(k);) k++;
      if (k >= N) continue;
      var v = cores[k], v2 = st(k) ? "" : cores[k + 1] || "", v3 = v2 && !st(k + 1) ? cores[k + 2] || "" : "";
      /* 교회에는 기도하고 … → 교회에서는 (학교에는 공부하고 싶은 학생이 많아요, 집에는 운동하고 갔어요 stay) (2026-12-30) */
      if ((m = c.match(/^(.+)에는$/)) && k === i + 1 && (PLACES.test(m[1]) || /^(교회|성당|운동장|수영장|체육관|독서실|놀이터)$/.test(m[1])) &&
          /^(기도|공부|운동|일|쇼핑|수영|요리|청소|산책|노래|게임|연습|식사|숙제|농구|축구)(하고|하면서|해요|했어요|합니다|했습니다|한다|했다)$/.test(v)) {
        for (q = k + 1; q < N && !(q > k + 1 && st(q - 1)) && !/^(싶|가|갔|갑|간|갈|오|왔|와|온|옵|올|들어|돌아|도착|다니|다녀|다녔|있|없|많)/.test(cores[q]);) q++;
        if (!/(하고|하면서)$/.test(v) || q >= N || st(q - 1)) { put(i, m[1], "에서는", "place", "e-eseo", "high"); continue; }
      }
      /* 아침밥을 후에 테니스를 치러 가요 → 아침밥을 먹은 후에 (밥을 후에 먹을게요, 빵을 후에 샀어요 stay) (2026-12-30) */
      if ((m = c.match(/^(.*밥|.*빵|고기|라면|.*국수|냉면|피자|치킨|아침|점심|저녁|커피|우유|주스|맥주|소주|술)(을|를)$/)) && /^후에(는)?$/.test(v) && k === i + 1 && !st(k)) {
        var rest = []; for (q = k + 1; q < N; q++) { rest.push(cores[q]); if (st(q)) break; }
        if (rest.length > 1 && rest.some(function (x) { return /[가-힣](을|를|에|에서|로|러)$/.test(x); }) && !rest.some(function (x) { return /^(먹|마시|마셔|마셨|마신|마실|마십|드시|드셨|드세|드실|사(?!진|무|람)|산(?!책)|살|샀|삽|만들|만드|만든|만듭|시키|시켜|시켰|시킬|주문|준비|주|줘|줬|준|줄|드리|드려|드렸|가져|갖|보내|보냈|팔|요리|끓|굽|구워|넣|나눠|배달|받)/.test(x); })) {
          out.push({ n: k, to: [(/^(커피|우유|주스|맥주|소주|술)$/.test(m[1]) ? "마신 " : "먹은 ") + v], rule: "whenShape", conf: "low" }); continue;
        }
      }
      /* 엄마에게서 전화를 걸었어요 → 엄마에게 */
      if ((m = c.match(/^(.+(?:에게|한테))서$/)) && /^전화를?$/.test(v) && /^(걸[어었고려]|겁니다|건)/.test(v2)) { put(i, m[1], "", "toPerson", null, "high"); continue; }
      /* 젓가락을 먹어요 → 젓가락으로 */
      if ((m = c.match(/^(젓가락|숟가락|포크|수저|빨대)(을|를)$/)) && (/^(먹|마[시셔셨십])/.test(v) || (/^(밥|국|라면|국수|주스|물|고기)(을|를)$/.test(v) && /^(먹|마[시셔셨십])/.test(v2)))) { put(i, m[1], /[크저대]$/.test(m[1]) ? "로" : "으로", "useTool", "euro", "high"); continue; }
      /* 비행기에 한국에 왔어요 → 비행기로 */
      if ((m = c.match(/^(지하철|버스|택시|기차|자전거|비행기|배|오토바이|전철|고속버스)에$/)) && k === i + 1 && /[가-힣](에|로|까지)$/.test(v) && /^(가[요고서]?$|갑니다|갔|간다|와[요서]?$|왔|오고|옵니다|온다)/.test(v2)) { put(i, m[1], parts(last(m[1])).jong === 0 || parts(last(m[1])).jong === JONG_L ? "로" : "으로", "byMeans", "euro", "high"); continue; }
      /* 저는 언니를 더 키가 커요 → 언니보다 */
      if ((m = c.match(/^(저|나|너|.+)(을|를)$/)) && (KIN.test(m[1]) || /^(저|나|너)$/.test(m[1])) && cores[i + 1] === "더" && /^(키가|나이가|힘이|몸무게가|머리가)$/.test(v) && /^(커|크|큽|컸|작|많|어[려립렸]|세[요고]?$|셉|셌|길|짧)/.test(v2)) { put(i, m[1], "보다", "thanCmp", null, "high"); continue; }
      /* 이 책은 친구를 받았어요 → 친구에게 (low) */
      if ((m = c.match(/^(.+)(을|를)$/)) && KIN.test(m[1]) && /^받(았|아요|습)/.test(v) && k === N - 1 && cores.slice(0, i).some(function (x) { return /(책|선물|편지|가방|옷|시계|꽃|돈|카드|사진|반지|지갑|목걸이|이것|이거|그것)(은|는|을|를|도)$/.test(x); })) { put(i, m[1], /님$/.test(m[1]) ? "께" : "에게", "frFrom", null, "low"); continue; }
      /* 저는 고양이에게 좋아해요 → 고양이를 */
      if ((m = c.match(/^(.+)(에게|한테)$/)) && k === N - 1 && /^(좋아|싫어|사랑)(해요?|합니다|했어요?|했습니다|한다)$/.test(v) && !/(말|고백)/.test(cores.join(" "))) { put(i, m[1], hasFinal(last(m[1])) ? "을" : "를", "likeObj", "eul-reul", "high"); continue; }
      /* 한국말이 조금 할 수 있어요 → 한국말을; 길에서 돈이 주웠어요 → 돈을 */
      if ((m = c.match(/^(한국말|한국어|영어|일본어|중국어|프랑스어|독일어|스페인어|외국어|운전|수영|요리|스키|축구)(이|가)$/)) && v === "할" && v2 === "수" && /^(있어요?|있습니다|있다|있지만|있고|없어요?|없습니다|없다|없지만|있었|없었)/.test(v3)) { put(i, m[1], hasFinal(last(m[1])) ? "을" : "를", "transObj", "eul-reul", "high"); continue; }
      if ((m = c.match(/^(돈|지갑|쓰레기|휴지|동전|핸드폰|휴대폰|열쇠|카드|종이|반지|낙엽)(이|가)$/)) && /^(주[웠워]|줍[고습는])/.test(v)) { put(i, m[1], hasFinal(last(m[1])) ? "을" : "를", "transObj", "eul-reul", "high"); continue; }
      /* 친구가 만나서 커피를 마셨어요 → 친구를 (low): nobody else in the sentence is the one met */
      if ((m = c.match(/^(.+)(이|가)$/)) && !heldBack("transObj", c) && KIN.test(m[1]) && v === "만나서" && !/[다냐자라]고( |$)/.test(cores.slice(k + 1).join(" ")) && /* 친구가 만나고 싶어 해요, 만나서 반갑다고 했어요 are right */ k < N - 1 && !/^(얘기|이야기|인사|결혼|싸[우웠]|헤어)/.test(v2) &&
          !cores.some(function (x, z) { return z !== i && (/(와|과|하고|랑)$/.test(x) || /^(서로|둘이|처음|우리)$/.test(x) || (z < i && /(친구|동생|언니|오빠|누나|형|사람|씨)(은|는|을|를|이|가)$/.test(x)) || (z > k && /[가-힣](이|가)$/.test(x))); })) { put(i, m[1], hasFinal(last(m[1])) ? "을" : "를", "transObj", "eul-reul", "low"); continue; }
      /* 미국에 자랐어요 → 미국에서 (꽃이 정원에 자라요 is fine) */
      if ((m = c.match(/^(.+)에$/)) && (/^(시골|도시|섬|고향|외국|해외|바닷가|제주도|대만|뉴욕|런던|파리|도쿄|부산|대구|인천|서울)$/.test(m[1]) || (COUNTRY.test(m[1]) && m[1] !== "나쁜")) && /^자(랐|라서|라고$|랍니다)/.test(v)) { put(i, m[1], "에서", "place", "e-eseo", "high"); continue; }
    }
    return out;
  }
  /* Respect (owner, 2026-12-29: shown as a yellow tone suggestion, not a mistake): 할아버지가 자요 → 주무세요, 선생님에게 … 줬어요 → 드렸어요,
     아버지 이름이 뭐예요? → 성함이 어떻게 되세요?, and -(으)시- on the speaker: 저는 커피를 드세요 → 마셔요 */
  function respect(cores, puncts, sit, taken) {
    var out = [], N = cores.length, from = 0;
    function mid(a, b) { for (var q = a; q < b; q++) if (/[.!?,…]/.test(puncts[q] || "") || !(HON_MID.test(cores[q]) || HON_MIDW.test(cores[q])) || /(으니까|는데|고서)$/.test(cores[q])) return false; return true; }
    for (var e = 0; e < N; e++) {
      if (e < N - 1 && !/[.!?…]/.test(puncts[e] || "")) continue;
      var a = from, v = cores[e], m, i, right; from = e + 1;
      if (taken.some(function (t) { return t.n <= e && t.n + t.to.length > e; })) continue;
      if (sit.level !== "casual") {
        if (/^(뭐예요|뭐에요|무엇이에요|무엇입니까|뭡니까)$/.test(v) && e - a >= 2 && cores[e - 1] === "이름이" && /^(.*)(할머니|할아버지|선생님|교수님|사장님|아버지|어머니|부모님|아버님|어머님)(의|께서)?$/.test(cores[e - 2])) {
          out.push({ n: e - 1, to: ["성함이", /까$/.test(v) ? "어떻게 되십니까" : "어떻게 되세요"], rule: "honVerb" }); continue;
        }
        for (i = e - 1; i >= a; i--) if (HON_WHO.test(cores[i])) break;
        if (i >= a && mid(i + 1, e) && !(/께서$/.test(cores[i]) && /^(줬|했|갔|왔|봤|샀|만들었|가르쳤|말했)(어요|습니다)$/.test(v))) { /* 께서 + past: honSi */
          right = own(SLIP_V.honUp, v) ? SLIP_V.honUp[v] : null;
          if (right && /^들으/.test(right) && !/(음악|노래|말|말씀|소식|이야기|얘기|라디오|강의|소리|설명|질문|뉴스|방송|수업)(을|를|도)?$/.test(cores[e - 1 - (/^(잘|안|못|많이|자주|매일|열심히|다|조용히)$/.test(cores[e - 1] || "") ? 1 : 0)] || "")) right = null; /* 예를 들었어요, 가방을 들었어요 = 들다 (2026-12-30) */
          if (/^(있어요|있었어요|있습니다)$/.test(v)) right = e > i + 1 && /[가-힣]에$/.test(cores[e - 1]) ? { "있어요": "계세요", "있었어요": "계셨어요", "있습니다": "계십니다" }[v] : null;
          if (!right && (m = v.match(/^([가-힣]{2,})(해요|했어요|합니다|했습니다)$/)) && HADA_NOUN.test(m[1] + m[2])) right = m[1] + { "해요": "하세요", "했어요": "하셨어요", "합니다": "하십니다", "했습니다": "하셨습니다" }[m[2]];
          if (right && right !== v) { out.push({ n: e, to: [right], rule: "honVerb" }); continue; }
        }
        /* 선생님에게 선물을 줬어요 → 드렸어요 (the particle 께 is suggested by honTo) */
        if (/^(줬어요|줬습니다|줘요|줍니다)$/.test(v)) {
          for (i = e - 1; i >= a; i--) if (/^(.*)(할머니|할아버지|선생님|교수님|사장님|부장님|과장님|부모님)(에게|한테|께)$/.test(cores[i])) break;
          if (i >= a && mid(i + 1, e) && !cores.slice(a, i).some(function (x) { return /(님|할머니|할아버지)(이|가|은|는|께서)$/.test(x); })) { out.push({ n: e, to: [{ "줬어요": "드렸어요", "줬습니다": "드렸습니다", "줘요": "드려요", "줍니다": "드립니다" }[v]], rule: "honVerb" }); continue; }
        }
      }
      if (/^(그래서|그리고|그런데|근데|하지만|그러면|그럼|그렇지만|그러니까)$/.test(cores[a]) && a < e) a++;
      if (/^(저는|제가|나는|내가)$/.test(cores[a]) && e > a && mid(a + 1, e)) {
        right = own(SLIP_V.honDown, v) ? SLIP_V.honDown[v] : null;
        /* 저는 김밥을 사시겠어요 → 사겠어요 (사다), 저는 서울에 사세요 → 살아요 (살다) (2026-12-30) */
        if ((m = v.match(/^사(세요|셨어요|시겠어요|십니다|셨습니다)$/)) && cores.slice(a, e).some(function (x) { return /[을를]$/.test(x); })) right = { "세요": "사요", "셨어요": "샀어요", "시겠어요": "사겠어요", "십니다": "삽니다", "셨습니다": "샀습니다" }[m[1]];
        if ((m = v.match(/^드(세요|셨어요|시겠어요|십니다)$/))) {
          var dr = /(커피|물|차|우유|주스|술|맥주|소주|와인|콜라|녹차|음료수)(을|를)?$/.test(cores[e - 1]) ? ["마셔요", "마셨어요", "마시겠어요", "마십니다"] : ["먹어요", "먹었어요", "먹겠어요", "먹습니다"];
          right = dr[["세요", "셨어요", "시겠어요", "십니다"].indexOf(m[1])];
        }
        if (!right && (m = v.match(/^([가-힣]{2,})하(세요|셨어요|시겠어요|십니다)$/)) && HADA_NOUN.test(m[1] + "해요")) right = m[1] + { "세요": "해요", "셨어요": "했어요", "시겠어요": "하겠어요", "십니다": "합니다" }[m[2]];
        if (right && !/^(주세|주시|주셨|봐|보)/.test(v)) out.push({ n: e, to: [right], rule: "honSelf" });
      }
    }
    return out;
  }

  /* 밥을 먹으로 한식집에 갔어요 → 먹으러 (2026-12-30): going or coming follows in the same clause, with only a place, a person
     or a time in between. 먹으로 글씨를 썼어요 (먹 = ink) stays. */
  var GO_WORD = /^(나|들어|돌아|내려|올라|놀러)?(가(요|고|서|면|는|려고|자|지|야|기로|기|니까|세요|던|다가|고싶.*|겠.+)?|갔[가-힣]+|갑[가-힣]+|갈(게|게요|까|까요|래|래요|거예요)?|간|간다|왔[가-힣]+|와|와요|와서|와도|오(고|면|는|세요|자|려고|지|기로|기|니까|겠.+)|온|온다|올(게|게요|까|까요|래|래요)?|옵[가-힣]+)$|^(다니|다녀|다녔|다닌|다닙|다닐)[가-힣]*$/;
  function toEat(ws, cs, n) {
    for (var i = n + 1; i < ws.length && i <= n + 5; i++) {
      if (GO_WORD.test(ws[i])) return true;
      if (/[.,!?。…]/.test(cs[i][2])) return false;
      if (!/(에|에서|으로|로|와|과|랑|하고|까지|은|는|이|가|도)$|^(같이|함께|자주|다시|또|꼭|빨리|일찍|혼자|둘이|셋이|다|잘|안|못|많이|가끔|매일|항상|어제|오늘|내일|지금|이따가|한번|근처|학교|회사|집|식당)$/.test(ws[i]) || /^(쓰|쓴|그리|그린|칠한|찍은|만든)/.test(ws[i])) {
        if (!(ws[i + 1] && /(에|으로|로|까지)$/.test(ws[i + 1]) && !/[을를고서면]$/.test(ws[i]))) return false; /* 유명한 식당에 */
        if (/^(쓰|쓴|그리|그린|칠한|찍은|만든)/.test(ws[i])) return false;
      }
    }
    return false;
  }

  /* Mixed-up conjugation is put right first, so tense, particles and tone are judged on the right word:
     어제 쉰고있다 → (쉬고 있다) → 쉬고 있었다. The learner's own word stays in the shown sentence. */
  /* ---------- Safety net (2026-12-31): an answer must be a real word ----------
     js/spell.js looks up the changed words in the dictionary; a change into a word that does not exist (재미있었어서 → 재미이서)
     is blocked here, so the learner's own word stays and gets the dotted line instead. */
  var WEAK_RULES = { seq: 1, giveMe: 1, giveTake: 1, negPair: 1, future: 1, dblPart: 1 };
  var blocked = {}, blockedN = 0;
  function setBlocked(list) { blocked = {}; blockedN = 0; (list || []).forEach(function (k) { if (typeof k === "string") { blocked[k] = 1; blockedN++; } }); }
  function tokenText(x) { return (x || []).map(function (y) { return y.t; }).join(""); }
  function bare(x) { return x.replace(/^["'“‘(]+|[.,!?。、…~"'”’)]+$/g, ""); }
  function changedWords(a) {
    var out = [];
    a.orig.forEach(function (o, k) {
      var was = bare(tokenText(o)), now = bare(tokenText(a.fixed[k]));
      if (/(씨|님)(예요|에요|이에요|입니다|이야|야|라고|이라고)$/.test(was) && /(예요|이에요|입니다|야|라고)$/.test(now)) return; /* selfSsi: a foreign name (응우옌이에요) is not in the dictionary */
      if (was && now && was !== now && !/\s/.test(was + now)) out.push({ at: k, was: was, now: now });
    });
    return out;
  }
  /* ---------- "What did you mean?" (2026-12-31, owner) ----------
     "Needs review" answers depend on what the learner meant. The site asks instead of guessing (one question at a time).
     setAsk(fn): fn(text, kind) gives the learner's choice: 0, 1, 2 (not sure) or null (not answered). Without setAsk (the
     tests) or with situation.noAsk nothing changes. The result gets asks = [{ kind, noun, when, wrong, right, pick }]. */
  var asker = null, hold = null;
  function setAsk(fn) { asker = fn || null; }
  function heldBack(rule, wrong) { return !!hold && hold.some(function (q) { return q.rule === rule && q.wrong === wrong; }); }
  var ASK_OTHER = /(친구|엄마|아빠|언니|오빠|누나|형|동생|어머니|아버지|부모님|선생님|할머니|할아버지|선배|후배|남편|아내|사람|아이|씨|님|들)(은|는|이|가|도|께서|께서는)$/;
  var ASK_WHEN = /(어제|그저께|그제|어젯밤|지난 ?(?:주말|주|달|해|[월화수목금토일]요일)|작년|재작년)/;
  var LEND = /빌려(\s?)(주었|줬|줘|줍|준|줄|주)/, LEND_TO = { "주었": "빌렸", "줬": "빌렸", "줘": "빌려", "줍": "빌립", "준": "빌린", "줄": "빌릴", "주": "빌리" };
  /* 2026-12-31 (owner): every "needs review" answer is asked, not only the first four. kind "fix" = "did you mean this?" */
  var ASK_FUT = /(내일|모레|다음 ?(?:주말|주|달|해|[월화수목금토일]요일)|내년|이따가?|나중에)/;
  var ASK_NOT = { level: 1, nuance: 1, pronoun: 1, jiNews: 1, honVerb: 1, honSelf: 1, honTo: 1, verbEnd: 1, advOrder: 1, noPart: 1 }; /* tone, chosen by the learner */
  function askKind(text, i) {
    var w = i.wrong;
    if (i.rule === "transObj" && /[이가]$/.test(w) && text.indexOf(w + " 만나서") >= 0) return "met";
    if (i.rule === "giveTo" && LEND.test(text)) return "lend";
    if (i.rule === "pastWord" && / (거예요|거야|겁니다|거다|것입니다)$/.test(w) && ASK_WHEN.test(text)) return "when";
    if (i.rule === "missPerson") return "miss";
    if (i.rule === "cantDo") return "cant";
    if (i.rule === "tense" && !i.fromSituation || i.rule === "pastWord" && !/겠|거예요|거야|겁니다|거다|것입니다/.test(w)) return "past";
    if ((i.rule === "future" || i.rule === "ifFuture") && ASK_FUT.test(text)) return "later";
    if (i.rule === "placeTo") return "to";
    if (i.rule === "withPerson" && /[이가]$/.test(w)) return "with";
    return "fix";
  }
  function askList(text, a) {
    var out = [];
    a.issues.forEach(function (i) {
      if (i.confidence !== "low" || ASK_NOT[i.rule] || !i.wrong) return;
      var w = i.wrong, kind = askKind(text, i), m;
      /* the choices say "I", so nobody else may be the one who lends or misses */
      if ((kind === "lend" || kind === "miss") && text.split(/\s+/).some(function (x) { x = bare(x); return x !== w && ASK_OTHER.test(x); })) kind = "fix";
      m = kind === "fix" || kind === "past" || kind === "when" || kind === "later" ? null : w.match(/^(.+?)(에게서|한테서|에서|이|가|을|를)$/);
      out.push({ kind: kind, rule: i.rule, wrong: w, right: i.right, noun: m ? m[1] : "", pick: null,
        when: kind === "when" || kind === "past" ? (text.match(ASK_WHEN) || [])[1] || "" : kind === "later" ? text.match(ASK_FUT)[1] : "" });
    });
    return out;
  }
  /* put the learner's own word back in the answer */
  function takeBack(a, it) {
    var ws = it.wrong.split(/\s+/), g = [], k, j;
    a.orig.forEach(function (o, n) { if (bare(tokenText(o)).trim()) g.push(n); });
    for (k = 0; k + ws.length <= g.length; k++) {
      for (j = 0; j < ws.length; j++) if (bare(tokenText(a.orig[g[k + j]])) !== bare(ws[j])) break;
      if (j < ws.length || !ws.some(function (x, z) { return tokenText(a.fixed[g[k + z]]) !== tokenText(a.orig[g[k + z]]); })) continue;
      var end = g[k + ws.length - 1];
      while (end + 1 < a.orig.length && tokenText(a.orig[end + 1]) === "") end++;
      for (j = g[k]; j <= end; j++) { var t = tokenText(a.orig[j]); a.orig[j] = t ? [{ t: t }] : []; a.fixed[j] = a.orig[j]; }
      var gone = {}; gone[it.right] = 1;
      a.issues = a.issues.filter(function (i) {
        if (i.rule === it.rule && i.wrong === it.wrong) return false;
        if (own(gone, i.wrong) && i.wrong !== it.wrong) { gone[i.right] = 1; return false; } /* the tone of the word that is not there any more */
        return true;
      });
      a.correctedText = a.fixed.map(tokenText).join("");
      return true;
    }
    return false;
  }
  function sameAsk(i, q) { return i.rule === q.rule && i.wrong === q.wrong; }
  function analyze(text, situation) {
    dictOn = !!(asker && situation && situation.dict && !situation.noAsk);
    try { return analyzeAsk(text, situation); } finally { dictOn = false; }
  }
  function analyzeAsk(text, situation) {
    text = String(text);
    var a = judge(text, situation), asks;
    if (!asker || (situation && situation.noAsk) || !(asks = askList(text, a)).length) return a;
    asks.forEach(function (q) { q.pick = asker(text, q.kind === "fix" ? "fix:" + q.rule + ":" + q.wrong : q.kind); });
    var no = asks.filter(function (q) { return q.pick !== 0; }), c = a;
    if (no.length) {
      hold = no;
      try {
        c = no.some(function (q) { return q.kind === "lend" && q.pick === 1; }) && borrowed(text, situation) || judge(text, situation);
      } finally { hold = null; }
      no = no.filter(function (q) {
        var it = c.issues.filter(function (i) { return sameAsk(i, q); })[0];
        if (it && !takeBack(c, it)) return false;
        /* the word is left as written: no other rule may change it instead (었어서 → 어서 ✕) */
        if (q.kind === "fix") c.issues.filter(function (i) { return i.wrong === q.wrong && !ASK_NOT[i.rule]; }).forEach(function (i) { takeBack(c, i); });
        return true;
      });
      asks = asks.filter(function (q) { return q.pick === 0 || no.indexOf(q) >= 0; });
      /* holding one answer back may let another guess in: that one is not shown either */
      askList(text, c).forEach(function (q) { if (!asks.some(function (x) { return sameAsk(q, x); })) { var it = c.issues.filter(function (i) { return sameAsk(i, q); })[0]; if (it) takeBack(c, it); } });
    }
    asks.forEach(function (q) { if (q.pick === 0) c.issues.forEach(function (i) { if (sameAsk(i, q)) { i.confidence = "high"; if (q.kind !== "fix") i.meant = q.kind; } }); });
    if (asks.length) c.asks = asks;
    return c;
  }
  /* 친구에게서 책을 빌려줬어요, and the learner was the one who borrowed → 빌렸어요 */
  function borrowed(text, situation) {
    var m = text.match(LEND), at = m.index, tail = text.slice(at + m[0].length).match(/^[가-힣]*/)[0];
    var was = m[0] + tail, now = LEND_TO[m[2]] + tail, b = judge(text.slice(0, at) + now + text.slice(at + was.length), situation), k = -1;
    b.orig.forEach(function (g, n) { if (k < 0 && bare(tokenText(g)) === now) k = n; });
    if (k < 0) return null;
    function mark(g, word, c) { var full = tokenText(g), w = bare(full), p = full.indexOf(w); return [{ t: full.slice(0, p) }, { t: word || w, c: c }, { t: full.slice(p + w.length) }].filter(function (x) { return x.t; }); }
    b.orig[k] = mark(b.orig[k], was, "bad"); b.fixed[k] = mark(b.fixed[k], null, "ok");
    b.issues.unshift({ rule: "lendBorrow", wrong: was, right: now, card: null, confidence: "high", fromSituation: false, meant: "lend" });
    return b;
  }
  function judge(text, situation) {
    var a = analyzeAll(text, situation);
    /* rules that sometimes misread a right sentence say "needs review" (2026-12-31, owner: 애매한 규칙은 약하게) */
    a.issues.forEach(function (i) {
      if (WEAK_RULES[i.rule] || (i.rule === "tense" && !i.fromSituation && !/[았었했였갔왔봤됐셨켰났섰줬웠렸졌샀잤]([어요다습니죠지네거든]*)[.!?…]*$/.test(String(a.correctedText).trim()))) i.confidence = "low";
    });
    if (!blockedN) return a;
    changedWords(a).forEach(function (c) {
      if (!own(blocked, c.was + ">" + c.now)) return;
      var gone = {}; gone[c.was] = 1; gone[c.now] = 1;
      a.orig[c.at] = [{ t: tokenText(a.orig[c.at]) }]; a.fixed[c.at] = a.orig[c.at];
      a.issues = a.issues.filter(function (i) { return !(own(gone, bare(i.wrong)) && !/\s/.test(i.wrong + i.right) && (gone[bare(i.right)] = 1)); });
    });
    a.correctedText = a.fixed.map(tokenText).join("");
    return a;
  }
  /* 2027-01-01: every sentence is judged on its own. Many rules look at the last word, so in "도서관에 숙제를 해요. 집에서 쉬어요."
     the first sentence used to lose about one correction in six. Returns [text, space, text, …]. */
  /* Learners often write with no full stop (2027-01-02): 저는 학교에 가요 친구를 만나요 / 가요, 친구를 / 가요 ㅋㅋ / 가요.친구를.
     Only after an ending that can hardly be anything else, and only when the rest is a sentence too. */
  var END_NOUN = /^(가요|담요|수요|필요|중요|소요|주요|고요|강요|동요|민요|개요|다요)$/, LAUGH = /^(ㅋ+|ㅎ+|ㅠ+|ㅜ+|\^\^|[~♡♥]+|;;+)[.!?~]*$/;
  var STARTER = /^(나는|난|저는|전|내가|제가|우리는|그래서|그리고|그런데|근데|하지만|그러나|그렇지만|그러면|그럼|그래도|오늘은?|어제는?|내일은?|지금은?|이제|요즘|다음에는?|주말에는?)$/;
  function endsPlainly(w, prev, next) {
    if (/^(라고|라는|라며|라면서|냐고|했[가-힣]|그러(셨|더|면서)|그랬)/.test(next) || /^(하고|하며|하는|하면서|해서|고|는|뿐|만|든|든지|이라고|를|가|도)$/.test(next)) return false;
    if (/[가-힣](니다|니까)$/.test(w)) return /니다$/.test(w) && !/^아니다$/.test(w) && isH(w.charAt(w.length - 3)) && parts(w.charAt(w.length - 3)).jong === JONG_B;
    if (/(요|죠)$/.test(w)) {
      if (w === "가요") return !!prev && /(에|로|안|못|같이|집|학교|다시|자주|매일|먼저|빨리|이사|여행|산책|유학|출장|소풍|휴가|구경|캠핑|등산|고|러|서|도|을|를)$/.test(prev) && !/^(를|프로그램|무대|대상|제|제는|시장|를)/.test(next);
      if (END_NOUN.test(w) || w.length < 2) return false;
      return !!parsePredicate(w, false, prev) || /(세요|까요|네요|데요|군요|지요|래요|게요|나요|가요|거든요|잖아요|대요|래요|재요|냬요|에요|예요|어요|아요|해요|여요|워요|와요|려요|져요|죠)$/.test(w);
    }
    return /[가-힣]다$/.test(w) && STARTER.test(next) && isH(w.charAt(w.length - 2)) && (parts(w.charAt(w.length - 2)).jong === JONG_SS || parts(w.charAt(w.length - 2)).jong === JONG_N || /는다$/.test(w));
  }
  function endsText(toks) { /* the rest, up to its first full stop, can stand alone: it has a real ending of its own */
    var all = toks.filter(function (x) { return x.trim() && !LAUGH.test(x); }), ws = [], i;
    for (i = 0; i < all.length; i++) { ws.push(bare(all[i])); if (/[.!?。]\)?$/.test(all[i])) break; }
    var w = ws[ws.length - 1] || "";
    if (ws.length === 1) return /(세요|니다|[어아해여워]요|죠)$/.test(w) && w.length > 2;
    for (i = 1; i < ws.length; i++) if (speechLevel(ws[i]) && (/(요|죠|니다|니까)$/.test(ws[i]) || i === ws.length - 1 && (/다$/.test(w) || parsePredicate(w, false, ws[i - 1])))) return true;
    return false;
  }
  function splitSentences(text) {
    var out = [""], quote = 0;
    /* 가요.친구를 → two tokens with nothing between them (3.5, a.m. stay) */
    var toks = String(text).replace(/([가-힣](?:요|죠|니다|까|었다|았다|했다|는다)[.!?。]+)(?=[가-힣])(?!라고|라는|라며|냐고|고 )/g, "$1\u0001").replace(/([요죠다까어아해지야네])(?=(?:ㅋ+|ㅎ+|ㅠ+|ㅜ+|\^\^)[.!?~]*(?:\s|$))/g, "$1\u0001").split(/(\s+|\u0001)/).map(function (x) { return x === "\u0001" ? "" : x; });
    toks.forEach(function (k, i) {
      if (i % 2) {
        var cur = out[out.length - 1], w = (toks[i - 1] || ""), nx = toks.slice(i + 1).join("");
        var end = /[.!?。？！…]\)?$/.test(w) || (/\n/.test(k) && /(요|다|까|죠|어|아|해|지|네|야)[,~]*$/.test(w));
        /* not inside or right after a quotation ("하이!" 말했다), not after "1." or a single word (네. / 지민아!), which belongs to what follows */
        /* 한국 노래. 한국 드라마. 영화를 좋아합니다 / 먹고 싶었기 때문에. 좀 …: a piece without its own ending stays with the next one */
        var eb = bare(w), prevW = bare(toks[i - 3] || "");
        if (end && /[.。…]\)?$/.test(w) && !(/(을|를|에|에서|에게|한테|로)$/.test(eb) && /[가-힣](요|니다)\s/.test(cur)) /* 만났어요 친구를 카페에서. */ && !/(요|죠|다|까|오)$/.test(eb) && !(eb === "마" && /지$/.test(prevW)) && !(!/(에|은|는|을|를|의|고|서|면|데)$/.test(eb) && parsePredicate(eb, false, prevW))) end = false;
        var next = bare(toks[i + 1] || "");
        if (!end && quote % 2 === 0 && !/["”'’]$/.test(w)) {
          if (LAUGH.test(toks[i + 1] || "") || LAUGH.test(w)) { /* ㅋㅋ stands alone, so 갔어요 is still the last word */
            var lw = LAUGH.test(w) ? prevW : eb;
            if (lw && /[가-힣]/.test(cur) | LAUGH.test(w) && (speechLevel(lw) && /(요|죠|니다|니까|다)$/.test(lw) || parsePredicate(lw, false, ""))) { out.push(k, ""); return; }
          }
          else if (/^[^.!?]*[가-힣][,~]*$/.test(w) && endsPlainly(eb, prevW, next) && endsText(toks.slice(i + 1)) && /[가-힣]\S*\s+\S*[가-힣]/.test(cur)) end = true;
        }
        if (end && quote % 2 === 0 && /[가-힣]\S*\s+\S*[가-힣]/.test(cur) && /[가-힣]/.test(nx)) { out.push(k, ""); return; }
        out[out.length - 1] += k; return;
      }
      quote += (k.match(/["“”]/g) || []).length;
      out[out.length - 1] += k;
    });
    return out;
  }
  function analyzeAll(text, situation) {
    var ps = splitSentences(text);
    if (ps.length < 3) return analyzeTwice(text, situation);
    var sit0 = readSituation(situation), lastHan = ps.reduce(function (n, x, i) { return i % 2 === 0 && /[가-힣]/.test(x) ? i : n; }, 0), lastLv = speechLevel(bare(ps[lastHan].trim().split(/\s+/).pop())), wasPE = politeEnd, wasCV = callVoc;
    callVoc = !sit0.given && vocative(text); politeEnd = !sit0.given && !callVoc && (lastLv === "polite" || lastLv === "formal");
    try { return joinSentences(ps, situation, lastHan); } finally { politeEnd = wasPE; callVoc = wasCV; }
  }
  /* no tone chosen: 저는 밥을 먹었어. 맛있었어요. keeps 저 (the text ends politely); 친구야, … is 반말 to the end */
  var politeEnd = false, callVoc = false;
  function vocative(text) {
    var voc = String(text).trim().match(/^([가-힣]{1,3})(야|아)\s*[,!]/);
    return !!voc && (hasFinal(last(voc[1])) ? voc[2] === "아" : voc[2] === "야") && !adjWord(voc[1] + voc[2]) &&
        !/^(그래|좋|싫|많|괜찮|맞|아니|어|이|그|저|자|하|해|좋아|그렇)$/.test(voc[1]) && !/[해워와봐줘]$/.test(voc[1]);
  }
  function joinSentences(ps, situation, lastHan) {
    var all = null, sp = situation && typeof situation === "object" ? splitPreset(situation.preset) : null;
    ps.forEach(function (x, i) {
      if (i % 2) { all.orig.push([{ t: x }]); all.fixed.push([{ t: x }]); return; }
      var sit = situation;
      if (sp && sp.nuance && i !== lastHan) { sit = {}; for (var k in situation) sit[k] = situation[k]; sit.preset = sp.level || null; } /* the nuance is for the last sentence only */
      var a = analyzeTwice(x, sit);
      if (!all) { all = a; return; }
      all.orig = all.orig.concat(a.orig); all.fixed = all.fixed.concat(a.fixed); all.issues = all.issues.concat(a.issues);
      a.advice.forEach(function (v) { if (all.advice.indexOf(v) < 0) all.advice.push(v); });
      var past = all.context.past || a.context.past; if (i <= lastHan) all.context = a.context; all.context.past = past;
    });
    all.correctedText = all.fixed.map(tokenText).join("");
    return all;
  }
  /* A mistake that shows only after another one is fixed (진고에게 만나습니다 → 만났습니다, then → 를): the answer is read once more (2027-01-01).
     Only sure fixes, one word for one word; the learner sees one change from what they wrote to the last answer. */
  function analyzeTwice(text, situation) {
    /* 어디에 가요 (no question mark) + Formal: a question, so 갑니다 / 뭐입니다 ✕ (2027-01-02) */
    if (/(요|죠)\s*$/.test(text) && /(^|\s)(뭐|뭘|무엇|어디(에|서|로|예|가|를|까지|부터)|누구|누가|언제|왜|얼마|어때|어떻게|무슨|어느)/.test(text) && !/(든지?|나|도)\s/.test(text) && readSituation(situation).level === "formal") {
      var k = text.length - text.replace(/\s+$/, "").length, aq = analyzeTwice(text.replace(/\s+$/, "") + "?", situation);
      [aq.orig, aq.fixed].forEach(function (g) { var z = g[g.length - 1], y = z && z[z.length - 1]; if (y) y.t = y.t.replace(/\?$/, ""); g[g.length - 1] = z.filter(function (x) { return x.t; }); });
      if (k) { aq.orig.push([{ t: text.slice(-k) }]); aq.fixed.push([{ t: text.slice(-k) }]); }
      aq.correctedText = aq.fixed.map(tokenText).join(""); return aq;
    }
    var a = analyzeOne(text, situation), sp = situation && typeof situation === "object" ? splitPreset(situation.preset) : null;
    if (!a.issues.length || (sp && sp.nuance)) return a;
    var b = analyzeOne(a.fixed.map(tokenText).join(""), situation);
    if (!b.issues.length || b.orig.length !== a.fixed.length || a.orig.length !== a.fixed.length) return a;
    b.issues.forEach(function (i) {
      if (i.confidence === "low" || i.rule === "advForm" || i.rule === "noPart" || /\s/.test(i.wrong + i.right)) return;
      var at = [], first;
      b.orig.forEach(function (g, n) { if (bare(tokenText(g)) === i.wrong && bare(tokenText(b.fixed[n])) === i.right) at.push(n); });
      if (at.length !== 1) return;
      var n = at[0], was = bare(tokenText(a.orig[n])), end = tokenText(a.fixed[n]).slice(i.wrong.length);
      if (!was || bare(tokenText(a.fixed[n])) !== i.wrong || tokenText(a.fixed[n]).indexOf(i.wrong) !== 0 || was === i.right) return;
      first = a.issues.filter(function (x) { return x.right === i.wrong; })[0];
      if (was !== i.wrong && (!first || first.confidence === "low")) return;
      if (first && was !== i.wrong) first.right = i.right; else a.issues.push(i);
      a.orig[n] = [{ t: was, c: "bad" }, { t: tokenText(a.orig[n]).slice(was.length) }].filter(function (x) { return x.t; });
      a.fixed[n] = [{ t: i.right, c: "ok" }, { t: end }].filter(function (x) { return x.t; });
    });
    a.correctedText = a.fixed.map(tokenText).join("");
    return a;
  }
  function analyzeOne(text, situation) {
    text = String(text);
    var toks = text.split(/(\s+)/).filter(function (x) { return x; }), done = [], cores = [], idx = [];
    toks.forEach(function (k, i) { if (k.trim()) { idx.push(i); cores.push(k.match(/^(.*?)([.,!?。、…~"'”’)]*)$/)); } });
    var plainCores = cores.map(function (m) { return m[1]; });
    cores.forEach(function (m, n) {
      var core = m[1], punct = m[2], nx = /[.!?。…]/.test(punct) ? "" : plainCores[n + 1];
      var ty = core && typoFix(core, nx, plainCores[n - 1], plainCores[n - 2]);
      if (!ty && /^어떻해/.test(core)) ty = { word: core === "어떻해" && nx && !/[?]/.test(punct) ? "어떻게" : core.replace("어떻해", "어떡해"), conf: "high" }; /* 어떻해 가요? → 어떻게 가요? */
      if (!ty && (m = core.match(/^(.*)([가-힣])요$/)) && isH(m[2]) && (parts(m[2]).jong === JONG_SS || m[2] === "없") ) ty = { word: m[1] + m[2] + "어요", conf: "high" }; /* 했요, 있요 */
      if (!ty && /^(거요|거예)$/.test(core) && n && isH(last(plainCores[n - 1] || "")) && parts(last(plainCores[n - 1])).jong === JONG_L && (nx === "" || nx === undefined)) ty = { word: "거예요", conf: "high" };
      if (!ty && (m = core.match(/^(.*[가-힣])(거에요|거에여)$/)) && parts(last(m[1])).jong === JONG_L) ty = { word: m[1] + " 거예요", conf: "high" }; /* 읽을거에요 */
      /* 3개원만에 → 3개월 만에, 세 개원 동안 is left (2026-12-30) */
      if (!ty && core && (m = core.match(/^([0-9]+|[일이삼사오육칠팔구십]+|몇)?개원(만에|동안|전에|전|후에|후|간|째)?$/)) && (m[1] || /^([0-9]+|[일이삼사오육칠팔구십]+|몇)$/.test(plainCores[n - 1] || "")) && (m[2] || /^(만에|동안|전|후|정도|쯤)/.test(nx || ""))) ty = { word: (m[1] || "") + "개월" + (!m[2] ? "" : /^[간째]$/.test(m[2]) ? m[2] : " " + m[2]), conf: "high" };
      /* 김밥을 두 게 사요 → 두 개 (게 두 마리, 할 게 stay); 두 중에 → 둘 중에 (2026-12-30) */
      if (!ty && /^게(를|만|에|씩)?$/.test(core) && /^(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열|몇|스무)$/.test(plainCores[n - 1] || "") && !/^(마리|요리|찜|탕)/.test(nx || "")) ty = { word: core.replace("게", "개"), conf: "high" };
      if (!ty && /^(두|세)$/.test(core) && /^중(에|에서|에는)$/.test(nx || "")) ty = { word: core === "두" ? "둘" : "셋", conf: "high" };
      if (!ty && core === "먹으로" && nx && toEat(plainCores, cores, n)) ty = { word: "먹으러", conf: "high" };
      if (ty) { done.push({ at: idx[n], was: core, punct: punct, right: ty.word, conf: ty.conf, rule: "spellWord" }); plainCores[n] = ty.word; return; }
      var fx = core && mixFix(core, nx);
      if (!fx) return;
      if (/^써(는|네|니|세|면)/.test(core) && /(고기|야채|채소|양파|대파|무|김치|오이|당근|두부|회|햄|칼)(을|를|로)$/.test(plainCores.slice(Math.max(0, n - 3), n).join(" "))) return; /* 고기를 써는데 = 썰다 (2026-12-29) */
      /* an older rule knows this word better (좋아고 → 좋아하고) */
      if (spellWord(core, plainCores[n + 1], plainCores[n - 1]) || learnedFix(core, plainCores[n + 1]) || fixPastSpell(core) || fixNidaSpell(core, /\?/.test(punct), plainCores[n - 1] || "") ||
          morphFix(core, { cores: plainCores, i: n, text: text, q: /\?/.test(text), stop: /[.!?,~…]/.test(punct) }) ||
          fixForm(core, n === cores.length - 1, false, plainCores[n - 1], false, plainCores[n - 2])) return;
      done.push({ at: idx[n], was: core, punct: punct, right: fx.word, conf: fx.conf });
    });
    var ord = orderSlips(plainCores, cores.map(function (m) { return m[2]; })), isNeg = function (h) { return h.rule === "negOrder"; };
    ord.filter(isNeg).concat(slips(plainCores, cores.map(function (m) { return m[2]; }), readSituation(situation)), moreSlips(plainCores, cores.map(function (m) { return m[2]; })), ord.filter(function (h) { return !isNeg(h); })).forEach(function (h) {
      if (h.rule === "negPair" && ord.some(function (o) { return isNeg(o) && o.n <= h.n && o.n + o.to.length > h.n; })) return; /* 안 아직 먹었어요 already has its 안 */
      var at = h.to.map(function (x, q) { return idx[h.n + q]; }), was = h.to.map(function (x, q) { return cores[h.n + q][1]; });
      if (done.some(function (d) { return at.indexOf(d.at) >= 0; })) return;
      h.to.forEach(function (x, q) {
        if (x === was[q]) return;
        done.push({ at: at[q], was: was[q], punct: cores[h.n + q][2], right: x, conf: h.conf || "high", rule: h.rule, card: h.card, keep: h.keep, mute: q > 0 && done.some(function (d) { return d.group === h; }), group: h, whole: h.to.length > 1 ? [was.join(" "), h.to.join(" ")] : null });
      });
    });
    if (hold) {
      var off = done.filter(function (d) { return heldBack(d.rule || "stemMix", d.whole ? d.whole[0] : d.was); });
      done = done.filter(function (d) { return off.indexOf(d) < 0 && !(d.group && off.some(function (o) { return o.group === d.group; })); });
    }
    done.sort(function (x, y) { return x.at - y.at; });
    if (!done.length) return analyzeCore(text, situation);
    done.forEach(function (d) { toks[d.at] = d.right + d.punct; });
    var a = analyzeCore(toks.join(""), situation), shift = 0, list = [];
    done.forEach(function (d) {
      var k = d.at + shift, two = / /.test(d.right);
      a.orig[k] = [{ t: d.was, c: "bad" }].concat(d.punct ? [{ t: d.punct }] : []);
      if (d.keep) a.orig[k] = [{ t: d.was.slice(0, d.keep) }, { t: d.was.slice(d.keep), c: "bad" }].concat(d.punct ? [{ t: d.punct }] : []);
      if (two) { a.orig[k + 1] = []; a.orig[k + 2] = []; shift += 2; }
      (two ? [k, k + 2] : [k]).forEach(function (q) {
        var full = (a.fixed[q] || []).map(function (x) { return x.t; }).join(""), m = full.match(/^(.*?)([.,!?。、…~"'”’)]*)$/);
        a.fixed[q] = [{ t: m[1], c: "ok" }].concat(m[2] ? [{ t: m[2] }] : []);
        if (d.keep && m[1].length > d.keep && m[1].slice(0, d.keep) === d.was.slice(0, d.keep)) { /* only the particle is marked */
          a.fixed[q] = [{ t: m[1].slice(0, d.keep) }, { t: m[1].slice(d.keep), c: "ok" }].concat(m[2] ? [{ t: m[2] }] : []);
        }
      });
      if (d.mute) return;
      list.push({ rule: d.rule || "stemMix", wrong: d.whole ? d.whole[0] : d.was, right: d.whole ? d.whole[1] : d.right, card: d.card || null, confidence: d.conf, fromSituation: false });
    });
    a.issues = list.concat(a.issues);
    return a;
  }

  function analyzeCore(text, situation) {
    var sit = readSituation(situation);
    /* 친구야, 어제 숙제 했어요? → 했어? (2026-12-16 blind test): calling someone with -야 / -아 is 반말, so the sentence follows it
       when no tone was chosen. Names (민수야, 지민아) and family / friend words only. */
    if (!sit.given && (callVoc || vocative(text))) sit.listener = "casual";
    /* 어제보다, 작년만큼, 지난 주처럼 compare with the past; the sentence itself can be about now (2026-12-23) */
    var pastText = text.replace(/(어제|그저께|그제|재작년|작년|아까|방금|옛날|그때|지난[가-힣]*|지난 [가-힣]{1,2}|어렸을 때)(보다|만큼|처럼)(는|도|은)?(?=\s|$)/g, "");
    var pastInSentence = PAST_WORDS.test(pastText);
    var pastSure = PAST_WORDS_SURE.test(pastText) || sit.past; /* -는데 tense: 그때 only counts before that word */
    var seenText = "";
    var past = pastInSentence || sit.past;
    var issues = [], advice = [];

    /* Pass 1: split words and mark particles / endings. */
    var pieces = text.split(/(\s+)/);
    var words = [];
    soloWords = pieces.filter(function (x) { return x.trim(); }).length;
    pieces.forEach(function (tok) {
      if (!tok) return;
      if (!tok.trim()) { words.push({ space: tok }); return; }
      var m = tok.match(/^(.*?)([.,!?。、…~"'”’)]*)$/);
      words.push({ core: m[1], punct: m[2], segs: [{ t: m[1] }], fix: null });
    });

    function setIssue(w, segs, right, fixedSegs, info) {
      w.segs = segs;
      w.fix = { right: right, segs: fixedSegs || diffSegs(w.core, right) };
      issues.push({
        rule: info.rule, wrong: w.core, right: right, card: info.card,
        confidence: info.conf, fromSituation: !!info.fromSituation
      });
    }

    var prevCore = "";
    var cores = words.filter(function (x) { return x.core; }).map(function (x) { return x.core; });
    var wi = -1;
    words.forEach(function (w) {
      if (w.space !== undefined || !w.core) return;
      var core = w.core;
      wi++;
      var before = seenText; seenText += core + " ";
      var prevW0 = prevCore; prevCore = core;

      if (wi === cores.length - 1 || /[.!?。…]/.test(w.punct || "")) {
        var ep = endParticle(core, prevW0);
        if (ep) {
          setIssue(w, [{ t: ep.word }, { t: ep.p, c: "bad" }], ep.word, [{ t: ep.word, c: "ok" }], { rule: "endPart", card: null, conf: "high" });
          w.spell = true;
          return;
        }
      }

      /* common misspelled words (2026-12-08): 됬 → 됐, 먹어러 → 먹으러, 곳이예요 → 곳이에요 … */
      var sw = spellWord(core, cores[wi + 1], cores[wi - 1]);
      if (!sw) sw = morphFix(core, { cores: cores, i: wi, text: text, q: /\?/.test(text), stop: /[.!?,~…]/.test(w.punct || "") });
      if (!sw) sw = learnedFix(core, cores[wi + 1]);
      var ff = fixForm(sw ? sw.word : core, wi === cores.length - 1, /[았었했였갔왔봤됐셨켰났섰줬웠]/.test(text.replace(core, "")), cores[wi - 1], PAST_WORDS_SURE.test(pastText), cores[wi - 2]);
      if (ff) {
        setIssue(w, [{ t: core, c: "bad" }], ff.word, null, { rule: ff.rule || "formFix", card: null, conf: ff.conf });
        if (sw) issues[issues.length - 1].spellToo = true;
        w.spell = true;
        return;
      }
      var swCore = sw ? sw.word : core;
      /* misspelled past ending (갔다와써 → 갔다왔어) */
      var spelled = fixPastSpell(swCore);
      var nidaSp = fixNidaSpell(spelled || swCore, /\?/.test(w.punct || ""), prevW0 || "");
      if (sw && !nidaSp && !spelled) {
        setIssue(w, [{ t: core, c: "bad" }], sw.word, null, { rule: sw.rule || "spellWord", card: sw.card || null, conf: sw.conf });
        w.spell = true;
        return;
      }
      if (nidaSp) {
        setIssue(w, [{ t: core, c: "bad" }], nidaSp, null, { rule: "spellNida", card: null, conf: "high" });
        w.spell = true;
        return;
      }
      if (spelled) {
        setIssue(w, [{ t: core, c: "bad" }], spelled, null, { rule: "spell", card: null, conf: "high" });
        w.spell = true;
        return;
      }

      /* -았/었어서 → -아/어서 (피곤했어서 → 피곤해서, 갔어서 → 가서): -아/어서 takes no past tense (2026-12-02 Reddit 40).
         있어서 / 맛있어서 are fine (있 is the stem, not a past ㅆ). */
      if (core.length >= 3 && /어서$/.test(core)) {
        var pc = core.charAt(core.length - 3);
        if (isH(pc) && parts(pc).jong === JONG_SS && !/[있겠밌]/.test(pc)) { /* 재밌어서 = 재미있어서 (재미서 ✕, 2027-01-01) */
          var ps0 = core.slice(0, -3) + withJong(pc, 0) + "서";
          /* 블라인드 시험 2026-12-16: 자았어서 → 자서 (not 자아서), 갔었어서 → 가서 (not 갔어서) */
          var pp = core.length >= 4 ? core.charAt(core.length - 4) : "";
          if (/^[았었]$/.test(pc) && /[있밌]/.test(pp)) ps0 = core.slice(0, -3) + "어서"; /* 재미있었어서 → 재미있어서 (was 재미이서 ✕, 2026-12-31) */
          else if (/^[았었]$/.test(pc) && pp && isH(pp)) {
            var ppp = parts(pp), pcj = parts(pc).jung;
            if (ppp.jong === JONG_SS) ps0 = core.slice(0, -4) + withJong(pp, 0) + "서";
            else if (ppp.jong === 0 && ppp.jung === pcj) ps0 = core.slice(0, -3) + "서";
          }
          setIssue(w, [{ t: core.slice(0, -3) }, { t: core.slice(-3), c: "bad" }], ps0, null, { rule: "pastSeo", card: "aseo-nikka", conf: "high" });
          return;
        }
      }

      /* -는데 */
      if (core.length > 2 && /는데$/.test(core)) {
        var stem = core.slice(0, -2);
        var pastN = pastSure || /그때/.test(before);
        /* 작년부터 한국어를 배우는데 어려워요, 그때부터 좋아하는데: "since then" is still going on, unless the sentence ends in the past (2026-12-31) */
        if (pastN && !sit.past && !/싶[오어으]는데$/.test(core) && !PAST_WORDS.test(pastText.replace(/(어제|그저께|그제|재작년|작년|아까|방금|옛날|그때|지난[가-힣]*|지난 [가-힣]{1,2}|어렸을 때)부터(는)?(?=\s|$)/g, "")) &&
          (wi === cores.length - 1 || !/[았었했였갔왔봤됐셨켰났섰줬웠렸졌]/.test(cores[cores.length - 1]))) pastN = false;
        /* 한국에서는 미역국을 먹는데 옛날에는 …: a past word that only comes later does not make this clause past, unless the sentence ends in the past (2026-12-31) */
        if (pastN && !sit.past && !PAST_WORDS.test(cores.slice(0, wi).join(" ")) && !/[았었했였갔왔봤됐셨켰났섰줬웠렸졌]/.test(cores[cores.length - 1])) pastN = false;
        var mark = [{ t: stem }, { t: "는데", c: "bad" }];
        /* 인기가 많지 않는데 → 않은데 (low: often heard in speech) */
        if (stem === "않" && /^(많|좋|쉽|어렵|크|작|높|낮|싶|비싸|싸|맛있|재미있|예쁘|춥|덥|멀|가깝|바쁘|아프|.*적이|필요하|건조하|복잡하|편하|건강하|중요하|유명하|친절하|깨끗하|익숙하)지$/.test(cores[wi - 1] || "")) {
          setIssue(w, mark, "않은데", null, { rule: "adj", card: "neunde", conf: "low" }); return;
        }
        /* 도움이 필요하는데 → 필요한데 */
        if (/^.+하$/.test(stem) && (HA_ADJ.test(stem) || stem === "건조하") && !/[을를]$/.test(cores[wi - 1] || "") && !pastN) { setIssue(w, mark, adjNde(stem), null, { rule: "adj", card: "neunde", conf: "high" }); return; }
        if (/싶[오어으]$/.test(stem)) { mark = [{ t: core, c: "bad" }]; stem = stem.slice(0, -1); } /* 싶오는데 / 싶어는데 (typos of 싶은데 / 싶었는데) */
        var ls = last(stem);
        if (isH(ls) && !/[있없]$/.test(stem) && parts(ls).jong !== JONG_SS) {
          var realStem = L_DROP[stem] || stem;
          if (isAdjective(realStem) && !(stem === "싸" && /[을를]$/.test(cores[wi - 1] || ""))) { /* 짐을 싸는데 = pack */
            var r = pastN ? pastStem(realStem) + "는데" : adjNde(realStem);
            setIssue(w, mark, r, null, pastN
              ? { rule: "tense", card: "past-neunde", conf: "high", fromSituation: !pastInSentence }
              : { rule: "adj", card: "neunde", conf: "high" });
            return;
          }
          if (pastN) {
            var ps = pastStem(realStem);
            if (ps) { setIssue(w, mark, ps + "는데", null, { rule: "tense", card: "past-neunde", conf: "high", fromSituation: !pastInSentence }); return; }
          }
        }
        w.segs = [{ t: core.slice(0, -2) }, { t: "는데", c: "end" }];
        return;
      }

      /* endings (checked before particles so 하지만, 먹어서 aren't read as particles) */
      var em = core.match(ENDINGS);
      if (em && core.length > em[0].length && !/에서$/.test(core) && !NOT_PARTICLE[core]) {
        w.segs = nounMark(core) || [{ t: core.slice(0, -em[0].length) }, { t: em[0], c: "end" }];
        w.ending = em[0];
        return;
      }

      /* particles */
      /* 불 끄고 나가 주세요 = go out (내가 ✕); 곧 나을 거예요, 저을 때 = 낫다 / 젓다 (나를 ✕) (2026-12-29) */
      var goOut = core === "나가" && (/^(주세|주시|주십|줘|있|계|봐|버리|버렸|놀)/.test(cores[wi + 1] || "") || /^(안|못)$/.test(prevW0) || (wi > 0 && (wi === cores.length - 1 || /[.!?,…]/.test(w.punct || "")))) || /* 오늘은 밖에 안 나가. (내가 ✕) (2026-12-30) */
        (/^(유학|이사|여행|출장|구경|이민|소풍|산책|휴가|등산|캠핑|견학)가$/.test(core) && (wi === cores.length - 1 || /[.!?…]/.test(w.punct || ""))); /* 친구가 유학가 */
      var healStir = /^[나저][은을]$/.test(core) && (/을$/.test(core) ? /^(거|것|겁|게|수|때|텐데|지도|정도|만큼|줄|까)/ : /^(후|뒤|다음|적|지)(에|이|은|는)?$/).test(cores[wi + 1] || "");
      var sp = goOut || healStir ? null : /^나[은을]$/.test(core) && /^(더|훨씬|좀|조금|병이|감기가|빨리)$/.test(prevW0) ? null : splitParticle(core); /* 더 나은 글 = better (낫다) */
      if (!sp && nounMark(core)) { w.segs = nounMark(core); return; }
      if (!sp && core === "길이" && /^(너무|많이|아주|좀|정말)?(미끄|막히|막혀|막혔|막힙|좁|복잡|어두|위험|멀|먼)/.test(/^(너무|많이|아주|좀|정말)$/.test(cores[wi + 1] || "") ? cores[wi + 2] || "" : cores[wi + 1] || "")) { w.segs = [{ t: "길" }, { t: "이", c: "part" }]; return; } /* the road, not the length: mark only */
      if (sp) {
        w.particle = sp;
        if (w.core === "저가" && /^(물건|상품|제품|항공|항공사|매장|브랜드|여행|호텔|전략|커피|화장품|의류)/.test(cores[wi + 1] || "")) { w.particle = null; return; } /* 저가 물건 = low-priced goods (2027-01-01) */
        var fx = fixParticle(sp.stem, sp.p);
        if (fx && fx.stem && core === "나가" && /(으로|로|에|밖|에서)$/.test(prevW0)) fx = null; /* 밖으로 나가 = go out (2026-12-04 corpus) */
        if (fx && core === "집는" && /[을를로]$/.test(prevW0)) fx = null; /* 쓰레기를 집는 사람 = pick up */
        /* 사람들이는 → 사람들은, 일이가 → 일이: two particles in a row (2026-12-08 native review). Known nouns only (먹이는 / 받아들이는 are verbs). */
        if (!fx && (sp.p === "는" || sp.p === "가") && /이$/.test(sp.stem)) {
          var b0 = sp.stem.slice(0, -1);
          if (b0 && hasFinal(last(b0)) && !I_NOUN.test(b0) && !/^(.*집들|.*나들|곁들|공들|길들|물들)$/.test(b0) && (NEUN_NOUNS.test(b0) || /^(일|것|곳)$/.test(b0) || (/들$/.test(b0) && b0.length >= 2 && !/[아어]들$/.test(b0)))) {
            var dp = sp.p === "는" ? "은" : "이";
            setIssue(w, [{ t: b0 }, { t: "이" + sp.p, c: "bad" }], b0 + dp, [{ t: b0 }, { t: dp, c: "ok" }], { rule: "dblPart", card: sp.p === "는" ? "eun-neun" : "i-ga", conf: "high" });
            return;
          }
        }
        if (fx) {
          if (fx.stem) setIssue(w, [{ t: sp.stem + sp.p, c: "bad" }], fx.stem + fx.fix,
            [{ t: fx.stem + fx.fix, c: "ok" }], { rule: fx.rule, card: fx.card, conf: fx.conf });
          else setIssue(w, [{ t: sp.stem }, { t: sp.p, c: "bad" }], sp.stem + fx.fix,
            [{ t: sp.stem }, { t: fx.fix, c: "ok" }], { rule: fx.rule, card: fx.card, conf: fx.conf });
        } else {
          var vs = verbShape(sp.stem, sp.p, cores[wi + 1] || "");
          w.segs = vs === "adv" ? [{ t: core }] : [{ t: sp.stem }, { t: sp.p, c: vs ? "end" : "part" }]; /* marks only: w.particle stays for the rules */
        }
      }
    });

    /* Pass 2: rules that look at the whole sentence. */
    var real = words.filter(function (w) { return w.core; });
    /* two words that should be one (2026-12-23, 51 wrong / right pairs from the owner). The empty half keeps its red mark; the space goes. */
    function joinTwo(i, right, info, onSecond) {
      var w1 = real[i], w2 = real[i + 1], keep = onSecond ? w2 : w1, gone = onSecond ? w1 : w2, whole = w1.core + " " + w2.core;
      setIssue(keep, [{ t: keep.core, c: "bad" }], right, [{ t: right, c: "ok" }], info);
      issues[issues.length - 1].wrong = whole;
      gone.segs = [{ t: gone.core, c: "bad" }]; gone.fix = { right: "", segs: [] };
      if (onSecond) keep.spell = true;
      words[words.indexOf(w1) + 1].dropped = true;
    }
    var BORROW = [[/^받(았|었)/, "빌렸"], [/^받아/, "빌려"], [/^받고/, "빌리고"], [/^받은/, "빌린"], [/^받을/, "빌릴"], [/^받는/, "빌리는"], [/^받습니다/, "빌립니다"], [/^받으/, "빌리"]];
    var LEARN = [[/^받(았|었)/, "배웠"], [/^받아/, "배워"], [/^받고/, "배우고"], [/^받은/, "배운"], [/^받을/, "배울"], [/^받는/, "배우는"], [/^받습니다/, "배웁니다"], [/^받으/, "배우"]];
    function learnt(c) { for (var b = 0; b < LEARN.length; b++) if (LEARN[b][0].test(c)) return c.replace(LEARN[b][0], LEARN[b][1]); return null; }
    /* everyday actions only, so states and nouns (예쁘지만, 단어지만, 좋아하지만) are never touched */
    var DO_STEM = /^(오|가|먹|마시|보|읽|자|만나|타|내리|사|입|듣|쓰|놀|만들|걷|뛰|나가|나오|들어가|돌아가|돌아오|보내|일어나|넘어지|도착하|출발하|기다리|배우|가르치|공부하|일하|운동하|연습하|노력하|요리하|청소하|전화하|쇼핑하|산책하|이야기하|여행하|준비하|하)$/;
    var YESTER = /^(어제|그저께|그제|어젯밤에|지난주에|지난달에|작년에)(는)?$/;
    function doStem(c) {
      if (c === "들을") return "듣"; if (c === "걸을") return "걷";
      var l = last(c), st = l === "을" ? c.slice(0, -1) : parts(l).jong === JONG_L ? c.slice(0, -1) + withJong(l, 0) : "";
      return DO_STEM.test(c) && /^(놀|만들)$/.test(c) ? c : DO_STEM.test(st) ? st : null;
    }
    /* a word that can only belong to the same clause: noun + particle, adverb, 만나서 / 가서 */
    function inClause(x) { return (!!x.particle && !/^(의|은|는)$/.test(x.particle.p)) || /^(저는|나는|저도|나도|제가|내가|우리는)$/.test(x.core) || ADVERBS.test(x.core) || /^(같이|함께|혼자|갑자기|계속|일찍|늦게|만나서|가서|와서)$/.test(x.core); }
    function borrow(c) { for (var b = 0; b < BORROW.length; b++) if (BORROW[b][0].test(c)) return c.replace(BORROW[b][0], BORROW[b][1]); return null; }
    /* the words before a name: 제 이름은 = sure, 저는 = ask; a name may have two words (사라 존슨) */
    function ownName(k) {
      if (k > 0 && /^[가-힣]{1,4}$/.test(real[k].core) && !real[k].particle && !real[k].punct) k--;
      if (/^이름(은|이)$/.test(real[k].core) && k > 0 && /^(제|내)$/.test(real[k - 1].core)) return "high";
      return /^(저는|전|나는|난)$/.test(real[k].core) && (k === 0 || /[.,!?…]/.test(real[k - 1].punct || "")) ? "low" : null;
    }
    function nameTail(name, t) { var f = hasFinal(last(name)); return /예요|에요/.test(t) ? (f ? "이에요" : "예요") : /라고/.test(t) ? (f ? "이라고" : "라고") : /야$/.test(t) ? (f ? "이야" : "야") : t; }
    real.forEach(function (w, i) {
      var n = real[i + 1], m;
      if (w.fix || !w.core) return;
      if (i && (m = w.core.match(/^([가-힣]{2,})씨(예요|에요|이에요|입니다|이야|야|라고|이라고)$/)) && !/(아저|날|글|솜|말|마음|맘|불|아가)씨/.test(w.core) && ownName(i - 1)) {
        var nm = m[1] + nameTail(m[1], m[2]); setIssue(w, [{ t: w.core, c: "bad" }], nm, [{ t: nm, c: "ok" }], { rule: "selfSsi", card: null, conf: ownName(i - 1) }); w.spell = true; return;
      }
      if ((m = w.core.match(/^빌려(받.+)$/)) && borrow(m[1])) { setIssue(w, [{ t: w.core, c: "bad" }], borrow(m[1]), [{ t: borrow(m[1]), c: "ok" }], { rule: "borrowOnce", card: null, conf: "high" }); w.spell = true; return; }
      if (!n || n.fix || w.punct) return;
      /* 제 이름은 김민수 씨예요 → 김민수예요 (2027-01-01): no 씨 / 님 on your own name. 저는 민수 씨예요 is only asked about. */
      if ((m = n.core.match(/^(?:씨|님)(예요|에요|이에요|입니다|이야|야|라고|이라고)$/)) && i >= 1 && /^[가-힣]{2,}$/.test(w.core) && !w.particle && ownName(i - 1) && (i + 2 === real.length || /[.!?…]/.test(n.punct || "") || /라고$/.test(m[1])))
        return joinTwo(i, w.core + nameTail(w.core, m[1]), { rule: "selfSsi", card: null, conf: ownName(i - 1) }, true);
      /* 선생님, 시간이 계세요? → 있으세요?; 질문이 안 계세요? → 없으세요? (2027-01-01) */
      var hv = (w.core.match(/^([가-힣]+)(이|가|은|는|도)$/) || [])[1];
      if ((hv && HAVE_THING.test(hv)) || (/^(시간|질문|약속)$/.test(w.core) && /^(계(세요|십니까|신가요|셨어요|셨나요)|혹시|지금)$/.test(n.core))) {
        if (n.core === "안" && real[i + 2] && !real[i + 2].fix && notStay(real[i + 2].core)) { joinTwo(i + 1, notStay(real[i + 2].core).replace(/^있/, "없"), { rule: "thingSi", card: null, conf: "high" }, true); return; }
        var hn = /^(혹시|지금|좀|많이|더|또|오늘|내일)$/.test(n.core) && real[i + 2] && !n.punct ? real[i + 2] : n, hr = hn.fix ? null : notStay(hn.core);
        if (hr) { setIssue(hn, [{ t: hn.core, c: "bad" }], hr, [{ t: hr, c: "ok" }], { rule: "thingSi", card: null, conf: "high" }); hn.spell = true; return; }
      }
      /* 돈을 빌려 받았어요 → 빌렸어요 */
      /* 열 살 있어요 → 열 살이에요; 저는 미국 사람 있어요 → 사람이에요 (2026-12-29) */
      if (NOT_IS.hasOwnProperty(n.core) && i && ((/^살이?$/.test(w.core) && (/^(한|두|세|네|다섯|여섯|일곱|여덟|아홉|(열|스물|서른|마흔|쉰)(한|두|세|네|다섯|여섯|일곱|여덟|아홉)?|스무|몇|\d+)$/.test(real[i - 1].core))) ||
          (w.core === "사람" && i === 2 && real.length === 4 && /^(저는|나는|전|난)$/.test(real[0].core) && COUNTRY.test(real[1].core)))) return joinTwo(i, w.core.replace(/이$/, "") + NOT_IS[n.core], { rule: "beNoun", card: null, conf: "high" }, true);
      /* 제 책이 안 이에요 → 아니에요; 다섯 월이에요 → 오월이에요 (2026-12-29) */
      if (w.core === "안" && NOT_COP.hasOwnProperty(n.core) && i && /[이가]$/.test(real[i - 1].core)) return joinTwo(i, NOT_COP[n.core], { rule: "notNoun", card: null, conf: "high" }, true);
      if (MONTHS.hasOwnProperty(w.core) && (m = n.core.match(/^월(에|이에요|예요|입니다|이야|부터|까지|은|이|에는|이었어요)?$/))) return joinTwo(i, MONTHS[w.core] + "월" + (m[1] === "예요" ? "이에요" : m[1] || ""), { rule: "sinoUnit", card: null, conf: "high" }, true);
      /* 아침밥 커녕 → 아침밥은커녕, 밥은 커녕 → 밥은커녕 (2026-12-29, learner sentences). 밥커녕 written together is right too */
      if (n.core === "커녕" && w.core.length > 0 && !/[.!?,…]/.test(w.punct || "") && isH(last(w.core))) return joinTwo(i, (/.[은는]$/.test(w.core) && !/^(가은|마는)$/.test(w.core) ? w.core : w.core + (hasFinal(last(w.core)) ? "은" : "는")) + "커녕", { rule: "keonyeong", card: null, conf: "high" });
      /* 쌓이는 게 마련이다 → 쌓이게 마련이다 */
      if (n.core === "게" && /.는$/.test(w.core) && real[i + 2] && /^마련(이|입)/.test(real[i + 2].core) && !w.punct && !n.punct) return joinTwo(i, geStem(w.core.slice(0, -1)) + "게", { rule: "geMaryeon", card: null, conf: "high" });
      /* 밤 때 → 밤에. 저녁때 / 점심때 are words, so only these */
      if ((m = w.core.match(/^(방학|생일|휴가|시험|고등학교|중학교|대학교|초등학교)(을|를)$/)) && /^때(에|는|에는|마다)?$/.test(n.core) && !/[.!?,…]/.test(w.punct || "")) return joinTwo(i, m[1] + " " + n.core, { rule: "whenNoun", card: null, conf: "high" });
      if (/^(밤|새벽|낮|오전|오후)$/.test(w.core) && /^때(에|는|에는)?$/.test(n.core) && !/[.!?,…]/.test(w.punct || "")) return joinTwo(i, w.core + (/는$/.test(n.core) ? "에는" : "에"), { rule: "nightTime", card: null, conf: "high" });
      if (w.core === "빌려" && borrow(n.core)) return joinTwo(i, borrow(n.core), { rule: "borrowOnce", card: null, conf: "high" }, true);
      /* 영화는 재미있게 있었어요 → 재미있었어요 (친구들과 재미있게 있었어요 = had a good time, so only with a thing as the subject) */
      if ((m = w.core.match(/^((?:재미|맛|멋)[있없])게$/)) && /^있(었|어|습|는데|고|지만)/.test(n.core) &&
        !real.slice(0, i).some(function (x) { return /[.!?。]/.test(x.punct || ""); }) && real.slice(0, i).some(function (x) { return /(영화|드라마|책|소설|음식|요리|노래|음악|게임|공연|콘서트|이야기|빵|밥|커피|옷|이것|그것|만화|경기|축제)(은|는|이|가|도)$/.test(x.core); }) &&
        !real.slice(0, i).some(function (x) { return /(와|과|하고|랑|에서)$/.test(x.core); })) return joinTwo(i, m[1] + n.core.slice(1), { rule: "beAdj", card: null, conf: "high" }, true);
      /* 일어나고 바로 샤워했어요 → 일어나자마자 (low; 먹고 바로, 끝나고 바로 are fine) */
      if (w.core === "일어나고" && n.core === "바로" && i + 2 < real.length) return joinTwo(i, "일어나자마자", { rule: "asSoonAs", card: null, conf: "low" });
      /* 어제 비가 오기 때문에 집에 있었어요 → 와서: the cause is over too. Lasting reasons (좋아하기 때문에) stay. */
      if (n.core === "때문에" && (m = w.core.match(/^(.+)기$/)) && lastPast() && !real.slice(i + 2).some(function (x) { return /(다|라|자|냐)고$/.test(x.core); }) &&
        real.slice(0, i).some(function (x) { return /^(어제|그저께|그제|아까|지난주|지난달|작년|어젯밤)(는|에|에는)?$/.test(x.core); }) &&
        ((m[1] === "오" && /^(비가|눈이)$/.test((real[i - 1] || {}).core || "") || (m[1] === "오" && /^(많이|계속|갑자기)$/.test((real[i - 1] || {}).core || "") && /^(비가|눈이)$/.test((real[i - 2] || {}).core || ""))) ||
          /^(아프|피곤하|바쁘|춥|덥|늦|졸리|배고프|힘들)$/.test(m[1]))) {
        var bi = inf(m[1]);
        if (bi) return joinTwo(i, bi + "서", { rule: "pastBecause", card: "aseo-nikka", conf: "high" });
      }
      /* 동생에게 한국어를 가르쳐 받았어요 → 배웠어요 */
      if (w.core === "가르쳐" && learnt(n.core)) {
        /* 친구가 저에게 한국어를 가르쳐 받았어요 → 친구에게 한국어를 배웠어요: I am the one who learned */
        var tq = -1;
        real.slice(0, i).forEach(function (x, q) { if (/^(저|나)(에게|한테)$/.test(x.core)) tq = q; });
        var ta = tq > 0 ? real[tq - 1] : null, tb = tq > 0 ? real[tq] : null;
        if (ta && !ta.fix && !tb.fix && ta.particle && /^(이|가)$/.test(ta.particle.p)) {
          var tw = tb.core.slice(1), ts0 = ta.particle.stem;
          setIssue(ta, [{ t: ts0 }, { t: ta.particle.p, c: "bad" }], ts0 + tw, [{ t: ts0 }, { t: tw, c: "ok" }], { rule: "teachLearn", card: null, conf: "high" });
          issues[issues.length - 1].wrong = ta.core + " " + tb.core;
          tb.segs = [{ t: tb.core, c: "bad" }]; tb.fix = { right: "", segs: [] }; words[words.indexOf(tb) + 1].dropped = true;
        }
      }
      if (w.core === "가르쳐" && learnt(n.core)) return joinTwo(i, learnt(n.core), { rule: "teachLearn", card: null, conf: "high" }, true);
      /* 도와주기 때문에 고마웠어요 → 도와줘서: thanks and apologies give the reason with -아/어서 */
      if (n.core === "때문에" && (m = w.core.match(/^(.+)기$/)) && !/이$/.test(m[1]) && /^(고마|고맙|감사|미안|죄송|반가|반갑)/.test((real[i + 2] || {}).core || "") && !/(지만|는데|은데|ㄴ데|한데)$/.test(real[i + 2].core)) {
        var ts = m[1], tl = parts(last(ts)).jong === JONG_SS && !/[있겠]$/.test(ts) ? ts.slice(0, -1) + withJong(last(ts), 0) : inf(ts);
        if (tl) return joinTwo(i, tl + "서", { rule: "thanksBecause", card: "aseo-nikka", conf: "high" });
      }
      /* 어제 친구를 만나서 같이 밥을 먹을 거예요 → 먹었어요 (low). Only when every word after 어제 belongs to this clause */
      if (i === real.length - 2 && /^(거예요|거야|겁니다|거다|것입니다)$/.test(n.core) && !/\?/.test(n.punct || "")) {
        var ds = doStem(w.core), yi = -1;
        real.slice(0, i).forEach(function (x, q) { if (YESTER.test(x.core) || (/^(주말|주|달|해|[월화수목금토일]요일)에(는)?$/.test(x.core) && q && real[q - 1].core === "지난") || /^지난주말에(는)?$/.test(x.core)) yi = q; });
        if (ds && yi >= 0 && !/(오늘|내일|모레|이따|이제|지금|다음|나중)/.test(text) && real.slice(yi + 1, i).every(function (x, q, arr) { return !x.punct && (inClause(x) || x.core === "나서" || x.core === "만나고" || /^(생일|축하|감사|새해|한국|한국어|영어)$/.test(x.core) || (/고$/.test(x.core) && DO_STEM.test(x.core.slice(0, -1)) && (arr[q + 1] || {}).core === "나서")); })) {
          var dp = renderLevel({ kind: "past", P: pastStem(ds) }, n.core === "거야" ? "casual" : n.core === "거다" ? "plain" : /니다$/.test(n.core) ? "formal" : "polite", false);
          if (dp && !heldBack("pastWord", w.core + " " + n.core)) return joinTwo(i, dp, { rule: "pastWord", card: null, conf: "low" }, true);
        }
      }
      /* 2026-12-23, from the sheet. 추워게 되었어요 → 추워졌어요, 친하게 졌어요 → 친해졌어요 */
      if ((m = w.core.match(/^(.*[가-힣])게$/)) && !/^(그렇|이렇|어떻)$/.test(m[1])) {
        var bj = /[아어워려해러라와빠]$/.test(m[1]) && isAdjective(stemFromInf(m[1]) || "") ? m[1] : null, bn = n.core.match(/^(되었|됐|돼|됩|되)(.*)$/), bt = n.core.match(/^졌(.+)$/);
        if (bj && bn) return joinTwo(i, bj + { "되었": "졌", "됐": "졌", "돼": "져", "됩": "집", "되": "지" }[bn[1]] + bn[2], { rule: "becomeJi", card: null, conf: "high" }, true);
        if (bt && (bj || isDescriptive(m[1]) || /하$/.test(m[1])) && (bj || inf(m[1]))) return joinTwo(i, (bj || inf(m[1])) + "졌" + bt[1], { rule: "becomeJi", card: null, conf: "high" }, true);
      }
      /* 문이 저절로 닫았어요 → 닫혔어요 */
      if (i === real.length - 2 && (m = n.core.match(/^(닫았|열었)(어요|어|습니다|다)$/)) && /^(문이|창문이|대문이|뚜껑이)$/.test(/^(저절로|갑자기|스르르|천천히)$/.test(w.core) && i > 0 ? real[i - 1].core : w.core)) {
        var dp5 = { "닫았": "닫혔", "열었": "열렸" }[m[1]] + m[2];
        setIssue(n, [{ t: n.core, c: "bad" }], dp5, [{ t: dp5, c: "ok" }], { rule: "doorPass", card: null, conf: "high" }); n.spell = true; return;
      }
      /* 경찰이 도둑을 잡혔어요 → 잡았어요 (손을 잡혔다 / 약점을 잡혔다 are right) */
      if ((m = n.core.match(/^(잡혔|닫혔|열렸|들렸)(어요|어|습니다|다)$/)) && w.particle && /^(을|를)$/.test(w.particle.p) && !/(손|팔|발|발목|손목|멱살|약점|꼬리|덜미)$/.test(w.particle.stem)) {
        var ca = { "잡혔": "잡았", "닫혔": "닫았", "열렸": "열었", "들렸": "들었" }[m[1]] + m[2];
        setIssue(n, [{ t: n.core, c: "bad" }], ca, [{ t: ca, c: "ok" }], { rule: "catchAct", card: null, conf: "high" }); n.spell = true; return;
      }
      /* 소리가 작아서 잘 안 들어요 → 들려요 */
      if (i === real.length - 2 && /^(안|잘)$/.test(w.core) && (m = n.core.match(/^들(어요|어|었어요|었어|었습니다|습니다)$/))) {
        var hq = -1; real.slice(0, i).forEach(function (x, q) { if (/소리(가|는)$/.test(x.core)) hq = q; });
        if (hq >= 0 && !real.slice(hq, i).some(function (x) { return x.particle && /^(을|를)$/.test(x.particle.p); })) {
          var hp = { "어요": "들려요", "어": "들려", "었어요": "들렸어요", "었어": "들렸어", "었습니다": "들렸습니다", "습니다": "들립니다" }[m[1]];
          setIssue(n, [{ t: n.core, c: "bad" }], hp, [{ t: hp, c: "ok" }], { rule: "hearPass", card: null, conf: "high" }); n.spell = true; return;
        }
      }
      /* 의자에 앉고 있어요 → 앉아 있어요 (low), 문이 활짝 열리고 있어요 → 열려 있어요 */
      if (/^있(어요|어|습니다|다|었.*|는.*|으.*|고|지만)$/.test(n.core) && (/^(앉고|눕고|서고)$/.test(w.core) || (/^(열리고|닫히고)$/.test(w.core) && /^(활짝|꽉|꼭)$/.test((real[i - 1] || {}).core || "")))) {
        var sp5 = { "앉고": "앉아", "눕고": "누워", "서고": "서", "열리고": "열려", "닫히고": "닫혀" }[w.core];
        setIssue(w, [{ t: w.core, c: "bad" }], sp5, [{ t: sp5, c: "ok" }], { rule: "sitState", card: null, conf: "low" }); return;
      }
      /* 잠을 하고 싶어요 → 자고 */
      if (w.core === "잠을" && (m = n.core.match(/^(하고|해요|해|했어요|했어|했습니다|했다|합니다|한다|하면|해서|하는|할)$/))) {
        var sl = { "하고": "자고", "해요": "자요", "해": "자", "했어요": "잤어요", "했어": "잤어", "했습니다": "잤습니다", "했다": "잤다", "합니다": "잡니다", "한다": "잔다", "하면": "자면", "해서": "자서", "하는": "자는", "할": "잘" }[m[1]];
        setIssue(n, [{ t: n.core, c: "bad" }], sl, [{ t: sl, c: "ok" }], { rule: "sleepObj", card: null, conf: "high" }); n.spell = true; return;
      }
      /* 한국어를 공부를 해요 → 한국어 공부를 */
      if (w.particle && /^(을|를)$/.test(w.particle.p) && /(한국어|영어|일본어|중국어|한국말|수학|시험|피아노|기타|요리|수영|발음|문법)$/.test(w.particle.stem) && /^(공부|연습|수업|숙제|준비)를?을?$/.test(n.core) && /(를|을)$/.test(n.core) && /^(하|해|했|합|한|할)/.test((real[i + 2] || {}).core || "")) {
        setIssue(w, [{ t: w.particle.stem }, { t: w.particle.p, c: "bad" }], w.particle.stem, [{ t: w.particle.stem, c: "ok" }], { rule: "dblObj", card: null, conf: "high" }); return;
      }
      /* 친구가 저에게 선물을 줘서 정말 기뻐했어요 → 기뻤어요 (low) */
      if (i === real.length - 2 && (m = n.core.match(/^(기뻐|슬퍼)했(어요|어|습니다|다)$/)) && real.some(function (x, q) { return /^(저에게|나에게|저한테|나한테)$/.test(x.core) && real.slice(q + 1, i + 1).some(function (y) { return /^(줘서|주셔서|해서)$/.test(y.core); }); })) {
        var fs = (m[1] === "기뻐" ? "기뻤" : "슬펐") + m[2];
        setIssue(n, [{ t: n.core, c: "bad" }], fs, [{ t: fs, c: "ok" }], { rule: "feelSelf", card: null, conf: "low" }); n.spell = true; return;
      }
      /* 가격을 도 중요하다 → 가격도: 도 is written without a space and takes the place of 을/를 */
      if (n.core === "도" && w.particle && /^(은|는|이|가|을|를)$/.test(w.particle.p) && w.particle.stem) return joinTwo(i, w.particle.stem + "도", { rule: "doPart", card: null, conf: "high" });
      /* 밥을 먹은 자마자 → 먹자마자, 집에 간 자마자 → 가자마자 (2026-12-30) */
      if (n.core === "자마자" && isH(last(w.core)) && parts(last(w.core)).jong === 4) {
        var jm = w.core, j0 = jm.slice(0, -1) + withJong(last(jm), 0), jL = jm.slice(0, -1) + withJong(last(jm), JONG_L), js = null;
        if (/은$/.test(jm) && hasFinal(last(jm.slice(0, -1)))) js = jm.slice(0, -1);
        else if (/는$/.test(jm) && MIX_V.indexOf(jm.slice(0, -1)) >= 0) js = jm.slice(0, -1);
        else if (MIX_V.indexOf(j0) >= 0 || /하$/.test(j0)) js = j0;
        else if (MIX_V.indexOf(jL) >= 0) js = jL;
        if (js) return joinTwo(i, js + "자마자", { rule: "jamaja", card: null, conf: "high" });
      }
      /* 똥똥해질 됐다 → 똥똥해졌다 (2026-12-30) */
      if ((m = w.core.match(/^(.+[해워아어려러라빠파퍼])질$/)) && (/^(됐|되었)(다|어요|습니다|어|는데|고|지만)$/.test(n.core))) return joinTwo(i, m[1] + "졌" + n.core.replace(/^(됐|되었)/, ""), { rule: "becomeJi", card: null, conf: "high" }, true);
      /* 맛있 없어요 → 맛없어요 (2026-12-30) */
      if ((m = w.core.match(/^(맛|재미|멋)있$/)) && /^없[가-힣]+$/.test(n.core)) return joinTwo(i, m[1] + n.core, { rule: "spellWord", card: null, conf: "high" }, true);
      if (w.core === "우" && /^나라(는|가|를|에|에서|에는|에서는|의|도|와|로|하고)?$/.test(n.core)) return joinTwo(i, "우리" + n.core, { rule: "spellWord", card: null, conf: "high" }); /* 우 나라 → 우리나라 (2026-12-30) */
      /* 틀림 없다 → 틀림없다: one word */
      if (w.core === "틀림" && /^없(다|어요|어|습니다)$/.test(n.core)) return joinTwo(i, "틀림" + n.core, { rule: "spellWord", card: null, conf: "high" }, true);
      /* 2026-12-23, fifth set of pairs. 약속을 만났어요 → 약속을 했어요 */
      if (w.core === "약속을" && (m = n.core.match(/^만(났|나|납)(어요|어|습니다|다|요|니다)$/))) {
        var pd = { "났": "했", "나": "해", "납": "합" }[m[1]] + m[2];
        setIssue(n, [{ t: n.core, c: "bad" }], pd, [{ t: pd, c: "ok" }], { rule: "promiseDo", card: null, conf: "high" });
        n.spell = true;
        return;
      }
      /* 모르는 단어가 사전을 찾아봐요 → 단어를 사전에서 (학생이 사전을 찾아봐요 is right) */
      if (n.core === "사전을" && /^찾(아|았|는|습)/.test((real[i + 2] || {}).core || "") && w.particle && /^(이|가|을|를)$/.test(w.particle.p) && /(단어|표현|말|뜻|한자|낱말)$/.test(w.particle.stem)) {
        var lk = w.particle.stem, lo = hasFinal(last(lk)) ? "을" : "를";
        if (w.particle.p !== lo) setIssue(w, [{ t: lk }, { t: w.particle.p, c: "bad" }], lk + lo, [{ t: lk }, { t: lo, c: "ok" }], { rule: "lookUp", card: "eul-reul", conf: "high" });
        setIssue(n, [{ t: "사전" }, { t: "을", c: "bad" }], "사전에서", [{ t: "사전" }, { t: "에서", c: "ok" }], { rule: "lookUp", card: "e-eseo", conf: "high" });
        return;
      }
      /* 내일 비가 왔지만 학교에 갈 거예요 → 오더라도 */
      if (n.core === "왔지만" && /^(비|눈)가$|^(비|눈)이$/.test(w.core) && i > 0 && /^(내일|모레)(은|는)?$/.test(real[i - 1].core) && /^(거예요|거야|겁니다|거다)$/.test(real[real.length - 1].core)) {
        setIssue(n, [{ t: n.core, c: "bad" }], "오더라도", [{ t: "오더라도", c: "ok" }], { rule: "futureBut", card: null, conf: "high" });
        return;
      }
      /* 어제는 비가 많이 오니까 집에 있었어요 → 와서 (low) */
      if (n.core === "오니까" && lastPast()) {
        if (/^(비가|눈이)$/.test(w.core) && YESTER.test((real[i + 2] || {}).core || "")) { /* 비가 오니까 어제 집에 있었어요 */
          setIssue(n, [{ t: n.core, c: "bad" }], "와서", [{ t: "와서", c: "ok" }], { rule: "rainSeo", card: "aseo-nikka", conf: "low" });
          return;
        }
        var rb = /^(많이|너무|계속|갑자기)$/.test(w.core) ? i - 1 : i;
        if (rb > 0 && /^(비가|눈이)$/.test(real[rb].core) && YESTER.test(real[rb - 1].core)) {
          setIssue(n, [{ t: n.core, c: "bad" }], "와서", [{ t: "와서", c: "ok" }], { rule: "rainSeo", card: "aseo-nikka", conf: "low" });
          return;
        }
      }
      /* 친구가 저에게 사진을 찍었어요 → 찍어 줬어요 (low) */
      if (w.core === "사진을" && i > 0 && /[가-힣](에게|한테)$/.test(real[i - 1].core) && i === real.length - 2 && (m = n.core.match(/^찍(었어요|었어|었습니다|었다|어요|습니다)$/))) {
        var ph = "찍어 " + { "었어요": "줬어요", "었어": "줬어", "었습니다": "줬습니다", "었다": "줬다", "어요": "줘요", "습니다": "줍니다" }[m[1]];
        setIssue(n, [{ t: n.core, c: "bad" }], ph, [{ t: ph, c: "ok" }], { rule: "photoFor", card: null, conf: "low" });
        n.spell = true;
        return;
      }
      /* 친구를 만나고 같이 밥을 먹었어요 → 만나서 (low): meeting is what makes the next thing possible */
      if (w.core === "만나고" && i > 0 && /(을|를|에서)$/.test(real[i - 1].core) && lastPast() && (/^(같이|함께)$/.test(n.core) || (i === real.length - 2 && /^이야기했/.test(n.core)))) {
        setIssue(w, [{ t: "만나" }, { t: "고", c: "bad" }], "만나서", [{ t: "만나" }, { t: "서", c: "ok" }], { rule: "meetSeo", card: null, conf: "low" });
        return;
      }
      /* 어제 너무 피곤해서 일찍 자고 있어요 → 일찍 잤어요 (low) */
      if (w.core === "자고" && i > 1 && /^(일찍|늦게)$/.test(real[i - 1].core) && i === real.length - 2 && (m = n.core.match(/^있(어요|어|습니다|다)$/)) && real.slice(0, i - 1).some(function (x) { return YESTER.test(x.core); }) && !/(지금|오늘|아직)/.test(text)) return joinTwo(i, "잤" + m[1], { rule: "pastWord", card: null, conf: "low" }, true);
      /* 오늘 아침에 늦게 일어나서 회사에 지각해요 → 지각했어요 (low): one morning that is over */
      if (i === real.length - 2 && real[0].core === "오늘" && (m = n.core.match(/^지각(해요|해|합니다|한다)$/)) && !/\?/.test(n.punct || "") && /(늦게 (일어나|자)서|늦잠을 자서)/.test(text)) {
        var lt = "지각" + { "해요": "했어요", "해": "했어", "합니다": "했습니다", "한다": "했다" }[m[1]];
        setIssue(n, [{ t: n.core, c: "bad" }], lt, [{ t: lt, c: "ok" }], { rule: "pastWord", card: null, conf: "low" });
        n.spell = true;
        return;
      }
      /* 어제는 만나기로 하지만 만나지 못했어요 → 했지만 */
      if (n.core === "하지만" && /기로$/.test(w.core) && lastPast() && real.slice(0, i).some(function (x) { return YESTER.test(x.core); })) {
        setIssue(n, [{ t: n.core, c: "bad" }], "했지만", [{ t: "했지만", c: "ok" }], { rule: "pastBut", card: null, conf: "high" });
        return;
      }
      /* 2026-12-23, fourth set of pairs. 화를 생겼어요 → 화를 냈어요 */
      if (w.core === "화를" && (m = n.core.match(/^생(겼|겨|기|긴)(.*)$/))) {
        var an = { "겼": "냈", "겨": "내", "기": "내", "긴": "낸" }[m[1]] + m[2];
        setIssue(n, [{ t: n.core, c: "bad" }], an, [{ t: an, c: "ok" }], { rule: "angryAt", card: null, conf: "high" });
        n.spell = true;
        return;
      }
      /* 그 사람에게 마음이 들었어요 → 그 사람이 마음에 들었어요 */
      if ((m = w.core.match(/^(.+)(에게|한테)$/)) && n.core === "마음이" && /^(들었|들어|듭)/.test((real[i + 2] || {}).core || "")) {
        var ls = m[1] === "저" ? "제가" : m[1] === "나" ? "내가" : m[1] + (hasFinal(last(m[1])) ? "이" : "가");
        setIssue(w, [{ t: w.core, c: "bad" }], ls, [{ t: ls, c: "ok" }], { rule: "likeMind", card: null, conf: "high" });
        issues[issues.length - 1].wrong = w.core + " " + n.core; issues[issues.length - 1].right = ls + " 마음에";
        n.segs = [{ t: "마음" }, { t: "이", c: "bad" }]; n.fix = { right: "마음에", segs: [{ t: "마음" }, { t: "에", c: "ok" }] };
        return;
      }
      /* 맵고 하지만 맛있어요 → 맵지만 (2027-01-01) */
      var mb; if (n.core === "하지만" && !w.punct && i + 2 < real.length && (mb = w.core.match(/^([가-힣]+)고$/)) && (isDescriptive(mb[1]) || DICT_VERBS.test(mb[1]) || HA_ADJ.test(mb[1]) || /[았었했]$/.test(mb[1])) && !/^(그리|하)$/.test(mb[1])) return joinTwo(i, mb[1] + "지만", { rule: "butJoin", card: null, conf: "high" });
      /* 배우기 시작하고 벌써 1년이 됐어요 → 시작한 지 */
      if (w.core === "시작하고" && i > 0 && /기$/.test(real[i - 1].core) && /^(벌써|이제|지금|거의|약|[0-9]+.*|한|두|세|네|일|이|삼|사|오|육|칠|팔|구|십|여섯|다섯|일곱|여덟|아홉|열)$/.test(n.core) && /^(됐|되었|지났|돼요|됩)/.test(real[real.length - 1].core) && /(년|달|개월|주일|주|일|시간)(이|가)$/.test(real[real.length - 2].core)) {
        setIssue(w, [{ t: "시작" }, { t: "하고", c: "bad" }], "시작한 지", [{ t: "시작" }, { t: "한 지", c: "ok" }], { rule: "jiSince", card: null, conf: "high" });
        return;
      }
      /* 내일 비가 왔기 때문에 집에 있을 거예요 → 올 것이기 때문에 (내일 콘서트 표를 샀기 때문에 is right, so only N이/가 오다 / 가다) */
      if (n.core === "때문에" && /^(왔|갔)기$/.test(w.core) && i >= 2 && /(이|가)$/.test(real[i - 1].core) && /^(내일|모레|내년)(은|는|에)?$/.test(real[i - 2].core) && /^(거예요|거야|겁니다|거다)$/.test(real[real.length - 1].core)) {
        var fb = (w.core.charAt(0) === "왔" ? "올" : "갈") + " 것이기";
        setIssue(w, [{ t: w.core, c: "bad" }], fb, [{ t: fb, c: "ok" }], { rule: "futureBecause", card: null, conf: "high" });
        return;
      }
      /* 오늘은 … 나가지 않을 거였어요 → 거예요 (low; 원래 갈 거였어요 = was going to) */
      if (i === real.length - 2 && (m = n.core.match(/^거였(어요|어|습니다|다)$/)) && parts(last(w.core)).jong === JONG_L && /^(오늘|내일)(은)?$/.test(real[0].core) && !/(원래|사실|처음|어제|아까)/.test(text)) {
        var np = { "어요": "거예요", "어": "거야", "습니다": "겁니다", "다": "거다" }[m[1]];
        setIssue(n, [{ t: n.core, c: "bad" }], np, [{ t: np, c: "ok" }], { rule: "notPastPlan", card: null, conf: "low" });
        n.spell = true;
        return;
      }
      /* 2026-12-23, third set of pairs. 공부한 지 2년 동안이에요 → 2년이 됐어요 */
      if (i === real.length - 2 && /^동안(이에요|입니다|이야|이다)$/.test(n.core) && /(년|달|개월|주|주일|일|시간|분)$/.test(w.core) && real.slice(Math.max(0, i - 3), i).some(function (x) { return /(^|[가-힣])지$/.test(x.core); })) {
        var ji = w.core + (hasFinal(last(w.core)) ? "이" : "가"), jd = { "동안이에요": "됐어요", "동안입니다": "됐습니다", "동안이야": "됐어", "동안이다": "됐다" }[n.core], jw = w.core + " " + n.core;
        w.segs = [{ t: w.core, c: "bad" }]; w.fix = { right: ji, segs: [{ t: ji, c: "ok" }] };
        setIssue(n, [{ t: n.core, c: "bad" }], jd, [{ t: jd, c: "ok" }], { rule: "jiTime", card: null, conf: "high" });
        issues[issues.length - 1].wrong = jw; issues[issues.length - 1].right = ji + " " + jd;
        n.spell = true;
        return;
      }
      /* 저에게 친절을 해요 → 친절해요 */
      if ((m = w.core.match(/^(친절|피곤|조용|건강|깨끗|편리|불편|행복)을$/)) && /^(해요?|했[가-힣]*|합니다|하다|하고|해서|한다|하지만|하면|하네요)$/.test(n.core)) return joinTwo(i, m[1] + n.core, { rule: "adjHada", card: null, conf: "high" }, true);
      /* 친구에게 선물을 주고 받았어요 → 친구와 선물을 주고받았어요 (에게 → 와 is below) */
      if (w.core === "주고" && /^받/.test(n.core) && i >= 2 && /(을|를)$/.test(real[i - 1].core) && /(에게|한테)$/.test(real[i - 2].core)) return joinTwo(i, "주고" + n.core, { rule: "spellWord", card: null, conf: "high" }, true);
      /* 오늘 아침에 일어나면 바로 샤워했어요 → 일어나자마자: one finished morning, not a condition */
      if (w.core === "일어나면" && n.core === "바로" && i + 2 < real.length && lastPast() && real.slice(0, i).some(function (x) { return /^(오늘|어제|그저께)(은|는)?$/.test(x.core); })) return joinTwo(i, "일어나자마자", { rule: "asSoonAs", card: null, conf: "high" });
      /* 집에 오고 같이 저녁을 먹었어요 → 와서: coming is what makes the next action possible (only right before 같이 / 함께) */
      if (/^(오고|가고)$/.test(w.core) && /^(같이|함께)$/.test(n.core) && i > 0 && /에$/.test(real[i - 1].core) && lastPast()) {
        var gs9 = w.core === "오고" ? "와서" : "가서";
        setIssue(w, [{ t: w.core, c: "bad" }], gs9, [{ t: gs9, c: "ok" }], { rule: "goSeo", card: null, conf: "high" });
        return;
      }
      /* 감기에 걸리고 있어요 → 걸려 있어요 */
      if (w.core === "걸리고" && /^있/.test(n.core) && /^(감기|독감|병|코로나|몸살)에$/.test((real[i - 1] || {}).core || "")) { setIssue(w, [{ t: w.core, c: "bad" }], "걸려", [{ t: "걸려", c: "ok" }], { rule: "sickState", card: null, conf: "high" }); return; }
      /* 공부한 지 일 년 동안 됐어요 → 일 년이 */
      if (n.core === "동안" && /^(.*)(년|달|개월|주|주일|일|시간|분)$/.test(w.core) && /^(됐|되었|돼|됩|지났|지나)/.test((real[i + 2] || {}).core || "") &&
        real.slice(Math.max(0, i - 3), i).some(function (x) { return /(^|[가-힣])지$/.test(x.core); })) return joinTwo(i, w.core + (hasFinal(last(w.core)) ? "이" : "가"), { rule: "jiTime", card: null, conf: "high" });
    });
    /* 할머니께서 저에게 선물을 줬어요 → 주셨어요: 께서 asks for -(으)시-. Only when every word in between belongs to that subject */
    (function () {
      var e = real[real.length - 1], q = -1, mh;
      if (!e || e.fix) return;
      real.forEach(function (x, j) { if (/[가-힣]께서$/.test(x.core)) q = j; });
      if (q < 0 || !(mh = e.core.match(/^(줬|했|갔|왔|봤|샀|만들었|가르쳤|말했)(어요|어|습니다|다)$/))) return;
      if (!real.slice(q + 1, -1).every(function (x) { return !x.punct && (/^(그|이|제|내|우리)$/.test(x.core) || YESTER.test(x.core) || (inClause(x) && !/^(저는|나는|저도|나도|제가|내가|우리는|만나서|가서|와서)$/.test(x.core) && !(x.particle && /^(이|가)$/.test(x.particle.p) && !THING_NOUN.test(x.particle.stem)))); })) return;
      var hv = { "줬": "주셨", "했": "하셨", "갔": "가셨", "왔": "오셨", "봤": "보셨", "샀": "사셨", "만들었": "만드셨", "가르쳤": "가르치셨", "말했": "말씀하셨" }[mh[1]] + mh[2];
      setIssue(e, [{ t: e.core, c: "bad" }], hv, [{ t: hv, c: "ok" }], { rule: "honSi", card: null, conf: "high" });
      e.spell = true;
    })();
    /* the last word: 어제부터 … 배우기 시작해요 → 시작했어요 (starting is one moment); 어제 만나기로 했지만 만나지 못해요 → 못했어요 */
    (function () {
      var e = real[real.length - 1], b4 = real[real.length - 2], r9 = null, m9;
      if (!e || !b4 || e.fix || /\?/.test(e.punct || "")) return;
      var ys = real.some(function (x) { return YESTER.test(x.core) || /^(어제|그저께|작년|지난주|지난달)부터$/.test(x.core); });
      if (!ys || /(오늘|내일|지금|요즘|이제|매일)/.test(text)) return;
      if ((m9 = e.core.match(/^시작(해요|해|합니다|한다)$/)) && real.slice(0, -1).every(function (x) { return /기$/.test(x.core) || inClause(x) || /부터$/.test(x.core) || YESTER.test(x.core); })) r9 = "시작" + { "해요": "했어요", "해": "했어", "합니다": "했습니다", "한다": "했다" }[m9[1]];
      if ((m9 = e.core.match(/^(못|않)(해요|해|합니다|한다|아요|아|습니다|는다)$/)) && /지$/.test(b4.core) && real.some(function (x, q) { return x.core === "했지만" && /기로$/.test((real[q - 1] || {}).core || ""); })) r9 = m9[1] === "못" ? { "해요": "못했어요", "해": "못했어", "합니다": "못했습니다", "한다": "못했다" }[m9[2]] : { "아요": "않았어요", "아": "않았어", "습니다": "않았습니다", "는다": "않았다" }[m9[2]];
      if (!r9) return;
      setIssue(e, [{ t: e.core, c: "bad" }], r9, [{ t: r9, c: "ok" }], { rule: "pastWord", card: null, conf: "low" });
      e.spell = true;
    })();
    /* one word: 어제 비가 오지만 밖에 나갔어요 → 왔지만; 내일 시간이 있었으면 같이 갈 거예요 → 있으면 (2026-12-23) */
    real.forEach(function (w, i) {
      var m;
      if (w.fix || !w.core || i >= real.length - 1) return;
      if ((m = w.core.match(/^(.+)지만$/)) && (DO_STEM.test(m[1]) || /^(피곤하|바쁘|아프|춥|덥|졸리|배고프|힘들)$/.test(m[1])) && w.core !== "하지만" && lastPast()) {
        var yj = -1;
        real.slice(0, i).forEach(function (x, q) { if (YESTER.test(x.core)) yj = q; });
        if (yj < 0 || !real.slice(yj + 1, i).every(function (x) { return !x.punct && inClause(x); })) return;
        var pj2 = pastStem(m[1]);
        if (pj2) setIssue(w, [{ t: w.core, c: "bad" }], pj2 + "지만", null, { rule: "pastBut", card: null, conf: "high" });
        return;
      }
      if ((m = w.core.match(/^(.*[가-힣])으면$/)) && parts(last(m[1])).jong === JONG_SS && !/[있겠]$/.test(m[1]) || (m && /[었았]$/.test(m[1]))) {
        var end = real[real.length - 1].core, fw = real.slice(0, i).some(function (x) { return /^(내일|모레|내년|나중에)(은|는|에|에는)?$/.test(x.core); });
        if (!fw || /^(좋|하는|싶|바라)/.test(real[i + 1].core) || !(/^(거예요|거야|겁니다|거다)$/.test(end) || /(게요|게|겠어요|겠습니다|겠어)$/.test(end)) || /(다|벌써|이미)$/.test((real[i - 1] || {}).core || "")) return;
        var fst = stemFromPast(m[1]);
        if (!fst || /[어아여]$/.test(fst) || /(이었|였)$/.test(m[1])) return; /* 학생이었으면: noun + 이다 is left alone */
        var fj = parts(last(fst)).jong;
        if (/[ㄷ]$/.test(fst) || (fj && fj !== JONG_L && inf(fst) && inf(fst).slice(0, fst.length) !== fst)) return; /* irregular stems: leave */
        var fr = fst + (fj === 0 || fj === JONG_L ? "면" : "으면");
        setIssue(w, [{ t: w.core, c: "bad" }], fr, null, { rule: "futureIf", card: null, conf: "high" });
      }
    });
    function lastPast() { var c = (real[real.length - 1] || {}).core || "", pr = parsePredicate(c, false); return !!pr && pr.kind === "past" && !/(겠|있)$/.test(pr.P || ""); }
    var lastReal = real[real.length - 1];
    var lastWord = lastReal ? (lastReal.spell ? lastReal.fix.right : lastReal.core) : "";

    /* place + 에 + action verb → 에서. Only the predicate the place belongs to counts (2026-12-04 learner corpus):
       walk forward over nouns with particles and adverbs; stop at the first other predicate.
       -러 + 가다/오다 (식당에 먹으러 가요, 한국에 일하러 왔어요) and a following motion verb keep 에. */
    var SEE = /^(봐|봤|보고$|봅니다|본다|보는$|봐요)/; /* 영화관에 영화를 보고 */
    var MOTION = /^(태워|태우|데려|바래다|모셔|가|갑|갈|간|와|왔|오|온|올|옵|다니|다녀|갔|살|돌아|보내|들어|나가|나와|떠나|이사)/;
    /* words that start with 가/갈/간 but are not 가다 (가르쳐요, 가져요, 가까워요, 갈아타요, 간단해요). 2026-12-15 owner test: 학교에서 가르쳐요 → 학교에 ✕ */
    var NOT_GO = /^(가르|가지|가져|가깝|가까|가볍|가벼|가득|가끔|가장|가늘|가려워|가려운|가렵|갈아|갈비|갈색|간단|간식|간직|간호)/;
    /* 2026-12-08 (native review): with 일하다 / 먹다, workplaces and a few more places take 에서 too (대사관에 일하고, 연구소에, 주유소에,
       파티에 먹고, 지하철 안에). The reviewer kept 에 with many other nouns (직장에 일하고, 이탈리아에 먹은, 계절에 먹는), so only this list. */
    var WIDE_PLACE = /(시설|연구소|회사|부서|농장|농업장|공장|주유소|대사관|인사부|센터|사무소|기관|파티|지하철|근처|밭|곳|거기|여기|저기|환경)$/; /* 곳·거기·환경: 2026-12-09 review */
    var NOT_PLACE = /(시|분|초|아침|점심|저녁|밤|낮|새벽|오전|오후|주말|평일|요일|여름|겨울|봄|가을|날|때|전|후|동안|중|번|년|월|주|달|해|처음|나중|마지막|요즘|최근|방학|휴가|시간|시절|당시|순간|다음|이번|오늘|내일|어제|매일|하루|잠시|끝|때문|덕분|대신|생각|마음|기분|결과|상황|경우|필요|관심|정도|건강|몸|입|기회|조건|가격|값|원|살|나이|기념|날짜|이유|목적|사이|만|뿐|대해|대한|위해)$/;
    var WORK_EAT = /^(일[하해했합할]|일을$|먹)/;
    /* time words a learner puts before 먹다 / 일하다 (9시 반에, 기념일에, 계절에, 아침 typos 하침·아짐, 나중 typo 나준), numbers, and stems with a particle stuck on (일들을에) */
    var OPEN_TIME = /\d|(반|일|주일|기념일|명절|생일|계절|하침|아짐|아칌|저넉|점심|나준|나종|을|를)$/;
    var OPEN_KEEP = /^(데이트|사회|일자리|공간|분야|나라|세계|세상|외|옆|앞|뒤|위|아래|가운데|사이|정도|이상|이하|쪽|편|대신|만큼|하나|날씨|바람|안|왜|행동|생활)$|(분야|나라|외|쯤)$/;
    /* 카페에 숙제했어요, 집에 빨래를 했어요 → 에서 (owner, 2027-01-01): things people do at a place. Only with 하다, so 집에 숙제를 두고 왔어요 stays. */
    var DO_HERE = "숙제|과제|게임|데이트|빨래|설거지|세수|목욕|구경|회의|연습|복습|예습";
    function doesHere(i, k) {
      var c = real[k].core;
      if (/^싶[은던을]|^싶었던/.test((real[k + 1] || {}).core || "") || /한$/.test(c) || (/할$/.test(c) && !/^(거|것|겁|게|건|수|예정|생각|계획)/.test((real[k + 1] || {}).core || "")) || /하는$/.test(c)) return false; /* 백화점에 구경하고 싶은 곳이 있어요, 구경할 곳: describes a noun */
      if (new RegExp("^(" + DO_HERE + ")[하해했합할한]").test(c)) return !/러$/.test(c);
      if (!/^(하|해|했|합|할|한)/.test(c) || /러$/.test(c)) return false;
      for (var j = k - 1; j > i; j--) if (new RegExp("^(" + DO_HERE + ")(을|를)?$").test(real[j].core)) return true;
      return false;
    }
    real.forEach(function (w, i) {
      if (w.fix || !w.particle || w.particle.p !== "에") return;
      if (w.core === "밖에" && i && /^(공부|일|운동|숙제|게임|하나|이것|그것|조금)$/.test(real[i - 1].core)) return; /* 공부 밖에 = only (2026-12-31) */
      var wide = !PLACES.test(w.particle.stem);
      var inside = w.particle.stem === "안" && i > 0 && /(지하철|교통|버스|기차|비행기|차|건물|방|교실)$/.test(real[i - 1].core);
      var stem0 = w.particle.stem;
      /* open: any other place noun, only with 일하다 / 먹다 → 에서 (user decision 2026-12-09 after the second review; low) */
      var open = wide && !inside && !(WIDE_PLACE.test(stem0) && !NOT_PLACE.test(stem0));
      if (open && (/[ㄱ-ㅎㅏ-ㅣ]/.test(stem0) || /^(밥|빵|라면|국|반찬|김치|고기|음식|과일|물|커피|우유|술)$/.test(stem0))) return; /* 밥에 먹다: not a place (2026-12-31) */
      if (open && (NOT_PLACE.test(stem0) || OPEN_KEEP.test(stem0) || OPEN_TIME.test(stem0) || (/밖$/.test(stem0) && stem0 !== "밖"))) return;
      if (w.particle.stem === "길" && i > 0 && /(는|ㄴ|던)$/.test(real[i - 1].core)) return; /* 가는 길에 = on the way */
      var hit = false;
      for (var k = i + 1; k < real.length; k++) {
        var x = real[k], arr = real;
        if (/^(있|없)/.test(x.core)) { if (k > i + 1 && /고$/.test(arr[k - 1].core)) continue; if (hit) break; return; } /* -고 있다 = progressive */
        if (MOTION.test(x.core) && !NOT_GO.test(x.core)) return;
        if (wide && /^먹이(를|가|는|도|로|라도)?$/.test(x.core)) return; /* 먹이 = food for animals */
        if (!wide && doesHere(i, k) && !(k + 1 < real.length && MOTION.test(real[k + 1].core))) { hit = true; break; }
        if (ACTIONS.test(x.core) || SEE.test(x.core) || WORK_EAT.test(x.core)) { /* 부산에 일하고 (일하다 is not in ACTIONS) */
          if (wide && !WORK_EAT.test(x.core)) { if (hit) break; return; }
          if (/^먹(을|는|은)$/.test(x.core) && k + 1 < real.length && /^(게|거|것|것이|것은|것도|것을|건|걸)$/.test(real[k + 1].core)) return; /* 거기에 먹을 게 없다 = existence: 에 (2026-12-09) */
          if (/^(일을|책을|밥을|커피를|영화를)$/.test(x.core)) { hit = true; continue; } /* object: the verb comes later */
          if (/러$|러[가와오갈갔왔온]|^놀어[가와오갈갔왔온]/.test(x.core)) return; /* 먹으러 (가요), 놀어가거나 (= 놀러): purpose */
          if (k + 1 < real.length && MOTION.test(real[k + 1].core) && !(/고$/.test(x.core) && /^살/.test(real[k + 1].core))) return; /* 놀어 온다; 일하고 살고 있다 is two verbs */
          hit = true; break;
        }
        if (x.particle && x.particle.p === "에") { if (hit) break; return; } /* another time / place 에 starts a new phrase */
        if (x.particle && x.particle.p === "에서" && !hit) return; /* 회사에 사장님이라는 자리에서 일하고: the action place is already 에서 (2026-12-18) */
        if (x.particle || ADVERBS.test(x.core) || /^(만|도|조용히|열심히|천천히|혼자|매일|자주|항상|보통|가끔|주로)$/.test(x.core)) continue; /* 도서관에 조용히 공부하세요 (2026-12-29) */
        if (!wide && new RegExp("^(" + DO_HERE + ")$").test(x.core) && /^(하|해|했|합|할|한)/.test((real[k + 1] || {}).core || "")) continue; /* 카페에 숙제 했어요 */
        if (/^(시험|한국어|영어|숙제|같이|함께)$/.test(x.core) && !real.slice(k).some(function (y) { return /러$/.test(y.core) || MOTION.test(y.core); })) continue; /* 도서관에 시험 공부를 했어요 */
        if (hit) break;
        return;                                                  /* another predicate (취직하기, 사서): not ours */
      }
      /* 학교에 공부를 하러 가요, 카페에 일을 하러 왔어요: the place is where you go (2027-01-01) */
      if (hit) for (var rk = i + 1; rk < real.length - 1; rk++) { if (/러$/.test(real[rk].core) && MOTION.test(real[rk + 1].core)) { hit = false; break; } if (/(고|서|면|는데|지만|니까)$/.test(real[rk].core) && !/에서$/.test(real[rk].core)) break; }
      /* 도서관에 책을 반납했어요, 집에 책을 두고 왔어요: where the thing ends up (2026-12-28) */
      if (hit && real.slice(i + 1).some(function (x) { return /^(반납|돌려|돌려주|갖다|기부|맡기|맡겼|놓[고아았]|놨|두고|뒀|두었|넣[고어었]|배달|신청|제출)/.test(x.core); })) hit = false;
      if (hit) {
        var st = w.particle.stem;
        setIssue(w, [{ t: st }, { t: "에", c: "bad" }], st + "에서",
          [{ t: st }, { t: "에서", c: "ok" }], { rule: "place", card: "e-eseo", conf: wide ? "low" : "high" });
      }
    });

    /* place + 에서 + only 가다 (학교에서 갔어요) → 에. 에서 + 오다 = "from", so only 가다. low: 집에서 갔어요 can mean "left from home". */
    real.forEach(function (w, i) {
      if (w.fix || !w.particle || w.particle.p !== "에서" || !PLACES.test(w.particle.stem)) return;
      var rest = real.slice(i + 1);
      if (!rest.length || rest.some(function (x) { return ACTIONS.test(x.core); })) return;
      var lastW = rest[rest.length - 1].core, maxLen = 2;
      /* 갈 거예요 / 갈 겁니다 / 가려고 해요: the verb sits before an auxiliary word (2026-12-02 Reddit 40) */
      if (rest.length >= 2 && /^(거|것|겁|게|수|예정)/.test(lastW) && /^갈$/.test(rest[rest.length - 2].core)) { lastW = "갈"; maxLen = 3; }
      if (!/^(가|갔|갈)/.test(lastW) || NOT_GO.test(lastW) || rest.length > maxLen) return;
      var st2 = w.particle.stem;
      setIssue(w, [{ t: st2 }, { t: "에서", c: "bad" }], st2 + "에", [{ t: st2 }, { t: "에", c: "ok" }], { rule: "placeTo", card: "e-eseo", conf: "low" });
    });

    /* 한국에서 도착했어요 → 한국에 (low: 한국에서 can also be where someone came from) */
    real.forEach(function (w, i) {
      if (w.fix || !w.particle || w.particle.p !== "에서" || !/^도착(했|하고|해서|하면|하자|합|해요)/.test((real[i + 1] || {}).core || "") || /다고$/.test(real[i + 1].core)) return;
      if (real.some(function (x, k) { return k !== i && /(에|으로|로)$/.test(x.core) && !/(때|전|후|시|날|주말|요일|월|일|년|아침|저녁|밤|처음|나중|저음)에$/.test(x.core) && k < i; })) return;
      var st = w.particle.stem;
      setIssue(w, [{ t: st }, { t: "에서", c: "bad" }], st + "에", [{ t: st }, { t: "에", c: "ok" }], { rule: "frAt", card: "e-eseo", conf: "low" });
    });

    /* N을/를 + (adverbs) + adjective / 되다 → N이/가 (빵을 맛있어서 → 빵이, 강아지를 더 귀여워요 → 강아지가) */
    real.forEach(function (w, i) {
      if (w.fix || !w.particle || (w.particle.p !== "을" && w.particle.p !== "를")) return;
      var k = i + 1;
      while (k < real.length && ADVERBS.test(real[k].core)) k++;
      var becomes = k < real.length && /^(되[고면어지었는니며기]|되$|돼|됐|될|된|됩|되다)/.test(real[k].core) && !/^(되게|되돌|되찾|되살|되풀|되묻|돼지|될봐)/.test(real[k].core); /* 나를 돼지라고 불러요 (2026-12-31) */
      if (k >= real.length || !(adjWord(real[k].core) || becomes)) return; /* 디자이너를 되고 → 디자이너가 (A8) */
      /* 숙제를 바빠서 못 했어요: I was busy, and 숙제를 belongs to the later verb (2026-12-28) */
      if (k < real.length - 1 && /^(바빠|아파|피곤해|힘들어|배고파|졸려|무서워|급해|게을러)서$|^(바쁘|아프|피곤하|힘들|배고프)(지만|니까|고)$/.test(real[k].core)) return;
      var st3 = w.particle.stem, ga = hasFinal(last(st3)) ? "이" : "가";
      if (/것$/.test(st3) && !becomes) ga = "은"; /* 타는 것을 너무 재미있는데 → 것은: a topic (teacher, A9) */
      if (ga === "가" && PRON_GA[st3]) { setIssue(w, [{ t: w.core, c: "bad" }], PRON_GA[st3] + "가", [{ t: PRON_GA[st3] + "가", c: "ok" }], { rule: "adjSubj", card: "i-ga", conf: "high" }); return; } /* 나를 아파 → 내가 (나가 ✕) */
      setIssue(w, [{ t: st3 }, { t: w.particle.p, c: "bad" }], st3 + ga, [{ t: st3 }, { t: ga, c: "ok" }], ga === "은" ? { rule: "thingTopic", card: "eun-neun", conf: "high" } : { rule: "adjSubj", card: "i-ga", conf: "high" });
    });
    /* 저는 … N이/가 좋아해요 → N을/를 (the subject is already 저는). low */
    /* Only when I am the topic (저는 사과가 좋아해요). 그 사람은 … 모두가 좋아해요 = everyone likes him: 모두가 is right (teacher, 2026-11-30). */
    var hasTopic = real.some(function (w) { return /^(저는|나는|전|난)$/.test(w.core); });
    /* 2026-12-08 (native review): things you like take 을/를 even without 저는 (파란색이 좋아해요 → 파란색을, 것이 좋아합니다 → 것을).
       People are left alone (사람들이 좋아해요 = people like it). */
    var LIKE_THING = /(것|거|곳|색|색깔|음식|운동|수영|노래|음악|영화|드라마|일|공부|여행|책|커피|지하철|버스|동물|계절|고기|과일|요리|게임|스포츠|축구|농구|야구|한국어|한국말|영어|과목|수학|과학|역사|꽃|옷|사진|그림|춤|등산|산책|쇼핑|김치|빵|라면|술|맥주|케이크|아이스크림|취미|소설|만화|피자|치킨|과자|날씨|봄|여름|가을|겨울|비|눈)$/; /* seasons, rain, snow: 2026-12-09 review (겨울이 좋아해서 → 겨울을) */
    real.forEach(function (w, i) {
      if (!hasTopic && (!w.particle || !LIKE_THING.test(w.particle.stem))) return;
      if (w.fix || !w.particle || (w.particle.p !== "이" && w.particle.p !== "가")) return;
      var k = i + 1;
      while (k < real.length && ADVERBS.test(real[k].core)) k++;
      if (k >= real.length || !/^(좋아하|좋아해|좋아했|좋아합|좋아한|싫어하|싫어해|싫어했|싫어합|싫어한)/.test(real[k].core)) return;
      if (w.particle.stem.slice(-2) === "날씨" && k !== real.length - 1 && !hasTopic) return; /* 날씨가 좋아했으니까 → 좋았으니까 (feelGood below) */
      /* 제가 좋아하는 음식, 아이가 좋아하는 대로: a clause in front of a noun, so 이/가 is right (2026-12-04 corpus) */
      if (/(는|던|한)$/.test(real[k].core)) return;
      if (/^(제|내|네|저|나|너)$/.test(w.particle.stem)) return;
      if (/^(기분|맛)$/.test(w.particle.stem)) return; /* 저는 … 기분이 좋아합니다 → 좋습니다 (feelGood), not 기분을 (2026-12-09) */
      var st4 = w.particle.stem, rl = hasFinal(last(st4)) ? "을" : "를";
      /* 사는 것이 좋아하지만 → 것이 좋지만: with no 저는 / 나는, the native answer keeps 것이 and uses 좋다 (2026-12-18 re-review) */
      if (!hasTopic && /(것|거)$/.test(st4) && /^좋아/.test(real[k].core) && !real[k].fix &&
          !real.some(function (z) { return z !== w && z.particle && /^(이|가|께서)$/.test(z.particle.p) && /(사람|사람들|친구|학생|아이|우리|저희|제|내|네|엄마|아빠|부모님)$/.test(z.particle.stem); })) {
        /* 젊은 사람이 … 여행하는 것이 좋아했다 → 것을: someone else likes it (2026-12-18 native answers) */
        var lj = plainJoh(real[k].core);
        if (lj) { setIssue(real[k], [{ t: real[k].core, c: "bad" }], lj, null, { rule: "likeAdj", card: null, conf: "low" }); real[k].spell = true; return; }
      }
      setIssue(w, [{ t: st4 }, { t: w.particle.p, c: "bad" }], st4 + rl, [{ t: st4 }, { t: rl, c: "ok" }], { rule: "likeObj", card: "eul-reul", conf: LIKE_THING.test(st4) ? "high" : "low" });
    });

    /* 밥이 먹었어요 → 밥을: food and drink are what you eat / drink, so they take 을/를 (2026-12-15 owner test).
       Only known food words (고양이가 먹었어요 = the cat ate). 빵이 먹고 싶어요 is fine spoken Korean, so -고 싶다 is left alone. */
    var EAT_THING = /^(밥|빵|고기|과일|사과|바나나|딸기|라면|김치|국|찌개|떡볶이|김밥|비빔밥|불고기|생선|계란|달걀|음식|피자|치킨|햄버거|케이크|아이스크림|과자|점심|저녁|커피|차|물|우유|주스|술|맥주|소주|와인|녹차)$/;
    real.forEach(function (w, i) {
      if (w.fix || !w.particle || (w.particle.p !== "이" && w.particle.p !== "가") || !EAT_THING.test(w.particle.stem)) return;
      var k = i + 1;
      while (k < real.length && ADVERBS.test(real[k].core)) k++;
      if (k >= real.length || !/^(먹|마시|마셔|마셨|마십|마신)/.test(real[k].core)) return;
      if (/^(먹|마시)고$/.test(real[k].core) && /^싶/.test((real[k + 1] || {}).core || "")) return;
      if (/(는|은|던|을|ㄹ)$/.test(real[k].core) && k < real.length - 1) return; /* 밥이 먹는 … : a clause in front of a noun */
      var st5 = w.particle.stem, rl5 = hasFinal(last(st5)) ? "을" : "를";
      setIssue(w, [{ t: st5 }, { t: w.particle.p, c: "bad" }], st5 + rl5, [{ t: st5 }, { t: rl5, c: "ok" }], { rule: "eatObj", card: "eul-reul", conf: "high" });
    });

    /* 기분이 좋아해요 → 좋아요: a feeling / taste / the weather is 좋다, not 좋아하다 (2026-12-08 native review).
       좋아해지다 / 좋아하지고 → 좋아지다 anywhere. */
    function plainJoh(x) {
      var m;
      if ((m = x.match(/^좋아해(.*)$/))) return "좋아" + m[1];
      if ((m = x.match(/^좋아했(.*)$/))) return "좋았" + m[1];
      if ((m = x.match(/^좋아합(니.*)$/))) return "좋습" + m[1];
      if (/^좋아한다$/.test(x) || /^좋아하다$/.test(x)) return "좋다";
      if (/^좋아하는데$/.test(x)) return "좋은데";
      if ((m = x.match(/^좋아하(면|니까|니)$/))) return "좋으" + m[1];
      if ((m = x.match(/^좋아하(고|지만|지|죠|네요|네|게)$/))) return "좋" + m[1];
      if (x === "좋아할") return "좋을";       /* 기분이 좋아할 때 → 좋을 때 (2026-12-09) */
      if (x === "슬퍼할") return "슬플";
      if ((m = x.match(/^슬퍼해(.*)$/))) return "슬퍼" + m[1];
      return null;
    }
    real.forEach(function (w) {
      if (w.fix) return;
      var gj = w.core.replace(/^좋아하지고$/, "좋아지고");
      if (gj !== w.core) setIssue(w, [{ t: w.core, c: "bad" }], gj, null, { rule: "feelGood", card: null, conf: "high" });
    });
    real.forEach(function (w, i) {
      if (w.fix || !/^(기분|맛|날씨)(이|가|은|는|도)$/.test(w.core)) return;
      var k = i + 1;
      while (k < real.length && ADVERBS.test(real[k].core)) k++;
      if (k >= real.length || real[k].fix) return;
      if (/^날씨/.test(w.core) && (k === real.length - 1 || hasTopic)) return; /* 날씨가 좋아해요 → 날씨를 좋아해요 (likeObj) */
      var pj = plainJoh(real[k].core);
      if (pj) { setIssue(real[k], [{ t: real[k].core, c: "bad" }], pj, null, { rule: "feelGood", card: null, conf: "high" }); real[k].spell = true; }
    });

    /* N에게 도와주다 / 초대하다 → N을/를: these verbs take an object (학생들에게 도와주고 → 학생들을) */
    real.forEach(function (w, i) {
      if (w.fix || !w.particle || (w.particle.p !== "에게" && w.particle.p !== "한테")) return;
      var k = i + 1;
      while (k < real.length && ADVERBS.test(real[k].core)) k++;
      if (k >= real.length || !/^(도와|도왔|초대)/.test(real[k].core)) return;
      /* 선생님에게 도와 달라고 했어요 = asked the teacher for help: 에게 goes with the asking (2026-12-22) */
      if (/(달라|달래|달랬)/.test(real[k].core) || (real[k + 1] && /^(달라|달래|달랬)/.test(real[k + 1].core))) return;
      var st7 = w.particle.stem, ob = hasFinal(last(st7)) ? "을" : "를";
      setIssue(w, [{ t: st7 }, { t: w.particle.p, c: "bad" }], st7 + ob, [{ t: st7 }, { t: ob, c: "ok" }], { rule: "helpObj", card: "eul-reul", conf: "high" });
    });

    /* 블라인드 시험 3회차 (2026-12-18, 원어민 답) */
    var OFTEN = /^(매일|자주|항상|보통|가끔|열심히|주말마다|매주|요즘|종종|늘)$/;
    function nextFar(i) { var k = i + 1; while (k < real.length && (ADVERBS.test(real[k].core) || OFTEN.test(real[k].core))) k++; return k < real.length ? real[k].core : ""; }
    function nextPred(i) { var k = i + 1; while (k < real.length && ADVERBS.test(real[k].core)) k++; return k < real.length ? k : -1; }
    function swapPart(w, to, rule, card, conf) {
      var st = w.particle.stem;
      setIssue(w, [{ t: st }, { t: w.particle.p, c: "bad" }], st + to, [{ t: st }, { t: to, c: "ok" }], { rule: rule, card: card, conf: conf });
    }
    var INTEREST_WHO = /^(나|저|너|우리|저희|그|그녀|누구|걔|얘)$|(님|씨|남자|여자|학생|가수|배우|아이돌|아기)$/;
    var PERSON = /(친구|동생|언니|오빠|형|누나|엄마|아빠|어머니|아버지|부모님|가족|선생님|사람|동료|룸메이트|남자친구|여자친구|남편|아내|아이|선배|후배)$/;
    real.forEach(function (w, i) {
      if (w.fix || !w.particle) return;
      var p = w.particle.p, st = w.particle.stem, k = nextPred(i), nx = k >= 0 ? real[k].core : "";
      /* 친구를 보고 싶어서 → 친구가 (low): missing someone is N이/가 보고 싶다 (2026-12-18 re-review) */
      if ((p === "을" || p === "를") && !heldBack("missPerson", w.core) && (PERSON.test(st) || /^(할머니|할아버지|고모|이모|삼촌|조카|아들|딸)$/.test(st)) && (real[i + 1] || {}).core === "보고" && /^싶/.test((real[i + 2] || {}).core || "") &&
          !/^싶어(하|해|했|한|할|합)/.test(real[i + 2].core) && !(real[i + 2].core === "싶어" && /^(하|해|했|한|할|합)/.test((real[i + 3] || {}).core || ""))) /* 동생이 어머니를 보고 싶어 해요 is right (2026-12-31) */ return swapPart(w, hasFinal(last(st)) ? "이" : "가", "missPerson", "i-ga", "low");
      /* 2026-12-23, 51 pairs. 저는 공부하는 것이 관심이 있어요 → 것에: what you are interested in takes 에 (친구가 관심이 있어요 = the friend is interested) */
      if ((p === "이" || p === "가") && hasTopic && /^(관심이|흥미가|관심도)$/.test((real[i + 1] || {}).core || "") && /^(있|없|많|생)/.test((real[i + 2] || {}).core || "") &&
        /(것|문화|음악|영화|역사|언어|한국어|영어|일본어|중국어|드라마|음식|요리|운동|축구|정치|경제|패션|미술|문학|과학|여행|전통)$/.test(st)) return swapPart(w, "에", "interestIn", null, "high");
      /* 시장에 과일을 샀어요 → 시장에서: buying happens in the shop (시장에 과일을 사러 갔어요 keeps 에) */
      if (p === "에" && /(시장|가게|마트|편의점|백화점|서점|문구점|슈퍼|슈퍼마켓|빵집|약국|매점|면세점|꽃집)$/.test(st)) {
        for (var by = i + 1; by < real.length; by++) {
          if (/^(샀|사요$|사고$|삽니다$)/.test(real[by].core)) return swapPart(w, "에서", "place", "e-eseo", "high");
          if (!/(을|를|하고|랑|와|과|도)$/.test(real[by].core) && !ADVERBS.test(real[by].core) && !/^(한|두|세|네|다섯|많이)$|^(개|병|권|잔|봉지|마리)$/.test(real[by].core)) break;
        }
      }
      /* 일곱 시부터 일어나요 → 일곱 시에: getting up, arriving and leaving happen at one moment (일곱 시부터 일어나 있었어요 is right) */
      if (p === "부터" && /(^|[가-힣\d])(시|분|반)$/.test(st) && /^(일어나|일어났|일어납|도착|출발)/.test(nx) && !/^있/.test((real[k + 1] || {}).core || "")) return swapPart(w, "에", "timeAt", null, "high");
      /* 2026-12-23, second set of pairs. 선생님을 질문했어요 → 선생님께 */
      if ((p === "을" || p === "를") && /^질문(하|해|했|합|드)/.test(nx) && (PERSON.test(st) || /님$/.test(st))) return swapPart(w, /(님|할머니|할아버지|어머니|아버지)$/.test(st) ? "께" : "에게", "askTo", null, "high");
      /* 배우는 것에 좋아해요 → 것을 (학교에 좋아하는 사람이 있어요 is right, so only as the last word) */
      if (p === "에" && k === real.length - 1 && /^(좋아|싫어)(해|해요|합니다|했어|했어요|했습니다|한다)$/.test(nx)) return swapPart(w, hasFinal(last(st)) ? "을" : "를", "likeObj", "eul-reul", "high");
      /* 동생은 저를 키가 커요 → 저보다 */
      if ((p === "을" || p === "를") && (/^(저|나|너)$/.test(st) || PERSON.test(st)) && /^(키가|나이가|힘이|몸무게가|머리가)$/.test((real[i + 1] || {}).core || "") && real[real.length - 1] === (real[i + 2] && ADVERBS.test(real[i + 2].core) ? real[i + 3] : real[i + 2]) && /^(더|훨씬)?(커|크|큽|컸|작|많|적|어려|어립|어렸|세|셉|셌|길|짧)/.test((real[i + 2] && ADVERBS.test(real[i + 2].core) ? real[i + 3] || {} : real[i + 2] || {}).core || "")) return i > 0 && /보다$/.test(real[i - 1].core) ? /^(저|나|너)$/.test(st) ? setIssue(w, [{ t: w.core, c: "bad" }], PRON_GA[st] + "가", [{ t: PRON_GA[st] + "가", c: "ok" }], { rule: "adjSubj", card: "i-ga", conf: "high" }) : swapPart(w, hasFinal(last(st)) ? "이" : "가", "adjSubj", "i-ga", "high") : swapPart(w, "보다", "thanCmp", null, "high");
      /* 커피가 마시는 것을 좋아해요 → 커피를 (생선이 먹는 것 = what the fish eats, so animals are left out) */
      if ((p === "이" || p === "가") && EAT_THING.test(st) && !/^(생선|고기)$/.test(st) && /^(마시는|먹는)$/.test((real[i + 1] || {}).core || "") && /^(것|거|게|걸)/.test((real[i + 2] || {}).core || "")) return swapPart(w, hasFinal(last(st)) ? "을" : "를", "eatObj", "eul-reul", "high");
      /* 친구에게 영화를 봤어요 → 친구와 (친구에게 영화를 보자고 했어요 is right) */
      if ((p === "에게" || p === "한테") && PERSON.test(st) && i + 2 === real.length - 1 && /^(영화|드라마|공연|콘서트|경기|축구|야구|전시회)를?을?$/.test((real[i + 1] || {}).core || "") && /^(봤어|봤어요|봤습니다|봤다|봐요|봅니다)$/.test(real[i + 2].core)) return swapPart(w, hasFinal(last(st)) ? "과" : "와", "withPerson", "hago-rang", "high");
      /* 저는 친구가 편지를 썼어요 → 친구에게 (low) */
      if ((p === "이" || p === "가") && PERSON.test(st) && i > 0 && /^(저는|나는)$/.test(real[i - 1].core) && i + 2 === real.length - 1 && /^(편지|이메일|메일|문자|메시지|엽서|카드)를?을?$/.test(real[i + 1].core) && /^(썼|써요|씁니다|보냈|보내요|보냅니다)/.test(real[i + 2].core)) return swapPart(w, "에게", "sendTo", null, "low");
      /* 선생님이 말씀을 잘 들으세요 → 선생님 말씀을 (low) */
      if ((p === "이" || p === "가") && /(님|할머니|할아버지|어머니|아버지)$/.test(st) && (real[i + 1] || {}).core === "말씀을" && /^(들으세요|들어요?|들으십시오|들었어요?|들었습니다|들어야)$/.test(((nextPred(i + 1) >= 0 && real[nextPred(i + 1)]) || {}).core || "")) return swapPart(w, "", "wordsOf", null, "low");
      /* 친구를 전화해요 → 친구에게: 전화하다 takes 에게 */
      if ((p === "을" || p === "를") && /^전화(하|해|했|합|한)/.test(nextFar(i)) && !(/^전화해서$/.test(nextFar(i)) && real.slice(i + 1).some(function (x) { return /^(불렀|부르|불러|깨웠|깨우|만났|만나|초대|찾)/.test(x.core); }))) return swapPart(w, /(님|할머니|할아버지|어머니|아버지)$/.test(st) ? "께" : "에게", "callTo", null, "high");
      /* 2026-12-23, fourth set of pairs. 한국어로 관심이 있어요 → 한국어에 */
      var n1 = (real[i + 1] || {}).core || "", n2 = (real[i + 2] || {}).core || "", isLast = k === real.length - 1;
      /* 엄마가 시계가 나에게 줬어요 → 시계를, 인형이 껴안고 → 인형을, 꿈이 가지고 있어요 → 꿈을 (이 책이 나에게 용기를 줬다 is right) */
      if (p === "이" || p === "가") {
        var tn1 = n1, tn2 = n2, gave = /^(줬|주었|주셨|줘요$|줍니다$|드렸)/;
        if (THING_NOUN.test(st) && /^(껴안|끌어안)/.test(tn1)) return swapPart(w, hasFinal(last(st)) ? "을" : "를", "thingObj", "eul-reul", "high");
        if (THING_NOUN.test(st) && (gave.test(tn1) || (/(에게|한테|께)$/.test(tn1) && gave.test(tn2))) && real.slice(0, i).some(function (x) { return /(이|가|은|는)$/.test(x.core) && (!!x.particle || PERSON.test(x.core.slice(0, -1))) || /께서$/.test(x.core); })) return swapPart(w, hasFinal(last(st)) ? "을" : "를", "thingObj", "eul-reul", "high");
        if (/^(습관|취미|버릇|꿈|목표|계획|관심|자신감|희망|고민|직업)$/.test(st) && /^(가지고|갖고)$/.test(tn1) && /^있(다|어요|어|습니다|었다|었어요|었어|었습니다|어서|지만|는데|고)$/.test(tn2)) return swapPart(w, hasFinal(last(st)) ? "을" : "를", "thingObj", "eul-reul", "high");
      }
      /* 전화를 왔어요 → 전화가, 여행을 기대돼요 → 여행이, 수업을 끝나고 → 수업이: these verbs take no object (수업을 끝날 때까지 들었어요 is right) */
      /* 교육을 부족해서 → 교육이 (부족하다고 생각하다 may take 을); 사람을 모이고 → 사람이 (low: 모으다?) (2026-12-29) */
      if ((p === "을" || p === "를") && /^부족(한|하지만|하면|하니까|하고$|해|했|합|하다$)/.test(nx)) return swapPart(w, hasFinal(last(st)) ? "이" : "가", "noObj", "i-ga", "high");
      if ((p === "을" || p === "를") && /(사람|친구|학생|가족|동료|회원)들?$/.test(st) && /^(모이|모여|모였|모입|모인)/.test(nx)) return swapPart(w, hasFinal(last(st)) ? "이" : "가", "noObj", "i-ga", "low");
      if ((p === "을" || p === "를") && st !== "화" && !(nx === "필요하지" && /^않[는은]$/.test((real[real.indexOf(w) + 2] || {}).core || "")) && !/(때|때까지|때마다)$/.test((real[k + 1] || {}).core || "") &&
        (/^(기대|걱정|이해|시작|해결|완성|결정)(되|돼|됐|된|됩)/.test(nx) || /^(끝나|끝났|끝난|끝납|끝아|생각나|생각났|생각난|기억나|기억났|생기|생겨|생겼|생긴|생길|생깁|사라졌|사라져|필요하|필요해|필요했|필요합)/.test(nx) ||
          (/^(전화|연락|문자|메시지|편지|이메일|메일|소포|택배|답장|비|눈|손님|소식)$/.test(st) && /^(왔|와요$|와서$|오면$|오고$|오지|옵|온다$|올$)/.test(nx))))
        return swapPart(w, hasFinal(last(st)) ? "이" : "가", "noObj", "i-ga", "high");
      /* 지갑이 잃어버렸어요 → 지갑을: 잃다 / 잃어버리다 / 놓치다 need an object (things only: 친구가 잃어버렸어요 is right) */
      if ((p === "이" || p === "가") && /^(마음|지갑|돈|휴대폰|핸드폰|가방|열쇠|우산|여권|카드|길|자신감|기회|관심|흥미|희망|의욕|용기|입맛|버스|기차|비행기|약속|이름|생일|숙제|비밀번호|번호|전화번호|주소|사실|내용|단어)$/.test(st) && /^(잊었|잊어(?!지|져|졌)|잊고|잊습|잃었|잃어|잃고|잃을|잃은|잃습|잃는|놓쳤|놓쳐|놓칠|놓친|놓치)/.test(nx)) return swapPart(w, hasFinal(last(st)) ? "을" : "를", "loseObj", "eul-reul", "high");
      /* 2026-12-23, fifth set of pairs. 한국어가 아직 잘 못해요 → 한국어를 */
      var sk = real.length - 1, sx = (real[sk] || {}).core || "";
      if ((p === "이" || p === "가") && sk > i && real.slice(i + 1, sk).every(function (x) { return !x.punct && /^(아직|아직도|별로|정말|진짜|아주|너무|꽤|제일|가장|더|잘|못|많이)$/.test(x.core); }) && /(한국어|영어|일본어|중국어|한국말|언어|요리|노래|수영|수학|운동|춤|공부|발음|말하기|쓰기|듣기|읽기)$/.test(st) &&
        (/^(못|잘)(해요|해|합니다|한다|했어요|했어|했습니다|했다)$/.test(sx) || (/^(해요|해|합니다|한다|했어요|했어|했습니다|했다)$/.test(sx) && /^(못|잘)$/.test(real[sk - 1].core)))) return swapPart(w, hasFinal(last(st)) ? "을" : "를", "skillObj", "eul-reul", "high");
      /* 배우는 것에 재미있어요 → 것이 */
      if (p === "에" && isLast && /것$/.test(st) && /^(재미있|재미없|어렵|어려[워웠]|쉽|쉬[워웠]|즐겁|즐거[워웠])/.test(nx)) return swapPart(w, "이", "funSubj", "i-ga", "high");
      /* 한국 음식에 먹는 것을 좋아해요 → 음식을 (저녁에 먹는 것 is right) */
      if (p === "에" && EAT_THING.test(st) && !/^(점심|저녁|차)$/.test(st) && /^(먹는|마시는)$/.test(n1) && /^(것|거|걸)/.test(n2)) return swapPart(w, hasFinal(last(st)) ? "을" : "를", "eatObj", "eul-reul", "high");
      if ((p === "로" || p === "으로") && !/^(별로|서로|새로|따로|정말로|진짜로|실제로|앞으로|주로|바로)$/.test(w.core) && /^(관심이|흥미가)$/.test(n1) && /^(있|없|많|생)/.test(n2)) return swapPart(w, "에", "interestIn", null, "high");
      /* 방법을 늘 있다, 문제를 있을 때 (2026-12-31) */
      if ((p === "을" || p === "를") && ((/^(늘|항상|많이|아직|별로)$/.test(n1) && i === real.length - 3 && /^(있|없)(어요|어|습니다|다|었어요|었다)$/.test(n2)) || (/^(있|없)을$/.test(n1) && /^(때|것|거|수록)/.test(n2)))) return swapPart(w, hasFinal(last(st)) ? "이" : "가", "haveSubj", "i-ga", "high");
      /* 습관을 있어요 → 습관이 (문을 있는 힘껏 밀었어요 is right, so only as the last word) */
      if ((p === "을" || p === "를") && isLast && /^(있|없)(어요|어|습니다|다|었어요|었어|었습니다|었다)$/.test(nx) || (p === "을" || p === "를") && /^(있|없)(어서|고|지만|는데|으면|으니까|었는데|었지만|었고|기)$/.test(nx)) return swapPart(w, hasFinal(last(st)) ? "이" : "가", "haveSubj", "i-ga", "high");
      /* 한국 생활을 익숙해졌어요 → 생활에 */
      /* 새로운 것을 도전하다 → 것에 (2026-12-24) */
      if ((p === "을" || p === "를") && /^도전(하|해|한|했|합|할)/.test(/^(다시|계속|처음|한번|또)$/.test(nx) ? n2 : nx)) return swapPart(w, "에", "challengeE", null, "high");
      /* 어려움을 만났어요 → 겪었어요 (low) */
      var hm;
      if ((p === "을" || p === "를") && real[i + 1] && !real[i + 1].fix && /(어려움|고난|고통|불편|시련)$/.test(st) && (hm = nx.match(/^(만났|만나|만난|만날|만납)(.*)$/)) && !/^기/.test(hm[2])) {
        var hr = hm[1] === "만났" ? "겪었" + hm[2] : hm[1] === "만난" ? "겪은" + hm[2] : hm[1] === "만날" ? "겪을" + hm[2] : hm[1] === "만납" ? "겪습" + hm[2] : /^(서|요|도|야)?$/.test(hm[2]) ? "겪어" + hm[2] : /^면/.test(hm[2]) ? "겪으" + hm[2] : "겪" + hm[2];
        setIssue(real[i + 1], [{ t: nx, c: "bad" }], hr, [{ t: hr, c: "ok" }], { rule: "hardMeet", card: null, conf: "low" }); real[i + 1].spell = true; return;
      }
      if ((p === "을" || p === "를") && /^익숙(하|해|한|합)/.test(nx) && !(nx === "익숙하게" && /^(하|해|했|합|한|할|만들|만드|만듭)/.test(n2))) return swapPart(w, "에", "usedTo", null, "high");
      /* 의견을 동의했어요 → 의견에; 친구에게 제 의견을 동의했어요 → 친구의 의견에 */
      if ((p === "을" || p === "를") && /^동의(하|해|했|합|한)/.test(nx)) {
        swapPart(w, "에", "agreeTo", null, "high");
        var b1 = real[i - 1], b2 = real[i - 2], bm9 = b2 && !b2.fix && b2.core.match(/^(.+)(에게|한테)$/);
        if (bm9 && !/^(저|나)$/.test(bm9[1]) && b1 && !b1.fix && /^(제|내|저의|나의)$/.test(b1.core) && (i === 2 && isLast || real.slice(0, i - 2).some(function (x) { return /^(저는|나는|제가|내가)$/.test(x.core); }))) {
          setIssue(b2, [{ t: bm9[1] }, { t: bm9[2], c: "bad" }], bm9[1] + "의", [{ t: bm9[1] }, { t: "의", c: "ok" }], { rule: "agreeTo", card: null, conf: "high" });
          issues[issues.length - 1].wrong = b2.core + " " + b1.core;
          b1.segs = [{ t: b1.core, c: "bad" }]; b1.fix = { right: "", segs: [] }; words[words.indexOf(b1) + 1].dropped = true;
        }
        return;
      }
      /* 친구와 이메일을 보냈어요 → 친구에게 (low; 같이 / 함께 = sent it together) */
      if ((p === "와" || p === "과" || p === "하고" || p === "랑" || p === "이랑") && PERSON.test(st) && i + 2 === real.length - 1 && /^(이메일|메일|편지|문자|메시지|엽서)(을|를)$/.test(n1) && /^(보냈|보내요|보냅니다|썼어요|썼습니다)/.test(n2)) return swapPart(w, "에게", "sendWith", null, "low");
      /* 친구에게 만나러 갔어요 → 친구를 (친구에게 만나자고 했어요 is right) */
      if ((p === "에게" || p === "한테") && /^(만나러|만나요|만났어요|만났어|만났습니다|만납니다)$/.test(nextFar(i))) return swapPart(w, hasFinal(last(st)) ? "을" : "를", "meetObj", "eul-reul", "high");
      /* 저에게 한국어를 배우도록 도와줬어요 → 제가 */
      if ((p === "에게" || p === "한테") && (/^(저|나)$/.test(st) || PERSON.test(st)) && /(을|를)$/.test(n1) && /도록$/.test(n2) && /^(도와줬|도와줘|도와주|도와줍|도왔)/.test((real[i + 3] || {}).core || "")) {
        var hs = st === "저" ? "제가" : st === "나" ? "내가" : st + (hasFinal(last(st)) ? "이" : "가");
        setIssue(w, [{ t: w.core, c: "bad" }], hs, [{ t: hs, c: "ok" }], { rule: "helpSo", card: null, conf: "high" });
        return;
      }
      /* 문법에 실수를 많이 해요 → 문법에서 (low) */
      if (p === "에" && /(문법|발음|단어|말하기|쓰기|듣기|읽기|시험|숙제|회사|수업|일)$/.test(st) && n1 === "실수를" && /^(하|해|했|합|한)/.test(nextFar(i + 1))) return swapPart(w, "에서", "mistakeIn", "e-eseo", "low");
      /* 저에게 약속을 지키지 않았어요 → 저와의 (low) */
      if ((p === "에게" || p === "한테") && n1 === "약속을" && /^(안|못|지키|지켜|지켰|어기|어겨|어겼|깼)/.test(n2)) return swapPart(w, hasFinal(last(st)) ? "과의" : "와의", "promiseWith", null, "low");
      /* 선생님에게 / 부모님한테 + 드리다 → 께: right, but 께 matches the respect in the verb. Shown as a tone hint, not a mistake; not in 반말 */
      if ((p === "에게" || p === "한테") && /(선생님|부모님|교수님|사장님|부장님|과장님|할머니|할아버지)$/.test(st) && sit.level !== "casual" && real.slice(i + 1).some(function (x, q, arr) { return /^(드렸|드려|드리|드릴|여쭤|여쭈|여쭸)/.test(x.core) && arr.slice(0, q).every(function (y) { return inClause(y); }) || (q === 0 && /^감사(하|해|드)/.test(x.core)) || (q <= 1 && /^물어봤/.test(x.core) && /^질문을$/.test(arr[0].core)); })) return swapPart(w, "께", "honTo", null, "high");
      /* 2026-12-23, third set of pairs. 한국어가 매일 공부해요 → 한국어를 */
      if ((p === "이" || p === "가") && hasTopic && /(어|학|단어|문법|발음|한글|역사)$/.test(st) && /^(공부해요|공부해|공부합니다|공부했|배워요|배웠|배웁니다)/.test(nextFar(i))) return swapPart(w, hasFinal(last(st)) ? "을" : "를", "transObj", "eul-reul", "high");
      /* 음악을 관심이 있어요 → 음악에 */
      if ((p === "을" || p === "를") && /^(관심이|흥미가)$/.test((real[i + 1] || {}).core || "") && /^(있|없|많|생)/.test(((nextPred(i + 1) >= 0 && real[nextPred(i + 1)]) || {}).core || "")) return swapPart(w, INTEREST_WHO.test(st) || PERSON.test(st) ? "에게" : "에", "interestIn", null, "high"); /* 나를 관심이 없어요 → 나에게 (2026-12-31) */
      /* 이 문제를 대해서 → 문제에 대해서 (손님을 대해 보면 = treat someone, so people are left out) */
      if ((p === "을" || p === "를") && /^(대해서|대해|대한|대해서는|대해서도)$/.test((real[i + 1] || {}).core || "") && !PERSON.test(st) && !/(님|분|들|손님|남)$/.test(st) && !/^(보|봐|봤|주|줘|줬)/.test((real[i + 2] || {}).core || "")) return swapPart(w, "에", "aboutE", null, "high");
      /* 동생은 저에게 나이가 많아요 → 저보다 */
      if ((p === "에게" || p === "한테") && i > 0 && /(은|는)$/.test(real[i - 1].core) && /^(키가|나이가|힘이|몸무게가)$/.test((real[i + 1] || {}).core || "") && /^(커요|커|큽니다|작아요|작습니다|많아요|많아|많습니다|적어요|적습니다|어려요|어립니다|세요|셉니다)$/.test(((nextPred(i + 1) >= 0 && real[nextPred(i + 1)]) || {}).core || "")) return swapPart(w, "보다", "thanCmp", null, "high");
      /* 친구에게 영화를 같이 봤어요 → 친구와 */
      if ((p === "에게" || p === "한테") && PERSON.test(st) && i + 3 === real.length - 1 && /(을|를)$/.test(real[i + 1].core) && /^(같이|함께)$/.test(real[i + 2].core) && /^(봤|먹었|마셨|했|공부했|놀았)(어|어요|습니다|다)$/.test(real[i + 3].core)) return swapPart(w, hasFinal(last(st)) ? "과" : "와", "withPerson", "hago-rang", "high");
      /* 친구에게 선물을 주고 받았어요 → 친구와 */
      if ((p === "에게" || p === "한테") && st !== "서로" && /(을|를)$/.test((real[i + 1] || {}).core || "") && (/^주고받/.test((real[i + 2] || {}).core || "") || ((real[i + 2] || {}).core === "주고" && /^받/.test((real[i + 3] || {}).core || "")))) return swapPart(w, hasFinal(last(st)) ? "과" : "와", "giveTake", "hago-rang", "high");
      /* (저에게) 질문을 대답했어요 → (제) 질문에 */
      if ((p === "을" || p === "를") && /^(질문|문제|물음|전화|편지|이메일)$/.test(st) && /^대답/.test(nx)) {
        swapPart(w, "에", "answerTo", null, "high");
        var bf = real[i - 1], mine = bf && !bf.fix ? { "저에게": "제", "저한테": "제", "나에게": "내", "나한테": "내" }[bf.core] : null;
        if (mine) { setIssue(bf, [{ t: bf.core, c: "bad" }], mine, [{ t: mine, c: "ok" }], { rule: "answerTo", card: null, conf: "high" }); }
        return;
      }
      /* 삼십 분을 걸려요 → 삼십 분이: time 걸리다 takes 이/가 */
      if ((p === "을" || p === "를") && /(분|시간|초|일|주|주일|달|개월|년)$/.test(st) && /^걸(려|리|렸|립|린)/.test(nx)) return swapPart(w, hasFinal(last(st)) ? "이" : "가", "timeTake", "i-ga", "high");
      /* 우산이 가지고 → 우산을: things you carry are objects (친구가 가지고 왔어요 = the friend brought it, so people are left alone) */
      if ((p === "이" || p === "가") && /^(가지고|갖고|가져)/.test(nx) && /(우산|가방|책|돈|휴대폰|핸드폰|카메라|도시락|여권|지갑|컴퓨터|노트북|선물|짐|열쇠|표|공책|연필|펜|카드|물|옷)$/.test(st)) return swapPart(w, hasFinal(last(st)) ? "을" : "를", "carryObj", "eul-reul", "high");
      /* 키를 커요 → 키가: 크다 is an adjective (커요 is not in the adjective list because of 커피) */
      if ((p === "을" || p === "를") && /(키|몸|집|방|눈|손|발|코|입|귀|머리|소리|목소리|차이|가방|옷|사이즈|규모|도시|건물|화면|글씨)$/.test(st) && /^(커요|커|커서|컸어요|컸다|컸어|크다|크고|큽니다|크네요|커졌어요|커요\?)$/.test(nx)) return swapPart(w, hasFinal(last(st)) ? "이" : "가", "adjSubj", "i-ga", "high");
      /* 지하철에서 학교를 가요 → 지하철로: how you go is 로 */
      if (p === "에서" && /^(지하철|버스|택시|기차|자전거|비행기|배|차|오토바이|전철|고속버스|KTX)$/.test(st)) {
        for (var q = i + 1; q < real.length; q++) {
          var c = real[q].core;
          if (/^(내리|내려|내렸|타|탔|갈아|자|잤|먹|읽|봤|보|만나|졸|잠)/.test(c)) return;
          if (/^(가요|가|갑니다|갔|가고|가서|가는|간다|와|와요|왔|오|옵니다|다녀|다니|다녔|출근|퇴근|등교|통학|통근|이동)/.test(c)) return swapPart(w, parts(last(st)).jong === 0 || parts(last(st)).jong === JONG_L ? "로" : "으로", "byMeans", "euro", "high");
          if (!/(을|를|에|까지|도|은|는)$/.test(c) && !ADVERBS.test(c) && !/^(매일|아침마다|보통|항상|늘|자주|같이|혼자)$/.test(c)) return;
        }
      }
      /* 친구를 같이 / 친구에게 같이 → 친구와 같이 (친구를 같이 데려가다 is right) */
      if ((p === "을" || p === "를" || p === "에게" || p === "한테") && PERSON.test(st) && (real[i + 1] || {}).core === "같이" && !/(데려|데리|모시|모셔|초대|부르|불러)/.test(real.slice(i + 2).map(function (x) { return x.core; }).join(" "))) return swapPart(w, hasFinal(last(st)) ? "과" : "와", "withPerson", "hago-rang", "high");
      /* 저는 … 한국어가 공부하고 싶어요 → 한국어를 (low): with "I" as the topic, N이/가 before a verb that needs an object */
      /* 빵을 만들기가 배우고 싶다 → 만들기를 (2026-12-29). With -고 싶다 이/가 is sometimes said, so only low there */
      if (p === "가" && /.기$/.test(st) && isVerbStem(st.slice(0, -1)) && /^(배우|배워|배웠|배웁|연습하|연습해|연습했|연습합)/.test(nx) && !/(는|은|던|한|운|웠던)$/.test(nx)) return swapPart(w, "를", "transObj", "eul-reul", /고$/.test(nx) && /^싶/.test((real[real.indexOf(w) + 2] || {}).core || "") ? "low" : "high");
      if ((p === "이" || p === "가") && hasTopic && !/^(제|내|네|저|나|너|우리|저희)$/.test(st) && !/들$/.test(st) && /^(공부하|공부해|공부했|배우|배워|배웠|만나|만났|읽|가르치|가르쳐)/.test(nx) && !/(는|던|한|난|운|친)$/.test(nx)) return swapPart(w, hasFinal(last(st)) ? "을" : "를", "transObj", "eul-reul", "low");
      /* 공부를 하다가 친구가 만났어요 → 친구를 (low): 만나다 with no other partner in the sentence */
      if ((p === "이" || p === "가") && PERSON.test(st) && !/들$/.test(st) && /다가$/.test((real[i - 1] || {}).core || "") && /^(만났|만나요|만나)/.test(nx)) return swapPart(w, hasFinal(last(st)) ? "을" : "를", "transObj", "eul-reul", "low");
    });

    /* 친구에게서 책을 빌려 줬어요 → 친구에게 (low): 에게서 = from, 주다 = give to. Which half is wrong depends on the meaning,
       so the smaller change is shown and the note gives the other reading (빌렸어요) (2026-12-23) */
    real.forEach(function (w, i) {
      var m = !w.fix && w.core.match(/^(.+)(에게서|한테서)$/), GIVE = "(빌려|가르쳐|알려|보여|설명해|소개해|보내|선물해)", GAVE = "(줬|주었|줘|줍|주고|드렸|드려)";
      if (!m) return;
      var g = i + 1;
      while (g < real.length && (/(을|를)$/.test(real[g].core) || /^(생일|졸업|결혼|입학)$/.test(real[g].core) || ADVERBS.test(real[g].core))) g++;
      var gc = (real[g] || {}).core || "";
      if (new RegExp("^" + GAVE).test(gc) && g > i + 1) {
        var tn = m[2].slice(0, -1);
        setIssue(w, [{ t: m[1] }, { t: m[2], c: "bad" }], m[1] + tn, [{ t: m[1] }, { t: tn, c: "ok" }], { rule: "giveToN", card: null, conf: "low" });
        return;
      }
      /* 친구에게서 편지를 보냈어요 / 한국어를 가르쳤어요 → 친구에게 (low; if you received it: 받았어요 / 배웠어요) */
      var gv1 = (real[i + 1] || {}).core || "", gv2 = (real[i + 2] || {}).core || "";
      if (i + 2 === real.length - 1 && (/^(편지|이메일|메일|문자|메시지|엽서|소포|선물|사진)(을|를)$/.test(gv1) && /^보(냈|내요$|냅니다$)/.test(gv2) || /(을|를)$/.test(gv1) && /^가르(쳤|쳐요$|칩니다$)/.test(gv2))) {
        var tv = m[2].slice(0, -1);
        setIssue(w, [{ t: m[1] }, { t: m[2], c: "bad" }], m[1] + tv, [{ t: m[1] }, { t: tv, c: "ok" }], { rule: "toGive", card: null, conf: "low" });
        return;
      }
      /* 저에게서 전화를 했어요 → 저에게 (저에게서 전화를 받았어요 is right) */
      if (/^(전화를|연락을|인사를|이야기를|질문을)$/.test((real[i + 1] || {}).core || "") && /^(했|해요$|합니다$|해$)/.test((real[i + 2] || {}).core || "")) {
        var tp = m[2].slice(0, -1);
        setIssue(w, [{ t: m[1] }, { t: m[2], c: "bad" }], m[1] + tp, [{ t: m[1] }, { t: tp, c: "ok" }], { rule: "toPerson", card: null, conf: "high" });
        return;
      }
      if (!(new RegExp("^" + GIVE + "$").test(gc) && new RegExp("^" + GAVE).test((real[g + 1] || {}).core || "")) && !new RegExp("^" + GIVE + GAVE).test(gc)) return;
      if (heldBack("giveTo", w.core)) return;
      var to = m[2].slice(0, -1);
      setIssue(w, [{ t: m[1] }, { t: m[2], c: "bad" }], m[1] + to, [{ t: m[1] }, { t: to, c: "ok" }], { rule: "giveTo", card: null, conf: "low" });
    });

    /* 맛있게 냄새가 나요 → 맛있는 냄새가: before a noun the adjective takes -는 / -(으)ㄴ (2026-12-23) */
    var SMELL = { "맛있게": "맛있는", "맛없게": "맛없는", "좋게": "좋은", "나쁘게": "나쁜", "고소하게": "고소한", "달콤하게": "달콤한", "향긋하게": "향긋한", "향기롭게": "향기로운", "시끄럽게": "시끄러운" };
    real.forEach(function (w, i) {
      if (w.fix || w.punct || !SMELL.hasOwnProperty(w.core)) return;
      if (/^(냄새가|향기가|향이|맛이|소리가)$/.test((real[i + 1] || {}).core || "") && /^(나|났|납|난)/.test((real[i + 2] || {}).core || "")) setIssue(w, [{ t: w.core, c: "bad" }], SMELL[w.core], null, { rule: "adnNoun", card: null, conf: "high" });
    });

    /* 좋아하는 것을 '칼나발'입니다 → 것은: 것을 right before a final noun + 이다 is the topic (2026-12-08 review) */
    if (real.length >= 2) {
      var kw = real[real.length - 2], kp = parsePredicate(real[real.length - 1].core, false);
      if (kw && !kw.fix && /^(것을|거를)$/.test(kw.core) && kp && kp.kind === "cop" && real[real.length - 1].core !== "겁니다") {
        var kst = kw.core.slice(0, -1);
        setIssue(kw, [{ t: kst }, { t: "을", c: "bad" }], "것은", [{ t: "것" }, { t: "은", c: "ok" }], { rule: "thingTopic", card: "eun-neun", conf: "high" });
      }
    }

    /* 사과를 세 개를 샀어요 → 사과 세 개를: a noun + count + counter takes 을/를 only once (2026-12-02 Reddit 40) */
    real.forEach(function (w, i) {
      if (w.fix || !w.particle || (w.particle.p !== "을" && w.particle.p !== "를") || i + 2 >= real.length) return;
      if (!COUNT_WORDS.test(real[i + 1].core)) return;
      if (!/^(개|명|권|잔|병|마리|장|대|그릇|켤레|벌|송이|봉지|박스|상자|조각|시간|번)(을|를)$/.test(real[i + 2].core)) return;
      var st6 = w.particle.stem;
      setIssue(w, [{ t: st6 }, { t: w.particle.p, c: "bad" }], st6, [{ t: st6 }], { rule: "countObj", card: "eul-reul", conf: "high" });
    });

    /* 커피가 나오셨습니다 → 나왔습니다: -(으)시- honours people, not things (2026-12-02 Reddit 40).
       2027-01-01: also without 이/가 (커피 나오셨습니다), and when another sentence or 손님 follows */
    real.forEach(function (w, i) {
      var ht = HON_THING.hasOwnProperty(w.core) ? HON_THING[w.core] : null, k, hit = false, nx = real[i + 1], x;
      if (!ht || w.fix || !(i === real.length - 1 || /[.!?…]/.test(w.punct || "") || (/^(손님|고객님)$/.test(nx.core) && (i + 2 === real.length || /[.!?…]/.test(nx.punct || ""))))) return;
      for (k = i - 1; k >= 0 && !/[.!?…]/.test(real[k].punct || ""); k--) { x = real[k]; if (x.particle && (x.particle.p === "이" || x.particle.p === "가") && THINGS.test(x.particle.stem)) hit = true; }
      k = i - 1; if (k > 0 && /^(잔|개|그릇|판|인분|세트|접시|조각)$/.test(real[k].core)) k -= 2; else if (k >= 0 && /^(다|모두)$/.test(real[k].core)) k--;
      if (!hit && k >= 0 && !/[.!?…]/.test(real[k].punct || "") && (/^나/.test(w.core) ? THINGS : /^(주문|계산)$/).test(real[k].core)) hit = true;
      if (!hit) return;
      setIssue(w, [{ t: w.core, c: "bad" }], ht, [{ t: ht, c: "ok" }], { rule: "honThing", card: null, conf: "high" }); w.spell = true;
    });

    /* 버스를 타서 갔어요 → 타고 (a vehicle you ride to get there takes -고) */
    real.forEach(function (w, i) {
      if (w.fix || !/^(갈아)?타서$/.test(w.core)) return;
      if (real.slice(Math.max(0, i - 3), i).some(function (x) { return /^(흐름|분위기|유행|기회|물살|바람|파도|인기|추위|더위|부끄러움|수줍음|외로움|간지럼|가을|봄|햇볕|햇빛|월급|용돈|상금|상|커피|설탕|약)(을|를|도|만)?$/.test(x.core); })) return;
      if (/^(처음|잘못|너무|많이|오래|오랫동안|계속|매일|못|안)$/.test((real[i - 1] || {}).core || "") || /^(자리|앞자리|뒷자리|의자)/.test((real[i + 1] || {}).core || "")) return; /* 버스를 잘못 타서 늦게 갔어요 = because */ /* 추위를 많이 타서 = feel the cold easily (2026-12-29) */
      if (!real.slice(i + 1).some(function (x) { return /^(가|갔|와|왔|오|다녀|다니|출근|퇴근)/.test(x.core) || /(에|으로|로)$/.test(x.core); })) return;
      var r5 = w.core.replace(/타서$/, "타고");
      setIssue(w, [{ t: w.core.slice(0, -1) }, { t: "서", c: "bad" }], r5, null, { rule: "seq", card: null, conf: "high" });
    });

    /* 저는 … 갑시다 → 갑니다: -(으)ㅂ시다 is "let's", but the topic is "I" alone (2026-12-09 review: 저는 친구와 같이 … 갑시다 → 갑니다) */
    var selfLets = false;
    if (lastReal && !lastReal.fix && letsEnding(lastReal.core) && real.some(function (x) { return /^(저는|제가|전)$/.test(x.core); }) && !real.some(function (x) { return /^(우리|우리는|우리가|저희|저희는|저희가)$/.test(x.core); })) {
      var lsw = lastReal.core, lsr = /읍시다$/.test(lsw) ? lsw.replace(/읍시다$/, "습니다") : lsw.replace(/시다$/, "니다");
      setIssue(lastReal, [{ t: lsw, c: "bad" }], lsr, [{ t: lsr, c: "ok" }], { rule: "letsSelf", card: null, conf: "high" }); lastReal.spell = true;
      selfLets = true;
    }
    /* reason -아/어서 + request / suggestion → -(으)니까 */
    var strong = (COMMAND_STRONG.test(lastWord) && !/^(자|자요|잠자|잠자요|혼자|.*(의자|남자|여자|과자|모자|부자|감자|피자|학자|기자|환자|글자|숫자|문자|그림자|상자))$/.test(lastWord)) || /* 자요 = sleep (2026-12-18) */ (letsEnding(lastWord) && !selfLets), weak = !strong && COMMAND_WEAK.test(lastWord);
    if (weak && real.some(function (x) { return HON_PERSON.test(x.core); })) weak = false; /* 할머니는 반에서 주무세요 = statement */
    if (lastReal && /\?/.test(lastReal.punct || "")) strong = weak = false; /* 잠이 안 오세요? is a question, not a request */
    /* -아/어서 + -지 마세요 → -(으)니까 as well (owner, 2027-01-01: 목이 아프니까 말을 많이 하지 마세요; changes the 2026-11-30 decision). low = the learner is asked */
    if (real.length > 1 && /^(마세요|마십시오|마요|마|마라|말아요|말아|맙시다|말자|말자고요)$/.test(lastWord) && /지$/.test(real[real.length - 2].core) && !/\?/.test(lastReal && lastReal.punct || "")) { strong = false; weak = true; }
    if ((strong || weak) && real.length > 1) {
      var realCores = real.map(function (x) { return x.core; });
      real.slice(0, -1).forEach(function (w) {
        if (w.fix) return;
        var wi0 = real.indexOf(w);
        if (/^그런지/.test((real[wi0 + 1] || {}).core || "")) return; /* 맛있어서 그런지 (2026-12-31) */
        if (/서$/.test(w.core) && (midClause(realCores, wi0) || thenSeo(realCores, wi0))) return;
        /* 블라인드 시험 2026-12-16 (원어민 답): 창문을 열어버려서 환기 좀 시키자 → 열어서. -아/어 버리다 (done for good, regret) does not fit a request */
        var bm = w.core.match(/^(?![잃잊]어)(.+[아어])버려서$/); /* 지갑을 잃어버려서 → 잃어버렸으니까 */
        if (bm) { setIssue(w, [{ t: w.core, c: "bad" }], bm[1] + "서", null, { rule: "beoryeoSeo", card: null, conf: strong ? "high" : "low" }); return; }
        var r = toNikka(w.core);
        var j = real.indexOf(w);
        if (w.core === "내려서" && !real.slice(Math.max(0, j - 3), j).some(function (x) { return /^(비|눈|소나기|폭우|폭설|가격|값|온도|기온)(이|가|도)?$/.test(x.core); })) return; /* 버스에서 내려서 = and then (2026-12-29) */
        if (!r && w.core === "와서" && j > 0 && real.slice(Math.max(0, j - 2), j).some(function (x) { return /^(비가|눈이)$/.test(x.core); })) r = "오니까"; /* 비가 (많이) 와서 = because it rains */
        if (!r) return;
        /* A finished event (감기에 걸려서, 늦어서, 합격해서) → -았/었으니까; states and weather (아파서, 없어서, 비가 와서) stay present. */
        var stI = stemFromInf(w.core.slice(0, -1)), st = r.replace(/으?니까$/, ""); /* 배고프니까 → 배고프 */
        if (stI && isH(last(stI)) && parts(last(stI)).jong === JONG_L) st = stI;   /* 살아서 → 살 (사니까 lost the ㄹ) */
        var prevW = j > 0 ? real[j - 1].core : "";
        var finished = DONE_VERBS.test(st) || (st === "나" && /^(고장|끝)$/.test(prevW)) || (st === "하" && prevW === "다") || (st.length >= 3 && /[워여져]?지$/.test(st) && /(워지|아지|어지|해지)$/.test(st));
        if (st && finished) {
          var pst = pastStem(st);
          if (pst) r = pst + "으니까";
        }
        setIssue(w, [{ t: w.core, c: "bad" }], r, null, { rule: "reason", card: "aseo-nikka", conf: strong ? "high" : "low" });
      });
    }

    /* the particle table (2026-12-28), after every older particle rule */
    frCheck(real, setIssue);
    if (dictOn) dictPart(real, setIssue);
    noPart(real, setIssue, situation && situation.preset);

    /* a word another rule already corrected to 저는 / 제가 / 저보다 … follows the tone as well (2026-12-30) */
    function downFixed(w, to, map) {
      var was = w.fix.right, r = (map || PRON_DOWN)[was];
      if (was === "저" || was === "제" && !/^저/.test(w.core)) return;
      w.fix = { right: r, segs: [{ t: r, c: "ok" }] };
      issues.push({ rule: "pronoun", wrong: was, right: r, card: null, confidence: "high", fromSituation: false, to: to });
    }
    /* pronouns follow the speech level: 저 ↔ 나 */
    function mapPronouns(to, from) {
      var map = to === "casual" || to === "plain" ? PRON_DOWN : PRON_UP;
      if (from === "plain" && to !== "formal" && to !== "polite") map = null;
      if (map) real.slice(0, -1).forEach(function (w, wi) {
        if (w.fix || !map.hasOwnProperty(w.core)) return;
        if (map === PRON_DOWN && notMe(w.core, real, wi) || w.core === "날" && (!ME_VERB.test((real[wi + 1] || {}).core || "") || /^잡/.test((real[wi + 1] || {}).core || "") || wi > 0 && !/[.!?,]/.test(real[wi - 1].punct || "") && !/^(왜|꼭|좀|제발|또|더|항상|그럼|근데|너는|넌|네가|누가|아무도|친구가|엄마가|아빠가)$/.test(real[wi - 1].core))) return; /* 어느 날 잡지에서, 좋은 날 만나 = day */
        if (w.core === "저" && DEM_NEXT.test((real[wi + 1] || {}).core || "") && !/^(학생|남자|여자)(이에요|예요|입니다)$/.test(real[wi + 1].core)) return; /* 저 가방 = that bag (나 가방 ✕) (2026-12-23) */
        if (w.core === "내" && /^(주세|주시|주셨|주십|주었|줬|줘|드리|드렸|드릴)/.test((real[wi + 1] || {}).core || "")) return; /* 숙제를 내 주셨어요 = 내다 (2026-12-29) */
        var r = map[w.core];
        setIssue(w, [{ t: w.core, c: "bad" }], r, [{ t: r, c: "ok" }], { rule: "pronoun", card: null, conf: "high" });
        issues[issues.length - 1].to = to;
      });
    }

    /* the word's own sentence has a respected subject: 어머니께서는, 선생님이 … */
    function sentCores(i) { var from = i; while (from > 0 && !sentStop(real[from - 1])) from--; return real.slice(from, i + 1).map(function (x) { return x.core; }); }
    function elderIn(cs) { return cs.some(function (x) { return HON_PERSON.test(x) || /(께|께서|께서는|님|님은|님이|님을|님께)$/.test(x) || /^(그|이|저)분/.test(x); }); }
    /* renderLevel + what the rest of the sentence tells: invitations (→ -(으)ㅂ시다) and humble phrases (→ natural 반말) */
    function toLevel(pr, base, i, q, tgt) {
      var cs = sentCores(i), n = cs.length - 1;
      if (!pr) pr = nounYa(base, cs, n, q);
      if (tgt === "formal" && pr && pr.kind === "pres" && /[래까]$/.test(pr.stem) && endingLike(pr.stem)) return null; /* 그만 먹을래요 has no 합니다체 (먹을랩니다 ✕) */
      if (!q && tgt === "formal") {
        var ik = inviteKind(base, cs, n, pr && pr.kind === "cmd" && /^봐요$/.test(base) ? { kind: "pres", stem: "보" } : pr);
        if (ik === "lets" && !cs.some(function (x, k) { return x === "지" || (/지$/.test(x) && cs[k + 1] === "말고"); })) return renderLevel({ kind: "lets", stem: pr.stem }, "formal", false);
        if (ik === "amb") return null;
      }
      if (!q && tgt === "casual") { var cp = casualPhrase(pr, base, cs, n); if (cp) return cp; }
      if (tgt === "casual" && !elderIn(cs)) {
        if (pr && pr.kind === "hon" && pr.stem === "말씀하") return "말해"; /* 말씀하세요 → 말해 (2026-12-23) */
        if (q) { var dl = renderLevel(pr, tgt, q) || (/요$/.test(base) ? base.slice(0, -1) : null); if (dl && dropSi(dl) !== dl) return dropSi(dl); }
      }
      if (!q && tgt === "polite") { var pp2 = casualPhrase(pr, base, cs, n, true); if (pp2) return pp2; }
      return bury(base, renderLevel(pr, tgt, q));
    }
    function markCmd(pr, base, i, q) {
      if (q || !pr || pr.kind !== "pres") return pr;
      var mc = sentCores(i), st = commandStem(base, mc, mc.length - 1);
      return st ? { kind: "cmd", stem: st } : pr;
    }
    function markHon(pr, i) {
      if (!pr || pr.kind !== "hon") return pr;
      for (var k = i - 1, cut = false; k >= 0 && !sentStop(real[k]); k--) {
        if (/(는데|은데|ㄴ데|니까|으면|면|지만)$/.test(real[k].core)) cut = true; /* 엄마가 부르는데 빨리 가 보세요: 엄마 is not the one going (2027-01-01) */
        if (cut && /[이가]$/.test(real[k].core)) continue;
        if (/께서는?$/.test(real[k].core) || (HON_PERSON.test(real[k].core) && /(은|는|이|가)$/.test(real[k].core))) { pr.honSubj = true; break; }
      }
      return pr;
    }
    /* speech level: rewrite the last word for the situation; advice when we can't */
    var level = speechLevel(lastWord), target = targetLevel(sit, level), applied = level;
    var lw = real[real.length - 1];
    var prevLast = real.length > 1 ? real[real.length - 2].core : "";
    /* 내일 … 갔어요 → 갈 거예요: a future time word with a past ending (2026-11-30 100-sentence test). */
    /* Only when the time word is in the last clause: 내일 비가 올 것 같아서 우산을 챙겼어요 is right (내일 belongs to the rain). */
    var futureClause = false;
    real.forEach(function (w, i) {
      /* 다음 주에 / 다음 달에 written apart (2026-12-16) */
      if (!FUTURE_WORDS.test(w.core) && !(w.core === "다음" && real[i + 1] && /^(주|달)(에|에는|부터|까지)?$/.test(real[i + 1].core) && !(i > 0 && /^(그|그러고|그리고)$/.test(real[i - 1].core)))) return;
      /* -면 / -ㄹ 때 clauses share the future time, so they do not break it */
      /* 내일 친구를 만나서 영화를 봤어요 (2026-12-23): 만나서 … is one plan. Only for things done together, since 내일 … 만나서 옷을 샀어요 can be a reason */
      var onePlan = /^(봤|먹었|마셨|놀았)(어|어요|습니다|다)$/.test((real[real.length - 1] || {}).core || "") && !/(오늘|어제|미리|벌써|이미|아까)/.test(text) && real.slice(i + 1, -1).every(inClause);
      futureClause = !real.slice(i + 1, -1).some(function (x, k, arr) { if (onePlan) return false; return (/(서|니까|는데|은데|지만|고|도록)$/.test(x.core) && !/에서$/.test(x.core)) || (/러$/.test(x.core) && !MOTION_NEXT.test((arr[k + 1] || real[real.length - 1]).core || "")) || /,/.test(x.punct || ""); });
    });
    /* 오늘은 날씨가 좋으면 산책했어요 → 산책할 거예요 (low): today's condition is still open (2026-12-23) */
    var todayIf = !!lw && /^오늘(은)?$/.test((real[0] || {}).core || "") && /^(산책했|봤|먹었|갔|만났|운동했|쇼핑했|공부했|쉬었|놀았|마셨)(어|어요|습니다|다)$/.test(lw.core) &&
      real.slice(1, -1).filter(function (x) { return /^(좋으면|있으면|없으면|오면|추우면|더우면|괜찮으면)$/.test(x.core) && !x.fix; }).length === 1 &&
      real.slice(1, -1).every(function (x) { return inClause(x) || /(으면|우면|오면)$/.test(x.core) || x.core === "안"; });
    if (lw && !lw.fix && (todayIf || (futureClause && !/^(나타났|밝혀졌|알려졌|결정됐|결정되었|발표)/.test(lw.core) && FUTURE_WORDS.test(text) && !PAST_WORDS.test(pastText)))) {
      var pf = parsePredicate(lw.core, /\?/.test(lw.punct || ""));
      var fs = pf && pf.kind === "past" ? stemFromPast(pf.P) : null;
      /* 블라인드 시험 2026-12-16: 오겠어요 is already future (the ㅆ of 겠 is not past: 오겔 거예요 ✕),
         and 한국에 가졌어요 is a -어지다 misuse of 가다, not 가지다 (가질 거예요 ✕): leave both for a native */
      var fl0 = target || level || "polite", fixF = null, ruleF = "future";
      /* 블라인드 시험 2026-12-16 (원어민 답): 나는 내일 영화를 보겠어요 → 볼 거예요. With "I" + a future word, -겠어(요) sounds like a stiff
         announcement; a plan is -(으)ㄹ 거예요. 비가 오겠어요 (a guess about weather) and the formal promise -겠습니다 stay. */
      var selfSubj = real.some(function (x) { return /^(나는|난|내가|저는|전|제가)$/.test(x.core); });
      if (pf && /겠$/.test(pf.P) && selfSubj && /겠어요?$/.test(lw.core) && !/\?/.test(lw.punct || "")) {
        var gs = pf.P.slice(0, -1);
        if (gs && isH(last(gs))) { fixF = withL(gs) + (fl0 === "casual" ? " 거야" : fl0 === "formal" ? " 겁니다" : fl0 === "plain" ? " 것이다" : " 거예요"); ruleF = "futureGet"; }
      }
      if (pf && /겠/.test(pf.P)) fs = null;
      if (/게$/.test(prevLast || "") && /^되었$|^됐$/.test(pf ? pf.P : "") && /나중에/.test(real.map(function (x) { return x.core; }).join(" ")) && !/(내일|모레|다음|내년)/.test(real.map(function (x) { return x.core; }).join(" "))) fs = null; /* 나중에 알게 되었어요: a story about the past */
      if (/기로$/.test(prevLast || "")) fs = null; /* 내년에 입학하기로 했었다: the decision is past (2026-12-31) */
      /* 다음달에 한국에 가졌어요 → 가요 (원어민 답): -어지다 on 가다 / 오다 after a destination 에 is a learner form of "go / come" */
      if (fs && /[가와]지$/.test(fs) && /에$/.test(prevLast) && !/\?/.test(lw.punct || "")) {
        var gb = fs.slice(0, -1), gh = gb.slice(0, -1), goV = /가$/.test(gb);
        fixF = fl0 === "casual" ? gb : fl0 === "formal" ? gh + (goV ? "갑니다" : "옵니다") : fl0 === "plain" ? gh + (goV ? "간다" : "온다") : gb + "요";
        ruleF = "goGet"; fs = null;
      }
      if (fixF) {
        setIssue(lw, [{ t: lw.core, c: "bad" }], fixF, [{ t: fixF, c: "ok" }], { rule: ruleF, card: null, conf: "high" });
        issues[issues.length - 1].from = level; issues[issues.length - 1].to = fl0;
        if (fl0 !== level) { applied = fl0; mapPronouns(fl0, level); }
        target = null; lw = null; fs = null;
      }
      if (fs && !/\?/.test(lw.punct || "")) {
        var fl = target || level || "polite";
        /* irregular stems (2026-12-16): 추웠 → 추울, 도왔 → 도울 (ㅂ), 들었 → 들을, 걸었 → 걸을 (ㄷ); withL gave 춥을 / 듣을 */
        var fsL = withL(fs), lfs = last(fs), pfs = parts(lfs), pBefore = pf.P.length >= 1 ? pf.P.charAt(pf.P.length - 1) : "";
        if (pfs.jong === JONG_B && /[웠왔]$/.test(pf.P)) fsL = fs.slice(0, -1) + withJong(lfs, 0) + "울";
        else if (/되었$/.test(pf.P)) fsL = pf.P.slice(0, -2) + "될"; /* 되었어요 → 될 거예요 (not 되얼) (2026-12-22) */
        else if (/^(도왔|고왔)$/.test(pf.P)) fsL = pf.P.charAt(0) + "울";
        else if (pfs.jong === 7 && pf.P.length >= 2 && parts(pf.P.charAt(pf.P.length - 2)).jong === JONG_L) fsL = fs.slice(0, -1) + withJong(lfs, JONG_L) + "을";
        var fw = fsL + (fl === "casual" ? " 거야" : fl === "formal" ? " 겁니다" : fl === "plain" ? " 것이다" : " 거예요");
        setIssue(lw, [{ t: lw.core, c: "bad" }], fw, [{ t: fw, c: "ok" }], { rule: todayIf ? "ifFuture" : "future", card: null, conf: todayIf ? "low" : "high" });
        issues[issues.length - 1].from = level; issues[issues.length - 1].to = fl;
        if (fl !== level) { applied = fl; mapPronouns(fl, level); }
        target = null; lw = null;
      }
    }
    /* 어제 … 놀고 있어요 → 있었어요, 어렸을 때 … 운동을 해요 → 했어요: a past time word in the last clause with a present /
       -겠- ending (블라인드 3회차 2026-12-18, 원어민 답). low. Left alone: 어제부터 (still going), 지금 / 요즘 / 이제 / 내일,
       a clause break after the time word (-는데, -지만, -니까, -면, -수록), 때문이에요, -더라, -ㄹ 거예요, and relative clauses (어제 산 책, 어제 먹었던). */
    var pq = /\?/.test(lw && lw.punct || ""); /* 어제 저녁에 뭐 먹어요? → 먹었어요?: only with a question word and an action (2026-12-29) */
    if (lw && !lw.fix && real.length >= 2 && !/(^|\s)다음(에|에는|엔)(\s|$)/.test(text) && (!pq || (/^(어제|그저께|그제)/.test(real[0].core) && real.some(function (x) { return /^(뭐|뭘|무엇을|어디|어디에|어디서|어디에서|누구|누구를|누구하고|누구와|왜|몇|어떻게)$/.test(x.core); }) && !real.some(function (x, z) { return z && z < real.length - 1 && isH(last(x.core)) && parts(last(x.core)).jong === JONG_N && !/(는|은)$/.test(x.core) || pastAdnVerb(x.core); }))) && !/(지금|요즘|이제|앞으로|내일|부터|아직|매일 아침마다|때문)/.test(text)) {
      var pIdx = -1;
      real.forEach(function (w, i) {
        if (i < real.length - 1 && /^(어제|그저께|그제|작년|재작년|어렸을|어릴|옛날에|지난주|지난달|지난해)/.test(w.core) && !/수록$/.test(w.core) && !/부터$/.test(w.core) && !/(보다|만큼|처럼)(는|도|은)?$/.test(w.core) && !/^(일|것|꿈|옛날)(처럼|같이)$/.test(real[i + 1].core)) pIdx = i; /* 어제 일처럼 … 남아 있다 (2026-12-31) */ /* 어제보다 기온이 낮습니다 = a comparison, today (2026-12-23) */
      });
      /* 지난 주말에 …; 한국에 처음 왔을 때 … (2026-12-29) */
      function pq0(c, pv) { var q = parsePredicate(c, false, pv); return /^힘들어요?$/.test(c) || !!q && /^(힘들|어렵|무섭|외롭|슬프|불안하|답답하)$/.test(q.stem || ""); }
      var firstT = -1, m;
      real.forEach(function (w, i) {
        if (i >= real.length - 1) return;
        if (i && real[i - 1].core === "지난" && /^(주말|주|달|해|번|[월화수목금토일]요일)에(는)?$/.test(w.core)) pIdx = i;
        if (/^때(는|에|에는)?$/.test(w.core) && i > 1 && real.slice(0, i - 1).some(function (x) { return x.core === "처음"; }) && (m = real[i - 1].core.match(/^(.*[가-힣])을$/)) && parts(last(m[1])).jong === JONG_SS && !/^그/.test(real[i + 1].core)) pIdx = firstT = i;
      });
      var brk = pIdx < 0 || real.slice(pIdx + 1, -1).some(function (x) {
        return /(는데|은데|ㄴ데|지만|니까|으면|면|수록|도록|거든|든지)$/.test(x.core) || /[.!?,]/.test(x.punct || "") || /(던|았던|었던|으며|으면서도)$/.test(x.core) || /^(현대|오늘날|현재)(에|에는|에도|는)?$/.test(x.core);
      });
      /* 어제 산 책 / 어제 본 영화: the time word belongs to a clause in front of a noun */
      var nxt = pIdx >= 0 ? (real[pIdx + 1] || {}).core || "" : "";
      if (/^(밤에|아침에|저녁에|오후에|오전에|때|때는|때에|저녁|밤|아침)$/.test(nxt)) nxt = (real[pIdx + 2] || {}).core || "";
      if (!brk && nxt && !/^(저는|나는|전|난|저흰|우린)$/.test(nxt) && nxt.length <= 2 && isH(last(nxt)) && parts(last(nxt)).jong === JONG_N && real.indexOf(lw) !== real.indexOf(real[pIdx + 1])) brk = true;
      /* 작년에 결혼해서 부산에 살아요, 지난달에 태어난 조카가 귀여워요: the past word belongs to the first part; the end tells how it is now (2026-12-29) */
      if (!brk && pIdx >= 0) {
        var midW = real.slice(pIdx + 1, -1), stateNow = /^(살아|살고|삽니다|산다$|다녀|다니|다닙|다닌다|있어|있습|있다|있네|없어|없습|없다|쑤셔|쑤십|나[요]?$|납니다|같아|같습)/.test(lw.core) || (function () { var q0 = parsePredicate(lw.core, false, prevLast); return !!(q0 && q0.stem && (isDescriptive(q0.stem) || HA_ADJ.test(q0.stem) || /[갛얗맣랗]$/.test(q0.stem))); })();
        /* 어제 … 쉬고 있어요 / 풀 수 없어요 stay "past" for yesterday; 작년에 … 준비하고 있어요 can be now */
        if (stateNow && /^(어제|그저께|그제)/.test(real[pIdx].core) && /^(있|없)/.test(lw.core) && /(고|수|수가|수는)$/.test(prevLast || "")) stateNow = false;
        if (firstT >= 0 && pq0(lw.core, prevLast)) stateNow = false; /* 처음 왔을 때 … 몰라서 힘들어요 → 힘들었어요 */
        if (stateNow && midW.some(function (x, k) { return (/서$/.test(x.core) && !/(에서|께서)$/.test(x.core)) || (/[가-힣]고$/.test(x.core) && !/^(그리고|하고|싶고)$/.test(x.core) && !/[와과랑]$/.test(x.core) && k < midW.length - 1) || pastAdnVerb(x.core); })) brk = true;
        else if (midW.some(function (x, k) { return pastAdnVerb(x.core) && k < midW.length - 1 && /[가-힣](이|가)$/.test(midW[k + 1].core) && k + 1 >= midW.length - 1; })) brk = true;
      }
      if (/(다|라)고$/.test(prevLast || "") && /^(합니다|한다|해요|해|하네요|하지요|하죠)$/.test(lw.core)) brk = true; /* 옛날에는 … 있다고 합니다: people say so now (2026-12-31) */
      if (/^(적이|적은|적도|일이)$/.test(prevLast || "") && /^(있|없)/.test(lw.core)) brk = true; /* 어릴 때 배운 적이 있어요 is right (2026-12-29) */
      var pp = !brk ? parsePredicate(lw.core.replace(/^보아(?=요?$)/, "봐"), pq, prevLast) : null, pst = null;
      if (!pp && !brk && firstT >= 0 && /^힘들어요?$/.test(lw.core)) pp = { kind: "pres", stem: "힘들" };
      if (pq && pp && !(pp.stem && DO_STEM.test(pp.stem))) pp = null;
      if (pp && pp.kind === "pres" && pp.stem && !/더라/.test(lw.core)) pst = pastStem(pp.stem);
      else if (pp && pp.kind === "past" && /겠$/.test(pp.P) && pp.P.length > 1) pst = pastStem(pp.P.slice(0, -1));
      else if (pp && pp.kind === "past" && last(pp.P) === "있") pst = pastStem(pp.P); /* 있어요 is read as ㅆ "past": 놀고 있어요 → 있었어요 */
      /* 어제 늦게 자서 피곤해요: the feeling is now, so it stays */
      if (pst && firstT < 0 && pp.stem && (/(피곤하|아프|졸리|배고프|힘들|목마르|슬프|기쁘|행복하|괜찮)$/.test(pp.stem) || (isDescriptive(pp.stem) && !/(있|없)$/.test(pp.stem))) && real.some(function (x) { return /서$/.test(x.core) && !/에서$/.test(x.core); })) pst = null;
      if (/^그(렇|래)/.test(lw.core) && /서$/.test(prevLast || "")) pst = null; /* …해서 그렇습니다 = that is why */
      if (pst && !/^(거|것|겁)/.test(lw.core) && !/(데|고|서|지만|면|니까)$/.test(lw.core)) {
        var pl = level || "polite", pw = renderLevel({ kind: "past", P: pst }, pl, pq);
        if (/다고$/.test(prevLast || "") && /^(생각|말|느|보|봐)/.test(lw.core)) pw = null; /* 그래서 도와줬다고 생각한다: I think so now (2026-12-31) */
        if (pw && pw !== lw.core && !heldBack("pastWord", lw.core)) {
          setIssue(lw, [{ t: lw.core, c: "bad" }], pw, [{ t: pw, c: "ok" }], { rule: "pastWord", card: null, conf: "low" });
          issues[issues.length - 1].from = level; issues[issues.length - 1].to = pl;
          if (target && target !== level) { var rl0 = renderLevel({ kind: "past", P: pst }, target, pq); if (rl0) { lw.fix.right = rl0; lw.fix.segs = [{ t: rl0, c: "ok" }]; issues[issues.length - 1].right = rl0; issues[issues.length - 1].to = target; applied = target; mapPronouns(target, level); } }
          target = null; lw = null;
        }
      }
    }
    /* Statement -었지 / -었죠 about something that happened: -지 assumes the listener already knows,
       so telling news sounds natural with -어 / -어요 (재미있었지 → 재미있었어). Questions (-지?) are fine. */
    var jiPast = null;
    if (lw && (!lw.fix || lw.spell) && !/\?/.test(lw.punct || "") && !NUANCE_ENDS[sit.nuance]) {
      var p0 = parseSfx(lw.spell ? lw.fix.right : lw.core, false);
      if (p0 && p0.sfx === "지" && p0.past && !/[있겠]$/.test(p0.P)) /* 걱정하겠죠 is a guess, not news (2026-12-31) */ jiPast = p0;
    }
    if (!target && jiPast && level) target = level;

    /* Ending nuance chip: rewrite the last predicate with the chosen ending, at the chosen (or current) level. */
    var nuanceInfo = null;
    if (NUANCE_ENDS[sit.nuance] && lw && (!lw.fix || lw.spell)) {
      var qn = /\?/.test(lw.punct || "");
      var baseN = lw.spell ? lw.fix.right : lw.core;
      var T = target || (level === "polite" || level === "formal" ? level : "casual");
      var rn = renderNuance(parsePredicate(baseN, qn, prevLast), sit.nuance, T, qn, text, baseN);
      if (rn && rn.word) rn.word = bury(baseN, rn.word);
      nuanceInfo = { key: sit.nuance, to: T, fits: !!rn.keep, formalPlain: !!rn.formalPlain, fail: rn.fail || null };
      if (rn.levelOnly) nuanceInfo.fits = true;
      if (rn.keep) { /* ending already fits: the level block below may still adjust 요 / 습니다 */ }
      else if (rn.word) {
        if (T === "casual" && qn && !elderIn(sentCores(real.length - 1))) rn.word = dropSi(rn.word); /* 오셨지? → 왔지? (2026-12-23) */
        var punctN = rn.punct !== undefined && rn.punct !== (lw.punct || "") ? rn.punct : undefined;
        if (rn.word === baseN && punctN === undefined) {
          nuanceInfo.fits = !lw.spell;
          if (lw.spell) { /* spelling fixed, ending already fits */ }
        } else {
          if (lw.spell) {
            lw.fix = { right: rn.word, segs: diffSegs(lw.core, rn.word) };
            issues.push({ rule: rn.levelOnly ? "level" : "nuance", wrong: baseN, right: rn.word, card: null, confidence: "high", fromSituation: false });
          } else {
            var kN = 0; while (kN < rn.word.length && kN < lw.core.length && rn.word.charAt(kN) === lw.core.charAt(kN)) kN++;
            setIssue(lw, [{ t: lw.core.slice(0, kN) }, { t: lw.core.slice(kN), c: "bad" }], rn.word, null, { rule: rn.levelOnly ? "level" : "nuance", card: null, conf: "high" });
          }
          if (punctN !== undefined) lw.fix.punct = punctN;
          var itN = issues[issues.length - 1];
          itN.from = level; itN.to = T; itN.nuance = sit.nuance; itN.formalPlain = !!rn.formalPlain;
        }
        if (T !== level) { applied = T; mapPronouns(T, level); }
        target = null; jiPast = null;
        lw = null; /* the level block below has nothing left to do */
      } else if (rn.fail) advice.push(rn.fail);
    }

    if (target && lw && (!lw.fix || lw.spell)) {
      var q = /\?/.test(lw.punct || "");
      target = adjustForQuestion(target, q);
      var base = lw.spell ? lw.fix.right : lw.core;
      var pr = jiPast ? { kind: "past", P: jiPast.P } : markHon(markCmd(parsePredicate(base, q, prevLast), base, real.length - 1, q), real.length - 1);
      var lvRule = jiPast ? "jiNews" : "level";
      var nw = toLevel(pr, base, real.length - 1, q, target);
      if (GREET.hasOwnProperty(base) && (/^안녕/.test(base) || real.length === 1)) nw = GREET[base][target] || null;
      /* 안녕히 가세요 → 잘 가, 안녕히 계세요 → 잘 있어 */
      if (target === "casual" && prevLast === "안녕히" && BYE[base] && !real[real.length - 2].fix) {
        nw = BYE[base];
        setIssue(real[real.length - 2], [{ t: "안녕히", c: "bad" }], "잘", null, { rule: "level", card: null, conf: "high" });
        issues[issues.length - 1].from = level; issues[issues.length - 1].to = target;
      }
      if (!nw && /더라$/.test(base) && (target === "polite" || target === "formal")) nw = base + "고요"; /* 맛있더라 → 맛있더라고요 (2026-12-30) */
      if (!nw && target === "casual" && /더라고요$/.test(base)) nw = base.slice(0, -2);
      if (!nw && target === "casual" && /(에서|에게|한테|서|에|글쎄|진짜|정말)요$/.test(base)) nw = base.slice(0, -1);
      /* 비가 온대요 ↔ 온대, 맛있대 → 맛있대요 (what someone said); 군대·침대·무대 are nouns (2027-01-01) */
      if (!nw && target === "casual" && SAID.test(base.replace(/요$/, "")) && /대요$/.test(base)) nw = base.slice(0, -1);
      if (!nw && target === "polite" && /대$/.test(base) && SAID.test(base)) nw = base + "요";
      /* 힘들어요 → 힘들어: going down to 반말 only drops 요, no stem needed (듣/들 can't be told apart). */
      if (!nw && target === "casual" && !jiPast && /[아어워해와봐줘셔켜려혀]요$/.test(base)) nw = base.slice(0, -1);
      if (nw && nw !== base) {
        var lvConf = level === "polite" && target === "formal" ? "low" : "high";
        /* -지/-네/-거든 lose their nuance in the -다 diary style: a suggestion, not a sure fix */
        if (pr && pr.kind === "sfx" && (target === "plain" || (target === "formal" && pr.sfx !== "지"))) lvConf = "low";
        /* -었지 can also be fond remembering (그땐 재미있었지): sure only when the sentence tells a past event */
        if (jiPast) lvConf = past ? "high" : "low";
        if (lw.spell) {
          /* keep the spelling issue, then add the speech-level change on top of the fixed word */
          lw.fix = { right: nw, segs: diffSegs(lw.core, nw) };
          issues.push({ rule: lvRule, wrong: base, right: nw, card: null, confidence: lvConf, fromSituation: false });
        } else {
          var k = 0; while (k < nw.length && k < lw.core.length && nw.charAt(k) === lw.core.charAt(k)) k++;
          setIssue(lw, [{ t: lw.core.slice(0, k) }, { t: lw.core.slice(k), c: "bad" }], nw, null,
            { rule: lvRule, card: null, conf: lvConf });
        }
        issues[issues.length - 1].from = level; issues[issues.length - 1].to = target;
        applied = target;
        if (target !== level) mapPronouns(target, level); /* only -지 changed: keep 저/나 */
      } else target = null;
    } else target = null;
    function sentStop(w) { return /[.!?。]/.test(w.punct || "") || (/,/.test(w.punct || "") && commaEnd(w.core)); } /* 할머니께서 오셨어요, 인사하세요 = two sentences */
    function commaEnd(c) {
      if (/^(와요|해요|봐요|줘요|써요|커요|돼요|예요|자요|나요|고마워|미안해|괜찮아)$/.test(c)) return true;
      if (/^(여보세요|저기요|글쎄요|잠깐만요|잠시만요|안녕히.*|실례합니다|그래요|필요|담요|가요|수요|소요|동요|저는요|왜요)$/.test(c)) return false;
      if (/(니다|[어아해여워와봐줘셔려켜져춰에예게죠네]요|세요)$/.test(c)) return c.length >= 3;
      var h = c.charAt(c.length - 2);
      return isH(h) && ((/어$/.test(c) && parts(h).jong === JONG_SS) || (/게$/.test(c) && parts(h).jong === JONG_L) || (/거야$/.test(c) && c.length >= 2));
    }
    function sentQuestion(i) { while (i < real.length - 1 && !/[.!?。]/.test(real[i].punct || "")) i++; return /\?/.test(real[i].punct || ""); }
    /* Two or more sentences: the earlier ones follow the chosen tone too (2026-12-22: only the last one changed before). */
    if (sit.given) {
      var midFrom = null, midTo = null, inQuote = false;
      real.forEach(function (w, i) {
        var qs = (w.core + (w.punct || "")).match(/["“”]/g), wasIn = inQuote;
        if (qs && qs.length % 2) inQuote = !inQuote;
        var comma = !/[.!?。]/.test(w.punct || "") && /,/.test(w.punct || "");
        if (i === real.length - 1 || wasIn || qs || !(comma || /[.!?。]/.test(w.punct || "")) || (w.fix && !w.spell)) return;
        var bm0 = w.spell ? w.fix.right : w.core, qm = /\?/.test(w.punct);
        /* 나중에 연락할게요, 알겠죠? (2026-12-29): a comma after a finished sentence. Only endings that cannot be a noun or a list (가요, 담요, 의자, 가지) */
        if (comma && !commaEnd(bm0)) return;
        if (/^(안녕하세요|안녕하십니까|아니요|아니에요|네|예)$/.test(bm0)) return;
        var lm = speechLevel(bm0), tm = targetLevel(sit, lm);
        if (!tm) return;
        /* "주변 분위기를 밝게." / "여행을 통해서." are fragments, not 반말: only sure 반말 endings count here */
        if (lm === "casual" && !(isH(bm0.charAt(bm0.length - 2)) && parts(bm0.charAt(bm0.length - 2)).jong === JONG_SS && /어$/.test(bm0)) && !/(이야|거야|해)$/.test(bm0) && !(comma && /^(고마워|괜찮아)$/.test(bm0)) &&
            !((/(네|지|자|줘|봐|래|까|니)$/.test(bm0) || (/게$/.test(bm0) && parts(last(bm0.slice(0, -1)) || "가").jong === JONG_L)) && parsePredicate(bm0, qm, i > 0 ? real[i - 1].core : "")) && !(bm0 === "마" && i > 0 && /지$/.test(real[i - 1].core))) return;
        tm = adjustForQuestion(tm, qm || (comma && sentQuestion(i))); /* one sentence, one tone */
        if (tm === lm) return;
        var nm = toLevel(markHon(markCmd(parsePredicate(bm0, qm, i > 0 ? real[i - 1].core : ""), bm0, i, qm), i), bm0, i, qm, tm);
        if (!nm && tm === "casual" && /[아어워해와봐줘셔켜려혀]요$/.test(bm0)) nm = bm0.slice(0, -1);
        if (!nm || nm === bm0) return;
        if (w.spell) {
          w.fix = { right: nm, segs: diffSegs(w.core, nm) };
          issues.push({ rule: "level", wrong: bm0, right: nm, card: null, confidence: "high", fromSituation: false });
        } else {
          var km = 0; while (km < nm.length && km < w.core.length && nm.charAt(km) === w.core.charAt(km)) km++;
          setIssue(w, [{ t: w.core.slice(0, km) }, { t: w.core.slice(km), c: "bad" }], nm, null, { rule: "level", card: null, conf: "high" });
        }
        issues[issues.length - 1].from = lm; issues[issues.length - 1].to = tm;
        midFrom = lm; midTo = tm;
      });
      if (midTo) mapPronouns(midTo, midFrom);
      /* 내가 도와드릴 일 → 도와줄 일: with 반말 the humble -드리다 becomes 주다, unless an elder is in the sentence */
      if (sit.level === "casual" && !real.some(function (x) { return HON_PERSON.test(x.core) || /(께|께서|께서는|님|님을|님께)$/.test(x.core); })) real.slice(0, -1).forEach(function (w, wi) {
        if (!w.fix && w.core === "주시면") { /* 설명해 주시면 → 주면 */
          setIssue(w, [{ t: "주" }, { t: "시면", c: "bad" }], "주면", null, { rule: "level", card: null, conf: "high" });
          issues[issues.length - 1].from = level; issues[issues.length - 1].to = "casual"; return;
        }
        /* 천천히 말씀해 주세요 → 말해 줘 (2026-12-23) */
        if (!w.fix && w.core === "말씀해" && /^(줘|봐|줄래)$/.test(flatFix(real[wi + 1]))) {
          setIssue(w, [{ t: "말씀해", c: "bad" }], "말해", null, { rule: "level", card: null, conf: "high" });
          issues[issues.length - 1].from = level; issues[issues.length - 1].to = "casual"; return;
        }
        var dm = !w.fix && w.core.match(/^(도와|알려|보여|빌려|찾아|가르쳐|보내)드(릴|리는|려서|리고|리면|렸는데)$/);
        /* 참석해 주셔서 고마워 → 줘서, 불편을 드려 미안해 → 줘서 */
        var ty = !w.fix && /^(고마워|미안해)$/.test(flatFix(real[real.length - 1])) && w.core.match(/^(.*)(주셔서|드려서?)$/);
        if (ty && (!ty[1] || GIVE_AUX.test(ty[1]) || /[아어해워와려]$/.test(ty[1]))) {
          setIssue(w, [{ t: ty[1] }, { t: ty[2], c: "bad" }], ty[1] + "줘서", null, { rule: "level", card: null, conf: "high" });
          issues[issues.length - 1].from = level; issues[issues.length - 1].to = "casual"; return;
        }
        if (!dm) return;
        var dr = dm[1] + { "릴": "줄", "리는": "주는", "려서": "줘서", "리고": "주고", "리면": "주면", "렸는데": "줬는데" }[dm[2]];
        setIssue(w, [{ t: dm[1] }, { t: "드" + dm[2], c: "bad" }], dr, null, { rule: "level", card: null, conf: "high" });
        issues[issues.length - 1].from = level; issues[issues.length - 1].to = "casual";
      });
    }
    function flatFix(w) { return w.fix && typeof w.fix.right === "string" ? w.fix.right : w.core; }
    /* 저/제가 + 반말 or -다 (저는 학생이야, 제가 숙제를 했다) → 나/내가.
       The pronoun follows the final ending, tone chosen or not (2026-12-08, user: -다 writing uses 나 too).
       Skips quoted speech and the demonstrative 저 (저 사람, 저 건물). */
    var finalLv = applied || level, finalW = real.length ? flatFix(real[real.length - 1]) : "";
    /* Only 저 → 나 (user's request). 나 + -요 is kept: the reviewed answers left 나는 … 갔어요 as it is.
       The last word must really end the sentence: not a noun (제 바지) or a connective (왔는데). */
    var endsHere = finalW && !(/데$/.test(finalW) && isH(finalW.charAt(finalW.length - 2)) && parts(finalW.charAt(finalW.length - 2)).jong === JONG_N) && !/(서|는데|은데|던데|지만|면서|니까|고|며|면|읍시다)$/.test(finalW) && !/^(요가|휴가)$/.test(finalW) && !GA_NOUNS.test(finalW) && !letsEnding(finalW) && /* 갑시다 is "let's", not the -다 style */
      (finalLv === "plain" || !!parsePredicate(finalW, false, real.length > 1 ? real[real.length - 2].core : ""));
    if ((finalLv === "casual" || finalLv === "plain") && endsHere && !(politeEnd && !sit.given) && !selfLets && real.length > 1) {
      var pmap = PRON_DOWN, inQ = false;
      real.slice(0, -1).forEach(function (w, i) {
        var raw = w.core + (w.punct || ""), opens = /^["“'‘「]/.test(raw), closes = /["”'’」]/.test(raw.replace(/^["“'‘「]/, ""));
        var quoted = inQ || opens;
        if (opens && !closes) inQ = true; else if (inQ && closes) inQ = false;
        if (!quoted && w.fix && typeof w.fix.right === "string" && pmap.hasOwnProperty(w.fix.right)) return downFixed(w, finalLv); /* 저가 할게요 → 제가 → 내가 할게 (2026-12-30) */
        if (quoted || w.fix || !pmap.hasOwnProperty(w.core)) return;
        var nx = real[i + 1] ? real[i + 1].core : "";
        if (notMe(w.core, real, i)) return;
        if (w.core === "저" && DEM_NEXT.test(nx)) return;  /* 저 사람 = that person */
        if (w.core === "내" && /^(일|년|내|가)/.test(nx)) return; /* 내일, 내년 are not "my" */
        var r = pmap[w.core];
        setIssue(w, [{ t: w.core, c: "bad" }], r, [{ t: r, c: "ok" }], { rule: "pronoun", card: null, conf: "high" });
        issues[issues.length - 1].to = finalLv;
      });
    }
    if (!target && !(nuanceInfo && !nuanceInfo.fail)) {
      if (sit.listener === "formal" && (level === "casual" || level === "plain")) advice.push("tooCasual");
      if ((sit.listener === "casual" || sit.listener === "family") && level === "formal") advice.push("tooStiff");
      if (sit.listener === "diary" && (level === "polite" || level === "formal")) advice.push("diaryStyle");
    }

    /* 어제 밤에 / 어제밤에 → 어젯밤에 (standard spelling, 2026-12-22 user decision). Two words become one, so it runs last:
       the other rules above still see 어제. */
    words.forEach(function (w, i) {
      if (w.fix || !w.core) return;
      var one = w.core.match(/^어제밤(.*)$/), sp = words[i + 1], nx = words[i + 2];
      if (one) { var o1 = "어젯밤" + one[1]; setIssue(w, [{ t: w.core, c: "bad" }], o1, [{ t: o1, c: "ok" }], { rule: "spellWord", card: null, conf: "high" }); return; }
      if (w.core !== "어제" || w.punct || !sp || sp.space === undefined || !nx || nx.fix || !/^밤(에|에는|에도|에만|부터|까지|의|은|이|엔)?$/.test(nx.core || "")) return;
      var r2 = "어젯" + nx.core;
      setIssue(w, [{ t: w.core, c: "bad" }], r2, [{ t: r2, c: "ok" }], { rule: "spellWord", card: null, conf: "high" });
      issues[issues.length - 1].wrong = w.core + " " + nx.core;
      nx.segs = [{ t: nx.core, c: "bad" }]; nx.fix = { right: "", segs: [] };
      sp.dropped = true;
    });

    /* Build display groups. */
    var orig = [], fixed = [];
    words.forEach(function (w) {
      if (w.space !== undefined) { orig.push([{ t: w.space }]); fixed.push([{ t: w.dropped ? "" : w.space }]); return; }
      var o = w.segs.slice(), f = w.fix ? w.fix.segs.slice() : w.segs.map(function (s) { return { t: s.t, c: s.c === "bad" ? undefined : s.c }; });
      var fp = w.fix && w.fix.punct !== undefined ? w.fix.punct : w.punct;
      if (w.punct) o.push({ t: w.punct });
      if (fp) f.push({ t: fp });
      orig.push(o); fixed.push(f);
    });
    var flat = function (g) { return g.map(function (x) { return x.map(function (s) { return s.t; }).join(""); }).join(""); };

    return {
      orig: orig,
      fixed: fixed,
      issues: issues,
      advice: advice,
      correctedText: flat(fixed),
      context: {
        situationGiven: sit.given,
        preset: sit.preset,
        past: past,
        pastFrom: pastInSentence ? "sentence" : sit.past ? "situation" : null,
        listener: sit.listener,
        level: level,
        appliedLevel: applied,
        chosenLevel: sit.level || null,
        nuance: nuanceInfo
      }
    };
  }

  /* "Same sentence, different feel" cards (2026-12-29, 913 cards read): is the new ending something people would say with THIS sentence?
     text = what the learner wrote, nu = soft / explain / recall / ask, out = the card. false = do not show the card.
     A card the teacher answered in the sheet is not checked here (app.js). */
  var CARD_SELF = /^(저는|나는|전|난|제가|내가|저도|나도|저희는|저희가|저희도|우리는|우리가)$/, CARD_MINE = /^(제|내|나|저|저희|우리)$/;
  var CARD_STEP = /^(섞|누르|입력하|넣|끓이|확인하|내리|도|돌|끄|부|젓|저|썰|써|자르|클릭하|선택하|바르|뿌리|볶|굽|삶|운전하|저장하|설치하|갈아타|건너)$/;
  /* ---------- "When does this happen?" (2026-12-31, owner) ----------
     For one plain sentence whose last word shows its tense: the same last word for already done / now / later.
     null when the ending cannot be read safely (questions, two sentences, -는데 / -면 clauses, 적이 있어요, 것 같아요 …). */
  var WHEN_V = /(^|[가-힣])(찍|짓|벗|씻|닦|끓이|볶|굽|잠그|찾|팔|잡|받|앉|서|눕|웃|울|보내|빌리|고르|자르|던지|옮기|느끼|남기|맡기|즐기|숨기|신|끼|치|그리|만지|돌리|버리|잃|잊|넣|꺼내|올리|내리|들르|따르|부르|오르|흐르|바꾸|싸우|외우|세우|채우|나누|돕|줍|묻|믿|닫|얻|걷|긋|붓|낫|이기|지|마치|끝내|시작하)$/;
  function unPast(P) {
    var l = last(P), h = P.slice(0, -1), p = parts(l), out = [], v;
    function add(st) { if (st && out.indexOf(st) < 0 && pastStem(st) === P && (/하$/.test(st) ? st.length > 1 || h === "" : DICT_VERBS.test(st) || WHEN_V.test(st) || MIX_V.indexOf(st) >= 0 || isDescriptive(st) || /[아어]지$/.test(st))) out.push(st); }
    if (p.jong !== JONG_SS) return null;
    if (/[있없]$/.test(P)) return P;
    if (/[았었]$/.test(P)) {
      add(h);
      if (h && parts(last(h)).jong === JONG_L) add(h.slice(0, -1) + withJong(last(h), 7));  /* 들었 → 듣 */
      if (h && !hasFinal(last(h))) add(h.slice(0, -1) + withJong(last(h), JONG_S));         /* 지었 → 짓 */
    }
    if (l === "했") add(h + "하");
    v = withJong(l, 0); add(h + v);
    ({ 9: [8], 6: [20, 6], 14: [13], 10: [11], 4: [18], 0: [18] }[p.jung] || []).forEach(function (j) { add(h + mk(p.cho, j, 0)); });
    if (/^[웠왔]$/.test(l) && h && !hasFinal(last(h))) add(h.slice(0, -1) + withJong(last(h), JONG_B));
    if (/^[랐렀]$/.test(l) && h && parts(last(h)).jong === JONG_L) add(h.slice(0, -1) + withJong(last(h), 0) + "르");
    return out.length === 1 ? out[0] : null;
  }
  function futureL(st) {
    if (/[있없]$/.test(st)) return st + "을";
    if (parts(last(st)).jong === JONG_L) return st;
    var f = adnForm(st);
    return f ? f.slice(0, -1) + withJong(last(f), JONG_L) : null;
  }
  function whenForms(text) {
    if (splitSentences(text).length > 1) return null; /* one sentence only, also without full stops (2027-01-02) */
    var t = String(text || "").trim().replace(/[.!~…]+$/, "");
    if (!t || /[.!?？…"“”‘’\n:]/.test(t)) return null;
    var cs = t.split(/\s+/), w = cs[cs.length - 1], prev = cs[cs.length - 2] || "";
    if (cs.length < 2 || cs.slice(0, -1).some(function (x) { return /(는데|은데|인데|한데|운데|던데|면|때|때마다|자마자|,)$/.test(x) && !/^(가운데)$/.test(x); })) return null;
    if (/^(적이|적은|적도|것|거|건|게|걸|줄|뿐|테니|만|중|편|예정|계획|척|법|수밖에|뻔)$/.test(prev) || /(다고|라고|냐고|자고|대로)$/.test(prev) || /^(같|거|것|겁|바랍|바라|싶)/.test(w) || /겠/.test(w)) return null;
    /* two verbs share these forms: 음악을 들었어요 (듣다) / 가방을 들었어요 (들다), 길을 걸었어요 (걷다) / 전화를 걸었어요 (걸다) */
    if (/^들[어었]/.test(w) && !/(음악|노래|말|말씀|소식|이야기|얘기|라디오|강의|소리|설명|수업)(을|를|도)$/.test(prev)) return null;
    if (/^걸[어었]/.test(w) && !/(길|거리|산길|공원)(을|를)$|(에서|까지)$|^(많이|같이|천천히|오래)$/.test(prev)) return null;
    if (/^(물|불|이르)[어었]/.test(w)) return null;
    var pr = parsePredicate(w, false, prev), lv = speechLevel(w), st, now, past, pres, fl, tail;
    if (!pr || !lv) return null;
    if (pr.kind === "past" && !/[있]$/.test(pr.P || "")) { now = "past"; st = unPast(pr.P); }
    else if (pr.kind === "past" || pr.kind === "pres") { now = "now"; st = pr.stem || pr.P; }
    else return null;
    if (!st || st === "이" || /^(계시|주무시|드시)$/.test(st) || (now === "now" && lv === "casual" && !isDescriptive(st) && cs.slice(0, -1).every(function (x) { return !/(은|는|이|가)$/.test(x); }))) return null; /* 빨리 와 may be a request */
    if (now === "now" && !isDescriptive(st) && !/하$/.test(st) && !DICT_VERBS.test(st) && !WHEN_V.test(st) && MIX_V.indexOf(st) < 0 && !/[아어]지$/.test(st)) return null;
    past = now === "past" ? w : renderLevel({ kind: "past", P: pastStem(st) }, lv, false);
    pres = now === "now" ? w : renderLevel({ kind: "pres", stem: st }, lv, false);
    if (!past || !pres || past === pres) return null;
    fl = !isDescriptive(st) && !HA_ADJ.test(st) && !/^(있|없|좋|싫|않|못하|모르|알|좋아하|싫어하|사랑하)$/.test(st) && !/않$/.test(st) && !/(려고|야)$/.test(prev) ? futureL(st) : null;
    tail = { casual: " 거야", polite: " 거예요", formal: " 겁니다", plain: " 것이다" }[lv];
    return { last: w, now: now, past: past, pres: pres, later: fl ? fl + tail : null,
      pastWord: (cs.some(function (x) { return /부터$/.test(x); }) ? "" : (t.match(ASK_WHEN) || [])[1]) || "", laterWord: (t.match(ASK_FUT) || [])[1] || "" };
  }
  function cardFits(text, nu, out) {
    var parts0 = String(text || "").trim().split(/[.!?？。~…]+\s*/).filter(function (x) { return x; });
    var lastS = parts0[parts0.length - 1] || "", cs = lastS.split(/\s+/).map(function (x) { return x.replace(/[,"'“”‘’()]/g, ""); }), n = cs.length;
    var q = /[?？]\s*$/.test(text), base = cs[n - 1] || "", prev = cs[n - 2] || "", rest = cs.slice(0, -1);
    var end = String(out || "").replace(/[.!?？~\s]+$/, "");
    var pr = parsePredicate(base, q, prev), st = pr ? (pr.kind === "cop" ? "" : pr.kind === "past" ? pr.P || "" : pr.stem || "") : "";
    var cop = !!pr && pr.kind === "cop", be = /^(있|없|있었|없었)$/.test(st);
    function has(re) { return rest.some(function (x) { return re.test(x); }); }
    var self = has(CARD_SELF), mine = has(CARD_MINE), who = has(/(께서|께서는)$/) || rest.some(function (x) { var y = x.match(/^(.+?)들?(이|가|은|는)$/); return !!y && !CARD_SELF.test(x) && (FR_ANIMATE.test(y[1]) || /^(비|눈|바람)$/.test(y[1])); });
    var subj = rest.some(function (x) { return x.length > 1 && /[이가]$/.test(x) && !CARD_SELF.test(x) && !/^(같이|많이|굳이|깊이|높이|일찍이|길이|(들어|나|올라|내려|돌아|건너|따라)가)$/.test(x); });
    var topic = rest.some(function (x, k) { return x.length > 1 && !(cop && k === n - 2) && /* 발표를 맡은 김민수입니다: 맡은 describes the noun */ /[은는]$/.test(x) && !CARD_SELF.test(x) && splitParticle(x) && !/^(오늘은|지금은|내일은|요즘은|이제는|어제는)$/.test(x); });
    if (q) return true;
    if (nu === "ask") {
      if (!/(세요|십시오|주세요|줘)$/.test(base) && !has(/^(같이|우리|함께)$/)) return false;            /* 같이 가자. 심심하잖아 → 심심할까? ✕ */
      if (/(으?세요|십시오)$/.test(base) && !/^주/.test(base) && (CARD_STEP.test(st.replace(/으$/, "")) || has(/^(오른쪽|왼쪽|쭉|버튼|정거장)/))) return false; /* directions, recipes, manuals */
      return true;
    }
    /* requests and suggestions told as facts: 먼저 들어가 있어 → 들어가 있네 ✕, 배고프면 이거 먹어 → 먹잖아 ✕, 내일 만나요 → 만나잖아요 ✕ */
    if (!self && pr && !cop && pr.kind !== "past" || !self && /^있어요?$/.test(base)) {
      var cond = has(/.(면|니까)$/), casual = !/(요|다|죠)$/.test(base);
      if (/^있어요?$/.test(base) && /([아어해와워려져]|고|(들어|나|올라|내려|돌아|건너|따라)가)$/.test(prev) && !subj && !who && !topic && (casual && cond || has(/^(먼저|여기|여기서|거기|거기서|잠깐)$/))) return false;
      if (casual && has(/.면$/) && !subj && !topic && !isDescriptive(st) && /^(먹|마시|자|쉬|가|오|보|하|타|입|쓰|사|앉|기다리|.*하)$/.test(st)) return false;
      if (/^(시간|시간이|괜찮으면|시간되면)$/.test(cs[0]) && has(/.면$/) && !isDescriptive(st) && !be) return false;
      if (has(/^(내일|모레|다음에|다음|이따가|나중에|주말에|이번|곧)$/) && !who && !topic0(cs) && /^(만나|보|이야기하|얘기하|통화하|연락하)$/.test(st)) return false;
    }
    if (nu === "recall") {
      if (/(것이|거)더라(고요)?$/.test(end)) return false;
      if (/더라(고요)?$/.test(end)) {                          /* -더라: something seen or found out, not my own life */
        if (/^(적이|적은|적도)$/.test(prev)) return false;
        if (/고$/.test(prev) && be && !who) return false;       /* 외우고 있더라고요 */
        if ((self || mine) && (cop || be && prev !== "수" && !(who && /고$/.test(prev)))) return false; /* 제 방에는 … 있더라고요 */
        if (cop && !topic && !subj) return false;               /* 발표를 맡은 김민수더라고요, 버스 안이더라 */
        if (/^(중이에요|중이야|중입니다|중이다|걱정이에요|걱정이야|걱정입니다)$/.test(base)) return false;
        if (/^있었$/.test(st) && prev !== "수" && !subj && !who) return false; /* 집에만 있더라 */
      } else {                                                /* -었었-: it is no longer so */
        if (!/(떨어|넘어|헤어|빠|만|쓰러|부러|깨|찢어|터)졌$/.test(st) && /(졌|^됐|^되었|늘었|나았|결혼했|돌아가셨|태어났|시들었|죽었|끝났)$/.test(st)) return false;
        if (has(/^(아직|아직도|이제|이제는|오늘|오늘은|벌써|방금|지금|지금은)$/)) return false;
        if (/^왔$/.test(st) && /에서$/.test(prev)) return false; /* 독일에서 왔었죠 */
        if (/^버렸$/.test(st) && (subj || topic)) return false;  /* 다 녹아 버렸었죠 */
      }
    }
    if (nu === "soft") {
      if (/네(요)?$/.test(end) && !/^싶/.test(base) && (self || mine && be || /^(적이|적은|적도)$/.test(prev))) return false; /* 제 방에는 … 있네요 */
      if (/지요$/.test(end) && (/^바랍니다$/.test(base) || cop && (self || mine || !topic && !subj) || /^잘 먹/.test(lastS))) return false;
      if (/잖아(요)?$/.test(end) && /[까]$/.test(prev) && /^(해요?|한다|합니다)$/.test(base)) return false; /* 볼까 하잖아요 */
    }
    return true;
  }
  /* a third person as topic: 형은 내일 와요 (오늘은 is a time) */
  function topic0(cs) { return cs.some(function (x) { return x.length > 1 && /[은는]$/.test(x) && !/^(오늘은|내일은|지금은|이번에는|다음에는|주는|주에는|우리는|주말에는)$/.test(x) && splitParticle(x) && splitParticle(x).p !== undefined; }); }
  /* For js/particle.js: what the FR table knows about a word → { stems, groups: {obj:1 …}, n: it stands before a noun (읽는) }, or null. */
  function verbInfo(word) {
    if (!frWords) frWords = frForms();
    var has = Object.prototype.hasOwnProperty, w = has.call(frWords, word) ? word : word.replace(/^(안|못)(?=.)/, "");
    if (!has.call(frWords, w)) return null;
    var o = { stems: [], groups: {}, n: true };
    frWords[w].forEach(function (x) {
      if (x.k !== "n" && x.k !== "ul" && x.k !== "after" && x.k !== "when") o.n = false;
      if (o.stems.indexOf(x.st) >= 0) return;
      o.stems.push(x.st);
      Object.keys(FR).forEach(function (g) { if ((" " + FR[g] + " ").indexOf(" " + x.st + " ") >= 0) o.groups[g] = 1; });
    });
    return o;
  }
  function isThing(n) { return Object.prototype.hasOwnProperty.call(FR_THING, n); }
  var api = { analyze: analyze, verbInfo: verbInfo, isThing: isThing, setAsk: setAsk, whenForms: whenForms, setBlocked: setBlocked, changedWords: changedWords, cardFits: cardFits, typoFix: typoFix, typoTable: function () { typoFix("가나"); return typoTable; }, oddForm: oddForm, setLearned: setLearned, speechLevel: speechLevel, parsePredicate: parsePredicate, renderLevel: renderLevel, pastStem: pastStem, adjNde: adjNde, toNikka: toNikka, readSituation: readSituation };
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.JE = root.JE || {}; root.JE.analyzer = api; }
})(this);
