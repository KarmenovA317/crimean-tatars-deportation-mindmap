// The other views: accordion tree for phones, route map, timeline, source list and defense mode.
import { el, svg, icon, markerIcon, marker, STATUS, calm, isSmall, TAMGA } from './util.js';
import { figures, level, short } from './panel.js';

/* ---------- Accordion tree (phones) ---------- */
export function createTree(root, data, go) {
  const groups = data.branches.map(b => {
    const list = el('ul', { id: 'tree-' + b.id, hidden: true }, b.items.map(n =>
      el('li', {}, el('button', { type: 'button', 'data-id': n.id, onclick: () => go(n.id) }, n.check ? markerIcon(n.check.status) : el('span', { class: 'dot' }), el('span', {}, n.label)))));
    const head = el('button', { type: 'button', class: 'head', 'aria-expanded': 'false', 'aria-controls': 'tree-' + b.id, onclick: () => set(b.id, list.hidden) },
      icon(b.icon), el('span', {}, b.title), el('span', { class: 'knob', 'aria-hidden': 'true' }));
    return { b, list, head, node: el('section', { style: { '--tint': b.tint } }, el('h2', {}, head), list) };
  });
  const set = (id, on) => { const g = groups.find(x => x.b.id === id); g.list.hidden = !on; g.head.setAttribute('aria-expanded', on); };
  const all = el('button', { type: 'button', class: 'btn', onclick: () => {
    const on = groups.some(g => g.list.hidden); groups.forEach(g => set(g.b.id, on)); all.textContent = on ? 'Collapse all' : 'Expand all';
  } }, 'Expand all');
  root.append(
    el('header', {}, svg('svg', { viewBox: '28 28 94 54', class: 'tamga', 'aria-hidden': 'true' }, svg('path', { d: TAMGA })),
      el('p', { class: 'title' }, data.center.title), el('p', {}, data.center.lead),
      el('div', { class: 'row' }, el('button', { type: 'button', class: 'btn gold', onclick: () => go('center') }, 'Read the introduction'), all)),
    el('div', { class: 'groups' }, groups.map(g => g.node)));
  return {
    set,
    filter(ids) {
      for (const g of groups) {
        const hit = !ids || ids.has(g.b.id) || g.b.items.some(n => ids.has(n.id));
        g.node.hidden = !hit;
        g.list.querySelectorAll('li').forEach(li => { li.hidden = !!ids && !ids.has(li.firstChild.dataset.id) && !ids.has(g.b.id); });
        if (ids) set(g.b.id, hit);
      }
    }
  };
}

