'use strict';

// Keep website-only services out of the portable file.
// Language links share one HTML document. Only explicit URL choices
// have their own canonical URL, independent of browser preferences.
function syncCanonical() {
  const code = matchLanguage(new URLSearchParams(location.search).get('lang'));
  const alternate = document.querySelector('link[hreflang="' + (code || 'x-default') + '"]');
  document.querySelector('link[rel="canonical"]').href = alternate.href;
}
syncCanonical();
language.addEventListener('change', syncCanonical);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  const button = document.getElementById('update');
  const status = document.getElementById('updateStatus');
  const workers = navigator.serviceWorker;
  workers.register('./sw.js', {updateViaCache:'none'})
    .catch(error => console.warn('Offline cache unavailable', error));

  function report(key) {
    status.dataset.text = key;
    status.textContent = messages[document.documentElement.lang][key];
  }

  button.hidden = false;
  button.onclick = async () => {
    if (button.disabled) return;
    button.disabled = true;
    report('checking');
    const channel = new MessageChannel();
    let timer;
    try {
      const version = await new Promise((resolve, reject) => {
        timer = setTimeout(reject, 30000);
        channel.port1.onmessage = event => resolve(event.data);
        workers.ready.then(reg => {
          reg.active.postMessage('check-and-update', [channel.port2]);
        }).catch(reject);
      });
      if (!Number.isInteger(version)) throw Error('Update unavailable');
      if (version <= Number(RELEASE.slice(1))) report('latest');
      else {
        report('updated');
      }
    } catch {
      report('updateFailed');
    } finally {
      clearTimeout(timer);
      channel.port1.close();
      button.disabled = false;
    }
  };
}

// Send one page view without giving a third-party script access to the
// calculator, URL parameters, history, or key events.
if (location.origin === 'https://peterkuo.github.io' &&
    ['/webCalculator/', '/webCalculator/index.html'].includes(location.pathname) &&
    navigator.onLine && window.top === window.self && !document.prerendering) {
  const view = new Image();
  view.referrerPolicy = 'origin';
  view.src = 'https://taione.goatcounter.com/count?p=/webCalculator/&t=webCalculator&rnd=' +
    Math.random().toString(36).slice(2);
}
