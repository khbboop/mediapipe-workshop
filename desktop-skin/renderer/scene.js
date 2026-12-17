// 배경 장면 (SVG) — 레트로 애니메이션 배경 느낌
// 1920x1080 기준으로 그리고 화면 크기에 맞춰 늘어나요.
// 하늘색 · 구름색 · 노을빛 · 해 · 달 · 밤 불빛 · 눈은 update 함수들이 시간에 맞춰 바꿔요.

const W = 1920, H = 1080;
const INK = '#141414';      // 선 색: 뚜렷한 검정
const SW = 2;               // 선 굵기: 모든 선을 같은 굵기로

// ---------- 작은 도우미 ----------
const pts = a => a.map(p => p.join(',')).join(' ');
const poly = (p, fill, extra = '') => `<polygon points="${pts(p)}" fill="${fill}" stroke="${INK}" stroke-width="${SW}" stroke-linejoin="round" ${extra}/>`;
const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${INK}" stroke-width="${SW}" ${extra}/>`;
const line = (x1, y1, x2, y2, c = INK, w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

// 창문은 낮 유리 + 밤 불빛 두 벌로 그려요
const WINS = [];
function glass(x, y, w, h, opts = {}) {
  WINS.push([x, y, w, h, !!opts.split]);
  const mull = opts.split ? line(x + w / 2, y, x + w / 2, y + h, INK, 2.5) : '';
  const streak = `<polygon class="reflect" points="${pts([[x + w * 0.15, y + h], [x + w * 0.45, y], [x + w * 0.6, y], [x + w * 0.3, y + h]])}"/>`;
  return `<g>${rect(x, y, w, h, 'var(--glass)', 'class="win"')}${streak}${mull}</g>`;
}

// 종이 질감
const PAPER = `
  <filter id="paper" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.25  0 0 0 0.55 0"/>
  </filter>
  <filter id="blotch" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="9" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.35 -0.08"/>
  </filter>
  <filter id="to-black"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="2.2"/></filter>
  <filter id="halo" x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur stdDeviation="16"/>
  </filter>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="7" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>`;

// ---------- 구름 (납작한 애니메이션 구름) ----------
function cloud(x, y, s, d) {
  return `<g class="cloud" transform="translate(${x} ${y}) scale(${s})">
    <path class="cloud-body" d="${d}"/>
  </g>`;
}
const CLOUD_A = 'M-150,10 C-150,-8 -120,-14 -100,-10 C-92,-30 -50,-34 -30,-22 C-10,-40 40,-38 52,-20 C80,-30 120,-22 128,-4 C152,-4 160,14 140,22 C100,30 -100,30 -140,24 C-156,22 -158,16 -150,10Z';
const CLOUD_B = 'M-90,8 C-96,-6 -70,-14 -52,-10 C-40,-26 0,-26 14,-14 C34,-24 76,-18 80,-2 C96,2 92,16 74,18 C30,22 -40,22 -78,18 C-94,16 -96,12 -90,8Z';
const CLOUD_C = 'M-190,14 C-200,-6 -160,-20 -120,-14 C-100,-40 -40,-44 -10,-30 C20,-52 90,-50 110,-28 C150,-40 200,-24 196,0 C220,6 214,24 186,26 C120,34 -120,34 -170,28 C-196,26 -200,20 -190,14Z';

// ---------- 별 ----------
function stars() {
  let s = '', seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 80; i++) {
    const x = rnd() * W, y = rnd() * 520, r = 0.8 + rnd() * 1.8;
    s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity="${(0.4 + rnd() * 0.6).toFixed(2)}"/>`;
  }
  return s;
}

// ---------- 뒤쪽 건물들 ----------
function backBuildings() {
  let s = '';
  // 왼쪽 아파트
  s += rect(330, 290, 260, 420, '#b8b3f2');
  s += rect(310, 260, 70, 50, '#a8a1ec');
  s += line(330, 238, 330, 260); s += line(352, 238, 352, 260);
  for (let y = 320; y < 700; y += 46) {
    s += `<rect x="400" y="${y}" width="190" height="20" fill="#a19ae8"/>`;
    s += line(400, y + 20, 590, y + 20, '#7f77d8', 2);
  }
  for (let y = 330; y < 700; y += 46) s += `<rect x="345" y="${y}" width="36" height="24" fill="var(--far-glass)" stroke="${INK}" stroke-width="2"/>`;
  // 가운데 왼쪽 파란 지붕 집
  s += rect(520, 430, 250, 200, '#e8edfb');
  s += poly([[495, 432], [795, 432], [760, 390], [530, 390]], '#2f7be6');
  s += rect(560, 470, 60, 44, 'var(--far-glass)');
  s += rect(560, 540, 190, 40, '#d5dcf3');
  // 오른쪽 연두 건물
  s += rect(1290, 400, 330, 300, '#d3e3fc');
  s += rect(1270, 380, 370, 28, '#a6c5f4');
  s += rect(1380, 330, 100, 54, '#bed3f7');
  s += rect(1405, 300, 36, 34, '#9fbbec');
  s += rect(1340, 440, 110, 70, 'var(--far-glass)');
  s += line(1395, 440, 1395, 510, INK, 2);
  s += rect(1480, 440, 110, 70, 'var(--far-glass)');
  s += `<rect class="snow" x="1266" y="372" width="378" height="12" rx="6"/>`;
  s += `<rect class="snow" x="306" y="252" width="78" height="10" rx="5"/>`;
  s += `<rect class="snow" x="326" y="282" width="268" height="10" rx="5"/>`;
  s += `<polygon class="snow" points="${pts([[528, 392], [762, 392], [770, 402], [520, 402]])}"/>`;
  return s;
}

// ---------- 나무 띠 (뒤쪽 숲) ----------
// ---------- 먼 산 · 언덕 · 나무 덩어리 ----------
function wave(points, base) {
  let d = `M${points[0][0]},${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1], [x1, y1] = points[i];
    d += ` C${x0 + (x1 - x0) * 0.5},${y0} ${x0 + (x1 - x0) * 0.5},${y1} ${x1},${y1}`;
  }
  return d + ` L${W},${base} L0,${base}Z`;
}
function treeBlob(x, y, r) {
  const c = [[0, 0, 1], [-0.75, 0.35, 0.7], [0.75, 0.35, 0.7], [-0.35, -0.5, 0.6], [0.4, -0.45, 0.62]];
  let s = c.map(([dx, dy, k]) => `<circle cx="${x + dx * r}" cy="${y + dy * r}" r="${k * r}" fill="var(--tree)" stroke="${INK}" stroke-width="${SW}"/>`).join('');
  s += c.map(([dx, dy, k]) => `<circle cx="${x + dx * r}" cy="${y + dy * r}" r="${k * r - 1.5}" fill="var(--tree)"/>`).join('');
  s += `<ellipse cx="${x - r * 0.2}" cy="${y - r * 0.5}" rx="${r * 0.45}" ry="${r * 0.22}" fill="var(--tree-hi)"/>`;
  s += `<ellipse cx="${x + r * 0.55}" cy="${y}" rx="${r * 0.28}" ry="${r * 0.14}" fill="var(--tree-hi)"/>`;
  s += `<ellipse class="snow" cx="${x - r * 0.1}" cy="${y - r * 0.85}" rx="${r * 0.55}" ry="${r * 0.2}"/>`;
  return s;
}
function landscape() {
  let s = '';
  // 먼 산 (두 겹)
  s += `<path d="${wave([[0, 640], [180, 590], [380, 630], [560, 575], [760, 620], [980, 600], [1200, 560], [1420, 610], [1640, 570], [1920, 620]], 760)}" fill="var(--mtn-1)" stroke="${INK}" stroke-width="${SW}"/>`;
  s += `<path d="${wave([[0, 680], [240, 640], [470, 675], [700, 645], [940, 670], [1180, 640], [1420, 665], [1680, 635], [1920, 665]], 780)}" fill="var(--mtn-2)" stroke="${INK}" stroke-width="${SW}"/>`;
  // 언덕 (두 겹 + 풀 줄무늬)
  s += `<path d="${wave([[0, 735], [300, 700], [620, 728], [960, 705], [1280, 728], [1600, 700], [1920, 725]], 880)}" fill="var(--hill-1)" stroke="${INK}" stroke-width="${SW}"/>`;
  s += `<path d="${wave([[0, 790], [360, 765], [760, 788], [1160, 768], [1560, 790], [1920, 770]], 880)}" fill="var(--hill-2)" stroke="${INK}" stroke-width="${SW}"/>`;
  s += [[120, 760], [420, 748], [1380, 748], [1700, 756]].map(([x, y]) => `<path d="M${x},${y} q40,-10 80,0" fill="none" stroke="var(--hill-line)" stroke-width="${SW}" stroke-linecap="round"/>`).join('');
  s += [[260, 808], [600, 812], [1300, 806], [1760, 812]].map(([x, y]) => `<path d="M${x},${y} q30,-8 60,0" fill="none" stroke="var(--hill-line)" stroke-width="${SW}" stroke-linecap="round"/>`).join('');
  // 나무 덩어리
  s += treeBlob(90, 740, 46) + treeBlob(230, 760, 34) + treeBlob(1700, 735, 50) + treeBlob(1840, 760, 38) + treeBlob(1560, 770, 30);
  return s;
}
function street() {
  let s = '';
  // 인도 (보도블록) + 연석
  s += `<rect x="0" y="872" width="${W}" height="34" fill="var(--walk)" stroke="${INK}" stroke-width="${SW}"/>`;
  for (let x = 0; x < W; x += 64) s += line(x, 872, x, 906, 'var(--walk-line)', SW);
  s += `<rect x="0" y="906" width="${W}" height="10" fill="var(--curb)" stroke="${INK}" stroke-width="${SW}"/>`;
  // 도로
  s += `<rect x="0" y="916" width="${W}" height="${H - 916}" fill="var(--road)"/>`;
  s += [[180, 960], [520, 1010], [860, 975], [1240, 1020], [1560, 965], [1800, 1000]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="10" ry="3" fill="var(--road-dot)"/>`).join('');
  return s;
}

function treeLine() {
  // 뭉게뭉게한 윗선
  let d = 'M0,640';
  const bumps = [[0, 620], [90, 560], [190, 590], [260, 520], [360, 560], [470, 530], [560, 580], [700, 560], [820, 590], [960, 600],
    [1080, 580], [1180, 560], [1250, 520], [1330, 540], [1440, 520], [1560, 510], [1660, 540], [1760, 520], [1860, 560], [1920, 540]];
  for (let i = 1; i < bumps.length; i++) {
    const [x0, y0] = bumps[i - 1], [x1, y1] = bumps[i];
    d += ` Q${(x0 + x1) / 2},${Math.min(y0, y1) - 40} ${x1},${y1}`;
  }
  d += ` L1920,760 L0,760Z`;
  let s = `<path d="${d}" fill="var(--trees)" stroke="${INK}" stroke-width="2.5"/>`;
  // 밝은 잎 덩어리
  const hi = [[120, 590], [300, 560], [520, 580], [1210, 580], [1380, 560], [1600, 550], [1800, 570]];
  s += hi.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="60" ry="24" fill="var(--trees-hi)"/>`).join('');
  return s;
}

