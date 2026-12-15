// 배경 장면 (SVG). 1920x1080 기준으로 그리고 화면 크기에 맞춰 늘어나요.
// 하늘색·해·달·밤 불빛·눈은 update()가 시간에 맞춰 바꿔요.

const W = 1920, H = 1080;
const INK = '#3d3550';

// 창문 위치 [x, y, w, h] — 낮에는 하늘빛, 밤에는 노란 불빛이 켜져요
const WINDOWS = [
  [880, 492, 180, 60],   // 2층 큰 창
  [1078, 495, 42, 52],   // 2층 작은 창
  [760, 688, 140, 86],   // 1층 거실 창
  [930, 688, 120, 86],   // 1층 부엌 창
  [445, 300, 34, 28], [495, 300, 34, 28], [445, 350, 34, 28], [495, 350, 34, 28], // 왼쪽 빌딩
  [445, 400, 34, 28], [495, 400, 34, 28], [445, 450, 34, 28], [495, 450, 34, 28],
  [1340, 430, 40, 30], [1400, 430, 40, 30], [1340, 490, 40, 30], [1400, 490, 40, 30], // 오른쪽 빌딩
];

function windowRects(cls) {
  return WINDOWS.map(([x, y, w, h]) =>
    `<rect class="${cls}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`).join('');
}

function cloud(x, y, s, cls) {
  return `<g class="cloud ${cls}" transform="translate(${x} ${y}) scale(${s})">
    <ellipse cx="0" cy="0" rx="70" ry="26" fill="#fff"/>
    <ellipse cx="-34" cy="-10" rx="34" ry="24" fill="#fff"/>
    <ellipse cx="22" cy="-18" rx="40" ry="30" fill="#fff"/>
    <ellipse cx="0" cy="6" rx="78" ry="14" fill="#e9f1ff"/>
  </g>`;
}

function stars() {
  let s = '';
  let seed = 7;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  for (let i = 0; i < 70; i++) {
    const x = rnd() * W, y = rnd() * 520, r = 0.8 + rnd() * 1.8;
    s += `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${r.toFixed(1)}" fill="#fff" opacity="${(0.5 + rnd() * 0.5).toFixed(2)}"/>`;
  }
  return s;
}

