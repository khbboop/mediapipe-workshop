
// =====================================================================
//  카메라: 시간 매듭 Catmull-Rom (원테이크, 속도가 끊기지 않음)
// =====================================================================
const D2R = Math.PI / 180;
const UPY = V(0, 1, 0);
let CAMKEYS = null;
// 차 위치를 시간으로 평균 내어 모서리에서 카메라가 홱 꺾이지 않게
function cws(t) { const p = V(); for (let k = -4; k <= 4; k++) p.add(carWorld(t + k * .09).p); return p.multiplyScalar(1 / 9); }
function carDir(t) { const d = cws(t + .45).sub(cws(t - .45)); d.y = 0; return d.lengthSq() < 1e-4 ? V(0, 0, -1) : d.normalize(); }
function chase(t, back, side, up) { const c = cws(t), d = carDir(t), s = V(-d.z, 0, d.x); return c.clone().add(d.clone().multiplyScalar(-back)).add(s.multiplyScalar(side)).add(V(0, up, 0)); }
function buildCam() {
  const n = PHF.normal, xa = PHF.xAxis, M = PHF(200, 430, 170), O = PHF(200, 430, 100), Lst = PHF(200, 360, 140), Q = PHF(200, 704, 254), B = PHF(200, 777, 366);
  const C = CARW, P2 = frame(PH2_POS, PH2_ROT, false, P.w, P.h), n2 = P2.normal, x2 = P2.xAxis, L2 = P2(200, 380, 100);
  const dn = DPF.normal, dx = DPF.xAxis, G = DPF(300, 657, 363);
  const add = (...vs) => vs.reduce((a, b) => a.clone().add(b), V());
  const mul = (v, s) => v.clone().multiplyScalar(s);
  const mapUp = mul(dn, -1);
  // 원칙: 결정적 순간에는 카메라가 거의 멈춰 '보여주고', 그 사이에만 크게 움직임 (같은 자리 두 키 = 멈춤)
  const PS = P2(200, 430, 0), MID = CAR_POS.clone().lerp(PH2_POS, .5), SIDE = V(-CAR_FWD.z, 0, CAR_FWD.x).multiplyScalar(-1);
  return [
    // 00 가족: 천천히 한 번 돌기
    { t: 0, p: V(0, 620, 1900), l: V(0, 470, 0), fov: 34 },
    { t: 1.5, p: V(-420, 900, 1600), l: V(0, 470, 0), fov: 40 },
    { t: 2.4, p: V(-650, 760, 1650), l: V(520, 500, -100), fov: 46 },
    { t: 3.1, p: add(O, mul(n, 1900), mul(xa, -900), V(0, 320, 0)), l: add(O, mul(xa, -250), V(0, 40, 0)), fov: 42 },
    { t: 3.8, p: add(O, mul(n, 1150), mul(xa, -120), V(0, 40, 0)), l: O, fov: 38 },
    // 01 건넨다: 곡 고르기(멈춤) → 한 마디(멈춤) → 건네기
    { t: 4.45, hold: true, p: add(Lst, mul(n, 960), mul(xa, 60), V(0, 100, 0)), l: Lst, fov: 31 },
    { t: 5.25, p: add(Lst, mul(n, 930), mul(xa, 30), V(0, 90, 0)), l: Lst.clone().lerp(Q, .08), fov: 31 },
    { t: 5.95, hold: true, p: add(Q, mul(n, 980), mul(xa, 130), V(0, 100, 0)), l: Q, fov: 28 },
    { t: 6.95, p: add(Q, mul(n, 900), mul(xa, 100), V(0, 85, 0)), l: Q, fov: 27 },
    { t: 7.35, p: add(B, mul(n, 1000), mul(xa, -380), V(0, -120, 0)), l: B.clone().add(V(0, 120, 0)), fov: 30, roll: 3 },
    { t: 8.05, p: t => planeAt(t).add(V(-520, 160, 760)), l: t => planeAt(t + .12), fov: 46, roll: -4 },
    // 02 받는다: 차를 보여주고 → 안으로
    { t: 9.1, p: C(250, 120, -175), l: C(10, 45, 0), fov: 40 },
    { t: 10.7, p: C(-105, 160, -30), l: C(10, 50, 0), fov: 44 },
    { t: 11.5, hold: true, p: C(-30, 59.5, 2), l: C(21, 50, -1), fov: 45 },
    { t: 12.75, p: C(-26, 59.3, 2.5), l: C(21, 50, -1), fov: 44 },          // 탑승 · 선물 카드 (멈춤)
    { t: 13.35, hold: true, p: C(13, 59, 7), l: C(-4, 54, -14), fov: 50 },
    { t: 14.25, p: C(12.5, 58.6, 6.4), l: C(-4, 54, -14), fov: 49 },      // 아빠 반응 (멈춤)
    { t: 14.85, hold: true, p: C(-10, 59, 4), l: C(21, 50, 6), fov: 35 },
    { t: 15.45, p: C(-9, 58.5, 3.5), l: C(21, 50, 6.5), fov: 34 },     // ⊚ 담기 (멈춤)
    { t: 16.2, p: C(-230, 210, 260), l: C(-10, 115, 0), fov: 46 },
    // 쌓인다 · 딸의 폰
    { t: 17.1, p: add(P2(200, 430, 0), mul(n2, 2600), mul(x2, -900), V(0, 700, 0)), l: P2(200, 430, 0).lerp(C(0, 100, 0), .35), fov: 42 },
    { t: 18.1, hold: true, p: add(P2(200, 330, 100), mul(n2, 1000), mul(x2, -100), V(0, 40, 0)), l: P2(200, 320, 120), fov: 32 },
    { t: 19.5, p: add(P2(200, 330, 100), mul(n2, 940), mul(x2, -70), V(0, 35, 0)), l: P2(200, 320, 120), fov: 31 },   // 8→9 (멈춤)
    // 03 함께 듣는다 · 차 안
    { t: 21.0, p: C(-170, 150, 95), l: C(0, 50, 0), fov: 44 },
    { t: 22.4, hold: true, p: C(19, 62, 0), l: C(-25, 50, 0), fov: 56 },
    { t: 24.3, p: C(18.4, 61.4, 0), l: C(-25, 50, 0), fov: 55 },        // 차례로 탐 (멈춤)
    { t: 25.3, hold: true, p: C(-10, 58, 0), l: C(21, 50, 7), fov: 42 },
    { t: 26.9, p: C(-8, 57.5, 1), l: C(21, 50, 9), fov: 39 },           // 조합 (멈춤)
    // 04 추억한다: 차가 달려 폰 속으로 → 남긴 자리
    { t: 28.3, p: add(MID, mul(SIDE, 4300), V(0, 1300, 0)), l: MID.clone().add(V(0, 300, 0)), fov: 42 },
    { t: 29.45, p: add(PS, mul(n2, 2300), mul(x2, 700), V(0, 380, 0)), l: PS.clone().lerp(CAR_POS, .2), fov: 42 },
    { t: 30.35, hold: true, p: add(P2(200, 360, 0), mul(n2, 1300), mul(x2, 80), V(0, 60, 0)), l: P2(200, 360, 60), fov: 34 },
    { t: 33.0, p: add(P2(200, 360, 0), mul(n2, 1200), mul(x2, 40), V(0, 45, 0)), l: P2(200, 360, 60), fov: 33 },  // 남긴 자리 (멈춤)
    // 마무리: 폰에서 피어난 구가 하늘로
    { t: S5 - .2, p: add(P2(200, 400, 0), mul(n2, 1900), mul(x2, 120), V(0, 260, 0)), l: P2(200, 400, 120), fov: 36 },
    { t: S5 + 1.2, p: V(1800, 2000, 4300), l: V(2100, 1500, 500), fov: 42 },
    { t: S5 + 2.1, p: add(F_SPH, V(0, -120, 2300)), l: add(F_SPH, V(0, -260, 0)), fov: 36 },
    { t: DUR + .5, p: add(F_SPH, V(0, -140, 2050)), l: add(F_SPH, V(0, -260, 0)), fov: 36 },
  ];
}
const kv = (x, t) => typeof x === 'function' ? x(t) : x.clone();
function bgSpline(k, t, get) {
  const n = k.length; let i = 0; while (i < n - 2 && k[i + 1].t <= t) i++;
  const i0 = Math.max(0, i - 1), i3 = Math.min(n - 1, i + 2);
  const t1 = k[i].t, t2 = k[i + 1].t, t0 = i0 === i ? t1 - (t2 - t1) : k[i0].t, t3 = i3 === i + 1 ? t2 + (t2 - t1) : k[i3].t;
  const P1 = get(k[i], t), P2 = get(k[i + 1], t);
  // 멈춤 구간(hold): 두 키 사이를 부드럽게만 → 들어올 때 넘쳐 지나가지 않음
  if (k[i].hold) { const u = clamp((t - t1) / (t2 - t1)), e = u * u * (3 - 2 * u); return P1.clone().lerp(P2, e); }
  const P0 = i0 === i ? P1.clone().multiplyScalar(2).sub(P2) : get(k[i0], t), P3 = (i3 === i + 1 || k[i + 1].hold) ? P2.clone().multiplyScalar(2).sub(P1) : get(k[i3], t);
  t = clamp(t, t1, t2);
  const L = (a, b, ta, tb) => a.clone().multiplyScalar((tb - t) / (tb - ta)).add(b.clone().multiplyScalar((t - ta) / (tb - ta)));
  const A1 = L(P0, P1, t0, t1), A2 = L(P1, P2, t1, t2), A3 = L(P2, P3, t2, t3);
  const B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3);
  return L(B1, B2, t1, t2);
}
let CAMINFO = {};
function setCamera(t) {
  if (!CAMKEYS) CAMKEYS = buildCam();
  const p = bgSpline(CAMKEYS, t, (k, tt) => kv(k.p, tt));
  const l = bgSpline(CAMKEYS, t, (k, tt) => kv(k.l, tt));
  const f = bgSpline(CAMKEYS, t, k => V(k.fov, k.roll || 0, 0));
  const up = bgSpline(CAMKEYS, t, k => (k.up || UPY).clone()).normalize();
  // 아주 약한 손떨림
  l.x += Math.sin(t * 1.9) * 4; l.y += Math.cos(t * 1.4) * 4;
  camera.position.copy(p); camera.fov = f.x; camera.updateProjectionMatrix();
  const dir = l.clone().sub(p).normalize();
  const u = up.clone().applyAxisAngle(dir, f.y * D2R);
  camera.up.copy(u); camera.lookAt(l); camera.updateMatrixWorld(true);
  CAMINFO = { p, fov: f.x, roll: f.y };
}

