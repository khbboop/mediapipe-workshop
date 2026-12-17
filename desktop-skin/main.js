// 바탕화면 스킨 — 메인 프로세스
// 화면 크기만 한 창을 띄우고, 다른 창 뒤(바탕화면 자리)에 계속 붙어 있게 해요.
const { app, BrowserWindow, Tray, Menu, nativeImage, ipcMain, shell, dialog, screen } = require('electron');
const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');
const { pathToFileURL } = require('url');

if (!app.requestSingleInstanceLock()) app.quit();

let win, tray, skinVisible = true;

// ---------- 창을 항상 맨 뒤로 (Windows) ----------
let sendToBack = () => {};
if (process.platform === 'win32') {
  try {
    const koffi = require('koffi');
    const user32 = koffi.load('user32.dll');
    const SetWindowPos = user32.func('__stdcall', 'SetWindowPos', 'bool',
      ['intptr', 'intptr', 'int', 'int', 'int', 'int', 'uint']);
    const HWND_BOTTOM = 1, SWP_NOSIZE = 0x1, SWP_NOMOVE = 0x2, SWP_NOACTIVATE = 0x10;
    sendToBack = () => {
      if (!win || win.isDestroyed()) return;
      const buf = win.getNativeWindowHandle();
      const hwnd = buf.length === 8 ? Number(buf.readBigUInt64LE()) : buf.readUInt32LE();
      SetWindowPos(hwnd, HWND_BOTTOM, 0, 0, 0, 0, SWP_NOSIZE | SWP_NOMOVE | SWP_NOACTIVATE);
    };
  } catch (e) {
    console.warn('koffi를 못 불러왔어요. 스킨이 다른 창 위로 올라올 수 있어요.', e.message);
  }
}

function fitToScreen() {
  const { workArea } = screen.getPrimaryDisplay();
  win.setBounds(workArea); // 작업 표시줄은 가리지 않아요
}

function createWindow() {
  win = new BrowserWindow({
    frame: false,
    transparent: false,
    resizable: false,
    movable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    show: false,
    backgroundColor: '#5aa9f0',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: false },
  });
  fitToScreen();
  win.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  win.once('ready-to-show', () => { win.show(); sendToBack(); });
  // 눌러서 앞으로 나와도 곧바로 다시 맨 뒤로
  win.on('focus', () => setTimeout(sendToBack, 0));
  win.on('show', sendToBack);
  // 실수로 닫히지 않게 (완전히 끄기는 작업 표시줄 아이콘에서)
  win.on('close', e => { if (!app.isQuitting) { e.preventDefault(); } });
  screen.on('display-metrics-changed', fitToScreen);
  screen.on('display-added', fitToScreen);
  screen.on('display-removed', fitToScreen);
  watchDesktop();
}

// ---------- 작업 표시줄(트레이) 아이콘 ----------
function trayIcon() {
  // 그림 파일 없이 동그란 방울 아이콘을 직접 그려요 (BGRA)
  const s = 32, buf = Buffer.alloc(s * s * 4);
  for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
    const dx = x - 15.5, dy = y - 15.5, d = Math.hypot(dx, dy), i = (y * s + x) * 4;
    if (d > 15) continue;
    const rim = d > 12.5;
    const hi = Math.hypot(x - 11, y - 10) < 4;
    const [r, g, b] = rim ? [232, 160, 75] : hi ? [255, 255, 255] : [251, 232, 170];
    buf[i] = b; buf[i + 1] = g; buf[i + 2] = r; buf[i + 3] = 255;
  }
  return nativeImage.createFromBitmap(buf, { width: s, height: s });
}

function setSkinVisible(v) {
  skinVisible = v;
  if (v) { win.showInactive(); sendToBack(); } else win.hide();
  buildTrayMenu();
}

function buildTrayMenu() {
  const auto = app.getLoginItemSettings().openAtLogin;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: '꾸미기 · 설정', click: () => { setSkinVisible(true); win.webContents.send('command', 'customize'); } },
    { label: skinVisible ? '스킨 잠깐 숨기기' : '스킨 보이기', click: () => setSkinVisible(!skinVisible) },
    { label: '메모지 숨기기 / 다시 켜기', click: () => win.webContents.send('command', 'toggle-memo') },
    { type: 'separator' },
    { label: '컴퓨터 켤 때 자동 실행', type: 'checkbox', checked: auto,
      click: item => { app.setLoginItemSettings({ openAtLogin: item.checked }); buildTrayMenu(); } },
    { label: '처음 상태로 되돌리기', click: async () => {
      const r = await dialog.showMessageBox({ type: 'question', buttons: ['되돌리기', '취소'], defaultId: 1,
        message: '배경 · 아이콘 연결 · 메모를 처음 상태로 되돌릴까요?' });
      if (r.response === 0) win.webContents.send('command', 'reset');
    } },
    { type: 'separator' },
    { label: '완전히 끄기', click: () => { app.isQuitting = true; app.quit(); } },
  ]));
}

