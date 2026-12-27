/* =====================================================================
   Puts it together: measures where everything landed, writes the crew
   their list of jobs, and drives the render loop.
   ===================================================================== */
import { SITE, PAINT, WORK } from '../data/content';
import { LETTERS } from '../data/letters';
import { PICTURES } from '../data/pictures';
import { Paint } from './paint';
import { Brushes } from './brushes';
import { Crew } from './crew';
import { sunsetPlan } from './sunset';
import { Sound } from './sound';

export async function startStudio() {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const C = PAINT;
  const S = Crew.step;
  const root = document.documentElement;
  const qs = new URLSearchParams(window.location.search);

  let disposed = false;
  let rafId = 0;
  let timer = 0;
  const cleanups = [];
  const on = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn, opts));
  };

  /* ---- can this browser paint? ---------------------------------------- */
  let ok = false;
  try {
    ok = !qs.has('flat') && Paint.init($('#paint')) && Brushes.init($('#brushes'));
  } catch (e) {
    console.error(e);
  }
  if (!ok) {
    root.classList.add('flat');
    $$('.piece').forEach((p, i) => {
      $('.shot', p).style.backgroundImage = `url("${WORK[i]?.images[0] || ''}")`;
    });
    const portraitEl = $('.portrait');
    if (portraitEl && PICTURES.ravi) {
      portraitEl.style.backgroundImage = `url(${PICTURES.ravi.paint})`;
    }
    return () => {
      root.classList.remove('flat');
    };
  }

  root.classList.add('painting');
  Crew.state.still = qs.has('still');
  if (qs.has('clean')) document.body.classList.add('clean');
  if (qs.has('speed')) Crew.state.speed = Math.max(.25, Math.min(6, +qs.get('speed') || 1));

  await Promise.all([
    document.fonts.load('80px "Dela Gothic One"', 'AKHIL'),
    document.fonts.load('18px "Instrument Sans"'),
    Paint.decode('ravi', 'paint'),
    Paint.decode('ravi', 'pencil'),
    ...WORK.flatMap(w => [Paint.decode(w.id, 'paint'), Paint.decode(w.id, 'pencil')]),
  ]);

  if (disposed) return () => {};

  /* ---- helpers for writing jobs --------------------------------------- */
  const finished = new Set();
  let pages = {};
  const at = (pg, el) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + window.scrollX - pg.x, y: r.top + window.scrollY - pg.y, w: r.width, h: r.height };
  };
  function job(pg, key, y0, y1, o) {
    const t = Crew.add(Object.assign({ key, top: pg.y + y0, bottom: pg.y + y1 }, o));
    t.onDone = () => finished.add(key);
    if (finished.has(key)) t.redo = true;
    return t;
  }

  /* back-and-forth strokes that cover a box, split into n pieces of work */
  function scrub(b, angle, width, gap, bow = .06, over = .5) {
    const c = Math.cos(angle), s = Math.sin(angle), cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const L = Math.abs(b.w * c) + Math.abs(b.h * s) + width * over * 2;
    const D = Math.abs(b.w * s) + Math.abs(b.h * c);
    const n = Math.max(1, Math.ceil(D / (width * gap)));
    const out = [];
    for (let i = 0; i <= n; i++) {
      const d = -D / 2 + D * i / n;
      let t0 = 1e9, t1 = -1e9;
      for (let k = 0; k <= 60; k++) {
        const t = -L / 2 + L * k / 60, x = cx + c * t - s * d, y = cy + s * t + c * d;
        if (x > b.x - width * .5 && x < b.x + b.w + width * .5 && y > b.y - width * .5 && y < b.y + b.h + width * .5) {
          t0 = Math.min(t0, t); t1 = Math.max(t1, t);
        }
      }
      if (t1 - t0 < width * .5) continue;
      const p = [];
      for (let k = 0; k <= 4; k++) {
        const t = t0 + (t1 - t0) * k / 4, w = d + Math.sin(k / 4 * Math.PI) * (t1 - t0) * bow;
        p.push([cx + c * t - s * w, cy + s * t + c * w]);
      }
      out.push(i % 2 ? p.reverse() : p);
    }
    return out;
  }

  const split = (a, n) => {
    const out = Array.from({ length: Math.min(n, a.length) }, () => []);
    a.forEach((v, i) => out[Math.min(out.length - 1, Math.floor(i / a.length * out.length))].push(v));
    return out;
  };

  /* painted headings: a mask with the exact letterforms, then real strokes under it */
  function headings(pg, list) {
    const m = document.createElement('canvas').getContext('2d', { willReadFrequently: false });
    const boxes = list.map(h => at(pg, h.el));
    const x0 = Math.min(...boxes.map(b => b.x)) - 20, y0 = Math.min(...boxes.map(b => b.y)) - 20;
    const x1 = Math.max(...boxes.map(b => b.x + b.w)) + 20, y1 = Math.max(...boxes.map(b => b.y + b.h)) + 20;
    const k = Math.min(2, 4000 / (x1 - x0));
    m.canvas.width = (x1 - x0) * k; m.canvas.height = (y1 - y0) * k;
    m.scale(k, k); m.translate(-x0, -y0); m.fillStyle = '#fff';
    pg.maskRect = [x0, y0, x1 - x0, y1 - y0];
    const tasks = [];
    list.forEach((h, hi) => {
      const cs = getComputedStyle(h.el), node = h.el.firstChild, text = node.data, size = parseFloat(cs.fontSize);
      m.font = `${size}px "Dela Gothic One"`; m.textBaseline = 'alphabetic';
      const fm = m.measureText('H'), cap = fm.actualBoundingBoxAscent, first = document.createRange();
      let gy0 = 1e9, gy1 = 0;
      [...text].forEach((ch, i) => {
        if (ch === ' ') return;
        const need = (typeof h.needs === 'function' ? h.needs(i) : h.needs) || [];
        first.setStart(node, i); first.setEnd(node, i + 1);
        const r = first.getBoundingClientRect(), x = r.left + window.scrollX - pg.x;
        const base = r.top + window.scrollY - pg.y + (r.height - fm.fontBoundingBoxAscent - fm.fontBoundingBoxDescent) / 2 + fm.fontBoundingBoxAscent;
        m.fillText(ch, x, base);
        const g = m.measureText(ch), gx = x - g.actualBoundingBoxLeft, gw = g.actualBoundingBoxLeft + g.actualBoundingBoxRight;
        const gy = base - g.actualBoundingBoxAscent, gh = g.actualBoundingBoxAscent + g.actualBoundingBoxDescent;
        gy0 = Math.min(gy0, gy); gy1 = Math.max(gy1, gy + gh);
        const cols = typeof h.colors === 'function' ? h.colors(i, text.length) : h.colors, w = cap * .47;
        tasks.push(job(pg, `${pg.el.id}-h${hi}-${i}`, gy, gy + gh, {
          x: pg.x + gx, order: h.order ?? 1, needs: need,
          steps: LETTERS[ch].map(st => S.stroke(pg, st.pts.map(([a, b]) => [gx + a * gw, gy + b * gh]), { width: w, c: cols, smooth: st.smooth, masked: true, body: 1.15, dry: .06, rag: .05 }, cap * 6.6 + 480)),
        }));
      });
      const b = boxes[hi], ln = y => [[b.x - 26, y + 1], [b.x + b.w * .5, y - 1], [b.x + b.w + 30, y]];
      const rule = job(pg, `${pg.el.id}-r${hi}`, gy0, gy1, {
        kind: 'pencil', order: 0, needs: (typeof h.needs === 'function' ? [] : h.needs) || [], x: pg.x + b.x,
        steps: [ln(gy0), ln(gy1).reverse()].map(p => S.stroke(pg, p, { width: 2.4, c: [h.rule || C.graphite], body: .02, dry: .5, rag: .2, alpha: h.rule ? .5 : .55 }, 3600)),
      });
      tasks.slice(-[...text].filter(c => c !== ' ').length).forEach(t => { t.needs = [...t.needs, rule]; });
    });
    pg.mask = Paint.maskFrom(m.canvas);
    return tasks;
  }

  const washes = (pg, els, color, o = {}) => els.map((el, i) => {
    if (el.classList.contains('washed')) return null;
    const b = at(pg, el);
    return job(pg, `${pg.el.id}-w-${o.tag || ''}${i}`, b.y, b.y + b.h, Object.assign({ order: 3, x: pg.x + b.x, steps: [S.wash(el, color)] }, o));
  }).filter(Boolean);

  function picture(pg, id, el, frame, needs) {
    const f = at(pg, frame), b = at(pg, el), rect = [b.x, b.y, b.w, b.h], y0 = f.y, y1 = f.y + f.h;
    const W = Math.max(120, b.w / 3.2);
    const shade = job(pg, `${id}-shadow`, y0, y1, {
      needs, time: .25,
      run: (n, d) => {
        if (d > 0) Paint.shadow(pg, f.x + 4, f.y + 14, f.w, f.h, 30, 1 - Math.pow(1 - .5, d));
        if (n >= 1) Paint.box(pg, f.x, f.y, f.w, f.h, { mode: 5, c: [C.white], body: .06, alpha: 1 });
      },
    });
    const paths = scrub(b, .16, W, .56, .03);
    return [job(pg, `${id}-fine0`, y0, y1, {
      x: pg.x + f.x, order: 2, needs: [shade],
      steps: paths.map(q => S.stroke(pg, q, { mode: 1, src: [id, 'paint'], rect, lod: 0, width: W, clip: rect, clipRag: 0, body: .3, dry: 0, rag: .12, c: ['#F4F0E0'] }, 8500)),
    })];
  }

  function flood(pg, c, o = {}) {
    const W = Math.max(150, Math.min(270, pg.w * .19)), n = Math.ceil((pg.h - W * .3) / (W * .72)), rows = []; let prev = [];
    for (let i = 0; i <= n; i++) {
      const y = Math.min(pg.h - (o.toEdge ? 0 : W * .6), W * .62 + i * W * .72);
      const a = [[-W * .5, y], [pg.w * .3, y + W * .05], [pg.w * .7, y - W * .05], [pg.w + W * .5, y]];
      rows.push(i % 2 ? a.reverse() : a);
    }
    const out = [];
    split(rows, Math.ceil(rows.length / 2)).forEach((p, i) => {
      const y0 = p[0][0][1] - W;
      const t = job(pg, `${pg.el.id}-flood${i}`, Math.max(0, y0), p[p.length - 1][0][1], { kind: 'wide', order: 0, needs: prev, steps: p.map(q => S.stroke(pg, q, { width: W, c, body: .5, dry: .08, rag: .13 }, pg.w * 2.5 + 900)) });
      prev = [t]; out.push(t);
    });
    return y => { const k = out.findIndex(t => t.bottom - pg.y > y + 40); return [out[k < 0 ? out.length - 1 : k]]; };
  }

  /* ---- the sections --------------------------------------------------- */
  function hero() {
    const el = $('#home'), pg = pages.home = new Paint.Painting(el, C.canvas), s = at(pg, $('.sun'));
    const cx = s.x + s.w / 2, cy = s.y + s.h / 2, R = s.w / 2, W = R * .27;
    const spiral = [], turns = (R - W * .45) / (W * .66);
    for (let i = 0; i <= turns * 26; i++) { const a = i / 26 * 6.283 - 1.9, r = i / 26 * W * .66; spiral.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    for (let i = 1; i <= 20; i++) { const a = turns * 6.283 - 1.9 + i / 26 * 6.283; spiral.push([cx + Math.cos(a) * (R - W * .45), cy + Math.sin(a) * (R - W * .45)]); }
    const sun = job(pg, 'sun', s.y, s.y + s.h, { x: cx, order: 0, steps: [S.stroke(pg, spiral, { width: W, c: [C.yellow, C.yellowLight, C.orange], body: 1.5, dry: .03, rag: .14 }, R * 17)] });
    const rays = [], N = 26;
    for (let i = 0; i < N; i++) {
      const a = i / N * 6.283 - 1.6, r0 = R * 1.08, r1 = R * (i % 2 ? 1.24 : 1.4), xm = cx + Math.cos(a) * R * 1.24, ym = cy + Math.sin(a) * R * 1.24;
      if ($$('h1 .paint', el).some(q => { const l = at(pg, q); return xm > l.x - 20 && xm < l.x + l.w + 20 && ym > l.y - 4 && ym < l.y + l.h * 1.04; })) continue;
      const pb = at(pg, $('.portrait'));
      if (ym > pb.y + pb.h * .6 && xm > pb.x && xm < pb.x + pb.w) continue;
      rays.push([[cx + Math.cos(a) * r0, cy + Math.sin(a) * r0], [cx + Math.cos(a) * r1, cy + Math.sin(a) * r1]]);
    }
    const beams = split(rays, 3).map((p, i) => job(pg, `rays${i}`, s.y, s.y + s.h, { x: cx, needs: [sun], order: 2, steps: p.map((q, j) => S.stroke(pg, q, { width: R * .072, c: j % 3 ? [C.yellow, C.yellowLight, C.orange] : [C.orange, C.yellow, C.redLight], body: 1.5, dry: .3, rag: .3 }, 900)) }));
    const [ra, vi] = $$('.paint', el), blue = [C.blue, C.blueLight, C.blueDeep];
    const letters = headings(pg, [{ el: ra, colors: blue, order: 0, needs: i => i ? [sun] : [] }, { el: vi, colors: blue, order: 0, needs: i => i ? [] : [sun] }]);
    const b = at(pg, $('.portrait')), rect = [b.x, b.y, b.w, b.h], fade = [b.y + b.h * .70, b.y + b.h * .99];
    const clip = [b.x - 20, b.y - 20, b.w + 40, b.h + 40], y0 = b.y, y1 = b.y + b.h;
    const base = { src: ['ravi', 'paint'], rect, mode: 1, clip, clipRag: 44 };
    const P = (key, paths, o, speed, needs, order = 1, n = 3) => split(paths, n).map((p, i) => job(pg, key + i, y0, y1, { x: b.x, needs, order, kind: o.mode === 2 ? 'pencil' : 'brush', steps: p.map(q => S.stroke(pg, q, { ...base, ...o }, speed)) }));
    const line = P('p-line', scrub(b, .55, 120, .6), { mode: 2, src: ['ravi', 'pencil'], width: 150, c: ['#22222A'], alpha: .92, fade }, 9000, [sun, ...beams, letters[1], letters[2]], 0, 3);
    const block = P('p-block', scrub(b, -.7, 96, .55), { width: 96, lod: 5, body: 1.1, dry: .22, rag: .22, fade, c: ['#8A5236'] }, 5200, line, 0, 5);
    const form = P('p-form', scrub(b, .35, 50, .56), { width: 50, lod: 2.4, body: .8, dry: .22, rag: .18, fade: [fade[0] - b.h * .03, fade[1] - b.h * .06], c: ['#B0714A'] }, 4700, block, 0, 6);
    P('p-fine', scrub({ ...b, h: b.h * .9 }, -.5, 34, .54), { width: 34, lod: 0, body: .24, dry: 0, rag: .1, fade: [fade[0] - b.h * .05, fade[1] - b.h * .09], c: ['#C98A5E'] }, 4800, form, 0, 9);
    washes(pg, $$('.wash', el), C.blue, { order: 1, needs: [sun] });
  }

  function work() {
    const el = $('#work'), pg = pages.work = new Paint.Painting(el, C.canvas), wet = flood(pg, [C.blue, '#2A44EE', '#1424A8']), hs = $$('.paint', el);
    const isBook = el.classList.contains('work-book-mode');
    headings(pg, hs.map(h => ({ el: h, colors: [C.white, '#FFFFFF', '#FFE489'], needs: wet(at(pg, h).y + at(pg, h).h), rule: '#A9B6FF' })));
    if (!isBook) {
      $$('.piece', el).forEach(p => { const b = at(pg, p), fine = picture(pg, p.dataset.id, $('.shot', p), p, wet(b.y + b.h * .7)); washes(pg, [$('.cap', p)], C.blue, { tag: p.dataset.id, needs: fine.slice(0, 1) }); });
    }
    washes(pg, $$('.work-top .wash', el), C.yellow, { tag: 'top', needs: wet(at(pg, $('.work-top', el)).y + 200) });
    $$('.apps .wash', el).forEach((a, i) => { const b = at(pg, a); washes(pg, [a], C.yellow, { tag: 'app' + i, needs: wet(b.y + b.h) }); });
  }

  function story() {
    const el = $('#story'), pg = pages.story = new Paint.Painting(el, C.canvas), hs = $$('.paint', el);
    headings(pg, hs.map(h => ({ el: h, colors: [C.red, C.redLight, C.redDeep] })));
    const rows = $$('.year', el).map(y => at(pg, y)), H = rows[0].h, w = pg.w, gap = rows.length > 1 ? rows[1].y - rows[0].y : 240, pts = [], R = gap / 2, far = Math.max(R * .55, w * .04);
    rows.forEach((r, i) => {
      const y = r.y + H / 2, dir = i % 2 ? -1 : 1, a = dir > 0 ? far + R * .4 : w - far - R * .4, b = w - a, n = Math.max(6, Math.min(24, Math.round(Math.abs(b - a) / 26))), gapX = Math.abs(b - a) / n;
      if (!i) for (let x = -H; x < a - gapX * .5; x += gapX) pts.push([x, y]);
      for (let k = 0; k <= n; k++) { const q = k / n; pts.push([a + (b - a) * q, y + Math.sin(q * 10 + i) * H * .035 * Math.sin(q * Math.PI)]); }
      if (i < rows.length - 1) for (let k = 1; k < 16; k++) { const t = k / 16 * Math.PI; pts.push([b + dir * Math.sin(t) * R * .62, y + R * (1 - Math.cos(t))]); }
      else for (let x = gapX; x < far + R + H + gapX; x += gapX) pts.push([b + dir * x, y]);
    });
    let line;
    const make = () => (line = line || new Paint.Stroke(pg, pts, { mode: 3, width: H * 1.02, body: 1.25, dry: 0, rag: .1, pal: [C.blue, C.green, C.red, C.rose, C.violet, C.blue], c: [C.blue] }));
    const L = make().len, per = rows.map((r, i) => (i === rows.length - 1 ? 1 : ((r.y - rows[0].y) / gap * (w - 2 * far + R * 1.6) + w - far * .5) / L));
    let prev = [];
    const cols = [C.blue, C.green, C.red, C.rose, C.violet];
    rows.forEach((r, i) => {
      const t = job(pg, `story-band${i}`, i ? rows[i - 1].y : r.y, r.y + H, { order: 0, needs: prev, x: i % 2 ? pg.w : 0, steps: [S.part(pg, make, Math.min(1, per[i]), 2300, cols[i], H * 1.02)] });
      prev = [t];
      const li = $$('li', el)[i];
      washes(pg, $$('.wash', li), i ? cols[i] : C.blue, { tag: 'y' + i, order: 1, needs: [t] });
    });
  }

  function skills() {
    const el = $('#skills');
    if (!el) return;
    const pg = pages.skills = new Paint.Painting(el, C.canvas);
    const hs = $$('.paint', el);
    const hTasks = headings(pg, hs.map(h => ({ el: h, colors: [C.blue, C.blueLight, C.blueDeep] })));

    // Expressive studio palette splashes in the margins around the Skills section
    const w = pg.w;
    const h = pg.h;
    const splashes = [
      { pts: [[w * 0.62, 58], [w * 0.78, 42], [w * 0.94, 72]], width: 54, c: [C.yellow, C.yellowLight, C.orange] },
      { pts: [[w * 0.68, 128], [w * 0.84, 114], [w * 0.97, 142]], width: 34, c: [C.rose, C.redLight, C.red] },
      { pts: [[-20, h * 0.44], [w * 0.06, h * 0.48], [w * 0.14, h * 0.45]], width: 42, c: [C.green, '#16A87B', C.blueLight] },
      { pts: [[w * 0.86, h * 0.78], [w * 0.94, h * 0.74], [w + 24, h * 0.79]], width: 48, c: [C.violet, C.blueLight, C.rose] },
    ];
    const splashJobs = splashes.map((sp, i) => {
      const ys = sp.pts.map(p => p[1]);
      return job(pg, `skills-splash${i}`, Math.min(...ys) - 40, Math.max(...ys) + 40, {
        order: 0,
        needs: i === 0 ? hTasks.slice(0, 1) : [],
        x: pg.x + sp.pts[0][0],
        steps: [S.stroke(pg, sp.pts, { width: sp.width, c: sp.c, body: 1.1, dry: 0.14, rag: 0.16, smooth: true }, 2400)],
      });
    });

    washes(pg, $$('.wash', el), C.blue, { order: 2, needs: [...hTasks.slice(0, 2), ...splashJobs.slice(0, 1)] });
  }

  function hello() {
    const el = $('#hello'), pg = pages.hello = new Paint.Painting(el, '#0B1340'), plan = sunsetPlan(pg.w, pg.h);
    const keep = [...$$('.paint', el), ...$$('.wash', el)].map(e => at(pg, e)), size = n => Math.ceil(n / (window.innerWidth < 760 ? 14 : 11));
    const lay = (name, list, n, speed, needs) => split(list, n).map((p, i) => {
      const ys = p.map(q => q.pts[0][1]);
      return job(pg, `sunset-${name}${i}`, Math.min(...ys), Math.max(...ys) + 20, { needs, order: 0, x: pg.x + p[0].pts[0][0], swarm: true, steps: p.map(q => S.stroke(pg, q.pts, q.o, speed)) });
    });
    plan.top = plan.top.filter(q => !q.pts.some(([x, y]) => keep.some(b => x > b.x - 26 && x < b.x + b.w + 26 && y > b.y - 14 && y < b.y + b.h + 14)));
    const under = lay('under', plan.base[0], size(plan.base[0].length * 6), 4200, []);
    const base = lay('base', plan.base[1], size(plan.base[1].length * 6), 4200, under);
    const mid = lay('mid', plan.mid, size(plan.mid.length), 2700, base);
    lay('top', plan.top, size(plan.top.length), 1100, mid);
    const under2 = e => { const b = at(pg, e); return mid.filter(t => t.top - pg.y < b.y + b.h + 20 && t.bottom - pg.y > b.y - 20); };
    headings(pg, $$('.paint', el).map(h => ({ el: h, colors: [C.white, '#FFFFFF', '#FFE489'], needs: under2(h), order: 1, rule: '#FFFFFF' })));
    $$('.wash', el).forEach((w, i) => washes(pg, [w], C.yellow, { needs: under2(w), order: 1, tag: 'h' + i }));
  }

  /* ---- build, and rebuild when the window changes ---------------------- */
  let width = 0, swarmed = false;
  function count() {
    const [a, b] = Crew.progress();
    const doneEl = $('#done'), totalEl = $('#total');
    if (doneEl) doneEl.textContent = a;
    if (totalEl) totalEl.textContent = b;
  }
  Crew.changed = count;

  function bindPieceVideos() {
    // Cards open directly into the interactive 3D Book gallery on click
  }

  function build() {
    width = root.clientWidth; Paint.clear(); Crew.reset(); Paint.resize(); Brushes.resize();
    hero(); work(); story(); skills(); hello(); bindPieceVideos();
    Crew.hire('wide', 1); Crew.hire('pencil', 3); Crew.hire('brush', SITE.brushes - 1); swarmed = false;
    Crew.tasks.filter(t => t.redo).forEach(t => Crew.instant(t));
    count();
  }

  on(window, 'resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => { if (root.clientWidth !== width || window.innerWidth > 820) build(); }, 220);
  });
  on($('#paint'), 'webglcontextlost', e => e.preventDefault());
  on($('#paint'), 'webglcontextrestored', () => { Paint.setup(); build(); });

  function again() {
    finished.clear();
    $$('.washed').forEach(e => { e.classList.remove('washed'); e.classList.add('wash'); e.style.removeProperty('--w'); });
    $$('.wash').forEach(e => e.style.removeProperty('--w'));
    root.classList.add('touring'); window.scrollTo(0, 0); build();
    requestAnimationFrame(() => root.classList.remove('touring'));
  }

  /* ---- controls --------------------------------------------------------- */
  const SPEEDS = [1, 2, .5]; let tour = qs.has('tour');
  const pause = () => { Crew.state.paused = !Crew.state.paused; };
  const speed = () => { Crew.state.speed = SPEEDS[(SPEEDS.indexOf(Crew.state.speed) + 1) % 3]; };
  const sound = () => { Sound.toggle(); };

  on(window, 'keydown', e => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input')) return;
    const k = e.key.toLowerCase();
    if (k === ' ' && e.target === document.body) { e.preventDefault(); pause(); }
    else if (k === 's') speed();
    else if (k === 'm') sound();
    else if (k === 'r') again();
    else if (k === 'h') document.body.classList.toggle('clean');
    else if (k === 't') tour = !tour;
    else if (k === 'f') document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen();
  });
  for (const n of ['wheel', 'touchstart', 'pointerdown']) on(window, n, () => { tour = false; }, { passive: true });
  on(window, 'pointermove', e => { Paint.lamp.tx = e.clientX / window.innerWidth; Paint.lamp.ty = e.clientY / window.innerHeight * .8 - .1; }, { passive: true });

  /* the hands-free tour waits for the paint, then moves on */
  let ty = 0, tv = 0;
  function drive(dt) {
    if (!tour) { ty = window.scrollY; tv = 0; root.classList.remove('touring'); return; }
    root.classList.add('touring');
    const max = root.scrollHeight - window.innerHeight;
    if (Math.abs(ty - window.scrollY) > 4) ty = window.scrollY;
    const want = Crew.waiting() ? 0 : window.innerHeight * .62;
    tv += (want - tv) * (1 - Math.exp(-dt * 3));
    ty = Math.min(max, ty + tv * dt);
    window.scrollTo(0, ty);
    if (ty >= max - 1 && !Crew.waiting()) tour = false;
  }

  const bar = $('.bar'), secs = $$('main section'), links = $$('.bar nav a');
  let lastY = 0;
  function header() {
    const y = window.scrollY;
    let cur = secs[0];
    for (const s of secs) if (s.offsetTop <= y + 60) cur = s;
    bar.classList.toggle('light', cur.dataset.ink === 'light');
    bar.classList.toggle('moved', y > 60);
    if (Math.abs(y - lastY) > 6) { bar.classList.toggle('away', y > lastY && y > window.innerHeight * .4); lastY = y; }
    links.forEach(a => (a.hash === '#' + cur.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }

  build();
  let last = performance.now();
  function frame(t) {
    if (disposed) return;
    const dt = Math.min(.05, Math.max(.001, (t - last) / 1000));
    last = t;
    drive(dt);
    Crew.update(dt);
    if (!swarmed && !Crew.state.still && Crew.tasks.some(j => j.swarm && !j.done && j.top < window.scrollY + window.innerHeight * .9)) {
      swarmed = true;
      Crew.hire('brush', window.innerWidth < 760 ? 12 : SITE.swarm, { temp: true });
    }
    Paint.render();
    const list = Crew.agents.filter(a => a.seen).map(a => ({ ...a, y: a.y - window.scrollY }));
    list.sort((a, b) => a.y - b.y);
    Brushes.draw(list);
    Sound.update(Crew.state.activity, t / 1000);
    header();
    rafId = requestAnimationFrame(frame);
  }
  rafId = requestAnimationFrame(frame);
  window.Studio = { build, again, finished };

  return () => {
    disposed = true;
    cancelAnimationFrame(rafId);
    clearTimeout(timer);
    cleanups.forEach(fn => fn());
    Crew.changed = null;
    Paint.clear();
    Crew.reset();
    root.classList.remove('painting', 'flat', 'touring');
    document.body.classList.remove('clean');
  };
}