// =====================================================================
//  세계 갱신 (시간 t의 상태로)
// =====================================================================
const tmpQ = new THREE.Quaternion(), tmpM = new THREE.Matrix4();
function faceCam(o, k = 1) {
  const p = o.grp.getWorldPosition(V());
  tmpM.lookAt(camera.position, p, UPY); tmpQ.setFromRotationMatrix(tmpM);
  o.grp.quaternion.identity().slerp(tmpQ, k);
}
function yFace(o) { const p = o.grp.position; o.grp.rotation.set(0, Math.atan2(camera.position.x - p.x, camera.position.z - p.z), 0); }
function updateWorld(t) {
  WORLD_DIM = 1 - .8 * eio((t - S5 - 1.1) / 1.1);
  const FZ = focusAt(t);
  FLOOR_MATS.forEach(m => m.opacity = m.base * WORLD_DIM * (FZ ? 1 - .55 * FZ.s : 1));
  for (let pass = 1; pass <= 3; pass++) {
    for (const o of ELS) {
      if (o.pass !== pass) continue;
      const L = life(t, o.ta, o.tb, o.inD, o.outD);
      const vis = !!(L && L.a > .002);
      o.grp.visible = vis;
      o.inner.scale.setScalar(vis ? Math.min(L.s, o.maxS) : 1);
      let a = vis ? L.a : 0;
      if (o.parent) a *= o.parent.lifeA;
      o.lifeA = a;
      o.alpha = a * (o.world ? WORLD_DIM : 1) * (FZ && !inFocus(o, FZ.set) ? 1 - .66 * FZ.s : 1);
      if (o.place) o.place(t, o);
      for (const m of o.mats) { if (m.base === undefined) m.base = m.opacity; m.opacity = m.base * o.alpha * (m.fk === undefined ? 1 : m.fk); m.transparent = m.transparent || o.alpha < .999; }
    }
    scene.updateMatrixWorld(true);
  }
  // 연결선 / 기둥 / 그림자 / 궤적
  RK.forEach((k, i) => {
    const u = eo((t - AVT0[i] + .05) / .25), a = clamp((DIVE_DAU - t) / .35);
    if (t < AVT0[i] - .05 || a <= 0) return setLine(LINES.conn[i], null);
    const s = SPH.grp.position, e = AV[k].grp.position;
    setLine(LINES.conn[i], [s, s.clone().lerp(e, u)], a);
  });
  {
    const a = clamp((t - AVT0[0]) / .5) * clamp((DIVE_SPH + .25 - t) / .4);
    const pts = []; for (let i = 0; i <= 120; i++) pts.push(V(Math.cos(i / 120 * Math.PI * 2) * ORB.r, 0, Math.sin(i / 120 * Math.PI * 2) * ORB.r).applyEuler(ORB.tilt).add(A_SPH));
    setLine(LINES.orb, a > 0 ? pts : null, a);
  }
  for (const s of STEMS) { const p = s.get(t); setLine(s.l, p && p.y > 30 ? [p, V(p.x, 0, p.z)] : null, WORLD_DIM); }
  const sp = SPH.grp.position, sr = SPH.inner.scale.x;
  setShadow(SHADOWS.sph, sp, sr * 1.9, sr * 1.9, SPH.grp.visible ? 1 : 0);
  RK.forEach(k => { const o = AV[k]; setShadow(SHADOWS[k], o.grp.position, o.R * 1.7 * o.inner.scale.x, o.R * 1.7 * o.inner.scale.x, o.grp.visible ? 1 : 0); });
  setShadow(SHADOWS.phone, PHONE.grp.position, 520 * PHONE.inner.scale.x, 200 * PHONE.inner.scale.x, PHONE.grp.visible ? 1 : 0); SHADOWS.phone.rotation.z = PHONE.grp.rotation.y;
  // 비행기 궤적
  if (t >= PLANE0 && t <= S2 + .5) {
    const pts = []; const u = clamp((t - PLANE0) / (PLANE1 - PLANE0));
    for (let i = 0; i < 80; i++) pts.push(planeAt(PLANE0 + (PLANE1 - PLANE0) * pu(u) * i / 79));
    setLine(LINES.plane, pts, clamp((S2 + .5 - t) / .4));
  } else setLine(LINES.plane, null);
  SENDS.forEach(s => {
    if (t < s.t || t > SPIN0) return setLine(s.line, null);
    const u = eio((t - s.t) / .7), pts = []; for (let i = 0; i < 40; i++) pts.push(sendAt(s, u * i / 39));
    setLine(s.line, pts, clamp((SPIN0 - t) / .4));
  });
  PINS.forEach((p, i) => { const pin = PINEL[i]; if (!pin.grp.visible) return setLine(p.pole, null); setLine(p.pole, [pin.base(t), pin.grp.position.clone().add(V(0, -56, 0))], WORLD_DIM); });
  // 경로 그리기
  const n = Math.floor(routeHead(t) * LINES.routeN / 6) * 6;
  LINES.routeW.geometry.setDrawRange(0, n); LINES.routeB.geometry.setDrawRange(0, n);
}
// 비행 속도: 버튼에서 확 튀어나가고 도착 전 천천히 내려앉음
function pu(u) { u = clamp(u); return 1 - Math.pow(1 - u, 2.2) * (1 - u * .0); }
function planeAt(t) {
  const a = PH_L.btn.wp(176, 29, 30), b = CARW(27, 52, 0);
  const u = clamp((t - PLANE0) / (PLANE1 - PLANE0));
  // 화면 밖(카메라 쪽)으로 튀어나왔다가 높이 솟아 아빠에게 내려앉는 곡선
  const c1 = a.clone().add(PHF.normal.clone().multiplyScalar(700)).add(V(0, 380, 0)), c2 = b.clone().add(CAR_FWD.clone().multiplyScalar(1300)).add(V(0, 900, 0));
  const m = 1 - u;
  return a.clone().multiplyScalar(m * m * m).add(c1.multiplyScalar(3 * m * m * u)).add(c2.multiplyScalar(3 * m * u * u)).add(b.multiplyScalar(u * u * u));
}
function sendAt(s, u) {
  const a = AV[s.a].grp.position.clone(), b = AV[s.b].grp.position.clone();
  const c = a.clone().lerp(b, .5).add(V(0, 380, 160));
  return a.multiplyScalar((1 - u) * (1 - u)).add(c.multiplyScalar(2 * u * (1 - u))).add(b.multiplyScalar(u * u));
}
function heartAt(i, t) {
  const u = eio((t - HEART[i]) / FLY);
  const a = RCARDS[i].wp(64, 64, 20), b = TILES[i * 6].wp(70, 70, 30);
  const c = a.clone().lerp(b, .5).add(V(0, 520, 0));
  return { p: a.multiplyScalar((1 - u) * (1 - u)).add(c.multiplyScalar(2 * u * (1 - u))).add(b.multiplyScalar(u * u)), u };
}
function placeAll() {
  SPH.R = 1;
  SPH.place = t => {
    const s = sphState(t);
    SPH.grp.position.copy(s.p); if (s.r < 1) SPH.grp.visible = false;
    SPH.inner.scale.multiplyScalar(s.r * (1 + kickEnv(t) * (t > MIX_T && t < S4 ? .06 : .03)));
    SPH.spin.rotation.set(.3, t * .9, 0); SPH.orbit.rotation.set(.35 + Math.sin(t * .7) * .15, t * .5, .25);
    SPH.outline.quaternion.copy(camera.quaternion);
    const w = RK.map(k => t < S3 || t > S5 ? 1 : clamp((t - SEAT_T[k]) / .5) * .85 + .15);
    SPH.stip.forEach((p, i) => p.geometry.setDrawRange(0, Math.floor(650 * w[i])));
  };
  BURSTP.place = t => {
    const u = clamp((t - POP) / .75);
    BURSTP.grp.position.copy(PHONE.wp(200, 430, 125));
    BURSTP.grp.rotation.set(t * .4, t * .7, 0);
    BURSTP.inner.scale.setScalar(140 + 1100 * eo(u));
    BURSTP.alpha *= 1 - u * u;
  };
  RK.forEach(k => {
    const o = AV[k];
    o.place = t => {
      const s = avState(k, t);
      o.inCar = !!s.car;
      if (s.sc < .03) { o.grp.visible = false; return; }
      o.grp.position.copy(s.p);
      o.inner.scale.multiplyScalar(s.sc);
      // 아빠: 비행기를 받는 순간 꾹 눌렸다가 통통 튀어 오름
      if (k === 'dad' && t > REACT && t < REACT + 1.4) {
        const e = t - REACT, w = Math.exp(-e * 4.2) * Math.sin(e * 21);
        o.inner.scale.multiply(V(1 - .22 * w, 1 + .3 * w, 1));
        o.grp.position.y += 110 * s.sc * Math.exp(-e * 3.5) * Math.abs(Math.sin(e * 8.5));
      }
      faceCam(o, .82);
      if (s.fly !== undefined) o.grp.rotateZ(Math.sin(s.fly * Math.PI) * .6);
    };
  });
  PLANE.place = t => {
    const p = planeAt(PLANE0 + (PLANE1 - PLANE0) * pu((t - PLANE0) / (PLANE1 - PLANE0))), q = planeAt(PLANE0 + (PLANE1 - PLANE0) * pu((t + .02 - PLANE0) / (PLANE1 - PLANE0)));
    PLANE.grp.position.copy(p); PLANE.grp.lookAt(q); PLANE.grp.rotateZ(Math.sin(t * 6) * .35 + ss((t - PLANE0 - .35) / .5) * Math.PI * 2);
    PLANE.inner.scale.multiplyScalar(3);
  };
  // ⊚: 디스플레이 담기 버튼에서 솟아 차 위에 머물다가 폰의 '함께 좋아한' 버튼으로
  SYM.at = t => {
    const a = CDS.save.wp(48, 48, 30), hov = CARW(-10, 130, 0).add(V(0, bob(t, 3, 40), 0));
    if (t < RF0) { const u = eo((t - SYM_UP) / 1.0); const p = a.lerp(hov, u); return { p, u: 0, s: lerp(.4, 1.2, u) }; }
    const u = eio((t - RF0) / (REC_T - RF0)), b = REC.head.wp(55, 120, 30);
    const c = hov.clone().lerp(b, .5).add(V(0, 900, 0));
    return { p: hov.multiplyScalar((1 - u) * (1 - u)).add(c.multiplyScalar(2 * u * (1 - u))).add(b.multiplyScalar(u * u)), u, s: lerp(1.2, .55, u) };
  };
  SYM.place = t => { const f = SYM.at(t); SYM.grp.position.copy(f.p); faceCam(SYM, 1 - f.u); if (f.u > 0) SYM.grp.quaternion.slerp(PHONE.grp.quaternion, f.u); SYM.grp.rotateZ(Math.sin(t * 3) * .2 * (1 - f.u)); SYM.inner.scale.multiplyScalar(f.s); };
  NOTE.place = t => { NOTE.grp.position.copy(AV.dad.grp.position).add(V(0, 230, 40)); yFace(NOTE); };
  FLYC.forEach(o => {
    if (o.send) o.place = t => { const u = eio((t - o.send.t) / .7); o.grp.position.copy(sendAt(o.send, u)); faceCam(o, .6); o.grp.rotateZ(u * 4); };
    else o.place = t => { const h = heartAt(o.heart, t); o.grp.position.copy(h.p); o.grp.quaternion.setFromEuler(new THREE.Euler(-Math.PI / 2 * h.u + (1 - h.u) * .3, (1 - h.u) * 2.5, 0)); o.inner.scale.multiplyScalar(lerp(1, 1.45, h.u)); };
  });
}

