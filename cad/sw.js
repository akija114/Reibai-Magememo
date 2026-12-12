/* CAD図面編集：オフライン用。一度開けば電波がなくても開ける。更新したら VER を上げる */
const VER="cad-v211",CORE=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(VER).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("cad-")&&k!==VER).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
 if(e.request.method!=="GET")return;
 const u=new URL(e.request.url);
 if(u.origin===location.origin){
  /* no-cache：ブラウザのHTTPキャッシュ（GitHub Pages は約10分）を使わず、毎回サーバーに新しいか聞く（2026-12-12 ユーザー：更新のボタンが出たことない） */
  const req=e.request.mode==="navigate"?new Request(e.request.url,{cache:"no-cache",credentials:"same-origin"}):new Request(e.request,{cache:"no-cache"});
  e.respondWith(fetch(req).then(r=>{const c=r.clone();caches.open(VER).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match("./index.html"))));
  return;
 }
 // 共有（Firebase）の通信はさわらない。決まったCDNのファイルだけ保存しておく
 if(!/^(www\.gstatic\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname))return;
 if(u.hostname==="www.gstatic.com"&&!u.pathname.startsWith("/firebasejs/"))return;
 e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const c=r.clone();caches.open(VER).then(x=>x.put(e.request,c));return r})));
});
/* 今の版を画面に教える（更新の知らせに出す） */
self.addEventListener("message",e=>{if(e.data==="ver"&&e.source)e.source.postMessage({ver:VER})});
