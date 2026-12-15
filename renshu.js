/* 🎓 使い方の練習（曲げ共有だけ・2026-12-14 ユーザー：最初の画面で何をすればいいか分からないらしい・4枚の案内の代わりに本物の画面で1本作る練習・スキップもできる・終わったら描いて曲げをおすすめして、やるか選ぶ）
   本物のボタンを光らせて（`RS.spot`）、上か下の札（`RS.card`）に一言。その操作をしたら次へ（`ok` を0.25秒ごと）。
   練習は `CO` の5つ（base 曲げを作る・eg 描いて曲げ・save 保存・load 保存した曲げを開く・send 相手に送る）。❓ からは一覧 `menu`。
   2026-12-14 ユーザー（2回目）：札は半透明・「🙈 文字をしまう」でボタンだけ（`pbm_rs_min`）・描いて曲げも練習に入れる（まっさらから・描きかけ pbm_egaku_cur は消す）・消す前に「端末に保存しますか？」（`askSave`）・保存／開く／送るの練習。
   はじめの曲げは localStorage pbm1 を `RS.s0` に覚え、練習は まっすぐ1本から。前に曲げがあった時は、終わりに「元の曲げにもどす」。 */
(function(){
if(typeof APP==="undefined"||APP!=="bend")return;
const RS={on:0,c:"",spot2:null,i:0,s0:null,had:0,n:0,tm:0,spot:null,card:null,key:"",pS:null,min:0};
try{RS.min=localStorage.getItem("pbm_rs_min")==="1"?1:0}catch(e){}
const css=document.createElement("style");css.textContent=`
#rsSpot,#rsSpot2{position:fixed;z-index:10003;pointer-events:none;border-radius:14px;box-shadow:0 0 0 4px #facc15,0 0 0 9999px rgba(2,6,23,.42);transition:all .25s;animation:rsP 1.2s infinite}
@keyframes rsP{50%{box-shadow:0 0 0 9px #facc15aa,0 0 0 9999px rgba(2,6,23,.42)}}
#rsCard{position:fixed;left:10px;right:10px;z-index:10004;background:rgba(255,255,255,.8);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);color:#0f172a;border-radius:16px;padding:10px 12px;box-shadow:0 6px 24px #0006;border:2.5px solid #2563ebcc;max-width:520px;margin:0 auto;font-size:16px;line-height:1.55}
#rsCard .rh{display:flex;align-items:center;gap:6px;font-size:12.5px;color:#475569;font-weight:800;margin-bottom:2px}
#rsCard .rh span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#rsCard .rx,#rsCard .rm{border:0;background:#e2e8f0d0;border-radius:10px;height:34px;padding:0 9px;font-weight:800;font-size:12.5px;color:#334155;white-space:nowrap}
#rsCard b.rt{display:block;font-size:18.5px;line-height:1.4}
#rsCard .rb{display:flex;flex-direction:column;gap:8px;margin-top:10px}
#rsCard .rb button{min-height:48px;border-radius:12px;border:0;font-size:16px;font-weight:900;background:#e2e8f0;color:#0f172a}
#rsCard .rb button.p{background:#2563eb;color:#fff}
#rsCard .rb button.o{background:#f59e0b;color:#fff}
#rsCard .rw{background:#fef3c7d8;border-radius:10px;padding:8px 10px;font-size:13.5px;margin-top:8px;line-height:1.5}
#rsCard small{color:#475569;font-size:13.5px}
#rsCard.cp{padding:8px 12px;font-size:14px;line-height:1.45}#rsCard.cp b.rt{font-size:16px}#rsCard.cp .rh{margin-bottom:0}#rsCard.cp .rx,#rsCard.cp .rm{height:30px}#rsCard.cp .rb{flex-direction:row;margin-top:6px}#rsCard.cp .rb button{min-height:40px;flex:1;font-size:15px}
#rsCard.bub::before{content:"";position:absolute;top:-14px;left:calc(var(--ax,50%) - 12px);border:12px solid transparent;border-top:0;border-bottom:14px solid #2563eb}
#rsCard.mn{padding:6px 8px;background:rgba(255,255,255,.62)}#rsCard.mn .rtx{display:none}#rsCard.mn .rh{margin:0}#rsCard.mn .rx,#rsCard.mn .rm{height:30px}#rsCard.mn .rb{margin-top:6px;flex-direction:row;flex-wrap:wrap}#rsCard.mn .rb button{min-height:40px;flex:1 1 40%;font-size:14px}`;document.head.appendChild(css);
const $$=s=>document.querySelector(s),vis=e=>!!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden"),on=s=>{const e=$$(s);return!!(e&&e.classList.contains("on"))};
const sheetBtn=t=>[...document.querySelectorAll("body > div button")].find(b=>!b.closest("#rsCard")&&b.textContent.trim().startsWith(t)&&vis(b));
const hasBend=()=>{try{return LR().some(r=>r.a)}catch(e){return false}},nBend=()=>{try{return LR().filter(r=>r.a).length}catch(e){return 0}};
const P1=()=>{try{return localStorage.getItem("pbm1")}catch(e){return null}};
const WARN='<div class="rw">⚠️ 計算・3Dは<b>目安</b>です。曲げる前に<b>必ず寸法を確認</b>してください。</div>';
const dimOthers=b=>{b&&[...b.parentNode.children].forEach(x=>{if(x!==b){x.style.opacity=".3";x.style.pointerEvents="none"}})};
const EGB="⭐ おすすめ",sites=()=>{try{return loadSites()}catch(e){return[]}},newest=()=>Math.max(0,...sites().map(p=>p.savedAt||0));
/* 練習の名前と中身（手順：t 題・h 説明・el 光らせる所・ok 次へ進む時・b ボタン・go 始めた時・back もどる時・bto もどる先） */
const NM={q:"はじめての方へ",base:"使い方の練習",eg:"✏️ 描いて曲げの練習",save:"💾 保存の練習",load:"📂 開く練習",send:"📤 送る練習"};
const endB=nx=>()=>[...(nx?[nx]:[]),["ほかの練習を選ぶ","menu"],...(RS.had&&(RS.c==="base"||RS.c==="eg")?[["元の曲げにもどして終わる","back"]]:[]),["終わる","fin"]];
const CO={
/* 💡 はじめて開いた人：❓ を光らせて吹き出し（2026-12-15 ユーザー：操作方法と練習をしてからがおすすめ・大丈夫ならスキップで消す）。❓ を押して開いたら消す */
q:[{k:"q",t:"上の ❓ に、使い方があります",h:"<b>使い方の動画</b>と <b>🎓 使い方の練習</b>（本物の画面で1本作る・2分くらい）があります。<br>はじめての方は、<b>練習してから使うのがおすすめ</b>です。<br><small>大丈夫な方は「スキップ」で消せます。あとからでも ❓ からできます。</small>",el:()=>$$("#helpBtn"),mid:1,bub:1,b:[["✏️ 描いて曲げで練習（おすすめ）▶","go:eg","o"],["🔢 数字で入れる練習 ▶","go:base","p"],["大丈夫（スキップ）","skip"]]}],
base:[
 {k:"hi",t:"いっしょに1本作ってみましょう",h:"本物の画面で、曲げを作って曲げる寸法を見るまで練習します（2分くらい）。<br><small>光っている所を押すだけで進みます。上の「🙈 文字をしまう」で説明をしまえます。</small>"+WARN,b:[["はじめる ▶",1,"p"],["スキップ（あとで ❓ からできます）","skip"]]},
 {k:"sz",t:"① 配管のサイズ",h:"上の「ガス ○分」を押して、曲げる管のサイズにします。<br><small>このままでよければ「次へ」。</small>",el:()=>$$("#sz"),ok:()=>RS.sz!==$$("#sz").value,b:[["次へ ▶",1,"p"]]},
 {k:"add",t:"② 「➕ 曲げを追加」を押します",el:()=>$$("#add"),ok:()=>!!sheetBtn("曲げを1つ足す")},
 {k:"one",t:"③ 「曲げを1つ足す」を押します",h:"<small>（描いて曲げは、このあと練習します）</small>",el:()=>sheetBtn("曲げを1つ足す"),go:()=>dimOthers(sheetBtn("曲げを1つ足す")),ok:()=>on("#dirOv"),back:()=>!sheetBtn("曲げを1つ足す")&&!on("#dirOv")},
 {k:"dial",t:"④ 赤い丸を指で回して、向きを決めます",h:"<small>上・右・下・左は、進む向きを向いて見た向きです。</small>",top:1,cp:1,ok:()=>typeof DV!=="undefined"&&DV&&DV.t!==RS.t0,b:[["次へ ▶",1]],back:()=>!on("#dirOv")},
 {k:"len",t:"⑤ 長さを入れます",h:"①＝<b>曲げる所までの長さ</b>、②＝<b>曲げた後の長さ</b>。入れたら「次へ」。",top:1,cp:1,el:()=>$$("#dirOv .dirlens"),b:[["次へ ▶",1,"p"]],back:()=>!on("#dirOv")},
 {k:"ok",t:"⑥ 「✅ この向きにする」を押します",top:1,cp:1,el:()=>$$("#dirOk"),ok:()=>!on("#dirOv")&&hasBend()&&!DV,back:()=>!on("#dirOv")&&!DV&&!hasBend()},
 {k:"more",t:"曲げが1つできました！",h:()=>RS.n<2?"続けて曲げを足す時は、また「➕ 曲げを追加」です。<br>もう1つ足してみますか？":"上手です！次は曲げる寸法を見てみましょう。",go:()=>{RS.n++},b:()=>RS.n<2?[["もう1つ足してみる","again","p"],["次へ（曲げる寸法を見る）▶",1]]:[["次へ ▶",1,"p"]]},
 {k:"gd",t:"⑦ 「曲げ手順」を押します",h:"<small>ベンダーで曲げる順番に、印を付ける寸法が出ます。</small>",el:()=>$$("#open3"),ok:()=>on("#gdOv")},
 {k:"gd2",t:"曲げる寸法が出ました",h:"印を付ける<b>寸法・バック・角度</b>が1つずつ出ます。見終わったら下の「✅ 終わり」。",top:1,mid:1,cp:1,ok:()=>!on("#gdOv"),b:[["見た（次へ ▶）","gdx","p"]]},
 {k:"save",t:"⑧ 保存と送る",h:"💾 で<b>名前を付けて保存</b>、📤 で<b>LINEなどで仲間に送れます</b>。<br><small>やり方は、あとで「保存の練習」「送る練習」でできます。</small>",el:()=>$$("#cloudBtn"),el2:()=>$$("#quickShare"),mid:1,b:[["次へ ▶",1,"p"]]},
 {k:"end",t:"🎉 1本できました！",h:"次は <b style=\"color:#b45309\">⭐ おすすめの作り方：✏️ 描いて曲げ</b>。<br>方眼に<b>指で形をなぞる</b>と向きが決まり、長さを入れるだけで曲げができます。いちばん速い作り方です。"+WARN,b:endB(["⭐ 次は描いて曲げの練習 ▶","go:eg","o"])}
],
eg:[
 {k:"ea",t:"① 「➕ 曲げを追加」を押します",h:"<small>描いて曲げも、ここから始めます。</small>",el:()=>$$("#add"),ok:()=>!!sheetBtn(EGB)||on("#egOv")},
 {k:"eb",t:"② 「⭐ おすすめ：✏️ 描いて曲げ」を押します",el:()=>sheetBtn(EGB),go:()=>dimOthers(sheetBtn(EGB)),ok:()=>on("#egOv"),back:()=>!sheetBtn(EGB)&&!on("#egOv"),bto:"ea"},
 {k:"e1",t:"③ うすい見本の線を、指でなぞって描きます",h:"<small>緑の●に指を置いて、動く光を追いかけるようになぞります。形は見本どおりでなくても大丈夫。まちがえた時は「↩ 戻す」。</small>",bot:1,cp:1,el:()=>$$("#egCv"),go:ghostOn,ok:()=>window.EG&&EG.segs.length>=GH.length&&!EG.cur,b:[["描けた（次へ ▶）","e1x","p"]],back:()=>!on("#egOv"),bto:"ea"},
 {k:"e3",t:"④ 下の欄に、線ごとの長さを入れます",h:"欄を押すと、その線が<b>青く光ります</b>（入れている間も図が見えます）。<br>キーボードの上の <b>＋ − × ÷</b> で計算もできます（例：<b>600+250</b>）。<br><b>「残り」</b>＝定尺（1本の配管の長さ）から、前の線までの長さを引いた<b>残りの長さ</b>を入れます。最後の線を残りの配管ぜんぶにする時に使います。",kb:1,el:()=>$$("#egList"),b:[["入れた（次へ ▶）","e3","p"]],back:()=>!on("#egOv"),bto:"ea"},
 {k:"e4",t:"⑤ 「✅ この形で曲げを作る」を押します",top:1,cp:1,el:()=>$$("#egGo"),ok:()=>!on("#egOv")&&hasBend(),back:()=>!on("#egOv")&&!hasBend(),bto:"ea"},
 {k:"eend",t:"🎉 描いて曲げで曲げができました！",h:"3Dで形を確かめて、「曲げ手順」で曲げる寸法を見ます。<br><small>よく使う形は、描いて曲げの「📚 形から選ぶ」からも選べます。</small>"+WARN,b:endB(["💾 次は保存の練習 ▶","go:save","p"])}
],
save:[
 {k:"sa",t:"① 上の「💾」を押します",h:"<small>今の曲げを、この端末に名前を付けて残せます。</small>",el:()=>$$("#cloudBtn"),ok:()=>on("#cloudOv")},
 {k:"sb",t:"② 名前を入れます",h:"現場の名前など（例：A様邸 室外機）。入れたら「次へ」。",el:()=>$$("#planTitle"),b:[["次へ ▶",1,"p"]],back:()=>!on("#cloudOv"),bto:"sa"},
 {k:"sc",t:"③ 「💾 保存」を押します",el:()=>$$("#savePlan"),go:()=>{RS.sv=newest()},ok:()=>newest()>RS.sv,back:()=>!on("#cloudOv"),bto:"sa"},
 {k:"sd",t:"保存できました！",h:"下の一覧に出ます。開く時は、ここから押します。<br><small>この端末の中だけに残ります。大事な曲げは 📤 で送っておくと安心です。</small>",el:()=>$$("#planList .pcard"),b:[["次へ ▶",1,"p"]]},
 {k:"send",t:"🎉 保存の練習はおしまい",h:"<small>保存した曲げは、上の 💾 からいつでも開けます。</small>",go:()=>{try{closeCloud()}catch(e){}},b:endB(["📂 次は開く練習 ▶","go:load","p"])}
],
load:[
 {k:"la",t:"① 上の「💾」を押します",h:"<small>保存した曲げの一覧が出ます。</small>",el:()=>$$("#cloudBtn"),ok:()=>on("#cloudOv")},
 {k:"lb",t:"② 開きたい曲げを押します",h:"<small>名前・保存した日・形の小さな絵で探せます。</small>",el:()=>$$("#planList .pmain"),go:()=>{RS.p0=P1()},ok:()=>!on("#cloudOv")&&P1()!==RS.p0,back:()=>!on("#cloudOv")&&P1()===RS.p0,bto:"la"},
 {k:"lend",t:"🎉 開けました！",h:"3Dと曲げの一覧が、保存した曲げに変わりました。<br><small>送ってもらったリンクは、押すだけで開きます。</small>",b:endB(["📤 次は送る練習 ▶","go:send","p"])}
],
send:[
 {k:"na",t:"① 「📤」を押します",h:"<small>今の曲げを、LINEなどで仲間に送れます。</small>",el:()=>$$("#quickShare"),ok:()=>on("#shareOv")},
 {k:"nb",t:"② 「📤 LINEなどで送る」を押します",el:()=>$$("#shSend"),ok:()=>!!$$("#snName"),back:()=>!on("#shareOv")&&!$$("#snName"),bto:"na"},
 {k:"nc",t:"③ 名前を確かめて「📤 この名前で送る」",h:"次に出る画面で LINE などを選んで、送る相手を選びます。<br><small>練習なので、送らない時は「送らずに次へ」。</small>",top:1,cp:1,el:()=>sheetBtn("📤 この名前で送る"),ok:()=>!$$("#snName"),b:[["送らずに次へ ▶","nskip"]]},
 {k:"nd",t:"相手の開き方",h:"相手は<b>リンクを押すだけ</b>で、同じ曲げが開きます。<br>文章でもらった時は「📥 貼り付けて読込」に貼ると開きます。",el:()=>on("#shareOv")?$$("#shPaste"):null,b:[["次へ ▶",1,"p"]]},
 {k:"nend",t:"🎉 送る練習はおしまい",go:()=>{try{closeShare()}catch(e){}},b:endB()}
]};
/* ✏️ 見本の線（残像のように光が動く・2026-12-15 ユーザー：例えばの配管を残像風に映してなぞる・形は適当でいい）：右奥4ます → 上3ます → 右奥3ます（描いて曲げの方眼と同じ向き・1ますは EG.cell）。緑の●の近くから描き始めたら、線の始まりを●に合わせる */
const GH=[[5,4],[2,3],[5,3]];let GHC=null,GHR=0;
function ghostPts(){const cv=$$("#egCv");if(!cv)return null;const W=cv.clientWidth,H=cv.clientHeight,c=(window.EG&&EG.cell)||34,C=Math.cos(Math.PI/6),D=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],sv=k=>{const d=D[k];return[(d[0]-d[2])*C,(d[0]+d[2])*.5-d[1]]};
 let p=[0,0];const P=[p];GH.forEach(([k,n])=>{const v=sv(k);p=[p[0]+v[0]*n*c,p[1]+v[1]*n*c];P.push(p)});const xs=P.map(q=>q[0]),ys=P.map(q=>q[1]),ox=(W-Math.max(...xs)-Math.min(...xs))/2,oy=(H-Math.max(...ys)-Math.min(...ys))/2-16;return P.map(q=>[q[0]+ox,q[1]+oy])}
function ghostOn(){ghostOff();const cv=$$("#egCv");if(!cv)return;GHC=document.createElement("canvas");GHC.id="rsGhost";GHC.style.cssText="position:fixed;z-index:70;pointer-events:none";document.body.appendChild(GHC);
 if(!cv._rsg){cv._rsg=1;const sn=()=>{try{if(!RS.on||ST[RS.i].k!=="e1"||!window.EG||EG.segs.length||!EG.cur||!EG.O)return;const g=ghostPts()[0];if(Math.hypot(EG.O[0]-g[0],EG.O[1]-g[1])<48)EG.O=[g[0],g[1]]}catch(e){}};cv.addEventListener("touchstart",sn,{passive:true});cv.addEventListener("mousedown",sn)}
 const t0=performance.now(),fr=now=>{if(!GHC)return;GHR=requestAnimationFrame(fr);const r=cv.getBoundingClientRect(),d=devicePixelRatio||1;if(!r.width){GHC.style.display="none";return}GHC.style.display="";
  if(GHC.width!==Math.round(r.width*d)||GHC.height!==Math.round(r.height*d)){GHC.width=Math.round(r.width*d);GHC.height=Math.round(r.height*d)}GHC.style.left=r.left+"px";GHC.style.top=r.top+"px";GHC.style.width=r.width+"px";GHC.style.height=r.height+"px";
  const x=GHC.getContext("2d"),P=ghostPts(),dr=window.EG&&(EG.segs.length||EG.cur);x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,r.width,r.height);if(!P)return;
  const seg=[],Ls=P.slice(1).map((q,i)=>{const l=Math.hypot(q[0]-P[i][0],q[1]-P[i][1]);seg.push(l);return l}),TL=Ls.reduce((a,b)=>a+b,0),at=u=>{u=Math.max(0,Math.min(TL,u));for(let i=0;i<seg.length;i++){if(u<=seg[i]||i===seg.length-1){const f=seg[i]?u/seg[i]:0;return[P[i][0]+(P[i+1][0]-P[i][0])*f,P[i][1]+(P[i+1][1]-P[i][1])*f]}u-=seg[i]}};
  x.lineCap=x.lineJoin="round";x.strokeStyle=dr?"rgba(245,158,11,.22)":"rgba(245,158,11,.4)";x.lineWidth=14;x.setLineDash([]);x.beginPath();P.forEach((q,i)=>i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]));x.stroke();
  if(!dr){const T=(now-t0)%2800,h=Math.min(1,T/2000)*TL;for(let k=0;k<14;k++){const a=at(h-k*TL*0.025);x.fillStyle=`rgba(234,88,12,${(0.55*(1-k/14)).toFixed(3)})`;x.beginPath();x.arc(a[0],a[1],11-k*0.45,0,7);x.fill()}
   const a=at(h);x.fillStyle="#fff";x.strokeStyle="#ea580c";x.lineWidth=3;x.beginPath();x.arc(a[0],a[1],8,0,7);x.fill();x.stroke()}
  x.fillStyle="#16a34a";x.beginPath();x.arc(P[0][0],P[0][1],10,0,7);x.fill();x.font="800 13px sans-serif";x.fillStyle="#15803d";x.fillText("ここから",P[0][0]-30,P[0][1]+28);
  const E=P[P.length-1];x.font="800 12px sans-serif";x.fillStyle="#b45309";x.fillText("見本",E[0]-14,E[1]-16)};GHR=requestAnimationFrame(fr)}