/* ---------- Route map ---------- */
export function createRoute(root, data, shapes, go) {
  const { map } = data, { l0, n, C, K, p0 } = shapes.projection, R = Math.PI / 180;
  const rho = p => Math.sqrt(C - 2 * n * Math.sin(p * R)) / n;
  const project = (lon, lat) => { const r = rho(lat), t = n * (lon - l0) * R; return [K * r * Math.sin(t), K * (r * Math.cos(t) - rho(p0))]; };
  const smooth = pts => {
    const q = pts.map(p => project(...p)); let d = `M${q[0]}`;
    for (let i = 0; i < q.length - 1; i++) {
      const a = q[i - 1] || q[i], b = q[i], c = q[i + 1], e = q[i + 2] || c;
      d += `C${b[0] + (c[0] - a[0]) / 6} ${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6} ${c[1] - (e[1] - b[1]) / 6} ${c[0]} ${c[1]}`;
    }
    return d;
  };
  const S = svg('svg', { class: 'geo', role: 'group', 'aria-label': 'Map from Crimea to Kazakhstan' });
  const pinned = [];
  const pin = (lon, lat, ...kids) => { const [x, y] = project(lon, lat), g = svg('g', {}, kids); g.at = [x, y]; pinned.push(g); return g; };
  S.append(svg('path', { d: shapes.land, class: 'land', 'fill-rule': 'evenodd' }), svg('path', { d: shapes.uzbekistan, class: 'uz' }), svg('path', { d: shapes.kazakhstan, class: 'kz' }), svg('path', { d: shapes.crimea, class: 'crimea' }));
  map.routes.forEach(r => S.append(svg('path', { d: smooth(r.path), class: `way ${r.layer}`, 'data-layer': r.layer, pathLength: 1 }, svg('title', {}, r.label))));
  S.append(pin(67.5, 48.2, svg('text', { class: 'land-name', 'text-anchor': 'middle' }, 'Kazakhstan')), pin(63.2, 41.9, svg('text', { class: 'land-name small', 'text-anchor': 'middle' }, 'Uzbekistan')),
    pin(map.origin.lon, map.origin.lat, svg('circle', { r: 9, class: 'origin' }), svg('text', { y: 30, 'text-anchor': 'middle', class: 'place main phone' }, 'Crimea')));

  const card = el('div', { class: 'card', 'aria-live': 'polite' });
  const points = [...map.points].sort((a, b) => !!a.main - !!b.main).map(p => {
    const left = p.labelSide === 'left';
    const g = pin(p.lon, p.lat, svg('circle', { r: 16, class: 'hit' }), svg('circle', { r: p.main ? 6.5 : 5, class: 'stop' + (p.approx ? ' approx' : '') }),
      svg('text', { x: left ? -13 : 13, y: 5, 'text-anchor': left ? 'end' : 'start', class: 'place' + (p.main ? ' main' : '') + (p.phone ? ' phone' : '') + (p.labelNear === 'below' ? ' low' : '') }, p.name));
    for (const [k, v] of Object.entries({ class: `point ${p.layer}`, role: 'button', tabindex: 0, 'data-layer': p.layer, 'aria-label': p.name })) g.setAttribute(k, v);
    const pick = () => { S.querySelectorAll('.point.on').forEach(x => x.classList.remove('on')); g.classList.add('on'); S.append(g); describe(p); };
    g.addEventListener('click', pick);
    g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(); g.focus(); } });
    S.append(g); return { p, g };
  });
  function describe(p) {
    card.replaceChildren(...(p ? [el('h3', {}, p.name), el('p', {}, p.text), el('button', { type: 'button', class: 'link', onclick: () => go(p.node) }, 'Read the topic')]
      : [el('h3', {}, 'Choose a place'), el('p', {}, 'Select a point to see who was sent there and what the sources say.')]));
  }
  describe();

  /* Zoom by view box, so labels keep their size. */
  let box = null, goal = null, frame;
  function frameOf(v) {
    const [a, b, c, d] = v.box, pts = [];
    for (let i = 0; i <= 6; i++) for (const [x, y] of [[a + (c - a) * i / 6, b], [a + (c - a) * i / 6, d], [a, b + (d - b) * i / 6], [c, b + (d - b) * i / 6]]) pts.push(project(x, y));
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), r = S.getBoundingClientRect(), ratio = (r.width || 900) / (r.height || 600);
    let [x0, y0, w, h] = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
    if (w / h < ratio) { x0 -= (h * ratio - w) / 2; w = h * ratio; } else { y0 -= (w / ratio - h) / 2; h = w / ratio; }
    return [x0, y0, w, h];
  }
  function draw() {
    S.setAttribute('viewBox', box.map(v => v.toFixed(2)).join(' '));
    const s = box[2] / (S.getBoundingClientRect().width || 900);
    S.style.setProperty('--s', s);
    for (const g of pinned) g.setAttribute('transform', `translate(${g.at[0]} ${g.at[1]}) scale(${s})`);
    S.classList.toggle('near', box[2] < 330); S.classList.toggle('far', s > .95);
  }
  let current = map.views[0];
  function show(v, now) {
    current = v; goal = frameOf(v); chips.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v.id));
    cancelAnimationFrame(frame);
    if (now || !box || calm()) { box = goal; draw(); return; }
    const from = box, t0 = performance.now();
    const step = t => { const u = Math.min(1, Math.max(0, (t - t0) / 600)), e = u < .5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2; box = from.map((a, i) => a + (goal[i] - a) * e); draw(); if (u < 1) frame = requestAnimationFrame(step); };
    frame = requestAnimationFrame(step);
  }
  const chips = el('div', { class: 'chips', role: 'group', 'aria-label': 'Zoom to a region' }, map.views.map(v => el('button', { type: 'button', class: 'btn', 'data-v': v.id, 'aria-pressed': 'false', onclick: () => show(v) }, v.label)));
  const layers = el('fieldset', { class: 'layers' }, el('legend', {}, 'Show'), map.layers.map(l => el('label', {},
    el('input', { type: 'checkbox', checked: true, onchange: e => S.querySelectorAll(`[data-layer="${l.id}"]`).forEach(x => { x.style.display = e.target.checked ? '' : 'none'; }) }), el('i', { class: l.id }), l.label)));
  root.append(el('div', { class: 'mapwrap' }, el('div', { class: 'geo-box' }, S, chips), el('div', { class: 'side' },
    el('h2', {}, 'From Crimea to Kazakhstan'), layers, card, el('p', { class: 'small' }, map.note), el('p', { class: 'small' }, 'Outlines: Natural Earth, public domain.'))));
  new ResizeObserver(() => { if (S.getBoundingClientRect().width) show(current, true); }).observe(S);
  return { enter() { show(current, true); S.classList.remove('drawn'); requestAnimationFrame(() => requestAnimationFrame(() => S.classList.add('drawn'))); } };
}

