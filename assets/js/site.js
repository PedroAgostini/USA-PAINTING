/* USA Painting Group Inc.: behavior of the main page. No dependencies. */
(() => {
  const doc = document.documentElement;
  doc.classList.add('js');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isLocal = location.protocol === 'file:' || /^(localhost|127\.)/.test(location.hostname);
  const forceSend = new URLSearchParams(location.search).has('send');
  window.dataLayer = window.dataLayer || [];
  const track = (event, data = {}) => window.dataLayer.push({ event, ...data });

  /* Mobile navigation */
  const toggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');
  if (toggle && nav) {
    const setOpen = open => {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
      document.body.classList.toggle('nav-open', open);
    };
    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setOpen(false); toggle.focus(); } });
  }

  /* Header state after scrolling past the hero */
  const header = document.querySelector('[data-header]');
  if (header) {
    const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* Click tracking */
  document.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('tel:')) track('call_click', { location: a.dataset.loc || '' });
    else if (href.startsWith('sms:')) track('text_click', { location: a.dataset.loc || '' });
    else if (href === '#estimate') track('cta_click', { location: a.dataset.loc || '' });
  });

  /* Service keys inside the estimate form: tap to arm */
  document.querySelectorAll('[data-keys]').forEach(group => {
    const out = group.closest('form')?.querySelector('input[name="services"]');
    const sync = () => {
      const picked = [...group.querySelectorAll('[aria-pressed="true"]')].map(b => b.dataset.value);
      if (out) out.value = picked.join(', ');
      group.closest('.field')?.classList.remove('has-error');
    };
    group.querySelectorAll('button').forEach(btn => {
      btn.addEventListener('click', () => {
        btn.setAttribute('aria-pressed', btn.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        sync();
      });
    });
  });

  /* Links that pre-select a service, e.g. from a service card */
  document.querySelectorAll('[data-pick]').forEach(link => {
    link.addEventListener('click', () => {
      const key = document.querySelector(`[data-keys] button[data-value="${link.dataset.pick}"]`);
      if (key && key.getAttribute('aria-pressed') !== 'true') key.click();
    });
  });

  /* Estimate form */
  const PHONE = /^\D*(\d\D*){10,11}$/;
  const ZIP = /^\d{5}$/;
  document.querySelectorAll('form[data-estimate]').forEach(form => {
    const status = form.querySelector('[data-status]');
    const submit = form.querySelector('[type="submit"]');
    const guard = window.FormGuard?.watch(form);
    const setErr = (name, msg) => {
      const input = form.querySelector(`[name="${name}"]`);
      const box = input?.closest('.field') || form.querySelector(`[data-field="${name}"]`);
      const err = form.querySelector(`#${form.id}-${name}-err`);
      if (box) box.classList.toggle('has-error', !!msg);
      if (err) err.textContent = msg || '';
      if (input && input.type !== 'hidden') input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    const validate = () => {
      const f = new FormData(form);
      const errors = {};
      if (form.querySelector('[data-keys]') && !String(f.get('services') || '').trim()) errors.services = 'Pick at least one service.';
      if (String(f.get('name') || '').trim().length < 2) errors.name = 'Enter your name.';
      if (!PHONE.test(String(f.get('phone') || ''))) errors.phone = 'Enter a 10 digit phone number.';
      if (!ZIP.test(String(f.get('zip') || '').trim())) errors.zip = 'Enter a 5 digit ZIP code.';
      const email = String(f.get('email') || '').trim();
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Check the email address.';
      ['services', 'name', 'phone', 'zip', 'email'].forEach(k => setErr(k, errors[k]));
      return errors;
    };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      form.dataset.tried = '1';
      const errors = validate();
      const first = Object.keys(errors)[0];
      if (first) {
        const target = form.querySelector(first === 'services' ? '[data-keys] button' : `[name="${first}"]`);
        target?.focus();
        if (status) status.textContent = 'Please fix the highlighted fields.';
        return;
      }
      const data = new FormData(form);
      const finish = () => {
        form.classList.add('is-sent');
        const done = form.querySelector('[data-done]');
        if (done) { done.hidden = false; done.focus(); }
      };
      /* Spam guard: assets/js/antispam.js */
      const spam = guard?.check(data) || {};
      if (spam.trap) { finish(); return; }
      if (spam.message) {
        if (spam.field) { setErr(spam.field, spam.message); form.querySelector(`[name="${spam.field}"]`)?.focus(); }
        if (status) status.textContent = spam.field ? 'Please fix the highlighted fields.' : spam.message;
        return;
      }
      const params = new URLSearchParams(location.search);
      ['utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'fbclid'].forEach(k => params.get(k) && data.append(k, params.get(k)));
      data.append('page', location.href);
      data.set('subject', `New site estimate request: ${data.get('services') || 'project'} (${data.get('zip')})`);
      submit.disabled = true;
      submit.dataset.label = submit.dataset.label || submit.textContent;
      submit.textContent = 'Sending...';
      if (status) status.textContent = '';
      try {
        if (isLocal && !forceSend) {
          await new Promise(r => setTimeout(r, 600));
        } else {
          const res = await fetch('https://api.web3forms.com/submit', { method: 'POST', body: data, headers: { Accept: 'application/json' } });
          const json = await res.json();
          if (!json.success) throw new Error(json.message || 'Send failed');
        }
        guard?.sent();
        track('estimate_submit', { services: data.get('services') || '' });
        finish();
      } catch (err) {
        if (status) status.textContent = 'That did not go through. Call or text (781) 579-0011 and we will take it from there.';
        submit.disabled = false;
        submit.textContent = submit.dataset.label;
      }
    });
    form.querySelectorAll('input, textarea, select').forEach(el => el.addEventListener('blur', () => {
      if (form.dataset.tried) validate();
    }));
    /* Clear an error while the person types, so the button does not move under the click that follows */
    form.addEventListener('input', e => { if (e.target.name && e.target.getAttribute('aria-invalid') === 'true') setErr(e.target.name, ''); });
    form.addEventListener('input', () => { form.dataset.touched = '1'; }, { once: true });
  });

  /* Estimate form in steps: each step checks its own fields before moving on */
  document.querySelectorAll('form[data-estimate]').forEach(form => {
    const wrap = form.querySelector('[data-steps]');
    if (!wrap) return;
    const steps = [...wrap.querySelectorAll('[data-step]')];
    const now = form.closest('.est__card')?.querySelector('[data-step-now]');
    const bar = form.closest('.est__card')?.querySelector('[data-step-bar]');
    const err = (name, msg) => {
      const input = form.querySelector(`[name="${name}"]`);
      const box = input?.closest('.field') || form.querySelector(`[data-field="${name}"]`);
      box?.classList.toggle('has-error', !!msg);
      const out = form.querySelector(`#${form.id}-${name}-err`);
      if (out) out.textContent = msg || '';
      if (input && input.type !== 'hidden') input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      return !msg;
    };
    const checks = {
      1: () => err('services', String(form.services?.value || '').trim() ? '' : 'Pick at least one service.') || form.querySelector('[data-keys] button')?.focus(),
      2: () => err('zip', /^\d{5}$/.test(String(form.zip.value).trim()) ? '' : 'Enter a 5 digit ZIP code.') || form.zip.focus()
    };
    let at = 1;
    const go = n => {
      at = n;
      steps.forEach(st => { st.hidden = Number(st.dataset.step) !== n; });
      if (now) now.textContent = n;
      if (bar) bar.style.width = (n / steps.length * 100) + '%';
      const first = steps[n - 1].querySelector('input:not([type=hidden]), textarea, [data-keys] button');
      first?.focus({ preventScroll: true });
      const top = form.closest('.est__card').getBoundingClientRect().top;
      if (top < 0) form.closest('.est__card').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      track('estimate_step', { step: n });
    };
    wrap.querySelectorAll('[data-next]').forEach(b => b.addEventListener('click', () => {
      const ok = checks[at] ? checks[at]() : true;
      if (ok === true) go(at + 1);
    }));
    wrap.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => go(at - 1)));
    form.addEventListener('keydown', e => {
      if (e.key === 'Enter' && e.target.tagName === 'INPUT' && at < steps.length) {
        e.preventDefault();
        steps[at - 1].querySelector('[data-next]')?.click();
      }
    });
  });

  /* Prep layers: what goes under the color */
  document.querySelectorAll('[data-layers]').forEach(root => {
    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = [...root.querySelectorAll('[role="tabpanel"]')];
    const slabs = [...root.querySelectorAll('[data-slab]')];
    const select = i => {
      tabs.forEach((t, n) => { t.setAttribute('aria-selected', String(n === i)); t.tabIndex = n === i ? 0 : -1; });
      panels.forEach((p, n) => { p.hidden = n !== i; });
      slabs.forEach((s, n) => { s.classList.toggle('is-on', n <= i); s.classList.toggle('is-current', n === i); });
      root.style.setProperty('--step', i);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', e => {
        const k = e.key;
        let n = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') n = (i + 1) % tabs.length;
        if (k === 'ArrowLeft' || k === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
        if (k === 'Home') n = 0;
        if (k === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); select(n); tabs[n].focus(); }
      });
    });
    select(0);
  });

  /* Before and after comparison, keyboard friendly through a native range input */
  document.querySelectorAll('[data-compare]').forEach(root => {
    const range = root.querySelector('input[type="range"]');
    const set = v => root.style.setProperty('--pos', `${v}%`);
    if (range) { range.addEventListener('input', () => set(range.value)); set(range.value); }
  });

  /* Reveal on scroll. Content stays visible without JS or with reduced motion. */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    document.querySelectorAll('[data-reveal]').forEach(el => { el.classList.add('will-reveal'); io.observe(el); });
  }

  /* Scroll scenes: a sticky stage whose background follows the step in view */
  document.querySelectorAll('[data-scenes]').forEach(root => {
    const steps = [...root.querySelectorAll('[data-step]')];
    const frames = [...root.querySelectorAll('[data-frame]')];
    if (!steps.length || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const i = steps.indexOf(en.target);
        frames.forEach((f, n) => f.classList.toggle('is-on', n === i));
        steps.forEach((s, n) => s.classList.toggle('is-on', n === i));
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach(s => io.observe(s));
    frames[0]?.classList.add('is-on');
    steps[0]?.classList.add('is-on');
  });

  /* Preloader, short and skipped under reduced motion */
  const pre = document.querySelector('[data-preloader]');
  if (pre) {
    const num = pre.querySelector('[data-count]');
    const finish = () => { pre.classList.add('is-done'); doc.classList.remove('is-loading'); setTimeout(() => pre.remove(), 700); };
    if (reduce) { finish(); }
    else {
      doc.classList.add('is-loading');
      const start = performance.now();
      const dur = 1100;
      const tick = t => {
        const p = Math.min(1, (t - start) / dur);
        if (num) num.textContent = Math.round(p * 100);
        if (p < 1) requestAnimationFrame(tick); else setTimeout(finish, 150);
      };
      requestAnimationFrame(tick);
    }
  }

  /* Project builder: turns picked surfaces into a ready message for the form */
  document.querySelectorAll('[data-builder]').forEach(root => {
    const out = root.querySelector('[data-builder-out]');
    const count = root.querySelector('[data-builder-count]');
    const go = root.querySelector('[data-builder-go]');
    const update = () => {
      const picked = [...root.querySelectorAll('input:checked')].map(i => i.value);
      if (count) count.textContent = picked.length;
      if (out) out.textContent = picked.length ? picked.join(', ') : 'Nothing picked yet';
      return picked;
    };
    root.addEventListener('change', update);
    update();
    go?.addEventListener('click', () => {
      const picked = update();
      const note = document.querySelector('#estimate textarea[name="message"]');
      if (note && picked.length) note.value = `Surfaces: ${picked.join(', ')}`;
      track('builder_to_form', { count: picked.length });
    });
  });
  /* Gallery lightbox on a native dialog */
  document.querySelectorAll('[data-gallery]').forEach(grid => {
    const dlg = grid.closest('section')?.querySelector('[data-lightbox]');
    if (!dlg || typeof dlg.showModal !== 'function') return;
    const items = [...grid.querySelectorAll('[data-lb-src]')];
    const img = dlg.querySelector('img');
    const text = dlg.querySelector('[data-lb-text]');
    let cur = 0, opener = null;
    const show = i => {
      cur = (i + items.length) % items.length;
      img.src = items[cur].dataset.lbSrc;
      img.alt = items[cur].dataset.lbCap;
      text.textContent = items[cur].dataset.lbCap;
    };
    items.forEach((b, i) => b.addEventListener('click', () => { opener = b; show(i); dlg.showModal(); }));
    dlg.querySelector('[data-lb-prev]').addEventListener('click', () => show(cur - 1));
    dlg.querySelector('[data-lb-next]').addEventListener('click', () => show(cur + 1));
    dlg.querySelector('[data-lb-close]').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') show(cur + 1);
      if (e.key === 'ArrowLeft') show(cur - 1);
    });
    dlg.addEventListener('close', () => opener?.focus());
  });
  /* Review carousel: arrows, dots and snap scrolling */
  document.querySelectorAll('[data-carousel]').forEach(root => {
    const track = root.querySelector('[data-track]');
    const dots = root.querySelector('[data-dots]');
    if (!track) return;
    const pages = () => Math.max(1, Math.round(track.scrollWidth / track.clientWidth));
    const page = () => Math.round(track.scrollLeft / track.clientWidth);
    const draw = () => {
      const n = pages(), cur = page();
      dots.parentElement.hidden = n < 2;
      if (dots.children.length !== n) dots.innerHTML = '<span></span>'.repeat(n);
      [...dots.children].forEach((d, i) => d.classList.toggle('is-on', i === cur));
    };
    const go = d => track.scrollTo({ left: (page() + d) * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
    root.querySelector('[data-prev]')?.addEventListener('click', () => go(-1));
    root.querySelector('[data-next]')?.addEventListener('click', () => go(1));
    track.addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
    window.addEventListener('resize', draw);
    draw();
  });
  /* Service area: real map (Leaflet, CARTO tiles), loaded only when the section gets close */
  document.querySelectorAll('[data-area]').forEach(root => {
    const box = root.querySelector('[data-map]');
    const items = [...root.querySelectorAll('li[data-state]')];
    const layers = {};
    const hot = (code, on) => {
      items.forEach(li => li.classList.toggle('is-hot', on && li.dataset.state === code));
      const l = layers[code];
      if (l) l.setStyle({ fillOpacity: on ? 0.26 : 0.12, weight: on ? 3.5 : 2.5 });
    };
    items.forEach(li => {
      li.addEventListener('mouseenter', () => hot(li.dataset.state, true));
      li.addEventListener('mouseleave', () => hot(li.dataset.state, false));
    });
    if (!box) return;
    const base = new URL('../vendor/leaflet/', document.currentScript?.src || location.href);
    const load = () => new Promise((ok, fail) => {
      if (window.L) return ok();
      const css = document.createElement('link');
      css.rel = 'stylesheet'; css.href = new URL('leaflet.css', base);
      document.head.appendChild(css);
      const js = document.createElement('script');
      js.src = new URL('leaflet.js', base); js.onload = ok; js.onerror = fail;
      document.head.appendChild(js);
    });
    const init = async () => {
      try { await load(); } catch (e) { return; }
      const L = window.L;
      const map = L.map(box, { zoomControl: false, scrollWheelZoom: false, dragging: !L.Browser.mobile, tap: false, zoomSnap: 0.25, attributionControl: true });
      L.control.zoom({ position: 'topright' }).addTo(map);
      const esri = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/';
      L.tileLayer(esri + 'World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 16, attribution: 'Tiles &copy; Esri, HERE, Garmin, &copy; OpenStreetMap contributors'
      }).addTo(map);
      L.tileLayer(esri + 'World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}', { maxZoom: 16, pane: 'shadowPane' }).addTo(map);
      /* Outlines ship inline, so the area shows even when the page is opened as a local file */
      const inline = root.querySelector('[data-geo-inline]');
      let geo = null;
      try { geo = inline ? JSON.parse(inline.textContent) : null; } catch (e) {}
      if (!geo) geo = await fetch(box.dataset.geo).then(r => r.json()).catch(() => null);
      if (!geo) { map.setView([42.6, -71.6], 7); return; }
      /* Everything outside the three states fades back, so the served area reads first */
      const holes = [];
      geo.features.forEach(f => {
        const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
        polys.forEach(p => holes.push(p[0].map(([x, y]) => [y, x])));
      });
      L.polygon([[[85, -179], [85, 179], [-85, 179], [-85, -179]], ...holes], {
        stroke: false, fillColor: '#f4f3ef', fillOpacity: 0.72, interactive: false
      }).addTo(map);
      const g = L.geoJSON(geo, {
        style: { color: '#681933', weight: 2.5, fillColor: '#681933', fillOpacity: 0.12 },
        onEachFeature: (f, layer) => {
          layers[f.properties.code] = layer;
          layer.bindTooltip(f.properties.name, { sticky: true, className: 'area__tip', direction: 'top' });
          layer.on('mouseover', () => hot(f.properties.code, true));
          layer.on('mouseout', () => hot(f.properties.code, false));
        }
      }).addTo(map);
      const fit = () => {
        const wide = window.innerWidth > 800;
        map.fitBounds(g.getBounds(), { paddingTopLeft: [wide ? Math.min(520, window.innerWidth * 0.4) : 10, wide ? 30 : 24], paddingBottomRight: [wide ? 30 : 10, wide ? 30 : 64] });
      };
      fit();
      map.on('resize', fit);
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); init(); } }, { rootMargin: '600px 0px' });
      io.observe(box);
    } else init();
  });
})();
