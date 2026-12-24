'use strict';

// Media never leaves the browser. A backup contains a JPEG and 22.05 kHz mono PCM.
// Key names come from the calculator itself, independent of the current language.
const personalization = (() => {
  const $ = id => document.getElementById(id);
  const main = document.querySelector('main');
  const mainPaper = main.querySelector('.paper');
  const studio = $('studio');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const keys = [...$('keys').children];
  const names = keys.map(button => button.dataset.key);
  const sliders = ['zoom', 'brightness', 'transparency', 'volume'];

  const THEMES = [
    {
      id: 'classic', label: 'themeClassic', meta: '#eeece5',
      swatch: 'linear-gradient(135deg,#f6f5f0,#e8e6df)',
      dots: ['#fffefa', '#53625e', '#d65b31']
    },
    {
      id: 'walnut', label: 'themeWalnut', meta: '#4c2c16',
      swatch: 'linear-gradient(135deg,#6b3e1f,#462612 55%,#5c3419)',
      dots: ['#f5ecda', '#4a2a14', '#c96210'],
      svg: () => `<svg class="scene" viewBox="0 0 400 720" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="t-wal-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#6b3e1e"/><stop offset="28%" stop-color="#4e2b14"/>
            <stop offset="56%" stop-color="#62381c"/><stop offset="82%" stop-color="#452511"/><stop offset="100%" stop-color="#583118"/>
          </linearGradient>
          <filter id="t-wal-f"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.24" numOctaves="3" seed="7"/>
            <feColorMatrix values="0.35 0 0 0 0.22  0.22 0 0 0 0.11  0.1 0 0 0 0.04  0 0 0 0.42 0"/></filter>
        </defs>
        <rect width="400" height="720" fill="url(#t-wal-g)"/>
        <rect width="400" height="720" filter="url(#t-wal-f)"/>
        <g stroke="#291206" stroke-opacity=".22" fill="none" stroke-width="2">
          <path d="M0 70q120-12 240 6t160-8M0 165q140 10 260-7t140 5M0 280q110-14 230 9t170-6M0 410q150 12 270-9t130 7M0 540q130-10 250 8t150-5M0 645q140 8 260-6t140 4"/>
        </g>
      </svg>`
    },
    {
      id: 'silver', label: 'themeSilver', meta: '#cfd3d8',
      swatch: 'linear-gradient(135deg,#e7eaee,#b8bec6 55%,#dce0e5)',
      dots: ['#42454a', '#e4e6ea', '#c73423'],
      svg: () => `<svg class="scene" viewBox="0 0 400 720" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="t-sil-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#e3e6ea"/><stop offset="30%" stop-color="#c3c8cf"/>
            <stop offset="55%" stop-color="#eceff2"/><stop offset="80%" stop-color="#b7bdc5"/><stop offset="100%" stop-color="#d5d9df"/>
          </linearGradient>
          <filter id="t-sil-f"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.58" numOctaves="2" seed="3"/>
            <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.37  0 0 0 0 0.4  0 0 0 0.16 0"/></filter>
        </defs>
        <rect width="400" height="720" fill="url(#t-sil-g)"/>
        <rect width="400" height="720" filter="url(#t-sil-f)"/>
      </svg>`
    },
    {
      id: 'blackgold', label: 'themeBlackgold', meta: '#171719',
      swatch: 'linear-gradient(135deg,#252529,#111113)',
      dots: ['#26262a', '#d8b45c', '#ab3817'],
      svg: () => `<svg class="scene" viewBox="0 0 400 720" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <radialGradient id="t-bg-g" cx="30%" cy="18%" r="85%">
            <stop offset="0%" stop-color="#28282c"/><stop offset="60%" stop-color="#151517"/><stop offset="100%" stop-color="#0d0d0f"/>
          </radialGradient>
          <filter id="t-bg-f"><feTurbulence type="fractalNoise" baseFrequency="0.52" numOctaves="3" seed="11"/>
            <feColorMatrix values="0.2 0 0 0 0.08  0.2 0 0 0 0.08  0.2 0 0 0 0.09  0 0 0 0.28 0"/></filter>
        </defs>
        <rect width="400" height="720" fill="url(#t-bg-g)"/>
        <rect width="400" height="720" filter="url(#t-bg-f)"/>
      </svg>`
    },
    {
      id: 'seigaiha', label: 'themeSeigaiha', meta: '#163664',
      swatch: 'linear-gradient(135deg,#25528c,#132f5a)',
      dots: ['#5a82b5', '#1b3d70', '#c85024'],
      svg: () => `<svg class="scene" width="100%" height="100%" aria-hidden="true">
        <defs>
          <pattern id="t-sei-p" width="60" height="30" patternUnits="userSpaceOnUse">
            <rect width="60" height="30" fill="#153562"/>
            <g fill="#1b4379" stroke="#7aa4d4" stroke-width="1.25" stroke-opacity=".58">
              <circle cx="0" cy="30" r="28"/><circle cx="0" cy="30" r="21"/><circle cx="0" cy="30" r="14"/><circle cx="0" cy="30" r="7"/>
              <circle cx="60" cy="30" r="28"/><circle cx="60" cy="30" r="21"/><circle cx="60" cy="30" r="14"/><circle cx="60" cy="30" r="7"/>
              <circle cx="30" cy="15" r="28"/><circle cx="30" cy="15" r="21"/><circle cx="30" cy="15" r="14"/><circle cx="30" cy="15" r="7"/>
              <circle cx="0" cy="0" r="28"/><circle cx="0" cy="0" r="21"/><circle cx="0" cy="0" r="14"/><circle cx="0" cy="0" r="7"/>
              <circle cx="60" cy="0" r="28"/><circle cx="60" cy="0" r="21"/><circle cx="60" cy="0" r="14"/><circle cx="60" cy="0" r="7"/>
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#t-sei-p)"/>
      </svg>`
    },
    {
      id: 'inkwash', label: 'themeInkwash', meta: '#ede8da',
      swatch: 'linear-gradient(180deg,#f1ede0,#c7d5c6 62%,#8aa68d)',
      dots: ['#f7f4eb', '#527355', '#ba442b'],
      svg: () => `<svg class="scene" viewBox="0 0 400 720" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <linearGradient id="t-ink-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f2eee2"/><stop offset="55%" stop-color="#e8e6da"/><stop offset="100%" stop-color="#d8dfd4"/>
          </linearGradient>
          <linearGradient id="t-ink-m1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7c9a8d" stop-opacity=".55"/><stop offset="100%" stop-color="#dce4dc" stop-opacity=".1"/>
          </linearGradient>
          <linearGradient id="t-ink-m2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#5d7f71" stop-opacity=".68"/><stop offset="100%" stop-color="#c6d5c9" stop-opacity=".15"/>
          </linearGradient>
          <linearGradient id="t-ink-m3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#436154" stop-opacity=".82"/><stop offset="100%" stop-color="#7c9684" stop-opacity=".4"/>
          </linearGradient>
        </defs>
        <rect width="400" height="720" fill="url(#t-ink-bg)"/>
        <path d="M-20 130 Q70 55 155 105 T310 68 Q365 48 420 98 L420 260 L-20 260Z" fill="url(#t-ink-m1)"/>
        <path d="M-20 250 Q95 165 190 220 T360 185 L420 215 L420 430 L-20 430Z" fill="url(#t-ink-m2)"/>
        <path d="M-20 465 Q80 390 175 438 T340 405 Q385 390 420 420 L420 620 L-20 620Z" fill="url(#t-ink-m2)"/>
        <path d="M-20 635 Q65 560 155 605 T295 628 Q355 595 420 635 L420 730 L-20 730Z" fill="url(#t-ink-m3)"/>
        <g fill="#355242" opacity=".78">
          <path d="M96 630 l-3-42 h6z"/><ellipse cx="96" cy="586" rx="22" ry="7"/><ellipse cx="86" cy="596" rx="16" ry="5"/><ellipse cx="107" cy="598" rx="14" ry="5"/>
          <path d="M298 665 l-2.5-34 h5z"/><ellipse cx="298" cy="630" rx="18" ry="6"/><ellipse cx="288" cy="639" rx="13" ry="4.5"/><ellipse cx="309" cy="640" rx="12" ry="4"/>
        </g>
        <ellipse cx="200" cy="510" rx="230" ry="38" fill="#f2eee2" opacity=".42"/>
      </svg>`
    },
    {
      id: 'galaxy', label: 'themeGalaxy', meta: '#0b1736',
      swatch: 'linear-gradient(135deg,#0d1b3f,#48377c 52%,#142854)',
      dots: ['#324d8c', '#20366c', '#6c97d8'],
      svg: () => `<svg class="scene" viewBox="0 0 400 720" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <linearGradient id="t-gal-bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#07112b"/><stop offset="50%" stop-color="#132552"/><stop offset="100%" stop-color="#0a1636"/>
          </linearGradient>
          <radialGradient id="t-gal-n1" cx="72%" cy="18%" r="48%">
            <stop offset="0%" stop-color="#9e78e8" stop-opacity=".55"/><stop offset="48%" stop-color="#4858a8" stop-opacity=".28"/><stop offset="100%" stop-color="#0a1636" stop-opacity="0"/>
          </radialGradient>
          <radialGradient id="t-gal-n2" cx="46%" cy="54%" r="52%">
            <stop offset="0%" stop-color="#b48cf5" stop-opacity=".46"/><stop offset="45%" stop-color="#4267b8" stop-opacity=".26"/><stop offset="100%" stop-color="#0a1636" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="400" height="720" fill="url(#t-gal-bg)"/>
        <rect width="400" height="720" fill="url(#t-gal-n1)"/>
        <rect width="400" height="720" fill="url(#t-gal-n2)"/>
        <g fill="#ffffff">
          <circle cx="42" cy="48" r="1.4" opacity=".85"/><circle cx="118" cy="34" r="1" opacity=".7"/><circle cx="215" cy="52" r="1.6" opacity=".9"/>
          <circle cx="288" cy="28" r="1.8" opacity=".95"/><circle cx="348" cy="64" r="1.2" opacity=".8"/><circle cx="312" cy="112" r="1.4" opacity=".85"/>
          <circle cx="76" cy="128" r="1.1" opacity=".65"/><circle cx="164" cy="155" r="1.5" opacity=".8"/><circle cx="256" cy="188" r="1.9" opacity=".95"/>
          <circle cx="332" cy="235" r="1.3" opacity=".8"/><circle cx="52" cy="245" r="1.5" opacity=".75"/><circle cx="188" cy="295" r="1.7" opacity=".9"/>
          <circle cx="242" cy="342" r="1.2" opacity=".85"/><circle cx="94" cy="382" r="1.4" opacity=".7"/><circle cx="310" cy="415" r="1.6" opacity=".85"/>
          <circle cx="152" cy="448" r="1.8" opacity=".9"/><circle cx="206" cy="495" r="1.3" opacity=".8"/><circle cx="64" cy="520" r="1.5" opacity=".85"/>
          <circle cx="352" cy="535" r="1.4" opacity=".75"/><circle cx="128" cy="575" r="1.2" opacity=".8"/><circle cx="268" cy="590" r="1.5" opacity=".85"/>
          <circle cx="222" cy="240" r="2.3" opacity=".95"/><circle cx="176" cy="396" r="2.2" opacity=".9"/>
        </g>
        <path d="M0 720 V660 L14 676 L26 638 L42 674 L58 646 L76 682 L94 654 L112 686 L132 664 L152 690 L176 672 L198 692 L222 666 L246 686 L268 646 L288 678 L308 634 L328 672 L348 644 L368 676 L386 648 L400 672 V720Z" fill="#050b1c"/>
      </svg>`
    },
    {
      id: 'gold', label: 'themeGold', meta: '#cfa134',
      swatch: 'linear-gradient(135deg,#fae7a6,#c79222 50%,#f5da82)',
      dots: ['#1f1b13', '#e6be56', '#a81d2c'],
      svg: () => `<svg class="scene" viewBox="0 0 400 720" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="t-gld-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#f7e29a"/><stop offset="28%" stop-color="#c99527"/>
            <stop offset="52%" stop-color="#fbe9ad"/><stop offset="78%" stop-color="#b57f18"/><stop offset="100%" stop-color="#e8c35f"/>
          </linearGradient>
          <filter id="t-gld-f"><feTurbulence type="fractalNoise" baseFrequency="0.01 0.5" numOctaves="2" seed="9"/>
            <feColorMatrix values="0.3 0 0 0 0.25  0.22 0 0 0 0.16  0.05 0 0 0 0  0 0 0 0.16 0"/></filter>
        </defs>
        <rect width="400" height="720" fill="url(#t-gld-g)"/>
        <rect width="400" height="720" filter="url(#t-gld-f)"/>
        <g fill="#fffbe6" opacity=".6">
          <path d="M72 68l3 10 10 3-10 3-3 10-3-10-10-3 10-3z"/>
          <path d="M332 146l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>
          <path d="M348 625l2.5 8 8 2.5-8 2.5-2.5 8-2.5-8-8-2.5 8-2.5z"/>
        </g>
      </svg>`
    },
    {
      id: 'cyber', label: 'themeCyber', meta: '#131922',
      swatch: 'linear-gradient(135deg,#1d2635,#0e131b)',
      dots: ['#242d3b', '#125369', '#d93b58'],
      svg: () => `<svg class="scene" width="100%" height="100%" aria-hidden="true">
        <defs>
          <pattern id="t-cyb-p" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <rect width="12" height="12" fill="#131922"/>
            <rect width="5" height="12" fill="#1c2533"/>
            <line x1="5" y1="0" x2="5" y2="12" stroke="#3be8ff" stroke-opacity=".08" stroke-width="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#t-cyb-p)"/>
      </svg>`
    },
    {
      id: 'soulred', label: 'themeSoulred', meta: '#7a0a16',
      swatch: 'linear-gradient(135deg,#c91628,#630711 65%,#9e0e1e)',
      dots: ['#241b1d', '#961220', '#e02430'],
      svg: () => `<svg class="scene" viewBox="0 0 400 720" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="t-red-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#3c040b"/><stop offset="36%" stop-color="#9e0c1d"/>
            <stop offset="60%" stop-color="#cc182b"/><stop offset="85%" stop-color="#6e0713"/><stop offset="100%" stop-color="#360309"/>
          </linearGradient>
          <radialGradient id="t-red-s" cx="28%" cy="22%" r="65%">
            <stop offset="0%" stop-color="#ff6b78" stop-opacity=".35"/><stop offset="55%" stop-color="#c81428" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="400" height="720" fill="url(#t-red-g)"/>
        <rect width="400" height="720" fill="url(#t-red-s)"/>
      </svg>`
    },
    {
      id: 'obsidian', label: 'themeObsidian', meta: '#121315',
      swatch: 'linear-gradient(135deg,#202226,#0e0f11)',
      dots: ['#222428', '#31353b', '#3b514c'],
      svg: () => `<svg class="scene" viewBox="0 0 400 720" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="t-obs-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#1a1c1f"/><stop offset="50%" stop-color="#121315"/><stop offset="100%" stop-color="#0c0d0f"/>
          </linearGradient>
        </defs>
        <rect width="400" height="720" fill="url(#t-obs-g)"/>
      </svg>`
    },
    {
      id: 'retro80', label: 'themeRetro80', meta: '#c4bfb0',
      swatch: 'linear-gradient(135deg,#d1ccbe,#b0aa99)',
      dots: ['#e0dcd0', '#6d6a62', '#9e4731'],
      svg: () => `<svg class="scene" viewBox="0 0 400 720" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="t-ret-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#cfc9ba"/><stop offset="50%" stop-color="#c2bdb0"/><stop offset="100%" stop-color="#b4afa0"/>
          </linearGradient>
          <filter id="t-ret-f"><feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="17"/>
            <feColorMatrix values="0.2 0 0 0 0.25  0.2 0 0 0 0.24  0.18 0 0 0 0.2  0 0 0 0.14 0"/></filter>
        </defs>
        <rect width="400" height="720" fill="url(#t-ret-g)"/>
        <rect width="400" height="720" filter="url(#t-ret-f)"/>
      </svg>`
    },
    {
      id: 'rainbow', label: 'themeRainbow', meta: '#ffd2e4',
      swatch: 'linear-gradient(135deg,#ffc8dc,#fff0b3 32%,#bff0d8 64%,#d8c4ff)',
      dots: ['#fff7fc', '#b388eb', '#f05a98'],
      svg: () => `<svg class="scene" viewBox="0 0 400 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <linearGradient id="t-rbw-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ffc9df"/><stop offset="25%" stop-color="#fff1b8"/>
            <stop offset="50%" stop-color="#c4f2db"/><stop offset="75%" stop-color="#c4e4ff"/><stop offset="100%" stop-color="#e2c8ff"/>
          </linearGradient>
        </defs>
        <rect width="400" height="720" fill="url(#t-rbw-g)"/>
        <g fill="#ffffff" opacity=".68">
          <circle cx="58" cy="76" r="14" opacity=".28"/><circle cx="344" cy="112" r="20" opacity=".25"/>
          <circle cx="88" cy="430" r="18" opacity=".24"/><circle cx="326" cy="590" r="22" opacity=".26"/>
          <path d="M52 54l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/>
          <path d="M342 78l2.5 8 8 2.5-8 2.5-2.5 8-2.5-8-8-2.5 8-2.5z"/>
          <path d="M362 340l2.5 7 7 2.5-7 2.5-2.5 7-2.5-7-7-2.5 7-2.5z"/>
          <path d="M44 585l3 9 9 3-9 3-3 9-3-9-9-3 9-3z"/>
          <path d="M210 660l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>
        </g>
      </svg>`
    },
    {
      id: 'photo', label: 'themePhoto', meta: '#eeece5',
      swatch: 'linear-gradient(135deg,#c9dfd2,#efe9d6)',
      dots: ['#fffefa', '#53625e', '#d65b31']
    }
  ];
  const THEME_MAP = new Map(THEMES.map(item => [item.id, item]));
  const THEME_CLASSES = THEMES.map(item => 't-' + item.id);

  const defaults = () => ({
    format: 'calculator-1', theme: 'classic', photo: '', x: .5, y: .5, zoom: 100, brightness: 100,
    transparency: 0, ink: '', sounds: {}, mute: false, volume: 80
  });
  const sampleRate = 22050;
  const seconds = 5;
  const label = button => button.textContent.trim() || '⌫';
  let settings = defaults(), image, db, t;
  let key = '7', audio, gain, recording, busy = false;
  let renderedTheme = '';
  const buffers = new Map();
  const supportsAudio = !!((window.AudioContext || window.webkitAudioContext) && window.OfflineAudioContext);
  const tell = field => { $('notice').textContent = t[field] || ''; };
  const temporary = () => { $('storageWarning').hidden = false; };
  const clamp = n => Math.min(1, Math.max(0, n));
  const valid = condition => { if (!condition) throw Error('Invalid media or settings'); };

  // Build the 14 appearance cards (Classic + 12 built-in themes + Custom Photo).
  const themeButtons = new Map();
  const grid = $('themeGrid');
  for (const item of THEMES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'themeCard';
    btn.dataset.theme = item.id;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    const preview = document.createElement('span');
    preview.className = 'swatch';
    preview.style.background = item.swatch;
    for (const dotColor of item.dots) {
      const dot = document.createElement('i');
      dot.style.background = dotColor;
      preview.append(dot);
    }
    const caption = document.createElement('span');
    caption.className = 'themeName';
    caption.dataset.text = item.label;
    btn.append(preview, caption);
    btn.onclick = () => {
      if (settings.theme === item.id) return;
      settings.theme = item.id;
      paint();
      syncKeys();
      save();
    };
    grid.append(btn);
    themeButtons.set(item.id, btn);
  }

  function openStore() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('calculator.personal', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('settings');
      request.onerror = request.onblocked = reject;
      request.onsuccess = () => {
        db = request.result;
        const read = db.transaction('settings').objectStore('settings').get('current');
        read.onsuccess = () => resolve(read.result);
        read.onerror = reject;
      };
    });
  }

  function save() {
    if (!db) return temporary();
    try {
      const tx = db.transaction('settings', 'readwrite');
      tx.objectStore('settings').put(settings, 'current');
      tx.onabort = temporary;
      tx.oncomplete = () => { $('storageWarning').hidden = true; };
    } catch { temporary(); }
  }

  // Apply the same cover crop to the preview and the full calculator case when using Custom Photo.
  function layout() {
    const crop = $('crop');
    const aspect = main.clientWidth / main.clientHeight;
    crop.style.aspectRatio = String(aspect);
    crop.style.maxWidth = aspect * 290 + 'px';
    if (!image) return;
    const boxes = settings.theme === 'photo' ? [main, crop] : [crop];
    for (const box of boxes) {
      const paper = box.querySelector('.paper');
      const w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) continue;
      const scale = Math.max(w / image.width, h / image.height) * settings.zoom / 100;
      paper.style.backgroundSize = image.width * scale + 'px ' + image.height * scale + 'px';
      paper.style.backgroundPosition = settings.x * 100 + '% ' + settings.y * 100 + '%';
      paper.style.filter = 'brightness(' + settings.brightness + '%)';
    }
  }
  new ResizeObserver(layout).observe(main);
  new ResizeObserver(layout).observe($('crop'));

  let drag;
  $('crop').onpointerdown = event => {
    if (!image || !event.isPrimary) return;
    const box = $('crop');
    box.setPointerCapture(event.pointerId);
    const scale = Math.max(box.clientWidth / image.width, box.clientHeight / image.height) * settings.zoom / 100;
    drag = { id:event.pointerId, x:event.clientX, y:event.clientY, left:settings.x, top:settings.y,
      dx:image.width * scale - box.clientWidth, dy:image.height * scale - box.clientHeight };
  };
  $('crop').onpointermove = event => {
    if (drag?.id !== event.pointerId) return;
    if (drag.dx > .1) settings.x = clamp(drag.left + (drag.x - event.clientX) / drag.dx);
    if (drag.dy > .1) settings.y = clamp(drag.top + (drag.y - event.clientY) / drag.dy);
    layout();
  };
  $('crop').onlostpointercapture = () => { drag = null; save(); };
  $('crop').onkeydown = event => {
    const step = { ArrowLeft:[1,0], ArrowRight:[-1,0], ArrowUp:[0,1], ArrowDown:[0,-1] }[event.key];
    if (!step || !image) return;
    event.preventDefault();
    settings.x = clamp(settings.x + step[0] / 20);
    settings.y = clamp(settings.y + step[1] / 20);
    layout();
    save();
  };

  function paint() {
    const theme = THEME_MAP.get(settings.theme) || THEMES[0];
    const isPhoto = theme.id === 'photo';
    const isBuiltIn = !isPhoto && theme.id !== 'classic';

    main.classList.remove(...THEME_CLASSES);
    document.body.classList.remove(...THEME_CLASSES);
    if (isBuiltIn) {
      main.classList.add('t-' + theme.id);
      document.body.classList.add('t-' + theme.id);
    }
    if (themeMeta) themeMeta.content = theme.meta;

    for (const [id, btn] of themeButtons) btn.setAttribute('aria-checked', String(id === theme.id));
    $('customControls').hidden = !isPhoto;

    main.classList.toggle('photo', isPhoto && !!image);
    $('crop').classList.toggle('movable', !!image);
    $('crop').tabIndex = image ? 0 : -1;
    $('dragTip').hidden = !image;
    $('emptyPhoto').hidden = !!image;
    if (image) $('crop').setAttribute('aria-describedby','dragTip');
    else $('crop').removeAttribute('aria-describedby');
    for (const id of ['zoom','brightness','removePhoto']) $(id).disabled = !image;
    for (const id of sliders) {
      $(id).value = settings[id];
      $(id + 'Value').textContent = settings[id] + '%';
    }
    $('ink').value = settings.ink || '#30342f';
    $('autoInk').disabled = !settings.ink;

    if (renderedTheme !== theme.id) {
      mainPaper.innerHTML = theme.svg ? theme.svg() : '';
      renderedTheme = theme.id;
    }
    if (isPhoto) {
      mainPaper.style.backgroundImage = image ? 'url("' + settings.photo + '")' : '';
      document.body.style.setProperty('--opacity', 1 - settings.transparency / 100);
      document.body.style.setProperty('--ink', settings.ink);
      for (const button of [...keys,...document.querySelectorAll('.samples span')]) {
        const color = getComputedStyle(button).color.match(/\d+/g).map(Number);
        const dark = color[0]*.299 + color[1]*.587 + color[2]*.114 < 145;
        button.style.setProperty('--outline', dark ? '#fff' : '#151916');
        button.classList.toggle('outlined', !!settings.ink || settings.transparency > 0);
      }
    } else {
      mainPaper.style.backgroundImage = '';
      mainPaper.style.backgroundSize = '';
      mainPaper.style.backgroundPosition = '';
      mainPaper.style.filter = '';
      document.body.style.removeProperty('--opacity');
      document.body.style.removeProperty('--ink');
      for (const button of [...keys,...document.querySelectorAll('.samples span')]) {
        button.style.removeProperty('--outline');
        button.classList.remove('outlined');
      }
    }

    $('mute').checked = settings.mute;
    if (gain) gain.gain.value = settings.mute ? 0 : settings.volume / 100;
    layout();
  }
  function setPhoto(next) {
    image = next;
    const cropPaper = $('crop').querySelector('.paper');
    cropPaper.style.backgroundImage = image ? 'url("' + settings.photo + '")' : '';
    if (!image) {
      cropPaper.style.backgroundSize = '';
      cropPaper.style.backgroundPosition = '';
      cropPaper.style.filter = '';
    }
    paint();
  }

  function syncKeys() {
    const locked = !!recording || busy;
    for (const [i, button] of [...$('picker').children].entries()) {
      const assigned = !!settings.sounds[names[i]];
      button.classList.toggle('assigned', assigned);
      button.setAttribute('aria-pressed', names[i] === key);
      button.setAttribute('aria-label', (keys[i].title || label(keys[i])) + (assigned ? ' · ' + t.sounds : ''));
      button.disabled = locked;
    }
    $('keyName').textContent = label(keys[names.indexOf(key)]);
    $('listen').disabled = !supportsAudio || locked || !settings.sounds[key] || settings.mute || !settings.volume;
    $('removeSound').disabled = locked || !settings.sounds[key];
    $('record').classList.toggle('live', !!recording);
    $('record').textContent = recording ? t.stop : t.record;
    $('record').disabled = !supportsAudio || busy;
    for (const id of ['importSound','choosePhoto','importSettings','resetSettings']) $(id).disabled = locked;
    if (!supportsAudio) $('importSound').disabled = true;
    for (const button of $('sections').children) button.disabled = locked;
    for (const btn of themeButtons.values()) btn.disabled = locked;
  }

  function update(change) {
    Object.assign(settings, change);
    paint();
    syncKeys();
    save();
  }
  for (const id of [...sliders,'ink']) {
    $(id).oninput = () => {
      if (id === 'ink' && !/^#[a-f0-9]{6}$/i.test($('ink').value)) return;
      settings[id] = id === 'ink' ? $(id).value.toLowerCase() : Number($(id).value);
      paint();
      syncKeys();
    };
    $(id).onchange = () => { paint(); save(); };
  }
  if ($('ink').type !== 'color') {
    $('ink').className = 'hex';
    $('ink').maxLength = 7;
  }
  $('autoInk').onclick = () => update({ink:''});
  $('mute').onchange = () => update({mute:$('mute').checked});
  $('removePhoto').onclick = () => {
    if (!confirm(t.removePhoto + '?')) return;
    Object.assign(settings, { photo:'', zoom:100, brightness:100, x:.5, y:.5 });
    setPhoto(null);
    save();
  };

  async function loadImage(url) {
    const pic = new Image();
    pic.setAttribute('src', url);
    await pic.decode();
    valid(pic.width && pic.height);
    return pic;
  }
  async function photoData(file) {
    valid(file.size <= 32 * 1024 * 1024 && !/svg/i.test(file.type));
    const url = URL.createObjectURL(file);
    try {
      const source = await loadImage(url);
      const scale = Math.min(1, 2400 / Math.max(source.width, source.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(source.width * scale));
      canvas.height = Math.max(1, Math.round(source.height * scale));
      canvas.getContext('2d').drawImage(source, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL('image/jpeg', .88);
    } finally { URL.revokeObjectURL(url); }
  }

  // Resume synchronously inside the user gesture. A new source per tap allows rapid repeats.
  function context() {
    if (!audio) {
      audio = new (window.AudioContext || window.webkitAudioContext)();
      gain = audio.createGain();
      gain.gain.value = settings.mute ? 0 : settings.volume / 100;
      gain.connect(audio.destination);
    }
    if (audio.state !== 'running') audio.resume().catch(() => tell('audioError'));
    return audio;
  }
  function fromPCM(data) {
    valid(typeof data === 'string' && data.length <= sampleRate * seconds * 3);
    const raw = atob(data);
    valid(raw.length > 0 && raw.length % 2 === 0 && raw.length <= 2 * sampleRate * seconds);
    const samples = new Float32Array(raw.length / 2);
    for (let i=0; i<samples.length; i++) {
      const word = raw.charCodeAt(i*2) | raw.charCodeAt(i*2+1) << 8;
      samples[i] = (word << 16 >> 16) / 32768;
    }
    return samples;
  }
  function play(name) {
    if (!supportsAudio || !settings.sounds[name] || settings.mute || !settings.volume || recording) return;
    try {
      const ctx = context();
      if (!buffers.has(name)) {
        const samples = fromPCM(settings.sounds[name]);
        const buffer = ctx.createBuffer(1, samples.length, sampleRate);
        buffer.copyToChannel(samples, 0);
        buffers.set(name, buffer);
      }
      const source = ctx.createBufferSource();
      source.buffer = buffers.get(name);
      source.connect(gain);
      source.start();
    } catch { tell('audioError'); }
  }
  async function soundData(file) {
    valid(file.size > 0 && file.size <= 10 * 1024 * 1024);
    const decoded = await context().decodeAudioData(await file.arrayBuffer());
    const count = Math.floor(Math.min(decoded.duration, seconds) * sampleRate);
    valid(count > 0);
    const render = new OfflineAudioContext(1, count, sampleRate);
    const source = render.createBufferSource();
    source.buffer = decoded;
    source.connect(render.destination);
    source.start();
    const samples = (await render.startRendering()).getChannelData(0);
    let raw = '';
    for (const n of samples) {
      const value = Math.round(Math.min(1, Math.max(-1,n)) * 32767);
      raw += String.fromCharCode(value & 255, (value >> 8) & 255);
    }
    return btoa(raw);
  }

  async function processFile(task) {
    if (busy) return;
    busy = true;
    tell();
    syncKeys();
    try { await task(); }
    catch { tell('fileError'); }
    finally { busy = false; syncKeys(); }
  }
  function choose(button, input, handle) {
    $(button).onclick = () => $(input).click();
    $(input).onchange = () => {
      const file = $(input).files[0];
      $(input).value = '';
      if (file) processFile(() => handle(file));
    };
  }
  $('emptyPhoto').onclick = () => $('choosePhoto').click();
  choose('choosePhoto','photoFile',async file => {
    const photo = await photoData(file);
    const next = await loadImage(photo);
    if (image && !confirm(t.replace)) return;
    Object.assign(settings, {theme:'photo', photo, zoom:100, brightness:100, x:.5, y:.5});
    setPhoto(next);
    save();
  });
  function assignSound(name, data) {
    if (data && settings.sounds[name] && !confirm(t.replace)) return;
    if (data) settings.sounds[name] = data;
    else delete settings.sounds[name];
    buffers.delete(name);
    syncKeys();
    save();
  }
  choose('importSound','audioFile',async file => assignSound(key, await soundData(file)));
  $('removeSound').onclick = () => { if (confirm(t.removeSound + ' · ' + $('keyName').textContent + '?')) assignSound(key, ''); };
  $('listen').onclick = () => play(key);
  for (const button of keys) {
    const pick = document.createElement('button');
    pick.textContent = label(button);
    pick.onclick = () => { key = button.dataset.key; tell(); syncKeys(); };
    $('picker').append(pick);
  }

  function stopRecording(discard) {
    const session = recording;
    if (!session) return;
    recording = null;
    clearTimeout(session.timer);
    session.discard = discard;
    if (session.recorder?.state === 'recording') session.recorder.stop();
    session.stream?.getTracks().forEach(track => track.stop());
    if (session.recorder && !discard) busy = true;
    syncKeys();
  }
  $('record').onclick = async () => {
    if (recording) return stopRecording(!recording.recorder);
    tell();
    const session = {key};
    recording = session;
    syncKeys();
    try {
      if (!window.MediaRecorder || !navigator.mediaDevices?.getUserMedia) throw Error();
      context();
      const stream = await navigator.mediaDevices.getUserMedia({audio:true});
      if (session !== recording || !studio.open || document.hidden) {
        stream.getTracks().forEach(track => track.stop());
        if (session === recording) stopRecording(true);
        return;
      }
      session.stream = stream;
      const recorder = session.recorder = new MediaRecorder(stream);
      const parts = [];
      recorder.ondataavailable = event => parts.push(event.data);
      recorder.onstop = () => {
        if (session.discard) return;
        if (recording === session) stopRecording(false);
        busy = false;
        processFile(async () => {
          const clip = await soundData(new Blob(parts, {type:recorder.mimeType}));
          assignSound(session.key, clip);
        });
      };
      recorder.onerror = () => { stopRecording(true); tell('audioError'); };
      recorder.start();
      session.timer = setTimeout(() => stopRecording(false), seconds * 1000);
    } catch {
      if (recording === session) { stopRecording(true); tell('audioError'); }
    }
  };
  studio.addEventListener('close', () => { stopRecording(true); tell(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) stopRecording(true); });
  window.addEventListener('pagehide', () => stopRecording(true));

  // Validate the entire backup before replacing any working media.
  async function restore(data, ask) {
    const next = defaults();
    valid(data.format === next.format && typeof data.mute === 'boolean');
    valid(typeof data.ink === 'string' && /^(#[0-9a-f]{6})?$/.test(data.ink));
    next.ink = data.ink;
    next.mute = data.mute;
    for (const id of sliders) {
      const n = data[id];
      valid(Number.isInteger(n) && n >= Number($(id).min) && n <= Number($(id).max));
      next[id] = n;
    }
    for (const axis of ['x','y']) {
      valid(Number.isFinite(data[axis]) && clamp(data[axis]) === data[axis]);
      next[axis] = data[axis];
    }
    valid(data.sounds && typeof data.sounds === 'object' && !Array.isArray(data.sounds));
    for (const [name, sound] of Object.entries(data.sounds)) {
      valid(names.includes(name));
      fromPCM(sound);
      next.sounds[name] = sound;
    }
    let pic;
    if (data.photo !== '') {
      valid(typeof data.photo === 'string' && /^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+=*$/.test(data.photo));
      pic = await loadImage(data.photo);
      valid(pic.width <= 2400 && pic.height <= 2400);
      next.photo = data.photo;
    }
    if (data.theme === undefined) {
      next.theme = (next.photo || next.transparency > 0 || next.ink) ? 'photo' : 'classic';
    } else {
      valid(typeof data.theme === 'string' && THEME_MAP.has(data.theme));
      next.theme = data.theme;
    }
    if (ask && !confirm(t.replaceAll)) return;
    settings = next;
    buffers.clear();
    setPhoto(pic);
    syncKeys();
    if (ask) { save(); tell('applied'); }
  }
  $('exportSettings').onclick = () => {
    if (!confirm(t.sensitive + '\n' + t.exportSettings + '?')) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(settings)], {type:'application/json'}));
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.download = 'calculator-settings.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  choose('importSettings','settingsFile',async file => {
    valid(file.size <= 32 * 1024 * 1024);
    await restore(JSON.parse(await file.text()), true);
  });
  $('resetSettings').onclick = () => processFile(() => restore(defaults(), true));
  for (const button of $('sections').children) {
    button.onclick = () => {
      tell();
      for (const item of $('sections').children) {
        item.setAttribute('aria-pressed', item === button);
        $(item.getAttribute('aria-controls')).hidden = item !== button;
      }
      if (!supportsAudio && !$('soundSettings').hidden) tell('noAudio');
      studio.scrollTop = 0;
      layout();
    };
  }
  paint();
  $('palette').disabled = true;
  $('palette').onclick = () => { studio.showModal(); studio.scrollTop = 0; layout(); };
  openStore().then(data => data && restore(data, false)).catch(temporary)
    .finally(() => { $('palette').disabled = false; });
  return { play, translate(text) { t = text; syncKeys(); } };
})();
