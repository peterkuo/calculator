import './history.test.mjs';
import { homeFiles } from './home.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { Calculator, pretty } from '../calculator.js';
import { offlineHTML } from './offline.mjs';

const { messages, detectLanguage, matchLanguage } = createRequire(import.meta.url)('../locales.js');
const read = file => readFileSync(file,'utf8').replaceAll('\r\n','\n');

test('manual update instructions require a visible update control', () => {
  const page = read('index.html');
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('18 languages, complete labels and primary language fallback', () => {
  assert.equal(Object.keys(messages).length,18);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]),lang);
    for (const field of Object.keys(messages.en)) assert.ok(t[field]?.trim(),lang+' '+field);
    for (const [,field] of read('index.html').matchAll(/data-(?:text|label)="([^"]+)"/g)) assert.ok(t[field],field);
  }
  assert.equal(detectLanguage(['pl-PL','pt-BR']),'en');
  assert.equal(detectLanguage(['nl-NL','zh-TW']),'en');
  assert.equal(detectLanguage(['pt-BR','es-419']),'pt');
  assert.equal(detectLanguage(['zh-HK']),'zh-TW');
  assert.equal(detectLanguage(['zh-SG']),'zh-CN');
  assert.equal(detectLanguage(['zh-Hant-CN']),'zh-TW');
  assert.equal(detectLanguage(['zh-Hans-HK']),'zh-CN');
  assert.equal(detectLanguage([], 'fr-CA'),'fr');
});

