import { PAINT, SITE, WORK } from '../data/content';

export const PAGE_W = 1280;
export const PAGE_H = 1240;
export const PAGE_M_W = 1040;
export const PAGE_M_H = 1640;

function seededRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/* Crisp archival gallery-white paper color + subtle tactile relief bump maps */
export function createPaperMaps() {
  const size = 640;
  const col = document.createElement('canvas');
  const bmp = document.createElement('canvas');
  col.width = bmp.width = size;
  col.height = bmp.height = size;
  const c = col.getContext('2d');
  const b = bmp.getContext('2d');
  const rng = seededRng(42);

  c.fillStyle = '#FFFFFF';
  c.fillRect(0, 0, size, size);

  b.fillStyle = '#808080';
  b.fillRect(0, 0, size, size);

  // Ultra-subtle white-on-white painterly paper waves (keeps page crisp pure white)
  for (let i = 0; i < 380; i++) {
    const x0 = rng() * size;
    const y0 = rng() * size;
    const len = 70 + rng() * 180;
    const curve = (rng() - 0.5) * 12;
    const lw = 2.5 + rng() * 8;
    const light = rng() > 0.45;

    c.strokeStyle = light
      ? 'rgba(255, 255, 255, 0.35)'
      : 'rgba(232, 236, 248, 0.28)';
    c.lineWidth = lw;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x0 - len * 0.5, y0);
    c.quadraticCurveTo(x0, y0 + curve, x0 + len * 0.5, y0 + (rng() - 0.5) * 5);
    c.stroke();

    const bv = light ? Math.round(138 + rng() * 26) : Math.round(108 + rng() * 22);
    b.strokeStyle = `rgba(${bv}, ${bv}, ${bv}, 0.16)`;
    b.lineWidth = lw * 0.85;
    b.lineCap = 'round';
    b.beginPath();
    b.moveTo(x0 - len * 0.5, y0);
    b.quadraticCurveTo(x0, y0 + curve, x0 + len * 0.5, y0 + (rng() - 0.5) * 5);
    b.stroke();
  }

  // Fine cotton fibers
  for (let i = 0; i < 2000; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 1.5 + rng() * 5;
    const ang = (rng() - 0.5) * 1.1;
    c.strokeStyle = rng() > 0.5 ? 'rgba(220, 226, 242, 0.22)' : 'rgba(255, 255, 255, 0.35)';
    c.lineWidth = 0.75;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    c.stroke();

    const bv = rng() > 0.5 ? 155 : 102;
    b.strokeStyle = `rgba(${bv}, ${bv}, ${bv}, 0.13)`;
    b.lineWidth = 0.8;
    b.beginPath();
    b.moveTo(x, y);
    b.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    b.stroke();
  }

  return { colorCanvas: col, bumpCanvas: bmp };
}

/* Cobalt-blue woven linen bookcloth + painterly impasto cover maps */
export function createCoverMaps() {
  const size = 512;
  const col = document.createElement('canvas');
  const bmp = document.createElement('canvas');
  col.width = bmp.width = size;
  col.height = bmp.height = size;
  const c = col.getContext('2d');
  const b = bmp.getContext('2d');
  const rng = seededRng(109);

  c.fillStyle = '#1525A4';
  c.fillRect(0, 0, size, size);
  b.fillStyle = '#808080';
  b.fillRect(0, 0, size, size);

  const blues = ['#0E197E', '#192BBF', '#2542EB', '#132194', '#2F4FF7'];
  for (let i = 0; i < 360; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = 36 + rng() * 130;
    const lw = 5 + rng() * 16;
    c.strokeStyle = blues[i % blues.length];
    c.globalAlpha = 0.16 + rng() * 0.22;
    c.lineWidth = lw;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x - len * 0.5, y);
    c.quadraticCurveTo(x, y + (rng() - 0.5) * 10, x + len * 0.5, y + (rng() - 0.5) * 8);
    c.stroke();

    const bv = Math.round(92 + rng() * 88);
    b.strokeStyle = `rgb(${bv}, ${bv}, ${bv})`;
    b.globalAlpha = 0.24;
    b.lineWidth = lw;
    b.beginPath();
    b.moveTo(x - len * 0.5, y);
    b.quadraticCurveTo(x, y + (rng() - 0.5) * 10, x + len * 0.5, y + (rng() - 0.5) * 8);
    b.stroke();
  }
  c.globalAlpha = 1;
  b.globalAlpha = 1;

  for (let y = 0; y < size; y += 3) {
    c.fillStyle = 'rgba(6, 10, 52, 0.11)';
    c.fillRect(0, y, size, 1);
    b.fillStyle = 'rgba(55, 55, 55, 0.25)';
    b.fillRect(0, y, size, 1);
  }
  for (let x = 0; x < size; x += 3) {
    c.fillStyle = 'rgba(255, 255, 255, 0.05)';
    c.fillRect(x, 0, 1, size);
    b.fillStyle = 'rgba(195, 195, 195, 0.14)';
    b.fillRect(x, 0, 1, size);
  }

  return { colorCanvas: col, bumpCanvas: bmp };
}

/* Crisp white layered page sheet edges */
export function createEdgeCanvas(horizontal = true) {
  const w = horizontal ? 512 : 160;
  const h = horizontal ? 160 : 512;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const rng = seededRng(77);

  ctx.fillStyle = '#F2F4FA';
  ctx.fillRect(0, 0, w, h);

  const count = 56;
  for (let i = 0; i < count; i++) {
    const t = i / count;
    const tone = Math.round(234 + rng() * 20);
    ctx.fillStyle = `rgb(${tone}, ${tone + 1}, ${Math.min(255, tone + 5)})`;
    if (horizontal) {
      const sh = h / count;
      ctx.fillRect(0, t * h, w, sh * 0.62);
      ctx.fillStyle = `rgba(110, 122, 165, ${0.14 + rng() * 0.14})`;
      ctx.fillRect(0, t * h + sh * 0.62, w, 1.1);
    } else {
      const sw = w / count;
      ctx.fillRect(t * w, 0, sw * 0.62, h);
      ctx.fillStyle = `rgba(110, 122, 165, ${0.14 + rng() * 0.14})`;
      ctx.fillRect(t * w + sw * 0.62, 0, 1.1, h);
    }
  }

  const shadow = horizontal
    ? ctx.createLinearGradient(0, 0, 0, h)
    : ctx.createLinearGradient(0, 0, w, 0);
  shadow.addColorStop(0, 'rgba(20, 28, 82, 0.18)');
  shadow.addColorStop(0.5, 'rgba(255, 255, 255, 0.04)');
  shadow.addColorStop(1, 'rgba(20, 28, 82, 0.14)');
  ctx.fillStyle = shadow;
  ctx.fillRect(0, 0, w, h);

  return cv;
}

