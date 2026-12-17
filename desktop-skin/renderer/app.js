import { buildScene, updateSky, updateClock, updateSnowBank, setCustomImage, updateCustomSpots, updateStickers } from './scene.js';

// Electron에서 실행하면 preload.js가 window.skin을 넣어 줘요.
// 브라우저에서 열면(미리보기) 아래 대체 함수로 돌아가요.
const api = window.skin || {
  preview: true,
  open: async t => { if (/^https?:/.test(t)) window.open(t, '_blank'); else toast(`미리보기에서는 열 수 없어요: ${t}`); },
  // 미리보기: 그림은 고를 수 있어요 (방울 · 메모지 그림은 저장되도록 dataURL로)
  pick: kind => !['bg', 'image', 'sticker'].includes(kind) ? (toast('미리보기에서는 파일을 고를 수 없어요'), Promise.resolve(null)) : new Promise(res => {
    const f = Object.assign(document.createElement('input'), { type: 'file', accept: 'image/*' });
    f.onchange = () => {
      const file = f.files[0];
      if (!file) return res(null);
      if (kind === 'bg') return res(URL.createObjectURL(file));
      // 스티커는 미리보기에서도 남도록 dataURL로 (아래로 이어짐)
      const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(file);
    };
    f.click();
  }),
  fileIcon: async () => null,
  listDesktop: async () => [
    { name: '과제.hwp', path: 'a', isDir: false }, { name: '사진 모음', path: 'b', isDir: true },
    { name: '게임', path: 'c', isDir: false }, { name: '메모.txt', path: 'd', isDir: false },
  ],
  addToDesktop: async () => toast('미리보기에서는 추가할 수 없어요'),
  pathForFile: () => null,
  on: () => {},
};

// ---------- 상태 (저장됨) ----------
const KEY = 'desktop-skin-v1';
const DEFAULT_DOCK = [
  { id: 'folder', name: '내 폴더', glyph: '📁', target: '%HOME%' },
  { id: 'web', name: '인터넷', glyph: '🌐', target: 'https://www.google.com' },
  { id: 'chat', name: '카톡', glyph: '💬', target: '' },
  { id: 'note', name: '메모장', glyph: '📝', target: 'notepad.exe' },
  { id: 'calc', name: '계산기', glyph: '🧮', target: 'calc.exe' },
  { id: 'photo', name: '사진', glyph: '🖼️', target: '%PICTURES%' },
  { id: 'down', name: '다운로드', glyph: '📥', target: '%DOWNLOADS%' },
  { id: 'setting', name: '설정', glyph: '⚙️', target: 'ms-settings:' },
  { id: 'trash', name: '휴지통', glyph: '🗑️', target: 'shell:RecycleBinFolder' },
  { id: 'desktop', name: '바탕화면', glyph: '🏠', special: 'desktop' },
  { id: 'deco', name: '꾸미기 · 설정', glyph: '🎨', special: 'customize' },
];
const DEFAULT = () => ({
  bg: 'normal',
  iconMode: 'dock',
  memoVisible: true,
  memoFace: null,
  memo: ['과제 제출하기', '장보기', '운동 30분', '엄마한테 전화'].map(t => ({ t, d: false })),
  dock: structuredClone(DEFAULT_DOCK),
  winterMs: 0,
  customBg: null,
  customSpots: { windows: [], clock: null },
  customSnow: false,
  stickers: [],
  hideBus: false,
});

