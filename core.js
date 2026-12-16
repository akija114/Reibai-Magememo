/* 冷媒配管の曲げ共有：core.js（3つのアプリの共通部分） */
const SIZES=[
 ["2分 (1/4)",6.35,20000],["3分 (3/8)",9.52,20000],["4分 (1/2)",12.7,20000],["5分 (5/8)",15.88,20000],["6分 (3/4)",19.05,20000],
 ["7分 (7/8)",22.22,4000],["8分 (1)",25.4,4000],["28 (1-1/8)",28.58,4000],["31 (1-1/4)",31.75,4000],["38 (1-1/2)",38.1,4000],["44 (1-3/4)",44.45,4000]];
const ANG=[0,15,30,45,90,180];
const ANGC={15:"#16a34a",30:"#0891b2",45:"#7c3aed",90:"#dc2626",180:"#db2777"};
const TW=[[0,"⬆️"],[90,"➡️"],[180,"⬇️"],[270,"⬅️"]];
const DIR8=["上","右上","右","右下","下","左下","左","左上"],ARR8=["⬆️","↗️","➡️","↘️","⬇️","↙️","⬅️","↖️"];
const normT=t=>((Math.round(+t||0)%360)+360)%360;
const d8=t=>Math.round(normT(t)/45)%8;
const dirName=t=>{t=normT(t);return t%45===0?DIR8[t/45]:DIR8[d8(t)]+"寄り "+t+"°"};
const dirIco=(t,off)=>{const a=normT(t),x=50+26*Math.sin(a*Math.PI/180),y=50-26*Math.cos(a*Math.PI/180);
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="g" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#63b8ff"/><stop offset=".6" stop-color="#2078f0"/><stop offset="1" stop-color="#0b57d0"/></radialGradient><linearGradient id="r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8fafc"/><stop offset="1" stop-color="#8b9bb0"/></linearGradient></defs><circle cx="50" cy="50" r="49" fill="url(#r)"/><circle cx="50" cy="50" r="42" fill="url(#g)"${off?' opacity=".45"':""}/><ellipse cx="36" cy="25" rx="22" ry="9" fill="#fff" opacity=".3" transform="rotate(-25 36 25)"/><circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-width="4"/>${[0,90,180,270].map(k=>{const s1=Math.sin(k*Math.PI/180),c1=Math.cos(k*Math.PI/180);return `<line x1="${50+24*s1}" y1="${50-24*c1}" x2="${50+30*s1}" y2="${50-30*c1}" stroke="#fff" stroke-width="4"/>`}).join("")}${off?"":`<line x1="50" y1="50" x2="${x}" y2="${y}" stroke="#ef4444" stroke-width="8" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="8" fill="#ef4444" stroke="#fff" stroke-width="3"/>`}<circle cx="50" cy="50" r="6" fill="#fff"/></svg>`;
 return `<img alt="" src="data:image/svg+xml;base64,${btoa(svg)}" style="width:30px;height:30px;flex:none">`};
const dirShort2=t=>{t=normT(t);return t%45===0?DIR8[t/45]:t+"°"};
const dirShort=t=>{t=normT(t);return ARR8[d8(t)]+(t%45===0?"":t+"°")};
const NUM="①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳";
const nm=i=>i<20?NUM[i]:String(i+1);
const $=s=>document.querySelector(s);
/* ===== 単位（mm／インチ）===== */
let UNIT=(()=>{try{return localStorage.getItem("pbm_unit")==="in"?"in":"mm"}catch(e){return "mm"}})();
const IN=()=>UNIT==="in";
function fmtIn(mm){const neg=mm<0;let s=Math.round(Math.abs(mm)/25.4*16),ft=0;if(s>=192){ft=Math.floor(s/192);s-=ft*192}
 const w=Math.floor(s/16);let f=s%16,d=16;while(f&&f%2===0){f/=2;d/=2}
 const ins=(w||!f?String(w):"")+(f?(w?"-":"")+f+"/"+d:"");return(neg?"-":"")+(ft?ft+"' "+ins+'"':ins+'"')}
function parseIn(s){s=String(s).replace(/[″"]/g,"").trim();let ft=0;const m=s.match(/^(\d+(?:\.\d+)?)\s*['′]\s*(.*)$/);if(m){ft=+m[1];s=m[2]}
 let inch=0,ok=!!m;const f=s.match(/(\d+)\s*\/\s*(\d+)\s*$/);if(f){inch+=(+f[1])/((+f[2])||1);s=s.slice(0,f.index);ok=true}
 const w=s.match(/\d+(?:\.\d+)?/);if(w){inch+=+w[0];ok=true}return ok?Math.round((ft*12+inch)*25.4):NaN}
const uVal=mm=>IN()?String(+(mm/25.4).toFixed(2)):String(Math.round(mm));
const uParse=v=>{v=String(v).replace(/[０-９．]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248));if(!IN()){const x=calcExpr(v);if(x!=null)return isFinite(x)?Math.max(0,Math.round(x)):NaN}return IN()?parseIn(v):parseInt(v.replace(/[^0-9]/g,""))};   // 全角の数字（iPhoneの日本語キーボード）も読む
/* ＋−×÷ の計算（2026-11-24 ユーザー：長さの欄で足し算・引き算・掛け算・割り算・次へ行ったら合計・式はうすく残す）：calcExpr＝式なら答え（式でない時は null）。calcAttach＝欄に付ける（キーボードの上に ＋ − × ÷ の段 #calcBar・離れた時に答えにして、式は欄の下にうすく .calcEx） */
function calcExpr(v){const t=String(v).normalize("NFKC").replace(/[×xX＊]/g,"*").replace(/[÷／]/g,"/").replace(/[−ー–]/g,"-").replace(/\s|,/g,"");if(!/^\d+(\.\d+)?([+\-*/]\d+(\.\d+)?)+$/.test(t))return null;const k=t.match(/\d+(?:\.\d+)?|[+\-*/]/g);let a=[+k[0]],o=[];for(let i=1;i<k.length;i+=2){const op=k[i],n=+k[i+1];if(op==="*")a[a.length-1]*=n;else if(op==="/")a[a.length-1]=n?a[a.length-1]/n:NaN;else{a.push(op==="-"?-n:n)}}return a.reduce((x,y)=>x+y,0)}
function calcBar(){let b=document.getElementById("calcBar");if(b)return b;b=document.createElement("div");b.id="calcBar";b.style.cssText="position:fixed;left:6px;right:6px;z-index:9999;display:none;gap:6px;align-items:center;padding:4px;background:#e2e8f0;border-radius:12px;box-shadow:0 2px 8px #0003";
 b.innerHTML=["+","-","×","÷"].map(o=>`<button type="button" data-op="${o}" style="flex:1;height:40px;border:0;border-radius:9px;background:#fff;font-size:22px;font-weight:800;color:#1e3a8a">${o==="-"?"−":o==="+"?"＋":o}</button>`).join("")+'<button type="button" data-op="rem" style="flex:1.3;height:40px;border:0;border-radius:9px;background:#fef3c7;font-size:15px;font-weight:800;color:#92400e;white-space:nowrap">残り</button><span id="calcRes" style="flex:1.4;text-align:center;font-weight:800;font-size:15px;color:#334155"></span><button type="button" data-op="ok" style="flex:1.6;height:40px;border:0;border-radius:9px;background:#2563eb;font-size:15px;font-weight:800;color:#fff;white-space:nowrap;display:none">✅ 決める</button>';
 b.addEventListener("pointerdown",e=>e.preventDefault());b.addEventListener("mousedown",e=>e.preventDefault());
 b.addEventListener("click",e=>{const x=e.target.closest("[data-op]"),inp=calcBar.cur;if(!x||!inp)return;if(x.dataset.op==="ok"){inp.blur();setTimeout(()=>{const k=document.getElementById("dirOk");if(k)k.click()},120);return}   /* 向きを決める画面：キーボードを出したまま決める（帯・キーボードで「この向きにする」が隠れる・2026-12-08） */
 if(x.dataset.op==="rem"){const q=inp._cr&&inp._cr();if(!q){toast("残りを出せません（定尺を使い切っています）");return}inp.value=q;inp.setSelectionRange(q.length,q.length);inp.dispatchEvent(new Event("input",{bubbles:true}));calcShow(inp);return}const p0=inp.selectionStart??inp.value.length,p1=inp.selectionEnd??p0;let v=inp.value;if(p0===0&&p1===v.length&&v)v=v+x.dataset.op,inp.value=v,inp.setSelectionRange(v.length,v.length);else{inp.setRangeText(x.dataset.op,p0,p1,"end")}inp.dispatchEvent(new Event("input",{bubbles:true}));calcShow(inp)});
 document.body.appendChild(b);const vv=window.visualViewport,pos=()=>{if(b.style.display==="none")return;const h=vv?vv.offsetTop+vv.height:innerHeight;b.style.top=Math.max(0,h-52)+"px"};if(vv){vv.addEventListener("resize",pos);vv.addEventListener("scroll",pos)}addEventListener("resize",pos);b.pos=pos;return b}
function calcShow(inp){const b=calcBar(),r=document.getElementById("calcRes");b.querySelector('[data-op="rem"]').style.display=inp._cr?"":"none";b.querySelector('[data-op="ok"]').style.display=typeof APP!=="undefined"&&APP==="bend"&&(inp.id==="dirL1"||inp.id==="dirL2")?"":"none";const x=calcExpr(inp.value);r.textContent=x!=null&&isFinite(x)?"＝ "+Math.round(x):"";}
/* 定尺の残り（＋−×÷ の帯の「残り」・2026-11-24 ユーザー）：前の行までの合計の長さ（上の「合計／定尺」と同じ数え方＝定尺超えにならない）から、定尺の残り */
function calcRem(prev,back){const {lim}=cur();if(!(lim>0))return null;const T=(Math.floor(Math.max(0,Math.round(prev))/lim)+1)*lim,u=Math.round(prev),k=Math.round(back||0);return T+(u?"-"+u:"")+(k?"+"+k:"")}
function calcAttach(inp,getEx,setEx,rem,host){if(!inp)return;inp._cg=getEx;inp._cs=setEx;inp._cr=rem;let sp=inp._cx;if(!sp){sp=document.createElement("span");sp.className="calcEx";sp.style.cssText="display:none;font-size:11px;font-weight:700;color:#94a3b8;line-height:1.2;text-align:center;white-space:normal;word-break:break-all;max-width:100%";if(host)host.appendChild(sp);else inp.insertAdjacentElement("afterend",sp);inp._cx=sp}
 const ex=getEx&&getEx();sp.textContent=ex?ex+" ＝":"";sp.style.display=ex?"block":"none";if(inp._calc)return;inp._calc=1;
 inp.addEventListener("focus",()=>{if(IN())return;const b=calcBar();calcBar.cur=inp;b.style.display="flex";b.pos();calcShow(inp)});
 inp.addEventListener("input",()=>{if(calcBar.cur===inp)calcShow(inp);const o=inp._cg&&inp._cg();if(o&&Math.round(calcExpr(o.replace(/×/g,"*").replace(/÷/g,"/")))!==+uParse(inp.value)){inp._cx.style.display="none";if(calcExpr(inp.value)==null)inp._cs&&inp._cs("")}});   /* 手で変えたら前の式を出さない（2026-12-16） */
 inp.addEventListener("blur",()=>{setTimeout(()=>{if(calcBar.cur===inp&&document.activeElement!==inp){calcBar().style.display="none";calcBar.cur=null}},60);if(IN())return;const v=inp.value,x=calcExpr(v);
  if(x!=null&&isFinite(x)){const e=String(v).normalize("NFKC").replace(/\*/g,"×").replace(/\//g,"÷").replace(/\s/g,"");inp.value=String(Math.max(0,Math.round(x)));inp._cs&&inp._cs(e);inp._cx.textContent=e+" ＝";inp._cx.style.display="block";inp.dispatchEvent(new Event("input",{bubbles:true}))}
  else{const o=inp._cg&&inp._cg();if(o&&Math.round(calcExpr(o.replace(/×/g,"*").replace(/÷/g,"/")))!==+uParse(v)){inp._cs&&inp._cs("");inp._cx.style.display="none"}}})}
{const hw=e=>{const t=e.target;if(!t||e.isComposing||t.tagName!=="INPUT"||!/^(numeric|decimal)$/.test(t.inputMode||""))return;const v=t.value.replace(/[０-９．－]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248));if(v===t.value)return;const p=t.selectionStart;t.value=v;try{t.setSelectionRange(p,p)}catch(_){}};document.addEventListener("input",hw,true);document.addEventListener("compositionend",hw,true)}   // 数字の欄に全角の数字が入ったら、その場で半角にする
const BU=["","1/8","1/4","3/8","1/2","5/8","3/4","7/8","1"];
function trS(s){if(typeof s!=="string"||!s)return s;
 if(UNIT==="in"&&s.indexOf("mm")>=0)s=s.replace(/(-?\d[\d,]*(?:\.\d+)?)\s*mm\b/g,(m,n)=>fmtIn(+n.replace(/,/g,""))).replace(/(["'])\s*mm\b/g,"$1").replace(/\bmm\b/g,"in");
 return s}
const TR_ON=()=>UNIT==="in",TRA=["placeholder","title","aria-label"];
function trNode(n){
 if(n.nodeType===3){const v=n.nodeValue;if(n.__t!==undefined&&v===n.__t)return;const t=trS(v);n.__t=t;if(t!==v)n.nodeValue=t;return}
 if(n.nodeType!==1)return;const tg=n.tagName;if(tg==="SCRIPT"||tg==="STYLE"||n.hasAttribute("data-notr"))return;
 for(const a of TRA){if(!n.hasAttribute(a))continue;const v=n.getAttribute(a),k="__a_"+a;if(n[k]===v)continue;const t=trS(v);n[k]=t;if(t!==v)n.setAttribute(a,t)}
 if(tg==="INPUT"&&IN()&&n.getAttribute("inputmode")==="numeric"){n.setAttribute("inputmode","decimal");n.removeAttribute("pattern")}
 if(tg!=="TEXTAREA")for(const c of n.childNodes)trNode(c)}
if(TR_ON()){
 try{const C=CanvasRenderingContext2D.prototype;["fillText","strokeText","measureText"].forEach(f=>{const o=C[f];C[f]=function(t,...a){return o.call(this,trS(String(t)),...a)}})}catch(e){}
 ["alert","confirm","prompt"].forEach(f=>{const o=window[f];if(o)window[f]=function(m,...a){return o.call(window,trS(String(m==null?"":m)),...a)}});
 const go=()=>{trNode(document.body);document.title=trS(document.title);
  new MutationObserver(ms=>{for(const m of ms){if(m.type==="characterData")trNode(m.target);else if(m.type==="attributes")trNode(m.target);else m.addedNodes.forEach(trNode)}}).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:TRA})};
 if(document.body)go();else document.addEventListener("DOMContentLoaded",go);
}
function setUnit(u){try{localStorage.setItem("pbm_unit",u)}catch(e){}location.reload()}
const fmt=n=>IN()?fmtIn(n):Math.round(n).toLocaleString("ja-JP");
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const ROWICO={"shoe": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cmVjdCB4PSIxMiIgeT0iNTMiIHdpZHRoPSI3NiIgaGVpZ2h0PSIxNCIgcng9IjciIGZpbGw9IiM1YTI4MDgiLz48cmVjdCB4PSIxMy41IiB5PSI1NC41IiB3aWR0aD0iNzMiIGhlaWdodD0iMTEiIHJ4PSI1LjUiIGZpbGw9InVybCgjY3V2KSIvPjxyZWN0IHg9IjE2IiB5PSI1NiIgd2lkdGg9IjY4IiBoZWlnaHQ9IjIuNCIgcng9IjEuMiIgZmlsbD0iI2ZmZjRlMCIgb3BhY2l0eT0iLjgiLz48cmVjdCB4PSI0NyIgeT0iNDYiIHdpZHRoPSI2IiBoZWlnaHQ9IjI4IiByeD0iMiIgZmlsbD0iI2RjMjYyNiIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjEuNSIvPjxwb2x5Z29uIHBvaW50cz0iMzgsMjIgNjIsMjIgNTAsNDAiIGZpbGw9IiNmZmYiLz48cG9seWdvbiBwb2ludHM9IjQyLDI1IDU4LDI1IDUwLDM2IiBmaWxsPSIjZGMyNjI2Ii8+PC9zdmc+", "pull": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cmVjdCB4PSIxMiIgeT0iNTUiIHdpZHRoPSI3NiIgaGVpZ2h0PSIxNCIgcng9IjciIGZpbGw9IiM1YTI4MDgiLz48cmVjdCB4PSIxMy41IiB5PSI1Ni41IiB3aWR0aD0iNzMiIGhlaWdodD0iMTEiIHJ4PSI1LjUiIGZpbGw9InVybCgjY3V2KSIvPjxyZWN0IHg9IjE2IiB5PSI1OCIgd2lkdGg9IjY4IiBoZWlnaHQ9IjIuNCIgcng9IjEuMiIgZmlsbD0iI2ZmZjRlMCIgb3BhY2l0eT0iLjgiLz48ZyBmaWxsPSIjZmZmIj48cG9seWdvbiBwb2ludHM9IjQ0LDM2IDMwLDI4IDMwLDQ0Ii8+PHJlY3QgeD0iMTQiIHk9IjMzIiB3aWR0aD0iMTciIGhlaWdodD0iNiIgcng9IjIiLz48cG9seWdvbiBwb2ludHM9IjU2LDM2IDcwLDI4IDcwLDQ0Ii8+PHJlY3QgeD0iNjkiIHk9IjMzIiB3aWR0aD0iMTciIGhlaWdodD0iNiIgcng9IjIiLz48L2c+PHJlY3QgeD0iNDcuNSIgeT0iMjQiIHdpZHRoPSI1IiBoZWlnaHQ9IjI0IiByeD0iMiIgZmlsbD0iI2ZmZiIvPjwvc3ZnPg==", "cum": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cmVjdCB4PSIxMiIgeT0iNTUiIHdpZHRoPSI3NiIgaGVpZ2h0PSIxNCIgcng9IjciIGZpbGw9IiM1YTI4MDgiLz48cmVjdCB4PSIxMy41IiB5PSI1Ni41IiB3aWR0aD0iNzMiIGhlaWdodD0iMTEiIHJ4PSI1LjUiIGZpbGw9InVybCgjY3V2KSIvPjxyZWN0IHg9IjE2IiB5PSI1OCIgd2lkdGg9IjY4IiBoZWlnaHQ9IjIuNCIgcng9IjEuMiIgZmlsbD0iI2ZmZjRlMCIgb3BhY2l0eT0iLjgiLz48cmVjdCB4PSIxNCIgeT0iMjYiIHdpZHRoPSI1IiBoZWlnaHQ9IjIyIiByeD0iMiIgZmlsbD0iI2ZmZiIvPjxyZWN0IHg9IjE4IiB5PSIzMyIgd2lkdGg9IjQ0IiBoZWlnaHQ9IjYiIHJ4PSIyIiBmaWxsPSIjZmZmIi8+PHBvbHlnb24gcG9pbnRzPSI3MiwzNiA1OCwyNyA1OCw0NSIgZmlsbD0iI2ZmZiIvPjxyZWN0IHg9IjczIiB5PSI0NCIgd2lkdGg9IjUiIGhlaWdodD0iMjYiIHJ4PSIyIiBmaWxsPSIjZGMyNjI2IiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMS4yIi8+PC9zdmc+", "uw": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cGF0aCBkPSJNMzAgMzQgVjYwIEEyMCAyMCAwIDAgMCA3MCA2MCBWMzQiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzVhMjgwOCIgc3Ryb2tlLXdpZHRoPSIxMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PHBhdGggZD0iTTMwIDM0IFY2MCBBMjAgMjAgMCAwIDAgNzAgNjAgVjM0IiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjY3UpIiBzdHJva2Utd2lkdGg9IjkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjxnIGZpbGw9IiNmZmYiPjxyZWN0IHg9IjMwIiB5PSIxOSIgd2lkdGg9IjQwIiBoZWlnaHQ9IjUiIHJ4PSIyIi8+PHBvbHlnb24gcG9pbnRzPSIyNCwyMS41IDM0LDE1IDM0LDI4Ii8+PHBvbHlnb24gcG9pbnRzPSI3NiwyMS41IDY2LDE1IDY2LDI4Ii8+PC9nPjwvc3ZnPg==", "ofs": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cGF0aCBkPSJNMTQgNjYgSDM0IEw1NiAzOCBIODYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzVhMjgwOCIgc3Ryb2tlLXdpZHRoPSIxMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PHBhdGggZD0iTTE0IDY2IEgzNCBMNTYgMzggSDg2IiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjY3UpIiBzdHJva2Utd2lkdGg9IjgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjxnIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyLjUiIGZpbGw9IiNmZmYiPjxsaW5lIHgxPSI3NiIgeTE9IjQ0IiB4Mj0iNzYiIHkyPSI2MiIgc3Ryb2tlLWRhc2hhcnJheT0iMCIvPjxwb2x5Z29uIHBvaW50cz0iNzYsNDIgNzIsNDkgODAsNDkiIHN0cm9rZT0ibm9uZSIvPjxwb2x5Z29uIHBvaW50cz0iNzYsNjQgNzIsNTcgODAsNTciIHN0cm9rZT0ibm9uZSIvPjwvZz48dGV4dCB4PSI4MCIgeT0iNzgiIGZvbnQtZmFtaWx5PSJIZWx2ZXRpY2EsQXJpYWwiIGZvbnQtd2VpZ2h0PSI5MDAiIGZvbnQtc2l6ZT0iMTIiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPuW3rjwvdGV4dD48L3N2Zz4="};
const RI=k=>`<img alt="" src="${ROWICO[k]}" style="width:1.3em;height:1.3em;vertical-align:-0.32em;margin-right:2px">`;
let st={s:2,rows:[{l:1000,a:0,t:0}]};
try{const j=JSON.parse(localStorage.getItem("pbm1"));if(j&&Array.isArray(j.rows)&&j.rows.length&&SIZES[j.s])st=j}catch(e){}
function normInfo(i){i=i||{};return{site:String(i.site||"").slice(0,40),line:String(i.line||"").slice(0,40),kind:(i.kind==="液"||i.kind==="ガス")?i.kind:""}}
st.info=normInfo(st.info);
st.ps=SIZES[st.ps]?st.ps:null;
/* 表示モード（曲げ共有だけ）：easy＝かんたん表示（初心者）／pro＝くわしい表示（今までの画面）。曲げのデータは同じ st を使う */
let EZ=false;
try{if(APP==="bend"){let m=localStorage.getItem("pbm_mode");if(m!=="easy"&&m!=="pro"){m=(localStorage.getItem("pbm1")||localStorage.getItem("pbm_tut"))?"pro":"easy";localStorage.setItem("pbm_mode",m)}EZ=false;localStorage.setItem("pbm_mode","pro")}}catch(e){}   /* かんたん表示はやめた（2026-12-04 ユーザー：かんたんの表示を無くして） */
if(APP==="bend")document.documentElement.dataset.mode=EZ?"easy":"pro";
const normGoal=g=>Math.max(0,Math.round(+g||0));
st.goal=normGoal(st.goal);
const UNIT_KEYS=["","out","cas","cas2","ceil","wall","flr"];
/* 機器の模型データ（CAS2M・OUTM など）は models.js */
const WALLX={
 rb:{n:"右後ろ",k:"b",p:[290,-60,0]},rs:{n:"右横",k:"r",p:[400,-60,60]},rd:{n:"右下",k:"d",p:[290,-145,60]},
 lb:{n:"左後ろ",k:"b",p:[-290,-60,0]},ls:{n:"左横",k:"l",p:[-400,-60,60]},ld:{n:"左下",k:"d",p:[-290,-145,60]}};
const WALL_ORDER=["rb","rs","rd","lb","ls","ld"];
const DIRN={b:[0,0,-1],r:[1,0,0],l:[-1,0,0],d:[0,-1,0]};
function wrot(k,x,y,z){
 if(k==="d")return[-y,x,z];
 if(k==="b")return[-z,y,x];
 if(k==="l")return[-x,y,-z];
 return[x,y,z];
}
function wallPose(key,wm){
 const w=WALLX[key]||WALLX.rb,k=w.k,M=typeof WALLM!=="undefined"&&WALLM[wm],wp=M&&M.ex[WALLX[key]?key:"rb"]||w.p,pr=wrot(k,wp[0],wp[1],wp[2]),pos=[-pr[0],-pr[1],-pr[2]];
 const hw=M?M.W/2:400,hh=M?M.H/2:145,dd0=M?M.D:215;   // 機種を選んだ時は外形図の大きさ（選ばない時は今までの目安 800×290×215）
 let sx=0,n=0,mx=-1e9,my=-1e9;
 [-hw,hw].forEach(x=>[-hh,hh].forEach(y=>[0,dd0].forEach(z=>{
  const q=wrot(k,x,y,z),X=q[0]+pos[0],Y=q[1]+pos[1];sx+=X;n++;mx=Math.max(mx,X);my=Math.max(my,Y)})));
 const dd=DIRN[k];
 return{k,pos,cx:sx/n,top:my,maxX:mx,dir:wrot(k,dd[0],dd[1],dd[2]),name:w.n};
}
const MAKERS=[["daikin","ダイキン",-1,1],["mitsu","三菱電機",1,1],["pana","パナソニック",-1,1],["hitachi","日立",1,1],["toshiba","東芝",-1,1],["mhi","三菱重工",1,1]];
const BR_ICO="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjQ1IiBzdG9wLWNvbG9yPSIjZTg5MDNmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjOWE0YTEyIi8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+CjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48ZyBmaWxsPSJub25lIiBzdHJva2UtbGluZWNhcD0icm91bmQiPgoKPHBhdGggZD0iTTUwIDUwIEM2MCA1MCA2NCAzMiA3NiAzMCBMODQgMjkiIHN0cm9rZT0iIzVhMjgwOCIgc3Ryb2tlLXdpZHRoPSIxMCIvPjxwYXRoIGQ9Ik01MCA1MCBDNjAgNTAgNjQgNjggNzYgNzAgTDg0IDcxIiBzdHJva2U9IiM1YTI4MDgiIHN0cm9rZS13aWR0aD0iMTAiLz4KPHBhdGggZD0iTTUwIDUwIEM2MCA1MCA2NCAzMiA3NiAzMCBMODQgMjkiIHN0cm9rZT0idXJsKCNjdSkiIHN0cm9rZS13aWR0aD0iNyIvPjxwYXRoIGQ9Ik01MCA1MCBDNjAgNTAgNjQgNjggNzYgNzAgTDg0IDcxIiBzdHJva2U9InVybCgjY3UpIiBzdHJva2Utd2lkdGg9IjciLz4KCjxwYXRoIGQ9Ik01MCA0Ny41IEM1OSA0Ny41IDYzIDMwIDc2IDI3LjUgTDg0IDI2LjUiIHN0cm9rZT0iI2ZmZjRlMCIgc3Ryb2tlLXdpZHRoPSIxLjYiIG9wYWNpdHk9Ii43NSIvPgo8cGF0aCBkPSJNNTIgNDggQzYwIDQ5IDY0IDY2IDc2IDY3LjUgTDg0IDY4LjUiIHN0cm9rZT0iI2ZmZjRlMCIgc3Ryb2tlLXdpZHRoPSIxLjYiIG9wYWNpdHk9Ii42Ii8+CjwvZz4KPHJlY3QgeD0iOSIgeT0iNDMuNSIgd2lkdGg9IjM2IiBoZWlnaHQ9IjEzIiByeD0iNi41IiBmaWxsPSIjNWEyODA4Ii8+PHJlY3QgeD0iMTAuNSIgeT0iNDUiIHdpZHRoPSIzMyIgaGVpZ2h0PSIxMCIgcng9IjUiIGZpbGw9InVybCgjY3UpIi8+PHJlY3QgeD0iMTIiIHk9IjQ2IiB3aWR0aD0iMzAiIGhlaWdodD0iMiIgcng9IjEiIGZpbGw9IiNmZmY0ZTAiIG9wYWNpdHk9Ii44Ii8+CjxyZWN0IHg9IjM2IiB5PSI0MSIgd2lkdGg9IjIwIiBoZWlnaHQ9IjE4IiByeD0iNiIgZmlsbD0iIzVhMjgwOCIvPjxyZWN0IHg9IjM3LjUiIHk9IjQyLjUiIHdpZHRoPSIxNyIgaGVpZ2h0PSIxNSIgcng9IjUiIGZpbGw9InVybCgjY3UpIi8+PHJlY3QgeD0iMzkiIHk9IjQ0IiB3aWR0aD0iMTQiIGhlaWdodD0iMyIgcng9IjEuNSIgZmlsbD0iI2ZmZjRlMCIgb3BhY2l0eT0iLjc1Ii8+Cjwvc3ZnPg==";
const BRI=(h)=>`<img alt="" src="${BR_ICO}" style="width:${h||"1.35em"};height:${h||"1.35em"};vertical-align:-0.35em;margin-right:4px">`;
const LEGIDS="abcdefghijklmnopqrstuvwx".split("");
const wcmKey=k=>(typeof WALLM!=="undefined"&&WALLM[k])||(typeof CEILM!=="undefined"&&CEILM[k])||(typeof FLRM!=="undefined"&&FLRM[k])?k:"";   // 壁掛け・天吊・床置の機種（無い時は ""＝目安の大きさ）
function normUnits(u){u=u||{};const o={he:Array.isArray(u.he)&&u.he.length===2&&u.he.every(isFinite)?u.he.map(Number):null,on:u.on!==false,s:UNIT_KEYS.includes(u.s)?u.s:"",e:UNIT_KEYS.includes(u.e)?u.e:"",ws:WALLX[u.ws]?u.ws:"rb",we:WALLX[u.we]?u.we:"rb",mk:MAKERS.some(m=>m[0]===u.mk)?u.mk:"daikin",flip:!!u.flip,os:OUTM[u.os]?u.os:"room",oe:OUTM[u.oe]?u.oe:"room",xs:OUT_X[u.xs]?u.xs:"s",xe:OUT_X[u.xe]?u.xe:"s",cs:u.cs==="r"?"r":"f",ce:u.ce==="r"?"r":"f",ms:CAS2M[u.ms]?u.ms:"56",me:CAS2M[u.me]?u.me:"56",ks:wcmKey(u.ks),ke:wcmKey(u.ke)};
 LEGIDS.forEach(id=>{const k="L"+id;if(u[k]===undefined)return;
  o[k]=UNIT_KEYS.includes(u[k])?u[k]:"";o["wL"+id]=WALLX[u["wL"+id]]?u["wL"+id]:"rb";o["oL"+id]=OUTM[u["oL"+id]]?u["oL"+id]:"room";o["xL"+id]=OUT_X[u["xL"+id]]?u["xL"+id]:"s";o["cL"+id]=u["cL"+id]==="r"?"r":"f";o["mL"+id]=CAS2M[u["mL"+id]]?u["mL"+id]:"56"});
 return o}
/* 旧データ（枝A・枝Bだけ）→ 新形式（枝の一覧）へ */
function migrateLegacy(o){
 if(!o||!o.br||o.bl)return;
 const b=o.br;o.bl=[];
 if(b.on){
  o.bl=[{id:"a",p:"m",s:b.a&&b.a.s,rows:b.a&&b.a.rows},{id:"b",p:"m",s:b.b&&b.b.s,rows:b.b&&b.b.rows}];
  const u=o.units=o.units||{};
  [["a","e"],["b","f"]].forEach(([id,k])=>{u["L"+id]=u[k]===undefined?"":u[k];u["wL"+id]=u["w"+k];u["oL"+id]=u["o"+k];u["xL"+id]=u["x"+k];u["cL"+id]=u["c"+k]});
 }
 delete o.br;
}
function unitSide(cas){const m=MAKERS.find(x=>x[0]===st.units.mk)||MAKERS[0];return(cas?m[2]:1)*(st.units.flip?-1:1)}
const sideName=s=>s<0?"左":"右";
migrateLegacy(st);
st.units=normUnits(st.units);
/* 支持：曲げの間の長さごとの本数・位置ルール */
const SUPD={on:true,t1:300,t2:600,t3:1500,t4:2000,off:300,gap:1000,vt1:400,vt2:600,vt3:1000,vt4:1500,voff:300,vgap:1500};
function normSup(x){x=x||{};const n=k=>{const v=Math.round(+x[k]);return isFinite(v)&&v>=0&&v<=20000?v:SUPD[k]};
 return{on:x.on!==false,t1:n("t1"),t2:n("t2"),t3:n("t3"),t4:n("t4"),off:n("off"),gap:Math.max(100,n("gap")),vt1:n("vt1"),vt2:n("vt2"),vt3:n("vt3"),vt4:n("vt4"),voff:n("voff"),vgap:Math.max(100,n("vgap"))}}
st.sup=normSup(st.sup);
/* 地面：基準の決め方 auto=一番低い所 / start=起点の高さ / unit=室内機の下面の高さ */
function normGnd(x){x=x||{};const h=Math.round(+x.h);return{on:x.on!==false,mode:["auto","start","unit","pipe"].includes(x.mode)?x.mode:"auto",g:typeof x.g==="string"?x.g.slice(0,2):"m",r:Math.max(0,Math.round(+x.r)||0),h:isFinite(h)&&h>=0&&h<=50000?h:2500,c:!!x.c,ch:(+x.ch>=500&&+x.ch<=20000)?Math.round(+x.ch):2500,unit:typeof x.unit==="string"?x.unit.slice(0,4):""}}
st.gnd=normGnd(st.gnd);
/* 支持の位置：横走り管と立て管（vert）で別のルール */
function supPos(l,vert){
 const S=st.sup,g=k=>S[(vert?"v":"")+k];if(!S.on||l<=0||l<=g("t1"))return[];
 if(l<=g("t2"))return[l/2];
 const off=Math.min(g("off"),l/2),span=l-2*off,p=[off,l-off];
 let n=Math.max(0,Math.ceil(span/Math.max(100,g("gap"))-1e-9)-1);
 if(l>g("t3"))n=Math.max(n,1);
 for(let k=1;k<=n;k++)p.push(off+span*k/(n+1));
 return p.sort((a,b)=>a-b);
}
const supCount=g=>{const x=supHV(g);return x.h+x.v};
/* 支持の間隔：曲げ（端）→支持→支持→…→曲げ。等間隔の所は実際の割り付け寸法（例 3,682 → 200・821・821…） */
const supGaps=(l,vert)=>{const p=supPos(l,vert);if(!p.length)return[];const e=[0,...p,l],g=[];for(let k=0;k<e.length-1;k++)g.push(Math.round(e[k+1]-e[k]));return g};
/* 各行の直管の向き（3Dと同じ計算を軽く）→ 縦管か横管か */
function legDirs(){
 const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const nrm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l]},add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
 const rot=(v,n,t)=>{const c=Math.cos(t),s=Math.sin(t),k=crs(n,v),d=dot(n,v);return[v[0]*c+k[0]*s+n[0]*d*(1-c),v[1]*c+k[1]*s+n[1]*d*(1-c),v[2]*c+k[2]*s+n[2]*d*(1-c)]};
 const U=st.units,w0=WALLX[U.ws]||WALLX.rb;
 const down=(U.on&&U.s==="wall"&&w0.k==="d")||(U.on&&U.s==="out"&&["d","m"].includes(outExitKey(U.os,U.xs)));
 const ex=down?[0,-1,0]:[1,0,0];let up=[0,1,0];if(Math.abs(dot(ex,up))>0.95)up=[0,0,1];
 const ey=nrm(add(up,ex,-dot(up,ex))),ez=crs(ex,ey);
 const out={},endF={};
 const run=(g,F)=>{let [d,u,r]=F;const rows=legRows(g),ds=[];
  rows.forEach((row,i)=>{ds.push(d);if(!row.a)return;const th=row.a*Math.PI/180,tw=effT(i,rows)*Math.PI/180;
   const b=add(u.map(x=>x*Math.cos(tw)),r,Math.sin(tw)),n=nrm(crs(d,b));d=rot(d,n,th);u=rot(u,n,th);r=rot(r,n,th)});
  out[g]=ds;endF[g]=[d,u,r]};
 run("m",[ex,ey,ez]);
 st.bl.forEach(l=>run(l.id,endF[l.p]||[ex,ey,ez]));
 return out;
}
const isVert=d=>Math.abs(d[1])>0.8;
function supHV(g,dirs){
 dirs=dirs||legDirs();const ds=dirs[g]||[];let h=0,v=0;
 legRows(g).forEach((r,i)=>{const vt=!!(ds[i]&&isVert(ds[i])),n=supPos(r.l,vt).length;if(vt)v+=n;else h+=n});
 return{h,v};
}
function effT(i,rows){rows=rows||LR();const r=rows[i];return(r.o&&i>0)?(effT(i-1,rows)+180)%360:r.t}
/* 分岐管：メイン(st.rows)＋枝の一覧(st.bl)。いま編集している配管が leg */
function normRows(rows,def){
 if(!Array.isArray(rows)||!rows.length)return def;
 return rows.slice(0,60).map(r=>({l:Math.max(0,+r.l||0),a:ANG.includes(+r.a)?+r.a:0,t:normT(r.t),o:!!r.o,...(["up","r","l"].includes(r.lq)?{lq:r.lq}:{})}));
}
/* ✂ 切って分けた配管（kiru.js の st.cut）を戻す・開く・共有の時にも残す（2026-11-20 ユーザー：切った残りが消える） */
function normCut(c){if(!c||!Array.isArray(c.f)||!Array.isArray(c.c))return undefined;const f=normRows(c.f,[]);if(!f.length)return undefined;const L=f.reduce((s,r)=>s+r.l,0),cc=c.c.map(Number).filter(x=>isFinite(x)&&x>0&&x<L).sort((a,b)=>a-b);if(!cc.length)return undefined;return{f,c:cc,i:Number.isInteger(c.i)&&c.i>=-1&&c.i<=cc.length?c.i:-1,p:+c.p>0?Math.min(200,Math.round(+c.p)):0}}
const DEFROWS=side=>[{l:500,a:45,t:side,o:false},{l:800,a:0,t:0,o:false}];
function normBL(arr){
 if(!Array.isArray(arr))return[];
 const ids=new Set(["m"]),out=[];
 arr.slice(0,24).forEach(x=>{
  if(!x||!LEGIDS.includes(x.id)||ids.has(x.id)||!ids.has(x.p))return;
  ids.add(x.id);out.push({id:x.id,p:x.p,s:SIZES[x.s]?x.s:2,ps:SIZES[x.ps]?x.ps:null,rows:normRows(x.rows,DEFROWS(90))});
 });
 return out;
}
st.bl=normBL(st.bl);
let leg="m";
let GUIDE=null;   // 曲げ手順（ベンダー）モード
let GUIDE_H=750;try{GUIDE_H=+localStorage.getItem("pbm_bh")||750}catch(e){}   // ベンダーの台の高さ（床から配管まで）
/* 使うベンダー：曲げ半径R（配管の中心）をサイズごとに持つ。表にないサイズは R=外径×4（4D）。バック＝R×角度/90 */
const BENDERS={
 ta515:{n:"ギアベンダー TA515",sub:"TASCO 青い本体・クランク・三脚・7分〜44（R=4D）",R:{},S:[22.22,25.4,28.58,31.75,38.1,44.45]},
 g4d:{n:"ギア式 直管ベンダー TA515M（ラチェット）",sub:"TASCO 黒いヘッド・ラチェット（17mmのスパナでも）で回す・三脚・7分〜1-1/2（38）・ヘッドはサイズごと（R=4D）",R:{},S:[22.22,25.4,28.58,31.75,38.1]},   /* 2026-12-09 ユーザーの動画（TA515M-8）：7分〜38・45°で450なら44引いて406に印（7分のR=外径×4の引きと同じ） */
 ek:{n:"電動 TA515EK-N",sub:"TASCO 電動・三脚・7/8〜1-1/2（ダイスの刻印R）",R:{"22.22":98,"25.4":101,"28.58":102},S:[22.22,25.4,28.58,31.75,38.1]},
 mb:{n:"手動ミニ TA515MB",sub:"TASCO 直管ミニベンダー・1/2〜1-1/4（R=4D）",R:{},S:[12.7,15.88,19.05,22.22,25.4,28.58,31.75]},
 lev:{n:"レバー式 TA540G",sub:"TASCO 2段式クイックアクションカラーベンダー・3分〜6分（メーカーR）",lev:1,R:{"9.52":23.8,"12.7":38,"15.88":57.2,"19.05":76.2},S:[9.52,12.7,15.88,19.05]},
 levb:{n:"レバー式 TA540B",sub:"TASCO 2段式クイックアクション（青）・4分〜7分・R未確認（仮に外径×4）",lev:1,R:{},S:[12.7,15.88,19.05,22.22],unk:1},
 rb147:{n:"ラチェットベンダー BBK RB-147W",sub:"BBK ラチェット式チューブベンダー（真ん中のシューで押す・正曲げ／逆曲げ）・2分〜6分・なまし銅管専用・寸法出しライン・90°目盛・R未確認（仮に外径×4）",lev:1,rat:1,mk:{f:"ホイールの右ライン",b:"ホイールの左ライン",c:"シューの真ん中の線",fs:"前",bs:"後ろ"},R:{},S:[6.35,9.52,12.7,15.88,19.05],unk:1},
 lv4:{n:"レバー式ベンダー 4分用（L・R・45・0の印）",sub:"銀色・シューに0〜180°の目盛り・レバーに L／R／45 の印・4分専用・R未確認（仮に外径×4）",lev:1,lr:1,mk:{f:"Rマーク",b:"Lマーク",fs:"右（フック側）",bs:"左"},R:{},S:[12.7],unk:1},   /* 2026-12-09 ユーザーの動画（4分のレバー式パイプベンダー）：左から測った＝L・右から＝R・45°は Lと0／Rと0の真ん中 */
 bbk:{n:"レバー式 BBK",sub:"BBK チューブベンダー（レバータイプ）・2分〜6分・Lマーク／Rマーク・R未確認（仮に外径×4）",lev:1,R:{},S:[6.35,9.52,12.7,15.88,19.05],unk:1},
 rat:{n:"ラチェットベンダー TASCO TA512AX",sub:"TASCO ラチェットベンダーセット（真ん中のシューで押す・正曲げ／逆曲げ）・2分〜7分・寸法出しライン・R未確認（仮に外径×4）",lev:1,rat:1,mk:{f:"ホイールの右ライン",b:"ホイールの左ライン",c:"シューの真ん中の線",fs:"前",bs:"後ろ"},R:{},S:[6.35,9.52,12.7,15.88,19.05,22.22],unk:1},
 my:{n:"マイベンダー",sub:"自分でRを入れる・全サイズ",R:{}}};
let RB_REV=false;try{RB_REV=localStorage.getItem("pbm_rbrev")==="1"}catch(e){}   // RB-147W：逆曲げ（逆曲げ用アダプタを付けて使う）
let BENDER="ta515",MYR={};try{const b=localStorage.getItem("pbm_bender");if(BENDERS[b])BENDER=b;MYR=JSON.parse(localStorage.getItem("pbm_myR")||"{}")||{}}catch(e){}
const isStr=D=>{const z=SIZES.find(x=>x[1]===D);return !!z&&z[2]<=4000};   // 4m直管のサイズ（7分〜）
/* 持っているベンダー（設定で登録）。サイズごとに「メイン → 持っている物を上から順」で、そのサイズに使える物を選ぶ */
let BOWN=null;try{BOWN=JSON.parse(localStorage.getItem("pbm_bown")||"null")}catch(e){}if(!Array.isArray(BOWN))BOWN=Object.keys(BENDERS);
const benFits=(k,D)=>k==="my"||(BENDERS[k].S||[]).includes(D);
const benFor=D=>{if(benFits(BENDER,D))return BENDER;return Object.keys(BENDERS).find(k=>k!==BENDER&&BOWN.includes(k)&&benFits(k,D))||null};
const benOn=D=>!!benFor(D);   // 使えるベンダーが無いサイズは標準（外径×4）
const szName=D=>(SIZES.find(x=>x[1]===D)||[""])[0];
const bR=D=>{const k=benFor(D);if(!k)return 4*D;const t=k==="my"?MYR:BENDERS[k].R,v=+t[String(D)];return v>0?v:4*D};
const bRtxt=D=>{const k=benFor(D);if(!k)return "外径×4";if(BENDERS[k].unk)return "R未確認・仮に外径×4";const t=k==="my"?MYR:BENDERS[k].R;return +t[String(D)]>0?"R"+fmt(bR(D)):"外径×4"};
/* TA515 は実物の形で向きが決まっている（上から見て、送りねじを右にすると、ガイド側が奥・シューの丸い所も奥）ので、ダイスの位置は切りかえない */
const dieR=D=>{try{if(D==null&&GUIDE)D=SIZES[legSize(GUIDE.g)][1];if(D!=null&&benFor(D)==="ta515")return true}catch(e){}return DIE_R};
let DIE_R=false;try{DIE_R=localStorage.getItem("pbm_die")==="R"}catch(e){}   // ダイスが後ろから見て右側
const legObj=g=>st.bl.find(l=>l.id===g);
const legRows=g=>g==="m"?st.rows:(legObj(g)||{rows:st.rows}).rows;
const legSize=g=>g==="m"?st.s:(legObj(g)||{s:st.s}).s;
const legName=g=>g==="m"?"メイン":"枝"+g.toUpperCase();
const brOn=()=>st.bl.length>0;
const legIds=()=>["m",...st.bl.map(l=>l.id)];
const kids=g=>st.bl.filter(l=>l.p===g);
const leafSlot=g=>st.bl.length===0?"e":"L"+g;
const leaves=()=>legIds().filter(g=>kids(g).length===0);
const slotName=k=>k==="s"?"起点":k==="e"?"終点":"終点"+k.slice(1).toUpperCase()+"（枝"+k.slice(1).toUpperCase()+"）";
const LEGPAL=["#0d9488","#7c3aed","#0891b2","#4f46e5","#65a30d","#a21caf","#0f766e","#be185d","#1d4ed8","#7e22ce","#047857","#9333ea"];
const drawnKind=()=>st.info.kind==="液"?"液":"ガス";
const defPartner=s=>drawnKind()==="ガス"?Math.max(0,s-2):Math.min(SIZES.length-1,s+2);
const legPS=g=>{const v=g==="m"?st.ps:(legObj(g)||{}).ps;return SIZES[v]?v:defPartner(legSize(g))};
const legLG=g=>drawnKind()==="液"?{liq:legSize(g),gas:legPS(g)}:{liq:legPS(g),gas:legSize(g)};
function setLegKind(g,kind,v){const o=g==="m"?st:legObj(g);if(!o)return;if(kind===drawnKind())o.s=v;else o.ps=v}
const legLen=g=>legRows(g).reduce((a,r)=>a+r.l,0);
const szN=i=>SIZES[i][0];
const fmtM=mm=>IN()?(mm/304.8).toFixed(1)+"ft":(mm/1000).toFixed(2)+"m";
function szSelect(val,on){const sel=document.createElement("select");sel.className="tsz";sel.innerHTML=SIZES.map((z,i)=>`<option value="${i}"${i===val?" selected":""}>${z[0]}</option>`).join("");sel.onchange=()=>on(+sel.value);return sel}
const legColor=g=>g==="m"?"#2563eb":LEGPAL[Math.max(0,st.bl.findIndex(l=>l.id===g))%LEGPAL.length];
const LR=()=>legRows(leg);
let hist=null,hi=0,histT=0;
const save=(merge)=>{
 if(window.cutSync)try{cutSync()}catch(e){}   // ✂ 切って分けた配管（kiru.js）：今の1本の直しを全体へ
 const j=JSON.stringify(st);
 try{localStorage.setItem("pbm1",j)}catch(e){}
 if(!hist||j===hist[hi])return;
 const now=Date.now();
 if(merge&&hi>0&&hi===hist.length-1&&now-histT<1500)hist[hi]=j;
 else{hist.length=hi+1;hist.push(j);hi++;if(hist.length>100){hist.shift();hi--}}
 histT=now;updUndoUI();
};
function updUndoUI(){const u=$("#undoBtn"),r=$("#redoBtn");if(!u||!r)return;u.disabled=!(hist&&hi>0);r.disabled=!(hist&&hi<hist.length-1)}
function histGo(d){
 if(!hist)return;const n=hi+d;if(n<0||n>=hist.length)return;
 hi=n;const o=JSON.parse(hist[hi]);
 st={s:SIZES[o.s]?o.s:2,rows:normRows(o.rows,[{l:500,a:90,t:0,o:false}]),ps:SIZES[o.ps]?o.ps:null,bl:normBL(o.bl),sup:normSup(o.sup),gnd:normGnd(o.gnd),info:normInfo(o.info),goal:normGoal(o.goal),units:normUnits(o.units),bld:normBld(o.bld),bldXf:o.bldXf||null,bldKey:o.bldKey||"",bldHide:!!o.bldHide,bldHideB:o.bldHideB===false?false:undefined,nopipe:!!o.nopipe,scan:o.scan||st.scan,drain:o.drain,rj:o.rj||null,kabe:Array.isArray(o.kabe)?o.kabe:[],dln:o.dln&&typeof o.dln==="object"?o.dln:null,dlOn:o.dlOn&&typeof o.dlOn==="object"?o.dlOn:null,bhid:o.bhid&&typeof o.bhid==="object"?o.bhid:null,cut:normCut(o.cut)};
 if(!legIds().includes(leg))leg="m";
 try{localStorage.setItem("pbm1",JSON.stringify(st))}catch(e){}
 histT=0;sel=0;render();if(T)fitT(true);updUndoUI();
 toast(d<0?"↩️ 1つ前に戻しました":"↪️ 1つ先に進めました");
}
function renderInfo(){
 const i=st.info,z=SIZES[st.s];
 const kind=i.kind==="液"?"💧液管":i.kind==="ガス"?"💨ガス管":"";
 const parts=[i.site&&"🏢 "+i.site,i.line&&"🔢 "+i.line,kind&&kind+" "+z[0]].filter(Boolean);
 const el=$("#stInfo");el.classList.toggle("on",parts.length>0&&LABC.info!==false);
 el.innerHTML="";
 parts.forEach(p=>{const d=document.createElement("div");d.textContent=p;el.appendChild(d)});
}
const cur=g=>{const z=SIZES[legSize(g||leg)];return{D:z[1],lim:z[2]}};
let sel=0,T=null;
/* 👻 残像（2026-11-28 ユーザー：変える前の配管の形を残像で残す・表示／非表示）：斜め・45°などに変える直前の行をとっておき、3Dに薄く出す */
let MJHL=null,MJPV=null;   // ↗ 斜め1本にする2本を3Dで赤く {g,i}（i と i+1）
let GHOST=null;const ghostOn=()=>{try{return localStorage.getItem("pbm_ghost")!=="0"}catch(e){return true}};
function ghostTake(){GHOST={g:leg,rows:JSON.parse(JSON.stringify(LR()))}}

function toast(msg){
 const t=$("#toast");t.textContent=msg;t.style.pointerEvents="";t.classList.add("on");
 clearTimeout(toast._h);toast._h=setTimeout(()=>t.classList.remove("on"),2000);
}
/* 消した直後だけ「↶ 元に戻す」を出す（4秒） */
function toastUndo(msg){
 const t=$("#toast");t.innerHTML=msg+' <button style="margin-left:8px;background:#fbbf24;color:#111827;font-weight:800;border-radius:12px;padding:5px 11px;font-size:13px">↶ 元に戻す</button>';
 t.style.pointerEvents="auto";t.classList.add("on");
 t.querySelector("button").onclick=()=>{histGo(-1);t.classList.remove("on");t.style.pointerEvents=""};
 clearTimeout(toast._h);toast._h=setTimeout(()=>{t.classList.remove("on");t.style.pointerEvents=""},4000);
}

function calc(g){
 g=g||leg;const {D,lim}=cur(g);let cum=0,tot=0;
 const out=legRows(g).map(r=>{const back=bR(D)*r.a/90,shoe=r.l-back;cum+=shoe;tot+=r.l;return{back,shoe,cum,over:tot>lim}});
 return{out,tot,lim};
}

const HID=new Set();
let lastTab={g:"",t:0};
function toggleHide(g){
 if(HID.has(g))HID.delete(g);else HID.add(g);
 renderLegBar();if(T){build3D();T.dirty=true}
 toast(legName(g)+(HID.has(g)?" を非表示にしました（もう一度2回タップで表示）":" を表示しました"));
}
function setAllHid(h){
 HID.clear();if(h)legIds().forEach(g=>HID.add(g));
 renderLegBar();if(T){build3D();T.dirty=true}
 toast(h?"配管をすべて非表示にしました":"配管をすべて表示しました");
}
const szShort=i=>SIZES[i][0].split(" ")[0];
function renderLegBar(){
 if(!legIds().includes(leg))leg="m";
 const box=$("#legbar");box.innerHTML="";
 {const nb=document.createElement("button");nb.className="legundo legnew";nb.innerHTML=APP==="bend"?'<i class="ic ic-nw"></i><small>新規</small>':'<span style="font-size:15px;line-height:1">🆕</span><small>新規</small>';nb.setAttribute("aria-label","新規作成");nb.onclick=openNew;box.appendChild(nb)}
 [["undoBtn","↩️","1つ前に戻る",-1],["redoBtn","↪️","1つ先に進む",1]].forEach(([id,ic,lab,d])=>{
  const b=document.createElement("button");b.className="legundo";b.id=id;if(APP==="bend")b.innerHTML='<i class="ic ic-'+(d<0?"ud":"rd")+'"></i><small>'+(d<0?"戻す":"進む")+'</small>';else b.textContent=ic;b.setAttribute("aria-label",lab);b.onclick=()=>histGo(d);box.appendChild(b);
 });
 updUndoUI();
 if(!brOn()){if(APP!=="bend"){   // 曲げ共有は1本の曲げだけ（分岐管を追加は出さない・2026-11-11 ユーザー。前に作った分岐のデータは今までどおり出す）
  const b=document.createElement("button");b.className="legadd";b.innerHTML=BRI()+"分岐管を追加（メイン → 枝A・枝B）";
  b.onclick=addBranch;box.appendChild(b);}
 }else{
  const wrap=document.createElement("div");wrap.className="legtabs";box.appendChild(wrap);
  let act=null;
  legIds().forEach(g=>{
   const col=legColor(g),b=document.createElement("button");b.className="legtab"+(leg===g?" on":"");
   if(leg===g){b.style.background=col;act=b}else b.style.borderColor=col+"88";
   b.innerHTML=`<i class="dot" style="background:${col}"></i>${legName(g)}<small>${szShort(legSize(g))}</small>`;
   if(HID.has(g))b.classList.add("off");
   b.onclick=()=>{const now=Date.now();
    if(lastTab.g===g&&now-lastTab.t<450){lastTab={g:"",t:0};toggleHide(g)}
    else{lastTab={g,t:now};setLeg(g)}};
   wrap.appendChild(b);
  });
  [["👁 全表示",()=>setAllHid(false)],["🙈 全非表示",()=>setAllHid(true)]].forEach(([t,f])=>{const b=document.createElement("button");b.className="legall";b.textContent=t;b.onclick=f;wrap.appendChild(b)});
  if(act)wrap.scrollLeft=Math.max(0,act.offsetLeft-70);
  const c=document.createElement("button");c.className="legctx";
  if(kids(leg).length){c.classList.add("del");c.textContent="🗑 "+legName(leg)+"の先の分岐を削除";c.onclick=removeBranch}
  else{
   const used=new Set(st.bl.map(l=>l.id)),fr=LEGIDS.filter(x=>!used.has(x));
   c.innerHTML=BRI()+legName(leg)+"の先に分岐を追加"+(fr.length>=2?"（→ 枝"+fr[0].toUpperCase()+"・枝"+fr[1].toUpperCase()+"）":"");
   c.onclick=addBranch;
  }
  box.appendChild(c);
 }
 $("#sz").value=legSize(leg);
}
function setLeg(g){if(leg===g)return;leg=g;sel=0;render();if(T){T.dirty=true;focusLeg(g)}}
/* 選んだ配管が全体に映るようにカメラを動かす（向きはそのまま） */
function focusLeg(g){
 if(!T||!T.legBox||!T.legBox[g])return;
 const V=THREE.Vector3,b=T.legBox[g],c=b.getCenter(new V()),sz=b.getSize(new V());
 const e=Math.max(sz.x,sz.y,sz.z,600);
 const d=(e/2)/Math.tan(THREE.MathUtils.degToRad(T.cam.fov/2))*1.8;
 const t0=T.tg.clone(),d0=T.dist,s0=performance.now();
 cancelAnimationFrame(focusLeg.h);
 const step=()=>{const k=Math.min(1,(performance.now()-s0)/750),q=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;T.tg.copy(t0).lerp(c,q);T.dist=d0+(d-d0)*q;T.dirty=true;if(k<1)focusLeg.h=requestAnimationFrame(step)};
 step();
}
function addBranch(){
 const g=leg;if(kids(g).length)return;
 const used=new Set(st.bl.map(l=>l.id)),free=LEGIDS.filter(x=>!used.has(x));
 if(free.length<2){toast("これ以上は増やせません");return}
 const [a,b]=free,sz=Math.max(0,legSize(g)-1),u=st.units,gk=leafSlot(g);
 st.bl.push({id:a,p:g,s:sz,rows:DEFROWS(90)},{id:b,p:g,s:sz,rows:DEFROWS(270)});
 [a,b].forEach(id=>{u["L"+id]=u[gk]||"";u["wL"+id]=u["w"+gk];u["oL"+id]=u["o"+gk];u["xL"+id]=u["x"+gk];u["cL"+id]=u["c"+gk]});
 st.units=normUnits(u);
 sel=0;save();render();if(T){build3D();fitT()}
 toast("🔀 "+legName(g)+"の先に枝"+a.toUpperCase()+"・枝"+b.toUpperCase()+"を追加しました");
}
function askConfirm(msg,okLabel,cb){
 $("#cfMsg").textContent=msg;$("#cfOk").textContent=okLabel;
 $("#cfOk").onclick=()=>{$("#cfOv").classList.remove("on");cb()};
 $("#cfOv").classList.add("on");
}
$("#cfNo").onclick=()=>$("#cfOv").classList.remove("on");
$("#cfOv").addEventListener("click",e=>{if(e.target.id==="cfOv")$("#cfOv").classList.remove("on")});
function removeBranch(){
 const g=leg,sub=new Set(),walk=x=>kids(x).forEach(k=>{sub.add(k.id);walk(k.id)});walk(g);
 if(!sub.size)return;
 askConfirm(legName(g)+"の先の分岐管を削除しますか？\n"+[...sub].map(legName).join("・")+" の入力と機器も消えます。","🗑 削除する",()=>{
  st.bl=st.bl.filter(l=>!sub.has(l.id));
  const u=st.units;[...sub].forEach(id=>["L","wL","oL","xL","cL"].forEach(p=>delete u[p+id]));
  st.units=normUnits(u);
  sel=0;save();render();if(T){build3D();fitT()}
  toast("分岐管を削除しました（↩️で元に戻せます）");
 });
}

$("#sz").innerHTML='<optgroup label="コイル管 20m">'+SIZES.slice(0,5).map((z,i)=>`<option value="${i}">${z[0]}</option>`).join("")+'</optgroup><optgroup label="直管 4m">'+SIZES.slice(5).map((z,i)=>`<option value="${i+5}">${z[0]}</option>`).join("")+"</optgroup>";
$("#sz").value=st.s;
$("#sz").onchange=e=>{const v=+e.target.value;if(leg==="m")st.s=v;else legObj(leg).s=v;save();renderLegBar();upd()};

function render(){
 renderLegBar();
 const box=$("#rows");box.innerHTML="";
 sel=clamp(sel,0,LR().length-1);
 try{selAct()}catch(e){}
 LR().forEach((r,i)=>{
  const el=document.createElement("div");el.className="row";
  el.innerHTML=`<div class="m"><b>${nm(i)}</b><input inputmode="numeric" pattern="[0-9]*" value="${uVal(r.l)}" aria-label="配管長mm"><button class="ang" aria-label="角度"${r.a?` style="background:${ANGC[r.a]};color:#fff"`:""}>${r.a?r.a+"°":"直管"}</button><button class="twb${r.a?"":" off"}" ${r.a?"":"disabled"} aria-label="曲げ向きを配管の視点で決める">${r.a?dirIco(effT(i))+`<span class="twt">${dirShort2(effT(i))}</span>`:dirIco(0,true)}</button><button class="del" aria-label="削除">🗑️</button></div>${r.a?gaugeHTML(effT(i)):""}<div class="inf"></div>`;
  const ib=document.createElement("button");ib.className="ins";ib.textContent="＋曲げ";ib.setAttribute("aria-label","この上に曲げを追加");
  ib.onpointerdown=e=>e.stopPropagation();ib.onclick=e=>{e.stopPropagation();insertRow(i)};el.appendChild(ib);
  const inp=el.querySelector("input");
  el.addEventListener("pointerdown",()=>{if(sel!==i){sel=i;upd()}});
  inp.oninput=()=>{r.l=Math.max(0,uParse(inp.value)||0);save(true);upd()};
  inp.onfocus=()=>{sel=i;upd();inp.select()};
  if(typeof calcAttach==="function"){const W=calcAttach.W||(calcAttach.W=new WeakMap());calcAttach(inp,()=>W.get(r),e=>W.set(r,e),()=>calcRem(LR().reduce((c,x,j)=>j===i?c:c+x.l,0)),el)}
  el.querySelector(".ang").onclick=()=>{sel=i;r.a=ANG[(ANG.indexOf(r.a)+1)%ANG.length];save();render()};
  const tb=el.querySelector(".twb");if(tb&&r.a)tb.onclick=e=>{e.stopPropagation();sel=i;openDirView(i)};
  const gi=el.querySelector(".gauge input");
  if(gi){
   gi.addEventListener("pointerdown",e=>{e.stopPropagation();if(sel!==i){sel=i;upd()}});
   gi.oninput=()=>{let v=+gi.value;const m=Math.round(v/45)*45;if(Math.abs(v-m)<=6)v=m;gi.value=v;
    r.t=normT(v);r.o=false;el.querySelector(".twb").innerHTML=dirIco(r.t)+`<span class="twt">${dirShort2(r.t)}</span>`;el.querySelector(".gval").textContent=dirName(r.t);sel=i;save(true);upd()};
  }
  el.querySelector(".del").onclick=()=>{const nn=nm(i);if(LR().length>1)LR().splice(i,1);else LR()[0]={l:0,a:0,t:0};save();render();if(T)fitT();toastUndo(nn+" を削除しました")};
  box.appendChild(el);
 });
 upd();lfUpd();
}

function gaugeHTML(t){
 const ticks=Array.from({length:9},(_,k)=>`<i style="left:${k*12.5}%"></i>`).join("");
 const labs=["上","右上","右","右下","下","左下","左","左上","上"].map((n,k)=>`<span style="left:${k*12.5}%">${n}</span>`).join("");
 return `<div class="gauge"><div class="ghead">向き <b class="gval">${dirName(t)}</b></div><div class="gbox"><div class="gtrk">${ticks}</div><input type="range" min="0" max="360" step="1" value="${normT(t)}" aria-label="曲げる向き"></div><div class="glab">${labs}</div></div>`;
}
function insertRow(i){
 const rows=LR(),old=rows[i].l,half=Math.round(old/2);
 rows.splice(i,0,{l:half,a:90,t:0,o:false});
 rows[i+1].l=old-half;
 sel=i;save();render();if(T)T.dirty=true;
 toast(nm(i)+" に曲げを入れました（前後の長さは半分ずつ）");
}
/* 曲げ共有：液管のサイズを上の配管サイズのとなりで選ぶ（2026-12-04 ユーザー：液管のサイズは残して・送る時に分かる方がいい・どこで変えるの？）。ガス管＝#sz、液管＝#psz（今の配管 leg の相手のサイズ） */
function pszSync(){const e=$("#psz");if(!e||APP!=="bend")return;if(!e.options.length){e.innerHTML=SIZES.map((z,i)=>`<option value="${i}">液 ${szShort(i)}</option>`).join("");e.onchange=()=>{setLegKind(leg,drawnKind()==="液"?"ガス":"液",+e.value);save();upd();toast("液管 "+szShort(+e.value)+" にしました（送る時に一緒に出ます）")};e.hidden=false}
 const z=legLG(leg),v=drawnKind()==="液"?z.gas:z.liq;e.value=v;[...e.options].forEach((o,i)=>o.textContent=(drawnKind()==="液"?"ガス ":"液 ")+szShort(i));const k=drawnKind()==="液"?"液 ":"ガス ";$("#sz").querySelectorAll("option").forEach(o=>{const i=+o.value;if(SIZES[i])o.textContent=k+szShort(i)})}   // ガス管の欄にも「ガス」（2026-12-04 ユーザー）
function upd(){try{pszSync()}catch(e){}
 const c=calc(),DS=st.sup.on?(legDirs()[leg]||[]):[];
 [...$("#rows").children].forEach((el,i)=>{
  const o=c.out[i],r=LR()[i];
  el.classList.toggle("over",o.over);el.classList.toggle("sel",i===sel);
  el.querySelector(".inf").innerHTML=EZ?ezInf(o,r,i):(
   `<span class="${o.shoe<0?"neg":""}">${RI("shoe")}シュー<b>${fmt(o.shoe)}</b></span><span>${RI("cum")}累計<b>${fmt(o.cum)}</b></span>`+
   (r.a?`<span>${RI("pull")}引き<b>${fmt(o.back)}</b></span>`:"")+(r.a>=180?`<span>${RI("uw")}U幅<b>${fmt(8*cur().D)}</b></span>`:"")+(r.o&&r.a?`<span>${RI("ofs")}差<b>${fmt(r.l*Math.sin(r.a*Math.PI/180))}</b></span><span>↩️反対向き自動</span>`:"")+ofsInf(i)+mjBtn(i)+cvBtn(i,o)+(st.sup.on&&supPos(r.l,!!(DS[i]&&isVert(DS[i]))).length?`<span><img alt="" src="${$("#supBtn img").src}" style="width:1.3em;height:1.3em;vertical-align:-0.32em;margin-right:2px">${DS[i]&&isVert(DS[i])?"縦":"横"}<b>${supPos(r.l,!!(DS[i]&&isVert(DS[i]))).length}</b></span><span style="flex-basis:100%">↔間隔 <b>${supGaps(r.l,!!(DS[i]&&isVert(DS[i]))).map(fmt).join(" ・ ")}</b></span>`:"")+(o.over?`<span class="w">⚠️定尺超え</span>`:""));
 });
 const over=c.tot>c.lim;
 $("#tot").className="tot"+(over?" over":"");
 const gl=st.goal||0,df=gl-c.tot;
 $("#tot").innerHTML=(brOn()?`<small>${legName(leg)}</small><br>`:"")+`📏<b>${fmt(c.tot)}</b>/${fmt(c.lim)}`+(over?`<br><b style="color:#dc2626">⚠️${fmt(c.tot-c.lim)}オーバー</b>`:`<br><span style="color:#15803d">残り<b>${fmt(c.lim-c.tot)}</b></span>`)+(gl?`<br>🎯<b>${fmt(gl)}</b> ${df>0?"あと"+fmt(df):df===0?"ぴったり✅":"超過"+fmt(-df)}`:"");
 $("#bar").className="bar"+(over?" over":"");
 $("#bar i").style.width=Math.min(100,c.tot/c.lim*100)+"%";
 renderInfo();updSupUI();ezUpd();
 if(T){build3D();T.dirty=true}
}

/* 曲げを追加：今の先端（最後の行）の終わりで曲げて、その先に直管を足す。先端はいつも真っ直ぐ */
function addBend(){
 const rows=LR(),last=rows[rows.length-1];
 if(last&&!last.a&&T){const bi=rows.length-1;sel=bi;render();
  setTimeout(()=>openDirView(bi,{add:true}),60);   // 曲げと次の直管は、カメラが寄り終わってから出す
 }else{rows.push({l:500,a:0,t:0,o:false});sel=rows.length-1;save();render();if(T)fitT(true)}
 $("#rows").lastElementChild.scrollIntoView({block:"nearest",behavior:"smooth"});
}
/* 曲げ共有（くわしい表示）：「曲げを追加」で「曲げを1つ足す／長さだけ先にメモ」を選ぶ（2026-11-16 ユーザー：長さだけ先にメモのボタンはいらない・曲げ追加で選べるように） */
$("#add").onclick=()=>{if(APP==="bend"&&!EZ&&$("#lfOpen")){const n=T?LR().slice(0,-1).filter(r=>!r.a).length:0;   /* まっすぐの所の角度を決める（前の「角度」のボタン）もここで選ぶ（2026-11-17 ユーザー：角度と曲げの追加は一緒の機能） */
 sheetMsg('<b style="font-size:16px">曲げを追加</b>',[["曲げを1つ足す（向きを決める）",addBend,"#0b67c2","#fff"],...(window.egOpen?[["⭐ おすすめ：✏️ 描いて曲げ（指でなぞる）",()=>egOpen(),"#f59e0b","#fff"]]:[]),...(n?[["角度を決める（まっすぐの所 "+n+"か所）",()=>$("#lfAng").click(),"#0b67c2","#fff"]]:[]),["長さだけ先にメモ（角度はあとで決める）",()=>$("#lfOpen").click()],["やめる"]])}
 else if(APP==="bend"&&EZ&&document.documentElement.dataset.solo&&window.egOpen)sheetMsg('<b style="font-size:16px">どうやって曲げを作る？</b>',[["🔢 数字で入れる（1つずつ）",addBend,"#0b67c2","#fff"],["⭐ おすすめ：✏️ 絵を描いて入れる（指でなぞる）",()=>egOpen(),"#f59e0b","#fff"],["やめる"]]);   /* 曲げアプリの入口：描いて曲げは「＋ 曲げを作る」の中（2026-12-04 ユーザー：曲げ追加の中に描いて曲げを入れた方がシンプル） */
 else addBend()};

/* ---------- 3D ---------- */
function initT(){
 const cv=$("#cv");
 const rd=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true});
 rd.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 const sc=new THREE.Scene();rd.setClearColor(0x000000,0);
 const cam=new THREE.PerspectiveCamera(45,1,1,1e6);
 sc.add(new THREE.HemisphereLight(0xffffff,0x8fb4d4,0.95));
 const l1=new THREE.DirectionalLight(0xffffff,0.9);l1.position.set(1,2,1.4);sc.add(l1);
 const l2=new THREE.DirectionalLight(0xbfdcff,0.5);l2.position.set(-1.5,.6,-1);sc.add(l2);
 const grp=new THREE.Group();sc.add(grp);
 const bgrp=new THREE.Group();sc.add(bgrp);   // 曲げ手順のベンダー模型（世界に固定）
 const gs=new THREE.Scene(),gcam=new THREE.PerspectiveCamera(40,1,0.1,50);
 const gax=(dir,color,txt)=>{
  const mt=new THREE.MeshBasicMaterial({color});
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,1,10),mt);
  sh.position.copy(dir).multiplyScalar(.5);sh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);gs.add(sh);
  const cn=new THREE.Mesh(new THREE.ConeGeometry(.15,.3,12),mt);
  cn.position.copy(dir).multiplyScalar(1.12);cn.quaternion.copy(sh.quaternion);gs.add(cn);
  const lb=label(txt,.6,"#ffffffdd","#"+color.toString(16).padStart(6,"0"));lb.position.copy(dir).multiplyScalar(1.65);gs.add(lb);
 };
 gax(new THREE.Vector3(1,0,0),0xdc2626,"前");gax(new THREE.Vector3(0,1,0),0x16a34a,"上");gax(new THREE.Vector3(0,0,1),0x2563eb,"右");
 gs.add(new THREE.Mesh(new THREE.SphereGeometry(.1,10,8),new THREE.MeshBasicMaterial({color:0x64748b})));
 T={rd,sc,cam,grp,bgrp,gs,gcam,w:1,h:1,vi:0,th:.8,ph:1.1,dist:1000,tg:new THREE.Vector3(),ext:1000,center:new THREE.Vector3(),dirty:true};

 const ptrs=new Map();let pm=null,pd=0;
 const snap=()=>{const a=[...ptrs.values()];if(a.length===2){pm={x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2};pd=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1}};
 const pan=(dx,dy)=>{
  cam.updateMatrix();
  const rt=new THREE.Vector3().setFromMatrixColumn(cam.matrix,0),up=new THREE.Vector3().setFromMatrixColumn(cam.matrix,1);
  const k=T.dist*0.0016;
  T.tg.addScaledVector(rt,-dx*k).addScaledVector(up,dy*k);
 };
 let lp=null;   // 建物・障害物：長押し（または動かすモードで箱にタッチ）→ 指で動かす
 cv.addEventListener("pointerdown",e=>{if(e.isPrimary)ptrs.clear();try{cv.setPointerCapture(e.pointerId)}catch(x){}ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});snap();
  clearTimeout(lp&&lp.t);lp=null;if(ptrs.size!==1||GUIDE||typeof pickBld!=="function"||APP!=="zumen")return;
  const x=e.clientX,y=e.clientY,bi=pickBld(x,y);if(bi<0)return;
  if(BMODE===bi){bldDragStart(bi,x,y);return}
  lp={x,y,t:setTimeout(()=>{if(lp&&ptrs.size===1){bldDragStart(bi,lp.x,lp.y);try{navigator.vibrate&&navigator.vibrate(30)}catch(err){}}},450)}});
 const end=e=>{ptrs.delete(e.pointerId);snap();clearTimeout(lp&&lp.t);lp=null;if(BDRAG&&ptrs.size===0)bldDragEnd()};
 cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);cv.addEventListener("lostpointercapture",e=>{if(ptrs.has(e.pointerId))end(e)});
 cv.addEventListener("pointermove",e=>{
  const p=ptrs.get(e.pointerId);if(!p)return;
  const ox=p.x,oy=p.y;p.x=e.clientX;p.y=e.clientY;
  if(lp&&Math.hypot(p.x-lp.x,p.y-lp.y)>8){clearTimeout(lp.t);lp=null}
  if(BDRAG){if(ptrs.size===1)bldDragMove(p.x,p.y);return}
  if(ptrs.size===1){
   const dx=p.x-ox,dy=p.y-oy;
   if(e.buttons&2||e.shiftKey)pan(dx,dy);
   else{T.th-=dx*0.008;T.ph=clamp(T.ph-dy*0.008,0.05,3.09)}
  }else if(ptrs.size===2){
   const a=[...ptrs.values()];
   const m={x:(a[0].x+a[1].x)/2,y:(a[0].y+a[1].y)/2},d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y)||1;
   T.dist=clamp(T.dist*pd/d,T.ext*0.05,T.ext*20);
   pan(m.x-pm.x,m.y-pm.y);pm=m;pd=d;
  }
  T.dirty=true;
 });
 cv.addEventListener("wheel",e=>{e.preventDefault();T.dist=clamp(T.dist*Math.exp(e.deltaY*0.001),T.ext*0.05,T.ext*20);T.dirty=true},{passive:false});
 cv.addEventListener("contextmenu",e=>e.preventDefault());
 /* スマホで3Dを回転・拡大している最中に、画面全体が引っ張られてスクロール／拡大しないようにする */
 ["#cv","#dirOv","#gdGrab","#chip","#supPill","#tools"].forEach(q=>{const el=$(q);if(!el)return;
  el.addEventListener("touchmove",e=>{if(e.cancelable)e.preventDefault()},{passive:false});
  if(q==="#cv")el.addEventListener("touchstart",e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false})});
 ["gesturestart","gesturechange"].forEach(t=>document.addEventListener(t,e=>{if(e.target&&e.target.closest&&e.target.closest("#stage"))e.preventDefault()},{passive:false}));
 new ResizeObserver(sizeT).observe($("#stage"));
 loop();
}

/* 右のボタンを縦1列にギリギリ収まる大きさにする */
function fitTools(){
 const t=$("#tools");if(!t)return;
 const n=t.querySelectorAll(".hb").length,full=$("#stage").classList.contains("full"),mx=full?42:36;
 const avail=t.clientHeight;if(!avail||!n)return;
 let g=6,sz=Math.floor((avail-g*(n-1))/n);
 if(sz<mx){g=4;sz=Math.floor((avail-g*(n-1))/n)}
 sz=Math.max(22,Math.min(mx,sz));
 t.style.setProperty("--hb",sz+"px");t.style.setProperty("--hg",g+"px");
}
window.addEventListener("resize",()=>setTimeout(fitTools,50));
setTimeout(fitTools,0);
function sizeT(){
 fitTools();
 const cv=$("#cv"),w=cv.clientWidth,h=cv.clientHeight;
 if(!T||!w||!h)return;
 T.w=w;T.h=h;
 T.rd.setSize(w,h,false);T.cam.aspect=w/h;T.cam.updateProjectionMatrix();T.dirty=true;
 if(DV&&(!EZ||DV.ez===3))setTimeout(()=>{if(DV){placeDirCam();drawDial()}},30);   // 向きを決める画面の全体図の位置を合わせ直す（かんたんは STEP 3・くわしくは向き画面）
}

const NOPSIG=JSON.stringify([{l:300,a:0,t:0,o:false}]);
function frameFor(ex,hint){
 ex=ex.clone().normalize();
 let up=new THREE.Vector3(0,1,0);if(Math.abs(ex.dot(up))>0.95)up=hint&&Math.hypot(hint[0],hint[1])>0.5?new THREE.Vector3(hint[0],0,hint[1]):new THREE.Vector3(0,0,1);
 const ey=up.clone().addScaledVector(ex,-up.dot(ex)).normalize();
 return{ex,ey,ez:ex.clone().cross(ey)};
}
function rbox(sx,sy,sz,r){
 try{
  const sh=new THREE.Shape(),x=sx/2,y=sz/2;
  sh.moveTo(-x+r,-y);sh.lineTo(x-r,-y);sh.quadraticCurveTo(x,-y,x,-y+r);sh.lineTo(x,y-r);sh.quadraticCurveTo(x,y,x-r,y);
  sh.lineTo(-x+r,y);sh.quadraticCurveTo(-x,y,-x,y-r);sh.lineTo(-x,-y+r);sh.quadraticCurveTo(-x,-y,-x+r,-y);
  const g=new THREE.ExtrudeGeometry(sh,{depth:sy,bevelEnabled:false,curveSegments:6});
  g.rotateX(-Math.PI/2);g.center();return g;
 }catch(e){return new THREE.BoxGeometry(sx,sy,sz)}
}
function makeUnit(type,opt){
 opt=opt||{};
 const g=new THREE.Group();let tg=g;
 const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:.1});
 const put=(geo,x,y,z,c)=>{const m=new THREE.Mesh(geo,M(c));m.position.set(x,y,z);tg.add(m);return m};
 const edge=(m,geo)=>{try{m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo,25),new THREE.LineBasicMaterial({color:0x1f2937})))}catch(e){}};
 const bx=(sx,sy,sz,x,y,z,c)=>{const geo=new THREE.BoxGeometry(sx,sy,sz),m=put(geo,x,y,z,c);if(Math.min(sx,sy,sz)>12)edge(m,geo);return m};
 const rb=(sx,sy,sz,r,x,y,z,c)=>{const geo=rbox(sx,sy,sz,r),m=put(geo,x,y,z,c);edge(m,geo);return m};
 const cyl=(r,hh,x,y,z,c,sg)=>put(new THREE.CylinderGeometry(r,r,hh,sg||24),x,y,z,c);
 const WH=0xf1f5f9,DK=0x334155,MD=0x94a3b8;
 let name="",top=0,cx=0;
 if(type==="out"){
  /* 自然な向きで作る：幅Wはx、奥行Dはz（正面=+z）、床=y0。配管口Pnは機種・選んだ位置で決まる。
     最後に「配管口が原点、配管の向きが+x」になるように箱ごと回す */
  const om=OUTM[opt.om]||OUTM.room,W=om.w,H=om.h,D=om.d,B=0,X=0,top0=H,FZ=D/2;
  const xk=outExitKey(opt.om,opt.ox),Pn=outPort(opt.om,xk),RB=OUT_R[xk];
  const R=v=>[v[0]*RB[0][0]+v[1]*RB[1][0]+v[2]*RB[2][0],v[0]*RB[0][1]+v[1]*RB[1][1]+v[2]*RB[2][1],v[0]*RB[0][2]+v[1]*RB[1][2]+v[2]*RB[2][2]];
  const body=new THREE.Group();g.add(body);tg=body;
  body.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...RB[0]),new THREE.Vector3(...RB[1]),new THREE.Vector3(...RB[2])));
  {const q=R(Pn);body.position.set(-q[0],-q[1],-q[2])}
  name=om.n;
  {const q=R([0,H+(om.hi?267:om.f==="top"?60:0)-Pn[1],0]),q0=R([-Pn[0],0,-Pn[2]]);cx=q[0]+q0[0];top=q[1]+q0[1];opt.cz=q[2]+q0[2]}
  rb(W,H,D,Math.min(24,D/8),X,H/2,0,om.hi?0xe7e5df:WH);bx(W*.94,40,D*.9,X,B-20,0,0x475569);
  const fan=(fx,fy,fz,r,face)=>{
   if(face==="front"){ // 正面(+z)向き
    const c=cyl(r,8,fx,fy,FZ+2,DK,40);c.rotation.x=Math.PI/2;
    put(new THREE.TorusGeometry(r,6,6,40),fx,fy,FZ+5,MD);
    bx(r*2,6,6,fx,fy,FZ+9,MD);bx(6,r*2,6,fx,fy,FZ+9,MD);
    const q=r*1.25;bx(q*2,5,5,fx,fy+q,FZ+4,MD);bx(q*2,5,5,fx,fy-q,FZ+4,MD);
   }else{ // 上向き
    cyl(r,8,fx,fy,fz,DK,40);
    const ring=put(new THREE.TorusGeometry(r,6,6,40),fx,fy+2,fz,MD);ring.rotation.x=Math.PI/2;
    bx(r*2,6,6,fx,fy+6,fz,MD);bx(6,6,r*2,fx,fy+6,fz,MD);
   }
  };
  if(om.hi){ // 日立 フレックスマルチ（2026-11-17 ユーザーの写真）：上に背の高いファンガード2つ・正面は左の上下2枚＋右の細い板・横と後ろは熱交換器
   const r=Math.min(D*.46,W/4*.92),gh=267;
   for(const s of[-1,1]){const fx=X+s*W/4;
    put(new THREE.CylinderGeometry(r*1.07,r*.93,gh,40),fx,top0+gh/2,0,0xe7e5df);   // ガード（上が少し広い）
    put(new THREE.TorusGeometry(r*1.05,10,8,40),fx,top0+gh-4,0,0xd6d3cc).rotation.x=Math.PI/2;
    cyl(r*.97,6,fx,top0+gh,0,DK,40);bx(r*1.9,6,6,fx,top0+gh+4,0,MD);bx(6,6,r*1.9,fx,top0+gh+4,0,MD);
    bx(W/2-14,12,D-30,fx,top0+6,0,0xe7e5df)}   // 上の板（2枚）
   const xr=X+W/2-W*.27,C=0x64748b;   // 右の細い板の境
   bx(6,H-60,4,xr,B+H/2,FZ+2,C);bx(xr-(X-W/2),6,4,(X-W/2+xr)/2,B+H*.52,FZ+2,C);
   bx(W*.16,26,4,X-W/2+(xr-(X-W/2))*.5,B+H*.83,FZ+3,0x1f2937);bx(W*.1,16,4,X-W/2+(xr-(X-W/2))*.5,B+H*.6,FZ+3,0x475569);   // 名前の札
   for(let i=0;i<3;i++){const c=cyl(i<2?32:20,6,X-W/2+90+i*70,B+150,FZ+3,MD,20);c.rotation.x=Math.PI/2}   // 左下の電線の穴
   bx(110,90,4,X-W/2+120,B+70,FZ+3,MD);bx(70,90,4,X-W/2+240,B+70,FZ+3,MD);   // 配管の取出口（角穴）
   for(let i=0;i<22;i++){const y=B+50+i*(H-100)/21;bx(6,6,D*.88,X+W/2+1,y,0,0x475569);bx(6,6,D*.88,X-W/2-1,y,0,0x475569);bx(W*.92,6,6,X,y,-FZ-1,0x475569)}   // 熱交換器
   bx(W*.94,50,6,X,B-25,FZ*.92,0x1f2937);
  }else if(om.f==="front"){
   const r=Math.min(om.nf===2?290:330,W*.38,H*(om.nf===2?.17:.3));
   for(let i=0;i<om.nf;i++){
    const y=om.nf===2?B+H*(i?.25:.72):B+H*.55;
    fan(X,y,0,r,"front");
   }
   // 左右の側面と背面は吸込みスリット
   for(let i=0;i<10;i++){const y=B+40+i*(H-80)/9;bx(6,5,D*.8,X-W/2-1,y,0,MD);bx(W*.8,5,6,X,y,-FZ-1,MD)}
  }else{
   const nf=om.nf,r=Math.min(D,W/nf)*.4;
   for(let i=0;i<nf;i++)fan(nf===1?X:X+(i?1:-1)*W*.25,top0+2,0,r,"top");
   for(let i=0;i<16;i++){const y=B+60+i*(H-120)/15;bx(W*.9,5,6,X,y,FZ+1,MD);bx(W*.9,5,6,X,y,-FZ-1,MD)}
   for(let i=0;i<14;i++){const y=B+60+i*(H-120)/13;bx(6,5,D*.85,X-W/2-1,y,0,MD)}
   if(om.ghp){bx(W*.4,H*.5,6,X+W*.1,B+H*.3,FZ+3,0xcbd5e1);bx(W*.5,200,6,X,B+H*.78,FZ+3,0xfacc15)}
  }
  // 正面の目印：正面の上端に赤い帯
  bx(W*.5,18,6,X,H-45,FZ+3,0xdc2626);
  // 配管の接続部（バルブカバー）：配管口のまわりの面
  if(opt.om==="room"){ // 右側面のカバーから出て、側面に沿って後ろ向きに伸びる
   const[px,py,pz]=Pn;
   bx(8,200,200,W/2+3,py,pz,MD);
   const st=cyl(15,px-W/2,W/2+(px-W/2)/2,py,pz,0xb8860b,16);st.rotation.z=Math.PI/2;
  }else{const[px,py,pz]=Pn,hz=Math.max(40,Math.min(80,D/2+pz-6,D/2-pz-6)),hh=Math.min(100,py*.5+60);
   if(xk==="s")bx(8,hh*2,hz*2,px+3,py,pz,MD);
   else if(xk==="f"||xk==="l")bx(hz*2,hh*2,8,px,py,pz+3,MD);
   else if(xk==="b")bx(hz*2,hh*2,8,px,py,pz-3,MD);
   else bx(hz*2,8,hz*2,px,py-3,pz,MD)}
  tg=g;
 }else if(type==="cas"){
  const m=unitSide(true),X=-520,Z=-m*310,Y0=-35,CU=0xc2703a,BR=0xb8860b;
  name="天カセ（4方向） 配管:"+sideName(m);cx=X;top=Y0+125;
  bx(840,250,840,X,Y0,Z,0x9ca3af);rb(950,46,950,46,X,Y0-148,Z,WH);
  bx(560,4,560,X,Y0-173,Z,0xdfe3e8);
  for(let i=-4;i<=4;i++){bx(540,2,5,X,Y0-176,Z+i*60,MD);bx(5,2,540,X+i*60,Y0-176,Z,MD)}
  bx(700,5,70,X,Y0-174,Z+390,DK);bx(700,5,70,X,Y0-174,Z-390,DK);bx(70,5,700,X+390,Y0-174,Z,DK);bx(70,5,700,X-390,Y0-174,Z,DK);
  // 冷媒配管の接続口（角の出っ張り）。配管の起点＝選んだ配管の先端
  bx(120,160,200,-80,-10,0,0xd5dbe3);
  const thick=opt.kind!=="液",rA=thick?13:8,rB=thick?8:13,zB=-m*72;
  [[rA,0],[rB,zB]].forEach(([r,z])=>{
   const s=cyl(r,80,-40,0,z,CU,16);s.rotation.z=Math.PI/2;
   const n=cyl(r*1.6,16,-8,0,z,BR,6);n.rotation.z=Math.PI/2;
  });
  // ドレン口（反対側の角）
  const zd=-m*620;opt.dr={p:[-100,Y0-70,zd],d:[-1,0,0]};   // ドレン配管の始まり（ドレン口の先）
  bx(70,90,100,-95,Y0-70,zd,0xd5dbe3);
  const dr=cyl(16,80,-60,Y0-70,zd,0x9ca3af,16);dr.rotation.z=Math.PI/2;
 }else if(type==="cas2"){
  /* メーカー機種の天井カセット。自然な向き：長手=x、配管は+x側の端面から+xへ出る。天井面=y0。 */
  const md=CAS2M[opt.mm]||CAS2M["56"],sd=st.units.flip?-1:1,Lb=md.L,Wb=md.W,HB=md.H,TOP=md.top,YT=TOP+420,yH=md.nk;
  const gas=opt.kind!=="液",G0={z:md.gas.z*sd,y:md.gas.y},L0={z:md.liq.z*sd,y:md.liq.y},D0r={z:md.dr.z*sd,y:md.dr.y},sel=gas?G0:L0;
  const PX=Lb/2-(md.pin||0),Pn=[PX+60,sel.y,sel.z];
  const body=new THREE.Group();g.add(body);tg=body;body.position.set(-Pn[0],-Pn[1],-Pn[2]);
  const CU=0xc2703a,BRS=0xb8860b,OR=0xf97316,RD=0xdc2626,mkN=(CAS2_MAKERS.find(x=>x[0]===md.mk)||["",""])[1];
  name=mkN+" "+md.kind+" "+md.n;cx=-Pn[0];top=TOP+430-Pn[1];opt.cz=-Pn[2];
  if(md.pv){const sh=new THREE.Shape();md.pv.forEach(([px,py],i)=>{const u=py-Lb/2,v=sd*(Wb/2-px);i?sh.lineTo(u,v):sh.moveTo(u,v)});   // 本体（天井裏）：角の欠けた形
   const geo=new THREE.ExtrudeGeometry(sh,{depth:HB,bevelEnabled:false});geo.rotateX(Math.PI/2);const m=put(geo,0,TOP,0,0x9ca3af);edge(m,geo)}
  else bx(Lb,HB,Wb,0,TOP-HB/2,0,0x9ca3af);                                                      // 本体（天井裏）
  if(!md.bi)rb(md.pa,md.pt,md.pb,20,0,-md.pt/2,0,WH);                                                  // パネル
  const py=-md.pt-2,sl=(lx,lz,x,z,rx,rz)=>{bx(lx,5,lz,x,py,z,DK);const f=bx(lx*.97,6,lz*.97+8,x,py-5,z,0xf8fafc);if(rx)f.rotation.x=rx;if(rz)f.rotation.z=rz};
  if(md.kind==="4方向"){const q=md.pa/2-80,ln=md.pa*.6;sl(ln,60,0,q,0.5);sl(ln,60,0,-q,-0.5);sl(60,ln,q,0,0,-0.5);sl(60,ln,-q,0,0,0.5);   // 4辺の吹出口：ルーバーは外側へ斜め下
   bx(md.pa*.5,4,md.pb*.5,0,py+1,0,0xdfe3e8);for(let i=-5;i<=5;i++)bx(md.pa*.48,2,5,0,py-2,i*md.pb*.045,MD)}
  else if(md.kind==="1方向"){const q=md.pb/2-80;sl(md.pa*.8,62,0,-q,-0.5);
   bx(md.pa*.82,4,md.pb*.5,0,py+1,md.pb*.12,0xdfe3e8);for(let i=-5;i<=5;i++)bx(md.pa*.8,2,5,0,py-2,md.pb*.12+i*md.pb*.045,MD)}
  else if(md.bi&&md.gd){const dk=(w,h,y,z,c)=>{bx(w,h,30,0,y,z*(Wb/2+15),c);bx(w*.94,h*.94,120,0,y,z*(Wb/2+90),0xd6d3d1)};   // GE-M：両端のダクト（フランジ＋キャンバスダクト）
   const sf=sd*(md.sf||1);if(md.sa)dk(md.sa[0],md.sa[1],md.sa[2],sf,DK);if(md.ra)dk(md.ra[0],md.ra[1],md.ra[2],-sf,0xe8edf2);   // sf=-1：吹出しが反対の端（PE-RP280EA5）
   if(md.sr)md.sr.xs.forEach(x=>{const c=cyl(md.sr.d/2,82,x,md.sr.y,sf*(Wb/2+41),DK,24);c.rotation.x=Math.PI/2});   // 丸い吹出口（ビルトイン PD-RP）
   [md.hw,md.dup].forEach(q=>{if(q){const c=cyl(10,50,Lb/2+25,q.y,q.z*sd,0x94a3b8,12);c.rotation.z=Math.PI/2}})}   // 加湿器給水口・ドレンアップ用の口
  else if(md.bi){const yb=TOP-HB;
   bx(6,150,604,-Lb/2-3,yb+110,0,DK);                                                       // 正面の吹出し口（ダクト接続）
   bx(6,190*.9,574,Lb/2+3,yb+117,-sd*70,0xe8edf2);for(let i=-6;i<=6;i++)bx(8,4,560,Lb/2+5,yb+117+i*13,-sd*70,MD);   // 背面の吸込み口
   [[-260,45],[0,115],[260,45]].forEach(([z,w])=>bx(170,6,w*1.6,-40,TOP+3,sd*z,MD))}             // 上面の吸込み口（3か所）
  else{const q=md.pb/2-93;[-1,1].forEach(k=>sl(md.pa*.82,62,0,k*q,k*0.5));
   bx(md.pa*.62,4,md.pb*.46,0,py+1,0,0xdfe3e8);for(let i=-5;i<=5;i++)bx(md.pa*.6,2,5,0,py-2,i*md.pb*.042,MD)}
  // 天井開口（オレンジの枠）
  if(!md.bi){const ow=16,oy=3,oa=md.oa,ob=md.ob;bx(oa+ow,4,ow,0,oy,ob/2,OR);bx(oa+ow,4,ow,0,oy,-ob/2,OR);bx(ow,4,ob,oa/2,oy,0,OR);bx(ow,4,ob,-oa/2,oy,0,OR)}
  // 吊りボルト（赤）とネコ（吊り金具）
  const out=md.ba/2>Lb/2+5;
  [-1,1].forEach(k=>[-1,1].forEach(w=>{const x=k*md.ba/2,z=w*md.bb/2;
   if(out){bx(8,90,70,k*(Lb/2+4),yH+35,z,0x64748b);bx(md.ba/2-Lb/2+30,8,70,k*(Lb/2+(md.ba/2-Lb/2+30)/2),yH,z,0x64748b)}   // 端面から外へ出る金具
   else bx(90,8,90,x,yH,z,0x64748b);                                                                                  // 角の金具
   cyl(10,YT-yH+40,x,(YT+yH-40)/2,z,RD,10);cyl(17,14,x,yH+12,z,BRS,6);cyl(17,14,x,yH-12,z,BRS,6)}));
  bx(md.ba,4,4,0,YT,md.bb/2,RD);bx(md.ba,4,4,0,YT,-md.bb/2,RD);bx(4,4,md.bb,md.ba/2,YT,0,RD);bx(4,4,md.bb,-md.ba/2,YT,0,RD);
  /* 寸法線（矢印つき）と半割の印：A×Bの四角の、長手はz=sz側・短手はx=sx側の外に出す */
  const dimR=(A,B,y,col,sz,sx,off)=>{const ar=(x,z,rx,rz)=>{const c=put(new THREE.ConeGeometry(14,44,12),x,y,z,col);c.rotation.x=rx||0;c.rotation.z=rz||0},A2=A/2,B2=B/2,zl=sz*(B2+off),xl=sx*(A2+off),e=off+40;
   bx(A,6,6,0,y,zl,col);bx(6,6,e,-A2,y,sz*(B2+e/2),col);bx(6,6,e,A2,y,sz*(B2+e/2),col);ar(-A2+22,zl,0,Math.PI/2);ar(A2-22,zl,0,-Math.PI/2);bx(6,6,90,0,y,zl,col);
   bx(6,6,B,xl,y,0,col);bx(e,6,6,sx*(A2+e/2),y,-B2,col);bx(e,6,6,sx*(A2+e/2),y,B2,col);ar(xl,-B2+22,-Math.PI/2,0);ar(xl,B2-22,Math.PI/2,0);bx(90,6,6,xl,y,0,col)};
  const tagD=(c,f)=>{const n=tg.children.length;f();for(let i=n;i<tg.children.length;i++)tg.children[i].userData.dimcat=c};
  tagD("ubolt",()=>dimR(md.ba,md.bb,YT,0x7c3aed,1,-1,170));                 // 吊りピッチ（紫・ボルトの上）
  if(!md.bi){tagD("uopen",()=>dimR(md.oa,md.ob,8,0xf97316,-1,1,150));                  // 天井開口（オレンジ・天井の高さ）
  tagD("upanel",()=>dimR(md.pa,md.pb,-md.pt-8,0x0284c7,1,-1,150))}            // パネル（青・パネルの下）
  // 配管接続口とドレン
  if(md.mi)bx(10,140,185,Lb/2+4,TOP-116,-sd*(Wb/2-189),MD);
  else if(md.pin){bx(md.pin+4,Math.abs(G0.y-L0.y)+110,Math.abs(G0.z-L0.z)+130,Lb/2-md.pin/2+2,(G0.y+L0.y)/2,(G0.z+L0.z)/2,DK);bx(10,Math.abs(G0.y-L0.y)+90,Math.abs(G0.z-L0.z)+90,PX+4,(G0.y+L0.y)/2,(G0.z+L0.z)/2,MD)}   // 角の切り欠きの奥に接続口
  else bx(10,Math.abs(G0.y-L0.y)+90,Math.abs(G0.z-L0.z)+90,Lb/2+4,(G0.y+L0.y)/2,(G0.z+L0.z)/2,MD);
  [[G0,gas?13:9],[L0,gas?9:13]].forEach(([q,r])=>{const c=cyl(r*.75,60,PX+30,q.y,q.z,CU,16);c.rotation.z=Math.PI/2;const n=cyl(r*1.5,16,PX+12,q.y,q.z,BRS,6);n.rotation.z=Math.PI/2});
  if(md.eb)bx(md.eb[0],md.eb[1],md.eb[2],md.eb[3],md.eb[4],md.eb[5]*sd,0x6b7280);
  if(!md.nodr){const DXr=md.drx||Lb/2;opt.dr={p:[DXr+135-Pn[0],D0r.y-Pn[1],D0r.z-Pn[2]],d:[1,0,0]};bx(10,70,70,DXr+4,D0r.y,D0r.z,MD);const d=cyl(17,90,DXr+45,D0r.y,D0r.z,0xe5e7eb,16);d.rotation.z=Math.PI/2;
   if(md.mi){const w=cyl(14,14,Lb/2+8,TOP-163,D0r.z,0xe5e7eb,16);w.rotation.z=Math.PI/2;const pl=cyl(13,14,Lb/2+8,TOP-260,-sd*(Wb/2-530),0x94a3b8,16);pl.rotation.z=Math.PI/2}}
  const L=(t,x,y,z,c)=>({t,c,p:[x-Pn[0],y-Pn[1],z-Pn[2]]}),hw=v=>v%2?(v/2).toFixed(1):fmt(v/2);
  opt.c2={ceil:[-Pn[0],-Pn[1],-Pn[2]],neko:[md.ba/2-Pn[0],yH-Pn[1],md.bb/2-Pn[2]],top:TOP,nkTxt:md.nkTxt||"",bolts:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,w])=>[u*md.ba/2-Pn[0],yH-Pn[1],w*md.bb/2-Pn[2]]),ba:md.ba,bb:md.bb};
  const oh=t=>{const m=String(t).match(/(\d+)〜(\d+)/);return m?hw(+m[1])+"〜"+hw(+m[2]):hw(+t)};
  const _bi=md.bi;opt.labs=[L("天井開口 "+(md.oTxt||fmt(md.oa))+"（半割 "+(md.oTxt?oh(md.oTxt):hw(md.oa))+"）",0,70,-md.ob/2-150,"uopen"),L("天井開口 "+(md.oTxt||fmt(md.ob))+"（半割 "+(md.oTxt?oh(md.oTxt):hw(md.ob))+"）",md.oa/2+150,70,0,"uopen"),L("吊りピッチ "+fmt(md.ba)+"（半割 "+hw(md.ba)+"）",0,YT+60,md.bb/2+170,"ubolt"),L("吊りピッチ "+fmt(md.bb)+"（半割 "+hw(md.bb)+"）",-md.ba/2-170,YT+60,0,"ubolt"),
   L("ガスφ"+md.g+(md.tg||"")+(md.bi?" 本体下面から":" 天井から")+fmt(md.gas.y)+"mm",Lb/2+90,Math.max(G0.y,L0.y)+150,G0.z,"upipe"),L("液φ"+md.l+(md.tl||"")+(md.bi?" 本体下面から":" 天井から")+fmt(md.liq.y)+"mm",Lb/2+90,Math.min(G0.y,L0.y)-110,L0.z,"upipe"),
   L(md.dn||("ドレン VP-25"+(md.td||"")),Lb/2+90,TOP+70,D0r.z,"upipe"),L("パネル "+fmt(md.pa)+"（半割 "+hw(md.pa)+"）",0,-md.pt-80,md.pb/2+150,"upanel"),L("パネル "+fmt(md.pb)+"（半割 "+hw(md.pb)+"）",-md.pa/2-150,-md.pt-80,0,"upanel")].filter(l=>!_bi||(l.c!=="uopen"&&l.c!=="upanel"));
  tg=g;
 }else if(type==="flr"){
  /* 床置き（目安 600×1850×350）：箱の下面が床（y0）、正面=+z。配管は裏面右下 または 右側面の下から */
  const FM=typeof FLRM!=="undefined"&&FLRM[opt.wm]&&FLRM[opt.wm].g&&FLRM[opt.wm];   // 機種を選んだ時（日立の除湿機など・承認図）は寸法図の大きさ・配管は横の取出口（左右どちらでも：st.units.c○ が "l" で左・ほかは右＝標準寸法図。2026-11-22 ユーザー：逆にもできる）
  const sx=FM&&opt.ck==="l"?-1:1,W=FM?FM.W:600,H=FM?FM.H:1850,D=FM?FM.D:350,ck=FM?(sx<0?"l":"r"):opt.ck==="r"?"r":"f",Pn=FM?[sx*W/2,opt.kind==="液"?FM.ly:FM.gy,-D/2+FM.pb]:ck==="r"?[W/2,150,-D/2+100]:[W/2-100,150,-D/2];
  const RB=FM?(sx<0?[[-1,0,0],[0,1,0],[0,0,-1]]:OUT_R.s):ck==="r"?OUT_R.s:OUT_R.b;
  const R=v=>[0,1,2].map(j=>v[0]*RB[0][j]+v[1]*RB[1][j]+v[2]*RB[2][j]);
  const body=new THREE.Group();g.add(body);tg=body;
  body.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...RB[0]),new THREE.Vector3(...RB[1]),new THREE.Vector3(...RB[2])));
  {const q=R(Pn);body.position.set(-q[0],-q[1],-q[2])}
  name=FM?FM.n+"（"+FM.sub+"）":"床置き（配管："+(ck==="r"?"右側面・下":"裏面・右下")+"）";
  {const q=R([-Pn[0],H+(FM?FM.pl:0)+200-Pn[1],-Pn[2]]);cx=q[0];top=q[1];opt.cz=q[2]}
  if(FM){rb(W,H,D,10,0,H/2,0,WH);
   bx(W-40,573,6,0,708+573/2,D/2+2,0xe8edf2);for(let i=0;i<20;i++)bx(W-60,5,8,0,730+i*27,D/2+4,MD);                     // 前の吸込みの格子（床から 708〜1281）
   bx(110,90,6,W/2-150,H-150,D/2+3,0x38bdf8);bx(W-10,89,D-10,0,44,0,0x475569);                                            // 運転操作部・下の台
   [[FM.gy,"ガス"],[FM.ly,"液"]].forEach(([y])=>{const c=cyl(31,6,sx*(W/2+2),y,-D/2+FM.pb,DK,20);c.rotation.z=Math.PI/2});   // 横の取出口 φ62
   {const c=cyl(17,40,sx*(W/2+20),FM.dy,-D/2+FM.db,MD,16);c.rotation.z=Math.PI/2}                               // ドレン① R1
   if(FM.ey){const c=cyl(11,30,sx*(W/2+15),FM.ey,-D/2+FM.eb,MD,16);c.rotation.z=Math.PI/2}                     // ドレン② エマージェンシードレン R1/2
   if(FM.pl){rb(W,FM.pl,D,10,0,H+FM.pl/2,0,WH);bx(W-60,FM.pl-60,6,0,H+FM.pl/2,D/2+2,DK);for(let i=0;i<6;i++)bx(W-80,6,10,0,H+40+i*30,D/2+5,MD)}   // プレナムチャンバー：正面の吹出口
   else{bx(342,17,318,0,H+8,-D/2+221/2+60,DK)}                                                                              // 上の吹出口（ダクトをつなぐ）
  }else{
  rb(W,H,D,24,0,H/2,0,WH);
  bx(W*.84,H*.14,8,0,H-170,D/2+2,DK);for(let i=0;i<6;i++)bx(W*.8,6,10,0,H-250+i*30,D/2+5,MD);                 // 上の吹出口
  bx(W*.84,H*.32,6,0,H*.25,D/2+2,0xe8edf2);for(let i=0;i<12;i++)bx(W*.8,4,8,0,H*.12+i*H*.022,D/2+4,MD);         // 下の吸込みグリル
  bx(110,40,6,0,H*.62,D/2+3,0x38bdf8);bx(W-20,40,D-20,0,20,0,0x475569);                                           // 表示部・台
  if(ck==="r")bx(8,180,140,Pn[0]+3,Pn[1],Pn[2],MD);else bx(140,180,8,Pn[0],Pn[1],Pn[2]-3,MD);}                       // 配管カバー
  tg=g;
 }else if(type==="ceil"){
  /* 天吊：箱は中心が原点。正面=+z、吹出口は正面の下向き。配管は正面から見て右端の後ろ・下から出る */
  const CM=typeof CEILM!=="undefined"&&CEILM[opt.wm],W=CM?CM.W:1240,H=CM?CM.H:210,D=CM?CM.D:690,ck=opt.ck==="r"?"r":"f",Pn=CM?(ck==="r"?CM.pr:CM.pf):ck==="r"?[W/2,-H/2+55,-D/2+90]:[W/2-80,-H/2+55,-D/2];   // 機種を選んだ時は外形図の大きさ
  const RB=ck==="r"?OUT_R.s:OUT_R.b;
  const R=v=>[0,1,2].map(j=>v[0]*RB[0][j]+v[1]*RB[1][j]+v[2]*RB[2][j]);
  const body=new THREE.Group();g.add(body);tg=body;
  body.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(...RB[0]),new THREE.Vector3(...RB[1]),new THREE.Vector3(...RB[2])));
  {const q=R(Pn);body.position.set(-q[0],-q[1],-q[2])}
  name="天吊（配管："+(ck==="r"?"右端・裏":"裏面・右下")+"）";
  {const q=R([-Pn[0],H/2+300-Pn[1],-Pn[2]]);cx=q[0];top=q[1];opt.cz=q[2]}
  rb(W,H,D,28,0,0,0,WH);
  bx(W*.9,4,D*.78,0,-H/2-3,-D*.04,0xe8edf2);                                  // 下面の吸込みパネル
  for(let i=-5;i<=5;i++)bx(W*.84,2,5,0,-H/2-6,-D*.04+i*40,MD);
  bx(W*.9,54,8,0,22,D/2+1,DK);                                                  // 正面の吹出口（暗い開口）
  const fl=bx(W*.9,8,86,0,-12,D/2+30,0xf8fafc);fl.rotation.x=0.75;               // 風向フラップ（前・下向き）
  bx(W*.9,10,8,0,52,D/2+2,MD);
  (CM?[-CM.bp[0]/2,CM.bp[0]/2]:[-W/2+100,W/2-100]).forEach(x=>(CM?[CM.bp[2]-CM.bp[1]/2,CM.bp[2]+CM.bp[1]/2]:[-D/2+100,D/2-100]).forEach(z=>cyl(8,300,x,H/2+150,z,0x64748b,10)));
  if(CM)[-1,1].forEach(sg=>bx(44,40,CM.bp[1]+60,sg*(CM.bp[0]/2-10),H/2-20,CM.bp[2],MD));   // 吊り金具（本体の両端）
  if(ck==="r")bx(8,100,170,Pn[0]+3,Pn[1],Pn[2],MD);else bx(170,100,8,Pn[0],Pn[1],Pn[2]-3,MD);   // 配管カバー
  tg=g;
 }else{
  const P=wallPose(opt.wx,opt.wm),ig=new THREE.Group(),keep=tg;tg=ig;
  const WM=typeof WALLM!=="undefined"&&WALLM[opt.wm];
  if(WM){const W=WM.W,H=WM.H,D=WM.D;bx(W,H,D,0,0,D/2,WH);bx(W-60,16,Math.min(110,D*.5),0,-H/2+8,D-Math.min(55,D*.25),DK);bx(W-100,6,Math.min(60,D*.3),0,H/2-3,D*.28,MD);bx(70,24,4,W/2-140,40,D+1,0x38bdf8)}   // 外形図の大きさ
  else{bx(800,290,215,0,0,107.5,WH);bx(740,16,110,0,-137,165,DK);bx(700,6,60,0,142,60,MD);bx(70,24,4,260,40,216,0x38bdf8)}
  tg=keep;
  if(P.k==="d")ig.rotation.z=Math.PI/2;else ig.rotation.y=P.k==="b"?-Math.PI/2:P.k==="l"?Math.PI:0;
  ig.position.set(P.pos[0],P.pos[1],P.pos[2]);g.add(ig);
  name="壁掛け（"+(WM?WM.n.split(" / ")[0]+"・":"")+P.name+"）";cx=P.cx;top=P.top;
 }
 return{g,name,top,cx,cz:opt.cz||0,labs:opt.labs,c2:opt.c2,dr:opt.dr};
}
/* 今回の機器・天井・ネコのアイコン（青い丸・銀の縁で統一） */
const NICO={"plan":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJ3IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjY2JkNWUxIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImJyIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmRlNjhhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYTE2MjA3Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDkiIGZpbGw9InVybCgjcikiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MiIgZmlsbD0idXJsKCNnKSIvPjxlbGxpcHNlIGN4PSIzNiIgY3k9IjI1IiByeD0iMjIiIHJ5PSI5IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuMyIgdHJhbnNmb3JtPSJyb3RhdGUoLTI1IDM2IDI1KSIvPjxyZWN0IHg9IjIwIiB5PSIyMiIgd2lkdGg9IjUyIiBoZWlnaHQ9IjU4IiByeD0iMyIgZmlsbD0iI2UwZjJmZSIgc3Ryb2tlPSIjMzM0MTU1IiBzdHJva2Utd2lkdGg9IjIuNSIvPjxnIHN0cm9rZT0iIzAzNjlhMSIgc3Ryb2tlLXdpZHRoPSIyLjUiIGZpbGw9Im5vbmUiPjxwYXRoIGQ9Ik0yNiAzMiBINTAgVjQ4IEg2NiIvPjxwYXRoIGQ9Ik0yNiA1OCBINDAgVjcyIi8+PHJlY3QgeD0iNTIiIHk9IjU4IiB3aWR0aD0iMTQiIGhlaWdodD0iMTQiLz48L2c+PHBhdGggZD0iTTM0IDQ0IEg0NCBWNjYgSDU4IiBzdHJva2U9IiNlYTU4MGMiIHN0cm9rZS13aWR0aD0iNCIgZmlsbD0ibm9uZSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGcgdHJhbnNmb3JtPSJyb3RhdGUoNDAgNzIgMzApIj48cmVjdCB4PSI2NiIgeT0iMTIiIHdpZHRoPSIxMCIgaGVpZ2h0PSIzNCIgcng9IjIiIGZpbGw9IiNmYmJmMjQiIHN0cm9rZT0iIzc4MzUwZiIgc3Ryb2tlLXdpZHRoPSIyIi8+PHBvbHlnb24gcG9pbnRzPSI2Niw0NiA3Niw0NiA3MSw1NSIgZmlsbD0iI2ZkZTY4YSIgc3Ryb2tlPSIjNzgzNTBmIiBzdHJva2Utd2lkdGg9IjIiLz48L2c+PC9zdmc+","ar":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJ3IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjY2JkNWUxIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImJyIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmRlNjhhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYTE2MjA3Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDkiIGZpbGw9InVybCgjcikiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MiIgZmlsbD0idXJsKCNnKSIvPjxlbGxpcHNlIGN4PSIzNiIgY3k9IjI1IiByeD0iMjIiIHJ5PSI5IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuMyIgdHJhbnNmb3JtPSJyb3RhdGUoLTI1IDM2IDI1KSIvPjxnIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiPjxwYXRoIGQ9Ik0yMCAzNCBWMjIgSDMyIi8+PHBhdGggZD0iTTY4IDIyIEg4MCBWMzQiLz48cGF0aCBkPSJNODAgNjYgVjc4IEg2OCIvPjxwYXRoIGQ9Ik0zMiA3OCBIMjAgVjY2Ii8+PC9nPjxwYXRoIGQ9Ik01MCAzMCBMNjggNDAgTDY4IDYwIEw1MCA3MCBMMzIgNjAgTDMyIDQwIFoiIGZpbGw9InVybCgjdykiIHN0cm9rZT0iIzMzNDE1NSIgc3Ryb2tlLXdpZHRoPSIyLjUiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48cGF0aCBkPSJNMzIgNDAgTDUwIDUwIEw2OCA0MCBNNTAgNTAgVjcwIiBmaWxsPSJub25lIiBzdHJva2U9IiMzMzQxNTUiIHN0cm9rZS13aWR0aD0iMi41IiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PHRleHQgeD0iNTAiIHk9IjkyIiBmb250LXNpemU9IjAiLz48L3N2Zz4=","u_flr":"data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJ3IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjY2JkNWUxIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImJyIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmRlNjhhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYTE2MjA3Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDkiIGZpbGw9InVybCgjcikiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MiIgZmlsbD0idXJsKCNnKSIvPjxlbGxpcHNlIGN4PSIzNiIgY3k9IjI1IiByeD0iMjIiIHJ5PSI5IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuMyIgdHJhbnNmb3JtPSJyb3RhdGUoLTI1IDM2IDI1KSIvPjxyZWN0IHg9IjM0IiB5PSIxNiIgd2lkdGg9IjMyIiBoZWlnaHQ9IjY0IiByeD0iNCIgZmlsbD0idXJsKCN3KSIgc3Ryb2tlPSIjMzM0MTU1IiBzdHJva2Utd2lkdGg9IjIuNSIvPjxnIHN0cm9rZT0iIzFlMjkzYiIgc3Ryb2tlLXdpZHRoPSIyLjUiPjxsaW5lIHgxPSIzOSIgeTE9IjI0IiB4Mj0iNjEiIHkyPSIyNCIvPjxsaW5lIHgxPSIzOSIgeTE9IjI5IiB4Mj0iNjEiIHkyPSIyOSIvPjxsaW5lIHgxPSIzOSIgeTE9IjM0IiB4Mj0iNjEiIHkyPSIzNCIvPjwvZz48ZyBzdHJva2U9IiM5NGEzYjgiIHN0cm9rZS13aWR0aD0iMiI+PGxpbmUgeDE9IjM5IiB5MT0iNTYiIHgyPSI2MSIgeTI9IjU2Ii8+PGxpbmUgeDE9IjM5IiB5MT0iNjEiIHgyPSI2MSIgeTI9IjYxIi8+PGxpbmUgeDE9IjM5IiB5MT0iNjYiIHgyPSI2MSIgeTI9IjY2Ii8+PGxpbmUgeDE9IjM5IiB5MT0iNzEiIHgyPSI2MSIgeTI9IjcxIi8+PC9nPjxyZWN0IHg9IjIyIiB5PSI4MCIgd2lkdGg9IjU2IiBoZWlnaHQ9IjYiIHJ4PSIyIiBmaWxsPSIjZDZjM2ExIiBzdHJva2U9IiM3YTVhMmEiIHN0cm9rZS13aWR0aD0iMiIvPjwvc3ZnPg==","u_cas2": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJ3IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjY2JkNWUxIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImJyIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmRlNjhhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYTE2MjA3Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDkiIGZpbGw9InVybCgjcikiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MiIgZmlsbD0idXJsKCNnKSIvPjxlbGxpcHNlIGN4PSIzNiIgY3k9IjI1IiByeD0iMjIiIHJ5PSI5IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuMyIgdHJhbnNmb3JtPSJyb3RhdGUoLTI1IDM2IDI1KSIvPjxyZWN0IHg9IjI4IiB5PSIyNiIgd2lkdGg9IjQ0IiBoZWlnaHQ9IjI0IiByeD0iMiIgZmlsbD0iI2NiZDVlMSIgc3Ryb2tlPSIjMzM0MTU1IiBzdHJva2Utd2lkdGg9IjIuNSIvPjxyZWN0IHg9IjE2IiB5PSI1MCIgd2lkdGg9IjY4IiBoZWlnaHQ9IjExIiByeD0iMyIgZmlsbD0idXJsKCN3KSIgc3Ryb2tlPSIjMzM0MTU1IiBzdHJva2Utd2lkdGg9IjIuNSIvPjxyZWN0IHg9IjIxIiB5PSI1NCIgd2lkdGg9IjE4IiBoZWlnaHQ9IjMuNSIgcng9IjEuNSIgZmlsbD0iIzFlMjkzYiIvPjxyZWN0IHg9IjYxIiB5PSI1NCIgd2lkdGg9IjE4IiBoZWlnaHQ9IjMuNSIgcng9IjEuNSIgZmlsbD0iIzFlMjkzYiIvPjxnIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSI0IiBzdHJva2UtbGluZWNhcD0icm91bmQiIGZpbGw9Im5vbmUiPjxwYXRoIGQ9Ik0yOSA2NiBMMjEgNzYiLz48cGF0aCBkPSJNNzEgNjYgTDc5IDc2Ii8+PC9nPjxwb2x5Z29uIHBvaW50cz0iMTYsODAgMTgsNzAgMjYsNzYiIGZpbGw9IiNmZmYiLz48cG9seWdvbiBwb2ludHM9Ijg0LDgwIDgyLDcwIDc0LDc2IiBmaWxsPSIjZmZmIi8+PC9zdmc+", "u_cas": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJ3IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjY2JkNWUxIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImJyIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmRlNjhhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYTE2MjA3Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDkiIGZpbGw9InVybCgjcikiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MiIgZmlsbD0idXJsKCNnKSIvPjxlbGxpcHNlIGN4PSIzNiIgY3k9IjI1IiByeD0iMjIiIHJ5PSI5IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuMyIgdHJhbnNmb3JtPSJyb3RhdGUoLTI1IDM2IDI1KSIvPjxyZWN0IHg9IjIwIiB5PSIyMCIgd2lkdGg9IjYwIiBoZWlnaHQ9IjYwIiByeD0iNiIgZmlsbD0idXJsKCN3KSIgc3Ryb2tlPSIjMzM0MTU1IiBzdHJva2Utd2lkdGg9IjIuNSIvPjxyZWN0IHg9IjM2IiB5PSIzNiIgd2lkdGg9IjI4IiBoZWlnaHQ9IjI4IiByeD0iMiIgZmlsbD0iI2UyZThmMCIgc3Ryb2tlPSIjOTRhM2I4IiBzdHJva2Utd2lkdGg9IjIiLz48ZyBmaWxsPSIjMWUyOTNiIj48cmVjdCB4PSIzMCIgeT0iMjYiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0IiByeD0iMiIvPjxyZWN0IHg9IjMwIiB5PSI3MCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQiIHJ4PSIyIi8+PHJlY3QgeD0iMjYiIHk9IjMwIiB3aWR0aD0iNCIgaGVpZ2h0PSI0MCIgcng9IjIiLz48cmVjdCB4PSI3MCIgeT0iMzAiIHdpZHRoPSI0IiBoZWlnaHQ9IjQwIiByeD0iMiIvPjwvZz48L3N2Zz4=", "u_out": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJ3IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjY2JkNWUxIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImJyIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmRlNjhhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYTE2MjA3Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDkiIGZpbGw9InVybCgjcikiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MiIgZmlsbD0idXJsKCNnKSIvPjxlbGxpcHNlIGN4PSIzNiIgY3k9IjI1IiByeD0iMjIiIHJ5PSI5IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuMyIgdHJhbnNmb3JtPSJyb3RhdGUoLTI1IDM2IDI1KSIvPjxyZWN0IHg9IjE4IiB5PSIyNiIgd2lkdGg9IjY0IiBoZWlnaHQ9IjQ4IiByeD0iNSIgZmlsbD0idXJsKCN3KSIgc3Ryb2tlPSIjMzM0MTU1IiBzdHJva2Utd2lkdGg9IjIuNSIvPjxjaXJjbGUgY3g9IjQ0IiBjeT0iNTAiIHI9IjE2IiBmaWxsPSIjMzM0MTU1Ii8+PGNpcmNsZSBjeD0iNDQiIGN5PSI1MCIgcj0iMTYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzk0YTNiOCIgc3Ryb2tlLXdpZHRoPSIzIi8+PHBhdGggZD0iTTQ0IDM2IFY2NCBNMzAgNTAgSDU4IiBzdHJva2U9IiM5NGEzYjgiIHN0cm9rZS13aWR0aD0iMyIvPjxnIHN0cm9rZT0iIzk0YTNiOCIgc3Ryb2tlLXdpZHRoPSIyLjUiPjxsaW5lIHgxPSI2NiIgeTE9IjM0IiB4Mj0iNzYiIHkyPSIzNCIvPjxsaW5lIHgxPSI2NiIgeTE9IjQwIiB4Mj0iNzYiIHkyPSI0MCIvPjxsaW5lIHgxPSI2NiIgeTE9IjQ2IiB4Mj0iNzYiIHkyPSI0NiIvPjwvZz48cmVjdCB4PSIyNCIgeT0iNzQiIHdpZHRoPSIxMCIgaGVpZ2h0PSI1IiBmaWxsPSIjMzM0MTU1Ii8+PHJlY3QgeD0iNjYiIHk9Ijc0IiB3aWR0aD0iMTAiIGhlaWdodD0iNSIgZmlsbD0iIzMzNDE1NSIvPjwvc3ZnPg==", "u_ceil": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJ3IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjY2JkNWUxIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImJyIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmRlNjhhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYTE2MjA3Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDkiIGZpbGw9InVybCgjcikiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MiIgZmlsbD0idXJsKCNnKSIvPjxlbGxpcHNlIGN4PSIzNiIgY3k9IjI1IiByeD0iMjIiIHJ5PSI5IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuMyIgdHJhbnNmb3JtPSJyb3RhdGUoLTI1IDM2IDI1KSIvPjxnIHN0cm9rZT0iI2UyZThmMCIgc3Ryb2tlLXdpZHRoPSIzLjUiPjxsaW5lIHgxPSIyOCIgeTE9IjE4IiB4Mj0iMjgiIHkyPSI0MCIvPjxsaW5lIHgxPSI3MiIgeTE9IjE4IiB4Mj0iNzIiIHkyPSI0MCIvPjwvZz48cmVjdCB4PSIxNiIgeT0iMzgiIHdpZHRoPSI2OCIgaGVpZ2h0PSIyNiIgcng9IjYiIGZpbGw9InVybCgjdykiIHN0cm9rZT0iIzMzNDE1NSIgc3Ryb2tlLXdpZHRoPSIyLjUiLz48cmVjdCB4PSIyMiIgeT0iNTYiIHdpZHRoPSI1NiIgaGVpZ2h0PSI1IiByeD0iMiIgZmlsbD0iIzFlMjkzYiIvPjxwYXRoIGQ9Ik0zMCA2OCBMMjYgNzggTTUwIDY4IFY3OSBNNzAgNjggTDc0IDc4IiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMy41IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=", "u_wall": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJ3IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjY2JkNWUxIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImJyIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmRlNjhhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYTE2MjA3Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDkiIGZpbGw9InVybCgjcikiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MiIgZmlsbD0idXJsKCNnKSIvPjxlbGxpcHNlIGN4PSIzNiIgY3k9IjI1IiByeD0iMjIiIHJ5PSI5IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuMyIgdHJhbnNmb3JtPSJyb3RhdGUoLTI1IDM2IDI1KSIvPjxyZWN0IHg9IjE0IiB5PSIxOCIgd2lkdGg9IjEwIiBoZWlnaHQ9IjY0IiBmaWxsPSIjZDZjM2ExIiBzdHJva2U9IiM3YTVhMmEiIHN0cm9rZS13aWR0aD0iMiIvPjxyZWN0IHg9IjI0IiB5PSIzMiIgd2lkdGg9IjYyIiBoZWlnaHQ9IjI4IiByeD0iOCIgZmlsbD0idXJsKCN3KSIgc3Ryb2tlPSIjMzM0MTU1IiBzdHJva2Utd2lkdGg9IjIuNSIvPjxyZWN0IHg9IjMwIiB5PSI1NCIgd2lkdGg9IjUwIiBoZWlnaHQ9IjQiIHJ4PSIyIiBmaWxsPSIjMWUyOTNiIi8+PHJlY3QgeD0iNzAiIHk9IjM4IiB3aWR0aD0iOSIgaGVpZ2h0PSI0IiByeD0iMiIgZmlsbD0iIzM4YmRmOCIvPjxwYXRoIGQ9Ik00MiA2NCBMMzggNzQgTTU2IDY0IFY3NiBNNzAgNjQgTDc0IDc0IiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMy41IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=", "u_none": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJ3IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjY2JkNWUxIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImJyIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmRlNjhhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYTE2MjA3Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDkiIGZpbGw9InVybCgjcikiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MiIgZmlsbD0idXJsKCNnKSIvPjxlbGxpcHNlIGN4PSIzNiIgY3k9IjI1IiByeD0iMjIiIHJ5PSI5IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuMyIgdHJhbnNmb3JtPSJyb3RhdGUoLTI1IDM2IDI1KSIvPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjIyIiBmaWxsPSJub25lIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iNyIvPjxsaW5lIHgxPSIzNSIgeTE9IjY1IiB4Mj0iNjUiIHkyPSIzNSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjciIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjwvc3ZnPg==", "ceilh": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJ3IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjY2JkNWUxIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImJyIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmRlNjhhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYTE2MjA3Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDkiIGZpbGw9InVybCgjcikiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MiIgZmlsbD0idXJsKCNnKSIvPjxlbGxpcHNlIGN4PSIzNiIgY3k9IjI1IiByeD0iMjIiIHJ5PSI5IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuMyIgdHJhbnNmb3JtPSJyb3RhdGUoLTI1IDM2IDI1KSIvPjxyZWN0IHg9IjE2IiB5PSIyMCIgd2lkdGg9IjY4IiBoZWlnaHQ9IjEwIiByeD0iMiIgZmlsbD0iI2RiZWFmZSIgc3Ryb2tlPSIjMWUzYThhIiBzdHJva2Utd2lkdGg9IjIuNSIvPjxnIHN0cm9rZT0iIzkzYzVmZCIgc3Ryb2tlLXdpZHRoPSIyIj48bGluZSB4MT0iMzgiIHkxPSIyMCIgeDI9IjM4IiB5Mj0iMzAiLz48bGluZSB4MT0iNjEiIHkxPSIyMCIgeDI9IjYxIiB5Mj0iMzAiLz48L2c+PHJlY3QgeD0iMTYiIHk9IjcyIiB3aWR0aD0iNjgiIGhlaWdodD0iOSIgcng9IjIiIGZpbGw9IiNkNmMzYTEiIHN0cm9rZT0iIzdhNWEyYSIgc3Ryb2tlLXdpZHRoPSIyLjUiLz48bGluZSB4MT0iNTAiIHkxPSI0MCIgeDI9IjUwIiB5Mj0iNjIiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSI2IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cG9seWdvbiBwb2ludHM9IjUwLDMyIDM5LDQ1IDYxLDQ1IiBmaWxsPSIjZmZmIi8+PHBvbHlnb24gcG9pbnRzPSI1MCw3MCAzOSw1NyA2MSw1NyIgZmlsbD0iI2ZmZiIvPjwvc3ZnPg==", "neko": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJ3IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjY2JkNWUxIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImJyIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmRlNjhhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYTE2MjA3Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDkiIGZpbGw9InVybCgjcikiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MiIgZmlsbD0idXJsKCNnKSIvPjxlbGxpcHNlIGN4PSIzNiIgY3k9IjI1IiByeD0iMjIiIHJ5PSI5IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuMyIgdHJhbnNmb3JtPSJyb3RhdGUoLTI1IDM2IDI1KSIvPjxyZWN0IHg9IjE0IiB5PSI2OCIgd2lkdGg9IjcyIiBoZWlnaHQ9IjgiIHJ4PSIyIiBmaWxsPSIjZGJlYWZlIiBzdHJva2U9IiMxZTNhOGEiIHN0cm9rZS13aWR0aD0iMiIvPjxyZWN0IHg9IjE2IiB5PSIzNCIgd2lkdGg9IjI2IiBoZWlnaHQ9IjMwIiByeD0iMiIgZmlsbD0iI2NiZDVlMSIgc3Ryb2tlPSIjMzM0MTU1IiBzdHJva2Utd2lkdGg9IjIuNSIvPjxyZWN0IHg9IjQwIiB5PSIzOCIgd2lkdGg9IjUiIGhlaWdodD0iMTgiIGZpbGw9IiM2NDc0OGIiLz48cmVjdCB4PSI0MCIgeT0iNTIiIHdpZHRoPSIzMCIgaGVpZ2h0PSI2IiByeD0iMSIgZmlsbD0iIzY0NzQ4YiIgc3Ryb2tlPSIjMWUyOTNiIiBzdHJva2Utd2lkdGg9IjEuNSIvPjxsaW5lIHgxPSI2MCIgeTE9IjE0IiB4Mj0iNjAiIHkyPSI2NiIgc3Ryb2tlPSIjZWY0NDQ0IiBzdHJva2Utd2lkdGg9IjUiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxwb2x5Z29uIHBvaW50cz0iNTMsNDYgNjcsNDYgNjksNTAgNjcsNTEgNTMsNTEgNTEsNTAiIGZpbGw9InVybCgjYnIpIiBzdHJva2U9IiM3MTNmMTIiIHN0cm9rZS13aWR0aD0iMS4yIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwLC0xKSIvPjxwb2x5Z29uIHBvaW50cz0iNTMsNTkgNjcsNTkgNjksNjIgNjcsNjQgNTMsNjQgNTEsNjIiIGZpbGw9InVybCgjYnIpIiBzdHJva2U9IiM3MTNmMTIiIHN0cm9rZS13aWR0aD0iMS4yIi8+PC9zdmc+", "udim": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJ3IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZmZmZmIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjY2JkNWUxIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImJyIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmRlNjhhIi8+PHN0b3Agb2Zmc2V0PSIxIiBzdG9wLWNvbG9yPSIjYTE2MjA3Ii8+PC9saW5lYXJHcmFkaWVudD48L2RlZnM+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDkiIGZpbGw9InVybCgjcikiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI0MiIgZmlsbD0idXJsKCNnKSIvPjxlbGxpcHNlIGN4PSIzNiIgY3k9IjI1IiByeD0iMjIiIHJ5PSI5IiBmaWxsPSIjZmZmIiBvcGFjaXR5PSIuMyIgdHJhbnNmb3JtPSJyb3RhdGUoLTI1IDM2IDI1KSIvPjxyZWN0IHg9IjIyIiB5PSIzNiIgd2lkdGg9IjU2IiBoZWlnaHQ9IjM4IiByeD0iMiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmI5MjNjIiBzdHJva2Utd2lkdGg9IjUiLz48cmVjdCB4PSIzMSIgeT0iNDQiIHdpZHRoPSIzOCIgaGVpZ2h0PSIyMiIgcng9IjIiIGZpbGw9IiNjYmQ1ZTEiIHN0cm9rZT0iIzMzNDE1NSIgc3Ryb2tlLXdpZHRoPSIyIi8+PGxpbmUgeDE9IjI0IiB5MT0iMjQiIHgyPSI3NiIgeTI9IjI0IiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMy41Ii8+PHBvbHlnb24gcG9pbnRzPSIyMCwyNCAzMCwxOCAzMCwzMCIgZmlsbD0iI2ZmZiIvPjxwb2x5Z29uIHBvaW50cz0iODAsMjQgNzAsMTggNzAsMzAiIGZpbGw9IiNmZmYiLz48L3N2Zz4="};
const NI=(k,h)=>`<img alt="" src="${NICO[k]}" style="width:${h||"1.45em"};height:${h||"1.45em"};vertical-align:-0.4em;margin-right:4px">`;
const NIMG={};try{Object.keys(NICO).forEach(k=>{const im=new Image();im.onload=()=>{clearTimeout(NIMG._t);NIMG._t=setTimeout(()=>{if(T&&T.grp&&!GUIDE&&!DV)try{build3D();T.dirty=true}catch(e){}},120)};im.src=NICO[k];NIMG[k]=im})}catch(e){}
/* TA515（逆向きでない時）：測った側はシューの0にかけたまま回るので、「バックした印」が0に来るように、曲げる行の長さを 長さ−バック＋今の角度の接線の長さ にする（曲げ終わりで寸法どおり） */
function gdTA(){try{if(!GUIDE)return false;const D=SIZES[legSize(GUIDE.g)][1];return (benFor(D)||BENDER)==="ta515"&&!(GUIDE.rev&&GUIDE.rev[GUIDE.i])}catch(e){return false}}
function gdLA(r2,r0){if(!gdTA()||!r0.a)return r2;const R=bR(SIZES[legSize(GUIDE.g)][1]),aa=r2.a||0,tn=aa>=180?R:R*Math.tan(aa*Math.PI/360);return {...r2,l:r0.l-R*r0.a/90+tn}}
function label(txt,h,bg,fg,ik){
 const c=document.createElement("canvas"),x=c.getContext("2d");
 const f='bold 44px -apple-system,"Hiragino Sans",sans-serif';
 const im=ik&&NIMG[ik]&&NIMG[ik].complete&&NIMG[ik].naturalWidth?NIMG[ik]:null,ip=im?62:0;
 x.font=f;const w=Math.ceil(x.measureText(txt).width)+40+ip;
 c.width=w;c.height=76;
 x.font=f;x.fillStyle=bg;x.beginPath();
 if(x.roundRect)x.roundRect(0,0,w,76,22);else x.rect(0,0,w,76);
 x.fill();if(im)try{x.drawImage(im,10,8,60,60)}catch(e){}x.fillStyle=fg;x.textBaseline="middle";x.fillText(txt,20+ip,41);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));
 s.scale.set(h*w/76,h,1);s.renderOrder=10;s.userData.lab=1;s.userData.ar=w/76;return s;
}
/* 2行の吹き出し（曲げ手順の「曲げ寸法」の下に「バックした寸法」・2026-11-16 ユーザー）：L＝[[文字,色],…] */
function label2(L,h,bg){const c=document.createElement("canvas"),x=c.getContext("2d"),f='bold 44px -apple-system,"Hiragino Sans",sans-serif';x.font=f;const w=Math.ceil(Math.max(...L.map(l=>x.measureText(l[0]).width)))+40,H=20+L.length*58;c.width=w;c.height=H;x.font=f;x.fillStyle=bg;x.beginPath();if(x.roundRect)x.roundRect(0,0,w,H,22);else x.rect(0,0,w,H);x.fill();x.textBaseline="middle";L.forEach((l,i)=>{x.fillStyle=l[1];x.fillText(l[0],20,10+29+i*58)});
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false,transparent:true}));s.scale.set(h*w/H,h,1);s.renderOrder=10;s.userData.lab=1;s.userData.ar=w/H;return s}
function pxl(s,px,off,rad){s.userData.px=px;s.userData.off=off||null;s.userData.rad=rad||0;return s}
/* ラベルを画面上で一定の大きさにして、配管の横へずらして置く（拡大しても配管を隠さない） */
function fixLabels(cam,W,H){
 const kpx=2*Math.tan(cam.fov*Math.PI/360)/H;
 const sc=P=>{const v=P.clone().project(cam);return[v.x*W/2,v.y*H/2]};
 const each=f=>{T.grp.traverse(f);if(T.bgrp)T.bgrp.traverse(f)};
 each(o=>{
  const u=o.userData;if(!u||!u.px)return;
  const dist=Math.max(1e-3,cam.position.distanceTo(o.position)),wpp=kpx*dist;
  const hpx=u.px,wpx=u.px*(u.ar||3);
  o.scale.set(wpx*wpp,hpx*wpp,1);
  const f=u.off;if(!f||!o.center)return;
  let n=[0,1];
  if(f.t==="perp"){
   const a=sc(f.a),b=sc(f.b),dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);
   if(L>1){n=[-dy/L,dx/L];if(n[1]<-1e-6||(Math.abs(n[1])<=1e-6&&n[0]<0))n=[-n[0],-n[1]]}
  }else if(f.t==="out"){
   const a=sc(o.position),b=sc(o.position.clone().addScaledVector(f.o,T.ext*0.05)),dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy);
   if(L>0.5)n=[dx/L,dy/L];
  }
  if(f.dn)n=[-n[0],-n[1]];
  const off=(u.rad||0)/wpp+7+Math.abs(n[0])*wpx/2+Math.abs(n[1])*hpx/2;
  o.center.set(0.5-n[0]*off/wpx,0.5-n[1]*off/hpx);u._n=n;u._r=(u.rad||0)/wpp;
 });
 if(typeof APP!=="undefined"&&APP==="bend")try{labDeclut(cam,W,H,kpx,sc)}catch(e){}
}
/* 吹き出しどうし・配管と重ならないように、画面の上でずらす（曲げ共有・2026-12-07 ユーザー：文字が被って見えない・3Dの配管とも被らないように）。
   札ごとに「今の所・反対側・配管に沿って左右」を少しずつ遠くまで試して、先に置いた札・配管（太さこみ）にいちばん重ならない所へ */
function labDeclut(cam,W,H,kpx,sc){
 const L=[];[T.grp,T.bgrp].forEach(g=>{if(g)g.traverseVisible(o=>{const u=o.userData;if(u&&u.px&&u.lab&&o.center&&o.material&&o.material.opacity>0.05)L.push(o)})});T._ld=[];if(!L.length)return;
 const PS=[];(T.segs||[]).forEach(s=>{const a=s.a.clone().project(cam),b=s.b.clone().project(cam);if(a.z>1||b.z>1)return;const m=s.a.clone().add(s.b).multiplyScalar(0.5),r=(T.mRad||10)/(kpx*Math.max(1e-3,cam.position.distanceTo(m)));PS.push([a.x*W/2,a.y*H/2,b.x*W/2,b.y*H/2,r+3])});
 const hitSeg=(c,w,h,q)=>{const x0=c[0]-w/2-q[4],x1=c[0]+w/2+q[4],y0=c[1]-h/2-q[4],y1=c[1]+h/2+q[4];let t0=0,t1=1;const dx=q[2]-q[0],dy=q[3]-q[1];const cl=(p,v)=>{if(Math.abs(p)<1e-9)return v>=0;const t=v/p;if(p<0){if(t>t1)return false;if(t>t0)t0=t}else{if(t<t0)return false;if(t<t1)t1=t}return true};
  if(!(cl(-dx,q[0]-x0)&&cl(dx,x1-q[0])&&cl(-dy,q[1]-y0)&&cl(dy,y1-q[1])))return 0;return (t1-t0)*Math.hypot(dx,dy)};
 const put=[],ov=(c,w,h,R)=>{const ox=Math.min(c[0]+w/2,R[0]+R[2]/2)-Math.max(c[0]-w/2,R[0]-R[2]/2),oy=Math.min(c[1]+h/2,R[1]+R[3]/2)-Math.max(c[1]-h/2,R[1]-R[3]/2);return ox>-3&&oy>-3?(ox+3)*(oy+3):0};
 const OB=[];try{const cv=T.rd.domElement.getBoundingClientRect();document.querySelectorAll("#stage button,#tools > *,#dimList:not([hidden])").forEach(e=>{const q=e.getBoundingClientRect();if(q.width&&q.height&&e.offsetParent)OB.push([q.left+q.width/2-cv.left-W/2,H/2-(q.top+q.height/2-cv.top),q.width,q.height])})}catch(e){}if(DV&&DV.R&&DV.sx!=null){const d=2*DV.R+90;OB.push([DV.sx-W/2,H/2-DV.sy,d,d])}   // 向きを決める画面：丸い目盛りの上に札を重ねない（2026-12-08）
 if(typeof GUIDE!=="undefined"&&GUIDE&&GUIDE.obR&&T.bgrp){const R=GUIDE.obR,xs=[],ys=[];[-1.6,1.6].forEach(x=>[-0.6,0.9].forEach(y=>[-1.6,1.6].forEach(z=>{const p=sc(T.bgrp.localToWorld(new THREE.Vector3(x*R,y*R,z*R)));xs.push(p[0]);ys.push(p[1])})));const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);OB.push([(x0+x1)/2,(y0+y1)/2,x1-x0,y1-y0])}   // 曲げ手順：ベンダーの上に札を重ねない（2026-12-08 ユーザー）
 if(T._gz)OB.push(T._gz.map(v=>v));   // 右のボタン・向きの矢印の下に隠れないように
 L.sort((a,b)=>(b.userData.px||0)-(a.userData.px||0));
 L.forEach(o=>{
  const u=o.userData,dist=Math.max(1e-3,cam.position.distanceTo(o.position)),wpp=kpx*dist,w=u.px*(u.ar||3),h=u.px,p=sc(o.position);
  const c0=[p[0]+(0.5-o.center.x)*w,p[1]+(0.5-o.center.y)*h],n=u._n||[0,1],r=u._r||0,pp=[-n[1],n[0]],f=u.off;
  let lat=h*1.2;if(f&&f.t==="perp"){const A=sc(f.a),B=sc(f.b);lat=Math.max(0,Math.hypot(B[0]-A[0],B[1]-A[1])/2-w*0.3)}   // 寸法は自分の配管の長さの中だけ横へ（どの配管の札か分かるように）
  const sp=h*0.7+3,C=[[c0,0]];
  for(let k=1;k<=6;k++){C.push([[c0[0]+n[0]*sp*k,c0[1]+n[1]*sp*k],k*k*6+k*4])}
  const bo=r+7+Math.abs(n[0])*w/2+Math.abs(n[1])*h/2;for(let k=0;k<=4;k++)C.push([[p[0]-n[0]*(bo+sp*k),p[1]-n[1]*(bo+sp*k)],18+k*k*8]);
  for(let q=1;q<=4;q++){const d=lat*q/4;if(d<4)continue;[1,-1].forEach(sg=>{for(let k=-1;k<=2;k++)C.push([[c0[0]+pp[0]*d*sg+n[0]*sp*k,c0[1]+pp[1]*d*sg+n[1]*sp*k],6+q*4+Math.abs(k)*10])})}
  let best=null,bc=1e18;const lo=u._lo;if(lo&&Math.hypot(lo[0]-c0[0]+p[0],lo[1]-c0[1]+p[1])<sp*7+lat)C.unshift([[p[0]+lo[0],p[1]+lo[1]],0]);
  for(const [c,pen] of C){let cost=pen;for(const R of put){cost+=ov(c,w,h,R)*30;if(cost>=bc)break}if(cost>=bc)continue;
   for(const q of PS){cost+=hitSeg(c,w,h,q)*h*1.5;if(cost>=bc)break}
   for(const R of OB)cost+=ov(c,w,h,R)*8;
   if(lo&&Math.hypot(c[0]-p[0]-lo[0],c[1]-p[1]-lo[1])<3)cost-=150;   // 前のこまと同じ所を少し優先（回す時にぱたぱた動かない）
   const ex=Math.max(0,Math.abs(c[0])+w/2-W/2+4),ey=Math.max(0,Math.abs(c[1])+h/2-H/2+4);if(ex||ey)cost+=(Math.min(w,ex)*h+Math.min(h,ey)*w)*6;   // 画面の外に切れないように
   if(cost<bc){bc=cost;best=c;if(cost<=-150)break}}
  if(!best)best=c0;put.push([best[0],best[1],w,h]);u._lo=[best[0]-p[0],best[1]-p[1]];
  let q=u._lo;if(u._cu){const dx=q[0]-u._cu[0],dy=q[1]-u._cu[1];if(Math.hypot(dx,dy)>1.5){q=[u._cu[0]+dx*0.3,u._cu[1]+dy*0.3];T.dirty=true}}u._cu=q;   // 動く時はすっと動かす（ぱっと飛ばない）
  o.center.set(0.5-q[0]/w,0.5-q[1]/h);T._ld.push([p,q,w,h,o.material.opacity]);
 });
}
/* 吹き出しから配管へ細い線（どの札がどの配管か分かるように・2026-12-08 ユーザー） */
function labLead(){
 const cv=T.rd&&T.rd.domElement;if(!cv)return;let c=document.getElementById("labLead");
 const D=T._ld||[];if(!c){if(!D.length)return;c=document.createElement("canvas");c.id="labLead";c.style.cssText="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:1";cv.after(c)}
 const W=T.w,H=T.h,r=Math.min(2,window.devicePixelRatio||1);if(c.width!==Math.round(W*r)||c.height!==Math.round(H*r)){c.width=Math.round(W*r);c.height=Math.round(H*r)}
 const g=c.getContext("2d");g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,c.width,c.height);if(!D.length)return;
 g.setTransform(r,0,0,r,W/2*r,H/2*r);g.lineCap="round";
 const bgd=(()=>{try{return /^(kon|kuro)$/.test(localStorage.getItem("pbm_bg")||"")}catch(e){return false}})();
 D.forEach(([p,q,w,h,op])=>{const cx=p[0]+q[0],cy=p[1]+q[1],ex=Math.max(cx-w/2,Math.min(cx+w/2,p[0])),ey=Math.max(cy-h/2,Math.min(cy+h/2,p[1]));
  const L=Math.hypot(ex-p[0],ey-p[1]);if(L<8)return;const a=Math.min(1,op||1);
  g.strokeStyle=bgd?"rgba(203,213,225,"+0.7*a+")":"rgba(71,85,105,"+0.55*a+")";g.fillStyle=g.strokeStyle;g.lineWidth=1.3;
  g.beginPath();g.moveTo(p[0],-p[1]);g.lineTo(ex,-ey);g.stroke();g.beginPath();g.arc(p[0],-p[1],2.4,0,Math.PI*2);g.fill()});
}

function build3D(){build3D0();if(EZ&&DV)ezDvFilter();try{mjTags()}catch(e){}try{dimList()}catch(e){}}
/* 📏 寸法の出し方の切り替え（曲げ共有・3Dの右の「①」・2026-12-07 ユーザー：数字の順番が分かりにくい）。押すたびに 0 今まで（①2,500mm）→ 1 配管に番号だけ＋左に「① 2,500」の一覧 → 2 番号だけ → 3 出さない → 0。pbm_dimv に覚える */
const DIMVN=["寸法を配管に出す","番号＋左に寸法の一覧","番号だけ","寸法を出さない"];
let DIMV0=0;try{DIMV0=+localStorage.getItem("pbm_dimv")||0}catch(e){}
const DIMV=()=>typeof APP!=="undefined"&&APP==="bend"&&!EZ&&!DV&&!GUIDE?DIMV0:0;
function dimList(){let b=$("#dimList");if(!b){const sg=$("#stage");if(!sg)return;b=document.createElement("div");b.id="dimList";sg.appendChild(b)}
 if(DIMV()!==1||LABC.dim===false||!T||!T.LG){b.hidden=true;return}
 const H=[];T.LG.forEach(L=>{const tg=L.tag||"";(L.dims||[]).forEach(dm=>H.push('<div'+(L.id===leg&&dm.i===sel?' class="on"':'')+'><b>'+tg+nm(dm.i)+'</b> '+fmt(dm.l)+'</div>'))});
 b.innerHTML=H.join("");b.hidden=!H.length}

/* ↗ 斜め1本にする2本（赤）の真ん中に番号の札「⑥」「⑦」（2026-12-01 ユーザー：⑥⑦がどれか分からない） */
function mjTags(){if(!MJHL||EZ||DV||!T||!T.grp)return;const FR=(T.legFr&&T.legFr[MJHL.g])||[],R=LR(),rd=T.mRad||10;[MJHL.i,MJHL.i+1].forEach(k=>{const fr=FR[k],r=R[k];if(!fr||!r||!fr.c||!fr.d)return;const s=label(nm(k),1,"#dc2626f2","#ffffff");s.userData.cat="mj";s.position.copy(fr.c.clone().addScaledVector(fr.d,-r.l/2));pxl(s,26,{t:"up"},rd*3);T.grp.add(s)});T.dirty=true}   // かんたん表示の曲げ入力中は、ラベルなどを出し分ける
/* 💧 液管を沿わせて出す（曲げ共有・2026-12-06 ユーザー：ふつうはガス管が下・液管が上。縦はなりで落とし、次に上げ下げする所で位置を変える。天井裏が低い時はガス管の横）。st.lq＝""（出さない）／"up"（上）／"r"・"l"（進む向きの右・左）。曲げているのが液管の時は、もう片方のガス管を下に。見るだけ（T.segs に入れない＝タップで選ばない） */
const LQK=["up","r","l"],lqOn=()=>typeof APP!=="undefined"&&APP==="bend"&&LQK.includes(st.lq);
function liqDraw(L,rd){
 const V3=THREE.Vector3,UP=new V3(0,1,0),Pp=L.P.filter(p=>p.a.distanceTo(p.b)>1e-6),n=Pp.length;if(!n)return;
 const liq=drawnKind()!=="液",ps=legPS(L.id),Dp=(SIZES[ps]||SIZES[st.s])[1],rl=Math.max(rd*0.45,Math.min(rd*1.4,rd*Math.pow(Dp/L.D,0.9))),k=rd+rl+rd*0.25;
 const D=Pp.map(p=>p.b.clone().sub(p.a).normalize()),hz=i=>Pp[i].arc<0&&Math.abs(D[i].y)<0.75;
 const prj=(o,d)=>{o=o.clone().addScaledVector(d,-o.dot(d));if(o.length()<1e-6){o=Math.abs(d.y)<0.9?UP.clone():new V3(1,0,0);o.addScaledVector(d,-o.dot(d))}return o.normalize()};
 const md=i=>{const p=Pp[i],r=L.rows[p.row>=0?p.row:p.arc];return r&&LQK.includes(r.lq)?r.lq:st.lq};   // 区間ごと（行の lq）・無い時は全体
 const want=i=>{const d=D[i],m=md(i);if(m==="up")return prj(liq?UP:UP.clone().negate(),d);const s=d.clone().cross(UP);return prj(m==="r"?s:s.negate(),d)};
 const rot=(o,a,b)=>prj(o.clone().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(a,b)),b);
 const back=(j,i)=>{let t=want(j);for(let m=j;m>i;m--)t=rot(t,D[m],D[m-1]);return t};   // j 本目の向きから i 本目へ「なり」でもどす
 const j0=Pp.findIndex((p,i)=>hz(i));let o=j0>=0?back(j0,0):prj(UP,D[0]);
 const pts=[Pp[0].a.clone().addScaledVector(o,k)];
 for(let i=0;i<n;i++){
  if(i>0)o=rot(o,D[i-1],D[i]);
  const p=Pp[i];
  if(hz(i)){const e=want(i),ang=Math.atan2(o.clone().cross(e).dot(D[i]),o.dot(e));
   if(i>0&&Math.abs(ang)>0.09){const len=p.a.distanceTo(p.b),M=8,f=Math.min(0.4,k*6/len);   // 上⇄横が変わる区間の頭で、ガス管のまわりを回って位置を変える
    for(let q=1;q<=M;q++){const w=o.clone().applyAxisAngle(D[i],ang*q/M);pts.push(p.a.clone().addScaledVector(D[i],len*(0.05+f*q/M)).addScaledVector(w,k))}}
   o=e;if(i===0)pts[0]=p.a.clone().addScaledVector(o,k)}
  else if(p.arc<0){let j=-1;for(let m=i+1;m<n;m++)if(hz(m)){j=m;break}
   if(j>=0){const e=back(j,i),ang=Math.atan2(o.clone().cross(e).dot(D[i]),o.dot(e));
    if(Math.abs(ang)>0.09){const len=p.a.distanceTo(p.b),M=8;   // 縦の真ん中で、ガス管のまわりを回って位置を変える
     pts.push(p.a.clone().addScaledVector(D[i],len*0.3).addScaledVector(o,k));
     for(let q=1;q<=M;q++){const w=o.clone().applyAxisAngle(D[i],ang*q/M);pts.push(p.a.clone().addScaledVector(D[i],len*(0.3+0.4*q/M)).addScaledVector(w,k))}
     o=e}}}
  pts.push(p.b.clone().addScaledVector(o,k));
 }
 const mt=new THREE.MeshStandardMaterial({color:liq?0xdc2626:0x60a5fa,metalness:0.3,roughness:0.4}),Y=new V3(0,1,0);
 for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],len=a.distanceTo(b);if(len<1e-6)continue;
  const m=new THREE.Mesh(new THREE.CylinderGeometry(rl,rl,len,12,1),mt);m.position.copy(a).add(b).multiplyScalar(0.5);m.quaternion.setFromUnitVectors(Y,b.clone().sub(a).normalize());T.grp.add(m);
  if(i<pts.length-1){const s=new THREE.Mesh(new THREE.SphereGeometry(rl,10,8),mt);s.position.copy(b);T.grp.add(s)}}
}
function build3D0(){
 const V=THREE.Vector3,br=brOn();
 const GM=!!(GUIDE&&GUIDE.on);
 if(st.nopipe&&JSON.stringify(st.rows)!==NOPSIG)st.nopipe=false;
 const HIDX=new Set(HID);if(st.nopipe)HIDX.add("m");if(GM)legIds().forEach(x=>{if(x!==GUIDE.g)HIDX.add(x)});
 const RW=(g,rows)=>GM&&g===GUIDE.g?rows.map((r,j)=>j<GUIDE.i?r:j===GUIDE.i&&GUIDE.prog>0?gdLA({...r,a:r.a*Math.min(1,GUIDE.prog)},r):j===GUIDE.i?gdLA({...r,a:0},r):{...r,a:0}):rows;
 if(T.bgrp)while(T.bgrp.children.length){const o=T.bgrp.children.pop();o.traverse(n=>{if(n.geometry)n.geometry.dispose();if(n.material)n.material.dispose()})}
 while(T.grp.children.length){const o=T.grp.children.pop();o.traverse(n=>{if(n.userData&&n.userData.keep)return;if(n.geometry)n.geometry.dispose();if(n.material){if(n.material.map)n.material.map.dispose();n.material.dispose()}})}
 const w0=WALLX[st.units.ws]||WALLX.rb;
 const outDown=t=>st.units.on&&st.units[t]==="out"&&["d","m"].includes(outExitKey(st.units["o"+t],st.units["x"+t]));
 const D0=((st.units.on&&st.units.s==="wall"&&w0.k==="d")||outDown("s"))?new V(0,-1,0):new V(1,0,0);
 const F0=frameFor(D0);
 /* 1本分の配管をたどる */
 function trace(rows,p0,d0,u0,r0,Dl){
  const R0=bR(Dl);
  /* 曲げと曲げの間が曲がり（R）の分より短い時（2026-11-28 ユーザー：残像と終わりがずれる）：その2つの曲がりの R を小さくして間に収める。
     寸法の点（芯と芯の交わる点）は動かさないので、終わりの位置も向きも正しいまま（前は先の点をずらしていて、終わりが寸法より長くなっていた） */
  const TT=rows.map(x=>x.a&&x.a<180?R0*Math.tan(x.a*Math.PI/360):0);
  rows.forEach((x,j)=>{const s0=(j>0?TT[j-1]:0)+TT[j],L=Math.max(0,+x.l||0);if(s0>L&&s0>0){const k=L/s0;if(j>0)TT[j-1]*=k;TT[j]*=k}});
  let d=d0.clone(),u=u0.clone(),r=r0.clone(),C=p0.clone(),pos=p0.clone();
  const P=[],dims=[],bends={},ofsL=[],angL=[],frames=[];
  const seg=(a,b,row,arc)=>{P.push({a:a.clone(),b:b.clone(),row,arc})};
  rows.forEach((row,i)=>{
   C=C.clone().addScaledVector(d,row.l);
   frames[i]={c:C.clone(),d:d.clone(),u:u.clone(),r:r.clone()};
   const th=row.a*Math.PI/180;
   if(!row.a){seg(pos,C,i,-1);if(row.l>0)dims.push({a:pos.clone(),b:C.clone(),l:row.l,i});pos=C.clone();return}
   const R=row.a>=180?R0:TT[i]/Math.tan(th/2),Tn=row.a>=180?R0:TT[i];
   let e=C.clone().addScaledVector(d,-Tn);
   if(e.clone().sub(pos).dot(d)<0)e=pos.clone();
   seg(pos,e,i,-1);if(row.l>0)dims.push({a:pos.clone(),b:C.clone(),l:row.l,i});
   const tw=effT(i,rows)*Math.PI/180;
   if(row.o)ofsL.push({a:pos.clone(),b:C.clone(),v:row.l*Math.sin(th),i});
   const b=u.clone().multiplyScalar(Math.cos(tw)).addScaledVector(r,Math.sin(tw));
   bends[i]={e:e.clone(),b:b.clone(),u:u.clone(),r:r.clone()};
   const cen=e.clone().addScaledVector(b,R);
   let prev=e.clone();
   const N=Math.max(3,Math.ceil(row.a/6));
   for(let k=1;k<=N;k++){
    const ph=th*k/N;
    const q=cen.clone().addScaledVector(b,-R*Math.cos(ph)).addScaledVector(d,R*Math.sin(ph));
    seg(prev,q,-1,i);prev=q;
   }
   {const ph=th/2,mid=cen.clone().addScaledVector(b,-R*Math.cos(ph)).addScaledVector(d,R*Math.sin(ph));
    angL.push({p:mid,o:mid.clone().sub(cen).normalize(),a:row.a,i});}
   if(row.a>=180)C=C.clone().addScaledVector(b,2*R);
   const n=d.clone().cross(b).normalize();
   d=d.clone().applyAxisAngle(n,th);u=u.clone().applyAxisAngle(n,th);r=r.clone().applyAxisAngle(n,th);
   pos=prev.clone();
  });
  return{P,dims,bends,ofsL,angL,frames,pos,d,u,r};
 }
const LG=[];
 {const z=SIZES[st.s],t=trace(RW("m",st.rows),new V(),F0.ex,F0.ey,F0.ez,z[1]);
  const mc=bgPipe();LG.push({id:"m",tag:"",col:mc,css:"#"+mc.toString(16).padStart(6,"0"),rows:st.rows,z,D:z[1],lim:z[2],par:null,...t});}
 st.bl.forEach(o=>{
  const par=LG.find(x=>x.id===o.p),z=SIZES[o.s],t=trace(RW(o.id,o.rows),par.pos,par.d,par.u,par.r,z[1]),css=legColor(o.id);
  LG.push({id:o.id,tag:o.id.toUpperCase(),col:parseInt(css.slice(1),16),css,rows:o.rows,z,D:z[1],lim:z[2],par:o.p,...t});
 });
 T.segs=[];
 T.legFr={};LG.forEach(L=>{T.legFr[L.id]=L.frames});T.LG=LG;
 T.legBox={};LG.forEach(L=>{const b=new THREE.Box3();L.P.forEach(p=>{b.expandByPoint(p.a);b.expandByPoint(p.b)});b.expandByPoint(L.pos);T.legBox[L.id]=b});
 const hasKid=L=>LG.some(x=>x.par===L.id),LEAF=LG.filter(L=>!hasKid(L));
 LG.forEach(L=>{L.sum=L.rows.reduce((s,x)=>s+x.l,0);L.over=L.sum>L.lim});
 const bb=new THREE.Box3();
 LG.forEach(L=>L.P.forEach(p=>{bb.expandByPoint(p.a);bb.expandByPoint(p.b)}));
 bb.expandByPoint(new V());
 const endEx=(t,L)=>{
  const k=st.units[t],wk=st.units["w"+t];
  if((k==="wall"&&(WALLX[wk]||WALLX.rb).k==="d")||outDown(t))return new V(0,-1,0);
  let h=new V(-L.d.x,0,-L.d.z);
  if(h.length()<0.2){h=null;
   for(let i=L.P.length-1;i>=0;i--){const q=L.P[i].b.clone().sub(L.P[i].a);q.y=0;if(q.length()>1e-3){h=q.negate();break}}
   if(!h)h=new V(-1,0,0)}
  return h.normalize();
 };
 const UN=[];
 if(st.units.on&&!GM){
  const ul=[["s",new V(),D0,LG[0]]];
  LEAF.forEach(L=>{const k=br?"L"+L.id:"e";ul.push([k,L.pos.clone(),endEx(k,L),L])});
  ul.forEach(([t,org,ex,L])=>{
   const type=st.units[t];if(!type)return;
   try{
    const mk=makeUnit(type,{kind:st.info.kind,wx:st.units["w"+t],om:st.units["o"+t],ox:st.units["x"+t],ck:st.units["c"+t],mm:st.units["m"+t],wm:st.units["k"+t]}),f=frameFor(ex,t==="e"?st.units.he:null);
    mk.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.ex,f.ey,f.ez));
    mk.g.position.copy(org);mk.g.updateMatrixWorld(true);
    bb.union(new THREE.Box3().setFromObject(mk.g));
    const c2=mk.c2?{cy:mk.g.localToWorld(new V(...mk.c2.ceil)).y,ctr:mk.g.localToWorld(new V(...mk.c2.ceil)),nk:mk.g.localToWorld(new V(...mk.c2.neko)),bolts:mk.c2.bolts.map(b=>mk.g.localToWorld(new V(...b))),ba:mk.c2.ba,bb:mk.c2.bb,nkTxt:mk.c2.nkTxt||""}:null;
    const dr=mk.dr?{p:mk.g.localToWorld(new V(...mk.dr.p)),d:new V(...mk.dr.d).transformDirection(mk.g.matrixWorld)}:null;
    UN.push({g:mk.g,name:mk.name,top:mk.top,cx:mk.cx,cz:mk.cz||0,labs:mk.labs||[],c2,org,f,L,t,dr});
   }catch(err){console.warn("unit",err)}
  });
 }
 let GY=null,CY=null;
 const C2=UN.find(u=>u.c2);
 const SCV=typeof SCAN!=="undefined"&&SCAN&&SCAN.obj&&st.scan&&st.scan.show;
 if((st.gnd.on||st.gnd.c||(st.bld&&st.bld.length&&!BH())||SCV)&&!GM){
  const G=st.gnd,IN=["cas","cas2","ceil","wall","flr"];
  if(G.mode==="auto"&&C2)GY=C2.c2.cy-G.ch;   // 天カセ2方向があれば：その天井面＝天井、地面は天井高さぶん下
  else if(G.mode==="start")GY=-G.h;
  else if(G.mode==="pipe"){
   const L=LG.find(x=>x.id===G.g);
   if(L){const sg=L.P.find(p=>p.row===G.r&&p.arc<0&&p.a.distanceTo(p.b)>1e-3);const y=sg?(sg.a.y+sg.b.y)/2:L.pos.y;GY=y-G.h}
  }
  else if(G.mode==="unit"){
   const u=UN.find(x=>x.t===G.unit&&IN.includes(st.units[x.t]))||UN.find(x=>IN.includes(st.units[x.t]));
   if(u){const b=new THREE.Box3().setFromObject(u.g);GY=b.min.y-G.h}
  }
  if(GY===null)GY=bb.min.y;
  if(G.c)CY=(G.mode==="auto"&&C2)?C2.c2.cy:GY+G.ch;
  {const c0=bb.getCenter(new V());if(G.on)bb.expandByPoint(new V(c0.x,GY,c0.z));if(CY!==null)bb.expandByPoint(new V(c0.x,CY,c0.z))}
 }
 if(GY!==null&&st.bld&&st.bld.length&&!BH()){const CHb=CY!==null?CY-GY:st.gnd.ch;st.bld.forEach(o=>{const h=o.full?CHb:o.h,y0=GY+(o.full?0:o.y),R2=Math.hypot(o.w,o.d)/2;bb.expandByPoint(new V(o.x-R2,y0,o.z-R2));bb.expandByPoint(new V(o.x+R2,y0+h,o.z+R2))})}
 T.GYr=GY;if(SCV&&GY!==null&&!GM){try{scanApply();bb.union(new THREE.Box3().setFromObject(SCAN.obj))}catch(e){}}
 try{updNop()}catch(e){}
 T.gy=st.gnd.on?GY:null;T.cy=CY;T.UN=UN;T.GYr=GY;T.CHh=GY!==null&&CY!==null?CY-GY:st.gnd.ch;
 if(typeof addDrain3D==="function"&&!GM&&!EZ){try{addDrain3D(UN,bb)}catch(e){console.warn("drain",e)}}   // ドレン配管（drain.js）。かんたん表示では描かない
 else if(EZ)T.drSegs=[];   // 描いていないドレンを3Dのタップで選ばないように
 const sz=bb.getSize(new V()),ctr=bb.getCenter(new V());T.ctr=ctr;
 const ext=Math.max(sz.x,sz.y,sz.z,300);
 const Dmax=Math.max(...LG.map(L=>L.D));
 LG.forEach(L=>{L.rad=GM?L.D*0.6:Math.min(L.D/2*4,Math.max(L.D/2,ext*0.0065*Math.pow(L.D/Dmax,0.9)))});
 const rad=Math.max(...LG.map(L=>L.rad));T.mRad=(LG.find(L=>L.id==="m")||{}).rad;   // 本管の太さ（kiru.js の色分け・輪）
 T.ext=ext;T.center.copy(ctr);
 const omat=new THREE.MeshBasicMaterial({color:0x0b1f4d,side:THREE.BackSide});
 const hi=new THREE.MeshStandardMaterial({color:0xfbbf24,metalness:0.3,roughness:0.35});
 const Y=new V(0,1,0);
 /* 👻 残像：変える前の形を薄い灰色で（さわっても選ばない） */
 if(GHOST&&ghostOn()&&!GM&&!DV){const L=LG.find(x=>x.id===GHOST.g);if(L){const par=L.par?LG.find(x=>x.id===L.par):null,st0=L.id==="m"?{p:new V(),d:F0.ex,u:F0.ey,r:F0.ez}:par?{p:par.pos,d:par.d,u:par.u,r:par.r}:null;
  if(st0){try{const t=trace(GHOST.rows,st0.p,st0.d,st0.u,st0.r,L.D),gm=new THREE.MeshBasicMaterial({color:0x64748b,transparent:true,opacity:0.32,depthWrite:false}),rd=L.rad*0.95;
   t.P.forEach(p=>{const len=p.a.distanceTo(p.b);if(len<1e-6)return;const m=new THREE.Mesh(new THREE.CylinderGeometry(rd,rd,len,14,1),gm);m.position.copy(p.a).add(p.b).multiplyScalar(0.5);m.quaternion.setFromUnitVectors(Y,p.b.clone().sub(p.a).normalize());m.renderOrder=-1;T.grp.add(m)});const dd=Math.round(t.pos.distanceTo(L.pos));if(GHOST.dd!==dd){GHOST.dd=dd;setTimeout(()=>{try{selAct()}catch(e){}},0)}}catch(e){}}}}
 LG.forEach(L=>{
  if(HIDX.has(L.id))return;
  const rd=L.rad,tg=L.tag;
  const mat=new THREE.MeshStandardMaterial({color:L.col,metalness:0.35,roughness:0.32});
  const matO=new THREE.MeshStandardMaterial({color:0xf97316,metalness:0.35,roughness:0.32});
  const MJR=!EZ&&!DV&&MJHL&&L.id===MJHL.g&&L.id===leg?new THREE.MeshStandardMaterial({color:0xef4444,metalness:0.2,roughness:0.4}):null,HLR=EZ&&DV&&DV.hl!=null?DV.hl:sel,RED2=EZ&&DV&&DV.ez===2&&L.id===DV.g?new THREE.MeshStandardMaterial({color:0xef4444,metalness:0.2,roughness:0.4}):null;   // かんたん表示：強調する行／STEP 2 の曲げた後（仮）
  let acc=0;
  const cyl=(pa,pb,mt,sph,rowi)=>{
   const len=pa.distanceTo(pb);if(len<1e-6)return;
   T.segs.push({g:L.id,a:pa.clone(),b:pb.clone(),row:rowi});
   const m=new THREE.Mesh(new THREE.CylinderGeometry(rd,rd,len,20,1),mt);
   m.position.copy(pa).add(pb).multiplyScalar(0.5);
   m.quaternion.setFromUnitVectors(Y,pb.clone().sub(pa).normalize());
   T.grp.add(m);
   const ol=new THREE.Mesh(new THREE.CylinderGeometry(rd*1.16,rd*1.16,len,20,1,true),omat);
   ol.position.copy(m.position);ol.quaternion.copy(m.quaternion);T.grp.add(ol);
   let s=null;
   if(sph){
    s=new THREE.Mesh(new THREE.SphereGeometry(rd,14,10),mt);s.position.copy(pb);T.grp.add(s);
    const so=new THREE.Mesh(new THREE.SphereGeometry(rd*1.16,14,10),omat);so.position.copy(pb);T.grp.add(so);
   }
   if(DV)ezOvSeg(pa,pb,L.id===DV.g&&rowi===DV.i+1?0xef4444:mt===hi?0xfbbf24:L.col,sph,ext);   // かんたん表示の全体図用（太めの簡単な配管）
  };
  L.P.forEach(p=>{
   const len=p.a.distanceTo(p.b);
   const hl=L.id===leg&&(p.row===HLR||p.arc===HLR),sph=p.arc>=0;
   if(len<1e-6){return}
   const ri=p.row>=0?p.row:p.arc;
   if(RED2&&ri===DV.i+1)cyl(p.a,p.b,RED2,sph,ri);
   else if(MJR&&(p.row===MJHL.i||p.row===MJHL.i+1||p.arc===MJHL.i))cyl(p.a,p.b,MJR,sph,ri);   // ↗ 斜め1本にする2本（赤）
   else if(hl)cyl(p.a,p.b,hi,sph,ri);
   else if(acc>=L.lim)cyl(p.a,p.b,matO,sph,ri);
   else if(acc+len>L.lim){
    const pt=p.a.clone().lerp(p.b,(L.lim-acc)/len);
    cyl(p.a,pt,mat,false,ri);cyl(pt,p.b,matO,sph,ri);
   }else cyl(p.a,p.b,mat,sph,ri);
   acc+=len;
  });
  if(lqOn()&&!GM&&!DV&&!EZ)try{liqDraw(L,rd)}catch(e){console.warn("liq",e)}   // 💧 液管を沿わせる
  const cs=L.id===leg;
  if(DIMV()<3)L.dims.forEach(dm=>{   // 📏 寸法の出し方（DIMV：0 今まで・1 番号だけ＋左に一覧・2 番号だけ・3 出さない）
   const on=cs&&dm.i===HLR;
   const s=label(DIMV()?tg+nm(dm.i):tg+nm(dm.i)+" "+fmt(dm.l)+"mm",ext*0.042,on?"#fef3c7f2":"#ffffffee","#0c4a6e");
   s.position.copy(dm.a).add(dm.b).multiplyScalar(0.5);
   s.userData.cat="dim";s.userData.ri=dm.i;s.userData.g=L.id;pxl(s,on?24:20,{t:"perp",a:dm.a,b:dm.b},rd);
   T.grp.add(s);
  });
  if(st.sup.on&&!GM&&!EZ)L.dims.forEach(dm=>{   // 支持：かんたん表示では描かない（設定 st.sup.on は変えない）
   const dir=dm.b.clone().sub(dm.a);if(dir.length()<1e-6)return;dir.normalize();
   const p0=dm.b.clone().addScaledVector(dir,-dm.l);
   supPos(dm.l,Math.abs(dir.y)>0.8).forEach(x=>{
    const ring=new THREE.Mesh(new THREE.TorusGeometry(rd*1.55,rd*0.32,10,24),new THREE.MeshStandardMaterial({color:Math.abs(dir.y)>0.8?0x7c3aed:0xe11d48,metalness:.2,roughness:.45}));
    ring.position.copy(p0).addScaledVector(dir,x);ring.quaternion.setFromUnitVectors(new V(0,0,1),dir);T.grp.add(ring);
   });
   /* 支持の間隔を3Dにも（表示の設定「支持の間隔」でオンオフ） */
   {const P=[0,...supPos(dm.l,Math.abs(dir.y)>0.8),dm.l];if(P.length>2)for(let k=0;k<P.length-1;k++){const v=P[k+1]-P[k];if(v<1)continue;
     const s=label("↔"+fmt(Math.round(v)),ext*0.03,"#ffe4e6f2","#9f1239");s.position.copy(p0).addScaledVector(dir,(P[k]+P[k+1])/2);s.userData.cat="sgap";pxl(s,17,{t:"perp",a:dm.a,b:dm.b,dn:true},rd);T.grp.add(s)}}
  });
  L.angL.forEach(g=>{
   const on=cs&&g.i===sel;
   const s=label(g.a+"°"+(g.a>=180?" 返し":""),ext*(on?0.065:0.052),ANGC[g.a]||"#475569","#ffffff");
   s.position.copy(g.p);s.userData.cat="ang";s.userData.ri=g.i;s.userData.g=L.id;pxl(s,on?26:22,{t:"out",o:g.o},rd);T.grp.add(s);
  });
  L.ofsL.forEach(o=>{const s=label("↔ 差 "+fmt(o.v)+"mm",ext*0.035,"#ede9fef2","#5b21b6");s.position.copy(o.a).add(o.b).multiplyScalar(0.5);s.userData.cat="ofs";pxl(s,19,{t:"perp",a:o.a,b:o.b,dn:true},rd);T.grp.add(s)});
  if(br){
   /* 配管サイズの表示：いちばん長い直管の真ん中 */
   let best=null,bl=0;L.P.forEach(p=>{if(p.arc<0){const l=p.a.distanceTo(p.b);if(l>bl){bl=l;best=p}}});
   if(best){
    const s=label(legName(L.id)+" "+L.z[0],ext*0.045,L.css+"f2","#ffffff");
    s.position.copy(best.a).add(best.b).multiplyScalar(0.5);s.userData.cat="size";
    pxl(s,22,{t:"perp",a:best.a,b:best.b,dn:true},rd);T.grp.add(s);
   }
  }
 });
LG.filter(L=>!GM&&hasKid(L)&&!HIDX.has(L.id)).forEach(P0=>{
  /* 分岐の継手 */
  const jr=P0.rad*1.4;
  const jm=new THREE.Mesh(new THREE.SphereGeometry(jr,18,14),new THREE.MeshStandardMaterial({color:0xb45309,metalness:.6,roughness:.35}));
  jm.position.copy(P0.pos);T.grp.add(jm);
  const s=label("🔀 分岐",ext*0.045,"#fef3c7f2","#92400e");
  s.position.copy(P0.pos);s.userData.cat="size";pxl(s,22,{t:"up"},jr);T.grp.add(s);
 });
 const cl=LG.find(x=>x.id===leg)||LG[0],bd=(GM||HIDX.has(cl.id))?null:cl.bends[sel];
 if(bd){
  const rd=cl.rad,L=ext*0.11,am=new THREE.MeshStandardMaterial({color:0xef4444,roughness:.4});
  const q=new THREE.Quaternion().setFromUnitVectors(Y,bd.b);
  const sh=new THREE.Mesh(new THREE.CylinderGeometry(rd*0.4,rd*0.4,L*0.7,10),am);
  sh.position.copy(bd.e).addScaledVector(bd.b,L*0.35);sh.quaternion.copy(q);sh.userData.ezk=1;T.grp.add(sh);
  const cn=new THREE.Mesh(new THREE.ConeGeometry(rd*1.1,L*0.3,14),am);
  cn.position.copy(bd.e).addScaledVector(bd.b,L*0.85);cn.quaternion.copy(q);cn.userData.ezk=1;T.grp.add(cn);
  const row=cl.rows[sel],NM=["上","右","下","左"],si=[0,90,180,270].indexOf(effT(sel,cl.rows));
  const s=label(dirName(effT(sel,cl.rows))+"へ "+row.a+"°",ext*0.045,"#fee2e2f2","#7f1d1d");
  s.position.copy(bd.e).addScaledVector(bd.b,L*1.2);s.userData.cat="bend";pxl(s,22);T.grp.add(s);
  // 進行方向から見た 上・右・下・左 の目印（曲げ始めの位置）
  const cr=Math.max(rd*3.4,ext*0.06);
  const dirs=[bd.u,bd.r,bd.u.clone().negate(),bd.r.clone().negate()];
  dirs.forEach((v,k)=>{
   const on=k===si,gm=new THREE.MeshBasicMaterial({color:on?0xef4444:0x94a3b8});
   const sp=new THREE.Mesh(new THREE.CylinderGeometry(rd*0.14,rd*0.14,cr,6),gm);
   sp.position.copy(bd.e).addScaledVector(v,cr/2);sp.quaternion.setFromUnitVectors(Y,v);sp.userData.ezk=1;T.grp.add(sp);
   const dot=new THREE.Mesh(new THREE.SphereGeometry(rd*(on?0.8:0.5),12,8),gm);
   dot.position.copy(bd.e).addScaledVector(v,cr);dot.userData.ezk=1;T.grp.add(dot);
   if(!on){const t=label(NM[k],ext*0.032,"#ffffffcc","#475569");t.position.copy(bd.e).addScaledVector(v,cr*1.4);t.userData.cat="bend";pxl(t,17);T.grp.add(t)}
  });
 }
 UN.forEach(u=>{
  T.grp.add(u.g);try{u.g.visible=!bldHid(["cas","cas2","ceil","wall","flr"].includes(st.units[u.t])?"ind":"out")}catch(e){}   // 3Dの下の「空調」の室内機・室外機ボタン
  const rd=u.L.rad;
  try{
   const sq=new THREE.Quaternion().setFromUnitVectors(Y,u.f.ex);
   const ins=new THREE.Mesh(new THREE.CylinderGeometry(rd*1.9,rd*1.9,120,20),new THREE.MeshStandardMaterial({color:0x374151,roughness:.8}));
   ins.position.copy(u.org).addScaledVector(u.f.ex,-10);ins.quaternion.copy(sq);T.grp.add(ins);
   const nut=new THREE.Mesh(new THREE.CylinderGeometry(rd*2.4,rd*2.4,16,6),new THREE.MeshStandardMaterial({color:0xb8860b,metalness:.6,roughness:.35}));
   nut.position.copy(u.org).addScaledVector(u.f.ex,38);nut.quaternion.copy(sq);T.grp.add(nut);
  }catch(err){console.warn("stub",err)}
  const s=label("🏠 "+(br&&u.t!=="s"?u.t.slice(1).toUpperCase()+" ":"")+u.name,ext*0.045,"#ffffffee","#0c4a6e");
  s.position.copy(u.org).addScaledVector(u.f.ex,u.cx).addScaledVector(u.f.ey,u.top).addScaledVector(u.f.ez,u.cz);s.userData.cat="unit";pxl(s,24,{t:"up"},0);T.grp.add(s);
  (u.labs||[]).forEach(q=>{const w=u.g.localToWorld(new V(q.p[0],q.p[1],q.p[2])),b=label(q.t,ext*0.035,"#fff7edf2","#9a3412","udim");b.position.copy(w);b.userData.cat=q.c||"udim";pxl(b,18);T.grp.add(b)});
 });
 const flag=(pt,txt,bg,fg,col)=>{
  const h=ext*0.13;
  const pole=new THREE.Mesh(new THREE.CylinderGeometry(rad*0.28,rad*0.28,h,8),new THREE.MeshStandardMaterial({color:col,roughness:.5}));
  pole.position.copy(pt);pole.position.y+=h/2;pole.userData.flag=1;T.grp.add(pole);   // flag：図面編集の3Dへは送らない（旗の文字と一緒の物）
  const ball=new THREE.Mesh(new THREE.SphereGeometry(rad*0.8,14,10),new THREE.MeshStandardMaterial({color:col,roughness:.4}));
  ball.position.copy(pt);ball.position.y+=h;ball.userData.flag=1;T.grp.add(ball);
  const s=label(txt,ext*0.05,bg,fg);s.position.copy(pt);s.position.y+=h;s.userData.cat="flag";pxl(s,26,{t:"up"},rad*0.8);T.grp.add(s);
 };
 if(typeof PLAN!=="undefined"&&PLAN&&PLAN.show&&(PLAN.map||(PLAN.img&&PLAN.mmpp&&PLAN.org))&&!GM){try{addPlan3D()}catch(e){console.warn("plan3d",e)}}
 if(typeof addPlan3D2==="function"&&!GM){try{addPlan3D2()}catch(e){console.warn("plan3d2",e)}}   // 下の図面（shita.js）
 if(CY!==null&&!EZ){ // 天井（青みのある白・半透明）。かんたん表示は ezRoom で描く
  const size=Math.max(sz.x,sz.z)*1.5+1500;
  if(THREE.PlaneGeometry){
   const pl=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({color:0x93c5fd,transparent:true,opacity:.16,side:THREE.DoubleSide,depthWrite:false}));
   pl.rotation.x=-Math.PI/2;pl.position.set(ctr.x,CY,ctr.z);pl.renderOrder=-1;T.grp.add(pl);
  }
  if(THREE.GridHelper){
   const gh=new THREE.GridHelper(size,Math.max(4,Math.round(size/910)),0x2563eb,0x60a5fa);
   gh.material.transparent=true;gh.material.opacity=.22;gh.material.depthWrite=false;gh.position.set(ctr.x,CY-0.5,ctr.z);T.grp.add(gh);
  }
  const s=label("天井"+(GY!==null?" 地面から "+fmt(CY-GY):""),ext*0.035,"#dbeafef2","#1e3a8a","ceilh");
  s.position.set(ctr.x-size*0.3,CY,ctr.z-size*0.3);s.userData.cat="gnd";pxl(s,18);T.grp.add(s);
 }
 if(SCV&&GY!==null&&!GM){try{addScan3D()}catch(e){console.warn("scan",e)}}
 if(GY!==null){try{addBld3D(GY,CY!==null?CY-GY:st.gnd.ch,ext)}catch(e){console.warn("bld",e)}}else T.bldM=[];
 try{addDL3D(GY!==null?GY:0,ext)}catch(e){console.warn("dl",e)}
 if(!GM){try{addKabe3D(ext,GY,CY)}catch(e){console.warn("kabe3d",e)}}
 UN.forEach(u=>{if(!u.c2)return; // ネコ（吊り金具）の高さ
  const p=u.c2.nk,parts=[];
  if(GY!==null&&(st.gnd.on||st.gnd.c))parts.push("地面から "+fmt(p.y-GY));
  parts.push("天井から "+(u.c2.nkTxt||fmt(CY!==null?p.y-CY:100)));
  const s=label("ネコ（吊り金具） "+parts.join(" ／ "),ext*0.035,"#fef9c3f2","#713f12","neko");
  s.position.copy(p);s.userData.cat="neko";pxl(s,19,{t:"up"},0);T.grp.add(s);
  if(GY!==null&&(st.gnd.on||st.gnd.c)&&p.y-GY>200){ // 地面→ネコの矢印（ネコの色）
   const c=u.c2.ctr,dx=p.x-c.x,dz=p.z-c.z,dl=Math.hypot(dx,dz)||1,ax=p.x+dx/dl*160,az=p.z+dz/dl*160,H=p.y-GY,col=0xca8a04,
    mk=(geo,y)=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:col}));m.position.set(ax,y,az);m.userData.dimcat="neko";T.grp.add(m);return m};
   mk(new THREE.BoxGeometry(8,Math.max(1,H-100),8),GY+H/2);
   mk(new THREE.ConeGeometry(20,60,12),p.y-30);const dn=mk(new THREE.ConeGeometry(20,60,12),GY+30);dn.rotation.x=Math.PI;
   [[GY,1],[p.y,0]].forEach(([y])=>{const t=new THREE.Mesh(new THREE.BoxGeometry(120,6,120),new THREE.MeshBasicMaterial({color:col}));t.position.set(ax,y,az);t.userData.dimcat="neko";T.grp.add(t)});
   const k=new THREE.Mesh(new THREE.BoxGeometry(6,6,1),new THREE.MeshBasicMaterial({color:col}));k.position.set((ax+p.x)/2,p.y,(az+p.z)/2);k.scale.z=160;k.rotation.y=Math.atan2(dx,dz);k.userData.dimcat="neko";T.grp.add(k);
   const m=label("↕ 地面→ネコ "+fmt(H),ext*0.035,"#fef9c3f2","#713f12","neko");m.position.set(ax,GY+H/2,az);m.userData.cat="neko";pxl(m,18);T.grp.add(m);
  }
 });
 if(GY!==null&&st.gnd.on&&!EZ){   // 地面。かんたん表示は ezRoom で描く
  const size=Math.max(sz.x,sz.z)*1.5+1500;
  if(THREE.PlaneGeometry){
   const pl=new THREE.Mesh(new THREE.PlaneGeometry(size,size),new THREE.MeshBasicMaterial({color:0x7c8f5a,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}));
   pl.rotation.x=-Math.PI/2;pl.position.set(ctr.x,GY,ctr.z);pl.renderOrder=-1;T.grp.add(pl);
  }
  if(THREE.GridHelper){
   const gh=new THREE.GridHelper(size,Math.max(4,Math.round(size/500)),0x55663a,0x8a9a6a);
   gh.material.transparent=true;gh.material.opacity=.28;gh.material.depthWrite=false;gh.position.set(ctr.x,GY+0.5,ctr.z);T.grp.add(gh);
  }
  /* 地面からの高さ（曲げの角・起点・終点） */
  const pts=[],seen=new Set(),addP=(p,rd,end)=>{const k=[p.x,p.y,p.z].map(v=>Math.round(v/5)).join(",");if(seen.has(k))return;seen.add(k);pts.push({p,rd,end})};
  /* 高さが変わった所だけ表示（起点は必ず） */
  const lastH={};
  LG.forEach(L=>{
   let prev=L.id==="m"?0:(lastH[L.par]!==undefined?lastH[L.par]:null);
   const chk=(p,end)=>{const h=p.y;if(prev===null||Math.abs(h-prev)>10){if(!HIDX.has(L.id))addP(p,L.rad,end);prev=h}else if(end&&!HIDX.has(L.id))pts.push({p,rd:L.rad,end,nolab:true})};
   if(L.id==="m"&&!HIDX.has("m"))addP(new V(),L.rad,true);
   L.dims.forEach(dm=>chk(dm.b,false));
   if(!hasKid(L))chk(L.pos,true);
   lastH[L.id]=prev;
  });
  const lm=new THREE.MeshBasicMaterial({color:0x64748b,transparent:true,opacity:.6});
  pts.forEach(({p,rd,end,nolab})=>{
   const h=p.y-GY;
   if(h>1&&(end||!nolab)){
    const ln=new THREE.Mesh(new THREE.CylinderGeometry(rad*0.12,rad*0.12,h,6),lm);ln.position.set(p.x,GY+h/2,p.z);T.grp.add(ln);
    const ft=new THREE.Mesh(new THREE.SphereGeometry(rad*0.45,10,8),lm);ft.position.set(p.x,GY,p.z);T.grp.add(ft);
   }
   if(nolab)return;
   const s=label("↕ "+fmt(h),ext*0.035,"#ecfccbf2","#365314");
   s.position.set(p.x,GY+Math.max(h,0)/2,p.z);s.userData.cat="gnd";pxl(s,17);T.grp.add(s);
  });

 }
 T.ezRoomY=null;if(!GM&&EZROOM&&EZ)ezRoom(GY,CY,!!C2,ext);   // かんたん表示：天井面・床面（表示用）。くわしい表示の全体図は面でなく「上・右・前」の矢印（2026-11-17 ユーザー）
 if(!GM&&!HIDX.has("m"))flag(new V(),"🟢 起点","#dcfce7f2","#14532d",0x16a34a);
 LEAF.filter(L=>!GM&&!HIDX.has(L.id)).forEach(L=>flag(L.pos,br?"🔴 終点"+L.tag:"🔴 終点","#fee2e2f2","#7f1d1d",0xdc2626));
 const anyOver=LG.some(L=>L.over);
 $("#chip").className="chip"+(anyOver?" over":"");
 $("#chip").innerHTML=ICO(RULER_ICO)+(br?LG.map(L=>legName(L.id)+" "+fmt(L.sum)).join(" ／ ")+(anyOver?" ⚠️":""):`${fmt(LG[0].sum)}mm`+(st.goal?` 🎯${fmt(st.goal)}`:"")+(anyOver?" ⚠️":""));
  updSupUI();
 T.grp.traverse(o=>{if(o.userData&&o.userData.lab)o.visible=!GM&&labShow(o);else if(o.userData&&o.userData.dimcat)o.visible=LABC[o.userData.dimcat]!==false});
 try{T.grp.quaternion.set(0,0,0,1)}catch(e){}T.grp.position.set(0,0,0);
 if(GM){
  /* 曲げ手順：これから曲げる所をベンダーの上に置いた向きにする（台の面＝水平） */
  const L=LG.find(x=>x.id===GUIDE.g),rows=legRows(GUIDE.g),i=GUIDE.i,row=rows[i],fr=L&&L.frames[i];
  if(L&&fr&&row){
   const t=effT(i,rows)*Math.PI/180,b=fr.u.clone().multiplyScalar(Math.cos(t)).addScaledVector(fr.r,Math.sin(t));
   const sg=dieR(L.D)?-1:1,n=fr.d.clone().cross(b).normalize().multiplyScalar(sg),e3=fr.d.clone().cross(n).normalize();
   const Dl=L.D,R=bR(Dl),Tn=row.a>=180?R:R*Math.tan(row.a*Math.PI/360);
   const rev=!!(GUIDE.rev&&GUIDE.rev[i]),TnOf=aa=>aa>=180?R:R*Math.tan(aa*Math.PI/360);
   const traceR=rx=>{if(GUIDE.g==="m")return trace(rx,new V(),F0.ex,F0.ey,F0.ez,Dl);const o=legObj(GUIDE.g),par=LG.find(x=>x.id===o.p);return trace(rx,par.pos,par.d,par.u,par.r,Dl)};
   /* 配管の置き方（ベンダーに対する向き）。rev＝逆向き（反対から差し込む）：まだ真っ直ぐな残りをガイド側に置き、曲げた側がシューに巻き付く */
   /* TA515：シューは動かさず、シューの半円の側（ガイド側）に置いた配管（測った側）がシューに巻き付く（2026-11-01 ユーザー：曲がるのは端の側。印を赤いラインからバックで後ろに下げるので、こうでないと寸法が合わない）。置き方は今までと同じ */
   const TAF=(benFor(L.D)||BENDER)==="ta515";
   const gsh=aa=>TAF&&!rev?fr.d.clone().multiplyScalar(-(aa>=180?R:R*Math.tan(aa*Math.PI/360))):new V();   // 曲げた後の形（うすいオレンジ）・床の確かめは、角が今の配管の角の所に来るようにずらす
   const poseOf=(aCur,rv)=>{
    const th=aCur*Math.PI/180,c=Math.cos(th),s2=Math.sin(th),e=fr.c.clone().addScaledVector(fr.d,-TnOf(aCur));
    let X,Yv,Z,anc;
    if(TAF){if(!rv){X=fr.d.clone().multiplyScalar(c).addScaledVector(b,s2);Yv=n.clone();anc=e.clone().addScaledVector(fr.d,R*s2).addScaledVector(b,R*(1-c))}else{X=fr.d.clone().negate();Yv=n.clone().negate();anc=e}Z=X.clone().cross(Yv)}
    else if(!rv){X=fr.d.clone();Yv=n.clone();Z=e3.clone();anc=e}
    else{const d2=fr.d.clone().multiplyScalar(c).addScaledVector(b,s2),b2=b.clone().multiplyScalar(c).addScaledVector(fr.d,-s2);
     anc=e.clone().addScaledVector(b,R).addScaledVector(b2,-R);X=d2.negate();Yv=n.clone().negate();Z=X.clone().cross(Yv)}
    const q=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Yv,Z)).invert();
    return{q,pos:new V(-Tn,0,0).sub(anc.clone().applyQuaternion(q))};
   };
   const rowsAt=aa=>rows.map((r,j)=>j<i?r:j===i?gdLA({...r,a:aa},r):{...r,a:0});
   /* ラチェット式 RB-147W：シューが円弧のまん中にあるので、曲げるにつれて配管をシューの方へ寄せる（曲げ終わりで円弧の中心＝シューの中心） */
   const BK=benFor(L.D)||BENDER,rbOff=(BENDERS[BK].rat&&benOn(L.D))?(Tn-R*row.a*Math.PI/360)*(rev?1:-1):0,rbS=(P,k)=>{if(rbOff)P.pos.x+=rbOff*k;return P};
   /* ラチェット式：シューが押し上がり、配管は真ん中から左右対称（V字）に曲がる。
      曲げ角 aCur の半分 θ だけ配管を回して左右対称にし、シューの押し上げ量 dz だけ押し出す
      （両側のシューブロックの所を足が通る：シューの中心から足までの距離＝R になる位置） */
   const RAT=!!(BENDERS[BK].rat&&benOn(L.D)),RSX=R*1.35+L.D*1.2,rbTh=aCur=>Math.min(80,aCur/2)*Math.PI/180,rbDz=aCur=>{const t=rbTh(aCur);return RSX*Math.tan(t)-R/Math.cos(t)+R};
   const rbV=(P,aCur)=>{if(!RAT||!(aCur>0))return P;const t=rbTh(aCur),k=aCur/row.a,Cs=new V(-Tn+rbOff*k,0,-R*sg),qy=new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),-t*sg);
    P.q=qy.clone().multiply(P.q);P.pos=P.pos.clone().sub(Cs).applyQuaternion(qy).add(Cs).add(new V(0,0,rbDz(aCur)*sg));return P};
   const toW=(p,P)=>p.clone().applyQuaternion(P.q).add(P.pos);
   // 曲げた後の形（うすいオレンジ）：ベンダーに対する最後の置き方で表示
   try{if(!(GUIDE.prog>0)&&!GUIDE.sl){
    const tg=traceR(rowsAt(row.a)),PF=rbV(rbS(poseOf(row.a,rev),1),row.a);
    const gm=new THREE.MeshBasicMaterial({color:0xf97316,transparent:true,opacity:.35,depthWrite:false});
    tg.P.forEach(p=>{const mv=(TAF?!rev:rev)?(p.row>=0&&p.row<=i)||(p.arc>=0&&p.arc<=i):(p.row>i||p.arc===i);if(!mv)return;
     const A=toW(p.a.clone().add(gsh(row.a)),PF),B=toW(p.b.clone().add(gsh(row.a)),PF),len=A.distanceTo(B);if(len<1e-6)return;
     const m=new THREE.Mesh(new THREE.CylinderGeometry(L.rad,L.rad,len,14,1),gm);m.position.copy(A).add(B).multiplyScalar(0.5);m.quaternion.setFromUnitVectors(Y,B.clone().sub(A).normalize());(T.bgrp||T.grp).add(m)});
   }}catch(err){}
   // 床に当たらないか（曲げている途中も含めて）
   let minN=1e9,minR=1e9;
   try{[0,.25,.5,.75,1].forEach(k=>{const tk=traceR(rowsAt(row.a*k));[false,true].forEach(rv=>{const P=poseOf(row.a*k,rv),sh=rv?new V():gsh(row.a*k);let m=1e9;tk.P.forEach(p=>{m=Math.min(m,toW(p.a.clone().add(sh),P).y,toW(p.b.clone().add(sh),P).y)});if(rv)minR=Math.min(minR,m);else minN=Math.min(minN,m)})})}catch(err){}
   // ギアベンダーの模型（ベンダーの座標：x＝配管の進む向き、y＝上、z＝ダイスと反対側）
   const bg=new THREE.Group();
   const metal=new THREE.MeshStandardMaterial({color:0xb8c0c8,metalness:.55,roughness:.35}),blue=new THREE.MeshStandardMaterial({color:0x2b8be8,roughness:.5}),dark=new THREE.MeshStandardMaterial({color:0x475569,metalness:.4,roughness:.4}),red=new THREE.MeshStandardMaterial({color:0xef4444,roughness:.4});
   const add=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z*sg);bg.add(o);return o};
   /* TA515のような形：青い本体（左右に長い）の上に、左にシュー（半円）、右にガイド。右端にハンドル、下に三脚。
      配管は前後（x）に通り、シューとガイドの間にはさむ。シューは配管の左（ダイス側）、ハンドルは右。 */
   const lg0=new THREE.MeshStandardMaterial({color:0x1f2937,roughness:.6});
   const BMOD=BK==="bbk"||BK==="lv4"?"lev":BENDERS[BK].rat?"rb147":["ta515","g4d","ek","mb","lev","levb"].includes(BK)?BK:"std";   // 選んだベンダーの模型（対応外サイズでも形は見せる）
   const blk=new THREE.MeshStandardMaterial({color:0x1f2937,metalness:.3,roughness:.5});
   const legTo=(x0,y0,z0,x1,z1,rr,mat)=>{const p0=new V(x0,y0,z0*sg),p1=new V(x1,-GUIDE_H,z1*sg),l=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,p0.distanceTo(p1),8),mat);l.position.copy(p0).add(p1).multiplyScalar(.5);l.quaternion.setFromUnitVectors(Y,p1.clone().sub(p0).normalize());bg.add(l)};
   const rod=(x0,y0,z0,x1,y1,z1,rr,mat)=>{const p0=new V(x0,y0,z0*sg),p1=new V(x1,y1,z1*sg),l=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,p0.distanceTo(p1),10),mat);l.position.copy(p0).add(p1).multiplyScalar(.5);l.quaternion.setFromUnitVectors(Y,p1.clone().sub(p0).normalize());bg.add(l)};
   if(BMOD==="g4d"){
   /* TASCO ギア式 直管ベンダー TA515M（2026-12-09 ユーザーの動画 TA515M-8 で作り直し）：真ん中の丸いヘッド（シュー）は動かない。
      下の黒い本体に大きな内歯車と銀の目盛り盤（0〜180°）。つまみ付きの黒いアーム（ガイド・三角の窓）が、ラチェットで回す小さな歯車で
      内歯車の中を回り、ガイドで配管をヘッドに巻き付ける（曲がるのは0から先の側）。下に三脚。
      GUIDE.g4c＝ガイドの開き（0＝締めた）・g4k＝つまみの回り。ラチェットは曲げに合わせてふる */
    const aNow=row.a*Math.min(1,GUIDE.prog||0),op=GUIDE.g4c||0,kt=GUIDE.g4k||0,rs=(GUIDE.prog||0)*row.a/7,cx=-Tn,cz=-R;
    const sil=new THREE.MeshStandardMaterial({color:0xd6dade,metalness:.6,roughness:.3}),org=new THREE.MeshStandardMaterial({color:0xf59e0b,roughness:.5});
    const sec=(r,h,y,m,t0,tl)=>{const o=add(new THREE.CylinderGeometry(r,r,h,48,1,false,t0,tl),m,cx,y,cz);if(sg<0)o.scale.z=-1;return o};
    sec(R-Dl*0.5,Dl*1.0,0,blk,0,Math.PI*2);                                                                        // ヘッド（溝の底）
    [1,-1].forEach(k=>sec(R+Dl*0.25,Dl*0.2,k*Dl*0.62,blk,0,Math.PI*2));                                            // ヘッドのつば（上下）
    add(new THREE.CylinderGeometry(R*0.2,R*0.2,Dl*0.3,6),dark,cx,Dl*0.85,cz);                                      // ヘッドの軸
    sec(R*1.45,Dl*0.5,-Dl*1.1,blk,0,Math.PI*2);                                                                     // 本体（黒）
    sec(R*1.95,Dl*0.25,-Dl*1.2,sil,-Math.PI/9,Math.PI*11/9);                                                        // 目盛り盤（銀・0〜180°）
    const pz=(r,t)=>[cx+Math.sin(t)*r,(cz+Math.cos(t)*r)];
    for(let k=0;k<40;k++){const t=k*Math.PI/20,[x,z]=pz(R*1.3,t),o=add(new THREE.BoxGeometry(R*0.1,Dl*0.3,R*0.13),dark,x,-Dl*0.75,z);o.rotation.y=t*sg}   // 内歯車の歯
    for(let dg=0;dg<=180;dg+=15){const t=dg*Math.PI/180,L0=dg%45?R*0.12:R*0.24,[x,z]=pz(R*1.95-L0/2-R*0.03,t),o=add(new THREE.BoxGeometry(Math.max(R*0.025,1.5),Dl*0.06,L0),dark,x,-Dl*1.05,z);o.rotation.y=t*sg}   // 目盛り
    [0,45,90,135,180].forEach(dg=>{const t=dg*Math.PI/180,[x,z]=pz(R*1.62,t),lb=label(dg+"°",R*0.2,"#ffffffcc","#111827");lb.userData.lab=0;lb.position.set(x,-Dl*0.85,z*sg);bg.add(lb)});
    /* アーム（ヘッドのまわりを回る） */
    const ag=new THREE.Group();ag.position.set(cx,0,cz*sg);ag.rotation.y=aNow*Math.PI/180*sg;bg.add(ag);
    const aad=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z*sg);ag.add(o);return o};
    const gz=R+Dl*0.95+op*Dl*2.2,AL=gz+Dl*0.7;
    aad(new THREE.BoxGeometry(R*0.55,Dl*0.3,AL+R*0.35),blk,0,Dl*0.95,(AL-R*0.35)/2);                                // アーム（黒）
    aad(new THREE.BoxGeometry(R*0.1,Dl*0.04,AL*0.5),org,R*0.14,Dl*1.12,AL*0.5);                                     // TASCO の字（オレンジ）
    {const tri=aad(new THREE.ConeGeometry(R*0.1,Dl*0.05,3),new THREE.MeshBasicMaterial({color:0xfacc15}),-R*0.12,Dl*1.12,R-Dl*0.9);tri.rotation.y=sg>0?Math.PI:0}   // 三角の窓（0〜45°）
    aad(new THREE.BoxGeometry(R*0.85,Dl*1.3,Dl*0.9),blk,R*0.2,0,gz);                                                 // ガイド（配管の外からはさむ）
    aad(new THREE.CylinderGeometry(Dl*0.2,Dl*0.2,Dl*0.5,10),metal,0,Dl*1.2,gz);                                      // つまみの軸
    {const kn=new THREE.Group();kn.position.set(0,Dl*1.55,gz*sg);kn.rotation.y=kt*Math.PI*3;ag.add(kn);
     const k1=new THREE.Mesh(new THREE.CylinderGeometry(Dl*0.95,Dl*1.05,Dl*0.7,20),blk);kn.add(k1);
     for(let k=0;k<6;k++){const r1=new THREE.Mesh(new THREE.BoxGeometry(Dl*0.25,Dl*0.6,Dl*0.25),dark);r1.position.set(Math.sin(k*Math.PI/3)*Dl,0,Math.cos(k*Math.PI/3)*Dl);kn.add(r1)}}   // つまみ（ぎざぎざ）
    aad(new THREE.CylinderGeometry(R*0.12,R*0.12,Dl*0.5,6),dark,0,Dl*1.3,R*0.42);                                    // 小さい歯車の軸（六角・17mm）
    {const hg=new THREE.Group();hg.position.set(0,Dl*1.6,R*0.42*sg);hg.rotation.y=(Math.PI*0.55+Math.sin(rs)*0.45)*sg;ag.add(hg);
     const h1=new THREE.Mesh(new THREE.CylinderGeometry(R*0.17,R*0.17,Dl*0.3,20),metal);hg.add(h1);
     const h2=new THREE.Mesh(new THREE.BoxGeometry(R*2.8,Dl*0.16,R*0.2),metal);h2.position.x=R*1.45;hg.add(h2);
     const h3=new THREE.Mesh(new THREE.BoxGeometry(R*0.9,Dl*0.2,R*0.26),dark);h3.position.x=R*2.5;hg.add(h3)}       // ラチェットハンドル
    add(new THREE.BoxGeometry(R*0.6,R*0.8,R*0.6),blk,cx,-Dl*1.35-R*0.4,cz);                                       // 台の受け
    [0,2.1,4.2].forEach(k=>legTo(cx,-Dl*1.35-R*0.8,cz,cx+Math.cos(k)*R*3,cz+Math.sin(k)*R*3,R*0.07,lg0));            // 三脚
   }else if(BMOD==="lev"||BMOD==="levb"){
   /* レバー式（2段式クイックアクション）：色付きの丸いシュー＋フック、固定ハンドルと動くハンドル（ガイド付き）。手に持って使う。
      2026-12-09 ユーザーの動画：動くハンドル（ガイド）はシューの中心のまわりを曲げに合わせて回る・GUIDE.lv0＝0を合わせる前（1＝20°手前）・lv4 は銀色 */
    const cc=BK==="lv4"?0xc0c6cc:BMOD==="levb"?0x1e40af:Dl<11?0xdc2626:Dl<14?0xeab308:Dl<17?0x1d4ed8:0x0f766e,col=new THREE.MeshStandardMaterial({color:cc,roughness:.45,metalness:BK==="lv4"?.6:.2});
    add(new THREE.CylinderGeometry(R,R,Dl*1.25,40),col,-Tn,0,-R);                                                   // シュー（丸）
    add(new THREE.CylinderGeometry(R*0.25,R*0.25,Dl*1.5,16),metal,-Tn,0,-R);                                        // 中心
    add(new THREE.BoxGeometry(R*0.5,Dl*1.2,Dl*0.5),metal,-Tn-R*0.6,0,Dl*0.75);                                      // フック
    {const l0=label("0",R*0.22,"#ffffffcc","#b91c1c");l0.userData.lab=0;l0.position.set(-Tn,Dl*0.9,-R*0.2*sg);bg.add(l0)}   // シューの0
    const gc=new THREE.MeshStandardMaterial({color:BMOD==="levb"?0x3b5bdb:0x111827,roughness:.6});
    {const HL=R*1.2+Math.max(R*5,300),hx=-Tn-R*0.3;   // 固定ハンドル：配管と直角（はじめはレバーとL字・曲げ終わると2本が並ぶ。2026-12-09 ユーザー：L字から始める道具）
    rod(-Tn,Dl*0.9,-R,hx,Dl*0.9,-R-HL,Math.max(Dl*0.28,5),metal);
    rod(hx,Dl*0.9,-R-HL*0.75,hx,Dl*0.9,-R-HL,Math.max(Dl*0.45,8),gc)}
    /* 動くハンドル・ガイド（シューの中心のまわりを回る） */
    const lg=new THREE.Group();lg.position.set(-Tn,0,-R*sg);lg.rotation.y=(row.a*Math.min(1,GUIDE.prog||0)-(GUIDE.lv0||0)*20)*Math.PI/180*sg;bg.add(lg);
    const lad=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z*sg);lg.add(o);return o};
    const lrod=(x0,y0,z0,x1,y1,z1,rr,mat)=>{const p0=new V(x0,y0,z0*sg),p1=new V(x1,y1,z1*sg),l=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr,p0.distanceTo(p1),10),mat);l.position.copy(p0).add(p1).multiplyScalar(.5);l.quaternion.setFromUnitVectors(Y,p1.clone().sub(p0).normalize());lg.add(l)};
    lad(new THREE.BoxGeometry(R*0.9,Dl*1.4,Dl*1.3),metal,R*0.35,0,R+Dl*1.15);                                         // ガイド
    lrod(0,-Dl*0.9,0,R*1.2+Math.max(R*5,300),-Dl*0.9,R+Dl*1.4,Math.max(Dl*0.28,5),metal);                            // 動くハンドル
    lrod(R*1.2+Math.max(R*5,300)*0.75,-Dl*0.9,R+Dl*1.25,R*1.2+Math.max(R*5,300),-Dl*0.9,R+Dl*1.4,Math.max(Dl*0.45,8),gc);
    {const l1=label("0",R*0.2,"#ffffffcc","#111827");l1.userData.lab=0;l1.position.set(0,-Dl*0.3,(R+Dl*0.6)*sg);lg.add(l1)}   // レバーの0
   }else if(BMOD==="rb147"){
   /* BBK ラチェット式 RB-147W：真ん中にシュー（半円・ホイール）、その両側のシューブロック（蝶ナット）で配管を挟み、
      ピストンでシューを押して曲げる（3点曲げ）。本体（ピストン・ハンドル）はシューの後ろ（曲がる側）へ伸びる。
      シューの位置：曲げ終わりの円弧のまん中（印から、寸法をとった側へ Tn−R×角度/2 ずれた所）。
      シューの左右に寸法出しライン：前寸法＝右ライン、後寸法＝左ライン（どちらも印の所） */
    const off=Tn-R*row.a*Math.PI/360,xw=-Tn+(rev?off:-off),TAS=BK==="rat",wh=new THREE.MeshStandardMaterial({color:TAS?0xc8a24a:0x9aa3ad,metalness:.6,roughness:.3}),blk=new THREE.MeshStandardMaterial({color:TAS?0x7f1d1d:0x1f2937,metalness:.3,roughness:.5});   // BBK＝銀のシュー・黒、TASCO＝金のシュー・えんじ
    const aNow=row.a*Math.min(1,GUIDE.prog||0),dzW=RAT?rbDz(aNow):0,thW=RAT?rbTh(aNow):0;   // 曲げている途中：シューの押し上げ量・足の角度
    const sh=add(new THREE.CylinderGeometry(R,R,Dl*1.25,40,1,false,-Math.PI/2,Math.PI),wh,xw,0,-R+dzW);                // シュー（半円の丸い側が配管）
    if(sg<0)sh.rotation.y=Math.PI;
    const ln=new THREE.MeshStandardMaterial({color:0x111827});
    [1,-1].forEach(k=>{const dx=Math.min(off,R*0.95)*k;add(new THREE.BoxGeometry(Math.max(Dl*0.22,2),Dl*1.32,R*0.3),ln,xw+dx,0.5,-R+dzW+Math.sqrt(R*R-dx*dx)*0.88)});
    add(new THREE.BoxGeometry(Math.max(Dl*0.22,2),Dl*1.32,R*0.3),red,xw,0.5,-R+dzW+R*0.88);                               // 真ん中の線（45°用）   // 右ライン・左ライン（シューの上の線）
    const sx=R*1.35+Dl*1.2;
    [1,-1].forEach(k=>{const b1=add(new THREE.BoxGeometry(Dl*2.2,Dl*1.4,Dl*1.4),blk,xw+k*sx,0,Dl*1.15);b1.rotation.y=k*thW*sg;   // シューブロック（配管の外側・足に合わせて回る）
     add(new THREE.CylinderGeometry(Dl*0.25,Dl*0.25,Dl*1.2,10),metal,xw+k*sx,Dl*1.2,Dl*1.15);                          // 蝶ナットの軸
     const b2=add(new THREE.BoxGeometry(Dl*1.6,Dl*0.5,Dl*0.25),metal,xw+k*sx,Dl*1.8,Dl*1.15);b2.rotation.y=k*thW*sg});   // 蝶ナット
    add(new THREE.BoxGeometry(sx*2+Dl*2.6,Dl*0.5,Dl*1.2),metal,xw,-Dl*1.0,Dl*1.15);                                     // シューバー
    const L5=Math.max(R*5,280);
    [1,-1].forEach(k=>add(new THREE.BoxGeometry(Dl*0.3,Dl*0.5,R+Dl*1.2),dark,xw+k*(R*0.9),-Dl*1.0,-R/2+Dl*0.6));        // シューバーとホイール側をつなぐ板
    if(!RB_REV){
     add(new THREE.BoxGeometry(R*1.1,Dl*1.4,R*1.6+dzW),dark,xw,0,-R*1.9+dzW/2);                                         // ピストン（シューの後ろ＝曲がる側・押すと伸びる）
     add(new THREE.BoxGeometry(R*1.3,Dl*1.8,L5),blk,xw,0,-R*2.7-L5/2);                                                  // 本体（ハンドル）
     add(new THREE.BoxGeometry(R*0.5,Dl*0.3,R*1.2),metal,xw,Dl*0.95,-R*2.9);                                            // 目盛ライン・矢印
    }else{
     /* 逆曲げ：本体はシューバーの外側（曲がるのと反対側）。逆曲げ用ホイールアダプタ（コの字の枠）でシューを配管の内側に持ってきて、本体の方へ引いて曲げる */
     const z0=Dl*1.15+Dl*0.6;
     add(new THREE.BoxGeometry(R*1.4,Dl*0.6,R*0.35),dark,xw,0,-R*1.2+dzW);                                             // アダプタ（シューの後ろの受け・シューと一緒に引かれる）
     [1,-1].forEach(k=>add(new THREE.BoxGeometry(Dl*0.4,Dl*0.6,R*1.2+z0+R*0.6),dark,xw+k*R*0.75,-Dl*1.6,(-R*1.2+z0+R*0.6)/2+dzW)); // アダプタの腕（配管の下をくぐる）
     add(new THREE.BoxGeometry(R*1.1,Dl*1.4,R*1.2),dark,xw,0,z0+R*0.6);                                                 // ピストン（外側）
     add(new THREE.BoxGeometry(R*1.3,Dl*1.8,L5),blk,xw,0,z0+R*1.2+L5/2);                                                // 本体（ハンドル）
     add(new THREE.BoxGeometry(R*0.5,Dl*0.3,R*1.2),metal,xw,Dl*0.95,z0+R*1.5);                                          // 目盛ライン・矢印
    }
   }else if(BMOD==="rat"){
   /* ラチェットベンダー TA512AX：金色の半円シュー、黒い本体（ラチェットレバー）、反対側にローラーのガイド枠。手に持って使う */
    const gd=new THREE.MeshStandardMaterial({color:0xc8a24a,metalness:.6,roughness:.3});
    add(new THREE.CylinderGeometry(R,R,Dl*1.25,40,1,false,0,Math.PI),gd,-Tn,0,-R);                                  // シュー
    const L5=Math.max(R*5,260);
    add(new THREE.BoxGeometry(R*0.8,Dl*1.1,L5),blk,-Tn,Dl*1.0,-R-L5/2);                                               // 本体（シューの後ろへ）
    rod(-Tn,Dl*1.6,-R-L5*0.4,-Tn+R*0.4,Dl*1.6+R*0.2,-R-L5*1.05,Math.max(Dl*0.2,4),metal);                             // ラチェットレバー
    add(new THREE.BoxGeometry(R*3.2,Dl*0.6,Dl*1.0),blk,-Tn-R*0.2,-Dl*0.9,Dl*1.15);                                    // ガイド枠
    [-1,0,1].forEach(k=>{const r1=add(new THREE.CylinderGeometry(Dl*0.55,Dl*0.55,Dl*1.2,16),dark,-Tn-R*0.2+k*R*1.2,0,Dl*1.15)});  // ローラー
    rod(-Tn,-Dl*0.6,-R,-Tn-R*0.2,-Dl*0.6,Dl*1.15,Math.max(Dl*0.25,5),dark);                                            // 枠の腕
   }else if(BMOD==="mb"){
   /* 手動式直管ミニベンダー TA515MB：銀のアルミ本体（横に黒い取っ手）、上に銀のシュー（フック付き）、
      ガイドを送りねじで押す、端に青いクランクハンドル。テーブルクランプで作業台の端に固定 */
    add(new THREE.CylinderGeometry(R,R,Dl*1.25,40,1,false,0,Math.PI),metal,-Tn,0,-R);                          // シュー
    add(new THREE.CylinderGeometry(R*0.3,R*0.3,Dl*1.4,6),metal,-Tn,Dl*0.1,-R);                                     // シューの軸
    add(new THREE.BoxGeometry(R*0.45,Dl*1.25,R*0.3),metal,-Tn+R*0.95,0,-R*1.15);                                   // フック
    const al=new THREE.MeshStandardMaterial({color:0xd7dde3,metalness:.6,roughness:.3}),bt=-Dl*0.75,bh=R*1.15;
    add(new THREE.BoxGeometry(R*1.55,bh,R*2.8),al,-Tn,bt-bh/2,R*0.05);                                             // 本体
    add(new THREE.BoxGeometry(R*0.14,R*0.32,R*1.2),blk,-Tn+R*0.84,bt-bh*0.55,-R*0.2);                              // 横の取っ手
    const brs=new THREE.MeshStandardMaterial({color:0xb08d57,metalness:.5,roughness:.4});
    add(new THREE.BoxGeometry(R*0.9,Dl*1.3,Dl*1.4),brs,-Tn-R*0.15,0,Dl*1.25);                                      // ガイド
    add(new THREE.BoxGeometry(R*0.6,R*0.45,R*0.4),blk,-Tn,Dl*0.6+R*0.2,Dl*1.25+R*0.35);                            // ガイドの押さえ
    rod(-Tn,bt+Dl*0.3,Dl*1.25+R*0.3,-Tn,bt+Dl*0.3,R*1.45,Dl*0.2,metal);                                             // 送りねじ
    add(new THREE.BoxGeometry(R*1.0,R*0.9,R*0.22),blk,-Tn,bt-R*0.25,R*1.5);                                         // 端の板
    const bl=new THREE.MeshStandardMaterial({color:0x1d4ed8,roughness:.45});
    rod(-Tn,bt-R*0.05,R*1.6,-Tn,bt-R*0.05,R*2.15,R*0.09,bl);rod(-Tn,bt-R*0.05,R*2.15,-Tn,bt-R*2.3,R*2.25,R*0.09,bl); // クランク
    rod(-Tn,bt-R*2.3,R*2.25,-Tn,bt-R*2.3,R*3.0,R*0.13,blk);                                                          // にぎり
    const wd=new THREE.MeshStandardMaterial({color:0xc8a26a,roughness:.8}),ty=bt-bh;
    add(new THREE.BoxGeometry(R*6,R*0.25,R*7),wd,-Tn,ty-R*0.125,-R*2.2);                                              // 作業台（端に固定）
    add(new THREE.BoxGeometry(R*0.8,R*0.9,R*0.35),blk,-Tn,ty-R*0.6,R*1.1);                                            // テーブルクランプ
    add(new THREE.CylinderGeometry(R*0.22,R*0.22,R*0.2,14),blk,-Tn,ty-R*1.15,R*1.1);
    [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([u,w])=>legTo(-Tn+u*R*2.6,ty-R*0.25,-R*2.2+w*R*3.2,-Tn+u*R*2.6,-R*2.2+w*R*3.2,R*0.09,wd));
   }else if(BMOD==="ek"){
   /* 電動ベンダー TA515EK-N：黒いヘッドの上にダイス（7/8・1は黄色、1-1/8は銀）、茶色の曲げアームとノブ、
      黄色のモーター＋黒いグリップ、後ろに持ち運び枠。三脚に立てて使う */
    const dc=Dl<28?new THREE.MeshStandardMaterial({color:0xfacc15,roughness:.5}):metal;
    add(new THREE.CylinderGeometry(R,R,Dl*1.25,40,1,false,0,Math.PI),dc,-Tn,0,-R);                             // ダイス
    add(new THREE.CylinderGeometry(R*1.3,R*1.3,Dl*0.7,40),blk,-Tn,-Dl*1.0,-R);                                       // ヘッド
    add(new THREE.BoxGeometry(R*0.28,R*0.4,R*0.28),dark,-Tn,Dl*0.62+R*0.2,-R);                                        // 角軸
    const brn=new THREE.MeshStandardMaterial({color:0x7c3f2a,roughness:.6});
    add(new THREE.BoxGeometry(R*0.75,Dl*0.45,R*2.9),brn,-Tn,Dl*0.62+R*0.05,-R*0.05);                                // 曲げアーム
    add(new THREE.BoxGeometry(R*1.4,Dl*1.3,Dl*1.4),blk,-Tn-R*0.7,0,Dl*1.25);                                         // ガイド（シューガイド）
    add(new THREE.CylinderGeometry(R*0.07,R*0.07,R*0.9,10),dark,-Tn,Dl*0.62+R*0.5,R*1.25);                           // ノブの軸
    add(new THREE.SphereGeometry(R*0.2,16,12),blk,-Tn,Dl*0.62+R*1.0,R*1.25);                                         // ノブ
    const my2=-Dl*1.0-R*0.15;
    add(new THREE.BoxGeometry(R*1.6,R*0.75,R*1.3),blk,-Tn,my2,R*0.9);                                                 // ギアボックス
    const mo=add(new THREE.CylinderGeometry(R*0.5,R*0.5,R*2.3,24),new THREE.MeshStandardMaterial({color:0xfacc15,roughness:.45}),-Tn,my2,R*2.7);mo.rotation.x=Math.PI/2; // モーター
    const gr=add(new THREE.CylinderGeometry(R*0.32,R*0.36,R*1.9,18),blk,-Tn,my2,R*4.8);gr.rotation.x=Math.PI/2;      // グリップ
    rod(-Tn,my2,R*5.75,-Tn+R*1.4,my2-R*0.5,R*6.3,R*0.05,blk);                                                        // コード
    rod(-Tn-R*0.9,my2-R*0.2,-R*2.4,-Tn+R*0.9,my2-R*0.2,-R*2.4,R*0.06,blk);                                            // 持ち運び枠
    rod(-Tn-R*0.9,my2-R*0.2,-R*2.4,-Tn-R*0.9,my2-R*0.2,-R*1.2,R*0.06,blk);rod(-Tn+R*0.9,my2-R*0.2,-R*2.4,-Tn+R*0.9,my2-R*0.2,-R*1.2,R*0.06,blk);
    add(new THREE.BoxGeometry(R*1.8,R*0.3,R*1.8),blk,-Tn,my2-R*0.55,R*0.3);                                              // 三脚の受け台
    add(new THREE.CylinderGeometry(R*0.16,R*0.16,R*1.6,10),blk,-Tn,my2-R*1.45,R*0.3);                                    // 支柱
    [0,2.1,4.2].forEach(k=>legTo(-Tn,my2-R*2.1,R*0.3,-Tn+Math.cos(k)*R*3.2,R*0.3+Math.sin(k)*R*3.2,R*0.07,lg0));         // 三脚
   }else if(BMOD==="ta515"){
   /* TASCO ギアベンダー TA515：青い本体の上に、大きい丸いシュー（真ん中に四角い軸・ゼロ点の印）、
      配管をはさむ真ちゅう色のガイド（ガイド先端はシューの0に合わせる）、ガイドを押す送りねじ（青い軸・黒いハンドル）。
      シューの半円とガイドは赤いラインの先の側。シューがギアで回り、ゼロ点にかけた測った側（端の側）が回って、ガイド側から引き込んだ配管がシューに巻き付く
      （曲げの角は赤いラインから測った側へ R 戻った所＝バック。2026-11-02 ユーザー：シューが回る動き・測った側が曲がる）。下に三脚 */
    const cl=GUIDE.cl!=null?GUIDE.cl:0,tw=GUIDE.tw||0,aNow=row.a*Math.min(1,GUIDE.prog||0),GI=0;   // GI：ガイドの先端とシューの0の間（いつも0に合わせる）   // cl：ガイドの開き（0＝締めた）、tw：ハンドルの回り
    const sgp=new THREE.Group();sgp.position.set(-Tn,0,-R*sg);sgp.rotation.y=-aNow*Math.PI/180*sg;bg.add(sgp);   // シュー（曲げに合わせて回る）
    const ggp=new THREE.Group();ggp.position.set(-Tn,0,-R*sg);bg.add(ggp);   // ガイド（動かない）
    const gad=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x+Tn,y,(z+R)*sg);ggp.add(o);return o};
    const sm=new THREE.MeshStandardMaterial({color:0xaeb6be,metalness:.45,roughness:.35}),sm2=new THREE.MeshStandardMaterial({color:0x8c959e,metalness:.4,roughness:.4});
    const ad=(g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z*sg);sgp.add(o);return o};
    /* シューは半円：ゼロ点（配管が当たり始める所）から、ガイドの側の半分。回すと丸い所に配管が巻き付く。大きさは写真（2026-11-02 ユーザー）に合わせて本体を小さく */
    const hs=(r,h,y,m)=>{const o=ad(new THREE.CylinderGeometry(r,r,h,40,1,false,0,Math.PI),m,0,y,0);if(sg<0)o.scale.z=-1;return o};
    const r1=R+Dl*0.55;
    hs(r1,Dl*1.5,0,sm);                                                                                               // シュー（半円・配管の溝の外）
    hs(R*0.98,Dl*0.12,Dl*0.8,sm2);                                                                                    // 上の面
    ad(new THREE.BoxGeometry(Dl*0.6,Dl*1.5,r1*2),sm2,Dl*0.3,0,0);                                                    // まっすぐな辺
    ad(new THREE.BoxGeometry(R*0.42,Dl*0.4,R*0.42),dark,0,Dl*0.95,0);                                                // 四角い軸
    for(let k=1;k<6;k++){const t=k*Math.PI/6,o=ad(new THREE.BoxGeometry(R*0.08,Dl*0.2,R*0.7),sm2,Math.sin(t)*R*0.55,Dl*0.9,Math.cos(t)*R*0.55);o.rotation.y=t*sg}  // スポーク
    ad(new THREE.BoxGeometry(Math.max(Dl*0.22,2.5),Dl*0.25,R*0.55+Dl*0.5),red,Dl*0.15,Dl*0.95,R*0.72+Dl*0.25);               // ゼロ点の印（赤・半円の端）
    /* 目盛り 0・45・90・180（シューの縁。シューと一緒に回る） */
    [0,45,90,180].forEach(dg=>{const t=dg*Math.PI/180,tk=ad(new THREE.BoxGeometry(Math.max(R*0.03,2),Dl*0.12,R*0.16),dark,Math.sin(t)*(r1-R*0.08),Dl*0.8,Math.cos(t)*(r1-R*0.08));tk.rotation.y=t*sg;
     const lb=label(String(dg),R*0.17,"#ffffffcc","#111827");lb.userData.lab=0;lb.position.set(Math.sin(t)*(r1-R*0.3),Dl*1.1,Math.cos(t)*(r1-R*0.3)*sg);sgp.add(lb)});
    /* 留め金具（灰色）：0の所で、測った側の配管を上から押さえる。GUIDE.hk＝1 で止めた */
    {const hk=GUIDE.hk!=null?GUIDE.hk:1,lift=(1-hk)*Dl*1.6,gy=new THREE.MeshStandardMaterial({color:0x9ca3af,metalness:.5,roughness:.35});
     ad(new THREE.BoxGeometry(R*0.3,Dl*0.3,Dl*1.6),gy,-R*0.17,Dl*0.68+lift,R);ad(new THREE.BoxGeometry(R*0.3,Dl*1.3,Dl*0.3),gy,-R*0.17,Dl*0.1+lift,R+Dl*0.8)}
    /* シューを回すハンドル（上の四角い軸に差す。シューと一緒に回る） */
    ad(new THREE.BoxGeometry(R*0.12,Dl*0.35,R*1.7),dark,0,Dl*1.3,-R*0.85);
    {const gp2=ad(new THREE.CylinderGeometry(R*0.07,R*0.07,R*0.35,10),blk,0,Dl*1.3,-R*1.75);gp2.rotation.x=Math.PI/2}
    const gw=Dl*1.5,GL=R*1.0,gz=Dl*0.5+gw/2+cl*Dl*3,gx=-Tn+GI+GL/2;
    const brs=new THREE.MeshStandardMaterial({color:0xc58b3c,metalness:.55,roughness:.35});
    gad(new THREE.BoxGeometry(GL,Dl*1.4,gw),brs,gx,0,gz);                                                             // ガイド（真ちゅう）
    gad(new THREE.BoxGeometry(GL*0.45,Dl*1.6,Dl*1.2),blk,gx,Dl*0.1,gz+gw/2+Dl*0.6);                                   // ガイドの押さえ（黒）
    const top=-Dl*0.9,BH=R*0.6,BX0=-Tn-R*0.75,BX1=-Tn+R*0.95,BZ0=-R*1.45,BZ1=R*0.95;
    const blu=new THREE.MeshStandardMaterial({color:0x1d9bd7,roughness:.45});
    rod(gx,Dl*0.1,gz+gw/2+Dl*1.2,gx,Dl*0.1,BZ1+R*0.08,Math.max(Dl*0.2,3),metal);                                    // 送りねじ
    /* 送りねじを回すハンドル（青いクランク・黒いにぎり）：本体の端、ガイドの横 */
    const kn=new THREE.Group();kn.position.set(gx,Dl*0.1,(BZ1+R*0.1)*sg);kn.rotation.z=tw*Math.PI*4;bg.add(kn);
    {const ar=new THREE.Mesh(new THREE.BoxGeometry(R*0.08,R*0.45,R*0.08),blu);ar.position.y=-R*0.22;kn.add(ar);
     const gr=new THREE.Mesh(new THREE.CylinderGeometry(R*0.06,R*0.06,R*0.28,12),blk);gr.rotation.x=Math.PI/2;gr.position.set(0,-R*0.45,R*0.14*sg);kn.add(gr)}
    add(new THREE.BoxGeometry(BX1-BX0,BH,BZ1-BZ0),new THREE.MeshStandardMaterial({color:0x22a7e0,roughness:.45}),(BX0+BX1)/2,top-BH/2,(BZ0+BZ1)/2);   // 本体（青）
    add(new THREE.BoxGeometry(R*0.08,R*0.08,R*0.7),blu,BX0-R*0.14,top-BH*0.45,(BZ0+BZ1)/2);                          // 持ち手
    [-1,1].forEach(k=>add(new THREE.BoxGeometry(R*0.14,R*0.07,R*0.07),blu,BX0-R*0.07,top-BH*0.45,(BZ0+BZ1)/2+k*R*0.32));
    add(new THREE.BoxGeometry(R*0.5,Dl*0.2,R*0.3),metal,BX1-R*0.3,top+Dl*0.1,BZ0+R*0.3);                              // 銘板
    [0,2.1,4.2].forEach(k=>legTo((BX0+BX1)/2,top-BH,(BZ0+BZ1)/2,(BX0+BX1)/2+Math.cos(k)*R*2.6,(BZ0+BZ1)/2+Math.sin(k)*R*2.6,R*0.06,lg0));   // 三脚
   }else{
   const top=-Dl*0.75,BH=R*1.15,BX0=-Tn-R*1.7,BX1=-Tn+R*1.2,BZ0=-R*1.35,BZ1=R*4.2;
   add(new THREE.BoxGeometry(BX1-BX0,BH,BZ1-BZ0),blue,(BX0+BX1)/2,top-BH/2,(BZ0+BZ1)/2);                       // 本体
   const sh=add(new THREE.CylinderGeometry(R,R,Dl*1.25,40,1,false,0,Math.PI),metal,-Tn,0,-R);                   // シュー（半円）
   add(new THREE.CylinderGeometry(R*0.22,R*0.22,Dl*1.5,18),dark,-Tn,0,-R);                                      // シューの軸
   add(new THREE.BoxGeometry(R*1.5,Dl*1.3,Dl*1.4),dark,-Tn-R*0.8,0,Dl*1.25);                                    // ガイド
   add(new THREE.BoxGeometry(R*0.5,Dl*0.9,R*1.4),dark,-Tn-R*0.8,top+Dl*0.45,Dl*1.25+R*0.75);                     // ガイド送り
   const ax=add(new THREE.CylinderGeometry(R*0.1,R*0.1,R*0.5,10),dark,(BX0+BX1)/2,top-BH*0.45,BZ1+R*0.25);ax.rotation.x=Math.PI/2;  // ハンドル軸
   add(new THREE.BoxGeometry(R*0.16,R*1.2,R*0.16),blue,(BX0+BX1)/2,top-BH*0.45-R*0.5,BZ1+R*0.5);                 // ハンドル腕
   const gp=add(new THREE.CylinderGeometry(R*0.11,R*0.11,R*0.6,10),dark,(BX0+BX1)/2,top-BH*0.45-R*1.05,BZ1+R*0.8);gp.rotation.x=Math.PI/2; // にぎり
   const lg=new THREE.MeshStandardMaterial({color:0x1f2937,roughness:.6});
   [[0,1],[2.1,1],[4.2,1]].forEach(([k])=>{const a=k,len=R*7,lx=Math.cos(a)*R*2.2,lz=Math.sin(a)*R*2.2;
    const leg=new THREE.Mesh(new THREE.CylinderGeometry(R*0.07,R*0.07,len,8),lg);
    const p0=new V((BX0+BX1)/2,top-BH,(BZ0+BZ1)/2*sg),p1=p0.clone().add(new V(lx,-len*0.95,lz*sg));
    leg.position.copy(p0).add(p1).multiplyScalar(0.5);leg.quaternion.setFromUnitVectors(Y,p1.clone().sub(p0).normalize());bg.add(leg)});
   }
   const mk=add(new THREE.TorusGeometry(Dl*0.8,Dl*0.2,10,24),red,-Tn,0,0);mk.rotation.y=Math.PI/2;   // 印の所（レバー式・ラチェット式は、ここをマーク／ラインに合わせる）
   const BD3=BENDERS[BK],LEV3=benOn(Dl)&&!!BD3.lev,MK3=BD3.mk||{f:"Lマーク",b:"Rマーク"};
   try{
    (T.bgrp||T.grp).add(bg);
    const P0=rbV(rbS(poseOf(row.a*Math.min(1,GUIDE.prog||0),rev),Math.min(1,GUIDE.prog||0)),row.a*Math.min(1,GUIDE.prog||0));if(TAF&&!rev&&GUIDE.sl)P0.pos.x+=GUIDE.sl;T.grp.quaternion.copy(P0.q);T.grp.position.copy(P0.pos);
    /* TA515：配管の印（黒＝曲げ寸法の印、オレンジ＝バックした印）。曲げている間は出さない */
    if(TAF&&!rev&&!(GUIDE.prog>0)){const mkR=(pt,col)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(L.rad*1.45,Math.max(L.rad*0.38,1.6),8,24),new THREE.MeshBasicMaterial({color:col}));m.position.copy(pt);m.quaternion.setFromUnitVectors(new V(0,0,1),fr.d);T.grp.add(m)};
     mkR(fr.c.clone().addScaledVector(fr.d,R*row.a/90),0x111827);if(GUIDE.mk2!==0)mkR(fr.c,0xf97316)}
    // 床（ベンダーの台の高さから下）
    const H=GUIDE_H,fl=new THREE.Mesh(new THREE.PlaneGeometry(R*120,R*120),new THREE.MeshBasicMaterial({color:(rev?minR:minN)<-H+L.rad?0xef4444:0x94a3b8,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}));
    fl.rotation.x=-Math.PI/2;fl.position.set(0,-H,0);T.bgrp.add(fl);
    /* 3Dの吹き出し：曲げ寸法（前の角→この角）と、赤いラインからのバック／前に出す寸法 */
    const ofs=TAF&&!rev?R*row.a/90-TnOf(row.a*Math.min(1,GUIDE.prog||0)):0,tc=fr.c.clone().addScaledVector(fr.d,ofs);   // TA515：本当の角の所（曲げる前は0からバックの分だけ先）
    const Cw=toW(tc,P0),Pw=toW(tc.clone().addScaledVector(fr.d,-row.l),P0),upv=new V(0,R*1.1,0);
    const a1=Pw.clone().add(upv),b1=Cw.clone().add(upv),dm=new THREE.MeshBasicMaterial({color:0x0c4a6e});
    const ln=new THREE.Mesh(new THREE.CylinderGeometry(Dl*0.12,Dl*0.12,a1.distanceTo(b1),6),dm);ln.position.copy(a1).add(b1).multiplyScalar(.5);ln.quaternion.setFromUnitVectors(Y,b1.clone().sub(a1).normalize());T.bgrp.add(ln);
    [[Pw,a1],[Cw,b1]].forEach(([p,q])=>{const tk=new THREE.Mesh(new THREE.CylinderGeometry(Dl*0.1,Dl*0.1,p.distanceTo(q),6),dm);tk.position.copy(p).add(q).multiplyScalar(.5);tk.quaternion.setFromUnitVectors(Y,q.clone().sub(p).normalize());T.bgrp.add(tk)});
    const bk=R*row.a/90,s1=LEV3?label("曲げ寸法 "+fmt(row.l)+"mm",R*0.6,"#ffffffee","#0c4a6e"):label2([["曲げ寸法 "+fmt(row.l)+"mm","#0c4a6e"],[rev?"前に出した寸法 "+fmt(row.l+bk/2)+"mm":"バックした寸法 "+fmt(row.l-bk)+"mm",rev?"#c2410c":"#b91c1c"]],R*1.15,"#ffffffee");s1.position.copy(b1).addScaledVector(a1.clone().sub(b1).normalize(),Math.min(a1.distanceTo(b1)/2,R*3));pxl(s1,LEV3?24:44,{t:"perp",a:a1,b:b1},Dl*0.2);T.bgrp.add(s1);   // 曲げ寸法の下にバックした寸法（曲げ寸法−バック）
    const s2=LEV3?label("印（赤い輪）を "+(MK3.c&&row.a===45?MK3.c:(rev?MK3.b:MK3.f)+(row.a===45?"と0の真ん中":""))+" に合わせる",R*0.6,rev?"#ea580cf2":"#dc2626f2","#ffffff"):label(rev?"赤いラインから 前に出す "+fmt(bk/2)+"mm":"赤いラインから バック "+fmt(bk)+"mm",R*0.6,rev?"#ea580cf2":"#dc2626f2","#ffffff");
    s2.position.set(-Tn,0,0);pxl(s2,24,{t:"up",dn:true},R*0.5);T.bgrp.add(s2);
    if(GD_SW&&GUIDE.ph===1){s1.visible=false;s2.visible=false}   /* 切替の ② 角度：文字は出さない（2026-12-08 ユーザー：角度の確認だから文字は邪魔） */
    GUIDE.obR=R;
   }catch(e){(T.bgrp||T.grp).add(bg)}
   // 前の曲げ（もう曲げた配管）が、配管の後ろから見てどっちを向くか
   let j=-1;for(let k=i-1;k>=0;k--){if(rows[k].a){j=k;break}}
   GUIDE.geo={R,Tn,D:Dl,a:row.a,prev:null,sg,rev,minN,minR,rad:L.rad};
   if(j>=0&&L.frames[j]){const v=L.frames[j].d.clone().negate();GUIDE.geo.prev={j,y:v.dot(n)*(rev?-1:1),z:v.dot(e3)}}
  }
 }
}

function updSupUI(){
const S=st.sup,p=$("#supPill");if(!p)return;
 if(!S.on){p.innerHTML=ICO($("#supBtn img").src,"1.5em")+"支持 OFF ⚙️";p.style.color="#64748b"}
 else if(document.body.classList.contains("drmode")&&typeof drSupports==="function"&&st.drain){let S2=[];try{S2=drSupports(drPath(new THREE.Vector3(),new THREE.Vector3(1,0,0)))}catch(e){}const h=S2.filter(o=>o.k==="h"||o.k==="up").length,v=S2.filter(o=>o.k==="v").length;p.style.color="#9a3412";p.innerHTML=ICO($("#supBtn img").src,"1.5em")+"💧ドレン支持 計"+(h+v)+"箇所（横"+h+"・縦"+v+"） ⚙️"}
 else{p.style.color="";p.innerHTML=ICO($("#supBtn img").src,"1.5em")+"支持 "+supShort()+" ⚙️"}
 $("#supBtn").style.opacity=S.on?1:.55;
}
function supShort(){
 const ds=legDirs(),ids=legIds();let H=0,V=0;ids.forEach(g=>{const x=supHV(g,ds);H+=x.h;V+=x.v});
 const cur=supHV(leg,ds),hv=(h,v)=>"横"+h+"・縦"+v;
 const all="計"+(H+V)+"箇所（"+hv(H,V)+"）";
 return ids.length===1?all:all+" ／ "+legName(leg)+" "+hv(cur.h,cur.v);
}
function supSummary(){
 const ds=legDirs(),ids=legIds(),c=ids.map(g=>supHV(g,ds));let H=0,V=0;c.forEach(x=>{H+=x.h;V+=x.v});
 const s0="計"+(H+V)+"箇所（横"+H+"・縦"+V+"）";
 return ids.length===1?s0:s0+"（"+ids.map((g,i)=>legName(g)+" 横"+c[i].h+"・縦"+c[i].v).join("／")+"）";
}

function fitT(keep){
 T.tg.copy(T.center);
 if(!keep){T.vi=0;T.th=0.8;T.ph=1.1}
 T.dist=(T.ext/2)/Math.tan(THREE.MathUtils.degToRad(T.cam.fov/2))*1.5;
 T.cam.near=Math.max(1,T.ext*0.01);T.cam.far=T.ext*100;T.cam.updateProjectionMatrix();
 T.dirty=true;fitIn();
}
/* 曲げ共有：配管の全部が右のボタン・上の矢印をよけて画面に入るように寄せて引く（2026-12-16 ユーザー：4曲げ以降、寸法の札が切れる・配管がはみ出す） */
function fitIn(){
 if(typeof APP==="undefined"||APP!=="bend"||!T||!T.cam||T.custom||GUIDE||DV||!(T.w>0&&T.h>0))return;
 const P=[];(T.segs||[]).forEach(g=>{P.push(g.a,g.b)});if(P.length<4)return;
 const cam=T.cam,t=$("#tools"),tw=T.full||!t||t.classList.contains("hide")?0:(t.offsetWidth+6)/T.w*2,
  xL=-0.84,xR=Math.max(0.2,0.9-tw-0.08),yB=-0.8,yT=0.66,R=new THREE.Vector3(),U=new THREE.Vector3(),v=new THREE.Vector3(),d0=T.dist;
 const put=()=>{const {th,ph,dist}=T,tg=T.tg;cam.up.set(0,1,0);cam.position.set(tg.x+dist*Math.sin(ph)*Math.sin(th),tg.y+dist*Math.cos(ph),tg.z+dist*Math.sin(ph)*Math.cos(th));cam.lookAt(tg);cam.updateMatrixWorld();cam.matrixWorldInverse.copy(cam.matrixWorld).invert()};
 try{for(let it=0;it<5;it++){put();let a=[9,-9,9,-9];for(const q of P){v.copy(q).project(cam);a=[Math.min(a[0],v.x),Math.max(a[1],v.x),Math.min(a[2],v.y),Math.max(a[3],v.y)]}
  const hy=Math.tan(THREE.MathUtils.degToRad(cam.fov/2))*T.dist,hx=hy*cam.aspect;R.setFromMatrixColumn(cam.matrixWorld,0);U.setFromMatrixColumn(cam.matrixWorld,1);
  T.tg.addScaledVector(R,((a[0]+a[1])/2-(xL+xR)/2)*hx).addScaledVector(U,((a[2]+a[3])/2-(yB+yT)/2)*hy);
  const f=Math.max((a[1]-a[0])/(xR-xL),(a[3]-a[2])/(yT-yB));if(isFinite(f)&&f>0)T.dist=Math.max(d0*0.8,T.dist*Math.max(0.9,f))}
 }catch(e){}
 T.dirty=true}

function loop(){
 if(window.__genRec)T.dirty=true;   // 現調モードの録画中は毎フレーム描く
 if(T.dirty){
  T.dirty=false;
  const {cam,th,ph,dist}=T;let tg=T.tg;
  if(T.custom){tg=T.custom.tg;cam.up.copy(T.custom.up);cam.position.copy(T.custom.pos);cam.lookAt(tg)}
  else{cam.up.set(0,1,0);cam.position.set(tg.x+dist*Math.sin(ph)*Math.sin(th),tg.y+dist*Math.cos(ph),tg.z+dist*Math.sin(ph)*Math.cos(th));cam.lookAt(tg)}
  const rd=T.rd,W=T.w,H=T.h;
  cam.updateMatrixWorld();fixLabels(cam,W,H);if(typeof APP!=="undefined"&&APP==="bend")try{labLead()}catch(e){}
  rd.setScissorTest(false);rd.setViewport(0,0,W,H);rd.render(T.sc,cam);
  const g=Math.round(Math.min(104,Math.min(W,H)*0.34)),gx=W-g-4-(T.full?0:(()=>{const t=$("#tools");return t.classList.contains("hide")?0:t.offsetWidth+6})()),gy=4;
  T._gz=[gx+g/2-W/2,gy+g/2-H/2,g,g];   // 向きの矢印の所（吹き出しをよける・labDeclut）
  T.gcam.position.copy(cam.position).sub(tg).normalize().multiplyScalar(5.6);   // 4.4 だと矢印の文字が枠で切れた（2026-11-17 ユーザー）
  T.gcam.up.copy(cam.up);T.gcam.lookAt(0,0,0);
  rd.setViewport(gx,gy,g,g);rd.setScissor(gx,gy,g,g);rd.setScissorTest(true);
  rd.autoClear=false;rd.clearDepth();rd.render(T.gs,T.gcam);rd.autoClear=true;rd.setScissorTest(false);
  if(T.ovr&&DV)ezOvRender(rd,H);
  if(window.__genRec)window.__genRec();
 }
 requestAnimationFrame(loop);
}

const setFull=b=>{if(T)T.full=b;$("#stage").classList.toggle("full",b);try{dlBar()}catch(e){}setTimeout(sizeT,30)};
$("#expand").onclick=()=>setFull(true);
$("#close3").onclick=()=>setFull(false);
const VIEWS=[["斜め",.8,1.1],["正面（横から）",0,Math.PI/2],["真上",0,0.05],["側面（前から）",Math.PI/2,Math.PI/2]];
$("#viewBtn").onclick=()=>{
 if(!T)return;T.vi=(T.vi+1)%VIEWS.length;
 const v=VIEWS[T.vi];T.th=v[1];T.ph=v[2];fitT(true);T.dirty=true;toast("🔄 "+v[0]);
};
/* 文字のオンオフ */
const LABCATS=[["dim","📏 寸法（500mm など）"],["ang","📐 角度（90° など）"],["size","🔵 配管サイズ・分岐の名前"],["ofs","↔ 差（ずらす距離）"],["bend","🧭 曲げ方向（上・右・下・左）"],["unit","🏠 機器の名前"],["ubolt","@udim|吊りピッチ（紫の矢印）"],["uopen","@udim|天井開口（オレンジの矢印）"],["upanel","@udim|パネル（青の矢印）"],["upipe","@udim|ガス・液・ドレンの位置"],["udim","@udim|その他の機器の寸法"],["neko","@neko|ネコ（吊り金具）の高さ"],["bld","🧱 建物・障害物の名前と大きさ"],["drl","💧 ドレンの寸法（💧①350・掃除口など）"],["drh","💧 ドレンの高さ（支 FL+・出口 FL）"],["sgap","🔩 冷媒の支持の間隔（↔1,000）"],["drs","💧 ドレンの支持の間隔（↔1,000）"],["dlenE","🚽 衛生の寸法（芯から芯）"],["fitE","🚽 衛生の継手の名前（エルボ・チーズ）"],["dlenD","🌀 ダクトの寸法（芯から芯）"],["fitD","🌀 ダクトの継手の名前（エルボ・径違い）"],["ductEq","🌀 ダクトの機器（ロスナイ・ベントキャップなど）"],["kabe","📏 配管の位置（壁から何mm）"],["flag","🚩 起点・終点の旗"],["gnd","↕ 地面からの高さ"],["info","📝 現場情報（左下）"]];
let LABC={};
/* 曲げ共有の3Dは、初期を「寸法と角度だけ」（文字だらけで見えないので）。設定は曲げ共有だけ別に保存（図面・現調は今までどおり） */
const LABKEY=APP==="bend"?"pbm_labc_bend":"pbm_labc";
const LABDEF=()=>{const o={};LABCATS.forEach(([k])=>o[k]=(APP==="bend"?["dim","ang","dlenE","dlenD","fitE","fitD","ductEq"]:["dim","ang","dlenE","dlenD","fitE","fitD","ductEq","udim","neko","ubolt","uopen","upipe","bld","drl","drh","drs","sgap","kabe"]).includes(k));return o};
try{const v=localStorage.getItem(LABKEY);LABC=Object.assign(LABDEF(),v?(JSON.parse(v)||{}):{})}catch(e){LABC=LABDEF()}
const labShow=o=>!o.userData.cuthide&&LABC[o.userData.cat||"other"]!==false;   // cuthide＝切った配管の全体の時にしまう札（kiru.js）
function applyLabels(){
 if(T){T.grp.traverse(o=>{if(o.userData&&o.userData.lab)o.visible=labShow(o);else if(o.userData&&o.userData.dimcat)o.visible=LABC[o.userData.dimcat]!==false});T.dirty=true}
 const any=LABCATS.some(([k])=>LABC[k]!==false);
 $("#labBtn").style.opacity=any?1:.55;renderInfo();
 try{localStorage.setItem(LABKEY,JSON.stringify(LABC))}catch(e){}
}
/* 文字の種類のグループ（レイヤーのように）：空調（機器・冷媒配管・ドレン）／ダクト／衛生／建物・そのほか。見出しを押すと開け閉め、右のボタンでまとめて表示・非表示 */
const LABGRP=[["ac","❄️ 空調",[["機器",["unit","udim","ubolt","uopen","upanel","upipe","neko"]],["冷媒配管",["dim","ang","size","ofs","bend","sgap","kabe","flag"]],["ドレン",["drl","drh","drs"]]]],
 ["duct","🌀 ダクト",[["",["dlenD","fitD","ductEq"]]]],["eisei","🚽 衛生",[["",["dlenE","fitE"]]]],["etc","🧱 建物・そのほか",[["",["bld","gnd","info"]]]]];
let LABOPEN={};try{LABOPEN=JSON.parse(localStorage.getItem("pbm_labopen")||"{}")||{}}catch(e){}
function renderLabSheet(){
 const box=$("#labList");box.innerHTML="";const NM={};LABCATS.forEach(([k,n])=>NM[k]=n[0]==="@"?NI(n.slice(1,n.indexOf("|")))+n.slice(n.indexOf("|")+1):n);
 const used=new Set();LABGRP.forEach(g=>g[2].forEach(sg=>sg[1].forEach(k=>used.add(k))));const rest=LABCATS.map(c=>c[0]).filter(k=>!used.has(k));   // グループに入っていない物は「そのほか」へ
 const BND=APP==="bend",GL=BND?[["ac","🔧 冷媒配管",[["",LABGRP[0][2].find(g=>g[0]==="冷媒配管")[1]]]]]:LABGRP;   /* 曲げ共有は冷媒配管だけ出す（2026-12-01 ユーザー：冷媒配管以外は消して） */
 GL.forEach(([gk,gn,subs])=>{const ks=subs.flatMap(sg=>sg[1]).concat(gk==="etc"?rest:[]).filter(k=>NM[k]),nOn=ks.filter(k=>LABC[k]!==false).length,op=BND||!!LABOPEN[gk];
  const h=document.createElement("div");h.className="labgrp";h.style.cssText="display:flex;align-items:center;gap:8px;margin:10px 0 4px;padding:10px 12px;border-radius:12px;background:#e0f2fe;font-weight:800;font-size:16px";
  h.innerHTML=`<span style="flex:1">${op?"▼":"▶"} ${gn} <small style="font-weight:600;color:#475569">${nOn}/${ks.length}</small></span><button class="lsw${nOn?" on":""}" style="min-width:96px">${nOn?"全部消す":"全部出す"}</button>`;
  h.querySelector("span").onclick=()=>{LABOPEN[gk]=!op;try{localStorage.setItem("pbm_labopen",JSON.stringify(LABOPEN))}catch(e){}renderLabSheet()};
  h.querySelector("button").onclick=()=>{const v=!nOn;ks.forEach(k=>LABC[k]=v);applyLabels();renderLabSheet()};box.appendChild(h);
  if(!op)return;
  subs.forEach(([sn,sk],si)=>{const list=sk.concat(gk==="etc"&&si===subs.length-1?rest:[]).filter(k=>NM[k]);if(!list.length)return;
   if(sn){const s2=document.createElement("div");s2.style.cssText="margin:8px 0 2px 8px;font-weight:800;color:#0369a1;font-size:14px";s2.textContent="― "+sn;box.appendChild(s2)}
   list.forEach(k=>{const on=LABC[k]!==false,r=document.createElement("div");r.className="labrow";r.style.marginLeft="8px";
    r.innerHTML=`<span>${NM[k]}</span><button class="lsw${on?" on":""}">${on?"表示":"非表示"}</button>`;
    r.querySelector("button").onclick=()=>{LABC[k]=!on;applyLabels();renderLabSheet()};box.appendChild(r)})})});
}
$("#labBtn").onclick=()=>{renderLabSheet();$("#labOv").classList.add("on")};
[...$("#unitSw").children].forEach(b=>{b.classList.toggle("on",b.dataset.v===UNIT);b.onclick=()=>{if(b.dataset.v!==UNIT)setUnit(b.dataset.v)}});
$("#closeLab").onclick=()=>$("#labOv").classList.remove("on");
/* 🎨 3Dの背景の色と配管の色（曲げ共有だけ・2026-12-01 ユーザー：背景を暗く・明るく、それに合わせて配管の色も）。pbm_bg＝背景・pbm_pcol＝配管（""＝背景に合わせる） */
const BGT=[["sora","☁️ 明るい","#e0f2fe",0x2563eb,"#0f172a"],["shiro","⬜ 白","#ffffff",0x2563eb,"#0f172a"],["kon","🌙 暗い","#1e293b",0x38bdf8,"#f8fafc"],["kuro","⬛ 黒","#05070c",0xe08a4f,"#f8fafc"]];
const PCOL=[["","背景に合わせる",null],["ao","青",0x2563eb],["mizu","水色",0x38bdf8],["dou","銅色",0xe08a4f],["mido","緑",0x22c55e],["shiro","白",0xe2e8f0],["kuro","黒",0x1f2937]];
const bgK=()=>{try{return APP==="bend"&&localStorage.getItem("pbm_bg")||"sora"}catch(e){return"sora"}},bgOf=()=>BGT.find(b=>b[0]===bgK())||BGT[0];
function bgPipe(){if(typeof APP==="undefined"||APP!=="bend")return 0x2563eb;let k="";try{k=localStorage.getItem("pbm_pcol")||""}catch(e){}const c=PCOL.find(x=>x[0]===k);return c&&c[2]!=null?c[2]:bgOf()[3]}
function bgApply(){const sg=$("#stage");if(!sg||APP!=="bend")return;const b=bgOf();sg.style.background=b[2];sg.dataset.bg=b[0]}
function bgUI(){const box=$("#bgBox");if(!box)return;let pk="";try{pk=localStorage.getItem("pbm_pcol")||""}catch(e){}const bk=bgK(),B=(on,t)=>`flex:1 1 0;min-width:0;height:40px;border-radius:10px;font-weight:800;font-size:14px;border:2px solid ${on?"#2563eb":"#cbd5e1"};background:${on?"#dbeafe":"#fff"};color:#0f172a;padding:0 4px`;
 box.innerHTML=`<div style="font-size:13px;font-weight:800;margin:2px 0 4px">🎨 3Dの背景</div><div style="display:flex;gap:6px;margin-bottom:8px">${BGT.map(b=>`<button data-bg="${b[0]}" style="${B(b[0]===bk)}"><span style="display:inline-block;width:12px;height:12px;border-radius:3px;border:1px solid #94a3b8;background:${b[2]};vertical-align:-1px;margin-right:3px"></span>${b[1].replace(/^\S+ /,"")}</button>`).join("")}</div>
  <div style="font-size:13px;font-weight:800;margin:2px 0 4px">🔧 配管の色</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px">${PCOL.map(c=>{const col=c[2]!=null?c[2]:bgOf()[3];return`<button data-pc="${c[0]}" style="${B(c[0]===pk)};flex:0 0 auto;padding:0 10px"><span style="display:inline-block;width:14px;height:14px;border-radius:7px;border:1px solid #64748b;background:#${col.toString(16).padStart(6,"0")};vertical-align:-2px;margin-right:4px"></span>${c[1]}</button>`}).join("")}</div>
  <div style="font-size:13px;font-weight:800;margin:2px 0 4px">💧 液管も一緒に出す</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:4px">${[["","出さない"],["up","上"],["r","横（右）"],["l","横（左）"]].map(q=>`<button data-lq="${q[0]}" style="${B((st.lq||"")===q[0])}">${q[1]}</button>`).join("")}</div><div style="font-size:12px;color:#475569;margin-bottom:10px">ふつうはガス管の上。縦はそのまま落とし、次に上げ下げする所で上へもどします。天井裏が低い時は横に。区間ごとに変える時は、3Dでその配管を2回タップ。</div>`;
 box.onclick=e=>{const b=e.target.closest("[data-bg]"),c=e.target.closest("[data-pc]"),lq=e.target.closest("[data-lq]");if(lq){st.lq=lq.dataset.lq;save();bgUI();if(T){build3D();T.dirty=true}return}if(!b&&!c)return;try{if(b)localStorage.setItem("pbm_bg",b.dataset.bg);if(c)localStorage.setItem("pbm_pcol",c.dataset.pc)}catch(x){}bgApply();bgUI();if(T){build3D();T.dirty=true}}}
if(typeof APP!=="undefined"&&APP==="bend"){bgApply();const lo=$("#labOv .sheet .shead");if(lo&&!$("#bgBox")){const d=document.createElement("div");d.id="bgBox";lo.after(d);const h=lo.querySelector("h3");if(h)h.textContent="🔤 文字と 🎨 色の表示"}const lb0=$("#labBtn").onclick;$("#labBtn").onclick=()=>{bgUI();lb0()}}
$("#labOv").addEventListener("click",e=>{if(e.target.id==="labOv")$("#labOv").classList.remove("on")});
$("#labAll").onclick=()=>{const RK=APP==="bend"?LABGRP[0][2].find(g=>g[0]==="冷媒配管")[1]:null;LABCATS.forEach(([k])=>LABC[k]=RK?RK.includes(k):true);applyLabels();renderLabSheet()};
$("#labDef").onclick=()=>{LABC=LABDEF();applyLabels();renderLabSheet()};
$("#labNone").onclick=()=>{LABCATS.forEach(([k])=>LABC[k]=false);applyLabels();renderLabSheet()};
$("#labBtn").style.opacity=LABCATS.some(([k])=>LABC[k]!==false)?1:.55;
try{const b=$("#dimBtn");if(b){if(APP!=="bend")b.remove();else{const sh=()=>{/* 押すたびに ①②③④（2026-12-13 ユーザー：①②③の表記に・ほかのボタンと同じ青い丸の見た目に） */const n=DIMV0+1;b.innerHTML='<svg viewBox="0 0 100 100" style="width:100%;height:100%;display:block;pointer-events:none"><defs><radialGradient id="dmg" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="#63b8ff"/><stop offset=".6" stop-color="#2078f0"/><stop offset="1" stop-color="#0b57d0"/></radialGradient><linearGradient id="dmr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8fafc"/><stop offset="1" stop-color="#8b9bb0"/></linearGradient></defs><circle cx="50" cy="50" r="49" fill="url(#dmr)"/><circle cx="50" cy="50" r="42" fill="url(#dmg)"/><ellipse cx="36" cy="25" rx="22" ry="9" fill="#fff" opacity=".3" transform="rotate(-25 36 25)"/><circle cx="50" cy="50" r="26" fill="none" stroke="#fff" stroke-width="5"/><text x="50" y="51" text-anchor="middle" dominant-baseline="central" font-size="34" font-weight="900" fill="#fff" font-family="-apple-system,Helvetica,Arial,sans-serif">'+n+'</text></svg>';b.setAttribute("aria-label","寸法の出し方 "+n+"："+DIMVN[DIMV0])};sh();b.onclick=()=>{DIMV0=(DIMV0+1)%4;try{localStorage.setItem("pbm_dimv",DIMV0)}catch(e){}sh();build3D();T.dirty=true;toast("📏 "+DIMVN[DIMV0])}}}}catch(e){}
/* abc の長押し＝文字をぜんぶ消す／消す前の表示にもどす（2026-12-07 ユーザー：支持と同じに長押しで非表示・前の表示を覚えてもどす）。前の表示は pbm_labprev */
{const b=$("#labBtn");let tm=0,lp=0;const PK=LABKEY+"_prev";b.addEventListener("pointerdown",()=>{lp=0;clearTimeout(tm);tm=setTimeout(()=>{lp=1;const any=LABCATS.some(([k])=>LABC[k]!==false);
 if(any){try{localStorage.setItem(PK,JSON.stringify(LABC))}catch(e){}LABCATS.forEach(([k])=>LABC[k]=false)}else{let v=null;try{v=JSON.parse(localStorage.getItem(PK)||"null")}catch(e){}LABC=Object.assign(LABDEF(),v||{})}
 applyLabels();try{renderLabSheet()}catch(e){}toast(any?"🔤 文字を隠しました（長押しで前の表示にもどす）":"🔤 前の表示にもどしました（長押しで隠す）");try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}},500)});
 ["pointerup","pointercancel","pointerleave"].forEach(v=>b.addEventListener(v,()=>clearTimeout(tm)));b.addEventListener("contextmenu",e=>e.preventDefault());const oc=b.onclick;b.onclick=e=>{if(lp){lp=0;return}if(oc)oc.call(b,e)};b.style.webkitUserSelect="none";b.style.webkitTouchCallout="none"}
/* 機器の模型 */
const UNIT_LIST=[["","なし","u_none"],["out","室外機","u_out"],["cas","4方向","u_cas"],["cas2","2方向","u_cas2"],["ceil","天吊","u_ceil"],["wall","壁掛け","u_wall"],["flr","床置き","u_flr"]];
function unitRefresh(){if(T){build3D();fitT(true)}}
/* メーカー機種を選んだら、その機種の配管サイズ（ガス・液）を配管に合わせる */
function applyModelPipe(slot,key){
 const m=CAS2M[key];if(!m||!m.g||!m.l)return;
 const idx=v=>{v=parseFloat(v);let b=-1,bd=0.3;SIZES.forEach((z,i)=>{const d=Math.abs(z[1]-v);if(d<bd){bd=d;b=i}});return b};
 const gi=idx(m.g),li=idx(m.l);if(gi<0||li<0)return;
 const g=slot==="s"||slot==="e"?"m":slot.slice(1),o=g==="m"?st:legObj(g);if(!o)return;
 const liq=drawnKind()==="液";o.s=liq?li:gi;o.ps=liq?gi:li;
 if(g===leg)$("#sz").value=o.s;try{renderLegBar()}catch(e){}upd();
 toast("配管サイズを機種に合わせました（"+(liq?"液 ":"ガス ")+SIZES[o.s][0]+"）");
}
const cas2Grp=m=>!m?"cas2":m.bi?"bi":m.kind==="4方向"?"cas":m.kind==="1方向"?"one":"cas2";
function unitGrp(k){const u=st.units[k];return u==="cas2"?cas2Grp(CAS2M[st.units["m"+k]]):u}
/* 壁掛け・天吊の機種（外形図の大きさ）：st.units.ks／ke（"" は今までの目安の大きさ） */
function wcmPick(box,k,ty,lab){
 if(ty==="flr"&&typeof FLRM==="undefined")return;const MM=ty==="wall"?WALLM:ty==="flr"?FLRM:CEILM;
 const L=(ty==="wall"?WALL_MORDER:ty==="flr"?FLR_MORDER.filter(x=>MM[x].g):CEIL_MORDER).map(x=>[x,MM[x]]),kk="k"+k,cur=MM[st.units[kk]]?st.units[kk]:"";
 const t=document.createElement("div");t.className="ctitle";t.textContent=(ty==="wall"?"🧱 壁掛けの機種":ty==="flr"?"🧊 床置の機種":"🔧 天吊の機種")+"（"+lab+"）";box.appendChild(t);
 const g=document.createElement("div");g.className="ugrid mdl";
 [["",null]].concat(L).forEach(([key,m])=>{const b=document.createElement("button");b.className="ubtn"+(cur===key?" on":"");
  b.innerHTML=m?m.n.split(" / ").map(x=>"<b"+(x.length>14?' style="font-size:12.5px"':"")+">"+x+"</b>").join("")+"<small>"+m.W+"×"+(m.H+(m.pl||0))+"×"+m.D+"<br>ガスφ"+m.g+"・液φ"+m.l+"</small>":"<b>目安の大きさ</b><small>"+(ty==="wall"?"800×290×215":ty==="flr"?"600×1850×350":"1240×210×690")+"</small>";
  b.onclick=()=>{st.units[kk]=key;save();renderUnitSheet();unitRefresh()};g.appendChild(b)});
 box.appendChild(g);
 const m=cur&&MM[cur];if(m&&ty==="flr"){const n=document.createElement("div");n.className="note";n.textContent=m.n+"（"+m.sub+"）　幅"+m.W+"×奥行"+m.D+"×高さ"+(m.H+m.pl)+"。配管は正面を見て"+(st.units["c"+k]==="l"?"左":"右")+"の横の取出口（後ろから"+m.pb+"・床から ガス"+m.gy+"・液"+m.ly+"）。ドレン① "+m.dk+"（床から"+m.dy+"）"+(m.ey?"・ドレン② エマージェンシードレン "+m.ek+"（床から"+m.ey+"）の2か所":"")+"。"+m.src+"の寸法で作っています。";box.appendChild(n)}
 else if(m){const n=document.createElement("div");n.className="note";n.textContent="三菱電機 "+m.n+(m.kind?"（"+m.kind+"）":"")+"　"+m.spec+"。"+m.src+"の寸法で作っています。";box.appendChild(n)}
}
function renderUnitSheet(){
 const nop=!!st.nopipe;$("#uTtl").textContent=nop?"❄️ 室内機を選ぶ":"🏠 機器の模型";$("#uDone").style.display=nop?"":"none";$("#uOn").style.display=nop?"none":"";
 [...$("#uOn").children].forEach(b=>b.classList.toggle("on",(b.dataset.v==="1")===st.units.on));
 const mb=$("#uMk");mb.innerHTML="";
 MAKERS.forEach(([v,n,sd])=>{const b=document.createElement("button");b.className="ubtn"+(st.units.mk===v?" on":"");
  b.innerHTML=n+'<small style="font-weight:600;opacity:.75">配管 '+sideName(sd*(st.units.flip?-1:1))+'</small>';
  b.onclick=()=>{st.units.mk=v;save();renderUnitSheet();unitRefresh()};mb.appendChild(b)});
 [...$("#uFlip").children].forEach(b=>b.classList.toggle("on",(b.dataset.v==="1")===st.units.flip));
 const mk=MAKERS.find(x=>x[0]===st.units.mk);
 $("#uMkNote").textContent=mk[1]+"の4方向（天カセ）は、冷媒配管の接続口が「"+sideName(mk[2]*(st.units.flip?-1:1))+"」です。メーカーで変わるのは天カセだけで、壁掛けは下の「配管の出る位置」で選びます。左右が実物と合わない時は「左右反転」で直せます。";
const SLOTS=[["s","起点"],...(st.nopipe?[]:brOn()?leaves().map(g=>["L"+g,slotName("L"+g)]):[["e","終点"]])];const SLOTS0=()=>SLOTS.map(z=>z[0]);
 {const mb2=$("#uMkBox"),home=$("#uFlipBox");if(mb2){mb2.dataset.slot="";mb2.style.display="none";if(home)home.parentNode.insertBefore(mb2,home)}
  const anyC=SLOTS0().some(k=>st.units[k]==="cas"||st.units[k]==="cas2");if(home)home.style.display=anyC?"":"none"}
 {const SL=$("#uSlots");SL.innerHTML="";
  SLOTS.forEach(([k,lab])=>{const sec=document.createElement("div");
   sec.innerHTML=`<div class="ctitle">${k==="s"?(st.nopipe?"❄️ 室内機の種類":"🟢 起点（配管の始まり）"):"🔴 "+lab}</div><div class="ugrid" id="u${k}"></div><div id="uO${k}"></div><div id="uW${k}"></div>`;SL.appendChild(sec)});}
  SLOTS.map(([k,lab])=>[k,"#uO"+k,"o"+k,lab]).forEach(([k,q,ok,lab])=>{
  const box=$(q);box.innerHTML="";
  if(st.units[k]==="flr"){
   const ck="c"+k,t3=document.createElement("div");t3.className="ctitle";t3.innerHTML=NI("u_flr")+"床置き：配管をつなぐ位置（"+lab+"）";box.appendChild(t3);
   const g3=document.createElement("div");g3.className="ugrid";
   const FMk=typeof FLRM!=="undefined"&&FLRM[st.units["k"+k]]&&FLRM[st.units["k"+k]].g;   // 機種を選んだ床置は左右の横（承認図：両側面に口）
   (FMk?[["r","正面を見て右の横（標準）"],["l","正面を見て左の横"]]:[["f","裏面（右下）"],["r","右側面（下）"]]).forEach(([key,nm])=>{const b=document.createElement("button");b.className="ubtn"+((FMk&&key==="r"?st.units[ck]!=="l":st.units[ck]===key)?" on":"");b.textContent=nm;
    b.onclick=()=>{st.units[ck]=key;save();renderUnitSheet();unitRefresh()};g3.appendChild(b)});
   box.appendChild(g3);
   const n=document.createElement("div");n.className="note";n.textContent="床置き形（目安：幅600×高さ1850×奥行350）。床に置いた形で表示し、地面は機器の下面になります。機種の図面があれば寸法どおりに作れます。";box.appendChild(n);wcmPick(box,k,"flr",lab);return;
  }
  if(st.units[k]==="ceil"){
   const ck="c"+k,t3=document.createElement("div");t3.className="ctitle";t3.textContent="🔧 天吊：配管をつなぐ位置（"+lab+"）";box.appendChild(t3);
   const g3=document.createElement("div");g3.className="ugrid";
   [["f","裏面（右下）"],["r","右端・裏（サブ）"]].forEach(([key,nm])=>{const b=document.createElement("button");b.className="ubtn"+(st.units[ck]===key?" on":"");b.textContent=nm;
    b.onclick=()=>{st.units[ck]=key;save();renderUnitSheet();unitRefresh()};g3.appendChild(b)});
   box.appendChild(g3);wcmPick(box,k,"ceil",lab);return;
  }
  if(st.units[k]==="cas2"){
   const mk2="m"+k,cur=CAS2M[st.units[mk2]]||CAS2M["56"],grp=cas2Grp(cur),inG=x=>cas2Grp(CAS2M[x])===grp;
   const t3=document.createElement("div");t3.className="ctitle";t3.innerHTML=NI("u_cas2")+(grp==="bi"?"ビルトイン・ダクト接続の機種":grp==="cas"?"4方向の機種（寸法入り）":grp==="one"?"1方向の機種":"2方向の機種")+"（"+lab+"）";box.appendChild(t3);
   if(grp==="cas"){const bb=document.createElement("button");bb.className="sharebtn";bb.style.cssText="width:100%;margin:0 0 8px";bb.textContent="← メーカー別（大きさは目安）の4方向に戻す";bb.onclick=()=>{st.units[k]="cas";save();renderUnitSheet();unitRefresh()};box.appendChild(bb)}
   const mks=CAS2_MAKERS.filter(([mk])=>CAS2_ORDER.some(x=>inG(x)&&CAS2M[x].mk===mk));
   {const tl=document.createElement("div");tl.style.cssText="font-size:12.5px;color:#64748b;margin:0 0 4px";tl.textContent="① メーカー";box.appendChild(tl)}
   {const tb=document.createElement("div");tb.className="seg";tb.style.marginBottom="8px";
   mks.forEach(([mk,mn])=>{const b=document.createElement("button");b.textContent=mn;if(cur.mk===mk)b.classList.add("on");
    b.onclick=()=>{if(cur.mk===mk)return;st.units[mk2]=CAS2_ORDER.find(x=>inG(x)&&CAS2M[x].mk===mk);applyModelPipe(k,st.units[mk2]);save();renderUnitSheet();unitRefresh()};tb.appendChild(b)});
   box.appendChild(tb)}
   {const tl=document.createElement("div");tl.style.cssText="font-size:12.5px;color:#64748b;margin:0 0 4px";tl.textContent="② 品番";box.appendChild(tl)}
   const g3=document.createElement("div");g3.className="ugrid mdl";
   CAS2_ORDER.filter(x=>inG(x)&&CAS2M[x].mk===cur.mk).forEach(key=>{const m=CAS2M[key],b=document.createElement("button");b.className="ubtn"+(st.units[mk2]===key?" on":"");
    b.innerHTML=m.n.split(" / ").map(t=>"<b"+(t.length>14?' style="font-size:12.5px"':"")+">"+t+"</b>").join("")+'<small>'+m.kind+'<br>ガスφ'+m.g+'・液φ'+m.l+'</small>';
    b.onclick=()=>{st.units[mk2]=key;applyModelPipe(k,key);save();renderUnitSheet();unitRefresh()};g3.appendChild(b)});
   box.appendChild(g3);
   const m=cur,n=document.createElement("div");n.className="note";
   if(m.bi)n.textContent=(CAS2_MAKERS.find(x=>x[0]===m.mk)||["",""])[1]+" "+m.n+"（"+m.kind+"形・"+m.sub+"）　"+m.spec+"。配管ガスφ"+m.g+"・液φ"+m.l+"。"+(m.src||"外形図（GA-MBZ5022AS）")+"の寸法で作っています。高さの基準（天井高さ）は本体の下面です。左右が逆なら上の「左右反転」で直せます。";
   else n.textContent=(CAS2_MAKERS.find(x=>x[0]===m.mk)||["",""])[1]+" "+m.n+"（天井カセット形 "+m.kind+(m.sub?"・"+m.sub:"")+"）　図面寸法：本体 "+m.L+"×"+m.W+"（天井面から天面まで"+m.top+"）／パネル "+m.pa+"×"+m.pb+"／天井開口 "+(m.oTxt?m.oTxt+"×"+m.oTxt:m.oa+"×"+m.ob)+"／吊りボルト "+m.ba+"×"+m.bb+"／ネコ（吊り金具）は天井面から"+(m.nkTxt||m.nk)+"上／配管 ガスφ"+m.g+"・液φ"+m.l+"・ドレンVP-25（配管とドレンは同じ端面）。左右が逆なら上の「左右反転」で直せます。";
   box.appendChild(n);
   if(m.doc){const db=document.createElement("button");db.className="sharebtn";db.style.cssText="width:100%;margin:8px 0 0;background:#1e40af;color:#fff";db.textContent="📘 据付工事説明書を開く（メーカーのPDF）";db.onclick=()=>{try{window.open(m.doc,"_blank")}catch(e){location.href=m.doc}};box.appendChild(db)}
   {const sb=document.createElement("button");sb.className="sharebtn";sb.style.cssText="width:100%;margin:8px 0 0";sb.textContent="📄 仕様書（PDF）を読む";sb.onclick=()=>openSpecReader();box.appendChild(sb)}
   return;
  }
  if(st.units[k]==="cas"){const mb2=$("#uMkBox");if(mb2&&!box.contains(mb2)&&mb2.dataset.slot!=="done"){box.appendChild(mb2);mb2.style.display="";mb2.dataset.slot="done"}
   const f4=CAS2_ORDER.filter(x=>cas2Grp(CAS2M[x])==="cas");
   if(f4.length){const t4=document.createElement("div");t4.className="ctitle";t4.textContent="📐 寸法入りの4方向の機種（あれば）";box.appendChild(t4);const g4=document.createElement("div");g4.className="ugrid mdl";
    f4.forEach(key=>{const m=CAS2M[key],b=document.createElement("button");b.className="ubtn";b.innerHTML='<small>'+(CAS2_MAKERS.find(x=>x[0]===m.mk)||["",""])[1]+'</small><b>'+m.n+'</b><small>ガスφ'+m.g+'・液φ'+m.l+'</small>';
     b.onclick=()=>{st.units[k]="cas2";st.units["m"+k]=key;applyModelPipe(k,key);save();renderUnitSheet();unitRefresh()};g4.appendChild(b)});box.appendChild(g4)}
   return}
  if(st.units[k]!=="out")return;
  const t=document.createElement("div");t.className="ctitle";t.textContent="🌀 室外機の種類・馬力（"+lab+"）";box.appendChild(t);
  const gr=document.createElement("div");gr.className="ugrid";
  OUT_ORDER.forEach(key=>{const m=OUTM[key],b=document.createElement("button");b.className="ubtn"+(st.units[ok]===key?" on":"");
   b.innerHTML=m.n+'<small style="font-weight:600;opacity:.75">'+m.sub+'</small>';
   b.onclick=()=>{st.units[ok]=key;save();renderUnitSheet();unitRefresh()};gr.appendChild(b)});
  box.appendChild(gr);
  const xk="x"+k,mkey=st.units[ok];
  if(outAllow(mkey).length>1){
   const t2=document.createElement("div");t2.className="ctitle";t2.textContent="🔧 配管をつなぐ位置（"+(OUT_VRV.includes(mkey)||OUTM[mkey].lx!=null?"左下":"右下")+"・"+lab+"）";box.appendChild(t2);
   const g2=document.createElement("div");g2.className="ugrid";
   outAllow(mkey).forEach(key=>{const b=document.createElement("button");b.className="ubtn"+(outExitKey(mkey,st.units[xk])===key?" on":"");b.textContent=OUT_X[key];
    b.onclick=()=>{st.units[xk]=key;save();renderUnitSheet();unitRefresh()};g2.appendChild(b)});
   box.appendChild(g2);
  }
  const n=document.createElement("div");n.className="note";n.textContent=OUTM[mkey].nt?OUTM[mkey].nt:OUTM[mkey].lx!=null?"日立の外形図の大きさです。配管は正面から見て左下（ガスの口は下から160mm）から、前か下へ出します。":OUTM[mkey].ex?"三菱の外形図の大きさです。配管は右の横のバルブから後ろへ出します（外形図：配管は背面側からだけ）。":/^pz/.test(mkey)?"三菱の外形図の大きさです。配管の口の高さも外形図の値です。前・右・後ろ・下へ出せます。":OUT_PKG.includes(mkey)?"大きさは目安です。パッケージの配管は、正面から見て右下から出ます。":mkey==="ghp"?"大きさは目安です。GHPの配管は、正面から見て左下の真正面から出ます。":OUT_VRV.includes(mkey)?"大きさは目安です。ビルマルチの配管は、正面から見て左下から出ます。":"大きさは目安です。配管は、正面から見て右の側面から出ます（ルームエアコンは右側面の外側から後ろ向き・下から100mm上）。";box.appendChild(n);
 });
 SLOTS.map(([k,lab])=>[k,"#uW"+k,"w"+k,lab]).forEach(([k,q,wk,lab])=>{
  const box=$(q);box.innerHTML="";
  if(st.units[k]!=="wall")return;
  const t=document.createElement("div");t.className="ctitle";t.textContent="🧱 壁掛け：配管の出る位置（"+lab+"）";box.appendChild(t);
  const gr=document.createElement("div");gr.className="ugrid";
  WALL_ORDER.forEach(key=>{
   const b=document.createElement("button");b.className="ubtn"+(st.units[wk]===key?" on":"");b.textContent=WALLX[key].n;
   b.onclick=()=>{st.units[wk]=key;save();renderUnitSheet();unitRefresh()};gr.appendChild(b);
  });
  box.appendChild(gr);wcmPick(box,k,"wall",lab);
 });
 SLOTS.map(([k])=>[k,"#u"+k]).forEach(([k,q])=>{
  const box=$(q);box.innerHTML="";
  const gk=unitGrp(k);
  const UL=[];UNIT_LIST.forEach(z=>{UL.push(z);if(z[0]==="cas2")UL.push(["one","1方向","u_cas2"])});UL.push(["bi","ビルトイン","u_cas2"]);
  UL.forEach(([v,n,ic])=>{
   if(st.nopipe&&(v===""||v==="out"))return;
   const b=document.createElement("button");b.className="ubtn"+(gk===v?" on":"");
   if(v==="bi"||v==="cas2"||v==="one"){b.innerHTML=`<span><img alt="" src="${NICO[ic]}" style="width:30px;height:30px;display:block;margin:0 auto 2px"></span>${n}`;
    b.onclick=()=>{if(gk===v)return;const key=CAS2_ORDER.find(x=>cas2Grp(CAS2M[x])===v);st.units[k]="cas2";st.units["m"+k]=key;st.units.on=true;applyModelPipe(k,key);save();renderUnitSheet();unitRefresh()};box.appendChild(b);return}
   b.innerHTML=`<span><img alt="" src="${NICO[ic]}" style="width:30px;height:30px;display:block;margin:0 auto 2px"></span>${n}`;
   b.onclick=()=>{st.units[k]=v;if(v)st.units.on=true;if(v==="cas2")applyModelPipe(k,st.units["m"+k]||"56");save();renderUnitSheet();unitRefresh()};
   box.appendChild(b);
  });
 });
}
$("#unitBtn").onclick=()=>{renderUnitSheet();$("#unitOv").classList.add("on")};
$("#uDone").onclick=()=>{$("#unitOv").classList.remove("on");toast("室内機を置きました。配管は下のボタンからあとで出せます")};
$("#closeUnit").onclick=()=>$("#unitOv").classList.remove("on");
$("#unitOv").addEventListener("click",e=>{if(e.target.id==="unitOv")$("#unitOv").classList.remove("on")});
$("#uFlip").onclick=e=>{const b=e.target.closest("button");if(!b)return;st.units.flip=b.dataset.v==="1";save();renderUnitSheet();unitRefresh()};
$("#uOn").onclick=e=>{const b=e.target.closest("button");if(!b)return;st.units.on=b.dataset.v==="1";save();renderUnitSheet();unitRefresh()};
const RULER_ICO="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48ZyB0cmFuc2Zvcm09InJvdGF0ZSgtNDAgNTAgNTApIj48cmVjdCB4PSIxNCIgeT0iMzgiIHdpZHRoPSI3MiIgaGVpZ2h0PSIyNCIgcng9IjQiIGZpbGw9IiNmZmYiLz48ZyBzdHJva2U9IiMyNTYzZWIiIHN0cm9rZS13aWR0aD0iMyIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIj48bGluZSB4MT0iMjQiIHkxPSIzOCIgeDI9IjI0IiB5Mj0iNTAiLz48bGluZSB4MT0iMzQiIHkxPSIzOCIgeDI9IjM0IiB5Mj0iNDYiLz48bGluZSB4MT0iNDQiIHkxPSIzOCIgeDI9IjQ0IiB5Mj0iNTAiLz48bGluZSB4MT0iNTQiIHkxPSIzOCIgeDI9IjU0IiB5Mj0iNDYiLz48bGluZSB4MT0iNjQiIHkxPSIzOCIgeDI9IjY0IiB5Mj0iNTAiLz48bGluZSB4MT0iNzQiIHkxPSIzOCIgeDI9Ijc0IiB5Mj0iNDYiLz48L2c+PC9nPjwvc3ZnPg==";
const ICO=(src,h)=>`<img alt="" src="${src}" style="height:${h||"1.25em"};width:${h||"1.25em"};vertical-align:-0.28em;margin-right:5px;border-radius:50%">`;
const UI_EYE="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cGF0aCBkPSJNMTYgNTAgUTUwIDIwIDg0IDUwIFE1MCA4MCAxNiA1MCBaIiBmaWxsPSIjZmZmIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iMTIiIGZpbGw9IiMyNTYzZWIiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI1LjUiIGZpbGw9IiMwYjJhNjYiLz48L3N2Zz4=",UI_EYEOFF="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cGF0aCBkPSJNMTYgNTAgUTUwIDIwIDg0IDUwIFE1MCA4MCAxNiA1MCBaIiBmaWxsPSIjZmZmIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iMTIiIGZpbGw9IiMyNTYzZWIiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSI1LjUiIGZpbGw9IiMwYjJhNjYiLz48bGluZSB4MT0iMjQiIHkxPSI3NiIgeDI9Ijc2IiB5Mj0iMjQiIHN0cm9rZT0iIzBiNTdkMCIgc3Ryb2tlLXdpZHRoPSIxMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PGxpbmUgeDE9IjI0IiB5MT0iNzYiIHgyPSI3NiIgeTI9IjI0IiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iNiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+";
/* 3Dのボタンをまとめて隠す／出す */
$("#uiTog").onclick=()=>{const h=$("#stage").classList.toggle("uihide");$("#uiTog").firstChild.src=h?UI_EYEOFF:UI_EYE;toast(h?"ボタンを隠しました（左下の👁で戻す）":"ボタンを表示しました")};
/* 曲げ向きを「配管の視点」で決める（進む方向を向いて見た図＋ダイヤル） */
let DV=null;
const DVICO={"ceil": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cmVjdCB4PSIxOCIgeT0iMjAiIHdpZHRoPSI2NCIgaGVpZ2h0PSI5IiByeD0iMiIgZmlsbD0iI2UyZThmMCIgc3Ryb2tlPSIjNDc1NTY5IiBzdHJva2Utd2lkdGg9IjIiLz48ZyBzdHJva2U9IiM5NGEzYjgiIHN0cm9rZS13aWR0aD0iMiI+PGxpbmUgeDE9IjI0IiB5MT0iMjAiIHgyPSIzMCIgeTI9IjE0Ii8+PGxpbmUgeDE9IjM2IiB5MT0iMjAiIHgyPSI0MiIgeTI9IjE0Ii8+PGxpbmUgeDE9IjQ4IiB5MT0iMjAiIHgyPSI1NCIgeTI9IjE0Ii8+PGxpbmUgeDE9IjYwIiB5MT0iMjAiIHgyPSI2NiIgeTI9IjE0Ii8+PGxpbmUgeDE9IjcyIiB5MT0iMjAiIHgyPSI3OCIgeTI9IjE0Ii8+PC9nPjxyZWN0IHg9IjQ1IiB5PSI0NCIgd2lkdGg9IjEwIiBoZWlnaHQ9IjM0IiByeD0iMyIgZmlsbD0iI2ZmZiIvPjxwb2x5Z29uIHBvaW50cz0iNTAsMzIgMzQsNTIgNjYsNTIiIGZpbGw9IiNmZmYiLz48L3N2Zz4=", "floor": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cmVjdCB4PSIxOCIgeT0iNzEiIHdpZHRoPSI2NCIgaGVpZ2h0PSI5IiByeD0iMiIgZmlsbD0iI2Q2YzNhMSIgc3Ryb2tlPSIjN2E1YTJhIiBzdHJva2Utd2lkdGg9IjIiLz48ZyBzdHJva2U9IiNhMzg0NWEiIHN0cm9rZS13aWR0aD0iMiI+PGxpbmUgeDE9IjI0IiB5MT0iODYiIHgyPSIzMCIgeTI9IjgwIi8+PGxpbmUgeDE9IjM2IiB5MT0iODYiIHgyPSI0MiIgeTI9IjgwIi8+PGxpbmUgeDE9IjQ4IiB5MT0iODYiIHgyPSI1NCIgeTI9IjgwIi8+PGxpbmUgeDE9IjYwIiB5MT0iODYiIHgyPSI2NiIgeTI9IjgwIi8+PGxpbmUgeDE9IjcyIiB5MT0iODYiIHgyPSI3OCIgeTI9IjgwIi8+PC9nPjxyZWN0IHg9IjQ1IiB5PSIyMiIgd2lkdGg9IjEwIiBoZWlnaHQ9IjM0IiByeD0iMyIgZmlsbD0iI2ZmZiIvPjxwb2x5Z29uIHBvaW50cz0iNTAsNjggMzQsNDggNjYsNDgiIGZpbGw9IiNmZmYiLz48L3N2Zz4=", "start": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cmVjdCB4PSIyMiIgeT0iMzAiIHdpZHRoPSI0NiIgaGVpZ2h0PSI0MCIgcng9IjUiIGZpbGw9IiNmOGZhZmMiIHN0cm9rZT0iIzQ3NTU2OSIgc3Ryb2tlLXdpZHRoPSIyLjUiLz48Y2lyY2xlIGN4PSI0MCIgY3k9IjUwIiByPSIxMiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjMzM0MTU1IiBzdHJva2Utd2lkdGg9IjMiLz48bGluZSB4MT0iNDAiIHkxPSI0MCIgeDI9IjQwIiB5Mj0iNjAiIHN0cm9rZT0iIzMzNDE1NSIgc3Ryb2tlLXdpZHRoPSIyIi8+PGxpbmUgeDE9IjMwIiB5MT0iNTAiIHgyPSI1MCIgeTI9IjUwIiBzdHJva2U9IiMzMzQxNTUiIHN0cm9rZS13aWR0aD0iMiIvPjxjaXJjbGUgY3g9IjcyIiBjeT0iMzAiIHI9IjEwIiBmaWxsPSIjMTZhMzRhIiBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMyIvPjxyZWN0IHg9IjY2IiB5PSI1OCIgd2lkdGg9IjIyIiBoZWlnaHQ9IjkiIHJ4PSI0LjUiIGZpbGw9IiM1YTI4MDgiLz48cmVjdCB4PSI2Ny41IiB5PSI1OS41IiB3aWR0aD0iMTkiIGhlaWdodD0iNiIgcng9IjMiIGZpbGw9InVybCgjY3V2KSIvPjwvc3ZnPg==", "prev": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cGF0aCBkPSJNMjQgNzYgVjUyIEExNiAxNiAwIDAgMSA0MCAzNiBINzAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzVhMjgwOCIgc3Ryb2tlLXdpZHRoPSIxMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PHBhdGggZD0iTTI0IDc2IFY1MiBBMTYgMTYgMCAwIDEgNDAgMzYgSDcwIiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjY3UpIiBzdHJva2Utd2lkdGg9IjkiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjxwYXRoIGQ9Ik03OCA1OCBBMTYgMTYgMCAxIDEgNjIgNzIiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSI1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48cG9seWdvbiBwb2ludHM9IjU2LDY2IDY2LDc4IDcwLDY0IiBmaWxsPSIjZmZmIi8+PC9zdmc+"};
function openDirView(i,opt){
 const rows=LR(),r=rows[i];if(!r||!T)return;
 const wasFull=$("#stage").classList.contains("full");
 DV={i,g:leg,add:!!(opt&&opt.add),pushed:false,orig:{a:r.a,t:r.t,o:r.o},cam:{th:T.th,ph:T.ph,dist:T.dist,tg:T.tg.clone()},wasFull,t:r.a?effT(i,rows):0};
 setFull(true);$("#stage").classList.add("dirmode");
 setTimeout(()=>{build3D();
  const fr=(T.legFr&&T.legFr[DV.g]||[])[DV.i];if(!fr){closeDirView(false);return}
  const D=Math.max(900,T.ext*0.32),to={pos:fr.c.clone().addScaledVector(fr.d,-D).addScaledVector(fr.u,D*0.08),tg:fr.c.clone(),up:fr.u.clone()};
  const from={pos:T.cam.position.clone(),tg:(T.custom?T.custom.tg:T.tg).clone(),up:T.cam.up.clone()};
  const go=()=>{
   if(!DV)return;
   const rr=LR()[DV.i];if(!rr.a){rr.a=90;rr.t=DV.t;rr.o=false}
   if(DV.add&&!DV.pushed){LR().push({l:500,a:0,t:0,o:false});DV.pushed=true}
   if(EZ){$("#dirOv").classList.add("on");setupDirLens();ezStep(LFQ?2:1);return}   // かんたん表示：配管の後ろへは寄らず、斜めから全体
   build3D();placeDirCam();$("#dirOv").classList.add("on");setupDirLens();drawDial()};
  if(EZ)go();else flyCam(from,to,1100,go);
 },80);
}
/* カメラをゆっくり動かす（ふわっと寄っていく） */
let flyH=0;
function flyCam(from,to,ms,done){
 cancelAnimationFrame(flyH);const s0=performance.now();
 const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
 const step=()=>{const k=Math.min(1,(performance.now()-s0)/ms),q=ease(k);
  const up=from.up.clone().lerp(to.up,q);if(up.length()<1e-3)up.copy(to.up);up.normalize();
  T.custom={pos:from.pos.clone().lerp(to.pos,q),tg:from.tg.clone().lerp(to.tg,q),up};T.dirty=true;
  if(k<1)flyH=requestAnimationFrame(step);else if(done)done()};
 step();
}
function placeDirCam(){
 if(EZ&&DV&&DV.ez&&DV.ez!==3){ezFitMain();return}   // かんたん表示：STEP 3 以外は斜めから配管全体
 const fr=(T.legFr&&T.legFr[DV.g]||[])[DV.i];if(!fr){closeDirView(false);return}
 const D=Math.max(900,T.ext*0.32);
 const pos=fr.c.clone().addScaledVector(fr.d,-D).addScaledVector(fr.u,D*0.08);
 T.custom={pos,tg:fr.c.clone(),up:fr.u.clone()};T.dirty=true;
 T.cam.up.copy(fr.u);T.cam.position.copy(pos);T.cam.lookAt(fr.c);T.cam.updateMatrixWorld();
 const v=fr.c.clone().project(T.cam);DV.cx=(v.x*.5+.5)*T.w;DV.cy=(-v.y*.5+.5)*T.h;
}
function drawDial(){
 ezOvLayout();   // 全体図（かんたんは STEP 3、くわしくは向きを決める画面）
 const svg=$("#dirSvg"),W=T.w,H=T.h,OL=T.ovr&&DV.ovl,R=OL?OL.R:Math.round(Math.min(W*0.27,H*0.22)),cx=OL?W/2:clamp(DV.cx,R+70,W-R-70),cy=OL?OL.cy:clamp(DV.cy,R+100,Math.max(R+100,H-R-300));
 DV.R=R;DV.sx=cx;DV.sy=cy;
 svg.setAttribute("width",W);svg.setAttribute("height",H);svg.style.left="0";svg.style.top="0";
 const t=DV.t,pt=(a,rr)=>[cx+rr*Math.sin(a*Math.PI/180),cy-rr*Math.cos(a*Math.PI/180)];
 let h=`<circle cx="${cx}" cy="${cy}" r="${R}" fill="#0c1a331a" stroke="#fff" stroke-width="3"/>`;
 for(let a=0;a<360;a+=15){const big=a%45===0,[x1,y1]=pt(a,R-(big?16:8)),[x2,y2]=pt(a,R);h+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${big?"#ef4444":"#fff"}" stroke-width="${big?4:2}" stroke-linecap="round"/>`}
 const DN8=["上","右上","右","右下","下","左下","左","左上"],MKA=[],BD=typeof APP!=="undefined"&&APP==="bend",mkN=a=>{if(!BD||a===null)return null;const k=Math.round(a/45)%8,d=Math.abs(((a-k*45)%360+540)%360-180);return d<=12?k:null};   // 曲げ共有：目印（天井・床など）と重なる方向の字は目印の札に入れる（2026-12-08：天井の札が「上」にかぶって読めない）
 let nmH="";DN8.forEach((n,k)=>{const [x,y]=pt(k*45,R+18);nmH+=`<text x="${x}" y="${y+5}" text-anchor="middle" font-size="14" font-weight="800" fill="#fff" stroke="#0c1a33" stroke-width="3" paint-order="stroke" data-k="${k}">${n}</text>`});
 /* 向きの目印：天井・床、起点の方、前の配管が来た方 */
 const FR=(T.legFr&&T.legFr[DV.g])||[],fr=FR[DV.i];
 if(fr){
  const V=THREE.Vector3,ang=v=>{const p=v.clone().addScaledVector(fr.d,-v.dot(fr.d));if(p.length()<1e-3*Math.max(1,v.length()))return null;return normT(Math.atan2(p.dot(fr.r),p.dot(fr.u))*180/Math.PI)};
  const PK=OL?34:48,mk=(a,txt,col,ic)=>{if(a===null)return;const nk=mkN(a);if(nk!==null){MKA.push(nk);txt=DN8[nk]+"・"+txt}const [x,y]=pt(a,R+PK),[x1,y1]=pt(a,R+2),[x2,y2]=pt(a,R+PK-20);const w=txt.length*13+40;
   h+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="4" stroke-dasharray="4 3"/><rect x="${x-w/2}" y="${y-14}" width="${w}" height="28" rx="14" fill="${col}"/><image href="${DVICO[ic]}" x="${x-w/2+1}" y="${y-13}" width="26" height="26"/><text x="${x-w/2+32}" y="${y+5}" font-size="12.5" font-weight="800" fill="#fff">${txt}</text>`};
  const up=new V(0,1,0);
  if(Math.abs(fr.d.y)<0.95){const a=ang(up);mk(a,"天井","#0284c7","ceil");if(a!==null)mk((a+180)%360,"床・地面","#65a30d","floor")}
  const st0=ang(new V(0,0,0).sub(fr.c));if(st0!==null&&fr.c.length()>1)mk(st0,"起点側","#16a34a","start");
  const pv=FR[DV.i-1],pv2=FR[DV.i-2];
  if(pv&&pv2){const a=ang(pv2.c.clone().sub(pv.c));if(a!==null)mk(a,"前の配管","#ea580c","prev")}
 }
 h=(nmH.replace(/<text[^>]*data-k="(\d)"[^>]*>[^<]*<\/text>/g,(m,k)=>MKA.includes(+k)?"":m))+h;
 const [hx,hy]=pt(t,R-4),[ax,ay]=pt(t,R*0.25);
 h+=`<line x1="${ax}" y1="${ay}" x2="${hx}" y2="${hy}" stroke="#ef4444" stroke-width="7" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="8" fill="#fff" stroke="#ef4444" stroke-width="3"/><circle cx="${hx}" cy="${hy}" r="15" fill="#ef4444" stroke="#fff" stroke-width="3"/>`;
 svg.innerHTML=EZ&&DV.ez&&DV.ez!==3?"":h;   // かんたん表示は STEP 3 だけダイヤル
 const r=LR()[DV.i];
 $("#dirTop").innerHTML=EZ?ezTop():`🔍 進む方向を向いて見た図（${legName(DV.g)} ${nm(DV.i)} の曲げ）<br><small>赤い丸を指で回して向きを決めます。色付きの目印（天井・床・起点側・前の配管）を手がかりにしてください</small>`+(LFQ?`<br><b>📐 角度決め ${LFQ.k+1} / ${LFQ.n} か所目</b>`:"");
 $("#dirVal").innerHTML=`向き <b>${dirName(t)}</b>　／　曲げ角度 <b>${r.a}°${r.a>=180?"（返し）":""}</b>`;
 {const n=LR()[DV.i+1];if(n)$("#dirL2t").textContent=nm(DV.i+1)+" 曲げた後の長さ mm"+(r.a>0&&r.a<90?`（差 ${fmt(n.l*Math.sin(r.a*Math.PI/180))}・進み ${fmt(n.l*Math.cos(r.a*Math.PI/180))}）`:"")}
 const ab=$("#dirAngs");ab.innerHTML="";
 [15,30,45,90,180].forEach(a=>{const b=document.createElement("button");b.textContent=a+"°";if(r.a===a){b.classList.add("on");b.style.background=ANGC[a]}
  if(EZ&&a===90){b.classList.add("big");b.textContent="90°（よく使う）"}
  b.onclick=()=>{r.a=a;applyDV();drawDial()};ab.appendChild(b)});
 if(EZ)[...$("#ezDirs").children].forEach(b=>b.classList.toggle("on",+b.dataset.t===normT(DV.t)));
 /* 上の説明バーの文字を入れた後に高さが変わったら、全体図とダイヤルを置き直す（1回だけ） */
 if(!DV.rl){const k=JSON.stringify([T.ovr,DV.ovl]);ezOvLayout();if(JSON.stringify([T.ovr,DV.ovl])!==k){DV.rl=1;drawDial();DV.rl=0}}
}
function setupDirLens(){
 const rows=LR(),i=DV.i,r=rows[i],n=rows[i+1];
 $("#dirL1t").textContent=nm(i)+(i>0?" 前回の曲げからの長さ mm":" 起点からの長さ mm");$("#dirL1").value=uVal(r.l);
 const l2=$("#dirL2").parentElement;l2.style.display=n?"":"none";
 if(n){$("#dirL2t").textContent=nm(i+1)+" 曲げた後の長さ mm";$("#dirL2").value=uVal(n.l)}
 const on=(inp,row,re,hr)=>{inp.onfocus=()=>{inp.select();if(EZ&&DV&&DV.hl!==hr){DV.hl=hr;build3D();T.dirty=true}};inp.oninput=()=>{row.l=Math.max(0,uParse(inp.value)||0);build3D();if(re||EZ)placeDirCam();T.dirty=true;drawDial()}};
 on($("#dirL1"),r,true,i);if(n)on($("#dirL2"),n,false,i+1);
 if(typeof calcAttach==="function"){const W=calcAttach.W||(calcAttach.W=new WeakMap());const RM=k=>()=>calcRem(LR().reduce((c,x,j)=>j===k?c:c+x.l,0));calcAttach($("#dirL1"),()=>W.get(r),e=>W.set(r,e),RM(i));if(n)calcAttach($("#dirL2"),()=>W.get(n),e=>W.set(n,e),RM(i+1))}   // ＋−×÷（式は覚えておくだけ・保存しない）
}
let dvRAF=0;
function applyDV(){const r=LR()[DV.i];r.t=normT(DV.t);r.o=false;if(!dvRAF)dvRAF=requestAnimationFrame(()=>{dvRAF=0;build3D();if(EZ&&DV&&DV.ez&&DV.ez!==3)ezFitMain();T.dirty=true})}
/* 3Dで配管を1回タップ → その行を選んで、リストの一番上に出す（3Dの色も変わる） */
function selectFromTap(sg){
 if(sg.g!==leg){leg=sg.g;}
 if(sg.row>=0)sel=sg.row;
 render();
 const box=$("#rows"),el=box.children[sel];
 if(el)box.scrollTo({top:el.offsetTop-box.children[0].offsetTop,behavior:"smooth"});
}
function closeDirView(ok){
 if(!DV)return;
 const r=LR()[DV.i];
 if(!ok&&r){r.a=DV.orig.a;r.t=DV.orig.t;r.o=DV.orig.o;if(DV.pushed&&LR().length>DV.i+1)LR().pop()}
 if(ok)sel=DV.i;
 const c=DV.cam,wf=DV.wasFull;
 $("#dirOv").classList.remove("on");delete $("#dirOv").dataset.ez;ezOvOff();ezCamOff();
 const back={tg:c.tg.clone(),up:new THREE.Vector3(0,1,0),pos:new THREE.Vector3(c.tg.x+c.dist*Math.sin(c.ph)*Math.sin(c.th),c.tg.y+c.dist*Math.cos(c.ph),c.tg.z+c.dist*Math.sin(c.ph)*Math.cos(c.th))};
 const from=T.custom?{pos:T.custom.pos.clone(),tg:T.custom.tg.clone(),up:T.custom.up.clone()}:null;
 DV=null;if(ok)save();render();
 const fin=()=>{T.custom=null;T.th=c.th;T.ph=c.ph;T.dist=c.dist;T.tg.copy(c.tg);$("#stage").classList.remove("dirmode");if(!wf)setFull(false);T.dirty=true};
 if(from)flyCam(from,back,800,fin);else fin();
 if(ok)toast("向きを決めました");
 if(LFQ)lfNext(ok);
}
(function(){
 const svg=$("#dirSvg");let drag=false;
 const ang=e=>{const rc=$("#stage").getBoundingClientRect(),x=e.clientX-rc.left-DV.sx,y=e.clientY-rc.top-DV.sy;let a=normT(Math.atan2(x,-y)*180/Math.PI);const m=Math.round(a/45)*45;if(Math.abs(a-m)<=6)a=m%360;return a};
 $("#dirOv").addEventListener("pointerdown",e=>{if(!DV||(DV.ez&&DV.ez!==3)||ezOvHit(e)||e.target.closest(".dirbot")||e.target.closest(".dirtop"))return;drag=true;try{$("#dirOv").setPointerCapture(e.pointerId)}catch(x){}DV.t=ang(e);applyDV();drawDial()});
 $("#dirOv").addEventListener("pointermove",e=>{if(!drag||!DV)return;DV.t=ang(e);applyDV();drawDial()});
 const end=()=>{drag=false};$("#dirOv").addEventListener("pointerup",end);$("#dirOv").addEventListener("pointercancel",end);
 $("#dirOk").onclick=()=>closeDirView(true);
 $("#dirNo").onclick=()=>closeDirView(false);
})();
/* 曲げ手順（ギアベンダーで曲げる順番に、1つずつ見せる） */
function openGuide(){
 if(!T){toast("3Dが使えません");return}
 const rows=LR(),steps=rows.map((r,j)=>r.a?j:-1).filter(j=>j>=0);
 if(!steps.length){toast("まだ曲げがありません。「➕ 曲げを追加」で曲げを入れてください");return}
 const k=0;   // 毎回1つ目の曲げから（前回の状態は持ち越さない）
 gdBusy=false;["#gdPrev","#gdNext"].forEach(q=>{const b=$(q);if(b)b.disabled=false});setGdMini(true);
 GUIDE={on:true,prog:0,rev:{},g:leg,steps,k,i:steps[k],wasFull:$("#stage").classList.contains("full"),cam:{th:T.th,ph:T.ph,dist:T.dist,tg:T.tg.clone()}};
 setFull(true);$("#stage").classList.add("guidemode");$("#gdOv").classList.add("on");setGdMini(true);
 setTimeout(showGuideStep,80);
}
function showGuideStep(){
 if(!GUIDE)return;
 GUIDE.i=GUIDE.steps[GUIDE.k];sel=GUIDE.i;
 if(GUIDE.phK!==GUIDE.k){GUIDE.phK=GUIDE.k;GUIDE.ph=0}
 build3D();
 const G=GUIDE.geo||{R:50,Tn:0,D:10,a:90,prev:null},R=G.R;
 gdDiag();
 T.cam.near=Math.max(1,R*0.03);T.cam.far=Math.max(T.ext*60,R*400);T.cam.updateProjectionMatrix();T.dirty=true;gdCam();gdCtl();gdAng(-1);
 const rows=LR(),i=GUIDE.i,c=calc(GUIDE.g).out[i],N=GUIDE.steps.length;
 $("#gdTop").innerHTML=`<img alt="" src="${icoSrc("bender")}" style="width:22px;height:22px;vertical-align:-5px;margin-right:4px">曲げ手順 ${GUIDE.k+1}／${N}：${brOn()?legName(GUIDE.g)+" の ":""}${nm(i)} の曲げ`;
 $("#gdLeg").textContent=benFor(SIZES[legSize(GUIDE.g)][1])==="g4d"?"黒いアーム（つまみ・ガイド）がヘッドのまわりを回って曲げる（台が水平）。赤い輪＝ヘッドの0、うすいオレンジ＝曲げた後の形":(benOn(SIZES[legSize(GUIDE.g)][1])&&BENDERS[benFor(SIZES[legSize(GUIDE.g)][1])].lev)?"赤い輪＝印をつける所（ここをマーク／ラインに合わせる）、うすいオレンジ＝曲げた後の形":(dieR()?"シューが右・ガイドが左・ハンドルが左端":"シューが左・ガイドが右・ハンドルが右端")+"（台が水平）。赤い輪＝赤いライン（シューの0）、うすいオレンジ＝曲げた後の形";
 drawGuideFront();
 const p=G.prev;let how;
 if(!p)how="1つ目の曲げ：向きは自由。台に置いて曲げるだけ";
 else{
  const el=Math.round(Math.atan2(Math.abs(p.y),Math.abs(p.z))*180/Math.PI),side=(dieR()?p.z>0:p.z<0)?"ダイス側":"ダイスと反対側",ud=p.y>=0?"上":"下";
  const pn=G.rev?"前の配管（シュー側の先）":"前の配管";how=el<=2?`${pn}は台の上に寝かせる（${side}）`:el>=88?`${pn}は真${ud}に向ける`:`${pn}を台の面から ${ud}へ ${el}°（${side}）`;
 }
 const Dg=SIZES[legSize(GUIDE.g)][1],aa=rows[i].a,back=bR(Dg)*aa/90,fwd=back/2,rv2=!!GUIDE.rev[i];
 /* レバー式（BBK・TASCO TA540）・ラチェット式 BBK RB-147W：90°は寸法出しのマーク（ライン）で、印＝寸法どおり（バックの差し引きなし）。
    前寸法（寸法をとった側が前）＝ Lマーク／ホイールの右ライン、後寸法（寸法をとった側が後ろ）＝ Rマーク／ホイールの左ライン。
    角度：レバー式＝ホイールの0点と目盛り。ラチェット式＝ピストンの目盛ライン（90°だけ）と本体の矢印。
    90°以外はマークが合わないので、今までどおりシューの0にバックで合わせる */
 const BK=benFor(Dg)||BENDER,BD=BENDERS[BK],LEV=benOn(Dg)&&!!BD.lev,LM=LEV&&aa===90,MK=BD.mk||{f:"Lマーク",b:"Rマーク",fs:"左のフック側（前）",bs:"右のホイール側（後ろ）"},C45=LEV&&!!MK.c&&aa===45,L45=LEV&&!MK.c&&aa===45,mk=C45?MK.c:L45?(rv2?MK.b:MK.f)+"と0の真ん中":rv2?MK.b:MK.f,from=i>0?"前の管の中心":"管の端",FW=BD.lr?"右":"左",BW=BD.lr?"左":"右";   /* lr：ハンドルを手前に向けて真上から見ると、測った側（前寸法）が右＝Rマーク（2026-12-10 ユーザー） */
 if(LEV)$("#gdTxt").innerHTML=`曲げ寸法 <b>${fmt(rows[i].l)}</b>mm<br><small>（${i>0?"前の曲げの角（前の管の中心）から":"端から"}、この曲げの角まで）</small><br>`+
  (C45?`${from}から <b>${fmt(rows[i].l)}</b>mm に印 → 印を<br><b class="bk">${mk}</b>にぴったり合わせる<br><small>45°曲げはシューの真ん中で使う（前寸法・後寸法どちらでも同じ）。曲げると、${from}から次の管の中心まで ${fmt(rows[i].l)}mm</small>`
   :LM?`${from}から <b>${fmt(rows[i].l)}</b>mm に印 → 印を<br><b class="${rv2?"fw":"bk"}">${mk}</b>にぴったり合わせる<br><small>${rv2?"後寸法：寸法をとった側を<b>"+MK.bs+"</b>に置く":"前寸法：寸法をとった側を<b>"+MK.fs+"</b>に置く"}。90°曲げると、${from}から次の管の中心まで ${fmt(rows[i].l)}mm${i>0?"。前の管の外側から測る時は、外径の半分（"+fmt(Dg/2)+"mm）を足し引き":""}</small>`
   :L45?`${from}から <b>${fmt(rows[i].l)}</b>mm に印 → 印を<br><b class="${rv2?"fw":"bk"}">${mk}</b>に合わせる<br><small>45°：${rv2?BW+"から測った時（後寸法）は "+MK.b+" と 0 の真ん中":FW+"から測った時（前寸法）は "+MK.f+" と 0 の真ん中"}。${rv2?FW+"から測った時は "+MK.f:BW+"から測った時は "+MK.b}と0の真ん中（🔄 で切りかえ）</small>`
   :`${from}から <b>${fmt(rows[i].l)}</b>mm に印 → 印を <b class="${rv2?"fw":"bk"}">${mk}</b> に合わせる<br><small>${MK.f}・${MK.b}は90°用。${aa}°だと寸法が少しずれるので、曲げた後に測って確かめる</small>`)+
  (BD.rat?(aa===90?`<br>${RB_REV?"<b>逆曲げ</b>：逆曲げ用ホイールアダプタ・シューバーアダプタを付ける。ピストンの<b>【 ）】</b>（逆曲げの目盛ライン）":"<b>正曲げ</b>：ピストンの<b>【（ 】</b>（正曲げの目盛ライン）"}と本体の矢印が揃うまでハンドルを動かす＝<b>90°</b> <small>（目盛は目安。管によって変わるので少し様子を見ながら）</small>`:`<br>ピストンの目盛は90°だけ。<b>${aa}°${aa>=180?"（返し）":""}</b>は角度を見ながら曲げる`)
   :`<br>ホイールの<b>0</b>をシューの0に合わせてから、ハンドルを目盛り <b>${aa}°${aa>=180?"（返し）":""}</b>まで <small>（戻り分 1〜2°多めに）</small>`)+
  (BD.rat?`<small style="color:#9a3412">⚠️ なまし銅管だけ（1/2H・直管は不可）。管のくせは内側に向ける（外側だとへこみ・シワ）。ピストンを最後まで出さない（故障の元）。壁ぎわ・奥は逆曲げアダプタで</small>`:"")+
  `<span class="big">${how}</span>`;
 else $("#gdTxt").innerHTML=`曲げ寸法 <b>${fmt(rows[i].l)}</b>mm<br><small>（${i>0?"前の曲げの角から":"端から"}、この曲げの角まで）</small><br>`+
  (rv2?`前に出した寸法 <b class="fw">${fmt(rows[i].l+fwd)}</b>mm <small>（${fmt(rows[i].l)}＋${fmt(fwd)}）</small><br>`:`バックした寸法 <b class="bk">${fmt(rows[i].l-back)}</b>mm <small>（${fmt(rows[i].l)}−${fmt(back)}）</small><br>`)+
  `印を赤いライン（シューの0）に合わせて<br>`+(rv2?`<b class="fw">前に出す ${fmt(fwd)}mm</b><small>（逆向き：${bRtxt(Dg)}÷2${aa!==90?"×"+aa+"/90":""}）</small>`:`<b class="bk">バック ${fmt(back)}mm</b><small>（${bRtxt(Dg)}${aa!==90?"×"+aa+"/90":""}）</small>`)+
  `<br>曲げ角度 <b>${aa}°${aa>=180?"（返し）":""}</b> <small>（戻り分 1〜2°多めに）</small><span class="big">${how}</span><small style="color:#94a3b8">シュー位置で印をつける時：前の印から ${fmt(c.shoe)}（端から ${fmt(c.cum)}）</small>`;
 if(!LEV&&BK==="ta515")$("#gdTxt").innerHTML+=`<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:#f1f5f9;font-size:13px;line-height:1.55;color:#0f172a"><b>曲げ方（TA515）</b><br>① 曲げ寸法の所に印 → そこから<b>バック ${fmt(bR(SIZES[legSize(GUIDE.g)][1])*rows[i].a/90)}</b> の所にもう1つ印<br>② バックした印をシューの<b>0（赤いライン）に合わせる</b><br>③ 留め金具で配管を止める<br>④ ガイドの先端を0に合わせる（0より少し内側〔15〜20mm〕だとシワができにくい）<br>⑤ 締付け：ゆっくり、ハンドルが回らなくなるまで<br>⑥ 曲げ：シューの目盛りで ${rows[i].a}°まで（戻り分 1〜2°多めに）<br>⑦ 外す：留め金具とガイドを外す<br><small>「次の曲げ ▶」で、この順に動きと吹き出しで見られます</small></div>`;   /* 2026-11-01 ユーザー：いつも0に合わせる。上の吹き出しは出さない */
 if(LEV&&!BD.rat){   /* レバー式：しくみ・印の合わせ方・コツ（2026-12-09 ユーザーの動画：左から測ったらL・右からR・45°は Lと0／Rと0の真ん中） */
  const B0="margin-top:8px;padding:8px 10px;border-radius:10px;background:#f1f5f9;font-size:13px;line-height:1.55;color:#0f172a",td="padding:3px 6px;border-top:1px solid #e2e8f0";
  $("#gdTxt").innerHTML+=`<div style="${B0}"><b>しくみ（レバー式ベンダー）</b><br>2本のハンドルを<b>L字（直角）</b>に開いて、丸い<b>シュー</b>（0〜180°の目盛り）に配管を入れて<b>フック</b>で止め、ガイドの付いた<b>レバー</b>を引くと、配管がシューに巻き付く。レバーに <b>L・R・45</b>、シューに <b>0</b> の印</div>`+
  `<div style="${B0}"><b>印の合わせ方</b><table style="width:100%;border-collapse:collapse;margin-top:4px;font-size:13px"><tr style="color:#64748b;font-size:12px"><td></td><td>左から測った</td><td>右から測った</td></tr><tr><td style="${td}">90°</td><td style="${td}"><b>${BD.lr?MK.b:MK.f}</b></td><td style="${td}"><b>${BD.lr?MK.f:MK.b}</b></td></tr><tr><td style="${td}">45°</td><td style="${td}"><b>${BD.lr?MK.b:MK.f}と0の真ん中</b></td><td style="${td}"><b>${BD.lr?MK.f:MK.b}と0の真ん中</b></td></tr></table><small>今の曲げ：${rv2?BW:FW}から測った・${aa}° → <b>${aa===90||aa===45?mk:"印が合わない角度（曲げた後に測る）"}</b></small></div>`+
  `<div style="${B0.replace("#f1f5f9","#fff7ed").replace("#0f172a","#7c2d12")}"><b>💡 コツ</b><br>・数字とアルファベット（L・R・45・0）の印がポイント<br>・仕上げたい寸法の所に<b>鉛筆で細く</b>印を付ける<br>・先にレバーの<b>0</b>をシューの<b>0</b>に合わせてから、印を合わせる<br>・左から測ったか右から測ったかで L／R が変わる。まちがえると寸法がずれる<br>・90°は戻り分 1〜2°多めに<br>・90°・45°以外は印が合わないので、曲げた後に測って確かめる<br><small>動画の例：4分の配管の 200mm の所に印 → 印を R に合わせて曲げる<br>「次の曲げ ▶」で、この順に動きと吹き出しで見られます</small></div>`}
 if(!LEV&&BK==="g4d"){const bk4=bR(Dg)*aa/90,s45=aa===45&&((i>0&&rows[i-1].a===45)||(rows[i+1]&&rows[i+1].a===45));   /* 2026-12-09 ユーザーの動画（TA515M-8）：しくみ・曲げ方・注意 */
  $("#gdTxt").innerHTML+=`<div style="margin-top:8px;padding:8px 10px;border-radius:10px;background:#f1f5f9;font-size:13px;line-height:1.55;color:#0f172a"><b>しくみ（ギア式 直管ベンダー TA515M）</b><br>真ん中の丸い<b>ヘッド</b>は動かない。つまみの付いた<b>黒いアーム</b>が、ラチェットで回す小さな歯車と下の大きな<b>内歯車</b>でヘッドのまわりを回り、ガイドで配管をヘッドに巻き付ける。角度は<b>銀の目盛り</b>（0〜180°）、0〜45°はアームの<b>三角の窓</b>で見る</div>`+
  `<div style="margin-top:6px;padding:8px 10px;border-radius:10px;background:#f1f5f9;font-size:13px;line-height:1.55;color:#0f172a"><b>曲げ方</b><br>① ヘッドを配管のサイズ（${szName(Dg)}）に合わせる<br>② ${i>0?"前の曲げの芯":"管の端"}から <b>${fmt(rv2?rows[i].l+fwd:rows[i].l-bk4)}</b> に印（${rv2?fmt(rows[i].l)+"＋"+fmt(fwd):"曲げたい寸法 "+fmt(rows[i].l)+" から "+fmt(bk4)+" 引く"}）<br>③ 印をヘッドの<b>0</b>に合わせる${i>0?"・<b>曲げ出しをそろえる</b>（前の曲げの向き）":""}<br>④ つまみを締めて、ガイドで配管をはさむ<br>⑤ ラチェット（17mmのスパナでも）で回す：目盛り <b>${aa}°</b> まで${aa>=90?"（気持ち多めに）":"（戻り分 1〜2°多めに）"}<br>⑥ 角度を確かめる<br>⑦ つまみをゆるめて外す<br><small>「次の曲げ ▶」で、この順に動きと吹き出しで見られます</small></div>`+
  `<div style="margin-top:6px;padding:8px 10px;border-radius:10px;background:#fff7ed;font-size:13px;line-height:1.55;color:#7c2d12"><b>⚠️ 注意</b><br>・ヘッドは配管のサイズごと（インチ用・7分〜1-1/2）。引く寸法（バック）はヘッドの大きさで変わる<br>・曲げ出し（2つ目からの向き）をしっかりそろえる。ずれると後で直すのが難しい<br>・角度は曲げすぎに注意。少しのズレは直せるが、曲げすぎは戻しにくい<br>・90°は戻る分、気持ち多めに曲げる${s45?"<br>・<b>S字（45°・45°）</b>：ずらしたい寸法×1.4 が曲げと曲げの間（このアプリの寸法はもう計算ずみ）":""}<br><small>例：7分・45°で 450 にしたい時は、44 引いて 406 に印</small></div>`}
 $("#gdBen").innerHTML=`<img alt="" src="${icoSrc("bender")}" style="width:20px;height:20px;vertical-align:-5px;margin-right:4px">ベンダー：${benOn(Dg)?BD.n+"（"+bRtxt(Dg)+"）":"⚠️ "+szName(Dg)+"に使えるベンダーが登録されていません"+" 非対応（標準 外径×4で表示）"} ▸`;
 $("#gdDie").textContent="ダイスの位置：後ろから見て "+(DIE_R?"右 ▶（タップで左）":"◀ 左（タップで右）");
 $("#gdDie").style.display=(LEV&&!BD.rat)||BK==="ta515"?"none":"";   // レバー式にはダイスが無いので出さない。RB-147W は「正曲げ／逆曲げ」の切りかえに使う
 if(LEV&&BD.rat)$("#gdDie").textContent=RB_REV?"曲げ方：逆曲げ（アダプタ）▸ タップで正曲げ":"曲げ方：正曲げ ▸ タップで逆曲げ（壁ぎわ）";
 const rv=!!GUIDE.rev[i],gb=$("#gdRev");gb.classList.toggle("on",rv);gb.textContent=C45?"（45°はシューの真ん中・前後どちらでも同じ）":LEV?(rv?"🔄 "+BW+"から測った（後寸法："+MK.b+"）ON":"🔄 "+BW+"から測った時（後寸法："+MK.b+"）"):rv?"🔄 逆向きで曲げる（ON）":"🔄 逆向きにする（反対から差す）";gdCtl();
 $("#gdH").value=uVal(GUIDE_H);
 const H=GUIDE_H,rr=G.rad||0,hitN=G.minN<-H+rr,hitR=G.minR<-H+rr,w=$("#gdWarn");
 if(hitN||hitR){w.className="gdwarn on "+((rv?hitR:hitN)?"bad":"ok");
  w.textContent=(rv?hitR:hitN)?("⚠️ このままだと床に当たります（約"+fmt(-H+rr-(rv?G.minR:G.minN))+"mm）"+((rv?hitN:hitR)?"。逆にしても当たるので、置き方を工夫してください":"。「🔄 "+(rv?"逆向きをやめる":"逆向き")+"」なら当たりません")):("✅ この置き方なら床に当たりません"+(rv?"（逆向き）":""));}
 else{w.className="gdwarn";w.textContent=""}
 if(!benOn(Dg)){const t0=(hitN||hitR)?" "+w.textContent:"";w.className="gdwarn on bad";w.textContent="⚠️ "+szName(Dg)+" に使えるベンダーが登録されていません（計算は標準 外径×4）。"+t0}
 const hitNow=rv?hitR:hitN;
 /* 床に当たる時：3Dの上に「逆曲げにしますか？」の吹き出し（逆にすれば当たらない時だけボタン） */
 {let hb=$("#gdHit");if(!hb){hb=document.createElement("div");hb.id="gdHit";hb.style.cssText="position:absolute;left:50%;transform:translateX(-50%);top:70px;z-index:7;max-width:92%;background:#fff;border:2.5px solid #dc2626;border-radius:16px;padding:10px 12px;box-shadow:0 6px 18px #0003;font-weight:800;font-size:14px;color:#991b1b;text-align:center";$("#stage").appendChild(hb)}
  const other=rv?hitN:hitR,nm2=LM?(rv?"前寸法（"+MK.f+"）":"後寸法（"+MK.b+"）"):"逆曲げ";
  if(!hitNow){hb.style.display="none"}
  else{hb.style.display="";hb.innerHTML=other?"⚠️ 曲げると配管が床に当たります<br><small style='font-weight:600'>逆にしても当たります。台を高くするか、置き方を工夫してください</small>":
   "⚠️ 曲げると配管が床に当たります<br><button id='gdHitGo' style='margin-top:8px;height:42px;padding:0 16px;border-radius:12px;background:#ea580c;color:#fff;font-weight:800;font-size:15px;border:0'>🔄 "+nm2+"にしますか？</button> <button id='gdHitNo' style='margin-top:8px;height:42px;padding:0 12px;border-radius:12px;background:#f1f5f9;color:#475569;font-weight:700;font-size:13px;border:0'>このまま</button>";
   const g=$("#gdHitGo");if(g)g.onclick=()=>{if(!GUIDE||gdBusy)return;GUIDE.rev[GUIDE.i]=!GUIDE.rev[GUIDE.i];showGuideStep()};
   const n2=$("#gdHitNo");if(n2)n2.onclick=()=>{hb.style.display="none"}}}
 $("#gdMini").innerHTML=`<span>${nm(i)} 曲げ寸法 ${fmt(rows[i].l)}${LEV?"":`<br><small style="color:${rv?"#c2410c":"#b91c1c"};font-size:.85em">${rv?"前に出した寸法":"バックした寸法"} ${fmt(rv?rows[i].l+fwd:rows[i].l-back)}</small>`}</span>${LM?`<span class="${rv?"fw":"bk"}">${rv?MK.b:MK.f}に印</span>`:LEV?`<span class="${rv&&!C45?"fw":"bk"}">${mk}に印</span>`:`<span class="${rv?"fw":"bk"}">${rv?"前に出す":"バック"} ${fmt(rv?fwd:back)}</span>`}<span>${rows[i].a}°${rows[i].a>=180?"返し":""}</span>${hitNow?'<span class="warn">⚠️床</span>':""}<button class="more" id="gdMore">詳細 ▲</button>`;
 $("#gdMore").onclick=()=>setGdMini(false);
 $("#gdPrev").disabled=GUIDE.k===0;$("#gdNext").textContent=GUIDE.k>=N-1?"✅ 終わり":"次の曲げ ▶";if(!gdBusy)$("#gdNext").disabled=false;gdSwBtn();
}
function drawGuideFront(){
 const p=GUIDE.geo&&GUIDE.geo.prev,cx=75,cy=78,R=54;
 const pt=(deg,r)=>[cx+r*Math.cos(deg*Math.PI/180),cy-r*Math.sin(deg*Math.PI/180)];
 let h=`<text x="75" y="14" text-anchor="middle" font-size="10.5" font-weight="800" fill="#475569">配管の後ろから見た図</text>`;
 h+=`<path d="M${cx-R} ${cy} A${R} ${R} 0 0 1 ${cx+R} ${cy} A${R} ${R} 0 0 1 ${cx-R} ${cy}" fill="#fff" stroke="#cbd5e1" stroke-width="1.5"/>`;
 for(let a=0;a<360;a+=15){const big=a%45===0,[x1,y1]=pt(a,R-(big?9:5)),[x2,y2]=pt(a,R);h+=`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${big?"#0f172a":"#94a3b8"}" stroke-width="${big?2:1}"/>`}
 [[0,"0"],[45,"45"],[90,"90"],[135,"45"],[180,"0"],[225,"45"],[270,"90"],[315,"45"]].forEach(([a,t])=>{const [x,y]=pt(a,R-17);h+=`<text x="${x}" y="${y+3.5}" text-anchor="middle" font-size="9" font-weight="700" fill="#64748b">${t}</text>`});
 h+=`<line x1="4" y1="${cy}" x2="146" y2="${cy}" stroke="#2b8be8" stroke-width="4"/><text x="${dieR()?4:146}" y="${cy+14}" text-anchor="${dieR()?"start":"end"}" font-size="9.5" font-weight="800" fill="#2b8be8">台の面</text>`;
 const DR=dieR(),dx=DR?150-12:12,ax=DR?122:28,tip=DR?126:24,bk=DR?117:33,lx=DR?106:44;
 h+=`<rect x="${dx-8}" y="${cy-16}" width="16" height="32" rx="4" fill="#b8c0c8" stroke="#64748b"/><text x="${dx}" y="${cy-20}" text-anchor="middle" font-size="9" font-weight="800" fill="#475569">ダイス</text>`;
 h+=`<line x1="${cx}" y1="${cy}" x2="${ax}" y2="${cy}" stroke="#16a34a" stroke-width="3"/><polygon points="${tip},${cy} ${bk},${cy-5} ${bk},${cy+5}" fill="#16a34a"/><text x="${lx}" y="${cy+14}" text-anchor="middle" font-size="9" font-weight="800" fill="#16a34a">曲がる</text>`;
 if(p){const a=Math.atan2(p.y,p.z)*180/Math.PI,[x,y]=pt(a,R-4);
  h+=`<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="#ea580c" stroke-width="6" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="6" fill="#ea580c" stroke="#fff" stroke-width="2"/>`;
  const el=Math.round(Math.atan2(Math.abs(p.y),Math.abs(p.z))*180/Math.PI),[lx,ly]=pt(a,R+0);
  h+=`<text x="${cx}" y="${cy+R+16}" text-anchor="middle" font-size="10" font-weight="800" fill="#ea580c">前の配管 ${el}°</text>`;
 }
 h+=`<circle cx="${cx}" cy="${cy}" r="9" fill="#e08a3c" stroke="#7a3a0e" stroke-width="2"/><circle cx="${cx}" cy="${cy}" r="4" fill="#3b1a06"/>`;
 $("#gdFront").innerHTML=h;
}
/* 曲げ手順の見る向き・速さ（2026-11-13 ユーザー：正面から角度を見たい・玄人はアニメーションがいらない・2秒くらい）
   見る向き GD_VIEW：0 斜め／1 正面（管の手前から）／2 真上（正面を下にして角度が見える）。速さ GD_SPD：0 ふつう／1 はやい（約2秒）／2 とばす */
let GD_VIEW=0,GD_SPD=0;try{GD_VIEW=+localStorage.getItem("pbm_gdview")||0;GD_SPD=+localStorage.getItem("pbm_gdspd")||0}catch(e){}
const GDV=["👀 斜め","👀 正面","👀 真上"],GDS=["▶ ふつう","⏩ はやい","⏭ とばす"];
/* 🔁 切替（2026-12-08 ユーザー）：オンの時は1つの曲げを ① 寸法（真上から）→「角度の確認」② 角度（真横から）→「曲げる」③ 斜めから曲げる動き → 次の曲げの ① …をくり返す（GUIDE.ph・pbm_gdsw） */
let GD_SW=0,GD_TH0=0;try{GD_SW=+localStorage.getItem("pbm_gdsw")||0}catch(e){}
function gdDiag(){const G=GUIDE.geo||{R:50,Tn:0},R=G.R;T.custom=null;T.tg.set(-G.Tn*0.5,-R*0.3,R*0.6*(dieR()?-1:1));T.th=dieR()?-1.95:-1.2;T.ph=0.95;T.dist=R*45;T.dirty=true}
function gdLR(){try{const k=benFor(SIZES[legSize(GUIDE.g)][1]);return !!(k&&BENDERS[k].lr)}catch(e){return false}}   /* 真上はハンドルを手前（下）に向けて見る（2026-12-10 ユーザー：逆向きに映して）＝前寸法は測った側が右（R）・後寸法は左（L） */
function gdSwCam(){const G=GUIDE.geo||{R:50},R=G.R,l=(LR()[GUIDE.i]||{l:0}).l||0,ph=GUIDE.ph||0;T.custom=null;
 if(ph===0){const L=Math.min(l,R*20);T.th=GD_TH0+(gdLR()?Math.PI:0);T.ph=0.06;T.tg.set(-L*0.2,0,R*0.3*(dieR()?-1:1));T.dist=Math.max(R*38,L*2.1)}   /* ① 寸法：真上から・曲げる所と手前の管 */
 else if(ph===1){T.th=-Math.PI/2;T.ph=Math.PI/2;T.tg.set(-Math.min(l,R*10)*0.3,0,0);T.dist=Math.max(R*38,Math.min(l,R*10)*1.3+R*16)}   /* ② 角度：真横（目の高さ）から */
 else gdDiag();   /* ③ 曲げ：斜めから */
 T.dirty=true}
function gdSwBtn(){if(!GUIDE||!GD_SW||gdBusy)return;const ph=GUIDE.ph||0,n=$("#gdNext");if(ph===0)n.textContent="角度の確認 ▶";else if(ph===1)n.textContent="曲げる ▶";$("#gdPrev").disabled=GUIDE.k===0&&ph===0}
function gdSwSet(ph){GUIDE.ph=ph;build3D();gdSwCam();gdSwBtn();toast(["① 寸法を見ます（真上から）","② 角度を見ます（真横から）","③ 曲げます（斜めから）"][ph])}
function gdCam(){if(GUIDE&&GD_SW){gdSwCam();return}if(!GUIDE||!GD_VIEW)return;T.custom=null;T.th=-Math.PI/2+(GD_VIEW!==1&&gdLR()?Math.PI:0);T.ph=GD_VIEW===1?Math.PI/2:0.06;
 if(GD_VIEW===1){const G=GUIDE.geo||{R:50},l=(LR()[GUIDE.i]||{l:0}).l||0;T.tg.set(0,0,0);T.dist=Math.max(G.R*45,l+500)}   /* 正面：曲げる所を真横（目の高さ）から・手前の管の先より外から（2026-11-14 ユーザー：真正面に見たい） */
 T.dirty=true}
function gdCtl(){let e=$("#gdCtl");if(!e){e=document.createElement("div");e.id="gdCtl";e.style.cssText="position:absolute;right:8px;top:150px;z-index:7;display:flex;flex-direction:column;gap:6px";$("#stage").appendChild(e)}
 if(!GUIDE){e.style.display="none";return}e.style.display="flex";
 const bs="min-height:44px;padding:0 10px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fffffff0;color:#0f172a;font-weight:800;font-size:14px;box-shadow:0 2px 6px #0002";
 const gr=$("#gdRev"),gt=gr?gr.textContent:"",rvOk=gt.startsWith("🔄"),rvOn=gr&&gr.classList.contains("on");   /* 🔄 逆向き（反対から差す）も3Dの中に（2026-11-28 ユーザー） */
 e.innerHTML=`<button id="gdSw" style="${bs}${GD_SW?";background:#0b57d0;color:#fff;border-color:#0b57d0":""}">🔁 切替${GD_SW?" ON":""}</button>${GD_SW?"":`<button id="gdVw" style="${bs}">${GDV[GD_VIEW]}</button>`}<button id="gdSp" style="${bs}">${GDS[GD_SPD]}</button><button id="gdBn" style="${bs}">🔧 ベンダー</button>${rvOk?`<button id="gdRv3" style="${bs}${rvOn?";background:#ea580c;color:#fff;border-color:#ea580c":";background:#fff7edf0;color:#9a3412;border-color:#fdba74"}">🔄 ${gt.includes("後寸法")?"後寸法":"逆向き"}${rvOn?" ON":""}</button>`:""}`;
 const r3=e.querySelector("#gdRv3");if(r3)r3.onclick=()=>{$("#gdRev").click();gdCtl()};
 e.querySelector("#gdSw").onclick=()=>{if(gdBusy)return;GD_SW=GD_SW?0:1;try{localStorage.setItem("pbm_gdsw",GD_SW)}catch(x){}GUIDE.ph=0;showGuideStep();if(GD_SW)toast("切替：① 寸法（真上）→ ② 角度（真横）→ ③ 曲げ（斜め）の順に見ます");else toast("切替をやめました")};
 const vw=e.querySelector("#gdVw");if(vw)vw.onclick=()=>{GD_VIEW=(GD_VIEW+1)%3;try{localStorage.setItem("pbm_gdview",GD_VIEW)}catch(x){}if(GD_VIEW)gdCam();else if(!gdBusy){showGuideStep();return}gdCtl();toast(["斜めから見ます","正面（配管の手前）から見ます","真上から見ます（下が正面・曲げの角度が見えます）"][GD_VIEW])};
 e.querySelector("#gdBn").onclick=()=>{if(!gdBusy)openBenSheet()};   /* ベンダーの選択も右に（2026-12-09 ユーザー） */
 e.querySelector("#gdSp").onclick=()=>{GD_SPD=(GD_SPD+1)%3;try{localStorage.setItem("pbm_gdspd",GD_SPD)}catch(x){}gdCtl();toast(["ふつうの速さで曲げを見せます","はやい：曲げの動きを約2秒で見せます","とばす：動きなしで次の曲げへ進みます"][GD_SPD])}}
function gdAng(a){let e=$("#gdAng");if(!e){e=document.createElement("div");e.id="gdAng";e.style.cssText="position:absolute;left:8px;top:150px;z-index:7;background:#0f172ae6;color:#facc15;border-radius:12px;padding:6px 12px;font-weight:900;font-size:22px";$("#stage").appendChild(e)}
 if(a<0||!GUIDE){e.style.display="none";return}e.style.display="";e.textContent=a+"°"}
function setGdMini(m){$("#gdBot").classList.toggle("mini",m);const o=$("#gdOv");if(o)o.classList.toggle("gdexp",!m)}
(function(){const g=$("#gdGrab"),bot=$("#gdBot");let sy=null;
 g.addEventListener("pointerdown",e=>{sy=e.clientY});
 g.addEventListener("pointerup",e=>{if(sy===null)return;const dy=e.clientY-sy;sy=null;if(dy>25)setGdMini(true);else if(dy<-25)setGdMini(false);else setGdMini(!bot.classList.contains("mini"))});
 bot.addEventListener("touchstart",e=>{bot._y=e.touches[0].clientY},{passive:true});
 bot.addEventListener("touchend",e=>{if(bot._y==null)return;const dy=e.changedTouches[0].clientY-bot._y;bot._y=null;if(dy>60)setGdMini(true);else if(dy<-60)setGdMini(false)},{passive:true});
})();
function closeGuide(){
 if(!GUIDE)return;try{gdTip("")}catch(e){}{const hb=$("#gdHit");if(hb)hb.style.display="none"}const c=GUIDE.cam,wf=GUIDE.wasFull;GUIDE=null;gdBusy=false;gdCtl();gdAng(-1);["#gdPrev","#gdNext"].forEach(q=>{const b=$(q);if(b)b.disabled=false});
 $("#gdOv").classList.remove("on");$("#stage").classList.remove("guidemode");
 build3D();T.th=c.th;T.ph=c.ph;T.dist=c.dist;T.tg.copy(c.tg);fitT(true);
 if(!wf)setFull(false);render();
}
$("#gdPrev").onclick=()=>{if(GUIDE&&!gdBusy&&GD_SW&&GUIDE.ph>0){gdSwSet(GUIDE.ph-1);return}if(GUIDE&&!gdBusy&&GUIDE.k>0){GUIDE.prog=0;GUIDE.k--;showGuideStep()}};
/* 次の曲げへ：今の曲げを動画みたいに曲げてから、配管を次の向きに持ち替える */
let gdBusy=false;
/* TA515：曲げる前後の手順（セット→締付け→曲げ→外す）を、重要ポイントの吹き出し付きで動かす */
function gdTip(t){let e=$("#gdTip");if(!e){e=document.createElement("div");e.id="gdTip";e.style.cssText="position:absolute;left:50%;transform:translateX(-50%);top:64px;z-index:7;width:min(92%,420px);background:#0f172aee;color:#fff;border-radius:14px;padding:10px 12px;font-weight:800;font-size:14.5px;line-height:1.45;box-shadow:0 6px 18px #0004";$("#stage").appendChild(e)}
 if(!t){e.style.display="none";return}e.style.display="";e.innerHTML=t}
/* TA515 の手順の吹き出し（2026-11-02 ユーザー：細かい説明は吹き出しで。バック・留め金具・ガイドの先端も） */
const Y_=t=>"<b style='color:#facc15'>"+t+"</b>";
const TA_TIP=(k,o)=>[
 "① 曲げ寸法 "+Y_(fmt(o.l))+" の所に<b>黒い印</b>",
 "② 黒い印から "+Y_(fmt(o.bk)+" バック")+"した所に<b style='color:#fb923c'>オレンジの印</b>",
 "③ オレンジの印を、シューの<b style='color:#f87171'>0（赤いライン）</b>に合わせる",
 "④ "+Y_("留め金具")+"で配管を止める",
 "⑤ "+Y_("ガイドの先端")+"を0に合わせる<br><small style='font-weight:600'>0より少し内側（15〜20mm）に入れると、シワができにくい</small>",
 "⑥ "+Y_("締付け")+"：ゆっくり体重をかけて、ハンドルが回らなくなるまで<br><small style='font-weight:600'>弱いと外側が平らに・内側にしわ。急に締めるとピンが折れる</small>",
 "⑦ "+Y_("曲げ")+"：シューの目盛りで "+o.a+"° まで（戻り分 1〜2°多めに）",
 "⑧ "+Y_("外す")+"：留め金具とガイドをゆるめて外す"][k];
/* ギア式 直管ベンダー TA515M の手順の吹き出し（2026-12-09 ユーザーの動画） */
const G4_TIP=(k,o)=>[
 "① "+Y_("ヘッド")+"を配管のサイズに合わせる<br><small style='font-weight:600'>ヘッドはサイズごと（インチ用・7分〜1-1/2）。引く寸法はヘッドの大きさで決まる</small>",
 "② "+(o.i>0?"前の曲げの芯":"管の端")+"から "+Y_(fmt(o.rv?o.l+o.bk/2:o.l-o.bk))+" に<b>印</b><br><small style='font-weight:600'>"+(o.rv?"逆向き："+fmt(o.l)+" に "+fmt(o.bk/2)+" 足す":"曲げたい寸法 "+fmt(o.l)+" から "+fmt(o.bk)+" 引く（"+o.a+"°の分）")+"</small>",
 "③ 印をヘッドの<b style='color:#f87171'>0</b>に合わせる"+(o.i>0?"<br><small style='font-weight:600'>"+Y_("曲げ出しをそろえる")+"：前の曲げの向きを合わせる。ずれると後で直すのが難しい</small>":""),
 "④ "+Y_("つまみ")+"を締めて、ガイドで配管をはさむ",
 "⑤ "+Y_("ラチェット")+"で回す（17mmのスパナでも）：目盛り "+o.a+"° まで<br><small style='font-weight:600'>"+(o.a<=45?"0〜45°はアームの三角の窓で見る。":"")+(o.a>=90?"90°は気持ち多めに（戻る分）":"戻り分 1〜2°多めに")+"</small>",
 "⑥ "+Y_("角度を確かめる")+"<br><small style='font-weight:600'>少しのズレは直せるが、曲げすぎは戻しにくい</small>",
 "⑦ "+Y_("つまみをゆるめて")+"外す"][k];
/* レバー式ベンダーの手順の吹き出し（2026-12-09 ユーザーの動画：鉛筆で印・0を合わせる・印を L／R（45°は0との真ん中）に） */
const LV_TIP=(k,o)=>[
 "① 仕上げたい寸法 "+Y_(fmt(o.l))+" の所に<b>鉛筆で細く印</b><br><small style='font-weight:600'>"+(o.rv!==!!o.lr?"右":"左")+"から測った（L／R が変わる）</small>",
 "② ハンドルを"+Y_("L字（直角）")+"に開いて、配管をシューの溝に入れ、"+Y_("フック")+"で止める",
 "③ レバーの "+Y_("0")+" を、シューの "+Y_("0")+" に合わせる",
 "④ 印を "+Y_(o.mk)+" に合わせる<br><small style='font-weight:600'>"+(o.a===45?"45°：左から測ったら Lと0の真ん中・右からなら Rと0の真ん中":o.a===90?"90°：左から測ったら L・右からなら R":"90°・45°以外は印が合わない。曲げた後に測って確かめる")+"</small>",
 "⑤ "+Y_("レバーをゆっくり引いて")+"、目盛り "+o.a+"° まで<br><small style='font-weight:600'>"+(o.a>=90?"戻り分 1〜2°多めに":"戻り分を見て少し多めに")+"</small>",
 "⑥ レバーを戻して、"+Y_("フックを外して")+"取り出す"][k];
function animGuideNext(){
 if(!GUIDE||gdBusy)return;gdBusy=true;
 const btns=[$("#gdPrev"),$("#gdNext")];btns.forEach(b=>b.disabled=true);
 const last=GUIDE.k>=GUIDE.steps.length-1;
 if(GD_SPD===2){gdBusy=false;btns.forEach(b=>b.disabled=false);if(last){GUIDE.prog=0;closeGuide()}else{GUIDE.prog=0;GUIDE.k++;showGuideStep()}return}
 const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;
 const Dg0=SIZES[legSize(GUIDE.g)][1],TA=benFor(Dg0)==="ta515",G4=benFor(Dg0)==="g4d",LVb=(()=>{const k=benFor(Dg0);return !!(k&&BENDERS[k].lev&&!BENDERS[k].rat)})(),F=GD_SPD===1?0.55:1,setTimeout=(f,ms)=>window.setTimeout(f,ms*F);
 /* 1つの動き：ms かけて f(k) を呼ぶ */
 const run=(ms,f,next)=>{ms*=F;const t0=performance.now(),st2=()=>{if(!GUIDE){gdBusy=false;gdTip("");return}const k=Math.min(1,(performance.now()-t0)/ms);f(ease(k));build3D();T.dirty=true;if(k<1)requestAnimationFrame(st2);else setTimeout(next,350)};requestAnimationFrame(st2)};
 const bend=()=>run(TA||G4||LVb?1800:1400,k=>{GUIDE.prog=Math.max(0.001,k);gdAng(Math.round(ri.a*k))},after);
 function after(){if(!GUIDE){gdBusy=false;return}
  const fin=()=>{gdTip("");GUIDE.cl=0;GUIDE.tw=0;GUIDE.sl=0;GUIDE.hk=1;GUIDE.mk2=1;GUIDE.g4c=0;GUIDE.g4k=0;GUIDE.lv0=0;afterBend()};
  if(LVb&&F===1){gdTip(LV_TIP(5,to));run(900,k=>{GUIDE.prog=1-0.04*k},()=>setTimeout(fin,800));return}
  if(G4&&F===1){gdTip(G4_TIP(5,to));wait(1900,()=>{gdTip(G4_TIP(6,to));run(1000,k=>{GUIDE.g4c=k;GUIDE.g4k=1-k},()=>setTimeout(fin,600))});return}
  if(TA&&F===1){gdTip(TA_TIP(7,to));run(1000,k=>{GUIDE.cl=k;if(!trv)GUIDE.hk=1-k;GUIDE.prog=1-0.03*k},()=>setTimeout(fin,700))}else fin()}
 const ri=LR()[GUIDE.i]||{l:0,a:90},trv=!!(GUIDE.rev&&GUIDE.rev[GUIDE.i]),to={l:ri.l,a:ri.a,bk:bR(Dg0)*ri.a/90,i:GUIDE.i,rv:trv,lr:!!(benFor(Dg0)&&BENDERS[benFor(Dg0)].lr),mk:(()=>{const k=benFor(Dg0),M=(k&&BENDERS[k].mk)||{f:"Lマーク",b:"Rマーク"};return (trv?M.b:M.f)+(ri.a===45?"と0の真ん中":"")})()},wait=(ms,next)=>run(ms,()=>{},next);
 /* ⑤ガイド → ⑥締付け → ⑦曲げ */
 const setG=()=>{gdTip(TA_TIP(4,to));run(1300,k=>{GUIDE.cl=1-k},()=>{gdTip(TA_TIP(5,to));run(1300,k=>{GUIDE.tw=k},()=>{gdTip(TA_TIP(6,to));bend()})})};
 if(TA&&F<1){GUIDE.cl=0;GUIDE.tw=1;GUIDE.hk=1;GUIDE.mk2=1;GUIDE.sl=0;bend()}   /* はやい：準備の説明はとばして曲げだけ */
 else if(TA&&!trv){GUIDE.cl=1;GUIDE.tw=0;GUIDE.hk=0;GUIDE.mk2=0;const sl0=-(to.bk+bR(Dg0)*0.9);GUIDE.sl=sl0;   /* ①黒い印 → ②バックしたオレンジの印 → ③0に合わせる → ④留め金具 */
  gdTip(TA_TIP(0,to));wait(1700,()=>{GUIDE.mk2=1;gdTip(TA_TIP(1,to));wait(1900,()=>{gdTip(TA_TIP(2,to));run(1600,k=>{GUIDE.sl=sl0*(1-k)},()=>{gdTip(TA_TIP(3,to));run(1000,k=>{GUIDE.hk=k},setG)})})})}
 else if(TA){GUIDE.cl=1;GUIDE.tw=0;setG()}
 else if(LVb&&F===1){GUIDE.lv0=1;   /* レバー式：①鉛筆で印 → ②フック → ③0を合わせる → ④印を L／R に → ⑤曲げ（後で ⑥外す） */
  gdTip(LV_TIP(0,to));wait(2000,()=>{gdTip(LV_TIP(1,to));wait(1700,()=>{gdTip(LV_TIP(2,to));run(1300,k=>{GUIDE.lv0=1-k},()=>{gdTip(LV_TIP(3,to));wait(2400,()=>{gdTip(LV_TIP(4,to));bend()})})})})}
 else if(G4&&F===1){GUIDE.g4c=1;GUIDE.g4k=0;   /* ギア式 TA515M：①ヘッド → ②印 → ③0に合わせる → ④つまみ → ⑤ラチェットで曲げ（曲げた後 ⑥確かめる → ⑦外す） */
  gdTip(G4_TIP(0,to));wait(1900,()=>{gdTip(G4_TIP(1,to));wait(2300,()=>{gdTip(G4_TIP(2,to));wait(GUIDE.i>0?2300:1700,()=>{gdTip(G4_TIP(3,to));run(1300,k=>{GUIDE.g4c=1-k;GUIDE.g4k=k},()=>{gdTip(G4_TIP(4,to));bend()})})})})}
 else bend();
 function afterBend(){
  if(last){setTimeout(()=>{gdBusy=false;GUIDE.prog=0;closeGuide()},700);return}
  GUIDE.prog=1;build3D();
  // 持ち替え：配管だけ次の曲げの向きへ回す（ベンダーは動かさない）
  const q0=T.grp.quaternion.clone(),p0=T.grp.position.clone();
  GUIDE.prog=0;GUIDE.k++;showGuideStep();
  const q1=T.grp.quaternion.clone(),p1=T.grp.position.clone(),t0=performance.now();
  T.grp.quaternion.copy(q0);T.grp.position.copy(p0);
  const turn=()=>{if(!GUIDE){gdBusy=false;return}const k2=Math.min(1,(performance.now()-t0)/(900*F)),q=ease(k2);
   T.grp.quaternion.copy(q0).slerp(q1,q);T.grp.position.copy(p0).lerp(p1,q);T.dirty=true;
   if(k2<1)requestAnimationFrame(turn);else{gdBusy=false;$("#gdPrev").disabled=GUIDE.k===0;$("#gdNext").disabled=false;gdSwBtn()}};
  setTimeout(()=>requestAnimationFrame(turn),250);
 }
}
$("#gdNext").onclick=()=>{if(GUIDE&&!gdBusy&&GD_SW){if((GUIDE.ph||0)<1){gdSwSet(1);return}GUIDE.ph=2;gdSwCam()}animGuideNext()};
$("#gdEnd").onclick=closeGuide;{const x=$("#gdX");if(x)x.onclick=closeGuide;const bx=$("#gdBX");if(bx){bx.addEventListener("touchend",e=>e.stopPropagation());bx.onclick=e=>{e.stopPropagation();setGdMini(true)}}}   // 右上の✕：手順をやめる／くわしい説明を閉じる
$("#gdRev").onclick=()=>{if(!GUIDE||gdBusy)return;GUIDE.rev[GUIDE.i]=!GUIDE.rev[GUIDE.i];showGuideStep()};
$("#gdH").onfocus=e=>e.target.select();
$("#gdH").onchange=()=>{const v=uParse($("#gdH").value);if(v>0){GUIDE_H=Math.min(3000,v);try{localStorage.setItem("pbm_bh",String(GUIDE_H))}catch(e){}if(GUIDE)showGuideStep()}};
function benChanged(){try{localStorage.setItem("pbm_bender",BENDER);localStorage.setItem("pbm_bown",JSON.stringify(BOWN));localStorage.setItem("pbm_myR",JSON.stringify(MYR))}catch(e){}try{upd()}catch(e){}if(T){try{build3D();T.dirty=true}catch(e){}}if(GUIDE)showGuideStep()}
function renderBenSheet(){
 $("#benTtl").innerHTML=`<img alt="" src="${icoSrc("bender")}" style="width:26px;height:26px;vertical-align:-7px;margin-right:6px">使うベンダー`;
 /* 今の配管サイズ（曲げ手順の配管）。「この配管サイズで使える」と「持っている」は別：
    使える＝ベンダーの対応サイズ（S）に今のサイズがある（S の無い機種は対応扱いにしない。マイベンダーは自分でRを入れるので全サイズ）。
    非対応の物はメインに選べない（グレー）。「持っている」はサイズに関係なく、いつでも付け外しでき、自動で外さない */
 const D0=GUIDE?SIZES[legSize(GUIDE.g)][1]:cur().D,UK=benFor(D0);
 const L=$("#benList");L.innerHTML=`<div style="font-size:13px;color:#475569;margin:0 0 8px">今の配管：<b>${szName(D0)}</b>　→ この配管で使うベンダー：<b>${UK?BENDERS[UK].n:"なし（標準の外径×4で計算）"}</b><br>名前をタップ＝<b>メイン</b>（いちばん先に使う）。この配管サイズに<b>非対応</b>の物はグレーで選べません。右の「持っている」はサイズに関係なく付け外しできます（外すと、そのベンダーは他の配管サイズでも使いません）。</div>`;
 Object.keys(BENDERS).forEach(k=>{const b=BENDERS[k],own=BOWN.includes(k),fit=benFits(k,D0),row=document.createElement("div");row.style.cssText="display:flex;gap:6px;margin-bottom:6px;align-items:stretch";
  const e=document.createElement("button");e.className="ubtn";e.disabled=!fit;
  e.style.cssText="flex:1;height:auto;min-height:54px;margin:0;flex-direction:column;align-items:flex-start;justify-content:center;padding:4px 12px;font-size:14.5px;text-align:left"+(!fit?";opacity:.45;background:#e2e8f0;color:#64748b":BENDER===k?";background:#2563eb;color:#fff;border-color:#2563eb":own?"":";opacity:.6");
  e.innerHTML=(BENDER===k?(fit?"⭐ メイン：":"⭐ メイン（この配管では使わない）："):"")+(UK===k&&BENDER!==k?"🔧 この配管で使う：":"")+b.n+'<small style="font-weight:600;opacity:.8">'+b.sub+'</small>'+(fit?"":'<small style="font-weight:800;color:#b91c1c">🚫 この配管サイズには非対応</small>');
  e.onclick=()=>{if(!benFits(k,D0))return;BENDER=k;if(!BOWN.includes(k))BOWN.push(k);benChanged();renderBenSheet()};
  const o=document.createElement("button");o.className="ubtn";o.style.cssText="width:74px;height:auto;margin:0;font-size:12.5px;padding:0 4px;flex-direction:column;justify-content:center"+(own?";background:#dcfce7;border-color:#16a34a;color:#166534":"");
  o.innerHTML=(own?"✅":"⬜")+"<small>持っている</small>";o.onclick=()=>{BOWN=BOWN.includes(k)?BOWN.filter(x=>x!==k):BOWN.concat([k]);benChanged();renderBenSheet()};
  row.appendChild(e);row.appendChild(o);L.appendChild(row)});
 const T2=$("#benTbl");let h='<div class="ctitle" style="margin-top:10px">サイズごとに使うベンダー</div><table style="width:100%;border-collapse:collapse;font-size:14px">';
 h+='<tr style="color:#64748b;font-size:12px"><td>サイズ</td><td>ベンダー</td><td>R</td><td style="text-align:right">印の合わせ方</td></tr>';
 SIZES.forEach(([n,D])=>{const k=benFor(D);
  if(!k){h+=`<tr style="border-top:1px solid #e2e8f0;color:#94a3b8"><td style="padding:7px 0">${n}</td><td colspan="3" style="font-size:12px">使えるベンダーなし（持っている物を増やしてください）</td></tr>`;return}
  const b=BENDERS[k],r=bR(D),my=k==="my";
  h+=`<tr style="border-top:1px solid #e2e8f0"><td style="padding:7px 0">${n}</td><td style="font-size:12px;font-weight:700">${b.n}</td><td>${my?`<input data-d="${D}" inputmode="decimal" value="${MYR[String(D)]||""}" placeholder="${fmt(4*D)}" style="width:70px;height:34px;border:1.5px solid #cbd5e1;border-radius:9px;padding:0 8px;font-size:15px">`:fmt(r)+(b.R[String(D)]?"":'<small style="color:#94a3b8">（4D）</small>')}</td><td style="text-align:right;font-size:12.5px;font-weight:800">${b.lev?(b.mk?"右／左ライン":"L／Rマーク"):"バック "+fmt(r)}</td></tr>`});
 T2.innerHTML=h+'</table>';
 T2.querySelectorAll("input").forEach(i=>{i.onfocus=()=>i.select();i.onchange=()=>{const v=parseFloat(i.value);if(v>0)MYR[i.dataset.d]=Math.min(2000,v);else delete MYR[i.dataset.d];benChanged();renderBenSheet()}});
}
function openBenSheet(){renderBenSheet();$("#benOv").classList.add("on")}
$("#gdBen").onclick=openBenSheet;
$("#closeBen").onclick=()=>$("#benOv").classList.remove("on");
$("#benOv").addEventListener("click",e=>{if(e.target.id==="benOv")$("#benOv").classList.remove("on")});
$("#gdDie").onclick=()=>{const Dk=GUIDE?benFor(SIZES[legSize(GUIDE.g)][1]):null;if(Dk&&BENDERS[Dk].rat){RB_REV=!RB_REV;try{localStorage.setItem("pbm_rbrev",RB_REV?"1":"0")}catch(e){}showGuideStep();return}DIE_R=!DIE_R;try{localStorage.setItem("pbm_die",DIE_R?"R":"L")}catch(e){}showGuideStep()};
/* 3Dの配管を2回タップ → 吹き出しメニュー */
function pickLeg(cx,cy){
 if(!T||!T.segs||!T.segs.length||!T.w)return null;
 const cv=$("#cv"),r=cv.getBoundingClientRect(),px=cx-r.left,py=cy-r.top;
 T.cam.updateMatrixWorld();
 const sc=p=>{const v=p.clone().project(T.cam);return v.z>1?null:[(v.x*.5+.5)*T.w,(-v.y*.5+.5)*T.h]};
 let best=null,bd=1e9;
 T.segs.forEach(sg=>{
  const a=sc(sg.a),b=sc(sg.b);if(!a||!b)return;
  const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy;
  let t=L2<1e-6?0:((px-a[0])*dx+(py-a[1])*dy)/L2;t=Math.max(0,Math.min(1,t));
  const d=Math.hypot(px-(a[0]+dx*t),py-(a[1]+dy*t));
  if(d<bd){bd=d;best=sg}
 });
 return bd<=26?best:null;
}
const closePMenu=()=>$("#pmenu").classList.remove("on");
function placeMenu(html,cx,cy,act){
 const m=$("#pmenu"),stg=$("#stage").getBoundingClientRect();
 m.innerHTML=html+'<div class="tail"></div>';m.classList.add("on");m.style.maxHeight=Math.max(160,stg.height-16)+"px";m.style.overflowY="auto";m.scrollTop=0;
 const W=stg.width,H=stg.height,mw=218,mh=m.offsetHeight||190,x=cx-stg.left,y=cy-stg.top,big=mh>H-60;
 const left=Math.max(8,Math.min(W-mw-8,x-mw/2));
 const up=!big&&y>mh+30,top=big?8:up?y-mh-14:Math.min(H-mh-8,y+14);
 m.style.left=left+"px";m.style.top=Math.max(8,top)+"px";
 const tl=m.querySelector(".tail");tl.style.left=Math.max(14,Math.min(mw-30,x-left-8))+"px";
 tl.style.display=big?"none":"";
 if(big){const mo=document.createElement("div");mo.className="pmore";mo.textContent="▼ 下にもあります";m.appendChild(mo);m.onscroll=()=>{mo.style.opacity=m.scrollTop+m.clientHeight>=m.scrollHeight-8?0:1}}else m.onscroll=null;if(up)tl.style.bottom="-7px";else tl.style.top="-7px";
 m.onclick=e=>{if(e.target.closest(".pt")&&!e.target.closest(".pt2")){closePMenu();openTable();return}const b=e.target.closest("button");if(!b)return;closePMenu();act(b.dataset.a)};
}
const ALLROW='<button class="pm" data-a="tbl">📋 長さと配管サイズの表</button><div class="pr"><button class="pm" data-a="all">👁 配管 全表示</button><button class="pm" data-a="none">🙈 全非表示</button></div>';
/* 💧 区間ごとの液管（2026-12-07 ユーザー：液管の上と横を区間ごとに変えたい）：配管を2回タップしたメニューで、その行の lq＝上／横（右）／横（左）、無い時は全体（st.lq） */
const LQN={up:"上",r:"横（右）",l:"横（左）"};
function lqRow(g,ri){if(!lqOn()||ri<0)return"";const RR=g==="m"?st.rows:(legObj(g)||{}).rows,r=RR&&RR[ri];if(!r)return"";const c=LQK.includes(r.lq)?r.lq:"",B=(v,t)=>`<button class="pm" data-a="lq_${v}" style="flex:1 1 0;min-width:0;padding:0 4px;${c===v?"background:#dbeafe;border-color:#2563eb;font-weight:900":""}">${t}</button>`;
 return `<div class="pt pt2" style="margin-top:8px;font-size:13px">💧 ${nm(ri)} の液管</div><div class="pr">${B("","全体と同じ")}${B("up","上")}</div><div class="pr">${B("r","横（右）")}${B("l","横（左）")}</div>`}
function openPMenu(sg,cx,cy){
 const g=sg.g,col=legColor(g);
 leg=g;if(sg.row>=0)sel=sg.row;render();
 placeMenu(`<div class="pt"><i style="background:${col}"></i>${legName(g)}　${SIZES[legSize(g)][0]}</div>
  <button class="pm" data-a="solo">👁 この配管だけ表示</button>
  <button class="pm red" data-a="hide">🙈 この配管を非表示</button>
  <button class="pm" data-a="ght">📏 この配管の高さを指定</button>`+lqRow(g,sg.row)+ALLROW,cx,cy,a=>{
  if(a==="tbl"){openTable();return}
  if(a.startsWith("lq_")){const RR=g==="m"?st.rows:(legObj(g)||{}).rows,r=RR&&RR[sg.row];if(r){const v=a.slice(3);if(v)r.lq=v;else delete r.lq;save();if(T){build3D();T.dirty=true}toast("💧 "+nm(sg.row)+" の液管："+(v?LQN[v]:"全体と同じ（"+LQN[st.lq]+"）"))}return}
  if(a==="ght"){const G=st.gnd;G.on=true;G.mode="pipe";G.g=g;G.r=Math.max(0,sg.row);gndChanged();openGndSheet();setTimeout(()=>{const i=$("#gndBody input");if(i)i.focus()},250);return}
  if(a==="solo"){HID.clear();legIds().forEach(x=>{if(x!==g)HID.add(x)});renderLegBar();if(T){build3D();T.dirty=true}toast(legName(g)+" だけ表示しています")}
  else if(a==="hide")toggleHide(g);
  else setAllHid(a==="none");
 });
}
function openEmptyMenu(cx,cy){
 const on=st.units.on;
 placeMenu(`<div class="pt">⚙️ 表示の設定</div>
  <button class="pm${on?" red":""}" data-a="unit">${on?"🙈 機器の模型を隠す":"👁 機器の模型を表示"}</button>
  <div class="pr"><button class="pm${st.gnd.on?" red":""}" data-a="gnd">${st.gnd.on?"🙈 地面を隠す":"👁 地面を表示"}</button><button class="pm" data-a="gset">📐 地面の高さ</button></div>
  <div class="pr"><button class="pm${st.gnd.c?" red":""}" data-a="ceil">${st.gnd.c?"🙈 天井を隠す":NI("ceilh")+"天井を表示"}</button><button class="pm" data-a="cset">${NI("ceilh")}天井の高さ</button></div>
${APP==="zumen"?`  <div class="pt pt2" style="margin-top:10px;font-size:13px">🧱 ここに置く（建物・障害物）</div>
  <div class="pr"><button class="pm" data-a="b_col">🏛 柱</button><button class="pm" data-a="b_wall">🧱 壁</button></div>
  <div class="pr"><button class="pm" data-a="b_beam">🟫 梁</button><button class="pm" data-a="b_box">📦 障害物</button></div>
  <button class="pm" data-a="b_ind">❄️ 室内機（複数置けます）</button>
  <button class="pm" data-a="scan">${typeof SCAN!=="undefined"&&SCAN&&SCAN.obj?"📡 部屋のスキャン（位置合わせ・表示）":"📡 部屋のスキャンを読み込む"}</button>${st.bld&&st.bld.length?`<button class="pm${BH()?"":" red"}" data-a="bhide">${BH()?"👁 建物・障害物を表示":"🙈 建物・障害物を隠す"}（${st.bld.length}）</button>`:""}
  <button class="pm" data-a="route">🧭 ルートおまかせ（始点と終点から）</button>
  <button class="pm" data-a="plan"><img alt="" src="${NICO.plan}" style="width:1.45em;height:1.45em;vertical-align:-0.4em;margin-right:4px">図面を読み込む・なぞる</button>${typeof PLAN!=="undefined"&&PLAN&&(PLAN.map||(PLAN.img&&PLAN.mmpp&&PLAN.org))?`<button class="pm${PLAN.show?" red":""}" data-a="plan3d">${PLAN.show?"🙈 図面と壁を3Dで隠す":"👁 図面と壁を3Dで表示"}</button>${PLAN.show?`<button class="pm" data-a="planop">🌫 図面の濃さ：${Math.round((PLAN.planOp!=null?PLAN.planOp:.4)*100)}%（変える）</button>`:""}`:""}
`:`${st.bld&&st.bld.length?`<button class="pm${BH()?"":" red"}" data-a="bhide">${BH()?"👁 建物・障害物を表示":"🙈 建物・障害物を隠す"}（${st.bld.length}）</button>`:""}`}  <button class="pm" data-a="ben"><img alt="" src="${icoSrc("bender")}" style="width:1.45em;height:1.45em;vertical-align:-0.4em;margin-right:4px">ベンダー：${(()=>{const D0=SIZES[st.s]?SIZES[st.s][1]:0,k=benFor(D0);return k?BENDERS[k].n:"⚠️ "+szName(D0)+"に使える物なし"})()}</button>
  <button class="pm${LABC.neko!==false?" red":""}" data-a="neko">${LABC.neko!==false?"🙈 ネコの高さを隠す":NI("neko")+"ネコ（吊り金具）の高さを表示"}</button>`+ALLROW,cx,cy,a=>{
  if(a==="tbl"){openTable();return}
  if(a==="unit"){st.units.on=!on;save();unitRefresh();toast(st.units.on?"機器の模型を表示しました":"機器の模型を隠しました")}
  else if(a==="gnd"){st.gnd.on=!st.gnd.on;save();unitRefresh();toast(st.gnd.on?"地面を表示しました":"地面を隠しました")}
  else if(a==="gset")openGndSheet();
  else if(a==="ceil"){st.gnd.c=!st.gnd.c;save();unitRefresh();toast(st.gnd.c?"天井を表示しました":"天井を隠しました")}
  else if(a==="cset"){st.gnd.c=true;gndChanged();openGndSheet();setTimeout(()=>{const i=$("#ceilH");if(i){i.scrollIntoView({block:"center"});i.focus()}},250)}
  else if(a==="ben")openBenSheet();
  else if(a==="plan")openDraw();
  else if(a==="route")openRoute();
  else if(a.startsWith("b_"))bldAddAt(a.slice(2),cx,cy);
  else if(a==="scan")openScan();
  else if(a==="bhide"){if(APP==="bend")st.bldHideB=!BH();else st.bldHide=!st.bldHide;save();unitRefresh()}
  else if(a==="plan3d"){PLAN.show=!PLAN.show;unitRefresh()}
  else if(a==="planop"){const L=[.2,.4,.6,.8];const cur=PLAN.planOp!=null?PLAN.planOp:.4;PLAN.planOp=L[(L.findIndex(v=>Math.abs(v-cur)<.05)+1)%L.length];try{save()}catch(e){}if(T){build3D();T.dirty=true}unitRefresh()}
  else if(a==="neko"){LABC.neko=LABC.neko===false;applyLabels();toast(LABC.neko?"ネコの高さを表示しました":"ネコの高さを隠しました")}
  else setAllHid(a==="none");
 });
}
(function(){
 const cv=$("#cv");let d0=null,last=null,n=0;
 cv.addEventListener("pointerdown",e=>{n++;d0=n===1?{x:e.clientX,y:e.clientY,t:Date.now()}:null;closePMenu()});
 const up=e=>{
  const was=n;n=Math.max(0,n-1);
  if(was!==1||!d0)return;
  const mv=Math.hypot(e.clientX-d0.x,e.clientY-d0.y),dt=Date.now()-d0.t;d0=null;
  if(mv>10||dt>350){last=null;return}
  if(DV)return;   // 曲げ入力中（かんたん表示の確認で回している時など）はタップで何も選ばない
  const now=Date.now();
  if(last&&now-last.t<380&&Math.hypot(e.clientX-last.x,e.clientY-last.y)<36){
   last=null;if(GUIDE)return;const sg=pickLeg(e.clientX,e.clientY);if(sg)openPMenu(sg,e.clientX,e.clientY);else{const bi=APP==="zumen"?pickBld(e.clientX,e.clientY):-1;if(bi>=0)openBld(bi);else if(APP!=="bend")openEmptyMenu(e.clientX,e.clientY)}   /* 曲げ共有は何も無い所を2回タップしても表示の設定を出さない（2026-11-28 ユーザー：配管だけなのでいらない・2回タップは別の機能にする予定） */
  }else{last={x:e.clientX,y:e.clientY,t:now};if(GUIDE)return;const sg=pickLeg(e.clientX,e.clientY),dp=typeof drPick==="function"?drPick(e.clientX,e.clientY):null;if(dp&&(!sg||dp.d<10))drSelect(dp.i);else if(sg){if(typeof drSelect==="function")drSelect(-1,true);selectFromTap(sg)}}
 };
 cv.addEventListener("pointerup",up);
 cv.addEventListener("pointercancel",()=>{n=0;d0=null});
})();
/* 左上の文字（寸法の合計・支持の数）：左へスワイプでしまう／▶で出す */
(function(){
 const st0=$("#stage"),tab=$("#infoTab");
 const set=h=>{st0.classList.toggle("infohide",h);try{localStorage.setItem("pbm_info",h?"1":"0")}catch(e){}};window.infoHide=set;   // 切った配管の段（kiru.js の #cutBar）も左へスワイプでしまう（2026-11-17 ユーザー：見にくい）
 let sx=null,sy=0,sw=0;
 const down=e=>{sx=e.clientX;sy=e.clientY};
 const up=(e,dir)=>{if(sx===null)return false;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;
  if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)*1.2&&(dir<0?dx<0:dx>0)){set(dir<0);sw=Date.now();return true}return false};
 [$("#chip"),$("#supPill")].forEach(el=>{
  el.addEventListener("pointerdown",down);
  el.addEventListener("pointerup",e=>{up(e,-1)});
  el.addEventListener("pointercancel",()=>{sx=null});
  el.addEventListener("click",e=>{if(Date.now()-sw<400){e.stopImmediatePropagation();e.preventDefault()}},true);
 });
 tab.addEventListener("pointerdown",down);
 tab.addEventListener("pointerup",e=>{if(!up(e,1))set(false)});
 try{if(localStorage.getItem("pbm_info")==="1")set(true)}catch(e){}
})();
/* ボタン列：右へスワイプでしまう／◀を左へスワイプ(タップ)で出す */
(function(){
 const tl=$("#tools"),tab=$("#toolsTab");
 const setHide=h=>{tl.classList.toggle("hide",h);tab.classList.toggle("on",h);try{localStorage.setItem("pbm_tools",h?"1":"0")}catch(e){}};
 let sx=null,sy=0,sw=0;
 const down=e=>{sx=e.clientX;sy=e.clientY};
 const up=(e,hide)=>{if(sx===null)return;const dx=e.clientX-sx,dy=e.clientY-sy;sx=null;
  if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)*1.2){setHide(dx>0?true:false);sw=Date.now();return true}};
 tl.addEventListener("click",e=>{if(Date.now()-sw<400){e.stopPropagation();e.preventDefault()}},true);
 tl.addEventListener("pointerdown",down);
 tl.addEventListener("pointerup",e=>{up(e)});
 tl.addEventListener("pointercancel",()=>{sx=null});
 tab.addEventListener("pointerdown",down);
 tab.addEventListener("pointerup",e=>{if(!up(e))setHide(false)});
 try{if(localStorage.getItem("pbm_tools")==="1")setHide(true)}catch(e){}
})();
/* 使い方（チュートリアル） */
const TICO2={"calc": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cmVjdCB4PSIyNyIgeT0iMTgiIHdpZHRoPSI0NiIgaGVpZ2h0PSI2NCIgcng9IjgiIGZpbGw9IiNmOGZhZmMiIHN0cm9rZT0iIzQ3NTU2OSIgc3Ryb2tlLXdpZHRoPSIyLjUiLz48cmVjdCB4PSIzMyIgeT0iMjQiIHdpZHRoPSIzNCIgaGVpZ2h0PSIxNCIgcng9IjMiIGZpbGw9IiMxZTNhNWYiLz48dGV4dCB4PSI2NCIgeT0iMzUiIGZvbnQtZmFtaWx5PSJIZWx2ZXRpY2EsQXJpYWwiIGZvbnQtd2VpZ2h0PSI4MDAiIGZvbnQtc2l6ZT0iMTAiIGZpbGw9IiM3ZGQzZmMiIHRleHQtYW5jaG9yPSJlbmQiPjRSPC90ZXh0PjxyZWN0IHg9IjMzIiB5PSI0MyIgd2lkdGg9IjkiIGhlaWdodD0iOCIgcng9IjIiIGZpbGw9IiM5NGEzYjgiLz48cmVjdCB4PSI0NSIgeT0iNDMiIHdpZHRoPSI5IiBoZWlnaHQ9IjgiIHJ4PSIyIiBmaWxsPSIjOTRhM2I4Ii8+PHJlY3QgeD0iNTciIHk9IjQzIiB3aWR0aD0iOSIgaGVpZ2h0PSI4IiByeD0iMiIgZmlsbD0iIzk0YTNiOCIvPjxyZWN0IHg9IjMzIiB5PSI1NCIgd2lkdGg9IjkiIGhlaWdodD0iOCIgcng9IjIiIGZpbGw9IiM5NGEzYjgiLz48cmVjdCB4PSI0NSIgeT0iNTQiIHdpZHRoPSI5IiBoZWlnaHQ9IjgiIHJ4PSIyIiBmaWxsPSIjOTRhM2I4Ii8+PHJlY3QgeD0iNTciIHk9IjU0IiB3aWR0aD0iOSIgaGVpZ2h0PSI4IiByeD0iMiIgZmlsbD0iIzk0YTNiOCIvPjxyZWN0IHg9IjMzIiB5PSI2NSIgd2lkdGg9IjkiIGhlaWdodD0iOCIgcng9IjIiIGZpbGw9IiM5NGEzYjgiLz48cmVjdCB4PSI0NSIgeT0iNjUiIHdpZHRoPSI5IiBoZWlnaHQ9IjgiIHJ4PSIyIiBmaWxsPSIjOTRhM2I4Ii8+PHJlY3QgeD0iNTciIHk9IjY1IiB3aWR0aD0iOSIgaGVpZ2h0PSI4IiByeD0iMiIgZmlsbD0iI2Y5NzMxNiIvPjwvc3ZnPg==", "memo": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cmVjdCB4PSIyNiIgeT0iMjIiIHdpZHRoPSI0OCIgaGVpZ2h0PSI2MCIgcng9IjYiIGZpbGw9IiNkNmE1NjUiIHN0cm9rZT0iIzdhNGExYSIgc3Ryb2tlLXdpZHRoPSIyIi8+PHJlY3QgeD0iMzEiIHk9IjI4IiB3aWR0aD0iMzgiIGhlaWdodD0iNTAiIHJ4PSIzIiBmaWxsPSIjZmZmIi8+PHJlY3QgeD0iNDAiIHk9IjE2IiB3aWR0aD0iMjAiIGhlaWdodD0iMTIiIHJ4PSIzIiBmaWxsPSIjOTRhM2I4IiBzdHJva2U9IiM0NzU1NjkiIHN0cm9rZS13aWR0aD0iMiIvPjxnIHN0cm9rZT0iIzI1NjNlYiIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiPjxwYXRoIGQ9Ik0zNSA0MCBsMyAzIGw1IC02Ii8+PHBhdGggZD0iTTM1IDUzIGwzIDMgbDUgLTYiLz48L2c+PGcgc3Ryb2tlPSIjOTRhM2I4IiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI+PGxpbmUgeDE9IjQ3IiB5MT0iNDAiIHgyPSI2NCIgeTI9IjQwIi8+PGxpbmUgeDE9IjQ3IiB5MT0iNTMiIHgyPSI2NCIgeTI9IjUzIi8+PGxpbmUgeDE9IjM2IiB5MT0iNjYiIHgyPSI2NCIgeTI9IjY2Ii8+PC9nPjwvc3ZnPg==", "help": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48dGV4dCB4PSI1MCIgeT0iNjgiIGZvbnQtZmFtaWx5PSJIZWx2ZXRpY2EsQXJpYWwsc2Fucy1zZXJpZiIgZm9udC13ZWlnaHQ9IjkwMCIgZm9udC1zaXplPSI1NCIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSI+PzwvdGV4dD48L3N2Zz4=", "offset": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cGF0aCBkPSJNMTQgNjYgSDM0IEw1NiAzOCBIODYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzVhMjgwOCIgc3Ryb2tlLXdpZHRoPSIxMSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PHBhdGggZD0iTTE0IDY2IEgzNCBMNTYgMzggSDg2IiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjY3UpIiBzdHJva2Utd2lkdGg9IjgiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjxnIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIyLjUiIGZpbGw9IiNmZmYiPjxsaW5lIHgxPSI3NiIgeTE9IjQ0IiB4Mj0iNzYiIHkyPSI2MiIgc3Ryb2tlLWRhc2hhcnJheT0iMCIvPjxwb2x5Z29uIHBvaW50cz0iNzYsNDIgNzIsNDkgODAsNDkiIHN0cm9rZT0ibm9uZSIvPjxwb2x5Z29uIHBvaW50cz0iNzYsNjQgNzIsNTcgODAsNTciIHN0cm9rZT0ibm9uZSIvPjwvZz48dGV4dCB4PSI4MCIgeT0iNzgiIGZvbnQtZmFtaWx5PSJIZWx2ZXRpY2EsQXJpYWwiIGZvbnQtd2VpZ2h0PSI5MDAiIGZvbnQtc2l6ZT0iMTIiIGZpbGw9IiNmZmYiIHRleHQtYW5jaG9yPSJtaWRkbGUiPuW3rjwvdGV4dD48L3N2Zz4=", "goal": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cmVjdCB4PSIxNCIgeT0iNTIiIHdpZHRoPSI3MiIgaGVpZ2h0PSIxMyIgcng9IjYuNSIgZmlsbD0iIzVhMjgwOCIvPjxyZWN0IHg9IjE1LjUiIHk9IjUzLjUiIHdpZHRoPSI2OSIgaGVpZ2h0PSIxMCIgcng9IjUiIGZpbGw9InVybCgjY3V2KSIvPjxyZWN0IHg9IjE4IiB5PSI1NSIgd2lkdGg9IjYyIiBoZWlnaHQ9IjIuMiIgcng9IjEuMSIgZmlsbD0iI2ZmZjRlMCIgb3BhY2l0eT0iLjgiLz48ZyBzdHJva2U9IiNmZmYiIHN0cm9rZS13aWR0aD0iMi41Ij48bGluZSB4MT0iMTgiIHkxPSIzNCIgeDI9IjE4IiB5Mj0iNDgiLz48bGluZSB4MT0iODIiIHkxPSIzNCIgeDI9IjgyIiB5Mj0iNDgiLz48bGluZSB4MT0iMjIiIHkxPSI0MSIgeDI9Ijc4IiB5Mj0iNDEiLz48L2c+PHBvbHlnb24gcG9pbnRzPSIxOCw0MSAyNiwzNyAyNiw0NSIgZmlsbD0iI2ZmZiIvPjxwb2x5Z29uIHBvaW50cz0iODIsNDEgNzQsMzcgNzQsNDUiIGZpbGw9IiNmZmYiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjI4IiByPSI5IiBmaWxsPSIjZmZmIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSIyOCIgcj0iNS41IiBmaWxsPSIjZGMyNjI2Ii8+PGNpcmNsZSBjeD0iNTAiIGN5PSIyOCIgcj0iMiIgZmlsbD0iI2ZmZiIvPjwvc3ZnPg=="};
const TICO=Object.assign(TICO2,{"bend": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cGF0aCBkPSJNMzIgNzggVjU0IEExOCAxOCAwIDAgMSA1MCAzNiBINzYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzVhMjgwOCIgc3Ryb2tlLXdpZHRoPSIxNSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PHBhdGggZD0iTTMyIDc4IFY1NCBBMTggMTggMCAwIDEgNTAgMzYgSDc2IiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjY3UpIiBzdHJva2Utd2lkdGg9IjEyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48cGF0aCBkPSJNMjguNSA3NiBWNTQgQTIxLjUgMjEuNSAwIDAgMSA1MCAzMi41IEg3NCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmNGUwIiBzdHJva2Utd2lkdGg9IjIuMiIgb3BhY2l0eT0iLjc1IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=", "size": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSIyNyIgZmlsbD0iIzFmMjkzNyIvPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjI3IiBmaWxsPSJub25lIiBzdHJva2U9IiM0NzU1NjkiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0zMyAzOCBBMjEgMjEgMCAwIDEgNjIgMzAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzZiNzI4MCIgc3Ryb2tlLXdpZHRoPSIzIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48Y2lyY2xlIGN4PSI1MCIgY3k9IjUwIiByPSIxNSIgZmlsbD0idXJsKCNjdSkiIHN0cm9rZT0iIzVhMjgwOCIgc3Ryb2tlLXdpZHRoPSIyIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iOSIgZmlsbD0iIzNiMWEwNiIvPjxwYXRoIGQ9Ik00MSA0NSBBMTAgMTAgMCAwIDEgNTAgMzkiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZjRlMCIgc3Ryb2tlLXdpZHRoPSIyIiBvcGFjaXR5PSIuOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+", "bender": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cGF0aCBkPSJNNDUgNTUgTDgwIDgyIiBzdHJva2U9IiMzMzQxNTUiIHN0cm9rZS13aWR0aD0iOSIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTQ1IDU1IEw4MCA4MiIgc3Ryb2tlPSJ1cmwoI2FnKSIgc3Ryb2tlLXdpZHRoPSI2IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48Y2lyY2xlIGN4PSI0NSIgY3k9IjU1IiByPSIyMSIgZmlsbD0idXJsKCNhZykiIHN0cm9rZT0iIzQ3NTU2OSIgc3Ryb2tlLXdpZHRoPSIzIi8+PGNpcmNsZSBjeD0iNDUiIGN5PSI1NSIgcj0iNSIgZmlsbD0iIzQ3NTU2OSIvPjxwYXRoIGQ9Ik0xNCA3NiBINDUgQTIxIDIxIDAgMCAwIDY2IDU1IFYyMiIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjNWEyODA4IiBzdHJva2Utd2lkdGg9IjExIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48cGF0aCBkPSJNMTQgNzYgSDQ1IEEyMSAyMSAwIDAgMCA2NiA1NSBWMjIiIGZpbGw9Im5vbmUiIHN0cm9rZT0idXJsKCNjdSkiIHN0cm9rZS13aWR0aD0iOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PC9zdmc+", "tape": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cmVjdCB4PSI2MCIgeT0iNTYiIHdpZHRoPSIyNyIgaGVpZ2h0PSIxMCIgZmlsbD0iI2ZkZTA0NyIgc3Ryb2tlPSIjYTE2MjA3IiBzdHJva2Utd2lkdGg9IjEuNSIvPjxnIHN0cm9rZT0iI2ExNjIwNyIgc3Ryb2tlLXdpZHRoPSIxLjQiPjxsaW5lIHgxPSI2NiIgeTE9IjU2IiB4Mj0iNjYiIHkyPSI2MSIvPjxsaW5lIHgxPSI3MiIgeTE9IjU2IiB4Mj0iNzIiIHkyPSI2MyIvPjxsaW5lIHgxPSI3OCIgeTE9IjU2IiB4Mj0iNzgiIHkyPSI2MSIvPjxsaW5lIHgxPSI4NCIgeTE9IjU2IiB4Mj0iODQiIHkyPSI2MyIvPjwvZz48cmVjdCB4PSI4NSIgeT0iNTMiIHdpZHRoPSI1IiBoZWlnaHQ9IjE2IiByeD0iMS41IiBmaWxsPSIjNjQ3NDhiIi8+PHJlY3QgeD0iMTgiIHk9IjI4IiB3aWR0aD0iNDYiIGhlaWdodD0iNDYiIHJ4PSIxMiIgZmlsbD0iI2ZhY2MxNSIgc3Ryb2tlPSIjYTE2MjA3IiBzdHJva2Utd2lkdGg9IjIuNSIvPjxjaXJjbGUgY3g9IjQxIiBjeT0iNTEiIHI9IjExIiBmaWxsPSIjMWYyOTM3Ii8+PGNpcmNsZSBjeD0iNDEiIGN5PSI1MSIgcj0iNCIgZmlsbD0iIzljYTNhZiIvPjxyZWN0IHg9IjIyIiB5PSIzMSIgd2lkdGg9IjIyIiBoZWlnaHQ9IjUiIHJ4PSIyLjUiIGZpbGw9IiNmZmYiIG9wYWNpdHk9Ii41Ii8+PC9zdmc+", "tap": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cmVjdCB4PSIxMiIgeT0iNjAiIHdpZHRoPSI3NiIgaGVpZ2h0PSIxMiIgcng9IjYiIGZpbGw9IiM1YTI4MDgiLz48cmVjdCB4PSIxMy41IiB5PSI2MS41IiB3aWR0aD0iNzMiIGhlaWdodD0iOSIgcng9IjQuNSIgZmlsbD0idXJsKCNjdXYpIi8+PHBhdGggZD0iTTMwIDYwIEEyMCAyMCAwIDAgMSA3MCA2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjMiIG9wYWNpdHk9Ii43NSIvPjxwYXRoIGQ9Ik0zOCA2MCBBMTIgMTIgMCAwIDEgNjIgNjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLXdpZHRoPSIzIiBvcGFjaXR5PSIuOSIvPjxyZWN0IHg9IjQ0IiB5PSIyNCIgd2lkdGg9IjEyIiBoZWlnaHQ9IjM2IiByeD0iNiIgZmlsbD0iI2ZmZiIgc3Ryb2tlPSIjNjQ3NDhiIiBzdHJva2Utd2lkdGg9IjIiLz48cmVjdCB4PSIzNiIgeT0iMTIiIHdpZHRoPSIzMCIgaGVpZ2h0PSIyNCIgcng9IjkiIGZpbGw9IiNmZmYiIHN0cm9rZT0iIzY0NzQ4YiIgc3Ryb2tlLXdpZHRoPSIyIi8+PHJlY3QgeD0iNDUiIHk9IjI2IiB3aWR0aD0iMTAiIGhlaWdodD0iMTIiIGZpbGw9IiNmZmYiLz48L3N2Zz4=", "send": "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAxMDAgMTAwIj48ZGVmcz48cmFkaWFsR3JhZGllbnQgaWQ9ImciIGN4PSIuMzUiIGN5PSIuMyIgcj0iLjkiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iIzYzYjhmZiIvPjxzdG9wIG9mZnNldD0iLjYiIHN0b3AtY29sb3I9IiMyMDc4ZjAiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwYjU3ZDAiLz48L3JhZGlhbEdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iciIgeDE9IjAiIHkxPSIwIiB4Mj0iMCIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2Y4ZmFmYyIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzhiOWJiMCIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJjdSIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2ZmZTFiNSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiNlODkwM2YiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiM5YTRhMTIiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0iY3V2IiB4MT0iMCIgeTE9IjAiIHgyPSIwIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjZmZlMWI1Ii8+PHN0b3Agb2Zmc2V0PSIuNSIgc3RvcC1jb2xvcj0iI2U4OTAzZiIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzlhNGExMiIvPjwvbGluZWFyR3JhZGllbnQ+PGxpbmVhckdyYWRpZW50IGlkPSJhZyIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI2YxZjVmOSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzk0YTNiOCIvPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxjaXJjbGUgY3g9IjUwIiBjeT0iNTAiIHI9IjQ5IiBmaWxsPSJ1cmwoI3IpIi8+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNDIiIGZpbGw9InVybCgjZykiLz48ZWxsaXBzZSBjeD0iMzYiIGN5PSIyNSIgcng9IjIyIiByeT0iOSIgZmlsbD0iI2ZmZiIgb3BhY2l0eT0iLjMiIHRyYW5zZm9ybT0icm90YXRlKC0yNSAzNiAyNSkiLz48cGF0aCBkPSJNMjggMjIgSDcyIEExMCAxMCAwIDAgMSA4MiAzMiBWNTYgQTEwIDEwIDAgMCAxIDcyIDY2IEg0NiBMMzIgNzggTDM1IDY2IEgyOCBBMTAgMTAgMCAwIDEgMTggNTYgVjMyIEExMCAxMCAwIDAgMSAyOCAyMiBaIiBmaWxsPSIjZmZmIiBzdHJva2U9IiM5NGEzYjgiIHN0cm9rZS13aWR0aD0iMiIvPjxwYXRoIGQ9Ik0zNCA1NiBWNDYgQTggOCAwIDAgMSA0MiAzOCBINjYiIGZpbGw9Im5vbmUiIHN0cm9rZT0iIzVhMjgwOCIgc3Ryb2tlLXdpZHRoPSI5IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48cGF0aCBkPSJNMzQgNTYgVjQ2IEE4IDggMCAwIDEgNDIgMzggSDY2IiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjY3UpIiBzdHJva2Utd2lkdGg9IjYiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIvPjwvc3ZnPg=="});
const icoSrc=k=>TICO[k]||(k[0]==="r"&&ROWICO[k.slice(1)])||({view:"#viewBtn",photo:"#photoBtn",unit:"#unitBtn",abc:"#labBtn",band:"#supBtn"}[k]?$({view:"#viewBtn",photo:"#photoBtn",unit:"#unitBtn",abc:"#labBtn",band:"#supBtn"}[k]+" img").src:k==="eye"?UI_EYE:k==="ruler"?RULER_ICO:k==="branch"?BR_ICO:"");
const TI=k=>`<img alt="" src="${icoSrc(k)}" style="width:1.45em;height:1.45em;vertical-align:-0.4em;margin-right:3px">`;
const TUT=[
{i:"bend",t:"冷媒配管の曲げ共有へようこそ",h:`<p>ギアベンダー（<b>4R基準</b>）の曲げ寸法を計算して、<b>3Dで形を確認</b>できるアプリです。</p>
<div class="tbox">{bender}長さと角度を入れる<br>→ {rshoe}シュー位置・{rpull}引きを自動計算<br>→ {view}3Dで確認 → 📤 仲間に送る</div>
<p class="tsub">右下の「次へ」で使い方を見られます（1分くらい）。</p>`},
{i:"size",t:"① 配管サイズを選ぶ",h:`<p>画面左上のプルダウンで、<b>曲げる配管のサイズ</b>を選びます。</p>
<div class="tbox"><span class="tchip">2分 (1/4) ⌄</span><br><small>コイル管（20m）と直管（4m）から選べます</small></div>
<p>右上には <b>合計の長さ／定尺</b> が出ます。定尺を超えるとオレンジ色になります。</p>`},
{i:"bender",t:"② 曲げを入力する",h:`<p>1行が「<b>直管の長さ ＋ そこでの曲げ</b>」です。</p>
<div class="tbox trow"><b>①</b> <span class="tchip">500</span> <span class="tchip red">90°</span> <span class="tchip">↗️</span> 🗑</div>
<ul><li><b>長さ</b>：曲げの角から次の角まで（mm）</li>
<li><b>角度</b>：タップするたび 直管→15°→30°→45°→90°→180° と変わります</li>
<li><b>向き</b>：進む方向から見て、どっちへ曲げるか。ゲージを左右に動かすか、<b>🔍ボタン</b>で配管の視点にしてダイヤルを回して決めます（45°ごとに止まりやすい）</li>
<li>最初は直管だけ。下の「<b>➕ 曲げを追加</b>」で先端を曲げて、その先に直管が足されます（向きを決める画面が開きます）</li><li>行の上の「<b>＋曲げ</b>」で間に追加</li></ul>`},
{i:"tape",t:"③ 計算結果の見方",h:`<div class="tbox" style="text-align:left">{rshoe}<b>シュー</b>：曲げ始めの印をつける位置<br>{rcum}<b>累計</b>：端からの印の位置（続けて印をつける時）<br>{rpull}<b>引き</b>：曲げで縮む長さ<br>{band}<b>支持</b>：その区間の支持の数<br>⚠️ <b>定尺超え</b>：継手が必要な所</div>
<p class="tsub">下の「{bender}曲げ手順」で、ギアベンダーで曲げる順番に1つずつ（印の位置・曲げ角度・前の配管の向き）を確認できます。</p>
<p class="tsub">上の{calc}で「右に300・上に150」のようなずらしの角度と斜め長や「合計を目標に合わせる」計算もできます。</p>`},
{i:"view",t:"④ 3Dで確認する",h:`<ul><li><b>1本指</b>で回転、<b>2本指</b>で拡大・移動</li>
<li>「<b>🧊 3D全画面</b>」で大きく見られます</li></ul>
<div class="tbox" style="text-align:left">右の青い丸ボタン（上から）<br>{view}視点の切り替え（全体が見える位置に戻る）<br>{photo}背景に現場の写真<br>${APP==="bend"?"":"{unit}室内機・室外機の模型<br>"}{abc}文字の表示の切り替え<br>{band}支持の表示</div>
<p class="tsub">ボタン列は右へスワイプでしまえます。左下の{eye}で全部隠せます。</p>`},
{i:"branch",t:"⑤ 分岐管を使う",h:`<ul><li>曲げ入力の上の「<b>${BRI()}分岐管を追加</b>」で、メインが <b>枝A・枝B</b> に分かれます</li>
<li>タブで配管を切り替え。<b>枝ごとにサイズと曲げ</b>を入れられます</li>
<li>枝の先でさらに分岐できます（何回でも）</li>
<li>タブを<b>2回タップ</b>すると、その配管を3Dで隠せます</li></ul>`},
{i:"tap",t:"⑥ 3Dで2回タップ",h:`<div class="tbox" style="text-align:left"><b>配管を2回タップ</b><br>・この配管だけ表示／隠す<br>・この配管の高さを指定（地面から）<br>・📋 長さと配管サイズの表</div>
<div class="tbox" style="text-align:left"><b>空いている所を2回タップ</b><br>・機器の模型の表示／隠す<br>・地面の表示と高さの設定<br>・配管の全表示／全非表示</div>
<p class="tsub">📋の表は、液管サイズ別の長さが出るので材料の拾いやガスの追加充填に使えます。</p>`},
{i:"send",t:"⑦ 送る・読み込む",h:`<p>右下の緑の <b>📤</b> から：</p>
<ul><li><b>🌐 アプリのURLを送る</b>：このアプリを仲間に教える</li>
<li><b>📋 テキストをコピー</b>：曲げデータをLINEなどに貼って送る</li>
<li><b>📥 貼り付けて読込</b>：もらったテキストを貼ると同じ図が開く</li></ul>
<div class="tbox">📱 <b>ホーム画面に追加</b>すると<br>アプリのように使えます<br><small>Safariの共有ボタン →「ホーム画面に追加」</small></div>
<p class="tsub">この説明は、いつでも上の <b>❓</b> から見られます。</p>`},
{i:"send",t:"⑧ 使う前に",h:`<div class="tbox" style="text-align:left">⚠️ 計算結果・3D表示は<b>目安</b>です。<br>実際に曲げる前・施工の前に、<b>必ず寸法を確認</b>してください。<br><small>この表示による材料のロスや施工の不具合について、作者は責任を負いかねます。</small></div>
<ul><li>📤 →「<b>📦 全部を書き出す</b>」で、保存した現場をファイルにバックアップできます</li>
<li>📤 →「<b>💬 感想・不具合を送る</b>」で、気づいたことを送ってください。アプリが良くなります🙏</li></ul>`}
];
/* 曲げ共有の案内（2026-12-08 ユーザー：初めての人のつもりで見直し・前の8枚は分岐管など今は無い物が入っていて長い）。4枚だけ */
const TUT_B=[
{i:"bend",t:"冷媒配管の曲げアプリへようこそ",h:`<p>ギアベンダーで曲げる寸法を計算して、<b>3Dで形を見て</b>、仲間に送れます。</p>
<div class="tbox" style="text-align:left">① 上の「<b>ガス ○分</b>」で配管のサイズ<br>② 下の「<b>➕ 曲げを追加</b>」で曲げを作る<br>③「{bender}<b>曲げ手順</b>」で曲げる寸法を見る<br>④ 💾 で保存・📤 で送る</div>
<p class="tsub">「次へ」で使い方を見られます（30秒くらい）。</p>`},
{i:"bender",t:"曲げを作る",h:`<p>下の「<b>➕ 曲げを追加</b>」を押して、作り方を選びます。</p>
<div class="tbox" style="text-align:left"><b>曲げを1つ足す</b>：丸い目盛りの赤い丸を回して向き、下の欄に長さ<br><b>✏️ 描いて曲げ</b>：指で形をなぞって長さを入れる<br><b>長さだけ先にメモ</b>：測った長さを先に入れて、角度はあとで</div>
<p class="tsub">3Dは<b>1本指</b>で回す・<b>2本指</b>で大きく。長さは数字の所を押すと直せます。</p>`},
{i:"tape",t:"曲げる寸法を見る・送る",h:`<p>「{bender}<b>曲げ手順</b>」で、曲げる順番に1つずつ<b>印を付ける寸法・バック・角度</b>が出ます。</p>
<div class="tbox" style="text-align:left">💾 <b>保存</b>：現場の名前を付けて残す<br>📤 <b>LINEなどで送る</b>：相手はリンクを押すと同じ曲げが開く<br>📥 <b>貼り付けて読込</b>：もらった文章から開く</div>
<div class="tbox">📱 <b>ホーム画面に追加</b>すると<br>アプリのように使えます<br><small>Safariの共有ボタン →「ホーム画面に追加」</small></div>`},
{i:"send",t:"使う前に",h:`<div class="tbox" style="text-align:left">⚠️ 計算結果・3D表示は<b>目安</b>です。<br>実際に曲げる前・施工の前に、<b>必ず寸法を確認</b>してください。<br><small>この表示による材料のロスや施工の不具合について、作者は責任を負いかねます。</small></div>
<p>分からない時は、上の <b>❓</b> で言葉をさがしたり、使い方の動画を見られます。</p>`}
];
let tutI=0;
let TUTC=TUT;
function renderTut(){
 const TUT=TUTC,s=TUT[tutI];
 $("#tutBody").innerHTML=`<div class="ticon"><img alt="" src="${icoSrc(s.i)}" style="width:72px;height:72px"></div><h3 class="ttl">${s.t}</h3>${s.h.replace(/\{(\w+)\}/g,(m,k)=>TI(k))}`;
 $("#tutBody").scrollTop=0;
 $("#tutDots").innerHTML=TUT.map((_,k)=>`<i class="${k===tutI?"on":""}"></i>`).join("");
 $("#tutPrev").style.visibility=tutI?"visible":"hidden";
 $("#tutNext").textContent=tutI===TUT.length-1?"はじめる ✅":"次へ ▶";
}
function openTut(){TUTC=EZ?TUT_EZ:APP==="bend"?TUT_B:TUT;tutI=0;renderTut();$("#tutOv").classList.add("on")}
function closeTut(keep){$("#tutOv").classList.remove("on");if(keep===true)return;try{localStorage.setItem("pbm_tut","1");if(EZ)localStorage.setItem("pbm_tut_easy","1")}catch(e){}}
$("#tutNext").onclick=()=>{if(tutI<TUTC.length-1){tutI++;renderTut()}else closeTut()};
$("#tutPrev").onclick=()=>{if(tutI>0){tutI--;renderTut()}};
$("#tutSkip").onclick=()=>closeTut(EZ);
if($("#tutNever"))$("#tutNever").onclick=()=>{closeTut();toast("次からは出しません。上の ❓ でいつでも見られます")};
$("#helpBtn").onclick=openTut;
/* 曲げ共有は上の段の寸法計算・かんたんを ❓ の中へ（2026-11-12 ユーザー：描いて曲げが楽なので要らないかも・ボタンが多い） */
/* ❓ は使い方の動画だけ（2026-12-03 ユーザー：中身を全部消して動画・番号を振って題名と動画）。動画を足す時は HV に1行足す */
/* ❓ 使い方の動画（2026-12-04 ユーザー：機能ごとに全部。表紙は同じ名前の .jpg・押した時だけ読む） */const HV=[["描いて曲げ〜曲げ手順","video/tsukaikata1.mp4?6","🔊45秒"],["曲げを1つずつ足す","video/v_add.mp4?6","🔊34秒"],["長さだけ先にメモ","video/v_memo.mp4?6","🔊30秒"],["形から選ぶ（クランク・コの字など）","video/v_shape.mp4?6","🔊30秒"],["長さの欄で計算（600+250 など）","video/v_calc.mp4?6","🔊31秒"],["45°・30°で曲げる","video/v_q45.mp4?6","🔊36秒"],["短いクランクを45°に変える","video/v_cvk.mp4?6","🔊34秒"],["2本を斜め1本にまとめる","video/v_mj.mp4?6","🔊29秒"],["残りの配管の長さで合わせる","video/v_goal.mp4?6","🔊45秒"],["4m超えは切って分ける","video/v_cut.mp4?6","🔊37秒"],["3Dの見方（回す・大きく・色）","video/v_view.mp4?6","🔊31秒"],["サイズ・新規・戻す","video/v_basic.mp4?6","🔊27秒"],["保存して開く","video/v_save.mp4?6","🔊28秒"],["作った曲げをLINEで送る","video/tsukaikata2.mp4?6","🔊24秒"],["送られた曲げを開く（貼り付けて読込）","video/v_recv.mp4?6","🔊32秒"]];
/* 🙋 案内係（2026-12-05 ユーザー：使い方の説明・操作方法・ショートカット。人工知能なし・圏外でも動く。聞いた言葉は端末だけに pbm_askq） */
const ASK=[
 {t:"🔰 はじめての時（まずこれ）",k:["最初","さいしょ","初め","はじめ","初心者","わからない","分からない","どうすれば","使い方","つかいかた","何から","なにから"],d:"① 上の「ガス ○分」でサイズを選ぶ → ② 下の「➕ 曲げを追加」→「✏️ 描いて曲げ」で形をなぞって長さを入れる → ③「曲げ手順」で曲げる寸法を見る → ④ 💾 で保存・📤 で送る。",go:()=>window.egOpen&&egOpen(),v:0},
 {t:"✏️ 絵を描いて曲げを入れる",k:["描","かく","かき","かい","書い","絵","なぞ","指で","えがく","描いて曲げ"],d:"「➕ 曲げを作る（曲げを追加）」→「✏️ 描いて曲げ」。方眼に指でなぞると向きが決まり、下の欄に長さを入れます。",go:()=>window.egOpen&&egOpen(),v:0},
 {t:"➕ 曲げを1つ足す",k:["足す","たす","追加","ついか","増や","ふや","曲げを作","次の曲げ","まげ"],d:"下の「➕ 曲げを追加」→「曲げを1つ足す」。長さと向き（上・右・下・左）を決めます。",go:()=>$("#add").click(),v:1},
 {t:"🔢 長さだけ先にメモ",k:["メモ","めも","長さだけ","測った","はかった","先に"],d:"「➕ 曲げを追加」→「長さだけ先にメモ」。測った長さを順に入れて、あとで角度を決めます。",go:()=>$("#add").click(),v:2},
 {t:"📚 形から選ぶ（クランク・コの字・L・U）",k:["形","かたち","クランク","くらんく","コの字","このじ","L字","U字","登録"],d:"描いて曲げの下の「📚 形から選ぶ」。よく使う形を選んで長さを入れるだけ。自分の形も登録できます。",go:()=>{if(window.egOpen){egOpen();setTimeout(()=>window.egShp&&egShp(),300)}},v:3},
 {t:"🧮 長さの欄で計算（600+250 など）",k:["計算","けいさん","足し算","引き算","たしざん","ひきざん","+","＋","×","残り"],d:"長さの欄に「600+250-50」「300×2」と入れると計算します。欄を押すとキーボードの上に ＋−×÷ が出ます。",v:4},
 {t:"📐 45°・30°で曲げる",k:["45","30","４５","３０","斜め","ななめ","よんじゅうご","さんじゅう","角度","かくど"],d:"描いて曲げ →「📚 形から選ぶ」の下の「📐 45°・30°で曲げる」。高さ（差）を入れると長さを出します。",go:()=>{if(window.egOpen){egOpen();setTimeout(()=>window.egShp&&egShp(),300)}},v:5},
 {t:"↗ 短いクランクを45°に変える",k:["短い","みじかい","曲げられない","まげられない","シュー","しゅー","マイナス","足りない"],d:"曲げと曲げの間が短すぎる時は、その行を押すと「↗ 45°に変える」が出ます。",v:6},
 {t:"↗ 2本を斜め1本にまとめる",k:["2本","２本","斜め1本","まとめ","ひとつに","1本に"],d:"2本目の行を押すと「↗ ○と○を斜め1本に」が出ます（長押しで形を見られます）。",v:7},
 {t:"📏 残りの配管の長さで合わせる",k:["残り","のこり","メーター","定尺","ていじゃく","合わせ","4m","４ｍ","余り","あまり"],d:"描いて曲げ →「📚 形から選ぶ」の下の「📏 残りの配管の長さで合わせる」。",go:()=>{if(window.egOpen){egOpen();setTimeout(()=>window.egShp&&egShp(),300)}},v:8},
 {t:"✂ 長い配管を切って分ける",k:["切","きる","きって","きり","カット","分け","わけ","20m","２０ｍ","長すぎ","超え","こえ"],d:"4mをこえると3Dの左上に「✂ ○mごとに分ける」が出ます。好きな所で切る時は、曲げの行を選んでから3Dのその所をもう1回タップ。",v:9},
 {t:"🧊 3Dの見方（回す・大きく・色）",k:["3D","３Ｄ","回","まわ","ぐるぐる","大きく","拡大","かくだい","見にく","色","いろ","背景","暗","明る"],d:"1本指で回す・2本指で大きく。文字・背景・配管の色は右の「abc」のボタン。",go:()=>$("#labBtn")&&$("#labBtn").click(),v:10},
 {t:"📏 寸法の出し方を変える（番号と一覧）",k:["寸法","すんぽう","番号","順番","一覧","丸数字","切り替え","見にくい"],d:"3Dの右の「①」を押すたびに、寸法を配管に出す → 配管に番号だけ＋左に「① 2,500」の一覧 → 番号だけ → 出さない、と変わります。"},
 {t:"🔤 3Dの文字をまとめて隠す",k:["文字","もじ","寸法","すんぽう","隠す","かくす","消す","非表示","abc","長押し"],d:"3Dの右の「abc」を長押しすると文字をぜんぶ隠します。もう一度長押しすると、隠す前の表示にもどります。押すだけなら文字の種類を選べます。",go:()=>$("#labBtn")&&$("#labBtn").click()},
 {t:"💧 液管をガス管に沿わせて3Dに出す",k:["液管","えきかん","沿わせ","そわせ","共巻","ともまき","一緒","2本","上","横","天井裏","低い"],d:"3Dの「abc」→「💧 液管も一緒に出す」で「上」（ふつう：ガス管の下に液管が上）か「横（右／左）」（天井裏が低い時）を選びます。縦はそのまま落とし、次に上げ下げする所で上へもどります。",go:()=>{$("#labBtn").click();setTimeout(()=>{const e=$("[data-lq]");if(e){e.scrollIntoView({block:"center"});e.parentNode.style.outline="4px solid #f59e0b";setTimeout(()=>e.parentNode.style.outline="",2500)}},300)}},
 {t:"🔧 ガス管・液管のサイズ",k:["サイズ","さいず","太さ","ふとさ","液","えき","ガス","がす","分","インチ","2分","3分","4分","5分"],d:"上の青い欄「ガス ○分」でガス管、となりの赤い欄「液 ○分」で液管のサイズを選びます。送る時に両方出ます。",go:()=>{const e=$("#psz")||$("#sz");e.scrollIntoView({block:"center"});e.style.outline="4px solid #f59e0b";setTimeout(()=>e.style.outline="",2500);try{e.focus()}catch(x){}},v:11},
 {t:"🆕 新しく作る・↩ 戻す",k:["新規","しんき","新し","あたらし","最初から","消","けし","戻","もど","まちが","間違"],d:"下の段の「新規」で1から。「戻す」「進む」で1つ前・後へ。",go:()=>openNew(),v:11},
 {t:"💾 保存して開く",k:["保存","ほぞん","のこす","残す","セーブ","開く","ひらく","前の","しまう","とっておく"],d:"上の 💾 を押して名前を入れて保存。一覧から前の曲げを開けます。",go:()=>$("#cloudBtn").click(),v:12},
 {t:"📤 LINEで送る",k:["送","おく","おくり","おくる","LINE","ライン","らいん","共有","きょうゆう","仲間","相手"],d:"右下の 📤 →「LINEなどで送る」。相手はリンクを押すと同じ曲げが開きます。",go:()=>$("#quickShare").click(),v:13},
 {t:"📥 送られた曲げを開く",k:["貼り付け","はりつけ","読込","読み込","よみこ","もらった","届いた","受け取"],d:"もらった文章を長押しでコピー → 📤 →「📥 貼り付けて読込」に貼ります。",go:()=>$("#shPaste")&&$("#shPaste").click(),v:14},
 {t:"🔩 吊りバンド（支持）",k:["支持","しじ","バンド","ばんど","吊","つり","ピッチ"],d:"3Dの右の吊りバンドのボタン：押す＝支持の設定、長押し＝出す／消す。",go:()=>$("#supBtn")&&$("#supBtn").click()},
 {t:"🎬 曲げ手順（ベンダーの動き）",k:["手順","てじゅん","ベンダー","べんだー","曲げ方","まげかた","バック","印","しるし","罫書"],d:"曲げを入れたら「曲げ手順」で、ベンダーで曲げる順番と印を付ける寸法を動きで見られます。",v:0},
 {t:"🔧 レバー式ベンダーの L・R・45 の合わせ方",k:["レバー","ればー","L","R","Lマーク","Rマーク","左から","右から","45","真ん中","4分"],d:"左から測ったら L、右から測ったら R に印を合わせる。45°は、左からなら Lと0の真ん中、右からなら Rと0の真ん中。曲げ手順で「🔧 ベンダー」からレバー式を選ぶと、印の合わせ方とコツ、動きが見られます。",v:0},
 {t:"⚙️ ギア式 直管ベンダー（TA515M）の使い方",k:["ギア","ぎあ","TA515M","ラチェット","らちぇっと","直管ベンダー","ヘッド","三角の窓","S字","1.4"],d:"曲げ手順で「🔧 ベンダー」から「ギア式 直管ベンダー TA515M」を選ぶと、しくみ・注意と、ヘッド合わせ→印（寸法から引く）→0に合わせる→つまみ→ラチェットで曲げる→確かめる→外す、の動きが見られます。",v:0}];
function askNorm(s){return String(s||"").replace(/[Ａ-Ｚａ-ｚ０-９＋]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).toLowerCase().replace(/\s/g,"")}
function askFind(q){q=askNorm(q);if(!q)return[];return ASK.map(a=>{let s=0;a.k.forEach(k=>{k=askNorm(k);if(q.includes(k))s+=k.length+1;else if(k.length>1&&k.includes(q))s+=1});if(askNorm(a.t).includes(q))s+=2;return[s,a]}).filter(x=>x[0]>0).sort((x,y)=>y[0]-x[0]).slice(0,3).map(x=>x[1])}
function askHtml(){return `<div style="background:#eff6ff;border:2px solid #2563eb;border-radius:14px;padding:10px;margin:8px 0 6px"><b style="font-size:16px">🙋 何をしたいですか？</b><div style="display:flex;gap:6px;margin-top:6px"><input id="askIn" enterkeyhint="search" placeholder="例：45度・液管のサイズ・送る" style="flex:1;min-width:0;height:46px;font-size:16px;border:1px solid #94a3b8;border-radius:10px;padding:0 10px"><button id="askGo" style="height:46px;padding:0 14px;border:0;border-radius:10px;background:#2563eb;color:#fff;font-weight:900;font-size:15px">さがす</button></div><div style="font-size:12px;color:#475569;margin-top:4px">キーボードのマイクで話しても入れられます</div><div id="askRes"></div></div>`}
function askWire(ov){const I=ov.querySelector("#askIn"),R=ov.querySelector("#askRes");if(!I)return;
 const go=lg=>{const q=I.value.trim();if(!q){R.innerHTML="";return}const hs=askFind(q);if(lg)try{const L=JSON.parse(localStorage.getItem("pbm_askq")||"[]");L.push([q,hs.length?hs[0].t:"",Date.now()]);localStorage.setItem("pbm_askq",JSON.stringify(L.slice(-200)))}catch(e){}
  R.innerHTML=hs.length?hs.map((a,i)=>`<div style="background:#fff;border-radius:12px;padding:10px;margin-top:8px;border:1px solid #cbd5e1"><b style="font-size:15.5px">${a.t}</b><div style="font-size:14px;margin:4px 0 8px">${a.d}</div><div style="display:flex;gap:6px">${a.go?`<button data-ag="${i}" style="flex:1;min-height:44px;border:0;border-radius:10px;background:#16a34a;color:#fff;font-weight:900;font-size:15px">👉 ここを開く</button>`:""}${a.v!=null?`<button data-av="${a.v}" style="flex:1;min-height:44px;border:0;border-radius:10px;background:#e2e8f0;font-weight:800;font-size:15px">▶ 動画で見る</button>`:""}</div></div>`).join(""):`<div style="margin-top:8px;font-size:14px">見つかりませんでした。ちがう言葉で入れるか、下の動画を見てください。</div>`;
  R.querySelectorAll("[data-ag]").forEach(b=>b.onclick=()=>{ov.remove();try{hs[+b.dataset.ag].go()}catch(e){}});
  R.querySelectorAll("[data-av]").forEach(b=>b.onclick=()=>{const v=hvMode==="big"&&ov.querySelectorAll("#hvBox video")[+b.dataset.av];if(!v){hvPlay(+b.dataset.av);return}if(v){v.scrollIntoView({behavior:"smooth",block:"center"});try{v.play()}catch(e){}}})};
 ov.querySelector("#askGo").onclick=()=>{I.blur();go(1)};I.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();I.blur();go(1)}};let tm;I.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>go(0),600)}}
/* 🎬 動画の並べ方（2026-12-05 ユーザー：文字だけ・YouTubeみたいに並べる・今の大きい表示を ✕ の左のボタンで切り替え・pbm_hvview） */
const HVM=[["big","▭","大きく"],["grid","▦","並べる"],["list","☰","文字"]];let hvMode=(()=>{try{return localStorage.getItem("pbm_hvview")||"big"}catch(e){return "big"}})();if(!HVM.some(m=>m[0]===hvMode))hvMode="big";
function hvPlay(i){const v=HV[i];if(!v)return;const o=document.createElement("div");o.style.cssText="position:fixed;inset:0;z-index:10001;background:rgba(2,6,23,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:12px";
 o.innerHTML=`<div style="width:100%;max-width:520px;display:flex;align-items:center;gap:8px;margin-bottom:8px"><b style="flex:1;color:#fff;font-size:16px">${i+1}. ${v[0]}</b><button aria-label="閉じる" style="width:46px;height:46px;border:0;border-radius:23px;background:#e2e8f0;font-size:22px;font-weight:900;color:#0f172a">✕</button></div><video src="${v[1]}" poster="${v[1].split("?")[0].replace(".mp4",".jpg?p5")}" controls playsinline autoplay style="aspect-ratio:9/16;max-width:100%;max-height:82vh;border-radius:12px;background:#0f172a"></video>`;
 o.querySelector("button").onclick=()=>{try{o.querySelector("video").pause()}catch(e){}o.remove()};document.body.appendChild(o);try{o.querySelector("video").play()}catch(e){}}
function hvHtml(m){const N=i=>`<span style="display:inline-block;min-width:26px;height:26px;line-height:26px;border-radius:13px;background:#2563eb;color:#fff;text-align:center;margin-right:6px;font-size:14px">${i+1}</span>`;
 if(m==="grid")return `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">`+HV.map((v,i)=>`<button data-hv="${i}" style="border:0;padding:0;background:none;text-align:left;color:#0f172a;display:flex;flex-direction:column;justify-content:flex-start;align-items:stretch"><div style="position:relative;aspect-ratio:9/12;border-radius:10px;overflow:hidden;background:#0f172a url('${v[1].split("?")[0].replace(".mp4",".jpg?p5")}') center/cover"></div><div style="font-size:14px;font-weight:800;line-height:1.35;margin:4px 2px 2px">${i+1}. ${v[0]} <small style="color:#64748b;font-weight:700">${v[2]}</small></div></button>`).join("")+`</div>`;
 if(m==="list")return HV.map((v,i)=>`<button data-hv="${i}" style="display:flex;align-items:center;width:100%;min-height:52px;margin-top:6px;border:1px solid #cbd5e1;border-radius:12px;background:#fff;padding:6px 10px;text-align:left;font-size:15.5px;font-weight:800;color:#0f172a">${N(i)}<span style="flex:1">${v[0]}</span><small style="color:#64748b;font-weight:700;margin-left:6px">▶ ${v[2]}</small></button>`).join("");
 return HV.map((v,i)=>`<div style="margin-top:12px"><div style="font-size:16px;font-weight:900;margin-bottom:6px">${N(i)}${v[0]}<small style="color:#64748b;font-weight:700;margin-left:6px">${v[2]}</small></div><video src="${v[1]}" poster="${v[1].split("?")[0].replace(".mp4",".jpg?p5")}" controls playsinline preload="none" style="aspect-ratio:9/16;display:block;margin:0 auto;max-width:100%;max-height:56vh;border-radius:12px;background:#0f172a"></video></div>`).join("")}
function hvDraw(ov){const B=ov.querySelector("#hvBox"),T=ov.querySelector(".hvTog");if(!B)return;ov.querySelectorAll("video").forEach(v=>{try{v.pause()}catch(e){}});B.innerHTML=hvHtml(hvMode);B.querySelectorAll("[data-hv]").forEach(b=>b.onclick=()=>hvPlay(+b.dataset.hv));const m=HVM.find(x=>x[0]===hvMode);if(T)T.innerHTML=`<span style="font-size:20px;line-height:1">${m[1]}</span><small style="font-size:10.5px;font-weight:800;line-height:1">${m[2]}</small>`}
if(APP==="bend")$("#helpBtn").onclick=()=>{if(EZ){openTut();return}const ov=sheetMsg('<div style="position:sticky;top:-16px;z-index:2;background:#fff;margin:-16px -16px 0;padding:12px 16px 8px;display:flex;align-items:center;gap:8px;border-radius:18px 18px 0 0"><b style="font-size:17px;flex:1">❓ 使い方</b><button class="hvTog" aria-label="動画の並べ方を変える" style="width:56px;height:46px;border:0;border-radius:12px;background:#dbeafe;color:#1e3a8a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px"></button><button class="askX" aria-label="閉じる" style="width:46px;height:46px;border:0;border-radius:23px;background:#e2e8f0;font-size:22px;font-weight:900;color:#0f172a">✕</button></div>'+askHtml()+'<b style="font-size:16px;display:block;margin-top:10px">🎬 使い方の動画</b><div id="hvBox"></div><div style="font-size:11px;color:#94a3b8;text-align:center;margin-top:10px">動画の声：VOICEVOX:玄野武宏</div>',[["✕ 閉じる",null]]);const sh=ov.firstElementChild;sh.style.maxHeight="88vh";sh.style.overflowY="auto";ov.querySelector(".askX").onclick=()=>ov.remove();
 ov.querySelector(".hvTog").onclick=()=>{const k=HVM.findIndex(x=>x[0]===hvMode);hvMode=HVM[(k+1)%HVM.length][0];try{localStorage.setItem("pbm_hvview",hvMode)}catch(e){}hvDraw(ov);const m=HVM.find(x=>x[0]===hvMode);toast("動画の表示："+m[2])};hvDraw(ov);askWire(ov)};   /* 上の✕で閉じる（2026-12-05 ユーザー：下まで行かないと閉じれない） */
(function(){let sx=null,sy=0;const el=$("#tutCard");
 el.addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
 el.addEventListener("touchend",e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.5){if(dx<0)$("#tutNext").click();else $("#tutPrev").click()}},{passive:true});
})();
try{if(APP==="bend"&&!localStorage.getItem(EZ?"pbm_tut_easy":"pbm_tut")&&!location.hash.match(/^#p=/))setTimeout(()=>{if(window.rsStart)rsStart(1);else if(EZ)openTut();else window.rsAuto=1},400)}catch(e){}   /* 曲げ共有は4枚の案内の代わりに 🎓 使い方の練習（renshu.js・まだ読み込んでいない時は rsAuto で renshu.js が始める・2026-12-14 ユーザー） */
/* ===== かんたん表示（初心者モード） =====
   画面の出し分けは index.html の html[data-mode="easy"] のCSS。ここは文字の更新と、曲げ入力を1つずつ出す段の切り替えだけ。
   計算（calc）・3D（build3D）・保存（save・現場の保存）は、くわしい表示と同じ物をそのまま使う */
const TUT_EZ=[
{i:"size",t:"① 配管サイズを選ぶ",h:`<p>いちばん上の「<b>配管サイズ</b>」をタップして、曲げる配管を選びます。</p>
<div class="tbox"><b>配管サイズ：4分（12.7mm）</b><br><small>はじめは 4分 になっています</small></div>`},
{i:"bender",t:"② 寸法と角度を入れる",h:`<p>下の「<b>＋ 曲げを作る</b>」を押すと、1つずつ聞かれます。</p>
<div class="tbox" style="text-align:left">1. まっすぐの長さ（mm）<br>2. 曲げる角度（よく使うのは 90°）<br>3. 曲げる向き（矢印をタップ）<br>4. 確認して「これで作る」</div>`},
{i:"view",t:"③ 3Dで確認する",h:`<ul><li>☝️ <b>1本指</b>で回転、🤏 <b>2本指</b>で拡大</li>
<li>作った後は「<b>＋ 次の曲げを追加</b>」「✏️ 修正」「💾 保存する」</li>
<li>45°の計算・配管を切って分ける などは、上の「<b>くわしく</b>」から</li></ul>
<div class="tbox" style="text-align:left">⚠️ 計算と3Dは<b>目安</b>です。曲げる前に<b>必ず寸法を確かめて</b>ください。</div>
<p class="tsub">この説明は、上の ❓ でいつでも見られます。</p>`}];
/* upd() から最初の画面を出す時にも呼ばれるので、ここは function で書く（const だと定義前に呼べない） */
function ezU(){return IN()?"":" mm"}
function ezSzName(i){return szShort(i)+"（"+SIZES[i][1]+"mm）"}
function ezInf(o,r,i){
 return `<span class="${o.shoe<0?"neg":""}">${RI("shoe")}印の位置（シュー）<b>${fmt(o.shoe)}</b></span>`+(i>=0?ofsInf(i)+mjBtn(i):"")+
  (r.a?`<span>${RI("pull")}曲げで縮む長さ（引き）<b>${fmt(o.back)}</b></span>`:"")+(r.a>=180?`<span>${RI("uw")}U幅<b>${fmt(8*cur().D)}</b></span>`:"")+
  (o.shoe<0?`<span class="w">⚠️ 短すぎて曲げられません</span>`:"")+(i>=0?cvBtn(i,o):"")+(o.over?`<span class="w">⚠️ 定尺超え（つなぎが必要）</span>`:"");
}
/* ↗ 90°で曲げられない短いクランクを 45°（だめなら30°・15°）に変える（2026-11-03 ユーザー：差15・25は90°で曲げられない）
   i＝短い真ん中の行。前の行の90°と、i の行の反対向きの90°の組だけ。終わりの位置はそのまま（前と後のまっすぐを 進み÷2 ずつ短くする） */
function cvCrankR(R,i){const p=R[i-1],r=R[i];return i>0&&p&&r&&R[i+1]&&p.a===90&&r.a===90&&normT(effT(i,R))===normT(effT(i-1,R)+180)}
function cvCrank(i,g){return cvCrankR(legRows(g||leg),i)}
/* m：縮める所（2026-11-13 ユーザー：③の数字を残して45°・③だけ直して45°・芯と芯も大事）0＝両側を半分ずつ・1＝前だけ・2＝後だけ */
function cvPlanR(R,i,deg,D,m){
 const H=R[i].l,th=deg*Math.PI/180,run=H/Math.tan(th),L=H/Math.sin(th),bk=bR(D)*deg/90;
 let a=R[i-1].l-run/2,b=R[i+1].l-run/2;if(m===1){a=R[i-1].l-run;b=R[i+1].l}else if(m===2){a=R[i-1].l;b=R[i+1].l-run}else{if(a<0){b+=a;a=0}if(b<0){a+=b;b=0}}
 const bn=R[i+1].a?bR(D)*R[i+1].a/90:0;   /* 後ろの行も自分の曲げに足りる長さか（2026-11-20：変えた後のシューがマイナスでも「できる」と出ていた） */
 return{deg,L:Math.round(L),a:Math.round(a),b:Math.round(b),ok:a>=0&&b>=0&&L-bk>=0&&a-(R[i-1].a?bk:0)>=-0.01&&b-bn>=-0.01};
}
function cvPlan(i,deg,g,m){g=g||leg;return cvPlanR(legRows(g),i,deg,cur(g).D,m)}
function cvSet(R,i,q){R[i-1].l=q.a;R[i-1].a=q.deg;R[i].l=q.L;R[i].a=q.deg;R[i+1].l=q.b}
function cvBest(i,g){for(const d of[45,30,15]){const q=cvPlan(i,d,g);if(q.ok)return q}return null}
/* 短すぎる時（シューが負）と、選んだ行がクランクの真ん中の時に出す（2026-11-04 ユーザー：曲げられる長さでもベンダーで90°が無理な時は45°・45°で） */
function cvBtn(i,o){if(!cvCrank(i)||!(o.shoe<0||i===sel))return"";const q=cvBest(i);return q?`<button class="cv45" data-cv="${i}">↗ ${o.shoe<0?q.deg+"°に変える":"45°・30°で曲げる"}</button>`:""}
/* 🎯 3Dの中の「選んだ配管でできること」（2026-11-28 ユーザー：斜めにする機能を3Dの中から使いたい・残像の表示／非表示）。曲げ共有だけ。
   選んだ行がクランクの真ん中 → 45°・30°・15°にする／曲がった2本 → 斜め1本に／残像がある時 → 👻 残像の出す・しまう・✕ 消す */
function selAct(){if(typeof APP==="undefined"||APP!=="bend")return;if(MJPV&&MJPV.on)return;   /* 👀 斜めの形を見ている間はカードを作り直さない（ボタンが消えて押せなくなる） */
 const sg=$("#stage");if(!sg)return;let el=$("#selAct");
 if(!el){el=document.createElement("div");el.id="selAct";sg.appendChild(el);
  el.addEventListener("click",e=>{const b=e.target.closest("[data-gh]");if(!b)return;e.stopPropagation();const k=b.dataset.gh;
   if(k==="t"){try{localStorage.setItem("pbm_ghost",ghostOn()?"0":"1")}catch(e){}toast(ghostOn()?"👻 変える前の形（残像）を出しました":"👻 残像をしまいました")}else{GHOST=null;toast("👻 残像を消しました")}
   selAct();if(T){build3D();T.dirty=true}})}
 /* 📏 長さ・向きは上の段の 📤 のとなり（#selMini・2026-12-03 ユーザー：保存のボタンの隣に） */
 let mn=$("#selMini");const lfb=$("#lfBar"),qs=$("#quickShare");if(!mn&&lfb){mn=document.createElement("div");mn.id="selMini";lfb.appendChild(mn)}
 if(mn&&!EZ&&qs&&qs.parentNode===lfb&&mn.previousElementSibling!==qs)qs.after(mn);
 if(mn){const R0=LR(),i0=sel,r=R0[i0],ok=!EZ&&r&&qs&&qs.parentNode===lfb;let m="";
  if(ok){m=`<button class="mL" data-sa="len"><span>${nm(i0)} 長さ✏️</span><b>${fmt(r.l)}</b></button>`;if(r.a>0&&!r.o&&R0[i0+1]){const t=normT(r.t);m+=`<button class="mA" data-sa="l" aria-label="向きを左へ回す">↺</button><span class="mV"><span>向き</span><b>${t%45===0?DIR8[t/45]:t+"°"}</b></span><button class="mA" data-sa="r" aria-label="向きを右へ回す">↻</button>`}}
  mn.innerHTML=m;mn.hidden=!m}
 if(EZ){el.innerHTML="";el.hidden=true;MJHL=null;return}
 /* 見た目（2026-11-28 ユーザー：表記をきれいに）：白いカード1枚にまとめる。上＝変える（オレンジ・青を横並び）、下＝長さと向き、いちばん下＝残像 */
 const R=LR(),i=sel;let A="",B="",C="";
 if(R[i]&&cvCrank(i)&&cvBest(i))A+=`<button class="cv45 sab or" data-cv="${i}">↗ 45°・30°・15°に</button>`;
 const mi=R[i]?(mjOk(i)?i:mjOk(i-1)?i-1:-1):-1,mh=mi>=0?{g:leg,i:mi}:null;   // 次の配管とできない時は前の配管と
 if(mi>=0)A+=`<button class="mj sab bl" data-mj="${mi}">↗ ${nm(mi)}${nm(mi+1)}を斜め1本に<span style="display:block;font-size:10.5px;font-weight:700;opacity:.85;margin-top:1px">長押しで形を見る（離すともどる）</span></button>`;
 if(JSON.stringify(mh)!==JSON.stringify(MJHL)){MJHL=mh;if(T){T.dirty=true;setTimeout(()=>{try{build3D()}catch(e){}},0)}}
 if(R[i]){B+=`<button class="sab wt" data-sa="len"><span class="sk">長さ</span>${fmt(R[i].l)}<small>${ezU()}</small> ✏️</button>`;
  if(R[i].a>0&&!R[i].o&&R[i+1]){const t=normT(R[i].t),nmT=t%45===0?DIR8[t/45]:t+"°";B+=`<div class="sag"><button class="sab ic" data-sa="l" aria-label="向きを左へ回す">↺</button><span class="sav"><span class="sk">向き</span>${nmT}</span><button class="sab ic" data-sa="r" aria-label="向きを右へ回す">↻</button></div>`}}
 if(GHOST&&GHOST.g===leg)C=`<button class="sab gh2${ghostOn()?" on":""}" data-gh="t">👻 残像${ghostOn()?"を隠す":"を出す"}</button>${ghostOn()&&GHOST.dd!=null?`<span class="sav sm"><span class="sk">終わりのずれ</span>${GHOST.dd}mm</span>`:""}<button class="sab ic" data-gh="x" aria-label="残像を消す">✕</button>`;
 if(mn&&!mn.hidden)B="";
 const h=(A||B||C)?`<div class="saT">${nm(i)} を選んでいます</div>${A?`<div class="saR">${A}</div>`:""}${B?`<div class="saR">${B}</div>`:""}${C?`<div class="saR">${C}</div>`:""}`:"";
 el.innerHTML=h;el.hidden=!h}
/* ✏️ 選んだ行の長さを3Dから直す */
function saLen(i){const R=LR();if(!R[i])return;const U=ezU();
 const ov=sheetMsg(`<b style="font-size:17px">✏️ ${nm(i)} の長さ</b><input id="saL" inputmode="numeric" pattern="[0-9]*" value="${uVal(R[i].l)}" style="display:block;width:100%;margin-top:10px;min-height:52px;font-size:24px;font-weight:800;text-align:right;padding:0 12px;border-radius:12px;border:2px solid #94a3b8">`,[["決める",()=>{}, "#0b57d0","#fff"],["やめる",null]]);
 const inp=ov.querySelector("#saL"),ok=ov.querySelector(".smb button");ok.onclick=()=>{const v=uParse(inp.value);if(!(v>0)){toast("長さを入れてください");return}ov.remove();R[i].l=v;save();render();if(T){build3D();T.dirty=true}toast(`${nm(i)} を ${fmt(v)}${U} にしました（↩️で戻せます）`)};
 setTimeout(()=>{inp.focus();inp.select()},150)}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("#selAct [data-sa],#selMini [data-sa]");if(!b)return;e.stopPropagation();const k=b.dataset.sa,R=LR(),i=sel;if(!R[i])return;
 if(k==="len"){saLen(i);return}
 R[i].t=normT(Math.round((normT(R[i].t)+(k==="r"?45:-45))/45)*45);save();render();if(T){build3D();T.dirty=true}},true);
function cvAsk(i){
 const R=LR();if(!cvCrank(i))return;const U=ezU(),sh=calc().out[i].shoe<0,R0=JSON.parse(JSON.stringify(R)),QQ=m=>[45,30,15].map(d=>cvPlanR(R0,i,d,cur().D,m)).filter(q=>q.ok).slice(0,3);if(!QQ(0).length&&!QQ(1).length&&!QQ(2).length){toast("45°・30°でも短すぎて曲げられません");return}
 const ORIG=R0,G0=GHOST;let PV=0;const back=()=>{if(!PV)return;PV=0;R.splice(0,R.length,...JSON.parse(JSON.stringify(ORIG)));GHOST=G0;if(T){build3D();T.dirty=true}};   /* 👀 変える前に3Dで試しに見る（2026-11-28 ユーザー） */
 const P=nm(i-1),N=nm(i+1),M=[["↔ 両側を半分ずつ（芯と芯）",`${P}と${N}を同じだけ縮める`],[`${N} はそのまま`,`${P}だけ縮める`],[`${P} はそのまま`,`${N}だけ縮める`]],
  ln=(q,m)=>`<div style="margin-top:6px;padding:8px 10px;border-radius:10px;background:#f1f5f9"><b>${q.deg}°</b>：${P} ${fmt(R0[i-1].l)} → <b style="${m===2?"":"color:#ea580c"}">${fmt(q.a)}</b>・${nm(i)} 斜め <b style="color:#dc2626">${fmt(q.L)}</b>・${N} ${fmt(R0[i+1].l)} → <b style="${m===1?"":"color:#ea580c"}">${fmt(q.b)}</b>${U}</div>`;
 const ov=sheetMsg(`<div id="cvTop"><b style="font-size:17px">↗ ${nm(i)} の差 ${fmt(R0[i].l)}${U} を${sh?"、90°では短すぎて曲げられません":" 90°のかわりに"}</b><div>45°（または30°）2回で曲げますか？（${P}〜${N}）</div><div style="font-weight:800;margin-top:8px">どこを縮める？</div><div id="cvM" style="display:flex;flex-direction:column;gap:6px;margin-top:4px"></div></div><div id="cvQ"></div><div id="cvFt" style="font-size:12.5px;color:#64748b;margin-top:6px">曲げの向き（回す角度）はそのまま・終わりの位置は同じです</div>`,[["やめる",()=>back()]]);
 const draw=m=>{ov.querySelector("#cvM").innerHTML=M.map((t,k)=>`<button data-m="${k}" style="min-height:46px;border-radius:12px;text-align:left;padding:6px 12px;font-size:14.5px;border:2px solid ${k===m?"#f97316":"#cbd5e1"};background:${k===m?"#fff7ed":"#fff"};color:#0f172a"><b>${k===m?"● ":"○ "}${t[0]}</b><small style="display:block;color:#64748b">${t[1]}</small></button>`).join("");
  /* 👀 3Dで見ている間は、説明（上の部分）をしまって3Dを見えるように（2026-11-28 ユーザー） */
  ov.querySelector("#cvTop").style.display=PV?"none":"";ov.querySelector("#cvFt").style.display=PV?"none":"";
  const Q=QQ(m);ov.querySelector("#cvQ").innerHTML=Q.length?(PV?`<div style="display:flex;align-items:center;gap:8px;margin-bottom:2px"><b style="flex:1;font-size:15px">👀 ${PV}°・${PV}°の形を3Dに出しています<small style="display:block;font-weight:600;color:#64748b">灰色＝今の形</small></b><button id="cvBk" style="min-height:44px;padding:0 12px;border-radius:12px;border:1.5px solid #94a3b8;background:#fff;font-weight:800;color:#334155">▲ 説明にもどる</button></div>`:Q.map(q=>ln(q,m)).join(""))+`<div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">${Q.map(q=>`<div style="display:flex;gap:8px"><button data-pv="${q.deg}" style="flex:1;min-height:48px;border-radius:12px;font-weight:800;font-size:14px;border:2px solid #f97316;background:${PV===q.deg?"#ffedd5":"#fff"};color:#9a3412">👀 3Dで見る</button><button data-d="${q.deg}" style="flex:2;min-height:48px;border-radius:12px;font-weight:800;font-size:15px;border:0;background:#f97316;color:#fff">↗ ${q.deg}°・${q.deg}°に変える</button></div>`).join("")}</div>`:`<div style="margin-top:8px;color:#dc2626;font-weight:700">⚠️ この縮め方だと短すぎて曲げられません。ほかの縮め方を選んでください</div>`;
  {const bk=ov.querySelector("#cvBk");if(bk)bk.onclick=()=>{back();ov.style.background="rgba(15,23,42,.55)";draw(m)}}
  ov.querySelectorAll("#cvM [data-m]").forEach(b=>b.onclick=()=>{back();ov.style.background="rgba(15,23,42,.55)";draw(+b.dataset.m)});
  ov.querySelectorAll("#cvQ [data-pv]").forEach(b=>b.onclick=()=>{const q=Q.find(x=>x.deg===+b.dataset.pv);back();GHOST={g:leg,rows:JSON.parse(JSON.stringify(ORIG))};cvSet(R,i,q);PV=q.deg;ov.style.background="rgba(15,23,42,.08)";if(T){build3D();T.dirty=true}draw(m);toast(`${q.deg}°・${q.deg}°にした時の形を3Dに出しています（灰色＝今の形）`)});
  ov.querySelectorAll("#cvQ [data-d]").forEach(b=>b.onclick=()=>{const q=Q.find(x=>x.deg===+b.dataset.d);ov.remove();back();ghostTake();cvSet(R,i,q);sel=i;save();render();if(T){build3D();T.dirty=true}toast(`${P}〜${N} を ${q.deg}° に変えました（↩️で元に戻せます）`)})};
 draw(0);
}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".cv45[data-cv]");if(!b)return;e.stopPropagation();e.preventDefault();cvAsk(+b.dataset.cv)},true);
/* 45°・30°・15°の曲げの後の行：上がる高さ（差）と前へ進む長さ（2026-11-03 ユーザー：45°の時の高さを出したい） */
/* ↗ 2本を斜め1本に（2026-11-04 ユーザー：→↑ を ↗ に・前は段ボールに書いて出していた）
   i 本目と i+1 本目（曲がった2本）を、i 本目の始まりから i+1 本目の終わりへの1本にする。前の曲げ（i-1 の終わり）・この曲げ・後ろの曲げの向き（t）は
   点の並びから計算し直す（曲げ方向を回すので、その先の曲げの向きも変わる）。曲げの角度は 15・30・45・90・180 のどれかになる時だけ */
const mjV={cr:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],nz:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return a.map(z=>z/l)},
 rot:(v,k,t)=>{const c=Math.cos(t),s=Math.sin(t),kv=mjV.cr(k,v),kd=mjV.dot(k,v);return v.map((_,j)=>v[j]*c+kv[j]*s+k[j]*kd*(1-c))}};
function mjBend(F,a,t){const{cr,nz,rot}=mjV,{d,u,r}=F,T=t*Math.PI/180,A=a*Math.PI/180,b=u.map((z,j)=>z*Math.cos(T)+r[j]*Math.sin(T)),d2=d.map((z,j)=>z*Math.cos(A)+b[j]*Math.sin(A));
 const ax=cr(d,d2),al=Math.hypot(...ax);if(!a)return F;if(al>1e-9){const k=ax.map(z=>z/al);return{d:nz(d2),u:rot(u,k,A),r:rot(r,k,A)}}return{d:nz(d2),u:u.map(z=>-z),r:r.map(z=>-z)}}
function mjFK(R){let F={d:[1,0,0],u:[0,1,0],r:[0,0,1]},p=[0,0,0];const P=[p],D=[];
 R.forEach((q,i)=>{D.push(F.d);p=p.map((z,j)=>z+F.d[j]*q.l);P.push(p);if(i<R.length-1&&q.a)F=mjBend(F,q.a,effT(i,R))});return{P,D}}
function mjPlan(i,x,y){const R=LR();if(i<1||i>=R.length-1)return null;const{P,D}=mjFK(R);
 const pn=P[i].map((z,j)=>z+D[i][j]*x+D[i+1][j]*y),dl=pn.map((z,j)=>z-P[i+2][j]),Q=[...P.slice(0,i+1),pn,...P.slice(i+3).map(q=>q.map((z,j)=>z+dl[j]))];
 const{dot,cr,nz,rot}=mjV;let F={d:[1,0,0],u:[0,1,0],r:[0,0,1]};const out=[];
 for(let k=0;k<Q.length-1;k++){const sg=Q[k+1].map((z,j)=>z-Q[k][j]),l=Math.hypot(...sg);if(l<1)return{bad:"斜めの長さが短すぎます"};const d1=F.d;let a=0,t=0;   // 今の向きは丸めた角度で曲げた後の本当の向き（ずれをためない）
  if(k<Q.length-2){const d2=nz(Q[k+2].map((z,j)=>z-Q[k+1][j])),c=Math.max(-1,Math.min(1,dot(d1,d2)));a=Math.acos(c)*180/Math.PI;
   if(a>0.3){const b=nz(d2.map((z,j)=>z-d1[j]*c));t=Math.atan2(dot(b,F.r),dot(b,F.u))*180/Math.PI;const sa=ANG.find(v=>Math.abs(v-a)<0.35);F=mjBend(F,sa!=null?sa:a,Math.round(t))}else a=0}
  out.push({l,a,t})}
 const N=[];for(let k=0;k<out.length;k++){const o=out[k],src=k<i?R[k]:k===i?null:R[k+1],ang=ANG.find(v=>Math.abs(v-o.a)<0.35);
  if(k===out.length-1){N.push(k===i?{...R[i+1],l:Math.round(o.l)}:{...src});continue}
  if(ang==null)return{bad:`${nm(k)} の曲げが ${Math.round(o.a)}° になるので、この形は斜めにできません（曲げられる角度にならない）`};
  if(src&&k!==i-1&&src.a===ang&&(ang===0||Math.abs(((o.t-effT(k<i?k:k+1,R))%360+540)%360-180)<0.6)){N.push({...src});continue}   // 変わらない曲げはそのまま
  N.push({l:k===i?Math.round(o.l):src.l,a:ang,t:normT(o.t),o:false})}
 return{N,L:Math.round(Math.hypot(...pn.map((z,j)=>z-P[i][j]))),x,y}}
let mjDeg=90;
function mjPlanA(i,x,y){const q=mjPlan(i,x,y);if(!q||q.bad)return q;q.ck=cvCrankR(q.N,i);q.deg=90;if(q.ck&&mjDeg!==90){const c=cvPlanR(q.N,i,mjDeg,cur().D);if(!c.ok){q.bad=`${mjDeg}°では短すぎて曲げられません`;return q}cvSet(q.N,i,c);q.deg=mjDeg;q.cv=c}return q}
/* できる所だけ（2026-11-28 ユーザー：できる所とできない所を判断して・できない所は出さない）：最後の配管は入れない（終わりの向きが変わるので・ユーザー：③④は無し・②③はいい）。今の長さで斜め1本にして、曲げが曲げられる角度になる時だけ */
function mjOk(i){const R=LR();if(i<1||i>=R.length-2||!R[i].a||!(R[i].l>0)||!(R[i+1].l>0))return false;try{const q=mjPlan(i,R[i].l,R[i+1].l);if(!q||q.bad)return false;const N=q.N,Rb=bR(cur().D),tg=a=>a?Rb*Math.tan(Math.min(a,90)*Math.PI/360):0;
  /* 曲げと曲げの間に、両方の曲がりの分（R×tan(角度/2)）のまっすぐが無い時もできない（2026-11-28 ユーザー：曲がりが重なって S の字になる） */
  for(let k=Math.max(0,i-1);k<=Math.min(N.length-1,i+1);k++){const need=(k>0?tg(N[k-1].a):0)+(k<N.length-1?tg(N[k].a):0);if(N[k].l+0.5<need)return false}
  return true}catch(e){return false}}
function mjBtn(i){const R=LR();if(i!==sel||!mjOk(i))return"";return`<button class="cv45 mj" data-mj="${i}" style="background:#2563eb">↗ ${nm(i)}と${nm(i+1)}を斜め1本に<span style="display:block;font-size:10.5px;font-weight:700;opacity:.85">長押しで形を見る（離すともどる）</span></button>`}
function mjAsk(i){const R=LR(),U=ezU(),x0=R[i].l,y0=R[i+1].l;
 const ov=sheetMsg(`<b style="font-size:17px">↗ ${nm(i)}と${nm(i+1)}を斜め1本にする</b>
  <div style="display:flex;gap:10px;margin:8px 0"><label style="flex:1;font-weight:800">${nm(i)}の向きに<input id="mjX" inputmode="numeric" value="${x0}" style="width:100%;height:44px;font-size:19px;font-weight:800;text-align:center;border:2px solid #94a3b8;border-radius:10px"></label><label style="flex:1;font-weight:800">${nm(i+1)}の向きに<input id="mjY" inputmode="numeric" value="${y0}" style="width:100%;height:44px;font-size:19px;font-weight:800;text-align:center;border:2px solid #94a3b8;border-radius:10px"></label></div>
  <div id="mjAw" style="display:none;margin:2px 0 8px"><div style="font-weight:800;font-size:13px;color:#475569">曲げの角度（90°が無理な時は45°・45°で）</div><div id="mjA" style="display:flex;gap:6px;margin-top:4px">${[90,45,30].map(d=>`<button type="button" data-d="${d}" style="flex:1;height:42px;border-radius:10px;font-weight:800;font-size:16px;border:2px solid #cbd5e1;background:#fff">${d}°</button>`).join("")}</div></div>
  <div id="mjR" style="font-size:15px"></div><div style="font-size:12.5px;color:#64748b;margin-top:4px">そのあとの配管は同じ向きのまま（寸法を変えた分だけずれる）。曲げの向き（回す角度）は自動で直します</div>`,[["↗ 斜め1本にする",()=>{const q=mjPlanA(i,uParse(ov.querySelector("#mjX").value)||0,uParse(ov.querySelector("#mjY").value)||0);if(!q||q.bad){toast(q?q.bad:"できません");return}
   ghostTake();R.splice(0,R.length,...q.N);sel=i;save();render();if(T){build3D();T.dirty=true}toast(`${nm(i)}を斜め ${fmt(q.N[i].l)}${U}${q.cv?"（"+q.deg+"°・"+q.deg+"°）":""} にしました（↩️で元に戻せます）`)},"#2563eb","#fff"],["やめる",null]]);
 mjDeg=90;
 const up=()=>{const q=mjPlanA(i,uParse(ov.querySelector("#mjX").value)||0,uParse(ov.querySelector("#mjY").value)||0),e=ov.querySelector("#mjR");
  const aw=ov.querySelector("#mjAw");aw.style.display=q&&(q.ck||mjDeg!==90)?"":"none";[...ov.querySelectorAll("#mjA button")].forEach(b=>{const on=+b.dataset.d===mjDeg;b.style.borderColor=on?"#2563eb":"#cbd5e1";b.style.background=on?"#dbeafe":"#fff";b.style.color=on?"#1d4ed8":"#0f172a"});
  if(!q){e.textContent="";return}if(q.bad){e.innerHTML=`<b style="color:#c2410c">⚠️ ${q.bad}</b>`;return}
  const N=q.N,ln=k=>`<div>${nm(k)}　<b>${fmt(N[k].l)}${U}</b>${N[k].a&&k<N.length-1?`　曲げ ${N[k].a}°・向き <b style="color:#dc2626">${dirName(N[k].t)}</b>`:""}</div>`;
  e.innerHTML=`<div style="font-size:16px">斜め <b style="font-size:22px;color:#dc2626">${fmt(q.L)}${U}</b>（${nm(i)}${fmt(q.x)}・${nm(i+1)}${fmt(q.y)}）</div>`+(q.cv?`<div style="font-size:13.5px;color:#c2410c;font-weight:800">${q.deg}°・${q.deg}°で：斜め ${fmt(q.L)} を差にして、行の長さは ${fmt(q.cv.L)}${U}（前後は 進み÷2 ずつ短く）</div>`:"")+ln(i-1)+ln(i)+(N[i+1]?ln(i+1):"")};
 ov.querySelector("#mjA").onclick=ev=>{const b=ev.target.closest("button");if(!b)return;mjDeg=+b.dataset.d;up()};
 ov.querySelectorAll("input").forEach(e=>{e.oninput=up;e.onfocus=()=>e.select()});up()}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest(".mj");if(!b)return;e.stopPropagation();e.preventDefault();if(MJPV&&MJPV.long){MJPV=null;return}MJPV=null;mjAsk(+b.dataset.mj)},true);
/* 👀 「斜め1本に」を押している間だけ、斜めにした形を3Dに出す（灰色の残像＝今の形）。長く押した時は離しても画面を開かない（2026-12-01 ユーザー） */
document.addEventListener("pointerdown",e=>{const b=e.target.closest&&e.target.closest(".mj");if(!b||!T||MJPV&&MJPV.on)return;if(MJPV)clearTimeout(MJPV.tm);const i=+b.dataset.mj;
 /* すぐには3Dを作り直さない（iPhone は作り直す間が長く、短く押しても指を離すのが遅れて押せなくなった）。0.3秒押したままなら形を出す＝長押し */
 const P={on:0,long:0,i};MJPV=P;P.tm=setTimeout(()=>{if(MJPV!==P)return;const R=LR(),q=(()=>{try{return mjPlanA(i,R[i].l,R[i+1].l)}catch(x){return null}})();if(!q||q.bad){MJPV=null;return}
  P.on=1;P.long=1;P.R=R;P.O=JSON.parse(JSON.stringify(R));P.G=GHOST;P.H=MJHL;GHOST={g:leg,rows:P.O};MJHL=null;R.splice(0,R.length,...q.N);try{build3D();T.dirty=true}catch(x){}},300)},true);
const mjPvEnd=e=>{const P=MJPV;if(!P)return;clearTimeout(P.tm);if(!P.on){if(!P.long)setTimeout(()=>{if(MJPV===P)MJPV=null},600);return}P.on=0;P.R.splice(0,P.R.length,...P.O);GHOST=P.G;MJHL=P.H;if(GHOST)delete GHOST.dd;try{build3D();T.dirty=true}catch(x){}setTimeout(()=>{try{selAct()}catch(x){}},30);setTimeout(()=>{if(MJPV===P)MJPV=null},600)};
["pointerup","pointercancel"].forEach(ev=>document.addEventListener(ev,mjPvEnd,true));
function ofsInf(i){const R=LR(),p=R[i-1],r=R[i];if(!p||!(p.a>0&&p.a<90)||(r.o&&r.a))return"";const th=p.a*Math.PI/180;return`<span>${RI("ofs")}差（高さ）<b>${fmt(r.l*Math.sin(th))}</b></span><span>進み<b>${fmt(r.l*Math.cos(th))}</b></span>`}
function ezUpd(){
 if(APP!=="bend")return;
 const rows=LR(),nb=rows.filter(r=>r.a).length,si=legSize(leg);
 $("#ezSzT").innerHTML=szShort(si)+"<small style=\"font-size:12px;font-weight:700;color:var(--sub)\">（"+SIZES[si][1]+"mm）</small>";
 $("#modeBtn").textContent=EZ?"⚙️ くわしく":"🔰 かんたん";
 const ab=$("#add");if(!ab.dataset.t0)ab.dataset.t0=ab.textContent;   // くわしい表示の元の文字
 ab.textContent=EZ?(nb?"＋ 次の曲げを追加":"＋ 曲げを作る"):ab.dataset.t0;
 $("#ezMore").hidden=!EZ||!nb;
 $("#ezSteps").innerHTML=`<span class="done">① サイズ ✓</span><span class="${nb?"done":"now"}">② 曲げを作る${nb?" ✓":""}</span><span class="${nb?"now":""}">③ 3Dで確認・保存</span>`;
 if(!EZ){$("#ezSum").innerHTML="";return}
 /* 3Dの上には、まとめは出さず、警告がある時だけ出す（曲げの位置・角度・長さは3Dのラベルと下の一覧で見る） */
 const c=calc(),L=[];
 const ng=c.out.findIndex(o=>o.shoe<0);
 if(ng>=0)L.push(`<span class="w">⚠️ ${nm(ng)} が短すぎて曲げられません</span>`+cvBtn(ng,c.out[ng]));
 if(c.tot>c.lim)L.push(`<span class="w">⚠️ 定尺（${fmt(c.lim)}${ezU()}）を超えています。つなぎが必要です</span>`);
 $("#ezSum").innerHTML=L.join("<br>");
}
function ezTop(){
 const n=DV.ez||1;
 return n===1?`${nm(DV.i)} の曲げ　<span style="color:#fde047">黄色</span>＝入力中の長さ`:n===2?`${nm(DV.i)} の曲げ　<span style="color:#fca5a5">赤</span>＝曲げた後（仮）`:n===3?(document.documentElement.dataset.solo?`${nm(DV.i)} の曲げ　どっちへ曲げる？`:`${nm(DV.i)} の曲げ　下は進む方向を向いて見た図`):`完成形　☝️回転　🤏拡大`;
}
/* ===== STEP 3 の全体図（全体＋拡大）。くわしい表示の向きを決める画面でも同じ物を出す =====
   新しい3D画面は作らない。同じ renderer・同じ3D（T.grp）を、全体図用のカメラで画面上側の枠にもう1回描くだけ。
   全体図に出すのはレイヤー1の物（冷媒配管・曲げ方向の矢印・曲げた後の配管の赤）。ラベル・ドレン・支持・模型は出ない。
   曲げのデータ・向きは拡大の画面と同じ（向きを選ぶと r.t が変わり、両方の3Dが同じように変わる）。確定は今までどおり「次へ」 */
let EZOV=true;try{EZOV=localStorage.getItem("pbm_ezov")!=="0"}catch(e){}
/* 全体図だけに出す配管（レイヤー1）。本物の配管は細くて全体図では見えないので、同じ線の上に太めの円柱を置く。
   色：曲げた後の配管＝赤（仮配管）、選んでいる所＝黄、ほか＝配管の色。数は配管の線の数だけなので軽い */
function ezOvSeg(pa,pb,col,sph,ext){
 const r=ext*0.012,len=pa.distanceTo(pb),mt=new THREE.MeshStandardMaterial({color:col,roughness:.5}),Y=new THREE.Vector3(0,1,0);
 const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,10,1),mt);
 m.position.copy(pa).add(pb).multiplyScalar(0.5);m.quaternion.setFromUnitVectors(Y,pb.clone().sub(pa).normalize());m.layers.set(1);T.grp.add(m);
 const s=new THREE.Mesh(new THREE.SphereGeometry(r,10,8),mt);s.position.copy(pb);s.layers.set(1);T.grp.add(s);
}
function ezOvOff(){
 if(!T)return;T.ovr=null;if(DV)DV.ovl=null;$("#dirOv").classList.remove("ovon");
 if(T.voff==="ov")ezCamOff();
 const f=$("#ezOvF");if(f)f.style.display="none";
}
/* 枠の位置：上の説明の下〜下の操作パネルの上 を、全体図（上）と拡大（下）に分ける */
function ezOvLayout(){
 if(!DV||(EZ&&DV.ez!==3)){ezOvOff();return}
 const sr=$("#stage").getBoundingClientRect(),tb=$("#dirTop").getBoundingClientRect().bottom-sr.top,bt=$("#dirOv .dirbot").getBoundingClientRect().top-sr.top;
 const W=T.w,H=T.h,av=bt-tb-12;
 $("#ezView").classList.toggle("small",av<230);
 if(!EZOV||av<230){ezOvOff();return}   // 拡大のみ／画面が小さすぎる時は拡大だけ（切替ボタンも隠す）
 /* 拡大のダイヤルは目印（天井・床）まで半径＋48 いる（全体図の時は目印を少し内側に描く）。最小の半径46でも入るように全体図の高さを決める */
 const oh=Math.round(Math.min(av*0.42,240,av-8-2*(46+48)));
 if(oh<80){ezOvOff();$("#ezView").classList.add("small");return}
 const y0=Math.round(tb+6),z0=y0+oh+8,z1=bt-6;
 const R=Math.round(clamp(Math.min(W*0.24,(z1-z0)/2-48),46,120)),cy=Math.round((z0+z1)/2);
 T.ovr={x:10,y:y0,w:W-20,h:oh};DV.ovl={R,cy};
 /* 拡大の3Dは、曲げ位置が全体図の下の真ん中に来るようにカメラの中心をずらす（カメラの位置・向きはそのまま） */
 const d=Math.round(cy-H/2);if(!(T.voff==="ov"&&T.cam.view&&T.cam.view.enabled&&T.cam.view.offsetY===-d))T.cam.setViewOffset(W,H,0,-d,W,H);T.voff="ov";
 const fr=(T.legFr&&T.legFr[DV.g]||[])[DV.i];if(fr){T.cam.updateMatrixWorld();const v=fr.c.clone().project(T.cam);DV.cx=(v.x*.5+.5)*W;DV.cy=(-v.y*.5+.5)*H}
 ezOvLegend();$("#dirOv").classList.add("ovon");   // くわしい表示：全体図を出している間は上の説明を1行に
 const f=$("#ezOvF");f.style.cssText=`display:block;left:${T.ovr.x}px;top:${y0}px;width:${T.ovr.w}px;height:${oh}px`;
 T.dirty=true;
}
/* カメラの中心のずらしを消す（全体図用・斜めから全体用のどちらも） */
function ezCamOff(){if(!T)return;T.voff=null;if(T.cam.view&&T.cam.view.enabled){T.cam.clearViewOffset();T.dirty=true}}
/* 斜めから見る向き（最初は、曲げ入力を開く前に見ていた向き。真上・真横すぎる時は斜めに寄せる） */
function ezView0(){if(!DV.mv)DV.mv={th:DV.cam.th,ph:clamp(DV.cam.ph,0.75,1.2)};return DV.mv}
function ezBasis(th,ph){const V=THREE.Vector3,bk=new V(Math.sin(ph)*Math.sin(th),Math.cos(ph),Math.sin(ph)*Math.cos(th)),rt=new V(0,1,0).cross(bk).normalize(),up=bk.clone().cross(rt);return{bk,rt,up}}
/* 配管の点がすべて入るカメラの距離と中心（th の向き1つ、tv＝縦の画角の tan、a＝横/縦） */
function ezFitOne(pts,th,ph,tv,a){
 const {bk,rt,up}=ezBasis(th,ph),c=new THREE.Vector3();pts.forEach(p=>c.add(p));c.multiplyScalar(1/pts.length);
 for(let k=0;k<2;k++){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;pts.forEach(p=>{const d=p.clone().sub(c),x=d.dot(rt),y=d.dot(up);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)});c.addScaledVector(rt,(x0+x1)/2).addScaledVector(up,(y0+y1)/2)}
 let dist=1;pts.forEach(p=>{const d=p.clone().sub(c),z=d.dot(bk);dist=Math.max(dist,Math.abs(d.dot(rt))/(tv*a)+z,Math.abs(d.dot(up))/tv+z)});
 return{c,dist};
}
function ezPts(segs){const pts=[];(segs||[]).forEach(sg=>{pts.push(sg.a,sg.b)});return pts}
/* 天井面・床面も入れて写す時の点。入りきらない時は、配管の 2/3 の大きさまで引いて写す（配管を優先・天井床は見える範囲で） */
function ezRoomPts(pts){const R=T.ezRoomY;if(!R||!pts.length)return null;const b=new THREE.Box3();pts.forEach(p=>b.expandByPoint(p));const c=b.getCenter(new THREE.Vector3());return pts.concat([new THREE.Vector3(c.x,R.fy,c.z),new THREE.Vector3(c.x,R.cy,c.z)])}
/* どの水平の向きに回しても入る距離（12方向で調べて一番遠い物）。中心は配管の箱の真ん中（回しても動かない） */
function ezFitAll(segs,ph,tv,a,noRoom){
 const pts=ezPts(segs);if(!pts.length)return null;
 if(!noRoom){const rp=ezRoomPts(pts);if(rp){const F0=ezFitAll(segs,ph,tv,a,true),F1=ezFitAll2(rp,ph,tv,a);return F1.dist<=F0.dist*1.25?F1:Object.assign({},F0,{dist:F0.dist*1.25})}}   // 全体図は小さいので引くのは 1.25 倍まで
 return ezFitAll2(pts,ph,tv,a,segs);
}
function ezFitAll2(pts,ph,tv,a,segs){
 const b=new THREE.Box3();pts.forEach(p=>b.expandByPoint(p));const c=b.getCenter(new THREE.Vector3());
 let dist=1;for(let k=0;k<12;k++){const {bk,rt,up}=ezBasis(k*Math.PI/6,ph);pts.forEach(p=>{const d=p.clone().sub(c),z=d.dot(bk);dist=Math.max(dist,Math.abs(d.dot(rt))/(tv*a)+z,Math.abs(d.dot(up))/tv+z)})}
 dist=Math.max(dist,(T.ext||1000)*0.05)*1.03;
 return{segs:T.segs,ph,a,c,dist};
}
/* かんたん表示の STEP 1・2・4：斜めから配管全体（入力中の物・追加する物も入る）。上の説明バーと下の入力パネルの間に収める。
   カメラだけを動かす（配管の座標・向きのデータは変えない）。force でない時は、はみ出す・小さすぎる時だけ距離を変える */
function ezFitMain(force){
 if(!T||!DV)return;
 const pts=ezPts(T.segs);if(!pts.length)return;
 const sr=$("#stage").getBoundingClientRect(),tb=$("#dirTop").getBoundingClientRect().bottom-sr.top,bt=$("#dirOv .dirbot").getBoundingClientRect().top-sr.top;
 const W=T.w,H=T.h,top=Math.max(0,tb+8),bot=Math.min(H,bt-8),rh=Math.max(60,bot-top);
 if(DV.ez===4&&!force&&DV.fit4)return;   // STEP 4 は自由に回せるので、入った後は合わせ直さない
 const mv=ezView0(),tv=Math.tan(T.cam.fov*Math.PI/360)*(rh/H)*0.84;let F=ezFitOne(pts,mv.th,mv.ph,tv,(W-24)/rh);
 {const rp=ezRoomPts(pts);if(rp){const F1=ezFitOne(rp,mv.th,mv.ph,tv,(W-24)/rh);F=F1.dist<=F.dist*1.5?F1:{c:F.c,dist:F.dist*1.5}}}   // 天井・床も入るなら入れる。入りきらない時は少し引くだけ（配管優先）
 let dist=F.dist;if(!force&&DV.mdist&&dist<=DV.mdist&&dist>=DV.mdist*0.6)dist=DV.mdist;   // ちょっとの変化では大きさを変えない
 DV.mdist=dist;if(DV.ez===4)DV.fit4=1;
 T.custom=null;T.tg.copy(F.c);T.th=mv.th;T.ph=mv.ph;T.dist=dist;
 const d=Math.round((top+bot)/2-H/2);T.cam.setViewOffset(W,H,0,-d,W,H);T.voff="main";   // 入る所の真ん中に写す
 T.dirty=true;
}
/* ===== かんたん表示の天井面・床面（表示用。st には何も書かない・計算に使わない）=====
   床：配管の床からの高さが分かる時（地面と天井の設定の基準が「起点・配管・機器」、または2方向カセットがある）はその位置。分からない時は仮の位置。
   天井：天井高の設定がある時（地面と天井の設定で天井を表示、または2方向カセットの天井面）はその値。無い時は仮に 2,200。
   高さが分からない時は「仮」と書き、離隔の数字は出さない。全体図（レイヤー1）にも出す。世界の上下（y）に水平に置くので、全体図を回しても水平 */
let EZROOM=true;try{EZROOM=localStorage.getItem("pbm_ezroom")!=="0"}catch(e){}
const EZ_CH0=2200;   // 仮の天井高（表示だけ）
function ezRoom(GY,CY,c2,ext,ov){   // ov：くわしい表示の全体図だけ（レイヤー1だけ・大きい画面には出さない・床に方眼）
 const pts=ezPts(T.segs);if(!pts.length)return;
 const V=THREE.Vector3,b=new THREE.Box3();pts.forEach(p=>b.expandByPoint(p));
 const known=GY!==null&&(st.gnd.mode!=="auto"||c2);   // 床からの高さが分かる
 const chSet=CY!==null&&GY!==null?CY-GY:st.gnd.c?st.gnd.ch:null;   // 天井高の設定（無ければ null）
 const CH=chSet||EZ_CH0;
 let fy,cy;
 if(known){fy=GY;cy=CY!==null?CY:GY+CH}
 else{const sp=b.max.y-b.min.y;if(sp+200<=CH){fy=(b.min.y+b.max.y)/2-CH/2}else fy=b.min.y-100;cy=Math.max(fy+CH,b.max.y+100)}
 let c=b.getCenter(new V()),sz=b.getSize(new V()),size=Math.max(sz.x,sz.z)*1.4+1500;
 if(ov&&DV){const R0=DV.rmL;if(R0&&R0.n===LR().length){fy=R0.fy;cy=R0.cy;c=R0.c.clone();size=Math.max(size,R0.size)}else DV.rmL={n:LR().length,fy,cy,c:c.clone(),size:size*1.3}}   // 向きを決めている間は床・天井を動かさない（2026-11-17 ユーザー：全体図も一緒に動いて分かりにくい）
 const lab1=(txt,y,bg,fg)=>{const s=label(txt,ext*0.04,bg,fg);s.position.set(b.min.x,y,c.z);s.userData.cat="room";pxl(s,17,{t:"up",dn:y!==fy});T.grp.add(s)};
 [[fy,0xd1d5db,0x9ca3af,.28],[cy,0xbfdbfe,0x60a5fa,.18]].forEach(([y,col,ecol,op])=>{
  const g=new THREE.PlaneGeometry(size,size),pl=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:op,side:THREE.DoubleSide,depthWrite:false}));
  pl.rotation.x=-Math.PI/2;pl.position.set(c.x,y,c.z);pl.renderOrder=-2;pl.userData.room=1;if(ov){pl.layers.set(1);pl.material.opacity=op*1.6}else pl.layers.enable(1);T.grp.add(pl);
  const ed=new THREE.LineSegments(new THREE.EdgesGeometry(g),new THREE.LineBasicMaterial({color:ecol,transparent:true,opacity:.8}));
  ed.rotation.x=-Math.PI/2;ed.position.copy(pl.position);ed.userData.room=1;if(ov)ed.layers.set(1);else ed.layers.enable(1);T.grp.add(ed);
 });
 if(ov){const gr=new THREE.GridHelper(size,12,0x6b7280,0xb6bcc6);gr.position.set(c.x,fy+1,c.z);gr.userData.room=1;gr.layers.set(1);T.grp.add(gr)}   // 全体図の床は方眼で床らしく
 const ft=known?"床・地面":"床・地面（仮の位置）";
 const ct=known&&chSet?"天井（床から "+fmt(CH)+"）":known?"天井（仮・床から "+fmt(CH)+"）":chSet?"天井（仮の位置・天井高 "+fmt(CH)+"）":"天井（仮の位置）";
 if(!ov){lab1(ft,fy,"#f3f4f6f2","#374151");lab1(ct,cy,"#dbeafef2","#1e3a8a")}
 T.ezRoomY={fy,cy,known,ch:CH,chSet:!!chSet,ft,ct,ov:!!ov};   // 全体図の説明・確認用
}
function ezRoomSet(on){EZROOM=on;try{localStorage.setItem("pbm_ezroom",on?"1":"0")}catch(e){}[...document.querySelectorAll(".ezroomb")].forEach(b=>b.classList.toggle("on",on));if(T){build3D();T.dirty=true;if(DV&&DV.ez===3){T.ovFit=null;drawDial()}}}
/* 全体図の枠の説明：天井・床（3Dの中の文字は全体図では小さすぎるので枠に書く） */
function ezOvLegend(){const e=$("#ezOvRoom");if(!e)return;const R=T&&T.ezRoomY;e.style.display=R?"":"none";if(R)e.innerHTML=`<i style="background:#9ca3af"></i>${R.ft}　<i style="background:#60a5fa"></i>${R.ct}`}
/* ラベルなどの出し分け（かんたん表示の曲げ入力中）：寸法は入力中の曲げの前後だけ、角度は今の曲げだけ。向きの矢印・目印は STEP 3 だけ */
function ezDvFilter(){
 T.grp.children.forEach(o=>{const u=o.userData||{};
  if(u.lab)o.visible=u.cat==="room"||u.g===DV.g&&((u.cat==="dim"&&(u.ri===DV.i||u.ri===DV.i+1))||(u.cat==="ang"&&u.ri===DV.i));
  else if(u.ezk)o.visible=DV.ez===3;
 });
}
function ezOvHit(e){const r=T&&T.ovr;if(!r)return false;const sr=$("#stage").getBoundingClientRect(),x=e.clientX-sr.left,y=e.clientY-sr.top;return x>=r.x&&x<=r.x+r.w&&y>=r.y&&y<=r.y+r.h}
function ezOvRender(rd,H){
 const r=T.ovr;
 if(!T.ocam){T.ocam=new THREE.PerspectiveCamera(40,1,1,1e6);T.ocam.layers.set(1);T.sc.traverse(o=>{if(o.isLight)o.layers.enable(1)})}
 /* 配管だけが枠に入るように合わせる。向き：開く前に見ていた向き（左右スワイプで水平に回せる・上下の角度は固定）。
    距離は「どの向きに回しても入る」ように決めて、配管が変わった時だけ計算し直す（回している間に大きさが変わらない） */
 const oc=T.ocam,a=r.w/r.h,mv=ezView0(),th=DV.oth!=null?DV.oth:mv.th,ph=mv.ph;
 const F=T.ovFit&&T.ovFit.segs===T.segs&&T.ovFit.a===a&&T.ovFit.ph===ph?T.ovFit:(T.ovFit=ezFitAll(T.segs,ph,Math.tan(oc.fov*Math.PI/360)*0.9,a));
 if(!F)return;
 /* 向きを決めている間は全体図の真ん中・大きさを止める（配管の形が変わるたびに動いて分かりにくい・2026-11-17 ユーザー）。はみ出しそうな時だけ広げる */
 let L=DV.ovL;if(!L||L.a!==a||L.ph!==ph)L=DV.ovL={a,ph,c:F.c.clone(),dist:F.dist*1.1};else if(F.dist+F.c.distanceTo(L.c)*1.2>L.dist){L.c=F.c.clone();L.dist=F.dist*1.15}   // 少しの向きの変化では動かさない・はみ出す時だけ広げる（回る範囲ぜんぶの広さは小さすぎた・2026-11-17 ユーザー）
 const bk=ezBasis(th,ph).bk,up=ezBasis(th,ph).up;
 oc.aspect=a;oc.near=L.dist*0.02;oc.far=L.dist*20;oc.updateProjectionMatrix();
 oc.up.copy(up);oc.position.copy(L.c).addScaledVector(bk,L.dist);oc.lookAt(L.c);oc.updateMatrixWorld();
 const y=H-r.y-r.h;
 rd.setViewport(r.x,y,r.w,r.h);rd.setScissor(r.x,y,r.w,r.h);rd.setScissorTest(true);
 rd.setClearColor(0xf8fafc,1);rd.clear(true,true,false);
 rd.autoClear=false;rd.render(T.sc,oc);
 {const g=Math.round(Math.min(84,r.h*0.42));T.gcam.position.copy(oc.position).sub(L.c).normalize().multiplyScalar(5.6);T.gcam.up.copy(oc.up);T.gcam.lookAt(0,0,0);rd.setViewport(r.x+r.w-g-4,y+4,g,g);rd.setScissor(r.x+r.w-g-4,y+4,g,g);rd.clearDepth();rd.render(T.gs,T.gcam)}   // 全体図にも「上・右・前」の矢印（右下・2026-11-17 ユーザー）
 rd.autoClear=true;
 rd.setClearColor(0x000000,0);rd.setScissorTest(false);rd.setViewport(0,0,T.w,H);
}
/* 曲げ入力を1段ずつ：1 長さ → 2 角度 → 3 向き → 4 確認 */
function ezStep(n){
 if(!DV)return;
 const was=DV.ez;DV.ez=n;$("#dirOv").dataset.ez=n;
 if(n!==1)DV.hl=DV.i;else if(DV.hl==null)DV.hl=DV.i;   // 強調：STEP 1 は入力中の長さ、ほかは今の曲げ
 if(n!==3)ezOvOff();
 build3D();   // 段ごとの色（STEP 2 の仮配管）とラベルの出し分け
 const rows=LR(),i=DV.i,r=rows[i],nx=rows[i+1],U=ezU();
 const Q=[null,["長さを入れる","曲げる前と後の長さを入力してください"],["曲げる角度を選ぶ","赤＝曲げた後の配管（向きは次のSTEPで決めます。今は仮に「"+dirName(DV.t)+"」）"],["曲げる向きを選ぶ",document.documentElement.dataset.solo?"下の矢印をタップ。上の小さい図で形を確かめる":"矢印をタップ。ななめは画面の赤い丸を指で回す"],["確認する","上の3Dは指で回して見られます"]][n];
 $("#ezQ").innerHTML=`<small>STEP ${n} / 4</small><b>${Q[0]}</b><span>${Q[1]}</span>`;
 $("#ezBack").textContent=n===1?"✕ やめる":"◀ 戻る";
 $("#ezNext").textContent=n<4?"次へ ▶":(DV.add?"✅ これで作る":"✅ これで決定");
 if(n===4){
  const o=calc(DV.g).out[i];
  $("#ezConf").innerHTML=`<div class="ln"><span>${nm(i)} 曲げる前</span><b>${fmt(r.l)}${U}</b></div>`+(nx?`<div class="ln"><span>${nm(i+1)} 曲げた後</span><b>${fmt(nx.l)}${U}</b></div>`:"")+`<div class="ln"><span>曲げる角度</span><b>${r.a}°</b></div>`+(nx&&r.a>0&&r.a<90?`<div class="ln"><span>${r.a}°で上がる高さ（差）</span><b>${fmt(nx.l*Math.sin(r.a*Math.PI/180))}${U}</b></div><div class="ln"><span>前へ進む長さ</span><b>${fmt(nx.l*Math.cos(r.a*Math.PI/180))}${U}</b></div>`:"")+`<div class="ln"><span>曲げる向き</span><b>${dirName(DV.t)}</b></div>`+
   `<div class="ln"><span>印の位置（シュー）</span><b>${fmt(o.shoe)}${U}</b></div><div class="ln"><span>曲げで縮む長さ（引き）</span><b>${fmt(o.back)}${U}</b></div>`+
   (o.shoe<0?`<div class="w">⚠️ 長さが短すぎて、この角度では曲げられません。「戻る」で長さを長くしてください</div>`:"")+
   `<div class="nt">シュー＝曲げ始めの印をつける位置。数字は目安です。</div>`;
 }
 /* カメラは下のパネルの文字を入れた後に合わせる（パネルの高さで写す範囲が決まるため） */
 if(n===3){ezCamOff();placeDirCam()}else ezFitMain(n===4||was===3||!was);   // STEP 3 は今までの拡大、ほかは斜めから全体
 drawDial();
}
if(APP==="bend"){
 $("#ezSz").appendChild($("#sz"));
 const moveSz=()=>{if(EZ)$("#ezSz").appendChild($("#sz"));else $(".top").insertBefore($("#sz"),$("#ezSz"))};moveSz();
 window.setMode=m=>{
  EZ=m==="easy";try{localStorage.setItem("pbm_mode",EZ?"easy":"pro")}catch(e){}
  if(EZ&&document.body.classList.contains("drmode")){const b=document.querySelector('#mtog [data-m="ref"]');if(b)b.click()}   // 表示だけ冷媒に戻す
  document.documentElement.dataset.mode=EZ?"easy":"pro";moveSz();render();
 };
 $("#modeBtn").onclick=()=>{setMode(EZ?"pro":"easy");toast(EZ?"かんたん表示にしました（入れた曲げはそのまま）":"くわしい表示にしました。上の「❓」の中の「🔰 かんたん表示にする」でいつでも戻せます")};
 $("#ezNext").onclick=()=>{
  if(!DV)return;const n=DV.ez||1,r=LR()[DV.i];
  if(n===1&&!(r.l>0)){toast("長さを入れてください");$("#dirL1").focus();return}
  if(n<4){if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();ezStep(n+1);return}
  const add=DV.add;closeDirView(true);toast(add?"曲げを作りました。3Dで形を確かめてください":"曲げを直しました");
 };
 $("#ezBack").onclick=()=>{if(!DV)return;const n=DV.ez||1;if(n===1)closeDirView(false);else ezStep(n-1)};
 {let od=null;const ov=$("#dirOv");
  ov.addEventListener("pointerdown",e=>{if(!DV||(EZ&&DV.ez!==3)||!ezOvHit(e)||e.target.closest("#ezOvR,.ezroomb"))return;od={x:e.clientX,id:e.pointerId};try{ov.setPointerCapture(e.pointerId)}catch(x){}});
  ov.addEventListener("pointermove",e=>{if(!od||e.pointerId!==od.id||!DV)return;const dx=e.clientX-od.x;od.x=e.clientX;DV.oth=(DV.oth!=null?DV.oth:ezView0().th)-dx*0.01;T.dirty=true});   // カメラだけ回す（向きの選択・配管は変わらない）
  const end=()=>{od=null};ov.addEventListener("pointerup",end);ov.addEventListener("pointercancel",end);
  $("#ezOvR").onclick=()=>{if(DV){DV.oth=null;T.dirty=true}};}
 document.querySelectorAll(".ezroomb").forEach(b=>{b.classList.toggle("on",EZROOM);b.onclick=e=>{e.stopPropagation();ezRoomSet(!EZROOM)}});
 const ovSeg=()=>[...$("#ezView").children].forEach(b=>b.classList.toggle("on",(b.dataset.v==="1")===EZOV));ovSeg();
 $("#ezView").onclick=e=>{const b=e.target.closest("button");if(!b||!DV)return;EZOV=b.dataset.v==="1";try{localStorage.setItem("pbm_ezov",EZOV?"1":"0")}catch(x){}ovSeg();
  if(!EZOV)ezOvOff();placeDirCam();drawDial()};
 [...$("#ezDirs").children].forEach(b=>b.onclick=()=>{if(!DV)return;DV.t=+b.dataset.t;applyDV();drawDial()});
 ["#dirL1","#dirL2"].forEach(q=>{const e=$(q);e.setAttribute("enterkeyhint","next");e.addEventListener("keydown",ev=>{if(EZ&&ev.key==="Enter"){ev.preventDefault();$("#ezNext").click()}})});
 $("#ezFix").onclick=()=>{
  const rows=LR();let i=rows[sel]&&rows[sel].a?sel:-1;
  if(i<0)for(let k=rows.length-1;k>=0;k--)if(rows[k].a){i=k;break}
  if(i<0||!T){toast("直す曲げがありません。下の一覧の数字を直接直すこともできます");return}
  sel=i;openDirView(i);
 };
 $("#ezGuide").onclick=()=>openGuide();
 $("#ezSave").onclick=()=>{openCloud();toast("名前を付けて「💾 保存」を押してください")};
 $("#ezPro").onclick=()=>{setMode("pro");toast("くわしい表示にしました。上の「❓」の中の「🔰 かんたん表示にする」でいつでも戻せます")};
 /* iPhoneのキーボード：出ている間は、入力の欄と「次へ」をキーボードの上に出す */
 if(window.visualViewport){const kb=()=>{const v=visualViewport;document.documentElement.style.setProperty("--kb",Math.max(0,Math.round(innerHeight-v.height-v.offsetTop))+"px")};visualViewport.addEventListener("resize",kb);visualViewport.addEventListener("scroll",kb)}
 if(IN())document.documentElement.classList.add("inch");
}

/* 長さと配管サイズの表（材料・ガス充填量用） */
function kindSeg(box,after){
 const sg=document.createElement("div");sg.className="seg";sg.style.marginBottom="8px";
 [["液","💧 液管"],["ガス","💨 ガス管"]].forEach(([k,n])=>{const b=document.createElement("button");b.textContent="曲げているのは "+n;b.className=drawnKind()===k?"on":"";
  b.onclick=()=>{if(drawnKind()===k)return;
   const ids=legIds(),old=ids.map(g=>legLG(g));st.info.kind=k;
   ids.forEach((g,i)=>{const o=g==="m"?st:legObj(g),z=old[i];if(k==="液"){o.s=z.liq;o.ps=z.gas}else{o.s=z.gas;o.ps=z.liq}});
   save();render();after()};sg.appendChild(b)});
 box.appendChild(sg);
}
function renderTable(){
 const box=$("#tblBody");box.innerHTML="";try{if(typeof mtBtn==="function")mtBtn()}catch(e){}
 if(APP!=="bend")kindSeg(box,renderTable);   // 曲げ共有は「曲げているのは液管／ガス管」を出さない（2026-12-04 ユーザー：曲げるのはほぼガス管）
 const t=document.createElement("table");t.className="tbl";
 t.innerHTML="<tr><th>配管</th><th style='text-align:right'>長さ</th><th>💧 液管</th><th>💨 ガス管</th></tr>";
 let tot=0;const byL={},byG={};
 legIds().forEach(g=>{
  const len=legLen(g),sz=legLG(g);tot+=len;byL[sz.liq]=(byL[sz.liq]||0)+len;byG[sz.gas]=(byG[sz.gas]||0)+len;
  const tr=document.createElement("tr");
  tr.innerHTML=`<td><i class="dot" style="background:${legColor(g)}"></i>${legName(g)}</td><td class="n">${fmtM(len)}</td><td></td><td></td>`;
  tr.children[2].appendChild(szSelect(sz.liq,v=>{setLegKind(g,"液",v);save();render();renderTable()}));
  tr.children[3].appendChild(szSelect(sz.gas,v=>{setLegKind(g,"ガス",v);save();render();renderTable()}));
  t.appendChild(tr);
 });
 const tr=document.createElement("tr");tr.className="tot";tr.innerHTML=`<td>合計（全体）</td><td class="n">${fmtM(tot)}</td><td colspan="2" style="font-size:12px;color:var(--sub)">液管・ガス管 各 ${fmtM(tot)}</td>`;t.appendChild(tr);
 box.appendChild(t);
 const sum=(title,obj)=>{const d=document.createElement("div");d.innerHTML=`<div class="ctitle">${title}</div>`;
  const tb=document.createElement("table");tb.className="tbl";
  Object.keys(obj).map(Number).sort((a,b)=>a-b).forEach(i=>{tb.insertAdjacentHTML("beforeend",`<tr><td>${szN(i)}</td><td class="n">${fmtM(obj[i])}</td><td class="n" style="color:var(--sub)">${fmt(obj[i])}mm</td></tr>`)});
  d.appendChild(tb);box.appendChild(d)};
 sum("💧 液管サイズ別の長さ（追加充填量の計算に）",byL);
 sum("💨 ガス管サイズ別の長さ",byG);
 box.insertAdjacentHTML("beforeend",'<div class="note">長さは各行の長さ（曲げの角から角まで）の合計です。曲げている配管のサイズは上のプルダウンと同じで、もう片方のサイズはここで選べます。</div>');
}
/* 長さだけ先にメモ → あとで角度を1か所ずつ決める（曲げ共有だけ。行は今までと同じ {l,a,t,o}、角度を決めるまでは直管 a:0） */
let LFQ=null;   // 角度決めの順番 {q:[行の番号],n,k}
function lfUpd(){if(APP!=="bend")return;const b=$("#lfAng");if(!b)return;const n=LR().slice(0,-1).filter(r=>!r.a).length;b.hidden=!n||!T;b.innerHTML='<i class="ic ic-ag"></i>角度 '+n}
function lfStart(from){
 const rows=LR(),q=[];for(let i=Math.max(0,from);i<rows.length-1;i++)if(!rows[i].a)q.push(i);
 if(!q.length){toast("角度を決める所がありません（長さを2つ以上入れてください）");return}
 if(!T){toast("3Dが使えません");return}
 LFQ={q,n:q.length,k:0};sel=q[0];render();toast(nm(q[0])+" と "+nm(q[0]+1)+" の間の曲げ（1 / "+q.length+"）");setTimeout(()=>openDirView(q[0]),60);
}
function lfNext(ok){
 const Q=LFQ;if(!Q)return;
 if(!ok){LFQ=null;lfUpd();setTimeout(()=>toast("角度決めを止めました。のこりは「📐 角度を決める」からいつでも"),50);return}
 Q.q.shift();Q.k++;
 if(!Q.q.length){LFQ=null;lfUpd();setTimeout(()=>toast("✅ 全部の角度を決めました"),50);return}
 const i=Q.q[0];setTimeout(()=>{if(LFQ!==Q||DV)return;toast(nm(i)+" と "+nm(i+1)+" の間の曲げ（"+(Q.k+1)+" / "+Q.n+"）");openDirView(i)},900);
}
if(APP==="bend"){
 let lfM="add";
 const ov=$("#lfOv"),list=$("#lfList");
 const rowsEl=()=>[...list.querySelectorAll("input")];
 const lab=()=>rowsEl().forEach((e,k)=>{e.parentElement.querySelector("b").textContent=(k+1)+"本目"});
 const addIn=v=>{const d=document.createElement("div");d.className="lfrow";d.innerHTML=`<b></b><input inputmode="numeric" pattern="[0-9]*" enterkeyhint="next" aria-label="長さ" placeholder="${UNIT==="in"?"inch":"mm"}"><button aria-label="消す">✕</button>`;
  const inp=d.querySelector("input");if(v)inp.value=v;
  inp.addEventListener("keydown",e=>{if(e.key!=="Enter")return;e.preventDefault();const a=rowsEl(),k=a.indexOf(inp);if(k<a.length-1)a[k+1].focus();else if(inp.value.trim())addIn("").focus()});
  d.querySelector("button").onclick=()=>{if(rowsEl().length>1)d.remove();else inp.value="";lab()};
  list.appendChild(d);lab();return inp};
 const setM=m=>{lfM=m;[...$("#lfMode").children].forEach(b=>b.classList.toggle("on",b.dataset.v===m))};
 [...$("#lfMode").children].forEach(b=>b.onclick=()=>setM(b.dataset.v));
 const empty=()=>LR().every(r=>!(r.l>0));
 $("#lfOpen").onclick=()=>{list.innerHTML="";const e=empty();$("#lfMode").style.display=e?"none":"";setM(LR().length<2&&!LR()[0].a?"new":"add");/* 曲げがまだ無い時は作り直すが先 */ov.classList.add("on");setTimeout(()=>addIn("").focus(),50)};
 const close=()=>ov.classList.remove("on");
 $("#lfClose").onclick=close;ov.addEventListener("click",e=>{if(e.target===ov)close()});
 $("#lfPlus").onclick=()=>addIn("").focus();
 const apply=()=>{
  const L=rowsEl().map(e=>uParse(e.value)||0).filter(v=>v>0);
  if(!L.length){toast("長さを入れてください");rowsEl()[0].focus();return null}
  const rows=LR(),nw=L.map(l=>({l:Math.round(l),a:0,t:0,o:false}));
  let from;
  if(empty()||lfM==="new"){rows.splice(0,rows.length,...nw);from=0}
  else{from=rows.length-1;rows.push(...nw)}   // 今の最後の配管の先に曲げを入れて続ける
  sel=rows.length-1;save();close();render();if(T){T.dirty=true;fitT(true)}
  return {from,n:L.length};
 };
 $("#lfSave").onclick=()=>{const r=apply();if(r)toast(r.n+"本の長さをメモしました。角度は「📐 角度を決める」から")};
 $("#lfGo").onclick=()=>{const r=apply();if(r)setTimeout(()=>lfStart(r.from),400)};
 $("#lfAng").onclick=()=>lfStart(0);
}
function openTable(){renderTable();$("#tblOv").classList.add("on")}
$("#chip").addEventListener("click",()=>openTable());
$("#chip").style.cursor="pointer";
$("#closeTbl").onclick=()=>$("#tblOv").classList.remove("on");
$("#tblOv").addEventListener("click",e=>{if(e.target.id==="tblOv")$("#tblOv").classList.remove("on")});
/* 支持の集計（バンドのサイズ用） */
let supTab="sum";
function renderSupSum(){
 const box=$("#supSum");box.innerHTML="";
 if(!st.sup.on){box.innerHTML='<div class="note">支持が「隠す」になっています。「表示する」にすると集計が出ます。</div>';return}
 kindSeg(box,()=>{renderSupSum();updSupUI()});
 const ds=legDirs(),t=document.createElement("table");t.className="tbl";
 t.innerHTML="<tr><th>配管</th><th>💧 液管</th><th>💨 ガス管</th><th style='text-align:right'>横</th><th style='text-align:right'>縦</th></tr>";
 let H=0,V=0;const byL={},byG={},byP={};
 const addTo=(o,k,x)=>{o[k]=o[k]||{h:0,v:0};o[k].h+=x.h;o[k].v+=x.v};
 legIds().forEach(g=>{const x=supHV(g,ds),sz=legLG(g);H+=x.h;V+=x.v;addTo(byL,sz.liq,x);addTo(byG,sz.gas,x);addTo(byP,sz.liq+"/"+sz.gas,x);
  t.insertAdjacentHTML("beforeend",`<tr><td><i class="dot" style="background:${legColor(g)}"></i>${legName(g)}</td><td>${szN(sz.liq)}</td><td>${szN(sz.gas)}</td><td class="n">${x.h}</td><td class="n">${x.v}</td></tr>`)});
 t.insertAdjacentHTML("beforeend",`<tr class="tot"><td colspan="3">合計 ${H+V}箇所</td><td class="n">${H}</td><td class="n">${V}</td></tr>`);
 box.appendChild(t);
 box.insertAdjacentHTML("beforeend",'<div class="note">🔴 横の支持（横走り管）／🟣 縦の支持（立て管）。3Dの輪っかも同じ色です。</div>');
 const sec=(title,obj,lab)=>{let h=`<div class="ctitle">${title}</div><table class="tbl"><tr><th>サイズ</th><th style='text-align:right'>横</th><th style='text-align:right'>縦</th></tr>`;
  Object.keys(obj).sort((a,b)=>parseInt(a)-parseInt(b)).forEach(k=>{const x=obj[k];if(x.h||x.v)h+=`<tr><td>${lab(k)}</td><td class="n">${x.h}</td><td class="n">${x.v}</td></tr>`});box.insertAdjacentHTML("beforeend",h+"</table>")};
 sec("🔗 液管とガス管を共吊りする時（組み合わせ別）",byP,k=>{const [a,b]=k.split("/").map(Number);return "💧"+szN(a)+" ＋ 💨"+szN(b)});
 sec("💧 液管サイズ別（別々に吊る時）",byL,k=>szN(+k));
 sec("💨 ガス管サイズ別（別々に吊る時）",byG,k=>szN(+k));
 box.insertAdjacentHTML("beforeend",'<div class="note">縦管＝上下に立ち上がる直管（傾きが約53°より急なもの）。もう片方の配管サイズは「📋 長さと配管サイズ」の表で変えられます。</div>');
}
function showSupTab(){[...$("#supTab").children].forEach(b=>b.classList.toggle("on",b.dataset.v===supTab));$("#supSum").style.display=supTab==="sum"?"":"none";$("#supRule").style.display=supTab==="rule"?"":"none";if(supTab==="sum")renderSupSum()}
$("#supTab").onclick=e=>{const b=e.target.closest("button");if(!b)return;supTab=b.dataset.v;showSupTab()};
/* 地面の設定 */
const GMODES=[["auto","🤖 自動（いちばん低い所が地面）"],["start","🟢 起点の高さで決める"],["unit","🏠 室内機の下面の高さで決める"],["pipe","📏 配管の高さで決める"]];
function openGndSheet(){renderGndSheet();$("#gndOv").classList.add("on")}
function gndChanged(merge){save(merge);if(T){build3D();T.dirty=true}}
function renderGndSheet(){
 const G=st.gnd;
 [...$("#ceilOn").children].forEach(b=>b.classList.toggle("on",(b.dataset.v==="1")===G.c));
 {const i=$("#ceilH");if(document.activeElement!==i)i.value=uVal(G.ch)}
 $("#ceilNote").textContent=UNIT_KEYS.length&&Object.keys(st.units).some(k=>st.units[k]==="cas2")?"メーカー機種（天カセ）がある時（高さの決め方が「自動」）は、天カセの天井面＝天井に合わせて、地面は天井高さぶん下に置きます。ネコの高さは機種ごとの図面の値です。ネコの高さは文字の表示設定か、3Dの何もない所を2回タップでオンオフできます。":"天井は青い半透明で表示します。3Dの何もない所を2回タップ →「📐 天井の高さ」でも変えられます。";
 [...$("#gndOn").children].forEach(b=>b.classList.toggle("on",(b.dataset.v==="1")===G.on));
 const mb=$("#gndMode");mb.innerHTML="";
 GMODES.forEach(([k,n])=>{const b=document.createElement("button");b.className="ubtn";b.style.cssText="width:100%;height:48px;margin-bottom:6px;flex-direction:row;justify-content:flex-start;padding:0 14px;font-size:14.5px"+(G.mode===k?";background:#2563eb;color:#fff;border-color:#2563eb":"");b.textContent=n;
  b.onclick=()=>{G.mode=k;gndChanged();renderGndSheet()};mb.appendChild(b)});
 const bd=$("#gndBody");bd.innerHTML="";
 if(G.mode==="auto"){bd.innerHTML='<div class="note">配管と機器のいちばん低い所を地面にします。室外機を置いている時はこれが便利です。</div>';return}
 if(G.mode==="pipe"){
  if(!legIds().includes(G.g)){G.g=leg;G.r=sel}
  bd.insertAdjacentHTML("beforeend",`<div class="note" style="font-size:14px">📏 基準の配管：<b>${legName(G.g)} の ${nm(Math.min(G.r,legRows(G.g).length-1))}</b>（その直管の真ん中の高さ）<br>3Dで配管を2回タップ →「📏 この配管の高さを指定」で選び直せます。</div>`);
  const b2=document.createElement("button");b2.className="sharebtn";b2.style.cssText="width:100%;margin:0 0 10px";b2.textContent="✏️ いま選んでいる行（"+legName(leg)+" "+nm(sel)+"）にする";
  b2.onclick=()=>{G.g=leg;G.r=sel;gndChanged();renderGndSheet()};bd.appendChild(b2);
 }
 const f=document.createElement("div");f.className="field";
 f.innerHTML=`<label>${G.mode==="start"?"起点（配管の始まり）の地面からの高さ":G.mode==="pipe"?"その配管の地面からの高さ（天井内なら天井高さ−下がり寸法など）":"室内機の下面の地面からの高さ"}（mm）</label><input inputmode="numeric" pattern="[0-9]*" value="${uVal(G.h)}">`;
 const inp=f.querySelector("input");inp.onfocus=()=>inp.select();
 inp.oninput=()=>{const v=uParse(inp.value);if(!isFinite(v))return;G.h=Math.min(50000,v);gndChanged(true)};
 inp.onblur=()=>{inp.value=uVal(G.h)};
 bd.appendChild(f);
 if(G.mode==="unit"){
  const IN=["cas","cas2","ceil","wall","flr"],slots=[["s","起点"],...(brOn()?leaves().map(g=>["L"+g,slotName("L"+g)]):[["e","終点"]])].filter(([k])=>IN.includes(st.units[k]));
  if(!slots.length){bd.insertAdjacentHTML("beforeend",'<div class="note">⚠️ 室内機（天カセ・天吊・壁掛け）がまだありません。🏠 機器の模型で選ぶと使えます。それまでは自動で決めます。</div>');return}
  const cur=slots.some(([k])=>k===G.unit)?G.unit:slots[0][0];
  const t=document.createElement("div");t.className="ctitle";t.textContent="🏠 どの室内機で決める？";bd.appendChild(t);
  const gr=document.createElement("div");gr.className="ugrid";
  slots.forEach(([k,n])=>{const nm=(UNIT_LIST.find(x=>x[0]===st.units[k])||["","",""])[1],b=document.createElement("button");b.className="ubtn"+(cur===k?" on":"");b.innerHTML=n+'<small style="font-weight:600;opacity:.75">'+nm+'</small>';
   b.onclick=()=>{G.unit=k;gndChanged();renderGndSheet()};gr.appendChild(b)});
  bd.appendChild(gr);
  if(!st.units.on)bd.insertAdjacentHTML("beforeend",'<div class="note">⚠️ 機器の模型が「隠す」になっていると、室内機の下面で決められません（自動になります）。</div>');
 }
}
$("#closeGnd").onclick=()=>$("#gndOv").classList.remove("on");
$("#gndOv").addEventListener("click",e=>{if(e.target.id==="gndOv")$("#gndOv").classList.remove("on")});
$("#ceilTtl").innerHTML=NI("ceilh")+"天井";$("#ceilOnB").innerHTML=NI("ceilh","1.3em")+"天井を表示";
$("#ceilOn").onclick=e=>{const b=e.target.closest("button");if(!b)return;st.gnd.c=b.dataset.v==="1";gndChanged();renderGndSheet()};
{const i=$("#ceilH");i.onfocus=()=>i.select();i.oninput=()=>{const v=uParse(i.value);if(!isFinite(v)||v<500)return;st.gnd.ch=Math.min(20000,v);gndChanged(true)};i.onblur=()=>{i.value=uVal(st.gnd.ch)}}
$("#gndOn").onclick=e=>{const b=e.target.closest("button");if(!b)return;st.gnd.on=b.dataset.v==="1";gndChanged();renderGndSheet()};
/* 支持 */
const SUPF=[["t1","この長さ以下は、支持なし"],["t2","この長さ以下は、中央に1箇所"],["t3","この長さ以下は、両端に2箇所"],["t4","この長さ以下は、両端＋中央に1箇所"],["off","両端の支持の位置（曲げの端から）"],["gap","支持の間隔の上限（これ以上あけない。超える分は自動で追加）"]];
function supCnt(){$("#supCnt").textContent=st.sup.on?"合計 "+supSummary().replace(/^計/,""):""}
function supChanged(){save();upd();supCnt()}
function renderSupSheet(){
 [...$("#supOn").children].forEach(b=>b.classList.toggle("on",(b.dataset.v==="1")===st.sup.on));
 const box=$("#supFields");box.innerHTML="";
 [["","🔴 横走り管（横の支持）"],["v","🟣 立て管・縦管（縦の支持）"]].forEach(([P,title])=>{
 box.insertAdjacentHTML("beforeend",`<div class="ctitle" style="margin-top:8px">${title}</div>`);
 SUPF.forEach(([k0,lab])=>{const k=P+k0;
  const f=document.createElement("div");f.className="field";
  f.innerHTML=`<label>${lab}（mm）</label><input inputmode="numeric" pattern="[0-9]*" value="${uVal(st.sup[k])}">`;
  const inp=f.querySelector("input");
  inp.onfocus=()=>inp.select();
  inp.oninput=()=>{const v=uParse(inp.value);if(!isFinite(v))return;st.sup[k]=Math.min(20000,v);save(true);upd();supCnt()};
  inp.onblur=()=>{inp.value=uVal(st.sup[k])};
  box.appendChild(f);
 });
 });
 supCnt();showSupTab();
}
$("#supBtn").onclick=()=>{st.sup.on=!st.sup.on;save();upd();toast(st.sup.on?"🔩 支持を表示":"🔩 支持を隠す")};
/* 曲げ共有：右の吊りバンドのボタンは、押す＝支持の設定・長押し＝表示／非表示（左上の支持の札はしまった・2026-12-03 ユーザー） */
if(APP==="bend"){const b=$("#supBtn");let tm=0,lp=0;b.addEventListener("pointerdown",()=>{lp=0;clearTimeout(tm);tm=setTimeout(()=>{lp=1;st.sup.on=!st.sup.on;save();upd();toast(st.sup.on?"🔩 支持を表示（長押しで消す）":"🔩 支持を隠す（長押しで出す）");try{navigator.vibrate&&navigator.vibrate(30)}catch(e){}},500)});["pointerup","pointercancel","pointerleave"].forEach(v=>b.addEventListener(v,()=>clearTimeout(tm)));b.addEventListener("contextmenu",e=>e.preventDefault());b.setAttribute("aria-label","支持の設定（長押しで表示／非表示）");b.onclick=e=>{if(lp){lp=0;return}if(document.body.classList.contains("drmode")&&typeof drSpOpen==="function"){drSpOpen();return}renderSupSheet();$("#supOv").classList.add("on")}}
$("#supPill").onclick=()=>{if(document.body.classList.contains("drmode")&&typeof drSpOpen==="function"){drSpOpen();return}renderSupSheet();$("#supOv").classList.add("on")};
$("#closeSup").onclick=()=>$("#supOv").classList.remove("on");
$("#supOv").addEventListener("click",e=>{if(e.target.id==="supOv")$("#supOv").classList.remove("on")});
$("#supOn").onclick=e=>{const b=e.target.closest("button");if(!b)return;st.sup.on=b.dataset.v==="1";supChanged();renderSupSheet()};
$("#supReset").onclick=()=>{st.sup={...SUPD};supChanged();renderSupSheet()};
/* 背景写真 */
const PH_KEY="pbm_photo",PO_KEY="pbm_photo_op";
function showPhoto(url,op){
 const pv=$("#photoPrev"),pm=$("#photoMsg");
 if(url){pv.src=url;pv.style.display="block";pm.textContent="✅ 背景に使っています"}
 else{pv.style.display="none";pv.removeAttribute("src");pm.textContent="写真はまだありません"}
 const b=$("#photoBg");
 if(url){b.style.backgroundImage='url("'+url+'")';b.style.display="block";b.style.opacity=op/100}
 else{b.style.display="none";b.style.backgroundImage=""}
}
(function(){
 let u=null,o=85;
 try{u=localStorage.getItem(PH_KEY);o=+localStorage.getItem(PO_KEY)||85}catch(e){}
 $("#photoOp").value=o;showPhoto(u,o);
})();
$("#photoBtn").onclick=()=>$("#photoOv").classList.add("on");
/* AR（iPhoneのARクイックルック）：今の3D（配管・機器）をUSDZにして、カメラ越しに実物大で置く。
   床（地面の設定があればその高さ）を一番下にするので、天井の機器は床から設定の高さに浮いて見える */
$("#arBtn").innerHTML=`<img alt="" src="${NICO.ar}" style="width:100%;height:100%;display:block;pointer-events:none">`;
const CRC_T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=CRC_T[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
/* parts=[{col:[r,g,b],op,pos:[x,y,z,...](m),nrm:[...]|null,idx:[...]}] → USDZ（無圧縮zip・64バイト境界） */
function makeUSDZ(parts){
 const f=v=>(Math.round(v*10000)/10000).toString();
 let mats="",meshes="";
 parts.forEach((p,i)=>{
  mats+=`  def Material "M${i}"\n  {\n   token outputs:surface.connect = </Root/Materials/M${i}/S.outputs:surface>\n   def Shader "S"\n   {\n    uniform token info:id = "UsdPreviewSurface"\n    color3f inputs:diffuseColor = (${f(p.col[0])}, ${f(p.col[1])}, ${f(p.col[2])})\n    float inputs:roughness = 0.55\n    float inputs:metallic = ${p.metal?0.4:0}\n    float inputs:opacity = ${f(p.op)}\n    token outputs:surface\n   }\n  }\n`;
  const pts=[],nr=[];for(let k=0;k<p.pos.length;k+=3){pts.push(`(${f(p.pos[k])}, ${f(p.pos[k+1])}, ${f(p.pos[k+2])})`);if(p.nrm)nr.push(`(${f(p.nrm[k])}, ${f(p.nrm[k+1])}, ${f(p.nrm[k+2])})`)}
  meshes+=` def Mesh "G${i}" (\n  prepend apiSchemas = ["MaterialBindingAPI"]\n )\n {\n  uniform bool doubleSided = 1\n  int[] faceVertexCounts = [${new Array(p.idx.length/3).fill(3).join(",")}]\n  int[] faceVertexIndices = [${p.idx.join(",")}]\n  point3f[] points = [${pts.join(", ")}]\n`+(p.nrm?`  normal3f[] normals = [${nr.join(", ")}] (\n   interpolation = "vertex"\n  )\n`:"")+`  uniform token subdivisionScheme = "none"\n  rel material:binding = </Root/Materials/M${i}>\n }\n`;
 });
 const usda=`#usda 1.0\n(\n defaultPrim = "Root"\n metersPerUnit = 1\n upAxis = "Y"\n)\n\ndef Xform "Root"\n{\n def Scope "Materials"\n {\n${mats} }\n${meshes}}\n`;
 const data=new TextEncoder().encode(usda),name=new TextEncoder().encode("model.usda"),crc=crc32(data);
 const ext=64-((30+name.length)%64||64),lh=new DataView(new ArrayBuffer(30+name.length+ext));
 const w32=(v,o,x)=>v.setUint32(o,x,true),w16=(v,o,x)=>v.setUint16(o,x,true);
 w32(lh,0,0x04034b50);w16(lh,4,20);w16(lh,6,0);w16(lh,8,0);w16(lh,10,0);w16(lh,12,0x21);w32(lh,14,crc);w32(lh,18,data.length);w32(lh,22,data.length);w16(lh,26,name.length);w16(lh,28,ext);
 new Uint8Array(lh.buffer).set(name,30);if(ext>=4){w16(lh,30+name.length,0x1986);w16(lh,32+name.length,ext-4)}
 const cd=new DataView(new ArrayBuffer(46+name.length));
 w32(cd,0,0x02014b50);w16(cd,4,20);w16(cd,6,20);w16(cd,8,0);w16(cd,10,0);w16(cd,12,0);w16(cd,14,0x21);w32(cd,16,crc);w32(cd,20,data.length);w32(cd,24,data.length);w16(cd,28,name.length);w16(cd,30,0);w16(cd,32,0);w16(cd,34,0);w16(cd,36,0);w32(cd,38,0);w32(cd,42,0);
 new Uint8Array(cd.buffer).set(name,46);
 const cdOff=lh.byteLength+data.length,end=new DataView(new ArrayBuffer(22));
 w32(end,0,0x06054b50);w16(end,4,0);w16(end,6,0);w16(end,8,1);w16(end,10,1);w32(end,12,cd.byteLength);w32(end,16,cdOff);w16(end,20,0);
 return new Blob([lh.buffer,data,cd.buffer,end.buffer],{type:"model/vnd.usdz+zip"});
}
/* 今の3Dから形を集める（文字・線・半透明の地面と天井・輪郭は除く）。色ごとにまとめる */
function collectAR(roots){
 const V=THREE.Vector3;T.grp.updateMatrixWorld(true);roots=roots||[T.grp];
 const inv=new THREE.Matrix4().copy(T.grp.matrixWorld).invert(),by={},bb=new THREE.Box3();
 const vis=o=>{for(let q=o;q&&q!==T.grp;q=q.parent)if(q.visible===false)return false;return true};
 roots.forEach(rt=>rt.traverse(o=>{
  if(!o.isMesh||!o.geometry||!o.geometry.attributes||!o.geometry.attributes.position||Array.isArray(o.material)||!vis(o))return;
  const m0=o.material;if(!m0||m0.side===THREE.BackSide||(m0.transparent&&m0.opacity<0.6))return;
  const M=new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),N=new THREE.Matrix3().getNormalMatrix(M);
  const pa=o.geometry.attributes.position,na=o.geometry.attributes.normal,ix=o.geometry.index;
  const key=m0.color?m0.color.getHexString():"cccccc";
  const P=by[key]||(by[key]={col:m0.color?[m0.color.r,m0.color.g,m0.color.b]:[.8,.8,.8],op:1,metal:(m0.metalness||0)>0.3,pos:[],nrm:[],idx:[]});
  const base=P.pos.length/3,v=new V(),n=new V();
  for(let k=0;k<pa.count;k++){v.fromBufferAttribute(pa,k).applyMatrix4(M);P.pos.push(v.x,v.y,v.z);bb.expandByPoint(v);
   if(na){n.fromBufferAttribute(na,k).applyMatrix3(N).normalize();P.nrm.push(n.x,n.y,n.z)}else P.nrm.push(0,1,0)}
  if(ix)for(let k=0;k<ix.count;k++)P.idx.push(base+ix.getX(k));else for(let k=0;k<pa.count;k++)P.idx.push(base+k);
 }));
 return{parts:Object.values(by),bb};
}
/* 床・天井に置く目印（三角形の集まり）：十字＋丸、四角の線 */
function arMarks(){
 const P={col:[.86,.15,.15],op:1,metal:false,pos:[],nrm:[],idx:[]},Q={col:[.98,.45,.09],op:1,metal:false,pos:[],nrm:[],idx:[]};
 const quad=(M,pts,y)=>{const b=M.pos.length/3;pts.forEach(([x,z])=>{M.pos.push(x,y,z);M.nrm.push(0,1,0)});M.idx.push(b,b+2,b+1,b,b+3,b+2)};
 const bar=(M,x1,z1,x2,z2,w,y)=>{const dx=x2-x1,dz=z2-z1,l=Math.hypot(dx,dz)||1,nx=-dz/l*w/2,nz=dx/l*w/2;quad(M,[[x1+nx,z1+nz],[x2+nx,z2+nz],[x2-nx,z2-nz],[x1-nx,z1-nz]],y)};
 const ring=(M,x,z,r,w,y)=>{for(let i=0;i<48;i++){const a=i/48*Math.PI*2,b2=(i+1)/48*Math.PI*2,c=Math.cos,s2=Math.sin;
  quad(M,[[x+c(a)*(r+w/2),z+s2(a)*(r+w/2)],[x+c(b2)*(r+w/2),z+s2(b2)*(r+w/2)],[x+c(b2)*(r-w/2),z+s2(b2)*(r-w/2)],[x+c(a)*(r-w/2),z+s2(a)*(r-w/2)]],y)}};
 const cross=(M,x,z,L,w,r,y)=>{bar(M,x-L,z,x+L,z,w,y);bar(M,x,z-L,x,z+L,w,y);ring(M,x,z,r,w,y)};
 return{P,Q,bar,ring,cross};
}
function openAR(){
 if(!T||!T.grp){toast("先に3Dを表示してください");return}
 if(GUIDE){toast("曲げ手順を閉じてから使ってください");return}
 const r=(openAR.anchor||$("#arBtn")).getBoundingClientRect();
 if(typeof XR_AR!=="undefined"&&XR_AR){   // Android（Chrome）：本格AR。機器を置いて、タップで配管を引く
  placeMenu(`<div class="pt" style="pointer-events:none"><img alt="" src="${NICO.ar}" style="width:1.4em;height:1.4em;vertical-align:-.35em;margin-right:4px">ARで見る</div>
   <button class="pm" data-a="xr">機器を置いて配管を引く</button>`,r.left,r.top+r.height/2,()=>startXR());return}
 const a0=document.createElement("a");
 if(!(a0.relList&&a0.relList.supports&&a0.relList.supports("ar"))){toast("ARはiPhone・iPadのSafari、またはAndroidのChromeで使えます");return}
 if(typeof APP!=="undefined"&&APP==="genchou"){arUnitSheet();return}   // 現調は機器だけ（機器の位置を決める）
 placeMenu(`<div class="pt" style="pointer-events:none"><img alt="" src="${NICO.ar}" style="width:1.4em;height:1.4em;vertical-align:-.35em;margin-right:4px">ARで見る</div>
  <button class="pm" data-a="all">配管と機器</button><button class="pm" data-a="unit">機器だけ（壁から離して置く）</button>`,r.left,r.top+r.height/2,k=>k==="unit"?arUnitSheet():runAR(false));
}
/* 機器だけを実物大で置く（現調）：壁の側と壁からの距離を選ぶ → 灰色の「壁の板」を本物の壁に合わせると、機器が壁からその距離になる（2026-10-27 ユーザー） */
function arUnitSheet(){
 const UN=(T.UN||[]).filter(u=>u.g);if(!UN.length){toast("機器の模型を選んでください");return}
 const IN=["cas","cas2","ceil","wall","flr"],U=UN.find(u=>u.t==="s"&&IN.includes(st.units[u.t]))||UN.find(u=>IN.includes(st.units[u.t]))||UN[0],ty=st.units[U.t];
 const how=ty==="flr"?"床置き（床に置く）":ty==="wall"?"壁掛け（壁につける）":"天吊（天井から吊る）";let A={};try{A=JSON.parse(localStorage.getItem("pbm_arwall")||"{}")}catch(e){}
 const side=A.side||0,d=A[ty]!=null?A[ty]:(ty==="wall"?0:300);
 const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;z-index:300;background:#0008;display:flex;align-items:flex-end;justify-content:center";
 const sb=(v,t)=>`<button data-s="${v}" style="flex:1;min-width:46%;height:44px;border-radius:12px;border:2px solid ${v===side?"#0369a1":"#cbd5e1"};background:${v===side?"#e0f2fe":"#fff"};color:#0f172a;font-weight:800;font-size:14px">${t}</button>`;
 ov.innerHTML=`<div style="background:#fff;color:#0f172a;width:100%;max-width:520px;border-radius:18px 18px 0 0;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 16px);font-family:-apple-system,'Hiragino Sans',sans-serif">
  <div style="font-size:18px;font-weight:900">🧊 機器だけを実物大で置く</div>
  <div style="font-size:13px;color:#5b6b7e;margin:4px 0 10px">置き方：<b style="color:#0f172a">${how}</b>（機種から）。床をタップして置いたら、灰色の「壁の板」を本物の壁に合わせてください</div>
  <div style="font-size:13px;font-weight:800;margin-bottom:6px">壁はどの側？</div>
  <div id="arSide" style="display:flex;flex-wrap:wrap;gap:6px">${sb(0,"配管が出る側")+sb(1,"その反対側")+sb(2,"横（片方）")+sb(3,"横（もう片方）")}</div>
  <div style="display:flex;align-items:center;gap:8px;margin-top:12px"><span style="font-size:14px;font-weight:800;white-space:nowrap">壁から</span><input id="arD" type="number" inputmode="numeric" value="${d}" style="width:120px;min-width:0;height:44px;border-radius:10px;border:1.5px solid #cbd5e1;padding:0 10px;font-size:18px"><span style="font-size:14px;font-weight:800;white-space:nowrap">mm</span></div>
  <div style="font-size:12px;color:#5b6b7e;margin-top:4px">壁から機器のツラまでの距離。${ty==="wall"?"壁掛けは 0 で壁にぴったり":"0 にすると壁にぴったり"}</div>
  ${(st.rows||[]).some(w=>w.l>0)?`<label style="display:flex;align-items:center;gap:8px;margin-top:12px;font-size:14px;font-weight:800"><input id="arPipe" type="checkbox" ${A.pipe!==false?"checked":""} style="width:22px;height:22px">配管も一緒に出す（穴まで配管・ルートおまかせで作ったルート）</label>`:""}
  <div style="display:flex;gap:8px;margin-top:14px"><button id="arNo" style="flex:1;height:48px;border-radius:12px;border:1.5px solid #cbd5e1;background:#fff;font-weight:800;font-size:15px">やめる</button><button id="arGo" style="flex:2;height:48px;border-radius:12px;border:0;background:#0369a1;color:#fff;font-weight:800;font-size:16px">実物大で置く</button></div></div>`;
 document.body.appendChild(ov);let sd=side;
 ov.querySelector("#arSide").onclick=e=>{const b=e.target.closest("[data-s]");if(!b)return;sd=+b.dataset.s;ov.querySelectorAll("#arSide button").forEach(x=>{const on=+x.dataset.s===sd;x.style.borderColor=on?"#0369a1":"#cbd5e1";x.style.background=on?"#e0f2fe":"#fff"})};
 ov.querySelector("#arNo").onclick=()=>ov.remove();ov.onclick=e=>{if(e.target===ov)ov.remove()};
 ov.querySelector("#arGo").onclick=()=>{const v=Math.max(0,Math.min(5000,Math.round(+ov.querySelector("#arD").value||0)));const pp=ov.querySelector("#arPipe"),wp=!!(pp&&pp.checked);if(pp)A.pipe=wp;A.side=sd;A[ty]=v;try{localStorage.setItem("pbm_arwall",JSON.stringify(A))}catch(e){}ov.remove();runAR(!wp,{side:sd,d:v})};
}
function runAR(onlyUnit,wo){
 const IN=["cas","cas2","ceil","wall","flr"],UN=(T.UN||[]).filter(u=>u.g),U=UN.find(u=>u.t==="s"&&IN.includes(st.units[u.t]))||UN.find(u=>IN.includes(st.units[u.t]));
 if(onlyUnit&&!UN.length){toast("機器の模型を選んでください");return}
 const a=document.createElement("a");
 try{
  const {parts,bb}=collectAR(onlyUnit?UN.map(u=>u.g):null);if(!parts.length){toast("表示する形がありません");return}
  const inv=new THREE.Matrix4().copy(T.grp.matrixWorld).invert(),toL=v=>v.clone().applyMatrix4(T.grp.matrixWorld).applyMatrix4(inv);
  let ctr=null,bolts=null;
  if(U){if(U.c2){ctr=toL(U.c2.ctr);bolts=U.c2.bolts.map(toL)}else{const b=new THREE.Box3().setFromObject(U.g),c=b.getCenter(new THREE.Vector3());ctr=c.applyMatrix4(inv)}}
  const fy=T.gy!=null?Math.min(T.gy,bb.min.y):bb.min.y;
  const cx=ctr?ctr.x:(bb.min.x+bb.max.x)/2,cz=ctr?ctr.z:(bb.min.z+bb.max.z)/2;
  /* 芯（室内機の中心）を真ん中にするため、床の板は芯を中心に左右対称の大きさ */
  const mx=Math.max(cx-bb.min.x,bb.max.x-cx,600)+300,mz=Math.max(cz-bb.min.z,bb.max.z-cz,600)+300;
  const plate=(y,col,op)=>({col,op,metal:false,pos:[-mx+cx,y,-mz+cz, mx+cx,y,-mz+cz, mx+cx,y,mz+cz, -mx+cx,y,mz+cz],nrm:[0,1,0,0,1,0,0,1,0,0,1,0],idx:[0,2,1,0,3,2]});
  parts.push(plate(fy,[.8,.84,.88],.35));                                   // 床（ここを床に合わせて置く）
  if(T.cy!=null)parts.push(plate(T.cy,[.58,.77,.99],.18));                   // 天井
  const mk=arMarks(),fy2=fy+3;
  mk.cross(mk.P,cx,cz,450,24,160,fy2);                                         // 床の芯：十字＋丸
  if(T.cy!=null||ctr)mk.cross(mk.P,cx,cz,300,18,110,(T.cy!=null?T.cy:ctr.y)-3);  // 天井の芯
  if(bolts){bolts.forEach(b=>mk.cross(mk.Q,b.x,b.z,90,14,45,fy2));             // 床に吊りボルトの位置
   for(let i=0;i<4;i++){const b1=bolts[i],b2=bolts[(i+1)%4];mk.bar(mk.Q,b1.x,b1.z,b2.x,b2.z,10,fy2)}}
  let wTxt="";
  if(wo&&ctr){ /* 壁の板：配管の出る向き（起点＝配管の始まり）を基準に側を決めて、機器のツラから wo.d 離れた所に立てる。床に寸法の線 */
   const px=-ctr.x,pz=-ctr.z,ax=Math.abs(px)>=Math.abs(pz)?"x":"z",sg=(ax==="x"?px:pz)>=0?1:-1,a=wo.side<2?ax:(ax==="x"?"z":"x"),s2=wo.side===0?sg:wo.side===1?-sg:wo.side===2?1:-1,b=a==="x"?"z":"x";
   const ub=onlyUnit?bb:collectAR(UN.map(u=>u.g)).bb,edge=s2>0?ub.max[a]:ub.min[a],wp=edge+s2*wo.d,o0=ub.min[b]-400,o1=ub.max[b]+400,   /* 配管も出す時も、壁からの距離は機器のツラから */top=T.cy!=null?T.cy:fy+2700,P3=(u,y,v)=>a==="x"?[u,y,v]:[v,y,u];
   parts.push({col:[.55,.58,.62],op:.45,metal:false,pos:[...P3(wp,fy,o0),...P3(wp,fy,o1),...P3(wp,top,o1),...P3(wp,top,o0)],nrm:[...P3(s2,0,0),...P3(s2,0,0),...P3(s2,0,0),...P3(s2,0,0)],idx:[0,1,2,0,2,3]});
   const cb=a==="x"?cz:cx,L=(u1,v1,u2,v2,w,M)=>{const q1=P3(u1,0,v1),q2=P3(u2,0,v2);mk.bar(M,q1[0],q1[2],q2[0],q2[2],w,fy2)};
   L(wp,o0,wp,o1,30,mk.P);   // 床の壁の線（赤）
   if(wo.d>0){L(edge,cb,wp,cb,16,mk.Q);L(edge,cb-120,edge,cb+120,12,mk.Q);L(wp,cb-120,wp,cb+120,12,mk.Q)}   // 機器のツラ → 壁（オレンジの寸法の線）
   wTxt=`灰色の板を本物の壁に合わせると、壁から ${fmt(wo.d)}mm（機器のツラまで）です。`}
  parts.push(mk.P);if(mk.Q.idx.length)parts.push(mk.Q);
  parts.forEach(p=>{for(let k=0;k<p.pos.length;k+=3){p.pos[k]=(p.pos[k]-cx)/1000;p.pos[k+1]=(p.pos[k+1]-fy)/1000;p.pos[k+2]=(p.pos[k+2]-cz)/1000}});
  const url=URL.createObjectURL(makeUSDZ(parts));
  a.rel="ar";a.href=url+"#allowsContentScaling=0";a.appendChild(document.createElement("img"));a.style.display="none";document.body.appendChild(a);a.click();
  setTimeout(()=>{a.remove()},3000);
  if(wTxt){toast(wTxt+"床の赤い十字＝機器の芯");return}
  toast(ctr?"床の赤い十字＝室内機の芯。床の芯に合わせて置いてください"+(bolts?"（オレンジ＝吊りボルト "+U.c2.ba+"×"+U.c2.bb+"）":""):"床を映してタップすると、実物大で置けます");
 }catch(e){console.warn(e);toast("ARの準備に失敗しました")}
}
/* ===== 建物（壁・柱・梁・障害物）：3Dに箱で置く。位置は起点（配管の始まり）からのmm、高さは床から ===== */
const f0=v=>fmt(Math.round(v));const BLDK={col:{n:"柱",c:0x64748b,i:"🏛"},wall:{n:"壁",c:0x94a3b8,i:"🧱"},beam:{n:"梁",c:0xa16207,i:"🟫"},box:{n:"障害物",c:0xf97316,i:"📦"},ind:{n:"室内機",c:0x2563eb,i:"❄️"},hole:{n:"穴",c:0x111827,i:"🕳️"},out:{n:"室外機",c:0x94a3b8,i:"🌀"},spot:{n:"室外機置場",c:0x22c55e,i:"🟩"},door:{n:"扉",c:0xb45309,i:"🚪"},ceil:{n:"天井高の範囲",c:0x0ea5e9,i:"📐"},rack:{n:"電気ラック",c:0x94a3b8,i:"⚡"},win:{n:"窓",c:0x38bdf8,i:"🪟"},ins:{n:"点検口",c:0x0d9488,i:"🔲"},eq:{n:"機器",c:0x94a3b8,i:"📦"}};
function normBld(a){const n=v=>Math.round(+v||0);return(Array.isArray(a)?a:[]).slice(0,1500).filter(o=>o&&typeof o==="object").map(o=>{const k=BLDK[o.k]?o.k:"box";
 return{...((k==="ceil"||k==="eq")&&o.n?{n:String(o.n).slice(0,30)}:{}),...(o.auto?{auto:String(o.auto).slice(0,8)}:{}),...(k==="wall"&&o.m==="lgs"?{st:Math.max(30,Math.min(200,n(o.st)||65)),bl:Math.max(0,Math.min(4,n(o.bl)||0)),br:Math.max(0,Math.min(4,n(o.br)||0))}:{}),k,x:n(o.x),z:n(o.z),w:Math.max(10,n(o.w)||600),d:Math.max(10,n(o.d)||600),h:Math.max(10,n(o.h)||600),y:n(o.y),r:normT(o.r||0),full:k==="col"||k==="wall"?o.full!==false:false,m:k==="ind"?(CAS2M[o.m]?o.m:(o.m===""?"":"56")):k==="out"?(OUTM[o.m]?o.m:"p40"):k==="door"?(o.m==="swing"?"swing":"slide"):k==="col"?(o.m==="h"?"h":""):k==="wall"?(o.m==="lgs"?"lgs":""):k==="eq"?(typeof VENTM!=="undefined"&&VENTM[o.m]?o.m:""):""}})}
st.bld=normBld(st.bld);
const bldCH=()=>T&&T.CHh?T.CHh:st.gnd.ch;
/* 天井高の範囲（📐）の中なら、その範囲（いちばん小さいもの） */
function ceilAt(x,z){let b=null;(st.bld||[]).forEach(o=>{if(o.k!=="ceil")return;const th=o.r*Math.PI/180,dx=x-o.x,dz=z-o.z,lx=dx*Math.cos(th)+dz*Math.sin(th),lz=-dx*Math.sin(th)+dz*Math.cos(th);
 if(Math.abs(lx)<=o.w/2&&Math.abs(lz)<=o.d/2&&(!b||o.w*o.d<b.w*b.d))b=o});return b}
/* 「天井まで」の壁（軽量のボード・スタッドも）の高さ：天井高の範囲（WCなど）の中にある壁は、その範囲の天井高で止める。範囲のまわりの壁（範囲の外）はメインの天井高 */
function bldFullH(o,CH){if(o.k!=="wall")return CH;const z=ceilAt(o.x,o.z);if(z)return z.h;
 /* 片面ボードの軽量壁（壁のふかし・柱の巻き）：ボードの面が範囲の中を向いていれば、その範囲の天井高 */
 if(o.m!=="lgs"||(!o.bl&&!o.br)||(o.bl&&o.br))return CH;const t=o.r*Math.PI/180,sg=o.bl?1:-1,e=o.d/2+60,f=ceilAt(o.x+sg*Math.sin(t)*e,o.z-sg*Math.cos(t)*e);return f?f.h:CH}
function bldNew(k,p){const CH=bldCH();
 const o=k==="col"?{w:600,d:600,h:CH,y:0,full:true}:k==="wall"?{w:3000,d:150,h:CH,y:0,full:true}:k==="beam"?{w:4000,d:400,h:700,y:CH+300,full:false}:k==="ind"?{w:840,d:840,h:300,y:0,full:false,m:CAS2M[RP.im]?RP.im:"56"}:k==="hole"?{w:65,d:150,h:65,y:2200,full:false}:k==="door"?{w:800,d:150,h:2000,y:0,full:false,m:"slide"}:k==="ins"?{w:450,d:450,h:10,y:0,full:false}:{w:500,d:500,h:300,y:CH+100,full:false};
 return normBld([{k,x:p?p.x:0,z:p?p.z:0,r:0,...o}])[0]}
/* 図面の配管・ダクト（冷媒・ドレン・ダクト・衛生）：図面から取り出した線を、その高さで3Dに出す。種類ごとに表示・非表示 */
/* 図面のダクト・衛生配管（DXFから）：丸ダクト・角ダクト・配管を立体で、外形だけの線は細い線で出す。冷媒・ドレンはアプリで作るので出さない */
const DLK=[["duct","ダクト","#64748b"],["eisei","衛生","#16a34a"]];
const DL_SUB=[0x3b82f6,0xca8a04,0x9ca3af,0x16a34a,0xf97316];   // 衛生：給水・給湯／汚水・排水／通気／その他／空調ドレン（図面の）
/* 継手の色分け（衛生・ダクト）：エルボ＝赤、チーズ＝紫、Y＝ピンク、径違い＝水色。「🎨継手」で切りかえ（この端末に覚える） */
const FIT_COL={elb:["エルボ",0xef4444],tee:["チーズ・T",0x8b5cf6],y:["Y（45°）",0xec4899],red:["径違い",0x06b6d4]};
/* 継手の名前（3Dの文字・材料の呼び方と同じ） */
const FIT_OD=[[21.7,15],[27.2,20],[34,25],[42.7,32],[48.6,40],[60.5,50],[76.3,65],[89.1,80],[114.3,100],[139.8,125],[165.2,150],[216.3,200]],fitA=od=>FIT_OD.reduce((p,q)=>Math.abs(q[0]-od)<Math.abs(p[0]-od)?q:p)[1];
function fitDeg(q,L){const a=[q[8],q[13]||0,q[9]],b=[q[10],q[14]||0,q[11]],la=Math.hypot(...a)||1,lb=Math.hypot(...b)||1,c=(a[0]*b[0]+a[1]*b[1]+a[2]*b[2])/la/lb,d=180-Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI;return L.reduce((p,x)=>Math.abs(x-d)<Math.abs(p-d)?x:p)}
function fitName(k,q,VPI){const w=q[4],sub=q[6];
 if(k==="duct"){const sz=q[3]===1?Math.round(q[4])+"×"+Math.round(q[5]):"φ"+Math.round(w);return q[7]===1&&q.length>=13?fitDeg(q,[90,60,45,30,15])+"°エルボ "+sz:""}
 if(sub===4&&!q[7]&&q[2]>0)return VPI&&VPI.ac?`AC${VPI.acSz}エルボ→VP${VPI.sz}ソケット`:"";
 if(q[7]===1&&q.length>=13){const d=fitDeg(q,[90,45,22.5]);return(d===90&&sub===1?"90°大曲がりエルボ ":d+"°エルボ ")+fitA(w)+"A"}
 if(q[9]===1||q[9]===2){const m=fitA(q[14]||w),b=fitA(q[15]||w),sz=m===b?m+"A":m+"×"+b;return(q[9]===2?"45°Y ":sub===1?"90°Y ":"チーズ ")+sz}
 return""}
const fitOn=()=>{try{return localStorage.getItem("pbm_fitcol")!=="0"}catch(e){return true}};
const dlOnOf=k=>{const o=st.dlOn||{};return o[k]!==undefined?!!o[k]:true};
/* 障害物（建物の物）の種類ごとの表示・非表示（室内機・穴は配管とつながるので常に表示） */
const BLD_TG=[["wall","壁"],["col","柱"],["beam","梁"],["box","障害物"],["door","扉"],["win","窓"],["ins","点検口"],["eq","機器"],["ceil","天井"],["rack","ラック"],["out","室外機"],["spot","置場"]];
const bldHid=k=>!!(st.bhid&&st.bhid[k]);
function addDL3D(GY,ext){const D=APP==="bend"&&BH()?null:st.dln;dlBar();if(!D)return;
 const sMat={duct:new THREE.MeshStandardMaterial({color:0xcbd5e1,roughness:.35,metalness:.55})},eMat=DL_SUB.map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.5,metalness:.1}));
 /* 図面の空調ドレンのたて管（アプリのドレンの端から床へ）：外に出る管なので VP（保温付きの ACドレンから変更）。色も VP。
    アプリのドレンを出している時は、衛生を消していてもドレンの続きとして出す */
 try{if(typeof DR_MAT!=="undefined")eMat[4]=new THREE.MeshStandardMaterial({color:DR_MAT.VP.col,roughness:.6})}catch(e){}
 let drOn=false;try{drOn=!!(st.drain&&typeof DRN==="function"&&DRN().show!==false&&DRN().rows.length)}catch(e){}
 /* たて管の太さ：ACドレンの外径は1つ上の VP と同じ（AC40＝VP50）なので、AC40 はエルボで立ち下げて VP50 のソケットで切りかえ。VPのドレンならそのままの太さ */
 const VPI=typeof drVPinfo==="function"?drVPinfo():null;
 const flT=L0=>Math.min(500,L0*0.4);   // 吹出口の手前でダクトを止める長さ（そこからフレキ）
 const fc=fitOn(),fMat={};Object.keys(FIT_COL).forEach(t=>fMat[t]=new THREE.MeshStandardMaterial({color:FIT_COL[t][1],roughness:.45,metalness:.15}));
 DLK.forEach(([k,n,col])=>{const dOnly=k==="eisei"&&!dlOnOf(k)&&drOn;if(!dlOnOf(k)&&!dOnly)return;   // dOnly：空調ドレンのたて管だけ
  /* [9]＝終わりの高さ（たて管）、[10]＝終わりの太さ（口の所の広がる管） */
  /* 寸法（芯から芯）：管の端がエルボの口なら、エルボの角（芯の交わる所）まで足して測る */
  const mouths=(D[k+"J"]||[]).filter(q=>q[7]===1&&q.length>=13).flatMap(q=>[[q[0]+q[8]*q[12],q[2]+(q[13]||0)*q[12],q[1]+q[9]*q[12],q[12]],[q[0]+q[10]*q[12],q[2]+(q[14]||0)*q[12],q[1]+q[11]*q[12],q[12]]]);
  const tees=(D[k+"J"]||[]).filter(q=>!q[7]&&(q[9]===1||q[9]===2));
  const ext1=(x,y,z)=>{const m=mouths.find(m=>Math.hypot(m[0]-x,m[1]-y,m[2]-z)<6);return m?m[3]:0};
  /* 吹出口・吸込口（図面の機器）の手前でダクトを止める（そこからフレキダクトで機器へ）：FLX＝[ダクトの端, 止める長さ] */
  const FLX=k==="duct"?(D.eq2||[]).filter(e=>e[7]==="g"&&!e[13]).map(e=>[e[0],e[1]]):[];
  let vpN=0;const S=k==="duct"&&FLX.length&&Array.isArray(D.ductS)?D.ductS.map(s=>{const L0=Math.hypot(s[2]-s[0],s[3]-s[1]);if(L0<1)return s;for(const[fx,fz]of FLX){[[0,1,2,3],[2,3,0,1]].forEach(([a,b,c,d])=>{if(Math.hypot(s[a]-fx,s[b]-fz)<5){const t=s.slice(),T0=flT(L0);t[a]=Math.round(s[a]+(s[c]-s[a])/L0*T0);t[b]=Math.round(s[b]+(s[d]-s[b])/L0*T0);s=t}})}return s}):Array.isArray(D[k+"S"])&&k==="eisei"&&VPI?D[k+"S"].map(s=>{if(s[8]!==4||Math.max(s[4],typeof s[9]==="number"?s[9]:s[4])<=0)return s;const t=s.slice();t[6]=t[7]=VPI.od;if(typeof t[10]==="number")t[10]=VPI.od;return t}):D[k+"S"];if(Array.isArray(S))S.forEach(s=>{if(dOnly&&s[8]!==4||k==="eisei"&&!esOn(s[8]))return;const[x1,z1,x2,z2,h,sh,w,hh,sub]=s,h2=typeof s[9]==="number"?s[9]:h,w2=typeof s[10]==="number"?s[10]:w,a=new THREE.Vector3(x1,GY+h,z1),b=new THREE.Vector3(x2,GY+h2,z2),len=a.distanceTo(b);if(len<5)return;
   const mt=fc&&Math.abs(w2-w)>1?fMat.red:k==="duct"?sMat.duct:eMat[sub||0]||eMat[3];let m;const vert=Math.abs(h2-h)>len*0.7;
   if(sh===1){m=new THREE.Mesh(new THREE.BoxGeometry(w,vert?len:hh,vert?hh:len),mt);m.position.copy(a).add(b).multiplyScalar(.5);if(!vert)m.rotation.y=Math.atan2(x2-x1,z2-z1)}
   else{m=new THREE.Mesh(new THREE.CylinderGeometry(w2/2,w/2,len,k==="duct"?20:12,1),mt);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),b.clone().sub(a).normalize())}
   m.userData.dl=k;T.grp.add(m);
   /* 変わった所の印：空調ドレンのたて管は VP（外へ出るので ACドレンから変更） */
   if(k==="eisei"&&sub===4&&vert&&Math.max(h,h2)>0&&!vpN++)try{const lb=label(VPI&&VPI.ac?`🔁 VP${VPI.sz}に変更（外へ出るので。AC${VPI.acSz}をエルボで立ち下げ→VP${VPI.sz}ソケット）`:"🔁 VP"+(VPI?VPI.sz:([[32,25],[38,30],[49,40],[61,50],[76,65]].reduce((p,q)=>Math.abs(q[0]-w)<Math.abs(p[0]-w)?q:p)[1]))+"（外へ出るたて管）",ext*0.026,"#fef3c7f2","#92400e");lb.position.set(x1,GY+Math.max(h,h2)-200,z1);lb.userData.cat="dlenE";pxl(lb,14,{t:"out",o:new THREE.Vector3(1,0,0)},w/2);T.grp.add(lb)}catch(err){}
   /* 本管の途中にチーズ・Yがある時は、チーズからチーズまでに分けて出す */
   if(Math.abs(w2-w)<=1)try{const e1=ext1(x1,h,z1),e2=ext1(x2,h2,z2),u=b.clone().sub(a).normalize(),A=a.clone().addScaledVector(u,-e1),L0=len+e1+e2;
    const cut=[0,...(vert?[]:tees.map(q=>new THREE.Vector3(q[0],0,q[1]).sub(A).dot(new THREE.Vector3(u.x,0,u.z).normalize())).filter((t,i)=>t>w&&t<L0-w&&Math.abs(new THREE.Vector3(tees[i][0]-A.x,0,tees[i][1]-A.z).cross(new THREE.Vector3(u.x,0,u.z)).y)<Math.max(w,30))).sort((p,q)=>p-q),L0];
    for(let c=0;c+1<cut.length;c++){const L=cut[c+1]-cut[c];if(L<100)continue;const lb=label((vert?"↕":"↔")+fmt(Math.round(L)),ext*0.026,k==="duct"?"#f1f5f9f2":"#fef9c3f2",k==="duct"?"#334155":"#713f12"),pa=A.clone().addScaledVector(u,cut[c]),pb=A.clone().addScaledVector(u,cut[c+1]);
     lb.position.copy(pa).add(pb).multiplyScalar(.5);lb.userData.cat=k==="duct"?"dlenD":"dlenE";pxl(lb,14,vert?{t:"out",o:new THREE.Vector3(1,0,0)}:{t:"perp",a:pa,b:pb},w/2);T.grp.add(lb)}}catch(err){}
   try{const e=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry,30),new THREE.LineBasicMaterial({color:k==="duct"?0x475569:0x14532d,transparent:true,opacity:.5}));e.position.copy(m.position);e.quaternion.copy(m.quaternion);e.rotation.copy(m.rotation);T.grp.add(e)}catch(err){}});
  /* 曲がり・分岐の継手 */
  /* 丸い物の曲がり（エルボ）は、まっすぐの管の端から端まで曲がった管でつなぐ（[..., 1, 向きA, 向きB, 曲がりの長さ]） */
  const Jt=Array.isArray(D[k+"J"])&&k==="eisei"&&VPI?D[k+"J"].map(q=>{if(q[6]!==4||q[2]<=0)return q;const t=q.slice();t[4]=t[5]=VPI.acOd||VPI.od;return t}):D[k+"J"];if(Array.isArray(Jt))Jt.forEach(q=>{if(dOnly&&q[6]!==4||k==="eisei"&&!esOn(q[6]))return;const[x,z,h,sh,w,hh,sub]=q,ft=!fc?"":q[7]===1&&q.length>=13?"elb":k==="eisei"&&q[9]===1?"tee":k==="eisei"&&q[9]===2?"y":"",mt=ft?fMat[ft]:k==="duct"?sMat.duct:eMat[sub||0]||eMat[3];let m;
   if(q[7]===1&&q.length>=13){const tl=q[12],y=GY+h,ay=q[13]||0,by=q[14]||0,P0=new THREE.Vector3(x+q[8]*tl,y+ay*tl,z+q[9]*tl),P1=new THREE.Vector3(x,y,z),P2=new THREE.Vector3(x+q[10]*tl,y+by*tl,z+q[11]*tl);
    const cv=new THREE.QuadraticBezierCurve3(P0,P1,P2);m=new THREE.Mesh(new THREE.TubeGeometry(cv,k==="duct"?16:10,w/2,k==="duct"?20:12,false),mt);m.userData.dl=k;T.grp.add(m);
    /* 継ぎ目の帯（ダクトの差し込み） */
    if(k==="duct")[[P0,[q[8],ay,q[9]]],[P2,[q[10],by,q[11]]]].forEach(([p,u])=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(w/2+6,w/2+6,Math.min(30,w*0.2),20,1),mt);r.position.copy(p);r.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(u[0],u[1],u[2]).normalize());r.userData.dl=k;T.grp.add(r)});
    return}
   /* 衛生のチーズ（q[9]=1）・Y（45°合流・q[9]=2）：本管の向きの短い管＋枝の向きの短い管（継手なので少し太く） */
   if(k==="eisei"&&!q[7]&&(q[9]===1||q[9]===2)){const P=new THREE.Vector3(x,GY+h,z),mw=q[14]||w,bw=q[15]||w,md=q[17]?new THREE.Vector3(0,1,0):new THREE.Vector3(q[10],0,q[11]).normalize(),bd=q[16]?new THREE.Vector3(0,q[16]<0?-1:1,0):new THREE.Vector3(q[12],0,q[13]).normalize();   // q[16]：枝が上から入るチーズ（-1＝枝が下へ出る）、q[17]：本管がたて（たて管の途中から横に出るチーズ）
    const cyl=(r,len,dir,c)=>{const g=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,14,1),mt);g.position.copy(c);g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);g.userData.dl=k;T.grp.add(g)};
    cyl(mw/2+6,mw*2.2,md,P);cyl(bw/2+6,bw*1.4,bd,P.clone().addScaledVector(bd,bw*0.7+mw*0.3));return}
   /* 図面の空調ドレンのたて管の上：アプリの空調ドレンの端が近ければ、エルボでつなぐ（玉にしない） */
   if(k==="eisei"&&sub===4&&!q[7]&&T.drSegs&&T.drSegs.length){const y=GY+h;let e0=null,bd=500;T.drSegs.forEach(d=>[d.a,d.b].forEach(p=>{const dd=Math.hypot(p.x-x,p.z-z);if(dd<bd&&Math.abs(p.y-y)<300){bd=dd;e0=p}}));
    if(e0&&bd>5){const r=Math.min(Math.max(w*1.5,60),bd),cv=new THREE.QuadraticBezierCurve3(new THREE.Vector3(x,e0.y-r,z),new THREE.Vector3(x,e0.y,z),e0.clone());/* たて管の上の端で曲がって、ドレンの端へ */m=new THREE.Mesh(new THREE.TubeGeometry(cv,12,w/2,12,false),fc?fMat.elb:VPI&&VPI.ac?new THREE.MeshStandardMaterial({color:DR_MAT.AC.col,roughness:.6}):mt);m.userData.dl=k;T.grp.add(m);
     if(VPI&&VPI.ac){const sk=new THREE.Mesh(new THREE.CylinderGeometry(VPI.od/2+5,VPI.od/2+5,Math.max(50,VPI.od),16),new THREE.MeshStandardMaterial({color:0x6b7280,roughness:.5}));sk.position.set(x,e0.y-r-Math.max(25,VPI.od/2),z);sk.userData.dl=k;T.grp.add(sk)}   // AC→VP の切りかえのソケット（VP50 など）
     return}}
   m=sh===1?new THREE.Mesh(new THREE.BoxGeometry(w,hh,w),mt):new THREE.Mesh(new THREE.SphereGeometry(w/2,k==="duct"?20:12,k==="duct"?14:8),mt);m.position.set(x,GY+h,z);if(sh===1&&q[8])m.rotation.y=q[8];m.userData.dl=k;T.grp.add(m)});
  /* 継手の名前（3Dの文字）：衛生＝エルボ（排水の90°は大曲がり）・チーズ（排水は90°Y）・Y、ダクト＝エルボ・径違い。衛生とダクトで別に出し入れ */
  if(Array.isArray(Jt))Jt.forEach(q=>{if(k==="eisei"&&!esOn(q[6]))return;try{const[x,z,h,sh,w,hh,sub]=q,fc2=k==="duct"?"fitD":"fitE",nm=fitName(k,q,VPI);if(!nm)return;
   const lb=label(nm,ext*0.022,"#ffffffee",k==="duct"?"#334155":"#7c2d12");lb.position.set(x,GY+h,z);lb.userData.cat=fc2;pxl(lb,12,{t:"up"},w/2+4);T.grp.add(lb)}catch(err){}});
  if(Array.isArray(S))S.forEach(s=>{if(k==="eisei"&&!esOn(s[8]))return;const w2=typeof s[10]==="number"?s[10]:s[6];if(Math.abs(w2-s[6])<=1||s[11]==="fl")return;try{const h2=typeof s[9]==="number"?s[9]:s[4],lb=label(`径違い ${k==="duct"?"φ"+Math.round(Math.max(s[6],w2))+"×"+Math.round(Math.min(s[6],w2)):fitA(Math.max(s[6],w2))+"×"+fitA(Math.min(s[6],w2))}`,ext*0.022,"#ffffffee","#0e7490");
   lb.position.set((s[0]+s[2])/2,GY+(s[4]+h2)/2,(s[1]+s[3])/2);lb.userData.cat=k==="duct"?"fitD":"fitE";pxl(lb,12,{t:"up"},Math.max(s[6],w2)/2+4);T.grp.add(lb)}catch(err){}});
  const L=D[k];if(dOnly||!Array.isArray(L)||!L.length)return;
  const P=[];L.forEach(s=>{P.push(s[0],GY+s[4],s[1],s[2],GY+s[4],s[3])});const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(P,3));
  const ls=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:col,transparent:true,opacity:.55}));ls.userData.dl=k;T.grp.add(ls)});
 /* ベントキャップ（VC深型フード・FD付）：ダクトの先（外壁）に。寸法は宇佐美工業 VC100・VC150 の外形図、ほかの大きさは同じ割合で
    A フードの高さ、C 出、H 下の水切りの幅、J ツバの高さ、K ツバの幅、M フードの幅、O 芯からツバの上まで、E 差し込みの長さ、B 差し込みの外径 */
 /* ダクトの機器（図面の文字から・dxf.js の out.eq2）：吹出口・吸込口＝天井の白い面とその上の箱、そのほか（換気扇など）＝箱。形は箱でよい（大きさは文字の□・×、無ければ300角） */
 if(dlOnOf("duct"))(D.eq2||[]).forEach(([x,z,h,ux,uz,w,d,ty,txt,ch,e10,cxW,czW,nof])=>{try{const g=new THREE.Group(),M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5}),th=-Math.atan2(uz,ux);
  /* 天井換気扇・吹出口の形（メーカーの写真のような）：天井の白い四角い面＋上の黒い本体＋横の丸い口（ダクトの方を向く）。
     ダクトはその手前で止めて、フレキダクト（銀色・じゃばら）で口までつなぐ */
  /* 機器の真ん中：図面の四角（部品）の所（[11][12]）。無い時（前の版）はダクトの端から先へ */
  const dxW=typeof cxW==="number"?cxW-x:0,dzW=typeof czW==="number"?czW-z:0,cxL=typeof cxW==="number"?dxW*ux+dzW*uz:w/2+90,czL=typeof cxW==="number"?-dxW*uz+dzW*ux:0;
  /* 天井の高さ：機器の所が天井高の範囲（ceil・WCなどの低い天井）の中なら、その天井に合わせる */
  const zc0=ty==="g"?ceilAt(x+cxL*ux-czL*uz,z+cxL*uz+czL*ux):null,chg=zc0&&zc0.h?zc0.h:ch;
  if(ty==="g"){const fw=e10||150,bot=GY+chg,bh=Math.max(fw+50,180),cx=cxL,cz=czL;
   const pn=new THREE.Mesh(new THREE.BoxGeometry(w+80,14,d+80),M(0xf8fafc));pn.position.set(cx,bot-7,cz);g.add(pn);
   const gr=new THREE.Mesh(new THREE.BoxGeometry(w-20,3,d-20),M(0xcbd5e1));gr.position.set(cx,bot-15,cz);g.add(gr);   // 格子
   const bd=new THREE.Mesh(new THREE.BoxGeometry(w,bh,d),M(0x1f2937));bd.position.set(cx,bot+bh/2,cz);g.add(bd);   // 本体（黒）
   /* 横の丸い口：ダクトの端のある方の面（前・後ろ・左・右のどれか） */
   const ax=Math.abs(cx)>=Math.abs(cz),sx=ax?(cx>0?-1:1):0,sz=ax?0:(cz>0?-1:1),hf=ax?w/2:d/2;
   const sp=new THREE.Mesh(new THREE.CylinderGeometry(fw/2,fw/2,70,24),M(0x111827));if(ax)sp.rotation.z=Math.PI/2;else sp.rotation.x=Math.PI/2;sp.position.set(cx+sx*(hf+35),bot+bh/2,cz+sz*(hf+35));g.add(sp);
   if(!nof){
   /* フレキダクト：止めたダクトの端 → 口の先。曲がった管＋じゃばらの輪 */
   const L0=(()=>{const r=(D.ductS||[]).find(s=>Math.hypot(s[0]-x,s[1]-z)<5||Math.hypot(s[2]-x,s[3]-z)<5);return r?Math.hypot(r[2]-r[0],r[3]-r[1]):800})(),T0=flT(L0);
   const P0=new THREE.Vector3(-T0,GY+h,0),P3=new THREE.Vector3(cx+sx*(hf+70),bot+bh/2,cz+sz*(hf+70)),dl=P0.distanceTo(P3);
   const cv=new THREE.CubicBezierCurve3(P0,new THREE.Vector3(P0.x+dl*0.45,P0.y,0),new THREE.Vector3(P3.x+sx*dl*0.45,P3.y,P3.z+sz*dl*0.45),P3),fm=new THREE.MeshStandardMaterial({color:0xd1d5db,roughness:.35,metalness:.6});
   g.add(new THREE.Mesh(new THREE.TubeGeometry(cv,40,fw/2,16,false),fm));
   const rg=new THREE.TorusGeometry(fw/2+3,4,6,20),FL=cv.getLength();for(let s2=30;s2<FL-20;s2+=40){const t=s2/FL,q=cv.getPointAt(t),r=new THREE.Mesh(rg,fm);r.position.copy(q);r.lookAt(q.clone().add(cv.getTangentAt(t)));g.add(r)}
   try{const lf=label("〰 フレキダクト φ"+fw+" 約"+fmt(Math.ceil((FL+100)/100)*100),ext*0.02,"#f1f5f9f2","#334155","bld");lf.position.copy(cv.getPointAt(0.5)).add(new THREE.Vector3(0,fw,0));lf.userData.cat="ductEq";pxl(lf,11);g.add(lf)}catch(err){}}}
  else{const bx=new THREE.Mesh(new THREE.BoxGeometry(Math.max(w,200),250,Math.max(d,200)),M(0xe2e8f0));bx.position.set(Math.max(w,200)/2,GY+h,0);g.add(bx);
   const e2=new THREE.LineSegments(new THREE.EdgesGeometry(bx.geometry),new THREE.LineBasicMaterial({color:0x475569}));e2.position.copy(bx.position);g.add(e2)}
  g.position.set(x,0,z);g.rotation.y=th;g.userData.dl="duct";T.grp.add(g);
  const lb=label("🌀 "+txt,ext*0.022,"#f1f5f9f2","#334155","bld");lb.position.set(x+(ty==="g"?cxL*ux-czL*uz:0),GY+(ty==="g"?chg-120:h+220),z+(ty==="g"?cxL*uz+czL*ux:0));lb.userData.cat="ductEq";pxl(lb,12);T.grp.add(lb)}catch(err){console.warn("eq2",err)}});
 /* 点検口（図面の部品）：天井に白い枠。[x, z, 幅, 奥行, 天井高] */
 if(!bldHid("insp"))(D.insp||[]).forEach(([x,z,w,d,ch])=>{try{const zc=ceilAt(x,z),g=new THREE.Group(),y=GY+(zc&&zc.h?zc.h:ch)-6,mf=new THREE.MeshStandardMaterial({color:0xf1f5f9,roughness:.6}),t=40;
  [[w+2*t,d/2+t/2,0,0],[w+2*t,-d/2-t/2,0,0],[t,0,w/2+t/2,1],[t,0,-w/2-t/2,1]].forEach(([a,oz,ox,v])=>{const m=new THREE.Mesh(new THREE.BoxGeometry(v?t:a,12,v?d:t),mf);m.position.set(ox,y,oz);g.add(m)});
  const lid=new THREE.Mesh(new THREE.BoxGeometry(w,4,d),new THREE.MeshStandardMaterial({color:0xcbd5e1,roughness:.7}));lid.position.set(0,y-4,0);g.add(lid);
  g.position.set(x,0,z);g.userData.dl="duct";T.grp.add(g);
  const lb=label("🔲 点検口 "+w+"×"+d,ext*0.02,"#f1f5f9f2","#334155","bld");lb.position.set(x,y-120,z);lb.userData.cat="bld";pxl(lb,11);T.grp.add(lb)}catch(err){console.warn("insp",err)}});
 (D.vc||[]).forEach(([x,z,h,ux,uz,n,fd,k])=>{if(!dlOnOf(k))return;const r=(n-100)/50,L=(a,b)=>Math.max(a*0.45,a+(b-a)*r);
  const A=L(152,197),C=L(81,124),Hd=L(154,212),Jt=L(179,234),K=L(147,200),M=L(134,186),O=L(105,132),E=L(47,56)+(fd?L(8,23):0),B=Math.max(n*0.97,L(97,145)),F=7;
  const g=new THREE.Group(),ss=new THREE.MeshStandardMaterial({color:0xe8ecf0,roughness:.35,metalness:.3,side:THREE.DoubleSide}),dk=new THREE.MeshStandardMaterial({color:0x334155,roughness:.6});
  const U=(w,top,bot)=>{const sh=new THREE.Shape(),rr=w/2;sh.moveTo(-rr,bot);sh.lineTo(-rr,top-rr);sh.absarc(0,top-rr,rr,Math.PI,0,true);sh.lineTo(rr,bot);sh.lineTo(-rr,bot);return sh};
  const top=O,bot=O-Jt;
  // ツバ（壁に付く板）
  const fl=new THREE.Mesh(new THREE.ExtrudeGeometry(U(K,top,bot),{depth:F,bevelEnabled:false,curveSegments:24}),ss);fl.rotation.y=Math.PI/2;fl.position.x=0;g.add(fl);
  // フード：U字の筒（下は開いている）と前の板
  const ht=top-6,hb=ht-A,band=new THREE.Shape(),rr=M/2,th=1.5;band.moveTo(-rr,hb);band.lineTo(-rr,ht-rr);band.absarc(0,ht-rr,rr,Math.PI,0,true);band.lineTo(rr,hb);band.lineTo(rr-th,hb);band.lineTo(rr-th,ht-rr);band.absarc(0,ht-rr,rr-th,0,Math.PI,false);band.lineTo(-rr+th,hb);band.lineTo(-rr,hb);
  const hd=new THREE.Mesh(new THREE.ExtrudeGeometry(band,{depth:C,bevelEnabled:false,curveSegments:24}),ss);hd.rotation.y=Math.PI/2;hd.position.x=F;g.add(hd);
  const fr=new THREE.Mesh(new THREE.ExtrudeGeometry(U(M,ht,hb),{depth:2,bevelEnabled:false,curveSegments:24}),ss);fr.rotation.y=Math.PI/2;fr.position.x=F+C;g.add(fr);
  // 下の水切り（ツバの下）
  const lip=new THREE.Mesh(new THREE.BoxGeometry(14,8,Hd),ss);lip.position.set(F+7,bot-4,0);g.add(lip);
  // 中のルーバー（暗い面）と差し込み（ダクトの中へ）
  const ins=new THREE.Mesh(new THREE.CircleGeometry(B/2,24),dk);ins.rotation.y=Math.PI/2;ins.position.x=F+1;g.add(ins);
  const sp=new THREE.Mesh(new THREE.CylinderGeometry(B/2,B/2,E,24,1,true),ss);sp.rotation.z=Math.PI/2;sp.position.x=-E/2;g.add(sp);
  g.position.set(x,GY+h,z);g.rotation.y=Math.atan2(-uz,ux);g.userData.dl=k;g.traverse(q=>{q.userData.dl=k});T.grp.add(g);
  try{const lb=label("VC"+n+(fd?"(FD)":""),ext*0.02,"#f1f5f9f2","#334155","bld");lb.position.set(x+ux*(C+60),GY+h+A*0.6+60,z+uz*(C+60));lb.userData.dl=k;lb.userData.cat="ductEq";pxl(lb,12);T.grp.add(lb)}catch(err){}})}
/* 3Dの下の切りかえボタン：図面のダクト・衛生と、障害物の種類 */
/* 衛生の種類ごとの出し入れ（0 給水・給湯／1 汚水・排水／2 通気／3 その他。4 空調ドレンはドレンの続きなのでいつも出す） */
const ES_SUB=[[0,"給水・給湯","#2563eb"],[1,"汚水・排水","#a16207"],[2,"通気","#6b7280"],[3,"その他","#16a34a"]],esOn=sb=>!(st.dlSub&&st.dlSub[sb]===false);
let DLG=null,DLX=false;   // DLX：下のボタンを開いているか（ふだんは「🗂 表示」1つだけ。要る時だけ開く）   // 3Dの下のボタン：開いているグループ（null＝グループの一覧）
function dlBar(){const stg=document.getElementById("stage");if(!stg)return;let b=document.getElementById("dlBar");const D=APP==="bend"&&BH()?null:st.dln;
 const dk=DLK.filter(([k])=>D&&((D[k]&&D[k].length)||(D[k+"S"]&&D[k+"S"].length))),bk=(st.bld&&st.bld.length&&!BH())?BLD_TG.filter(([k])=>st.bld.some(o=>o.k===k)):[];
 const PLf=typeof PLAN!=="undefined"&&PLAN&&PLAN.img&&PLAN.mmpp&&PLAN.org?PLAN:null,PL2=PLf&&typeof PLAN2!=="undefined"&&PLAN2?PLAN2:null;   // 床に映す図面（図面のページだけ）・下の図面（shita.js）
 const big=!!(T&&T.full);   /* 全画面の時だけ大きく（図面の画面の小さい3Dでも小さく） */let hd=false;try{hd=big&&!EZ&&st.drain&&typeof DRN==="function"&&DRN().show!==false&&DRN().rows.length>0}catch(e){}   // アプリのドレンがある時も「🎨継手」を出す（曲げ共有は大きい3Dの時だけ）
 if(!dk.length&&!bk.length&&!PLf&&!hd){if(b)b.remove();const lg=document.getElementById("dlLeg");if(lg)lg.remove();return}
 /* 1列で横にスクロール（前と同じ）。右下の向きの矢印（右・上・前）に重ならないように：
    小さい3D＝今までの大きさで、目のボタンと矢印の間。大きい3D（全画面）＝少し大きくして、矢印のすぐ上に横いっぱい */
 const gz=Math.round(Math.min(104,Math.min(stg.clientWidth||390,stg.clientHeight||600)*0.34))+14;
 if(!b){b=document.createElement("div");b.id="dlBar";stg.appendChild(b)}
 b.style.cssText=`position:absolute;left:${big?10:62}px;right:${big?10:gz}px;bottom:${big?gz:10}px;z-index:6;display:flex;gap:${big?8:6}px;overflow-x:auto;-webkit-overflow-scrolling:touch;pointer-events:auto;scrollbar-width:none;padding:2px 0`;
 const sl=b.scrollLeft,btn=(a,k,n,col,on)=>`<button data-${a}="${k}" style="flex:none;height:${big?40:32}px;padding:0 ${big?13:9}px;border-radius:${big?20:16}px;font-weight:800;font-size:${big?14:12.5}px;border:2px solid ${col};background:${on?col:"#ffffffee"};color:${on?"#fff":col};box-shadow:0 1px 4px #0002">${on?"✓":"－"}${n}</button>`;
 /* グループ分け（レイヤーのように）：空調・ダクト・衛生・建築。グループを押すと中身が出る（‹ で戻る・「全部」でまとめて出し入れ） */
 const IT=[];   // [グループ, 部品のhtml, 表示中か, 表示にする/消す]
 if(PLf)IT.push(["arch",btn("fl","1",PLf.atCeil?"天井の図面":"床の図面","#a16207",!!PLf.show),!!PLf.show,v=>{PLf.show=v;try{if(window.zUpFloor)zUpFloor()}catch(err){}}]);
 const hasE=dk.some(([k])=>k==="eisei");
 if(PL2)IT.push([hasE?"eisei":"arch",btn("fl2","1","下の図面","#0f766e",!!PL2.show),!!PL2.show,v=>{PL2.show=v}]);   // 図面に衛生が無い時は建築へ（衛生のボタンを出さない）
 dk.forEach(([k,n,col])=>{if(k!=="eisei"){IT.push([k,btn("dl",k,n,col,dlOnOf(k)),dlOnOf(k),v=>{st.dlOn={...(st.dlOn||{}),[k]:v}}]);return}
  /* 衛生は種類ごと（図面にある種類だけ） */
  const has=new Set((D.eiseiS||[]).map(s=>s[8]));ES_SUB.forEach(([sb,n2,c2])=>{if(!has.has(sb))return;const on=dlOnOf("eisei")&&esOn(sb);IT.push(["eisei",btn("es",sb,n2,c2,on),on,v=>{st.dlSub={...(st.dlSub||{}),[sb]:v};if(v)st.dlOn={...(st.dlOn||{}),eisei:true}}])})});
 /* 空調：室内機・室外機（図面に置いた物とアプリの機器の模型） */
 let apI=false,apO=false;try{if(st.units&&st.units.on)Object.keys(st.units).forEach(t=>{const v=st.units[t];if(/^(s|e|L.+)$/.test(t)){if(["cas","cas2","ceil","wall","flr"].includes(v))apI=true;if(v==="out")apO=true}})}catch(e){}
 const hasB=k=>!BH()&&st.bld&&st.bld.some(o=>o.k===k);
 [["ind","室内機",hasB("ind")||apI],["out","室外機",hasB("out")||apO]].forEach(([k,n,has])=>{if(has)IT.push(["ac",btn("bh",k,n,"#0369a1",!bldHid(k)),!bldHid(k),v=>{st.bhid={...(st.bhid||{}),[k]:!v}}])});
 bk.forEach(([k,n])=>{if(k==="out")return;IT.push([k==="eq"?"duct":"arch",btn("bh",k,n,"#475569",!bldHid(k)),!bldHid(k),v=>{st.bhid={...(st.bhid||{}),[k]:!v}}])});
 if(D&&D.insp&&D.insp.length)IT.push(["arch",btn("bh","insp","点検口","#475569",!bldHid("insp")),!bldHid("insp"),v=>{st.bhid={...(st.bhid||{}),insp:!v}}]);   // 図面の点検口（天井の枠）
 const GR=[["ac","❄️空調","#0369a1"],["duct","🌀ダクト","#64748b"],["eisei","🚽衛生","#16a34a"],["arch","🧱建築","#92400e"]].filter(([g])=>IT.some(t=>t[0]===g));
 if(DLG&&!GR.some(([g])=>g===DLG))DLG=null;
 const fcB=dk.length||hd?btn("fc","1","🎨継手","#be123c",fitOn()):"";
 if(!DLX)b.innerHTML=`<button data-gx="1" style="flex:none;height:${big?40:32}px;padding:0 ${big?13:11}px;border-radius:${big?20:16}px;font-weight:800;font-size:${big?14:12.5}px;border:2px solid #334155;background:#ffffffee;color:#334155;box-shadow:0 1px 4px #0002">🗂 表示 ▸</button>`;
 else if(!DLG)b.innerHTML=`<button data-gx="0" style="flex:none;height:${big?40:32}px;padding:0 ${big?12:10}px;border-radius:${big?20:16}px;font-weight:800;font-size:${big?14:12.5}px;border:2px solid #334155;background:#334155;color:#fff;box-shadow:0 1px 4px #0002">✕</button>`+GR.map(([g,n,col])=>{const L=IT.filter(t=>t[0]===g),on=L.filter(t=>t[2]).length;return`<button data-grp="${g}" style="flex:none;height:${big?40:32}px;padding:0 ${big?13:9}px;border-radius:${big?20:16}px;font-weight:800;font-size:${big?14:12.5}px;border:2px solid ${col};background:${on?col:"#ffffffee"};color:${on?"#fff":col};box-shadow:0 1px 4px #0002">${n}${big?` ${on}/${L.length}`:""} ▸</button>`}).join("")+fcB;
 else{const [g,n,col]=GR.find(x=>x[0]===DLG),L=IT.filter(t=>t[0]===g),on=L.some(t=>t[2]);
  b.innerHTML=`<button data-gback="1" style="flex:none;height:${big?40:32}px;padding:0 ${big?13:9}px;border-radius:${big?20:16}px;font-weight:800;font-size:${big?14:12.5}px;border:2px solid ${col};background:${col};color:#fff;box-shadow:0 1px 4px #0002">‹ ${n}</button>`+btn("gall",g,on?"全部消す":"全部出す",col,false).replace(/>[✓－]/,">")+L.map(t=>t[1]).join("")+(g==="duct"||g==="eisei"?fcB:"")}
 b.scrollLeft=DLG===b.dataset.g?sl:0;b.dataset.g=DLG||"";
 const redo=()=>{save();if(T){build3D();T.dirty=true}else dlBar()};
 b.querySelectorAll("[data-gx]").forEach(x=>x.onclick=e=>{e.stopPropagation();DLX=x.dataset.gx==="1";DLG=null;dlBar()});
 b.querySelectorAll("[data-grp]").forEach(x=>x.onclick=e=>{e.stopPropagation();DLG=x.dataset.grp;dlBar()});
 b.querySelectorAll("[data-gback]").forEach(x=>x.onclick=e=>{e.stopPropagation();DLG=null;dlBar()});
 b.querySelectorAll("[data-gall]").forEach(x=>x.onclick=e=>{e.stopPropagation();const L=IT.filter(t=>t[0]===DLG),v=!L.some(t=>t[2]);L.forEach(t=>t[3](v));redo()});
 b.querySelectorAll("[data-es]").forEach(x=>x.onclick=e=>{e.stopPropagation();const sb=+x.dataset.es,on=dlOnOf("eisei")&&esOn(sb);st.dlSub={...(st.dlSub||{}),[sb]:!on};if(!on)st.dlOn={...(st.dlOn||{}),eisei:true};redo()});
 b.querySelectorAll("[data-dl]").forEach(x=>x.onclick=e=>{e.stopPropagation();const k=x.dataset.dl;st.dlOn={...(st.dlOn||{}),[k]:!dlOnOf(k)};redo()});
 b.querySelectorAll("[data-fl]").forEach(x=>x.onclick=e=>{e.stopPropagation();PLf.show=!PLf.show;try{if(window.zUpFloor)zUpFloor()}catch(err){}redo()});
 b.querySelectorAll("[data-fl2]").forEach(x=>x.onclick=e=>{e.stopPropagation();PL2.show=!PL2.show;redo()});
 b.querySelectorAll("[data-fc]").forEach(x=>x.onclick=e=>{e.stopPropagation();try{localStorage.setItem("pbm_fitcol",fitOn()?"0":"1")}catch(err){}redo()});
 /* 継手の色の見本（色分けが入っている時だけ・バーの上） */
 let lg=document.getElementById("dlLeg");const lgOn=big&&DLX&&fitOn()&&(hd||dk.some(([k])=>dlOnOf(k)));
 if(!lgOn){if(lg)lg.remove()}else{if(!lg){lg=document.createElement("div");lg.id="dlLeg";lg.style.cssText=`position:absolute;left:62px;bottom:14px;z-index:6;display:flex;gap:8px;flex-wrap:wrap;padding:3px 8px;border-radius:10px;background:#ffffffd9;font-size:11.5px;font-weight:800;color:#334155;pointer-events:none;width:max-content;max-width:calc(100% - ${62+gz}px)`;stg.appendChild(lg)}
  lg.innerHTML=Object.values(FIT_COL).map(([n,c])=>`<span><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:#${c.toString(16).padStart(6,"0")};vertical-align:-1px"></span> ${n}</span>`).join("")}
 b.querySelectorAll("[data-bh]").forEach(x=>x.onclick=e=>{e.stopPropagation();const k=x.dataset.bh;st.bhid={...(st.bhid||{}),[k]:!bldHid(k)};redo()})}
/* 3Dに描く（build3Dから呼ぶ。GY＝床の高さ） */
function addBld3D(GY,CH,ext){
 T.bldM=[];if(!st.bld||!st.bld.length||BH())return;
 const draw1=(o,i)=>{const K=BLDK[o.k],h=o.full?bldFullH(o,CH):o.h,y0=GY+(o.full?0:o.y);
  if(o.k==="ind"){const zc=ceilAt(o.x,o.z),CYd=GY+(zc?zc.h:CH),ib=indMesh(o,CYd);T.grp.add(ib.g);ib.g.userData.bld=i+1;
   T.bldM.push({i,k:"ind",c:new THREE.Vector3(ib.cx,ib.y0+ib.h/2,ib.cz),hw:ib.hw,hd:ib.hd,hh:ib.h/2,r:o.r,y0:ib.y0,h:ib.h,port:ib.port});
   const nm=o.m?(CAS2M[o.m]?CAS2M[o.m].n:"室内機"):fmt(o.w)+"×"+fmt(o.d);
   const s2=label("❄️ 室内機 "+nm,ext*0.03,"#dbeafef2","#1d4ed8");s2.position.set(ib.cx,CYd+120,ib.cz);s2.userData.cat="bld";pxl(s2,17);T.grp.add(s2);return}
  if(o.k==="ins"){const zc=ceilAt(o.x,o.z),yc=GY+(zc?zc.h:CH),g=new THREE.Group();   // 点検口：天井の面に、枠と板
   const pl=new THREE.Mesh(new THREE.BoxGeometry(o.w,6,o.d),new THREE.MeshStandardMaterial({color:0xccfbf1,transparent:true,opacity:.85,roughness:.7,depthWrite:false}));pl.position.y=-4;g.add(pl);
   [[o.w+40,o.d/2+10,0],[o.w+40,-o.d/2-10,0],[o.d+40,o.w/2+10,1],[o.d+40,-o.w/2-10,1]].forEach(([L,q,v])=>{const f=new THREE.Mesh(new THREE.BoxGeometry(v?20:L,10,v?L:20),new THREE.MeshStandardMaterial({color:0x0d9488,roughness:.5}));f.position.set(v?q:0,-6,v?0:q);g.add(f)});
   g.position.set(o.x,yc,o.z);g.rotation.y=-o.r*Math.PI/180;g.userData.bld=i+1;g.traverse(c=>{c.userData.bld=i+1});T.grp.add(g);
   T.bldM.push({i,k:"ins",c:new THREE.Vector3(o.x,yc-5,o.z),hw:o.w/2+20,hd:o.d/2+20,hh:10,r:o.r,y0:yc-10,h:10});
   const s0=label("🔲 点検口 "+(o.w===o.d?fmt(o.w)+"角":fmt(o.w)+"×"+fmt(o.d)),ext*0.028,"#ccfbf1f2","#115e59","bld");s0.position.set(o.x,yc-80,o.z);s0.userData.cat="bld";pxl(s0,15);T.grp.add(s0);return}
  if(o.k==="eq"&&typeof VENTM!=="undefined"&&VENTM[o.m]){const V=VENTM[o.m],g=new THREE.Group(),A=V.A,B=V.B,C=V.C,y0e=GY+o.y;
   /* メーカー外形図（LGH-N15RXW3 の DXF）から読んだ形：本体は外形寸法より左右 14 小さい箱、ダクト口は奥行の端から L と L＋K（EA・RA が L、OA・SA が L＋K）、
      高さは上から 195／289、側面に制御箱（RA・SA 側）とメンテナンスカバー（OA・SA 側＝手前）、四隅に天吊金具。他の機種は同じ割合で */
   const MT=(c,o2)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.55,metalness:.15},o2||{}));
   const bx=(w,h,d,x,y,z,m,ed)=>{const mm=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);mm.position.set(x,y,z);g.add(mm);
    if(ed){try{const e=new THREE.LineSegments(new THREE.EdgesGeometry(mm.geometry),new THREE.LineBasicMaterial({color:ed}));e.position.copy(mm.position);g.add(e)}catch(err){}}return mm};
   const a=A-14,b=B-14,dy=C*(94/289),jl=V.J+7,steel=MT(0xd1d5db,{metalness:.55,roughness:.35});
   bx(a,C,b,0,C/2,0,MT(0xeef0f2),0x475569);                                   // 本体
   bx(a-8,3,b-8,0,C+1.5,0,MT(0xe2e5e9));bx(a-8,3,b-8,0,-1.5,0,MT(0xe2e5e9));   // 上下の板
   [-1,1].forEach(sx=>{bx(4,C-16,b-20,sx*(a/2+2),C/2,0,MT(0xe5e7eb))});        // 両端の板（ダクト側）
   const cw=Math.min(310,a*0.4);bx(cw,C-4,15,0,C/2,b/2+7.5,MT(0xcbd5e1),0x64748b);      // メンテナンスカバー（手前）
   [-1,1].forEach(sx=>bx(26,30,10,sx*(cw/2-30),C/2,b/2+20,MT(0x475569)));              // カバーの取っ手
   const cbL=Math.min(175,a*0.23),cbx=a/2-28-cbL/2;bx(cbL,Math.min(259,C-30),113,cbx,C/2+4,b/2+56.5,MT(0xdfe3e8),0x64748b);   // 制御箱（RA・SA 側の手前）
   [0,1,2].forEach(q=>{const ko=new THREE.Mesh(new THREE.CylinderGeometry(11,11,4,14),MT(0x94a3b8));ko.rotation.z=Math.PI/2;ko.position.set(cbx+cbL/2+2,C*0.72-q*48,b/2+56.5);g.add(ko)});   // 配線の穴
   [-1,1].forEach(sx=>[-1,1].forEach(sz=>{const xx=sx*(V.D/2+6),zz=sz*(b/2);   // 天吊金具：側面の板＋穴あきの耳
    bx(36,110,4,xx-sx*4,C-75,zz+sz*2,steel);bx(36,5,V.F+12,xx,C-65,zz+sz*(V.F+12)/2,steel);
    const ho=new THREE.Mesh(new THREE.CylinderGeometry(7,7,7,12),MT(0x1f2937));ho.position.set(xx,C-65,sz*V.E/2);g.add(ho);
    const bl=Math.max(50,o.br||300),bt=new THREE.Mesh(new THREE.CylinderGeometry(5,5,bl+70,8),MT(0x8b5cf6));bt.position.set(xx,C-65+(bl+70)/2-20,sz*V.E/2);g.add(bt);
    [-1,1].forEach(q=>{const nt=new THREE.Mesh(new THREE.CylinderGeometry(10,10,8,6),MT(0x6b7280,{metalness:.6}));nt.position.set(xx,C-65+q*9,sz*V.E/2);g.add(nt)})}));
   /* ダクトの差し込み口：左 EA（奥）・OA（手前）、右 RA（奥）・SA（手前）。座の板＋フランジ＋筒（外φH・内φG） */
   const sp=MT(0xcbd5e1,{roughness:.3,metalness:.65});
   [["EA",-1,-1,0xdc2626],["OA",-1,1,0x16a34a],["RA",1,-1,0xea580c],["SA",1,1,0x2563eb]].forEach(([nm,sx,sz,col])=>{const zc=-B/2+V.L+(sz>0?V.K:0),R=V.H/2;   /* 奥行の端から L・L＋K */
    const pl=bx(5,R*2+26,R*2+26,sx*(a/2+2.5),dy,zc,MT(0xd4d8dd),0x64748b);
    const fl=new THREE.Mesh(new THREE.CylinderGeometry(R+12.5,R+12.5,6,28),sp);fl.rotation.z=Math.PI/2;fl.position.set(sx*(a/2+8),dy,zc);g.add(fl);
    const tb=new THREE.Mesh(new THREE.CylinderGeometry(R,R*1.04,jl,28,1,true),sp);tb.rotation.z=Math.PI/2;tb.position.set(sx*(a/2+jl/2),dy,zc);g.add(tb);
    const ins=new THREE.Mesh(new THREE.CircleGeometry(V.G/2,24),new THREE.MeshBasicMaterial({color:0x1f2937,side:THREE.DoubleSide}));ins.rotation.y=Math.PI/2;ins.position.set(sx*(a/2+jl-6),dy,zc);g.add(ins);
    [0,1,2,3].forEach(q=>{const t2=q*Math.PI/2+Math.PI/4,sc=new THREE.Mesh(new THREE.SphereGeometry(4,6,4),MT(0x334155));sc.position.set(sx*(a/2+11),dy+Math.sin(t2)*(R+7),zc+Math.cos(t2)*(R+7));g.add(sc)});
    const rg=new THREE.Mesh(new THREE.TorusGeometry(R+3,4,6,24),new THREE.MeshBasicMaterial({color:col}));rg.rotation.y=Math.PI/2;rg.position.set(sx*(a/2+jl),dy,zc);g.add(rg);
    const lb=label(nm,ext*0.022,"#ffffffee","#"+col.toString(16).padStart(6,"0"),"bld");lb.position.set(sx*(a/2+jl+60),dy+R+40,zc);lb.userData.cat="ductEq";pxl(lb,13);g.add(lb)});
   g.position.set(o.x,y0e,o.z);g.rotation.y=-o.r*Math.PI/180;g.userData.bld=i+1;g.traverse(q=>{if(!q.isSprite)q.userData.bld=i+1});T.grp.add(g);
   const hw=(o.r%180?B:A)/2+V.J,hd=(o.r%180?A:B)/2;T.bldM.push({i,k:"eq",c:new THREE.Vector3(o.x,y0e+C/2,o.z),hw:A/2+V.J,hd:B/2+110,hh:C/2,r:o.r,y0:y0e,h:C});
   const s0=label("🌀 ロスナイ "+V.n+"（"+f0(A)+"×"+f0(B)+"×"+f0(C)+" 下端FL+"+f0(o.y)+"）",ext*0.028,"#f1f5f9f2","#334155","bld");s0.position.set(o.x,y0e+C+80,o.z);s0.userData.cat="ductEq";pxl(s0,15);T.grp.add(s0);return}
  if(o.k==="hole"){const g=new THREE.Group(),L=o.d+30,cy=new THREE.Mesh(new THREE.CylinderGeometry(o.w/2,o.w/2,L,28),new THREE.MeshBasicMaterial({color:0x111827}));cy.rotation.x=Math.PI/2;g.add(cy);
   [-1,1].forEach(sg=>{const t=new THREE.Mesh(new THREE.TorusGeometry(o.w/2,Math.max(4,o.w*.07),8,28),new THREE.MeshBasicMaterial({color:0xfacc15}));t.position.z=sg*(o.d/2+16);g.add(t)});
   g.position.set(o.x,GY+o.y,o.z);g.rotation.y=-o.r*Math.PI/180;g.userData.bld=i+1;T.grp.add(g);
   T.bldM.push({i,k:"hole",c:new THREE.Vector3(o.x,GY+o.y,o.z),hw:o.w/2+30,hd:o.d/2+20,hh:o.w/2+30,r:o.r,y0:GY+o.y-o.w/2,h:o.w});
   const s3=label("🕳️ 穴 φ"+fmt(o.w)+" 床から"+fmt(o.y),ext*0.026,"#fef9c3f2","#713f12");s3.position.set(o.x,GY+o.y+o.w/2+ext*0.03,o.z);s3.userData.cat="bld";pxl(s3,15);T.grp.add(s3);return}
  if(o.k==="door"){const g=new THREE.Group(),th=-o.r*Math.PI/180,W2=o.w,H2=o.h||2000,D2=o.d||150,wood=new THREE.MeshStandardMaterial({color:0xc08a4a,roughness:.7}),fr=new THREE.MeshStandardMaterial({color:0x6b4423,roughness:.6});
   const bx2=(w,h2,d,x,y,z,mt)=>{const mm=new THREE.Mesh(new THREE.BoxGeometry(w,h2,d),mt);mm.position.set(x,y,z);g.add(mm);return mm};
   bx2(40,H2,D2+20,-W2/2-20,H2/2,0,fr);bx2(40,H2,D2+20,W2/2+20,H2/2,0,fr);bx2(W2+80,40,D2+20,0,H2+20,0,fr);   // 枠
   if(o.m==="swing"){const p=new THREE.Group();p.position.set(-W2/2,0,D2/2);const pn=new THREE.Mesh(new THREE.BoxGeometry(W2,H2-10,40),wood);pn.position.set(W2/2,H2/2,20);p.add(pn);p.rotation.y=0;g.add(p);
    for(let k=0;k<10;k++){const a0=k/10*Math.PI/2,a1=(k+1)/10*Math.PI/2,ax=-W2/2+W2*Math.cos(a0),az=D2/2+W2*Math.sin(a0),bx3=-W2/2+W2*Math.cos(a1),bz=D2/2+W2*Math.sin(a1),L2=Math.hypot(bx3-ax,bz-az);
     const sg=bx2(L2,6,14,(ax+bx3)/2,4,(az+bz)/2,new THREE.MeshBasicMaterial({color:0xb45309}));sg.rotation.y=-Math.atan2(bz-az,bx3-ax)}}
   else{const Lf=W2/2+80;bx2(Lf,H2-10,35,-W2/2+Lf/2,H2/2,-D2/4,wood);bx2(Lf,H2-10,35,W2/2-Lf/2,H2/2,D2/4,wood)}   // 引き戸：2枚の戸（前後にずらし、重なりを作る）   // 引き戸：少し開いた戸と上のレール
   g.position.set(o.x,y0,o.z);g.rotation.y=th;g.userData.bld=i+1;g.traverse(c=>{c.userData.bld=i+1});T.grp.add(g);
   T.bldM.push({i,k:"door",c:new THREE.Vector3(o.x,y0+H2/2,o.z),hw:W2/2,hd:D2/2,hh:H2/2,r:o.r,y0,h:H2});
   const s4=label("🚪 "+(o.m==="swing"?"開き戸":"引き戸")+" 幅"+fmt(W2),ext*0.026,"#fef3c7f2","#78350f");s4.position.set(o.x,y0+H2+ext*0.03,o.z);s4.userData.cat="bld";pxl(s4,15);T.grp.add(s4);return}
  if(o.k==="ceil"){const g=new THREE.Group(),yc=GY+o.h,yM=GY+CH;   // 天井高の範囲：その高さに天井の板＋メインの天井から下がる「垂れ壁」
   const pl=new THREE.Mesh(new THREE.BoxGeometry(o.w,8,o.d),new THREE.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:.5,depthWrite:false}));pl.position.set(0,-4,0);g.add(pl);
   if(yM-yc>20){const dh=yM-yc,sk=new THREE.MeshBasicMaterial({color:0x7dd3fc,transparent:true,opacity:.45,side:THREE.DoubleSide,depthWrite:false});
    [[o.w,0,o.d/2],[o.w,0,-o.d/2],[o.d,1,o.w/2],[o.d,1,-o.w/2]].forEach(([L,v,q])=>{const f=new THREE.Mesh(new THREE.PlaneGeometry(L,dh),sk);f.position.set(v?q:0,dh/2,v?0:q);if(v)f.rotation.y=Math.PI/2;g.add(f)})}
   try{const e=new THREE.LineSegments(new THREE.EdgesGeometry(pl.geometry),new THREE.LineBasicMaterial({color:0x0284c7}));e.position.copy(pl.position);g.add(e)}catch(err){}
   g.position.set(o.x,yc,o.z);g.rotation.y=-o.r*Math.PI/180;g.userData.bld=i+1;g.traverse(c=>{c.userData.bld=i+1});T.grp.add(g);
   T.bldM.push({i,k:"ceil",c:new THREE.Vector3(o.x,yc,o.z),hw:o.w/2,hd:o.d/2,hh:10,r:o.r,y0:yc,h:10});
   const s5=label("📐 天井 CH"+fmt(o.h)+(o.n?"（"+o.n+"）":""),ext*0.03,"#e0f2fef2","#075985","bld");s5.position.set(o.x,yc-60,o.z);s5.userData.cat="bld";pxl(s5,17);T.grp.add(s5);return}
  if(o.k==="win"){const g=new THREE.Group(),Ww=o.w,Hw=o.h,Dw=o.d||150,fr=new THREE.MeshStandardMaterial({color:0x9ca3af,roughness:.4,metalness:.5}),gl=new THREE.MeshStandardMaterial({color:0x7dd3fc,transparent:true,opacity:.35,roughness:.1,depthWrite:false}),b3=(a,b2,c,x,y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(a,b2,c),m);q.position.set(x,y,z);g.add(q);return q};
   b3(Ww,40,Dw,0,20,0,fr);b3(Ww,40,Dw,0,Hw-20,0,fr);b3(40,Hw,Dw,-Ww/2+20,Hw/2,0,fr);b3(40,Hw,Dw,Ww/2-20,Hw/2,0,fr);if(Ww>1200)b3(30,Hw,40,0,Hw/2,0,fr);   // 窓枠（幅が広い時は真ん中に召し合わせ）
   b3(Ww-60,Hw-60,8,0,Hw/2,0,gl);g.position.set(o.x,GY+o.y,o.z);g.rotation.y=-o.r*Math.PI/180;g.userData.bld=i+1;g.traverse(c=>{c.userData.bld=i+1});T.grp.add(g);
   T.bldM.push({i,k:"win",c:new THREE.Vector3(o.x,GY+o.y+Hw/2,o.z),hw:Ww/2,hd:Dw/2,hh:Hw/2,r:o.r,y0:GY+o.y,h:Hw});
   const s8=label("🪟 窓 幅"+fmt(Ww)+" 高さ"+fmt(Hw)+"（下端 FL+"+fmt(o.y)+"）",ext*0.026,"#e0f2fef2","#075985","bld");s8.position.set(o.x,GY+o.y+Hw+60,o.z);s8.userData.cat="bld";pxl(s8,15);T.grp.add(s8);return}
  if(o.k==="rack"){const g=new THREE.Group(),Lr=o.w,Wr=o.d,Hr=Math.min(150,o.h||100),ms=new THREE.MeshStandardMaterial({color:0xcbd5e1,roughness:.4,metalness:.5}),b3=(a,b2,c,x,y,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(a,b2,c),ms);q.position.set(x,y,z);g.add(q)};
   b3(Lr,Hr,20,0,Hr/2,Wr/2-10);b3(Lr,Hr,20,0,Hr/2,-Wr/2+10);for(let xx=-Lr/2+150;xx<Lr/2;xx+=300)b3(30,20,Wr-20,xx,10,0);   // 親げた2本＋子げた（300ピッチ）
   g.position.set(o.x,GY+o.y,o.z);g.rotation.y=-o.r*Math.PI/180;g.userData.bld=i+1;g.traverse(c=>{c.userData.bld=i+1});T.grp.add(g);
   T.bldM.push({i,k:"rack",c:new THREE.Vector3(o.x,GY+o.y+Hr/2,o.z),hw:Lr/2,hd:Wr/2,hh:Hr/2,r:o.r,y0:GY+o.y,h:Hr});
   const s6=label("⚡ 電気ラック 幅"+fmt(Wr)+" 下端FL+"+fmt(o.y),ext*0.028,"#f1f5f9f2","#334155","bld");s6.position.set(o.x,GY+o.y+Hr+60,o.z);s6.userData.cat="bld";pxl(s6,15);T.grp.add(s6);return}
  if(o.k==="wall"&&o.m==="lgs"){const g=new THREE.Group(),Lw=o.w,Dw=o.d,Hs=h,stD=Math.min(o.st||65,Dw-10),bt=12.5,nl=o.bl||0,nr=o.br||0,steel=new THREE.MeshStandardMaterial({color:0xb8c2cc,roughness:.35,metalness:.6}),
    bd=new THREE.MeshStandardMaterial({color:0xf3eee4,roughness:.9,transparent:true,opacity:.55,depthWrite:false}),b3=(a,b2,c,x,y,z,m)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(a,b2,c),m);q.position.set(x,y,z);g.add(q);return q};
   /* 軽量鉄骨の下地：上下のランナー＋スタッド（@455）。ボードは両側に枚数ぶん（半透明で下地が見える） */
   const z0=-Dw/2+nl*bt+stD/2*0+(Dw-(nl+nr)*bt-stD)/2;b3(Lw,30,stD,0,15,z0+stD/2,steel);b3(Lw,30,stD,0,Hs-15,z0+stD/2,steel);
   for(let x=-Lw/2+25;x<=Lw/2-25;x+=455){b3(45,Hs-60,stD,x,Hs/2,z0+stD/2,steel)}b3(45,Hs-60,stD,Lw/2-25,Hs/2,z0+stD/2,steel);
   for(let k=0;k<nl;k++)b3(Lw,Hs,bt,0,Hs/2,-Dw/2+bt/2+k*bt,bd);for(let k=0;k<nr;k++)b3(Lw,Hs,bt,0,Hs/2,Dw/2-bt/2-k*bt,bd);
   try{const e=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(Lw,Hs,Dw)),new THREE.LineBasicMaterial({color:0x64748b}));e.position.set(0,Hs/2,0);g.add(e)}catch(err){}
   g.position.set(o.x,y0,o.z);g.rotation.y=-o.r*Math.PI/180;g.userData.bld=i+1;g.traverse(c=>{c.userData.bld=i+1});T.grp.add(g);
   T.bldM.push({i,k:"wall",c:new THREE.Vector3(o.x,y0+Hs/2,o.z),hw:Lw/2,hd:Dw/2,hh:Hs/2,r:o.r,y0,h:Hs});
   const s9=label("🧱 軽量鉄骨"+fmt(stD)+"＋ボード"+(nl||nr?nl+"枚/"+nr+"枚":"")+"（厚"+fmt(Dw)+"）",ext*0.026,"#f1f5f9f2","#334155","bld");s9.position.set(o.x,y0+Math.min(Hs,2400)+40,o.z);s9.userData.cat="bld";pxl(s9,15);T.grp.add(s9);return}
  if(o.k==="col"&&o.m==="h"){const g=new THREE.Group(),Bf=o.w,Dh=o.d,tf=Math.max(12,Math.round(Dh*0.05)),tw=Math.max(9,Math.round(Bf*0.04)),ms=new THREE.MeshStandardMaterial({color:0x6b7280,roughness:.6,metalness:.3});   // H鋼：フランジ（幅w）2枚＋ウェブ
   const b3=(a,b2,c,z)=>{const q=new THREE.Mesh(new THREE.BoxGeometry(a,h,c),ms);q.position.set(0,h/2,z);g.add(q);try{const e=new THREE.LineSegments(new THREE.EdgesGeometry(q.geometry),new THREE.LineBasicMaterial({color:0x374151}));e.position.copy(q.position);g.add(e)}catch(err){}};
   b3(Bf,h,tf,Dh/2-tf/2);b3(Bf,h,tf,-Dh/2+tf/2);b3(tw,h,Dh-2*tf,0);
   g.position.set(o.x,y0,o.z);g.rotation.y=-o.r*Math.PI/180;g.userData.bld=i+1;g.traverse(c=>{c.userData.bld=i+1});T.grp.add(g);
   T.bldM.push({i,k:"col",c:new THREE.Vector3(o.x,y0+h/2,o.z),hw:o.w/2,hd:o.d/2,hh:h/2,r:o.r,y0,h});
   const s7=label("🏛 H鋼 "+fmt(Dh)+"×"+fmt(Bf),ext*0.028,"#f1f5f9f2","#334155","bld");s7.position.set(o.x,y0+Math.min(h,2400)+40,o.z);s7.userData.cat="bld";pxl(s7,15);T.grp.add(s7);return}
  const isW=o.k==="wall";
  const m=new THREE.Mesh(new THREE.BoxGeometry(o.w,h,o.d),new THREE.MeshStandardMaterial({color:isW?0xe2e8f0:K.c,transparent:true,opacity:o.k==="box"||o.k==="out"||o.k==="eq"?.85:o.k==="spot"?.3:isW?.22:.45,depthWrite:false,roughness:.8}));
  m.position.set(o.x,y0+h/2,o.z);m.rotation.y=-o.r*Math.PI/180;m.renderOrder=-1;m.userData.bld=i+1;T.grp.add(m);
  try{if(THREE.EdgesGeometry){const e=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:isW?0x334155:K.c}));e.position.copy(m.position);e.rotation.y=m.rotation.y;e.userData.bld=i+1;T.grp.add(e)}}catch(err){}
  T.bldM.push({i,k:o.k,c:new THREE.Vector3(o.x,y0+h/2,o.z),hw:o.w/2,hd:o.d/2,hh:h/2,r:o.r,y0,h});
  const t=K.i+" "+K.n+" "+(o.k==="out"?(OUTM[o.m]?OUTM[o.m].n:"")+" "+fmt(o.w)+"×"+fmt(o.d):o.k==="spot"?fmt(o.w)+"×"+fmt(o.d):o.k==="beam"?fmt(o.d)+"×"+fmt(o.h)+" 梁下"+fmt(o.y):o.k==="box"?fmt(o.w)+"×"+fmt(o.d)+"×"+fmt(o.h)+" 下面"+fmt(o.y):o.k==="eq"?(o.n||"")+" "+fmt(o.w)+"×"+fmt(o.d)+"×"+fmt(o.h)+" 下端FL+"+fmt(o.y):o.k==="wall"?"厚"+fmt(o.d)+" 長"+fmt(o.w):fmt(o.w)+"×"+fmt(o.d));
  const s=label(t,ext*0.03,"#f1f5f9f2","#334155","bld");s.position.set(o.x,y0+h+40,o.z);s.userData.cat="bld";pxl(s,17);T.grp.add(s)};
 /* 種類ごとに隠した物は描くが見せない（配管が当たっているかの判定には使う） */
 st.bld.forEach((o,i)=>{const n0=T.grp.children.length;draw1(o,i);if(bldHid(o.k))for(let j=n0;j<T.grp.children.length;j++)T.grp.children[j].visible=false});
 try{indDims(ext)}catch(e){console.warn("indDims",e)}
 try{pipeHits(ext)}catch(e){console.warn("hits",e)}
}
/* 配管が壁・柱・梁・障害物・機器に当たっていないか調べて、当たっていたら ⚠️ を出す（穴の所は通ってOK） */
let HIT_SIG="";
function pipeHits(ext){T.hits=[];if(!T.segs||!T.segs.length||!T.bldM||!T.bldM.length)return;
 const solid=T.bldM.filter(m=>["wall","col","beam","box","out","ind","rack","eq"].includes(m.k)),holes=T.bldM.filter(m=>m.k==="hole"||m.k==="door"||m.k==="win");
 const inBox=(m,p,mg)=>{const th=m.r*Math.PI/180,co=Math.cos(th),si=Math.sin(th),dx=p.x-m.c.x,dz=p.z-m.c.z,lx=dx*co+dz*si,lz=-dx*si+dz*co;
  return Math.abs(lx)<m.hw+mg&&Math.abs(lz)<m.hd+mg&&Math.abs(p.y-m.c.y)<m.hh+mg};
 const inHole=p=>holes.some(hm=>{const o=st.bld[hm.i];if(!o)return false;if(hm.k==="door")return inBox(hm,p,0);const th=hm.r*Math.PI/180,co=Math.cos(th),si=Math.sin(th),dx=p.x-hm.c.x,dz=p.z-hm.c.z,lx=dx*co+dz*si,lz=-dx*si+dz*co;
  return Math.abs(lz)<hm.hd+60&&Math.hypot(lx,p.y-hm.c.y)<o.w/2+30});
 const tot=T.segs.reduce((a,s2)=>a+s2.a.distanceTo(s2.b),0);let run=0;const hit=new Map();
 T.segs.forEach(sg=>{const L=sg.a.distanceTo(sg.b),n=Math.max(1,Math.ceil(L/40));
  for(let k=0;k<=n;k++){const t=k/n,d=run+L*t;if(d<200||tot-d<200)continue;const p=sg.a.clone().lerp?sg.a.clone().multiplyScalar(1-t).add(sg.b.clone().multiplyScalar(t)):sg.a;
   for(const m of solid){if(hit.has(m.i))continue;if(inBox(m,p,-5)&&!inHole(p)){hit.set(m.i,{p:p.clone(),row:sg.row,g:sg.g});}}}
  run+=L});
 hit.forEach((h,i)=>{const o=st.bld[i];if(!o)return;T.hits.push({i,k:o.k,row:h.row,g:h.g});
  const s5=label("⚠️ ここで"+(BLDK[o.k]?BLDK[o.k].n:"")+"に当たります",ext*0.032,"#fee2e2f2","#b91c1c");s5.position.copy(h.p);s5.userData.cat="hit";pxl(s5,18,{t:"up"},0);T.grp.add(s5);
  const b=new THREE.Mesh(new THREE.SphereGeometry(Math.max(40,ext*0.008),16,12),new THREE.MeshBasicMaterial({color:0xef4444,transparent:true,opacity:.85,depthTest:false}));b.position.copy(h.p);b.renderOrder=9;T.grp.add(b);
  T.grp.children.forEach(c=>{if(c.userData&&c.userData.bld===i+1&&c.material&&c.material.color&&c.material.color.setHex){c.material=c.material.clone();c.material.color.setHex(0xef4444);if(c.material.opacity!==undefined&&c.material.transparent)c.material.opacity=Math.max(c.material.opacity,.45)}})});
 const sig=T.hits.map(h=>h.i+":"+h.row).join(",");
 if(sig&&sig!==HIT_SIG){const names=[...new Set(T.hits.map(h=>BLDK[h.k]?BLDK[h.k].n:""))].join("・");setTimeout(()=>toast("⚠️ 配管が "+names+" に当たっています（赤い所）"),300)}
 HIT_SIG=sig}
/* 室内機（天井に付く）：機種ならその模型、機種なしなら箱。天井面の真ん中が (x,z) */
function indMesh(o,CYd){const V=THREE.Vector3,th=-o.r*Math.PI/180;
 if(!o.m){const h=o.h,g=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(o.w,h,o.d),new THREE.MeshStandardMaterial({color:0x60a5fa,roughness:.6}));
  m.position.set(0,-h/2,0);g.add(m);try{const e=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:0x1d4ed8}));e.position.copy(m.position);g.add(e)}catch(err){}
  g.rotation.y=th;g.position.set(o.x,CYd-o.y,o.z);g.updateMatrixWorld(true);
  return{g,cx:o.x,cz:o.z,hw:o.w/2,hd:o.d/2,h,y0:CYd-o.y-h,port:null}}
 const mk=makeUnit("cas2",{kind:st.info.kind,mm:o.m,ck:st.units.cs}),g=mk.g;
 g.rotation.y=0;g.position.set(0,0,0);g.updateMatrixWorld(true);
 const c0=g.localToWorld(new V(...mk.c2.ceil)),b0=(typeof uBox==="function"?uBox:g2=>{g2.updateMatrixWorld(true);const b=new THREE.Box3();g2.traverse(o2=>{if(o2.geometry&&!(o2.userData&&(o2.userData.dimcat||o2.userData.lab)))b.union(new THREE.Box3().setFromObject(o2))});return b})(g),bc=b0.getCenter(new V()),ox=bc.x-c0.x,oz=bc.z-c0.z,hw=(b0.max.x-b0.min.x)/2,hd=(b0.max.z-b0.min.z)/2,hy0=b0.min.y-c0.y,hy1=b0.max.y-c0.y;
 g.rotation.y=th;g.updateMatrixWorld(true);
 const c=g.localToWorld(new V(...mk.c2.ceil));g.position.set(o.x-c.x,CYd-c.y,o.z-c.z);g.updateMatrixWorld(true);
 const co=Math.cos(-th),si=Math.sin(-th);   // 向き r（度）で回した先
 const cx=o.x+ox*Math.cos(th)+oz*Math.sin(th),cz=o.z-ox*Math.sin(th)+oz*Math.cos(th);
 return{g,cx,cz,hw,hd,h:Math.min(hy1,0)-hy0,y0:CYd+hy0,port:g.position.clone()}}
/* 壁・柱・障害物・ほかの室内機までの距離を、室内機のまわりに出す */
const IND_SIDE={px:"配管側",nx:"反対側",pz:"右側",nz:"左側"},IND_KN={col:"柱",wall:"壁",box:"障害物",ind:"室内機",ins:"点検口",out:"室外機",door:"扉",win:"窓",rack:"ラック",hole:"穴",spot:"置場",ceil:"天井の範囲"};
function indDims(ext){
 const ms=T.bldM;if(!ms)return;
 ms.forEach(a=>{if(a.k!=="ind")return;
  const th=a.r*Math.PI/180,co=Math.cos(th),si=Math.sin(th);
  const toL=(x,z)=>{const dx=x-a.c.x,dz=z-a.c.z;return[dx*co+dz*si,-dx*si+dz*co]},toW=(lx,lz)=>[a.c.x+lx*co-lz*si,a.c.z+lx*si+lz*co];
  const best={};
  ms.forEach(b=>{if(b===a||b.k==="beam")return;
   if(!(b.y0+b.h>a.y0+1&&b.y0<a.y0+a.h-1))return;
   const bt=b.r*Math.PI/180,bc=Math.cos(bt),bs=Math.sin(bt);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
   [-1,1].forEach(sx=>[-1,1].forEach(sz=>{const l=toL(b.c.x+sx*b.hw*bc-sz*b.hd*bs,b.c.z+sx*b.hw*bs+sz*b.hd*bc);x0=Math.min(x0,l[0]);x1=Math.max(x1,l[0]);z0=Math.min(z0,l[1]);z1=Math.max(z1,l[1])}));
   const zo0=Math.max(z0,-a.hd),zo1=Math.min(z1,a.hd),xo0=Math.max(x0,-a.hw),xo1=Math.min(x1,a.hw),put=(k,g,mid,q)=>{if(!best[k]||g<best[k].g)best[k]={g:Math.round(g),mid,k:b.k,q}};
   if(zo1-zo0>1){if(x0>=a.hw-1)put("px",x0-a.hw,(zo0+zo1)/2,x0);if(x1<=-a.hw+1)put("nx",-a.hw-x1,(zo0+zo1)/2,x1)}
   if(xo1-xo0>1){if(z0>=a.hd-1)put("pz",z0-a.hd,(xo0+xo1)/2,z0);if(z1<=-a.hd+1)put("nz",-a.hd-z1,(xo0+xo1)/2,z1)}});
  a.gaps=best;
  const y=a.y0+a.h*0.5,th2=Math.max(6,ext*0.004);
  Object.keys(best).forEach(k=>{const q=best[k],ax=k[1]==="x",sg=k[0]==="p"?1:-1;
   const f=ax?[sg*a.hw,q.mid]:[q.mid,sg*a.hd],t=ax?[q.q,q.mid]:[q.mid,q.q],p1=toW(f[0],f[1]),p2=toW(t[0],t[1]),len=Math.hypot(p2[0]-p1[0],p2[1]-p1[1]);if(len<1)return;
   const m=new THREE.Mesh(new THREE.BoxGeometry(th2,th2,len),new THREE.MeshBasicMaterial({color:0xdc2626,depthTest:false,transparent:true}));
   m.position.set((p1[0]+p2[0])/2,y,(p1[1]+p2[1])/2);m.rotation.y=Math.atan2(p2[0]-p1[0],p2[1]-p1[1]);m.renderOrder=9;m.userData.bld=a.i+1;T.grp.add(m);
   const lb=label(IND_KN[q.k]+"まで "+fmt(q.g),ext*0.026,"#fef2f2f2","#b91c1c");lb.position.set((p1[0]+p2[0])/2,y+th2*3,(p1[1]+p2[1])/2);lb.userData.cat="bld";lb.userData.bld=a.i+1;pxl(lb,14);T.grp.add(lb)})})}
/* 室内機から壁・柱までの距離の一覧（エディタ用） */
function indGapHtml(i){const m=T&&T.bldM&&T.bldM.find(q=>q.i===i);
 const g=m&&m.gaps?Object.keys(m.gaps).map(k=>`<div style="display:flex;justify-content:space-between;padding:4px 0;border-bottom:1px solid #e2e8f0;font-size:15px"><span>${IND_SIDE[k]}（${IND_KN[m.gaps[k].k]}）</span><b>${fmt(m.gaps[k].g)} mm</b></div>`).join(""):"";
 return `<div class="ctitle">まわりまでの距離（室内機の端から）</div>${g||'<div class="note" style="margin:0 0 8px">近くに壁・柱・障害物がありません。壁や柱を置くと、ここと3Dに距離が出ます。</div>'}
  <button class="sharebtn" id="indPipe" style="width:100%;margin:10px 0 0;background:#2563eb;color:#fff">🧭 この室内機から配管を出す</button>
  <div class="note" style="margin:4px 0 8px">この室内機の配管口を「起点」にして、ルートおまかせを開きます。壁・柱もそれに合わせて動きます。</div>`}
/* この室内機を起点にして、配管を出す（ほかの建物は起点からの位置に直す） */
function indToPipe(i,noUI){const o=st.bld[i],m=T&&T.bldM&&T.bldM.find(q=>q.i===i);if(!o||!m||!m.port){toast("機種を選んだ室内機で使えます（機種なし＝箱は配管口がありません）");return}
 const P=m.port,r=o.r,th=r*Math.PI/180,co=Math.cos(th),si=Math.sin(th),yP=P.y;
 const rest=st.bld.filter((_,j)=>j!==i).map(b=>{const dx=b.x-P.x,dz=b.z-P.z;return{...b,x:Math.round(dx*co+dz*si),z:Math.round(-dx*si+dz*co),r:normT(b.r-r)}});
 {const f=xfOf(),R=f.r*Math.PI/180;st.bldXf={x:Math.round(f.x+P.x*Math.cos(R)-P.z*Math.sin(R)),z:Math.round(f.z+P.x*Math.sin(R)+P.z*Math.cos(R)),r:normT(f.r+r)}}
 const model=o.m;st.bld=rest;st.nopipe=false;
 st.units.on=true;st.units.s="cas2";st.units.ms=model;st.units.e="";st.rows=[{l:1000,a:0,t:0,o:false}];
 const g=st.gnd;g.on=true;g.mode="auto";g.c=true;{const zc=ceilAt(o.x,o.z);g.ch=Math.round(zc&&zc.h?zc.h:bldCH())||g.ch}RP.it="cas2";RP.im=model;RP.ch=g.ch;rpSave();
 $("#bldOv").classList.remove("on");BMODE=-1;try{bmBar(0,false)}catch(e){}
 save();render();if(T){build3D();fitT(true)}
 if(noUI)return true;
 RTM="pos";RPLIVE=false;openRoute();toast("この室内機を起点にしました。室外機の位置を入れて、ルートを作ってください")}
/* 穴まで配管：起点から穴までの距離を「配管の長さから」に入れる */
function holeToPipe(i){const o=st.bld[i];if(!o)return;
 if(!st.units.on||!st.units.s){toast("先に室内機の「この室内機から配管を出す」で、配管の起点を決めてください");return}
 const V=THREE.Vector3,GY=T&&T.GYr!=null?T.GYr:0,D0=(st.units.s==="wall"&&(WALLX[st.units.ws]||WALLX.rb).k==="d")?new V(0,-1,0):new V(1,0,0),F=frameFor(D0),p=new V(o.x,GY+o.y,o.z);
 RT.X=Math.round(p.dot(F.ex));RT.Y=Math.round(p.dot(F.ey));RT.Z=Math.round(p.dot(F.ez));
 $("#bldOv").classList.remove("on");RTM="rel";RPLIVE=false;openRoute();toast("起点から穴までの距離を入れました。「ルートを作る」を押してください")}
/* 画面の点 → 床の上の点 */
function bldFloorAt(cx,cy){try{
 const cv=$("#cv"),r=cv.getBoundingClientRect(),nx=((cx-r.left)/T.w)*2-1,ny=-((cy-r.top)/T.h)*2+1;T.cam.updateMatrixWorld();
 const a=new THREE.Vector3(nx,ny,-1).unproject(T.cam),b=new THREE.Vector3(nx,ny,1).unproject(T.cam),GY=T.GYr!=null?T.GYr:0;
 const dy=b.y-a.y;if(Math.abs(dy)<1e-6)return null;const t=(GY-a.y)/dy;if(t<0)return null;
 return{x:Math.round((a.x+(b.x-a.x)*t)/10)*10,z:Math.round((a.z+(b.z-a.z)*t)/10)*10}}catch(e){return null}}
/* 画面の点の下にある建物（いちばん手前） */
function pickBld(cx,cy){
 if(!T||!T.bldM||!T.bldM.length||!T.w)return -1;
 const cv=$("#cv"),r=cv.getBoundingClientRect(),px=cx-r.left,py=cy-r.top;T.cam.updateMatrixWorld();
 let best=-1,bz=1e9;
 T.bldM.forEach(b=>{const th=b.r*Math.PI/180,co=Math.cos(th),si=Math.sin(th);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,zz=0,ok=true;
  [-1,1].forEach(sx=>[-1,1].forEach(sz=>[-1,1].forEach(sy=>{const lx=sx*b.hw,lz=sz*b.hd,v=new THREE.Vector3(b.c.x+lx*co-lz*si,b.c.y+sy*b.hh,b.c.z+lx*si+lz*co).project(T.cam);
   if(v.z>1)ok=false;const X=(v.x*.5+.5)*T.w,Y=(-v.y*.5+.5)*T.h;x0=Math.min(x0,X);x1=Math.max(x1,X);y0=Math.min(y0,Y);y1=Math.max(y1,Y);zz+=v.z})));
  if(ok&&px>=x0&&px<=x1&&py>=y0&&py<=y1&&zz<bz){bz=zz;best=b.i}});
 return best}
let BI=-1,BSTEP=100;
/* 曲げ共有では、図面から来た建物・ダクト・衛生を初めはしまって冷媒配管だけ見せる（2026-11-03 ユーザー）。図面・現調は今までどおり st.bldHide */
function BH(){return APP==="bend"?st.bldHideB!==false:!!st.bldHide}
function bldChanged(){save(true);if(T){build3D();T.dirty=true}}
function openBld(i){BI=i;renderBld();$("#bldOv").classList.add("on")}
function renderBld(){
 const o=st.bld[BI];if(!o){$("#bldOv").classList.remove("on");return}
 const K=BLDK[o.k],box=$("#bldBody");
 const num=(f,lab)=>`<div class="field" style="margin-bottom:8px;flex:1;min-width:120px"><label>${lab}</label><input data-f="${f}" inputmode="numeric" value="${uVal(Math.abs(o[f]))}"></div>`;
 const sgn=(f,lab,a)=>`<div class="field" style="margin-bottom:8px"><label>${lab}</label><div style="display:flex;gap:6px"><select data-sg="${f}" style="height:44px;border-radius:12px;font-size:15px;font-weight:700;padding:0 8px"><option value="1"${o[f]>=0?" selected":""}>${a[0]}</option><option value="-1"${o[f]<0?" selected":""}>${a[1]}</option></select><input data-f="${f}" inputmode="numeric" value="${uVal(Math.abs(o[f]))}" style="flex:1"></div></div>`;
 const full=o.k==="col"||o.k==="wall";
 box.innerHTML=`<div class="seg" id="bldK" style="margin-bottom:10px;flex-wrap:wrap">${Object.keys(BLDK).map(k=>`<button data-v="${k}" class="${k===o.k?"on":""}" style="font-size:14px;flex:1 1 28%">${BLDK[k].i} ${BLDK[k].n}</button>`).join("")}</div>
  <div class="ctitle">大きさ（mm）</div><div style="display:flex;gap:8px;flex-wrap:wrap">
  ${o.k==="ind"?`<div class="field" style="margin-bottom:8px;flex:1 1 100%"><label>機種</label><select id="indM" style="height:44px;border-radius:12px;font-size:14px;font-weight:700;width:100%"><option value=""${o.m?"":" selected"}>（機種なし・箱で置く）</option>${CAS2_MAKERS.map(([mm,mn])=>`<optgroup label="${mn}">`+CAS2_ORDER.filter(k=>CAS2M[k].mk===mm).map(k=>`<option value="${k}"${k===o.m?" selected":""}>${CAS2M[k].n}（${CAS2M[k].kind}）</option>`).join("")+"</optgroup>").join("")}</select><button class="sharebtn" id="indSpec" style="width:100%;margin:6px 0 0">📄 仕様書（PDF）を読む</button></div>`+(o.m?"":num("w","幅")+num("d","奥行")+num("h","高さ")+num("y","天井からの下がり")):""}
  ${o.k==="ind"?"":o.k==="hole"?num("w","穴の直径")+num("d","壁の厚み")+num("y","穴の中心の高さ（床から）"):o.k==="wall"?`<div class="seg" id="bldWk" style="margin-bottom:8px;flex:1 1 100%"><button data-v="" class="${o.m==="lgs"?"":"on"}" style="font-size:14px">普通の壁</button><button data-v="lgs" class="${o.m==="lgs"?"on":""}" style="font-size:14px">軽量（スタッド）＋ボード</button></div>`+num("w","長さ")+num("d","厚さ")+(o.m==="lgs"?`<div style="flex:1 1 100%;font-size:13.5px;margin:-2px 0 8px">スタッド：<span class="seg" id="bldSt" style="display:inline-flex;flex-wrap:wrap">${[45,50,65,75,90,100].map(v=>`<button data-v="${v}" class="${o.st===v?"on":""}" style="font-size:13px;min-width:38px">${v}</button>`).join("")}</span><div style="display:flex;gap:6px;margin-top:6px"><button class="sharebtn" id="bldBl" style="flex:1;margin:0">ボード 片側 ${o.bl||0}枚</button><button class="sharebtn" id="bldBr" style="flex:1;margin:0">反対側 ${o.br||0}枚</button></div><div style="font-size:12px;color:#64748b;margin-top:4px">厚さ＝スタッド＋ボード12.5mm×枚数 に合わせて変わります</div></div>`:""):o.k==="beam"?num("w","長さ")+num("d","幅")+num("h","梁せい"):num("w","幅")+num("d","奥行")+(o.k==="box"?num("h","高さ"):"")}</div>
  ${o.k==="door"?`<div class="seg" id="bldDk" style="margin-bottom:8px"><button data-v="slide" class="${o.m!=="swing"?"on":""}" style="font-size:14px">引き戸</button><button data-v="swing" class="${o.m==="swing"?"on":""}" style="font-size:14px">開き戸</button></div>`+num("h","高さ"):""}
  ${full?`<label style="display:flex;align-items:center;gap:8px;font-size:14px;margin:2px 0 8px"><input id="bldFull" type="checkbox" ${o.full?"checked":""} style="width:22px;height:22px">床から天井まで</label>${o.full?"":num("h","高さ")}`:""}
  ${o.k==="ind"?"":""}${o.k==="beam"?num("y","梁下の高さ（床から）"):o.k==="box"?num("y","下の面の高さ（床から）"):""}
  <div class="ctitle">向き：${o.r}°</div>
  <div class="seg" id="bldRot" style="margin-bottom:10px"><button data-v="-15">↺ 15°</button><button data-v="90">↻ 90°</button><button data-v="15">↻ 15°</button></div>
  <div class="ctitle">位置</div>
  <button class="sharebtn" id="bldHand" style="width:100%;margin:0 0 8px;background:#2563eb;color:#fff">✋ 3Dで指で動かす</button>
  <div style="font-size:12.5px;color:#64748b;margin:-2px 0 8px">3Dで箱を長押ししても、そのまま指で動かせます。細かい調整は下のボタンで。</div>
  <div class="seg" id="bldStep" style="margin-bottom:6px">${[10,50,100,500].map(v=>`<button data-v="${v}" class="${v===BSTEP?"on":""}" style="font-size:14px">${fmt(v)}</button>`).join("")}</div>
  <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px" id="bldMove"><span></span><button class="sharebtn" data-v="f" style="margin:0">⬆️ 奥へ</button><span></span><button class="sharebtn" data-v="l" style="margin:0">⬅️ 左へ</button><button class="sharebtn" data-v="b" style="margin:0">⬇️ 手前へ</button><button class="sharebtn" data-v="r" style="margin:0">➡️ 右へ</button></div>
  ${sgn("x","起点から（配管が出る向き）",["前へ","後ろへ"])}${sgn("z","起点から（左右）",["右へ","左へ"])}
  ${o.k==="ind"?indGapHtml(BI):""}${o.k==="hole"?`<button class="sharebtn" id="holePipe" style="width:100%;margin:10px 0 0;background:#2563eb;color:#fff">🧭 この穴まで配管を出す</button><div class="note" style="margin:4px 0 8px">配管の起点（室内機）から、この穴までのルートおまかせを開きます。先に室内機の「この室内機から配管を出す」で起点を決めておいてください。</div>`:""}
  <div style="display:flex;gap:8px;margin-top:4px"><button class="sharebtn" id="bldDup" style="flex:1;margin:0">📄 複製して隣に</button><button class="sharebtn" id="bldDel" style="flex:1;margin:0;background:#fee2e2;color:#b91c1c">🗑 削除する</button></div>`;
 $("#bldTtl").textContent=K.i+" "+K.n+"（"+(BI+1)+"／"+st.bld.length+"）";
 $("#bldK").onclick=e=>{const b=e.target.closest("button");if(!b||b.dataset.v===o.k)return;const n=bldNew(b.dataset.v,{x:o.x,z:o.z});n.r=o.r;st.bld[BI]=n;bldChanged();renderBld()};
 box.querySelectorAll("[data-f]").forEach(inp=>{inp.onfocus=()=>inp.select();inp.oninput=()=>{const f=inp.dataset.f,v=uParse(inp.value);if(!isFinite(v))return;const sg=box.querySelector(`[data-sg="${f}"]`);o[f]=sg?(+sg.value)*Math.abs(v):(f==="y"?v:Math.max(10,v));bldChanged()}});
 box.querySelectorAll("[data-sg]").forEach(s=>s.onchange=()=>{const f=s.dataset.sg;o[f]=(+s.value)*Math.abs(o[f]);bldChanged()});
 const fu=$("#bldFull");if(fu)fu.onchange=()=>{o.full=fu.checked;if(!o.full)o.h=Math.round(bldCH());bldChanged();renderBld()};
 $("#bldRot").onclick=e=>{const b=e.target.closest("button");if(!b)return;o.r=normT(o.r+(+b.dataset.v));bldChanged();renderBld()};
 $("#bldStep").onclick=e=>{const b=e.target.closest("button");if(!b)return;BSTEP=+b.dataset.v;renderBld()};
 $("#bldMove").onclick=e=>{const b=e.target.closest("button");if(!b)return;
  let fx=1,fz=0;try{const d=new THREE.Vector3();T.cam.getWorldDirection(d);if(Math.abs(d.x)>=Math.abs(d.z)){fx=Math.sign(d.x)||1;fz=0}else{fx=0;fz=Math.sign(d.z)||1}}catch(err){}
  const rx=-fz,rz=fx,m={f:[fx,fz],b:[-fx,-fz],r:[rx,rz],l:[-rx,-rz]}[b.dataset.v];o.x+=m[0]*BSTEP;o.z+=m[1]*BSTEP;bldChanged();
  const ix=box.querySelector('[data-f="x"]'),iz=box.querySelector('[data-f="z"]');ix.value=uVal(Math.abs(o.x));iz.value=uVal(Math.abs(o.z));box.querySelector('[data-sg="x"]').value=o.x<0?-1:1;box.querySelector('[data-sg="z"]').value=o.z<0?-1:1};
 {const lgT=()=>{o.d=Math.round((o.st||65)+((o.bl||0)+(o.br||0))*12.5)};
  const wk=$("#bldWk");if(wk)wk.onclick=e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.v==="lgs"){o.m="lgs";if(o.bl==null){o.bl=1;o.br=1}if(!o.st)o.st=Math.max(45,Math.min(100,Math.round((o.d-25)/5)*5))||65;lgT()}else{o.m=""}bldChanged();renderBld()};
  const sb=$("#bldSt");if(sb)sb.onclick=e=>{const b=e.target.closest("button");if(!b)return;o.st=+b.dataset.v;lgT();bldChanged();renderBld()};
  const b1=$("#bldBl"),b2=$("#bldBr");if(b1)b1.onclick=()=>{o.bl=((o.bl||0)+1)%4;lgT();bldChanged();renderBld()};if(b2)b2.onclick=()=>{o.br=((o.br||0)+1)%4;lgT();bldChanged();renderBld()}}
 {const dk=$("#bldDk");if(dk)dk.onclick=e=>{const b=e.target.closest("button");if(!b)return;o.m=b.dataset.v;bldChanged();renderBld()}}
 $("#bldHand").onclick=()=>bldMoveMode(BI);
 {const im=$("#indM");if(im)im.onchange=()=>{o.m=im.value;bldChanged();renderBld()}}
 {const sb=$("#indSpec");if(sb)sb.onclick=()=>openSpecReader(o)}
 {const cb=$("#indPipe");if(cb)cb.onclick=()=>indToPipe(BI)}
 {const hp=$("#holePipe");if(hp)hp.onclick=()=>holeToPipe(BI)}
 $("#bldDup").onclick=()=>{const th=o.r*Math.PI/180,bm=T&&T.bldM&&T.bldM.find(q=>q.i===BI),W=bm?bm.hw*2+200:o.w+300,n={...o,x:o.x+Math.round(Math.cos(th)*W),z:o.z+Math.round(Math.sin(th)*W)};st.bld.push(n);BI=st.bld.length-1;bldChanged();renderBld();toast("複製しました")};
 $("#bldDel").onclick=()=>{BMODE=-1;bmBar(0,false);st.bld.splice(BI,1);bldChanged();$("#bldOv").classList.remove("on");toast("削除しました（↩️で戻せます）")};
}
$("#closeBld").onclick=()=>$("#bldOv").classList.remove("on");
$("#bldOv").addEventListener("click",e=>{if(e.target.id==="bldOv")$("#bldOv").classList.remove("on")});
/* 指で動かす */
let BDRAG=null,BMODE=-1;
function bldPlaneAt(cx,cy,yy){try{const cv=$("#cv"),r=cv.getBoundingClientRect(),nx=((cx-r.left)/T.w)*2-1,ny=-((cy-r.top)/T.h)*2+1;T.cam.updateMatrixWorld();
 const a=new THREE.Vector3(nx,ny,-1).unproject(T.cam),b=new THREE.Vector3(nx,ny,1).unproject(T.cam),dy=b.y-a.y;if(Math.abs(dy)<1e-6)return null;const t=(yy-a.y)/dy;if(t<0)return null;
 return{x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}}catch(e){return null}}
function bldDragStart(i,cx,cy){const o=st.bld[i],m=T.bldM.find(q=>q.i===i);if(!o||!m)return;const yy=m.y0,p=bldPlaneAt(cx,cy,yy);if(!p)return;
 BDRAG={i,yy,p0:p,x0:o.x,z0:o.z,ms:[]};T.grp.traverse(n=>{if(n.userData&&n.userData.bld===i+1)BDRAG.ms.push({n,x:n.position.x,z:n.position.z})});
 BDRAG.ms.forEach(q=>{if(q.n.material&&q.n.material.opacity!=null){q.op=q.n.material.opacity;q.n.material.opacity=Math.min(1,q.op+.3)}});
 bmBar(i,true);T.dirty=true}
function bldDragMove(cx,cy){const D=BDRAG,p=bldPlaneAt(cx,cy,D.yy);if(!p)return;const o=st.bld[D.i];
 o.x=Math.round((D.x0+p.x-D.p0.x)/10)*10;o.z=Math.round((D.z0+p.z-D.p0.z)/10)*10;
 D.ms.forEach(q=>{q.n.position.x=q.x+(o.x-D.x0);q.n.position.z=q.z+(o.z-D.z0)});bmInfo(o);T.dirty=true}
function bldDragEnd(){const D=BDRAG;BDRAG=null;if(!D)return;bldChanged();bmBar(D.i,BMODE===D.i)}
const bmPos=o=>"起点から "+(o.x>=0?"前へ":"後ろへ")+fmt(Math.abs(o.x))+"mm・"+(o.z>=0?"右へ":"左へ")+fmt(Math.abs(o.z))+"mm";
function bmInfo(o){const b=$("#bmBar");if(b)b.querySelector("span").textContent=BLDK[o.k].i+" "+bmPos(o)}
function bmBar(i,on){let b=$("#bmBar");
 if(!on){if(b)b.remove();return}
 if(!b){b=document.createElement("div");b.id="bmBar";b.style.cssText="position:absolute;left:50%;top:8px;transform:translateX(-50%);z-index:8;background:#fff;border-radius:14px;box-shadow:0 4px 16px #0c4a6e55;padding:6px 8px 6px 12px;display:flex;gap:8px;align-items:center;font-size:13px;font-weight:800;color:#0c4a6e;max-width:92%";
  b.innerHTML='<span></span><button style="height:34px;border-radius:10px;background:#2563eb;color:#fff;font-weight:800;padding:0 12px;white-space:nowrap">✅ 終わり</button>';$("#stage").appendChild(b);
  b.querySelector("button").onclick=()=>{BMODE=-1;bmBar(0,false);toast("位置を決めました")}}
 bmInfo(st.bld[i])}
function bldMoveMode(i){BMODE=i;$("#bldOv").classList.remove("on");bmBar(i,true);toast("箱を指で押さえたまま動かしてください")}
/* 新規作成 */
/* 機械だけのとき：配管を出すボタン */
function updNop(){let b=$("#nopBar");
 if(!st.nopipe||!T){if(b)b.remove();return}
 if(!b){b=document.createElement("div");b.id="nopBar";b.style.cssText="position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:8;display:flex;gap:6px;max-width:96%";
  b.innerHTML='<button data-t="ind" style="height:44px;border-radius:14px;background:#2563eb;color:#fff;font-weight:800;padding:0 12px;font-size:13px;white-space:nowrap;box-shadow:0 4px 14px #0c4a6e66">❄️ 室内機を追加</button><button data-t="wall" style="height:44px;border-radius:14px;background:#64748b;color:#fff;font-weight:800;padding:0 12px;font-size:13px;white-space:nowrap;box-shadow:0 4px 14px #0c4a6e66">🧱 壁</button><button data-t="col" style="height:44px;border-radius:14px;background:#64748b;color:#fff;font-weight:800;padding:0 12px;font-size:13px;white-space:nowrap;box-shadow:0 4px 14px #0c4a6e66">🏛 柱</button>';
  $("#stage").appendChild(b);
  b.querySelectorAll("button").forEach(x=>x.onclick=()=>bldAddAt(x.dataset.t))}}
function openNew(){$("#newOv").classList.add("on")}
function newPlan(mode){
 const md=mode==="model",mc=mode==="machine";
 st={s:st.s,rows:mc?[{l:300,a:0,t:0,o:false}]:[{l:1000,a:0,t:0,o:false}],info:normInfo({}),goal:0,units:normUnits(mc?{on:true,s:"",e:""}:md?{on:true,s:RP.it||"cas2",ms:RP.im,e:"out",oe:RP.oe,xe:RP.ox}:{on:st.units.on}),ps:null,bl:[],sup:st.sup,gnd:normGnd(mc?{...st.gnd,on:true,c:true,mode:"start",h:st.gnd.ch}:{...st.gnd,on:md?true:st.gnd.on,c:md?true:st.gnd.c}),bld:[],nopipe:mc,scan:st.scan};
 leg="m";sel=0;HID.clear();BMODE=-1;try{bmBar(0,false)}catch(e){}
 $("#newOv").classList.remove("on");
 const stp=(n,f)=>{try{f()}catch(e){console.warn(n,e);try{toast("エラー（"+n+"）："+(e&&e.message||e))}catch(_){}}};
 stp("保存",()=>save());stp("表",()=>{$("#sz").value=st.s;render()});stp("3D",()=>{if(T){build3D();fitT(true)}});
 if(mc){stp("室内機",()=>{if(T)bldAddAt("ind")});toast("室内機を置きました。壁・柱は下のボタンから。室内機はいくつでも置けます")}else if(md){RTM="pos";RPLIVE=true;openRoute();toast("まず室内機と室外機の位置を決めてね")}else toast("新しく作りました。長さと曲げを入れてね")}
$("#closeNew").onclick=()=>$("#newOv").classList.remove("on");
$("#newOv").addEventListener("click",e=>{if(e.target.id==="newOv")$("#newOv").classList.remove("on")});
$("#newPipe").onclick=()=>newPlan("pipe");$("#newModel").onclick=()=>newPlan("model");$("#newMachine").onclick=()=>newPlan("machine");
function bldAddAt(k,cx,cy){if(!T)return;let p=cx!=null?bldFloorAt(cx,cy):null;if(!p){const c=T.ctr||{x:0,z:0};p={x:Math.round(c.x/10)*10,z:Math.round(c.z/10)*10}}
 st.bld.push(bldNew(k,p));st.bldHide=false;st.bldHideB=false;bldChanged();openBld(st.bld.length-1)}
$("#closePhoto").onclick=()=>$("#photoOv").classList.remove("on");
$("#photoOv").addEventListener("click",e=>{if(e.target.id==="photoOv")$("#photoOv").classList.remove("on")});
$("#photoIn").onchange=e=>{
 const f=e.target.files&&e.target.files[0];if(!f)return;
 toast("写真を読み込み中…");
 const fr=new FileReader();
 fr.onerror=()=>toast("写真を読み込めませんでした");
 fr.onload=()=>{
  const img=new Image();
  img.onload=()=>{
   const k=Math.min(1,1280/Math.max(img.width,img.height)),c=document.createElement("canvas");
   c.width=Math.max(1,Math.round(img.width*k));c.height=Math.max(1,Math.round(img.height*k));
   let d;
   try{c.getContext("2d").drawImage(img,0,0,c.width,c.height);d=c.toDataURL("image/jpeg",0.72)}
   catch(err){d=fr.result}
   try{localStorage.setItem(PH_KEY,d)}catch(err){toast("写真は今回だけ表示（保存容量不足）")}
   showPhoto(d,+$("#photoOp").value);toast("✅ 背景に追加しました");
  };
  img.onerror=()=>toast("この形式の写真は読み込めません（JPEG/PNGで）");
  img.src=fr.result;
 };
 fr.readAsDataURL(f);
};
$("#photoOp").oninput=e=>{
 $("#photoBg").style.opacity=e.target.value/100;
 try{localStorage.setItem(PO_KEY,e.target.value)}catch(err){}
};
$("#rmPhoto").onclick=()=>{
 try{localStorage.removeItem(PH_KEY)}catch(e){}
 showPhoto(null,0);toast("写真を消しました");
};

if(window.THREE){initT();render();sizeT();fitT()}
else{$("#stage").style.display="none";$("#open3").style.display="none";render()}

/* ---------- クラウド保存・共有 ---------- */
let DB=null,plans=[];
function sizeLabel(i){return SIZES[i]?SIZES[i][0]:"?"}
/* ガス管・液管のサイズ（s＝曲げている管・ps＝もう片方・k＝曲げている管の種類。ps が無い時は defPartner と同じ2つちがい） */
function glTxt(s,ps,k){if(!SIZES[s])return "";const L=k==="液",q=SIZES[ps]?ps:(L?Math.min(SIZES.length-1,s+2):Math.max(0,s-2));return "ガス管 "+szShort(L?q:s)+"・液管 "+szShort(L?s:q)}
function planMeta(p){
 const total=(p.rows||[]).reduce((s,r)=>s+(r.l||0),0);
 const d=p.savedAt?new Date(p.savedAt):null,dl=d?(d.getMonth()+1)+"/"+d.getDate()+"（"+"日月火水木金土"[d.getDay()]+"）"+d.getHours()+":"+String(d.getMinutes()).padStart(2,"0"):(p.dateLabel||"");   // 保存した日付と時間（2026-11-12 ユーザー）
 let gl="";if(APP==="bend")try{const d=p.data?JSON.parse(p.data):p;gl=glTxt(p.s,d.ps,(d.info||{}).kind)}catch(e){}
 return `${dl}　${gl||sizeLabel(p.s)}　全長${fmt(total)}mm${p.gps?"　📍":""}`;
}
/* 保存の一覧に形の小さな絵・同じ形の保存は違う長さを強調（2026-11-12 ユーザー：何が保存されているか分からない） */
function planSig(R){return(R||[]).map((r,i)=>i<R.length-1?Math.round(r.a||0)+"/"+Math.round(effT(i,R)||0):"e").join(",")}
function planThumb(R,dif){let P;try{P=mjFK(R).P}catch(e){return""}if(!P||P.length<2)return"";
 const q=P.map(v=>[v[0]+v[2]*.55,-v[1]-v[2]*.4]),xs=q.map(v=>v[0]),ys=q.map(v=>v[1]),x0=Math.min(...xs),y0=Math.min(...ys),W=Math.max(...xs)-x0||1,H=Math.max(...ys)-y0||1,k=Math.min(60/W,46/H),ox=(68-W*k)/2,oy=(54-H*k)/2,f=v=>((v[0]-x0)*k+ox).toFixed(1)+","+((v[1]-y0)*k+oy).toFixed(1);
 let g="";for(let i=1;i<q.length;i++){const d=dif&&dif.has(i-1);g+=`<line x1="${f(q[i-1]).split(",")[0]}" y1="${f(q[i-1]).split(",")[1]}" x2="${f(q[i]).split(",")[0]}" y2="${f(q[i]).split(",")[1]}" stroke="${d?"#ea580c":"#0f766e"}" stroke-width="${d?4.5:3}" stroke-linecap="round"/>`}
 const s0=f(q[0]).split(",");return `<svg class="pthumb" viewBox="0 0 68 54" width="68" height="54">${g}<circle cx="${s0[0]}" cy="${s0[1]}" r="3.5" fill="#2563eb"/></svg>`}
function renderPlans(){
 const box=$("#planList");
 if(!plans.length){box.innerHTML='<div class="pempty">保存した曲げはまだありません</div>';return}
 box.innerHTML="";
 const grp={};plans.forEach(p=>{const k=planSig(p.rows);(grp[k]=grp[k]||[]).push(p)});
 plans.forEach(p=>{
  const el=document.createElement("div");el.className="pcard";
  const R=p.rows||[],G=grp[planSig(R)],dif=new Set();if(G.length>1)R.forEach((r,i)=>{if(G.some(o=>o!==p&&Math.round((o.rows[i]||{}).l||0)!==Math.round(r.l||0)))dif.add(i)});
  const ln=R.length>1?R.map((r,i)=>dif.has(i)?`<em>${fmt(r.l||0)}</em>`:fmt(r.l||0)).join("・"):"";
  el.innerHTML=`<button class="pmain"><b></b><span></span>${ln?`<i class="plen">${G.length>1?"同じ形あり　":""}長さ ${ln}</i>`:""}</button>${planThumb(R,G.length>1?dif:null)}${p.gps?'<button class="pdel pgps" aria-label="保存した場所を地図で">🗺️</button>':""}<button class="pdel" aria-label="削除">🗑️</button>`;
  el.querySelector(".pmain b").textContent=p.title||"無題プラン";
  el.querySelector(".pmain span").textContent=planMeta(p);
  el.querySelector(".pmain").onclick=()=>openPlan(p);
  el.querySelector(".pdel:not(.pgps)").onclick=(ev)=>{ev.stopPropagation();deletePlan(p)};
  if(p.gps)el.querySelector(".pgps").onclick=ev=>{ev.stopPropagation();const [la,lo]=p.gps,ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);window.open(ios?`https://maps.apple.com/?q=${encodeURIComponent(p.title||"保存した場所")}&ll=${la},${lo}`:`https://www.google.com/maps?q=${la},${lo}`,"_blank")};
  box.appendChild(el);
 });
}
/* 端末内の保存（GitHub Pages など Claude の外で開いた時） */
let LOCAL=false;const SITES_KEY="pbm_sites";
function loadSites(){try{const a=JSON.parse(localStorage.getItem(SITES_KEY));return Array.isArray(a)?a:[]}catch(e){return[]}}
function storeSites(a){localStorage.setItem(SITES_KEY,JSON.stringify(a))}
function restoreSt(o){
 st={s:SIZES[o.s]?o.s:2,rows:normRows(o.rows,[{l:500,a:90,t:0,o:false}]),ps:SIZES[o.ps]?o.ps:null,bl:normBL(o.bl),sup:normSup(o.sup),gnd:normGnd(o.gnd),info:normInfo(o.info),goal:normGoal(o.goal),units:normUnits(o.units),bld:normBld(o.bld),bldXf:o.bldXf||null,bldKey:o.bldKey||"",bldHide:!!o.bldHide,bldHideB:o.bldHideB===false?false:undefined,nopipe:!!o.nopipe,scan:o.scan||st.scan,drain:o.drain,rj:o.rj||null,kabe:Array.isArray(o.kabe)?o.kabe:[],dln:o.dln&&typeof o.dln==="object"?o.dln:null,dlOn:o.dlOn&&typeof o.dlOn==="object"?o.dlOn:null,bhid:o.bhid&&typeof o.bhid==="object"?o.bhid:null,cut:normCut(o.cut),lq:LQK.includes(o.lq)?o.lq:""};
 leg="m";sel=0;save();$("#sz").value=st.s;render();if(T)fitT(true);
}
function openPlan(p){
 if(LOCAL){
  let o=null;try{o=JSON.parse(p.data)}catch(e){}
  if(!o||!SIZES[o.s]||!Array.isArray(o.rows)){toast("読み込めませんでした");return}
  restoreSt(o);closeCloud();toast("「"+(p.title||"無題")+"」を開きました");return;
 }
 if(!SIZES[p.s]||!Array.isArray(p.rows)||!p.rows.length){toast("読み込めませんでした");return}
 st.s=p.s;st.rows=JSON.parse(JSON.stringify(p.rows));delete st.cut;migrateLegacy(p);st.bl=normBL(p.bl);leg="m";st.info=normInfo(p.info);st.goal=normGoal(p.goal);st.units=normUnits(p.units);sel=0;save();
 $("#sz").value=st.s;render();if(T)fitT();
 closeCloud();toast("「"+(p.title||"無題プラン")+"」を開きました");
}
/* 📍 保存した場所（GPS）：保存した後にスマホの位置を聞いて、その曲げに足す（どこの現場か分かる・2026-11-12 ユーザー）。取れない時は場所なしのまま */
function gpsAdd(id){try{if(!navigator.geolocation)return;navigator.geolocation.getCurrentPosition(pos=>{const a=loadSites(),x=a.find(q=>q.id===id);if(!x)return;x.gps=[+pos.coords.latitude.toFixed(6),+pos.coords.longitude.toFixed(6),Math.round(pos.coords.accuracy||0)];try{storeSites(a)}catch(e){return}plans=a;renderPlans();toast("📍 保存した場所も記録しました（🗺️ で地図）")},()=>toast("📍 場所は記録できませんでした（位置情報がオフ・電波が弱い）"),{enableHighAccuracy:true,timeout:12000,maximumAge:60000})}catch(e){}}
function deletePlan(p){
 if(LOCAL){
  if(!confirm((p.title||"無題")+" を削除しますか？"))return;
  try{storeSites(loadSites().filter(x=>x.id!==p.id))}catch(e){}
  plans=loadSites();renderPlans();toast("削除しました");return;
 }
 if(!DB)return;
 if(!confirm((p.title||"無題プラン")+" を削除しますか？"))return;
 DB.doc("plans/"+p.id).delete().catch(()=>toast("削除できませんでした（権限がない可能性）"));
}
function noCloud(){
 ["#planList",".saverow","#cloudNote"].forEach(s=>{const e=$(s);if(e)e.style.display="none"});
 $("#cloudTitle").textContent="📤 共有";$("#cloudBtn").textContent="📋";
}
function initLocal(){
 LOCAL=true;
 $("#cloudTitle").textContent="💾 曲げの保存";
 /* 上の段に 💾（送る画面の奥にしまってあって見つからないため・2026-11-11 ユーザー） */
 if(APP==="bend"){const cb=$("#cloudBtn");cb.textContent="💾";cb.setAttribute("aria-label","曲げを保存");cb.style.display="";cb.style.fontSize="22px"}
 /* 名前と保存を一覧の上に */
 {const sr=$("#cloudOv .saverow"),pl=$("#planList");if(sr&&pl){$("#cloudOv .shead").after(sr);sr.after(pl);pl.style.flex="none";sr.style.marginTop="0";pl.style.marginTop="8px"}}
 $("#cloudNote").textContent="💾 この端末の中だけに保存されます（他の人には見えません）。Safariの履歴・データを消すと消えるので、大事な現場は 📤 で送っておくと安心です。";
 $("#planTitle").placeholder="名前（例：A様邸 室外機）";
 const m=$("#shMore");m.style.display="";m.textContent="💾 現場を保存・保存した現場を開く";m.style.background="#2563eb";m.style.color="#fff";
 plans=loadSites();renderPlans();
 if(!isStandalone())$("#cloudNote").innerHTML+='<br><b style="color:#b45309">⚠️ ホーム画面に追加していないと、しばらく開かないだけで消えることがあります。</b>Safariの共有ボタン →「ホーム画面に追加」から開くと消えにくくなります。';
 try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist()}catch(e){}
 addBackupUI();
}
/* ---------- バックアップ（全部の現場と設定をファイルに書き出す／戻す） ---------- */
const isStandalone=()=>{try{return navigator.standalone===true||matchMedia("(display-mode: standalone)").matches}catch(e){return false}};
function addBackupUI(){
 if($("#bkRow"))return;const sr=$("#cloudOv .saverow");if(!sr)return;
 const box=document.createElement("div");box.id="bkRow";
 box.innerHTML='<div class="ctitle" style="margin-top:14px">📦 バックアップ</div>'+
  '<div style="display:flex;gap:8px;margin-bottom:6px"><button class="sharebtn" id="bkOut" style="flex:1;margin:0;padding:0 6px">📦 全部を書き出す</button><button class="sharebtn" id="bkIn" style="flex:1;margin:0;padding:0 6px">📂 ファイルから戻す</button></div>'+
  '<input type="file" id="bkFile" accept=".json,application/json,text/plain" style="display:none">'+
  '<div class="note">保存した現場と設定（ベンダー・単位など）を1つのファイルにします。「ファイル」アプリやLINEに保存しておけば、機種変更やデータが消えた時に戻せます。</div>'+
  '<button class="sharebtn" id="fbBtn" style="width:100%;margin:6px 0 4px;background:#fef3c7;color:#92400e">💬 感想・不具合を送る</button>'+
  '<div class="note" style="font-size:11px">※ 計算結果・3D表示は目安です。実際の曲げ・施工の前に、必ず寸法を確認してください。この表示による材料のロスや施工の不具合について、作者は責任を負いかねます。</div>';
 sr.parentNode.appendChild(box);
 $("#bkOut").onclick=exportBackup;
 $("#bkIn").onclick=()=>$("#bkFile").click();
 $("#bkFile").onchange=e=>{const f=e.target.files&&e.target.files[0];e.target.value="";if(f)importBackup(f)};
 $("#fbBtn").onclick=sendFeedback;
}
async function exportBackup(){
 const data={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("pbm"))data[k]=localStorage.getItem(k)}}catch(e){}
 const n=loadSites().length,d=new Date(),ymd=d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0");
 const txt=JSON.stringify({app:"magekyouyuu",v:1,at:Date.now(),sites:n,data});
 const name="曲げ共有バックアップ_"+ymd+".json";
 try{const file=new File([txt],name,{type:"application/json"});
  if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:name});toast("書き出しました（現場 "+n+" 件）");return}
 }catch(e){if(e&&e.name==="AbortError")return}
 try{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([txt],{type:"application/json"}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);toast("書き出しました（現場 "+n+" 件）")}
 catch(e){toast("書き出せませんでした")}
}
function importBackup(f){
 const r=new FileReader();
 r.onload=()=>{let o=null;try{o=JSON.parse(r.result)}catch(e){}
  if(!o||o.app!=="magekyouyuu"||!o.data||typeof o.data!=="object"){toast("曲げ共有のバックアップファイルではありません");return}
  let inc=[];try{inc=JSON.parse(o.data[SITES_KEY]||"[]")}catch(e){}if(!Array.isArray(inc))inc=[];
  const cur=loadSites(),ids=new Set(cur.map(x=>x.id)),add=inc.filter(x=>x&&x.id&&!ids.has(x.id));
  const when=new Date(o.at||0).toLocaleDateString("ja-JP");
  if(!confirm(when+" のバックアップから、今ない現場 "+add.length+" 件を戻します（今ある現場は消えません）。よろしいですか？"))return;
  const merged=[...cur,...add].sort((a,b)=>(b.savedAt||0)-(a.savedAt||0));
  try{storeSites(merged)}catch(e){toast("容量がいっぱいで戻せませんでした");return}
  if(confirm("設定（ベンダー・単位・表示など）もバックアップの時の状態に戻しますか？\n（「キャンセル」なら今の設定のまま）")){
   try{Object.keys(o.data).forEach(k=>{if(k.startsWith("pbm")&&k!==SITES_KEY&&k!=="pbm1")localStorage.setItem(k,String(o.data[k]))})}catch(e){}
   toast("戻しました。読み込み直します");setTimeout(()=>location.reload(),900);return}
  plans=loadSites();renderPlans();toast("現場を "+add.length+" 件戻しました");
 };
 r.onerror=()=>toast("ファイルを読めませんでした");
 r.readAsText(f);
}
/* 感想・不具合：送り先が決まったら FB_TO に入れる（メールアドレス or LINEのURL）。空ならLINEなどで送れる共有画面を出す */
const FB_TO="";
async function sendFeedback(){
 const ua=navigator.userAgent,dev=/iPhone/.test(ua)?"iPhone":/Android/.test(ua)?"Android":/iPad/.test(ua)?"iPad":"その他";
 const txt="【曲げ共有の感想】\n良かった所：\n\n困った所・おかしい所：\n\n欲しい機能：\n\n（"+document.title+"／"+dev+"／ベンダー："+(BENDERS[BENDER]?BENDERS[BENDER].n:"")+"）";
 if(FB_TO.indexOf("@")>0){location.href="mailto:"+FB_TO+"?subject="+encodeURIComponent("曲げ共有の感想")+"&body="+encodeURIComponent(txt);return}
 if(/^https?:\/\//.test(FB_TO)){try{await navigator.clipboard.writeText(txt)}catch(e){}toast("ひな形をコピーしました。貼り付けて送ってください");setTimeout(()=>{location.href=FB_TO},700);return}
 try{if(navigator.share){await navigator.share({text:txt});return}}catch(e){if(e&&e.name==="AbortError")return}
 try{await navigator.clipboard.writeText(txt);toast("ひな形をコピーしました。LINEなどに貼って送ってください")}catch(e){toast("送れませんでした")}
}
async function initCloud(){
 if(!window.claude){initLocal();return}
 try{DB=await window.claude.use("db")}catch(e){DB=null}
 if(!DB){noCloud();return}
 DB.collection("plans").orderBy("savedAt","desc").limit(30).onSnapshot(
  snap=>{plans=snap.docs.map(d=>({id:d.id,...(d.data()||{})}));renderPlans()},
  ()=>{}
 );
}
const openCloud=()=>{if(LOCAL){plans=loadSites();renderPlans();if(!$("#planTitle").value)$("#planTitle").value=[st.info.site,st.info.line].filter(Boolean).join(" ")}$("#cloudOv").classList.add("on")};
const closeCloud=()=>{$("#cloudOv").classList.remove("on")};
$("#cloudBtn").onclick=openCloud;
$("#closeCloud").onclick=closeCloud;
$("#cloudOv").addEventListener("click",e=>{if(e.target.id==="cloudOv")closeCloud()});
$("#savePlan").onclick=async ()=>{
 if(LOCAL){
  const title=($("#planTitle").value||"").trim()||st.info.site||"無題";
  const now=new Date();
  const dateLabel=now.toLocaleDateString("ja-JP",{month:"numeric",day:"numeric",weekday:"short"});
  let a=loadSites();const same=a.find(x=>x.title===title);
  if(same&&!confirm("「"+title+"」はもうあります。上書きしますか？"))return;
  const item={id:same?same.id:String(Date.now()),title,dateLabel,savedAt:Date.now(),s:st.s,rows:st.cut&&Array.isArray(st.cut.f)?st.cut.f:st.rows,data:JSON.stringify(st)};   // 切った配管も一覧の絵は全体
  a=[item,...a.filter(x=>x!==same)];
  try{storeSites(a)}catch(e){toast("保存できませんでした（容量がいっぱいです。古い現場を消してください）");return}
  $("#planTitle").value="";plans=a;renderPlans();toast("保存しました");gpsAdd(item.id);return;
 }
 if(!DB){toast("保存機能が使えません");return}
 const title=($("#planTitle").value||"").trim()||st.info.site||"無題プラン";
 const now=new Date();
 const dateLabel=now.toLocaleDateString("ja-JP",{month:"numeric",day:"numeric",weekday:"short"});
 try{
  await DB.collection("plans").add({title,dateLabel,savedAt:Date.now(),s:st.s,rows:JSON.parse(JSON.stringify(st.rows)),bl:JSON.parse(JSON.stringify(st.bl)),info:{...st.info},goal:st.goal||0,units:{...st.units}});
  $("#planTitle").value="";
  toast("保存しました");
 }catch(e){
  toast(e&&e.code==="invalid_argument"?"閲覧専用のため保存できません":"保存に失敗しました");
 }
};
const markKind=()=>[...$("#fKind").children].forEach(b=>b.classList.toggle("on",b.dataset.k===st.info.kind));
const closeInfo=()=>$("#infoOv").classList.remove("on");
$("#infoBtn").onclick=()=>{
 $("#fSite").value=st.info.site;$("#fLine").value=st.info.line;markKind();
 $("#infoOv").classList.add("on");
};
$("#fSite").oninput=e=>{st.info.site=e.target.value.slice(0,40);save();renderInfo()};
$("#fLine").oninput=e=>{st.info.line=e.target.value.slice(0,40);save();renderInfo()};
$("#fKind").onclick=e=>{
 const b=e.target.closest("button");if(!b)return;
 st.info.kind=st.info.kind===b.dataset.k?"":b.dataset.k;save();markKind();renderInfo();
};
$("#closeInfo").onclick=closeInfo;
$("#doneInfo").onclick=closeInfo;
$("#infoOv").addEventListener("click",e=>{if(e.target.id==="infoOv")closeInfo()});

function shareUrl(){
 const data=encodeURIComponent(JSON.stringify({s:st.s,rows:st.rows,ps:st.ps,bl:st.bl,sup:st.sup,gnd:st.gnd,info:st.info,goal:st.goal,units:st.units}));
 const base=location.origin&&location.origin!=="null"?location.origin+location.pathname:location.href.split("#")[0];
 return base+"#p="+data;
}
async function shareNow(){
 const url=await shareLinkZ();
 if(navigator.share){
  try{await navigator.share({title:"冷媒配管の曲げ共有",text:"🕒 "+nowStr()+" に送信\n"+shareSummary()+"\n▼タップでアプリに開く",url});return}
  catch(e){if(e&&e.name==="AbortError")return}
 }
 try{await navigator.clipboard.writeText(url);toast("リンクをコピーしました。LINEなどに貼り付けてください")}
 catch(e){toast("コピーできませんでした")}
}
const APP_URL="https://akija114.github.io/Reibai-Magememo/";
async function sendOrCopy(opt,okMsg){
 if(navigator.share){
  try{await navigator.share(opt);return}
  catch(e){if(e&&e.name==="AbortError")return}
 }
 const t=opt.url||opt.text;
 try{await navigator.clipboard.writeText(t);toast(okMsg)}
 catch(e){$("#shareOv").classList.remove("on");$("#impTxt").value=t;$("#impOv").classList.add("on");$("#impTxt").select();toast("長押しでコピーしてください")}
}
const closeShare=()=>$("#shareOv").classList.remove("on");
$("#quickShare").onclick=()=>$("#shareOv").classList.add("on");
$("#closeShare").onclick=closeShare;
$("#shareOv").addEventListener("click",e=>{if(e.target.id==="shareOv")closeShare()});
$("#shApp").onclick=()=>{const m=document.documentElement.dataset.solo;/* 曲げアプリだけの入口の時は、曲げアプリの入口を送る */sendOrCopy({title:m?"冷媒配管の曲げアプリ":"冷媒配管の曲げ共有",text:(m?"冷媒配管の曲げアプリ":"冷媒配管の曲げ共有")+"📐 ",url:m?APP_URL+"mage.html":APP_URL},"URLをコピーしました")};
$("#shCopy").onclick=async()=>{
 const t=await exportTextZ();
 try{await navigator.clipboard.writeText(t);toast("コピーしました。LINEなどに貼り付けてください")}
 catch(e){closeShare();$("#impTxt").value=t;$("#impOv").classList.add("on");$("#impTxt").select();toast("長押しでコピーしてください")}
};
$("#shSend").onclick=()=>shareNow();
/* 曲げ共有：LINEなどで送る前に名前を確かめる（現場名か、同じ形で保存した名前・2026-12-03 ユーザー：現場情報はなし・この名前で送りますか？） */
if(APP==="bend"){const sendNm=()=>{if(st.info.site)return st.info.site;try{const R=JSON.stringify(st.cut&&Array.isArray(st.cut.f)?st.cut.f:st.rows),a=loadSites().filter(x=>JSON.stringify(x.rows)===R).sort((x,y)=>(y.savedAt||0)-(x.savedAt||0));return a[0]&&a[0].title||""}catch(e){return ""}};
 const ask=()=>{const n=sendNm();let tm=0;
  const go=v=>{const o=st.info.site;st.info.site=v;save();renderInfo();shareNow().finally(()=>{if(v===""&&o){st.info.site=o;save();renderInfo()}})};
  const ov=sheetMsg(`<b style="font-size:17px">📤 LINEなどで送る</b><div style="margin:6px 0 4px">${n?"この名前で送りますか？":"名前を入れてください（現場の名前など）"}</div><input id="snName" maxlength="40" placeholder="例：A様邸" style="width:100%;box-sizing:border-box;height:48px;font-size:17px;border:2px solid #94a3b8;border-radius:10px;padding:0 10px">`,
   [["📤 この名前で送る",()=>go((ov.querySelector("#snName").value||"").trim().slice(0,40)),"#16a34a","#fff"],["名前なしで送る",()=>go("")],["やめる"]]);
  const i=ov.querySelector("#snName");i.value=n;i.oninput=()=>{clearTimeout(tm);tm=setTimeout(()=>{const o=st.info.site;st.info.site=i.value.trim().slice(0,40);shareLinkZ().catch(()=>{});st.info.site=o},500)};/* iPhone は押してすぐでないと共有の画面が出ないので、短いリンクを先に作る */
  if(n)i.oninput();else setTimeout(()=>i.focus(),50)};
 $("#shSend").onclick=ask;$("#shareLink").onclick=ask}
$("#shPaste").onclick=()=>{closeShare();$("#impTxt").value="";$("#impOv").classList.add("on")};
$("#shMore").onclick=()=>{closeShare();$("#cloudBtn").click()};
/* 寸法計算 */
const OFS=[45,30,15];
let ofsMode="add";
/* 📐 45°・30°の計算（絵の上に数字を入れる・2026-11-03 ユーザー：前の画面は使いにくい）
   形 Q45.s：c＝ずらす（クランク）・h＝上げて下ろす。角度 Q45.a。差 H（高さ）は必ず。
   🟠 基準から（c）：基準の線から上がりきった所（2つ目の曲げ）まで → 最初のまっすぐ＝距離−進み
   🔴 曲げ〜曲げの幅（h）：1つ目の曲げから最後の曲げまで → 真ん中のまっすぐ＝幅−進み×2 */
const Q45={s:"c",a:45,t:0};
function q45V(id){const e=$("#"+id);return e?Math.max(0,uParse(e.value)||0):0}
function q45Calc(){const H=q45V("q45H"),M=q45V("q45M"),th=Q45.a*Math.PI/180,L=H/Math.sin(th),run=H/Math.tan(th),x=M?(Q45.s==="h"?M-2*run:M-run):null;return{H,M,L,run,x}}
function q45Build(){const box=$("#q45");if(!box||box.dataset.b)return;box.dataset.b=1;
 const ic=(s)=>`<svg viewBox="0 0 60 30" width="54" height="27"><path d="${s==="c"?"M4 24 H22 L34 8 H56":"M4 24 H14 L24 8 H36 L46 24 H56"}" fill="none" stroke="#c2703a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
 box.innerHTML=`<div class="ctitle">📐 45°・30°の計算<small style="font-weight:600;color:var(--sub);margin-left:6px">90°で曲げられない時</small></div>
 <div class="q45r" id="q45S"><button data-v="c">${ic("c")}<span>ずらす</span></button><button data-v="h">${ic("h")}<span>上げて下ろす</span></button></div>
 <div class="q45r" id="q45A"><button data-v="45">45°</button><button data-v="30">30°</button></div>
 <div class="q45p" id="q45P"></div>
 <div class="q45o" id="q45O"></div>
 <div class="q45d"><span>上げる向き</span><div class="q45r" id="q45T"><button data-v="0">⬆️上</button><button data-v="180">⬇️下</button><button data-v="90">➡️右</button><button data-v="270">⬅️左</button></div></div>
 <button class="primary" id="q45Go" style="width:100%;height:52px;font-size:16px;margin-top:8px">✅ 曲げの最後に入れる</button>
 <div class="calcsep"></div>`;
 const seg=(id,k,f)=>$("#"+id).onclick=e=>{const b=e.target.closest("button");if(!b)return;Q45[k]=f(b.dataset.v);q45Draw()};
 seg("q45S","s",v=>v);seg("q45A","a",v=>+v);seg("q45T","t",v=>+v);
 $("#q45Go").onclick=q45Apply;
}
function q45Draw(){q45Build();const P=$("#q45P");if(!P)return;
 [["q45S","s"],["q45A","a"],["q45T","t"]].forEach(([id,k])=>[...$("#"+id).children].forEach(b=>b.classList.toggle("on",b.dataset.v===String(Q45[k]))));
 const h=Q45.s==="h",a30=Q45.a===30,Hp=h?(a30?50:78):(a30?55:72),rp=Hp/Math.tan(Q45.a*Math.PI/180),y0=h?182:150,y1=y0-Hp;
 const keep={};P.querySelectorAll("input").forEach(e=>keep[e.id]=e.value);
 const r=q45Calc(),U=ezU(),f=v=>v==null?"":fmt(Math.round(v));
 let path,dims="",lab="",ins="";
 const box=(id,x,y,w,col,ph)=>`<input id="${id}" inputmode="numeric" pattern="[0-9]*" placeholder="${ph}" style="left:${x/340*100}%;top:${y/215*100}%;width:${w/340*100}%;border-color:${col}" value="${keep[id]!=null?keep[id]:""}">`;
 const ar=(x1,y,x2,col)=>`<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="${col}" stroke-width="2.5" marker-start="url(#qa${col.slice(1)})" marker-end="url(#qa${col.slice(1)})"/>`;
 const mk=c=>`<marker id="qa${c.slice(1)}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="${c}"/></marker>`;
 if(!h){const x1=110,x2=x1+rp;path=`M18 ${y0} H${x1} L${x2} ${y1} H322`;
  dims=`<line x1="18" y1="40" x2="18" y2="200" stroke="#f97316" stroke-width="2" stroke-dasharray="5 4"/><line x1="${x2}" y1="${y1}" x2="${x2}" y2="200" stroke="#f97316" stroke-width="1.5" stroke-dasharray="3 3"/>`+ar(20,192,x2-2,"#f97316")+
   `<line x1="300" y1="${y1}" x2="300" y2="${y0}" stroke="#eab308" stroke-width="2.5" marker-start="url(#qaeab308)" marker-end="url(#qaeab308)"/>`;
  lab=`<text x="${(x1+x2)/2-12}" y="${(y0+y1)/2-16}" text-anchor="end" class="q45L">斜め ${r.H?f(r.L):"？"}</text><text x="${(x1+x2)/2+8}" y="${y0+16}" class="q45s">進み ${r.H?f(r.run):"？"}</text>`+
   `<text x="${(18+x1)/2}" y="${y0-10}" text-anchor="middle" class="q45L"></text>`;
  ins=box("q45H",228,(y0+y1)/2-17,66,"#eab308","差")+box("q45M",(20+x2)/2-38,176,76,"#f97316","基準から");
 }else{const x1=50,x2=x1+rp,x4=290,x3=x4-rp;path=`M14 ${y0} H${x1} L${x2} ${y1} H${x3} L${x4} ${y0} H326`;
  dims=`<line x1="${x1}" y1="${y1-52}" x2="${x1}" y2="${y0}" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="3 3"/><line x1="${x4}" y1="${y1-52}" x2="${x4}" y2="${y0}" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="3 3"/>`+ar(x1+2,y1-45,x4-2,"#ef4444")+
   `<line x1="${(x2+x3)/2}" y1="${y1+3}" x2="${(x2+x3)/2}" y2="${y0}" stroke="#eab308" stroke-width="2.5" marker-start="url(#qaeab308)" marker-end="url(#qaeab308)"/>`;
  lab=`<text x="${(x1+x2)/2-6}" y="${(y0+y1)/2-6}" text-anchor="end" class="q45L">斜め ${r.H?f(r.L):"？"}</text><text x="${(x1+x2)/2}" y="${y0+20}" text-anchor="middle" class="q45s">進み ${r.H?f(r.run):"？"}</text>`+
   `<text x="${(x2+x3)/2}" y="${y1-7}" text-anchor="middle" class="q45L"></text>`;
  ins=box("q45H",(x2+x3)/2-33,(y0+y1)/2-14,66,"#eab308","差")+box("q45M",170-40,y1-64,80,"#ef4444","幅");
 }
 P.innerHTML=`<svg viewBox="0 0 340 215"><defs>${mk("#f97316")+mk("#eab308")+mk("#ef4444")}</defs>${dims}<path d="${path}" fill="none" stroke="#7c2d12" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="${path}" fill="none" stroke="#e8903f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>${lab}</svg>${ins}`;
 P.querySelectorAll("input").forEach(e=>{e.onfocus=()=>e.select();e.oninput=()=>q45Out()});
 q45Out();
}
/* 絵の下：答えを言葉で（絵の数字も入れ直す） */
function q45Out(){const r=q45Calc(),U=ezU(),f=v=>fmt(Math.round(v)),h=Q45.s==="h",o=$("#q45O");if(!o)return;
 const L=$("#q45P").querySelectorAll("text.q45L,text.q45s");
 if(L[0])L[0].textContent="斜め "+(r.H?f(r.L):"？");if(L[1])L[1].textContent="進み "+(r.H?f(r.run):"？");
 if(L[2])L[2].textContent=r.x==null?"":r.x<0?"⚠️ 足りない":(h?"真ん中 ":"最初 ")+f(r.x);
 if(!r.H){o.innerHTML=`<span class="q45hint">黄色の「差」（ずらす高さ）を入れてください。${h?"🔴 曲げ〜曲げの幅":"🟠 基準からの距離"}は、測った時だけ</span>`;return}
 o.innerHTML=`<div>${Q45.a}°で差 <b>${f(r.H)}</b> → 斜め（行に入れる長さ）<b class="big">${f(r.L)}${U}</b>・前へ進む <b>${f(r.run)}${U}</b></div>`+
  (r.x==null?"":r.x<0?`<div class="w">⚠️ ${h?"幅":"距離"} ${f(r.M)} では足りません（${Q45.a}°で進むだけで ${f(h?2*r.run:r.run)}${U}）</div>`:`<div>${h?"真ん中のまっすぐ":"最初のまっすぐ"} <b class="big">${f(r.x)}${U}</b></div>`);
}
function q45Apply(){const r=q45Calc(),deg=Q45.a,t=Q45.t,h=Q45.s==="h";
 if(!r.H){toast("黄色の「差」を入れてください");const e=$("#q45H");if(e)e.focus();return}
 if(r.x!=null&&r.x<0){toast("⚠️ 測った寸法が足りません");return}
 const rows=LR(),last=rows[rows.length-1],L=Math.round(r.L),x=r.x==null?null:Math.round(r.x);
 if(last&&!last.a){last.a=deg;last.t=t;last.o=false;if(!h&&x!=null)last.l=x}else rows.push({l:!h&&x!=null?x:300,a:deg,t,o:false});
 if(h)rows.push({l:L,a:deg,t:0,o:true},{l:x!=null?x:500,a:deg,t:normT(t+180),o:false},{l:L,a:deg,t:0,o:true},{l:500,a:0,t:0,o:false});
 else rows.push({l:L,a:deg,t:0,o:true},{l:500,a:0,t:0,o:false});
 sel=rows.length-2;save();render();if(T){build3D();fitT(true)}$("#calcOv").classList.remove("on");
 toast(`最後に ${deg}° の${h?"上げて下ろす形":"ずらし"}（斜め ${fmt(L)}${x!=null?(h?"・真ん中 ":"・最初 ")+fmt(x):""}）を入れました`);
}
function ofsVal(){
 const sx=+($("#ofsH .on")||{dataset:{v:1}}).dataset.v,sy=+($("#ofsV .on")||{dataset:{v:1}}).dataset.v;
 const x=Math.max(0,uParse($("#ofsX").value)||0)*sx,y=Math.max(0,uParse($("#ofsY").value)||0)*sy;
 const d=Math.hypot(x,y),t=normT(Math.atan2(x,y)*180/Math.PI);
 return{x,y,d,t};
}
function renderCalc(){
 const k=sel,{x,y,d,t}=ofsVal(),box=$("#ofsCards");
 box.innerHTML="";
 $("#ofsRes").innerHTML=d>0?`合わせた差 <b>${fmt(d)}mm</b>　曲げる向き <b>${dirName(t)}</b>`+(x&&y?`<br><small>（${x>0?"右":"左"}${fmt(Math.abs(x))}・${y>0?"上":"下"}${fmt(Math.abs(y))} → 斜めに${fmt(d)}ずらす）</small>`:""):"ずらしたい寸法を入れてください";
 [...$("#ofsMode").children].forEach(b=>b.classList.toggle("on",b.dataset.v===ofsMode));
 OFS.forEach(deg=>{
  const th=deg*Math.PI/180,b=document.createElement("button");b.className="card2";
  b.innerHTML=`<i>${deg}°</i><span>斜め<b>${d?fmt(d/Math.sin(th)):"-"}</b></span><span>進み<b>${d?fmt(d/Math.tan(th)):"-"}</b></span>`;
  b.onclick=()=>applyOffset(deg);box.appendChild(b);
 });
 $("#ofsNote").innerHTML=TI("tap")+(ofsMode==="add"?"角度をタップすると、最後に「曲げ→斜め→曲げ戻し→直管」を追加します":(k<1?"2行目以降の行を選んでから使います":`タップで ${nm(k-1)} の曲げと ${nm(k)} の斜めに入れます（${nm(k)}は反対向きで戻す）`));
 const g=st.goal||0,c=calc(),rest=c.tot-LR()[k].l,need=g-rest,gr=$("#goalRes"),ga=$("#goalApply");
 if(!g){gr.textContent="配管の残りの長さを入れると、選んだ行を何mmにすれば使い切れるか出します";ga.style.display="none";return}
 ga.style.display="block";
 if(need<0){gr.textContent=`⚠️ ${nm(k)}以外だけで ${fmt(rest)}mm あり、残りの長さを超えています`;ga.disabled=true;ga.textContent="入れられません"}
 else{gr.innerHTML=`今 <b>${fmt(c.tot)}</b>mm 使っています → ${nm(k)} を <b>${fmt(need)}mm</b> にすると <b>${fmt(g)}</b>mm ぴったり使い切れます`;ga.disabled=false;ga.textContent=`✅ ${nm(k)} を ${fmt(need)}mm にする`}
}
function applyOffset(deg){
 const {d,t}=ofsVal();
 if(d<=0){toast("ずらしたい寸法を入れてください");return}
 const L=Math.round(d/Math.sin(deg*Math.PI/180)),rows=LR();
 if(ofsMode==="add"){
  const last=rows[rows.length-1];
  if(last&&!last.a){last.a=deg;last.t=t;last.o=false}else rows.push({l:300,a:deg,t:t,o:false});
  rows.push({l:L,a:deg,t:0,o:true},{l:500,a:0,t:0,o:false});
  sel=rows.length-2;
  save();render();if(T)fitT(true);$("#calcOv").classList.remove("on");
  toast(`最後に ${deg}°・${dirName(t)} のずらし（斜め${fmt(L)}mm）を追加しました`);
  return;
 }
 const k=sel;if(k<1){toast("2行目以降の行を選んでください");return}
 const pv=rows[k-1],cu=rows[k];
 pv.a=deg;pv.t=t;pv.o=false;cu.a=deg;cu.l=L;cu.o=true;
 save();render();if(T)fitT(true);$("#calcOv").classList.remove("on");
 toast(`${nm(k)} を ${fmt(L)}mm・${deg}° に（${nm(k-1)}も${deg}°・${dirName(t)}）`);
}
["#ofsH","#ofsV","#ofsMode"].forEach(q=>$(q).onclick=e=>{const b=e.target.closest("button");if(!b)return;
 if(q==="#ofsMode")ofsMode=b.dataset.v;else[...$(q).children].forEach(x=>x.classList.toggle("on",x===b));renderCalc()});
$("#calcBtn").onclick=()=>{q45Draw();$("#goalIn").value=st.goal?uVal(st.goal):"";if(IN()&&!$("#ofsX").dataset.u){$("#ofsX").value=uVal(300);$("#ofsX").dataset.u=1}renderCalc();$("#calcOv").classList.add("on")};
$("#closeCalc").onclick=()=>$("#calcOv").classList.remove("on");
$("#calcOv").addEventListener("click",e=>{if(e.target.id==="calcOv")$("#calcOv").classList.remove("on")});
$("#ofsX").oninput=renderCalc;$("#ofsY").oninput=renderCalc;$("#ofsX").onfocus=e=>e.target.select();$("#ofsY").onfocus=e=>e.target.select();
$("#goalIn").oninput=e=>{st.goal=normGoal(uParse(e.target.value)||0);save();upd();renderCalc()};
$("#goalApply").onclick=()=>{
 const k=sel,need=(st.goal||0)-(calc().tot-LR()[k].l);
 if(need<0)return;
 LR()[k].l=need;save();render();$("#calcOv").classList.remove("on");toast(`${nm(k)} を ${fmt(need)}mm にしました`);
};
function enc(o){return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}
function dec(s){s=s.replace(/-/g,"+").replace(/_/g,"/");while(s.length%4)s+="=";return JSON.parse(decodeURIComponent(escape(atob(s))))}
/* 送るデータ：JSONを圧縮（deflate）して短い文字にする。古い #PBM: も読める */
const b64u=u=>{let s2="";for(let i=0;i<u.length;i+=8192)s2+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s2).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")};
const ub64=s2=>{s2=s2.replace(/-/g,"+").replace(/_/g,"/");while(s2.length%4)s2+="=";const b=atob(s2),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
async function encZ(o){const raw=new TextEncoder().encode(JSON.stringify(o));
 if(typeof CompressionStream==="undefined")return "j"+b64u(raw);
 const cs=new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate-raw"));return "z"+b64u(new Uint8Array(await new Response(cs).arrayBuffer()))}
async function decZ(s2){const t=s2[0],u=ub64(s2.slice(1));let bytes=u;
 if(t==="z"){const ds=new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate-raw"));bytes=new Uint8Array(await new Response(ds).arrayBuffer())}
 return JSON.parse(new TextDecoder().decode(bytes))}
const shareData=()=>{const d={s:st.s,ps:st.ps,rows:st.rows,bl:st.bl,gnd:st.gnd,sup:st.sup,info:st.info,goal:st.goal,units:st.units};if(st.bld&&st.bld.length)d.bld=st.bld;if(st.drain&&st.drain.rows&&st.drain.rows.length)d.drain=st.drain;if(window.cutSync)try{cutSync()}catch(e){}if(st.cut)d.cut=st.cut;if(st.lq)d.lq=st.lq;return d};
async function shareLinkZ(){return APP_URL+"#z="+await encZ(shareData())}
function shareSummary(){
 const i=st.info,kind=i.kind==="液"?"液管":i.kind==="ガス"?"ガス管":"";
 const head=(APP==="bend"?[i.site,i.line,brOn()?"分岐あり":glTxt(st.s,st.ps,i.kind)]:[i.site,i.line,kind,brOn()?"分岐あり":SIZES[st.s][0]]).filter(Boolean).join(" / ");   // 曲げ共有はガス管・液管のサイズ（2026-12-04 ユーザー：保存・送る時は液管とガス管のサイズを知りたい）
 const ar={0:"⬆️",90:"➡️",180:"⬇️",270:"⬅️"};let n=0;const MAX=30;
 const legText=g=>{const c=calc(g),rows=legRows(g);
  const ls=rows.map((r,k)=>`${nm(k)} ${fmt(r.l)}mm ${r.a?r.a+"°"+(ar[effT(k,rows)]||dirShort(effT(k,rows))):"直管"} シュー${fmt(c.out[k].shoe)}`).filter(()=>++n<=MAX);
  return (brOn()?`■${legName(g)} ${APP==="bend"?glTxt(legSize(g),g==="m"?st.ps:(legObj(g)||{}).ps,i.kind):SIZES[legSize(g)][0]}\n`:"")+ls.join("\n")};
 const tot=legIds().reduce((a,g)=>a+legRows(g).length,0);
 return `📐曲げ共有 ${head}\n${legIds().map(legText).filter(Boolean).join("\n")}${tot>MAX?"\n…ほか"+(tot-MAX)+"本":""}${bldSummary()}`}
function bldSummary(){const B=st.bld||[];if(!B.length)return "";
 const pos=o=>"（原点から 横"+fmt(o.x)+"・縦"+fmt(o.z)+"）",MAXK=8;
 const fm={wall:o=>"長さ"+fmt(o.w)+" 厚"+fmt(o.d)+(o.full?" 天井まで":" 高さ"+fmt(o.h)),col:o=>fmt(o.w)+"×"+fmt(o.d),beam:o=>"長さ"+fmt(o.w)+" 幅"+fmt(o.d)+"×せい"+fmt(o.h)+" 梁下"+fmt(o.y),
  box:o=>fmt(o.w)+"×"+fmt(o.d)+"×高さ"+fmt(o.h)+" 下面"+fmt(o.y),ind:o=>(o.m&&CAS2M[o.m]?CAS2M[o.m].n:fmt(o.w)+"×"+fmt(o.d)),hole:o=>"φ"+fmt(o.w)+" 中心の高さ"+fmt(o.y),
  out:o=>(OUTM[o.m]?OUTM[o.m].n:"")+" "+fmt(o.w)+"×"+fmt(o.d),spot:o=>fmt(o.w)+"×"+fmt(o.d),door:o=>(o.m==="swing"?"開き戸":"引き戸")+" 幅"+fmt(o.w)+"×高さ"+fmt(o.h),ins:o=>o.w===o.d?fmt(o.w)+"角":fmt(o.w)+"×"+fmt(o.d),eq:o=>(o.n||"")+" "+fmt(o.w)+"×"+fmt(o.d)+"×"+fmt(o.h)+" 下端FL+"+fmt(o.y)};
 const out=[];["ind","eq","ins","wall","door","col","beam","box","hole","out","spot"].forEach(k=>{const L=B.filter(o=>o.k===k);if(!L.length)return;const K=BLDK[k];
  out.push(K.i+" "+K.n+" "+L.length+"個");L.slice(0,MAXK).forEach(o=>out.push("　・"+fm[k](o)+pos(o)));if(L.length>MAXK)out.push("　…ほか"+(L.length-MAXK)+"個")});
 return "\n"+out.join("\n")}
const nowStr=()=>{const d=new Date(),p=n=>("0"+n).slice(-2);return d.getFullYear()+"/"+(d.getMonth()+1)+"/"+d.getDate()+"（"+"日月火水木金土"[d.getDay()]+"） "+d.getHours()+":"+p(d.getMinutes())};
async function exportTextZ(){return "🕒 "+nowStr()+" にコピー\n"+shareSummary()+(T&&T.hits&&T.hits.length?"\n⚠️ 配管が当たっている所："+T.hits.map(h=>(BLDK[h.k]?BLDK[h.k].n:"")).join("・"):"")+"\n――――――――\n📥 アプリの「貼り付けて読込」に、この文章を丸ごと貼り付けると同じ図が開きます（下のリンクをタップしても開きます）\n"+await shareLinkZ()}
function exportText(){
 const i=st.info;
 const kind=i.kind==="液"?"液管":i.kind==="ガス"?"ガス管":"";
 const head=(APP==="bend"?[i.site,i.line,brOn()?"分岐あり":glTxt(st.s,st.ps,i.kind)]:[i.site,i.line,kind,brOn()?"分岐あり":SIZES[st.s][0]]).filter(Boolean).join(" / ");   // 曲げ共有はガス管・液管のサイズ（2026-12-04 ユーザー：保存・送る時は液管とガス管のサイズを知りたい）
 const ar={0:"⬆️",90:"➡️",180:"⬇️",270:"⬅️"};
 const legText=g=>{
  const c=calc(g),rows=legRows(g);
  const ls=rows.map((r,k)=>`${nm(k)} ${fmt(r.l)}mm ${r.a?r.a+"°"+(ar[effT(k,rows)]||dirShort(effT(k,rows))):"直管"} シュー${fmt(c.out[k].shoe)} 累計${fmt(c.out[k].cum)}`);
  return (brOn()?`■${legName(g)} ${APP==="bend"?glTxt(legSize(g),g==="m"?st.ps:(legObj(g)||{}).ps,i.kind):SIZES[legSize(g)][0]}\n`:"")+ls.join("\n");
 };
 const body=legIds().map(legText).join("\n");
 const supLine=st.sup.on?"🔩支持 "+supSummary()+"\n":"";
 return `📐曲げ共有 ${head}\n${body}\n${supLine}（アプリの「📥貼り付けて読込」に、この下の行ごと貼り付け）\n#PBM:${enc({s:st.s,ps:st.ps,rows:st.rows,bl:st.bl,gnd:st.gnd,sup:st.sup,info:st.info,goal:st.goal,units:st.units,bld:st.bld,lq:st.lq||undefined})}`;
}
function applyData(d){
 if(!d||!SIZES[d.s]||!Array.isArray(d.rows)||!d.rows.length)return false;
 migrateLegacy(d);
 st={s:d.s,rows:d.rows.slice(0,60).map(r=>({l:Math.max(0,+r.l||0),a:ANG.includes(+r.a)?+r.a:0,t:normT(r.t),o:!!r.o,...(["up","r","l"].includes(r.lq)?{lq:r.lq}:{})})),info:normInfo(d.info),goal:normGoal(d.goal),units:normUnits(d.units),ps:SIZES[d.ps]?d.ps:null,bl:normBL(d.bl),sup:d.sup?normSup(d.sup):st.sup,gnd:d.gnd?normGnd(d.gnd):st.gnd,bld:normBld(d.bld),scan:st.scan,drain:d.drain,cut:normCut(d.cut),lq:LQK.includes(d.lq)?d.lq:""};
 leg="m";sel=0;save();$("#sz").value=st.s;render();if(T)fitT();return true;
}
async function importTextZ(txt){const m=txt.match(/[#&]z=([jz][A-Za-z0-9_\-]+)/);if(m){try{return applyData(await decZ(m[1]))}catch(e){return false}}return importText(txt)}
function importText(txt){
 let d=null;
 {const b=txt.indexOf("#BLD:");if(b>=0){try{let j=JSON.parse(txt.slice(b+5).trim());if(!Array.isArray(j))j=j.bld;const a=normBld(j);if(a.length){st.bld=a;st.bldHide=false;save();render();if(T){build3D();fitT(true)}return true}}catch(e){}return false}}
 try{
  const m=txt.match(/#PBM:([A-Za-z0-9_\-]+)/);
  if(m)d=dec(m[1]);
  else{const u=txt.match(/#p=([^\s]+)/);if(u)d=JSON.parse(decodeURIComponent(u[1]))}
 }catch(e){}
 return applyData(d);
}
$("#copyTxt").onclick=async()=>{
 const t=shareSummary()+"\n"+await shareLinkZ();
 try{await navigator.clipboard.writeText(t);toast("コピーしました。LINEなどに貼り付けてください")}
 catch(e){closeCloud();$("#impTxt").value=t;$("#impOv").classList.add("on");$("#impTxt").select();toast("長押しでコピーしてください")}
};
$("#pasteTxt").onclick=()=>{closeCloud();$("#impTxt").value="";$("#impOv").classList.add("on")};
$("#closeImp").onclick=()=>$("#impOv").classList.remove("on");
$("#impOv").addEventListener("click",e=>{if(e.target.id==="impOv")$("#impOv").classList.remove("on")});
$("#doImp").onclick=async()=>{
 if(await importTextZ($("#impTxt").value)){$("#impOv").classList.remove("on");toast("読み込みました")}
 else toast("読み込めませんでした。テキストを確認してください");
};
if(APP!=="bend")$("#shareLink").onclick=shareNow;
const IS_APP=(()=>{try{return window.navigator.standalone===true||matchMedia("(display-mode: standalone)").matches}catch(e){return false}})();
/* 下から出す画面：縦が長い時は画面の中で動かせるように（2026-12-13：短いクランクの「どこを縮める？」の上が画面の外に切れていた） */function sheetMsg(html,btns){const ov=document.createElement("div");ov.style.cssText="position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.55);display:flex;align-items:flex-end;justify-content:center";
 ov.innerHTML=`<div style="background:#fff;color:#0f172a;width:100%;max-width:520px;border-radius:18px 18px 0 0;padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 16px);font-size:14.5px;line-height:1.6;max-height:92vh;overflow-y:auto;-webkit-overflow-scrolling:touch">${html}<div class="smb" style="display:flex;flex-direction:column;gap:8px;margin-top:12px"></div></div>`;
 const B=ov.querySelector(".smb");btns.forEach(([t,f,bg,fg])=>{const b=document.createElement("button");b.textContent=t;b.style.cssText=`min-height:48px;border-radius:12px;font-weight:800;font-size:15px;border:0;background:${bg||"#e2e8f0"};color:${fg||"#0f172a"}`;b.onclick=()=>{ov.remove();f&&f()};B.appendChild(b)});
 document.body.appendChild(ov);return ov}
(async function(){const m=location.hash.match(/^#z=([jz][A-Za-z0-9_\-]+)/);if(!m)return;const code=m[1];
 try{const d=await decZ(code);if(applyData(d)){history.replaceState(null,"",location.pathname);toast("送られたプランを開きました");
  if(!IS_APP)setTimeout(()=>sheetMsg(`<b style="font-size:17px">📲 ホーム画面のアプリで開くには</b><p style="margin-top:6px">iPhoneは、リンクをタップすると必ずSafariで開きます（ホーム画面のアプリには直接届きません）。</p><p><b>① 下の「アプリ用にコピー」</b>を押す<br><b>② ホーム画面の「曲げ共有」</b>を開く<br><b>③ 上に出る「📋 コピーしたプランを開く」</b>を押す</p>`,
   [["📋 アプリ用にコピー",async()=>{try{await navigator.clipboard.writeText(APP_URL+"#z="+code);toast("コピーしました。ホーム画面のアプリを開いてください")}catch(e){toast("コピーできませんでした")}},"#16a34a","#fff"],["このままSafariで見る"]]),600)}}
 catch(e){toast("リンクのデータを読めませんでした")}})();
/* ホーム画面のアプリ：開いた時・戻ってきた時に「コピーしたプランを開く」を出す（iPhoneはタップしないとコピーを読めない） */
let PASTE_T=0;
function pasteBanner(){if(!IS_APP||document.hidden)return;if(Date.now()-PASTE_T<4000)return;PASTE_T=Date.now();
 let b=$("#pasteBan");if(!b){b=document.createElement("button");b.id="pasteBan";b.style.cssText="position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top,0px) + 8px);z-index:9998;min-height:50px;border-radius:14px;border:0;background:#16a34a;color:#fff;font-weight:800;font-size:15px;box-shadow:0 6px 20px rgba(0,0,0,.3);transition:opacity .3s";document.body.appendChild(b)}
 b.textContent="📋 LINEなどでコピーしたプランを開く";b.style.opacity="1";b.style.display="block";clearTimeout(b._t);b._t=setTimeout(()=>{b.style.opacity="0";setTimeout(()=>b.style.display="none",300)},7000);
 b.onclick=async()=>{b.style.display="none";let t="";try{t=await navigator.clipboard.readText()}catch(e){toast("コピーを読めませんでした（「ペースト」を押してください）");return}
  if(!/[#&]z=[jz]|#PBM:|#p=/.test(t)){toast("コピーされているのは、プランのリンクではありません");return}
  sheetMsg(`<b style="font-size:17px">📥 コピーしたプランを開きますか？</b><p style="margin-top:6px">今の内容は、送られてきたプランに置きかわります。</p>`,[["開く",async()=>{if(await importTextZ(t))toast("開きました");else toast("読み込めませんでした")},"#16a34a","#fff"],["やめる"]])}}
/* 開くたびに出ると見にくいので、自動では出さない（読み込みは 📤 の「読み込む」から） */
(function loadFromHash(){
 const m=location.hash.match(/^#p=(.+)$/);
 if(!m)return;
 try{
  const d=JSON.parse(decodeURIComponent(m[1]));
  if(SIZES[d.s]&&Array.isArray(d.rows)&&d.rows.length){
   applyData(d);
   $("#sz").value=st.s;render();if(T)fitT();
   history.replaceState(null,"",location.pathname);
   toast("送られたプランを開きました");
  }
 }catch(e){}
})();
hist=[JSON.stringify(st)];hi=0;updUndoUI();
$("#open3").innerHTML=`<img alt="" src="${icoSrc("bender")}" style="width:26px;height:26px;vertical-align:-7px;margin-right:4px">曲げ手順`;
$("#open3").onclick=openGuide;
initCloud();

/* ほかのアプリにある機能を、このアプリから呼ばれた時の案内 */
(function(){const go=(n,u)=>()=>{if(confirm(n+"は「"+(u==="zumen.html"?"📐 図面":"📹 現調")+"」アプリにあります。開きますか？"))location.href=u};
 const F={openSpecReader:["仕様書（PDF）を読む機能","zumen.html"],openDraw:["図面の読み込み","zumen.html"],openRoute:["ルートおまかせ","zumen.html"],openScan:["部屋のスキャン","zumen.html"],startXR:["AR","genchou.html"]};
 for(const k in F)if(typeof window[k]!=="function")window[k]=go(...F[k]);})();

/* 📏 配管の位置（壁から何mm）を3Dに出す（図面で測った st.kabe）。高さは近くの配管（冷媒・ドレン）に合わせる。表示の設定「配管の位置（壁から）」でオンオフ */
function addKabe3D(ext,GY,CY){const K=st.kabe;if(!Array.isArray(K)||!K.length||!T)return;const V=THREE.Vector3,f=st.bldXf&&isFinite(st.bldXf.x)?st.bldXf:{x:0,z:0,r:0},t=f.r*Math.PI/180,c=Math.cos(t),s=Math.sin(t);
 const W=q=>{const px=q[0]-f.x,pz=q[1]-f.z;return[px*c+pz*s,-px*s+pz*c]};
 const yAt=(k,q)=>{const S=(k==="ドレン"?T.drSegs:T.segs)||[];let by=null,bd=1500;S.forEach(g=>{const ax=g.a.x,az=g.a.z,dx=g.b.x-ax,dz=g.b.z-az,l2=dx*dx+dz*dz;const u=l2?Math.max(0,Math.min(1,((q[0]-ax)*dx+(q[1]-az)*dz)/l2)):0,d=Math.hypot(ax+dx*u-q[0],az+dz*u-q[1]);if(d<bd){bd=d;by=g.a.y+(g.b.y-g.a.y)*u}});
  return by!=null?by:CY!=null?CY-150:GY!=null?GY+2500:0};
 const g=new THREE.Group();T.grp.add(g);const col={冷媒:0xdb2777,ドレン:0xea580c},Y=new V(0,1,0);
 K.forEach(o=>{const a=W(o.a),b=W(o.b),y=yAt(o.k,a),A=new V(a[0],y,a[1]),B=new V(b[0],y,b[1]),L=A.distanceTo(B);if(L<1)return;
  const m=new THREE.MeshBasicMaterial({color:col[o.k]||0x0f766e}),cy=new THREE.Mesh(new THREE.CylinderGeometry(4,4,L,6),m);cy.position.copy(A).add(B).multiplyScalar(.5);cy.quaternion.setFromUnitVectors(Y,B.clone().sub(A).normalize());cy.userData.dimcat="kabe";g.add(cy);
  const tk=new THREE.Mesh(new THREE.BoxGeometry(14,160,14),m);tk.position.copy(B);tk.userData.dimcat="kabe";g.add(tk);
  try{const sp=label("📏"+(o.w?"壁":"線")+"から "+fmt(o.v),ext*0.022,"#ffffffee",o.k==="ドレン"?"#9a3412":"#9d174d");sp.position.copy(A).add(B).multiplyScalar(.5).add(new V(0,90,0));sp.userData.cat="kabe";pxl(sp,13);g.add(sp)}catch(e){}});
 g.traverse(x=>{if(x.userData&&x.userData.dimcat)x.visible=LABC[x.userData.dimcat]!==false})}
