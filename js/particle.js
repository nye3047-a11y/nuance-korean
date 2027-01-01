/* 2027-01-01: press a particle in a checked sentence → the particles learners mix it up with (shown by particleCompare in app.js).
   JE.particle.compare(text, start, particle) → null or { k: kind, was: the word, list: [{ k, w: the word with the other particle, text: the sentence with it }] }. */
(function(root){
var JE=root.JE=root.JE||{};
var D={topic:["은","는"],subj:["이","가"],obj:["을","를"],e:["에","에"],eseo:["에서","에서"],ro:["으로","로"],ege:["에게","에게"],wa:["하고","하고"],"do":["도","도"]}; /* after a consonant, after a vowel. Meanings and examples: i18n partKinds, partEx */
var K={"은":"topic","는":"topic","이":"subj","가":"subj","을":"obj","를":"obj","에":"e","에서":"eseo","로":"ro","으로":"ro","에게":"ege","한테":"ege","께":"ege","하고":"wa","랑":"wa","이랑":"wa","와":"wa","과":"wa","도":"do"};
var NEXT={topic:["subj","obj"],subj:["topic","obj"],obj:["subj","topic","e"],e:["eseo","obj","ro"],eseo:["e","ro"],ro:["e","eseo","obj"],ege:["obj","wa"],wa:["ege","obj"],"do":["topic","subj","obj"]};
var WHO=/(친구|엄마|아빠|어머니|아버지|선생님|동생|누나|언니|오빠|형|할머니|할아버지|사람|학생|아이|저|나|너|제|내|네|씨|님)$/;
function join(noun,k){
 if(k==="subj"){if(noun==="저")return "제가";if(noun==="나")return "내가";if(noun==="너")return "네가"}
 var c=(noun.charCodeAt(noun.length-1)-44032)%28,f=D[k];return noun+(c&&!(k==="ro"&&c===8)?f[0]:f[1])}
var PLACE=/(학교|집|회사|도서관|길|거리|카페|커피숍|식당|공원|시장|가게|교실|백화점|은행|병원|학원|편의점|마트|영화관|사무실|부엌|기숙사|한국|서울|부산|일본|중국|미국|호텔|공항|방|역|곳|거기|여기|저기)$/;
var TIME=/((?:^|[한두세네섯곱덟홉열\d])시|\d분|날|일|월|년|해|달|주|주말|평일|아침|점심|저녁|밤|낮|오전|오후|새벽|때|전|후|다음|처음|나중|마지막|봄|여름|가을|겨울|방학|휴가|생일|때문|덕분|중|동안|요일)$/;
/* 저는 책을 읽어요: the verb has its object already, so 저를 is no choice. A topic or subject looks at the whole sentence, other words only at their own clause. */
function hasObject(text,from,to,whole){
 var a=Math.max.apply(null,".?!\n".split("").map(function(c){return text.lastIndexOf(c,from-1)}))+1,m=text.slice(to).search(/[.?!\n]/),left=text.slice(a,from),right=m<0?text.slice(to):text.slice(to,to+m);
 if(!whole){var END=/[가-힣]+(고|서|면|니까|는데|은데|지만|다가|려고|러)(?=[\s,])/g,x,l=0;while((x=END.exec(left)))l=END.lastIndex;left=left.slice(l);END.lastIndex=0;x=END.exec(right);if(x)right=right.slice(0,x.index)}
 return (left+" "+right).split(/[\s,]+/).some(function(w,i,l){return !(/을$/.test(w)&&/^(거|것|겁|건|게|수|때|줄|만큼|생각|예정|정도|사람|곳)/.test(l[i+1]||""))&&/[가-힣](을|를)$/.test(w)&&!/(가을|마을|노을|고을|겨를)$/.test(w)})}
/* 저는 음악이 좋아요, 문이 열렸어요 (owner, 2027-01-01): for 은/는 · 이/가 · 도, offer 을/를 only when a verb that takes an object follows
   (a topic looks at the whole sentence, a subject at its own clause). New verbs: add how they begin. */
var TAKES=/^(?:먹|마시|마셔|마셨|마십|읽|보고|보는|보면|봐|봤|봅니|만나|만났|만납|사고|사요|사는|사서|샀|삽니|배우|배워|배웠|배웁|가르치|가르쳐|가르쳤|가르칩|쓰고|쓰는|써요|썼|씁니|듣|들어요|들었|좋아하|좋아해|좋아했|좋아합|싫어하|싫어해|싫어했|싫어합|사랑|기다|찾|돕|도와|도왔|만들|만드|만듭|주고|주는|줘|줬|줍니|드려|드렸|드립|받|보내|보냈|팔고|팔아|팔았|팝니|빌리|빌려|빌렸|빌립|열어요|열었|열고|닫아|닫았|입고|입어|입었|신고|신어|신었|벗|타고|타요|타는|탔|탑니|끓이|끓여|끓였|자르|잘라요|잘랐|넣|잃어버|잊어버|잊었|씻|닦|버려|버렸|마쳤|끝냈|공부|준비|연습|청소|이해|설명|소개|초대|부르|불러|불렀|물어|알아요|알았|압니|몰라|몰랐|모르|모릅|고르|골라|골랐|가져|가지고|키우|키워|키웠|이용|사용|구경|주문|예약|포기|기억|원해|원하|즐기|즐겨|즐겼|놓고|놓았|걸었어|그리고있|그려|그렸|치고|쳐요|쳤|만지|만져|지켜|지켰|믿|웃겨|때려|때렸|데려|데리)/;
function takesObject(text,to,whole){
 var l=text.slice(to).match(/^[^.?!\n]*/)[0].trim().split(/[\s,]+/),i,w;
 for(i=0;i<l.length;i++){w=l[i];if(TAKES.test(w)&&!/^(보고서|찾아[가오왔갔]|물어[가]|놓치|사랑스)/.test(w)&&!/(은|는|이|가)$/.test(w.length>2&&/^(공부|준비|연습|청소|사랑|설명|소개|이해|기억)/.test(w)?w:""))return true;
  if(!whole&&(/[가-힣](면|니까|는데|은데|지만|다가|서)$/.test(w)||/고$/.test(w)&&!/^싶/.test(l[i+1]||"")))return false}
 return false}
/* start = where the particle begins in the text */
JE.particle={compare:function(text,start,part){
 var k=K[part];if(!k)return null;var noun=(text.slice(0,start).match(/[가-힣A-Za-z0-9]+$/)||[""])[0];if(!/[가-힣]$/.test(noun))return null;
 var was=noun+part,from=start-noun.length;if(part==="가"&&/^(제|내|네)$/.test(noun))noun={"제":"저","내":"나","네":"너"}[noun];
 if(/^(누|아무|아직|벌써|때로|또|다시|혹|그래|보다)$/.test(noun))return null; /* 누가, 아무도, 또는: fixed words */
 if(/(에|에서|에게|한테|께|께서|으로|까지|부터|하고|한테서|면서|고서|[해아어와워]서|따라서|혼자서|거기서|여기서|하|그렇게)$/.test(noun)&&!/(지하|부하|영하|축하|국어서)$/.test(noun)&&/^(은|는|도|이|가)$/.test(part))return null; /* 겨울에는, 저에게도: two particles */
 if(k==="e"&&TIME.test(noun))return null; /* 주말에, 세 시에: nothing to choose */
 if((part==="은"||part==="는"||part==="이"||part==="가")&&/^(것|거|수|줄|지|게)$/.test(noun))return null;
 var ks=NEXT[k].slice();if(PLACE.test(noun))ks=ks.filter(function(x){return x!=="obj"||k==="subj"||k==="topic"});
 if(ks.indexOf("obj")>=0&&(hasObject(text,from,start+part.length,k==="topic"||k==="subj"||k==="do")||(k==="topic"||k==="subj"||k==="do")&&(/^(저|나|너|우리|저희)$/.test(noun)||!takesObject(text,start+part.length,k!=="subj"))))ks=ks.filter(function(x){return x!=="obj"});if(WHO.test(noun)){ks=ks.filter(function(x){return x!=="e"&&x!=="eseo"&&x!=="ro"});if(k==="obj")ks=["subj","ege","wa"]}
 if(k==="obj"&&!PLACE.test(noun))ks=ks.filter(function(x){return x!=="e"}); /* 책을 → 책에 is no choice; 회사를 → 회사에 is */
 if(k==="ro"&&!PLACE.test(noun)&&!/(버스|기차|지하철|택시|비행기|자전거|배|쪽)$/.test(noun))ks=ks.filter(function(x){return x==="obj"}).concat("wa"); /* 칼로 */
 if(!ks.length)return null;
 return {k:k,was:was,list:ks.map(function(x){var w=join(noun,x);return {k:x,w:w,text:text.slice(0,from)+w+text.slice(from+was.length)}})}}};
})(this);
