'use strict';

const el = id => document.getElementById(id);
const calc = new Calculator();
const storageKey = 'webCalculator.language';
const prefsKey = 'webCalculator.prefs';
const PREFS_SCHEMA = 1;
const CANONICAL_SHARE_URL = 'https://peterkuo.github.io/calculator/';

function readPrefs() {
  try {
    const raw = localStorage.getItem(prefsKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && parsed.schemaVersion === PREFS_SCHEMA) {
        return { schemaVersion: PREFS_SCHEMA, language: matchLanguage(parsed.language) || '' };
      }
    }
  } catch {}
  try {
    const legacy = matchLanguage(localStorage.getItem(storageKey));
    if (legacy) return { schemaVersion: PREFS_SCHEMA, language: legacy };
  } catch {}
  return { schemaVersion: PREFS_SCHEMA, language: '' };
}

function writePrefs(lang) {
  const value = matchLanguage(lang) || '';
  try {
    if (value) {
      localStorage.setItem(prefsKey, JSON.stringify({ schemaVersion: PREFS_SCHEMA, language: value }));
      localStorage.setItem(storageKey, value);
    } else {
      localStorage.removeItem(prefsKey);
      localStorage.removeItem(storageKey);
    }
  } catch {}
}

function clearPrefs() {
  try {
    localStorage.removeItem(prefsKey);
    localStorage.removeItem(storageKey);
  } catch {}
}

const language = el('language');
let choice = matchLanguage(new URLSearchParams(location.search).get('lang')) || readPrefs().language || null;
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

let toastTimer;
let toastFadeTimer;
function showToast(text) {
  const toast = el('toast');
  if (!toast || !text) return;
  clearTimeout(toastTimer);
  clearTimeout(toastFadeTimer);
  toast.textContent = text;
  const openDialog = document.querySelector('dialog[open]');
  if (typeof toast.showPopover === 'function') {
    try { if (!toast.matches(':popover-open')) toast.showPopover(); } catch {
      (openDialog || document.body).append(toast);
    }
  } else {
    (openDialog || document.body).append(toast);
  }
  toast.classList.add('show');
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    toastFadeTimer = setTimeout(() => {
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
      if (toast.parentElement !== document.body) document.body.append(toast);
    }, 240);
  }, 1800);
}

function shareUrl() {
  let base = CANONICAL_SHARE_URL;
  if (location.protocol === 'https:' || location.protocol === 'http:') {
    base = location.origin === 'https://peterkuo.github.io' ? CANONICAL_SHARE_URL : location.origin + location.pathname;
  }
  const theme = personalization.getPublicTheme();
  return theme ? base + '?theme=' + encodeURIComponent(theme) : base;
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.cssText = 'position:fixed;opacity:0;pointer-events:none;left:-9999px';
    const host = document.querySelector('dialog[open]') || document.body;
    host.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

function showRecovery() {
  const bar = el('recovery');
  if (!bar) return;
  const openDialog = document.querySelector('dialog[open]');
  if (openDialog && bar.parentElement !== openDialog) openDialog.append(bar);
  bar.hidden = false;
}
function isBenignError(detail) {
  return /ResizeObserver loop/i.test(String(detail || ''));
}
window.addEventListener('error', event => {
  if (isBenignError(event.message || event.error?.message)) return;
  showRecovery();
});
window.addEventListener('unhandledrejection', event => {
  if (isBenignError(event.reason?.message || event.reason)) return;
  showRecovery();
});
el('recoveryReload').onclick = () => location.reload();
el('recoveryReset').onclick = () => {
  clearPrefs();
  location.reload();
};
el('recoveryClose').onclick = () => {
  const bar = el('recovery');
  bar.hidden = true;
  if (bar.parentElement !== document.body) document.body.append(bar);
};

function translate() {
  const code = choice || detectLanguage(navigator.languages, navigator.language);
  const t = messages[code];
  document.documentElement.lang = code;
  updateInstallName(code);
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const node of document.querySelectorAll('[data-label]')) {
    node.setAttribute('aria-label', t[node.dataset.label]);
    node.title = t[node.dataset.label];
  }
  for (const node of document.querySelectorAll('[data-text]')) node.textContent = t[node.dataset.text];
  personalization.translate(t);
  resetEraseConfirm();
  render();
}
language.onchange = () => {
  choice = matchLanguage(language.value);
  writePrefs(choice);
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
  language.blur();
};
window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => el('info').showModal();
el('shareApp').onclick = async () => {
  const t = messages[document.documentElement.lang] || messages.en;
  const url = shareUrl();
  if (typeof navigator.share === 'function') {
    try {
      await navigator.share({ title: document.title, text: t.shareText, url });
      return;
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
  }
  showToast((await copyText(url)) ? t.shareCopied : t.shareFailed);
};

let eraseConfirmTimer;
function resetEraseConfirm() {
  clearTimeout(eraseConfirmTimer);
  const btn = el('erase');
  if (!btn) return;
  delete btn.dataset.confirm;
  btn.classList.remove('confirming');
  const t = messages[document.documentElement.lang] || messages.en;
  if (t?.erase) btn.textContent = t.erase;
}

function showHistory() {
  resetEraseConfirm();
  const list = el('list');
  list.replaceChildren();
  el('empty').hidden = !!calc.history.length;
  el('erase').hidden = !calc.history.length;
  for (const { expression, text, result } of calc.history) {
    const button = document.createElement('button');
    const line = document.createElement('span');
    line.textContent = expression;
    button.append(line, pretty(text));
    button.onclick = () => {
      calc.recall(result);
      el('history').close();
      render();
    };
    list.append(button);
  }
  if (!el('history').open) el('history').showModal();
}

el('recent').onclick = showHistory;
el('history').addEventListener('close', resetEraseConfirm);
el('erase').onclick = () => {
  const btn = el('erase');
  const t = messages[document.documentElement.lang] || messages.en;
  if (!btn.dataset.confirm) {
    btn.dataset.confirm = '1';
    btn.classList.add('confirming');
    btn.textContent = t.eraseConfirm;
    clearTimeout(eraseConfirmTimer);
    eraseConfirmTimer = setTimeout(resetEraseConfirm, 3500);
    return;
  }
  resetEraseConfirm();
  calc.history.length = 0;
  showHistory();
  el('history').querySelector('form button').focus();
};

async function copyResult() {
  if (calc.error) return;
  const t = messages[document.documentElement.lang] || messages.en;
  const ok = await copyText(calc.text);
  showToast(ok ? t.resultCopied + ' · ' + pretty(calc.text) : t.shareFailed);
}

const screen = el('screen');
screen.onclick = () => {
  if (window.getSelection?.().toString()) return;
  copyResult();
};
screen.onkeydown = event => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  event.preventDefault();
  copyResult();
};