// ---------- 둥근 관목 ----------
function shrub(x, y, r) {
  const c = [[0, 0, 1], [-0.62, 0.3, 0.72], [0.62, 0.3, 0.72], [-0.3, -0.45, 0.62], [0.32, -0.42, 0.6]];
  let s = c.map(([dx, dy, k]) => `<circle cx="${x + dx * r}" cy="${y + dy * r}" r="${k * r}" fill="#37ad35" stroke="${INK}" stroke-width="2.5"/>`).join('');
  s += c.map(([dx, dy, k]) => `<circle cx="${x + dx * r}" cy="${y + dy * r}" r="${k * r * 0.92}" fill="#37ad35"/>`).join('');
  s += `<ellipse cx="${x - r * 0.15}" cy="${y - r * 0.45}" rx="${r * 0.55}" ry="${r * 0.28}" fill="#73d65e"/>`;
  s += `<ellipse cx="${x + r * 0.45}" cy="${y - r * 0.05}" rx="${r * 0.3}" ry="${r * 0.16}" fill="#73d65e"/>`;
  s += `<path d="M${x - r * 1.2},${y + r * 0.7} Q${x},${y + r * 0.95} ${x + r * 1.2},${y + r * 0.7}" fill="#24862a"/>`;
  s += `<ellipse class="snow" cx="${x - r * 0.1}" cy="${y - r * 0.72}" rx="${r * 0.6}" ry="${r * 0.22}"/>`;
  s += `<ellipse class="snow" cx="${x + r * 0.7}" cy="${y - r * 0.1}" rx="${r * 0.35}" ry="${r * 0.14}"/>`;
  s += `<ellipse class="snow" cx="${x - r * 0.75}" cy="${y - r * 0.1}" rx="${r * 0.35}" ry="${r * 0.14}"/>`;
  return s;
}

