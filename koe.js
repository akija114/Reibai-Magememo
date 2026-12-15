/* 📮 使った人の声と、使った回数・時間（曲げ共有だけ・team.js の後に読む・2026-12-10 ユーザー：材料屋にも送った・だれが何人使っているか・使いやすい／使いにくい／直して欲しい）
   ・集めるのは「この端末の印（でたらめの番号 pbm_did）・開いた時刻・閉じた時刻・版・自分で入れた名前」だけ。場所・曲げの中身は集めない
   ・保存先：team.js と同じ Firebase（匿名ログイン）。st_ses＝1回開いて閉じるまで、st_fb＝送ってくれた声。読めるのは持ち主（曲げ管理アプリ mage-kanri.html）だけ（cad/firestore.rules）
   ・声：❓ の画面の上「📮 ご意見を送る」→ 使いやすい点／使いにくい点／直して欲しい点 → 項目（いくつでも）＋自由に書く → お礼。持ち主の返事は、次に開いた時に出す
   ・電波が無い時は端末に残して、あとで送る（pbm_koe_q） */
(function(){
if(typeof APP==="undefined"||APP!=="bend")return;
const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k)||"";localStorage.setItem(k,v)}catch(e){return ""}};
const lj=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch(e){return d}};
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const rid=n=>{const a="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789",r=new Uint8Array(n);crypto.getRandomValues(r);return [...r].map(x=>a[x%a.length]).join("")};
const FX=()=>window.__TM&&window.__TM.fx?window.__TM.fx():Promise.reject(new Error("no fx"));
const VERN=()=>{const t=(document.getElementById("appVer")||{}).textContent||"";return t.replace(/^今の版：/,"")};
let did=ls("pbm_did");if(!did){did=rid(10);ls("pbm_did",did)}
const nm=()=>(ls("pbm_koe_nm")||ls("pbm_me")||"").slice(0,20);
const solo=()=>document.documentElement.hasAttribute("data-solo")?1:0;

/* ---------- 使った時間（開いている間だけ。5分より長く閉じていたら次は別の回） ---------- */
const S={id:"",s:0,e:0,on:false,hid:0,w:0,f:{},x:[]};
let NOFX=false;   /* 決まり（cad/firestore.rules）が前のままで f・x を書けない時は、回数と時間だけ送る */
function sesPut(){if(!S.id||!S.s)return;const d={u:"",d:did,s:S.s,e:S.e,n:nm(),v:VERN(),so:solo()};
 if(!NOFX){if(Object.keys(S.f).length)d.f=Object.assign({},S.f);if(S.x.length)d.x=S.x.map(o=>Object.assign({},o))}
 FX().then(f=>{d.u=f.uid;return f.set("st_ses/"+S.id,d).catch(e=>{if((d.f||d.x)&&/permission|insufficient/i.test(e&&(e.code||e.message)||"")){NOFX=true;delete d.f;delete d.x;return f.set("st_ses/"+S.id,d)}throw e})}).catch(()=>{})}
function sesStart(){const t=Date.now();if(S.id&&S.hid&&t-S.hid<300000){S.on=true;S.hid=0;S.e=t;return}
 S.id=did+"_"+rid(6);S.s=t;S.e=t;S.on=true;S.hid=0;S.w=0;S.f={};S.x=[]}
function sesTick(){if(!S.on)return;S.e=Date.now();if(S.e-S.s>=10000){S.w=1;sesPut()}}   /* 10秒より短いのは数えない */
function sesHide(){if(!S.on)return;S.e=Date.now();S.on=false;S.hid=S.e;if(S.w||S.e-S.s>=10000){S.w=1;sesPut()}}
if(!window.__KOE_OFF){
 sesStart();setTimeout(sesTick,12000);setInterval(sesTick,60000);
 document.addEventListener("visibilitychange",()=>{document.visibilityState==="visible"?sesStart():sesHide()});
 addEventListener("pagehide",sesHide);
}

