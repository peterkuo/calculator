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

  const texUrl = id => (typeof THEME_TEXTURES === 'object' && THEME_TEXTURES[id]) || '';

  const THEMES = [
    {
      id: 'classic', label: 'themeClassic', meta: '#eeece5',
      swatch: 'linear-gradient(135deg,#f6f5f0,#e8e6df)',
      dots: ['#fffefa', '#53625e', '#d65b31']
    },
    { id: 'walnut', label: 'themeWalnut', meta: '#4c2c16', tex: true, dots: ['#f5ecda', '#4a2a14', '#c96210'] },
    { id: 'silver', label: 'themeSilver', meta: '#cfd3d8', tex: true, dots: ['#42454a', '#e4e6ea', '#c73423'] },
    { id: 'blackgold', label: 'themeBlackgold', meta: '#171719', tex: true, dots: ['#26262a', '#e8c668', '#ab3817'] },
    { id: 'seigaiha', label: 'themeSeigaiha', meta: '#163664', tex: true, dots: ['#5a82b5', '#1b3d70', '#c85024'] },
    { id: 'inkwash', label: 'themeInkwash', meta: '#ede8da', tex: true, pos: 'center bottom', dots: ['#f7f4eb', '#527355', '#ba442b'] },
    { id: 'galaxy', label: 'themeGalaxy', meta: '#0b1736', tex: true, pos: 'center bottom', dots: ['#324d8c', '#20366c', '#6c97d8'] },
    { id: 'gold', label: 'themeGold', meta: '#cfa134', tex: true, dots: ['#1f1b13', '#f2d479', '#a81d2c'] },
    { id: 'cyber', label: 'themeCyber', meta: '#131922', tex: true, dots: ['#242d3b', '#125369', '#d93b58'] },
    { id: 'soulred', label: 'themeSoulred', meta: '#7a0a16', tex: true, dots: ['#241b1d', '#961220', '#e02430'] },
    { id: 'obsidian', label: 'themeObsidian', meta: '#121315', tex: true, dots: ['#222428', '#31353b', '#3b514c'] },
    { id: 'retro80', label: 'themeRetro80', meta: '#c4bfb0', tex: true, dots: ['#e0dcd0', '#6d6a62', '#9e4731'] },
    { id: 'rainbow', label: 'themeRainbow', meta: '#ffd2e4', tex: true, dots: ['#fff7fc', '#b388eb', '#f05a98'] },
    { id: 'photo', label: 'themePhoto', meta: '#eeece5', dots: ['#fffefa', '#53625e', '#d65b31'] }
  ];
  const THEME_MAP = new Map(THEMES.map(item => [item.id, item]));
  const PUBLIC_THEMES = new Set(THEMES.filter(item => item.id !== 'photo').map(item => item.id));
  const THEME_CLASSES = THEMES.map(item => 't-' + item.id);
  const urlThemeParam = new URLSearchParams(location.search).get('theme');
  let urlTheme = PUBLIC_THEMES.has(urlThemeParam) ? urlThemeParam : '';

  function clearUrlTheme() {
    if (!urlTheme) return;
    urlTheme = '';
    if (location.protocol !== 'file:') {
      const url = new URL(location.href);
      url.searchParams.delete('theme');
      history.replaceState(null, '', url);
    }
  }

  const defaults = () => ({
    format: 'calculator-1', schemaVersion: 1, theme: 'classic', photo: '', x: .5, y: .5, zoom: 100, brightness: 100,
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
  function askConfirm(message) {
    const dlg = $('confirmDialog');
    const msg = $('confirmMessage');
    const ok = $('confirmOk');
    const cancel = $('confirmCancel');
    if (!dlg || !msg || !ok || !cancel || typeof dlg.showModal !== 'function') return Promise.resolve(false);
    msg.textContent = message;
    return new Promise(resolve => {
      let done = false;
      const finish = result => {
        if (done) return;
        done = true;
        ok.removeEventListener('click', onOk);
        cancel.removeEventListener('click', onCancel);
        dlg.removeEventListener('cancel', onCancel);
        dlg.removeEventListener('close', onClose);
        if (dlg.open) dlg.close();
        resolve(result);
      };
      const onOk = () => finish(true);
      const onCancel = event => { if (event?.preventDefault) event.preventDefault(); finish(false); };
      const onClose = () => finish(false);
      ok.addEventListener('click', onOk);
      cancel.addEventListener('click', onCancel);
      dlg.addEventListener('cancel', onCancel);
      dlg.addEventListener('close', onClose);
      dlg.showModal();
    });
  }

  // Build the 13 theme cards (Classic + 12 built-in themes). Custom Photo has its own tab.
  const themeButtons = new Map();
  const grid = $('themeGrid');
  for (const item of THEMES) {
    if (item.id === 'photo') continue;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'themeCard';
    btn.dataset.theme = item.id;
    btn.setAttribute('role', 'radio');
    btn.setAttribute('aria-checked', 'false');
    const preview = document.createElement('span');
    preview.className = 'swatch';
    if (item.tex) {
      preview.style.backgroundImage = 'url("' + texUrl(item.id) + '")';
      preview.style.backgroundSize = 'cover';
      preview.style.backgroundPosition = item.pos || 'center';
    } else {
      preview.style.background = item.swatch;
    }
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
      if (settings.theme === item.id && !urlTheme) return;
      clearUrlTheme();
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
    $('usePhotoMode').hidden = isPhoto || (!image && !settings.transparency && !settings.ink);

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

    if (isPhoto) {
      mainPaper.style.backgroundImage = image ? 'url("' + settings.photo + '")' : '';
      document.body.style.setProperty('--opacity', 1 - settings.transparency / 100);
      document.body.style.setProperty('--key-ink', settings.ink);
      for (const button of [...keys,...document.querySelectorAll('.samples span')]) {
        const color = getComputedStyle(button).color.match(/\d+/g).map(Number);
        const dark = color[0]*.299 + color[1]*.587 + color[2]*.114 < 145;
        button.style.setProperty('--outline', dark ? '#fff' : '#151916');
        button.classList.toggle('outlined', !!settings.ink || settings.transparency > 0);
      }
    } else if (theme.tex) {
      mainPaper.style.backgroundImage = 'url("' + texUrl(theme.id) + '")';
      mainPaper.style.backgroundSize = 'cover';
      mainPaper.style.backgroundPosition = theme.pos || 'center center';
      mainPaper.style.filter = '';
      document.body.style.removeProperty('--opacity');
      document.body.style.removeProperty('--key-ink');
      for (const button of [...keys,...document.querySelectorAll('.samples span')]) {
        button.style.removeProperty('--outline');
        button.classList.remove('outlined');
      }
    } else {
      mainPaper.style.backgroundImage = '';
      mainPaper.style.backgroundSize = '';
      mainPaper.style.backgroundPosition = '';
      mainPaper.style.filter = '';
      document.body.style.removeProperty('--opacity');
      document.body.style.removeProperty('--key-ink');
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
    for (const id of ['importSound','choosePhoto','usePhotoMode','importSettings','resetSettings']) $(id).disabled = locked;
    if (!supportsAudio) $('importSound').disabled = true;
    for (const button of $('sections').children) button.disabled = locked;
    for (const btn of themeButtons.values()) btn.disabled = locked;
  }

  function update(change) {
    if (change.theme) clearUrlTheme();
    Object.assign(settings, change);
    paint();
    syncKeys();
    save();
  }
  for (const id of [...sliders,'ink']) {
    $(id).oninput = () => {
      if (id === 'ink' && !/^#[a-f0-9]{6}$/i.test($('ink').value)) return;
      if (id !== 'volume') { clearUrlTheme(); settings.theme = 'photo'; }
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
  $('usePhotoMode').onclick = () => update({theme:'photo'});
  $('autoInk').onclick = () => update({theme:'photo', ink:''});
  $('mute').onchange = () => update({mute:$('mute').checked});
  $('removePhoto').onclick = async () => {
    if (!await askConfirm(t.removePhoto + '?')) return;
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
    if (image && !await askConfirm(t.replace)) return;
    Object.assign(settings, {theme:'photo', photo, zoom:100, brightness:100, x:.5, y:.5});
    setPhoto(next);
    save();
  });
  async function assignSound(name, data) {
    if (data && settings.sounds[name] && !await askConfirm(t.replace)) return;
    if (data) settings.sounds[name] = data;
    else delete settings.sounds[name];
    buffers.delete(name);
    syncKeys();
    save();
  }
  choose('importSound','audioFile',async file => assignSound(key, await soundData(file)));
  $('removeSound').onclick = async () => { if (await askConfirm(t.removeSound + ' · ' + $('keyName').textContent + '?')) await assignSound(key, ''); };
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
          await assignSound(session.key, clip);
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
    valid(data && typeof data === 'object' && data.format === next.format && typeof data.mute === 'boolean');
    valid(data.schemaVersion === undefined || data.schemaVersion === 1);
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
    if (ask && !await askConfirm(t.replaceAll)) return;
    settings = next;
    buffers.clear();
    setPhoto(pic);
    syncKeys();
    if (ask) { save(); tell('applied'); }
  }
  $('exportSettings').onclick = () => {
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
    let parsed;
    try { parsed = JSON.parse(await file.text()); }
    catch { throw Error('Invalid JSON'); }
    await restore(parsed, true);
  });
  $('resetSettings').onclick = () => processFile(() => restore(defaults(), true));
  function showSection(targetId) {
    tell();
    for (const item of $('sections').children) {
      const active = item.getAttribute('aria-controls') === targetId;
      item.setAttribute('aria-pressed', active);
      $(item.getAttribute('aria-controls')).hidden = !active;
    }
    if (!supportsAudio && !$('soundSettings').hidden) tell('noAudio');
    studio.scrollTop = 0;
    layout();
  }
  for (const button of $('sections').children) {
    button.onclick = () => showSection(button.getAttribute('aria-controls'));
  }
  if (urlTheme) settings.theme = urlTheme;
  paint();
  $('palette').disabled = true;
  $('palette').onclick = () => {
    studio.showModal();
    showSection(settings.theme === 'photo' ? 'photoSettings' : 'looks');
  };
  openStore().then(async data => {
    if (data) await restore(data, false);
    if (urlTheme) {
      settings.theme = urlTheme;
      paint();
      syncKeys();
    }
  }).catch(temporary)
    .finally(() => { $('palette').disabled = false; });
  return {
    play,
    translate(text) { t = text; syncKeys(); },
    getPublicTheme() { return settings.theme !== 'classic' && PUBLIC_THEMES.has(settings.theme) ? settings.theme : ''; }
  };
})();