/* ---------- Timeline ---------- */
export function createTimeline(root, data, go) {
  const { events, intro } = data.timeline; let year = 0;
  const only = el('input', { type: 'checkbox', id: 'only-kz', onchange: () => { items.forEach(i => { i.li.hidden = only.checked && !i.e.kz; }); years(); progress(); } });
  const items = events.map(e => ({ e, li: el('li', { class: (e.kz ? 'kz ' : '') + (e.key ? 'key' : '') },
    el('span', { class: 'year', 'aria-hidden': 'true' }), el('span', { class: 'stop', 'aria-hidden': 'true' }),
    el('div', {}, el('p', { class: 'date' }, e.date), el('h3', {}, el('button', { type: 'button', class: 'link', onclick: () => go(e.node) }, e.title)), el('p', {}, e.text))) }));
  const years = () => { year = 0; items.forEach(i => { if (i.li.hidden) return; i.li.firstChild.textContent = i.e.year === year ? '' : i.e.year; year = i.e.year; }); };
  const line = el('ol', { class: 'line' }, items.map(i => i.li));
  root.append(el('div', { class: 'wrap' }, el('header', {}, el('h2', {}, 'Timeline, 1941–1990'), el('p', {}, intro), el('label', { class: 'switch' }, only, 'Show only events that concern Kazakhstan')), line));
  years();
  const progress = () => { const r = line.getBoundingClientRect(); if (!r.height) return; line.style.setProperty('--done', Math.min(1, Math.max(0, (innerHeight * .62 - r.top) / r.height))); };
  addEventListener('scroll', progress, { passive: true });
  return { enter: progress };
}