/* ---------- どの機能を使ったか（押した回数だけ・中身は見ない。名前は mage-kanri.html の FTN と同じ・2026-12-10 ユーザー） ---------- */
const FT=[["mk",["add"],/曲げを1つ足す|数字で入れる/],["eg",["egOpen"],/描いて曲げ|絵を描いて/],["shp",[],/形から選ぶ/],["mot",[],/スマホを動かして/],["q45",[],/45°・30°で曲げる|45°に変える/],
 ["goal",["goalApply"],/残りの配管の長さ/],["mj",[],/斜め1本に/],["cut",[],/ここで切る|ごとに分ける|ぴったりにする/],["gd",["open3","ezGuide"],null],["ben",["gdBen"],null],
 ["sv",["savePlan","ezSave"],null],["op",["cloudBtn"],null],["snd",["shSend","shareLink","quickShare"],null],["cp",["shCopy","copyTxt"],null],["rcv",["shPaste","doImp"],null],
 ["dim",["dimBtn"],null],["lab",["labBtn"],null],["sup",["supBtn"],null],["help",["helpBtn"],null],["koe",[],/ご意見を送る/],["home",["homeBtn"],null]];
const fAdd=k=>{if(!S.id)return;if(!(k in S.f)&&Object.keys(S.f).length>=38)return;S.f[k]=(S.f[k]||0)+1;if(S.f[k]>999)S.f[k]=999};   // 決まりは40種類まで
/* 送られたリンク（短いリンク ?s=・長いリンク #z=・形 ?egs=・3D ?z3=）から開いた回は f.in（10秒より短くても送る） */
if(!window.__KOE_OFF&&(window.__KOE_IN||/[?&](s|z3|egs)=/.test(location.search)||/^#(z|p)=/.test(location.hash))){fAdd("in");S.w=1}
if(!window.__KOE_OFF){
 document.addEventListener("click",e=>{try{const el=e.target&&e.target.closest&&e.target.closest("button,a,[role=button]");if(!el||el.closest("#rsCard"))return;const id=el.id||"",tx=(el.textContent||"").slice(0,60);
  const m=FT.find(x=>(id&&x[1].includes(id))||(x[2]&&x[2].test(tx)));if(m)fAdd(m[0])}catch(x){}},true);
 document.addEventListener("change",e=>{const t=e.target;if(t&&(t.id==="sz"||t.id==="psz"))fAdd("sz")},true);
}
/* ---------- アプリの不具合（使っている人のスマホで起きた物を、文の頭だけ残す・1回に10種類まで） ---------- */
let xT=0;
function xAdd(m,w){if(!S.id||!m||/^Script error\.?$/.test(m)||/network|offline|Failed to fetch|Load failed|unavailable|permission|insufficient|AbortError/i.test(m))return;
 m=String(m).slice(0,120);w=String(w||"").slice(0,40);const o=S.x.find(x=>x.m===m&&x.w===w);if(o){o.c=Math.min(999,o.c+1);o.t=Date.now()}else if(S.x.length<10)S.x.push({m,w,c:1,t:Date.now()});else return;
 S.w=1;clearTimeout(xT);xT=setTimeout(()=>{S.e=Date.now();sesPut()},3000)}
if(!window.__KOE_OFF){
 addEventListener("error",e=>{if(e&&e.message)xAdd(e.message,String(e.filename||"").split("/").pop().split("?")[0]+":"+(e.lineno||0))});
 addEventListener("unhandledrejection",e=>{const r=e&&e.reason;xAdd(String(r&&(r.message||r)||""),"後から")});
}

/* ---------- 声を送る ---------- */
const KIND=[["good","👍 使いやすい点","#16a34a","#dcfce7"],["bad","😣 使いにくい点","#ea580c","#ffedd5"],["fix","🛠 直して欲しい点","#2563eb","#dbeafe"]];
const ITEMS=["曲げを入れる","描いて曲げ","曲げ手順（ベンダー）","3Dの見え方","寸法・文字","配管サイズ","保存","LINEなどで送る","配管を切って分ける","使い方の動画","文字の大きさ・見やすさ","動きが重い・止まる","そのほか"];
function sheet(html){const ov=document.createElement("div");ov.className="koeOv";ov.style.cssText="position:fixed;inset:0;z-index:10000;background:rgba(15,23,42,.55);display:flex;align-items:flex-end;justify-content:center";
 ov.innerHTML=`<div class="koeS" style="background:#fff;color:#0f172a;width:100%;max-width:520px;max-height:90vh;overflow-y:auto;border-radius:18px 18px 0 0;padding:14px 16px calc(env(safe-area-inset-bottom,0px) + 16px);font-size:15px;line-height:1.6">${html}</div>`;
 ov.addEventListener("click",e=>{if(e.target===ov)ov.remove()});document.body.appendChild(ov);return ov}
const head=t=>`<div style="display:flex;align-items:center;gap:8px;margin-bottom:6px"><b style="font-size:18px;flex:1">${t}</b><button class="koeX" aria-label="閉じる" style="width:46px;height:46px;border:0;border-radius:23px;background:#e2e8f0;font-size:22px;font-weight:900">✕</button></div>`;
const bigBtn=(c,t,bg,fg,x)=>`<button class="${c}" ${x||""} style="width:100%;min-height:58px;margin:6px 0;border:0;border-radius:14px;background:${bg};color:${fg};font-size:17px;font-weight:900">${t}</button>`;
function koeOpen(){const ov=sheet(head("📮 ご意見を送る")+`<div style="font-size:14px;color:#475569;margin-bottom:4px">どれを送りますか？</div>`+KIND.map(k=>bigBtn("koeK",k[1],k[3],k[2],`data-k="${k[0]}"`)).join("")+`<div style="font-size:12px;color:#64748b;margin-top:8px">このアプリをよくするために、使った回数・時間（場所や曲げの中身は入りません）と、送ってくれた声を作った人だけが見ています。</div>`);
 ov.querySelector(".koeX").onclick=()=>ov.remove();ov.querySelectorAll(".koeK").forEach(b=>b.onclick=()=>{ov.remove();koeForm(b.dataset.k)})}
function koeForm(k){const K=KIND.find(x=>x[0]===k),sel=new Set();
 const ov=sheet(head(K[1])+`<div style="font-size:14px;font-weight:800;margin:4px 0">どこのことですか？（いくつでも）</div><div class="koeIt" style="display:flex;flex-wrap:wrap;gap:6px">${ITEMS.map(t=>`<button data-t="${esc(t)}" style="min-height:42px;padding:0 12px;border:2px solid #cbd5e1;border-radius:21px;background:#fff;font-size:14.5px;font-weight:700;color:#0f172a">${esc(t)}</button>`).join("")}</div>
 <div style="font-size:14px;font-weight:800;margin:10px 0 4px">くわしく（書かなくてもOK）</div><textarea class="koeTx" rows="4" maxlength="1000" placeholder="キーボードのマイクで話しても入れられます" style="width:100%;box-sizing:border-box;font-size:16px;border:1px solid #94a3b8;border-radius:10px;padding:8px"></textarea>
 <div style="font-size:14px;font-weight:800;margin:8px 0 4px">画像（付けなくてもOK・3枚まで）</div><div class="koeImgs" style="display:flex;gap:6px;flex-wrap:wrap"></div><input class="koeF" type="file" accept="image/*" multiple hidden>
 <button class="koePh" style="width:100%;min-height:48px;margin-top:4px;border:2px dashed #94a3b8;border-radius:12px;background:#f8fafc;font-size:15.5px;font-weight:800;color:#0f172a">📷 画像を付ける（画面の写真・スクリーンショット）</button>
 <div style="font-size:14px;font-weight:800;margin:8px 0 4px">お名前・会社（書かなくてもOK）</div><input class="koeNm" maxlength="20" value="${esc(nm())}" style="width:100%;box-sizing:border-box;height:46px;font-size:16px;border:1px solid #94a3b8;border-radius:10px;padding:0 10px">`+bigBtn("koeGo","📮 送る",K[2],"#fff"));
 ov.querySelector(".koeX").onclick=()=>ov.remove();
 /* 📷 画像：長い辺1280・JPEG（60万文字より大きい時は質を下げる）・3枚まで（2026-12-10 ユーザー：画像を載せて報告） */
 const IM=[],fi=ov.querySelector(".koeF"),imd=()=>{ov.querySelector(".koeImgs").innerHTML=IM.map((s,i)=>`<div style="position:relative"><img src="${s}" style="width:84px;height:84px;object-fit:cover;border-radius:10px;border:1px solid #cbd5e1"><button data-x="${i}" style="position:absolute;top:-6px;right:-6px;width:30px;height:30px;border:0;border-radius:15px;background:#0f172a;color:#fff;font-weight:900">✕</button></div>`).join("");
  ov.querySelectorAll(".koeImgs [data-x]").forEach(b=>b.onclick=()=>{IM.splice(+b.dataset.x,1);imd()});ov.querySelector(".koePh").hidden=IM.length>=3};
 ov.querySelector(".koePh").onclick=()=>fi.click();
 fi.onchange=async()=>{for(const f of [...fi.files]){if(IM.length>=3)break;try{IM.push(await shrink(f))}catch(e){try{toast("この画像は読めませんでした")}catch(x){}}}fi.value="";imd()};
 ov.querySelectorAll(".koeIt button").forEach(b=>b.onclick=()=>{const t=b.dataset.t;sel.has(t)?sel.delete(t):sel.add(t);const on=sel.has(t);b.style.background=on?K[2]:"#fff";b.style.color=on?"#fff":"#0f172a";b.style.borderColor=on?K[2]:"#cbd5e1"});
 ov.querySelector(".koeGo").onclick=()=>{const tx=ov.querySelector(".koeTx").value.trim().slice(0,1000),n=ov.querySelector(".koeNm").value.trim().slice(0,20);
  if(!sel.size&&!tx&&!IM.length){try{toast("どこのことか選ぶか、くわしく書いてください")}catch(e){}return}
  ls("pbm_koe_nm",n);const id=did+"_"+Date.now().toString(36)+rid(3),d={u:"",d:did,at:Date.now(),k,it:[...sel],tx,n,v:VERN()};
  if(IM.length){try{localStorage.setItem("pbm_koe_img_"+id,JSON.stringify(IM));d.ph=IM.length}catch(e){try{toast("画像が大きすぎて付けられませんでした（文だけ送ります）")}catch(x){}}}
  const q=lj("pbm_koe_q",[]);q.push([id,d]);ls("pbm_koe_q",JSON.stringify(q.slice(-20)));
  const ids=lj("pbm_koe_ids",[]);ids.push(id);ls("pbm_koe_ids",JSON.stringify(ids.slice(-30)));
  ov.remove();koeThanks(k);koeFlush()}}
function shrink(file){return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const w=im.naturalWidth,h=im.naturalHeight,r=Math.min(1,1280/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*r));c.height=Math.max(1,Math.round(h*r));
 const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);let q=.72,s=c.toDataURL("image/jpeg",q);while(s.length>600000&&q>.3){q-=.12;s=c.toDataURL("image/jpeg",q)}res(s)};im.onerror=e=>{URL.revokeObjectURL(u);rej(e)};im.src=u})}
