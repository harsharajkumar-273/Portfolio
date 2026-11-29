export function freshPageUrl(href, version = Date.now()) {
  const url = new URL(href);
  url.searchParams.set('_refresh', String(version));
  return url.href;
}

// Old tabs can reference chunks removed by a newer Pages deployment.
// Retry once per failed asset; persistent failures go to the visible reload UI.
export function recoverStaleAsset(event, browser) {
  const message = String(event.payload?.message || 'module-preload');
  const key = 'portfolio:last-failed-asset';
  try {
    if (browser.sessionStorage.getItem(key) === message) return false;
    browser.sessionStorage.setItem(key, message);
  } catch {
    if (new URL(browser.location.href).searchParams.has('_refresh')) return false;
  }
  event.preventDefault();
  browser.location.replace(freshPageUrl(browser.location.href));
  return true;
}
