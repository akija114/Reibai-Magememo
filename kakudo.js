/* 📱 スマホで角度を見る（曲げ共有だけ・2026-12-16 ユーザー：アプリと連携するベンダーの1歩目・道具を作らずスマホをレバーに付ける）
   曲げ手順の右の段（gdCtl を包む）に「📱 角度」→ 大きな数字の画面 #kdOv。
   ① スマホをベンダーの平らな所に置いて［基準にする］（床がまっすぐでない事が多いので、ベンダーを基準に・ユーザー）
   ② スマホを回す所（アーム）に付けて曲げる → 基準の重さの向き g0 と今の重さの向き g の間の角度（レバーは上下に動く＝回る軸が横なのでこれで測れる）。
   目標（今の曲げの角度）の3°手前から黄色・±1°で緑と音・曲げすぎは赤と低い音（iPhone のブラウザはふるえさせられないので音と色）。「今を0にする」は付けた時に0にならない時。
   レバー式・巻き系のベンダーは付けにくいので、ギア式など回すベンダー向け（ユーザー）。 */
(function(){
if(typeof APP==="undefined"||APP!=="bend")return;
const K={on:0,g:null,g0:null,k:0,ac:null,zone:0,wl:null,ev:0,t0:0};
const css=document.createElement("style");css.textContent=`
#kdOv{position:fixed;inset:0;z-index:9000;background:#0f172a;color:#fff;display:none;flex-direction:column;align-items:center;justify-content:space-between;padding:calc(env(safe-area-inset-top,0px) + 10px) 12px calc(env(safe-area-inset-bottom,0px) + 12px);box-sizing:border-box;font-family:inherit;transition:background .2s}
#kdOv.on{display:flex}#kdOv.y{background:#713f12}#kdOv.g{background:#14532d}#kdOv.r{background:#7f1d1d}
#kdOv .kh{width:100%;display:flex;justify-content:space-between;align-items:center;gap:8px}
#kdOv button{min-height:48px;border-radius:14px;border:0;font-weight:800;font-size:16px;padding:0 14px}
#kdOv .kx{background:#334155;color:#fff}
#kdOv .kt{font-size:22px;font-weight:800;text-align:center}
#kdOv .kn{font-size:min(38vw,190px);font-weight:900;line-height:1;font-variant-numeric:tabular-nums}
#kdOv .kr{font-size:26px;font-weight:800;min-height:34px}
#kdOv .km{font-size:15px;line-height:1.5;text-align:center;color:#cbd5e1;max-width:420px}
#kdOv .kb{width:100%;display:flex;flex-direction:column;gap:8px;max-width:440px}
#kdOv .kp{background:#2563eb;color:#fff}#kdOv .ks{background:#e2e8f0;color:#0f172a}
#kdOv .kn2{display:flex;gap:8px}#kdOv .kn2 button{flex:1;background:#334155;color:#fff}`;
document.head.appendChild(css);
const $k=s=>document.querySelector(s);
const tgts=()=>{try{if(typeof GUIDE!=="undefined"&&GUIDE&&GUIDE.steps)return GUIDE.steps.map(i=>({i,a:LR()[i].a}))}catch(e){}return LR().map((r,i)=>({i,a:r.a})).filter(x=>x.a)};
const ang=(a,b)=>{const la=Math.hypot(...a),lb=Math.hypot(...b);if(!la||!lb)return 0;return Math.acos(Math.max(-1,Math.min(1,(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/la/lb)))*180/Math.PI};
function beep(f,d){try{const a=K.ac;if(!a)return;const o=a.createOscillator(),g=a.createGain();o.type="square";o.frequency.value=f;g.gain.value=.25;o.connect(g);g.connect(a.destination);o.start();o.stop(a.currentTime+d)}catch(e){}}
function onM(e){const q=e.accelerationIncludingGravity;if(!q||q.x==null)return;const v=[q.x,q.y,q.z];K.ev++;K.g=K.g?K.g.map((x,j)=>x+(v[j]-x)*.18):v}
function draw(){if(!K.on)return;requestAnimationFrame(draw);const ov=$k("#kdOv"),T=tgts(),t=T[K.k],a=t?t.a:0;
 const n=ov.querySelector(".kn"),r=ov.querySelector(".kr"),m=ov.querySelector(".km");
 ov.querySelector(".kt").textContent=t?`${K.k+1}本目の曲げ　目標 ${a}°`:"曲げがありません";
 if(!K.g){n.textContent="--";r.textContent="";m.innerHTML=K.ev||Date.now()-K.t0<2500?"センサーの準備中…":"このスマホでは動きのセンサーが使えません";return}
 if(!K.g0){n.textContent="--";r.textContent="";ov.className="on";m.innerHTML="① スマホを<b>ベンダーの平らな所</b>に置いて<br>「📐 ここを基準にする」を押します<br><small>床がまっすぐでなくても、ベンダーに合わせて測れます</small>";return}
 {const bb=ov.querySelector("[data-a=base]");if(bb&&!bb.dataset.r){bb.dataset.r=1;bb.textContent="📐 基準を取り直す（平らな所に置いて）";bb.className="ks"}}
 const v=ang(K.g0,K.g),d=a-v,z=Math.abs(d)<1.5?2:d<-1.5?-1:d<=3.5?1:0;
 n.textContent=Math.round(v)+"°";r.textContent=!t?"":z===2?"✅ ぴったり！":d>0?`あと ${Math.round(d)}°`:`${Math.round(-d)}° 曲げすぎ`;
 ov.className="on"+(z===2?" g":z===1?" y":z===-1?" r":"");
 m.innerHTML="② スマホを<b>回す所（アーム）</b>に付けて曲げます<br><small>付けた時に0°にならない時は「今を0°にする」</small>";
 if(z!==K.zone){if(z===2)beep(1320,.35);else if(z===1)beep(880,.08);else if(z===-1)beep(300,.4);K.zone=z}}
function open(){let ov=$k("#kdOv");if(!ov){ov=document.createElement("div");ov.id="kdOv";document.body.appendChild(ov);
  ov.innerHTML=`<div class="kh"><b style="font-size:16px">📱 スマホで角度を見る</b><button class="kx">✕ 閉じる</button></div><div class="kt"></div><div class="kn">--</div><div class="kr"></div><div class="km"></div>
  <div class="kb"><button class="kp" data-a="base">📐 ここを基準にする</button><button class="ks" data-a="zero">今を0°にする</button><div class="kn2"><button data-a="prev">◀ 前の曲げ</button><button data-a="next">次の曲げ ▶</button></div></div>`;
  ov.querySelector(".kx").onclick=close;
  ov.querySelectorAll("[data-a]").forEach(b=>b.onclick=()=>{const a=b.dataset.a,T=tgts();
   if(a==="base"||a==="zero"){if(!K.g){try{toast("センサーの準備中です")}catch(e){}return}K.g0=K.g.slice();K.zone=0;try{toast(a==="base"?"📐 基準にしました。スマホを回す所に付けてください":"今を0°にしました")}catch(e){}beep(660,.1)}
   if(a==="prev"&&K.k>0){K.k--;K.zone=0}if(a==="next"&&K.k<T.length-1){K.k++;K.zone=0}})}
 try{K.k=typeof GUIDE!=="undefined"&&GUIDE?GUIDE.k:0}catch(e){K.k=0}
 try{K.ac=K.ac||new (window.AudioContext||window.webkitAudioContext)();K.ac.resume()}catch(e){}
 const go=()=>{K.on=1;K.g=null;K.ev=0;K.t0=Date.now();K.zone=0;addEventListener("devicemotion",onM);ov.className="on";try{navigator.wakeLock&&navigator.wakeLock.request("screen").then(w=>K.wl=w).catch(()=>{})}catch(e){}draw()};
 try{if(typeof DeviceMotionEvent!=="undefined"&&typeof DeviceMotionEvent.requestPermission==="function"){DeviceMotionEvent.requestPermission().then(p=>{if(p!=="granted"){toast("動きのセンサーが許可されませんでした");return}go()}).catch(()=>toast("動きのセンサーが使えませんでした"));return}}catch(e){}
 go()}
function close(){K.on=0;removeEventListener("devicemotion",onM);const ov=$k("#kdOv");if(ov)ov.className="";try{K.wl&&K.wl.release()}catch(e){}K.wl=null;
 try{if(typeof GUIDE!=="undefined"&&GUIDE&&GUIDE.k!==K.k&&!gdBusy){GUIDE.k=K.k;showGuideStep()}}catch(e){}}
window.kdOpen=open;
/* 曲げ手順の右の段にボタン */
if(typeof gdCtl==="function"){const o=gdCtl;gdCtl=function(){o.apply(this,arguments);const e=document.getElementById("gdCtl");if(!e||e.style.display==="none"||e.querySelector("#gdKd"))return;
 const b=document.createElement("button");b.id="gdKd";b.textContent="📱 角度";b.style.cssText="min-height:44px;padding:0 10px;border-radius:12px;border:1.5px solid #16a34a;background:#f0fdf4f0;color:#14532d;font-weight:800;font-size:14px;box-shadow:0 2px 6px #0002";b.onclick=open;e.appendChild(b)}}
try{ASK.push({t:"📱 スマホで角度を見る（ベンダー）",k:["角度","かくど","スマホを付け","レバー","ベンダー","何度","なんど","測る","はかる"],d:"曲げ手順の右の「📱 角度」。スマホをベンダーの平らな所に置いて基準にし、回す所に付けると今の角度が大きく出ます。目標で緑になって音が鳴ります。",go:()=>{try{openGuide();setTimeout(open,400)}catch(e){open()}}})}catch(e){}
})();