function ghostOff(){if(GHR)cancelAnimationFrame(GHR);GHR=0;if(GHC)GHC.remove();GHC=null}
let ST=CO.base;
function place(){if(!RS.on)return;const s=ST[RS.i];if(s.kb&&$$("#egList input:focus")){RS.spot.style.display=RS.spot2.style.display=RS.card.style.display="none";return}RS.card.style.display="";   // 長さを入れている間は札と暗くするのをしまう（図とキーボードの上の計算が見えるように）
 const e=s.el&&s.el(),e2=s.el2&&s.el2(),sp=RS.spot,cd=RS.card,T0="calc(env(safe-area-inset-top,0px) + 10px)",B0="calc(env(safe-area-inset-bottom,0px) + 10px)";
 sp.style.animation="";sp.style.boxShadow="";
 const box=(d,x)=>{const r=x.getBoundingClientRect();d.style.display="block";d.style.left=(r.left-6)+"px";d.style.top=(r.top-6)+"px";d.style.width=(r.width+12)+"px";d.style.height=(r.height+12)+"px";return r};
 RS.spot2.style.display="none";
 if(e&&vis(e)){const r=box(sp,e);if(e2&&vis(e2)){box(RS.spot2,e2);RS.spot2.style.animation="none";sp.style.boxShadow=RS.spot2.style.boxShadow="0 0 0 4px #facc15";sp.style.animation="none"}   // 2つの時は暗くしないで両方に枠
  const up=s.top||(r.top+r.bottom)/2>innerHeight/2;cd.style.top=s.mid?"calc(env(safe-area-inset-top,0px) + 76px)":up?T0:"";cd.style.bottom=up||s.mid?"":B0;cd.classList.toggle("bub",!!s.bub);if(s.bub){const c=cd.getBoundingClientRect();cd.style.setProperty("--ax",Math.max(20,Math.min(c.width-20,(r.left+r.right)/2-c.left))+"px")}return}
 if(s.top||s.el||s.bot){sp.style.display="none";cd.style.top=s.mid?"calc(env(safe-area-inset-top,0px) + 62px)":s.top?T0:"";cd.style.bottom=s.top?"":B0;return}
 sp.style.display="block";sp.style.left="50%";sp.style.top="50%";sp.style.width="0";sp.style.height="0";sp.style.animation="none";sp.style.boxShadow="0 0 0 9999px rgba(2,6,23,.42)";cd.style.top="16vh";cd.style.bottom=""}