// ---------- 측백나무 ----------
function cypress(x, base, h, w) {
  const top = base - h;
  const d = `M${x},${top} C${x + w * 0.6},${top + h * 0.15} ${x + w * 0.75},${top + h * 0.6} ${x + w * 0.5},${base}
    L${x - w * 0.5},${base} C${x - w * 0.75},${top + h * 0.6} ${x - w * 0.6},${top + h * 0.15} ${x},${top}Z`;
  let s = `<path d="${d}" fill="#279a48" stroke="${INK}" stroke-width="2.5"/>`;
  for (let i = 1; i < 6; i++) {
    const y = top + h * i / 6;
    s += `<path d="M${x - w * 0.35},${y} q${w * 0.2},-${h * 0.05} ${w * 0.35},0" fill="none" stroke="#1b7334" stroke-width="2"/>`;
    s += `<path d="M${x + w * 0.05},${y + h * 0.06} q${w * 0.15},-${h * 0.04} ${w * 0.3},0" fill="none" stroke="#5cc96c" stroke-width="2"/>`;
  }
  s += `<path class="snow" d="M${x},${top - 2} C${x + w * 0.3},${top + h * 0.05} ${x + w * 0.35},${top + h * 0.12} ${x + w * 0.3},${top + h * 0.16} Q${x},${top + h * 0.1} ${x - w * 0.3},${top + h * 0.16} C${x - w * 0.35},${top + h * 0.12} ${x - w * 0.3},${top + h * 0.05} ${x},${top - 2}Z"/>`;
  return s;
}

// ---------- 시계 (지붕 시계 · 내 그림 시계가 같이 써요) ----------
function clockFace() {
  return `
    <circle r="31" fill="#ffffff" stroke="${INK}" stroke-width="4"/>
    <circle r="25" fill="none" stroke="#e2d6bd" stroke-width="2"/>
    ${[...Array(12)].map((_, i) => {
      const a = i * Math.PI / 6, r1 = i % 3 === 0 ? 19 : 22;
      return line((Math.sin(a) * r1).toFixed(1), (-Math.cos(a) * r1).toFixed(1), (Math.sin(a) * 25).toFixed(1), (-Math.cos(a) * 25).toFixed(1), INK, i % 3 === 0 ? 2.8 : 1.3);
    }).join('')}
    <line class="hand-h" x1="0" y1="2" x2="0" y2="-14" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
    <line class="hand-m" x1="0" y1="3" x2="0" y2="-21" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
    <circle r="3" fill="#ee3b2e" stroke="${INK}" stroke-width="1.5"/>`;
}

// ---------- 집 ----------
function tiles(x0, x1, y0, y1, slopeL, slopeR, step) {
  // 기와 줄무늬
  let s = '';
  for (let y = y0 + step; y < y1 - 2; y += step) {
    const t = (y - y0) / (y1 - y0);
    const a = x0 + slopeL * (1 - t), b = x1 - slopeR * (1 - t);
    s += line(a + 4, y, b - 4, y, '#c4281f', 2);
  }
  return s;
}