let state = load();
// 내 그림 자리 맞추기 상태
let editing = false, tool = 'win', previewNight = false, undoStack = [];
let stickerEditing = false, selSticker = -1;
function load() {
  try { return { ...DEFAULT(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return DEFAULT(); }
}
function save() { localStorage.setItem(KEY, JSON.stringify(state)); }

const $ = s => document.querySelector(s);
const el = (tag, props = {}, ...kids) => {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids);
  return e;
};

// ---------- 장면 ----------
$('#stage').innerHTML = buildScene();

// 테스트용: 주소 뒤에 ?hour=21 을 붙이면 그 시간 하늘을 보여 줘요
let forcedHour = new URLSearchParams(location.search).get('hour');
// 브라우저 미리보기에서는 시간을 바꿔 볼 수 있는 막대를 보여 줘요
if (api.preview) {
  const box = el('label', { className: 'preview-time' }, '미리보기 시간 ');
  const out = el('b');
  const range = el('input', { type: 'range', min: 0, max: 23.75, step: 0.25 });
  const now = new Date(); range.value = forcedHour ?? now.getHours() + now.getMinutes() / 60;
  const show = () => { forcedHour = range.value; const h = Math.floor(range.value); out.textContent = `${h}:${String(Math.round((range.value - h) * 60)).padStart(2, '0')}`; tick(); };
  range.oninput = show;
  box.append(range, out); document.body.append(box);
  setTimeout(show);
}
function tick() {
  const now = new Date();
  if (previewNight) { updateClock(now); return; }
  const h = forcedHour != null ? Number(forcedHour) : now.getHours() + now.getMinutes() / 60;
  updateSky(h);
  updateClock(now);
}
tick();
setInterval(tick, 15_000);

// 겨울: 켜 둔 시간만큼 눈이 쌓여요 (45분이면 가득)
const WINTER_FULL = 45 * 60_000;
let lastT = Date.now();
setInterval(() => {
  const now = Date.now();
  if (isSnowing() && !document.hidden) {
    state.winterMs = Math.min(WINTER_FULL, state.winterMs + (now - lastT));
    updateSnowBank(state.winterMs / WINTER_FULL);
    save();
  }
  lastT = now;
}, 10_000);

// 내리는 눈
const cv = $('#snowfall'), cx = cv.getContext('2d');
let flakes = [];
function resize() {
  cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio;
  flakes = Array.from({ length: Math.round(innerWidth / 12) }, () => ({
    x: Math.random() * cv.width, y: Math.random() * cv.height,
    r: (1 + Math.random() * 2.6) * devicePixelRatio, v: 0.3 + Math.random() * 0.9, w: Math.random() * 6.28,
  }));
}
addEventListener('resize', resize); resize();
function snow() {
  if (isSnowing()) {
    cx.clearRect(0, 0, cv.width, cv.height);
    cx.fillStyle = 'rgba(255,255,255,.9)';
    for (const f of flakes) {
      f.y += f.v * devicePixelRatio; f.w += 0.01; f.x += Math.sin(f.w) * 0.4;
      if (f.y > cv.height) { f.y = -5; f.x = Math.random() * cv.width; }
      cx.beginPath(); cx.arc(f.x, f.y, f.r, 0, 6.28); cx.fill();
    }
  }
  requestAnimationFrame(snow);
}
snow();

// ---------- 메모지 ----------
function renderMemo() {
  $('#memo').classList.toggle('hidden', !state.memoVisible);
  const face = $('.memo-face');
  if (!face.dataset.svg) face.dataset.svg = face.innerHTML;
  face.innerHTML = state.memoFace ? '' : face.dataset.svg;
  if (state.memoFace) face.append(el('img', { src: state.memoFace, alt: '' }));
  face.classList.toggle('custom', !!state.memoFace);
  const ul = $('#memo-list');
  ul.replaceChildren(...state.memo.map((m, i) => {
    const input = el('input', { value: m.t, placeholder: '할 일 적기' });
    input.oninput = () => { state.memo[i].t = input.value; save(); };
    const check = el('button', { className: 'check', title: '완료' });
    check.onclick = () => { state.memo[i].d = !state.memo[i].d; save(); renderMemo(); };
    return el('li', { className: m.d ? 'done' : '' }, check, input);
  }));
}
$('.memo-hide').onclick = () => setMemo(false);
// 메모지 귀퉁이 얼굴: 누르거나 오른쪽 클릭하면 내 그림으로 바꿔요
async function pickMemoFace() {
  const p = await api.pick('image');
  if (p) { state.memoFace = p; save(); renderMemo(); }
}
$('.memo-face').onclick = pickMemoFace;
$('.memo-face').oncontextmenu = e => {
  e.preventDefault();
  menu(e, [
    { text: '메모지 그림 바꾸기', run: pickMemoFace },
    ...(state.memoFace ? [{ text: '기본 그림으로', run: () => { state.memoFace = null; save(); renderMemo(); } }] : []),
  ]);
};
function setMemo(v) { state.memoVisible = v; save(); renderMemo(); renderSettings(); }

// ---------- 비눗방울 ----------
const tip = $('#tip');
function showTip(e, text) {
  const r = e.currentTarget.getBoundingClientRect();
  tip.textContent = text; tip.classList.remove('hidden');
  tip.style.left = r.left + r.width / 2 + 'px';
  tip.style.top = r.top - 34 + 'px';
}
function hideTip() { tip.classList.add('hidden'); }

function renderDock() {
  const dock = $('#dock');
  dock.replaceChildren(...state.dock.map(item => {
    const b = el('button', { className: 'bubble' + (item.special ? ' keep' : '') });
    if (item.icon) b.append(el('img', { src: item.icon, alt: '' }));
    else b.append(item.glyph);
    if (!item.special && !item.target) b.append(el('span', { className: 'unset', title: '아직 연결 안 됨' }));
    b.onmouseenter = e => showTip(e, item.name);
    b.onmouseleave = hideTip;
    b.onclick = () => activate(item, b);
    b.oncontextmenu = e => { e.preventDefault(); itemMenu(e, item); };
    // 끌어다 놓으면 바로 연결 (바탕화면 방울은 바탕화면에 추가)
    b.ondragover = e => { e.preventDefault(); b.classList.add('drop'); };
    b.ondragleave = () => b.classList.remove('drop');
    b.ondrop = e => {
      e.preventDefault(); b.classList.remove('drop');
      const paths = droppedPaths(e);
      if (item.special === 'desktop') return addToDesktop(paths);
      if (item.special) return;
      const url = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain');
      if (paths[0]) link(item, paths[0]);
      else if (/^https?:\/\//.test(url)) link(item, url.trim());
    };
    if (item.special === 'desktop' && !$('#desk-pop').classList.contains('hidden')) b.classList.add('active');
    return b;
  }));
}

function droppedPaths(e) {
  return [...e.dataTransfer.files].map(f => api.pathForFile(f)).filter(Boolean);
}

async function link(item, target) {
  item.target = target;
  item.icon = /^https?:/.test(target) ? null : await api.fileIcon(target);
  if (!item.renamed) item.name = nameOf(target);
  save(); renderDock();
  toast(`'${item.name}'에 연결했어요`);
}
function nameOf(t) {
  if (/^https?:/.test(t)) { try { return new URL(t).hostname.replace(/^www\./, ''); } catch { return t; } }
  return t.split(/[\\/]/).filter(Boolean).pop().replace(/\.(lnk|exe|url)$/i, '');
}

function activate(item, btn) {
  hideTip();
  if (item.special === 'customize') return openSettings();
  if (item.special === 'desktop') return toggleDeskPop();
  if (!item.target) {
    toast('아직 연결이 없어요 — 오른쪽 클릭해서 연결하거나 파일을 끌어다 놓으세요');
    return itemMenu({ clientX: btn.getBoundingClientRect().left, clientY: btn.getBoundingClientRect().top }, item);
  }
  api.open(item.target);
}

// ---------- 오른쪽 클릭 메뉴 ----------
const ctx = $('#ctx');
function menu(e, entries) {
  ctx.replaceChildren(...entries.map(en => {
    if (en === '-') return el('hr');
    if (en.label) return el('div', { className: 'label', textContent: en.label });
    const b = el('button', { textContent: en.text });
    b.onclick = () => { closeMenu(); en.run(); };
    return b;
  }));
  ctx.classList.remove('hidden');
  const r = ctx.getBoundingClientRect();
  ctx.style.left = Math.min(e.clientX, innerWidth - r.width - 8) + 'px';
  ctx.style.top = Math.max(8, Math.min(e.clientY - r.height - 6, innerHeight - r.height - 8)) + 'px';
}
function closeMenu() { ctx.classList.add('hidden'); }
addEventListener('mousedown', e => { if (!ctx.contains(e.target)) closeMenu(); });

function itemMenu(e, item) {
  if (item.special === 'customize') return menu(e, [{ text: '꾸미기 · 설정 열기', run: openSettings }]);
  const entries = [{ label: item.target ? `연결: ${short(item.target)}` : '연결 없음' }];
  if (!item.special) {
    entries.push(
      { text: '프로그램 · 파일 연결', run: async () => { const p = await api.pick('file'); if (p) link(item, p); } },
      { text: '폴더 연결', run: async () => { const p = await api.pick('folder'); if (p) link(item, p); } },
      { text: '사이트 연결', run: async () => { const u = await ask('사이트 주소', item.target?.startsWith('http') ? item.target : 'https://'); if (u) link(item, /^https?:/.test(u) ? u : 'https://' + u); } },
      '-',
    );
  }
  entries.push(
    { text: '이름 바꾸기', run: async () => { const n = await ask('새 이름', item.name); if (n) { item.name = n; item.renamed = true; save(); renderDock(); } } },
    { text: '방울 그림 바꾸기', run: async () => { const p = await api.pick('image'); if (p) { item.icon = p; save(); renderDock(); } } },
  );
  if (item.icon) entries.push({ text: '기본 그림으로', run: () => { item.icon = null; save(); renderDock(); } });
  if (!item.special && item.target) entries.push('-', { text: '연결 지우기', run: () => { item.target = ''; item.icon = null; save(); renderDock(); } });
  menu(e, entries);
}
const short = s => s.length > 34 ? '…' + s.slice(-32) : s;

// ---------- 입력 창 ----------
function ask(label, value = '') {
  return new Promise(res => {
    const m = $('#modal'), input = $('#modal-input');
    $('#modal-label').textContent = label;
    input.value = value;
    m.classList.remove('hidden'); input.focus(); input.select();
    const done = v => { m.classList.add('hidden'); m.querySelector('form').onsubmit = null; res(v); };
    m.querySelector('form').onsubmit = e => { e.preventDefault(); done(input.value.trim()); };
    $('#modal-cancel').onclick = () => done(null);
  });
}

let toastT;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), 2600);
}

