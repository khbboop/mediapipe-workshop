
// =====================================================================
//  THREE: 진짜 3D 공간. 모든 장면이 한 공간에 놓이고 카메라가 끊김 없이 이동
// =====================================================================
const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
const scene = new THREE.Scene();
scene.background = new THREE.Color(BG);
scene.fog = new THREE.Fog(BG, 2600, 13000);
const camera = new THREE.PerspectiveCamera(40, W / H, 5, 40000);
scene.add(new THREE.AmbientLight(0xffffff, 2.1));
const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(-.6, 1, .55); scene.add(sun);
const SIDE = '#D0D1CC';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const ex = (t, e, d = 1.1) => eio((t - e) / d);
const bob = (t, seed, amp = 14) => Math.sin(t * 1.6 + seed * 2.1) * amp;
let WORLD_DIM = 1;

// 정적인 장소의 좌표계: (u, v) = 요소 화면 좌표(아래로 +), z = 요소 앞쪽
function frame(pos, rotY, flat = false, w = 0, h = 0, rotZ = 0) {
  const m = new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromEuler(new THREE.Euler(flat ? -Math.PI / 2 : 0, rotY, rotZ, 'YXZ')), V(1, 1, 1));
  const f = (u, v, z = 0) => V(u - w / 2, h / 2 - v, z).applyMatrix4(m);
  f.m = m; f.normal = V(0, 0, 1).transformDirection(m); f.xAxis = V(1, 0, 0).transformDirection(m);
  return f;
}

// ---------------------------------------------------------------------
//  요소: 두께 있는 판 (앞면 = UI 텍스처, 옆면 = 회색 음영, 모서리 = 검은 선)
// ---------------------------------------------------------------------
function slabGeo(w, h, th, r) {
  r = Math.max(0, Math.min(r, w / 2 - .5, h / 2 - .5));
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  if (r < 1) { s.moveTo(x, y); s.lineTo(x + w, y); s.lineTo(x + w, y + h); s.lineTo(x, y + h); s.lineTo(x, y); }
  else {
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
    s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
    s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
    s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 5 });
  g.translate(0, 0, -th);
  const [caps, sides] = g.groups, half = caps.count / 2;
  g.clearGroups(); g.addGroup(0, half, 2); g.addGroup(half, half, 0); g.addGroup(sides.start, sides.count, 1);
  return g;
}
const PO = { polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 2 };
const ELS = [];
let OID = 0;
function uiv(o, u, v, z = 0) { return V(u - o.w / 2, o.h / 2 - v, z); }
function baseEl(o) {
  o = Object.assign({ ta: 0, tb: Infinity, inD: .34, outD: .22, world: true, parent: null, maxS: 1.12, pass: 1, ox: 0, oy: 0 }, o);
  o.id = ++OID;
  o.grp = new THREE.Group(); o.inner = new THREE.Group(); o.grp.add(o.inner);
  o.mats = o.mats || [];
  o.wp = (u, v, z = 0) => o.inner.localToWorld(uiv(o, u, v, z));
  ELS.push(o);
  return o;
}
function makeTex(o, w, h, k) {
  o.k = k; o.cv = document.createElement('canvas'); o.cv.width = Math.max(2, Math.ceil(w * k)); o.cv.height = Math.max(2, Math.ceil(h * k));
  o.cx = o.cv.getContext('2d');
  o.tex = new THREE.CanvasTexture(o.cv); o.tex.colorSpace = THREE.SRGBColorSpace; o.tex.anisotropy = 8;
}
function el(o) {
  o = baseEl(Object.assign({ th: 10, r: 6, side: SIDE, edge: true }, o));
  makeTex(o, o.w, o.h, o.k || Math.min(2, 2400 / Math.max(o.w, o.h)));
  const front = new THREE.MeshBasicMaterial(Object.assign({ map: o.tex, transparent: !!o.clear }, PO));
  o.mats.push(front);
  let geo;
  if (o.th > 0) {
    geo = slabGeo(o.w, o.h, o.th, o.r);
    o.tex.repeat.set(1 / o.w, 1 / o.h); o.tex.offset.set(.5, .5);
    const side = new THREE.MeshLambertMaterial(Object.assign({ color: o.side }, PO));
    const back = new THREE.MeshLambertMaterial(Object.assign({ color: '#E2E3DE' }, PO));
    o.mats.push(side, back);
    o.mesh = new THREE.Mesh(geo, [front, side, back]);
  } else {
    geo = new THREE.PlaneGeometry(o.w, o.h); front.side = THREE.DoubleSide; if (o.clear) front.depthWrite = false;
    o.mesh = new THREE.Mesh(geo, front);
  }
  o.inner.add(o.mesh);
  if (o.edge && o.th > 0) {
    const em = new THREE.LineBasicMaterial({ color: INK }); o.mats.push(em);
    o.edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 25), em); o.inner.add(o.edges);
  }
  (o.parent ? o.parent.inner : scene).add(o.grp);
  return o;
}
function paint(o, t) {
  ctx = o.cx; ctx.setTransform(o.k, 0, 0, o.k, 0, 0); ctx.clearRect(0, 0, o.w, o.h);
  ctx.translate(-o.ox, -o.oy); ctx.save(); o.draw(t, o); ctx.restore();
  ctx = mainCtx; o.tex.needsUpdate = true;
}
// 부모 요소의 화면 좌표에 자식을 배치 (z = 부모 앞면에서 떨어진 거리)
function atUI(o, u, v, z) { o.grp.position.copy(uiv(o.parent, u, v, z)); }

