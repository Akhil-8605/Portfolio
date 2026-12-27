import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { WORK } from '../data/content';
import {
  PAGE_H,
  PAGE_M_H,
  PAGE_M_W,
  PAGE_W,
  createCoverMaps,
  createEdgeCanvas,
  createPaperMaps,
  drawLeftPage,
  drawMobileRightPage,
  drawRightPage,
} from '../engine/bookTextures';

const PW = 4.2;
const PH = PW * (PAGE_H / PAGE_W);

const PW_M = 3.6;
const PH_M = PW_M * (PAGE_M_H / PAGE_M_W);

const SEG_U = 42;
const SEG_V = 26;

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function archZ(u) {
  return Math.sin(Math.pow(u, 0.72) * Math.PI) * 0.22 + (1 - Math.exp(-u * 6)) * 0.07 * (1 - u);
}

/* Beveled rounded hardcover board geometry with normalized UVs */
function createBeveledBoardGeometry(w, h, depth = 0.07, radius = 0.14) {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const r = Math.min(radius, hw * 0.2, hh * 0.2);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.032,
    bevelSegments: 4,
    curveSegments: 8,
  });
  geom.center();

  // Normalize UVs into [0, 1] so linen bookcloth weave maps evenly across the board
  const pos = geom.attributes.position;
  const uv = geom.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    uv.setXY(i, (pos.getX(i) + hw) / w, (pos.getY(i) + hh) / h);
  }
  uv.needsUpdate = true;
  return geom;
}

/* Flowing silk bookmark ribbon emerging from bottom spine with notched swallow-tail tip */
function createSilkRibbonGeometry(ph) {
  const segs = 16;
  const rw = 0.19;
  const len = 0.52;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const y = -ph * 0.5 + 0.12 - t * len;
    const sway = Math.sin(t * Math.PI * 1.1) * 0.09;
    const z = -0.08 - t * 0.17 + Math.sin(t * Math.PI) * 0.04;
    const halfW = rw * 0.5 * (1 + 0.08 * t);
    positions.push(sway - halfW, y, z, sway + halfW, y, z);
    uvs.push(0, t, 1, t);
  }

  // Swallow-tail notch at bottom end
  const tipIdx = positions.length / 3;
  const endY = -ph * 0.5 + 0.12 - len + 0.09;
  const endSway = Math.sin(Math.PI * 1.1) * 0.09;
  positions.push(endSway, endY, -0.23);
  uvs.push(0.5, 0.88);

  for (let i = 0; i < segs - 1; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, d, a, d, c);
  }
  const lastL = (segs - 1) * 2;
  const lastR = lastL + 1;
  const endL = segs * 2;
  const endR = endL + 1;
  indices.push(lastL, endL, tipIdx, lastL, tipIdx, lastR, lastR, tipIdx, endR);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