/* Draws an authentic unfinished dry-brush stroke with split bristle tails */
function drawUnfinishedBrush(ctx, x0, y0, x1, y1, width, color, seed = 1, alpha = 1) {
  const rng = seededRng(seed);
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;
  const strands = Math.max(9, Math.round(width * 0.9));

  ctx.save();
  for (let i = 0; i < strands; i++) {
    const f = i / (strands - 1) - 0.5;
    const off = f * width * (0.86 + rng() * 0.28);
    const startTrim = (Math.abs(f) > 0.28 ? rng() * 0.14 : rng() * 0.04) * len;
    const endTrim = (Math.abs(f) > 0.22 ? rng() * 0.25 : rng() * 0.06) * len;
    const sx = x0 + ux * startTrim + nx * off;
    const sy = y0 + uy * startTrim + ny * off;
    const ex = x1 - ux * endTrim + nx * (off + (rng() - 0.5) * 3);
    const ey = y1 - uy * endTrim + ny * (off + (rng() - 0.5) * 3);

    ctx.strokeStyle = color;
    ctx.globalAlpha = alpha * (0.36 + rng() * 0.56);
    ctx.lineWidth = Math.max(1.2, (width / strands) * (1.35 + rng() * 0.9));
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(
      (sx + ex) * 0.5 + nx * (rng() - 0.5) * 3,
      (sy + ey) * 0.5 + ny * (rng() - 0.5) * 3,
      ex,
      ey
    );
    ctx.stroke();
  }
  ctx.restore();
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCoverImage(ctx, img, x, y, w, h) {
  const iw = img.videoWidth || img.naturalWidth || img.width;
  const ih = img.videoHeight || img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const scale = Math.max(w / iw, h / ih);
  const sw = w / scale;
  const sh = h / scale;
  const sx = (iw - sw) * 0.5;
  const sy = (ih - sh) * 0.5;
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawTagIcon(ctx, idx, cx, cy, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const kind = idx % 4;
  if (kind === 0) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - 7);
    ctx.lineTo(cx + 8, cy - 2);
    ctx.lineTo(cx, cy + 3);
    ctx.lineTo(cx - 8, cy - 2);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 7, cy + 3);
    ctx.lineTo(cx, cy + 7.5);
    ctx.lineTo(cx + 7, cy + 3);
    ctx.stroke();
  } else if (kind === 1) {
    ctx.beginPath();
    ctx.arc(cx, cy, 7.5, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, 3.5, 7.5, 0, 0, Math.PI * 2);
    ctx.moveTo(cx - 7.5, cy);
    ctx.lineTo(cx + 7.5, cy);
    ctx.stroke();
  } else if (kind === 2) {
    ctx.beginPath();
    ctx.moveTo(cx + 1.5, cy - 8);
    ctx.lineTo(cx - 5, cy + 1);
    ctx.lineTo(cx + 0.5, cy + 1);
    ctx.lineTo(cx - 1.5, cy + 8);
    ctx.lineTo(cx + 5, cy - 1);
    ctx.lineTo(cx - 0.5, cy - 1);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - 3, cy - 5);
    ctx.lineTo(cx - 7.5, cy);
    ctx.lineTo(cx - 3, cy + 5);
    ctx.moveTo(cx + 3, cy - 5);
    ctx.lineTo(cx + 7.5, cy);
    ctx.lineTo(cx + 3, cy + 5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGitHubIcon(ctx, cx, cy, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy + r * 0.14, r * 0.46, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.42, cy - r * 0.12);
  ctx.lineTo(cx - r * 0.52, cy - r * 0.48);
  ctx.lineTo(cx - r * 0.14, cy - r * 0.3);
  ctx.moveTo(cx + r * 0.42, cy - r * 0.12);
  ctx.lineTo(cx + r * 0.52, cy - r * 0.48);
  ctx.lineTo(cx + r * 0.14, cy - r * 0.3);
  ctx.fill();
  ctx.fillRect(cx - r * 0.24, cy + r * 0.48, r * 0.48, r * 0.48);
  ctx.restore();
}

function paintPageBase(ctx, paperCanvas, isRight, w = PAGE_W, h = PAGE_H) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, w, h);
  ctx.drawImage(paperCanvas, 0, 0, w, h);

  // Clean, crisp white page curvature shading with soft cool spine crease
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  if (!isRight) {
    grad.addColorStop(0, 'rgba(218, 224, 242, 0.26)');
    grad.addColorStop(0.05, 'rgba(255, 255, 255, 0)');
    grad.addColorStop(0.9, 'rgba(255, 255, 255, 0)');
    grad.addColorStop(0.96, 'rgba(28, 38, 102, 0.08)');
    grad.addColorStop(1, 'rgba(16, 24, 72, 0.22)');
  } else {
    grad.addColorStop(0, 'rgba(16, 24, 72, 0.22)');
    grad.addColorStop(0.04, 'rgba(28, 38, 102, 0.08)');
    grad.addColorStop(0.1, 'rgba(255, 255, 255, 0)');
    grad.addColorStop(0.95, 'rgba(255, 255, 255, 0)');
    grad.addColorStop(1, 'rgba(218, 224, 242, 0.26)');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle cobalt unfinished dry-brush accents at outer margins
  if (!isRight) {
    drawUnfinishedBrush(ctx, 18, 30, 150, 22, 9, 'rgba(28, 47, 208, 0.14)', 19, 0.6);
    drawUnfinishedBrush(ctx, 24, h - 32, 170, h - 24, 8, 'rgba(28, 47, 208, 0.10)', 29, 0.55);
  } else {
    drawUnfinishedBrush(ctx, w - 175, 26, w - 20, 34, 9, 'rgba(28, 47, 208, 0.14)', 41, 0.6);
    drawUnfinishedBrush(ctx, w - 180, h - 28, w - 26, h - 36, 8, 'rgba(28, 47, 208, 0.10)', 53, 0.55);
  }
}