function koeThanks(k){const ov=sheet(`<div style="text-align:center;padding:10px 0"><div style="font-size:52px">🙏</div><b style="font-size:20px">ありがとうございます！</b><p style="margin:8px 0;font-size:15.5px">${k==="good"?"うれしいお言葉、はげみになります。":"教えてくださって助かります。直せる所から直していきます。"}<br>いただいた声はアプリ作りに使わせていただきます。</p><p style="font-size:13.5px;color:#475569">作った人からお返事がある時は、次にこのアプリを開いた時にお知らせします。</p></div>`+bigBtn("koeX","閉じる","#e2e8f0","#0f172a"));ov.querySelector(".koeX").onclick=()=>ov.remove()}
let flushing=false;
async function koeFlush(){if(flushing)return;const q=lj("pbm_koe_q",[]);if(!q.length)return;flushing=true;
 try{const f=await FX();for(const [id,d] of q){d.u=f.uid;
  /* 画像は st_fbi/{番号_0..2} に先に入れる（決まりが前のままで断られたら、画像なしで声だけ送る） */
  if(d.ph){const im=lj("pbm_koe_img_"+id,[]);try{for(let i=0;i<im.length;i++)await f.set("st_fbi/"+id+"_"+i,{u:f.uid,f:id,i:im[i],at:d.at});d.ph=im.length;if(!im.length)delete d.ph}catch(e){if(/permission|insufficient/i.test(e&&(e.code||e.message)||""))delete d.ph;else throw e}}
  try{await f.set("st_fb/"+id,d)}catch(e){if(d.ph&&/permission|insufficient/i.test(e&&(e.code||e.message)||"")){delete d.ph;await f.set("st_fb/"+id,d)}else throw e}
  try{localStorage.removeItem("pbm_koe_img_"+id)}catch(e){}const r=lj("pbm_koe_q",[]).filter(x=>x[0]!==id);ls("pbm_koe_q",JSON.stringify(r))}}catch(e){}flushing=false}