test('one portable file with same version and full license', () => {
  const html = read('offline.html');
  assert.equal(html,offlineHTML(),'Rebuild with node tools/offline.mjs');
  assert.ok(html.includes(read('LICENSE').trimEnd()));
  assert.ok(html.includes(read('version.js').trim()));
  assert.doesNotMatch(
    html.replace(/<a id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/" target="_blank" rel="noopener noreferrer"[^>]*>/g, '').replace(/<a\b[^>]*id="feedback"[^>]*href="https:\/\/peterkuo\.github\.io\/webApps\/feedback\/[^"]*"[^>]*>[^<]*<\/a>/g, ''),
    /(?:href|src)\s*=|goatcounter|google-site-verification/i
  );
  assert.match(html, /by TaiOne/);
  assert.match(html, /id="moreApps" href="https:\/\/peterkuo\.github\.io\/webApps\/"/);
  assert.doesNotMatch(read('style.css'),/@import\b|url\(/i);
  assert.match(read('index.html'), /href="\.\/offline.html" download=/);
});

test('keyboard shortcuts trigger the download link', () => {
  let keydown, calls = 0;
  runInNewContext(read('download.js'), {document:{
    addEventListener(type,fn) { if (type==='keydown') keydown=fn; },
    getElementById(id) { assert.equal(id,'offline');return {click(){calls++;}}; }
  }});
  for (const [ctrlKey,metaKey] of [[false,true],[true,false],[false,false]]) {
    keydown({ctrlKey,metaKey,key:'s',cancelable:true,preventDefault(){}});
  }
  assert.equal(calls,2);
});

test('cache and home screen assets are local', () => {
  const files = new Set();
  const self = {registration:{scope:'https://example.org/project/'},addEventListener(){}};
  runInNewContext(read('sw.js')+'\nfor (const f of files) seen.add(f);',
    { self, seen:files, importScripts(){}, RELEASE:'test' });
  for (const f of files) assert.ok(f.startsWith('./') && existsSync(f), f);
  for (const [,url] of read('index.html').matchAll(/(?:href|src)="(\.\/[^"]+)"/g)) assert.ok(files.has(url),url);
  const manifest=JSON.parse(read('manifest.webmanifest'));
  assert.equal(manifest.scope,'./');
  assert.equal(manifest.start_url,'./');
  for (const icon of manifest.icons) assert.ok(files.has(icon.src), icon.src);
});

function enter(keys, calc = new Calculator()) {
  for (const key of keys) calc.press(key);
  return calc;
}

test('decimal accuracy, exact chaining and repeat equals', () => {
  for (const [keys, answer] of Object.entries({
    '0.1+0.2=':'0.3', '1/3*3=':'1', '1/3=':'0.333333333333',
    '2+3*4=':'20', '2+3===':'11', '8/-3=':'5', '5*=':'25',
    '0002..30':'2.30', '1234567890123':'123456789012', '999999999999+1=':'1E12',
    '1/10000000=':'1E-7', '2-5=':'-3', '0.03/0.1=':'0.3',
    '200+10%=':'220', '200-15%=':'170', '200*10%=':'20', '200/50%=':'400',
    '90%':'0.9', '10+5%==':'11', '9+1=2':'2', '3+4=+1=':'8'
  })) assert.equal(enter(keys).text, answer, keys);
  assert.equal(pretty('-123456.00'),'−123,456.00');
});

test('corrections, signs and error recovery', () => {
  const c = enter(['2','*','sign','3','4','back','=']);
  assert.equal(c.text,'-6');
  assert.equal(enter('/0=',c).error,'zero');
  assert.equal(enter('8.5',c).text,'8.5');
  assert.equal(enter(['AC','sign','.','5'],c).text,'-0.5');
  assert.equal(enter('999999999999*==========').error,'range');
});

test('history survives clear, supports reuse on either side and has a limit', () => {
  const c = enter('1/3=');
  const result = c.history[0].result;
  c.press('AC');
  assert.equal(c.history.length,1);
  c.recall(result);
  assert.equal(enter('*3=',c).text,'1');
  enter('9*',c);
  c.recall(result);
  assert.equal(enter('=',c).text,'3');
  enter('='.repeat(40),c);
  assert.equal(c.history.length,30);
});

test('all 19 site URLs match the sitemap, language list and README', () => {
  const root = 'https://peterkuo.github.io/calculator/';
  const urls = [['x-default',root], ...Object.keys(messages).map(code => [code,root+'?lang='+code])];
  const index = read('index.html');
  assert.ok(index.includes('<link rel="canonical" href="'+root+'">'));
  const alternates = [...index.matchAll(/rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)];
  assert.deepEqual(alternates.map(m => m.slice(1)),urls);
  const locations = [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)];
  assert.deepEqual(locations.map(m => m[1]),urls.map(pair => pair[1]));
  for (const [,url] of urls) assert.ok(read('README.md').includes(']('+url+')'));
});

function visit(url, online = true, embedded = false) {
  const views = [];
  const canonical = {};
  const location = new URL(url);
  const window = { self: {} };
  window.top = embedded ? {} : window.self;
  const document = {
    title: 'private calculation',
    querySelector(selector) {
      if (selector === 'link[rel="canonical"]') return canonical;
      const lang = selector.match(/hreflang="([^"]+)"/)[1];
      return { href: 'https://peterkuo.github.io/calculator/' + (lang === 'x-default' ? '' : '?lang=' + lang) };
    }
  };
  runInNewContext(read('site.js'), {
    location, window, document, URLSearchParams, matchLanguage, navigator: { onLine: online },
    language: { addEventListener() {} },
    Image: class { set src(value) { views.push([new URL(value), this.referrerPolicy]); } }
  });
  return { views, canonical: canonical.href };
}

test('one fixed GoatCounter page view without calculator data or URL parameters', () => {
  const root = 'https://peterkuo.github.io/calculator/';
  for (const path of ['', 'index.html']) {
    const { views, canonical } = visit(root + path + '?lang=ja&note=private#private');
    assert.equal(canonical,root+'?lang=ja');
    assert.equal(views.length,1);
    const [[url,policy]] = views;
    assert.equal(policy,'origin');
    assert.equal(url.origin + url.pathname,'https://taione.goatcounter.com/count');
    assert.match(url.searchParams.get('rnd'),/^[a-z0-9]+$/);
    url.searchParams.delete('rnd');
    assert.deepEqual([...url.searchParams], [['p','/calculator/'],['t','calculator']]);
  }
});

