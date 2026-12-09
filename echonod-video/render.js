// 사용법:
//   node render.js shots 1.0 5.2 ...   → 지정 시각 스냅샷(PNG)을 shots/ 에 저장
//   node render.js video out.mp4       → 40초 전체를 MP4(음악 포함)로 렌더
const { chromium } = require('playwright');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const ROOT = __dirname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.wav': 'audio/wav' };

function serve() {
  return new Promise(res => {
    const srv = http.createServer((req, rsp) => {
      const p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (!p.startsWith(ROOT) || !fs.existsSync(p)) { rsp.writeHead(404); return rsp.end(); }
      rsp.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
      fs.createReadStream(p).pipe(rsp);
    }).listen(0, () => res(srv));
  });
}

(async () => {
  const [mode, ...args] = process.argv.slice(2);
  const srv = await serve();
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  await page.goto(`http://localhost:${srv.address().port}/index.html?render`);
  await page.evaluate(() => window.ready);
  const grab = async (f, q) => {
    const url = await page.evaluate(([f, q]) => { window.renderFrame(f); return document.getElementById('c').toDataURL(q ? 'image/jpeg' : 'image/png', q || undefined); }, [f, q]);
    return Buffer.from(url.split(',')[1], 'base64');
  };
  if (mode === 'shots') {
    fs.mkdirSync(path.join(ROOT, 'shots'), { recursive: true });
    for (const s of args) {
      const f = Math.round(parseFloat(s) * 30);
      fs.writeFileSync(path.join(ROOT, 'shots', `t${s.padStart(5, '0')}.png`), await grab(f));
    }
  } else {
    const out = args[0] || 'echonod_40s.mp4';
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-',
      '-i', path.join(ROOT, 'music.wav'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p',
      '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = 0; f < 1200; f++) {
      const buf = await grab(f, 0.94);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 90 === 0) console.log('frame', f);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
    console.log('done', out);
  }
  await browser.close(); srv.close();
})();