// =====================================================================
//  작업(job): 커서가 몰려와 요소를 만드는 시점. 대상 요소의 화면 좌표(u, v)로 지정
// =====================================================================
const JOBS = [], RIP = [];
function job(o) { const j = Object.assign({ n: 8, lead: .3, hold: .16, kind: 'build', box: true, ripple: .5 }, o); if (j.kind !== 'drag') j.n = Math.max(1, Math.round(j.n * .22)); if (j.w === undefined && j.el) { j.x = 0; j.y = 0; j.w = j.el.w; j.h = j.el.h; } JOBS.push(j); }
function bigRipple(t, el, u, v, n = 3, r = 240) { RIP.push({ t, el, u, v, big: n, r }); }
function defineJobs() {
  for (let i = 0; i < 10; i++) { const u = R(-900, 900), v = R(-500, 700); job({ t: R(.35, 1.2), role: RK[i % 4], n: 4, kind: 'click', el: FLOOR, u, v, ripple: 1, lead: .25 }); }
  job({ t: SPH0, role: 'all', n: 1, kind: 'drag', el: SPH, lead: .35 });
  job({ t: SPH0, role: 'all', n: 30, el: SPH, box: false, ripple: .4 });
  bigRipple(SPH0, FLOOR, 0, 0, 3, 600);
  RK.forEach((k, i) => job({ t: AVT0[i], role: k, n: 14, el: AV[k] }));
  // B
  job({ t: T1.phone, role: 'dau', n: 1, kind: 'drag', el: PHONE, lead: .3 });
  job({ t: T1.phone, role: 'all', n: 26, el: PHONE, box: false, ripple: .3 });
  bigRipple(T1.phone, FLOOR, PH_POS.x, PH_POS.z + 80, 3, 700);
  RK.forEach((k, i) => { if (k !== 'dau') job({ t: S1 + .1 + i * .07 + .7, role: k, n: 6, kind: 'click', el: AV[k], u: 66, v: 66, ripple: .8 }); });
  // 딸 → 폰 속으로, 구 → 폰 속으로, 펑
  job({ t: DIVE_DAU, role: 'dau', n: 12, kind: 'click', el: AV.dau, u: 66, v: 66, ripple: .9, lead: .3 });
  bigRipple(DIVE_DAU + DIVE_DD, PHONE, 200, 430, 2, 220);
  job({ t: DIVE_SPH, role: 'all', n: 24, kind: 'click', el: SPH, u: 1, v: 1, ripple: .8, lead: .3 });
  job({ t: POP - .03, role: 'dau', n: 30, kind: 'click', el: PHONE, u: 200, v: 430, ripple: .9, lead: .3 });
  bigRipple(POP, PHONE, 200, 430, 5, 650);
  PREV.forEach(q => { job({ t: q.t, role: 'dau', n: 10, kind: 'click', el: PH_L['g' + q.i], u: 150, v: 27, ripple: .9, lead: .25 }); bigRipple(q.t, PH_L['g' + q.i], 150, 27, 2, 120); });
  job({ t: T1.head, role: 'dau', n: 5, el: PH_L.head });
  job({ t: T1.chips, role: 'dau', n: 6, el: PH_L.rec });
  GRID.forEach((g, i) => job({ t: T1.grid + i * .05, role: i % 2 ? 'dau' : 'all', n: 5, el: PH_L['g' + i] }));
  job({ t: T1.sel, role: 'dau', n: 14, kind: 'click', el: PH_L.sel, u: 330, v: 27, ripple: .9, lead: .3 });
  bigRipple(T1.sel, PH_L.sel, 330, 27, 2, 140);
  job({ t: T1.msg, role: 'dau', n: 8, el: PH_L.msg });
  job({ t: T1.btn, role: 'all', n: 6, el: PH_L.btn });
  job({ t: SEND, role: 'dau', n: 30, kind: 'click', el: PH_L.btn, u: 176, v: 29, ripple: .9, lead: .4 });
  bigRipple(SEND, PH_L.btn, 176, 29, 4, 260);
  // 02 받는다: 차가 서고 → 아빠가 탐 → 차 안 디스플레이
  job({ t: CAR_IN, role: 'all', n: 1, kind: 'drag', el: CARBOX, lead: .35, box: false });
  job({ t: CAR_IN, role: 'all', n: 26, el: CARBOX, box: false, ripple: .3 });
  bigRipple(CAR_IN, FLOOR, CAR_POS.x, CAR_POS.z, 3, 1200);
  job({ t: PLANE1, role: 'dau', n: 10, kind: 'click', el: CARBOX, u: 85, v: 42, ripple: .8, box: false });
  job({ t: DAD_IN0, role: 'dad', n: 16, kind: 'click', el: AV.dad, u: 66, v: 66, ripple: .9, lead: .3 });
  job({ t: BOARD - .3, role: 'all', n: 14, el: CDS.base, box: false, ripple: .3 });
  bigRipple(BOARD + .35, CDS.board1, 800, 150, 3, 260);
  job({ t: PLAY0, role: 'dad', n: 8, el: CDS.now });
  job({ t: GIFT_IN, role: 'dau', n: 10, el: CDS.gift });
  job({ t: SAVE, role: 'dad', n: 30, kind: 'click', el: CDS.save, u: 48, v: 48, ripple: .9, lead: .4 });
  bigRipple(SAVE, CDS.save, 48, 48, 4, 260);
  // 쌓인다: 딸의 폰 '나와 아빠'
  job({ t: SPIN0 + .05, role: 'dau', n: 12, kind: 'click', el: PHONE, u: P.w - 20, v: 300, ripple: .6, lead: .25 });
  job({ t: T2R.head, role: 'dau', n: 8, el: REC.head });
  REC.rows.forEach((o, k) => job({ t: o.ta, role: k % 2 ? 'dau' : 'dad', n: 5, el: o }));
  job({ t: REC_T, role: 'all', n: 24, kind: 'click', el: REC.head, u: 55, v: 120, ripple: .8, lead: .3 });
  bigRipple(REC_T, REC.head, 55, 120, 4, 300);
  job({ t: REC_T + .1, role: 'dau', n: 6, el: REC.new });
  // 03 함께 듣는다: 차 안, 가족이 차례로 탐 → 플레이리스트 조합
  ['mom', 'dau', 'son'].forEach(k => { job({ t: SEAT_T[k] - .7, role: k, n: 10, kind: 'click', el: AV[k], u: 66, v: 66, ripple: .8, lead: .25 }); bigRipple(SEAT_T[k], CDS.board2, 800 - 170 + RK.indexOf(k) * 92, 290, 2, 90); });
  job({ t: FAM1, role: 'all', n: 6, el: CDS.mix });
  job({ t: MIX_T, role: 'all', n: 60, kind: 'click', el: CDS.mix, u: 150, v: 33, ripple: .8, lead: .35 });
  bigRipple(MIX_T, CDS.mix, 150, 33, 4, 420);
  // 04 추억한다: 차가 폰 속으로 → '남긴 자리'
  job({ t: DRIVE0, role: 'all', n: 20, kind: 'click', el: CARBOX, u: 85, v: 42, ripple: .9, lead: .35, box: false });
  job({ t: INPH, role: 'dau', n: 12, kind: 'click', el: PHONE, u: 200, v: 430, ripple: .8, lead: .3 });
  bigRipple(INPH, PHONE, 200, 430, 4, 520);
  job({ t: PIN_T, role: 'all', n: 24, kind: 'click', el: REC.head, u: 291, v: 120, ripple: .8, lead: .3 });
  bigRipple(PIN_T, REC.head, 291, 120, 4, 300);
  job({ t: PIN_T + .15, role: 'dau', n: 6, el: REC.places[0] });
  bigRipple(COLLAPSE, SPH, 1, 1, 5, 500);
  bigRipple(BURST, SPH, 1, 1, 4, 700);
}

