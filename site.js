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
  navigator.serviceWorker.register('./sw.js', {updateViaCache:'none'})
    .catch(error => console.warn('Offline cache unavailable', error));
}
