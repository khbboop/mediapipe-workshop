
// =====================================================================
//  하나의 세계 배치
//    A 가족(구)  →  B 폰(세워짐)  →  C 보관함(바닥에 누움)  →  D 차 디스플레이(세워짐)  →  E 지도(바닥)  →  F 마무리
// =====================================================================
const A_SPH = V(0, 480, 0);
const AV_A = { dad: V(-450, 730, -160), mom: V(440, 770, 40), dau: V(-480, 240, 170), son: V(450, 220, -230) };
const P = { x: 760, y: 110, w: 400, h: 860 };
const PH_POS = V(1250, 540, -200), PH_ROT = -.5;
const PH2_POS = V(1720, 520, 760), PH2_ROT = .55;
const PHF = frame(PH_POS, PH_ROT, false, P.w, P.h);
const AV_B = { dau: V(700, 560, 330), dad: V(2000, 650, 60), mom: V(1700, 1080, -620), son: V(2050, 220, -150) };
const PANEL = { x: 760, y: 110, w: 1000, h: 860 };
const AR_POS = V(2650, 30, 820), AR_ROT = .12;
const ARF = frame(AR_POS, 0, true, PANEL.w, PANEL.h, AR_ROT);
const DISP = { x: 130, y: 150, w: 1660, h: 780 };
const DP_POS = V(4650, 620, -380), DP_ROT = -.38;
const DPF = frame(DP_POS, DP_ROT, false, DISP.w, DISP.h);
const MP_POS = DPF(DISP.w / 2, DISP.h + 600, 0).setY(24).add(DPF.normal.clone().multiplyScalar(1100)).setY(24);
const MPF = frame(MP_POS, DP_ROT, true, DISP.w, DISP.h);
const F_SPH = V(2500, 2700, 300);

// ---------- 타이밍 (음악 128BPM에 맞춤) ----------
const SPH0 = BEAT * 2, AVT0 = [0, 1, 2, 3].map(i => SPH0 + .12 + i * .1);
// 오프닝: 가족이 구 주위를 돌다 → 딸이 폰 속으로 → 구도 폰 속으로 → 구가 터지며 건네기 화면
const ORB = { r: 500, w: 1.1, tilt: new THREE.Euler(.3, 0, .16) };
const DIVE_DAU = 2.35, DIVE_DD = .62, DIVE_SPH = 2.85, DIVE_SD = .62, POP = S1;
const T1 = { phone: 1.75, head: POP + .06, grid: POP + .12, chips: POP + .38, msg: POP + .44, btn: POP + .5, sel: S1 + 1.45, type0: S1 + 1.95, type1: S1 + 3.2 };
// 곡 고르기: 두 곡을 눌러 미리 들어보고 → '선물'을 체크
const PREV = [{ t: S1 + .7, i: 2 }, { t: S1 + 1.08, i: 0 }];
const playingRow = t => { if (t > T1.sel) return 0; let r = -1; for (const q of PREV) if (t >= q.t) r = q.i; return r; };
const E1 = S1 + 1.35;
const SEND = S1 + 8 * BEAT;
const PLANE0 = SEND + .05, PLANE1 = SEND + 1.5;      // 비행기가 차 앞유리로 쏙
// ---------- 02 받는다 · 차 ----------
const CAR_POS = V(3150, 0, 2050), CAR_FWD = V(-.74, 0, -.67).normalize(), CAR_YAW = Math.atan2(-CAR_FWD.z, CAR_FWD.x), CAR_K = 12, CAR_S = CAR_K * 1.15;
const CARW = (x, y, z) => V(x, y, z).multiplyScalar(CAR_S).applyAxisAngle(V(0, 1, 0), CAR_YAW).add(CAR_POS);
const CAR_IN = SEND + .55;                            // 차가 만들어짐
const DAD_IN0 = S2 + .15, DAD_IN1 = DAD_IN0 + .8;     // 아빠가 운전석으로
const ENTER0 = S2 + .95, ENTER1 = S2 + 1.75;          // 카메라가 차 안으로 (차체가 투명해짐)
const BOARD = 6 * BAR, PLAY0 = BOARD + .95, GIFT_IN = PLAY0 + .35;
const REACT = 7 * BAR, SAVE = 8 * BAR;                // 아빠 반응 / ⊚ 담기
const OUT0 = SAVE + .55, OUT1 = SAVE + 1.25;          // 차 밖으로
const SEATS3 = { dad: [-2, 52, -16], mom: [-2, 52, 16], dau: [-30, 53, -15], son: [-30, 53, 15] };
const CD = { w: 1600, h: 400 };                       // 차량 디스플레이 화면 좌표
const SAVEB_R = { x: 868, y: 150, w: 96, h: 96 };
const GRID = ['seonmul', 'neon', 'homesick', 'lucy', 'day6', 'crush'];
const MSG = '아빠, 출근길에 들어봐요';
const SENDS = [];
const SPIN0 = SAVE + 1.0, SPIN1 = SAVE + 1.85;
const T2 = { panel: S2 + .25, cards: S2 + .85, rows: S2 + .45, tiles: S2 + .55 };
const RECV = [
  { role: 'dau', song: 'seonmul', msg: '“아빠, 출근길에 들어봐요”' },
  { role: 'mom', song: 'leesunhee', msg: '“우리 처음 만났을 때 노래”' },
  { role: 'son', song: 'neon', msg: '“요즘 이것만 들어요”' },
];
const ROWS = [
  { role: 'dau', label: '딸이 건넨 노래', songs: ['seonmul', 'crush', 'homesick', 'lucy', 'day6', 'pepper'] },
  { role: 'mom', label: '엄마가 건넨 노래', songs: ['leesunhee', 'gohyang', 'geudae', 'pepper', 'seonmul', 'lucy'] },
  { role: 'son', label: '아들이 건넨 노래', songs: ['neon', 'day6', 'crush', 'homesick', 'geudae', 'neon'] },
];
const HEART = [4, 5, 6].map(b => S2 + b * BEAT);
// 담는다: 폰 속 '나와 아빠' 기록에 한 줄이 늘어남 (실제 앱 보관함의 주고받은 목록)
const REC_T = 10 * BAR, RF0 = REC_T - 1.15, SYM_UP = SAVE + .3;
const T2R = { head: SPIN1 + .05, rows: SPIN1 + .18 };
// '함께 좋아한' 목록: 둘이 모두 담은 노래
const DUO = [
  { s: 'gohyang', n: 12 }, { s: 'neon', n: 9 }, { s: 'geudae', n: 6 }, { s: 'homesick', n: 4 },
];
const DUO_NEW = { s: 'seonmul', n: 1 };
const DROW = { x: P.x + 24, y0: P.y + 300, h: 64, gap: 74 };
const FLY = .42;
const TILE_T = ROWS.map((row, r) => row.songs.map((s, k) => k === 0 ? HEART[r] + FLY : T2.tiles + ((k - 1) * 3 + r) * .035));
// ---------- 03 함께 듣는다 · 차 ----------
const T_ENTER0 = S3 - 1.1, T_ENTER1 = S3 + .1, FAM0 = S3 + .35;
const SEAT_T = { dad: DAD_IN1, mom: S3 + 2 * BEAT, dau: S3 + 3 * BEAT, son: S3 + 4 * BEAT };
const ALL4 = S3 + 5 * BEAT, FAM1 = S3 + 6.5 * BEAT;
const MIX_T = 14 * BAR, T_EXIT0 = MIX_T + 1.3, T_EXIT1 = MIX_T + 2.0;
const GIFT_T = S3 + 11 * BEAT, KEEP_T = S3 + 13 * BEAT;
const T3 = { disp: S3 + .3, title: S3 + .38, car: S3 + .42, sph: S3 + .62, btn: S3 + .55, rows: S3 + .6 };
const E3 = S3 + 1.2;
const CAR = { x: 200, y: 250, s: 440 };
const SEATS = { dad: [.40, .455], mom: [.595, .455], dau: [.40, .675], son: [.595, .675] };
const SPH3 = { x: 905, y: 500, r: 160 };
const PL = [
  { s: 'seonmul', o: 'dau', d: '3:43' }, { s: 'gohyang', o: 'dad', d: '3:05' }, { s: 'neon', o: 'son', d: '3:12' },
  { s: 'leesunhee', o: 'mom', d: '4:20' }, { s: 'crush', o: 'dau', d: '3:01' }, { s: 'geudae', o: 'dad', d: '4:02' },
  { s: 'homesick', o: 'son', d: '3:30' },
];
const PERM0 = [3, 6, 1, 5, 0, 4, 2];
const PLX = 1190, PLY = 318, PLH = 84;
// 곡선 길: 경유점을 Catmull-Rom으로 이어 촘촘히 샘플
const RWP = [[240, 860], [270, 700], [420, 590], [660, 560], [860, 470], [1060, 360], [1290, 310], [1480, 380], [1590, 520], [1740, 570]];
const ROUTE = []; {
  const P_ = RWP.map(([x, y]) => ({ x, y })), n = P_.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = P_[Math.max(0, i - 1)], p1 = P_[i], p2 = P_[i + 1], p3 = P_[Math.min(n - 1, i + 2)];
    for (let k = 0; k < 40; k++) {
      const u = k / 40, u2 = u * u, u3 = u2 * u;
      const f = (a, b, c, d) => .5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3);
      ROUTE.push({ x: f(p0.x, p1.x, p2.x, p3.x), y: f(p0.y, p1.y, p2.y, p3.y) });
    }
  }
  ROUTE.push(P_[n - 1]);
}
const RL = []; { let L = 0; RL.push(0); for (let i = 1; i < ROUTE.length; i++) { L += Math.hypot(ROUTE[i].x - ROUTE[i - 1].x, ROUTE[i].y - ROUTE[i - 1].y); RL.push(L); } }
function routeAt(s) {
  s = clamp(s); const L = s * RL[RL.length - 1];
  for (let i = 1; i < ROUTE.length; i++) if (L <= RL[i] || i === ROUTE.length - 1) {
    const u = (L - RL[i - 1]) / (RL[i] - RL[i - 1]), a = ROUTE[i - 1], b = ROUTE[i];
    return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), ang: Math.atan2(b.y - a.y, b.x - a.x) };
  }
}
const MAP0 = S4 - 1.75, DRAW0 = MAP0 + .5, DRAW1 = MAP0 + 1.25;
const routeHead = t => eio((t - DRAW0) / (DRAW1 - DRAW0));
const CAR0 = S4 + .3, CAR1 = S4 + 4.6;
// 평면 차 → 3D 차 변신: M0 들어올림 시작, MX 입체가 다 솟음, M1 지도 출발점 착지
const M0 = S4 - 1.4, MX = M0 + .55, M1 = CAR0 - .05;
// 04 추억한다: 가족을 태운 차가 달려 딸의 폰 속으로 → '남긴 자리'에 새 자리
const DRIVE0 = T_EXIT1 + .15, INPH = S4, PIN_T = S4 + 2 * BEAT, SPH_E0 = S5 - 1.3, REC_OFF = SPH_E0 - .1;
const carK = t => { const u = ss((t - DRIVE0) / (INPH - DRIVE0)); return lerp(1, .11, Math.pow(u, .6)) * (1 - ss((t - (INPH - .22)) / .22)); };
const PLACES = [{ p: '아빠의 출근길', s: 'seonmul', w: '오늘' }, { p: '작년 추석 귀성길', s: 'gohyang', w: '9월' }, { p: '수능 끝난 날', s: 'neon', w: '11월' }, { p: '한강 드라이브', s: 'geudae', w: '7월' }, { p: '할머니 댁 가는 길', s: 'homesick', w: '5월' }];
const SC_D = 382 / (178 * 1.15);            // 디스플레이 속 차 크기 ÷ 3D 차 크기
const ss = u => { u = clamp(u); return u * u * u * (u * (u * 6 - 15) + 10); };
// 카메라용 근사 위치 (분석적): 디스플레이 위 차 → 지도 출발점
function carFlyPos(t) {
  const a = CARW(0, 40, 0), b = mapW(ROUTE[0].x, ROUTE[0].y, 0);
  const u = ss((t - MX) / (M1 - MX)); const p = a.lerp(b, u); p.y += Math.sin(u * Math.PI) * 520; return p;
}
const carS = t => { const u = clamp((t - CAR0) / (CAR1 - CAR0)); return u * u * (3 - 2 * u) * .15 + u * .85; };
// 차 방향을 부드럽게 (모서리에서 돌기)
function carPose(t) {
  const s = carS(t), q = routeAt(s), a = routeAt(Math.max(0, s - .02)), b = routeAt(Math.min(1, s + .02));
  return { x: q.x, y: q.y, ang: Math.atan2(b.y - a.y, b.x - a.x) };
}
const PINS = [
  { s: .25, role: 'dad', song: 'gohyang', when: '작년 추석 귀성길' },
  { s: .53, role: 'dau', song: 'seonmul', when: '아빠의 출근길' },
  { s: .80, role: 'son', song: 'neon', when: '수능 끝난 날' },
];
const PIN_H = 190;
PINS.forEach((p, i) => {
  const q = routeAt(p.s); p.x = q.x - DISP.x; p.y = q.y - DISP.y - 46;
  p.drop = MAP0 + 1.15 + i * .1;
  p.hit = 1e9; p.drop = 1e9;   // 지도 장면은 빠짐
});
const COLLAPSE = S5 + 2 * BEAT, LOGO0 = S5 + 3 * BEAT, BURST = S5 + 4 * BEAT;