// =====================================================================
//  커서
// =====================================================================
const NC = 40;
const CUR = [];
const CEN = { x: 960, y: 540 };
let CARRIERS;
function setupCursors() {
  for (let i = 0; i < NC; i++) {
    const ang = R(0, Math.PI * 2), dist = R(1150, 1500);
    CUR.push({ i, role: RK[i % 4], tag: Math.floor(i / 4) % 2 === 0, sx: CEN.x + Math.cos(ang) * dist, sy: CEN.y + Math.sin(ang) * dist * .75,
      a0: R(0, 6.28), w: R(.35, 1.1) * (rnd() < .5 ? -1 : 1), r0: Math.sqrt(R(.04, 1)),
      f1: R(1.5, 4), p1: R(0, 6.28), f2: R(1.5, 4), p2: R(0, 6.28), k: R(26, 60), lag: i / NC, busy: [], clicks: [] });
  }
  CARRIERS = [CUR[4 * 7], CUR[4 * 8], CUR[4 * 9]]; CARRIERS.forEach(c => c.special = true);
  JOBS.sort((a, b) => a.t - b.t);
  const free = new Array(NC).fill(-1);
  JOBS.forEach((j, ji) => {
    j.idx = ji + 1;
    const t0 = j.t - j.lead, t1 = j.t + j.hold;
    let pool = CUR.filter(c => !c.special && (j.role === 'all' || c.role === j.role));
    pool = pool.map(c => ({ c, f: free[c.i] < t0 ? 0 : 1, h: (c.i * 7919 + ji * 104729) % 997 })).sort((a, b) => a.f - b.f || a.h - b.h).map(o => o.c);
    j.who = pool.slice(0, j.n);
    j.who.forEach(c => {
      let pu, pv;
      if (j.kind === 'click') { const a = R(0, 6.28), d = Math.sqrt(rnd()) * 22; pu = j.u + Math.cos(a) * d; pv = j.v + Math.sin(a) * d; }
      else if (j.kind === 'drag') { pu = j.w; pv = j.h; }
      else if (rnd() < .5) {
        const side = Math.floor(rnd() * 4), u = rnd();
        pu = side === 0 ? j.x + u * j.w : side === 1 ? j.x + j.w : side === 2 ? j.x + u * j.w : j.x;
        pv = side === 0 ? j.y : side === 1 ? j.y + u * j.h : side === 2 ? j.y + j.h : j.y + u * j.h;
      } else { pu = j.x + R(.1, .9) * j.w; pv = j.y + R(.1, .9) * j.h; }
      const ct = j.t + (j.kind === 'drag' ? 0 : R(-.03, .07));
      c.busy.push({ t0, t1, j, pu, pv, ct });
      if (j.kind !== 'drag' && rnd() < j.ripple) c.clicks.push({ t: ct, el: j.el, u: pu, v: pv });
      free[c.i] = Math.max(free[c.i], t1);
    });
  });
  CUR.forEach(c => c.busy.sort((a, b) => a.t0 - b.t0));
}
function scr(v) { const p = v.clone().project(camera); return { x: (p.x + 1) / 2 * W, y: (1 - p.y) / 2 * H, ok: p.z < 1 && p.z > -1 }; }
function activeBusy(c, t) { for (const b of c.busy) if (t >= b.t0 && t <= b.t1) return b; return null; }
function sphScreen() { const s = scr(SPH.grp.position); return s; }
function idleTarget(c, t) {
  const wob = { x: Math.sin(t * c.f1 + c.p1) * 36, y: Math.cos(t * c.f2 + c.p2) * 30 };
  const orb = (cx, cy, rx, ry, sp = 1) => { const a = c.a0 + t * c.w * sp; return { x: cx + Math.cos(a) * rx * c.r0 + wob.x, y: cy + Math.sin(a) * ry * c.r0 + wob.y }; };
  if (t < S5) {
    if (t >= S4 && c.i % 4 === 0 && t >= DRAW0 - .15 && t < DRAW1 + .2) {
      const q = routeAt(routeHead(t) - c.lag * .25), s = scr(mapW(q.x, q.y, 4));
      return { x: s.x + Math.sin(c.p1) * 22 * c.r0 + wob.x * .3, y: s.y + Math.cos(c.p2) * 22 * c.r0 + wob.y * .3 };
    }
    return orb(960, 540, 1000, 600, 1.1);
  }
  const sc = sphScreen();
  if (t < COLLAPSE) {
    const u = eio((t - S5) / (COLLAPSE - S5)), a = c.a0 + t * 4.2 * Math.sign(c.w), rad = lerp(560 * c.r0 + 120, 30, u);
    return { x: sc.x + Math.cos(a) * rad, y: sc.y + Math.sin(a) * rad * .8 };
  }
  if (t < BURST) return { x: sc.x, y: sc.y };
  return { x: sc.x + Math.cos(c.a0) * 1500, y: sc.y + Math.sin(c.a0) * 1500 };
}
function cursorTarget(c, t) {
  const b = activeBusy(c, t);
  if (b) {
    const j = b.j;
    if (j.kind === 'drag') {
      const u = eio((t - b.t0) / (j.t - b.t0)), s = scr(j.el.wp(lerp(-8, j.w, t <= j.t ? u : 1), lerp(-8, j.h, t <= j.t ? u : 1), 0));
      return { x: s.x, y: s.y, k: t <= j.t ? 900 : 300 };
    }
    const s = scr(j.el.wp(b.pu, b.pv, 2));
    return { x: s.x, y: s.y, k: 170 };
  }
  if (c.role === 'dau' && c.i < 12 && t >= T1.type0 && t <= T1.type1) {
    const p = caretXY(t), s = scr(PH_L.msg.wp(p.x - (P.x + 24), 28, 2));
    return { x: s.x + Math.cos(c.p1 + t * 3) * 40 * c.r0 + 10, y: s.y + Math.sin(c.p2 + t * 3) * 30 * c.r0 + 16, k: 160 };
  }
  if (c === CARRIERS[0] && t >= RF0 && t <= REC_T) { const s = scr(SYM.at(t).p); return { x: s.x, y: s.y, k: 500 }; }
  const p = idleTarget(c, t);
  return { x: p.x, y: p.y, k: c.k * (t > S5 && t < BURST ? 2.4 : 1) };
}
let simF = -1;
function resetSim() { CUR.forEach(c => { c.x = c.sx; c.y = c.sy; c.vx = 0; c.vy = 0; }); simF = -1; }
function stepTo(f) {
  if (f < simF || simF < 0) resetSim();
  const SUB = 3, dt = 1 / FPS / SUB;
  while (simF < f) {
    const fBase = simF + 1;
    if (fBase > 0) for (let s = 0; s < SUB; s++) {
      const t = tw((fBase - 1) / FPS + (s + 1) * dt);
      setCamera(t); updateWorld(t);
      for (const c of CUR) {
        const tg = cursorTarget(c, t), k = tg.k, d = 2 * Math.sqrt(k) * .78;
        c.vx += ((tg.x - c.x) * k - c.vx * d) * dt; c.vy += ((tg.y - c.y) * k - c.vy * d) * dt;
        const sp = Math.hypot(c.vx, c.vy), mx = 5200; if (sp > mx) { c.vx *= mx / sp; c.vy *= mx / sp; }
        c.x += c.vx * dt; c.y += c.vy * dt;
      }
    }
    simF = fBase;
  }
}
function cursorAlpha(c, t) {
  if (t > S5) return 1;
  let a = 0;
  for (const b of c.busy) { if (t < b.t0 - .12 || t > b.t1 + .3) continue; a = Math.max(a, Math.min(clamp((t - (b.t0 - .12)) / .12), clamp((b.t1 + .3 - t) / .3))); }
  if (c.role === 'dau' && c.i < 12 && t >= T1.type0 - .15 && t <= T1.type1 + .3) a = Math.max(a, Math.min(clamp((t - T1.type0 + .15) / .15), clamp((T1.type1 + .3 - t) / .3)));
  if (t >= S4 && c.i % 4 === 0 && t >= DRAW0 - .25 && t < DRAW1 + .5) a = Math.max(a, Math.min(clamp((t - DRAW0 + .25) / .15), clamp((DRAW1 + .5 - t) / .3)));
  if (c === CARRIERS[0] && t >= RF0 - .1 && t <= REC_T + .3) a = Math.max(a, Math.min(clamp((t - RF0 + .1) / .1), clamp((REC_T + .3 - t) / .3)));
  return a;
}