test('no analytics on local, offline, embedded, sibling or forked pages', () => {
  const root = 'https://peterkuo.github.io/calculator/';
  for (const address of ['http://127.0.0.1:4186/', 'file:///calculator/index.html',
    'https://example.org/calculator/', 'https://peterkuo.github.io/webTimer/',
    'http://peterkuo.github.io/calculator/',root+'offline.html', root+'preview/']) {
    assert.equal(visit(address).views.length,0,address);
  }
  assert.equal(visit(root,false).views.length,0);
  assert.equal(visit(root,true,true).views.length,0);
  assert.doesNotMatch(read('sw.js'),/goatcounter|gc\.zgo\.at/i);
});

test('Google verification is present once in the original web head only', () => {
  const html = read('index.html');
  const head = html.split('</head>')[0];
  assert.equal(html.match(/google-site-verification/g)?.length,1);
  assert.match(head,/<meta name="google-site-verification" content="[a-zA-Z0-9_-]{43}"\s*\/>/);
  assert.doesNotMatch(read('offline.html'),/google-site-verification|goatcounter|gc\.zgo\.at/i);
});

test('opening and worker replacement keep the installed release until a manual request', async () => {
  const events = {}, calls = [], replies = [];
  let online = 2, installed = 2;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const cache = {
    match:async () => version(installed),
    addAll:async requests => {
      calls.push('install');
      assert.ok(requests.length > 5);
      if (online === 4) throw Error('incomplete download');
      installed = online;
    }
  };
  const self = {registration:{scope:'https://example.org/app/'},
    addEventListener(type, fn) { events[type] = fn; }, skipWaiting(){}, clients:{claim(){}}};
  runInNewContext(read('sw.js'), {self, Request:class {},
    caches:{open:async () => cache, keys:async () => ['webapp:https://example.org/other/:manual']},
    fetch:async url => { calls.push(url); return version(online); }});
  let ready;
  const event = {waitUntil(p) { ready = p; }, ports:[{postMessage:n => replies.push(n)}]};
  for (const stage of ['install','activate']) {
    events[stage](event);
    await ready;
  }
  assert.deepEqual(calls, []);
  for (online of [2,3,4]) {
    events.message({...event, data:'check-and-update'});
    await ready;
  }
  assert.deepEqual(calls,['./version.js','./version.js','install','./version.js','install']);
  assert.deepEqual(replies,[2,3,null]);
  assert.equal(installed,3);
});

test('Help offers manual installation only on the hosted page', () => {
  const page = read('index.html');
  const offline = read('offline.html');
  assert.match(page, /id="update".*data-text="checkUpdate"/);
  assert.equal(messages['zh-TW'].checkUpdate, '檢查更新並安裝');
  assert.match(offline, /data-text="fixedVersion"/);
  assert.doesNotMatch(offline, /id="update"|serviceWorker/);
});

test('all localized install files match the directory and are cached', () => {
  const worker = read('sw.js');
  for (const [file, contents] of Object.entries(homeFiles())) {
    assert.equal(read(file), contents, file);
    assert.ok(worker.includes("'./" + file + "'"), file);
  }
});

test('browser launches advance independently from installed windows, including offline retries',async()=>{
  const scope='https://example.org/app/';
  const events={}, state={manual:1,browser:1};
  let online=2, checks=0, broken=false;
  const version = n => new Response("const RELEASE = 'v00" + n + "';");
  const mode = key => key.split(':').at(-1);
  const caches = {
    open: async key=>({
      match:async()=>version(state[mode(key)]),
      addAll:async()=>{if(broken)throw Error('offline');state[mode(key)]=online;}
    }),
    match:async(file,{cacheName})=>new Response('<head></head><script src="./app.js"></script>'+state[mode(cacheName)])
  };
  const self={registration:{scope},addEventListener(k,fn){events[k]=fn;}};
  runInNewContext(read('sw.js'),{self,caches,Request:class {}, Response,URL,setTimeout,clearTimeout,
    fetch:async()=>{checks++;return version(online);}});
  async function open(search){
    let result;
    events.fetch({request:{url:scope+search,mode:'navigate',method:'GET'},respondWith(p){result=p;}});
    return (await result).text();
  }
  assert.match(await open('?lang=ja'),/navigator.standalone/);
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,0);
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,1);
  online=3;broken=true;
  assert.match(await open('?__launch=browser'),/__assets=browser.*2$/);
  assert.equal(checks,2);
  broken=false;
  assert.match(await open('?__launch=installed'),/__assets=installed.*1$/);
  assert.equal(checks,2);
  assert.match(await open('?__launch=browser'),/__assets=browser.*3$/);
  assert.deepEqual(state,{manual:1,browser:3});
});