/* Draws a single physical photo card with archival white mat, shadow, and clipped image */
function drawPhotoCard(ctx, img, x, y, w, h, inset, radius, angle, alpha, borderColor, shadowAlpha) {
  ctx.save();
  if (alpha < 1) ctx.globalAlpha = Math.max(0, alpha);
  const cx = x + w * 0.5;
  const cy = y + h * 0.5;
  ctx.translate(cx, cy);
  if (angle) ctx.rotate(angle);
  ctx.translate(-cx, -cy);

  ctx.save();
  ctx.shadowColor = `rgba(16, 26, 134, ${shadowAlpha})`;
  ctx.shadowBlur = 28;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 14;
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 2;
  drawRoundedRectPath(ctx, x, y, w, h, radius);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  drawRoundedRectPath(ctx, x + inset, y + inset, w - inset * 2, h - inset * 2, Math.max(10, radius - 7));
  ctx.clip();
  ctx.fillStyle = '#101A86';
  ctx.fillRect(x + inset, y + inset, w - inset * 2, h - inset * 2);
  if (img) {
    drawCoverImage(ctx, img, x + inset, y + inset, w - inset * 2, h - inset * 2);
  }
  ctx.restore();

  ctx.restore();
}

/* Draws stacked physical photo cards with lift-up swap animation */
function drawStackedPhotos(
  ctx,
  gallery,
  safeG,
  imagesMap,
  frameX,
  frameY,
  frameW,
  frameH,
  inset,
  radius,
  hoverKey,
  imgAnim
) {
  const count = gallery.length;
  const activeIdx = imgAnim && imgAnim.active ? imgAnim.to : safeG;

  // Background stacked cards behind the active photo
  if (count >= 3) {
    const back2Url = gallery[(activeIdx + 2) % count];
    drawPhotoCard(
      ctx,
      back2Url ? imagesMap[back2Url] : null,
      frameX - 10,
      frameY + 14,
      frameW * 0.96,
      frameH * 0.96,
      inset,
      radius,
      -0.028,
      0.88,
      'rgba(28, 47, 208, 0.14)',
      0.11
    );
  }
  if (count >= 2) {
    const back1Url = gallery[(activeIdx + 1) % count];
    drawPhotoCard(
      ctx,
      back1Url ? imagesMap[back1Url] : null,
      frameX + 12,
      frameY + 9,
      frameW * 0.98,
      frameH * 0.98,
      inset,
      radius,
      0.022,
      0.95,
      'rgba(28, 47, 208, 0.16)',
      0.14
    );
  }

  // Painterly corner accents framing the stack
  drawUnfinishedBrush(ctx, frameX - 14, frameY + 20, frameX + 94, frameY - 8, 12, 'rgba(28, 47, 208, 0.22)', 83, 0.8);
  drawUnfinishedBrush(ctx, frameX + frameW - 95, frameY + frameH + 10, frameX + frameW + 14, frameY + frameH - 18, 12, 'rgba(255, 194, 14, 0.34)', 91, 0.75);

  if (imgAnim && imgAnim.active) {
    const t = Math.min(1, Math.max(0, imgAnim.t || 0));
    const dir = imgAnim.dir || 1;
    const toUrl = gallery[((imgAnim.to % count) + count) % count];
    const fromUrl = gallery[((imgAnim.from % count) + count) % count];

    // Incoming card rises gently from stack into position
    const inScale = 0.97 + 0.03 * t;
    const inW = frameW * inScale;
    const inH = frameH * inScale;
    const inX = frameX + (frameW - inW) * 0.5;
    const inY = frameY + 14 * (1 - t);
    drawPhotoCard(
      ctx,
      toUrl ? imagesMap[toUrl] : null,
      inX,
      inY,
      inW,
      inH,
      inset,
      radius,
      0.02 * (1 - t),
      0.85 + 0.15 * t,
      'rgba(28, 47, 208, 0.16)',
      0.18
    );

    // Outgoing card lifts up and glides off the stack
    if (t < 0.82) {
      const p = t / 0.82;
      const liftY = -66 * Math.sin(p * Math.PI * 0.55);
      const slideX = dir * 56 * p;
      const rot = dir * 0.055 * p;
      const outAlpha = 1 - p * p;
      drawPhotoCard(
        ctx,
        fromUrl ? imagesMap[fromUrl] : null,
        frameX + slideX,
        frameY + liftY,
        frameW,
        frameH,
        inset,
        radius,
        rot,
        outAlpha,
        'rgba(28, 47, 208, 0.22)',
        0.24
      );
    }
  } else {
    const isHover = hoverKey === 'frame';
    const lift = isHover ? -5 : 0;
    const activeUrl = gallery[safeG];
    drawPhotoCard(
      ctx,
      activeUrl ? imagesMap[activeUrl] : null,
      frameX,
      frameY + lift,
      frameW,
      frameH,
      inset,
      radius,
      0,
      1,
      isHover ? 'rgba(28, 47, 208, 0.42)' : 'rgba(28, 47, 208, 0.14)',
      isHover ? 0.26 : 0.18
    );

    // Bottom-left Expand pill on active card
    ctx.save();
    const expText = '⤢ Full View';
    ctx.font = '700 17px "Instrument Sans", sans-serif';
    const ew = ctx.measureText(expText).width + 26;
    const ex = frameX + inset + 14;
    const ey = frameY + lift + frameH - inset - 44;
    drawRoundedRectPath(ctx, ex, ey, ew, 32, 16);
    ctx.fillStyle = isHover ? PAINT.blue : 'rgba(15, 20, 56, 0.72)';
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(expText, ex + ew * 0.5, ey + 16);
    ctx.restore();

    if (count > 1) {
      ctx.save();
      const pillText = `Screen ${safeG + 1} / ${count}`;
      ctx.font = '700 18px "Instrument Sans", sans-serif';
      const pw = ctx.measureText(pillText).width + 28;
      const px = frameX + frameW - inset - pw - 16;
      const py = frameY + lift + frameH - inset - 44;
      drawRoundedRectPath(ctx, px, py, pw, 32, 16);
      ctx.fillStyle = 'rgba(15, 20, 56, 0.76)';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pillText, px + pw * 0.5, py + 16);
      ctx.restore();
    }
  }
}

