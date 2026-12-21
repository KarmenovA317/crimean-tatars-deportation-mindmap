// The radial mind map: hand-written SVG, laid out as railway lines leaving the centre.
import { svg, calm, marker, iconPath, TAMGA } from './util.js';

const ROW = 32, PLATE_H = 70, REST = 160, EASE = 300;
const CX = 196, CY = 118; // half-size of the central block

export function createMindmap(root, data, { onOpen, onChange }) {
  const { branches, links } = data;
  const branchOf = {}, nodes = {}, parts = {};
  const open = new Set();
  let plateW = 270, pos = {}, goal = {}, view = { x: 0, y: 0, k: 1 }, viewGoal = view;
  let active = 'center', inset = 0, frame = 0, selected = null;

  for (const b of branches) {
    b.items = [{ id: b.id + '-overview', label: 'Branch overview', kind: 'overview', branch: b.id }, ...b.nodes];
    nodes[b.id] = { ...b, kind: 'branch' };
    for (const n of b.items) { nodes[n.id] = { kind: 'topic', ...n, branch: b.id }; branchOf[n.id] = b.id; }
  }
  nodes.center = { ...data.center, kind: 'center' };
  const dirOf = id => (nodes[branchOf[id] || id].side === 'left' ? -1 : 1);

  /* ---------- Build the drawing once ---------- */
  const defs = svg('defs', {},
    svg('radialGradient', { id: 'halo' }, svg('stop', { offset: '0', 'stop-color': '#00A3DD', 'stop-opacity': '.34' }), svg('stop', { offset: '1', 'stop-color': '#00A3DD', 'stop-opacity': '0' })));
  const vp = svg('g', { class: 'vp' });
  const halo = svg('ellipse', { class: 'halo', fill: 'url(#halo)' });
  const gTies = svg('g', { class: 'ties' }), gTracks = svg('g', { class: 'tracks' }), gLines = svg('g', { class: 'lines' });
  const gNodes = svg('g', { class: 'nodes', role: 'tree', 'aria-label': data.meta.title });
  vp.append(halo, gTies, gTracks, gLines, gNodes);
  root.append(defs, vp);

  const measure = document.createElement('canvas').getContext('2d');
  // Branch titles are set on two lines, so the plates stay compact.
  measure.font = '600 23px Cormorant, serif';
  const linesOf = t => { const i = t.includes(' and ') ? t.indexOf(' and ') : t.lastIndexOf(' '); return [t.slice(0, i), t.slice(i + 1)]; };
  plateW = Math.ceil(Math.max(...branches.flatMap(b => linesOf(b.title)).map(t => measure.measureText(t).width))) + 84;
  measure.font = '400 15.5px Inter, sans-serif';
  const labelW = {};

  // Centre
  const c = svg('g', { class: 'node centre', role: 'treeitem', 'data-id': 'center', 'aria-level': 1, 'aria-expanded': 'true', 'aria-label': data.center.label + ' 18–20 May 1944', tabindex: 0 },
    svg('rect', { class: 'hit', x: -CX, y: -CY, width: 2 * CX, height: 2 * CY, rx: 6 }),
    svg('path', { class: 'tamga', d: TAMGA, transform: 'translate(-60 -120) scale(.8)' }),
    ...['Deportation of the', 'Crimean Tatars to', 'Kazakhstan (1944)'].map((t, i) => svg('text', { y: -8 + i * 37, class: 'title' }, t + ' ')),
    svg('text', { y: 98, class: 'sub' }, '18–20 May 1944'));
  gNodes.append(c); parts.center = { g: c };

  branches.forEach((b, i) => {
    const mask = svg('mask', { id: 'grow-' + b.id, maskUnits: 'userSpaceOnUse', x: -1200, y: -1200, width: 2400, height: 2400 }, svg('path', { class: 'grow', pathLength: 1 }));
    defs.append(mask);
    const t = svg('g', { class: 'track', style: { '--tint': b.tint, '--i': i }, mask: calm() ? null : `url(#grow-${b.id})` },
      svg('path', { class: 'sleepers' }), svg('path', { class: 'rail' }), svg('path', { class: 'rail' }));
    gTracks.append(t);
    const g = svg('g', { class: 'node branch', role: 'treeitem', 'data-id': b.id, 'aria-level': 2, 'aria-expanded': 'false', 'aria-setsize': branches.length, 'aria-posinset': i + 1, 'aria-label': `${b.title}, ${b.nodes.length} topics`, tabindex: -1, style: { '--tint': b.tint, '--i': i } },
      svg('rect', { class: 'plate', x: 0, y: -PLATE_H / 2, width: plateW, height: PLATE_H, rx: 3 }),
      svg('rect', { class: 'inner', x: 4, y: -PLATE_H / 2 + 4, width: plateW - 8, height: PLATE_H - 8, rx: 1.5 }),
      svg('path', { class: 'plate-icon', d: iconPath(b.icon), transform: 'translate(18 -15) scale(1.25)' }),
      ...linesOf(b.title).map((t, k) => svg('text', { x: 60, y: -4 + k * 23, class: 'title' }, t + (k ? '' : ' '))),
      svg('g', { class: 'knob', transform: `translate(${b.side === 'left' ? 0 : plateW} 0)` },
        svg('circle', { r: 12 }), svg('path', { class: 'bar-h', d: 'M-5 0H5' }), svg('path', { class: 'bar-v', d: 'M0 -5V5' })));
    gNodes.append(g); parts[b.id] = { g, track: t, grow: mask.firstChild };

    b.items.forEach((n, j) => {
      const dir = b.side === 'left' ? -1 : 1;
      labelW[n.id] = measure.measureText(n.label).width;
      const line = svg('path', { class: 'line', style: { '--tint': b.tint } });
      gLines.append(line);
      const w = labelW[n.id] + 42;
      const status = n.check?.status;
      const leaf = svg('g', { class: 'node leaf ' + n.kind, role: 'treeitem', 'data-id': n.id, 'aria-level': 3, 'aria-setsize': b.items.length, 'aria-posinset': j + 1, tabindex: -1, 'aria-label': n.label, style: { '--tint': b.tint } },
        svg('rect', { class: 'hit', x: dir > 0 ? -14 : 14 - w, y: -16, width: w, height: 32, rx: 4 }),
        status ? marker(status) : svg('circle', { r: 3.5, class: 'dot' }),
        svg('text', { x: 18 * dir, y: 5, 'text-anchor': dir > 0 ? 'start' : 'end' }, n.label));
      gNodes.append(leaf); parts[n.id] = { g: leaf, line };
    });
  });
  const ties = links.map(l => {
    const p = svg('path', { class: 'tie' }, svg('title', {}, l.label));
    gTies.append(p); return { ...l, p };
  });

  /* ---------- Layout ---------- */
  function layout() {
    const out = { center: { x: 0, y: 0, o: 1 } };
    for (const side of ['left', 'right']) {
      const dir = side === 'left' ? -1 : 1;
      const bs = branches.filter(b => b.side === side);
      const hs = bs.map(b => Math.max(open.size ? 118 : REST, open.has(b.id) ? b.items.length * ROW + 30 : 0));
      const H = hs.reduce((a, b) => a + b, 0);
      let y = -H / 2;
      bs.forEach((b, i) => {
        const cy = y + hs[i] / 2; y += hs[i];
        const bx = 252 + 66 * Math.cos((cy / (H / 2)) * 1.3);
        out[b.id] = { x: dir * bx, y: cy, o: 1 };
        const len = b.items.length;
        b.items.forEach((n, j) => {
          const u = (j - (len - 1) / 2) / (len / 2);
          out[n.id] = open.has(b.id)
            ? { x: dir * (bx + plateW + 48 + 34 * Math.cos(u * 1.35)), y: cy + (j - (len - 1) / 2) * ROW, o: 1 }
            : { x: dir * (bx + plateW - 10), y: cy, o: 0 };
        });
      });
    }
    return out;
  }

  function bounds(p) {
    let x0 = -CX, x1 = CX, y0 = -CY - 10, y1 = CY + 10;
    for (const id in p) {
      if (id === 'center' || !p[id].o) continue;
      const w = nodes[id].kind === 'branch' ? plateW + 14 : labelW[id] + 28, dir = dirOf(id);
      const far = p[id].x + dir * w;
      x0 = Math.min(x0, far); x1 = Math.max(x1, far);
      y0 = Math.min(y0, p[id].y - 34); y1 = Math.max(y1, p[id].y + 34);
    }
    return [x0, y0, x1, y1];
  }

  const size = () => { const r = root.getBoundingClientRect(); return { w: r.width || 1200, h: r.height || 700 }; };
  function fitted() {
    const { w, h } = size(), [x0, y0, x1, y1] = bounds(goal);
    const W = w - inset - 40, H = h - 92;
    const k = Math.min(1.3, Math.max(.3, Math.min(W / (x1 - x0), H / (y1 - y0))));
    return { k, x: 20 + W / 2 - k * (x0 + x1) / 2, y: 18 + H / 2 - k * (y0 + y1) / 2 };
  }
  // When the reading panel leaves little room, follow the chosen topic instead of shrinking the text.
  function framed(id) {
    const f = fitted();
    if (!id || f.k > .8 || !goal[id]) return f;
    const { w, h } = size(), k = .86, dir = id === 'center' ? 0 : dirOf(id);
    const wide = id === 'center' ? 0 : nodes[id].kind === 'branch' ? plateW / 2 : labelW[id] / 2;
    return { k, x: (w - inset) / 2 - k * (goal[id].x + dir * wide - dir * 60), y: h / 2 - 20 - k * goal[id].y };
  }

  /* ---------- Draw ---------- */
  function curve(a, b, dir) {
    const s = Math.max(50, Math.abs(b.x - a.x) * .55);
    return [a, { x: a.x + dir * s * .75, y: a.y }, { x: b.x - dir * s, y: b.y }, b];
  }
  const at = ([p, q, r, s], t) => { const m = 1 - t; return { x: m * m * m * p.x + 3 * m * m * t * q.x + 3 * m * t * t * r.x + t * t * t * s.x, y: m * m * m * p.y + 3 * m * m * t * q.y + 3 * m * t * t * r.y + t * t * t * s.y }; };
  const d3 = p => `M${p[0].x} ${p[0].y}C${p[1].x} ${p[1].y} ${p[2].x} ${p[2].y} ${p[3].x} ${p[3].y}`;
  function rails(p, off) {
    const N = 26, out = [[], []];
    for (let i = 0; i <= N; i++) {
      const a = at(p, Math.max(0, i / N - .01)), b = at(p, Math.min(1, i / N + .01)), m = at(p, i / N);
      const L = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = -(b.y - a.y) / L * off, ny = (b.x - a.x) / L * off;
      out[0].push(`${(m.x + nx).toFixed(1)} ${(m.y + ny).toFixed(1)}`); out[1].push(`${(m.x - nx).toFixed(1)} ${(m.y - ny).toFixed(1)}`);
    }
    return out.map(l => 'M' + l.join('L'));
  }

  function draw() {
    vp.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${view.k})`);
    for (const id in pos) {
      const p = pos[id], g = parts[id].g, n = nodes[id];
      const x = n.kind === 'branch' && n.side === 'left' ? p.x - plateW : p.x;
      g.setAttribute('transform', `translate(${x} ${p.y})`);
      if (n.kind !== 'center' && n.kind !== 'branch') {
        g.style.opacity = p.o; g.style.visibility = p.o < .02 ? 'hidden' : 'visible';
        const dir = dirOf(id), b = pos[branchOf[id]];
        parts[id].line.setAttribute('d', d3(curve({ x: b.x + dir * (plateW + 12), y: b.y }, { x: p.x - dir * 8, y: p.y }, dir)));
        parts[id].line.style.opacity = p.o;
      }
    }
    branches.forEach(b => {
      const dir = dirOf(b.id), p = pos[b.id], slot = Math.max(-1, Math.min(1, p.y / 150));
      const path = curve({ x: dir * (CX - 26 * Math.abs(slot)), y: slot * 62 }, { x: p.x, y: p.y }, dir);
      const [l, r] = rails(path, 4), t = parts[b.id].track.children;
      t[0].setAttribute('d', d3(path)); t[1].setAttribute('d', l); t[2].setAttribute('d', r);
      parts[b.id].grow.setAttribute('d', d3(path));
    });
    drawTies(); drawHalo();
  }

  const shown = id => !branchOf[id] || pos[id].o > .5;
  function anchor(id, up) {
    if (shown(id) && branchOf[id]) return { x: pos[id].x, y: pos[id].y, leaf: true };
    const b = branchOf[id] || id, dir = dirOf(b);
    return { x: pos[b].x + dir * plateW * .42, y: pos[b].y + (up ? -1 : 1) * PLATE_H / 2, b };
  }
  function drawTies() {
    const seen = new Set();
    for (const t of ties) {
      const a = shown(t.from) ? t.from : branchOf[t.from], b = shown(t.to) ? t.to : branchOf[t.to];
      const key = [a, b].sort().join('|');
      const twin = seen.has(key) || a === b; seen.add(key);
      t.p.style.display = twin ? 'none' : '';
      if (twin) continue;
      const da = dirOf(a), db = dirOf(b), ya = pos[a].y, yb = pos[b].y;
      let d;
      if (da === db) {
        const p = anchor(a, ya > yb), q = anchor(b, yb > ya);
        const bend = p.leaf || q.leaf ? 90 : 26;
        d = `M${p.x} ${p.y}C${p.x - da * bend} ${p.y + (q.y - p.y) * .25} ${q.x - db * bend} ${q.y - (q.y - p.y) * .25} ${q.x} ${q.y}`;
      } else {
        const up = ya + yb < 0, p = anchor(a, up), q = anchor(b, up);
        const lift = (up ? -1 : 1) * Math.max(215, Math.abs(ya + yb) / 2 + 60);
        d = `M${p.x} ${p.y}C${p.x - da * 160} ${lift} ${q.x - db * 160} ${lift} ${q.x} ${q.y}`;
      }
      t.p.setAttribute('d', d);
      t.p.classList.toggle('lit', selected !== null && (a === selected || b === selected));
    }
  }
  function drawHalo() {
    const id = selected && shown(selected) ? selected : selected ? branchOf[selected] || selected : 'center';
    const p = pos[id], kind = nodes[id].kind, dir = id === 'center' ? 0 : dirOf(id);
    const w = kind === 'center' ? 0 : kind === 'branch' ? plateW / 2 : labelW[id] / 2 + 12;
    halo.setAttribute('cx', p.x + dir * w); halo.setAttribute('cy', p.y);
    halo.setAttribute('rx', kind === 'center' ? 330 : kind === 'branch' ? plateW * .82 : labelW[id] / 2 + 70);
    halo.setAttribute('ry', kind === 'center' ? 215 : kind === 'branch' ? 96 : 52);
  }

  /* ---------- Motion ---------- */
  function run(now) {
    cancelAnimationFrame(frame);
    const p0 = structuredClone(pos), v0 = { ...view }, t0 = performance.now();
    if (now || calm() || root.getBoundingClientRect().width === 0) { pos = structuredClone(goal); view = { ...viewGoal }; draw(); return; }
    const step = t => {
      const u = Math.min(1, Math.max(0, (t - t0) / EASE)), e = 1 - (1 - u) ** 3, mix = (a, b) => a + (b - a) * e;
      for (const id in goal) pos[id] = { x: mix(p0[id].x, goal[id].x), y: mix(p0[id].y, goal[id].y), o: mix(p0[id].o, goal[id].o) };
      view = { x: mix(v0.x, viewGoal.x), y: mix(v0.y, viewGoal.y), k: mix(v0.k, viewGoal.k) };
      draw();
      if (u < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  }
  function relayout(focusId, now) {
    goal = layout();
    for (const b of branches) parts[b.id].g.setAttribute('aria-expanded', open.has(b.id));
    for (const b of branches) parts[b.id].g.classList.toggle('open', open.has(b.id));
    viewGoal = framed(focusId); run(now); onChange?.(open);
  }
  function setView(v, now = true) { viewGoal = v; goal = goal.center ? goal : layout(); run(now); }
  function zoom(f, cx, cy, now) {
    const { w, h } = size(); cx ??= (w - inset) / 2; cy ??= h / 2;
    const k = Math.min(2.6, Math.max(.3, viewGoal.k * f)), r = k / viewGoal.k;
    setView({ k, x: cx - (cx - viewGoal.x) * r, y: cy - (cy - viewGoal.y) * r }, now);
  }

  /* ---------- Focus and selection ---------- */
  function focusNode(id, move = true) {
    parts[active]?.g.setAttribute('tabindex', -1);
    active = id; parts[id].g.setAttribute('tabindex', 0);
    if (move) parts[id].g.focus({ preventScroll: true });
  }
  function toggle(id, force) {
    const want = force ?? !open.has(id);
    want ? open.add(id) : open.delete(id);
    if (!want && branchOf[active] === id) focusNode(id, document.activeElement?.closest?.('.leaf') != null);
    relayout(selected);
  }
  function activate(id) {
    focusNode(id);
    if (nodes[id].kind === 'branch') toggle(id); else onOpen(id);
  }
  function step(id, key) {
    const n = nodes[id], left = branches.filter(b => b.side === 'left'), right = branches.filter(b => b.side === 'right');
    if (n.kind === 'center') return key === 'ArrowLeft' ? left[1].id : key === 'ArrowRight' ? right[1].id : key === 'ArrowUp' ? left[0].id : left[2].id;
    const dir = dirOf(id), out = dir < 0 ? 'ArrowLeft' : 'ArrowRight', back = dir < 0 ? 'ArrowRight' : 'ArrowLeft';
    if (n.kind === 'branch') {
      const list = dir < 0 ? left : right, i = list.findIndex(b => b.id === id);
      if (key === out) { if (!open.has(id)) { toggle(id, true); return id; } const it = nodes[id].items; return it[it.length >> 1].id; }
      if (key === back) return 'center';
      return list[Math.max(0, Math.min(list.length - 1, i + (key === 'ArrowDown' ? 1 : -1)))].id;
    }
    if (key === back) return branchOf[id];
    if (key === out) return id;
    const list = (dir < 0 ? left : right).filter(b => open.has(b.id)).flatMap(b => b.items.map(x => x.id));
    return list[Math.max(0, Math.min(list.length - 1, list.indexOf(id) + (key === 'ArrowDown' ? 1 : -1)))];
  }

  gNodes.addEventListener('click', e => { const g = e.target.closest('.node'); if (g && !moved) activate(g.dataset.id); });
  gNodes.addEventListener('keydown', e => {
    const id = e.target.closest('.node')?.dataset.id; if (!id || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activate(id); }
    else if (e.key.startsWith('Arrow')) { e.preventDefault(); const to = step(id, e.key); focusNode(to); reveal(to); }
    else if (e.key === 'Home') { e.preventDefault(); focusNode('center'); reveal('center'); }
  });
  // Keep the focused topic on screen while moving with the arrow keys.
  function reveal(id) {
    const { w, h } = size(), p = goal[id] || pos[id], x = p.x * viewGoal.k + viewGoal.x, y = p.y * viewGoal.k + viewGoal.y;
    const m = 90, R = w - inset - m, B = h - m;
    const dx = x < m ? m - x : x > R ? R - x : 0, dy = y < m ? m - y : y > B ? B - y : 0;
    if (dx || dy) setView({ ...viewGoal, x: viewGoal.x + dx, y: viewGoal.y + dy }, false);
  }
  const light = id => { for (const t of ties) t.p.classList.toggle('hover', id !== null && (t.from === id || t.to === id || branchOf[t.from] === id || branchOf[t.to] === id)); };
  gNodes.addEventListener('pointerover', e => light(e.target.closest('.node')?.dataset.id ?? null));
  gNodes.addEventListener('pointerout', () => light(null));

  /* ---------- Pan, wheel and pinch ---------- */
  const fingers = new Map(); let moved = false, last = null;
  root.addEventListener('pointerdown', e => {
    if (e.button) return;
    const r = root.getBoundingClientRect();
    fingers.set(e.pointerId, { x: e.clientX - r.left, y: e.clientY - r.top }); moved = false; last = null;
  });
  root.addEventListener('pointermove', e => {
    const f = fingers.get(e.pointerId); if (!f) return;
    const r = root.getBoundingClientRect(), now = { x: e.clientX - r.left, y: e.clientY - r.top };
    if (fingers.size === 1) {
      const dx = now.x - f.x, dy = now.y - f.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      if (!moved) { moved = true; root.setPointerCapture(e.pointerId); root.classList.add('grab'); }
      setView({ ...viewGoal, x: viewGoal.x + dx, y: viewGoal.y + dy });
    }
    fingers.set(e.pointerId, now);
    if (fingers.size === 2) {
      const [a, b] = [...fingers.values()], d = Math.hypot(a.x - b.x, a.y - b.y); moved = true;
      if (last) zoom(d / last, (a.x + b.x) / 2, (a.y + b.y) / 2, true);
      last = d;
    }
  });
  const lift = e => { fingers.delete(e.pointerId); last = null; root.classList.remove('grab'); setTimeout(() => { moved = false; }); };
  root.addEventListener('pointerup', lift); root.addEventListener('pointercancel', lift);
  root.addEventListener('wheel', e => {
    e.preventDefault();
    const r = root.getBoundingClientRect(), mouse = !e.ctrlKey && (e.deltaMode || (e.deltaX === 0 && Math.abs(e.deltaY) >= 40 && Number.isInteger(e.deltaY)));
    if (e.ctrlKey || mouse) zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016) * (e.deltaMode ? 20 : 1)), e.clientX - r.left, e.clientY - r.top, true);
    else setView({ ...viewGoal, x: viewGoal.x - e.deltaX, y: viewGoal.y - e.deltaY });
  }, { passive: false });
  let wait; new ResizeObserver(() => { clearTimeout(wait); wait = setTimeout(() => { viewGoal = framed(selected); run(true); }, 60); }).observe(root);

  relayout(null, true);
  root.classList.add('ready');
  setTimeout(() => { for (const b of branches) parts[b.id].track.removeAttribute('mask'); root.classList.add('settled'); }, calm() ? 0 : 2300);

  return {
    nodes, open,
    toggle, zoom: f => zoom(f, undefined, undefined, false),
    fit() { viewGoal = fitted(); run(); },
    expandAll(on) { branches.forEach(b => on ? open.add(b.id) : open.delete(b.id)); if (!on && branchOf[active]) focusNode(branchOf[active], false); relayout(on ? null : selected); },
    setInset(px) { inset = px; },
    select(id) {
      selected = id;
      root.querySelectorAll('.node.on').forEach(n => { n.classList.remove('on'); n.removeAttribute('aria-current'); });
      if (id) { if (branchOf[id]) open.add(branchOf[id]); parts[id].g.classList.add('on'); parts[id].g.setAttribute('aria-current', 'true'); focusNode(id, false); }
      root.classList.toggle('picked', !!id);
      relayout(id);
    },
    focus(id) { focusNode(id); reveal(id); },
    highlight(ids) {
      root.classList.toggle('searching', !!ids);
      if (ids) for (const id of ids) if (branchOf[id]) open.add(branchOf[id]);
      for (const id in parts) parts[id].g.classList.toggle('hit-on', !!ids && ids.has(id));
      relayout(selected);
    }
  };
}
