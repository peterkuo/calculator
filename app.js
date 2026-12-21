'use strict';

const el = id => document.getElementById(id);
const calc = new Calculator();
const storageKey = 'webCalculator.language';
const language = el('language');
let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(storageKey)); } catch {}
el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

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
  render();
}
language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(storageKey, choice);
    else localStorage.removeItem(storageKey);
  } catch {}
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

function showHistory() {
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
el('erase').onclick = () => {
  calc.history.length = 0;
  showHistory();
  el('history').querySelector('form button').focus();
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
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
      event.target === language || document.querySelector('dialog[open]')) return;
  if (event.key === 'Enter' && event.target.matches('button:focus-visible')) return;
  const key = shortcuts[event.key] || event.key;
  const button = Array.from(el('keys').children).find(node => node.dataset.key === key);
  if (!button) return;
  event.preventDefault();
  if (event.repeat && key !== 'back') return;
  if (event.target.matches('button')) event.target.blur();
  button.click();
  button.classList.add('pressed');
  setTimeout(() => button.classList.remove('pressed'), 95);
});
translate();
