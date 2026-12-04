/* ✂ 配管を切って分ける（曲げ共有だけ・APP==="bend"・2026-11-16 ユーザー：20mものはそのまま曲げられない。切って曲げてから差し込む）
   ・曲げたい所を選んでから（黄色）もう一度2回タップ → その所で切る。ほかの所の2回タップのメニューにも「✂ ここで切る」
   ・st.cut＝{f:全体の行, c:[切る所（始まりから芯の長さ mm）], i:-1＝全体／0〜＝その1本を出す}。i が 0 以上の時 st.rows はその1本（cutPieces）
     1本の終わりは a:0 の行（切った所まで）、次の1本の頭は残りの長さ＋元の曲げ。曲げの角から M mm はまっすぐを残す（cutFix）
   ・save() の頭で cutSync（1本を直したら全体 f と切る所 c を作り直す・全体を直したら f を今の行に）
   ・定尺（4mなど）をこえた時は左上に「✂ 定尺で分ける」（autoCut）。差し込み代 C.p（0／50mm）は2本目からの頭に足す（2026-11-29 ユーザー：4mオーバーした時に次の配管で曲げる・切った所に＋50）
   ・全体の時は3Dに赤い輪（切る所）。輪を指でずらすと長さが変わる。左上（支持の下）に「全体｜1本目｜2本目…」の切りかえ（#cutBar） */