function draw(){const s=ST[RS.i],v=x=>typeof x==="function"?x():x,ed=/end$/.test(s.k);
 RS.card.classList.toggle("cp",!!s.cp);RS.card.classList.toggle("mn",!!RS.min);
 RS.card.innerHTML=`<div class="rh"><span>🎓 ${NM[RS.c]}</span><button class="rm">${RS.min?"👁 文字を出す":"🙈 文字をしまう"}</button>${s.k!=="hi"&&s.k!=="q"&&!ed?'<button class="rx">やめる ✕</button>':""}</div><div class="rtx"><b class="rt">${v(s.t)}</b>${s.h?`<div style="margin-top:4px">${v(s.h)}</div>`:""}</div>${s.b?`<div class="rb">${v(s.b).map(([t,a,c])=>`<button data-a="${a}" class="${c||""}">${t}</button>`).join("")}</div>`:""}`;
 const x=RS.card.querySelector(".rx");if(x)x.onclick=()=>end("skip");
 RS.card.querySelector(".rm").onclick=()=>{RS.min=RS.min?0:1;try{localStorage.setItem("pbm_rs_min",RS.min?"1":"0")}catch(e){}draw()};
 RS.card.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>act(b.dataset.a));
 place()}
const fa=k=>{try{window.__KOE&&__KOE.fAdd(k)}catch(e){}};   // 練習の回数（曲げ管理アプリで見る・2026-12-15 ユーザー）
function goI(i){RS.i=i;const s=ST[i];if(/end$/.test(s.k))fa("rd_"+RS.c);if(s.k!=="e1")ghostOff();RS.key=s.k;RS.bk=0;if(s.k==="sz")RS.sz=$$("#sz").value;if(s.k==="add")RS.nb=nBend();if(s.k==="dial")RS.t0=typeof DV!=="undefined"&&DV?DV.t:null;if(s.go)try{s.go()}catch(e){}draw()}
const idx=k=>ST.findIndex(s=>s.k===k);
function act(a){if(a==="1")return goI(RS.i+1);if(a==="gdx"){try{closeGuide()}catch(e){}return goI(RS.i+1)}if(a==="skip")return end("skip");if(a==="again")return goI(idx("add"));
 if(a==="e1x"){if(!(EG.segs.length>=2)){try{toast("線を2本以上（曲がる所が1つ以上）描いてください")}catch(e){}return}return goI(RS.i+1)}
 if(a==="e3"){const m=EG.segs.findIndex(s=>!(s.l>0));if(m>=0){try{toast((m+1)+"本目の長さを入れてください")}catch(e){}const ip=$$(`#egList input[data-i="${m}"]`);if(ip)ip.focus();return}return goI(RS.i+1)}
 if(a==="nskip"){const b=sheetBtn("やめる");if(b)b.click();return}
 if(a.startsWith("go:")){const c=a.slice(3);if(RS.c==="q")fa("rq_"+c);stop();setTimeout(()=>start(c,{pr:1}),250);return}
 if(a==="menu"){stop();setTimeout(menu,150);return}
 if(a==="back"||a==="clr"){end("fin");try{if(RS.s0==null)localStorage.removeItem("pbm1");else localStorage.setItem("pbm1",RS.s0)}catch(e){}location.reload();return}
 end("fin")}
