// 사용법:  node v6/render.js shots 1.0 5.2 ...  → v6/shots/*.png (장면 시간 기준)
//          node v6/render.js video out.mp4       → 35초 전체 MP4 (v6/music.wav 포함)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.woff2': 'font/woff2' };
const serve = () => new Promise(res => { const s = http.createServer((q, r) => {
  const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!p.startsWith(ROOT) || !fs.existsSync(p)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
}).listen(0, () => res(s)); });
(async () => {
  const [mode, ...args] = process.argv.slice(2);
  const srv = await serve();
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.error('PAGE ERROR', e.message));
  page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/GPU stall/.test(m.text())) console.error('console', m.text().slice(0, 300)); });
  await page.goto(`http://localhost:${srv.address().port}/v6/index.html?render`);
  await page.evaluate(() => window.ready);
  const grab = async (f, q) => Buffer.from((await page.evaluate(([f, q]) => { window.renderFrame(f); return document.getElementById('c').toDataURL(q ? 'image/jpeg' : 'image/png', q || undefined); }, [f, q])).split(',')[1], 'base64');
  if (mode === 'shots') {
    const dir = path.join(__dirname, 'shots', process.env.SET || 'a'); fs.mkdirSync(dir, { recursive: true });
    for (const s of args) fs.writeFileSync(path.join(dir, `t${s.padStart(5, '0')}.png`), await grab(Math.round(parseFloat(s) * 30 * 1.09375)));
  } else {
    const outp = args[0] || path.join(__dirname, 'echonod_v6_sketch.mp4');
    const from = +(args[1] || 0), to = +(args[2] || 1050);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-i', '-',
      ...(args[1] ? [] : ['-i', path.join(__dirname, 'music.wav')]), '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p',
      ...(args[1] ? [] : ['-c:a', 'aac', '-b:a', '192k', '-shortest']), '-movflags', '+faststart', outp], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = from; f < to; f++) {
      const buf = await grab(f, 0.95);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (f % 60 === 0) console.log('frame', f, new Date().toISOString().slice(11, 19));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('done', outp);
  }
  await browser.close(); srv.close();
})();
