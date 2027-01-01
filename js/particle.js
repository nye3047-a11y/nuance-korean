/* 2027-01-01: press a particle in a checked sentence → the particles learners mix it up with (shown by particleCompare in app.js).
   JE.particle.compare(text, start, particle) → null or { k: kind, was: the word, list: [{ k, w: the word with the other particle, text: the sentence with it }] }. */
(function(root){
var JE=root.JE=root.JE||{};
var D={topic:["은","는"],subj:["이","가"],obj:["을","를"],e:["에","에"],eseo:["에서","에서"],ro:["으로","로"],ege:["에게","에게"],wa:["하고","하고"],"do":["도","도"]}; /* after a consonant, after a vowel. Meanings and examples: i18n partKinds, partEx */
var K={"은":"topic","는":"topic","이":"subj","가":"subj","을":"obj","를":"obj","에":"e","에서":"eseo","로":"ro","으로":"ro","에게":"ege","한테":"ege","께":"ege","하고":"wa","랑":"wa","이랑":"wa","와":"wa","과":"wa","도":"do"};
var WHO=/(친구|엄마|아빠|어머니|아버지|부모님|선생님|동생|누나|언니|오빠|형|할머니|할아버지|사람|학생|아이|아기|가족|손님|의사|남편|아내|이모|삼촌|선배|후배|씨|님)들?$|^(저|나|너|제|내|네|그녀|누구|서로)$/;
var NOT_WHO=/(날씨|글씨|솜씨|말씨|인형|유형|대형|소형)$/;
var ANIMAL=/^(강아지|고양이|개|새|동물|돼지|닭|곰|호랑이|토끼|물고기)들?$/;
function join(noun,k){
 if(k==="subj"){if(noun==="저")return "제가";if(noun==="나")return "내가";if(noun==="너")return "네가"}
 var c=(noun.charCodeAt(noun.length-1)-44032)%28,f=D[k];return noun+(c&&!(k==="ro"&&c===8)?f[0]:f[1])}
var PLACE=/(학교|대학|집|회사|도서관|길|거리|카페|커피숍|식당|공원|시장|가게|교실|백화점|은행|병원|학원|편의점|마트|영화관|극장|미술관|박물관|체육관|헬스장|수영장|노래방|사무실|부엌|거실|기숙사|한국|서울|부산|제주도|일본|중국|미국|베트남|태국|고향|시골|도시|바다|산|호텔|공항|역|정류장|약국|빵집|서점|치과|내과|안과|한의원|대학원|유치원|우체국|시청|구청|경찰서|주유소|대사관|박람회장|운동장|터미널|바닷가|해변|섬|교회|동네|휴게실|놀이터|헬스클럽|곳|거기|여기|저기|밖)$/;
var NOT_PLACE=/^(등산|계산|우산|재산|예산|부산물|해산|생산|지역|번역|통역|무역|음악|모집|편집|수집|고집|특집)$/;
/* a word between the particle and the verb that is another verb we do not know: then only 은/는 ↔ 이/가 */
var OTHER_VERB=/(다고|라고|냐고|자고|기|기는|기도|는지|을지|고|지만|는데|은데|러|려고|수록|더니|아서|어서|해서|[해워와어아])$/,NOT_VERB=/(국어|영어|일본어|외국어|언어|단어|보고서|매우|아주|드라마를)$/;
var SPOT=/^(앞|뒤|옆|위|아래|안|밑|속|근처|가운데|사이|맞은편|건너편)$/;
var RIDE=/(버스|기차|지하철|택시|비행기|자전거|배|전철|케이티엑스)$/;
var TIME=/((?:^|[한두세네섯곱덟홉열\d])시|\d분|날|일|월|년|해|달|주|주말|평일|아침|점심|저녁|밤|낮|오전|오후|새벽|때|전|후|다음|처음|나중|마지막|봄|여름|가을|겨울|방학|휴가|생일|때문|덕분|중|동안|요일|오늘|어제|내일|요즘|지금|이번|올해|작년|내년|하루|매일)$/;
var NOT_TIME=/^(숙제일|일|과일|제일|휴일|메일|이메일|생활비|운전|완전|사전|발전|도전|안전|이해|오해|회전|동전|전주|광주|경주|소주|맥주|음주|제주|연주|안주|가족사진|집중|배달|전달)$/;
/* verbs that take an object but are not (or not fully) in the analyzer's table: how they begin */
var TAKES=/^(?:먹|마시|마셔|마셨|마십|읽|보고|보는|보면|보러|봐|봤|봅니|만나|만났|만납|사고|사는|사서|사러|샀|사셨|배우|배워|배웠|배웁|가르치|가르쳐|가르쳤|가르칩|쓰고|쓰는|썼|씁니|듣|들었|좋아하|좋아해|좋아했|좋아합|싫어하|싫어해|싫어했|싫어합|사랑|기다|찾|돕|도와|도왔|만들|만드|만듭|주고|줘|줬|줍니|드려|드렸|드립|받|보내|보냈|팔고|팔아|팔았|팝니|빌리|빌려|빌렸|빌립|열어요|열었|열고|닫아|닫았|입고|입어|입었|신고|신어|신었|벗|타고|타는|탔|탑니|끓이|끓여|끓였|자르|잘라|잘랐|넣|잃어버|잊어버|잊었|씻|닦|버려|버렸|마쳤|끝냈|공부하|공부해|공부했|준비|연습|청소|이해|설명|소개|초대|부르|불러|불렀|물어|알아요|알았|압니|몰라|몰랐|모르|모릅|고르|골라|골랐|가져|가지고|키우|키워|키웠|이용|사용|구경|주문|예약|포기|기억|원해|원하|즐기|즐겨|즐겼|놓고|놓았|걸었어|그려|그렸|쳐요|쳤|만지|만져|지켜|지켰|믿|때려|때렸|데려|데리|찍|바꾸|바꿔|바꿨|부치|부쳐|부쳤|검사|고치|고쳐|고쳤|풀어요|풀었|외우|외워|외웠|껐|켰|켜요|정리|고백|선택|결정|확인|추천|신청|시켜|시켰|깎|심었|구워|구웠|볶|썰|접어|접었|붙여|붙였|보여[주줘줬]|운전|검색|번역|결제|배달|챙겨|챙겼|모으|모아요|모았|치워|치웠|그만두|그만뒀|주세요|주십|주시|드세요|드시|드셔|드셨|드십)/;
var GO=/^(가|갔|갑|갈|간다|온다|와|왔|옵|올|오고|오는|오면|오셨|다니|다녀|다녔|다닙|돌아가|돌아갔|돌아오|돌아왔|들어가|들어갔|나가|나갔|놀러|출발|떠나|떠났|여행|이사|유학|출장|이동|올라가|올라갔|내려가|내려갔|출근|등교)/;
var NOT_GO=/^(가르|가르|가지|가져|가까|가깝|가장|가능|가끔|가볍|가벼|가난|올리|올려|올해|갈아|와인|가족|가게|가수|가방|다녀온)/;
var BE=/^(있|없|계시|계세|계셨|계십)/,COPULA=/(이에요|예요|입니다|이었|였어|였습|이다|이야|아니에요|아닙니다|아니야|아니다)/;
var PART=/[가-힣](은|는|이|가|을|를|에|에서|에게|한테|께|께서|으로|로|도|만|까지|부터|보다|하고|랑|와|과|의|마다)$/;
var LINK=/[가-힣](면|니까|다가|서|려고|으러|자마자|때문에|때)$/;
function jong(w){var c=w.charCodeAt(w.length-1)-44032;return c>=0&&c<11172?c%28:-1}
var WALK=/^(걸어요|걸어서|걸었|걷|산책|뛰|달리|달려|달렸)/;
function clean(w){return w.replace(/[^가-힣A-Za-z0-9]/g,"")}
function info(w){return JE.analyzer&&JE.analyzer.verbInfo?JE.analyzer.verbInfo(w):null}
/* The verb the particle belongs to: the first verb after it; a topic or 도 skips verbs that stand before a noun (제가 만든 것).
   → { w, link: the clause goes on (먹으면), n: before a noun (읽는 사람), obj, go, be, cop, want, left: words in between, g: groups } */
function verbOf(text,to,whole){
 var l=(text.slice(to).match(/^[^.?!\n]*/)[0]).trim().split(/\s+/).map(clean).filter(Boolean),seen=[];
 for(var i=0;i<l.length;i++){
  var w=l[i],next=l[i+1]||"",v=info(w),bare=w.replace(/^(안|못)(?=.)/,""),last=i===l.length-1,when=!whole&&(/^때(는|마다|도)?$/.test(next)&&jong(w)===8||/^전에/.test(next)&&/기$/.test(w)||/^(후|뒤|다음)에/.test(next)&&jong(w)===4); /* 길을 건널 때 */
  var known=v||when||TAKES.test(w)||TAKES.test(bare)||GO.test(w)&&!NOT_GO.test(w)||BE.test(w)||COPULA.test(w)||last||LINK.test(w)&&!/(에서|에게서|한테서|께서)$/.test(w);
  if(!known||/^(안|못|잘|더|좀|꼭|다|또|매일|같이|많이|일찍|늦게|정말|너무|아주|참|제일|가장|자주|항상|때)$/.test(w)||!last&&!v&&PART.test(w)&&!BE.test(w)&&!/(는|은|면서|와|서)$/.test(w)||JE.analyzer&&JE.analyzer.isThing&&JE.analyzer.isThing(w)&&!last){seen.push(w);continue}
  var n=!last&&(v?v.n:/[는은을]$/.test(w))&&!/^(거|것 같|수|적|생각|예정|계획|것이에요|것입)/.test(next)&&!/^(거|겁|게)/.test(next);
  if(n&&whole||!v&&!last&&/[은을는]$/.test(w)&&!BE.test(w)&&!TAKES.test(w)&&!GO.test(w)){seen.push(w);continue}
  return {w:w,next:next,rest:l.slice(i).join(" "),clear:!seen.some(function(x){return OTHER_VERB.test(x)&&!NOT_VERB.test(x)}),link:!last&&(LINK.test(w)||/^(때|때는|때마다|때문에|전에|후에)$/.test(next)),n:n,obj:TAKES.test(w)||TAKES.test(bare)||!!(v&&v.groups.obj&&!v.groups.self&&!v.groups.adj&&!/^(들어|들었|써)/.test(w)),
   go:GO.test(bare)&&!NOT_GO.test(bare),known:!!v||/^(위험|안전|이상|더러|더럽|미끄|짜요|짜네|달아요|달콤|가득|비슷|막히|막혀|막혔|끝나|끝났|고장|무료|할인|독특|훌륭|재밌|저렴|신선|튼튼|화려|소중|어울)/.test(w)||TAKES.test(w)||BE.test(w)||COPULA.test(w)||GO.test(w)&&!NOT_GO.test(w),be:BE.test(w),cop:COPULA.test(w),want:/^싶/.test(next),left:seen,g:v?v.groups:{},st:v?v.stems:[]}}
 return null}
/* the words of the same sentence, without the one pressed */
function others(text,from,to,own){
 var a=Math.max.apply(null,".?!\n".split("").map(function(c){return text.lastIndexOf(c,from-1)}))+1,left=text.slice(a,from),right=text.slice(to).match(/^[^.?!\n]*/)[0];
 if(own){var END=/[가-힣]+(고|서|면|니까|는데|은데|지만|다가|려고|러)(?=[\s,])/g,x,l=0;while((x=END.exec(left)))l=END.lastIndex;left=left.slice(l);END.lastIndex=0;x=END.exec(right);if(x)right=right.slice(0,x.index)}
 return (left+" "+right).split(/[\s,]+/).filter(Boolean)}
function hasObject(l){return l.some(function(w,i){return !(/을$/.test(w)&&/^(거|것|겁|건|게(?!시|임|으)|수(?!업|영)|때|줄|만큼|생각|예정|정도|사람|곳)/.test(l[i+1]||""))&&/[가-힣](을|를)$/.test(w)&&!/(가을|마을|노을|고을|겨를)$/.test(w)})}
var MEET=/^(만나|만났|만납|보고|봤|봐|기다|초대|도와|사랑|좋아|싫어)/;
/* Which other particles make a sentence people really say, with this noun and this verb (owner, 2027-01-01: no odd choices).
   Unknown verbs get few choices on purpose. */
function choices(k,noun,v,l){
 var who=WHO.test(noun)&&!NOT_WHO.test(noun)||ANIMAL.test(noun)||/^(우리|저희)$/.test(noun),me=/^(저|나|너|우리|저희)$/.test(noun),time=TIME.test(noun)&&!NOT_TIME.test(noun),spot=SPOT.test(noun),place=!who&&(PLACE.test(noun)&&!NOT_PLACE.test(noun)||spot);
 var thing=!who&&!!(JE.analyzer&&JE.analyzer.isThing&&JE.analyzer.isThing(noun)),g=v.g,act=(g.act||v.obj||v.g.along)&&!v.go&&!v.be,o=[],obj0=hasObject(l),hasSubj=v.left.some(function(w){return /[가-힣](이|가)$/.test(w)}),came=/^(오고|오는|와요|와$|왔|옵|출발|이사)/.test(v.w)&&!/^(보|봤|봐)/.test(v.next)&&!v.link,going=v.go||/(러|려고)$/.test(v.w)&&v.rest.split(" ").slice(1).some(function(w){return GO.test(w)&&!NOT_GO.test(w)}),told=/(다고|라고|냐고|자고|달라고)/.test(v.rest),free=v.left.every(function(w){return /^(전화|이야기|얘기|대화|연락)(를|을)?$/.test(w)||!/(을|를)$/.test(w)}),chat=free&&(/^(이야기하|이야기해|이야기했|얘기하|얘기해|얘기했|전화하|전화해|전화했|전화할|연락하|연락해|연락했)/.test(v.w)||/^(하|해|했|할|합)/.test(v.w)&&v.left.some(function(w){return /^(전화|이야기|얘기|연락)(를|을)?$/.test(w)}));
 if(/^(음악|노래|라디오)$/.test(noun)&&/^들/.test(v.w)&&!/^들어[오와왔]/.test(v.w))v.obj=true;if(/^시작/.test(v.w)&&!obj0&&!who||v.left.some(function(w){return /^(마음|귀|눈|맘)에$/.test(w)})||/(워졌|워져|어졌|어져요|아졌)/.test(v.w))v.obj=false; /* 들어요 = listen here, not lift / cost */
 if(/^(기분|배)$/.test(noun)&&/^(좋|나쁘|나빠|부르|불|고프|고파|고팠)/.test(v.w)||me&&v.left.some(function(w){return /^기분(이|은)$/.test(w)}))return []; /* 내가 기분이 좋아요, 배는 불러요 (owner, 2027-01-01) */
 if(v.left.some(function(w){return /^(가기|오기|다니기)(를|는|가|도)?$/.test(w)}))return k==="topic"||k==="do"||k==="subj"?["topic","subj"].filter(function(x){return x!==k}):[]; /* 한국에 가기를 원해요: 에 belongs to 가기 */
 var odd=/^(배)$/.test(noun)&&/^(부르|불러|불렀|아프|아파)/.test(v.w)||/^(타고|타요|타는|탔|탑)/.test(v.w)&&!RIDE.test(noun)||/^(약|커피|차)$/.test(noun)&&/^(쓰|써|썼|씁)/.test(v.w)||/^시작/.test(v.w)||/^(이름|성함)$/.test(noun)||/^(들|드는)/.test(v.w)&&!/^(음악|노래|라디오|수업|이야기|소식|말|소리|뉴스)$/.test(noun),takes=v.obj&&!obj0&&v.clear&&!odd&&!hasSubj&&!/다고|라고|냐고/.test(v.w);
 if(k==="topic"||k==="do"){
  if(k==="do"&&!time)o.push("topic");
  if(time)return v.cop&&k==="topic"?["subj"]:[];
  if(place&&!spot&&going)return o.concat("e");
  if(v.obj&&!obj0&&!me&&!v.cop){
   if(!who)return (thing||place)&&v.clear&&!odd&&!v.ask?o.concat("obj"):o; /* 마이클은, 소식은: a name or a thing we do not know */
   return takes&&MEET.test(v.w)?o.concat("subj","obj"):o.concat("subj")}
  if((k==="do"||thing)&&!(v.known||v.g.adj||v.g.self)||me&&/(마세요|세요|십시오)$/.test(v.w+v.next))return o;
  return o.concat("subj")}
 if(k==="subj"){
  if(time)return [];
  if(!v.link&&!v.n&&!(who&&v.obj&&l.some(function(w){return /[가-힣](은|는)$/.test(w)&&!/(하는|있는|없는|같은|좋은|많은|작은)$/.test(w)&&!(JE.analyzer&&JE.analyzer.verbInfo&&JE.analyzer.verbInfo(w))}))&&!/^(됐|되었|됩|돼|되고)/.test(v.w)&&!/^(생각|기억|마음)$/.test(noun))o.push("topic");
  if(takes&&!me&&(who?!ANIMAL.test(noun)&&MEET.test(v.w):thing||place))o.push("obj");
  return o}
 if(k==="obj"){
  /* 을/를 → 은/는 is not offered: 한국어는 가르쳐요, 공개는 요청합니다 sound odd on their own (owner, 2027-01-01) */
  if(!v.clear)return o;
  if(v.want&&!who&&!/여행|유학|구경/.test(noun)&&/^(먹|마시|보고|듣|사고|하고|갖|배우)/.test(v.w))o.push("subj");
  if(place&&v.go)o.push("e");
  if(place&&WALK.test(v.w))o.push("eseo");
  if(RIDE.test(noun)&&/^(타|탔|탑)/.test(v.w))o.push("e");
  if(who&&(g.to||g.give)&&!/^(기다|찾|데려)/.test(v.w))o.push("ege");
  if(who&&(g.along||/^(만나|만났|만납)/.test(v.w)))o.push("wa");
  return o}
 if(!v.clear)return [];
 if(k==="e"){
  if(time||v.n&&!g.live)return [];
  var full=place&&!(/.밖$/.test(noun)&&!/^(창밖|집밖)$/.test(noun));
  if(full){if(act&&!going&&!/^(데려|놓|넣|걸|쓰|써|썼|씁|붙|두고|둬|뒀|심|버리|버려|버렸|그리|그려|그렸)/.test(v.w)||g.live&&!obj0||came&&!spot)o.push("eseo");if(going&&!spot&&!/^(다니|다닌|다닙|다녀요|다녔|들어)/.test(v.w))o.push("ro")}
  else if(thing&&takes&&!/버스|기차|지하철|택시|비행기/.test(noun)&&!/^(넣|쓰|써|썼|씁|놓|걸|보내|물어|받|주|줘|줬|타)/.test(v.w))o.push("obj");
  if(RIDE.test(noun)&&/^(타|탔|탑)/.test(v.w)&&!hasSubj&&!obj0||full&&!obj0&&/^(다니|다닙|다녀요|다녔)/.test(v.w))o.push("obj");
  return o}
 if(k==="eseo"){
  if(who||time||v.n&&!g.live||l.some(function(w){return /까지$/.test(w)||PLACE.test(w.replace(/에$/,""))&&/에$/.test(w)}))return [];
  if(place){if(v.go||v.be&&!spot||g.at||g.live&&!obj0)o.push("e");if(v.go&&!spot&&!/^다/.test(v.w))o.push("ro");if(!obj0&&!spot&&WALK.test(v.w)&&!/^(산책|뛰)/.test(v.w))o.push("obj")}return o}
 if(k==="ro"){
  if(place&&v.go&&!/(길|거리)$/.test(noun))return came&&!spot?["e","eseo"]:["e"];
  if(/(국어|영어|일본어|중국어|외국어)$/.test(noun)&&!obj0&&/^(말하|말해|말했)/.test(v.w))return ["obj"];return []}
 if(k==="ege"){if(told)return [];if(!obj0&&g.meet&&!g.to&&!g.give)o.push("obj");if(chat||g.along)o.push("wa");return o}
 if(k==="wa"){if(!who||told)return [];if(chat)o.push("ege");if(!obj0&&/^(만나|만났|만납)/.test(v.w)&&!v.left.some(function(w){return /^(같이|함께)$/.test(w)}))o.push("obj");return o}
 return o}
/* the checker itself would change the word we offer: not a choice */
function refused(text,at,w){
 if(!JE.analyzer||!JE.analyzer.analyze)return false;
 var p=0,bad=false;JE.analyzer.analyze(text,{noAsk:true}).orig.forEach(function(g){var n=g.reduce(function(a,s){return a+s.t.length},0);if(at>=p&&at<p+n&&g.some(function(s){return s.c==="bad"}))bad=true;p+=n});return bad}
/* start = where the particle begins in the text */
/* does the verb after position `to` take 을/를? (js/choice.js: 칭굴 만나요 → 친구를) */
JE.particle={takesObj:function(text,to){
 var l=(text.slice(to).match(/^[^.?!,\n]*/)[0]).trim().split(/\s+/).map(clean).filter(Boolean),i=0,w,v;
 while(i<l.length-1&&i<3&&/^(안|못|잘|더|좀|꼭|다|또|다시|매일|같이|함께|많이|일찍|늦게|정말|너무|아주|참|제일|가장|자주|항상|가끔|보통|빨리|혼자|처음|오늘|어제|내일|먼저|직접|열심히)$/.test(l[i]))i++;
 w=(l[i]||"").replace(/^(안|못)(?=..)/,"");if(!w)return false;v=info(w);
 return /^만[나났납날난]/.test(w)||MEET.test(w)&&!/^보고$/.test(w)||TAKES.test(w)||!!(v&&(v.groups.obj||v.groups.meet)&&!v.groups.self&&!v.groups.adj)},compare:function(text,start,part){
 var k=K[part];if(!k)return null;var noun=(text.slice(0,start).match(/[가-힣A-Za-z0-9]+$/)||[""])[0];if(!/[가-힣]$/.test(noun))return null;
 var was=noun+part,from=start-noun.length,to=start+part.length;if(part==="가"&&/^(제|내|네)$/.test(noun))noun={"제":"저","내":"나","네":"너"}[noun];
 if(/^(누|아무|아직|벌써|때로|또|다시|혹|그래|보다|하나|조금|얼마|사실|보통|이제|그|것|거|수|줄|지|게|적|혼자)$/.test(noun))return null; /* 누가, 아무도, 또는, 하나도: fixed words */
 if(/^(휴가|국가|작가|화가|평가|증가|참가|물가|상가|주가|사과|결과|효과|학과|치과|내과|과일|지도|속도|태도|온도|정도|수도|제도|제주도|독도|포도|나이|차이|사이|놀이|종이|오이|가을|마을|노을|고을|회의|주의|의의|거의|강의|동의|편의|모의|진로|도로|피로|경로|서로|주로|새로|바로|따로|별로|스스로|대로|함부로|미로|자랑|사랑|신랑|노랑|파랑|부에|에도)$/.test(was))return null; /* the last letter belongs to the noun */
 if(part==="도"&&(/^아무/.test(noun)||/(^|\s)아무 $/.test(text.slice(0,from))||/(라|는데|은데|ㄴ데|셔|[았었였했]는데|[가-힣](명|개|번|마리|장|잔)|^(명|개|번|마리|장|잔|많이|가|와|자|사|해|봐|써|타|커|이것만|나마))$/.test(noun)||/[어아여워봐와져려켜쳐춰줘해돼러빠퍼파하떠]$/.test(noun)&&!/(국어|영어|일본어|프랑스어|스페인어|독일어|외국어|언어|단어|장어|상어|인어|아시아|러시아|소아|자아|친구와|더워|추위|아빠|오빠|지하|피아|커피와)$/.test(noun)&&!(JE.analyzer&&JE.analyzer.isThing&&JE.analyzer.isThing(noun))))return null; /* 있어도, 차라도, 비가 오는데도: endings */
 if(/(에|에서|에게|한테|께|께서|으로|까지|부터|하고|한테서|면서|고서|[해아어와워]서|따라서|혼자서|거기서|여기서|하|그렇게)$/.test(noun)&&!/(지하|부하|영하|축하|국어서)$/.test(noun)&&/^(은|는|도|이|가)$/.test(part))return null; /* 겨울에는, 저에게도: two particles */
 var whole=k==="topic"||k==="do",v=verbOf(text,to,whole);if(!v)return null;v.ask=/^[^.!\n]*\?/.test(text.slice(to)); /* 밥은 먹었어? is the set way to ask */
 if(k==="wa"&&/^[가-힣]/.test(text.slice(to).trim())&&/^[가-힣]+(은|는|이|가|을|를|도)?\s/.test(text.slice(to).trim())&&!WHO.test(noun))return null;
 var ks=choices(k,noun,v,others(text,from,to,!whole)).filter(function(x,i,a){return x!==k&&a.indexOf(x)===i});
 var list=ks.map(function(x){var w=join(noun,x);return {k:x,w:w,text:text.slice(0,from)+w+text.slice(to)}}).filter(function(o){return !refused(o.text,from,o.w)});
 return list.length?{k:k,was:was,list:list}:null}};
})(this);