function tick(){if(!RS.on)return;const s=ST[RS.i];if(RS.c==="q"&&$$("#hvBox")){fa("rq_h");stop();return}   // ❓ を開いたら吹き出しを消す

 if(RS.c==="base"&&["one","dial","len","ok"].includes(s.k)&&!on("#dirOv")&&(typeof DV==="undefined"||!DV)&&nBend()>RS.nb){goI(idx("more"));return}   // 先に ✅ を押した時も次へ
 if(s.k==="dial"&&RS.t0==null&&typeof DV!=="undefined"&&DV)RS.t0=DV.t;
 if(s.k==="dial"&&(typeof DV==="undefined"||!DV||!on("#dirOv"))&&!s.back()){place();return}   // 寄っていく間は待つ
 try{if(s.ok&&s.ok()){goI(RS.i+1);return}}catch(e){}
 try{if(s.back&&s.back()){RS.bk=(RS.bk||0)+1;if(RS.bk>6){RS.bk=0;goI(Math.max(0,idx(s.bto||"add")));return}}else RS.bk=0}catch(e){}
 place()}
/* まっすぐ1本にもどす（描いて曲げは描きかけも消して、まっさらから・2026-12-14 ユーザー：途中からになっていて使いにくい） */
function reset(eg){if(hasBend()||LR().length>1){const r=LR();r.splice(0,r.length,{l:1000,a:0,t:0,o:false});try{delete st.cut}catch(e){}sel=0;save();render();if(typeof upd==="function")upd();if(T){build3D();fitT(true)}}
 if(eg){try{localStorage.removeItem("pbm_egaku_cur")}catch(e){}if(window.EG){EG.segs=[];EG.undo=[];EG.O=null;EG.lock=null}}}
