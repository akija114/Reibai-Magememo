// 使い方の動画を撮る道具：画面を1こまずつ撮って、こまごとの長さを覚える → ffmpeg でつなぐ
const {chromium}=require('/opt/node22/lib/node_modules/playwright');const fs=require('fs'),cp=require('child_process');
const SP='/tmp/claude-0/s/101632716720/scratchpad/';
const OV=`(()=>{const s=document.createElement('style');s.textContent=\`
#rcTop,#rcBot{position:fixed;left:8px;right:8px;z-index:99990;background:rgba(17,24,39,.93);color:#fff;border-radius:14px;padding:8px 12px 9px;text-align:center;font-weight:800;font-size:17px;line-height:1.3;box-shadow:0 4px 14px rgba(0,0,0,.35);display:none;pointer-events:none}
#rcTop{top:6px}#rcBot{bottom:8px}#rcTop small,#rcBot small{display:block;color:#fde68a;font-size:12.5px;font-weight:800;margin-top:2px}
#rcDot{position:fixed;z-index:99995;width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;background:rgba(250,204,21,.55);border:3px solid rgba(250,204,21,.95);display:none;pointer-events:none}
#rcCard{position:fixed;inset:0;z-index:99999;background:linear-gradient(165deg,#0b57d0,#0f2a6b 55%,#0f172a);color:#fff;display:none;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 18px;pointer-events:none}
#rcCard .i{font-size:52px;line-height:1.1;margin-bottom:14px}#rcCard .t{font-size:27px;font-weight:800;line-height:1.35}#rcCard .s{color:#fde68a;font-size:15.5px;font-weight:800;margin-top:14px;line-height:1.6}#rcCard .s2{font-size:13.5px;font-weight:700;margin-top:8px}\`;
document.head.appendChild(s);[...document.body.children].forEach(e=>{if(e.textContent==='修正版')e.remove()});for(const id of ['rcTop','rcBot','rcDot','rcCard']){const d=document.createElement('div');d.id=id;document.body.appendChild(d)}})()`;
async function start(o){
 const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:693},deviceScaleFactor:3,hasTouch:true,isMobile:true});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.route(/three(\.min)?\.js/,r=>r.fulfill({path:SP+'package/build/three.min.js',contentType:'text/javascript'}));await p.route(/firebase|liff|line-scdn|gstatic/,r=>r.abort());
 await p.addInitScript(o.init||(()=>{}));await p.addInitScript(()=>localStorage.setItem('pbm_tut','1'));
 await p.goto('http://localhost:8765/index.html?s=x0');await p.waitForTimeout(2500);
 await p.addScriptTag({path:SP+'rec/fit.js'});await p.evaluate(OV);
 if(o.th!=null)await p.evaluate(a=>{window.__th=a[0];window.__ph=a[1]},[o.th,o.ph]);
 if(o.rows)await p.evaluate(r=>{st.rows=r;save();upd();build3D();fitT()},o.rows);
 if(o.after)await p.evaluate(o.after);
 await p.waitForTimeout(600);
 const dir=SP+'rec/out_'+o.name+'/';fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
 const cd=await c.newCDPSession(p);const F=[],A=[];let n=0;const now=()=>F.reduce((a,f)=>a+f[1],0);
 const R={p,b,er,F,
  // 声：文を読ませて、その間に fn の操作を撮る。声が終わるまで画面を止めて待つ
  async say(t,fn,gap=350){const r=JSON.parse(cp.execSync('curl -s -X POST --data-binary @- 127.0.0.1:8799',{input:t}).toString());const t0=now();A.push([t0,r.f]);if(fn)await fn();const rest=r.d*1000+gap-(now()-t0);if(rest>0)await R.cap(rest);return r.d},
  touch:(type,x,y)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]}),
  // 指でなぞる：点の並びを順に動かして撮る
  async swipe(pts,ms=60){await R.dot(pts[0][0],pts[0][1]);await R.cap(350);await R.touch('touchStart',pts[0][0],pts[0][1]);for(const [x,y] of pts.slice(1)){await R.touch('touchMove',x,y);await R.dot(x,y);await R.cap(ms)}await R.touch('touchEnd');await R.dot();await p.waitForTimeout(300)},
  async cap(ms){const f=dir+String(n++).padStart(4,'0')+'.png';await p.screenshot({path:f});F.push([f,ms]);},
  async anim(ms,step){const t0=Date.now();let last=t0,lf=null;while(Date.now()-t0<ms){const f=dir+String(n++).padStart(4,'0')+'.png';await p.screenshot({path:f});const now=Date.now();if(lf)lf[1]=now-last;last=now;lf=[f,0];F.push(lf);if(step)await p.waitForTimeout(step)}if(lf)lf[1]=Math.max(80,Date.now()-last)},
  top:(t,s)=>p.evaluate(([t,s])=>{const e=document.getElementById('rcTop');e.innerHTML=t?t+(s?'<small>'+s+'</small>':''):'';e.style.display=t?'block':'none'},[t,s]),
  bot:(t,s)=>p.evaluate(([t,s])=>{const e=document.getElementById('rcBot');e.innerHTML=t?t+(s?'<small>'+s+'</small>':''):'';e.style.display=t?'block':'none'},[t,s]),
  dot:(x,y)=>p.evaluate(([x,y])=>{const e=document.getElementById('rcDot');if(x==null){e.style.display='none';return}e.style.left=x+'px';e.style.top=y+'px';e.style.display='block'},[x,y]),
  card:(i,t,s,s2)=>p.evaluate(([i,t,s,s2])=>{const e=document.getElementById('rcCard');if(!t){e.style.display='none';return}e.innerHTML='<div class="i">'+i+'</div><div class="t">'+t+'</div><div class="s">'+s+'</div>'+(s2?'<div class="s s2">'+s2+'</div>':'');e.style.display='flex'},[i,t,s,s2]),
  async box(sel){const h=typeof sel==='string'?await p.waitForSelector(sel,{state:'visible'}):sel;const b=await h.boundingBox();return [b.x+b.width/2,b.y+b.height/2,h]},
  // 押す所に黄色い丸を出してから押す
  async tap(sel,ms=700){const [x,y,h]=await R.box(sel);await R.dot(x,y);await R.cap(ms);await R.dot();if(typeof sel==='string')await p.click(sel);else await h.click();await p.waitForTimeout(450)},
  async tapXY(x,y,ms=700){await R.dot(x,y);await R.cap(ms);await R.dot();await p.touchscreen.tap(x,y);await p.waitForTimeout(450)},
  seg:(i)=>p.evaluate(i=>{const g=T.segs.filter(s=>s.row===i);const s=g[Math.floor(g.length/2)];const v=s.a.clone().add(s.b).multiplyScalar(.5).project(T.cam);const r=T.rd.domElement.getBoundingClientRect();return [r.left+(v.x+1)/2*r.width,r.top+(1-v.y)/2*r.height]},i),
  async end(){
   const L=dir+'list.txt';fs.writeFileSync(L,F.map(([f,ms])=>`file '${f}'\nduration ${(ms/1000).toFixed(3)}`).join('\n')+`\nfile '${F[F.length-1][0]}'\n`);
   const out=SP+'rec/'+o.name+'.mp4';
   cp.execSync(`ffmpeg -v error -y -f concat -safe 0 -i ${L} -vf "scale=1080:1920:flags=lanczos,fps=30,format=yuv420p" -c:v libx264 -profile:v high -crf 30 -preset slow -movflags +faststart -an ${out}.v.mp4`);
   const tot=now();fs.writeFileSync(dir+'a.json',JSON.stringify(A));cp.execSync(`${SP}tts/bin/python ${SP}rec/mix.py ${dir}a.json ${tot} ${dir}a.wav`);
   cp.execSync(`ffmpeg -v error -y -i ${out}.v.mp4 -i ${dir}a.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 64k -ac 1 -t ${(tot/1000).toFixed(2)} -movflags +faststart ${out}`);
   console.log('done',o.name,F.length,'frames',(F.reduce((a,f)=>a+f[1],0)/1000).toFixed(1)+'s','errors:',er);await b.close()}};
 return R}
module.exports={start};