// 가족 토큰: 두께 있는 원판 + 얼굴 스케치 + 이름표
function token(role, R = 66, th = 18) {
  const o = baseEl({ kind: 'token', role, w: 2 * R, h: 2 * R, R, th, pass: 3 });
  makeTex(o, 2 * R, 2 * R, 2.2);
  o.draw = () => { avatar(role, R, R, R - 9, 5); };
  const face = new THREE.MeshBasicMaterial(Object.assign({ map: o.tex, transparent: true }, PO));
  const sideM = new THREE.MeshLambertMaterial(Object.assign({ color: ROLE[role].fill === INK ? '#4A4A48' : ROLE[role].fill === '#FFFFFF' ? '#E3E4DF' : '#AFAFAB' }, PO));
  const em = new THREE.LineBasicMaterial({ color: INK });
  const fm = new THREE.Mesh(new THREE.CircleGeometry(R - 1, 64), face); fm.position.z = .5;
  const bg = new THREE.CylinderGeometry(R, R, th, 64, 1); bg.rotateX(Math.PI / 2); bg.translate(0, 0, -th / 2);
  const body = new THREE.Mesh(bg, sideM);
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(bg, 25), em);
  // 이름표
  const lab = { w: 120, h: 40 }; makeTex(lab, 120, 40, 2.5);
  ctx = lab.cx; ctx.setTransform(2.5, 0, 0, 2.5, 0, 0);
  ctx.font = '600 22px P'; const tw = ctx.measureText(ROLE[role].name).width + 26;
  ctx.beginPath(); ctx.rect(60 - tw / 2, 4, tw, 32); ctx.fillStyle = ROLE[role].fill; ctx.fill();
  ctx.setLineDash(ROLE[role].dash); ctx.lineWidth = 1.5; ctx.strokeStyle = INK; ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = ROLE[role].tagTxt; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ROLE[role].name, 60, 21);
  ctx = mainCtx; lab.tex.needsUpdate = true;
  const lm = new THREE.MeshBasicMaterial({ map: lab.tex, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const lmesh = new THREE.Mesh(new THREE.PlaneGeometry(120, 40), lm); lmesh.position.set(0, -R - 30, 2);
  o.inner.add(body, fm, edges, lmesh);
  o.mats.push(face, sideM, em, lm);
  o.label = lmesh;
  scene.add(o.grp);
  return o;
}
// 와이어프레임 구: 경선이 돌고 점묘(가족별)가 음영을 만든다
function makeSphere() {
  const o = baseEl({ kind: 'sphere', w: 2, h: 2, pass: 2, world: false });
  const paper = new THREE.MeshLambertMaterial({ color: '#F1F2EE' });
  o.ball = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), paper);
  const pts = [];
  for (let m = 0; m < 12; m++) { const a = m / 12 * Math.PI; for (let i = 0; i < 64; i++) { const b0 = i / 64 * Math.PI * 2, b1 = (i + 1) / 64 * Math.PI * 2; pts.push(V(Math.cos(a) * Math.cos(b0), Math.sin(b0), Math.sin(a) * Math.cos(b0)).multiplyScalar(1.004), V(Math.cos(a) * Math.cos(b1), Math.sin(b1), Math.sin(a) * Math.cos(b1)).multiplyScalar(1.004)); } }
  for (const lat of [-60, -30, 0, 30, 60]) { const y = Math.sin(lat * D2R), r = Math.cos(lat * D2R); for (let i = 0; i < 64; i++) { const b0 = i / 64 * Math.PI * 2, b1 = (i + 1) / 64 * Math.PI * 2; pts.push(V(Math.cos(b0) * r, y, Math.sin(b0) * r).multiplyScalar(1.004), V(Math.cos(b1) * r, y, Math.sin(b1) * r).multiplyScalar(1.004)); } }
  const lm = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: .55 });
  o.lines = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), lm);
  o.spin = new THREE.Group(); o.spin.add(o.lines);
  // 점묘: 빛 반대쪽에 몰림 (회전하지 않음)
  const r3 = mulberry(11), L = V(-.55, .6, .6).normalize();
  o.stip = RK.map((k, ki) => {
    const p = [];
    while (p.length < 650) {
      const z = r3() * 2 - 1, a = r3() * 6.283, s = Math.sqrt(1 - z * z), n = V(s * Math.cos(a), z, s * Math.sin(a));
      const lit = n.dot(L); if (r3() * 1.6 - .55 < lit) continue;
      p.push(n.multiplyScalar(1.01));
    }
    const g = new THREE.BufferGeometry().setFromPoints(p);
    const pm = new THREE.PointsMaterial({ color: ROLE[RK[ki]].fill === '#9A9A96' ? '#8E8E8A' : INK, size: 2.6, sizeAttenuation: false, transparent: true });
    o.mats.push(pm);
    return new THREE.Points(g, pm);
  });
  o.still = new THREE.Group(); o.stip.forEach(p => o.still.add(p));
  // 윤곽선 + 궤도 고리 (카메라를 향함)
  const circ = []; for (let i = 0; i <= 128; i++) { const a = i / 128 * Math.PI * 2; circ.push(V(Math.cos(a), Math.sin(a), 0)); }
  o.outline = new THREE.Line(new THREE.BufferGeometry().setFromPoints(circ), new THREE.LineBasicMaterial({ color: INK }));
  const orb = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2; orb.push(V(Math.cos(a) * 1.45, 0, Math.sin(a) * 1.45)); }
  o.orbit = new THREE.Line(new THREE.BufferGeometry().setFromPoints(orb), new THREE.LineDashedMaterial({ color: INK, dashSize: .05, gapSize: .06, transparent: true, opacity: .6 }));
  o.orbit.computeLineDistances(); o.orbit.rotation.set(.35, 0, .25);
  o.mats.push(paper, lm, o.outline.material, o.orbit.material);
  o.inner.add(o.ball, o.spin, o.still, o.outline, o.orbit);
  scene.add(o.grp);
  // 카메라를 향한 가상의 판 (선택 박스, 파동용)
  o.wp = (u, v, z = 0) => {
    const c = o.grp.getWorldPosition(V()), s = o.inner.scale.x * o.R;
    const rt = V(1, 0, 0).applyQuaternion(camera.quaternion), up = V(0, 1, 0).applyQuaternion(camera.quaternion), fw = V(0, 0, 1).applyQuaternion(camera.quaternion);
    return c.add(rt.multiplyScalar((u / o.w * 2 - 1) * s)).add(up.multiplyScalar((1 - v / o.h * 2) * s)).add(fw.multiplyScalar(s * 1.02 + z));
  };
  return o;
}
// 점선 (경로, 기둥, 연결선)
function dashLine(n = 2, dash = 5, gap = 7, op = .45) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3));
  const l = new THREE.Line(g, new THREE.LineDashedMaterial({ color: INK, dashSize: dash, gapSize: gap, transparent: true, opacity: op }));
  l.base = op; l.frustumCulled = false; scene.add(l); return l;
}
function setLine(l, pts, alpha = 1) {
  if (!pts || pts.length < 2 || alpha <= 0) { l.visible = false; return; }
  l.visible = true; const p = l.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) { const q = pts[Math.min(i, pts.length - 1)]; p.setXYZ(i, q.x, q.y, q.z); }
  p.needsUpdate = true; l.computeLineDistances(); l.material.opacity = l.base * alpha;
}
// 바닥 그림자 (해칭)
const HATCH = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.save(); x.beginPath(); x.ellipse(128, 128, 124, 124, 0, 0, 7); x.clip();
  x.strokeStyle = '#151515'; x.lineWidth = 2.2;
  for (let k = -300; k < 300; k += 11) { x.beginPath(); x.moveTo(k, 0); x.lineTo(k + 256, 256); x.stroke(); }
  x.restore(); x.beginPath(); x.ellipse(128, 128, 124, 124, 0, 0, 7); x.lineWidth = 2; x.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
})();
function shadow() {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: HATCH, transparent: true, depthWrite: false, opacity: .3 }));
  m.rotation.x = -Math.PI / 2; scene.add(m); return m;
}
function setShadow(m, p, sx, sz, a) {
  if (a <= 0) { m.visible = false; return; }
  m.visible = true; m.position.set(p.x, 1.5, p.z); m.scale.set(sx, sz, 1); m.material.opacity = .32 * a * clamp(1 - p.y / 2600, .25, 1) * WORLD_DIM;
}