/* 💾 消す前に端末に保存（保存の画面と同じ形で pbm_sites に足す） */
function saveNow(t){try{const a=loadSites();if(a.some(p=>p.title===t))t+=" "+new Date().toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"});const now=Date.now();
 a.unshift({id:String(now),title:t,dateLabel:new Date().toLocaleDateString("ja-JP",{month:"numeric",day:"numeric",weekday:"short"}),savedAt:now,s:st.s,rows:st.cut&&Array.isArray(st.cut.f)?st.cut.f:st.rows,data:JSON.stringify(st)});storeSites(a);toast("💾 「"+t+"」を保存しました（上の 💾 から開けます）");return 1}catch(e){try{toast("保存できませんでした")}catch(x){}return 0}}
const dfName=()=>(st.info&&st.info.site)||("練習の前の曲げ "+new Date().toLocaleDateString("ja-JP",{month:"numeric",day:"numeric"}));
function askSave(msg,go,o){const ov=sheetMsg(`<b style="font-size:17px">💾 ${o&&o.t||"消す前に、端末に保存しますか？"}</b><div style="margin-top:6px">${msg}</div><div style="margin-top:8px;font-size:13px;color:#475569">保存する名前</div><input id="rsNm" maxlength="40" style="width:100%;box-sizing:border-box;height:46px;font-size:16px;border:2px solid #94a3b8;border-radius:10px;padding:0 10px">`,
 [["💾 保存してから始める",()=>{saveNow((ov.querySelector("#rsNm").value||"").trim().slice(0,40)||dfName());go()},"#2563eb","#fff"],["保存しないで始める",go],["やめる"]]);ov.querySelector("#rsNm").value=dfName();return ov}