function pine(x, y, s) {
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <rect x="-6" y="0" width="12" height="30" fill="#8a5a3c"/>
    <polygon points="0,-150 -38,-40 38,-40" fill="#2f8f5b" stroke="${INK}" stroke-width="2"/>
    <polygon points="0,-110 -48,10 48,10" fill="#2f8f5b" stroke="${INK}" stroke-width="2"/>
    <polygon class="snow" points="0,-152 -22,-88 -8,-96 0,-86 10,-98 22,-88"/>
    <polygon class="snow" points="-30,-48 -12,-40 0,-50 14,-40 30,-48 20,-62 -20,-62"/>
  </g>`;
}

function bush(x, y, r) {
  return `<g>
    <circle cx="${x}" cy="${y}" r="${r}" fill="#5cb85c" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="${x - r * 0.6}" cy="${y + r * 0.25}" r="${r * 0.7}" fill="#5cb85c" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="${x + r * 0.6}" cy="${y + r * 0.25}" r="${r * 0.7}" fill="#5cb85c" stroke="${INK}" stroke-width="2.5"/>
    <ellipse class="snow" cx="${x}" cy="${y - r * 0.7}" rx="${r * 0.7}" ry="${r * 0.28}"/>
    <ellipse class="snow" cx="${x - r * 0.65}" cy="${y - r * 0.2}" rx="${r * 0.45}" ry="${r * 0.2}"/>
    <ellipse class="snow" cx="${x + r * 0.65}" cy="${y - r * 0.2}" rx="${r * 0.45}" ry="${r * 0.2}"/>
  </g>`;
}

function house() {
  const roofLines = [];
  for (let i = 1; i < 7; i++) {
    const y = 380 + i * 15;
    const half = (y - 370) * (200 / 110);
    roofLines.push(`<line x1="${970 - half}" y1="${y}" x2="${970 + half}" y2="${y}" stroke="#b8322b" stroke-width="2"/>`);
  }
  const rails = [];
  for (let x = 888; x <= 1052; x += 12) rails.push(`<line x1="${x}" y1="568" x2="${x}" y2="604" stroke="${INK}" stroke-width="2"/>`);

  return `
  <!-- 차고 지붕 -->
  <g>
    <rect x="1225" y="700" width="6" height="140" fill="#9aa3b5"/>
    <rect x="1385" y="700" width="6" height="140" fill="#9aa3b5"/>
    <polygon points="1200,690 1410,672 1410,690 1200,708" fill="#c9d3e4" stroke="${INK}" stroke-width="2.5"/>
    <polygon class="snow" points="1198,690 1412,670 1412,662 1300,668 1198,682"/>
  </g>
  <!-- 1층 -->
  <rect x="730" y="640" width="480" height="210" fill="#fdfaf2" stroke="${INK}" stroke-width="3"/>
  <!-- 2층 -->
  <rect x="800" y="470" width="340" height="150" fill="#fdfaf2" stroke="${INK}" stroke-width="3"/>
  <!-- 1층 지붕 -->
  <polygon points="690,668 1250,668 1200,612 740,612" fill="#e0463c" stroke="${INK}" stroke-width="3"/>
  <line x1="715" y1="640" x2="1225" y2="640" stroke="#b8322b" stroke-width="2"/>
  <polygon class="snow" points="736,610 1204,610 1254,666 1242,672 1196,622 744,622 698,672 686,666"/>
  <!-- 2층 지붕 -->
  <polygon points="760,484 1180,484 970,368" fill="#e0463c" stroke="${INK}" stroke-width="3"/>
  ${roofLines.join('')}
  <polygon class="snow" points="754,488 970,362 1186,488 1176,496 970,382 764,496"/>
  <!-- 안테나 -->
  <g stroke="${INK}" stroke-width="2.5">
    <line x1="1060" y1="420" x2="1060" y2="336"/>
    <line x1="1030" y1="348" x2="1090" y2="348"/>
    <line x1="1036" y1="362" x2="1084" y2="362"/>
    <line x1="1042" y1="376" x2="1078" y2="376"/>
  </g>
  <!-- 지붕 시계 -->
  <g id="roof-clock" transform="translate(970 438)">
    <circle r="27" fill="#fff" stroke="${INK}" stroke-width="4"/>
    <circle r="21" fill="none" stroke="#e9e4da" stroke-width="2"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(i => {
      const a = i * Math.PI / 6, r1 = i % 3 === 0 ? 17 : 19;
      return `<line x1="${(Math.sin(a) * r1).toFixed(1)}" y1="${(-Math.cos(a) * r1).toFixed(1)}" x2="${(Math.sin(a) * 22).toFixed(1)}" y2="${(-Math.cos(a) * 22).toFixed(1)}" stroke="${INK}" stroke-width="${i % 3 === 0 ? 2.5 : 1.2}"/>`;
    }).join('')}
    <line id="hand-h" x1="0" y1="2" x2="0" y2="-12" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>
    <line id="hand-m" x1="0" y1="3" x2="0" y2="-18" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>
    <circle r="2.5" fill="${INK}"/>
  </g>
  <!-- 문 -->
  <rect x="1110" y="696" width="62" height="146" rx="3" fill="#c98a4b" stroke="${INK}" stroke-width="3"/>
  <circle cx="1160" cy="772" r="4" fill="#f5d36b"/>
  <rect x="1100" y="686" width="82" height="10" fill="#e0463c" stroke="${INK}" stroke-width="2"/>
  <!-- 창문 (낮) -->
  <g stroke="${INK}" stroke-width="3">${windowRects('win')}</g>
  <!-- 창틀 -->
  <g stroke="${INK}" stroke-width="2">
    <line x1="970" y1="492" x2="970" y2="552"/>
    <line x1="830" y1="688" x2="830" y2="774"/>
    <line x1="990" y1="688" x2="990" y2="774"/>
  </g>
  <!-- 2층 난간 -->
  <rect x="880" y="560" width="180" height="46" fill="none" stroke="${INK}" stroke-width="3"/>
  ${rails.join('')}
  <rect x="876" y="556" width="188" height="8" fill="#fdfaf2" stroke="${INK}" stroke-width="2"/>
  `;
}

function wall() {
  const blocks = [];
  for (let x = 560; x < 1220; x += 60) {
    blocks.push(`<line x1="${x}" y1="800" x2="${x}" y2="872" stroke="#d6b964" stroke-width="2"/>`);
  }
  return `
  <rect x="530" y="800" width="680" height="72" fill="#f3dc8d" stroke="${INK}" stroke-width="3"/>
  <line x1="530" y1="836" x2="1210" y2="836" stroke="#d6b964" stroke-width="2"/>
  ${blocks.join('')}
  <rect x="600" y="764" width="230" height="40" rx="8" fill="#4caf50" stroke="${INK}" stroke-width="2.5"/>
  <rect x="860" y="764" width="220" height="40" rx="8" fill="#4caf50" stroke="${INK}" stroke-width="2.5"/>
  <rect class="snow" x="598" y="758" width="234" height="12" rx="6"/>
  <rect class="snow" x="858" y="758" width="224" height="12" rx="6"/>
  <rect class="snow" x="526" y="794" width="688" height="10" rx="5"/>
  <!-- 우편함 -->
  <rect x="1088" y="804" width="40" height="30" rx="4" fill="#e0463c" stroke="${INK}" stroke-width="2.5"/>
  <!-- 고양이 -->
  <g transform="translate(560 792)">
    <ellipse cx="0" cy="-12" rx="20" ry="14" fill="#f2a65a" stroke="${INK}" stroke-width="2.5"/>
    <circle cx="16" cy="-26" r="11" fill="#f2a65a" stroke="${INK}" stroke-width="2.5"/>
    <polygon points="9,-34 12,-44 17,-35" fill="#f2a65a" stroke="${INK}" stroke-width="2"/>
    <polygon points="18,-36 24,-44 25,-33" fill="#f2a65a" stroke="${INK}" stroke-width="2"/>
    <path d="M-20,-10 Q-34,-26 -24,-34" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <circle cx="19" cy="-27" r="1.6" fill="${INK}"/>
  </g>`;
}

export function buildScene() {
  return `
