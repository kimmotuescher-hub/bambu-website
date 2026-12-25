/* ==========================================================================
   Bambu 3D – original Three.js-Modell aus C:\Bambu\index.html (1:1 portiert)
   Pixel-Texturen, Rig, 9 Tiere und Animationen entsprechen der App.
   Three.js r160 (MIT-Lizenz) lokal eingebunden: assets/three.min.js
   ========================================================================== */
(function (global) {
  "use strict";
  if (!global.THREE) { console.error("Bambu3D: THREE wurde nicht geladen"); return; }
  const THREE = global.THREE;
  const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const WHITE = 0xf6f4ee, BLACK = 0x1d1d21, CREAM = 0xe9e6dc;

  const SHAPES = {
    panda: { scale: 1.25, rig: { legH: 0.7, lw: 0.65, bw: 1.7, bh: 1.4, bl: 2.0, hw: 1.5, hh: 1.25, hd: 1.2, hdrop: 0.35, hov: 0.3, ex: 0.42, ey: 0.08, my: -0.44, mzo: 0.3, mw: 0.8 } },
    pig: { scale: 1.5, rig: { legH: 0.55, lw: 0.5, bw: 1.3, bh: 1.15, bl: 1.8, hw: 1.1, hh: 1.0, hd: 1.0, hdrop: 0.3, hov: 0.35, ex: 0.3, ey: 0.1, my: -0.42, mzo: 0.1, mw: 0.6 } },
    cow: { scale: 1.05, rig: { legH: 1.15, lw: 0.5, bw: 1.5, bh: 1.35, bl: 2.1, hw: 1.05, hh: 1.0, hd: 0.95, hdrop: 0.35, hov: 0.35, ex: 0.3, ey: 0.1, my: -0.42, mzo: 0.27, mw: 0.8 } },
    sheep: { scale: 1.1, rig: { legH: 0.95, lw: 0.42, bw: 1.55, bh: 1.35, bl: 1.9, hw: 0.85, hh: 0.9, hd: 0.9, hdrop: 0.35, hov: 0.25, ex: 0.25, ey: 0.05, my: -0.3, mzo: 0.06, mw: 0.6 } },
    chicken: { scale: 1.2, pk: 0.6, sit: { bx: 0.1, hx: -0.1, leg: 0, arm: 0 },
      rig: { legH: 0.75, lw: 0.16, bw: 0.9, bh: 0.9, bl: 1.0, lx: 0.2, bz: 0, hw: 0.5, hh: 0.75, hd: 0.45, hdrop: -0.3, hov: 0.05, ex: 0.15, ey: 0.1, my: -0.3, mzo: 0.14, mw: 0.4, wing: true, wy: 0.6, wz: 0.4, tilt: -0.35 } },
    fox: { scale: 1.35, rig: { legH: 0.7, lw: 0.38, bw: 0.95, bh: 0.9, bl: 1.8, hw: 0.95, hh: 0.8, hd: 0.8, hdrop: 0.2, hov: 0.3, ex: 0.26, ey: 0.08, my: -0.3, mzo: 0.42, mw: 0.5 } },
    cat: { scale: 1.4, rig: { legH: 0.75, lw: 0.28, bw: 0.8, bh: 0.8, bl: 1.6, hw: 0.85, hh: 0.8, hd: 0.75, hdrop: 0.15, hov: 0.25, ex: 0.24, ey: 0.06, my: -0.26, mzo: 0.13, mw: 0.5, ty: 0.5 } },
    pilz: { scale: 1.1, pk: 0.2, sh: [0.9, 0.9], sit: { bx: 0, hx: 0, ry: -0.15, leg: 0, arm: 0 },
      rig: { upright: true, legH: 0.5, lw: 0.35, bw: 0.9, bh: 0.6, bl: 1.2, hz: 0.2, bz: -0.2, fzm: 0.2, lx: 0.22, hw: 1.7, hh: 0.8, hd: 1.7, ex: 0.35, ey: -0.05, my: -0.25, mzo: 0, mw: 0.8 } },
    axolotl: { scale: 1.2, sh: [1.4, 1.2], sit: { bx: -0.8, hx: 0.7, leg: -0.8, arm: 0.4 },
      rig: { legH: 0.4, lw: 0.3, bw: 1.1, bh: 0.7, bl: 1.7, hw: 1.6, hh: 0.8, hd: 1.0, hdrop: 0.25, hov: 0.3, ex: 0.45, ey: 0.1, my: -0.2, mzo: 0.03, mw: 0.7, ty: 0.25 } },
  };

  function createViewer(canvas, options) {
    options = options || {};
    const bi = (de, en) => (global.BambuI18N ? global.BambuI18N.getLang() : "de") === "de" ? de : en;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2));
    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(30, 560 / 440, 0.1, 100);
    const camBase = options.camera || { pos: [0, 2.55, 10.2], look: [0, 1.85, 0] };
    cam.position.set(...camBase.pos); cam.lookAt(...camBase.look);
    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(3, 8, 6); scene.add(sun);
    const fill = new THREE.DirectionalLight(0x8ff7b4, 0.45); fill.position.set(-5, 3, -4); scene.add(fill);

    /* ---------- Boden / Plattform (Bambu-Style, dezent) ---------- */
    if (options.floor !== false) {
      const fc = document.createElement("canvas"); fc.width = fc.height = 64;
      const fg = fc.getContext("2d");
      for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
        fg.fillStyle = (x + y) % 2 === 0 ? "rgba(126,242,160,0.10)" : "rgba(126,242,160,0.03)";
        fg.fillRect(x * 8, y * 8, 8, 8);
        fg.strokeStyle = "rgba(126,242,160,0.10)"; fg.lineWidth = 0.5;
        fg.strokeRect(x * 8 + .25, y * 8 + .25, 7.5, 7.5);
      }
      const ft = new THREE.CanvasTexture(fc);
      ft.magFilter = ft.minFilter = THREE.NearestFilter; ft.colorSpace = THREE.SRGBColorSpace;
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 10),
        new THREE.MeshBasicMaterial({ map: ft, transparent: true, depthWrite: false }));
      floor.rotation.x = -Math.PI / 2; floor.position.y = -0.01;
      scene.add(floor);
    }
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24),
      new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.24 }));
    shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.02; shadow.scale.set(1, 1.3, 1); scene.add(shadow);

    /* ---------- Pixel-Texturen (Minecraft-Stil, 1 Pixel = 0.1 Einheiten) ---------- */
    const PXU = 0.1;
    const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
    const hx = n => '#' + (n & 0xffffff).toString(16).padStart(6, '0');
    const shade = (c, k) => { const f = v => Math.max(0, Math.min(255, Math.round(v * k))); return (f((c >> 16) & 255) << 16) | (f((c >> 8) & 255) << 8) | f(c & 255); };
    const mkTex = cv => { const t = new THREE.CanvasTexture(cv); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; };
    let texSeed = 1;
    function tex(w, h, base, draw, o = {}) {
      const cw = Math.max(1, Math.round(w / PXU)), ch = Math.max(1, Math.round(h / PXU));
      const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
      const g = cv.getContext('2d'), r = rng(texSeed += 7919), nz = o.noise ?? 0.07;
      for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) { g.fillStyle = hx(shade(base, 1 + (r() - 0.5) * nz * 2)); g.fillRect(x, y, 1, 1); }
      const px = (x, y, c) => { if (x >= 0 && y >= 0 && x < cw && y < ch) { g.fillStyle = hx(c); g.fillRect(Math.round(x), Math.round(y), 1, 1); } };
      const rect = (x, y, w2, h2, c) => { for (let j = 0; j < h2; j++) for (let i = 0; i < w2; i++) px(x + i, y + j, c); };
      const blobs = (n, c, rmin, rmax) => {
        for (let k = 0; k < n; k++) {
          const cx = r() * cw, cy = r() * ch, rr = rmin + r() * (rmax - rmin);
          for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) if ((x - cx) ** 2 + (y - cy) ** 2 < rr * rr * (0.75 + r() * 0.5)) px(x, y, shade(c, 1 + (r() - 0.5) * nz * 2));
        }
      };
      if (draw) draw({ px, rect, blobs, w: cw, h: ch, r });
      if (o.flip) { const c2 = document.createElement('canvas'); c2.width = cw; c2.height = ch; const g2 = c2.getContext('2d'); g2.translate(cw, 0); g2.scale(-1, 1); g2.drawImage(cv, 0, 0); return mkTex(c2); }
      return mkTex(cv);
    }
    const mat = c => new THREE.MeshLambertMaterial({ color: c });
    const box = (w, h, d, c, x, y, z, p) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c)); m.position.set(x, y, z); p && p.add(m); return m; };
    const piv = (x, y, z, p) => { const g = new THREE.Group(); g.position.set(x, y, z); p && p.add(g); return g; };
    function sbox(w, h, d, spec, x, y, z, p) {
      const s = typeof spec === 'number' ? { c: spec } : spec;
      const f = (k, fn, wd, hd, flip) => new THREE.MeshLambertMaterial({ map: tex(wd, hd, s[k + 'c'] ?? s.c, fn, { noise: s.n, flip }) });
      const mats = [f('side', s.side, d, h), f('side', s.side, d, h, true), f('top', s.top, w, d), f('bottom', s.bottom, w, d), f('front', s.front, w, h), f('back', s.back, w, h)];
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); m.position.set(x, y, z); p && p.add(m); return m;
    }
    const foot = c => ({ rect, w, h }) => rect(0, h - 2, w, 2, shade(c, 0.55));
    const disposeG = g => g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); } });

    /* ---------- Tier-Rig: gleiches Skelett wie in der App ---------- */
    const root = piv(0, 0, 0, scene), rollP = piv(0, 1, 0, root), model = piv(0, -1, 0, rollP), bodyP = piv(0, 0.9, -0.9, model);
    const tail = piv(0, 0.45, -0.1, bodyP);
    const fl = piv(0.5, 0, 1.4, bodyP), fr = piv(-0.5, 0, 1.4, bodyP), bl = piv(0.5, 0.9, -0.9, model), br = piv(-0.5, 0.9, -0.9, model);
    const headP = piv(0, 0.5, 1.9, bodyP), eyeL = piv(0.33, 0.3, 1.15, headP), eyeR = piv(-0.33, 0.3, 1.15, headP);
    const mouth = box(0.3, 0.06, 0.06, BLACK, 0, -0.26, 1.41, headP);
    const blushMat = new THREE.MeshBasicMaterial({ color: 0xff8fa6, transparent: true, opacity: 0 });
    const blushM = [];
    for (let i = 0; i < 2; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.04), blushMat); headP.add(b); blushM.push(b); }
    const bamboo = piv(0.5, -0.85, 0.3, fr); bamboo.visible = false;

    const SK = {};
    const B = (k, p) => { const g = piv(0, 0, 0, p); SK[k] = g; return g; };
    const G = {
      eyes: (sc, pu, w = 0.16, h = 0.2, pw = 0.62) => {
        for (const [k, e] of [['eL', eyeL], ['eR', eyeR]]) {
          const g = B(k, e);
          if (sc != null) box(w, h, 0.04, sc, 0, 0, 0, g);
          box(sc != null ? w * pw : w, sc != null ? h * 0.78 : h, 0.05, pu, 0, 0, 0.005, g);
          box(w * 0.28, w * 0.28, 0.06, 0xffffff, -w * 0.18, h * 0.2, 0.01, g);
        }
      },
      legs: fn => { for (const [k, p, s] of [['fl', fl, 1], ['fr', fr, -1], ['bl', bl, 1], ['br', br, -1]]) fn(B(k, p), s, k[0] === 'f'); },
      std: (c, w) => { const H = AN.rig.legH; G.legs(g => sbox(w, H, w, { c, n: 0.06, bottomc: shade(c, 0.6), front: foot(c), side: foot(c), back: foot(c) }, 0, -H / 2, 0, g)); },
      body: (R, spec, p) => sbox(R.bw, R.bh, R.bl, spec, 0, R.bh / 2 - 0.1, R.bl / 2 - 0.1, p),
      head: (R, spec, p) => sbox(R.hw, R.hh, R.hd, spec, 0, 0, R.hd / 2 - 0.15, p),
    };

    const BUILDERS = {
      panda() {
        const R = AN.rig, BK = 0x1d1d21, PK = 0xffb3c1, hf = R.hf;
        const band = ({ rect, px, r, w }) => { rect(0, 11, w, 6, BK); for (let x = 0; x < w; x++) { if (r() < 0.5) px(x, 10, BK); if (r() < 0.5) px(x, 17, BK); } };
        const sideBand = ({ rect, px, r, h }) => { rect(3, 0, 7, h - 3, BK); for (let y = 0; y < h - 3; y++) { if (r() < 0.5) px(2, y, BK); if (r() < 0.5) px(10, y, BK); } for (let x = 3; x < 10; x++) if (r() < 0.5) px(x, h - 3, BK); };
        G.body(R, { c: WHITE, n: 0.03, top: band, side: sideBand, bottomc: 0xe4e4e0 }, B('body', bodyP));
        sbox(0.4, 0.4, 0.3, { c: WHITE, n: 0.03 }, 0, 0, -0.15, B('tail', tail));
        G.std(0x26262b, R.lw); G.eyes(0xffffff, 0x15151a, 0.17, 0.2);
        const hd = B('head', headP), ex = Math.round((R.hw / 2 - R.ex) / 0.1), ey = Math.round((R.hh / 2 - R.ey) / 0.1);
        const patch = ({ rect, w }) => { for (const [dy, a, b] of [[-2, -2, 2], [-1, -3, 2], [0, -3, 2], [1, -3, 2], [2, -2, 2], [3, -2, 1]]) { rect(ex + a, ey + dy, b - a + 1, 1, BK); rect(w - 1 - (ex + b), ey + dy, b - a + 1, 1, BK); } };
        G.head(R, { c: WHITE, n: 0.03, bottomc: 0xdcdcd8, front: g => { patch(g); for (const x of [1, 2]) { g.px(x, ey + 4, PK); g.px(g.w - 1 - x, ey + 4, PK); } } }, hd);
        for (const s of [1, -1]) sbox(0.42, 0.42, 0.22, { c: BK, front: ({ rect }) => rect(1, 1, 2, 2, 0x55555c) }, 0.6 * s, R.hh / 2 + 0.02, 0.05, hd);
        sbox(0.6, 0.35, 0.35, { c: 0xe4e0d6, n: 0.03 }, 0, -0.28, hf + 0.12, hd); box(0.28, 0.16, 0.08, BK, 0, -0.16, hf + 0.31, hd);
      },
      pig() {
        const R = AN.rig, P1 = 0xf3a8a6, P2 = 0xe99694, PK = 0xe58a8a, NO = 0x9c5a5a, hf = R.hf;
        const skin = ({ blobs }) => { blobs(4, 0xf8bdba, 1.5, 3); blobs(3, 0xe58f8d, 1, 2); };
        G.body(R, { c: P1, n: 0.04, top: skin, side: skin, bottomc: P2 }, B('body', bodyP));
        sbox(0.18, 0.18, 0.18, { c: P2 }, 0, 0.05, 0, B('tail', tail));
        G.std(P2, R.lw); G.eyes(0xffffff, 0x3a2440, 0.18, 0.22);
        const hd = B('head', headP);
        G.head(R, { c: P1, n: 0.04, front: ({ px, w, h }) => { for (const x of [1, 2]) for (const y of [h - 3, h - 2]) { px(x, y, PK); px(w - 1 - x, y, PK); } } }, hd);
        sbox(0.5, 0.38, 0.3, { c: 0xf8bdba, front: ({ rect, w }) => { rect(1, 1, 1, 2, NO); rect(w - 2, 1, 1, 2, NO); } }, 0, -0.2, hf + 0.1, hd);
        for (const s of [1, -1]) sbox(0.3, 0.3, 0.1, { c: P2, front: ({ px }) => px(1, 1, PK) }, (R.hw / 2 - 0.12) * s, R.hh / 2 + 0.02, 0, hd);
      },
      cow() {
        const R = AN.rig, BR = 0x5e4129, WH = 0xdcd8d0, ROSA = 0xd88f88, hf = R.hf;
        const spots = n => ({ blobs }) => blobs(n, WH, 2.5, 4.5);
        G.body(R, { c: BR, n: 0.05, top: spots(3), side: spots(2), bottomc: 0x4b3321 }, B('body', bodyP));
        sbox(0.5, 0.3, 0.5, { c: 0xe8a6a0, n: 0.04 }, 0, -0.2, R.bl * 0.35, SK.body);
        sbox(0.12, 0.9, 0.12, { c: BR }, 0, -0.45, -0.1, B('tail', tail)); sbox(0.18, 0.2, 0.18, { c: 0x2f1f12 }, 0, -0.95, -0.1, SK.tail);
        G.std(0x4b3321, R.lw); G.eyes(0xffffff, 0x111111, 0.15, 0.18);
        const hd = B('head', headP);
        G.head(R, { c: BR, n: 0.05, top: ({ rect, w, h }) => rect(Math.floor(w / 2) - 1, Math.floor(h / 2), 3, Math.ceil(h / 2), WH),
          front: ({ rect, px, w }) => { rect(Math.floor(w / 2) - 1, 0, 3, 5, WH); for (const x of [1, 2]) { px(x, 8, ROSA); px(w - 1 - x, 8, ROSA); } } }, hd);
        sbox(0.8, 0.45, 0.3, { c: 0xe9d3c4, front: ({ rect, w }) => { rect(2, 2, 1, 2, 0x7a5548); rect(w - 3, 2, 1, 2, 0x7a5548); } }, 0, -0.22, hf + 0.1, hd);
        for (const s of [1, -1]) { sbox(0.14, 0.3, 0.14, { c: 0x6f6f72 }, (R.hw / 2 + 0.04) * s, R.hh / 2 - 0.05, 0, hd); sbox(0.42, 0.15, 0.22, { c: BR, front: ({ rect }) => rect(1, 0, 2, 1, ROSA) }, (R.hw / 2 + 0.2) * s, R.hh / 2 - 0.2, 0, hd); }
      },
      sheep() {
        const R = AN.rig, hf = R.hf;
        const wool = ({ rect, w, h, r }) => { for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const v = r(); if (v < 0.22) rect(x, y, 2, 2, 0xe2e0d8); else if (v > 0.86) rect(x, y, 2, 2, 0xffffff); } };
        const WF = { top: wool, bottom: wool, side: wool, front: wool, back: wool }, WL = 0xf0efe8, TAN = 0xdcc4a6, PKK = 0xf0a0a8;
        G.body(R, { c: WL, n: 0.03, ...WF }, B('body', bodyP)); sbox(0.35, 0.35, 0.35, { c: WL, ...WF }, 0, 0, -0.2, B('tail', tail));
        G.std(0x7d5f4e, R.lw); G.eyes(0xffffff, 0x2a2018, 0.15, 0.18);
        const hd = B('head', headP);
        G.head(R, { c: TAN, n: 0.04, front: ({ px, w, h }) => { for (const x of [1, 2]) for (const y of [h - 3, h - 2]) { px(x, y, PKK); px(w - 1 - x, y, PKK); } } }, hd);
        sbox(R.hw + 0.12, 0.3, R.hd * 0.85, { c: WL, ...WF }, 0, R.hh / 2 - 0.05, R.hd / 2 - 0.2, hd); sbox(0.28, 0.18, 0.08, { c: PKK }, 0, -0.15, hf + 0.03, hd);
        for (const s of [1, -1]) sbox(0.4, 0.15, 0.22, { c: TAN, front: ({ rect }) => rect(1, 0, 2, 1, PKK) }, (R.hw / 2 + 0.2) * s, 0.05, 0, hd);
      },
      chicken() {
        const R = AN.rig, FE = 0xdedcd6, PKK = 0xf5a0a8, hf = R.hf;
        const rows = ({ rect, w, h }) => { for (let y = 2; y < h; y += 3) rect(0, y, w, 1, FE); };
        G.body(R, { c: 0xf5f5f2, n: 0.03, side: rows, back: rows, bottomc: 0xe8e8e4 }, B('body', bodyP));
        sbox(0.4, 0.4, 0.28, { c: 0xf0f0ec, n: 0.03 }, 0, 0.1, -0.1, B('tail', tail));
        G.legs((g, s, front) => {
          if (front) sbox(0.1, 0.55, 0.75, { c: 0xe9e9e5, n: 0.03, side: rows }, 0, -0.27, 0, g);
          else { sbox(0.16, R.legH, 0.16, { c: 0xf5dd7e }, 0, -R.legH / 2, 0, g); sbox(0.4, 0.05, 0.36, { c: 0xf2d96b }, 0, -R.legH + 0.025, 0.1, g); }
        });
        G.eyes(null, 0x111111, 0.13, 0.17);
        const hd = B('head', headP);
        G.head(R, { c: 0xf6f6f3, n: 0.03 }, hd);
        sbox(0.34, 0.18, 0.3, { c: 0xd9a23a, topc: 0xe6b84a, front: ({ px }) => { px(1, 1, 0x7a5518); px(2, 1, 0x7a5518); } }, 0, -0.08, hf + 0.1, hd);
        sbox(0.14, 0.25, 0.08, { c: 0xd81f1f }, 0, -0.3, hf + 0.04, hd); sbox(0.1, 0.22, 0.38, { c: 0xd81f1f }, 0, R.hh / 2 + 0.06, 0.1, hd);
      },
      fox() {
        const R = AN.rig, OR = 0xe27b22, WH = 0xf6f1e8, DK = 0x2a2220, hf = R.hf;
        const fur = n => ({ blobs }) => { blobs(n, 0xf29a3c, 1.5, 2.5); blobs(2, 0xc4601a, 1, 2); };
        const belly = ({ rect, px, w, h, r }) => { rect(0, h - 3, w, 3, WH); for (let x = 0; x < w; x++) if (r() < 0.5) px(x, h - 4, WH); };
        G.body(R, { c: OR, n: 0.05, top: fur(3), side: g => { fur(2)(g); belly(g); }, bottomc: WH }, B('body', bodyP));
        sbox(0.55, 0.55, 1.2, { c: OR, n: 0.05, top: fur(3), bottomc: 0xc4601a }, 0, 0, -0.65, B('tail', tail)); sbox(0.58, 0.58, 0.4, { c: WH }, 0, 0, -1.25, SK.tail);
        G.legs(g => { const H = R.legH; sbox(R.lw, H * 0.55, R.lw, { c: OR, n: 0.05 }, 0, -H * 0.275, 0, g); sbox(R.lw - 0.03, H * 0.5, R.lw - 0.03, { c: DK }, 0, -H * 0.75, 0, g); });
        G.eyes(0xfffdf5, 0x1a1210, 0.15, 0.19);
        const hd = B('head', headP);
        G.head(R, { c: OR, n: 0.05, side: ({ rect, w, h }) => rect(0, h - 4, Math.round(w * 0.7), 4, WH),
          front: ({ rect, w, h }) => { for (let y = h - 3; y < h; y++) { const k = y - (h - 4); rect(0, y, k + 1, 1, WH); rect(w - k - 1, y, k + 1, 1, WH); } } }, hd);
        sbox(0.4, 0.28, 0.55, { c: WH }, 0, -0.18, hf + 0.2, hd); box(0.18, 0.13, 0.1, DK, 0, -0.08, hf + 0.5, hd);
        for (const s of [1, -1]) { sbox(0.36, 0.5, 0.12, { c: OR, front: ({ rect }) => rect(1, 1, 2, 3, WH) }, 0.3 * s, R.hh / 2 + 0.2, 0, hd); box(0.36, 0.14, 0.14, DK, 0.3 * s, R.hh / 2 + 0.43, 0, hd); }
      },
      cat() {
        const R = AN.rig, WH = 0xf2f2f0, GY = 0x7c7f84, DG = 0x55585c, PN = 0xe58a8a, PKK = 0xf0a0a8, hf = R.hf;
        const patches = n => ({ blobs }) => { blobs(n, GY, 2.5, 4.5); blobs(2, DG, 1.2, 2); };
        G.body(R, { c: WH, n: 0.03, top: patches(3), side: patches(2) }, B('body', bodyP));
        sbox(0.16, 0.16, 1.2, { c: GY, n: 0.04, top: ({ rect, w, h }) => { for (let i = 1; i < h; i += 3) rect(0, i, w, 1, DG); },
          side: ({ rect, w, h }) => { for (let i = 1; i < w; i += 3) rect(i, 0, 1, h, DG); } }, 0, 0, -0.6, B('tail', tail));
        sbox(0.16, 0.6, 0.16, { c: DG }, 0, 0.3, -1.12, SK.tail);
        G.legs((g, s, front) => { const H = R.legH; sbox(R.lw, H * 0.85, R.lw, { c: WH, n: 0.03 }, 0, -H * 0.425, 0, g); sbox(R.lw + 0.02, H * 0.2, R.lw + 0.02, { c: front ? WH : DG }, 0, -H * 0.9, 0, g); });
        G.eyes(0x9ad14b, 0x15151a, 0.17, 0.21, 0.34);
        const hd = B('head', headP);
        G.head(R, { c: WH, n: 0.03, topc: GY, backc: GY, side: ({ rect, w }) => rect(0, 0, w, 3, GY),
          front: ({ rect, px, r, w, h }) => { rect(0, 0, w, 3, GY); for (let x = 0; x < w; x++) if (r() < 0.5) px(x, 3, GY); rect(w - 4, 3, 4, 3, GY); for (const x of [1, 2]) { px(x, h - 3, PKK); px(w - 1 - x, h - 3, PKK); } } }, hd);
        sbox(0.4, 0.25, 0.2, { c: 0xfafaf8 }, 0, -0.16, hf + 0.05, hd); box(0.12, 0.08, 0.05, PN, 0, -0.08, hf + 0.17, hd);
        for (const s of [1, -1]) { sbox(0.3, 0.4, 0.12, { c: DG, front: ({ rect }) => rect(1, 1, 1, 2, PKK) }, 0.26 * s, R.hh / 2 + 0.15, 0, hd); box(0.4, 0.025, 0.025, 0xbfc2c6, 0.42 * s, -0.12, hf + 0.1, hd); }
      },
      pilz() {
        const R = AN.rig, CAP = 0x7a4fb5, SPOT = 0xf3d34a, STALK = 0xf1e6cf, SHD = 0xd9c9a8, PKK = 0xffa0b8;
        const stalk = ({ blobs }) => blobs(3, SHD, 1, 2);
        G.body(R, { c: STALK, n: 0.04, top: stalk, side: stalk, front: stalk, back: stalk }, B('body', bodyP)); B('tail', tail);
        G.legs(g => sbox(R.lw, R.legH, R.lw, { c: SHD, n: 0.05, bottomc: 0xb8a581 }, 0, -R.legH / 2, 0, g));
        G.eyes(0xffffff, 0x2a1f3d, 0.2, 0.24);
        const hd = B('head', headP), spots = n => ({ blobs }) => blobs(n, SPOT, 1.2, 2.2);
        G.head(R, { c: CAP, n: 0.05, top: spots(7), side: spots(3), back: spots(3), bottomc: 0xe8dcc0,
          front: ({ px, w, h, blobs }) => { blobs(2, SPOT, 1, 1.6); for (const x of [3, 4]) { px(x, 6, PKK); px(w - 1 - x, 6, PKK); } } }, hd);
        sbox(R.hw + 0.12, 0.1, R.hd + 0.12, { c: 0xe8dcc0, n: 0.04 }, 0, -R.hh / 2 + 0.05, R.hd / 2 - 0.15, hd);
        sbox(0.1, 0.3, 0.1, { c: 0x5fae3a }, 0, R.hh / 2 + 0.12, R.hd / 2 - 0.15, hd); sbox(0.3, 0.06, 0.18, { c: 0x6fc447 }, 0.17, R.hh / 2 + 0.27, R.hd / 2 - 0.15, hd);
      },
      axolotl() {
        const R = AN.rig, PK = 0xf7a8c4, LT = 0xffc4d9, DKP = 0xe58db0, RD = 0xe0607e, SM = 0xb04a68, CH = 0xff7f9f;
        const spots = ({ blobs }) => { blobs(3, DKP, 1, 2); blobs(2, LT, 1.5, 3); };
        G.body(R, { c: PK, n: 0.04, top: spots, side: spots, bottomc: LT }, B('body', bodyP));
        sbox(0.12, 0.5, 1.0, { c: PK, n: 0.04, side: ({ blobs }) => blobs(2, DKP, 1, 2) }, 0, 0, -0.55, B('tail', tail));
        G.std(0xf19ab8, R.lw); G.eyes(null, 0x1a1a22, 0.18, 0.22);
        const hd = B('head', headP);
        G.head(R, { c: PK, n: 0.04, bottomc: LT, front: ({ rect, px, w, h }) => { const m = Math.floor(w / 2); rect(m - 2, h - 3, 5, 1, SM); px(m - 3, h - 4, SM); px(m + 3, h - 4, SM); for (const x of [1, 2]) { px(x, h - 4, CH); px(w - 1 - x, h - 4, CH); } } }, hd);
        for (const s of [1, -1]) for (const y of [0.22, 0, -0.22]) { sbox(0.4, 0.1, 0.1, { c: RD, n: 0.05 }, (R.hw / 2 + 0.15) * s, y, 0.05, hd); sbox(0.12, 0.14, 0.1, { c: 0xff9db6 }, (R.hw / 2 + 0.38) * s, y, 0.05, hd); }
      },
    };

    const META = {
      panda: { mc: BLACK, pk: 1, sh: [1, 1], food: [0x7fb44a, 1.5, 0.22, 0.22, 0x3f8a2b], foodE: '🎋', eat: () => bi('Mampf mampf…', 'Munch munch…'), hi: () => [bi('Hallo!', 'Hello!'), 'Hi hi!', bi('Na, du?', 'Hey, you!')], pet: () => ['Hihi!', bi('Das kitzelt!', 'That tickles!'), bi('Mehr davon!', 'More of that!')] },
      pig: { mc: BLACK, pk: 1, sh: [1, 1], food: [0xf39c12, 1.0, 0.2, 0.2, 0x3f8a2b], foodE: '🥕', eat: () => bi('Oink! Karotte!', 'Oink! Carrot!'), hi: () => ['Oink!', bi('Hallo, hast du Snacks?', 'Hello, got any snacks?')], pet: () => ['Oink oink!', bi('Kraul mich weiter…', 'Keep scratching me…')] },
      cow: { mc: BLACK, pk: 1, sh: [1, 1], food: [0xd9b44a, 1.2, 0.14, 0.14, 0x8a6a20], foodE: '🌾', eat: () => bi('Wiederkäu… mampf.', 'Chewing the cud… munch.'), hi: () => [bi('Muh.', 'Moo.'), bi('Na, alles im grünen Bereich?', 'Hey, everything in the green?')], pet: () => [bi('Muuh, das tut gut.', 'Moooo, that feels good.')] },
      sheep: { mc: BLACK, pk: 1, sh: [1, 1], food: [0x6fae3a, 0.9, 0.18, 0.5, 0x4f8a2b], foodE: '🌿', eat: () => bi('Mäh… Gras…', 'Baa… grass…'), hi: () => [bi('Mäh…', 'Baa…'), bi('Oh, hallo… *gähn*', 'Oh, hello… *yawn*')], pet: () => [bi('Määäh, so flauschig!', 'Baaaa, so fluffy!')] },
      chicken: { mc: 0xb06010, pk: 1, sh: [1, 1], my: -0.15, mz: 1.48, food: [0x7a5c2e, 0.3, 0.1, 0.3, 0x5a3f1e], foodE: '🌾', eat: () => bi('Pick pick pick!', 'Peck peck peck!'), hi: () => [bi('Gack!', 'Cluck!'), bi('Oh! Du! Hallo!', 'Oh! You! Hello!')], pet: () => [bi('Gack gack gack!', 'Cluck cluck cluck!')] },
      fox: { mc: 0x2a1f1a, pk: 1, sh: [1, 1], my: -0.3, mz: 1.55, food: [0xc0392b, 0.25, 0.25, 0.25, 0x3f8a2b], foodE: '🍓', eat: () => bi('Süsse Beeren – mein Geheimvorrat!', 'Sweet berries – my secret stash!'), hi: () => [bi('Na, wen haben wir denn da?', 'Well, who do we have here?')], pet: () => [bi('Hehe, du kriegst mich nicht.', 'Hehe, you can’t catch me.')] },
      cat: { mc: 0x6b3a3a, pk: 1, sh: [1, 1], my: -0.28, mz: 1.36, food: [0x7fa6c9, 0.6, 0.15, 0.3, 0xd0d0d0], foodE: '🐟', eat: () => bi('Fisch. Endlich was Vernünftiges.', 'Fish. Finally something sensible.'), hi: () => [bi('Miau. Was willst du?', 'Meow. What do you want?')], pet: () => [bi('Lass das… na gut, ein bisschen.', 'Stop that… fine, a little.')] },
      pilz: { mc: 0x4a2f6b, pk: 0.2, sh: [0.9, 0.9], sit: { bx: 0, hx: 0, ry: -0.15, leg: 0, arm: 0 }, food: [0xf6e27a, 0.3, 0.3, 0.3, 0x3f8a2b], foodE: '💧', eat: () => bi('Mjam… Tautropfen!', 'Yum… dewdrops!'), hi: () => [bi('Puff! Hallo!', 'Poof! Hello!')], pet: () => [bi('Puff! …das ist schön.', 'Poof! …that’s nice.')] },
      axolotl: { mc: 0xb04a68, pk: 1, sh: [1.4, 1.2], sit: { bx: -0.8, hx: 0.7, leg: -0.8, arm: 0.4 }, my: -0.25, mz: 1.13, food: [0xd88a8a, 0.7, 0.14, 0.14, 0xb04a68], foodE: '🐛', eat: () => bi('Blubb! Leckerer Wurm!', 'Blub! Yummy worm!'), hi: () => [bi('Blubb! Hallo!', 'Blub! Hello!')], pet: () => [bi('Blubb blubb, wie schön!', 'Blub blub, how lovely!')] },
    };

    let animalId = 'panda', AN = null;
    function applyRig(R) {
      const up = !!R.upright, hz = R.hz ?? (-R.bl / 2 + 0.1), lx = R.lx ?? (R.bw / 2 - R.lw / 2 - 0.05), hf = R.hd - 0.15;
      R.hf = hf; R.lxx = lx;
      bodyP.position.set(0, R.legH, hz);
      bl.position.set(lx, R.legH, R.bz ?? hz + 0.3); br.position.set(-lx, R.legH, R.bz ?? hz + 0.3);
      if (up) {
        model.add(fl, fr); fl.position.set(lx, R.legH, R.fzm); fr.position.set(-lx, R.legH, R.fzm);
        headP.position.set(0, hz + R.hd / 2 - 0.15, R.bl - 0.1 + R.hh / 2 - 0.05);
      } else {
        bodyP.add(fl, fr);
        const fx = R.wing ? R.bw / 2 + 0.05 : lx, fy = R.wing ? R.wy : 0, fz = R.wing ? R.wz : R.bl - 0.1 - R.lw / 2 - 0.1;
        fl.position.set(fx, fy, fz); fr.position.set(-fx, fy, fz);
        headP.position.set(0, R.bh - 0.1 - R.hdrop, R.bl + 0.05 - (R.hov ?? 0.3));
      }
      tail.position.set(0, R.ty ?? R.bh - 0.4, -0.1);
      eyeL.position.set(R.ex, R.ey, hf + 0.04); eyeR.position.set(-R.ex, R.ey, hf + 0.04);
      mouth.position.set(0, R.my, hf + (R.mzo ?? 0.03)); mouth.scale.x = R.mw ?? 1;
      blushM[0].position.set(R.hw / 2 - 0.25, R.ey - 0.3, hf + 0.01); blushM[1].position.set(-(R.hw / 2 - 0.25), R.ey - 0.3, hf + 0.01);
    }
    function buildAnimal(id) {
      for (const k in SK) { disposeG(SK[k]); SK[k].parent.remove(SK[k]); delete SK[k]; }
      animalId = SHAPES[id] ? id : 'panda';
      AN = { ...SHAPES[animalId], ...META[animalId], rig: { tilt: 0, ...SHAPES[animalId].rig } };
      const R = AN.rig; applyRig(R);
      AN.sitP = { bx: -1.15, hx: 1.05, ry: -(R.legH - R.lw * 0.5 - 0.05) * AN.scale, leg: -1.4, arm: 0.6, ...AN.sit };
      AN.sleepY = Math.max(R.bw, R.hw) * AN.scale / 2 - 1;
      BUILDERS[animalId]();
      mouth.material.color.set(AN.mc);
      bamboo.clear(); const f = AN.food;
      bamboo.position.set(R.lxx, R.wing ? -0.5 : -(R.legH - 0.05), 0.3);
      box(f[1], f[2], f[3], f[0], 0, 0, 0, bamboo); box(0.08, f[2] * 1.5, f[3] * 1.5, f[4] || 0x4f8a2b, -f[1] * 0.3, 0, 0, bamboo);
    }

    /* ---------- Emotes (wie in der App) ---------- */
    const texCache = {};
    const emoTex = e => texCache[e] || (texCache[e] = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 128;
      const x = c.getContext('2d'); x.font = '92px "Segoe UI Emoji","Apple Color Emoji",sans-serif';
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 64, 70);
      return new THREE.CanvasTexture(c);
    })());
    const emotes = [], tmpV = new THREE.Vector3();
    function emote(e) {
      headP.getWorldPosition(tmpV);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: emoTex(e), transparent: true, depthTest: false }));
      sp.scale.set(0.9, 0.9, 1); sp.position.set(tmpV.x + rnd(-0.5, 0.5), tmpV.y + 1.1, 1.5);
      sp.userData = { t: 0, life: 2.2, vx: rnd(-0.3, 0.3) };
      scene.add(sp); emotes.push(sp);
    }

    /* ---------- Zustände & Pose (Original-Mathematik) ---------- */
    const REST = { rootY: 0, yaw: 0, bodyX: 0, headX: 0, headY: 0, headZ: 0, fl: 0, fr: 0, bl: 0, br: 0, flZ: 0, frZ: 0,
      rollX: 0, rollZ: 0, sy: 1, mouth: 0, tail: 0, eye: 1, blush: 0 };
    const P = { ...REST };
    const RATE = { yaw: 5, rollZ: 6, rootY: 12, mouth: 18, eye: 20, sy: 16, bodyX: 8 };
    let st = 'idle', ts = 0, dur = 3, dir = 1, clock = 0, w = 0, once = {};
    let blinkT = 0, nextBlink = 2, danceT = 0, zzzT = 0;
    let orbitYaw = 0, targetYaw = 0, orbitPitch = 0, targetPitch = 0;
    const EMOTES = { pet: ['❤️', '💖'], dance: ['🎵', '🎶', '✨'], eat: ['🎋', '😋'], sleep: ['💤'] };

    function go(s, d = 3) {
      st = s; ts = 0; dur = d; once = {};
      bamboo.visible = s === 'eat';
      if (['roll', 'backflip', 'moonwalk', 'sneak'].includes(s)) dir = pick([-1, 1]);
      if (s === 'eat') emote(AN.foodE);
      if (s === 'wave') emote('✨');
      if (s === 'spin') emote('💫');
      if (s === 'jump') emote('⬆️');
      if (s === 'cheer') emote('🎉');
      if (options.onState) options.onState(s, AN);
    }
    function pose(dt) {
      const t = ts, T = { ...REST };
      const sit = () => { const S = AN.sitP; T.bodyX = S.bx; T.headX = S.hx; T.rootY = S.ry; T.bl = T.br = S.leg; T.fl = T.fr = S.arm; };
      T.sy = 1 + Math.sin(clock * 2.2) * 0.012;
      T.tail = Math.sin(clock * 3) * 0.25;
      T.headY = Math.sin(clock * 0.6) * 0.35;
      T.headX = Math.sin(clock * 0.9) * 0.06;

      switch (st) {
        case 'sit': sit(); T.headY *= 0.7; break;
        case 'walk': {
          w += dt * 9; const s = Math.sin(w) * 0.75;
          T.fl = s; T.br = s; T.fr = -s; T.bl = -s;
          T.rootY = Math.abs(Math.sin(w)) * 0.1; T.yaw = dir * Math.PI / 2;
          T.rollZ = Math.sin(w) * 0.04; T.headY = Math.sin(w * 0.5) * 0.15; break;
        }
        case 'wave': sit(); T.fr = -1.25; T.frZ = -0.5 + Math.sin(t * 12) * 0.45; T.headZ = 0.15; T.mouth = 0.15; break;
        case 'dance': {
          const s = Math.sin(t * 7);
          T.bodyX = -0.75; T.headX = 0.7; T.rootY = -0.2 + Math.abs(s) * 0.35;
          T.bl = -0.9 + s * 0.4; T.br = -0.9 - s * 0.4; T.fl = T.fr = -1.5;
          T.flZ = 0.5 + s * 0.5; T.frZ = -0.5 + s * 0.5; T.rollZ = Math.sin(t * 3.5) * 0.25;
          T.headZ = Math.sin(t * 3.5) * 0.3; T.tail = s * 0.6; T.mouth = 0.3;
          if ((danceT -= dt) < 0) { danceT = 0.6; emote(pick(EMOTES.dance)); } break;
        }
        case 'eat': {
          sit(); T.bodyX = -1.1; T.fl = T.fr = -0.9; T.headX = 1.0 + Math.sin(t * 10) * 0.08; T.mouth = 0.5 + 0.5 * Math.sin(t * 10);
          bamboo.scale.x = 1 - 0.85 * Math.min(1, t / dur); T.blush = 0.3;
          if (t > dur - 0.2 && !once.done) { once.done = 1; emote('😋'); } break;
        }
        case 'roll': {
          const s = Math.min(1, t / dur), e = s * s * (3 - 2 * s);
          T.rollX = e * Math.PI * 4; T.yaw = dir * Math.PI / 2; T.fl = T.fr = T.bl = T.br = -1.2; T.headX = 0.6; T.rootY = 0.3; break;
        }
        case 'jump': {
          const s = Math.min(1, t / dur); T.rootY = Math.sin(s * Math.PI) * 1.5;
          T.fl = T.fr = -2.6; T.bl = T.br = 0.5; T.mouth = 0.6; if (s > 0.9) T.sy = 0.85; break;
        }
        case 'stretch': T.bodyX = 0.55; T.fl = T.fr = -1.6; T.headX = -0.55; T.tail = 0.5; T.mouth = 0.4; T.eye = 0.4; break;
        case 'sleep':
          T.yaw = Math.PI / 2; T.rollZ = -Math.PI / 2; T.rootY = AN.sleepY; T.eye = 0.05;
          T.sy = 1 + Math.sin(clock * 1.3) * 0.03; T.fl = Math.sin(clock * 0.9) * 0.15; T.bl = Math.sin(clock * 0.9 + 1) * 0.15;
          T.headY = 0; T.tail = Math.sin(clock * 0.8) * 0.1;
          if ((zzzT -= dt) < 0) { zzzT = 1.7; emote('💤'); } break;
        case 'talk': sit(); T.mouth = 0.3 + 0.6 * Math.abs(Math.sin(t * 14)); T.headX = 1.05 + Math.sin(t * 5) * 0.08;
          T.fr = -0.5; T.frZ = -0.3 + Math.sin(t * 5) * 0.3; T.headY *= 0.4; break;
        case 'pet':
          T.rootY = Math.abs(Math.sin(t * 10)) * 0.15; T.eye = 0.2; T.blush = 1; T.tail = Math.sin(t * 18) * 0.6; T.mouth = 0.2;
          if (t > 0.3 && !once.h) { once.h = 1; emote('❤️'); } if (t > 0.9 && !once.h2) { once.h2 = 1; emote('💖'); } break;
        case 'lookaround': T.bodyX = -0.2; T.headY = Math.sin(t * 2.2); T.headX = Math.sin(t * 1.1) * 0.2 - 0.1; break;
        case 'spin': { const q = Math.min(1, t / dur); P.yaw = q * q * (3 - 2 * q) * Math.PI * 4; T.yaw = P.yaw;
          T.flZ = 1.4; T.frZ = -1.4; T.rootY = Math.sin(q * Math.PI) * 0.35; T.mouth = 0.4; break; }
        case 'backflip': { const q = Math.min(1, t / dur), e = q * q * (3 - 2 * q); T.rollX = -e * Math.PI * 2; T.yaw = dir * Math.PI / 2;
          T.rootY = Math.sin(q * Math.PI) * 1.8; T.fl = T.fr = -1.3; T.bl = T.br = -1.2; T.headX = 0.5; break; }
        case 'wiggle': T.yaw = Math.PI; T.rollZ = Math.sin(t * 16) * 0.18; T.tail = Math.sin(t * 16) * 0.8; T.headY = 1.0; T.mouth = 0.2; break;
        case 'peekaboo': sit();
          if (t < 1.5) { T.fl = T.fr = -1.15; T.eye = 0.05; } else { T.eye = 1.3; T.mouth = 0.8; if (!once.p) { once.p = 1; emote('😄'); } } break;
        case 'laugh': sit(); T.rootY = AN.sitP.ry + Math.abs(Math.sin(t * 18)) * 0.08; T.headX = 0.7; T.mouth = 0.9; T.eye = 0.15; T.fl = T.fr = -0.2;
          if (t - (once.l ?? -9) > 0.8) { once.l = t; emote('😂'); } break;
        case 'cheer': T.rootY = Math.abs(Math.sin(t * 6)) * 0.6; T.fl = T.fr = -2.7; T.flZ = 0.5; T.frZ = -0.5; T.mouth = 0.8; break;
        case 'yawn': T.mouth = 1; T.headX = -0.4; T.eye = 0.2; T.bodyX = 0.15; T.fl = T.fr = -0.5; break;
        case 'annoyed': sit(); T.fl = T.fr = -0.2; T.flZ = -0.6; T.frZ = 0.6; T.bl = AN.sitP.leg + Math.max(0, Math.sin(t * 10)) * 0.25;
          T.headX = AN.sitP.hx - 0.15; T.headY = Math.sin(t * 3) * 0.5; T.eye = 0.35; T.tail = Math.sin(t * 14) * 0.7;
          if (!once.a) { once.a = 1; emote('🙄'); } break;
        case 'bored': sit(); T.fr = -0.9; T.headX = AN.sitP.hx + 0.35; T.headZ = Math.sin(t * 0.9) * 0.35; T.eye = 0.4; T.mouth = t > 2 ? 0.8 : 0;
          if (t > 2 && !once.y2) { once.y2 = 1; emote('🥱'); } break;
        case 'facepalm': sit(); T.fr = -1.15; T.headX = AN.sitP.hx + 0.5; T.headY = Math.sin(t * 2) * 0.3; T.eye = 0.1;
          if (!once.f2) { once.f2 = 1; emote('🤦'); } break;
        case 'wow': T.rootY = 0.15 + Math.sin(t * 6) * 0.05; T.fl = T.fr = -1.3; T.flZ = 0.2; T.frZ = -0.2; T.eye = 1.5; T.mouth = 0.9; T.headX = -0.2;
          if (!once.w) { once.w = 1; emote('🤩'); emote('✨'); } break;
        case 'love': T.rollZ = Math.sin(t * 3) * 0.15; T.headZ = Math.sin(t * 3) * 0.25; T.eye = 0.25; T.blush = 1; T.tail = Math.sin(t * 10) * 0.6; T.fl = T.fr = -0.6;
          if (t - (once.l2 ?? -9) > 0.6) { once.l2 = t; emote(pick(['❤️', '💕'])); } break;
        case 'victory': {
          const hp = Math.abs(Math.sin(t * 8));
          if (t < 1.2) { const q = t / 1.2; P.yaw = q * q * (3 - 2 * q) * Math.PI * 4; T.yaw = P.yaw; } else if (!once.y) { once.y = 1; P.yaw = 0; }
          T.rootY = hp * 0.7; T.fl = T.fr = -2.7; T.flZ = 0.5; T.frZ = -0.5; T.mouth = 0.9; T.rollZ = Math.sin(t * 8) * 0.15;
          if (t - (once.v ?? -9) > 0.3) { once.v = t; emote(pick(['🏆', '🎉', '⭐', '✨'])); } break; }
      }
      T.eye *= blinkT > 0 ? 0.1 : 1;
      for (const k in T) P[k] += (T[k] - P[k]) * (1 - Math.exp(-dt * (RATE[k] || 10)));
      if (st === 'roll' || st === 'backflip') P.rollX = T.rollX; else P.rollX = 0;

      root.position.y = P.rootY; root.rotation.y = P.yaw + orbitYaw;
      rollP.rotation.x = P.rollX + orbitPitch; rollP.rotation.z = P.rollZ;
      model.scale.set(AN.scale, AN.scale * P.sy, AN.scale);
      const Rg = AN.rig, pk = AN.pk, wing = !!Rg.wing;
      const spL = wing ? Math.max(0, Math.min(1.4, (-P.fl - 0.8) * 0.8)) : 0, spR = wing ? Math.max(0, Math.min(1.4, (-P.fr - 0.8) * 0.8)) : 0;
      bodyP.rotation.x = (Rg.upright ? -Math.PI / 2 : Rg.tilt) + P.bodyX * pk;
      headP.rotation.set((Rg.upright ? Math.PI / 2 : -Rg.tilt * 0.8) + P.headX * pk, P.headY, P.headZ);
      fl.rotation.set(wing ? 0 : P.fl, 0, P.flZ + spL + (spL ? Math.sin(clock * 26) * 0.18 * Math.min(1, spL) : 0));
      fr.rotation.set(wing ? 0 : P.fr, 0, P.frZ - spR - (spR ? Math.sin(clock * 26 + 1) * 0.18 * Math.min(1, spR) : 0));
      bl.rotation.x = P.bl; br.rotation.x = P.br;
      tail.rotation.y = P.tail; mouth.scale.y = 1 + P.mouth * 8; eyeL.scale.y = eyeR.scale.y = Math.max(0.05, P.eye);
      blushMat.opacity = P.blush; shadow.scale.set((1 - P.rootY * 0.08) * AN.sh[0], (1.3 - P.rootY * 0.1) * AN.sh[1], 1);
    }

    function resize() {
      const r = canvas.getBoundingClientRect();
      if (!r.width || !r.height) return;
      renderer.setSize(r.width, r.height, false);
      cam.aspect = r.width / r.height;
      cam.updateProjectionMatrix();
    }
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas);
    global.addEventListener("resize", resize);

    let running = true, last = performance.now();
    function frame(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      clock += dt; ts += dt;
      if ((nextBlink -= dt) < 0) { nextBlink = rnd(2.4, 6.5); blinkT = 0.14; } else blinkT = Math.max(0, blinkT - dt);
      orbitYaw += (targetYaw - orbitYaw) * Math.min(1, dt * 6);
      orbitPitch += (targetPitch - orbitPitch) * Math.min(1, dt * 6);
      for (let i = emotes.length - 1; i >= 0; i--) {
        const s = emotes[i], u = s.userData; u.t += dt;
        s.position.y += dt * 0.8; s.position.x += u.vx * dt;
        s.material.opacity = 1 - Math.pow(u.t / u.life, 2);
        if (u.t > u.life) { scene.remove(s); s.material.dispose(); emotes.splice(i, 1); }
      }
      pose(dt);
      renderer.render(scene, cam);
      requestAnimationFrame(frame);
    }

    /* ---------- Interaktion: Klick = Streicheln, Ziehen = Drehen ---------- */
    let down = false, startX = 0, startY = 0, baseYaw = 0, basePitch = 0, moved = 0;
    canvas.addEventListener("pointerdown", e => {
      down = true; moved = 0; startX = e.clientX; startY = e.clientY;
      baseYaw = targetYaw; basePitch = targetPitch;
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    });
    canvas.addEventListener("pointermove", e => {
      if (!down) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      targetYaw = Math.max(-0.9, Math.min(0.9, baseYaw + dx * 0.008));
      targetPitch = Math.max(-0.25, Math.min(0.25, basePitch + dy * 0.004));
    });
    canvas.addEventListener("pointerup", e => {
      if (!down) return;
      down = false;
      if (moved < 8) { go('pet', 2.2); if (options.onClick) options.onClick(); }
      else if (options.onSpin) options.onSpin();
    });
    canvas.addEventListener("pointercancel", () => { down = false; });
    if (options.autoIdle !== false) {
      setInterval(() => {
        if (st !== 'idle' || document.hidden) return;
        go(pick(['lookaround', 'wave', 'sit', 'wiggle', 'stretch', 'laugh', 'spin']), rnd(2.2, 3.6));
      }, 6500);
    }
    canvas.addEventListener("mouseleave", () => { if (!down) { targetYaw = 0; targetPitch = 0; } });

    buildAnimal(options.animal || 'panda');
    resize();
    requestAnimationFrame(frame);
    return {
      go, setAnimal: id => { buildAnimal(id); go('wave', 2); },
      getAnimal: () => animalId,
      emote,
      destroy() { running = false; if (ro) ro.disconnect(); global.removeEventListener("resize", resize); }
    };
  }
  global.Bambu3D = { createViewer, SHAPES };
})(window);