function house() {
  let s = '';

  // 2층 몸체
  s += rect(780, 360, 440, 210, '#fbf9f3');
  s += `<rect x="780" y="360" width="440" height="22" fill="#000" opacity=".12"/>`; // 처마 그림자
  // 셔터 박스 + 2층 큰 창
  s += rect(820, 396, 58, 96, '#eceaf2');
  for (let y = 404; y < 490; y += 8) s += line(824, y, 874, y, '#a9a7b8', 1.5);
  s += glass(896, 398, 170, 90, { split: true });
  s += rect(890, 392, 182, 8, '#e6e2da');
  // 2층 작은 세로 창
  s += glass(1120, 400, 46, 100);
  // 2층 처마 홈통
  s += `<rect x="1214" y="378" width="10" height="190" fill="#e0483c" stroke="${INK}" stroke-width="2"/>`;

  // 발코니
  s += rect(812, 486, 290, 78, '#f3efe7');
  s += `<rect x="812" y="486" width="290" height="10" fill="#000" opacity=".08"/>`;
  s += rect(880, 496, 160, 52, 'none');
  for (let x = 892; x < 1040; x += 12) s += line(x, 500, x, 546, INK, 2);
  s += `<circle cx="830" cy="548" r="4" fill="${INK}"/><circle cx="1084" cy="548" r="4" fill="${INK}"/>`;

  // 2층 지붕 (모임지붕)
  s += poly([[690, 370], [1300, 370], [1150, 248], [840, 248]], '#ee3b2e');
  s += tiles(690, 1300, 248, 370, 150, 150, 16);
  s += poly([[690, 370], [1300, 370], [1294, 382], [696, 382]], '#c22a20');
  s += line(840, 248, 1150, 248, INK, 4);
  s += `<polygon class="snow" points="${pts([[836, 244], [1154, 244], [1302, 366], [1290, 372], [1146, 262], [844, 262], [700, 372], [688, 366]])}"/>`;

  // 안테나
  s += line(985, 248, 985, 150, INK, 3);
  s += line(940, 160, 1040, 152, INK, 3);
  for (let i = 0; i < 7; i++) s += line(950 + i * 13, 152 - i * 0.8, 950 + i * 13, 168 - i * 0.8, INK, 2);
  s += line(1040, 152, 1050, 138, INK, 2.5);

  // 지붕 시계 (실제 시간에 맞춰 움직여요)
  s += `<g id="roof-clock" transform="translate(995 312)">${clockFace()}</g>`;

  // 1층 몸체
  s += rect(620, 640, 690, 210, '#fbf9f3');
  s += `<rect x="620" y="640" width="690" height="26" fill="#000" opacity=".13"/>`;
  // 1층 창 (보라색 윗창 + 큰 유리)
  s += rect(700, 660, 92, 82, '#eceaf2');
  for (let y = 668; y < 740; y += 8) s += line(704, y, 788, y, '#a9a7b8', 1.5);
  s += rect(808, 660, 200, 24, '#5b6ee6');
  s += line(908, 660, 908, 684, INK, 2);
  s += glass(808, 690, 200, 120, { split: true });
  // 현관
  s += rect(1046, 660, 110, 24, '#5b6ee6');
  s += rect(1060, 690, 82, 160, '#d0813b');
  s += rect(1072, 706, 58, 128, 'none', 'stroke-width="2"');
  s += `<rect x="1084" y="774" width="34" height="6" fill="${INK}"/><circle cx="1128" cy="770" r="4" fill="#e8c35a" stroke="${INK}" stroke-width="1.5"/>`;
  s += glass(1166, 690, 36, 160);
  s += `<circle cx="1036" cy="716" r="7" fill="#f4efe4" stroke="${INK}" stroke-width="2"/>`; // 현관등
  // 1층 지붕 (차양 지붕)
  s += poly([[540, 650], [1380, 650], [1290, 560], [630, 560]], '#ee3b2e');
  s += tiles(540, 1380, 560, 650, 90, 90, 15);
  s += poly([[540, 650], [1380, 650], [1374, 662], [546, 662]], '#c22a20');
  s += `<polygon class="snow" points="${pts([[626, 556], [1294, 556], [1384, 646], [1372, 652], [1288, 570], [632, 570], [548, 652], [536, 646]])}"/>`;
  // 왼쪽 처마 홈통
  s += `<path d="M560,662 L560,690 L600,700" fill="none" stroke="#e0483c" stroke-width="7" stroke-linecap="round"/>`;
  return s;
}

// ---------- 차고 (지붕 + 격자 대문) ----------
function carport() {
  let s = '';
  // 기둥 · 곡선 받침
  for (const x of [1300, 1520]) {
    s += `<rect x="${x - 5}" y="642" width="10" height="210" fill="#e9ebf2" stroke="${INK}" stroke-width="2"/>`;
    s += `<path d="M${x},660 Q${x - 60},600 ${x - 130},592" fill="none" stroke="#e9ebf2" stroke-width="6"/>`;
    s += `<path d="M${x},660 Q${x - 60},600 ${x - 130},592" fill="none" stroke="${INK}" stroke-width="1.6"/>`;
  }
  // 반투명 지붕
  s += poly([[1250, 600], [1540, 610], [1540, 626], [1250, 616]], '#dfe9f7');
  s += `<polygon points="${pts([[1252, 616], [1538, 626], [1538, 660], [1252, 640]])}" fill="#ffffff" opacity=".18"/>`;
  s += `<polygon class="snow" points="${pts([[1248, 600], [1542, 610], [1542, 600], [1400, 592], [1248, 594]])}"/>`;
  // 차고 안쪽 그림자
  s += `<rect x="1305" y="660" width="210" height="190" fill="#5c5560" opacity=".35"/>`;
  // 격자 대문
  s += rect(1318, 740, 196, 112, 'none', 'stroke="#d09a4a" stroke-width="4"');
  let lattice = '';
  for (let x = 1290; x < 1540; x += 22) {
    lattice += line(x, 852, x + 110, 740, '#e0aa56', 3);
    lattice += line(x, 740, x + 110, 852, '#e0aa56', 3);
  }
  s += `<clipPath id="gate"><rect x="1318" y="740" width="196" height="112"/></clipPath><g clip-path="url(#gate)">${lattice}</g>`;
  s += `<rect x="1318" y="736" width="196" height="8" fill="#d09a4a" stroke="${INK}" stroke-width="1.5"/>`;
  return s;
}