/* ---------- Sources and image credits ---------- */
export function createSources(root, data) {
  const used = {}; // which branches use a source
  for (const b of data.branches) for (const n of b.nodes) for (const s of [...n.sources, n.chart?.source, n.quote?.source]) if (s) (used[s] ||= new Set()).add(b.title);
  const types = {}; for (const [id, s] of Object.entries(data.sources)) (types[s.type] ||= []).push({ id, ...s });
  const sheet = el('div', { class: 'wrap sheet-page' },
    el('header', {}, el('h2', {}, 'Sources and image credits'), el('p', {}, 'Each entry shows where it is used on the map. Most texts are in Russian. They were read in the original and summarised in English, except where an entry says otherwise.')),
    Object.entries(types).map(([t, list]) => el('section', {}, el('h3', {}, t.endsWith('s') || t === 'Press' || t === 'Oral history' ? t : t === 'Dataset or map' ? 'Datasets and maps' : t.replace(/y$/, 'ie') + 's'), el('ul', {}, list.map(s => el('li', {},
      el('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title), el('p', {}, `${s.author}, ${s.year}. ${s.where}.`), used[s.id] ? el('p', { class: 'used' }, 'Used in: ' + [...used[s.id]].join('; ')) : null))))),
    el('section', {}, el('h3', {}, 'Images'), el('ul', { class: 'shots' }, Object.values(data.images).map(i => el('li', {}, el('img', { src: 'assets/img/' + i.file, alt: '', width: i.w, height: i.h, loading: 'lazy' }),
      el('div', {}, el('p', {}, i.caption), el('p', { class: 'used' }, `${i.author}, ${i.date}. `, el('a', { href: i.licenceUrl, target: '_blank', rel: 'noopener' }, i.licence), '. ', el('a', { href: i.src, target: '_blank', rel: 'noopener' }, 'Original file'))))))));
  root.append(sheet);
  return { enter() {} };
}

/* ---------- Defense mode ---------- */
export function createDefense(root, data) {
  const b = data.branches, slides = [{ intro: true }, ...b]; let at = 0, t0 = 0, tick, back;
  const clock = el('span', { class: 'clock', 'aria-label': 'Time spoken' }, '0:00');
  const stage = el('div', { class: 'slide', 'aria-live': 'polite' });
  const stops = el('ol', { class: 'stops' }, slides.map((s, i) => el('li', {}, el('button', { type: 'button', 'aria-label': s.intro ? 'Introduction' : s.title, onclick: () => show(i) }, s.intro ? svg('svg', { viewBox: '28 28 94 54', 'aria-hidden': 'true' }, svg('path', { d: TAMGA })) : icon(s.icon)))));
  const prev = el('button', { type: 'button', class: 'btn', onclick: () => show(at - 1) }, 'Previous'), next = el('button', { type: 'button', class: 'btn gold', onclick: () => at === slides.length - 1 ? root.close() : show(at + 1) }, 'Next');
  root.append(el('div', { class: 'top' }, clock, el('button', { type: 'button', class: 'btn', onclick: () => root.close() }, 'Exit')), stage, el('div', { class: 'foot' }, prev, stops, next));
  function show(i) {
    at = Math.max(0, Math.min(slides.length - 1, i)); const s = slides[at];
    root.style.setProperty('--tint', s.tint || '#C9A227');
    const figs = s.intro ? data.center.figures : s.figures;
    stage.replaceChildren(el('div', { class: 'words' },
      s.intro ? svg('svg', { viewBox: '28 28 94 54', class: 'big', 'aria-hidden': 'true' }, svg('path', { d: TAMGA })) : icon(s.icon, { class: 'icon big' }),
      el('h2', {}, s.title || data.center.title), el('p', { class: 'ask' }, s.question || data.center.lead),
      s.intro ? null : el('ul', {}, s.talking.map(t => el('li', {}, t)))),
      el('div', { class: 'facts' }, figures(figs), s.evidence ? level(s.evidence) : null));
    stage.scrollTop = 0;
    if (!calm()) stage.animate([{ opacity: 0, transform: 'translateX(24px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
    [...stops.children].forEach((li, k) => { li.classList.toggle('done', k <= at); k === at ? li.firstChild.setAttribute('aria-current', 'step') : li.firstChild.removeAttribute('aria-current'); });
    prev.disabled = at === 0; next.textContent = at === slides.length - 1 ? 'Finish' : 'Next';
  }
  root.addEventListener('keydown', e => {
    if (['ArrowRight', 'PageDown'].includes(e.key) || (e.key === ' ' && e.target.tagName !== 'BUTTON')) { e.preventDefault(); show(at + 1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); show(at - 1); }
    e.stopPropagation();
  });
  root.addEventListener('close', () => { clearInterval(tick); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); back?.focus?.(); });
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && root.open && root.dataset.full) { delete root.dataset.full; root.close(); } });
  return {
    start() {
      back = document.activeElement; root.showModal(); show(0); next.focus();
      t0 = Date.now(); clock.textContent = '0:00';
      tick = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000); clock.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000);
      if (!isSmall()) document.documentElement.requestFullscreen?.().then(() => { root.dataset.full = '1'; }).catch(() => {});
    }
  };
}
export function legend(root) {
  root.append(...Object.entries(STATUS).map(([k, t]) => el('li', {}, markerIcon(k), t)));
}