<svg id="scene" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop id="sky-top" offset="0" stop-color="#5aa9f0"/>
      <stop id="sky-bot" offset="1" stop-color="#bfe0ff"/>
    </linearGradient>
    <radialGradient id="sun-glow">
      <stop offset="0" stop-color="#fff6c4" stop-opacity="0.9"/>
      <stop offset="1" stop-color="#fff6c4" stop-opacity="0"/>
    </radialGradient>
    <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="6" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>

  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <g id="stars" opacity="0">${stars()}</g>

  <g id="sun">
    <circle r="70" fill="url(#sun-glow)"/>
    <circle r="26" fill="#ffd34d" stroke="#f5b82e" stroke-width="3"/>
  </g>
  <g id="moon">
    <circle r="60" fill="url(#sun-glow)" opacity="0.5"/>
    <circle r="24" fill="#fff4c7"/>
    <circle cx="10" cy="-6" r="21" fill="#1d2756" id="moon-cut"/>
  </g>

  <g id="clouds">
    ${cloud(220, 150, 1.0, 'c1')}
    ${cloud(620, 230, 0.7, 'c2')}
    ${cloud(1180, 140, 0.9, 'c3')}
    ${cloud(1560, 250, 0.75, 'c1')}
  </g>

  <g id="land">
    <!-- 먼 산 -->
    <path class="hill-far" d="M0,700 Q160,600 330,660 T700,640 T1080,650 T1460,630 T1920,660 L1920,820 L0,820Z"/>
    <path class="hill-near" d="M0,760 Q240,680 480,730 T960,720 T1440,710 T1920,740 L1920,840 L0,840Z"/>
    <!-- 뒤쪽 건물 -->
    <rect x="420" y="270" width="140" height="560" fill="#b9b2ee" stroke="${INK}" stroke-width="3"/>
    <rect x="410" y="258" width="160" height="16" fill="#9d95dc" stroke="${INK}" stroke-width="2.5"/>
    <rect class="snow" x="408" y="250" width="164" height="10" rx="5"/>
    <rect x="1310" y="400" width="160" height="430" fill="#cfe2f7" stroke="${INK}" stroke-width="3"/>
    <rect x="1300" y="388" width="180" height="16" fill="#a9c6ea" stroke="${INK}" stroke-width="2.5"/>
    <rect class="snow" x="1298" y="380" width="184" height="10" rx="5"/>
    ${bush(660, 740, 52)}
    ${bush(240, 790, 46)}
    ${pine(1250, 790, 1.0)}
    ${pine(1300, 800, 0.8)}
    ${pine(1500, 810, 0.9)}
    ${house()}
    ${wall()}
    <!-- 인도·도로 -->
    <rect x="0" y="870" width="${W}" height="26" fill="#d9d6ee" stroke="${INK}" stroke-width="2"/>
    <rect x="0" y="896" width="${W}" height="${H - 896}" fill="#a9a6e0"/>
    <g fill="#9895d4">${Array.from({ length: 24 }, (_, i) => `<circle cx="${80 + i * 80 + (i % 3) * 17}" cy="${940 + (i % 4) * 30}" r="2"/>`).join('')}</g>
  </g>

  <!-- 밤 어둠 -->
  <rect id="night-shade" width="${W}" height="${H}" fill="#151b4a" opacity="0" pointer-events="none"/>
  <!-- 밤에 켜지는 창문 불빛 -->
  <g id="window-glow" opacity="0" filter="url(#glow)">${windowRects('lit')}</g>

  <!-- 쌓인 눈 -->
  <path id="snow-bank" class="snow" d=""/>