// ---------- 블록 담장 · 생울타리 · 벽돌 기둥 ----------
function wall() {
  let s = '';
  const x0 = 440, x1 = 1040, top = 790, bot = 862;
  // 생울타리 (담장 위로 보이는 부분)
  s += rect(500, 748, 250, 54, '#37ad35', 'rx="6"');
  s += rect(790, 748, 230, 54, '#37ad35', 'rx="6"');
  for (let x = 512; x < 1010; x += 18) if (x < 740 || x > 800) s += `<path d="M${x},758 q6,-6 12,0" fill="none" stroke="#73d65e" stroke-width="3"/>`;
  s += `<rect class="snow" x="498" y="740" width="254" height="14" rx="7"/><rect class="snow" x="788" y="740" width="234" height="14" rx="7"/>`;
  // 블록 담장
  s += rect(x0, top, x1 - x0, bot - top, '#f7dc80');
  for (let y = top + 36; y < bot; y += 36) s += line(x0, y, x1, y, '#d6b24f', 2);
  let row = 0;
  for (let y = top; y < bot; y += 36, row++) {
    for (let x = x0 + (row % 2 ? 40 : 0); x < x1; x += 80) s += line(x, y, x, Math.min(y + 36, bot), '#d6b24f', 2);
  }
  // 담장 위 기둥 블록 (올라온 부분)
  for (const x of [440, 750, 1000]) {
    s += rect(x, 744, 40, 50, '#f7dc80');
    s += line(x, 768, x + 40, 768, '#d6b24f', 2);
  }
  // 담장 왼쪽 옆면 (입체)
  s += poly([[440, 744], [410, 760], [410, 872], [440, 862]], '#e5c564');
  s += `<rect x="${x0}" y="${top}" width="${x1 - x0}" height="12" fill="#fff" opacity=".18"/>`;
  s += `<rect class="snow" x="${x0 - 4}" y="${top - 6}" width="${x1 - x0 + 8}" height="10" rx="5"/>`;
  for (const x of [440, 750, 1000]) s += `<rect class="snow" x="${x - 3}" y="737" width="46" height="10" rx="5"/>`;

  // 벽돌 대문 기둥
  for (const x of [1040, 1250]) {
    s += rect(x, 728, 58, 134, '#e2533a');
    for (let y = 740; y < 862; y += 12) s += line(x, y, x + 58, y, '#b33a28', 1.5);
    for (let y = 728, r = 0; y < 862; y += 12, r++) s += line(x + (r % 2 ? 14 : 29), y, x + (r % 2 ? 14 : 29), y + 12, '#b33a28', 1.5);
    s += rect(x - 4, 720, 66, 12, '#c94632');
    s += `<rect class="snow" x="${x - 6}" y="712" width="70" height="12" rx="6"/>`;
  }
  // 우편함 · 문패 · 인터폰
  s += rect(1052, 742, 34, 40, '#ee3b2e', 'rx="4"');
  s += line(1058, 754, 1080, 754, INK, 2);
  s += rect(1060, 794, 22, 30, '#f4efe4', 'rx="3"');
  // 대문 사이 계단
  s += rect(1098, 848, 152, 14, '#cfcac6');
  return s;
}

// ---------- 창문에서 은은하게 번지는 빛 ----------
// 흐린 빛 덩어리를 창보다 조금 크게, 옅게 깔고 아래쪽으로 살짝 더 흘려요
function haloLayer(wins) {
  return `<g filter="url(#halo)" style="mix-blend-mode:screen" opacity=".55">${wins.map(([x, y, w, h]) =>
    `<rect x="${x - 8}" y="${y - 6}" width="${w + 16}" height="${h + 14}" rx="10" fill="#ffc861"/>`
    + `<ellipse cx="${x + w / 2}" cy="${y + h + 10}" rx="${w * 0.6}" ry="${Math.min(40, h * 0.35)}" fill="#ffb84a" opacity=".6"/>`).join('')}</g>`;
}