function createTray() {
  tray = new Tray(trayIcon());
  tray.setToolTip('바탕화면 스킨');
  tray.on('double-click', () => setSkinVisible(!skinVisible));
  buildTrayMenu();
}

// ---------- 열기 ----------
function resolveTarget(t) {
  return t
    .replace('%HOME%', app.getPath('home'))
    .replace('%PICTURES%', app.getPath('pictures'))
    .replace('%DOWNLOADS%', app.getPath('downloads'))
    .replace('%DESKTOP%', app.getPath('desktop'));
}

ipcMain.handle('open', async (_e, target) => {
  const t = resolveTarget(String(target || ''));
  if (!t) return;
  if (/^(https?|mailto|ms-settings):/i.test(t)) return shell.openExternal(t);
  if (/^shell:/i.test(t)) return spawn('explorer.exe', [t], { detached: true, stdio: 'ignore' }).unref();
  if (fs.existsSync(t)) {
    const err = await shell.openPath(t);
    if (err) dialog.showErrorBox('열 수 없어요', err);
    return;
  }
  // notepad.exe, calc.exe 처럼 이름만 있는 프로그램
  spawn(t, [], { detached: true, stdio: 'ignore', shell: true }).unref();
});

ipcMain.handle('pick', async (_e, kind) => {
  const opts = {
    file: { properties: ['openFile'], filters: [{ name: '프로그램 · 바로가기 · 파일', extensions: ['*'] }] },
    folder: { properties: ['openDirectory'] },
    bg: { properties: ['openFile'], filters: [{ name: '배경 그림', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'] }] },
    sticker: { properties: ['openFile'], filters: [{ name: '스티커 그림 (배경이 투명한 PNG 추천)', extensions: ['png', 'gif', 'webp', 'svg', 'jpg', 'jpeg'] }] },
    image: { properties: ['openFile'], filters: [{ name: '그림', extensions: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'ico'] }] },
  }[kind];
  if (!opts) return null;
  const r = await dialog.showOpenDialog(win, opts);
  if (r.canceled || !r.filePaths[0]) return null;
  const p = r.filePaths[0];
  if (kind === 'bg') return pathToFileURL(p).href; // 큰 그림이라 경로로 저장해요 // 큰 그림이라 경로로 저장해요
  // 방울 · 스티커 그림은 dataURL로 (배경 지우기에 캔버스를 쓰려면 필요해요)
  if (kind === 'image' || kind === 'sticker') {
    const ext = path.extname(p).slice(1).toLowerCase();
    const mime = { jpg: 'jpeg', svg: 'svg+xml', ico: 'x-icon' }[ext] || ext;
    return `data:image/${mime};base64,${fs.readFileSync(p).toString('base64')}`;
  }
  return p;
});

async function iconOf(p) {
  try { return (await app.getFileIcon(resolveTarget(p), { size: 'large' })).toDataURL(); } catch { return null; }
}
ipcMain.handle('file-icon', (_e, p) => iconOf(p));

// ---------- 바탕화면 폴더 ----------
function desktopDirs() {
  const dirs = [app.getPath('desktop')];
  if (process.platform === 'win32' && process.env.PUBLIC) dirs.push(path.join(process.env.PUBLIC, 'Desktop'));
  return dirs.filter(d => fs.existsSync(d));
}

ipcMain.handle('list-desktop', async () => {
  const out = [];
  for (const dir of desktopDirs()) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name.startsWith('.') || /^desktop\.ini$/i.test(ent.name)) continue;
      const full = path.join(dir, ent.name);
      out.push({
        name: ent.name.replace(/\.(lnk|url)$/i, ''),
        path: full,
        isDir: ent.isDirectory(),
        icon: await iconOf(full),
      });
    }
  }
  return out.sort((a, b) => (b.isDir - a.isDir) || a.name.localeCompare(b.name, 'ko'));
});

ipcMain.handle('add-to-desktop', async (_e, paths) => {
  const dest = app.getPath('desktop');
  for (const src of paths) {
    if (path.dirname(src) === dest) continue;
    let name = path.basename(src), target = path.join(dest, name), n = 2;
    while (fs.existsSync(target)) {
      const ext = path.extname(name);
      target = path.join(dest, `${path.basename(name, ext)} (${n++})${ext}`);
    }
    await fs.promises.cp(src, target, { recursive: true });
  }
});

function watchDesktop() {
  let t;
  for (const dir of desktopDirs()) {
    try {
      fs.watch(dir, () => {
        clearTimeout(t);
        t = setTimeout(() => win && !win.isDestroyed() && win.webContents.send('desktop-changed'), 400);
      });
    } catch { /* 감시를 못 해도 방울을 누를 때마다 새로 읽어요 */ }
  }
}

// ---------- 시작 ----------
app.on('second-instance', () => setSkinVisible(true));
app.whenReady().then(() => { createWindow(); createTray(); });
app.on('before-quit', () => { app.isQuitting = true; });
app.on('window-all-closed', e => e.preventDefault());
