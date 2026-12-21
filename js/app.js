// Start-up, routing between views, search and global keyboard shortcuts.
import { $, el, isSmall } from './util.js';
import { createMindmap } from './mindmap.js';
import { createPanel } from './panel.js';
import { createTree, createRoute, createTimeline, createSources, createDefense, legend } from './views.js';

const load = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.json(); };
const data = await load('data.json');
await Promise.race([Promise.all([document.fonts.load('600 22px Cormorant'), document.fonts.load('400 15px Inter')]), new Promise(r => setTimeout(r, 1500))]).catch(() => {});

const views = {}, enter = {}; for (const v of ['mind', 'route', 'timeline', 'sources']) views[v] = $('#view-' + v);
let topic = null, view = null, origin = null;

/* ---------- Routing: #/timeline?topic=operation ---------- */
const parse = () => { const [p, q] = location.hash.replace(/^#\/?/, '').split('?'); return { v: views[p] ? p : 'mind', t: new URLSearchParams(q || '').get('topic') }; };
const href = (v, t) => '#/' + (v === 'mind' ? '' : v) + (t ? '?topic=' + t : '');
const go = id => { if (!topic) origin = document.activeElement; location.hash = href(view, id); route(); };
const close = () => { location.hash = href(view); route(); };

const mind = createMindmap($('#mind'), data, { onOpen: go, onChange: open => {
  const all = open.size === data.branches.length; const b = $('#expand');
  b.textContent = all ? 'Collapse all' : 'Expand all'; b.setAttribute('aria-pressed', all);
  if (open.size) $('#hint').hidden = true;
} });
const panel = createPanel($('#panel'), data, { onClose: close, go, map: () => mind });
const tree = createTree($('#tree'), data, go);
const defense = createDefense($('#defense'), data);
legend($('#legend'));
const makers = {
  route: async () => createRoute(views.route, data, await load('assets/map-shapes.json'), go),
  timeline: async () => createTimeline(views.timeline, data, go),
  sources: async () => createSources(views.sources, data)
};

async function route() {
  const { v, t } = parse(), next = t && mind.nodes[t] ? t : null, changed = v !== view;
  if (changed) {
    view = v; document.body.dataset.view = v;
    for (const k in views) views[k].hidden = k !== v;
    document.querySelectorAll('.tabs a').forEach(a => a.dataset.view === v ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    scrollTo(0, 0);
    if (makers[v]) enter[v] ||= await makers[v]();
    enter[v]?.enter();
  }
  if (next === topic && !changed) return;
  topic = next; document.body.classList.toggle('reading', !!topic);
  if (topic) panel.show(topic); else panel.hide();
  mind.setInset(topic && !isSmall() ? panel.width : 0);
  mind.select(topic);
  if (!topic && origin?.isConnected && !changed) { origin.focus({ preventScroll: true }); origin = null; }
  const n = topic && mind.nodes[topic];
  document.title = (n ? (n.title && n.kind !== 'center' ? n.title + ' | ' : '') : '') + data.meta.title;
}
addEventListener('hashchange', route);

/* ---------- Search ---------- */
const q = $('#q'), results = $('#results'); let found = [], cursor = -1;
const plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const index = data.branches.flatMap(b => [{ id: b.id + '-overview', branch: b.id, label: b.title, where: 'Branch', head: plain(b.title), body: plain([b.question, b.summary, ...b.talking].join(' ')) },
  ...b.nodes.map(n => ({ id: n.id, label: n.label, where: b.title, head: plain(n.label + ' ' + n.title), body: plain([n.lead, ...(n.text || []), ...(n.list || []), n.quote?.text, n.quote?.by, n.check?.note, ...(n.table?.rows.flat() || []), ...(n.chart?.data.map(d => d.label) || [])].join(' ')) }))]);
function search() {
  const words = plain(q.value.trim()).split(/\s+/).filter(Boolean); cursor = -1;
  if (!words.length || words.join('').length < 2) { found = []; results.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); mind.highlight(null); tree.filter(null); return; }
  found = index.map(x => ({ x, s: words.every(w => (x.head + ' ' + x.body).includes(w)) ? words.reduce((s, w) => s + (x.head.includes(w) ? 3 : 1), 0) : 0 })).filter(r => r.s).sort((a, b) => b.s - a.s).map(r => r.x);
  results.replaceChildren(...(found.length ? found.slice(0, 8).map((f, i) => el('li', { role: 'option', id: 'r' + i, 'aria-selected': 'false', onpointerdown: e => { e.preventDefault(); choose(i); } }, el('strong', {}, f.label), el('span', {}, f.where)))
    : [el('li', { class: 'none', role: 'option', 'aria-disabled': 'true' }, 'No topic matches. Try a place, a name or a year.')]));
  results.hidden = false; q.setAttribute('aria-expanded', 'true');
  const ids = new Set(found.flatMap(f => f.where === 'Branch' ? [f.id, f.branch] : [f.id]));
  mind.highlight(ids); tree.filter(ids);
}
function choose(i) { const f = found[i]; if (!f) return; results.hidden = true; q.setAttribute('aria-expanded', 'false'); q.value = ''; mind.highlight(null); tree.filter(null); go(f.id); }
let wait; q.addEventListener('input', () => { clearTimeout(wait); wait = setTimeout(search, 120); });
q.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault(); const n = Math.min(8, found.length); if (!n) return;
    cursor = (cursor + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
    [...results.children].forEach((li, i) => li.setAttribute('aria-selected', i === cursor)); q.setAttribute('aria-activedescendant', 'r' + cursor);
  } else if (e.key === 'Escape') { e.stopPropagation(); q.value = ''; search(); q.blur(); }
});
q.addEventListener('blur', () => { results.hidden = true; q.setAttribute('aria-expanded', 'false'); });
q.addEventListener('focus', () => { if (q.value) search(); });
$('.search').addEventListener('submit', e => { e.preventDefault(); clearTimeout(wait); if (!found.length) search(); choose(Math.max(0, cursor)); });

/* ---------- Buttons and shortcuts ---------- */
const expand = () => mind.expandAll(mind.open.size !== data.branches.length);
$('#expand').addEventListener('click', expand);
$('#zoom-in').addEventListener('click', () => mind.zoom(1.25));
$('#zoom-out').addEventListener('click', () => mind.zoom(.8));
$('#fit').addEventListener('click', () => mind.fit());
$('#keys').addEventListener('click', () => $('#help').showModal());
$('#start-defense').addEventListener('click', () => defense.start());
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.target.closest('input, dialog')) return;
  if (e.key === 'Escape' && topic) return close();
  if (e.key === '/') { e.preventDefault(); return q.focus(); }
  if (e.key.toLowerCase() === 'd') return defense.start();
  if (view !== 'mind' || isSmall()) return;
  if (e.key.toLowerCase() === 'e') expand();
  else if (e.key === '+' || e.key === '=') mind.zoom(1.25);
  else if (e.key === '-') mind.zoom(.8);
  else if (e.key === '0') mind.fit();
  else if (e.key === '?') $('#help').showModal();
  else if (/^[1-6]$/.test(e.key)) { const b = data.branches[e.key - 1]; mind.toggle(b.id, true); mind.focus(b.id); }
});

route();
document.body.classList.add('loaded');
// The service worker keeps a copy of everything, so the site also opens offline.
const offline = () => navigator.serviceWorker?.register('sw.js').catch(() => {});
if (document.readyState === 'complete') offline(); else addEventListener('load', offline, { once: true });