// 지도 위 점(분석적 좌표: 카메라 키에서도 씀)
const mapW = (u, v, z = 0) => MPF(u - DISP.x, v - DISP.y, z);
function carWorld(t) { const c = carPose(t); return { p: mapW(c.x, c.y, 40), ang: c.ang }; }

// =====================================================================
//  요소 만들기
// =====================================================================
let REC = { rows: [] }, CDS = {}, SYM, SPH, BURSTP, AV = {}, PHONE, PH_L = [], RCARDS = [], ARCH, TILES = [], DISPEL, DSEL = {}, ROWEL = [], GIFT, MAPEL, MAPSCR, CARBOX, PINEL = [], RPL = [], NOTE, PLANE, FLYC = [], LOGO;
let STEMS = [], SHADOWS = {}, LINES = {};
function phoneFrame(x, y, t, recv) {
  const home = !recv && t < POP;
  rr(x, y, P.w, P.h, 54); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke();
  rr(x + P.w / 2 - 60, y + 18, 120, 30, 15); ctx.fillStyle = INK; ctx.fill();
  rr(x + P.w / 2 - 70, y + P.h - 22, 140, 6, 3); ctx.fillStyle = '#BDBDB9'; ctx.fill();
  mono('9:41', x + 40, y + 34, 13, INK, 'left', 500);
  if (!recv) {
    // 실제 앱 홈 상단 (시트 뒤로 어둡게 보임): 로고 · 알림 · 우리 가족 곡 수
    ctx.drawImage(IMG['echonode-logo'], x + 30, y + 74, 118, 118 * 513 / 2454);
    ctx.beginPath(); ctx.arc(x + 352, y + 86, 19, 0, 7); ctx.lineWidth = 1.3; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 345, y + 91); ctx.quadraticCurveTo(x + 345, y + 77, x + 352, y + 77); ctx.quadraticCurveTo(x + 359, y + 77, x + 359, y + 91); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 341, y + 71, 4, 0, 7); ctx.fillStyle = INK; ctx.fill();
    text('우리 가족', x + 200, y + 128, 12, 500, home ? INK : SUB, 'center'); text('202곡', x + 200, y + 150, 22, 500, home ? INK : SUB, 'center');
    if (home) {
      // 홈: 가운데 구가 들어올 자리 + 가족 프사 자리
      ctx.save(); ctx.setLineDash([3, 5]); ctx.lineWidth = 1; ctx.strokeStyle = SUB; ctx.beginPath(); ctx.arc(x + 200, y + 430, 120, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(x + 200, y + 430, 178, 0, 7); ctx.stroke(); ctx.restore();
      RK.forEach((k, i) => { ctx.beginPath(); ctx.arc(x + 110 + i * 60, y + 680, 22, 0, 7); ctx.lineWidth = 1.2; ctx.strokeStyle = SUB; ctx.stroke(); });
      text('가족에게 노래 건네기', x + 200, y + 770, 17, 600, SUB, 'center');
    } else {
      ctx.fillStyle = 'rgba(21,21,21,.10)'; rr(x, y, P.w, P.h, 54); ctx.fill();
      ctx.save(); ctx.setLineDash([3, 5]); ctx.lineWidth = 1; ctx.strokeStyle = SUB; rr(x + 14, y + 160, 372, 672, 26); ctx.stroke(); ctx.restore();
    }
  } else {
    // 실제 앱 보관함 상단: 뒤로 · 검색 · AI
    ctx.beginPath(); ctx.arc(x + 46, y + 86, 18, 0, 7); ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 50, y + 78); ctx.lineTo(x + 42, y + 86); ctx.lineTo(x + 50, y + 94); ctx.stroke();
    rr(x + 74, y + 68, 260, 36, 18); ctx.fillStyle = '#ECEDE9'; ctx.fill();
    ctx.beginPath(); ctx.arc(x + 94, y + 85, 6, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x + 98, y + 89); ctx.lineTo(x + 103, y + 94); ctx.stroke();
    text('노래, 가족, 장소로 찾기', x + 112, y + 87, 13, 500, '#9A9A96');
    rr(x + 342, y + 68, 36, 36, 10); ctx.fillStyle = INK; ctx.fill();
    ctx.save(); ctx.setLineDash([3, 5]); ctx.lineWidth = 1; ctx.strokeStyle = SUB; ctx.strokeRect(x + 24, y + 120, 352, 160); for (let i = 0; i < 5; i++) ctx.strokeRect(x + 24, y + 300 + i * 74, 352, 64); ctx.restore();
    text('더보기 49', x + 200, y + 688, 14, 500, SUB, 'center');
  }
}
function heartPath() { return new Path2D('M0 8 C-14 -2 -12 -14 -5 -14 C-2 -14 0 -12 0 -9 C0 -12 2 -14 5 -14 C12 -14 14 -2 0 8 Z'); }

