'use strict';

// Media never leaves the browser. A backup contains a JPEG and 22.05 kHz mono PCM.
// Key names come from the calculator itself, independent of the current language.
const personalization = (() => {
  const $ = id => document.getElementById(id);
  const main = document.querySelector('main');
  const studio = $('studio');
  const keys = [...$('keys').children];
  const names = keys.map(button => button.dataset.key);
  const sliders = ['zoom', 'brightness', 'transparency', 'volume'];
  const defaults = () => ({
    format: 'calculator-1', photo: '', x: .5, y: .5, zoom: 100, brightness: 100,
    transparency: 0, ink: '', sounds: {}, mute: false, volume: 80
  });
  const sampleRate = 22050;
  const seconds = 5;
  const label = button => button.textContent.trim() || '⌫';
  let settings = defaults(), image, db, t;
  let key = '7', audio, gain, recording, busy = false;
  const buffers = new Map();
  const supportsAudio = !!((window.AudioContext || window.webkitAudioContext) && window.OfflineAudioContext);
  const tell = field => { $('notice').textContent = t[field] || ''; };
  const temporary = () => { $('storageWarning').hidden = false; };
  const clamp = n => Math.min(1, Math.max(0, n));
  const valid = condition => { if (!condition) throw Error('Invalid media or settings'); };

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

  // Apply the same cover crop to the preview and the full calculator case.
  function layout() {
    const crop = $('crop');
    const aspect = main.clientWidth / main.clientHeight;
    crop.style.aspectRatio = String(aspect);
    crop.style.maxWidth = aspect * 290 + 'px';
    if (!image) return;
    for (const box of [main, crop]) {
      const paper = box.querySelector('.paper');
      const w = box.clientWidth, h = box.clientHeight;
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
    main.classList.toggle('photo', !!image);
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
    document.body.style.setProperty('--opacity', 1 - settings.transparency / 100);
    document.body.style.setProperty('--ink', settings.ink);
    for (const button of [...keys,...document.querySelectorAll('.samples span')]) {
      const color = getComputedStyle(button).color.match(/\d+/g).map(Number);
      const dark = color[0]*.299 + color[1]*.587 + color[2]*.114 < 145;
      button.style.setProperty('--outline', dark ? '#fff' : '#151916');
      button.classList.toggle('outlined', !!settings.ink || settings.transparency > 0);
    }
    $('mute').checked = settings.mute;
    if (gain) gain.gain.value = settings.mute ? 0 : settings.volume / 100;
    layout();
  }
  function setPhoto(next) {
    image = next;
    for (const paper of document.querySelectorAll('.paper')) {
      paper.style.backgroundImage = image ? 'url("' + settings.photo + '")' : '';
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
    Object.assign(settings, {photo, zoom:100, brightness:100, x:.5, y:.5});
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