// 바닥 모눈
const FLOOR_MATS = [];
(function floorGrid() {
  const minor = [], major = [];
  for (let x = -3000; x <= 9000; x += 100) (x % 500 === 0 ? major : minor).push(V(x, 0, -3500), V(x, 0, 4500));
  for (let z = -3500; z <= 4500; z += 100) (z % 500 === 0 ? major : minor).push(V(-3000, 0, z), V(9000, 0, z));
  const a = new THREE.LineBasicMaterial({ color: '#8E8F8A', transparent: true, opacity: .16 });
  const b = new THREE.LineBasicMaterial({ color: '#6E6F6A', transparent: true, opacity: .34 });
  a.base = .16; b.base = .34; FLOOR_MATS.push(a, b);
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(minor), a));
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(major), b));
  // 교차점 십자
  const cr = [];
  for (let x = -3000; x <= 9000; x += 500) for (let z = -3500; z <= 4500; z += 500) cr.push(V(x - 22, 1, z), V(x + 22, 1, z), V(x, 1, z - 22), V(x, 1, z + 22));
  const c = new THREE.LineBasicMaterial({ color: INK, transparent: true, opacity: .7 }); c.base = .7; FLOOR_MATS.push(c);
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(cr), c));
})();
const FLOOR = { kind: 'floor', w: 0, h: 0, wp: (u, v, z = 0) => V(u, z, v) };