/* 持ち主の返事：送った声の番号を1つずつ見る（返事を見た物はもう見ない） */
async function koeReplies(){const ids=lj("pbm_koe_ids",[]),seen=lj("pbm_koe_seen",[]),qd=lj("pbm_koe_q",[]).map(x=>x[0]);const w=ids.filter(i=>!seen.includes(i)&&!qd.includes(i));if(!w.length)return;
 let f;try{f=await FX()}catch(e){return}
 for(const id of w){let d=null;try{d=await f.get("st_fb/"+id)}catch(e){continue}if(!d||!d.r)continue;
  const K=KIND.find(x=>x[0]===d.k)||KIND[2];const ov=sheet(head("📮 お返事が届きました")+`<div style="background:#f1f5f9;border-radius:12px;padding:8px 10px;font-size:13.5px;color:#475569"><b style="color:${K[2]}">${K[1]}</b>${d.it&&d.it.length?"・"+esc(d.it.join("・")):""}<br>${esc(d.tx||"")}</div><div style="margin-top:10px;background:#fef9c3;border-radius:12px;padding:10px 12px;font-size:16px;white-space:pre-wrap">${esc(d.r)}</div>`+bigBtn("koeOk","読みました","#2563eb","#fff"));
  const done=()=>{const s=lj("pbm_koe_seen",[]);s.push(id);ls("pbm_koe_seen",JSON.stringify(s.slice(-30)));ov.remove()};ov.querySelector(".koeX").onclick=done;ov.querySelector(".koeOk").onclick=done;
  try{f.set("st_fb/"+id,{seen:Date.now()},true)}catch(e){}return}}