// ---------- 바탕화면 (짱구 방울) ----------
let deskItems = [];
async function refreshDesktop() {
  deskItems = await api.listDesktop();
  renderDesktop();
}
function fileButton(f) {
  const b = el('button', { className: 'file', title: f.name });
  b.append(f.icon ? el('img', { src: f.icon, alt: '' }) : el('div', { className: 'ph', textContent: f.isDir ? '📁' : '📄' }));
  b.append(el('span', { textContent: f.name }));
  b.onclick = () => api.open(f.path);
  return b;
}
function renderDesktop() {
  const grid = $('#desk-pop-grid');
  grid.replaceChildren(...(deskItems.length ? deskItems.map(fileButton) : [el('div', { className: 'empty', textContent: '바탕화면이 비어 있어요' })]));
  $('#desk-grid').replaceChildren(...deskItems.map(fileButton));
}
function toggleDeskPop(force) {
  const pop = $('#desk-pop');
  const show = force ?? pop.classList.contains('hidden');
  pop.classList.toggle('hidden', !show);
  if (show) { closeSettings(); refreshDesktop(); }
  renderDock();
}
async function addToDesktop(paths) {
  if (!paths.length) return;
  await api.addToDesktop(paths);
  toast(`바탕화면에 ${paths.length}개 추가했어요`);
  refreshDesktop();
}
const pop = $('#desk-pop');
pop.ondragover = e => { e.preventDefault(); pop.classList.add('drop'); };
pop.ondragleave = () => pop.classList.remove('drop');
pop.ondrop = e => { e.preventDefault(); pop.classList.remove('drop'); addToDesktop(droppedPaths(e)); };
// 바탕화면 모양일 때: 아무 데나 끌어 놓으면 바탕화면에 추가
document.body.ondragover = e => e.preventDefault();
document.body.ondrop = e => { e.preventDefault(); if (state.iconMode === 'desktop') addToDesktop(droppedPaths(e)); };
api.on('desktop-changed', refreshDesktop);

