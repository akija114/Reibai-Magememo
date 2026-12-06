// 録画だけ：たて長の画面でも配管が横に切れないように、配管の全部の点が画面の中に入るまでカメラを引く
(function(){const of=window.fitT;window.fitT=function(keep){of(keep);if(!keep&&window.__th!=null){T.th=window.__th;T.ph=window.__ph??T.ph}
 const pts=[];(T.segs||[]).forEach(g=>{pts.push(g.a,g.b)});if(!pts.length)return;
 const cam=T.cam,M=window.__fitM||0.8;
 const ok=()=>{const {th,ph,dist}=T,tg=T.tg;cam.up.set(0,1,0);cam.position.set(tg.x+dist*Math.sin(ph)*Math.sin(th),tg.y+dist*Math.cos(ph),tg.z+dist*Math.sin(ph)*Math.cos(th));cam.lookAt(tg);cam.updateMatrixWorld();cam.updateProjectionMatrix();
  let mx=0;for(const q of pts){const v=q.clone().project(cam);mx=Math.max(mx,v.x>0?v.x/0.5:-v.x/(window.__fitL||0.9),v.y>0?v.y/(window.__fitTop||0.82):-v.y/0.82)}return mx};
 const box=()=>{ok();let a=[9,-9,9,-9];for(const q of pts){const v=q.clone().project(cam);a=[Math.min(a[0],v.x),Math.max(a[1],v.x),Math.min(a[2],v.y),Math.max(a[3],v.y)]}return a};
 const R=new THREE.Vector3(),U=new THREE.Vector3();
 for(let it=0;it<6;it++){for(let k=0;k<40&&ok()>1;k++)T.dist*=1.08;const b=box(),hy=Math.tan(THREE.MathUtils.degToRad(cam.fov/2))*T.dist,hx=hy*cam.aspect;
  R.setFromMatrixColumn(cam.matrixWorld,0);U.setFromMatrixColumn(cam.matrixWorld,1);
  const sx=((b[0]+b[1])/2-(window.__fitCX??-0.2))*hx,sy=((b[2]+b[3])/2-(window.__fitCY??0.05))*hy;T.tg.addScaledVector(R,sx).addScaledVector(U,sy);
  for(let k=0;k<40&&ok()<0.92;k++)T.dist/=1.04}
 for(let k=0;k<40&&ok()>1;k++)T.dist*=1.04;
 cam.near=Math.max(1,T.ext*0.01);cam.far=T.ext*100;cam.updateProjectionMatrix();T.dirty=true}})();
