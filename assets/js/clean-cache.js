/* USA Painting Group Inc.: /clean-cache
   Downloads every page and file of the site again, so the browser replaces its old copies.
   The server also sends Clear-Site-Data for this page (see .htaccess). New files are found on their own. */
(async () => {
  const title = document.querySelector('[data-title]');
  const text = document.querySelector('[data-text]');
  const say = (t, p) => { title.textContent = t; text.textContent = p; };
  if (location.protocol === 'file:') {
    say('This Page Works Online Only', 'Publish the website, then open /clean-cache to refresh the copy in your browser.');
    return;
  }

  const pages = ['/', '/privacy-policy', '/terms-of-use', '/redirect'];
  const files = new Set(['/site.webmanifest', '/assets/vendor/leaflet/leaflet.js', '/assets/vendor/leaflet/leaflet.css']);
  const LINK = /(?:src|href|data-lb-src)="((?:assets\/|favicon|apple-touch)[^"]+)"|url\("?((?:\.\.\/|assets\/)[^")]+)"?\)/g;
  const collect = (source, base) => {
    for (const m of source.matchAll(LINK)) {
      const url = new URL(m[1] || m[2], base);
      files.add(url.pathname + url.search);
    }
  };
  const reload = async url => {
    const res = await fetch(url, { cache: 'reload' });
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return res;
  };

  let failed = 0;
  const miss = () => { failed += 1; };
  try {
    if ('caches' in window) await Promise.all((await caches.keys()).map(k => caches.delete(k)));
    if ('serviceWorker' in navigator) await Promise.all((await navigator.serviceWorker.getRegistrations()).map(r => r.unregister()));
  } catch (e) { /* not available in this browser */ }

  await Promise.all(pages.map(p => reload(p).then(r => r.text()).then(t => collect(t, `${location.origin}/`)).catch(miss)));
  const css = [...files].filter(f => /^\/assets\/css\//.test(f));
  await Promise.all(css.map(f => reload(f).then(r => r.text()).then(t => collect(t, new URL(f, location.origin))).catch(miss)));
  await Promise.all([...files].filter(f => !css.includes(f)).map(f => reload(f).then(r => r.blob()).catch(miss)));

  document.documentElement.dataset.files = files.size;
  document.documentElement.dataset.failed = failed;
  if (failed) say('Some Files Did Not Load', 'Check your connection and open this page again.');
  else say('You Have the Newest Version', 'Your browser now has the latest pages, photos and styles of this website.');
})();