// =====================================================================
//  2D 오버레이: 선택 박스(요소 면에 투영), 파동(요소 면 위의 원), 커서, 테두리 타이포
// =====================================================================
function quad(el, x0, y0, x1, y1, z = 2) { return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([u, v]) => scr(el.wp(u, v, z))); }
function selQuad(q, a, id, w, h) {
  if (a <= 0 || q.some(p => !p.ok)) return;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = INK; ctx.lineWidth = 1.2;
  ctx.beginPath(); q.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.stroke();
  ctx.fillStyle = INK; q.forEach(p => ctx.fillRect(p.x - 4, p.y - 4, 8, 8));
  ctx.fillStyle = PAPER; q.forEach(p => ctx.fillRect(p.x - 2.5, p.y - 2.5, 5, 5));
  const mb = { x: (q[2].x + q[3].x) / 2, y: (q[2].y + q[3].y) / 2 };
  mono(`${Math.round(w)} × ${Math.round(h)}`, mb.x, Math.max(q[2].y, q[3].y) + 16, 11, INK, 'center');
  mono(`OBJ-${String(id).padStart(3, '0')}`, q[0].x, q[0].y - 14, 11, INK, 'left');
  ctx.restore();
}
function boxes(t) {
  JOBS.forEach(j => {
    if (!j.box || j.kind === 'click') return;
    if (j.kind === 'drag') {
      if (t < j.t - j.lead || t > j.t + .35) return;
      const u = t <= j.t ? eio((t - (j.t - j.lead)) / j.lead) : 1;
      selQuad(quad(j.el, 0, 0, Math.max(1, j.w * u), Math.max(1, j.h * u)), t > j.t ? clamp((j.t + .35 - t) / .2) : 1, j.idx, j.w * u, j.h * u);
      return;
    }
    if (t < j.t - .18 || t > j.t + .3) return;
    selQuad(quad(j.el, j.x, j.y, j.x + j.w, j.y + j.h), Math.min(clamp((t - (j.t - .18)) / .08), clamp((j.t + .3 - t) / .12)), j.idx, j.w, j.h);
  });
}
function ringPath(el, u, v, r, n = 40) {
  ctx.beginPath(); let okAll = true;
  for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, s = scr(el.wp(u + Math.cos(a) * r, v + Math.sin(a) * r, 3)); if (!s.ok) okAll = false; i ? ctx.lineTo(s.x, s.y) : ctx.moveTo(s.x, s.y); }
  return okAll;
}
function ripples(t) {
  ctx.save(); ctx.strokeStyle = INK;
  for (const c of CUR) for (const k of c.clicks) {
    const age = t - k.t; if (age < 0 || age > .7) continue;
    const u = eo(age / .7);
    if (!ringPath(k.el, k.u, k.v, 5 + u * 44, 24)) continue;
    ctx.globalAlpha = (1 - u) * .6; ctx.lineWidth = 1; ctx.stroke();
  }
  for (const r of RIP) for (let n = 0; n < r.big; n++) {
    const age = t - r.t - n * .1; if (age < 0 || age > 1.4) continue;
    const u = eo(age / 1.4);
    if (r.el.kind === 'sphere') {
      const c = scr(SPH.grp.position); ctx.beginPath(); ctx.arc(c.x, c.y, 30 + u * (r.r + n * 60), 0, 7);
    } else if (!ringPath(r.el, r.u, r.v, 16 + u * (r.r + n * 50), 56)) continue;
    ctx.setLineDash(n % 2 ? [3, 6] : []); ctx.globalAlpha = (1 - u) * .55; ctx.lineWidth = n === 0 ? 1.5 : 1; ctx.stroke();
  }
  ctx.setLineDash([]); ctx.restore();
}
function clickTrace(t) {
  ctx.save(); ctx.fillStyle = INK;
  for (const c of CUR) for (const k of c.clicks) {
    const age = t - k.t; if (age < 0 || age > 2.5 || !k.el) continue;
    if (k.el.grp && !k.el.grp.visible) continue;
    const s = scr(k.el.wp(k.u, k.v, 3)); if (!s.ok) continue;
    ctx.globalAlpha = .55 * clamp((2.5 - age) / .5); ctx.fillRect(s.x - 1.5, s.y - 1.5, 3, 3);
  }
  ctx.restore();
}
const ARROW = new Path2D('M0 0 L0 23 L6 17.5 L10 26.5 L14 25 L10 16 L17.5 16 Z');
function cursorGlyph(k) {
  ctx.fillStyle = ROLE[k].fill; ctx.fill(ARROW);
  ctx.setLineDash(ROLE[k].dash); ctx.lineWidth = 1.4; ctx.lineJoin = 'round';
  ctx.strokeStyle = k === 'dad' ? PAPER : INK; ctx.stroke(ARROW); ctx.setLineDash([]);
}
function drawCursors(t) {
  const sc0 = sphScreen();
  for (const c of CUR) {
    let alpha = cursorAlpha(c, t);
    if (t > S5) {
      const d = Math.hypot(c.x - sc0.x, c.y - sc0.y);
      alpha = t < S5 + .3 ? clamp((t - S5) / .3) : t < BURST ? clamp((d - 40) / 140) : clamp((t - BURST) / .15) * clamp((d - 120) / 200) * clamp((DUR - .4 - t) / .5);
    }
    if (alpha <= 0) continue;
    let sc = .68;
    for (const k of c.clicks) { const a = t - k.t; if (a >= 0 && a < .14) sc *= 1 - .25 * Math.sin(a / .14 * Math.PI); }
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(c.x, c.y); ctx.save(); ctx.scale(sc, sc);
    cursorGlyph(c.role); ctx.restore();
    if (c.tag) {
      ctx.translate(2, 2); ctx.scale(.7, .7);
      ctx.font = '600 12px P'; const nm = ROLE[c.role].name, tw = ctx.measureText(nm).width + 12;
      ctx.beginPath(); ctx.rect(15, 22, tw, 19); ctx.fillStyle = ROLE[c.role].fill; ctx.fill();
      ctx.setLineDash(ROLE[c.role].dash); ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = ROLE[c.role].tagTxt; ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.fillText(nm, 21, 32);
    }
    ctx.restore();
  }
}
const SCN = [[0, '00', 'FAMILY'], [S1, '01', 'GIVE'], [S2, '02', 'KEEP'], [S3, '03', 'TOGETHER'], [S4, '04', 'REMEMBER'], [S5, '05', 'ECHO']];
function sceneAt(t) { let s = SCN[0]; for (const c of SCN) if (t >= c[0]) s = c; return s; }
function frameType(t) {
  const a = clamp((t - .25) / .3); if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = INK;
  // 화면 테두리 눈금
  ctx.globalAlpha = a * .5; ctx.lineWidth = 1; ctx.beginPath();
  for (let x = 0; x < W; x += 20) { const l = x % 200 === 0 ? 12 : x % 100 === 0 ? 8 : 4; ctx.moveTo(x + .5, 0); ctx.lineTo(x + .5, l); ctx.moveTo(x + .5, H); ctx.lineTo(x + .5, H - l); }
  for (let y = 0; y < H; y += 20) { const l = y % 200 === 0 ? 12 : y % 100 === 0 ? 8 : 4; ctx.moveTo(0, y + .5); ctx.lineTo(l, y + .5); ctx.moveTo(W, y + .5); ctx.lineTo(W - l, y + .5); }
  ctx.stroke(); ctx.globalAlpha = a;
  const [, num, en] = sceneAt(t);
  text('FIG.', 44, 52, 40, 600, INK); text(num, 124, 84, 40, 600, INK); mono(en, 182, 86, 14, INK);
  mono('ECHO NOD — FAMILY SOUND ARCHIVE', W - 44, 40, 13, INK, 'right');
  mono(`128 BPM   ${('0' + Math.floor(t)).slice(-2)}:${('0' + Math.floor((t % 1) * 100)).slice(-2)}   FRAME ${String(Math.round(t * 30)).padStart(4, '0')}/1200`, W - 44, 60, 13, INK, 'right');
  const p = CAMINFO.p || V();
  mono(`CAM  X ${p.x.toFixed(0).padStart(5)}  Y ${p.y.toFixed(0).padStart(5)}  Z ${p.z.toFixed(0).padStart(5)}   FOV ${CAMINFO.fov.toFixed(1)}°   ROLL ${CAMINFO.roll.toFixed(1)}°`, W - 44, 80, 13, SUB, 'right');
  let x = 44;
  SCN.slice(1, 5).forEach(([st, n, e]) => {
    const cur = sceneAt(t)[1] === n;
    ctx.fillStyle = INK; if (cur) ctx.fillRect(x, H - 47, 9, 9); else { ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.strokeRect(x + .5, H - 46.5, 8, 8); }
    mono(`${n} ${e}`, x + 16, H - 42, 13, cur ? INK : SUB);
    ctx.font = `400 13px ${MONO}`; x += ctx.measureText(`${n} ${e}`).width + 46;
  });
  let lx = W - 44;
  [...RK].reverse().forEach(k => {
    ctx.font = '600 14px P'; const tw = ctx.measureText(ROLE[k].name).width;
    ctx.font = `400 12px ${MONO}`; const ew = ctx.measureText(ROLE[k].en).width;
    lx -= tw + ew + 8;
    text(ROLE[k].name, lx, H - 42, 14, 600, INK); mono(ROLE[k].en, lx + tw + 6, H - 41, 12, SUB);
    lx -= 24; ctx.save(); ctx.translate(lx, H - 52); ctx.scale(.75, .75); cursorGlyph(k); ctx.restore(); lx -= 22;
  });
  ctx.restore();
}

