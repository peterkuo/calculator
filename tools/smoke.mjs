import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { extname } from 'node:path';

const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg'
};
const allowed = /^(index\.html|versions\.js|history\/(?:index\.json|v\d{3,}\.html)|offline\.html|LICENSE|download\.js|style\.css|calculator\.js|textures\.js|personalize\.js|app\.js|version\.js|locales\.js|site\.js|sitemap\.xml|sw\.js|home-names\.js|manifest(?:-[a-z]{2}(?:-[A-Z]{2})?)?\.webmanifest|icons\/app-\d+\.png)$/;

async function checkRemoteUrl(baseUrl) {
  const expected = readFileSync(new URL('../version.js', import.meta.url), 'utf8').match(/RELEASE\s*=\s*'([^']+)'/)?.[1] || '';
  const target = baseUrl.endsWith('/') ? baseUrl : baseUrl + '/';
  const [home, ver, offline] = await Promise.all([
    fetch(target),
    fetch(target + 'version.js'),
    fetch(target + 'offline.html')
  ]);
  const issues = [];
  if (!home.ok) issues.push(`index HTTP ${home.status}`);
  if (!ver.ok) issues.push(`version.js HTTP ${ver.status}`);
  if (!offline.ok) issues.push(`offline.html HTTP ${offline.status}`);
  const verText = ver.ok ? await ver.text() : '';
  if (expected && !verText.includes(expected)) issues.push(`version mismatch: expected ${expected}`);
  if (issues.length) {
    console.error('FAIL pages-smoke:', issues.join('; '));
    process.exit(1);
  }
  console.log(`PASS pages-smoke: ${target} (${expected || 'ok'}, index/version/offline 200)`);
}

async function runBrowserSmoke() {
  let playwright;
  try {
    playwright = await import('playwright');
  } catch {
    console.error('FAIL smoke: playwright not installed. Run inside GitHub Actions or install playwright.');
    process.exit(1);
  }

  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (allowed.test(file)) {
      try {
        const data = await readFile(new URL('../' + file, import.meta.url));
        res.writeHead(200, { 'Content-Type': types[extname(file)] || 'text/plain; charset=utf-8' });
        res.end(data);
        return;
      } catch { /* fallthrough 404 */ }
    }
    res.writeHead(404).end();
  });

  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const url = `http://127.0.0.1:${port}/`;
  const browser = await playwright.chromium.launch();
  const failures = [];
  const viewports = [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 }
  ];

  try {
    for (const vp of viewports) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      page.on('console', msg => { if (msg.type() === 'error') failures.push(`[${vp.name}] console.error: ${msg.text()}`); });
      page.on('pageerror', err => failures.push(`[${vp.name}] pageerror: ${err.message}`));
      page.on('response', res => { if (res.status() >= 400) failures.push(`[${vp.name}] HTTP ${res.status()}: ${res.url()}`); });
      await page.goto(url, { waitUntil: 'networkidle' });
      const check = await page.evaluate(() => {
        const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
        const keys = [...document.querySelectorAll('#keys button')];
        const minTap = Math.min(...keys.map(k => {
          const r = k.getBoundingClientRect();
          return Math.min(r.width, r.height);
        }));
        const allVisible = keys.length === 20 && keys.every(k => {
          const r = k.getBoundingClientRect();
          return r.top >= -1 && r.bottom <= window.innerHeight + 1 && r.left >= -1 && r.right <= window.innerWidth + 1;
        });
        return { overflow, minTap, allVisible };
      });
      if (check.overflow) failures.push(`[${vp.name}] horizontal overflow`);
      if (!check.allVisible) failures.push(`[${vp.name}] not all 20 keys visible in viewport`);
      if (check.minTap < 43.5) failures.push(`[${vp.name}] key below 44px: ${check.minTap}`);

      if (vp.name === 'desktop') {
        for (const k of ['2', '0', '0', '-', '1', '5', '%', '=']) {
          await page.click(`#keys [data-key="${k}"]`);
        }
        const out = await page.textContent('#value');
        if (out !== '170') failures.push(`[desktop] calc 200-15%= got ${out}`);
        await page.evaluate(() => {
          Object.defineProperty(navigator, 'share', { value: undefined });
          Object.defineProperty(navigator, 'clipboard', { value: { writeText: async text => { window.__copiedText = text; } } });
        });
        await page.click('#screen');
        await page.waitForFunction(() => Boolean(window.__copiedText), null, { timeout: 3000 });
        const toastText = await page.textContent('#toast');
        if (!toastText || !toastText.includes('170')) failures.push(`[desktop] click #screen toast got ${toastText}`);
        await page.click('#recent');
        await page.click('#erase');
        const eraseStillPending = await page.evaluate(() => document.getElementById('erase').dataset.confirm === '1');
        if (!eraseStillPending) failures.push('[desktop] #erase should require second click confirmation');
        await page.click('#erase');
        const emptyVisible = await page.isVisible('#empty');
        if (!emptyVisible) failures.push('[desktop] #erase second click did not clear history');
        await page.keyboard.press('Escape');
        await page.keyboard.press('?');
        const helpOpen = await page.evaluate(() => document.getElementById('info').open);
        if (!helpOpen) failures.push('[desktop] ? shortcut did not open Help');
        const shareVisible = await page.isVisible('#shareApp');
        if (!shareVisible) failures.push('[desktop] #shareApp not visible');
        await page.selectOption('#language', 'ja');
        await page.keyboard.press('Escape');
        await page.reload({ waitUntil: 'networkidle' });
        const lang = await page.evaluate(() => document.documentElement.lang);
        if (lang !== 'ja') failures.push(`[desktop] language reload expected ja got ${lang}`);
      }
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }

  if (failures.length) {
    console.error(`FAIL smoke (${failures.length} issues):\n` + failures.join('\n'));
    process.exit(1);
  }
  console.log('PASS smoke: desktop(1280x800) + mobile(390x844), calc/share/?/reload ok, 0 errors/overflow');
}

const urlFlag = process.argv.indexOf('--url');
if (urlFlag !== -1 && process.argv[urlFlag + 1]) {
  await checkRemoteUrl(process.argv[urlFlag + 1]);
} else {
  await runBrowserSmoke();
}
