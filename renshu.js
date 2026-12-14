/* 🎓 使い方の練習（曲げ共有だけ・2026-12-14 ユーザー：最初の画面で何をすればいいか分からないらしい・4枚の案内の代わりに本物の画面で1本作る練習・スキップもできる・終わったら描いて曲げをおすすめして、やるか選ぶ）
   本物のボタンを光らせて（`RS.spot`）、上か下の札（`RS.card`）に一言。その操作をしたら次へ（`RS.chk` を0.25秒ごと）。
   はじめの曲げは localStorage pbm1 を `RS.s0` に覚え、練習は まっすぐ1本から。前に曲げがあった時（届いた曲げ・❓ からもう一度）は、終わりに「元の曲げにもどす」。 */
(function(){
if(typeof APP==="undefined"||APP!=="bend")return;
const RS={on:0,spot2:null,i:0,s0:null,had:0,n:0,tm:0,spot:null,card:null,key:""};
const css=document.createElement("style");css.textContent=`
#rsSpot,#rsSpot2{position:fixed;z-index:10003;pointer-events:none;border-radius:14px;box-shadow:0 0 0 4px #facc15,0 0 0 9999px rgba(2,6,23,.55);transition:all .25s;animation:rsP 1.2s infinite}
@keyframes rsP{50%{box-shadow:0 0 0 9px #facc15aa,0 0 0 9999px rgba(2,6,23,.55)}}
#rsCard{position:fixed;left:10px;right:10px;z-index:10004;background:#fff;color:#0f172a;border-radius:16px;padding:12px 14px;box-shadow:0 8px 30px #0008;border:3px solid #2563eb;max-width:520px;margin:0 auto;font-size:16px;line-height:1.55}
#rsCard .rh{display:flex;align-items:center;gap:6px;font-size:12.5px;color:#64748b;font-weight:800;margin-bottom:2px}
#rsCard .rh span{flex:1}
#rsCard .rx{border:0;background:#e2e8f0;border-radius:10px;height:34px;padding:0 10px;font-weight:800;font-size:13px;color:#334155}
#rsCard b.rt{display:block;font-size:18.5px;line-height:1.4}
#rsCard .rb{display:flex;flex-direction:column;gap:8px;margin-top:10px}
#rsCard .rb button{min-height:50px;border-radius:12px;border:0;font-size:16px;font-weight:900;background:#e2e8f0;color:#0f172a}
#rsCard .rb button.p{background:#2563eb;color:#fff}
#rsCard .rb button.o{background:#f59e0b;color:#fff}
#rsCard .rw{background:#fef3c7;border-radius:10px;padding:8px 10px;font-size:13.5px;margin-top:8px;line-height:1.5}
#rsCard small{color:#475569;font-size:13.5px}
#rsCard.cp{padding:8px 12px;font-size:14px;line-height:1.45}#rsCard.cp b.rt{font-size:16px}#rsCard.cp .rh{margin-bottom:0}#rsCard.cp .rx{height:30px}#rsCard.cp .rb{flex-direction:row;margin-top:6px}#rsCard.cp .rb button{min-height:40px;flex:1;font-size:15px}`;document.head.appendChild(css);
const $$=s=>document.querySelector(s),vis=e=>!!(e&&e.getClientRects().length&&getComputedStyle(e).visibility!=="hidden");
const sheetBtn=t=>[...document.querySelectorAll("body > div button")].find(b=>b.textContent.trim().startsWith(t)&&vis(b));
const hasBend=()=>{try{return LR().some(r=>r.a)}catch(e){return false}},nBend=()=>{try{return LR().filter(r=>r.a).length}catch(e){return 0}};
const WARN='<div class="rw">⚠️ 計算・3Dは<b>目安</b>です。曲げる前に<b>必ず寸法を確認</b>してください。</div>';
/* 手順：t 題・h 説明・el 光らせる所・ok 次へ進む時・b ボタン・go 始めた時 */
const ST=[
 {k:"hi",t:"いっしょに1本作ってみましょう",h:"本物の画面で、曲げを作って曲げる寸法を見るまで練習します（2分くらい）。<br><small>光っている所を押すだけで進みます。</small>"+WARN,b:[["はじめる ▶",1,"p"],["スキップ（あとで ❓ からできます）","skip"]]},
 {k:"sz",t:"① 配管のサイズ",h:"上の「ガス ○分」を押して、曲げる管のサイズにします。<br><small>このままでよければ「次へ」。</small>",el:()=>$$("#sz"),ok:()=>RS.sz!==$$("#sz").value,b:[["次へ ▶",1,"p"]]},
 {k:"add",t:"② 「➕ 曲げを追加」を押します",el:()=>$$("#add"),ok:()=>!!sheetBtn("曲げを1つ足す")},
 {k:"one",t:"③ 「曲げを1つ足す」を押します",h:"<small>（ほかの作り方は、練習のあとで紹介します）</small>",el:()=>sheetBtn("曲げを1つ足す"),go:()=>{const b=sheetBtn("曲げを1つ足す");b&&[...b.parentNode.children].forEach(x=>{if(x!==b){x.style.opacity=".3";x.style.pointerEvents="none"}})},ok:()=>$$("#dirOv").classList.contains("on"),back:()=>!sheetBtn("曲げを1つ足す")&&!$$("#dirOv").classList.contains("on")},
 {k:"dial",t:"④ 赤い丸を指で回して、向きを決めます",h:"<small>上・右・下・左は、進む向きを向いて見た向きです。</small>",top:1,cp:1,ok:()=>typeof DV!=="undefined"&&DV&&DV.t!==RS.t0,b:[["次へ ▶",1]],back:()=>!$$("#dirOv").classList.contains("on")},
 {k:"len",t:"⑤ 長さを入れます",h:"①＝<b>曲げる所までの長さ</b>、②＝<b>曲げた後の長さ</b>。入れたら「次へ」。",top:1,cp:1,el:()=>$$("#dirOv .dirlens"),b:[["次へ ▶",1,"p"]],back:()=>!$$("#dirOv").classList.contains("on")},
 {k:"ok",t:"⑥ 「✅ この向きにする」を押します",top:1,cp:1,el:()=>$$("#dirOk"),ok:()=>!$$("#dirOv").classList.contains("on")&&hasBend()&&!DV,back:()=>!$$("#dirOv").classList.contains("on")&&!DV&&!hasBend()},
 {k:"more",t:"曲げが1つできました！",h:()=>RS.n<2?"続けて曲げを足す時は、また「➕ 曲げを追加」です。<br>もう1つ足してみますか？":"上手です！次は曲げる寸法を見てみましょう。",go:()=>{RS.n++},b:()=>RS.n<2?[["もう1つ足してみる","again","p"],["次へ（曲げる寸法を見る）▶",1]]:[["次へ ▶",1,"p"]]},
 {k:"gd",t:"⑦ 「曲げ手順」を押します",h:"<small>ベンダーで曲げる順番に、印を付ける寸法が出ます。</small>",el:()=>$$("#open3"),ok:()=>$$("#gdOv").classList.contains("on")},
 {k:"gd2",t:"曲げる寸法が出ました",h:"印を付ける<b>寸法・バック・角度</b>が1つずつ出ます。見終わったら下の「✅ 終わり」。",top:1,mid:1,cp:1,ok:()=>!$$("#gdOv").classList.contains("on"),b:[["見た（次へ ▶）","gdx","p"]]},
 {k:"save",t:"⑧ 保存と送る",h:"💾 で<b>現場の名前を付けて保存</b>、📤 で<b>LINEなどで仲間に送れます</b>。<br><small>相手はリンクを押すと同じ曲げが開きます。</small>",el:()=>$$("#cloudBtn"),el2:()=>$$("#quickShare"),mid:1,b:[["次へ ▶",1,"p"]]},
 {k:"end",t:"🎉 練習はおしまいです！",h:()=>"<b style=\"color:#b45309\">⭐ おすすめの作り方：✏️ 描いて曲げ</b><br>方眼に<b>指で形をなぞる</b>と向きが決まり、長さを入れるだけで曲げができます。いちばん速い作り方です。<br>やってみますか？"+WARN,b:()=>[["⭐ 描いて曲げをやってみる","eg","o"],...(RS.had?[["元の曲げにもどして終わる","back","p"],["練習の曲げを残して終わる","fin"]]:[["練習の曲げを消して終わる","clr","p"],["練習の曲げを残して終わる","fin"]])]}
];
function place(){if(!RS.on)return;const s=ST[RS.i],e=s.el&&s.el(),e2=s.el2&&s.el2(),sp=RS.spot,cd=RS.card,T0="calc(env(safe-area-inset-top,0px) + 10px)",B0="calc(env(safe-area-inset-bottom,0px) + 10px)";
 sp.style.animation="";sp.style.boxShadow="";
 const box=(d,x)=>{const r=x.getBoundingClientRect();d.style.display="block";d.style.left=(r.left-6)+"px";d.style.top=(r.top-6)+"px";d.style.width=(r.width+12)+"px";d.style.height=(r.height+12)+"px";return r};
 RS.spot2.style.display="none";
 if(e&&vis(e)){const r=box(sp,e);if(e2&&vis(e2)){box(RS.spot2,e2);RS.spot2.style.animation="none";sp.style.boxShadow=RS.spot2.style.boxShadow="0 0 0 4px #facc15";sp.style.animation="none"}   // 2つの時は暗くしないで両方に枠
  const up=s.top||(r.top+r.bottom)/2>innerHeight/2;cd.style.top=s.mid?"calc(env(safe-area-inset-top,0px) + 76px)":up?T0:"";cd.style.bottom=up||s.mid?"":B0;return}
 if(s.top||s.el){sp.style.display="none";cd.style.top=s.mid?"calc(env(safe-area-inset-top,0px) + 62px)":s.top?T0:"";cd.style.bottom=s.top?"":B0;return}
 sp.style.display="block";sp.style.left="50%";sp.style.top="50%";sp.style.width="0";sp.style.height="0";sp.style.animation="none";sp.style.boxShadow="0 0 0 9999px rgba(2,6,23,.55)";cd.style.top="16vh";cd.style.bottom=""}
function draw(){const s=ST[RS.i],v=x=>typeof x==="function"?x():x;
 RS.card.classList.toggle("cp",!!s.cp);RS.card.innerHTML=`<div class="rh"><span>🎓 使い方の練習</span>${s.k!=="hi"&&s.k!=="end"?'<button class="rx">スキップ ✕</button>':""}</div><b class="rt">${v(s.t)}</b>${s.h?`<div style="margin-top:4px">${v(s.h)}</div>`:""}${s.b?`<div class="rb">${v(s.b).map(([t,a,c])=>`<button data-a="${a}" class="${c||""}">${t}</button>`).join("")}</div>`:""}`;
 const x=RS.card.querySelector(".rx");if(x)x.onclick=()=>end("skip");
 RS.card.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>act(b.dataset.a));
 place()}
function goI(i){RS.i=i;const s=ST[i];RS.key=s.k;if(s.k==="sz")RS.sz=$$("#sz").value;if(s.k==="add")RS.nb=nBend();if(s.k==="dial")RS.t0=typeof DV!=="undefined"&&DV?DV.t:null;if(s.go)try{s.go()}catch(e){}draw()}
const idx=k=>ST.findIndex(s=>s.k===k);
function act(a){if(a==="1")return goI(RS.i+1);if(a==="gdx"){try{closeGuide()}catch(e){}return goI(RS.i+1)}if(a==="skip")return end("skip");if(a==="again")return goI(idx("add"));
 if(a==="eg"){end("fin");if(window.egOpen)setTimeout(()=>egOpen(),200);return}
 if(a==="back"||a==="clr"){end("fin");try{if(RS.s0==null)localStorage.removeItem("pbm1");else localStorage.setItem("pbm1",RS.s0)}catch(e){}location.reload();return}
 end("fin")}
function tick(){if(!RS.on)return;const s=ST[RS.i];
 if(["one","dial","len","ok"].includes(s.k)&&!$$("#dirOv").classList.contains("on")&&(typeof DV==="undefined"||!DV)&&nBend()>RS.nb){goI(idx("more"));return}   // 先に ✅ を押した時も次へ
 if(s.k==="dial"&&RS.t0==null&&typeof DV!=="undefined"&&DV)RS.t0=DV.t;
 if(s.k==="dial"&&(typeof DV==="undefined"||!DV||!$$("#dirOv").classList.contains("on"))&&!s.back()){place();return}   // 寄っていく間は待つ
 try{if(s.back&&s.back()){RS.bk=(RS.bk||0)+1;if(RS.bk>6){RS.bk=0;goI(idx("add"));return}}else RS.bk=0}catch(e){}
 try{if(s.ok&&s.ok()){goI(RS.i+1);return}}catch(e){}
 place()}
function start(auto){if(RS.on)return;if(typeof EZ!=="undefined"&&EZ){try{openTut()}catch(e){}return}
 try{RS.s0=localStorage.getItem("pbm1")}catch(e){RS.s0=null}RS.had=hasBend()?1:0;RS.n=0;
 if(RS.had){const r=LR();r.splice(0,r.length,{l:1000,a:0,t:0,o:false});try{delete st.cut}catch(e){}sel=0;save();render();if(typeof upd==="function")upd();if(T){build3D();fitT(true)}}
 RS.on=1;RS.spot=document.createElement("div");RS.spot.id="rsSpot";RS.spot2=document.createElement("div");RS.spot2.id="rsSpot2";RS.card=document.createElement("div");RS.card.id="rsCard";document.body.append(RS.spot,RS.spot2,RS.card);
 goI(0);RS.tm=setInterval(tick,250);addEventListener("resize",place);addEventListener("scroll",place,true)}
function end(how){if(!RS.on)return;RS.on=0;clearInterval(RS.tm);removeEventListener("resize",place);removeEventListener("scroll",place,true);RS.spot.remove();RS.spot2.remove();RS.card.remove();
 document.querySelectorAll("body > div button").forEach(b=>{if(b.style.pointerEvents==="none"){b.style.opacity="";b.style.pointerEvents=""}});
 try{localStorage.setItem("pbm_tut","1")}catch(e){}
 if(how==="skip"){if(RS.had&&RS.s0!=null){try{localStorage.setItem("pbm1",RS.s0)}catch(e){}location.reload();return}try{toast("❓ からいつでも練習できます")}catch(e){}}}
/* 届いた曲げがある時（初めての人がリンクから開いた）は、先に聞く */
window.rsStart=function(auto){if(auto&&(hasBend()||/[?&](s|egs|from|z3)=/.test(location.search)||location.hash)){try{sheetMsg('<b style="font-size:17px">🎓 使い方の練習をしますか？</b><div style="margin-top:6px">本物の画面で1本作ってみます（2分くらい）。<br>終わったら、今の曲げにもどせます。</div>'+WARN.replace('class="rw"','style="background:#fef3c7;border-radius:10px;padding:8px 10px;font-size:13.5px;margin-top:8px"'),[["練習する ▶",()=>start(),"#2563eb","#fff"],["あとで（❓ からできます）",()=>{try{localStorage.setItem("pbm_tut","1")}catch(e){}}]])}catch(e){}return}start(auto)};
/* ❓ の画面のいちばん上に「🎓 使い方の練習」 */
const hb=document.getElementById("helpBtn");
if(hb&&hb.onclick){const o=hb.onclick;hb.onclick=function(){const r=o.apply(this,arguments);try{const ov=[...document.querySelectorAll("body > *")].reverse().find(x=>x.querySelector&&x.querySelector("#hvBox"));const a=ov&&ov.querySelector("#askRes");
 if(a&&!ov.querySelector(".rsBtn")){const b=document.createElement("button");b.className="rsBtn";b.innerHTML="🎓 使い方の練習（1本作ってみる）";b.style.cssText="width:100%;min-height:50px;margin:8px 0 2px;border:0;border-radius:12px;background:#2563eb;color:#fff;font-size:16px;font-weight:900";b.onclick=()=>{ov.remove();rsStart()};a.parentNode.before(b)}}catch(e){}return r}}
try{ASK.unshift({t:"🎓 使い方の練習（1本作ってみる）",k:["練習","れんしゅう","チュートリアル","ちゅーとりある","はじめて","初めて","最初","さいしょ","わからない","分からない","使い方","つかいかた"],d:"本物の画面で、光っている所を押しながら曲げを1本作り、曲げる寸法を見るまで練習します（2分くらい）。",go:()=>rsStart()})}catch(e){}
if(window.rsAuto){window.rsAuto=0;setTimeout(()=>rsStart(1),300)}
})();
