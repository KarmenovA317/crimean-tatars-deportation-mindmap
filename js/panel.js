// The reading panel: text, photograph, chart, evidence note and sources for one topic.
import { el, svg, fmt, countUp, markerIcon, STATUS, icon } from './util.js';

const LEVEL = { 1: 'thin', 2: 'part', 3: 'well' };

/* ---------- Charts: one series each, values always printed ---------- */
export function chart(c, sources) {
  const unit = c.unit === '%' ? '%' : '', show = v => fmt(v, c.decimals || 0) + unit;
  const wrap = el('figure', { class: 'chart ' + c.type });
  const max = Math.max(...c.data.map(d => d.high ?? d.value));
  const body = el('tbody');
  for (const d of c.data) {
    const on = c.highlight === d.label;
    const lo = d.low ?? 0, hi = d.high ?? d.value;
    const plot = c.type === 'range'
      ? el('span', { class: 'track' }, lo === hi
        ? el('span', { class: 'spot', style: { '--x': lo / max } })
        : el('span', { class: 'span', style: { '--x': lo / max, '--w': (hi - lo) / max } }))
      : el('span', { class: 'track' }, el('span', { class: 'fill', style: { '--w': d.value / max } }));
    body.append(el('tr', { class: on ? 'on' : null },
      el('th', { scope: 'row' }, d.label),
      el('td', { class: 'plot', 'aria-hidden': 'true' }, plot),
      el('td', { class: 'num' }, lo && lo !== hi && c.type === 'range' ? `${show(lo)}–${show(hi)}` : show(hi))));
  }
  wrap.append(el('figcaption', {}, c.title, unit ? null : el('span', { class: 'unit' }, ` (${c.unit})`)), el('table', {}, body));
  if (c.note) wrap.append(el('p', { class: 'note' }, c.note));
  if (c.source) { const s = sources[c.source]; wrap.append(el('p', { class: 'src' }, 'Data: ', el('a', { href: s.url, target: '_blank', rel: 'noopener' }, short(s)))); }
  return wrap;
}
export const short = s => `${s.author}, ${s.year}`;

export function figures(list) {
  return el('dl', { class: 'figures' }, list.map(f => {
    const n = el('dd'); countUp(n, f);
    return el('div', {}, n, el('dt', {}, f.label));
  }));
}
export function photo(i) {
  return el('figure', { class: 'photo' + (i.h > i.w * 1.1 ? ' tall' : '') },
    el('img', { src: 'assets/img/' + i.file, width: i.w, height: i.h, alt: i.alt, loading: 'lazy', decoding: 'async' }),
    el('figcaption', {}, i.caption, el('span', { class: 'credit' }, i.author === 'Unknown' ? 'Author unknown. ' : `Author: ${i.author}. `,
      el('a', { href: i.licenceUrl, target: '_blank', rel: 'noopener' }, i.licence), ', via ',
      el('a', { href: i.src, target: '_blank', rel: 'noopener' }, 'Wikimedia Commons'))));
}
export function table(t) {
  return el('div', { class: 'scroll', tabindex: 0, role: 'region', 'aria-label': t.caption }, el('table', { class: 'data' }, el('caption', {}, t.caption),
    el('thead', {}, el('tr', {}, t.head.map(h => el('th', { scope: 'col' }, h)))),
    el('tbody', {}, t.rows.map(r => el('tr', {}, r.map((x, i) => i ? el('td', {}, x) : el('th', { scope: 'row' }, x)))))));
}
export function level(e) {
  return el('div', { class: 'level ' + LEVEL[e.level] }, el('span', { class: 'steps', 'aria-hidden': 'true' }, [1, 2, 3].map(i => el('i', { class: i <= e.level ? 'on' : null }))),
    el('div', {}, el('strong', {}, e.label), el('p', {}, e.note)));
}
function sourceList(ids, sources) {
  return el('section', { class: 'sources' }, el('h3', {}, 'Sources'), el('ul', {}, ids.map(id => {
    const s = sources[id];
    return el('li', {}, el('a', { href: s.url, target: '_blank', rel: 'noopener' }, s.title), el('span', {}, `${s.author}, ${s.year}. ${s.type}.`));
  })));
}