// ---------- 꾸미기 · 설정 ----------
function renderSettings() {
  document.body.classList.toggle('bg-winter', state.bg === 'winter');
  document.body.classList.toggle('bg-normal', state.bg !== 'winter');
  document.body.classList.toggle('mode-desktop', state.iconMode === 'desktop');
  document.body.classList.toggle('bg-custom', state.bg === 'custom');
  document.body.classList.toggle('snowing', isSnowing());
  updateSnowBank(isSnowing() ? state.winterMs / WINTER_FULL : 0);
  setCustomImage(state.bg === 'custom' ? state.customBg : null);
  updateCustomSpots(state.customSpots, editing);
  updateStickers(state.stickers, stickerEditing, state.hideBus);
  document.querySelectorAll('.sticker-box').forEach(b => b.classList.toggle('sel', Number(b.dataset.i) === selSticker));
  document.querySelectorAll('[data-bus]').forEach(b => b.classList.toggle('on', (b.dataset.bus === '0') === !!state.hideBus));
  document.querySelectorAll('[data-csnow]').forEach(b => b.classList.toggle('on', (b.dataset.csnow === '1') === !!state.customSnow));
  const ct = document.querySelector('.t-custom');
  ct.classList.toggle('has', !!state.customBg);
  ct.style.backgroundImage = state.customBg ? `url("${state.customBg}")` : '';
  ct.textContent = state.customBg ? '' : '＋';
  document.querySelectorAll('[data-bg]').forEach(b => b.classList.toggle('on', b.dataset.bg === state.bg));
  document.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('on', b.dataset.mode === state.iconMode));
  document.querySelectorAll('[data-memo]').forEach(b => b.classList.toggle('on', (b.dataset.memo === '1') === state.memoVisible));
}
document.querySelectorAll('[data-bg]').forEach(b => b.onclick = async () => {
  if (b.dataset.bg === 'custom' && (!state.customBg || state.bg === 'custom')) {
    const url = await api.pick('bg');
    if (!url) return;
    // 다른 그림으로 바꾸면 자리도 처음부터
    if (state.customBg && url !== state.customBg) state.customSpots = { windows: [], clock: null };
    state.customBg = url;
  }
  if (state.bg !== b.dataset.bg) state.winterMs = 0;
  state.bg = b.dataset.bg; save(); renderSettings();
});
document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => {
  state.iconMode = b.dataset.mode; save(); renderSettings();
  if (state.iconMode === 'desktop') refreshDesktop();
});
document.querySelectorAll('[data-memo]').forEach(b => b.onclick = () => setMemo(b.dataset.memo === '1'));
function openSettings() { toggleDeskPop(false); $('#settings').classList.remove('hidden'); renderSettings(); }
function closeSettings() { $('#settings').classList.add('hidden'); }
$('#done').onclick = closeSettings;
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (stickerEditing) return endStickers(); if (editing) return endSpots(); closeSettings(); closeMenu(); toggleDeskPop(false); }
  if (editing && (e.ctrlKey || e.metaKey) && e.key === 'z') $('#spot-undo').click();
});