// =====================================================================
//  강조: 네 가지 행동의 결정적 순간 (건넨다 / 담는다 / 함께 듣는다 / 추억한다)
//   1) 시간이 그 순간 느려졌다 따라잡음 (음악 박자와 결정적 순간은 그대로 일치)
//   2) 주변이 흐려지고 주인공 요소만 남음
//   3) 주인공 요소에 꺾쇠 프레임이 잡힘
// =====================================================================
let HEROES = null;
function heroes() {
  if (HEROES) return HEROES;
  HEROES = [
    { H: (PREV[0].t + T1.sel) / 2, pre: (T1.sel - PREV[0].t) / 2 + .2, post: (T1.sel - PREV[0].t) / 2 + .22, set: new Set(GRID.map((g, i) => PH_L['g' + i])), br: t => t < PREV[1].t ? [PH_L['g' + PREV[0].i], PREV[0].t - .2] : t < T1.sel ? [PH_L.g0, PREV[1].t] : [PH_L.g0, T1.sel] },
    { H: (T1.type0 + T1.type1) / 2, pre: (T1.type1 - T1.type0) / 2 + .3, post: (T1.type1 - T1.type0) / 2 + .05, set: new Set([PH_L.msg, AV.dau]), br: t => [PH_L.msg, T1.type0 - .3] },
    { H: SEND, pre: .5, post: PLANE1 - SEND + .1, a: .72, w: .42, set: new Set([PH_L.btn, PLANE, CARBOX]), br: t => t < SEND + .15 ? [PH_L.btn, SEND - .5] : [PLANE, SEND + .15] },
    { H: REACT + .3, pre: .55, post: .9, set: new Set([CARBOX, CDS.gift, CDS.save, CDS.now]), br: t => [CARBOX.dadBox, REACT - .25] },
    { H: SAVE, pre: .45, post: 1.1, a: .72, w: .42, set: new Set([CDS.save, CDS.gift, CARBOX, SYM]), br: t => t < SAVE + .45 ? [CDS.save, SAVE - .45] : [SYM, SAVE + .45] },
    { H: REC_T, pre: .6, post: 1.0, a: .7, w: .4, set: new Set([REC.new, REC.head, SYM, AV.dau]), br: t => t < REC_T + .05 ? [SYM, REC_T - .6] : [REC.new, REC_T + .05] },
    { H: MIX_T, pre: .6, post: 1.3, a: .72, w: .45, set: new Set([CDS.mix, CDS.now, CARBOX]), br: t => t < MIX_T + .45 ? [CDS.mix, MIX_T - .6] : [CDS.now, MIX_T + .45] },
    { H: PIN_T, pre: .6, post: 1.4, a: .7, w: .42, set: new Set([REC.head, REC.places[0]]), br: t => t < PIN_T + .05 ? [REC.head, PIN_T - .6] : [REC.places[0], PIN_T + .05] },
  ];
  return HEROES;
}
// 실제 시간 → 이야기 시간 (결정적 순간 H에서 속도 1-a, 앞뒤로 조금 빨라져 정확히 따라잡음)
const HERO_T = [];
function tw(t) {
  if (!HERO_T.length) [SEND, SAVE, REC_T, MIX_T, PIN_T].forEach((H, i) => HERO_T.push({ H, a: [.72, .72, .7, .72, .7][i], w: [.42, .42, .4, .45, .42][i] }));
  let o = t; for (const h of HERO_T) { const x = (t - h.H) / h.w; o -= h.a * (t - h.H) * Math.exp(-x * x); } return o;
}
function focusAt(t) {
  if (!PH_L.btn) return null;
  for (const h of heroes()) { const s = eio((t - (h.H - h.pre)) / .3) * eio((h.H + h.post - t) / .4); if (s > 0) return { s, set: h.set, h }; }
  return null;
}
function inFocus(o, set) { for (let p = o; p; p = p.parent) if (set.has(p)) return true; return false; }
function heroFx(t) {
  const fz = focusAt(t); if (!fz) return;
  const [el, snapT] = fz.h.br(t); if (!el || (el.grp && !el.grp.visible)) return;
  const pts = el.kind === 'car' ? [] : [[0, 0], [el.w, 0], [el.w, el.h], [0, el.h]].map(([u, v]) => scr(el.wp(u, v, 2)));
  if (!pts.length || pts.some(p => !p.ok)) return;
  let x0 = Math.min(...pts.map(p => p.x)), x1 = Math.max(...pts.map(p => p.x)), y0 = Math.min(...pts.map(p => p.y)), y1 = Math.max(...pts.map(p => p.y));
  // 대상이 바뀔 때마다 '탁' 하고 잡히도록
  const u = back(clamp((t - snapT) / .28)), pad = lerp(140, 26, u);
  x0 -= pad; x1 += pad; y0 -= pad; y1 += pad;
  const L = Math.min(60, (x1 - x0) * .22, (y1 - y0) * .22);
  ctx.save(); ctx.globalAlpha = fz.s * clamp((t - snapT) / .08); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.lineCap = 'square';
  ctx.beginPath();
  [[x0, y0, 1, 1], [x1, y0, -1, 1], [x1, y1, -1, -1], [x0, y1, 1, -1]].forEach(([x, y, dx, dy]) => { ctx.moveTo(x + dx * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * L); });
  ctx.stroke();
  // 중심 십자
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; ctx.lineWidth = 1.2; ctx.beginPath();
  ctx.moveTo(cx - 10, y0); ctx.lineTo(cx + 10, y0); ctx.moveTo(cx, y0 - 8); ctx.lineTo(cx, y0 + 8);
  ctx.moveTo(cx - 10, y1); ctx.lineTo(cx + 10, y1); ctx.moveTo(cx, y1 - 8); ctx.lineTo(cx, y1 + 8); ctx.stroke();
  ctx.restore();
}

