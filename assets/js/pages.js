/* USA Painting Group Inc.: small helpers for the inner pages */
(() => {
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
  /* Clean links only exist on the server. When a page is opened from a folder, point them at the files. */
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href^="/"]').forEach(a => {
      const [path, hash] = a.getAttribute('href').slice(1).split('#');
      a.setAttribute('href', `${path ? (path.includes('.') ? path : `${path}.html`) : 'index.html'}${hash ? `#${hash}` : ''}`);
    });
  }
})();