// ---------- 내 그림: 불빛 · 시계 자리 맞추기 ----------
function isSnowing() { return state.bg === 'winter' || (state.bg === 'custom' && state.customSnow); }
document.querySelectorAll('[data-csnow]').forEach(b => b.onclick = () => {
  state.customSnow = b.dataset.csnow === '1'; state.winterMs = 0; save(); renderSettings();
});

const spots = () => state.customSpots || (state.customSpots = { windows: [], clock: null });
const HINT = {
  win: '그림 속 창문 위를 끌어서 네모를 그려요 · 네모를 누르면 지워져요',
  clock: '시계를 놓을 자리를 눌러요',
};
function snapshot() { undoStack.push(JSON.stringify(spots())); if (undoStack.length > 50) undoStack.shift(); }
function setTool(t) {
  tool = t;
  document.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === t));
  $('#spot-hint').textContent = HINT[t];
}
function startSpots() {
  closeSettings(); editing = true; undoStack = [];
  document.body.classList.add('editing'); $('#spot-bar').classList.remove('hidden');
  setTool('win'); renderSettings();
}
function endSpots() {
  editing = false; previewNight = false; tick();
  document.body.classList.remove('editing'); $('#spot-bar').classList.add('hidden');
  $('#spot-night').classList.remove('on'); save(); renderSettings();
}
$('#spots-btn').onclick = startSpots;
$('#spot-done').onclick = endSpots;
document.querySelectorAll('[data-tool]').forEach(b => b.onclick = () => setTool(b.dataset.tool));
$('#spot-undo').onclick = () => { if (undoStack.length) { state.customSpots = JSON.parse(undoStack.pop()); save(); renderSettings(); } };
$('#spot-clear').onclick = () => { snapshot(); spots().windows = []; save(); renderSettings(); };
$('#clock-remove').onclick = () => { snapshot(); spots().clock = null; save(); renderSettings(); };
const resizeClock = k => { const c = spots().clock; if (!c) return toast('먼저 시계를 놓아 주세요'); snapshot(); c.r = Math.max(10, Math.min(120, Math.round(c.r * k))); save(); renderSettings(); };
$('#clock-smaller').onclick = () => resizeClock(0.85);
$('#clock-bigger').onclick = () => resizeClock(1.18);
$('#spot-night').onclick = () => {
  previewNight = !previewNight;
  $('#spot-night').classList.toggle('on', previewNight);
  previewNight ? updateSky(22) : tick();
};