</svg>`;
}

// ---- 시간에 따른 하늘 ----
// [시각, 위쪽 색, 아래쪽 색, 밤 정도(0~1)]
const SKY = [
  [0, '#0f1640', '#28306b', 1],
  [4.5, '#141c4d', '#2f3878', 1],
  [6, '#7d86cf', '#f2b9c6', 0.35],   // 새벽
  [7.5, '#5aa9f0', '#bfe0ff', 0],    // 낮
  [16.5, '#5aa9f0', '#cfe6ff', 0],
  [18, '#8a7fd0', '#f6b3a5', 0.25],  // 노을
  [19.5, '#1a2256', '#3b3f7e', 0.9],
  [24, '#0f1640', '#28306b', 1],
];

function hex(c) { return [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); }
function mix(a, b, t) {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

export function skyAt(h) {
  for (let i = 0; i < SKY.length - 1; i++) {
    const [h0, t0, b0, n0] = SKY[i], [h1, t1, b1, n1] = SKY[i + 1];
    if (h >= h0 && h <= h1) {
      const t = (h - h0) / (h1 - h0);
      return { top: mix(t0, t1, t), bot: mix(b0, b1, t), night: n0 + (n1 - n0) * t };
    }
  }
  return { top: SKY[0][1], bot: SKY[0][2], night: 1 };
}

const $ = id => document.getElementById(id);

// h: 0~24 (소수점 포함)
export function updateSky(h) {
  const s = skyAt(h);
  $('sky-top').setAttribute('stop-color', s.top);
  $('sky-bot').setAttribute('stop-color', s.bot);
  $('moon-cut').setAttribute('fill', s.top);
  $('stars').setAttribute('opacity', Math.max(0, s.night - 0.3) / 0.7);
  $('night-shade').setAttribute('opacity', (s.night * 0.42).toFixed(3));
  $('window-glow').setAttribute('opacity', Math.max(0, (s.night - 0.2) / 0.8).toFixed(3));
  $('clouds').setAttribute('opacity', (1 - s.night * 0.55).toFixed(2));

  // 해: 6시 왼쪽에서 떠서 18시 반 오른쪽으로 짐
  const sunT = (h - 6) / 12.5;
  const sun = $('sun');
  if (sunT >= 0 && sunT <= 1) {
    const x = 140 + sunT * (W - 280);
    const y = 560 - Math.sin(sunT * Math.PI) * 470;
    sun.setAttribute('transform', `translate(${x.toFixed(0)} ${y.toFixed(0)})`);
    sun.style.display = '';
  } else sun.style.display = 'none';

  // 달: 18시 반에 떠서 6시에 짐
  let mh = h >= 18.5 ? h - 18.5 : h + 5.5;
  const moonT = mh / 11.5;
  const moon = $('moon');
  if (moonT >= 0 && moonT <= 1 && s.night > 0.2) {
    const x = 140 + moonT * (W - 280);
    const y = 520 - Math.sin(moonT * Math.PI) * 400;
    moon.setAttribute('transform', `translate(${x.toFixed(0)} ${y.toFixed(0)})`);
    moon.style.display = '';
    moon.style.opacity = Math.min(1, (s.night - 0.2) / 0.5);
  } else moon.style.display = 'none';
}

export function updateClock(d) {
  const m = d.getMinutes() + d.getSeconds() / 60;
  const hr = (d.getHours() % 12) + m / 60;
  $('hand-m').setAttribute('transform', `rotate(${m * 6})`);
  $('hand-h').setAttribute('transform', `rotate(${hr * 30})`);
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