function buildRestingPageGeometry(isRight, pw = PW, ph = PH, xScale = 1, zOffset = 0.015) {
  const geom = new THREE.BufferGeometry();
  const cols = SEG_U + 1;
  const rows = SEG_V + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices = [];

  for (let iv = 0; iv <= SEG_V; iv++) {
    const v = iv / SEG_V;
    const y = (v - 0.5) * ph;
    // Slight organic deckle ripple along the outer paper edge for stepped underlay sheets
    const deckle = xScale > 1 ? Math.sin(v * 29 + xScale * 40) * 0.008 : 0;
    for (let iu = 0; iu <= SEG_U; iu++) {
      const u = iu / SEG_U;
      const idx = iv * cols + iu;
      const xMag = u * pw * (1 + (xScale - 1) * u + deckle * u);
      positions[idx * 3] = isRight ? xMag : -xMag;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = archZ(u) + zOffset;
      uvs[idx * 2] = isRight ? u : 1 - u;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let iv = 0; iv < SEG_V; iv++) {
    for (let iu = 0; iu < SEG_U; iu++) {
      const a = iv * cols + iu;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      if (isRight) {
        indices.push(a, b, d, a, d, c);
      } else {
        indices.push(a, d, b, a, c, d);
      }
    }
  }

  geom.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/* Builds curved stacked-paper block edges */
function buildPageStackGeometry(isRight, pw = PW, ph = PH) {
  const positions = [];
  const uvs = [];
  const indices = [];
  let vertOffset = 0;
  const sign = isRight ? 1 : -1;
  const baseZ = -0.22;

  const addQuad = (p0, p1, p2, p3, uv0, uv1, uv2, uv3, flipWinding) => {
    positions.push(...p0, ...p1, ...p2, ...p3);
    uvs.push(...uv0, ...uv1, ...uv2, ...uv3);
    if (flipWinding) {
      indices.push(vertOffset, vertOffset + 2, vertOffset + 1, vertOffset, vertOffset + 3, vertOffset + 2);
    } else {
      indices.push(vertOffset, vertOffset + 1, vertOffset + 2, vertOffset, vertOffset + 2, vertOffset + 3);
    }
    vertOffset += 4;
  };

  for (let iu = 0; iu < SEG_U; iu++) {
    const u0 = iu / SEG_U;
    const u1 = (iu + 1) / SEG_U;
    const x0 = sign * u0 * pw;
    const x1 = sign * u1 * pw;
    const z0 = archZ(u0) + 0.015;
    const z1 = archZ(u1) + 0.015;

    addQuad(
      [x0, ph * 0.5, baseZ],
      [x1, ph * 0.5, baseZ],
      [x1, ph * 0.5, z1],
      [x0, ph * 0.5, z0],
      [u0, 0],
      [u1, 0],
      [u1, 1],
      [u0, 1],
      !isRight
    );

    addQuad(
      [x0, -ph * 0.5, z0],
      [x1, -ph * 0.5, z1],
      [x1, -ph * 0.5, baseZ],
      [x0, -ph * 0.5, baseZ],
      [u0, 1],
      [u1, 1],
      [u1, 0],
      [u0, 0],
      !isRight
    );
  }

  const outerX = sign * pw;
  const outerZ = archZ(1) + 0.015;
  addQuad(
    [outerX, -ph * 0.5, baseZ],
    [outerX, -ph * 0.5, outerZ],
    [outerX, ph * 0.5, outerZ],
    [outerX, ph * 0.5, baseZ],
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
    !isRight
  );

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geom.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geom.setIndex(indices);
  geom.computeVertexNormals();
  return geom;
}

/* Builds shared-vertex double-sided 3D page-curl geometry */
function createFlipSheetGeometry() {
  const cols = SEG_U + 1;
  const rows = SEG_V + 1;
  const positions = new Float32Array(cols * rows * 3);
  const normals = new Float32Array(cols * rows * 3);
  const uvFront = new Float32Array(cols * rows * 2);
  const uvBack = new Float32Array(cols * rows * 2);
  const indices = [];

  for (let iv = 0; iv <= SEG_V; iv++) {
    const v = iv / SEG_V;
    for (let iu = 0; iu <= SEG_U; iu++) {
      const u = iu / SEG_U;
      const idx = iv * cols + iu;
      uvFront[idx * 2] = u;
      uvFront[idx * 2 + 1] = v;
      uvBack[idx * 2] = 1 - u;
      uvBack[idx * 2 + 1] = v;
    }
  }

  for (let iv = 0; iv < SEG_V; iv++) {
    for (let iu = 0; iu < SEG_U; iu++) {
      const a = iv * cols + iu;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const posAttr = new THREE.BufferAttribute(positions, 3);
  const normAttr = new THREE.BufferAttribute(normals, 3);

  const geomFront = new THREE.BufferGeometry();
  geomFront.setAttribute('position', posAttr);
  geomFront.setAttribute('normal', normAttr);
  geomFront.setAttribute('uv', new THREE.BufferAttribute(uvFront, 2));
  geomFront.setIndex(indices);

  const geomBack = new THREE.BufferGeometry();
  geomBack.setAttribute('position', posAttr);
  geomBack.setAttribute('normal', normAttr);
  geomBack.setAttribute('uv', new THREE.BufferAttribute(uvBack, 2));
  geomBack.setIndex(indices);

  return { geomFront, geomBack, posAttr };
}

/* Deforms the subdivided 3D page sheet with Blender-like corner curl & spine arch */
function deformFlipSheet(geomFront, posAttr, t, dir, stackZ, pw = PW, ph = PH) {
  const cols = SEG_U + 1;
  const arr = posAttr.array;

  for (let iv = 0; iv <= SEG_V; iv++) {
    const v = iv / SEG_V;
    const yBase = (v - 0.5) * ph;
    for (let iu = 0; iu <= SEG_U; iu++) {
      const u = iu / SEG_U;
      const idx = (iv * cols + iu) * 3;

      const lag = (1 - u) * 0.22 + v * 0.09;
      const localT = clamp(t * 1.31 - lag, 0, 1);
      const smoothT = localT * localT * (3 - 2 * localT);

      const theta = dir === 'next' ? smoothT * Math.PI : (1 - smoothT) * Math.PI;
      const r = u * pw;
      const restZ = archZ(u) + 0.02 + stackZ;
      const midAir = Math.sin(smoothT * Math.PI);
      const bow = Math.sin(u * Math.PI) * midAir * 0.34;
      const lift = midAir * (0.42 * u + 0.14);

      arr[idx] = Math.cos(theta) * r;
      arr[idx + 1] = yBase + midAir * u * (0.5 - v) * 0.14;
      arr[idx + 2] = restZ + Math.sin(theta) * r * 0.58 + lift + bow;
    }
  }

  posAttr.needsUpdate = true;
  geomFront.computeVertexNormals();
}

function makeCanvasTexture(canvas, srgb = true) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function createSoftShadowTexture() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 30, 128, 128, 128);
  g.addColorStop(0, 'rgba(5, 8, 40, 0.58)');
  g.addColorStop(0.6, 'rgba(5, 8, 40, 0.28)');
  g.addColorStop(1, 'rgba(5, 8, 40, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return makeCanvasTexture(cv, true);
}

function createSizedCanvas(w, h) {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return cv;
}

export default function BookView({ initialIndex = 0, openTrigger = 0, onBackToCards }) {
  const containerRef = useRef(null);
  const onBackRef = useRef(onBackToCards);
  onBackRef.current = onBackToCards;

  const stateRef = useRef({
    index: clamp(initialIndex, 0, WORK.length - 1),
    galleryIdx: 0,
    flipping: false,
    hoverKey: null,
    isMobile: window.innerWidth <= 820,
    imgAnim: null,
  });

  const [lightbox, setLightbox] = useState(null);
  const lightboxRef = useRef(null);
  lightboxRef.current = lightbox;

  const sceneRef = useRef(null);
  const turnFnRef = useRef(null);
  const animateGalleryRef = useRef(null);
  const imgTweenRef = useRef(null);

  const ensureProjectImages = useCallback((projIdx, onLoaded) => {
    const s = sceneRef.current;
    const proj = WORK[projIdx];
    if (!s || !proj || !proj.images) return;
    proj.images.forEach(url => {
      if (s.imagesMap[url] || s.loadingUrls.has(url)) return;
      s.loadingUrls.add(url);
      const im = new Image();
      im.onload = () => {
        s.imagesMap[url] = im;
        onLoaded?.();
      };
      im.onerror = () => {
        s.loadingUrls.delete(url);
      };
      im.src = url;
    });
  }, []);

  /* Render page canvases & update textures */
  const repaintPages = useCallback((leftIdx, rightIdx, leftGalleryIdx, rightGalleryIdx) => {
    const s = sceneRef.current;
    if (!s) return;
    const {
      paperCanvas,
      imagesMap,
      leftCanvas,
      rightCanvas,
      leftTex,
      rightTex,
      mobileCanvas,
      mobileTex,
      hitsRef,
    } = s;
    const hov = stateRef.current.hoverKey;
    const gLeft = leftGalleryIdx ?? stateRef.current.galleryIdx;
    const gRight = rightGalleryIdx ?? stateRef.current.galleryIdx;
    const imgAnim = stateRef.current.imgAnim;

    const leftHits = drawLeftPage(
      leftCanvas,
      paperCanvas,
      WORK[leftIdx],
      leftIdx,
      WORK.length,
      imagesMap,
      gLeft,
      hov,
      imgAnim
    );
    const rightHits = drawRightPage(rightCanvas, paperCanvas, WORK[rightIdx], hov);
    leftTex.needsUpdate = true;
    rightTex.needsUpdate = true;

    const mobHits = drawMobileRightPage(
      mobileCanvas,
      paperCanvas,
      WORK[rightIdx],
      rightIdx,
      WORK.length,
      imagesMap,
      gRight,
      hov,
      imgAnim
    );
    mobileTex.needsUpdate = true;

    hitsRef.current = { left: leftHits, right: rightHits, mobile: mobHits };
  }, []);

  /* Smooth lift-up swap animation for stacked project photos */
  const animateGalleryTo = useCallback(
    (nextG, dir = 1) => {
      const st = stateRef.current;
      const gallery = WORK[st.index]?.images || [];
      if (!gallery.length || st.flipping) return;
      const toG = ((nextG % gallery.length) + gallery.length) % gallery.length;
      if (toG === st.galleryIdx && !st.imgAnim?.active) return;

      if (imgTweenRef.current) {
        imgTweenRef.current.kill();
        imgTweenRef.current = null;
      }

      const fromG = st.imgAnim?.active ? st.imgAnim.to : st.galleryIdx;
      const animObj = { active: true, from: fromG, to: toG, dir, t: 0 };
      st.imgAnim = animObj;
      st.galleryIdx = toG;

      imgTweenRef.current = gsap.to(animObj, {
        t: 1,
        duration: 0.44,
        ease: 'power2.out',
        onUpdate: () => {
          repaintPages(st.index, st.index, st.galleryIdx, st.galleryIdx);
        },
        onComplete: () => {
          st.imgAnim = null;
          imgTweenRef.current = null;
          repaintPages(st.index, st.index, st.galleryIdx, st.galleryIdx);
        },
      });
    },
    [repaintPages]
  );
  animateGalleryRef.current = animateGalleryTo;

  /* Multi-page 3D folding cascade */
  const turnTo = useCallback(
    (targetIdx, preferredDir) => {
      const st = stateRef.current;
      const s = sceneRef.current;
      const total = WORK.length;
      const toIdx = ((targetIdx % total) + total) % total;

      if (!s || st.flipping || toIdx === st.index) return;

      const fromIdx = st.index;
      const prevGalleryIdx = st.galleryIdx;
      const dir = preferredDir || (toIdx > fromIdx ? 'next' : 'prev');

      let steps = [];
      if (dir === 'next') {
        const dist = toIdx > fromIdx ? toIdx - fromIdx : total - fromIdx + toIdx;
        for (let k = 1; k <= dist; k++) steps.push((fromIdx + k) % total);
      } else {
        const dist = fromIdx > toIdx ? fromIdx - toIdx : fromIdx + total - toIdx;
        for (let k = 1; k <= dist; k++) steps.push((fromIdx - k + total) % total);
      }

      if (steps.length > 4) {
        steps = [steps[0], steps[Math.floor(steps.length / 2)], steps[steps.length - 1]];
      }

      st.flipping = true;
      st.galleryIdx = 0;

      ensureProjectImages(toIdx, () => {
        if (!st.flipping && st.index === toIdx) {
          repaintPages(toIdx, toIdx, st.galleryIdx, st.galleryIdx);
        }
      });

      const useMob = st.isMobile;
      const targetGroup = useMob ? s.mobileGroup : s.desktopGroup;
      const pw = useMob ? PW_M : PW;
      const ph = useMob ? PH_M : PH;
      const cw = useMob ? PAGE_M_W : PAGE_W;
      const ch = useMob ? PAGE_M_H : PAGE_H;

      if (dir === 'next') {
        repaintPages(fromIdx, toIdx, prevGalleryIdx, 0);
      } else {
        repaintPages(toIdx, fromIdx, 0, prevGalleryIdx);
      }

      const tl = gsap.timeline({
        onComplete: () => {
          s.activeFlips.forEach(item => {
            targetGroup.remove(item.group);
            item.geomFront.dispose();
            item.geomBack.dispose();
            item.matFront.dispose();
            item.matBack.dispose();
            item.texFront.dispose();
            item.texBack.dispose();
          });
          s.activeFlips.length = 0;
          st.index = toIdx;
          st.flipping = false;
          repaintPages(toIdx, toIdx, 0, 0);
        },
      });

      const sheetCount = steps.length;
      steps.forEach((stepTo, k) => {
        const stepFrom = k === 0 ? fromIdx : steps[k - 1];
        const fCanvas = createSizedCanvas(cw, ch);
        const bCanvas = createSizedCanvas(cw, ch);

        if (useMob) {
          const rightProj = dir === 'next' ? WORK[stepFrom] : WORK[stepTo];
          const rightIdx = dir === 'next' ? stepFrom : stepTo;
          const gIdx = k === 0 && dir === 'next' ? prevGalleryIdx : 0;
          drawMobileRightPage(fCanvas, s.paperCanvas, rightProj, rightIdx, total, s.imagesMap, gIdx, null);
          bCanvas.getContext('2d').drawImage(s.paperCanvas, 0, 0, cw, ch);
        } else {
          const rightProj = dir === 'next' ? WORK[stepFrom] : WORK[stepTo];
          const leftIdx = dir === 'next' ? stepTo : stepFrom;
          drawRightPage(fCanvas, s.paperCanvas, rightProj, null);
          drawLeftPage(bCanvas, s.paperCanvas, WORK[leftIdx], leftIdx, total, s.imagesMap, 0, null);
        }

        const texFront = makeCanvasTexture(fCanvas);
        const texBack = makeCanvasTexture(bCanvas);
        texFront.anisotropy = s.maxAniso;
        texBack.anisotropy = s.maxAniso;

        const matFront = new THREE.MeshStandardMaterial({
          map: texFront,
          bumpMap: s.paperBumpTex,
          bumpScale: 0.025,
          roughness: 0.85,
          metalness: 0.02,
          side: THREE.FrontSide,
        });
        const matBack = new THREE.MeshStandardMaterial({
          map: texBack,
          bumpMap: s.paperBumpTex,
          bumpScale: 0.025,
          roughness: 0.85,
          metalness: 0.02,
          side: THREE.BackSide,
        });

        const { geomFront, geomBack, posAttr } = createFlipSheetGeometry();
        const group = new THREE.Group();
        group.add(new THREE.Mesh(geomFront, matFront), new THREE.Mesh(geomBack, matBack));
        targetGroup.add(group);

        const stackZ = (sheetCount - 1 - k) * 0.014;
        const anim = { t: 0 };
        deformFlipSheet(geomFront, posAttr, 0, dir, stackZ, pw, ph);

        s.activeFlips.push({
          group,
          geomFront,
          geomBack,
          matFront,
          matBack,
          texFront,
          texBack,
        });

        tl.to(
          anim,
          {
            t: 1,
            duration: sheetCount > 1 ? 0.65 : 0.75,
            ease: 'power2.inOut',
            onUpdate: () => {
              deformFlipSheet(geomFront, posAttr, anim.t, dir, stackZ, pw, ph);
            },
          },
          k * 0.12
        );
      });
    },
    [repaintPages]
  );

  turnFnRef.current = turnTo;

  /* Initialize Three.js Open Book Scene */
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    container.appendChild(renderer.domElement);

    const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy() || 1);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60);

    // 3-point museum studio lighting for textured cotton paper & beveled linen cover
    scene.add(new THREE.AmbientLight('#FFFFFF', 1.38));
    scene.add(new THREE.HemisphereLight('#FFFFFF', '#B9C7FF', 0.58));

    const keyLight = new THREE.DirectionalLight('#FFF9EE', 1.02);
    keyLight.position.set(-3.2, 4.5, 8.2);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#DCE6FF', 0.42);
    rimLight.position.set(4.8, -2.5, 4.8);
    scene.add(rimLight);

    const { colorCanvas: paperCanvas, bumpCanvas: paperBumpCanvas } = createPaperMaps();
    const { colorCanvas: coverCanvas, bumpCanvas: coverBumpCanvas } = createCoverMaps();
    const edgeCanvasH = createEdgeCanvas(true);
    const edgeCanvasV = createEdgeCanvas(false);

    const paperBumpTex = makeCanvasTexture(paperBumpCanvas, false);
    const coverColorTex = makeCanvasTexture(coverCanvas, true);
    const coverBumpTex = makeCanvasTexture(coverBumpCanvas, false);
    const edgeTexH = makeCanvasTexture(edgeCanvasH, true);
    const edgeTexV = makeCanvasTexture(edgeCanvasV, true);
    const paperColorTex = makeCanvasTexture(paperCanvas, true);
    const shadowTex = createSoftShadowTexture();

    const coverMat = new THREE.MeshStandardMaterial({
      map: coverColorTex,
      bumpMap: coverBumpTex,
      bumpScale: 0.048,
      roughness: 0.58,
      metalness: 0.04,
    });
    const stackMat = new THREE.MeshStandardMaterial({
      map: edgeTexH,
      bumpMap: edgeTexV,
      bumpScale: 0.028,
      roughness: 0.88,
      metalness: 0.0,
    });
    const underlayMat = new THREE.MeshStandardMaterial({
      map: paperColorTex,
      bumpMap: paperBumpTex,
      bumpScale: 0.025,
      color: '#F5F7FC',
      roughness: 0.88,
      metalness: 0.0,
    });
    const headbandMat = new THREE.MeshStandardMaterial({
      color: '#F2F4FA',
      roughness: 0.78,
      metalness: 0.02,
    });
    const ribbonMat = new THREE.MeshStandardMaterial({
      color: '#FFC20E',
      roughness: 0.42,
      metalness: 0.08,
      side: THREE.DoubleSide,
    });

    const disposableGeos = [];
    const trackGeo = g => {
      disposableGeos.push(g);
      return g;
    };

    /* --- Helper to build shared book hardware (beveled cover, stepped pages, headbands, silk ribbon) --- */
    const buildBookChassis = (group, pw, ph) => {
      const shadow = new THREE.Mesh(
        trackGeo(new THREE.PlaneGeometry(pw * 2.38, ph * 1.34)),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
      );
      shadow.position.set(0, -0.14, -0.39);

      const boardGeo = trackGeo(createBeveledBoardGeometry(pw + 0.28, ph + 0.28, 0.075, 0.14));
      const leftBoard = new THREE.Mesh(boardGeo, coverMat);
      leftBoard.position.set(-(pw + 0.26) * 0.5 - 0.01, 0, -0.28);
      leftBoard.rotation.y = 0.028;

      const rightBoard = new THREE.Mesh(boardGeo, coverMat);
      rightBoard.position.set((pw + 0.26) * 0.5 + 0.01, 0, -0.28);
      rightBoard.rotation.y = -0.028;

      const spineGeo = trackGeo(createBeveledBoardGeometry(0.32, ph + 0.3, 0.06, 0.08));
      const spineMesh = new THREE.Mesh(spineGeo, coverMat);
      spineMesh.position.set(0, 0, -0.3);

      // Woven top & bottom spine headbands
      const bandGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.08, 0.14));
      const topBand = new THREE.Mesh(bandGeo, headbandMat);
      topBand.position.set(0, ph * 0.5 - 0.02, -0.14);
      const botBand = new THREE.Mesh(bandGeo, headbandMat);
      botBand.position.set(0, -ph * 0.5 + 0.02, -0.14);

      // Marigold-yellow silk bookmark ribbon peeking from bottom spine
      const ribbon = new THREE.Mesh(trackGeo(createSilkRibbonGeometry(ph)), ribbonMat);

      const leftStack = new THREE.Mesh(trackGeo(buildPageStackGeometry(false, pw, ph)), stackMat);
      const rightStack = new THREE.Mesh(trackGeo(buildPageStackGeometry(true, pw, ph)), stackMat);

      // Stepped fanned archival sheets peeking along outer edges for layered realism
      const leftStep1 = new THREE.Mesh(
        trackGeo(buildRestingPageGeometry(false, pw, ph, 1.012, -0.025)),
        underlayMat
      );
      const leftStep2 = new THREE.Mesh(
        trackGeo(buildRestingPageGeometry(false, pw, ph, 1.024, -0.065)),
        underlayMat
      );
      const rightStep1 = new THREE.Mesh(
        trackGeo(buildRestingPageGeometry(true, pw, ph, 1.012, -0.025)),
        underlayMat
      );
      const rightStep2 = new THREE.Mesh(
        trackGeo(buildRestingPageGeometry(true, pw, ph, 1.024, -0.065)),
        underlayMat
      );

      group.add(
        shadow,
        leftBoard,
        rightBoard,
        spineMesh,
        topBand,
        botBand,
        ribbon,
        leftStack,
        rightStack,
        leftStep1,
        leftStep2,
        rightStep1,
        rightStep2
      );
      return shadow.material;
    };

    /* --- Desktop 2-Page Spread --- */
    const desktopGroup = new THREE.Group();
    desktopGroup.rotation.x = -0.16;
    scene.add(desktopGroup);
    const deskShadowMat = buildBookChassis(desktopGroup, PW, PH);

    const leftCanvas = createSizedCanvas(PAGE_W, PAGE_H);
    const rightCanvas = createSizedCanvas(PAGE_W, PAGE_H);
    const leftTex = makeCanvasTexture(leftCanvas, true);
    const rightTex = makeCanvasTexture(rightCanvas, true);
    leftTex.anisotropy = maxAniso;
    rightTex.anisotropy = maxAniso;

    const leftPageMat = new THREE.MeshStandardMaterial({
      map: leftTex,
      bumpMap: paperBumpTex,
      bumpScale: 0.028,
      roughness: 0.85,
      metalness: 0.02,
    });
    const rightPageMat = new THREE.MeshStandardMaterial({
      map: rightTex,
      bumpMap: paperBumpTex,
      bumpScale: 0.028,
      roughness: 0.85,
      metalness: 0.02,
    });

    const leftPageMesh = new THREE.Mesh(trackGeo(buildRestingPageGeometry(false, PW, PH)), leftPageMat);
    const rightPageMesh = new THREE.Mesh(trackGeo(buildRestingPageGeometry(true, PW, PH)), rightPageMat);
    desktopGroup.add(leftPageMesh, rightPageMesh);

    /* --- Mobile Right-Half Book (Left Side Naturally Overflows!) --- */
    const mobileGroup = new THREE.Group();
    mobileGroup.rotation.x = -0.08;
    scene.add(mobileGroup);
    const mobShadowMat = buildBookChassis(mobileGroup, PW_M, PH_M);

    const mobLeftPageMesh = new THREE.Mesh(
      trackGeo(buildRestingPageGeometry(false, PW_M, PH_M)),
      underlayMat
    );

    const mobileCanvas = createSizedCanvas(PAGE_M_W, PAGE_M_H);
    const mobileTex = makeCanvasTexture(mobileCanvas, true);
    mobileTex.anisotropy = maxAniso;
    const mobilePageMat = new THREE.MeshStandardMaterial({
      map: mobileTex,
      bumpMap: paperBumpTex,
      bumpScale: 0.028,
      roughness: 0.85,
      metalness: 0.02,
    });
    const mobilePageMesh = new THREE.Mesh(
      trackGeo(buildRestingPageGeometry(true, PW_M, PH_M)),
      mobilePageMat
    );
    mobileGroup.add(mobLeftPageMesh, mobilePageMesh);

    const imagesMap = {};
    const loadingUrls = new Set();
    const hitsRef = { current: { left: [], right: [], mobile: [] } };
    const activeFlips = [];

    sceneRef.current = {
      renderer,
      scene,
      camera,
      desktopGroup,
      mobileGroup,
      paperCanvas,
      paperBumpTex,
      leftCanvas,
      rightCanvas,
      leftTex,
      rightTex,
      mobileCanvas,
      mobileTex,
      leftPageMesh,
      rightPageMesh,
      mobilePageMesh,
      imagesMap,
      loadingUrls,
      hitsRef,
      activeFlips,
      maxAniso,
    };

    repaintPages(stateRef.current.index, stateRef.current.index);

    let disposed = false;
    let introTimer = 0;
    const loadAll = async () => {
      try {
        await Promise.all([
          document.fonts.load('40px "Dela Gothic One"', 'ABC').catch(() => {}),
          document.fonts.load('24px "Instrument Sans"').catch(() => {}),
          ...WORK.map(
            item =>
              new Promise(resolve => {
                const url = item.images?.[0];
                if (!url) return resolve();
                const im = new Image();
                im.onload = () => {
                  imagesMap[url] = im;
                  resolve();
                };
                im.onerror = resolve;
                im.src = url;
                return undefined;
              })
          ),
        ]);
      } catch (err) {
        console.error(err);
      }
      if (disposed) return;

      const st = stateRef.current;
      ensureProjectImages(st.index, () => {
        if (!disposed && !st.flipping) repaintPages(st.index, st.index);
      });
      repaintPages(st.index, st.index);

      const activeGroup = st.isMobile ? mobileGroup : desktopGroup;
      activeGroup.scale.setScalar(0.95);
      gsap.to(activeGroup.scale, { x: 1, y: 1, z: 1, duration: 0.65, ease: 'power3.out' });

      if (initialIndex > 0) {
        st.index = 0;
        repaintPages(0, 0);
        introTimer = setTimeout(() => {
          if (!disposed) turnFnRef.current?.(initialIndex, 'next');
        }, 120);
      }
    };
    loadAll();

    const camTarget = { x: 0, y: 0.15, z: 9.0 };
    const lastSize = { w: 0, h: 0 };
    let roRaf = 0;

    const updateSize = () => {
      if (disposed) return;
      const mobile = window.innerWidth <= 820;
      stateRef.current.isMobile = mobile;

      desktopGroup.visible = !mobile;
      mobileGroup.visible = mobile;

      const w = Math.max(260, container.clientWidth || Math.round(window.innerWidth * 0.96));
      const h = Math.max(260, container.clientHeight || Math.round(window.innerHeight * 0.88));
      if (w === lastSize.w && h === lastSize.h) return;
      lastSize.w = w;
      lastSize.h = h;

      renderer.setSize(w, h, false);

      const aspect = w / h;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();

      const tanHalfFov = Math.tan((camera.fov * Math.PI) / 360);
      if (mobile) {
        const spanW = PW_M + 0.42;
        const zH = (PH_M + 0.46) / (2 * tanHalfFov * 0.95);
        const zW = spanW / (2 * tanHalfFov * aspect * 0.96);
        camTarget.x = PW_M * 0.45;
        camTarget.y = 0.06;
        camTarget.z = Math.max(zH, zW);
      } else {
        const zH = (PH + 0.46) / (2 * tanHalfFov * 0.96);
        const zW = (PW * 2 + 0.56) / (2 * tanHalfFov * aspect * 0.97);
        camTarget.x = 0;
        camTarget.y = 0.22;
        camTarget.z = Math.max(zH, zW);
      }
    };

    updateSize();
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(roRaf);
      roRaf = requestAnimationFrame(updateSize);
    });
    ro.observe(container);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    const parallax = { x: 0, y: 0, tx: 0, ty: 0 };

    const findHit = clientEvent => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return null;
      pointerNdc.x = ((clientEvent.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientEvent.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);

      const targets = stateRef.current.isMobile
        ? [mobilePageMesh]
        : [leftPageMesh, rightPageMesh];
      const hits = raycaster.intersectObjects(targets, false);
      if (!hits.length || !hits[0].uv) return null;

      const hit = hits[0];
      const cw = stateRef.current.isMobile ? PAGE_M_W : PAGE_W;
      const ch = stateRef.current.isMobile ? PAGE_M_H : PAGE_H;
      const px = hit.uv.x * cw;
      const py = (1 - hit.uv.y) * ch;
      const list = stateRef.current.isMobile
        ? hitsRef.current.mobile
        : hit.object === leftPageMesh
        ? hitsRef.current.left
        : hitsRef.current.right;

      for (let i = list.length - 1; i >= 0; i--) {
        const b = list[i];
        if (px >= b.x && px <= b.x + b.w && py >= b.y && py <= b.y + b.h) {
          return b;
        }
      }
      return null;
    };

    const drag = {
      active: false,
      started: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      dir: 'next',
      progress: 0,
      fromIdx: 0,
      toIdx: 0,
      prevGalleryIdx: 0,
      sheet: null,
      targetGroup: null,
      pw: PW,
      ph: PH,
    };
    let suppressClick = false;

    const cleanupDragSheet = () => {
      if (!drag.sheet || !drag.targetGroup) return;
      drag.targetGroup.remove(drag.sheet.group);
      drag.sheet.geomFront.dispose();
      drag.sheet.geomBack.dispose();
      drag.sheet.matFront.dispose();
      drag.sheet.matBack.dispose();
      drag.sheet.texFront.dispose();
      drag.sheet.texBack.dispose();
      drag.sheet = null;
      drag.targetGroup = null;
    };

    const onPointerDown = e => {
      if (stateRef.current.flipping || (e.button !== undefined && e.button > 0)) return;
      drag.active = true;
      drag.started = false;
      drag.pointerId = e.pointerId;
      drag.startX = e.clientX;
      drag.startY = e.clientY;
      drag.progress = 0;
    };

    const onPointerMove = e => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      if (drag.active && !drag.started) {
        const dx = e.clientX - drag.startX;
        const dy = e.clientY - drag.startY;
        if (Math.hypot(dx, dy) > 12 && Math.abs(dx) > Math.abs(dy) * 1.1) {
          const st = stateRef.current;
          const total = WORK.length;
          drag.started = true;
          drag.dir = dx < 0 ? 'next' : 'prev';
          drag.fromIdx = st.index;
          drag.prevGalleryIdx = st.galleryIdx;
          drag.toIdx = (st.index + (drag.dir === 'next' ? 1 : -1) + total) % total;
          st.flipping = true;

          try {
            renderer.domElement.setPointerCapture(e.pointerId);
          } catch {}

          ensureProjectImages(drag.toIdx);

          const useMob = st.isMobile;
          const pw = useMob ? PW_M : PW;
          const ph = useMob ? PH_M : PH;
          const cw = useMob ? PAGE_M_W : PAGE_W;
          const ch = useMob ? PAGE_M_H : PAGE_H;
          drag.pw = pw;
          drag.ph = ph;
          drag.targetGroup = useMob ? mobileGroup : desktopGroup;

          if (drag.dir === 'next') {
            repaintPages(drag.fromIdx, drag.toIdx, drag.prevGalleryIdx, 0);
          } else {
            repaintPages(drag.toIdx, drag.fromIdx, 0, drag.prevGalleryIdx);
          }

          const fCanvas = createSizedCanvas(cw, ch);
          const bCanvas = createSizedCanvas(cw, ch);
          if (useMob) {
            const rightProj = drag.dir === 'next' ? WORK[drag.fromIdx] : WORK[drag.toIdx];
            const rightIdx = drag.dir === 'next' ? drag.fromIdx : drag.toIdx;
            const gIdx = drag.dir === 'next' ? drag.prevGalleryIdx : 0;
            drawMobileRightPage(fCanvas, paperCanvas, rightProj, rightIdx, total, imagesMap, gIdx, null);
            bCanvas.getContext('2d').drawImage(paperCanvas, 0, 0, cw, ch);
          } else {
            const rightProj = drag.dir === 'next' ? WORK[drag.fromIdx] : WORK[drag.toIdx];
            const leftIdx = drag.dir === 'next' ? drag.toIdx : drag.fromIdx;
            drawRightPage(fCanvas, paperCanvas, rightProj, null);
            drawLeftPage(bCanvas, paperCanvas, WORK[leftIdx], leftIdx, total, imagesMap, 0, null);
          }

          const texFront = makeCanvasTexture(fCanvas);
          const texBack = makeCanvasTexture(bCanvas);
          texFront.anisotropy = maxAniso;
          texBack.anisotropy = maxAniso;

          const matFront = new THREE.MeshStandardMaterial({
            map: texFront,
            bumpMap: paperBumpTex,
            bumpScale: 0.025,
            roughness: 0.85,
            metalness: 0.02,
            side: THREE.FrontSide,
          });
          const matBack = new THREE.MeshStandardMaterial({
            map: texBack,
            bumpMap: paperBumpTex,
            bumpScale: 0.025,
            roughness: 0.85,
            metalness: 0.02,
            side: THREE.BackSide,
          });

          const { geomFront, geomBack, posAttr } = createFlipSheetGeometry();
          const group = new THREE.Group();
          group.add(new THREE.Mesh(geomFront, matFront), new THREE.Mesh(geomBack, matBack));
          drag.targetGroup.add(group);
          drag.sheet = { group, geomFront, geomBack, posAttr, matFront, matBack, texFront, texBack };
        }
      }

      if (drag.started && drag.sheet) {
        const dx = e.clientX - drag.startX;
        const raw = drag.dir === 'next' ? -dx : dx;
        drag.progress = clamp(raw / (rect.width * 0.42), 0, 1);
        deformFlipSheet(
          drag.sheet.geomFront,
          drag.sheet.posAttr,
          drag.progress,
          drag.dir,
          0.015,
          drag.pw,
          drag.ph
        );
        renderer.domElement.style.cursor = 'grabbing';
        return;
      }

      parallax.tx = clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
      parallax.ty = clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);

      const hit = findHit(e);
      const key = hit ? hit.key : null;
      renderer.domElement.style.cursor = key ? 'pointer' : 'grab';

      if (key !== stateRef.current.hoverKey) {
        stateRef.current.hoverKey = key;
        if (!stateRef.current.flipping) {
          repaintPages(stateRef.current.index, stateRef.current.index);
        }
      }
    };

    const finishDrag = () => {
      if (!drag.active) return;
      const wasStarted = drag.started;
      drag.active = false;
      drag.started = false;

      if (!wasStarted || !drag.sheet) return;

      suppressClick = true;
      setTimeout(() => {
        suppressClick = false;
      }, 60);

      try {
        if (drag.pointerId !== null) {
          renderer.domElement.releasePointerCapture(drag.pointerId);
        }
      } catch {}

      const complete = drag.progress > 0.3;
      const anim = { t: drag.progress };
      const sheet = drag.sheet;
      const dir = drag.dir;
      const pw = drag.pw;
      const ph = drag.ph;
      const targetIdx = complete ? drag.toIdx : drag.fromIdx;
      const finalGallery = complete ? 0 : drag.prevGalleryIdx;

      gsap.to(anim, {
        t: complete ? 1 : 0,
        duration: 0.34,
        ease: 'power2.out',
        onUpdate: () => {
          if (!disposed) {
            deformFlipSheet(sheet.geomFront, sheet.posAttr, anim.t, dir, 0.015, pw, ph);
          }
        },
        onComplete: () => {
          cleanupDragSheet();
          if (disposed) return;
          stateRef.current.index = targetIdx;
          stateRef.current.galleryIdx = finalGallery;
          stateRef.current.flipping = false;
          repaintPages(targetIdx, targetIdx, finalGallery, finalGallery);
        },
      });
    };

    const onPointerLeave = () => {
      parallax.tx = 0;
      parallax.ty = 0;
      if (stateRef.current.hoverKey) {
        stateRef.current.hoverKey = null;
        if (!stateRef.current.flipping) {
          repaintPages(stateRef.current.index, stateRef.current.index);
        }
      }
    };

    const onCanvasClick = e => {
      if (suppressClick || stateRef.current.flipping) return;
      const hit = findHit(e);
      if (!hit) return;

      const st = stateRef.current;
      const gallery = WORK[st.index]?.images || [];

      if (hit.key === 'back') {
        onBackRef.current?.();
      } else if (hit.key === 'proj-prev') {
        turnFnRef.current?.(st.index - 1, 'prev');
      } else if (hit.key === 'proj-next') {
        turnFnRef.current?.(st.index + 1, 'next');
      } else if (hit.key === 'frame' && gallery.length) {
        setLightbox({ projectIndex: st.index, galleryIndex: st.galleryIdx });
      } else if (hit.key === 'img-prev' && gallery.length) {
        animateGalleryRef.current?.((st.galleryIdx - 1 + gallery.length) % gallery.length, -1);
      } else if (hit.key === 'img-next' && gallery.length) {
        animateGalleryRef.current?.((st.galleryIdx + 1) % gallery.length, 1);
      } else if (hit.key.startsWith('thumb-')) {
        const idx = parseInt(hit.key.split('-')[1], 10);
        if (!Number.isNaN(idx) && idx < gallery.length) {
          animateGalleryRef.current?.(idx, idx >= st.galleryIdx ? 1 : -1);
        }
      } else if ((hit.key === 'view' || hit.key === 'code') && hit.url) {
        window.open(hit.url, '_blank', 'noopener,noreferrer');
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', finishDrag);
    renderer.domElement.addEventListener('pointercancel', finishDrag);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('click', onCanvasClick);

    let rafId = 0;
    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop);

      parallax.x += (parallax.tx - parallax.x) * 0.08;
      parallax.y += (parallax.ty - parallax.y) * 0.08;

      const pScale = stateRef.current.isMobile ? 0.08 : 0.34;
      camera.position.x = camTarget.x + parallax.x * pScale;
      camera.position.y = camTarget.y - parallax.y * pScale * 0.7;
      camera.position.z = camTarget.z;
      camera.lookAt(camTarget.x, -0.06, 0);

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(renderLoop);

    return () => {
      disposed = true;
      clearTimeout(introTimer);
      cancelAnimationFrame(roRaf);
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', finishDrag);
      renderer.domElement.removeEventListener('pointercancel', finishDrag);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('click', onCanvasClick);
      cleanupDragSheet();
      if (imgTweenRef.current) {
        imgTweenRef.current.kill();
        imgTweenRef.current = null;
      }
      gsap.killTweensOf(desktopGroup.scale);
      gsap.killTweensOf(mobileGroup.scale);
      activeFlips.forEach(item => {
        item.geomFront.dispose();
        item.geomBack.dispose();
        item.matFront.dispose();
        item.matBack.dispose();
        item.texFront.dispose();
        item.texBack.dispose();
      });
      disposableGeos.forEach(g => g.dispose());
      coverMat.dispose();
      stackMat.dispose();
      underlayMat.dispose();
      headbandMat.dispose();
      ribbonMat.dispose();
      deskShadowMat.dispose();
      mobShadowMat.dispose();
      leftPageMat.dispose();
      rightPageMat.dispose();
      mobilePageMat.dispose();
      paperBumpTex.dispose();
      paperColorTex.dispose();
      coverColorTex.dispose();
      coverBumpTex.dispose();
      edgeTexH.dispose();
      edgeTexV.dispose();
      shadowTex.dispose();
      leftTex.dispose();
      rightTex.dispose();
      mobileTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
    };
  }, [initialIndex, openTrigger, ensureProjectImages, repaintPages]);

  useEffect(() => {
    const onKey = e => {
      const lb = lightboxRef.current;
      if (lb) {
        const imgs = WORK[lb.projectIndex]?.images || [];
        if (e.key === 'Escape') {
          setLightbox(null);
        } else if (e.key === 'ArrowLeft' && imgs.length > 1) {
          setLightbox(prev =>
            prev ? { ...prev, galleryIndex: (prev.galleryIndex - 1 + imgs.length) % imgs.length } : null
          );
        } else if (e.key === 'ArrowRight' && imgs.length > 1) {
          setLightbox(prev =>
            prev ? { ...prev, galleryIndex: (prev.galleryIndex + 1) % imgs.length } : null
          );
        }
        return;
      }

      if (e.key === 'ArrowLeft') turnFnRef.current?.(stateRef.current.index - 1, 'prev');
      else if (e.key === 'ArrowRight') turnFnRef.current?.(stateRef.current.index + 1, 'next');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const lbProject = lightbox ? WORK[lightbox.projectIndex] : null;
  const lbImages = lbProject?.images || [];
  const lbSafeIdx = lbImages.length
    ? ((lightbox.galleryIndex % lbImages.length) + lbImages.length) % lbImages.length
    : 0;
  const lbActiveSrc = lbImages[lbSafeIdx] || null;

  const stepLightbox = delta => {
    if (!lbImages.length) return;
    setLightbox(prev =>
      prev
        ? {
            ...prev,
            galleryIndex: (prev.galleryIndex + delta + lbImages.length) % lbImages.length,
          }
        : null
    );
  };

  return (
    <div className="book-stage-3d" aria-label="Interactive 3D project book">
      <div ref={containerRef} className="book-canvas-wrap" />

      {lightbox && lbProject ? (
        <div
          className="book-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${lbProject.title} gallery`}
          onClick={() => setLightbox(null)}
        >
          <div className="book-lightbox-card" onClick={e => e.stopPropagation()}>
            <div className="book-lightbox-header">
              <div className="book-lightbox-meta">
                <span className="book-lightbox-badge">{lbProject.badge || 'Project'}</span>
                <h3 className="book-lightbox-title">{lbProject.title}</h3>
              </div>
              <div className="book-lightbox-actions">
                {lbImages.length > 1 ? (
                  <span className="book-lightbox-count">
                    Screen {lbSafeIdx + 1} / {lbImages.length}
                  </span>
                ) : null}
                <button
                  type="button"
                  className="book-lightbox-close"
                  onClick={() => setLightbox(null)}
                  aria-label="Close fullscreen preview"
                >
                  ✕
                </button>
              </div>
            </div>

            <div className="book-lightbox-stage">
              {lbImages.length > 1 ? (
                <button
                  type="button"
                  className="book-lightbox-nav book-lightbox-prev"
                  onClick={() => stepLightbox(-1)}
                  aria-label="Previous screenshot"
                >
                  ‹
                </button>
              ) : null}

              <div className="book-lightbox-frame">
                {lbActiveSrc ? (
                  <img
                    key={lbActiveSrc}
                    src={lbActiveSrc}
                    alt={`${lbProject.title} screenshot ${lbSafeIdx + 1}`}
                    className="book-lightbox-img"
                  />
                ) : null}
              </div>

              {lbImages.length > 1 ? (
                <button
                  type="button"
                  className="book-lightbox-nav book-lightbox-next"
                  onClick={() => stepLightbox(1)}
                  aria-label="Next screenshot"
                >
                  ›
                </button>
              ) : null}
            </div>

            {lbImages.length > 1 ? (
              <div className="book-lightbox-thumbs">
                {lbImages.map((src, idx) => (
                  <button
                    key={src}
                    type="button"
                    className={`book-lightbox-thumb${idx === lbSafeIdx ? ' is-active' : ''}`}
                    onClick={() => setLightbox(prev => (prev ? { ...prev, galleryIndex: idx } : null))}
                    aria-label={`View screenshot ${idx + 1}`}
                  >
                    <img src={src} alt="" />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