// 화면 좌표 → 장면(1920x1080) 좌표
function toScene(e) {
  const svg = document.getElementById('scene');
  const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
  const q = p.matrixTransform(svg.getScreenCTM().inverse());
  return [Math.round(q.x), Math.round(q.y)];
}
let drag = null;
$('#stage').addEventListener('pointerdown', e => {
  if (!editing || e.button !== 0) return;
  const hit = e.target.closest?.('.spot');
  if (tool === 'win' && hit) {
    snapshot(); spots().windows.splice(Number(hit.dataset.i), 1); save(); renderSettings(); return;
  }
  const [x, y] = toScene(e);
  if (tool === 'clock') {
    snapshot(); spots().clock = { x, y, r: spots().clock?.r || 31 }; save(); renderSettings(); return;
  }
  drag = { x, y }; e.target.setPointerCapture?.(e.pointerId);
});
addEventListener('pointermove', e => {
  if (!drag) return;
  const [x, y] = toScene(e), d = document.getElementById('draft');
  d.style.display = '';
  d.setAttribute('x', Math.min(x, drag.x)); d.setAttribute('y', Math.min(y, drag.y));
  d.setAttribute('width', Math.abs(x - drag.x)); d.setAttribute('height', Math.abs(y - drag.y));
});
addEventListener('pointerup', e => {
  if (!drag) return;
  const [x, y] = toScene(e), w = Math.abs(x - drag.x), h = Math.abs(y - drag.y);
  if (w > 6 && h > 6) { snapshot(); spots().windows.push([Math.min(x, drag.x), Math.min(y, drag.y), w, h]); save(); }
  drag = null; renderSettings();
});