// ---------- 마을버스 (민트색 동글 버스) ----------
// x, y: 버스 몸통 왼쪽 위. 앞쪽(왼쪽)을 보고 서 있어요
function bus(x, y) {
  const w = 300, h = 100;
  let s = `<g class="bus" id="bus">`;
  // 지붕 위 표지판
  s += `<rect x="${x + 120}" y="${y - 18}" width="80" height="20" rx="8" fill="#ffd84a" stroke="${INK}" stroke-width="${SW}"/>`;
  s += `<circle cx="${x + 140}" cy="${y - 8}" r="5" fill="#ff8a3d"/><rect x="${x + 152}" y="${y - 11}" width="36" height="6" rx="3" fill="#ff8a3d"/>`;
  s += `<rect class="snow" x="${x + 116}" y="${y - 24}" width="88" height="9" rx="4"/>`;
  // 몸통
  s += `<path d="M${x + 34},${y} H${x + w - 22} Q${x + w},${y} ${x + w},${y + 22} V${y + h - 8} Q${x + w},${y + h} ${x + w - 8},${y + h} H${x + 8} Q${x},${y + h} ${x},${y + h - 8} V${y + 40} Q${x},${y} ${x + 34},${y}Z" fill="#4fd2b5" stroke="${INK}" stroke-width="${SW}"/>`;
  // 지붕 띠
  s += `<path d="M${x + 34},${y} H${x + w - 22} Q${x + w},${y} ${x + w},${y + 14} H${x + 6} Q${x + 10},${y} ${x + 34},${y}Z" fill="#fff6d6" stroke="${INK}" stroke-width="${SW}"/>`;
  s += `<path class="snow" d="M${x + 30},${y - 6} H${x + w - 20} Q${x + w + 4},${y - 6} ${x + w},${y + 6} H${x + 8} Q${x + 8},${y - 6} ${x + 30},${y - 6}Z"/>`;
  // 앞 유리 · 문
  s += `<path d="M${x + 8},${y + 24} Q${x + 12},${y + 20} ${x + 30},${y + 20} H${x + 44} V${y + 52} H${x + 6}Z" fill="var(--glass)" stroke="${INK}" stroke-width="${SW}"/>`;
  s += `<rect x="${x + 50}" y="${y + 20}" width="38" height="72" rx="4" fill="var(--glass)" stroke="${INK}" stroke-width="${SW}"/>`;
  s += line(x + 69, y + 20, x + 69, y + 92, INK, SW);
  // 동그란 창문
  for (let i = 0; i < 4; i++) {
    const cx = x + 114 + i * 46;
    s += `<rect x="${cx - 18}" y="${y + 22}" width="36" height="32" rx="12" fill="var(--glass)" stroke="${INK}" stroke-width="${SW}"/>`;
    s += `<path d="M${cx - 10},${y + 48} L${cx + 2},${y + 28}" stroke="#fff" stroke-width="${SW}" opacity=".7"/>`;
  }
  // 흰 띠 · 주황 물방울 무늬
  s += `<rect x="${x + 92}" y="${y + 62}" width="${w - 96}" height="12" fill="#fff6d6" stroke="${INK}" stroke-width="${SW}"/>`;
  s += [0, 1, 2, 3, 4].map(i => `<circle cx="${x + 120 + i * 38}" cy="${y + 84}" r="4" fill="#ff8a3d"/>`).join('');
  // 앞 등 · 범퍼
  s += `<circle cx="${x + 12}" cy="${y + 70}" r="7" fill="#ffe27a" stroke="${INK}" stroke-width="${SW}"/>`;
  s += `<rect x="${x - 4}" y="${y + 86}" width="40" height="10" rx="5" fill="#dfe3ea" stroke="${INK}" stroke-width="${SW}"/>`;
  s += `<rect x="${w + x - 28}" y="${y + 86}" width="34" height="10" rx="5" fill="#dfe3ea" stroke="${INK}" stroke-width="${SW}"/>`;
  // 바퀴
  for (const wx of [x + 70, x + w - 62]) {
    s += `<path d="M${wx - 30},${y + h} A30,30 0 0 1 ${wx + 30},${y + h}" fill="#2a8f7a" stroke="${INK}" stroke-width="${SW}"/>`;
    s += `<g class="wheel" style="transform-origin:${wx}px ${y + h + 4}px"><circle cx="${wx}" cy="${y + h + 4}" r="20" fill="#2b2b2b" stroke="${INK}" stroke-width="${SW}"/>`;
    s += `<circle cx="${wx}" cy="${y + h + 4}" r="8" fill="#e6e8ee" stroke="${INK}" stroke-width="${SW}"/></g>`;
  }
  // 그림자
  s += `<ellipse cx="${x + w / 2}" cy="${y + h + 26}" rx="${w / 2 + 10}" ry="5" fill="#000" opacity=".12"/>`;
  return s + `</g>`;
}

// 집 크기: 바닥(960, 884)을 기준으로 줄여요
const HOUSE_SCALE = 0.72;
const HOUSE_T = `translate(960 878) scale(${HOUSE_SCALE}) translate(-960 -884)`;

