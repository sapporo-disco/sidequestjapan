// 3DページをヘッドレスChromeで撮影して screenshots/latest/ に保存する。
// GitHub Actions (.github/workflows/screenshots.yml) から実行される想定。
// Claude がリポジトリの写真を開いて3Dの見た目を確認するためのもの。
// 依存: puppeteer-core, pngjs (ワークフロー側で /tmp に入れる。Chrome本体はrunner標準)
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const { PNG } = require('pngjs');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
// SHOT_OUT / SHOT_PAGES (JSON) let a branch workflow shoot other pages
// (e.g. the realism trial) into another folder. Default = the two live shots.
const OUT = process.env.SHOT_OUT ? path.join(ROOT, process.env.SHOT_OUT) : path.join(ROOT, 'screenshots', 'latest');
const PAGES = process.env.SHOT_PAGES ? JSON.parse(process.env.SHOT_PAGES) : [
  { name: 'top-ja.png', url: '/ja/', waitMs: 14000 },
  { name: 'underground-ja.png', url: '/ja/underground/', waitMs: 16000 },
];

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml',
  '.bin': 'application/octet-stream', '.woff2': 'font/woff2',
  '.ico': 'image/x-icon', '.txt': 'text/plain', '.xml': 'application/xml',
};

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      let p = decodeURIComponent(req.url.split('?')[0]);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(DIST, p);
      if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
        res.writeHead(404); res.end('not found'); return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream' });
      fs.createReadStream(file).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium-browser', '/usr/bin/chromium',
  ].filter(Boolean);
  for (const c of candidates) if (fs.existsSync(c)) return c;
  throw new Error('Chrome not found: ' + candidates.join(', '));
}

// 真っ黒・真っ白・単色でないかを見る（3Dが描かれていない検出）
function pixelStats(buf) {
  const png = PNG.sync.read(buf);
  let n = 0, sum = 0, sum2 = 0;
  const colors = new Map();
  for (let y = 0; y < png.height; y += 4) {
    for (let x = 0; x < png.width; x += 4) {
      const i = (y * png.width + x) * 4;
      const v = (png.data[i] + png.data[i + 1] + png.data[i + 2]) / 3;
      n++; sum += v; sum2 += v * v;
      const key = (png.data[i] >> 4) + ',' + (png.data[i + 1] >> 4) + ',' + (png.data[i + 2] >> 4);
      colors.set(key, (colors.get(key) || 0) + 1);
    }
  }
  const mean = sum / n;
  const std = Math.sqrt(Math.max(0, sum2 / n - mean * mean));
  const topShare = Math.max(...colors.values()) / n;
  return { mean: mean.toFixed(1), std: std.toFixed(1), colors: colors.size, topShare: topShare.toFixed(3) };
}

async function shoot(browser, base, page) {
  const tab = await browser.newPage();
  // page.vw/vh/dpr: other screen sizes (desktop check); page.url may be a full https address (the live site)
  const mobile = !page.vw || page.vw < 700;
  await tab.setViewport({ width: page.vw || 390, height: page.vh || 844, deviceScaleFactor: page.dpr || 1, isMobile: mobile, hasTouch: mobile });
  tab.on('pageerror', (e) => console.log('  pageerror:', String(e).slice(0, 200)));
  tab.on('console', (m) => { const t = m.type(); if (t === 'error' || t === 'warning') console.log('  console.' + t + ':', m.text().slice(0, 400)); });
  await tab.goto(/^https:\/\//.test(page.url) ? page.url : base + page.url, { waitUntil: 'networkidle2', timeout: 90000 }).catch((e) => {
    console.log('  goto warn:', e.message.slice(0, 120));
  });
  // canvas が現れるまで待つ（トップは iframe の中）
  const deadline = Date.now() + 60000;
  let hasCanvas = false;
  while (Date.now() < deadline && !hasCanvas) {
    for (const frame of tab.frames()) {
      try {
        if (await frame.evaluate(() => !!document.querySelector('canvas'))) { hasCanvas = true; break; }
      } catch (_) { /* frame遷移中 */ }
    }
    if (!hasCanvas) await new Promise((r) => setTimeout(r, 1000));
  }
  console.log(`  canvas: ${hasCanvas}`);
  if (!hasCanvas) throw new Error(page.name + ': canvas not found');

  let buf = null, stats = null;
  for (let attempt = 1; attempt <= 4; attempt++) {
    await new Promise((r) => setTimeout(r, attempt === 1 ? page.waitMs : 6000));
    buf = await tab.screenshot({ type: 'png' });
    stats = pixelStats(buf);
    console.log(`  attempt ${attempt}:`, JSON.stringify(stats));
    if (Number(stats.std) > 8 && Number(stats.topShare) < 0.97) break;
    if (attempt === 4) throw new Error(page.name + ': looks blank ' + JSON.stringify(stats));
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, page.name), buf);
  console.log(`  saved ${OUT}/${page.name} (${buf.length} bytes)`);
  await tab.close();
}

(async () => {
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}`;
  console.log('serving dist at', base);
  const browser = await puppeteer.launch({
    executablePath: chromePath(),
    headless: 'new',
    args: [
      '--no-sandbox', '--disable-dev-shm-usage',
      '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
      '--enable-webgl', '--ignore-gpu-blocklist', '--mute-audio',
      '--window-size=1440,900',
    ],
  });
  try {
    for (const page of PAGES) {
      console.log(page.name, page.url);
      if (process.env.SHOT_PAGES) {
        try { await shoot(browser, base, page); } catch (e) { console.log('  FAILED shot:', e.message); }
      } else await shoot(browser, base, page);
    }
  } finally {
    await browser.close();
    srv.close();
  }
  console.log('done');
})().catch((e) => { console.error('FAILED:', e.message); process.exit(1); });