// Each digit uses the same seven segments. The viewBox scales the whole
// readout together, including the decimal point and thousands separators.
const segments = {
  a: 'M3 2H47L40 9H10Z', b: 'M48 3V40L44 44L40 40V11Z',
  c: 'M48 87V50L44 46L40 50V79Z', d: 'M3 88H47L40 81H10Z',
  e: 'M2 87V50L6 46L10 50V79Z', f: 'M2 3V40L6 44L10 40V11Z',
  g: 'M7 45L11 41H39L43 45L39 49H11Z'
};
const glyphs = {
  0:'abcdef', 1:'bc', 2:'abdeg', 3:'abcdg', 4:'bcfg', 5:'acdfg',
  6:'acdefg', 7:'abc', 8:'abcdefg', 9:'abcdfg', '−':'g', E:'adefg'
};

function draw(text) {
  const svg = el('digits');
  const paths = [];
  let x = 0;
  for (const char of Array.from(text).reverse()) {
    if (char === '.' || char === ',') {
      x -= 10;
      paths.push('<path transform="translate(' + x + ')" d="' +
        (char === '.' ? 'M1 79H10V88H1Z' : 'M1 80H9V87L3 94H0L3 87H1Z') + '"/>');
      continue;
    }
    x -= 61;
    const ink = [...glyphs[char]].map(s => segments[s]).join('');
    paths.push('<path transform="translate(' + (x + 6) + ')" d="' + ink + '"/>');
  }
  const width = Math.max(366, -x);
  svg.setAttribute('viewBox', [-width, 0, width, 95].join(' '));
  svg.innerHTML = '<g transform="translate(5 0) skewX(-3)">' + paths.join('') + '</g>';
}

function render() {
  const error = messages[document.documentElement.lang][calc.error];
  const text = pretty(calc.text);
  el('expression').textContent = calc.expression;
  el('expression').scrollLeft = el('expression').scrollWidth;
  el('value').textContent = error || text;
  el('screen').classList.toggle('error', !!error);
  if (!error) draw(text);
  for (const button of document.querySelectorAll('.operator')) {
    button.classList.toggle('selected', calc.waiting && calc.op === button.dataset.key);
  }
}

el('keys').onclick = event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (event.detail) button.blur();
  calc.press(button.dataset.key);
  personalization.play(button.dataset.key);
  render();
};

const shortcuts = { Enter:'=', Escape:'AC', Delete:'AC', Backspace:'back', ',':'.', x:'*', X:'*', F9:'sign' };
document.addEventListener('keydown', event => {
  if (!event.defaultPrevented && (event.ctrlKey || event.metaKey) && !event.altKey &&
      (event.key === 'c' || event.key === 'C') &&
      !(event.target instanceof Element && event.target.matches('input, select, textarea')) &&
      !document.querySelector('dialog[open]') && !window.getSelection?.().toString()) {
    event.preventDefault();
    copyResult();
    return;
  }
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
      event.target === language || (event.target instanceof Element && event.target.matches('input, select, textarea')) ||
      document.querySelector('dialog[open]')) return;
  if (event.key === '?') {
    event.preventDefault();
    el('info').showModal();
    return;
  }
  if (event.key === 'Enter' && event.target instanceof Element && event.target.matches('button:focus-visible')) return;
  const key = shortcuts[event.key] || event.key;
  const button = Array.from(el('keys').children).find(node => node.dataset.key === key);
  if (!button) return;
  event.preventDefault();
  if (event.repeat && key !== 'back') return;
  if (event.target instanceof Element && event.target.matches('button')) event.target.blur();
  button.click();
  button.classList.add('pressed');
  setTimeout(() => button.classList.remove('pressed'), 95);
});
translate();