function start(c,o){o=o||{};if(RS.on||!CO[c])return;if(c==="base"&&typeof EZ!=="undefined"&&EZ){try{openTut()}catch(e){}return}
 if(c==="eg"&&!window.egOpen)return;
 if(c==="load"&&!sites().length){sheetMsg('<b style="font-size:17px">📂 まだ保存した曲げがありません</b><div style="margin-top:6px">先に「保存の練習」で1つ保存してみましょう。</div>',[["💾 保存の練習をする ▶",()=>start("save"),"#2563eb","#fff"],["やめる"]]);return}
 const go=()=>begin(c,o),mine=hasBend()&&P1()!==RS.pS;   // 練習で作った曲げ（RS.pS）はそのまま消す
 if(!o.pr&&!o.asked&&mine&&(c==="base"||c==="eg")){askSave("練習は、まっすぐ1本から始めます。今の曲げは消えます"+(c==="base"?"（終わりに「元の曲げにもどす」もできます）":"")+"。",go);return}
 if(!o.pr&&!o.asked&&mine&&c==="load"){askSave("保存した曲げを開くと、今の曲げは置きかわります。",go,{t:"開く前に、今の曲げを保存しますか？"});return}
 go()}
function begin(c,o){RS.c=c;ST=CO[c];
 if(!o.pr){RS.s0=P1();RS.had=hasBend()&&P1()!==RS.pS?1:0}
 RS.n=0;if(c==="base")reset(0);if(c==="eg")reset(1);
 RS.on=1;RS.spot=document.createElement("div");RS.spot.id="rsSpot";RS.spot2=document.createElement("div");RS.spot2.id="rsSpot2";RS.card=document.createElement("div");RS.card.id="rsCard";document.body.append(RS.spot,RS.spot2,RS.card);
 fa("rs_"+c);goI(0);RS.tm=setInterval(tick,250);addEventListener("resize",place);addEventListener("scroll",place,true)}