/* Draws the Left Page (Desktop) */
export function drawLeftPage(
  canvas,
  paperCanvas,
  project,
  index,
  total,
  imagesMap,
  galleryIdx = 0,
  hoverKey = null,
  imgAnim = null
) {
  if (canvas.width !== PAGE_W) canvas.width = PAGE_W;
  if (canvas.height !== PAGE_H) canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d');
  paintPageBase(ctx, paperCanvas, false);

  const hits = [];
  const padL = 74;
  const padR = 92;
  const innerW = PAGE_W - padL - padR;

  const backX = padL;
  const backY = 78;
  ctx.save();
  ctx.fillStyle = hoverKey === 'back' ? '#101A86' : PAINT.blue;
  ctx.strokeStyle = ctx.fillStyle;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(backX + 16, backY - 11);
  ctx.lineTo(backX + 4, backY);
  ctx.lineTo(backX + 16, backY + 11);
  ctx.moveTo(backX + 6, backY);
  ctx.lineTo(backX + 36, backY);
  ctx.stroke();

  ctx.font = '700 30px "Instrument Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('My Projects', backX + 48, backY + 1);
  drawUnfinishedBrush(
    ctx,
    backX,
    backY + 26,
    backX + 235,
    backY + 24,
    hoverKey === 'back' ? 7 : 5,
    PAINT.blue,
    13,
    hoverKey === 'back' ? 0.94 : 0.68
  );
  ctx.restore();
  hits.push({ key: 'back', x: backX - 10, y: backY - 30, w: 270, h: 66 });

  ctx.save();
  const cntText = `Project ${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  ctx.font = '700 20px "Instrument Sans", sans-serif';
  const cw = ctx.measureText(cntText).width + 34;
  const cx = PAGE_W - padR - cw;
  drawRoundedRectPath(ctx, cx, backY - 20, cw, 40, 20);
  ctx.fillStyle = 'rgba(28, 47, 208, 0.08)';
  ctx.fill();
  ctx.fillStyle = '#4B4D5C';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cntText, cx + cw * 0.5, backY);
  ctx.restore();

  // Main Project Showcase Frame (Stacked Physical Photo Cards)
  const frameX = padL + 10;
  const frameY = 144;
  const frameW = innerW - 20;
  const frameH = Math.round(frameW * 0.56);

  const gallery = project.images || [];
  const safeG = gallery.length ? ((galleryIdx % gallery.length) + gallery.length) % gallery.length : 0;
  const inset = 12;

  drawStackedPhotos(
    ctx,
    gallery,
    safeG,
    imagesMap,
    frameX,
    frameY,
    frameW,
    frameH,
    inset,
    24,
    hoverKey,
    imgAnim
  );
  hits.push({ key: 'frame', x: frameX + 36, y: frameY, w: frameW - 72, h: frameH });

  const drawArrowBtn = (key, ax, ay, isRightArrow) => {
    const r = 34;
    const active = hoverKey === key;
    ctx.save();
    ctx.shadowColor = 'rgba(16, 26, 134, 0.24)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 7;
    ctx.beginPath();
    ctx.arc(ax, ay, r, 0, Math.PI * 2);
    ctx.fillStyle = active ? PAINT.blue : '#FFFFFF';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = active ? '#FFFFFF' : PAINT.blue;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (isRightArrow) {
      ctx.moveTo(ax - 5, ay - 11);
      ctx.lineTo(ax + 7, ay);
      ctx.lineTo(ax - 5, ay + 11);
    } else {
      ctx.moveTo(ax + 5, ay - 11);
      ctx.lineTo(ax - 7, ay);
      ctx.lineTo(ax + 5, ay + 11);
    }
    ctx.stroke();
    ctx.restore();
    hits.push({ key, x: ax - r - 6, y: ay - r - 6, w: (r + 6) * 2, h: (r + 6) * 2 });
  };
  drawArrowBtn('img-prev', frameX - 4, frameY + frameH * 0.5, false);
  drawArrowBtn('img-next', frameX + frameW + 4, frameY + frameH * 0.5, true);

  // Thumbnail Strip
  const maxCols = 6;
  const startSlot = gallery.length <= maxCols ? 0 : Math.min(Math.max(0, safeG - 2), gallery.length - maxCols);
  const visibleThumbs = gallery.slice(startSlot, startSlot + maxCols);
  const thumbGap = 16;
  const thumbW = (frameW - thumbGap * (maxCols - 1)) / maxCols;
  const thumbH = Math.round(thumbW * 0.66);
  const thumbY = frameY + frameH + 42;

  visibleThumbs.forEach((url, k) => {
    const actualIdx = startSlot + k;
    const tx = frameX + k * (thumbW + thumbGap);
    const isAct = actualIdx === safeG;
    const isHov = hoverKey === `thumb-${actualIdx}`;
    const lift = isAct ? -8 : isHov ? -4 : 0;

    ctx.save();
    ctx.shadowColor = isAct ? 'rgba(28, 47, 208, 0.34)' : 'rgba(16, 20, 60, 0.14)';
    ctx.shadowBlur = isAct ? 18 : 10;
    ctx.shadowOffsetY = isAct ? 10 : 5;
    drawRoundedRectPath(ctx, tx, thumbY + lift, thumbW, thumbH, 12);
    ctx.fillStyle = isAct ? PAINT.blue : '#FFFFFF';
    ctx.fill();
    ctx.restore();

    const tInset = isAct ? 5 : 4;
    ctx.save();
    drawRoundedRectPath(ctx, tx + tInset, thumbY + lift + tInset, thumbW - tInset * 2, thumbH - tInset * 2, 8);
    ctx.clip();
    const tImg = imagesMap[url];
    if (tImg) {
      if (!isAct && !isHov) ctx.globalAlpha = 0.8;
      drawCoverImage(ctx, tImg, tx + tInset, thumbY + lift + tInset, thumbW - tInset * 2, thumbH - tInset * 2);
    }
    ctx.restore();
    hits.push({ key: `thumb-${actualIdx}`, x: tx - 4, y: thumbY - 12, w: thumbW + 8, h: thumbH + 20 });
  });

  // Bottom Project Switcher Row
  const navY = PAGE_H - 100;
  const navBtnW = 226;
  const navBtnH = 54;

  const drawProjNav = (key, label, bx, isHov) => {
    ctx.save();
    ctx.shadowColor = 'rgba(16, 20, 60, 0.1)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    drawRoundedRectPath(ctx, bx, navY - navBtnH * 0.5, navBtnW, navBtnH, 27);
    ctx.fillStyle = isHov ? PAINT.blue : '#FFFFFF';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = isHov ? PAINT.blue : 'rgba(28, 47, 208, 0.28)';
    ctx.lineWidth = 2.5;
    drawRoundedRectPath(ctx, bx, navY - navBtnH * 0.5, navBtnW, navBtnH, 27);
    ctx.stroke();

    ctx.fillStyle = isHov ? '#FFFFFF' : PAINT.blue;
    ctx.font = '700 21px "Instrument Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + navBtnW * 0.5, navY + 1);
    ctx.restore();
    hits.push({ key, x: bx - 4, y: navY - navBtnH * 0.5 - 4, w: navBtnW + 8, h: navBtnH + 8 });
  };

  drawProjNav('proj-prev', '← Prev Project', frameX, hoverKey === 'proj-prev');
  drawProjNav('proj-next', 'Next Project →', frameX + frameW - navBtnW, hoverKey === 'proj-next');

  const dotGap = 22;
  const startDotX = frameX + frameW * 0.5 - ((total - 1) * dotGap) * 0.5;
  for (let i = 0; i < total; i++) {
    const dx = startDotX + i * dotGap;
    if (i === index) {
      drawRoundedRectPath(ctx, dx - 10, navY - 6, 20, 12, 6);
      ctx.fillStyle = PAINT.blue;
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.arc(dx, navY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(21, 22, 31, 0.18)';
      ctx.fill();
    }
  }

  return hits;
}

/* Draws the Right Page (Desktop) — Clean White Editorial Design without Key Features */
export function drawRightPage(canvas, paperCanvas, project, hoverKey) {
  if (canvas.width !== PAGE_W) canvas.width = PAGE_W;
  if (canvas.height !== PAGE_H) canvas.height = PAGE_H;
  const ctx = canvas.getContext('2d');
  paintPageBase(ctx, paperCanvas, true);

  const hits = [];
  const padL = 94;
  const padR = 76;
  const innerW = PAGE_W - padL - padR;

  // Hand-painted Cobalt Category Badge
  const badgeY = 82;
  const badgeText = project.badge || 'Featured Project';
  ctx.save();
  ctx.font = '700 23px "Instrument Sans", sans-serif';
  const badgeTextW = ctx.measureText(badgeText).width;
  const badgeW = badgeTextW + 96;
  drawUnfinishedBrush(ctx, padL - 10, badgeY, padL + badgeW + 18, badgeY, 50, PAINT.blue, 21, 0.96);
  drawUnfinishedBrush(ctx, padL - 4, badgeY + 4, padL + badgeW + 6, badgeY + 2, 40, '#2B46F2', 23, 0.65);

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 10.5 : 4.8;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const sx = padL + 26 + Math.cos(a) * r;
    const sy = badgeY + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();

  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, padL + 48, badgeY + 2);
  ctx.restore();

  // Painted cobalt accent strokes
  drawUnfinishedBrush(ctx, PAGE_W - 148, 82, PAGE_W - 122, 58, 10, PAINT.blue, 31, 0.92);
  drawUnfinishedBrush(ctx, PAGE_W - 134, 102, PAGE_W - 92, 88, 11, PAINT.blue, 32, 0.92);
  drawUnfinishedBrush(ctx, PAGE_W - 124, 124, PAGE_W - 92, 122, 9, PAINT.blue, 33, 0.88);

  // Project Title in Dela Gothic One
  let curY = 166;
  ctx.save();
  ctx.font = '400 72px "Dela Gothic One", "Arial Black", sans-serif';
  ctx.textBaseline = 'top';
  const words = project.title.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > innerW && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  lines.forEach(ln => {
    ctx.fillStyle = 'rgba(16, 26, 134, 0.12)';
    ctx.fillText(ln, padL + 2, curY + 4);
    ctx.fillStyle = PAINT.blue;
    ctx.fillText(ln, padL, curY);
    curY += 86;
  });
  ctx.restore();

  // Tech Stack Tags
  curY += 18;
  let tagX = padL;
  let tagY = curY;
  const allTags = [...(project.tags || [])];
  ctx.save();
  ctx.font = '600 22px "Instrument Sans", sans-serif';
  ctx.textBaseline = 'middle';
  allTags.forEach((tag, idx) => {
    const tw = ctx.measureText(tag).width + 68;
    if (tagX + tw > PAGE_W - padR) {
      tagX = padL;
      tagY += 60;
    }
    ctx.save();
    ctx.shadowColor = 'rgba(16, 20, 60, 0.07)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;
    drawRoundedRectPath(ctx, tagX, tagY, tw, 48, 24);
    ctx.fillStyle = '#F7F9FF';
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(28, 47, 208, 0.16)';
    ctx.lineWidth = 2;
    drawRoundedRectPath(ctx, tagX, tagY, tw, 48, 24);
    ctx.stroke();

    drawTagIcon(ctx, idx, tagX + 26, tagY + 24, PAINT.blue);

    ctx.fillStyle = '#15161F';
    ctx.fillText(tag, tagX + 44, tagY + 25);
    tagX += tw + 14;
  });
  ctx.restore();

  // Hand-painted Brush Divider
  curY = tagY + 86;
  drawUnfinishedBrush(ctx, padL - 6, curY, PAGE_W - padR + 8, curY - 2, 6, PAINT.blue, 55, 0.85);

  // Full Editorial Description (spacious, crisp Instrument Sans)
  curY += 44;
  ctx.save();
  ctx.font = '500 30px "Instrument Sans", sans-serif';
  ctx.fillStyle = '#242736';
  ctx.textBaseline = 'top';
  const descText = project.fullDescription || project.text;
  const descWords = descText.split(' ');
  const descLines = [];
  let dLine = '';
  for (const w of descWords) {
    const test = dLine ? `${dLine} ${w}` : w;
    if (ctx.measureText(test).width > innerW && dLine) {
      descLines.push(dLine);
      dLine = w;
    } else {
      dLine = test;
    }
  }
  if (dLine) descLines.push(dLine);
  descLines.slice(0, 9).forEach(ln => {
    ctx.fillText(ln, padL, curY);
    curY += 48;
  });
  ctx.restore();

  // Bottom CTA Buttons
  const btnY = PAGE_H - 166;
  const btnH = 76;
  const btn1W = 334;
  const btn2W = 304;

  const b1Hover = hoverKey === 'view';
  drawUnfinishedBrush(
    ctx,
    padL - 8,
    btnY + btnH * 0.5 + 4,
    padL + btn1W + 10,
    btnY + btnH * 0.5 + 2,
    78,
    b1Hover ? '#101A86' : PAINT.blue,
    71,
    0.96
  );
  ctx.save();
  ctx.shadowColor = 'rgba(28, 47, 208, 0.32)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  drawRoundedRectPath(ctx, padL, btnY, btn1W, btnH, 38);
  ctx.fillStyle = b1Hover ? '#101A86' : PAINT.blue;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const ic1x = padL + 54;
  const ic1y = btnY + btnH * 0.5;
  ctx.strokeRect(ic1x - 10, ic1y - 8, 18, 18);
  ctx.beginPath();
  ctx.moveTo(ic1x - 1, ic1y + 1);
  ctx.lineTo(ic1x + 11, ic1y - 11);
  ctx.moveTo(ic1x + 3, ic1y - 11);
  ctx.lineTo(ic1x + 11, ic1y - 11);
  ctx.lineTo(ic1x + 11, ic1y - 3);
  ctx.stroke();

  ctx.font = '700 26px "Instrument Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('View Project', padL + 86, btnY + btnH * 0.5 + 1);
  ctx.restore();
  hits.push({ key: 'view', x: padL, y: btnY, w: btn1W, h: btnH, url: project.url });

  const b2X = padL + btn1W + 26;
  const b2Hover = hoverKey === 'code';
  ctx.save();
  ctx.shadowColor = 'rgba(16, 20, 60, 0.09)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  drawRoundedRectPath(ctx, b2X, btnY, btn2W, btnH, 38);
  ctx.fillStyle = b2Hover ? '#EEF1FF' : '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = b2Hover ? PAINT.blue : 'rgba(28, 47, 208, 0.35)';
  ctx.lineWidth = 3;
  drawRoundedRectPath(ctx, b2X, btnY, btn2W, btnH, 38);
  ctx.stroke();
  drawGitHubIcon(ctx, b2X + 56, btnY + btnH * 0.5, 14, '#15161F');
  ctx.fillStyle = b2Hover ? PAINT.blue : '#15161F';
  ctx.font = '700 26px "Instrument Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('View Code', b2X + 86, btnY + btnH * 0.5 + 1);
  ctx.restore();
  hits.push({ key: 'code', x: b2X, y: btnY, w: btn2W, h: btnH, url: project.codeUrl || SITE.github });

  return hits;
}

/* Unified Mobile Right-Half Book Page — Clean Alignment, Zero Overlaps, No Key Features */
export function drawMobileRightPage(
  canvas,
  paperCanvas,
  project,
  index,
  total,
  imagesMap,
  galleryIdx = 0,
  hoverKey = null,
  imgAnim = null
) {
  if (canvas.width !== PAGE_M_W) canvas.width = PAGE_M_W;
  if (canvas.height !== PAGE_M_H) canvas.height = PAGE_M_H;
  const ctx = canvas.getContext('2d');
  paintPageBase(ctx, paperCanvas, true, PAGE_M_W, PAGE_M_H);

  const hits = [];
  const padL = 74;
  const padR = 54;
  const innerW = PAGE_M_W - padL - padR;

  // Row 1: Back link & Counter
  const topY = 64;
  ctx.save();
  ctx.fillStyle = hoverKey === 'back' ? '#101A86' : PAINT.blue;
  ctx.strokeStyle = ctx.fillStyle;
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(padL + 14, topY - 10);
  ctx.lineTo(padL + 2, topY);
  ctx.lineTo(padL + 14, topY + 10);
  ctx.moveTo(padL + 4, topY);
  ctx.lineTo(padL + 34, topY);
  ctx.stroke();

  ctx.font = '700 30px "Instrument Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('My Projects', padL + 44, topY + 1);
  drawUnfinishedBrush(ctx, padL, topY + 24, padL + 220, topY + 22, 6, PAINT.blue, 13, 0.72);
  ctx.restore();
  hits.push({ key: 'back', x: padL - 10, y: topY - 30, w: 250, h: 66 });

  ctx.save();
  const cntText = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
  ctx.font = '700 22px "Instrument Sans", sans-serif';
  const cw = ctx.measureText(cntText).width + 32;
  const cx = PAGE_M_W - padR - cw;
  drawRoundedRectPath(ctx, cx, topY - 20, cw, 40, 20);
  ctx.fillStyle = 'rgba(28, 47, 208, 0.08)';
  ctx.fill();
  ctx.fillStyle = '#4B4D5C';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(cntText, cx + cw * 0.5, topY);
  ctx.restore();

  // Row 2: Top Project Image Showcase (Stacked Physical Photo Cards)
  const frameX = padL + 10;
  const frameY = 112;
  const frameW = innerW - 20;
  const frameH = Math.round(frameW * 0.54);

  const gallery = project.images || [];
  const safeG = gallery.length ? ((galleryIdx % gallery.length) + gallery.length) % gallery.length : 0;
  const inset = 10;

  drawStackedPhotos(
    ctx,
    gallery,
    safeG,
    imagesMap,
    frameX,
    frameY,
    frameW,
    frameH,
    inset,
    22,
    hoverKey,
    imgAnim
  );
  hits.push({ key: 'frame', x: frameX + 36, y: frameY, w: frameW - 72, h: frameH });

  const drawMobArrow = (key, ax, ay, isRightArrow) => {
    const r = 34;
    const active = hoverKey === key;
    ctx.save();
    ctx.shadowColor = 'rgba(16, 26, 134, 0.24)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.beginPath();
    ctx.arc(ax, ay, r, 0, Math.PI * 2);
    ctx.fillStyle = active ? PAINT.blue : '#FFFFFF';
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.strokeStyle = active ? '#FFFFFF' : PAINT.blue;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (isRightArrow) {
      ctx.moveTo(ax - 5, ay - 11);
      ctx.lineTo(ax + 7, ay);
      ctx.lineTo(ax - 5, ay + 11);
    } else {
      ctx.moveTo(ax + 5, ay - 11);
      ctx.lineTo(ax - 7, ay);
      ctx.lineTo(ax + 5, ay + 11);
    }
    ctx.stroke();
    ctx.restore();
    hits.push({ key, x: ax - r - 12, y: ay - r - 12, w: (r + 12) * 2, h: (r + 12) * 2 });
  };
  drawMobArrow('img-prev', frameX - 4, frameY + frameH * 0.5, false);
  drawMobArrow('img-next', frameX + frameW + 4, frameY + frameH * 0.5, true);

  // Row 3: Thumbnail Strip
  const maxCols = 6;
  const startSlot = gallery.length <= maxCols ? 0 : Math.min(Math.max(0, safeG - 2), gallery.length - maxCols);
  const visibleThumbs = gallery.slice(startSlot, startSlot + maxCols);
  const thumbGap = 12;
  const thumbW = (frameW - thumbGap * (maxCols - 1)) / maxCols;
  const thumbH = Math.round(thumbW * 0.62);
  const thumbY = frameY + frameH + 24;
  visibleThumbs.forEach((url, k) => {
    const actualIdx = startSlot + k;
    const tx = frameX + k * (thumbW + thumbGap);
    const isAct = actualIdx === safeG;
    const lift = isAct ? -5 : 0;
    ctx.save();
    ctx.shadowColor = isAct ? 'rgba(28, 47, 208, 0.34)' : 'rgba(16, 20, 60, 0.14)';
    ctx.shadowBlur = isAct ? 14 : 8;
    ctx.shadowOffsetY = isAct ? 8 : 4;
    drawRoundedRectPath(ctx, tx, thumbY + lift, thumbW, thumbH, 10);
    ctx.fillStyle = isAct ? PAINT.blue : '#FFFFFF';
    ctx.fill();
    ctx.restore();

    const tInset = isAct ? 4 : 3;
    ctx.save();
    drawRoundedRectPath(ctx, tx + tInset, thumbY + lift + tInset, thumbW - tInset * 2, thumbH - tInset * 2, 7);
    ctx.clip();
    const tImg = imagesMap[url];
    if (tImg) {
      if (!isAct) ctx.globalAlpha = 0.8;
      drawCoverImage(ctx, tImg, tx + tInset, thumbY + lift + tInset, thumbW - tInset * 2, thumbH - tInset * 2);
    }
    ctx.restore();
    hits.push({ key: `thumb-${actualIdx}`, x: tx - 4, y: thumbY - 10, w: thumbW + 8, h: thumbH + 18 });
  });

  // Row 4: Dedicated Prev/Next Project Switcher Row (zero overlap with badge!)
  let curY = thumbY + thumbH + 46;
  const pBtnW = 190;
  const pBtnH = 46;
  const drawMobProjBtn = (key, label, bx) => {
    const hov = hoverKey === key;
    ctx.save();
    ctx.shadowColor = 'rgba(16, 20, 60, 0.08)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    drawRoundedRectPath(ctx, bx, curY - pBtnH * 0.5, pBtnW, pBtnH, 23);
    ctx.fillStyle = hov ? PAINT.blue : '#FFFFFF';
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(28, 47, 208, 0.28)';
    ctx.lineWidth = 2;
    drawRoundedRectPath(ctx, bx, curY - pBtnH * 0.5, pBtnW, pBtnH, 23);
    ctx.stroke();

    ctx.fillStyle = hov ? '#FFFFFF' : PAINT.blue;
    ctx.font = '700 20px "Instrument Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, bx + pBtnW * 0.5, curY + 1);
    hits.push({ key, x: bx - 4, y: curY - pBtnH * 0.5 - 4, w: pBtnW + 8, h: pBtnH + 8 });
  };
  drawMobProjBtn('proj-prev', '← Prev Project', padL);
  drawMobProjBtn('proj-next', 'Next Project →', PAGE_M_W - padR - pBtnW);

  // Badge on its own row
  curY += 62;
  const badgeText = project.badge || 'Featured Project';
  ctx.save();
  ctx.font = '700 22px "Instrument Sans", sans-serif';
  const btw = ctx.measureText(badgeText).width;
  const bw = btw + 84;
  drawUnfinishedBrush(ctx, padL - 8, curY, padL + bw + 14, curY, 46, PAINT.blue, 21, 0.96);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 10 : 4.5;
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const sx = padL + 22 + Math.cos(a) * r;
    const sy = curY + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  }
  ctx.closePath();
  ctx.fill();
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, padL + 42, curY + 2);
  ctx.restore();

  drawUnfinishedBrush(ctx, PAGE_M_W - 122, curY - 4, PAGE_M_W - 96, curY - 26, 9, PAINT.blue, 31, 0.9);
  drawUnfinishedBrush(ctx, PAGE_M_W - 108, curY + 14, PAGE_M_W - 70, curY + 2, 10, PAINT.blue, 32, 0.9);

  // Title
  curY += 42;
  ctx.save();
  ctx.font = '400 54px "Dela Gothic One", "Arial Black", sans-serif';
  ctx.textBaseline = 'top';
  const words = project.title.split(' ');
  const tLines = [];
  let tLine = '';
  for (const w of words) {
    const test = tLine ? `${tLine} ${w}` : w;
    if (ctx.measureText(test).width > innerW && tLine) {
      tLines.push(tLine);
      tLine = w;
    } else {
      tLine = test;
    }
  }
  if (tLine) tLines.push(tLine);
  tLines.slice(0, 2).forEach(ln => {
    ctx.fillStyle = 'rgba(16, 26, 134, 0.12)';
    ctx.fillText(ln, padL + 2, curY + 3);
    ctx.fillStyle = PAINT.blue;
    ctx.fillText(ln, padL, curY);
    curY += 66;
  });
  ctx.restore();

  // Tags
  curY += 12;
  let tagX = padL;
  let tagY = curY;
  const allTags = [...(project.tags || [])];
  ctx.save();
  ctx.font = '600 20px "Instrument Sans", sans-serif';
  ctx.textBaseline = 'middle';
  allTags.forEach((tag, idx) => {
    const tw = ctx.measureText(tag).width + 62;
    if (tagX + tw > PAGE_M_W - padR) {
      tagX = padL;
      tagY += 54;
    }
    ctx.save();
    ctx.shadowColor = 'rgba(16, 20, 60, 0.07)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;
    drawRoundedRectPath(ctx, tagX, tagY, tw, 44, 22);
    ctx.fillStyle = '#F7F9FF';
    ctx.fill();
    ctx.restore();

    ctx.strokeStyle = 'rgba(28, 47, 208, 0.16)';
    ctx.lineWidth = 2;
    drawRoundedRectPath(ctx, tagX, tagY, tw, 44, 22);
    ctx.stroke();

    drawTagIcon(ctx, idx, tagX + 24, tagY + 22, PAINT.blue);

    ctx.fillStyle = '#15161F';
    ctx.fillText(tag, tagX + 42, tagY + 23);
    tagX += tw + 10;
  });
  ctx.restore();

  // Unfinished Brush Divider
  curY = tagY + 66;
  drawUnfinishedBrush(ctx, padL - 6, curY, PAGE_M_W - padR + 8, curY - 2, 5.5, PAINT.blue, 55, 0.84);

  // Full Description (no Key Features below, so generous clean spacing above buttons!)
  curY += 26;
  const maxDescY = PAGE_M_H - 165;
  ctx.save();
  ctx.font = '500 26px "Instrument Sans", sans-serif';
  ctx.fillStyle = '#242736';
  ctx.textBaseline = 'top';
  const descText = project.fullDescription || project.text;
  const descWords = descText.split(' ');
  const descLines = [];
  let dLine = '';
  for (const w of descWords) {
    const test = dLine ? `${dLine} ${w}` : w;
    if (ctx.measureText(test).width > innerW && dLine) {
      descLines.push(dLine);
      dLine = w;
    } else {
      dLine = test;
    }
  }
  if (dLine) descLines.push(dLine);
  for (const ln of descLines) {
    if (curY + 38 > maxDescY) break;
    ctx.fillText(ln, padL, curY);
    curY += 38;
  }
  ctx.restore();

  // Bottom Buttons
  const btnY = PAGE_M_H - 122;
  const btnH = 74;
  const btnW = Math.floor((innerW - 24) * 0.5);

  const b1Hover = hoverKey === 'view';
  drawUnfinishedBrush(
    ctx,
    padL - 8,
    btnY + btnH * 0.5 + 4,
    padL + btnW + 8,
    btnY + btnH * 0.5 + 2,
    76,
    b1Hover ? '#101A86' : PAINT.blue,
    71,
    0.96
  );
  ctx.save();
  ctx.shadowColor = 'rgba(28, 47, 208, 0.32)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 7;
  drawRoundedRectPath(ctx, padL, btnY, btnW, btnH, 37);
  ctx.fillStyle = b1Hover ? '#101A86' : PAINT.blue;
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = '#FFFFFF';
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const ic1x = padL + 72;
  const ic1y = btnY + btnH * 0.5;
  ctx.strokeRect(ic1x - 10, ic1y - 8, 17, 17);
  ctx.beginPath();
  ctx.moveTo(ic1x - 1, ic1y + 1);
  ctx.lineTo(ic1x + 10, ic1y - 10);
  ctx.moveTo(ic1x + 3, ic1y - 10);
  ctx.lineTo(ic1x + 10, ic1y - 10);
  ctx.lineTo(ic1x + 10, ic1y - 3);
  ctx.stroke();

  ctx.font = '700 25px "Instrument Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('View Project', padL + 102, btnY + btnH * 0.5 + 1);
  ctx.restore();
  hits.push({ key: 'view', x: padL, y: btnY, w: btnW, h: btnH, url: project.url });

  const b2X = padL + btnW + 24;
  const b2Hover = hoverKey === 'code';
  ctx.save();
  ctx.shadowColor = 'rgba(16, 20, 60, 0.09)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  drawRoundedRectPath(ctx, b2X, btnY, btn2W_safe(btnW), btnH, 37);
  ctx.fillStyle = b2Hover ? '#EEF1FF' : '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = b2Hover ? PAINT.blue : 'rgba(28, 47, 208, 0.35)';
  ctx.lineWidth = 3;
  drawRoundedRectPath(ctx, b2X, btnY, btnW, btnH, 37);
  ctx.stroke();
  drawGitHubIcon(ctx, b2X + 80, btnY + btnH * 0.5, 14, '#15161F');
  ctx.fillStyle = b2Hover ? PAINT.blue : '#15161F';
  ctx.font = '700 25px "Instrument Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('View Code', b2X + 108, btnY + btnH * 0.5 + 1);
  ctx.restore();
  hits.push({ key: 'code', x: b2X, y: btnY, w: btnW, h: btnH, url: project.codeUrl || SITE.github });

  return hits;
}

function btn2W_safe(w) {
  return w;
}
