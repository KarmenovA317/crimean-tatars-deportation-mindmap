// Small DOM helpers, icons and formatting shared by every view.
const NS = 'http://www.w3.org/2000/svg';

function build(node, attrs, kids) {
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else if (k === 'style' && typeof v === 'object') for (const p in v) node.style.setProperty(p, v[p]);
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid !== null && kid !== undefined && kid !== false) node.append(kid);
  return node;
}
export const el = (tag, attrs, ...kids) => build(document.createElement(tag), attrs, kids);
export const svg = (tag, attrs, ...kids) => build(document.createElementNS(NS, tag), attrs, kids);
export const $ = s => document.querySelector(s);

export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const isSmall = () => matchMedia('(max-width: 819px)').matches;
export const fmt = (n, decimals = 0) => n.toLocaleString('en-GB', { minimumFractionDigits: decimals && n % 1 ? decimals : 0, maximumFractionDigits: decimals });

export const TAMGA = 'M40 30v30H30v10h20V40h20v30H60v10h30V70H80V40h20v30h20V60h-10V30Z';

const ICONS = {
  route: 'M7 18.500h6.500a3.250 3.250 0 0 0 0-6.500h-3a3.250 3.250 0 0 1 0-6.500H17M3 18.500a2 2 0 1 0 4 0 2 2 0 1 0-4 0M17 5.500a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
  scales: 'M12 3.500V20M8 20.500h8M5 6.500h14M5 6.500 2.200 13.500a3 3 0 0 0 5.600 0zM19 6.500l-2.800 7a3 3 0 0 0 5.600 0z',
  bread: 'M3.500 12a8.500 8.500 0 1 0 17 0 8.500 8.500 0 1 0-17 0M8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0M12 10.800v2.400M10.800 12h2.400M12 5.200v1.200M12 17.600v1.200M5.200 12h1.200M17.600 12h1.200',
  barrack: 'M2.500 12.500 12 6l9.500 6.500M5 10.800V19.500h14v-8.700M10 19.500V15h4v4.500M16.200 8.900V5H18.200v5.200',
  candle: 'M12 2.800c1.900 2 2.600 3.200 2.600 4.500a2.600 2.600 0 0 1-5.200 0C9.400 6 10.100 4.800 12 2.800zM12 9.900V12M9 12h6v8.500H9zM5.500 20.500h13',
  archive: 'M4.500 8.500v11.500h15V8.500M3 4h18v4.500H3zM9.500 12.500h5'
};
export const icon = (name, attrs) => svg('svg', { viewBox: '0 0 24 24', class: 'icon', 'aria-hidden': 'true', ...attrs }, svg('path', { d: ICONS[name] }));
export const iconPath = name => ICONS[name];

// The stop marker of a topic shows how well its facts are supported.
export const STATUS = {
  confirmed: 'Well supported',
  partial: 'Partly supported',
  disputed: 'Sources disagree',
  corrected: 'Common claim corrected',
  unverified: 'Not verified'
};
export function marker(status, r = 7) {
  const g = svg('g', { class: 'marker ' + status });
  g.append(svg('circle', { r, class: 'ring' }));
  if (status === 'confirmed') g.append(svg('circle', { r: r - 3, class: 'fill' }));
  if (status === 'partial') g.append(svg('path', { d: `M0 ${-(r - 3)}a${r - 3} ${r - 3} 0 0 0 0 ${2 * (r - 3)}z`, class: 'fill' }));
  if (status === 'disputed') g.append(svg('path', { d: `M${-(r - 2)} 0H${r - 2}`, class: 'cut' }));
  if (status === 'corrected') g.append(svg('path', { d: `M${-r * .42} 0l${r * .3} ${r * .34} ${r * .56} ${-r * .7}`, class: 'cut' }));
  return g;
}
export const markerIcon = (status, size = 18) => svg('svg', { viewBox: '-10 -10 20 20', width: size, height: size, class: 'marker-icon', 'aria-hidden': 'true' }, marker(status));

// Numbers count up once, when they scroll into view.
let watcher;
export function countUp(node, fig) {
  const text = v => (fig.prefix || '') + (fig.plain ? String(Math.round(v)) : fmt(v, fig.decimals || 0));
  const full = text(fig.value);
  if (calm() || fig.plain || !('IntersectionObserver' in window)) { node.textContent = full; return; }
  node.textContent = full;
  node.run = () => {
    const t0 = performance.now(), T = 900;
    const step = t => {
      const p = Math.min(1, (t - t0) / T), e = 1 - (1 - p) ** 3;
      node.textContent = p < 1 ? text(fig.decimals ? fig.value * e : Math.round(fig.value * e)) : full;
      if (p < 1 && node.isConnected) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  watcher ||= new IntersectionObserver(list => list.forEach(i => {
    if (i.isIntersecting) { watcher.unobserve(i.target); i.target.run(); }
  }), { threshold: .6 });
  watcher.observe(node);
}