if(!window.__KOE_OFF)setTimeout(()=>{koeFlush();koeReplies()},6000);
/* 📢 持ち主からみんなへのお知らせ（st_news/cur＝{t 文, at, id}・1回だけ出す・見たら f.nw） */
async function newsChk(){if(document.querySelector(".koeOv,.tmSheet"))return setTimeout(newsChk,20000);let f,d;try{f=await FX();d=await f.get("st_news/cur")}catch(e){return}
 if(!d||!d.t||!d.id||lj("pbm_news_seen",[]).includes(d.id))return;
 const ov=sheet(head("📢 お知らせ")+`<div style="white-space:pre-wrap;font-size:16.5px;margin:6px 0 10px">${esc(d.t)}</div><div style="font-size:12.5px;color:#64748b">${new Date(d.at).toLocaleDateString("ja-JP")}</div>`+bigBtn("koeOk","OK","#2563eb","#fff"));
 const done=()=>{const s=lj("pbm_news_seen",[]);s.push(d.id);ls("pbm_news_seen",JSON.stringify(s.slice(-20)));fAdd("nw");ov.remove()};ov.querySelector(".koeX").onclick=done;ov.querySelector(".koeOk").onclick=done}
if(!window.__KOE_OFF)setTimeout(newsChk,9000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")setTimeout(koeFlush,2000)});

/* ❓ の画面の上に「📮 ご意見を送る」、案内係にも */
const hb=document.getElementById("helpBtn");
if(hb&&hb.onclick){const o=hb.onclick;hb.onclick=function(){const r=o.apply(this,arguments);try{const ov=[...document.querySelectorAll("body > *")].reverse().find(x=>x.querySelector&&x.querySelector("#hvBox"));const a=ov&&ov.querySelector("#askRes");
 if(a&&!ov.querySelector(".koeBtn")){const b=document.createElement("button");b.className="koeBtn";b.innerHTML="📮 ご意見を送る<br><small style=\"font-weight:700\">使いやすい・使いにくい・直して欲しい</small>";b.style.cssText="width:100%;min-height:50px;margin:6px 0 2px;border:2px solid #16a34a;border-radius:12px;background:#f0fdf4;color:#166534;font-size:15px;font-weight:900";b.onclick=koeOpen;a.parentNode.after(b)}}catch(e){}return r}}
try{ASK.push({t:"📮 ご意見を送る（使いやすい・使いにくい・直して欲しい）",k:["意見","いけん","要望","ようぼう","感想","かんそう","不具合","ふぐあい","直して","なおして","使いにくい","つかいにくい","使いやすい","お問い合わせ","問い合わせ","連絡"],d:"❓ の画面の「📮 ご意見を送る」。使いやすい点・使いにくい点・直して欲しい点を選んで送れます。作った人からのお返事は、次に開いた時に出ます。",go:koeOpen})}catch(e){}
window.__KOE={koeOpen,koeFlush,koeReplies,S,did,sesPut,xAdd,newsChk,fAdd};
})();
