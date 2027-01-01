/* Word meanings (2027-01-01) from krdict/ (source and license: krdict/README.txt), read only when a word needs them.
   JE.meaning.ready(lang) → promise; JE.meaning.find(word, lang) → [{w: dictionary form, lv: 1 beginner … 3, t: meaning}], best first. */
(function(root){
var MEAN=(function(){
 var words=null,tr={},base={},noun={},max=0;
 function gz(n){return fetch("krdict/"+n+".json.gz").then(function(r){if(!r.ok)throw Error(n);return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).json()})}
 function nf(x){return x.normalize("NFD")}
 function put(b,i,k){var key=nf(b);if(key.length>max)max=key.length;(base[key]=base[key]||[]).push([i,k])}
 var load;
 function index(){words.forEach(function(x,i){var w=x[0],p=x[1];
  if(p!=="v"&&p!=="a"){(noun[w]=noun[w]||[]).push(i);return}
  (noun[w]=noun[w]||[]).push(i);put(w.slice(0,-1),i,"s");
  var fs=x[3].split(" ");if(/하다$/.test(w)&&fs.indexOf(w.slice(0,-2)+"해")<0)fs.push(w.slice(0,-2)+"해");
  fs.slice().forEach(function(f){var a=f.slice(0,-2),b=f.slice(-2),c=b.charCodeAt(0)-44032;if(f.length<2||c<0||c%28)return;var v=(c%588)/28,l=c-v*28,y=b[1];
   var t=y==="어"&&v===20?6:y==="어"&&v===13?14:y==="아"&&v===8?9:y==="어"&&v===11?10:-1;if(t>=0)fs.push(a+String.fromCharCode(44032+l+t*28))});
  fs.forEach(function(f){if(!f)return;(noun[f]=noun[f]||[]).push(i);
   if(/니$/.test(f)&&f.length>1)put(f.slice(0,-1),i,"u");
   else if(/는$/.test(f)&&f.length>1)put(f.slice(0,-1),i,"t");
   else if(!/니다$/.test(f)&&!/[ᆫ]$/.test(nf(f)))put(f,i,"y")})})}
 var C="(더라도|고|고서|고는|고도|고요|고자|게|게요|지|지만|지요|죠|지도|지는|지가|지를|자|자고|자마자|다|다가|다고|다는|다면|다니|거나|거든|거든요|기|기가|기는|기도|기를|기에|기로|기만|네|네요|더라|더라고요|던|던데|든지|든가|도록|는|는데|는데요|는데도|는지|는지도|는다|는다고|는다면|는다는|습니다|습니까|잖아|잖아요|겠다|겠어요|겠습니다|겠지만|겠고|겠어|겠는데)",
  U="(니|니까|면|면서|면서도|면은|며|러|려고|려면|려는|나|나요|세요|셨다|셨어요|시는|십니다|므로|ᆫ|ᆫ데|ᆫ데요|ᆫ데도|ᆫ지|ᆫ지도|ᆫ다|ᆫ다고|ᆫ다면|ᆫ다는|ᆯ|ᆯ까|ᆯ까요|ᆯ게|ᆯ게요|ᆯ래|ᆯ래요|ᆯ지|ᆯ지도|ᆯ수록|ᆷ|ᆷ을|ᆷ이|ᆸ니다|ᆸ니까|ᆸ시다)",
  Y="(요|서|서는|서요|서도|도|도요|야|야만|ᆻ다|ᆻ다가|ᆻ다고|ᆻ다는|ᆻ다면|ᆻ어|ᆻ어요|ᆻ습니다|ᆻ습니까|ᆻ는데|ᆻ는데요|ᆻ지만|ᆻ지|ᆻ고|ᆻ으면|ᆻ으니까|ᆻ을|ᆻ을까|ᆻ던|ᆻ기|ᆻ네|ᆻ네요|ᆻ거든요|ᆻ더니|ᆻ었다|ᆻ었어요)?";
 C=RegExp("^"+nf(C)+"$");var U0=RegExp("^"+nf(U)+"$"),U1=RegExp("^"+nf("으")+nf(U)+"$|^"+nf("으")+"[ᆫᆯᆷ]$");var JI=RegExp("^"+nf("지")+"("+C.source.slice(1,-1)+"|"+U0.source.slice(1,-1)+")$|^"+nf("져")+Y.slice(0).normalize("NFD")+"$");Y=RegExp("^"+nf(Y)+"$");
 var PT=/(에게서는|에게서도|에서부터|으로부터|이라고는|이었습니다|이었어요|입니다만|에서는|에서도|에서만|에서의|에게는|에게도|한테는|한테도|한테서|으로는|으로도|으로서|으로써|이라고|이라는|이라서|이에요|입니다|입니까|이었다|이지만|이니까|이면서|까지는|까지도|부터는|처럼은|보다는|보다도|라고도|에는|에도|에서|에게|한테|께서|으로|로는|로서|로써|하고|이랑|처럼|보다|까지|부터|마다|만큼|조차|밖에|이나|이든|이고|이며|이면|인데|인지|이다|이야|예요|라고|라는|라서|였다|였어요|과는|와는|만은|만이|만을|도록|은|는|이|가|을|를|에|도|와|과|의|로|만|랑|나|께|야|인|일|요)$/;
 function strip(w){for(var i=0;i<3;i++){if(noun[w]&&noun[w].some(function(k){return !/[va]/.test(words[k][1])}))return w;var s=w.replace(PT,"");if(s===w||!s)break;w=s;var t=w.replace(/들$/,"");if(t!==w&&noun[t])return t}return noun[w]?w:null}
 function ids(w){var out=[],seen={},add=function(i,q){if(!(i in seen)){seen[i]=1;out.push([i,q])}};
  (noun[w]||[]).forEach(function(i){add(i,0)});
  var n=nf(w),L,b,rest;
  for(L=Math.min(max,n.length);L>0;L--){b=base[n.slice(0,L)];if(!b)continue;rest=n.slice(L);
   b.forEach(function(x){var k=x[1],V=/[ᅡ-ᅵ]$/.test(n.slice(0,L));
    if(k==="s"&&(C.test(rest)||(V||/ᆯ$/.test(n.slice(0,L)))&&U0.test(rest)||U1.test(rest))||k==="u"&&rest&&(U0.test(rest)||/^는/.test(rest.normalize("NFC"))&&C.test(rest))||k==="t"&&(C.test(rest)||V&&U0.test(rest))&&rest||k==="y"&&(Y.test(rest)||JI.test(rest)))add(x[0],1)})}
  var s=strip(w);if(s&&s!==w)noun[s].forEach(function(i){if(!/[va]/.test(words[i][1])&&words[i][0]===s)add(i,.5)});
  return out}
 return {ready:function(l){load=load||gz("words").then(function(x){words=x;index()});load.catch(function(){load=null});return Promise.all([load,tr[l]||(tr[l]=gz(l).then(function(x){tr[l]=x}))]).then(function(){return true})},
  find:function(w,l){return ids(w).map(function(x){var i=x[0];return {w:words[i][0],lv:words[i][2],q:x[1],t:(tr[l]||[])[i]||""}}).sort(function(a,b){return a.lv-b.lv||a.q-b.q})}}
})();
(root.JE=root.JE||{}).meaning=MEAN;
})(this);