(function(){
if (typeof APP === "undefined" || APP !== "bend") return;
const M = 100;   // 曲げの手前・後ろに残すまっすぐ（差し込む・ろう付けする所）
const cp = r => r.map(x => ({...x})), lenOf = r => r.reduce((s, x) => s + (+x.l || 0), 0);
const Rb = () => bR(SIZES[legSize("m")][1]), tn = a => !a ? 0 : a >= 180 ? Rb() : Rb()*Math.tan(a*Math.PI/360);
/* 全体の行 f を切る所 c で分ける */
function cutPieces(f, c){ const P = [[]]; let S = 0, ci = 0;
  for (const r of f){ let off = 0; while (ci < c.length && c[ci] <= S + 1e-6){ if (P[P.length - 1].length) P.push([]); ci++; }   /* 行の境目ぴったりの切る所も分ける（前はだまって無視して、その後の切る所も止まっていた） */
    while (ci < c.length && c[ci] > S + off + 1e-6 && c[ci] < S + r.l - 1e-6){ const L = c[ci] - S - off; P[P.length - 1].push({l:L, a:0, t:0, o:false}); P.push([]); off += L; ci++; } P[P.length - 1].push({...r, l:r.l - off}); S += r.l; }
  return P; }
/* 分けた物を1本にもどす（1本の終わりの a:0 の行と次の1本の頭をつなぐ） */
function cutJoin(P){ const R = cp(P[0] || []); for (let k = 1; k < P.length; k++){ const q = P[k]; if (!q.length) continue; const z = R[R.length - 1]; if (z && !z.a){ R.pop(); R.push({...q[0], l:z.l + q[0].l}); } else R.push({...q[0]}); for (let j = 1; j < q.length; j++) R.push({...q[j]}); } return R; }
/* 切る所を、曲げにかからない所へ（だめな時 null） */
function cutFix(f, x){ let S = 0; for (let k = 0; k < f.length; k++){ const r = f[k]; if (x <= S + r.l || k === f.length - 1){ const lo = S + tn(k ? f[k-1].a : 0) + M, hi = S + r.l - tn(r.a) - M; const l2 = Math.ceil(lo/10)*10, h2 = Math.floor(hi/10)*10; if (h2 < l2) return null; return Math.max(l2, Math.min(h2, Math.round(x/10)*10)); } /* 10mm きざみでも曲げの近く（M）に入らない（2026-11-20：最大5mm入っていた） */ S += r.l; } return null; }
window.cutSync = function(){ const C = st.cut; if (!C) return; if (!Array.isArray(C.f) || !C.f.length || !Array.isArray(C.c)){ delete st.cut; return; }
  if (C.i >= 0){ const P = cutPieces(C.f, C.c); if (C.i >= P.length){ C.i = -1; st.rows = cp(C.f); return; } P[C.i] = cp(st.rows); if (C.i > 0 && C.p && P[C.i][0]) P[C.i][0].l = Math.max(1, P[C.i][0].l - C.p); C.f = cutJoin(P); C.c = []; let s = 0; for (let k = 0; k < P.length - 1; k++){ s += lenOf(P[k]); C.c.push(s); } }
  else { C.f = cp(st.rows); const L = lenOf(C.f); C.c = C.c.filter(x => x > 0 && x < L); }
  if (!C.c.length){ st.rows = cp(C.f); delete st.cut; } };
const off = () => { const C = st.cut; return C && C.i > 0 ? C.c[C.i - 1] - (C.p || 0) : 0; };
/* 1本を出す時の行（2本目からは頭に差し込み代 C.p を足す） */
function pieceRows(C, P, j){ const R = cp(P[j]); if (j > 0 && C.p && R[0]) R[0].l += C.p; return R; }
/* 画面の点 → 今の行（st.rows）の始まりからの芯の長さ（いちばん近いまっすぐの所） */
function xAt(cx, cy, row){ if (!T || !T.segs || !T.cam || !T.legFr || !T.legFr.m) return null; const cv = $("#cv"), rc = cv.getBoundingClientRect(), px = cx - rc.left, py = cy - rc.top; T.cam.updateMatrixWorld();
  const sc = p => { const v = p.clone().project(T.cam); return v.z > 1 ? null : [(v.x*.5 + .5)*T.w, (-v.y*.5 + .5)*T.h]; }; let best = null, bd = 1e9;
  for (const sg of T.segs){ if (sg.g !== "m" || sg.row < 0 || (row != null && sg.row !== row)) continue; const a = sc(sg.a), b = sc(sg.b); if (!a || !b) continue; const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx*dx + dy*dy; let t = L2 < 1e-6 ? 0 : ((px - a[0])*dx + (py - a[1])*dy)/L2; t = Math.max(0, Math.min(1, t)); const d = Math.hypot(px - a[0] - dx*t, py - a[1] - dy*t); if (d < bd){ bd = d; best = {sg, t}; } }
  if (!best) return null; const k = best.sg.row, fr = T.legFr.m[k], r = st.rows[k]; if (!fr || !r) return null; const P = best.sg.a.clone().lerp(best.sg.b, best.t), s0 = fr.c.clone().addScaledVector(fr.d, -r.l);
  let S = 0; for (let j = 0; j < k; j++) S += st.rows[j].l; return S + Math.max(0, Math.min(r.l, P.sub(s0).dot(fr.d))); }
/* 今の行の芯の長さ x の所の3Dの点と向き */
function ptAt(x){ if (!T || !T.legFr || !T.legFr.m) return null; let S = 0; for (let k = 0; k < st.rows.length; k++){ const r = st.rows[k], fr = T.legFr.m[k]; if (!fr) return null; if (x <= S + r.l + 1e-6 || k === st.rows.length - 1){ const s0 = fr.c.clone().addScaledVector(fr.d, -r.l); return {p:s0.addScaledVector(fr.d, Math.min(r.l, x - S)), d:fr.d.clone()}; } S += r.l; } return null; }
function cutAdd(xf){ if (xf == null) return; if (!st.cut) st.cut = {f:cp(st.rows), c:[], i:-1}; else cutSync(); const C = st.cut || (st.cut = {f:cp(st.rows), c:[], i:-1}), x = cutFix(C.f, xf);
  if (x == null){ toast("曲げに近すぎて切れません。まっすぐの所（曲げから" + M + "mm以上はなれた所）を2回タップしてください"); if (!C.c.length) delete st.cut; return; }
  if (C.c.some(v => Math.abs(v - x) < M*2) || x < M || x > lenOf(C.f) - M){ toast("ほかの切る所・配管の端に近すぎます"); if (!C.c.length) delete st.cut; return; }
  C.c.push(x); C.c.sort((a, b) => a - b); C.i = -1; st.rows = cp(C.f); sel = 0; save(); render(); if (T){ build3D(); T.dirty = true; }
  let first = false; try { first = !localStorage.getItem("pbm_cut_tip"); localStorage.setItem("pbm_cut_tip", "1"); } catch(e){}
  toast(first ? "✂ ここで切りました。赤い輪を指でずらすと長さが変わります。左上の「1本目・2本目」で1本ずつ曲げを出せます" : "✂ " + C.c.length + "か所で切りました（" + (C.c.length + 1) + "本）"); }
function cutGo(j){ if (!st.cut) return; cutSync(); const C = st.cut; if (!C) { render(); if (T) build3D(); return; } const P = cutPieces(C.f, C.c); if (j >= P.length) j = -1; C.i = j; st.rows = j < 0 ? cp(C.f) : pieceRows(C, P, j); sel = 0; leg = "m"; save(); render(); if (T){ build3D(); fitT(true); T.dirty = true; } }
window.cutGo = cutGo;
/* 2回タップ：選んでいた所なら切る・ほかはいつものメニュー＋「✂ ここで切る」 */
const downs = []; { const cv = $("#cv"); if (cv) cv.addEventListener("pointerdown", () => { downs.push({t:Date.now(), sel, leg}); if (downs.length > 3) downs.shift(); }, true); }
if (typeof openPMenu === "function"){ const o0 = openPMenu; openPMenu = function(sg, cx, cy){ const pre = downs.length >= 2 ? downs[downs.length - 2] : null;
  if (sg && sg.g === "m" && sg.row >= 0 && !GUIDE && pre && Date.now() - pre.t < 1200 && pre.leg === "m" && pre.sel === sg.row){ const x = xAt(cx, cy, sg.row); if (x != null){ cutAdd(off() + x); return; } }
  o0.apply(this, arguments);
  if (sg && sg.g === "m" && sg.row >= 0 && !GUIDE){ const m = $("#pmenu"), t = m && m.querySelector(".pt"); if (t && !m.querySelector('[data-a="cut"]')){ const b = document.createElement("button"); b.className = "pm"; b.dataset.a = "cut"; b.textContent = "✂ ここで切る（2本に分ける）"; t.after(b);
    b.addEventListener("click", e => { e.stopPropagation(); closePMenu(); const x = xAt(cx, cy, sg.row); if (x != null) cutAdd(off() + x); }, true); } } }; }
/* 1本目・2本目…の色（2026-11-29 ユーザー：1本目と2本目の寸法がわからない・色分けして寸法を出して）。オレンジ・赤・黄は注意・選んだ色なので使わない */
const PC = ["#2563eb", "#16a34a", "#9333ea", "#0891b2", "#be185d", "#4d7c0f"], pcol = j => PC[j % PC.length];
const fmtm = v => Math.round(v).toLocaleString();
/* 全体の時：管を1本ごとの色でぬる・切った行の両側に「1本目 ○○」「2本目 ○○（＋50）」 */
function paint(C, rd){ if (!T || !T.segs || !T.legFr || !T.legFr.m) return; const R = st.rows, S0 = []; let s = 0; R.forEach(r => { S0.push(s); s += r.l; });
  const pOf = x => { let j = 0; while (j < C.c.length && x > C.c[j] + 1e-6) j++; return j; }, mats = {}, mat = j => mats[j] || (mats[j] = new THREE.MeshStandardMaterial({color:pcol(j), metalness:.3, roughness:.35})), Y = new THREE.Vector3(0, 1, 0);
  const cyl = (a, b, j) => { const L = a.distanceTo(b); if (L < 1e-6) return; const m = new THREE.Mesh(new THREE.CylinderGeometry(rd*1.06, rd*1.06, L, 18, 1), mat(j)); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(Y, b.clone().sub(a).normalize()); m.raycast = () => {}; T.grp.add(m); };
  for (const sg of T.segs){ if (sg.g !== "m" || sg.row < 0 || sg.row === sel) continue; const k = sg.row, fr = T.legFr.m[k], r = R[k]; if (!fr || !r) continue;
    const dv = sg.b.clone().sub(sg.a), L = dv.length(); if (L < 1e-6) continue;
    if (Math.abs(dv.dot(fr.d))/L < .999){ cyl(sg.a, sg.b, pOf(S0[k] + r.l)); continue; }   // 曲がりの所＝その曲げのある1本
    const s0 = fr.c.clone().addScaledVector(fr.d, -r.l), xa = S0[k] + sg.a.clone().sub(s0).dot(fr.d), xb = S0[k] + sg.b.clone().sub(s0).dot(fr.d), lo = Math.min(xa, xb), hi = Math.max(xa, xb);
    const pts = [lo, ...C.c.filter(x => x > lo + 1e-6 && x < hi - 1e-6), hi], P = x => sg.a.clone().lerp(sg.b, (x - xa)/(xb - xa));
    for (let q = 0; q < pts.length - 1; q++) cyl(P(pts[q]), P(pts[q + 1]), pOf((pts[q] + pts[q + 1])/2)); }
}
/* 切った所の両側の札：その行の切る所の両側の長さ・その1本の色で両側の真ん中に（2026-11-29 ユーザー：文字が多すぎる・赤い札だとどっちが2本目か分からない） */
function sideTxt(C, j){ const R = st.rows; let S = 0, k = 0; while (k < R.length - 1 && C.c[j] > S + R[k].l){ S += R[k].l; k++; } const x = C.c[j], a = Math.max(S, j ? C.c[j - 1] : 0), b = Math.min(S + R[k].l, j < C.c.length - 1 ? C.c[j + 1] : 1e12);
  return [{x:(a + x)/2, n:j, t:`${j + 1}本目 ${fmtm(x - a)}`}, {x:(x + b)/2, n:j + 1, t:`${j + 2}本目 ${fmtm(b - x + (C.p || 0))}${C.p ? "（＋" + C.p + "）" : ""}`}]; }
/* 3D：切る所（赤い輪）・1本の時はつなぐ所の印 */
let MK = [];
function lab(txt, bg){ const s = label(txt, 1, bg, "#ffffff"); delete s.userData.lab; return s; }
function drawCut(){ MK = []; bar(); const C = st.cut; if (!C || !T || !T.grp) return; const rd = T.mRad || 10;
  const ring = (p, d, col) => { const m = new THREE.Mesh(new THREE.TorusGeometry(rd*2.3, rd*0.55, 10, 28), new THREE.MeshBasicMaterial({color:col, depthTest:false, transparent:true, opacity:.95})); m.position.copy(p); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d.clone().normalize()); m.renderOrder = 11; T.grp.add(m); return m; };
  if (C.i < 0){ paint(C, rd); T.grp.traverse(o => { if (o.userData && o.userData.lab && /^(dim|ang|bend|sgap|ofs)$/.test(o.userData.cat || "")){ o.userData.cuthide = 1; o.visible = false; } });   /* 全体の時は寸法・角度の札をしまう（1本ずつの時に出す） */
    C.c.forEach((x, j) => { const q = ptAt(x); if (!q) return; const r = ring(q.p, q.d, 0xdc2626), s = lab("✂ ⇔", "#dc2626f2"); sideTxt(C, j).forEach(o => { const q2 = ptAt(o.x); if (!q2) return; const t = lab(o.t, pcol(o.n) + "f2"); t.position.copy(q2.p); pxl(t, 20, {t:"up"}, rd*3); T.grp.add(t); }); s.position.copy(q.p); pxl(s, 22, {t:"up"}, rd*4); T.grp.add(s); MK.push({j, p:q.p.clone(), r, s}); }); }
  else { const n = C.c.length + 1, tot = lenOf(st.rows);
    if (C.i > 0){ const q = ptAt(0); if (q){ ring(q.p, q.d, 0xea580c); const s = lab("✂ " + C.i + "本目とつなぐ" + (C.p ? "（差し込み＋" + C.p + "）" : ""), "#ea580cf2"); s.position.copy(q.p); pxl(s, 20, {t:"up"}, rd*4); T.grp.add(s); } }
    if (C.i < n - 1){ const q = ptAt(tot); if (q){ ring(q.p, q.d, 0xea580c); const s = lab("✂ " + (C.i + 2) + "本目とつなぐ", "#ea580cf2"); s.position.copy(q.p); pxl(s, 20, {t:"up"}, rd*4); T.grp.add(s); } } }
  T.dirty = true; }
if (typeof build3D === "function"){ const b0 = build3D; build3D = function(){ const v = b0.apply(this, arguments); try { drawCut(); } catch(e){ console.warn("cut", e); } return v; }; }
/* ✂ 定尺で分ける：1本が定尺（差し込み代こみ）に入るように、曲げにかからない所で切る */
function autoPlan(f, p, lim){ const L = lenOf(f), c = []; let s0 = 0;
  while (L - s0 + (c.length ? p : 0) > lim){ const tg = s0 + lim - (c.length ? p : 0); let x = null;
    for (let t = Math.floor(tg/10)*10; t > s0 + M*2; t -= 10){ const y = cutFix(f, t); if (y != null && y <= t && y > s0 + M*2){ x = y; break; } }
    if (x == null) return null; c.push(x); s0 = x; }
  return c; }
function autoCut(p, f0){ const lim = calc("m").lim, f = cp(f0 || st.rows), c = autoPlan(f, p, lim);
  if (!c){ toast("曲げが多くて、定尺の中で切れる所がありません。切りたい所を2回タップしてください"); return; }
  if (!c.length) return; st.cut = {f, c, i:-1, p}; st.rows = cp(f); sel = 0; save(); render(); if (T){ build3D(); fitT(true); T.dirty = true; }
  toast("✂ " + (c.length + 1) + "本に分けました。左上の「1本目・2本目」で1本ずつ曲げを出せます"); }
function autoAsk(){ const lim = calc("m").lim; sheetMsg(`<b style="font-size:17px">✂ ${(lim/1000).toFixed(2).replace(/0$/, "")}mごとに分ける</b><div>定尺をこえた所で次の配管に分けます（曲げにかからない所で切ります）。</div><div style="font-weight:800;margin-top:8px">つなぐ所に差し込み代（＋50mm）を足しますか？</div><div style="font-size:13px;color:#64748b">足すと、2本目からの頭が50mm 長くなります</div>`,
  [["＋50mm 足す", () => autoCut(50), "#dc2626", "#fff"], ["足さない", () => autoCut(0), "#0369a1", "#fff"], ["やめる", null]]); }
/* 左上の切りかえ（支持の下） */
function bar(live){ const stg = $("#stage"); if (!stg) return; let el = $("#cutBar"); const C = st.cut;
  const lim = (() => { try { return calc("m").lim; } catch(e){ return 0; } })(), over = !C && lim > 0 && lenOf(st.rows) > lim && !GUIDE;
  if (C && !live && !GUIDE && lim > 0 && !bar.j && lenOf(C.i < 0 ? st.rows : C.f) <= lim + 0.5){ bar.j = 1; if (el) el.remove(); setTimeout(() => { bar.j = 0; try { cutSync(); const C2 = st.cut; if (!C2 || lenOf(C2.f) > lim + 0.5) return; st.rows = cp(C2.f); delete st.cut; sel = 0; save(); render(); if (T){ build3D(); T.dirty = true; } toast("定尺の中に入ったので、1本にもどしました"); } catch(e){} }, 0); return; }   /* 全体が定尺（4m・巻きの長さ）の中なら分けなくていいので、切りかえを出さずに1本にもどす（2026-12-03 ユーザー：範囲以内なら表示しない） */
  if (!C && !over){ if (el) el.remove(); return; }
  if (!el){ el = document.createElement("div"); el.id = "cutBar"; el.style.cssText = "position:absolute;left:8px;z-index:3;display:flex;flex-wrap:wrap;gap:4px;align-items:center;max-width:calc(100% - 64px);padding:2px 2px 4px"; stg.appendChild(el);
    el.onclick = e => { if (e.target.closest("[data-ca]")){ autoAsk(); return; } if (e.target.closest("[data-cf]")){ cutSync(); const C2 = st.cut; if (!C2) return; autoCut(C2.p || 0, C2.f); return; }   /* 📏 定尺ぴったりに切り直す（2026-12-01 ユーザー：4mピッタリになるようにボタン） */ if (e.target.closest("[data-cp]")){ cutSync(); const C2 = st.cut; if (!C2) return; C2.p = C2.p ? 0 : 50; save(); render(); if (T){ build3D(); T.dirty = true; } toast(C2.p ? "2本目から、つなぐ所に差し込み＋50mm を足しました" : "差し込みの＋50mm をやめました"); return; } const b = e.target.closest("[data-cj]"); if (b){ cutGo(+b.dataset.cj); return; } if (e.target.closest("[data-cx]")) askConfirm("切るのをやめて、1本の配管にもどしますか？", "↩ 1本にもどす", () => { cutSync(); const C2 = st.cut; if (C2){ st.rows = cp(C2.f); delete st.cut; } sel = 0; save(); render(); if (T){ build3D(); fitT(true); } toast("1本にもどしました"); }); };
    ["pointerdown", "touchstart"].forEach(ev => el.addEventListener(ev, e => e.stopPropagation(), {passive:true}));
    { let sx = null, sy = 0, sl = 0; const P = e => e.changedTouches ? e.changedTouches[0] : e;   /* 左へスワイプで支持の札と一緒にしまう（横にずれなかった時＝端まで見えている時だけ）・▶ で出す（2026-11-17 ユーザー：見にくいから左にスライドして非表示に）。指は touch（横にずれると pointercancel になるため） */
      const dn = e => { if (e.pointerType && e.pointerType !== "mouse") return; const q = P(e); sx = q.clientX; sy = q.clientY; sl = el.scrollLeft; };
      const upF = e => { if (sx === null || (e.pointerType && e.pointerType !== "mouse")) return; const q = P(e), dx = q.clientX - sx, dy = q.clientY - sy; sx = null; if (dx < -40 && Math.abs(dx) > Math.abs(dy)*1.2 && Math.abs(el.scrollLeft - sl) < 3 && window.infoHide){ window.infoHide(true); el.dataset.sw = Date.now(); } };
      el.addEventListener("touchstart", dn, {passive:true}); el.addEventListener("touchend", upF); el.addEventListener("pointerdown", dn); el.addEventListener("pointerup", upF);
      el.addEventListener("click", e => { if (Date.now() - (+el.dataset.sw || 0) < 400){ e.stopImmediatePropagation(); e.preventDefault(); } }, true); } }
  const sp = $("#supPill"), vis = sp && sp.offsetParent && !stg.classList.contains("infohide"); const ch = $("#chip"), cv2 = ch && ch.offsetParent && !stg.classList.contains("infohide"); el.style.top = (vis ? sp.offsetTop + sp.offsetHeight + 6 : (stg.classList.contains("full") ? 62 : 50) - (cv2 || stg.classList.contains("infohide") ? 0 : 42)) + "px"; { const up = !vis && !cv2 && !stg.classList.contains("infohide"), hb = [$("#expand"), $("#close3")].find(b => b && b.offsetParent), sr = stg.getBoundingClientRect(), lx = up && hb ? Math.round(hb.getBoundingClientRect().right - sr.left) + 6 : 8; el.style.left = lx + "px"; el.style.maxWidth = "calc(100% - " + (lx + 56) + "px)"; }   /* 上へ詰めた時は左上の全画面（✕）の丸ボタンの右から・入らないボタンは次の段へ折り返す（2026-12-04 ユーザー：4m超えた時にボタンが被る） */   /* 曲げ共有は左上の長さ・支持の札をしまったので上へ */
  const m = v => (v/1000).toFixed(2).replace(/0$/, "") + "m";
  const B = (on, col) => `flex:none;height:34px;border-radius:17px;padding:0 11px;font-size:13px;font-weight:800;border:2px solid ${on ? col : "#cbd5e1"};background:${on ? col : "#ffffffee"};color:${on ? "#fff" : "#0f172a"};box-shadow:0 2px 6px #0c4a6e33`;
  if (!C){ el.innerHTML = `<button data-ca="1" style="${B(true, "#dc2626")}">✂ ${m(lim)}ごとに分ける</button>`; return; }
  const tot = lenOf(C.i < 0 ? st.rows : C.f), cs = live || C.c, pp = C.p || 0, ls = [...cs, tot].map((x, k) => x - (k ? cs[k - 1] : 0) + (k ? pp : 0));
  const fit = (() => { if (live || !lim) return ""; const pl = autoPlan(C.f, pp, lim); if (!pl || !pl.length || (pl.length === C.c.length && pl.every((x, k) => Math.abs(x - C.c[k]) < 0.5))) return ""; return `<button data-cf="1" style="${B(true, "#dc2626")}">📏 ${+(lim/1000).toFixed(2)}mぴったりにする</button>`; })();   /* 切る所を、1本目から定尺ぴったり（2本目からは差し込み代こみ）に。できる時だけ出す */
  el.innerHTML = fit + `<button data-cj="-1" style="${B(C.i < 0, "#0369a1")}">✂ 全体 ${m(tot)}</button>` + ls.map((v, k) => `<button data-cj="${k}" style="${B(C.i === k, pcol(k))};border-color:${pcol(k)};${C.i === k ? "" : "color:" + pcol(k)}">${k + 1}本目 ${m(v)}${k && pp ? "（＋" + pp + "）" : ""}${lim && v > lim + 0.5 ? " ⚠️" : ""}</button>`).join("") + (C.i < 0 ? `<button data-cp="1" aria-label="つなぐ所の差し込み代" style="${B(!!pp, "#ea580c")};padding:0 9px">差し込み＋50${pp ? " ✓" : ""}</button><button data-cx="1" aria-label="切るのをやめる" style="${B(false)};padding:0 9px;color:#64748b">↩</button>` : ""); }
window.addEventListener("resize", () => bar());
/* 赤い輪を指でずらす（全体の時） */
let DR = null; { const stg = $("#stage"); if (stg){
  stg.addEventListener("pointerdown", e => { const C = st.cut; if (!C || C.i >= 0 || !MK.length || GUIDE || (typeof DV !== "undefined" && DV) || e.target.closest("#cutBar") || !T || !T.cam) return; const cv = $("#cv"), rc = cv.getBoundingClientRect(); T.cam.updateMatrixWorld();
    let hit = null, hd = 34; for (const k of MK){ const v = k.p.clone().project(T.cam); if (v.z > 1) continue; const d = Math.hypot(rc.left + (v.x*.5 + .5)*rc.width - e.clientX, rc.top + (-v.y*.5 + .5)*rc.height - e.clientY); if (d < hd){ hd = d; hit = k; } }
    if (!hit) return; e.stopPropagation(); e.preventDefault(); DR = {k:hit, id:e.pointerId, c:C.c.slice()}; try { stg.setPointerCapture(e.pointerId); } catch(x){} try { navigator.vibrate && navigator.vibrate(15); } catch(x){} }, true);
  stg.addEventListener("pointermove", e => { if (!DR || e.pointerId !== DR.id) return; e.stopPropagation(); const C = st.cut, j = DR.k.j, x0 = xAt(e.clientX, e.clientY); if (x0 == null) return; let x = cutFix(C.f, x0); if (x == null) return;
    const lo = (j ? DR.c[j - 1] : 0) + M*2, hi = (j < DR.c.length - 1 ? DR.c[j + 1] : lenOf(C.f)) - M*2; if (x < lo || x > hi) return; DR.c[j] = x; const q = ptAt(x); if (q){ DR.k.r.position.copy(q.p); DR.k.r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), q.d); DR.k.s.position.copy(q.p); DR.k.p.copy(q.p); T.dirty = true; } bar(DR.c); }, true);
  const up = e => { if (!DR || e.pointerId !== DR.id) return; e.stopPropagation(); const C = st.cut; C.c = DR.c.slice(); DR = null; save(); render(); if (T){ build3D(); T.dirty = true; } };
  stg.addEventListener("pointerup", up, true); stg.addEventListener("pointercancel", up, true); } }
/* 開いた時：切ってあれば切りかえを出す */
setTimeout(() => { try { if (st.cut){ if (T) build3D(); else bar(); } } catch(e){} }, 0);
})();