function stop(){if(!RS.on)return;RS.on=0;ghostOff();clearInterval(RS.tm);removeEventListener("resize",place);removeEventListener("scroll",place,true);RS.spot.remove();RS.spot2.remove();RS.card.remove();
 document.querySelectorAll("body > div button").forEach(b=>{if(b.style.pointerEvents==="none"){b.style.opacity="";b.style.pointerEvents=""}});
 if(RS.c==="base"||RS.c==="eg")RS.pS=P1();
 try{localStorage.setItem("pbm_tut","1")}catch(e){}}
function end(how){if(!RS.on)return;const c=RS.c;if(how==="skip"){if(c==="q")fa("rq_k");else{fa("rk_"+c);fa("rx_"+c+"_"+ST[RS.i].k)}}stop();
 if(how==="skip"&&(c==="base"||c==="eg")&&RS.had&&RS.s0!=null){try{localStorage.setItem("pbm1",RS.s0)}catch(e){}location.reload();return}
 try{toast("❓ からいつでも練習できます")}catch(e){}}
/* ❓ から：練習の一覧 */
function menu(){sheetMsg('<b style="font-size:17px">🎓 使い方の練習</b><div style="margin-top:4px">本物の画面で、光っている所を押しながら練習します。</div>',[
 ["① 曲げを作る（はじめての人）",()=>start("base"),"#2563eb","#fff"],...(window.egOpen?[["② ⭐ 描いて曲げ（指でなぞる）",()=>start("eg"),"#f59e0b","#fff"]]:[]),
 ["③ 💾 保存のしかた",()=>start("save")],["④ 📂 保存した曲げを開く",()=>start("load")],["⑤ 📤 相手に送る",()=>start("send")],["やめる"]])}