/* ---------- Panel ---------- */
export function createPanel(root, data, { onClose, go, map }) {
  const { sources, images, branches, links } = data;
  const nodeOf = id => map().nodes[id];
  const order = ['center', ...branches.flatMap(b => b.items.map(n => n.id))];
  const topicButton = (id, text) => el('button', { type: 'button', class: 'link', onclick: () => go(id) }, text);

  function related(id) {
    const list = links.flatMap(l => l.from === id ? [[l.to, l.label]] : l.to === id ? [[l.from, l.label]] : []);
    if (!list.length) return null;
    return el('section', { class: 'related' }, el('h3', {}, 'Connected topics'), el('ul', {}, list.map(([to, label]) =>
      el('li', {}, topicButton(to, nodeOf(to).label), el('span', {}, label)))));
  }

  function render(id) {
    const n = nodeOf(id), over = n.kind === 'overview', b = n.branch && branches.find(x => x.id === n.branch), src = over ? b : n;
    root.style.setProperty('--tint', b ? b.tint : '#C9A227');
    const i = order.indexOf(id), prev = order[i - 1], next = order[i + 1];
    const label = x => { const m = nodeOf(x); return m.kind === 'overview' ? branches.find(y => y.id === m.branch).title : m.kind === 'center' ? 'Introduction' : m.label; };
    const art = el('article', {},
      el('header', {},
        b && !over ? el('p', { class: 'path' }, icon(b.icon), topicButton(b.id + '-overview', b.title)) : null,
        over ? el('p', { class: 'path' }, icon(b.icon), 'Branch overview') : null,
        el('h2', { id: 'panel-title', tabindex: -1 }, src.title)),
      over ? el('p', { class: 'lead' }, b.question) : el('p', { class: 'lead' }, n.lead),
      n.action === 'map' ? el('p', {}, el('a', { class: 'btn dark', href: '#/route' }, 'Open the route map')) : null,
      over ? el('p', {}, b.summary) : null,
      src.image ? photo(images[src.image]) : null,
      src.figures ? figures(src.figures) : null,
      (over ? [] : n.text || []).map(t => el('p', {}, t)),
      n.quote ? el('blockquote', {}, el('p', {}, `“${n.quote.text}”`), el('cite', {}, el('a', { href: sources[n.quote.source].url, target: '_blank', rel: 'noopener' }, n.quote.by))) : null,
      n.list ? el('ul', { class: 'plain' }, n.list.map(t => el('li', {}, t))) : null,
      n.table ? table(n.table) : null,
      n.chart ? chart(n.chart, sources) : null,
      n.check ? el('section', { class: 'check ' + n.check.status }, el('h3', {}, markerIcon(n.check.status, 20), STATUS[n.check.status]), el('p', {}, n.check.note)) : null,
      over ? el('section', {}, el('h3', {}, 'How well is this documented?'), level(b.evidence)) : null,
      over ? el('section', { class: 'related' }, el('h3', {}, 'Topics in this branch'), el('ul', {}, b.nodes.map(t => el('li', {}, topicButton(t.id, t.label))))) : null,
      over ? null : related(id),
      src.sources ? sourceList(src.sources, sources) : null,
      el('nav', { class: 'turn', 'aria-label': 'Previous and next topic' },
        prev ? el('button', { type: 'button', onclick: () => go(prev) }, el('span', {}, 'Previous'), label(prev)) : el('span'),
        next ? el('button', { type: 'button', class: 'next', onclick: () => go(next) }, el('span', {}, 'Next'), label(next)) : null));
    root.replaceChildren(el('button', { type: 'button', class: 'close', 'aria-label': 'Close the reading panel', onclick: onClose },
      svg('svg', { viewBox: '0 0 24 24', 'aria-hidden': 'true' }, svg('path', { d: 'M6 6l12 12M18 6 6 18' }))), el('div', { class: 'sheet' }, art));
    root.querySelector('.sheet').scrollTop = 0;
  }
  return {
    show(id) { render(id); root.hidden = false; requestAnimationFrame(() => root.classList.add('in')); root.querySelector('h2').focus({ preventScroll: true }); },
    hide() { root.classList.remove('in'); root.hidden = true; root.replaceChildren(); },
    get width() { return root.hidden ? 0 : root.offsetWidth; }
  };
}
