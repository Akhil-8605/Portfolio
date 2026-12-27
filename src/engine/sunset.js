/* =====================================================================
   The Starry Night — Vincent van Gogh inspired procedural brush plan.
   Swirling cobalt night currents, glowing crescent moon, radiant stars,
   rolling Alpilles hills, village lights, and foreground cypress flame.
   ===================================================================== */
export function sunsetPlan(W, H) {
  let seed = 17;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const sm = (a, b, x) => {
    x = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };

  const SKY = [
    [0, '#070F38'],
    [0.24, '#0E1F63'],
    [0.52, '#1A3C96'],
    [0.78, '#2C65B8'],
    [1, '#5897D6'],
  ].map(([t, c]) => [t, hex(c)]);

  const hz = H * 0.68;
  const moon = { x: W * (W < 760 ? 0.78 : 0.82), y: H * 0.21, r: Math.min(W * 0.11, H * 0.105) };
  const swirls = [
    { x: W * 0.36, y: H * 0.35, r: Math.min(W, H) * 0.25, dir: 1 },
    { x: W * 0.58, y: H * 0.29, r: Math.min(W, H) * 0.18, dir: -1 },
  ];
  const stars = [
    { x: W * 0.26, y: H * 0.51, r: Math.min(W, H) * 0.055 }, // Bright Venus star
    { x: W * 0.18, y: H * 0.22, r: Math.min(W, H) * 0.032 },
    { x: W * 0.44, y: H * 0.16, r: Math.min(W, H) * 0.034 },
    { x: W * 0.68, y: H * 0.13, r: Math.min(W, H) * 0.03 },
    { x: W * 0.63, y: H * 0.47, r: Math.min(W, H) * 0.036 },
    { x: W * 0.89, y: H * 0.44, r: Math.min(W, H) * 0.03 },
    { x: W * 0.09, y: H * 0.38, r: Math.min(W, H) * 0.028 },
  ];

  const hills = [
    { y: x => hz - H * 0.045 * Math.sin((x / W) * 5.2 + 0.5) + H * 0.015, c: ['#19337D', '#274E9E'] },
    { y: x => hz + H * 0.075 + H * 0.04 * Math.sin((x / W) * 6.4 + 2.2), c: ['#0E1C52', '#172E70'] },
    { y: x => hz + H * 0.165 + H * 0.028 * Math.sin((x / W) * 4.1 + 4.7), c: ['#070E2E', '#0D1745'] },
  ];

  const layer = (x, y) => {
    let k = -1;
    hills.forEach((h, i) => {
      if (y > h.y(x)) k = i;
    });
    return k;
  };

  const color = (x, y) => {
    const k = layer(x, y);
    if (k >= 0) {
      const h = hills[k];
      const d = (y - h.y(x)) / H;
      let c = mix(hex(h.c[1]), hex(h.c[0]), sm(0, 0.06, d));
      if (k === 2) c = mix(c, hex('#050922'), sm(0.03, 0.16, d));
      return c;
    }

    const dm = Math.hypot(x - moon.x, y - moon.y);
    if (dm < moon.r * 1.4) {
      return mix(hex('#FFE373'), hex('#2958AD'), sm(moon.r * 0.5, moon.r * 1.4, dm));
    }

    const t = Math.max(0, Math.min(1, y / hz + 0.03 * Math.sin(x / 85)));
    let c = SKY[SKY.length - 1][1];
    for (let i = 0; i < SKY.length - 1; i++) {
      if (t >= SKY[i][0] && t < SKY[i + 1][0]) {
        c = mix(SKY[i][1], SKY[i + 1][1], (t - SKY[i][0]) / (SKY[i + 1][0] - SKY[i][0]));
      }
    }

    // Highlighted cobalt/cyan ribbons inside the sky swirls
    for (const sw of swirls) {
      const ds = Math.hypot(x - sw.x, y - sw.y);
      if (ds < sw.r) {
        const ribbon = 0.5 + 0.5 * Math.sin(ds * 0.075 + Math.atan2(y - sw.y, x - sw.x) * 2);
        c = mix(c, hex('#6EB4EB'), 0.45 * ribbon * (1 - ds / sw.r));
      }
    }
    return c;
  };

  const angle = (x, y) => {
    const k = layer(x, y);
    if (k >= 0) {
      const f = hills[k].y;
      return Math.atan2(f(x + 6) - f(x - 6), 12);
    }

    // Swirling Van Gogh sky flow field
    let vx = Math.cos(0.28 * Math.sin((x / W) * 6 + (y / H) * 8));
    let vy = Math.sin(0.28 * Math.sin((x / W) * 6 + (y / H) * 8));

    for (const sw of swirls) {
      const dx = x - sw.x;
      const dy = y - sw.y;
      const d = Math.hypot(dx, dy);
      const w = Math.exp(-(d * d) / (2 * sw.r * sw.r * 0.65));
      const tang = Math.atan2(dy, dx) + sw.dir * Math.PI * 0.5;
      vx += Math.cos(tang) * w * 2.4;
      vy += Math.sin(tang) * w * 2.4;
    }

    const mdx = x - moon.x;
    const mdy = y - moon.y;
    const md = Math.hypot(mdx, mdy);
    const mw = Math.exp(-Math.max(0, md - moon.r * 0.5) / (moon.r * 1.4));
    const mtang = Math.atan2(mdy, mdx) + Math.PI * 0.5;
    vx += Math.cos(mtang) * mw * 1.8;
    vy += Math.sin(mtang) * mw * 1.8;

    return Math.atan2(vy, vx);
  };

  const shade = (c, a) => c.map((v, i) => Math.max(0, Math.min(1, v * (1 + a) + (i === 0 ? 0.02 : 0) * a)));

  const one = (x, y, len, w, o = {}) => {
    const k = layer(x, y);
    const pts = [[x, y]];
    let px = x;
    let py = y;
    let was = null;
    for (let i = 0; i < 4; i++) {
      const a = o.level ? 0.14 * Math.sin((px / W) * 6 + (py / H) * 7) : angle(px, py);
      const f = was !== null && Math.cos(a - was) < 0 ? a + Math.PI : a;
      was = f;
      px += (Math.cos(f) * len) / 4;
      py += (Math.sin(f) * len) / 4;
      if (w < 60 && layer(px, py) !== k) break;
      pts.push([px, py]);
    }
    if (pts.length < 3) pts.push([px + 2, py + 0.5], [px + 5, py + 1]);
    const c = o.c || color(x + (px - x) / 2, y + (py - y) / 2);
    const j = (rnd() - 0.5) * 0.16;
    return {
      pts,
      o: {
        width: w,
        c: [shade(c, j), shade(c, j + 0.14), shade(c, j - 0.16)],
        body: o.body ?? 0.95,
        dry: o.dry ?? 0.28,
        rag: 0.24,
      },
    };
  };

  const scatter = (gx, gy, f) => {
    const out = [];
    for (let y = gy * 0.3; y < H + gy * 0.5; y += gy) {
      for (let x = -gx * 0.3; x < W + gx * 0.4; x += gx) {
        out.push(f(x + (rnd() - 0.5) * gx * 0.8, y + (rnd() - 0.5) * gy * 0.8));
      }
    }
    return out;
  };

  const k = Math.max(0.62, Math.min(1.25, Math.sqrt(W * H) / 1140));
  const base = [[], []];
  for (let r = 0, y = 80 * k; y < H + 60 * k; r++, y += 62 * k) {
    for (let x = -60 - rnd() * 260 * k; x < W; ) {
      const l = (330 + rnd() * 260) * k;
      base[r % 2].push(one(x, y + rnd() * 8, l + 80, 126 * k, { body: 0.55, dry: 0.02, level: true }));
      x += l;
    }
  }

  const mid = scatter(80 * k, 26 * k, (x, y) =>
    one(x - 48 * k, y, (108 + rnd() * 58) * k, (24 + rnd() * 14) * k)
  ).filter(q => q.pts.every(p => p[1] > 32 * k));

  const top = [];

  // Glowing Crescent Moon rings + golden crescent arc
  for (let r = moon.r * 0.25; r <= moon.r * 1.35; r += moon.r * 0.22) {
    const n = Math.max(6, Math.round(r / 9));
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.283 + r * 0.1;
      const col = r < moon.r * 0.72 ? '#FFF4B8' : r < moon.r * 1.05 ? '#FFD23F' : '#F4A236';
      top.push(
        one(moon.x + Math.cos(a) * r, moon.y + Math.sin(a) * r, r * 0.65 + 14, moon.r * 0.2, {
          c: hex(col),
          body: 1.45,
          dry: 0.14,
        })
      );
    }
  }

  // Radiant Van Gogh Stars
  for (const st of stars) {
    for (let q = 0; q < 3; q++) {
      const r = st.r * (0.28 + q * 0.34);
      const n = 5 + q * 3;
      const col = q === 0 ? '#FFFBE0' : q === 1 ? '#FFD95A' : '#8FD3F4';
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + q * 0.4;
        top.push(
          one(st.x + Math.cos(a) * r, st.y + Math.sin(a) * r, r * 0.75 + 10, (12 - q * 2.5) * k, {
            c: hex(col),
            body: 1.4,
            dry: 0.2,
          })
        );
      }
    }
  }

  // Foreground Iconic Cypress Tree (left side, upward flame-like dark olive/emerald strokes)
  const cyX = W * (W < 760 ? 0.14 : 0.13);
  const cyTop = H * 0.16;
  const cyBot = H * 0.98;
  for (let i = 0; i < 42; i++) {
    const t = i / 41;
    const y = cyBot - t * (cyBot - cyTop);
    const spread = (1 - t * 0.78) * (W < 760 ? 48 : 68) * k;
    const x = cyX + (rnd() - 0.5) * spread + Math.sin(t * 7) * 14 * k;
    const hLen = (58 + rnd() * 54) * k;
    const col = ['#09121A', '#13271D', '#1B3826', '#0E1C2E'][i % 4];
    top.push({
      pts: [
        [x, y],
        [x + Math.sin(t * 9) * 12 * k, y - hLen * 0.5],
        [x + Math.cos(t * 6) * 8 * k, y - hLen],
      ],
      o: { width: (18 + (1 - t) * 16) * k, c: [hex(col), hex('#183324'), hex('#070C14')], body: 1.5, dry: 0.16, rag: 0.28 },
    });
  }

  // Warm Village Window Lights nestled in the lower hills
  for (let i = 0; i < 24; i++) {
    const x = W * (0.28 + rnd() * 0.64);
    const y = hills[1].y(x) + H * (0.04 + rnd() * 0.1);
    const s = (10 + rnd() * 10) * k;
    top.push({
      pts: [[x, y], [x + s, y - s * 0.15]],
      o: { width: s * 0.9, c: [hex('#FFD166'), hex('#FF9F1C'), hex('#FFF3B0')], body: 1.6, dry: 0.08, rag: 0.2 },
    });
  }

  const near = a =>
    a.sort(
      (p, q) =>
        Math.round(p.pts[0][1] / (H / 7)) - Math.round(q.pts[0][1] / (H / 7)) ||
        p.pts[0][0] - q.pts[0][0]
    );
  return { base, mid: near(mid), top, sun: moon };
}