/* 届いた曲げがある時（初めての人がリンクから開いた）は、先に聞く */
window.rsStart=function(a){if(typeof a==="string")return start(a);if(!a)return menu();
 if(hasBend()||/[?&](s|egs|from|z3)=/.test(location.search)||location.hash){try{const ov=askSave("本物の画面で1本作ってみます（2分くらい）。練習はまっすぐ1本から始めて、終わったら今の曲げにもどせます。",()=>start("base",{asked:1}),{t:"🎓 使い方の練習をしますか？"});
  const bs=ov.querySelectorAll(".smb button");bs[0].textContent="💾 今の曲げを保存して練習する";bs[1].textContent="保存しないで練習する";bs[2].textContent="あとで（❓ からできます）";bs[2].onclick=()=>{ov.remove();try{localStorage.setItem("pbm_tut","1")}catch(e){}}}catch(e){}return}
 start("q")};
window.rsMenu=menu;
/* ❓ の画面のいちばん上に「🎓 使い方の練習」 */
const hb=document.getElementById("helpBtn");
if(hb&&hb.onclick){const o=hb.onclick;hb.onclick=function(){const r=o.apply(this,arguments);try{const ov=[...document.querySelectorAll("body > *")].reverse().find(x=>x.querySelector&&x.querySelector("#hvBox"));const a=ov&&ov.querySelector("#askRes");
 if(a&&!ov.querySelector(".rsBtn")){const b=document.createElement("button");b.className="rsBtn";b.innerHTML="🎓 使い方の練習（作る・描いて曲げ・保存・開く・送る）";b.style.cssText="width:100%;min-height:50px;margin:8px 0 2px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-size:15px;font-weight:900";b.onclick=()=>{ov.remove();menu()};a.parentNode.before(b)}}catch(e){}return r}}
try{[["save","💾 保存のしかたの練習",["保存","ほぞん","残す","のこす"],"上の 💾 で名前を付けて端末に保存するまでを、本物の画面で練習します。"],["load","📂 保存した曲げを開く練習",["開く","ひらく","読み込","よみこ","呼び出","前の曲げ"],"上の 💾 の一覧から、保存した曲げを開くまでを練習します。"],["send","📤 相手に送る練習",["送る","おくる","LINE","ライン","共有","きょうゆう"],"📤 から LINE などで仲間に送るまでを練習します。"],["eg","✏️ 描いて曲げの練習",["描いて","かいて","なぞる","描く"],"方眼に指でなぞって形を描き、長さを入れて曲げを作るまでを練習します。"]].forEach(([c,t,k,d])=>ASK.unshift({t,k,d,go:()=>start(c)}));
 ASK.unshift({t:"🎓 使い方の練習（作る・描いて曲げ・保存・開く・送る）",k:["練習","れんしゅう","チュートリアル","ちゅーとりある","はじめて","初めて","最初","さいしょ","わからない","分からない","使い方","つかいかた"],d:"本物の画面で、光っている所を押しながら練習します。曲げを作る・描いて曲げ・保存・開く・送るの5つ。",go:()=>menu()})}catch(e){}
if(window.rsAuto){window.rsAuto=0;setTimeout(()=>rsStart(1),300)}
})();