// ---------- 스티커 ----------
const stickers = () => state.stickers || (state.stickers = []);
document.querySelectorAll('[data-bus]').forEach(b => b.onclick = () => { state.hideBus = b.dataset.bus === '0'; save(); renderSettings(); });
async function addSticker() {
  const src = await api.pick('sticker');
  if (!src) return;
  const img = new Image();
  img.onload = () => {
    const w = 260, h = Math.round(w * (img.naturalHeight / img.naturalWidth || 0.6));
    // 처음에는 도로 위 오른쪽에 놓아요 (바닥에 맞춰)
    stickers().push({ src, x: 1300, y: 905 - h, w, h });
    selSticker = stickers().length - 1;
    save(); startStickers();
  };
  img.onerror = () => toast('그림을 열 수 없어요');
  img.src = src;
}
function startStickers() {
  closeSettings(); stickerEditing = true;
  document.body.classList.add('sticker-editing'); $('#sticker-bar').classList.remove('hidden');
  renderSettings();
}
function endStickers() {
  stickerEditing = false; selSticker = -1;
  document.body.classList.remove('sticker-editing'); $('#sticker-bar').classList.add('hidden');
  save(); renderSettings();
}
function scaleSticker(i, k) {
  const st = stickers()[i]; if (!st) return toast('먼저 스티커를 눌러 고르세요');
  const bottom = st.y + st.h, cx = st.x + st.w / 2;
  st.w = Math.max(30, Math.min(1600, st.w * k)); st.h = Math.max(20, Math.min(1000, st.h * k));
  st.x = cx - st.w / 2; st.y = bottom - st.h; // 바닥은 그대로
  save(); renderSettings();
}
function delSticker(i) { if (stickers()[i]) { stickers().splice(i, 1); selSticker = -1; save(); renderSettings(); } }
$('#sticker-add').onclick = addSticker;
$('#sticker-more').onclick = addSticker;
$('#sticker-edit').onclick = () => stickers().length ? startStickers() : addSticker();
$('#sticker-done').onclick = endStickers;
$('#sticker-small').onclick = () => scaleSticker(selSticker, 0.88);
$('#sticker-big').onclick = () => scaleSticker(selSticker, 1.14);
$('#sticker-del').onclick = () => delSticker(selSticker);
$('#sticker-white').onclick = async () => {
  const st = stickers()[selSticker]; if (!st) return toast('먼저 스티커를 눌러 고르세요');
  if (!st.noWhite && !st.cut) {
    try { st.cut = await cutWhiteBackground(st.src); } catch { return toast('이 그림은 배경을 지울 수 없어요'); }
  }
  st.noWhite = !st.noWhite; save(); renderSettings();
};
// 그림 테두리에서 이어진 흰색(에 가까운) 부분만 투명하게 지워요. 안쪽 흰 눈동자 같은 건 그대로 둬요
function cutWhiteBackground(src) {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
      const cv = Object.assign(document.createElement('canvas'), { width: w, height: h });
      const g = cv.getContext('2d'); g.drawImage(img, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h), p = d.data;
      const white = i => p[i + 3] > 0 && p[i] > 228 && p[i + 1] > 228 && p[i + 2] > 228;
      const seen = new Uint8Array(w * h), stack = [];
      for (let x = 0; x < w; x++) stack.push(x, (h - 1) * w + x);
      for (let y = 0; y < h; y++) stack.push(y * w, y * w + w - 1);
      while (stack.length) {
        const n = stack.pop();
        if (seen[n]) continue; seen[n] = 1;
        if (!white(n * 4)) continue;
        p[n * 4 + 3] = 0;
        const x = n % w;
        if (x > 0) stack.push(n - 1); if (x < w - 1) stack.push(n + 1);
        if (n >= w) stack.push(n - w); if (n < w * (h - 1)) stack.push(n + w);
      }
      g.putImageData(d, 0, 0);
      res(cv.toDataURL('image/png'));
    };
    img.onerror = rej;
    img.src = src;
  });
}
$('#sticker-flip').onclick = () => { const st = stickers()[selSticker]; if (!st) return toast('먼저 스티커를 눌러 고르세요'); st.flip = !st.flip; save(); renderSettings(); };
let sdrag = null;
$('#stage').addEventListener('pointerdown', e => {
  if (!stickerEditing || e.button !== 0) return;
  const box = e.target.closest?.('.sticker-box');
  if (!box) { selSticker = -1; renderSettings(); return; }
  selSticker = Number(box.dataset.i);
  const [x, y] = toScene(e), st = stickers()[selSticker];
  sdrag = { dx: x - st.x, dy: y - st.y };
  renderSettings();
});
addEventListener('pointermove', e => {
  if (!sdrag) return;
  const [x, y] = toScene(e), st = stickers()[selSticker];
  st.x = x - sdrag.dx; st.y = y - sdrag.dy;
  updateStickers(state.stickers, true, state.hideBus);
  document.querySelectorAll('.sticker-box').forEach(b => b.classList.toggle('sel', Number(b.dataset.i) === selSticker));
});
addEventListener('pointerup', () => { if (sdrag) { sdrag = null; save(); } });
$('#stage').addEventListener('wheel', e => {
  if (!stickerEditing) return;
  const box = e.target.closest?.('.sticker-box');
  const i = box ? Number(box.dataset.i) : selSticker;
  if (i < 0) return;
  e.preventDefault(); selSticker = i;
  scaleSticker(i, e.deltaY < 0 ? 1.06 : 0.94);
}, { passive: false });
$('#stage').addEventListener('contextmenu', e => {
  const box = e.target.closest?.('.sticker-box');
  if (!stickerEditing || !box) return;
  e.preventDefault();
  const i = Number(box.dataset.i);
  menu(e, [{ text: '스티커 지우기', run: () => delSticker(i) }]);
});

// ---------- 작업 표시줄 아이콘에서 온 명령 ----------
api.on('command', cmd => {
  if (cmd === 'customize') openSettings();
  if (cmd === 'toggle-memo') setMemo(!state.memoVisible);
  if (cmd === 'reset') { localStorage.removeItem(KEY); state = DEFAULT(); boot(); toast('처음 상태로 되돌렸어요'); }
});

function boot() {
  renderSettings(); renderMemo(); renderDock(); refreshDesktop();
}
boot();