// 모든 선을 같은 굵기로 (시계 바늘 · 해 테두리만 그대로)
function normalizeStrokes(svg) {
  return svg.replace(/<(line|rect|polygon|path|circle|ellipse)\b([^>]*?)stroke-width="[\d.]+"/g, (m, tag, mid) =>
    /class="hand-|id="sun-ring"/.test(m) ? m : `<${tag}${mid}stroke-width="${SW}"`);
}

// ---------- 장면 전체 ----------
export function buildScene() {
  WINS.length = 0;
  const bg = backBuildings();
  const land = landscape();
  const road = street();
  const h = house();
  const cp = carport();
  const wl = wall();
  // 불빛은 유리 안에만 (번지지 않게), 창틀 선은 그 위에 다시 그려요
  const glow = haloLayer(WINS) + WINS.map(([x, y, w, hh, split]) =>
    `<rect x="${x}" y="${y + 2}" width="${w}" height="${hh - 4}" fill="url(#lamp)"/>`
    + `<rect x="${x}" y="${y + 2}" width="${w}" height="${hh - 4}" fill="url(#lamp-core)"/>`
    + `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="none" stroke="${INK}" stroke-width="${SW}"/>`
    + (split ? line(x + w / 2, y, x + w / 2, y + hh, INK, 2.5) : '')).join('');

  return normalizeStrokes(`
<svg id="scene" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop id="sky-top" offset="0" stop-color="#7cc0ee"/>
      <stop id="sky-mid" offset="0.55" stop-color="#bfe0f3"/>
      <stop id="sky-bot" offset="1" stop-color="#d9eef7"/>
    </linearGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--ground-1)"/>
      <stop offset="1" stop-color="var(--ground-2)"/>
    </linearGradient>
    <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="var(--haze)" stop-opacity="0"/>
      <stop offset="1" stop-color="var(--haze)" stop-opacity=".85"/>
    </linearGradient>
    <radialGradient id="lamp-core" cx=".5" cy=".45" r=".6">
      <stop offset="0" stop-color="#fffbe6" stop-opacity=".75"/>
      <stop offset="1" stop-color="#fffbe6" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="lamp" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#fff0b8"/>
      <stop offset="1" stop-color="#f4c055"/>
    </linearGradient>
    <radialGradient id="sun-glow">
      <stop offset="0" stop-color="#fff4c0" stop-opacity="0.9"/>
      <stop offset="1" stop-color="#fff4c0" stop-opacity="0"/>
    </radialGradient>
    ${PAPER}
  </defs>

  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <g id="stars" opacity="0">${stars()}</g>

  <g id="sun"><circle r="90" fill="url(#sun-glow)"/><circle id="sun-ring" r="30" fill="#ffd84a" stroke="#f2a93b" stroke-width="3"/></g>
  <g id="moon">
    <circle r="70" fill="url(#sun-glow)" opacity="0.45"/>
    <circle r="26" fill="#fff2c4"/>
    <circle cx="11" cy="-7" r="23" fill="#1d2756" id="moon-cut"/>
  </g>

  <g id="clouds">
    ${cloud(420, 150, 1.0, CLOUD_A)}
    ${cloud(740, 230, 0.75, CLOUD_B)}
    ${cloud(1250, 230, 0.45, CLOUD_B)}
    ${cloud(1560, 130, 1.05, CLOUD_C)}
  </g>

  <g id="land">
    ${land}
    <g transform="translate(960 790) scale(0.78) translate(-960 -720)">${bg}</g>
    ${road}
    <!-- 집과 마당: 화면에서 작게 보이도록 줄여요 -->
    <g transform="${HOUSE_T}">
      ${cypress(1600, 862, 330, 70)}
      ${cypress(1680, 862, 260, 60)}
      ${cypress(1540, 862, 220, 54)}
      ${cp}
      ${h}
      <g id="fg">
        ${shrub(560, 712, 60)}
        ${shrub(1022, 724, 40)}
        ${wl}
      </g>
      <!-- 집 아래 바닥 -->
      <polygon points="${pts([[380, 862], [1580, 862], [1610, 884], [350, 884]])}" fill="#e7e2e6" stroke="${INK}" stroke-width="${SW}"/>
    </g>
    ${bus(1330, 790)}
    <!-- 내 스티커 (내 컴퓨터의 그림을 장면에 붙여요) -->
    <g id="stickers"></g>
  </g>

  <!-- 내 그림 배경 (꾸미기에서 고르면 보여요) -->
  <image id="custom-img" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice" style="display:none"/>

  <!-- 내 그림 위에 얹는 시계 -->
  <g id="custom-clock" style="display:none">${clockFace()}</g>

  <!-- 노을 · 새벽 빛 -->
  <rect id="tint" width="${W}" height="${H}" fill="#ffb24a" opacity="0" style="mix-blend-mode:multiply" pointer-events="none"/>
  <!-- 밤 어둠 -->
  <rect id="night-shade" width="${W}" height="${H}" fill="#141a4a" opacity="0" style="mix-blend-mode:multiply" pointer-events="none"/>
  <!-- 밤에 켜지는 창문 불빛 -->
  <mask id="glow-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}">
    <rect width="${W}" height="${H}" fill="#fff"/>
    <g transform="${HOUSE_T}" filter="url(#to-black)"><use href="#fg"/></g>
  </mask>
  <g id="window-glow" opacity="0" mask="url(#glow-mask)"><g transform="${HOUSE_T}">${glow}</g></g>
  <!-- 내 그림: 밤에 켜지는 창문 불빛 (직접 그린 네모) -->
  <g id="custom-glow" opacity="0" pointer-events="none"></g>
  <!-- 내 그림: 자리 맞추기 화면에서 보이는 테두리 -->
  <g id="custom-edit" style="display:none"></g>
  <!-- 쌓인 눈 -->
  <path id="snow-bank" class="snow" d=""/>
</svg>`);
}

// ---------- 시간에 따른 하늘 ----------
// [시각, 위, 가운데, 아래, 구름색, 노을빛 세기, 밤 정도]
const SKY = [
  [0, '#121840', '#1f2558', '#2d2f62', '#2b3166', 0, 1],
  [4.5, '#141b48', '#232a60', '#33366c', '#2e346a', 0, 1],
  [6, '#7f86e0', '#b7a8e6', '#f4c3cf', '#ffffff', 0.08, 0.2],
  [7.5, '#3d9cf0', '#7fc2f7', '#bfe3ff', '#ffffff', 0, 0],
  [16, '#3d9cf0', '#7fc2f7', '#bfe3ff', '#ffffff', 0, 0],
  [17.3, '#8e8ae0', '#c9a6dc', '#f6b8b0', '#ffffff', 0.1, 0],     // 노을 (노랑 → 주황)
  [18.4, '#6c62c4', '#d98aa8', '#f4a27e', '#e8d8f0', 0.18, 0.3],
  [19.6, '#1a2256', '#2c2f68', '#3b3f7e', '#30356c', 0, 0.9],
  [24, '#121840', '#1f2558', '#2d2f62', '#2b3166', 0, 1],
];

function hex(c) { return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); }
function mix(a, b, t) {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

export function skyAt(h) {
  for (let i = 0; i < SKY.length - 1; i++) {
    const a = SKY[i], b = SKY[i + 1];
    if (h >= a[0] && h <= b[0]) {
      const t = (h - a[0]) / (b[0] - a[0]);
      return {
        top: mix(a[1], b[1], t), mid: mix(a[2], b[2], t), bot: mix(a[3], b[3], t),
        cloud: mix(a[4], b[4], t), tint: a[5] + (b[5] - a[5]) * t, night: a[6] + (b[6] - a[6]) * t,
      };
    }
  }
  const a = SKY[0];
  return { top: a[1], mid: a[2], bot: a[3], cloud: a[4], tint: 0, night: 1 };
}

const $ = id => document.getElementById(id);

// h: 0~24 (소수점 포함)
export function updateSky(h) {
  const s = skyAt(h);
  $('sky-top').setAttribute('stop-color', s.top);
  $('sky-mid').setAttribute('stop-color', s.mid);
  $('sky-bot').setAttribute('stop-color', s.bot);
  $('moon-cut').setAttribute('fill', s.top);
  document.querySelectorAll('.cloud-body').forEach(c => c.setAttribute('fill', s.cloud));
  $('stars').setAttribute('opacity', (Math.max(0, s.night - 0.3) / 0.7).toFixed(2));
  $('tint').setAttribute('opacity', s.tint.toFixed(3));
  $('night-shade').setAttribute('opacity', (s.night * 0.55).toFixed(3));
  const glowOp = Math.max(0, (s.night - 0.15) / 0.85).toFixed(3);
  $('window-glow').setAttribute('opacity', glowOp);
  $('custom-glow').setAttribute('opacity', glowOp);

  // 해: 6시 왼쪽에서 떠서 18시 반 오른쪽으로 짐
  const sunT = (h - 6) / 12.5;
  const sun = $('sun');
  if (sunT >= 0 && sunT <= 1) {
    const x = 140 + sunT * (W - 280);
    const y = 600 - Math.sin(sunT * Math.PI) * 500;
    sun.setAttribute('transform', `translate(${x.toFixed(0)} ${y.toFixed(0)})`);
    sun.style.display = '';
  } else sun.style.display = 'none';

  // 달: 18시 반에 떠서 6시에 짐
  const mh = h >= 18.5 ? h - 18.5 : h + 5.5;
  const moonT = mh / 11.5;
  const moon = $('moon');
  if (moonT >= 0 && moonT <= 1 && s.night > 0.2) {
    const x = 140 + moonT * (W - 280);
    const y = 540 - Math.sin(moonT * Math.PI) * 420;
    moon.setAttribute('transform', `translate(${x.toFixed(0)} ${y.toFixed(0)})`);
    moon.style.display = '';
    moon.style.opacity = Math.min(1, (s.night - 0.2) / 0.5);
  } else moon.style.display = 'none';
}

export function updateClock(d) {
  const m = d.getMinutes() + d.getSeconds() / 60;
  const hr = (d.getHours() % 12) + m / 60;
  document.querySelectorAll('.hand-m').forEach(e => e.setAttribute('transform', `rotate(${m * 6})`));
  document.querySelectorAll('.hand-h').forEach(e => e.setAttribute('transform', `rotate(${hr * 30})`));
}

// 내 그림 배경: url이 있으면 장면 대신 그 그림을 보여 줘요
// 스티커: list = [{ src, x, y, w, h }] (장면 좌표). editing이면 테두리를 보여 줘요
export function updateStickers(list, editing, hideBus) {
  $('bus').style.display = hideBus ? 'none' : '';
  $('stickers').innerHTML = (list || []).map((st, i) =>
    `<image class="sticker" data-i="${i}" href="${String(st.noWhite && st.cut ? st.cut : st.src).replace(/"/g, '&quot;')}" x="${st.x}" y="${st.y}" width="${st.w}" height="${st.h}" preserveAspectRatio="xMidYMid meet"${st.flip ? ` transform="translate(${2 * st.x + st.w} 0) scale(-1 1)"` : ''}/>`
    + (editing ? `<rect class="sticker-box" data-i="${i}" x="${st.x}" y="${st.y}" width="${st.w}" height="${st.h}" fill="#fff" fill-opacity=".01" stroke="#e8573c" stroke-width="3" stroke-dasharray="8 5"/>` : '')).join('');
}

export function setCustomImage(url) {
  const img = $('custom-img');
  if (url) { img.setAttribute('href', url); img.style.display = ''; }
  else { img.removeAttribute('href'); img.style.display = 'none'; }
  // 내 그림에서는 기본 장면의 불빛 대신 직접 그린 불빛을 써요
  $('window-glow').style.display = url ? 'none' : '';
  $('custom-glow').style.display = url ? '' : 'none';
  if (!url) { $('custom-clock').style.display = 'none'; $('custom-edit').style.display = 'none'; }
}

// 내 그림 위 불빛 · 시계 자리
// spots = { windows: [[x, y, w, h], ...], clock: { x, y, r } | null }  (1920x1080 장면 좌표)
// editing이면 테두리 · 번호를 보여 줘요
export function updateCustomSpots(spots, editing) {
  const wins = spots?.windows || [];
  $('custom-glow').innerHTML = wins.map(([x, y, w, h]) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#lamp)" opacity=".9"/>`
    + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#lamp-core)"/>`).join('');
  $('custom-glow').innerHTML = haloLayer(wins) + $('custom-glow').innerHTML;
  const c = spots?.clock, clock = $('custom-clock');
  if (c && $('custom-img').style.display !== 'none') {
    clock.style.display = '';
    clock.setAttribute('transform', `translate(${c.x} ${c.y}) scale(${c.r / 31})`);
  } else clock.style.display = 'none';
  const ed = $('custom-edit');
  ed.style.display = editing ? '' : 'none';
  ed.innerHTML = !editing ? '' : wins.map(([x, y, w, h], i) => `
    <rect class="spot" data-i="${i}" x="${x}" y="${y}" width="${w}" height="${h}" fill="#ffd56b" fill-opacity=".35" stroke="#e8573c" stroke-width="3" stroke-dasharray="8 5"/>`).join('')
    + (c ? `<circle class="spot-clock" cx="${c.x}" cy="${c.y}" r="${c.r + 6}" fill="none" stroke="#e8573c" stroke-width="3" stroke-dasharray="8 5"/>` : '')
    + `<rect id="draft" fill="#ffd56b" fill-opacity=".35" stroke="#e8573c" stroke-width="3" style="display:none"/>`;
}

// 겨울: progress 0~1 (켜 둔 시간 / 45분)
export function updateSnowBank(progress) {
  const p = Math.max(0, Math.min(1, progress));
  const base = H - 10 - p * 80;
  let d = `M0,${H} L0,${base}`;
  const n = 16;
  for (let i = 0; i < n; i++) {
    const x0 = (i / n) * W, x1 = ((i + 1) / n) * W;
    const bump = 6 + p * 18;
    d += ` Q${((x0 + x1) / 2).toFixed(0)},${(base - bump).toFixed(0)} ${x1.toFixed(0)},${base.toFixed(0)}`;
  }
  d += ` L${W},${H}Z`;
  $('snow-bank').setAttribute('d', p > 0.02 ? d : '');
}