test('R2 compliance: OG tags, design tokens, reduced motion, R053 share, toast, recovery and schema prefs', () => {
  const index = read('index.html');
  const css = read('style.css');
  const app = read('app.js');
  const offline = read('offline.html');

  for (const prop of ['og:type', 'og:title', 'og:description']) {
    assert.match(index, new RegExp(`<meta\\s+property="${prop}"\\s+content="[^"]+"`));
  }
  assert.doesNotMatch(offline, /property="og:/);

  for (const token of ['--bg:', '--surface:', '--ink:', '--accent:', '--line:', '--radius:', '--tap-min:']) {
    assert.ok(css.includes(token), 'Missing token ' + token);
  }
  assert.doesNotMatch(css, /#keys button[^{]*\{[^}]*var\(--ink\b/);
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);

  const helpDialog = index.match(/<dialog id="info"[\s\S]*?<\/dialog>/)?.[0] || '';
  const sharePos = helpDialog.indexOf('id="shareApp"');
  const usagePos = helpDialog.indexOf('data-text="usage"');
  assert.ok(sharePos > 0 && usagePos > sharePos, 'R053 share button must be at top of Help dialog');
  assert.ok(index.includes('id="toast"') && index.includes('id="recovery"'));
  assert.ok(offline.includes('id="shareApp"') && offline.includes('id="toast"') && offline.includes('id="recovery"'));

  assert.match(app, /schemaVersion/);
  assert.match(app, /addEventListener\('error'/);
  assert.match(app, /addEventListener\('unhandledrejection'/);
  assert.match(app, /navigator\.share/);
  assert.match(app, /event\.key === '\?'/);
  assert.doesNotMatch(index, /https?:\/\/(?:cdn|unpkg|jsdelivr|fonts\.googleapis|fonts\.gstatic)/i);

  const lum = hex => {
    const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const ratio = (a, b) => {
    const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  };
  assert.ok(ratio('#575a52', '#eeece5') >= 4.5, 'Header version contrast');
  assert.ok(ratio('#ffffff', '#c44c24') >= 4.5, 'Orange key contrast');
});

test('v016 review polish: screen copy, Ctrl+C, erase confirm, public ?theme share, language in Help', () => {
  const index = read('index.html');
  const css = read('style.css');
  const app = read('app.js');
  const personalize = read('personalize.js');

  assert.match(index, /<div id="screen"[^>]*role="button"[^>]*tabindex="0"[^>]*data-label="copyResult"/);
  assert.match(app, /async function copyResult\(/);
  assert.match(app, /event\.key === 'c' \|\| event\.key === 'C'/);
  assert.match(app, /eraseConfirm/);
  assert.match(css, /#erase\.confirming/);
  assert.match(css, /#studio #themeGrid \.themeCard\[data-theme="classic"\]/);
  assert.match(personalize, /getPublicTheme\(/);
  assert.match(personalize, /get\('theme'\)/);
  assert.doesNotMatch(personalize, /confirm\(t\.sensitive/);
  const header = index.match(/<header>[\s\S]*?<\/header>/)?.[0] || '';
  assert.doesNotMatch(header, /id="language"/);
  const helpDialog = index.match(/<dialog id="info"[\s\S]*?<\/dialog>/)?.[0] || '';
  assert.match(helpDialog, /id="language"/);
  assert.match(helpDialog, /data-text="shortcuts"/);
});

import '../tests/constitution.test.mjs';