function build() {
  // ---------------- A: 가족 ----------------
  SPH = makeSphere(); SPH.R = 150; SPH.ta = SPH0;
  // 구가 터질 때 흩어지는 점
  {
    BURSTP = baseEl({ kind: 'burst', w: 2, h: 2, ta: POP - .01, tb: POP + .75, inD: .01, outD: .3, pass: 3, maxS: 1e4, world: false });
    const r4 = mulberry(5), pos = [];
    for (let i = 0; i < 900; i++) { const z = r4() * 2 - 1, a = r4() * 6.283, s2 = Math.sqrt(1 - z * z), m = .35 + Math.pow(r4(), .6) * 1.1; pos.push(s2 * Math.cos(a) * m, z * m, s2 * Math.sin(a) * m); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ color: INK, size: 3.2, sizeAttenuation: false, transparent: true });
    const sh = []; for (let i = 0; i < 70; i++) { const z = r4() * 2 - 1, a = r4() * 6.283, s2 = Math.sqrt(1 - z * z), d = V(s2 * Math.cos(a), z, s2 * Math.sin(a)), m = .5 + r4() * .7; sh.push(d.clone().multiplyScalar(m), d.clone().multiplyScalar(m + .12 + r4() * .15)); }
    const lm = new THREE.LineBasicMaterial({ color: INK, transparent: true });
    BURSTP.inner.add(new THREE.Points(g, pm), new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(sh), lm));
    BURSTP.mats.push(pm, lm); scene.add(BURSTP.grp);
  }
  RK.forEach((k, i) => { AV[k] = token(k); AV[k].ta = AVT0[i]; });
  LINES.conn = RK.map(() => dashLine(2, 3, 9, .9));
  LINES.orb = dashLine(121, 5, 9, .5);
  SHADOWS.sph = shadow(); RK.forEach(k => SHADOWS[k] = shadow());
  RK.forEach(k => STEMS.push({ l: dashLine(), get: t => AV[k].grp.visible && !AV[k].inCar ? AV[k].grp.position : null }));
  STEMS.push({ l: dashLine(), get: t => SPH.grp.visible ? SPH.grp.position.clone().add(V(0, -SPH.inner.scale.x * SPH.R, 0)) : null });

  // ---------------- B: 폰 (건넨다) ----------------
  PHONE = el({ w: P.w, h: P.h, th: 38, r: 54, ox: P.x, oy: P.y, ta: T1.phone, inD: .3,
    draw: t => phoneFrame(P.x, P.y, t, t > (SPIN0 + SPIN1) / 2), dyn: t => Math.abs(t - (SPIN0 + SPIN1) / 2) < .05 || Math.abs(t - POP) < .04 });
  PHONE.place = t => {
    const u = eio((t - SPIN0) / (SPIN1 - SPIN0));
    const p = PH_POS.clone().lerp(PH2_POS, u); p.y += Math.sin(u * Math.PI) * 260;
    PHONE.grp.position.copy(p);
    PHONE.grp.rotation.set(Math.sin(u * Math.PI) * .25, lerp(PH_ROT, PH2_ROT + Math.PI * 2, u), Math.sin(u * Math.PI) * -.12);
  };
  const expl1 = t => ex(t, E1, 1.2) * (1 - ex(t, SPIN0 - .45, .4));
  const layer = (o, base, seed) => { o.place = t => atUI(o, o.cu, o.cv0, o.th + 1 + base * expl1(t) + bob(t, seed, 8) * expl1(t)); o.tb = SPIN0 + .05; o.outD = .15; };
  const child = (rect, base, seed, extra) => {
    const o = el(Object.assign({ parent: PHONE, w: rect.w, h: rect.h, ox: rect.x, oy: rect.y, th: 12, r: 8 }, extra));
    o.cu = rect.x - P.x + rect.w / 2; o.cv0 = rect.y - P.y + rect.h / 2; layer(o, base, seed); PH_L.push(o); return o;
  };
  // 실제 앱 '노래 건네기' 시트와 같은 구성
  //   제목 · 안내문 → 노래 목록(체크) → 한 마디 칩 → 한 마디 입력 → 건네기 버튼
  PH_L.head = child({ x: P.x + 14, y: P.y + 160, w: 372, h: 672 }, 30, 1, { ta: T1.head, th: 6, r: 26,
    draw: () => {
      const x = P.x + 14, y = P.y + 160;
      rr(x, y, 372, 672, 26); ctx.fillStyle = '#FBFBF9'; ctx.fill();
      rr(x + 164, y + 10, 44, 5, 3); ctx.fillStyle = '#C4C5C0'; ctx.fill();
      dot('dad', x + 26, y + 50, 7);
      text('아빠에게 건넬 노래', x + 40, y + 51, 23, 600);
      text('곡을 누르면 미리 들어요. 차에서 아빠가 탈 때 나와요.', x + 18, y + 82, 12.5, 500, SUB);
    } });
  const checkMark = (cx, cy, on) => {
    ctx.beginPath(); ctx.arc(cx, cy, 11, 0, 7);
    if (on) { ctx.fillStyle = INK; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(cx - 5, cy + .5); ctx.lineTo(cx - 1.5, cy + 4); ctx.lineTo(cx + 5.5, cy - 4); ctx.stroke(); }
    else { ctx.lineWidth = 1.3; ctx.strokeStyle = '#A9AAA5'; ctx.stroke(); }
  };
  GRID.forEach((g, i) => {
    const x = P.x + 24, y = P.y + 262 + i * 58;
    const o = child({ x, y, w: 352, h: 54 }, 70 + i * 16, 6 + i, { ta: T1.grid + i * .05, th: 8, r: 8,
      draw: t => {
        rr(x, y, 352, 54, 8); ctx.fillStyle = '#FBFBF9'; ctx.fill();
        cover(g, x + 10, y + 6, 42);
        const on = i === 0 && t > T1.sel, play = playingRow(t) === i;
        if (play) { rr(x, y, 352, 54, 8); ctx.fillStyle = '#ECEDE8'; ctx.fill(); rr(x, y, 352, 54, 8); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); cover(g, x + 10, y + 6, 42); }
        text(SONG[g][0], x + 64, y + 20, 16, 600); text(SONG[g][1], x + 64, y + 39, 12, 500, SUB);
        if (play) {
          // 미리듣기 진행 막대
          const st = t > T1.sel ? T1.sel : PREV.filter(q => q.i === i && q.t <= t).pop().t, fr = clamp((t - st) / 2.5);
          ctx.fillStyle = '#C9CAC5'; ctx.fillRect(x + 64, y + 48, 230, 2.5); ctx.fillStyle = INK; ctx.fillRect(x + 64, y + 48, 230 * fr, 2.5);
        }
        if (play) for (let b = 0; b < 3; b++) { const hh = 4 + 7 * Math.abs(Math.sin(t * 8 + b * 1.9)); ctx.fillStyle = INK; ctx.fillRect(x + 64 + ctx.measureText(SONG[g][0]).width + 10 + b * 5, y + 26 - hh, 3, hh); }
        checkMark(x + 330, y + 27, on);
      }, dyn: t => (i === 0 || i === 2) && t > PREV[0].t - .04 && t < SPIN0 });
    { const pl = o.place; o.place = t => {
      pl(t);
      // 누른 곡은 살짝 떠오르고, 다음 곡을 누르면 내려앉음 / 고른 곡은 높이 떠오름
      const q = PREV.find(q => q.i === i), nx = q && PREV[PREV.indexOf(q) + 1];
      if (q && i !== 0) o.grp.position.z += 60 * ss((t - q.t) / .2) * (nx ? 1 - ss((t - nx.t) / .25) : 1);
      if (i === 0) o.grp.position.z += 60 * ss((t - PREV[1].t) / .2) + 90 * ss((t - T1.sel) / .35);
    }; }
    PH_L['g' + i] = o;
  });
  PH_L.sel = PH_L.g0;
  const MSGS = [['운전할 때 들어봐', 118], ['이거 듣고 생각났어', 132], ['같이 듣고 싶어서', 122]];
  PH_L.rec = child({ x: P.x + 24, y: P.y + 624, w: 352, h: 40 }, 150, 2, { ta: T1.chips, th: 6, clear: true, edge: false,
    draw: () => { let cx = P.x + 26; MSGS.forEach(([m, w]) => { const ww = Math.min(w, P.x + 376 - cx); if (ww < 20) return; rr(cx, P.y + 628, ww, 32, 16); ctx.fillStyle = '#FBFBF9'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.stroke(); ctx.save(); ctx.beginPath(); ctx.rect(cx, P.y + 628, ww, 32); ctx.clip(); text(m, cx + w / 2, P.y + 645, 13, 500, INK, 'center'); ctx.restore(); cx += w + 8; }); } });
  PH_L.msg = child({ x: P.x + 24, y: P.y + 676, w: 352, h: 56 }, 240, 14, { ta: T1.msg, th: 12, r: 14,
    draw: t => {
      rr(P.x + 24, P.y + 676, 352, 56, 14); ctx.fillStyle = '#E9EAE6'; ctx.fill();
      const c = caretXY(t), n = t < T1.type0 ? 0 : c.n;
      if (!n) text('한 마디 남기기 (안 써도 돼요)', P.x + 42, P.y + 704, 15, 500, '#9A9A96');
      // 한 글자씩 톡 튀어나오며 써짐
      ctx.font = '500 18px P'; let xx = P.x + 42;
      for (let j = 0; j < n; j++) {
        const ch = MSG[j], w = ctx.measureText(ch).width, age = t - charT(j);
        const s = 1 + .45 * Math.sin(Math.PI * clamp(age / .22)), yo = -6 * Math.sin(Math.PI * clamp(age / .22));
        ctx.save(); ctx.translate(xx + w / 2, P.y + 705 + yo); ctx.scale(s, s); text(ch, 0, 0, 18, 500, INK, 'center'); ctx.restore();
        xx += w;
      }
      if (t < T1.type1 + .6 && (t < T1.type0 || Math.floor(t * 5) % 2 === 0)) { ctx.fillStyle = INK; ctx.fillRect((n ? xx : P.x + 42) + 2, P.y + 691, 2.5, 27); }
    }, dyn: t => t > T1.type0 - .1 && t < T1.type1 + .8 });
  PH_L.btn = child({ x: P.x + 24, y: P.y + 748, w: 352, h: 58 }, 340, 7, { ta: T1.btn, th: 24, r: 29, side: '#5A5A58',
    draw: t => { rr(P.x + 24, P.y + 748, 352, 58, 29); ctx.fillStyle = t > T1.sel ? INK : '#C9CAC5'; ctx.fill(); text(t > SEND ? '건넸어요' : '건네기', P.x + 200, P.y + 778, 19, 600, '#fff', 'center'); },
    dyn: t => Math.abs(t - SEND) < .04 || Math.abs(t - T1.sel) < .04 });
  const btnPlace = PH_L.btn.place;
  PH_L.btn.place = t => { btnPlace(t); if (t > SEND && t < SEND + .3) PH_L.btn.grp.position.z -= Math.sin((t - SEND) / .3 * Math.PI) * 26; };
  STEMS.push({ l: dashLine(), get: t => PHONE.grp.visible ? PHONE.wp(30, P.h, -20) : null });
  STEMS.push({ l: dashLine(), get: t => PHONE.grp.visible ? PHONE.wp(P.w - 30, P.h, -20) : null });
  SHADOWS.phone = shadow();

  // 종이비행기 (진짜 3D)
  {
    const g = new THREE.BufferGeometry();
    const N = [0, 0, 70], T = [0, 0, -46], Lw = [52, 10, -54], Rw = [-52, 10, -54], K = [0, -22, -46];
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([...N, ...T, ...Lw, ...N, ...Rw, ...T, ...N, ...K, ...T]), 3));
    g.computeVertexNormals();
    const m = new THREE.MeshLambertMaterial({ color: '#F4F5F1', side: THREE.DoubleSide });
    PLANE = baseEl({ kind: 'plane', w: 1, h: 1, ta: PLANE0 - .05, tb: PLANE1 + .05, pass: 3, inD: .08, outD: .05 });
    PLANE.inner.add(new THREE.Mesh(g, m), new THREE.LineSegments(new THREE.EdgesGeometry(g, 1), new THREE.LineBasicMaterial({ color: INK })));
    PLANE.mats.push(m); PLANE.w = PLANE.h = 220;
    PLANE.wp = (u, v, z = 0) => { const c = PLANE.grp.getWorldPosition(V()), rt = V(1, 0, 0).applyQuaternion(camera.quaternion), up = V(0, 1, 0).applyQuaternion(camera.quaternion); return c.add(rt.multiplyScalar(u - 110)).add(up.multiplyScalar(110 - v)); };
    scene.add(PLANE.grp);
    LINES.plane = dashLine(80, 6, 7, 1);
  }
  NOTE = el({ w: 340, h: 100, th: 16, r: 10, ox: 0, oy: 0, ta: 1e9, tb: 1e9 + 1, pass: 3,
    draw: () => { card(0, 0, 340, 100, 10, PAPER, false); cover('seonmul', 14, 14, 72); text('딸이 노래를 건넸어요', 102, 38, 19, 600); text('선물 · 멜로망스', 102, 68, 16, 500, SUB); } });
  // 가족끼리 주고받는 곡
  SENDS.forEach((s, i) => {
    const o = el({ w: 70, h: 70, th: 8, r: 2, ta: s.t, tb: s.t + .72, inD: .15, outD: .1, pass: 3, draw: () => cover(s.song, 0, 0, 70) });
    o.send = s; FLYC.push(o); s.line = dashLine(40, 3, 9, .85); s.el = o;
  });

  // ---------------- C: 담는다 — 폰 속 '나와 아빠' 기록 ----------------
  const expl2 = t => ex(t, SPIN1 + .1, .8);
  const rch = (rect, base, seed, extra, dv) => {
    const o = el(Object.assign({ parent: PHONE, w: rect.w, h: rect.h, ox: rect.x, oy: rect.y, th: 10, r: 10 }, extra));
    o.cu = rect.x - P.x + rect.w / 2; o.cv0 = rect.y - P.y + rect.h / 2;
    o.place = t => atUI(o, o.cu, o.cv0 + (dv ? dv(t) : 0), o.th + 1 + base * expl2(t) + bob(t, seed, 7) * expl2(t));
    return o;
  };
  REC.head = rch({ x: P.x + 24, y: P.y + 120, w: 352, h: 160 }, 40, 1, { ta: T2R.head, tb: DRIVE0 + .25, outD: .25, th: 8, clear: true, edge: false,
    draw: t => {
      const x = P.x + 24, y = P.y + 120;
      // 가족 고르기: 아빠가 골라져 있음
      ctx.save(); ctx.globalAlpha = .35; avatar('son', x + 132, y + 36, 17, 2); avatar('mom', x + 92, y + 36, 17, 2); ctx.restore();
      avatar('dad', x + 36, y + 36, 26, 3);
      ctx.beginPath(); ctx.arc(x + 36, y + 36, 35, 0, 7); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke();
      text('나와 아빠', x + 168, y + 42, 19, 600);
      rr(x + 308, y + 16, 40, 40, 12); ctx.lineWidth = 1.2; ctx.strokeStyle = INK; ctx.stroke(); ctx.strokeRect(x + 318, y + 27, 20, 18); ctx.beginPath(); ctx.moveTo(x + 318, y + 33); ctx.lineTo(x + 338, y + 33); ctx.stroke();
      // 함께 좋아한 · 주고받은 · 남긴 자리
      const n = t > REC_T ? 9 : 8, pinOn = t > PIN_T, pop = t > REC_T ? 1 + .4 * Math.sin(Math.PI * clamp((t - REC_T) / .5)) : 1;
      [['like', String(n)], ['pass', '54'], ['pin', pinOn ? '6' : '5']].forEach(([k, v], i) => {
        const px = x + i * 118, py = y + 96, on = pinOn ? k === 'pin' : k === 'like';
        rr(px, py, 110, 48, 24); ctx.fillStyle = on ? INK : '#FBFBF9'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = on ? INK : '#C9CAC5'; ctx.stroke();
        const c = on ? '#fff' : SUB, cx = px + 38, cy = py + 24; ctx.strokeStyle = c; ctx.lineWidth = 1.6;
        if (k === 'like') { ctx.beginPath(); ctx.arc(cx - 4, cy, 7, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(cx + 4, cy, 7, 0, 7); ctx.stroke(); }
        if (k === 'pass') { ctx.beginPath(); ctx.arc(cx, cy, 8, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, 8, Math.PI * .1, Math.PI * .9); ctx.stroke(); }
        if (k === 'pin') { ctx.beginPath(); ctx.arc(cx, cy - 2, 6, Math.PI * .8, Math.PI * 2.2); ctx.lineTo(cx, cy + 9); ctx.closePath(); ctx.stroke(); }
        ctx.save(); ctx.translate(px + 66, py + 25); if (on) ctx.scale(pop, pop); text(v, 0, 0, 16, 600, c, 'left'); ctx.restore();
      });
    }, dyn: t => Math.abs(t - REC_T) < .04 || (t > REC_T && t < REC_T + .6) || (t > PIN_T - .04 && t < PIN_T + .6) });
  // 실제 앱 '함께 좋아한' 줄: 커버 · 제목 · 가수 · 함께 n번
  const duoRow = (d, x, y, hl) => {
    const w = 352;
    rr(x, y, w, DROW.h, 10); ctx.fillStyle = hl ? '#FFFFFF' : '#FBFBF9'; ctx.fill(); ctx.lineWidth = hl ? 2.4 : 1; ctx.strokeStyle = hl ? INK : '#D4D5D0'; ctx.stroke();
    cover(d.s, x + 8, y + 8, 48, 8, null, false);
    text(SONG[d.s][0], x + 68, y + 28, 16, 600); text(SONG[d.s][1], x + 68, y + 48, 12, 500, SUB);
    if (hl) { dot('dau', x + 250, y + 33, 6); dot('dad', x + 262, y + 33, 6); }
    text(`함께 ${d.n}번`, x + w - 14, y + 37, 13, hl ? 700 : 500, hl ? INK : SUB, 'right');
  };
  // 새 기록이 들어오면 기존 줄이 한 칸씩 내려감
  const shift = t => DROW.gap * ss((t - REC_T + .38) / .32);
  DUO.forEach((d, k) => {
    const y = DROW.y0 + k * DROW.gap;
    const o = rch({ x: DROW.x, y, w: 352, h: DROW.h }, 70 + k * 22, 3 + k, { ta: T2R.rows + k * .06, tb: DRIVE0 + .12 + k * .03, outD: .2, th: 10, draw: () => duoRow(d, DROW.x, y, false) }, shift);
    REC.rows.push(o);
  });
  REC.new = rch({ x: DROW.x, y: DROW.y0, w: 352, h: DROW.h }, 150, 9, { ta: REC_T - .01, tb: DRIVE0 + .1, outD: .2, inD: .22, th: 14,
    draw: t => duoRow(DUO_NEW, DROW.x, DROW.y0, true) });
  { const pl = REC.new.place; REC.new.place = t => { pl(t); REC.new.grp.position.z += 140 * (1 - eio((t - REC_T) / .8)); }; }
  // '남긴 자리': 노래가 남은 길 (맨 위가 오늘 아빠의 출근길)
  const placeRow = (d, x, y, hl) => {
    const w = 352;
    rr(x, y, w, DROW.h, 10); ctx.fillStyle = hl ? '#FFFFFF' : '#FBFBF9'; ctx.fill(); ctx.lineWidth = hl ? 2.4 : 1; ctx.strokeStyle = hl ? INK : '#D4D5D0'; ctx.stroke();
    rr(x + 8, y + 8, 48, 48, 8); ctx.fillStyle = '#ECECE8'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#C9CAC5'; ctx.stroke();
    ctx.fillStyle = '#B5B6B1'; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) ctx.fillRect(x + 14 + a * 11, y + 14 + b * 11, 1.6, 1.6);
    ctx.beginPath(); ctx.moveTo(x + 11, y + 50); ctx.bezierCurveTo(x + 24, y + 22, x + 38, y + 54, x + 53, y + 16); ctx.lineWidth = 2.4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.beginPath(); ctx.arc(x + 36, y + 25, 5.5, Math.PI * .8, Math.PI * 2.2); ctx.lineTo(x + 36, y + 36); ctx.closePath(); ctx.fillStyle = INK; ctx.fill();
    text(d.p, x + 68, y + 28, 16, 600); text(`${SONG[d.s][0]} · ${SONG[d.s][1]}`, x + 68, y + 48, 12, 500, SUB);
    if (hl) { dot('dau', x + 250, y + 33, 6); dot('dad', x + 262, y + 33, 6); }
    text(d.w, x + w - 14, y + 37, 13, hl ? 700 : 500, hl ? INK : SUB, 'right');
  };
  REC.places = PLACES.map((d, k) => {
    const y = DROW.y0 + k * DROW.gap;
    const o = rch({ x: DROW.x, y, w: 352, h: DROW.h }, 70 + k * 22, 3 + k, { ta: 1e9, tb: REC_OFF + (4 - k) * .05, outD: .25, inD: .22, th: k ? 10 : 14, draw: () => placeRow(d, DROW.x, y, k === 0) });
    if (!k) { const pl = o.place; o.place = t => { pl(t); o.grp.position.z += 140 * Math.exp(-Math.max(0, t - PIN_T) * 3.2); }; }
    return o;
  });
  // '남긴 자리' 지도 화면: 차가 폰 속으로 들어오면 작은 차 표시가 되어 길을 달리고, 그 자리에 핀이 꽂힘
  {
    const R = { x: P.x + 16, y: P.y + 64, w: 368, h: 772 };
    const MR = [[60, 760], [118, 590], [200, 430], [288, 330], [246, 214], [330, 118]];
    const mr = s => { const n = MR.length - 1, f = clamp(s) * n, i = Math.min(n - 1, Math.floor(f)), u = f - i;
      const a = MR[Math.max(0, i - 1)], b = MR[i], c = MR[i + 1], d = MR[Math.min(n, i + 2)];
      const cr = (a, b, c, d) => .5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
      return [P.x + cr(a[0], b[0], c[0], d[0]), P.y + cr(a[1], b[1], c[1], d[1])]; };
    const carS2 = t => .4 + .2 * eio(clamp((t - INPH - .1) / (PIN_T - INPH - .1))) + .17 * eo(clamp((t - PIN_T - .2) / 2.4));
    const S_PIN = .6, PP = mr(S_PIN);
    const OLD = [{ s: .14, song: 'gohyang' }, { s: .86, song: 'neon' }, { x: P.x + 90, y: P.y + 300, song: 'geudae' }, { x: P.x + 320, y: P.y + 640, song: 'homesick' }];
    const CW = 236, CH = 84, CX = Math.min(R.x + R.w - CW - 14, PP[0] - 40), CY = PP[1] + 30;
    const pin = (x, y, song, big, sc = 1) => {
      ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
      const r = big ? 22 : 15;
      ctx.beginPath(); ctx.arc(0, -r - 12, r, Math.PI * .78, Math.PI * 2.22); ctx.lineTo(0, 0); ctx.closePath();
      ctx.fillStyle = big ? INK : PAPER; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.stroke();
      cover(song, -r * .7, -r - 12 - r * .7, r * 1.4, r * .35, null, false);
      ctx.restore();
    };
    MAPSCR = rch(R, 60, 11, { ta: DRIVE0 + .32, tb: REC_OFF + .25, inD: .3, outD: .3, th: 8, r: 34,
      draw: t => {
        const { x, y, w, h } = R;
        rr(x, y, w, h, 34); ctx.fillStyle = PAPER; ctx.fill();
        text('남긴 자리', x + 24, y + 44, 24, 700); mono('나와 아빠', x + 26, y + 70, 12, SUB);
        const n = t > PIN_T ? 6 : 5; text(`${n}곳`, x + w - 24, y + 44, 18, 700, INK, 'right');
        ctx.save(); rr(x + 10, y + 92, w - 20, h - 104, 22); ctx.clip();
        ctx.fillStyle = '#EFEFEC'; ctx.fillRect(x, y + 92, w, h);
        ctx.fillStyle = '#B9BAB5'; for (let gx = x + 18; gx < x + w; gx += 20) for (let gy = y + 104; gy < y + h; gy += 20) ctx.fillRect(gx - 1, gy - 1, 2, 2);
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 9;
        [[0, 520, 400, 610], [40, 230, 400, 280], [150, 860, 230, 80]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(P.x + a, P.y + b); ctx.bezierCurveTo(P.x + (a + c) / 2, P.y + b - 90, P.x + (a + c) / 2, P.y + d + 90, P.x + c, P.y + d); ctx.stroke(); });
        // 길
        ctx.beginPath(); for (let i = 0; i <= 120; i++) { const q = mr(i / 120); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); }
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = '#9C9D98'; ctx.lineWidth = 5; ctx.stroke();
        const cs = carS2(t);
        if (t > INPH) { ctx.beginPath(); for (let i = 0; i <= 60; i++) { const q = mr(.4 + (cs - .4) * i / 60); i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1]); } ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); }
        OLD.forEach(o => { const q = o.s !== undefined ? mr(o.s) : [o.x, o.y]; pin(q[0], q[1], o.song, false); });
        // 새 핀: 아빠의 출근길
        if (t > PIN_T - .05) {
          const e = t - PIN_T, drop = 1 - eio(e / .5), b = 0;
          pin(PP[0], PP[1] - drop * 160 - b, 'seonmul', true, eio(e / .45));
          const ca = eio((e - .3) / .45);
          if (ca > 0) { ctx.save(); ctx.globalAlpha = ca; ctx.translate(0, (1 - ca) * 14);
            card(CX, CY, CW, CH, 14, '#FFFFFF', false); ctx.lineWidth = 2; ctx.strokeStyle = INK; rr(CX, CY, CW, CH, 14); ctx.stroke();
            cover('seonmul', CX + 12, CY + 12, 60, 8, null, false);
            text('아빠의 출근길', CX + 84, CY + 30, 16, 700); text('선물 · 멜로망스', CX + 84, CY + 52, 12, 500, SUB);
            dot('dau', CX + 90, CY + 69, 5); dot('dad', CX + 101, CY + 69, 5); text('오늘', CX + CW - 14, CY + 70, 11, 600, SUB, 'right');
            ctx.restore(); }
        }
        // 폰 속으로 들어온 차 → 작은 차 표시
        if (t > INPH) {
          const q = mr(cs), q2 = mr(cs + .01), ang = Math.atan2(q2[1] - q[1], q2[0] - q[0]) + Math.PI / 2, sc = back(clamp((t - INPH) / .3));
          ctx.save(); ctx.translate(q[0], q[1]); ctx.rotate(ang); ctx.scale(sc, sc);
          ctx.beginPath(); ctx.arc(0, 0, 30, 0, 7); ctx.fillStyle = 'rgba(20,20,20,.08)'; ctx.fill();
          rr(-11, -19, 22, 38, 8); ctx.fillStyle = INK; ctx.fill(); rr(-8, -12, 16, 8, 3); ctx.fillStyle = '#A9AAA5'; ctx.fill(); rr(-8, 6, 16, 6, 3); ctx.fill();
          ctx.restore();
        }
        ctx.restore();
        rr(x, y, w, h, 34); ctx.lineWidth = 1.2; ctx.strokeStyle = '#D4D5D0'; ctx.stroke();
      }, dyn: t => t > DRIVE0 + .3 && t < PIN_T + 2.6 });
    MAPSCR.pinU = PP[0] - R.x; MAPSCR.pinV = PP[1] - 40 - R.y;
    MAPSCR.pinBox = { grp: MAPSCR.grp, w: CW + 70, h: CH + 110, wp: (u, v, z) => MAPSCR.wp(CX - R.x - 10 + u, PP[1] - 80 - R.y + v, z) };
  }
  // 아빠에게서 폰 기록으로 날아드는 앨범 커버
  if (0) REC.fly = el({ w: 96, h: 96, th: 10, r: 4, ta: RF0, tb: REC_T + .02, inD: .08, outD: .04, pass: 3, draw: () => cover(DUO_NEW.s, 0, 0, 96) });

  // ---------------- D: 차 (받는다 · 함께 듣는다) ----------------
  //  큰 3D 차가 서 있고, 카메라가 들어가면 차체가 투명해지며 안쪽(대시보드·핸들·디스플레이)이 보임
  //  나중에 작아지며 지도 위로 날아가 달림
  {
    CARBOX = baseEl({ kind: 'car', w: 170, h: 84, ta: CAR_IN, tb: INPH + .05, outD: .05, inD: .5, pass: 2, maxS: 99 });
    const car = buildCar3D(CARBOX); car.scale.setScalar(1.15); CARBOX.root = car;
    CARBOX.shell = CARBOX.mats.slice();
    CARBOX.inner.add(car); scene.add(CARBOX.grp);
    // 실내 (모델 좌표: x 앞, y 위, z 옆 / 운전석 z -)
    const im = c => { const m = new THREE.MeshLambertMaterial(Object.assign({ color: c, transparent: true }, PO)); CARBOX.mats.push(m); return m; };
    const iem = new THREE.LineBasicMaterial({ color: INK, transparent: true }); CARBOX.mats.push(iem);
    CARBOX.intMats = [iem];
    const part = (g, c, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = im(c); CARBOX.intMats.push(m); const me = new THREE.Mesh(g, m); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); me.add(new THREE.LineSegments(new THREE.EdgesGeometry(g, 30), iem)); car.add(me); return me; };
    part(new THREE.BoxGeometry(118, 1.2, 64), '#E4E5E0', -22, 38.8, 0);                 // 실내 바닥
    part(new THREE.BoxGeometry(17, 7, 66), '#D9DAD5', 25.5, 42, 0);                    // 대시보드
    part(new THREE.BoxGeometry(6, 3, 66), '#CDCEC9', 18, 45.6, 0);
    const wheel = new THREE.TorusGeometry(6.2, .85, 10, 40); part(wheel, '#3A3A38', 12.5, 48.5, -16, 0, Math.PI / 2 - .5, 0).rotation.order = 'YXZ';
    part(new THREE.CylinderGeometry(1.6, 1.6, 1.4, 20), '#3A3A38', 12.6, 48.5, -16, 0, 0, Math.PI / 2 + .5);
    part(new THREE.CylinderGeometry(.7, .9, 9, 10), '#3A3A38', 16.5, 45, -16, 0, 0, Math.PI / 2 + .45);
    [[-7, -16], [-7, 16], [-36, -15], [-36, 15]].forEach(([x, z]) => {
      part(new THREE.BoxGeometry(11, 2.4, 12), '#D4D5D0', x + 4, 41, z);                 // 방석
      part(new THREE.BoxGeometry(2.4, 7, 12), '#CACBC6', x - 2, 45, z, 0, 0, .14);        // 등받이 (낮게)
    });
    // 탑승자: 프사가 아니라 실제 사람 (좌석에 앉아 박자에 맞춰 고개를 끄덕임)
    {
      const SKIN = '#ECE9E2', HAIR = '#2B2B29';
      const CLOTH = { dad: '#3F403D', mom: '#A9AAA5', dau: '#D9D9D4', son: '#6F706B' };
      const HIP = { dad: [-5.5, 42.4, -16], mom: [-5.5, 42.4, 16], dau: [-34.5, 42.4, -15], son: [-34.5, 42.4, 15] };
      const IN_T = { dad: DAD_IN1 - .2, mom: SEAT_T.mom - .15, dau: SEAT_T.dau - .15, son: SEAT_T.son - .15 };
      CARBOX.ppl = {};
      RK.forEach(k => {
        const g = new THREE.Group(), mats = [], hullM = new THREE.MeshBasicMaterial({ color: INK, side: THREE.BackSide, transparent: true });
        mats.push(hullM); CARBOX.mats.push(hullM);
        const mat = c => { const m = new THREE.MeshLambertMaterial(Object.assign({ color: c, transparent: true }, PO)); mats.push(m); CARBOX.mats.push(m); return m; };
        const mesh = (geo, m, parent, hs = 1.12) => { const me = new THREE.Mesh(geo, m); const h = new THREE.Mesh(geo, hullM); h.scale.setScalar(hs); me.add(h); parent.add(me); return me; };
        const limb = (a, b, r, m, parent) => { const A = V(...a), B = V(...b), d = B.clone().sub(A), me = mesh(new THREE.CylinderGeometry(r, r, d.length(), 10), m, parent, 1.14); me.position.copy(A.clone().add(B).multiplyScalar(.5)); me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return me; };
        const cl = mat(CLOTH[k]), sk = mat(SKIN), hr = mat(HAIR), pants = mat('#4A4B48');
        const torso = mesh(new THREE.CylinderGeometry(3.3, 4.0, 10, 14), cl, g); torso.position.set(-.6, 5.2, 0); torso.rotation.z = .1;
        const head = new THREE.Group(); head.position.set(-1.0, 11, 0); g.add(head);
        limb([0, 0, 0], [0, 1.6, 0], 1.3, sk, head);
        const hd = mesh(new THREE.SphereGeometry(3.2, 16, 12), sk, head); hd.position.set(0, 4.4, 0); hd.scale.set(1, 1.12, .95);
        const cap = mesh(new THREE.SphereGeometry(3.45, 16, 10, 0, Math.PI * 2, 0, Math.PI * .55), hr, head, 1.06); cap.position.set(-.35, 4.9, 0); cap.rotation.z = .35;
        if (k === 'mom') { const b = mesh(new THREE.BoxGeometry(2.2, 6.5, 6.4), hr, head, 1.08); b.position.set(-2.6, 2.6, 0); }
        if (k === 'dau') { const pt = mesh(new THREE.SphereGeometry(1.7, 10, 8), hr, head); pt.position.set(-3.6, 4.2, 0); const pt2 = mesh(new THREE.SphereGeometry(1.3, 10, 8), hr, head); pt2.position.set(-4.6, 2.6, 0); }
        [-1, 1].forEach(sd => { const ey = new THREE.Mesh(new THREE.SphereGeometry(.38, 8, 6), hullM); ey.position.set(3.05, 4.9, sd * 1.15); head.add(ey); });
        if (k === 'dad') [-1, 1].forEach(sd => { const ring = new THREE.Mesh(new THREE.TorusGeometry(.95, .17, 6, 18), hullM); ring.position.set(3.25, 4.9, sd * 1.2); ring.rotation.y = Math.PI / 2; head.add(ring); });
        { const sm = new THREE.Mesh(new THREE.TorusGeometry(.8, .14, 6, 14, Math.PI), hullM); sm.position.set(3.1, 3.4, 0); sm.rotation.set(0, Math.PI / 2, Math.PI); head.add(sm); }
        [-1, 1].forEach(sd => {
          limb([.4, 1, sd * 2.1], [8.5, 1.2, sd * 2.1], 1.8, pants, g);                 // 허벅지
          limb([8.5, 1.2, sd * 2.1], [10.5, -3.6, sd * 2.2], 1.5, pants, g);           // 정강이
          const hand = k === 'dad' ? [18, 6.2, sd * 4.6] : [7.2, 2.8, sd * 2.6];       // 아빠는 핸들, 나머지는 무릎 위
          const elbow = k === 'dad' ? [8, 5.2, sd * 5.4] : [1.6, 3.6, sd * 4.6];
          limb([-1.2, 8.6, sd * 3.8], elbow, 1.15, cl, g); limb(elbow, hand, 1.0, sk, g);
        });
        g.position.set(...HIP[k]); g.scale.setScalar(.86); car.add(g);
        CARBOX.ppl[k] = { g, head, mats, tin: IN_T[k] };
      });
      // 박자에 맞춘 끄덕임: 아빠는 노래가 나오면, 가족은 다 타고 나서 / 아빠 반응 때 크게
      CARBOX.people = t => {
        RK.forEach((k, i) => {
          const P = CARBOX.ppl[k], a = clamp((t - P.tin) / .3);
          P.mats.forEach(m => { m.fk = a; m.depthWrite = a > .95; });
          P.g.visible = a > .01;
          const on = k === 'dad' ? clamp((t - PLAY0) / .5) : clamp((t - ALL4) / .5);
          const ph = ((t - PLAY0) / BEAT + i * .13) % 1, nod = .5 - .5 * Math.cos(ph * Math.PI * 2);
          let rz = -.16 * nod * on * (k === 'dad' || t > MIX_T ? 1 : .6), y = 0;
          if (k === 'dad' && t > REACT && t < REACT + 1.6) { const e = t - REACT, w = Math.pow(Math.sin(e / 1.6 * Math.PI * 3), 2) * Math.sin(e / 1.6 * Math.PI); rz -= .32 * w; y += 1.2 * w; }
          P.head.rotation.z = rz; P.g.position.y = 42.4 + y * .86;
        });
      };
      // 아빠 머리 둘레 (꺾쇠 · 음표용)
      CARBOX.dadBox = { kind: 'person', grp: { visible: true }, w: 2, h: 2, wp: (u, v) => CARBOX.root.localToWorld(V(-5.5, lerp(66, 46, v / 2), -16 + (u / 2 - .5) * 13)) };
      CARBOX.dadHead = () => CARBOX.ppl.dad.head.localToWorld(V(0, 4.4, 0));
      CARBOX.dadBox.wp = (u, v) => CARBOX.root.localToWorld(V(-5.5, lerp(61, 46, v / 2), -16 + (u / 2 - .5) * 12));
    }
    const Qz = a => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), a);
    const PQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, CAR_YAW, 0, 'YXZ'));
    // 실내가 보이는 정도 (0 = 밖, 1 = 안)
    CARBOX.inside = t => Math.max(ss((t - ENTER0) / (ENTER1 - ENTER0)) * (1 - ss((t - OUT0) / (OUT1 - OUT0))), ss((t - T_ENTER0) / (T_ENTER1 - T_ENTER0)) * (1 - ss((t - T_EXIT0) / (T_EXIT1 - T_EXIT0))));
    CARBOX.place = t => {
      const ls = CARBOX.inner.scale.x, u = ss((t - DRIVE0) / (INPH - DRIVE0));
      const p = CAR_POS.clone().lerp(PHONE.wp(200, 430, 0), Math.pow(u, 1.5)); p.y += Math.sin(u * Math.PI) * 260;
      CARBOX.grp.position.copy(p); CARBOX.grp.quaternion.copy(PQ);
      CARBOX.grp.rotateX(-Math.sin(u * Math.PI) * .12);
      const sc = CAR_K * carK(t) * ls; CARBOX.inner.scale.setScalar(Math.max(sc, 1e-4));
      CARBOX.wheels.forEach(w => w.rotation.z = -Math.max(0, t - DRIVE0) * 16);
      CARBOX.body.position.y = t > DRIVE0 ? Math.sin(t * 23) * .6 : 0;
      CARBOX.shadowMesh.visible = false;
      // 투명해지는 정도는 시간 대신 카메라가 차에 얼마나 가까운지로 (카메라 이즈와 항상 맞음)
      CARBOX.grp.updateMatrixWorld(true);
      const cq = CARBOX.root.worldToLocal(camera.position.clone());
      const dd = Math.hypot(Math.max(Math.abs(cq.x) - 89, 0), Math.max(cq.y - 64, 0, -cq.y), Math.max(Math.abs(cq.z) - 38, 0));
      const I = t > DRIVE0 ? 0 : 1 - ss(dd / 170);
      for (const m of CARBOX.shell) { m.fk = m.isLineBasicMaterial ? 1 - .6 * I : 1 - .95 * I; m.transparent = m.fk < .999 || !!m.isGlass; m.depthWrite = m.fk > .95 && !m.isGlass; }
      for (const m of CARBOX.intMats) { m.fk = 1; m.depthWrite = true; }
      CARBOX.people(t);
    };
    CARBOX.wp = (u, v, z = 0) => CARBOX.root.localToWorld(V(0, 66 + z / CAR_S, 0));
    CARBOX.seat = (k, t) => { const s = SEATS3[k], up = ss((t - DRIVE0) / .5); return CARBOX.root.localToWorld(V(s[0] * (1 - .3 * up), lerp(s[1], 86, up), s[2] * (1 - .2 * up))); };
  }
  // ---------------- 차량 디스플레이 (실제 차량 화면 구성) ----------------
  {
    const orb2 = (x, y, r, t) => sphere(x, y, r, RK, t);
    const names = (t, x, y, lit) => { const ns = [['dad', '아빠'], ['mom', '엄마'], ['dau', '딸'], ['son', '아들']]; let xx = x - 170;
      ns.forEach(([k, n]) => { const on = lit(k); ctx.globalAlpha = on ? 1 : .3; dot(k, xx, y, 6); text(n, xx + 14, y + 1, 18, on ? 700 : 500, on ? INK : SUB); ctx.globalAlpha = 1; xx += 92; }); };
    CDS.base = el({ w: CD.w, h: CD.h, th: 22, r: 34, ox: 0, oy: 0, ta: BOARD - .35, tb: INPH, inD: .35, outD: .2, pass: 3,
      draw: t => {
        rr(0, 0, CD.w, CD.h, 34); ctx.fillStyle = '#FBFBF9'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
        // 왼쪽 메뉴 막대
        rr(18, 18, 76, 364, 38); ctx.fillStyle = INK; ctx.fill();
        [70, 140, 210, 280].forEach((y, i) => { ctx.beginPath(); ctx.arc(56, y, 15, 0, 7); ctx.lineWidth = 2; ctx.strokeStyle = i === 2 ? INK : '#fff'; if (i === 2) { ctx.fillStyle = '#fff'; ctx.fill(); } ctx.stroke(); });
        ctx.beginPath(); ctx.arc(56, 344, 16, 0, 7); ctx.fillStyle = '#9A9A96'; ctx.fill();
        // 지도 (점 지도 + 곡선 길 + 현재 위치)
        ctx.save(); rr(108, 14, 1060, 372, 20); ctx.clip(); ctx.fillStyle = '#F1F2EE'; ctx.fillRect(108, 14, 1060, 372);
        ctx.fillStyle = '#B9BAB6'; for (let x = 120; x < 1168; x += 22) for (let y = 26; y < 386; y += 22) ctx.fillRect(x, y, 2, 2);
        ctx.lineCap = 'round';
        [[30, '#FBFBF9'], [12, INK]].forEach(([w, c]) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(90, 330); ctx.bezierCurveTo(380, 300, 420, 130, 700, 170); ctx.bezierCurveTo(900, 200, 980, 80, 1200, 60); ctx.stroke(); });
        ctx.lineWidth = 2; ctx.strokeStyle = '#B9BAB6'; ctx.beginPath(); ctx.moveTo(300, 14); ctx.bezierCurveTo(330, 160, 260, 260, 340, 400); ctx.stroke(); ctx.beginPath(); ctx.moveTo(108, 120); ctx.bezierCurveTo(500, 90, 820, 330, 1168, 300); ctx.stroke();
        ctx.beginPath(); ctx.arc(520, 214, 20, 0, 7); ctx.fillStyle = INK; ctx.fill(); ctx.beginPath(); ctx.arc(520, 214, 9, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
        ctx.restore();
        rr(128, 30, 380, 52, 26); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#C9CAC5'; ctx.stroke(); text('어디로 갈까요?', 170, 57, 17, 500, '#9A9A96');
        ctx.beginPath(); ctx.arc(150, 56, 8, 0, 7); ctx.strokeStyle = SUB; ctx.lineWidth = 1.6; ctx.stroke();
        ctx.save(); ctx.setLineDash([4, 6]); ctx.lineWidth = 1; ctx.strokeStyle = SUB; rr(1186, 16, 396, 368, 22); ctx.stroke(); ctx.restore();
        mono('ECHO NOD / IN-CAR DISPLAY', 1160, 372, 11, SUB, 'right');
      } });
    CDS.base.place = () => { CDS.base.grp.position.set(21.5, 50.8, 0); CDS.base.grp.rotation.set(-.2, -Math.PI / 2, 0, 'YXZ'); CDS.base.grp.scale.setScalar(.0305); };
    CARBOX.root.add(CDS.base.grp);
    const dch = (rect, base, seed, extra) => {
      const o = el(Object.assign({ parent: CDS.base, w: rect.w, h: rect.h, ox: rect.x, oy: rect.y, th: 10, r: 14, pass: 3 }, extra));
      o.cu = rect.x + rect.w / 2; o.cv0 = rect.y + rect.h / 2;
      o.place = t => atUI(o, o.cu, o.cv0, o.th + 1 + base * eio((t - o.ta) / .8) + bob(t, seed, 5) * clamp(t - o.ta));
      return o;
    };
    // 탑승자 인식 화면 (아빠) / (가족 넷)
    const board = (ta, tb, lit, cap) => dch({ x: 6, y: 6, w: 1588, h: 388 }, 36, 1, { ta, tb, th: 8, r: 30, inD: .3, outD: .3,
      draw: t => {
        rr(6, 6, 1588, 388, 30); ctx.fillStyle = '#FBFBF9'; ctx.fill();
        orb2(800, 150, 92 * (1 + kickEnv(t) * .04), t);
        names(t, 800, 290, k => lit(k, t));
        const c = cap(t); if (c) text(c, 800, 340, 20, 600, INK, 'center');
      }, dyn: t => true });
    CDS.board1 = board(BOARD, PLAY0, (k, t) => k === 'dad' && t > BOARD + .35, t => t > BOARD + .35 ? '아빠님이 탔어요' : '탑승자를 확인하고 있어요');
    CDS.board2 = board(FAM0, FAM1, (k, t) => t > SEAT_T[k], t => t > ALL4 ? '가족 4명이 모두 탔어요' : '탑승자를 확인하고 있어요');
    // 지금 재생 중 (오른쪽) — 받는 장면: '선물' / 함께 듣는 장면: 이번 이동의 노래
    const MIXL = [['seonmul', 'dau'], ['gohyang', 'dad'], ['neon', 'son'], ['leesunhee', 'mom'], ['geudae', 'dad'], ['pepper', 'mom']];
    const PRE = [1, 4, 3, 5, 2, 0];   // 조합 전: 사람별로 묶인 순서
    CDS.now = dch({ x: 1192, y: 22, w: 384, h: 356 }, 60, 2, { ta: PLAY0, tb: INPH, th: 12, r: 22,
      draw: t => {
        const x = 1192, y = 22; rr(x, y, 384, 356, 22); ctx.fillStyle = '#fff'; ctx.fill();
        if (t < FAM0) {
          text('지금 재생 중', x + 22, y + 38, 18, 700); for (let b = 0; b < 3; b++) { const h = 5 + 9 * Math.abs(Math.sin(t * 8 + b * 1.9)); ctx.fillStyle = INK; ctx.fillRect(x + 136 + b * 6, y + 42 - h, 3.5, h); }
          mono('1/11', x + 362, y + 38, 11, SUB, 'right');
          ctx.save(); ctx.translate(x + 192, y + 132); ctx.rotate(t * .8); ctx.beginPath(); ctx.arc(0, 0, 64, 0, 7); ctx.clip(); cover('seonmul', -64, -64, 128, 0, null, false); ctx.restore();
          ctx.beginPath(); ctx.arc(x + 192, y + 132, 68, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.beginPath(); ctx.arc(x + 192, y + 132, 9, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 1.5; ctx.stroke();
          text('선물', x + 192, y + 236, 22, 700, INK, 'center'); text('멜로망스', x + 192, y + 262, 15, 500, SUB, 'center');
          const fr = clamp((t - PLAY0) / 30); ctx.fillStyle = '#D4D5D0'; ctx.fillRect(x + 24, y + 286, 336, 3); ctx.fillStyle = INK; ctx.fillRect(x + 24, y + 286, 336 * fr, 3); ctx.beginPath(); ctx.arc(x + 24 + 336 * fr, y + 287.5, 6, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.arc(x + 192, y + 324, 22, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(x + 185, y + 314, 5, 20); ctx.fillRect(x + 195, y + 314, 5, 20);
          ctx.fillStyle = INK; [[x + 120, -1], [x + 264, 1]].forEach(([cx, d]) => { ctx.beginPath(); ctx.moveTo(cx - 6 * d, y + 316); ctx.lineTo(cx + 6 * d, y + 324); ctx.lineTo(cx - 6 * d, y + 332); ctx.fill(); ctx.fillRect(cx + 7 * d - 1.5, y + 316, 3, 16); });
        } else {
          text('이번 이동의 노래', x + 22, y + 38, 18, 700); mono('6곡', x + 362, y + 38, 11, SUB, 'right');
          const u = ss((t - MIX_T - .1) / .8);
          MIXL.forEach(([sg, k], i) => {
            const yy = y + 62 + lerp(PRE[i], i, u) * 47;
            rr(x + 14, yy, 356, 42, 8); ctx.fillStyle = i === 0 && u > .5 ? '#ECEDE8' : '#FBFBF9'; ctx.fill();
            cover(sg, x + 20, yy + 4, 34, 4, null, false); text(SONG[sg][0].length > 12 ? SONG[sg][0].slice(0, 11) + '…' : SONG[sg][0], x + 64, yy + 20, 14, 600); text(SONG[sg][1], x + 64, yy + 36, 11, 500, SUB);
            dot(k, x + 350, yy + 21, 6);
          });
        }
      }, dyn: t => true });
    // 건넨 곡 카드: "● 딸이 이 노래를 건넸어요" + 한 마디 + ⊚ 담기
    CDS.gift = dch({ x: 330, y: 92, w: 680, h: 216 }, 120, 3, { ta: GIFT_IN, tb: FAM0, th: 14, r: 18, inD: .35,
      draw: t => {
        const x = 330, y = 92; rr(x, y, 680, 216, 18); ctx.fillStyle = '#fff'; ctx.fill();
        // 종이비행기 아이콘
        ctx.save(); ctx.translate(x + 34, y + 36); ctx.lineWidth = 1.6; ctx.strokeStyle = INK; ctx.beginPath(); ctx.moveTo(-12, 2); ctx.lineTo(14, -10); ctx.lineTo(4, 12); ctx.lineTo(0, 4); ctx.closePath(); ctx.stroke(); ctx.restore();
        dot('dau', x + 64, y + 36, 7); text('딸', x + 78, y + 37, 18, 700); text('이 노래를 건넸어요', x + 100, y + 37, 18, 500, '#4A4C55'); text('방금', x + 656, y + 37, 14, 500, SUB, 'right');
        cover('seonmul', x + 24, y + 64, 92, 8, null, false);
        text('선물', x + 136, y + 100, 28, 700); text('멜로망스', x + 136, y + 134, 17, 500, SUB);
        rr(x + 24, y + 168, 500, 34, 17); ctx.fillStyle = '#ECEDE9'; ctx.fill(); text('“아빠, 출근길에 들어봐요”', x + 42, y + 186, 17, 600);
      } });
    CDS.save = dch(SAVEB_R, 200, 4, { ta: GIFT_IN + .12, tb: FAM0, th: 26, r: 48, side: '#5A5A58',
      draw: t => {
        const on = t > SAVE, cx = SAVEB_R.x + 48, cy = SAVEB_R.y + 48;
        ctx.beginPath(); ctx.arc(cx, cy, 47, 0, 7); ctx.fillStyle = on ? INK : '#fff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
        const p = on ? 1 + .3 * Math.sin(Math.PI * clamp((t - SAVE) / .4)) : 1; ctx.save(); ctx.translate(cx, on ? cy - 6 : cy); ctx.scale(p, p); ctx.lineWidth = 3; ctx.strokeStyle = on ? '#fff' : INK;
        ctx.beginPath(); ctx.arc(-9, 0, 16, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(9, 0, 16, 0, 7); ctx.stroke(); ctx.restore();
        if (on) text('담음', cx, cy + 30, 13, 700, '#fff', 'center');
      }, dyn: t => Math.abs(t - SAVE) < .04 || (t > SAVE && t < SAVE + .6) });
    { const pl = CDS.save.place; CDS.save.place = t => { pl(t); if (t > SAVE && t < SAVE + .3) CDS.save.grp.position.z -= Math.sin((t - SAVE) / .3 * Math.PI) * 22; }; }
    CDS.mix = dch({ x: 860, y: 306, w: 300, h: 66 }, 150, 5, { ta: FAM1 - .1, tb: INPH, th: 26, r: 33, side: '#5A5A58',
      draw: t => { rr(860, 306, 300, 66, 33); ctx.fillStyle = INK; ctx.fill(); text(t > MIX_T ? '조합 완료' : '플레이리스트 조합', 1010, 340, 21, 700, '#fff', 'center'); },
      dyn: t => Math.abs(t - MIX_T) < .04 });
    { const pl = CDS.mix.place; CDS.mix.place = t => { pl(t); if (t > MIX_T && t < MIX_T + .3) CDS.mix.grp.position.z -= Math.sin((t - MIX_T) / .3 * Math.PI) * 24; }; }
  }
  // ⊚ 담기 기호: 차 디스플레이에서 솟아 → 차 위에 머물다 → 딸의 폰 '함께 좋아한'으로
  SYM = el({ w: 180, h: 180, th: 16, r: 90, ta: SYM_UP, tb: REC_T + .02, inD: .2, outD: .05, pass: 3,
    draw: () => { ctx.beginPath(); ctx.arc(90, 90, 88, 0, 7); ctx.fillStyle = INK; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(72, 90, 32, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(108, 90, 32, 0, 7); ctx.stroke(); } });
  // ---------------- E: 지도 (추억한다) ----------------
  MAPEL = el({ w: DISP.w, h: DISP.h, th: 30, r: 0, ox: DISP.x, oy: DISP.y, ta: 1e9, inD: .3,
    draw: t => drawMap(t), dyn: t => t > MAP0 - .05 && t < MAP0 + 1.05 });
  MAPEL.place = () => { MAPEL.grp.position.copy(MP_POS); MAPEL.grp.rotation.set(-Math.PI / 2, DP_ROT, 0, 'YXZ'); };
  // 경로 리본 (지도 면 위)
  {
    const N = 400, pts = []; for (let i = 0; i < N; i++) pts.push(routeAt(i / (N - 1)));
    const mk = (wd, z, col) => {
      const pos = [], idx = [];
      pts.forEach((p, i) => {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1;
        const nx = -dy / l * wd / 2, ny = dx / l * wd / 2;
        const u0 = p.x - DISP.x - DISP.w / 2, v0 = DISP.h / 2 - (p.y - DISP.y);
        pos.push(u0 + nx, v0 - ny, z, u0 - nx, v0 + ny, z);
        if (i < N - 1) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
      });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
      const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })); MAPEL.inner.add(m); MAPEL.mats.push(m.material);
      return m;
    };
    LINES.routeW = mk(22, 1.2, PAPER); LINES.routeB = mk(7, 2.4, INK); LINES.routeN = (N - 1) * 6;
  }
  PINS.forEach((p, i) => {
    const pin = el({ w: 96, h: 112, th: 10, r: 8, ta: p.drop, inD: .35, pass: 2,
      draw: () => { card(0, 0, 96, 112, 8, PAPER, false); ctx.drawImage(SK.t3_replay_pin, 8, 4, 80, 80); cover(p.song, 30, 18, 36); dot(p.role, 48, 96, 7); } });
    const up = t => eo((t - p.drop) / .35);
    pin.base = t => mapW(p.x + DISP.x, p.y + DISP.y, 0);
    pin.place = t => {
      const bounce = t > p.hit ? Math.exp(-(t - p.hit) * 6) * Math.abs(Math.sin((t - p.hit) * 26)) * 50 : 0;
      const b = pin.base(t); pin.grp.position.copy(b).add(V(0, (PIN_H + bounce) * up(t) + 56, 0));
      pin.grp.rotation.set(0, Math.atan2(camera.position.x - b.x, camera.position.z - b.z), 0);
    };
    p.pole = dashLine(2, 4, 5, .8);
    PINEL.push(pin);
    const nextHit = PINS[i + 1] ? PINS[i + 1].hit : S5 - .1;
    const rp = el({ w: 340, h: 136, th: 14, r: 10, ta: p.hit, tb: i === 2 ? S5 + .4 : nextHit + .15, pass: 3, inD: .3,
      draw: () => { card(0, 0, 340, 136, 10, PAPER, false); cover(p.song, 16, 18, 100); text(p.when, 134, 36, 15, 600, INK); text(SONG[p.song][0], 134, 68, 24, 600); text(SONG[p.song][1], 134, 98, 17, 500, SUB); mono('REPLAY', 324, 22, 10, SUB, 'right'); } });
    rp.place = t => { const b = pin.grp.position; rp.grp.position.copy(b).add(V(0, 170 + Math.sin(t * 2 + i) * 6, 0)); rp.grp.rotation.copy(pin.grp.rotation); };
    rp.pin = pin; RPL.push(rp);
  });

  // ---------------- F: 마무리 로고 ----------------
  {
    const lw = 1100, lh = 330;
    LOGO = el({ w: lw, h: lh, th: 0, clear: true, world: false, ta: LOGO0, inD: .01, pass: 3, ox: 0, oy: 0, k: 1.6,
      draw: t => {
        const u = eio((t - LOGO0 - .1) / .8), iw = 980, ih = iw * 513 / 2454, ix = (lw - iw) / 2;
        ctx.save(); ctx.beginPath(); ctx.rect(ix - 10, 0, (iw + 20) * u, ih + 30); ctx.clip(); ctx.drawImage(IMG['echonode-logo'], ix, 10, iw, ih); ctx.restore();
        const da = clamp((t - LOGO0 - 1.0) / .4);
        RK.forEach((k, i) => { ctx.save(); ctx.globalAlpha = da; dot(k, lw / 2 - 54 + i * 36, ih + 80, 9 * back(da)); ctx.restore(); });
        ctx.globalAlpha = clamp((t - LOGO0 - 1.2) / .4); mono('FAMILY SOUND ARCHIVE', lw / 2, ih + 130, 16, INK, 'center'); ctx.globalAlpha = 1;
      }, dyn: t => t > LOGO0 && t < LOGO0 + 1.8 });
    LOGO.place = t => {
      const c = SPH.grp.position; LOGO.grp.position.copy(c).add(V(0, -SPH.inner.scale.x * SPH.R - 240, 0));
      LOGO.grp.quaternion.copy(camera.quaternion);
    };
  }
  LINES.typing = null;
}
function tileXY(r, k) { return { x: PANEL.x + 50 + k * 154, y: PANEL.y + 168 + r * 236 }; }
const charT = j => T1.type0 + (j + 1) * (T1.type1 - T1.type0) / MSG.length;
function caretXY(t) {
  const n = Math.floor(clamp((t - T1.type0) / (T1.type1 - T1.type0)) * MSG.length + 1e-6);
  mainCtx.font = '500 18px P';
  return { x: P.x + 42 + mainCtx.measureText(MSG.slice(0, n)).width, y: P.y + 704, n };
}
// 점 지도 (곡선 도로 몇 개)
const MROADS = [x => 330 + Math.sin(x / 260) * 70 + x * .08, x => 760 - Math.sin(x / 330 + 1) * 90 - x * .05, x => 560 + Math.sin(x / 200 + 2.4) * 40];
const MDOTS = []; {
  const r2 = mulberry(77);
  const nearRoad = (x, y) => ROUTE.some((q, i) => i % 3 === 0 && Math.hypot(q.x - x, q.y - y) < 30) || MROADS.some(f => Math.abs(f(x) - y) < 18);
  for (let x = DISP.x + 30; x < DISP.x + DISP.w - 20; x += 24) for (let y = DISP.y + 100; y < DISP.y + DISP.h - 20; y += 24) {
    if (nearRoad(x, y)) continue;
    const q = r2();
    MDOTS.push({ x, y, k: q < .04 ? 'ring' : q < .055 ? 'big' : q < .08 ? 'sq' : 'dot', s: r2(), d: (x - DISP.x) / DISP.w * .5 + r2() * .15 });
  }
}
function drawMap(t) {
  ctx.fillStyle = PAPER; ctx.fillRect(DISP.x, DISP.y, DISP.w, DISP.h); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.strokeRect(DISP.x + 1, DISP.y + 1, DISP.w - 2, DISP.h - 2);
  for (const m of MDOTS) {
    const a = clamp((t - MAP0 - .3 - m.d * .5) / .12); if (a <= 0) continue;
    ctx.globalAlpha = a; ctx.fillStyle = INK; ctx.strokeStyle = INK; ctx.lineWidth = 1;
    if (m.k === 'dot') ctx.fillRect(m.x - 1.4, m.y - 1.4, 2.8, 2.8);
    else if (m.k === 'sq') { ctx.fillStyle = '#B9BAB6'; ctx.fillRect(m.x - 6, m.y - 6, 12, 12); }
    else { ctx.beginPath(); ctx.arc(m.x, m.y, 3 + m.s * 7, 0, 7); if (m.k === 'big') ctx.fill(); else ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
  // 곡선 도로 선
  ctx.lineWidth = 1; ctx.strokeStyle = '#B9BAB6';
  MROADS.forEach(f => [-11, 11].forEach(o => { ctx.beginPath(); for (let x = DISP.x + 10; x < DISP.x + DISP.w - 10; x += 8) { const y = f(x) + o; if (y < DISP.y + 96 || y > DISP.y + DISP.h - 8) { ctx.moveTo(x + 8, f(x + 8) + o); continue; } ctx.lineTo(x, y); } ctx.stroke(); }));
  for (let k = 0; k < 5; k++) {
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const u = i / 40, seg = u < .5 ? 0 : 1, v = seg ? (u - .5) * 2 : u * 2;
      const P0 = seg ? { x: 1100, y: 900 } : { x: DISP.x, y: 600 }, C1 = seg ? { x: 1400, y: 840 } : { x: 500, y: 520 }, C2 = seg ? { x: 1600, y: 1000 } : { x: 700, y: 980 }, P3 = seg ? { x: 1790, y: 930 } : { x: 1100, y: 900 };
      const mt = 1 - v, x = mt * mt * mt * P0.x + 3 * mt * mt * v * C1.x + 3 * mt * v * v * C2.x + v * v * v * P3.x, y = Math.min(DISP.y + DISP.h - 4, mt * mt * mt * P0.y + 3 * mt * mt * v * C1.y + 3 * mt * v * v * C2.y + v * v * v * P3.y + k * 9);
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.lineWidth = 1; ctx.setLineDash(k % 2 ? [4, 5] : []); ctx.strokeStyle = INK; ctx.stroke();
  }
  ctx.setLineDash([]);
  text('길 위에 남긴 노래', DISP.x + 54, DISP.y + 58, 28, 600); mono('MAP / PLACES WE LISTENED', DISP.x + 300, DISP.y + 60, 12, SUB);
}

// =====================================================================
//  가족 토큰의 여정: 구 주변 → 폰 주변 → 보관함 줄 머리 → 차 좌석 → 지도 위 차 → 마지막 구 주변
// =====================================================================
const AVSEG = {};
// 구 둘레 궤도 (살짝 기울어진 고리)
function orbitP(i, t, a) {
  a = a === undefined ? t * ORB.w + i * Math.PI / 2 : a;
  return V(Math.cos(a) * ORB.r, 0, Math.sin(a) * ORB.r).applyEuler(ORB.tilt).add(A_SPH).add(V(0, bob(t, i, 14), 0));
}
function buildAvSeg() {
  RK.forEach((k, i) => {
    const seg = [];
    seg.push({ t0: 0, d: 0, fn: t => orbitP(i, t), sc: 1 });
    if (k === 'dau') seg.push({ t0: DIVE_DAU, d: DIVE_DD, arc: 260, fn: t => PHONE.wp(200, 430, 30), sc: 0, ease: u => u * u * (3 - 2 * u), scE: u => Math.pow(u, 2.2) });
    else seg.push({ t0: S1 - .15 + i * .07, d: .95, arc: 260, fn: t => AV_B[k].clone().add(V(0, bob(t, i + 3, 18), 0)), sc: 1 });
    const carSc = t => .72 * Math.pow(Math.max(carK(t), 0), .6);
    if (k === 'dau') seg.push({ t0: SPIN1 - .2, d: .9, arc: 220, fn: t => PHONE.wp(-150, 160, 40).add(V(0, bob(t, 4, 12), 0)), sc: 1 });
    // 차에 탐: 아빠는 받는 장면에, 나머지는 함께 듣는 장면에
    if (k === 'dad') seg.push({ t0: DAD_IN0, d: DAD_IN1 - DAD_IN0, arc: 300, fn: t => CARBOX.seat(k, t), sc: 0, scE: u => Math.pow(u, 1.6), car: true });
    else seg.push({ t0: SEAT_T[k] - .7, d: .7, arc: 360, fn: t => CARBOX.seat(k, t), sc: 0, scE: u => Math.pow(u, 1.6), car: true });
    seg.push({ t0: S5 + .3 + i * .06, d: 1.25, arc: 500, fn: t => { const a = t * 1.3 + i * Math.PI / 2, c = SPH.grp.position; const rr2 = SPH.inner.scale.x * SPH.R * 1.9; return c.clone().add(V(Math.cos(a) * rr2, Math.sin(a * 1.3) * 60, Math.sin(a) * rr2)); }, sc: .62 });
    AVSEG[k] = seg;
  });
}
function avState(k, t) {
  const seg = AVSEG[k]; let j = 0;
  for (let n = 0; n < seg.length; n++) if (t >= seg[n].t0) j = n;
  const s = seg[j];
  const scv = (g) => typeof g.sc === 'function' ? g.sc(t) : g.sc;
  if (j === 0 || t >= s.t0 + s.d) return { p: s.fn(t), sc: scv(s), car: s.car };
  const r = clamp((t - s.t0) / s.d), u = (s.ease || ss)(r), a = seg[j - 1];
  const p = a.fn(t).lerp(s.fn(t), u); p.y += Math.sin(u * Math.PI) * (s.arc || 0);
  return { p, sc: lerp(scv(a), scv(s), s.scE ? s.scE(r) : u), fly: u, car: s.car && r > .8 };
}
// 구의 여정: 가족 공간 → 디스플레이 → 마지막에 하늘로
function sphState(t) {
  const inPh = () => PHONE.wp(200, 430, 125);
  if (t < DIVE_SPH) return { p: A_SPH.clone().add(V(0, bob(t, 1, 10), 0)), r: 150 };
  // 폰 속으로 뛰어듦 → 홈 화면 가운데 자리에 앉음 → 부풀었다 터짐
  if (t < DIVE_SPH + DIVE_SD) { const u = ss((t - DIVE_SPH) / DIVE_SD); const p = A_SPH.clone().lerp(inPh(), u); p.y += Math.sin(u * Math.PI) * 320; return { p, r: lerp(150, 112, u) }; }
  if (t < POP) return { p: inPh(), r: 112 * (1 + .28 * Math.pow(clamp((t - POP + .3) / .3), 2) + kickEnv(t) * .04) };
  // 마지막: 지도 위 차에서 다시 피어나 하늘로
  // 마무리: 화면이 비워지면 폰 속 홈의 구가 다시 차오르고(오프닝의 반대) → 천천히 화면 밖으로 떠올라 하늘로
  const E0 = SPH_E0, e = ss((t - E0) / .75), lift = ss((t - E0 - .55) / .7);
  if (t < E0) return { p: inPh(), r: 0 };
  const c0 = PHONE.wp(200, 430, lerp(6, 125, e) + lift * 140);
  if (t < S5 + .3) return { p: c0, r: 112 * e * (1 + kickEnv(t) * .04) };
  const u = eio((t - S5 - .3) / 1.4); const p = c0.clone().lerp(F_SPH, u); p.y += Math.sin(u * Math.PI) * 260;
  return { p, r: lerp(112, 230, u) };
}

// ---------- 3D 자동차 모델 (모델 공간: x 앞, y 위, z 옆) ----------
function buildCar3D(o) {
  const root = new THREE.Group(); root.rotation.x = Math.PI / 2;
  const body = new THREE.Group(); root.add(body); o.body = body;
  const L = (c) => { const m = new THREE.MeshLambertMaterial(Object.assign({ color: c }, PO)); o.mats.push(m); return m; };
  const em = new THREE.LineBasicMaterial({ color: INK }); o.mats.push(em);
  const add = (g, mat, parent = body, thr = 30) => { const m = new THREE.Mesh(g, mat); parent.add(m); const e = new THREE.LineSegments(new THREE.EdgesGeometry(g, thr), em); m.add(e); return m; };
  const ext = (shape, depth, bev = 2.5) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 1, curveSegments: 8 }); g.translate(0, 0, -depth / 2); return g; };
  const paint = L('#EEEFEA'), glass = L('#5E5F5A'), dark = L('#2B2B29'), light = L('#FAFAF7'), trim = L('#B9BAB5');
  // 차체 옆모습 (바퀴 아치 포함)
  const b = new THREE.Shape();
  b.moveTo(-84, 9); b.lineTo(-71, 9); b.absarc(-52, 14, 19, Math.PI, 0, true); b.lineTo(33, 9); b.absarc(52, 14, 19, Math.PI, 0, true);
  b.lineTo(84, 9); b.quadraticCurveTo(90, 10, 89, 22); b.quadraticCurveTo(88, 31, 80, 33); b.lineTo(36, 38); b.lineTo(-58, 39);
  b.quadraticCurveTo(-82, 37, -86, 31); b.quadraticCurveTo(-89, 18, -84, 9);
  add(ext(b, 76), [paint, paint]);
  // 캐빈 (유리)
  const c = new THREE.Shape();
  c.moveTo(-60, 37); c.quadraticCurveTo(-52, 58, -38, 61); c.lineTo(6, 62); c.quadraticCurveTo(16, 61, 38, 38); c.lineTo(-60, 37);
  add(ext(c, 64, 2), [paint, paint]);
  // 옆 유리 (앞/뒤 두 장, 가운데 기둥)
  const win = (pts) => { const sh = new THREE.Shape(); sh.moveTo(...pts[0]); pts.slice(1).forEach(q => sh.lineTo(...q)); return sh; };
  const wf = win([[-10, 40], [-10, 58], [4, 58.5], [12, 57], [30, 40]]), wr = win([[-54, 40], [-46, 54], [-36, 58], [-16, 58], [-16, 40]]);
  [-1, 1].forEach(sd => [wf, wr].forEach(sh => { const g = new THREE.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false }); g.translate(0, 0, sd > 0 ? 34.2 : -35.2); add(g, glass); }));
  // 앞유리 / 뒷유리 (기울어진 면에 붙임)
  const slope = (x1, y1, x2, y2, wdt) => { const len = Math.hypot(x2 - x1, y2 - y1) - 4, ang = Math.atan2(y2 - y1, x2 - x1), g = new THREE.BoxGeometry(len, 1, wdt); const m = add(g, glass); const nx = -(y2 - y1) / (len + 4), ny = (x2 - x1) / (len + 4); m.position.set((x1 + x2) / 2 + Math.sign(ny) * nx * 2.6 * Math.sign(ny), (y1 + y2) / 2 + Math.abs(ny) * 2.6, 0); m.rotation.z = ang; return m; };
  slope(36, 39, 8, 61, 58);
  slope(-58, 38, -40, 60, 56);
  [-1, 1].forEach(sd => {
    // 거울
    add(new THREE.BoxGeometry(7, 6, 9), paint).position.set(30, 39, sd * 41.5);
    // 전조등 / 후미등
    add(new THREE.BoxGeometry(5, 6, 18), light).position.set(87, 26, sd * 26);
    add(new THREE.BoxGeometry(4, 6, 20), dark).position.set(-87.5, 29, sd * 26);
    // 문 손잡이
    add(new THREE.BoxGeometry(8, 2, 1.5), trim).position.set(-2, 33, sd * 41);
    add(new THREE.BoxGeometry(8, 2, 1.5), trim).position.set(-36, 33, sd * 41);
  });
  add(new THREE.BoxGeometry(3, 5, 46), trim).position.set(89.5, 16, 0);   // 앞 그릴
  add(new THREE.BoxGeometry(3, 5, 52), trim).position.set(-89, 15, 0);    // 뒤 범퍼
  // 바퀴: 타이어 + 휠
  o.wheels = [];
  [[52, 1], [52, -1], [-52, 1], [-52, -1]].forEach(([x, sd]) => {
    const w = new THREE.Group(); w.position.set(x, 15, sd * 33); root.add(w);
    const tg = new THREE.CylinderGeometry(15, 15, 13, 28); tg.rotateX(Math.PI / 2); add(tg, dark, w, 40);
    const hg = new THREE.CylinderGeometry(9, 9, 14, 24); hg.rotateX(Math.PI / 2); add(hg, trim, w, 40);
    for (let k = 0; k < 5; k++) { const sp = new THREE.BoxGeometry(2.2, 9, 1); sp.translate(0, 4.5, 0); const m = add(sp, dark, w, 40); m.rotation.z = k / 5 * Math.PI * 2; m.position.z = sd * 7.4; }
    o.wheels.push(w);
  });
  glass.transparent = true; glass.opacity = .42; glass.depthWrite = false; glass.isGlass = true;
  // 바닥 그림자 (차 밑)
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(200, 104), new THREE.MeshBasicMaterial({ map: HATCH, transparent: true, depthWrite: false, opacity: .45 }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = .8; root.add(sh); o.mats.push(sh.material); o.shadowMesh = sh;
  return root;
}
// ---------- 디스플레이 속 차 (위에서 본 실내 + 탑승자 인식) ----------
function drawCarTop(x0, y0, t) {
  const S = CAR.s;
  ctx.save(); ctx.translate(x0, y0);
  rr(0, 0, S, S, 8); ctx.fillStyle = PAPER; ctx.fill();
  // 바닥 격자
  ctx.save(); ctx.globalAlpha = .35; ctx.strokeStyle = SUB; ctx.lineWidth = .6; ctx.beginPath();
  for (let g = 20; g < S; g += 20) { ctx.moveTo(g, 0); ctx.lineTo(g, S); ctx.moveTo(0, g); ctx.lineTo(S, g); } ctx.stroke(); ctx.restore();
  mono('PASSENGER DETECT', 16, 20, 11, SUB); mono('TOP VIEW · 1:20', S - 16, 20, 11, SUB, 'right');
  const cx = 220, top = 30, bot = 412, hw = 98;
  if (t > M0) {                                   // 차는 3D로 떠나고 자리만 남음
    ctx.save(); ctx.setLineDash([4, 6]); ctx.lineWidth = 1.4; ctx.strokeStyle = SUB; rr(cx - hw, top, hw * 2, bot - top, 60); ctx.stroke(); ctx.restore();
    mono('→ MAP', cx, (top + bot) / 2, 12, SUB, 'center'); ctx.restore(); return;
  }
  // 바퀴
  ctx.fillStyle = INK;
  [[95, 1], [95, -1], [338, 1], [338, -1]].forEach(([y, sd]) => { rr(cx + sd * (hw + 4) - 11, y - 26, 22, 52, 6); ctx.fill(); });
  // 차체
  const body = new Path2D();
  body.moveTo(cx - 62, top); body.bezierCurveTo(cx - 92, top + 4, cx - hw, top + 30, cx - hw, top + 70);
  body.lineTo(cx - hw - 2, bot - 60); body.bezierCurveTo(cx - hw, bot - 14, cx - 84, bot, cx - 56, bot);
  body.lineTo(cx + 56, bot); body.bezierCurveTo(cx + 84, bot, cx + hw, bot - 14, cx + hw + 2, bot - 60);
  body.lineTo(cx + hw, top + 70); body.bezierCurveTo(cx + hw, top + 30, cx + 92, top + 4, cx + 62, top); body.closePath();
  ctx.save(); ctx.translate(6, 8); ctx.fillStyle = 'rgba(21,21,21,.12)'; ctx.fill(body); ctx.restore();
  ctx.fillStyle = '#F7F7F4'; ctx.fill(body); ctx.lineWidth = 2.2; ctx.strokeStyle = INK; ctx.stroke(body);
  // 거울
  [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(cx + sd * (hw + 12), 150, 12, 7, sd * .3, 0, 7); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 1.4; ctx.stroke(); });
  // 전조등 / 후미등
  [-1, 1].forEach(sd => {
    ctx.beginPath(); ctx.moveTo(cx + sd * 40, top + 3); ctx.quadraticCurveTo(cx + sd * 82, top + 8, cx + sd * 90, top + 26); ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = INK; rr(cx + sd * 56 - 22, bot - 9, 44, 6, 3); ctx.fill();
  });
  // 후드 선
  ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(cx - 50, top + 20); ctx.quadraticCurveTo(cx - 60, 80, cx - 56, 112); ctx.moveTo(cx + 50, top + 20); ctx.quadraticCurveTo(cx + 60, 80, cx + 56, 112); ctx.stroke();
  // 앞유리 / 뒷유리
  const glass = (y1, y2, wt, wb) => { ctx.beginPath(); ctx.moveTo(cx - wt, y1); ctx.quadraticCurveTo(cx, y1 - 10, cx + wt, y1); ctx.lineTo(cx + wb, y2); ctx.quadraticCurveTo(cx, y2 - 6, cx - wb, y2); ctx.closePath(); ctx.fillStyle = '#4A4A48'; ctx.fill(); ctx.lineWidth = 1.4; ctx.stroke(); };
  glass(118, 160, 70, 84); glass(378, 362, 66, 80);
  ctx.save(); ctx.globalAlpha = .5; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(cx - 40, 128); ctx.lineTo(cx - 14, 150); ctx.moveTo(cx - 22, 126); ctx.lineTo(cx, 145); ctx.stroke(); ctx.restore();
  // 실내 (지붕을 걷어낸 단면)
  rr(cx - 86, 162, 172, 198, 14); ctx.fillStyle = '#E3E4DF'; ctx.fill(); ctx.lineWidth = 1.4; ctx.strokeStyle = INK; ctx.stroke();
  ctx.save(); ctx.globalAlpha = .45; ctx.lineWidth = 1; for (let k = 0; k < 172; k += 9) { ctx.beginPath(); ctx.moveTo(cx - 86 + k, 162); ctx.lineTo(cx - 86 + k + 30, 190); ctx.stroke(); } ctx.restore();
  // 대시보드
  rr(cx - 84, 164, 168, 22, 8); ctx.fillStyle = PAPER; ctx.fill(); ctx.stroke();
  rr(cx - 18, 167, 36, 15, 3); ctx.fillStyle = INK; ctx.fill();
  // 좌석
  RK.forEach(k => {
    const sx = SEATS[k][0] * S, sy = SEATS[k][1] * S, on = t > SEAT_T[k];
    ctx.save(); ctx.translate(sx, sy);
    rr(-30, -32, 60, 70, 14); ctx.fillStyle = on ? '#CFD0CB' : PAPER; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.stroke();
    rr(-26, 22, 52, 18, 7); ctx.stroke();                        // 등받이
    rr(-14, 40, 28, 10, 4); ctx.fillStyle = PAPER; ctx.fill(); ctx.stroke(); // 헤드레스트
    ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(-20, -16); ctx.lineTo(20, -16); ctx.moveTo(-20, 0); ctx.lineTo(20, 0); ctx.stroke();
    // 인식 원
    ctx.save(); ctx.setLineDash(on ? [] : [3, 4]); ctx.lineWidth = on ? 1.6 : 1; ctx.beginPath(); ctx.arc(0, 2, 48, 0, 7); ctx.stroke(); ctx.restore();
    ctx.fillStyle = INK; [[0, -50], [0, 54], [-50, 2], [50, 2]].forEach(([a, b2]) => ctx.fillRect(a - 2, b2 - 2, 4, 4));
    ctx.restore();
    mono(on ? ROLE[k].en : 'EMPTY', sx, sy + 66, 9, on ? INK : SUB, 'center', 600);
  });
  // 운전대 (아빠 자리 앞)
  const wx = SEATS.dad[0] * S, wy = SEATS.dad[1] * S - 54;
  ctx.beginPath(); ctx.ellipse(wx, wy, 22, 7, 0, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
  // 센터 콘솔
  rr(cx - 9, 182, 18, 96, 5); ctx.fillStyle = PAPER; ctx.fill(); ctx.lineWidth = 1.2; ctx.stroke();
  // 치수선
  ctx.lineWidth = 1; ctx.strokeStyle = INK; ctx.beginPath();
  ctx.moveTo(cx - hw, 426); ctx.lineTo(cx + hw, 426); ctx.moveTo(cx - hw, 420); ctx.lineTo(cx - hw, 432); ctx.moveTo(cx + hw, 420); ctx.lineTo(cx + hw, 432);
  ctx.moveTo(352, top); ctx.lineTo(352, bot); ctx.moveTo(346, top); ctx.lineTo(358, top); ctx.moveTo(346, bot); ctx.lineTo(358, bot); ctx.stroke();
  mono('1,860', cx, 418, 10, INK, 'center'); ctx.save(); ctx.translate(366, (top + bot) / 2); ctx.rotate(Math.PI / 2); mono('4,750', 0, 0, 10, INK, 'center'); ctx.restore();
  mono('FRONT ▲', cx, top - 14 < 12 ? 44 : top - 12, 9, SUB, 'center');
  ctx.restore();
}
