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
/* 저는 음악이 좋아요 (owner, 2027-01-01): the sentence ends in a word that takes no object (an adjective, 이다, 있다/없다, 가다/오다) */
var NO_OBJ=/^(?:좋아요|좋았|좋습|좋네|좋다|좋지|좋아(?![가-힣])|싫어요|싫었|싫습|싫다|싫어(?![가-힣])|예뻐|예쁘|예뻤|예쁩|나빠|나쁘|나빴|나쁩|바빠|바쁘|바빴|바쁩|아파|아프|아팠|아픕|슬퍼|슬프|슬펐|슬픕|기뻐|기쁘|기뻤|기쁩|배고|커요|컸|큽니|크다|크네|작아|작았|작습|많아|많았|많습|적어요|적습|길어|길었|깁니|짧아|짧았|높아|높았|낮아|낮았|비싸|비쌌|비쌉|싸요|쌉니|맛있|맛없|재미있|재미없|멋있|힘들|어려|어렵|쉬워|쉬웠|쉽|추워|추웠|춥|더워|더웠|덥|매워|매웠|맵|귀여|귀엽|무서워요|무서웠|무섭|그리워요|그리웠|그립|아름다|괜찮|달라|달랐|다릅|같아|같았|같습|있|없|계시|계세|계셨|계십|가요|갔|갑니|와요|왔|옵니|오네|가네|자요|잤|잡니|살아|살았|삽니|도착|출발|태어|울어|울었|웃어|웃었|피곤|행복|유명|친절|필요|중요|건강|편리|불편|조용|깨끗|똑똑|따뜻|시원|날씬|뚱뚱|심심|우울)|(?:이에요|예요|입니다|이었어요|였어요|이야|아니에요|아닙니다|아니야)$/;
function endsPlain(text,from){var m=text.slice(from).match(/^[^.?!\n]*/)[0].trim().split(/[\s,]+/),w=m[m.length-1]||"";return m.length>1&&NO_OBJ.test(w)&&!/^(거|것|겁)/.test(w)&&!/^(수|적이|적)$/.test(m[m.length-2])&&!/고$/.test(m[m.length-2])}
/* start = where the particle begins in the text */
JE.particle={compare:function(text,start,part){
 var k=K[part];if(!k)return null;var noun=(text.slice(0,start).match(/[가-힣A-Za-z0-9]+$/)||[""])[0];if(!/[가-힣]$/.test(noun))return null;
 var was=noun+part,from=start-noun.length;if(part==="가"&&/^(제|내|네)$/.test(noun))noun={"제":"저","내":"나","네":"너"}[noun];
 if(k==="e"&&TIME.test(noun))return null; /* 주말에, 세 시에: nothing to choose */
 if((part==="은"||part==="는"||part==="이"||part==="가")&&/^(것|거|수|줄|지|게)$/.test(noun))return null;
 var ks=NEXT[k].slice();if(PLACE.test(noun))ks=ks.filter(function(x){return x!=="obj"||k==="subj"||k==="topic"});
 if(ks.indexOf("obj")>=0&&(hasObject(text,from,start+part.length,k==="topic"||k==="subj"||k==="do")||(k==="topic"||k==="subj"||k==="do")&&endsPlain(text,from)))ks=ks.filter(function(x){return x!=="obj"});if(WHO.test(noun)){ks=ks.filter(function(x){return x!=="e"&&x!=="eseo"&&x!=="ro"});if(k==="obj")ks=["subj","ege","wa"]}
 return {k:k,was:was,list:ks.map(function(x){var w=join(noun,x);return {k:x,w:w,text:text.slice(0,from)+w+text.slice(from+was.length)}})}}};
})(this);