// =====================================================================
//  프레임
// =====================================================================
// 아빠가 노래를 받은 순간: 프사 둘레로 소리 막대가 춤추고, 음표와 하트가 피어오름
function dadJoy(t) {
  joy(CARBOX.dadHead(), 4.6 * CAR_S, t - REACT, true);
  joy(AV.dau.grp.position, AV.dau.R * AV.dau.inner.scale.x, t - REC_T - .3, AV.dau.grp.visible);
}
function joy(pos, R, e, vis) {
  const t = e;
  if (e < 0 || e > 1.6 || !vis) return;
  const c = scr(pos), rt = V(1, 0, 0).applyQuaternion(camera.quaternion);
  const q = scr(pos.clone().add(rt.multiplyScalar(R))); if (!c.ok) return;
  const r = Math.hypot(q.x - c.x, q.y - c.y), env = clamp(e / .08) * clamp((1.6 - e) / .5);
  ctx.save(); ctx.globalAlpha = env; ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineCap = 'round';
  // 둘레 이퀄라이저
  ctx.lineWidth = Math.max(2, r * .05);
  for (let i = 0; i < 36; i++) {
    const a = i / 36 * Math.PI * 2, h = r * (.08 + .32 * Math.abs(Math.sin(t * 9 + i * 1.7)) * Math.exp(-e * 1.2) * (.6 + .4 * Math.sin(i * 2.3 + t * 4)));
    const r0 = r * 1.28; ctx.beginPath(); ctx.moveTo(c.x + Math.cos(a) * r0, c.y + Math.sin(a) * r0); ctx.lineTo(c.x + Math.cos(a) * (r0 + h), c.y + Math.sin(a) * (r0 + h)); ctx.stroke();
  }
  // 음표 셋 + 하트
  const note = (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.beginPath(); ctx.ellipse(0, 0, 7, 5, -.4, 0, 7); ctx.fill(); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(6, -2); ctx.lineTo(6, -26); ctx.quadraticCurveTo(14, -20, 16, -12); ctx.stroke(); ctx.restore(); };
  [[-1.1, .05], [1.0, .18], [-.3, .3]].forEach(([dx, d0], i) => {
    const u = clamp((e - d0) / 1.1); if (u <= 0) return;
    ctx.globalAlpha = env * Math.sin(u * Math.PI);
    note(c.x + dx * r * (1 + u * .4) + Math.sin(u * 6 + i) * 10, c.y - r * (1.1 + u * 1.6), r / 45 * (.8 + .4 * eo(u * 2)));
  });
  const hu = clamp((e - .1) / .9);
  if (hu > 0) { ctx.globalAlpha = env * Math.min(1, (1 - hu) * 3); const s = r / 22 * back(clamp(hu * 3)); ctx.save(); ctx.translate(c.x + r * .9, c.y - r * 1.25 - hu * r * .6); ctx.scale(s, s); ctx.fill(heartPath()); ctx.restore(); }
  ctx.restore();
}
function draw(f) {
  stepTo(f);
  const rt = f / FPS, t = tw(rt);
  setCamera(t); updateWorld(t);
  for (const o of ELS) if (o.draw && o.grp.visible && o.dyn && o.dyn(t)) paint(o, t);
  renderer.render(scene, camera);
  ctx = mainCtx; ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(glc, 0, 0);
  ripples(t); clickTrace(t); boxes(t); dadJoy(t); heroFx(t); frameType(rt); drawCursors(t);
  if (rt < .12) { ctx.fillStyle = `rgba(230,231,227,${1 - rt / .12})`; ctx.fillRect(0, 0, W, H); }
}
async function init() {
  await loadAssets();
  build(); buildAvSeg(); placeAll();
  for (const o of ELS) if (o.draw && o.cx) paint(o, o.dyn ? Math.max(o.ta, 0) : 0);
  // 상태가 바뀌는 텍스처는 시간에 맞춰 다시 그려지도록: 마지막으로 그린 시각을 기억
  defineJobs(); setupCursors(); resetSim();
  draw(0);
  return true;
}
// 동적 텍스처는 dyn 구간이 끝난 뒤 최종 상태로 한 번 더 그림
const _paint = paint;
window.renderFrame = f => draw(f);
window.ready = init();
window.__ = () => ({ CARBOX, AV, CDS, SYM, camera, REC, PHONE, PINS });

let playing = false, startAt = 0, audio = null;
document.getElementById('play').onclick = () => {
  if (!audio) audio = new Audio('music.wav');
  playing = !playing;
  if (playing) { audio.currentTime = 0; audio.play().catch(() => {}); startAt = performance.now(); resetSim(); requestAnimationFrame(loop); }
  else audio.pause();
};
function loop() {
  if (!playing) return;
  const f = Math.min(NF - 1, Math.floor((performance.now() - startAt) / 1000 * FPS));
  draw(f); document.getElementById('tc').textContent = (f / FPS).toFixed(2) + 's';
  if (f < NF - 1) requestAnimationFrame(loop); else playing = false;
}
if (location.search.includes('render')) document.body.classList.add('render');
</script>
</body>
</html>
