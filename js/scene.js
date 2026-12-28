/**
 * عالم الحديقة الثلاثي الأبعاد (v5) — مشهد جوي متجانس ونظيف مع بيوت خيالية صغيرة
 * - بركة ماء في المنتصف محاطة بأحجار كريمية وأوراق لوتس وجسر خشبي مقوّس
 * - نافورة مائية متدرجة متألقة شمال البركة + ممرات حجرية دائرية ومتفرعة
 * - 4 بيوت خيالية صغيرة ساحرة بأسقف باستيل ونوافذ متوهجة ومداخن يتصاعد منها دخان ناعم
 * - 6 فوانيس حديقة كريمية دافئة + مقاعد بيضاء + أشجار قصصية محيطية متناغمة
 * - إزالة أي عناصر مزدحمة أو غير متناسقة لإبراز جمال الورود وزهرة الدخول
 */
import * as THREE from '../assets/vendor/three.module.js';

export function isInsidePond(x, z, pad = 0) {
  const rx = 2.35 + pad;
  const rz = 1.65 + pad;
  const dz = z + 0.15;
  return (x * x) / (rx * rx) + (dz * dz) / (rz * rz) < 1.0;
}

export function getTerrainHeight(x, z) {
  const r = Math.hypot(x * 0.94, z);
  const pondDip = isInsidePond(x, z, 0.35)
    ? -0.32 * Math.max(0, 1 - Math.hypot(x / 2.6, (z + 0.15) / 1.9))
    : 0;
  const rimRise = r > 12.0 ? Math.min(Math.pow((r - 12.0) * 0.24, 1.45) * 1.85, 5.0) : 0;
  const gentleWave = Math.sin(x * 0.2 + 0.3) * Math.cos(z * 0.19 - 0.2) * (r > 5.2 ? 0.14 : 0.03);
  return gentleWave + rimRise + pondDip;
}

function createLushParkTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  const g = ctx.createRadialGradient(256, 256, 16, 256, 256, 360);
  g.addColorStop(0, '#a0e272');
  g.addColorStop(0.58, '#76c85b');
  g.addColorStop(1, '#58ae4b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 620; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 8 + Math.random() * 42;
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    const k = i % 4;
    if (k === 0) rg.addColorStop(0, 'rgba(212, 248, 140, 0.32)');
    else if (k === 1) rg.addColorStop(0, 'rgba(66, 158, 66, 0.2)');
    else if (k === 2) rg.addColorStop(0, 'rgba(248, 252, 184, 0.18)');
    else rg.addColorStop(0, 'rgba(116, 206, 94, 0.2)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 1800; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 3 + Math.random() * 8;
    const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.9;
    ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(224,252,164,0.28)' : 'rgba(54,132,54,0.18)';
    ctx.lineWidth = 1.2 + Math.random() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

function createWaterTexture() {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(110, 96, 12, 128, 128, 140);
  g.addColorStop(0, '#c8f6ff');
  g.addColorStop(0.55, '#78d8f4');
  g.addColorStop(1, '#52b8df');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  ctx.strokeStyle = 'rgba(255,255,255,0.48)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 8; i += 1) {
    ctx.beginPath();
    ctx.arc(60 + (i % 4) * 48, 55 + Math.floor(i / 4) * 95, 16 + (i % 3) * 10, 0.2, Math.PI * 0.95);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStoneTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(54, 48, 6, 64, 64, 66);
  g.addColorStop(0, '#fffdf9');
  g.addColorStop(0.7, '#f5ebdc');
  g.addColorStop(1, '#e3d0ba');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoofTexture(baseHex, shadeHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, shadeHex);
  g.addColorStop(1, baseHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  // قرميد قصصي ناعم
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 8; row += 1) {
    const y = row * 32 + 16;
    const off = (row % 2) * 20;
    for (let x = -20; x < 280; x += 40) {
      ctx.beginPath();
      ctx.arc(x + off, y, 20, 0, Math.PI);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAerialSky() {
  const geo = new THREE.SphereGeometry(105, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uZenith: { value: new THREE.Color('#9cdbff') },
      uMid: { value: new THREE.Color('#ede6ff') },
      uHorizon: { value: new THREE.Color('#ffeedc') },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vDir = normalize(wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uZenith;
      uniform vec3 uMid;
      uniform vec3 uHorizon;
      varying vec3 vDir;
      void main() {
        float h = clamp(vDir.y * 1.15 + 0.08, 0.0, 1.0);
        vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.36, h));
        col = mix(col, uZenith, smoothstep(0.28, 0.9, h));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

function createFluffyClouds(scene) {
  const mat = new THREE.MeshStandardMaterial({
    color: '#fffdf9',
    emissive: '#ffecf3',
    emissiveIntensity: 0.28,
    roughness: 0.95,
  });
  const geo = new THREE.SphereGeometry(1, 14, 10);
  const defs = [
    [-20, 11.5, -24, 1.35],
    [18, 12.2, -26, 1.45],
    [-2, 13.4, -34, 1.8],
    [26, 10.6, -12, 1.25],
    [-25, 10.8, -11, 1.22],
    [11, 12.6, -36, 1.55],
    [-12, 12.8, -34, 1.5],
  ];
  return defs.map(([x, y, z, s], i) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    [
      [0, 0.2, 0, 2.1, 1.05, 1.3],
      [-1.6, -0.1, 0.1, 1.45, 0.85, 1.05],
      [1.7, -0.08, -0.1, 1.55, 0.9, 1.1],
      [0.55, 0.58, 0.2, 1.25, 0.8, 1.0],
    ].forEach(([px, py, pz, sx, sy, sz]) => {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(px, py, pz);
      m.scale.set(sx, sy, sz);
      g.add(m);
    });
    g.scale.setScalar(s);
    scene.add(g);
    return { g, bx: x, ph: i * 1.3 };
  });
}

function createCentralPondAndBridge(scene, stoneMat) {
  const group = new THREE.Group();
  group.position.set(0, 0, -0.15);

  const waterGeo = new THREE.CircleGeometry(1, 36);
  waterGeo.rotateX(-Math.PI / 2);
  waterGeo.scale(2.38, 1, 1.66);
  const waterMat = new THREE.MeshStandardMaterial({
    map: createWaterTexture(),
    color: '#88e2fa',
    emissive: '#5ac8eb',
    emissiveIntensity: 0.18,
    roughness: 0.16,
    metalness: 0.2,
  });
  const water = new THREE.Mesh(waterGeo, waterMat);
  water.position.y = -0.02;
  water.receiveShadow = true;
  group.add(water);

  const rimGeo = new THREE.SphereGeometry(0.32, 10, 8);
  const rimCount = 26;
  for (let i = 0; i < rimCount; i += 1) {
    const a = (i / rimCount) * Math.PI * 2;
    const st = new THREE.Mesh(rimGeo, stoneMat);
    st.position.set(Math.cos(a) * 2.42, 0.03, Math.sin(a) * 1.72);
    st.scale.set(1.15 + (i % 2) * 0.22, 0.44, 0.92 + ((i + 1) % 2) * 0.2);
    st.rotation.y = -a;
    st.receiveShadow = true;
    st.castShadow = true;
    group.add(st);
  }

  const padGeo = new THREE.CircleGeometry(0.34, 16, 0.25, Math.PI * 1.82);
  padGeo.rotateX(-Math.PI / 2);
  const padMat = new THREE.MeshStandardMaterial({ color: '#4eaa52', roughness: 0.55, side: THREE.DoubleSide });
  const lotusGeo = new THREE.DodecahedronGeometry(0.14, 0);
  const lotusMats = [
    new THREE.MeshStandardMaterial({ color: '#ff8fb8', emissive: '#ff9ec2', emissiveIntensity: 0.2 }),
    new THREE.MeshStandardMaterial({ color: '#fff8fb', emissive: '#ffe9b8', emissiveIntensity: 0.18 }),
  ];
  const padSpots = [[-1.35, -0.55, 1.0], [-1.05, 0.65, 0.85], [1.25, -0.62, 1.05], [1.45, 0.48, 0.9], [0.75, 0.92, 0.72]];
  const lilyPads = padSpots.map(([px, pz, s], i) => {
    const pg = new THREE.Group();
    pg.position.set(px, 0.03, pz);
    const pad = new THREE.Mesh(padGeo, padMat);
    pad.scale.setScalar(s);
    pad.rotation.y = i * 1.4;
    pg.add(pad);
    if (i % 2 === 0 || i === 3) {
      const fl = new THREE.Mesh(lotusGeo, lotusMats[i % lotusMats.length]);
      fl.position.y = 0.08;
      fl.scale.set(1.0, 0.58, 1.0);
      pg.add(fl);
    }
    group.add(pg);
    return { pg, baseY: 0.03, ph: i * 1.2 };
  });

  // الجسر الخشبي الكريمي المقوّس فوق البركة
  const bridgeGroup = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: '#f4dcc0', roughness: 0.58 });
  const railMat = new THREE.MeshStandardMaterial({ color: '#fff8f2', roughness: 0.46 });
  const goldCapMat = new THREE.MeshStandardMaterial({ color: '#e6c17c', roughness: 0.3, metalness: 0.45 });

  const plankGeo = new THREE.BoxGeometry(1.48, 0.08, 0.24);
  for (let i = -7; i <= 7; i += 1) {
    const t = i / 7;
    const z = t * 1.85;
    const y = 0.1 + Math.cos(t * Math.PI * 0.5) * 0.58;
    const plank = new THREE.Mesh(plankGeo, woodMat);
    plank.position.set(0, y, z);
    plank.rotation.x = Math.sin(t * Math.PI * 0.5) * 0.26;
    plank.castShadow = true;
    plank.receiveShadow = true;
    bridgeGroup.add(plank);
  }

  [-0.72, 0.72].forEach((rx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx, 0.58, -1.82),
      new THREE.Vector3(rx, 0.96, -0.92),
      new THREE.Vector3(rx, 1.18, 0),
      new THREE.Vector3(rx, 0.96, 0.92),
      new THREE.Vector3(rx, 0.58, 1.82),
    ]);
    bridgeGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.055, 8, false), railMat));

    [-1.82, -0.92, 0, 0.92, 1.82].forEach((pz) => {
      const t = pz / 1.85;
      const deckY = 0.1 + Math.cos(t * Math.PI * 0.5) * 0.58;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.56, 8), railMat);
      post.position.set(rx, deckY + 0.26, pz);
      bridgeGroup.add(post);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 8), goldCapMat);
      cap.position.set(rx, deckY + 0.56, pz);
      bridgeGroup.add(cap);
    });
  });

  group.add(bridgeGroup);
  scene.add(group);
  return { water, lilyPads };
}

function createParkPathways(scene, stoneMat) {
  const stepGeo = new THREE.CylinderGeometry(0.46, 0.52, 0.09, 12);
  const placeStone = (x, z, sx = 1, sz = 0.85, rot = 0) => {
    if (isInsidePond(x, z, 0.18)) return;
    const m = new THREE.Mesh(stepGeo, stoneMat);
    m.position.set(x, getTerrainHeight(x, z) + 0.025, z);
    m.scale.set(sx, 1, sz);
    m.rotation.y = rot;
    m.receiveShadow = true;
    scene.add(m);
  };

  // ممر دائري حول البركة
  for (let i = 0; i < 28; i += 1) {
    const a = (i / 28) * Math.PI * 2;
    placeStone(Math.cos(a) * 3.45, Math.sin(a) * 2.65 - 0.15, 1.05, 0.85, -a);
  }

  // ممرات متفرعة نحو الشمال والجنوب والشرق والغرب
  for (let s = 3.2; s <= 10.6; s += 1.08) {
    placeStone(Math.sin(s * 0.35) * 0.25, s, 1.15, 0.88, 0.1);
    placeStone(Math.sin(s * 0.35) * 0.25, -s - 0.2, 1.15, 0.88, -0.1);
    placeStone(s + 0.65, Math.sin(s * 0.4) * 0.28 - 0.15, 0.92, 1.12, Math.PI * 0.5);
    placeStone(-s - 0.65, Math.sin(s * 0.4) * 0.28 - 0.15, 0.92, 1.12, Math.PI * 0.5);
  }
}

/**
 * بيت خيالي قصصي صغير (أسقف باستيل، نوافذ ذهبية دافئة، مدخنة بسحيبات متحركة)
 */
function createFairytaleCottage(scene, { x, z, roofColor = '#f282b4', roofShade = '#d95c94', scale = 1.0, seed = 0 }) {
  const g = new THREE.Group();
  const baseY = getTerrainHeight(x, z) - 0.08;
  g.position.set(x, baseY, z);
  g.lookAt(0, baseY, 0);
  g.scale.setScalar(scale);

  const wallMat = new THREE.MeshStandardMaterial({ color: '#fff6ec', roughness: 0.72 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#fffdf9', roughness: 0.52 });
  const woodMat = new THREE.MeshStandardMaterial({ color: '#b07b5a', roughness: 0.72 });
  const glowWinMat = new THREE.MeshBasicMaterial({ color: '#ffe89c' });
  const roofMat = new THREE.MeshStandardMaterial({
    map: createRoofTexture(roofColor, roofShade),
    roughness: 0.52,
    emissive: roofColor,
    emissiveIntensity: 0.06,
  });

  // منصة حجرية دائرية دافئة
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.95, 0.24, 18), new THREE.MeshStandardMaterial({ color: '#efe2d2', roughness: 0.8 }));
  plinth.position.y = 0.12;
  plinth.receiveShadow = true;
  g.add(plinth);

  // جدران مستديرة قصصية
  const body = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.56, 1.85, 18), wallMat);
  body.position.y = 1.12;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // سقف مخروطي قصصي بحافة كريمية وقمة ذهبية
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.05, 1.95, 20), roofMat);
  roof.position.y = 2.86;
  roof.castShadow = true;
  g.add(roof);

  const eave = new THREE.Mesh(new THREE.TorusGeometry(1.94, 0.11, 8, 24), trimMat);
  eave.rotation.x = Math.PI * 0.5;
  eave.position.y = 1.96;
  g.add(eave);

  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 8, 8),
    new THREE.MeshStandardMaterial({ color: '#f2c86b', roughness: 0.28, metalness: 0.45 })
  );
  finial.position.y = 3.88;
  g.add(finial);

  // باب خشبي مقوّس
  const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.18, 0.16), trimMat);
  doorFrame.position.set(0, 0.78, 1.46);
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.62, 1.06, 0.18), woodMat);
  door.position.set(0, 0.74, 1.48);
  const doorArch = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.18, 12), woodMat);
  doorArch.rotation.x = Math.PI * 0.5;
  doorArch.position.set(0, 1.24, 1.48);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), new THREE.MeshStandardMaterial({ color: '#f2c86b', metalness: 0.6 }));
  knob.position.set(0.18, 0.78, 1.59);
  g.add(doorFrame, door, doorArch, knob);

  // نافذتان دائريتان متوهجتان + صندوق زهور صغير
  [-0.95, 0.95].forEach((wx, idx) => {
    const wa = idx === 0 ? -0.68 : 0.68;
    const wg = new THREE.Group();
    wg.position.set(Math.sin(wa) * 1.46, 1.28, Math.cos(wa) * 1.46);
    wg.rotation.y = wa;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 6, 14), trimMat);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.26, 14), glowWinMat);
    glass.position.z = 0.01;
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.2), woodMat);
    box.position.set(0, -0.34, 0.08);
    wg.add(rim, glass, box);
    ['#ff88ba', '#ffd966', '#c89cf5'].forEach((bc, bi) => {
      const bf = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 6), new THREE.MeshBasicMaterial({ color: bc }));
      bf.position.set((bi - 1) * 0.16, -0.24, 0.12);
      wg.add(bf);
    });
    g.add(wg);
  });

  // مدخنة صغيرة تتصاعد منها سحيبات بيضاء خفيفة
  const chim = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.95, 8), wallMat);
  chim.position.set(0.75, 2.95, -0.25);
  const chimRim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 8), trimMat);
  chimRim.position.set(0.75, 3.44, -0.25);
  g.add(chim, chimRim);

  const puffMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.65 });
  const puffGeo = new THREE.SphereGeometry(0.18, 8, 6);
  const smoke = [0, 1, 2].map((i) => {
    const m = new THREE.Mesh(puffGeo, puffMat.clone());
    m.position.set(0.75, 3.6 + i * 0.45, -0.25);
    g.add(m);
    return { m, ph: seed + i * 0.34 };
  });

  scene.add(g);
  return { g, smoke, glowWinMat };
}

function createSoftGardenLanterns(scene) {
  const postMat = new THREE.MeshStandardMaterial({ color: '#fffaf4', roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#e5c176', roughness: 0.32, metalness: 0.45 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff3b8' });
  const spots = [
    [-3.7, -2.5], [3.7, -2.5],
    [-3.9, 2.5], [3.9, 2.5],
    [-2.4, -7.8], [2.4, -7.8],
  ];
  return spots.map(([x, z], i) => {
    const g = new THREE.Group();
    g.position.set(x, getTerrainHeight(x, z), z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.068, 1.55, 8), postMat);
    pole.position.y = 0.77;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.1, 8), goldMat);
    collar.position.y = 1.54;
    const globe = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), bulbMat.clone());
    globe.position.y = 1.7;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 8), postMat);
    cap.position.y = 1.88;
    g.add(pole, collar, globe, cap);
    scene.add(g);
    return { globe, ph: i * 1.1 };
  });
}

function createGardenBench(x, z, rotY) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z), z);
  g.rotation.y = rotY;
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#fffaf4', roughness: 0.48 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#ddb872', roughness: 0.36, metalness: 0.4 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.42), whiteMat);
  seat.position.y = 0.36;
  const back = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.42, 0.07), whiteMat);
  back.position.set(0, 0.62, -0.18);
  back.rotation.x = -0.14;
  [-0.5, 0.5].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.36, 0.36), goldMat);
    leg.position.set(lx, 0.18, 0);
    g.add(leg);
  });
  g.add(seat, back);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

function createGardenFountain(scene, x = 0, z = -8.3) {
  const baseY = getTerrainHeight(x, z);
  const g = new THREE.Group();
  g.position.set(x, baseY, z);

  const stoneMat = new THREE.MeshStandardMaterial({ color: '#fffaf4', roughness: 0.45 });
  const waterMat = new THREE.MeshStandardMaterial({
    color: '#88e6ff',
    emissive: '#5ac8f0',
    emissiveIntensity: 0.24,
    roughness: 0.12,
    metalness: 0.22,
  });

  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.25, 0.48, 20), stoneMat);
  basin.position.y = 0.24;
  const pool = new THREE.Mesh(new THREE.CircleGeometry(1.3, 20), waterMat);
  pool.rotation.x = -Math.PI * 0.5;
  pool.position.y = 0.49;

  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 1.05, 12), stoneMat);
  col.position.y = 0.72;
  const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.26, 0.26, 16), stoneMat);
  topBowl.position.y = 1.25;
  const topWater = new THREE.Mesh(new THREE.CircleGeometry(0.56, 16), waterMat);
  topWater.rotation.x = -Math.PI * 0.5;
  topWater.position.y = 1.39;

  g.add(basin, pool, col, topBowl, topWater);

  const dropGeo = new THREE.SphereGeometry(0.068, 6, 6);
  const dropMat = new THREE.MeshBasicMaterial({ color: '#e6faff', transparent: true, opacity: 0.85 });
  const drops = [];
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const m = new THREE.Mesh(dropGeo, dropMat);
    g.add(m);
    drops.push({ m, a, ph: i / 18 });
  }

  scene.add(g);
  return { drops };
}

function createPerimeterTree({ x, z, scale = 1, style = 'pink', seed = 0 }) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z) - 0.15, z);
  g.scale.setScalar(scale);

  const trunkMat = new THREE.MeshStandardMaterial({ color: '#946b5a', roughness: 0.88 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 2.8, 9), trunkMat);
  trunk.position.y = 1.4;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  g.add(trunk);

  const palettes = {
    pink: ['#f682b2', '#ffc0da', '#fff0f6'],
    lilac: ['#b682f2', '#ddc0ff', '#f7ecff'],
    green: ['#58be52', '#82da62', '#a8e876'],
    yellow: ['#f5c23b', '#ffdf78', '#fff4c4'],
  };
  const pal = palettes[style] || palettes.pink;
  const mats = pal.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78, emissive: c, emissiveIntensity: 0.06 }));

  const canopy = new THREE.Group();
  canopy.position.y = 3.25;
  const puffGeo = new THREE.IcosahedronGeometry(1, 2);
  const puffs = [
    [0, 0.55, 0, 1.38, 0],
    [-1.08, 0.08, 0.38, 1.0, 1],
    [1.1, 0.14, -0.35, 1.04, 2],
    [0.24, 0.25, 0.98, 0.94, 0],
    [-0.55, 0.35, -0.86, 0.96, 1],
    [0.72, 0.74, 0.3, 0.8, 2],
    [-0.45, 0.9, 0.2, 0.76, 0],
  ];
  puffs.forEach(([px, py, pz, r, mi]) => {
    const m = new THREE.Mesh(puffGeo, mats[mi]);
    m.position.set(px, py, pz);
    m.scale.set(r * 1.12, r * 0.86, r);
    m.castShadow = true;
    m.receiveShadow = true;
    canopy.add(m);
  });

  if (style === 'green') {
    const dotGeo = new THREE.SphereGeometry(0.16, 7, 6);
    const dotMats = ['#ff92bf', '#ffe066', '#ffffff', '#d8b0ff'].map(
      (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.16 })
    );
    for (let i = 0; i < 12; i += 1) {
      const a = (i / 12) * Math.PI * 2 + seed;
      const dot = new THREE.Mesh(dotGeo, dotMats[i % dotMats.length]);
      dot.position.set(Math.cos(a) * 1.25, 0.1 + Math.sin(i * 1.9) * 0.6, Math.sin(a) * 1.25);
      canopy.add(dot);
    }
  }

  g.add(canopy);
  return { g, canopy, seed };
}

function createGrassAndHedges(scene, cottageSpots) {
  const shrubGeo = new THREE.IcosahedronGeometry(1, 2);
  const sMats = ['#4fae56', '#67c75c', '#84d86b'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
  const bGeo = new THREE.SphereGeometry(0.16, 7, 6);
  const bMats = ['#ff85b8', '#ffd84d', '#d0a2f5', '#fff8fb'].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.15 })
  );
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2 + 0.18;
    const rad = 11.4 + (i % 2) * 1.0;
    const x = Math.cos(a) * rad;
    const z = Math.sin(a) * rad;
    if (cottageSpots.some((c) => Math.hypot(x - c.x, z - c.z) < 3.4)) continue;
    const sg = new THREE.Group();
    sg.position.set(x, getTerrainHeight(x, z) + 0.28, z);
    const sc = 0.7 + (i % 3) * 0.16;
    for (let k = 0; k < 2; k += 1) {
      const m = new THREE.Mesh(shrubGeo, sMats[(i + k) % sMats.length]);
      m.position.set((k - 0.5) * 0.5 * sc, 0, 0);
      m.scale.set(0.75 * sc, 0.55 * sc, 0.7 * sc);
      m.castShadow = true;
      sg.add(m);
    }
    for (let b = 0; b < 5; b += 1) {
      const dot = new THREE.Mesh(bGeo, bMats[(i + b) % bMats.length]);
      dot.position.set((b - 2) * 0.24 * sc, (0.34 + (b % 2) * 0.12) * sc, 0.42 * sc);
      sg.add(dot);
    }
    scene.add(sg);
  }

  const maxGrass = 800;
  const bladeGeo = new THREE.ConeGeometry(0.052, 0.46, 4, 2);
  bladeGeo.translate(0, 0.23, 0);
  const inst = new THREE.InstancedMesh(
    bladeGeo,
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.72, side: THREE.DoubleSide }),
    maxGrass
  );
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const gColors = ['#52b050', '#6ec95c', '#92de68', '#449a48', '#a8e478'];
  const meta = [];

  let count = 0;
  let tries = 0;
  while (count < maxGrass && tries < 3200) {
    tries += 1;
    const x = (Math.random() - 0.5) * 28;
    const z = (Math.random() - 0.5) * 28;
    if (isInsidePond(x, z, 0.35)) continue;
    if (Math.abs(x) < 0.75 || Math.abs(z + 0.15) < 0.72) continue;
    if (cottageSpots.some((c) => Math.hypot(x - c.x, z - c.z) < 2.2)) continue;

    const y = getTerrainHeight(x, z);
    const sy = 0.55 + Math.random() * 0.95;
    const sxz = 0.7 + Math.random() * 0.65;
    const ry = Math.random() * Math.PI * 2;
    const ph = Math.random() * Math.PI * 2;
    dummy.position.set(x, y - 0.03, z);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.set(sxz, sy, sxz);
    dummy.updateMatrix();
    inst.setMatrixAt(count, dummy.matrix);
    color.set(gColors[count % gColors.length]);
    inst.setColorAt(count, color);
    meta.push({ x, y: y - 0.03, z, ry, sxz, sy, ph });
    count += 1;
  }
  inst.count = count;
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  scene.add(inst);

  return { inst, meta, dummy };
}

export function createGardenEnvironment(scene) {
  scene.fog = new THREE.FogExp2('#f6eef9', 0.0042);
  scene.background = new THREE.Color('#d2ecff');

  scene.add(new THREE.HemisphereLight('#fffaf5', '#4b9e4b', 1.18));

  const sun = new THREE.DirectionalLight('#fff2d6', 1.38);
  sun.position.set(16, 30, 18);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 4;
  sun.shadow.camera.far = 78;
  const sd = 24;
  sun.shadow.camera.left = -sd;
  sun.shadow.camera.right = sd;
  sun.shadow.camera.top = sd;
  sun.shadow.camera.bottom = -sd;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const rim = new THREE.DirectionalLight('#ebd2ff', 0.56);
  rim.position.set(-14, 14, -16);
  scene.add(rim);

  scene.add(createAerialSky());
  const clouds = createFluffyClouds(scene);

  const terrainGeo = new THREE.PlaneGeometry(66, 66, 76, 76);
  terrainGeo.rotateX(-Math.PI / 2);
  const tp = terrainGeo.attributes.position;
  for (let i = 0; i < tp.count; i += 1) {
    tp.setY(i, getTerrainHeight(tp.getX(i), tp.getZ(i)));
  }
  terrainGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(
    terrainGeo,
    new THREE.MeshStandardMaterial({ map: createLushParkTexture(), roughness: 0.88 })
  );
  terrain.receiveShadow = true;
  scene.add(terrain);

  const stoneMat = new THREE.MeshStandardMaterial({
    map: createStoneTexture(),
    roughness: 0.7,
  });

  const pond = createCentralPondAndBridge(scene, stoneMat);
  createParkPathways(scene, stoneMat);
  const fountain = createGardenFountain(scene, 0, -8.3);
  const lanterns = createSoftGardenLanterns(scene);

  // 4 بيوت خيالية قصصية صغيرة على أطراف الحديقة (دون حجب أي زهرة أو اسم)
  const cottageDefs = [
    { x: -9.0, z: -9.2, roofColor: '#f282b4', roofShade: '#d95c94', scale: 1.04, seed: 0.0 },
    { x: 9.0, z: -9.0, roofColor: '#b789f2', roofShade: '#9160d6', scale: 1.02, seed: 1.7 },
    { x: -9.6, z: 2.2, roofColor: '#f8be86', roofShade: '#e09658', scale: 0.96, seed: 3.1 },
    { x: 9.6, z: 2.0, roofColor: '#8ad8c4', roofShade: '#5eb8a2', scale: 0.96, seed: 4.5 },
  ];
  const cottages = cottageDefs.map((def) => createFairytaleCottage(scene, def));

  // مقاعد حديقة بيضاء لطيفة
  scene.add(createGardenBench(-4.2, -0.15, Math.PI * 0.5));
  scene.add(createGardenBench(4.2, -0.15, -Math.PI * 0.5));
  scene.add(createGardenBench(0, -6.1, 0));

  // أشجار قصصية محيطية متناغمة ومفتوحة أمام البيوت الخيالية والمجال الجنوبي
  const treeStyles = ['pink', 'green', 'lilac', 'yellow', 'pink', 'green', 'lilac', 'pink'];
  const trees = [];
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2 + 0.14;
    const rad = 13.4 + (i % 3) * 1.15;
    const x = Math.cos(a) * rad;
    const z = Math.sin(a) * rad;
    if (z > 9.5 && Math.abs(x) < 6.0) continue;
    if (cottageDefs.some((c) => Math.hypot(x - c.x, z - c.z) < 4.6)) continue;
    const t = createPerimeterTree({
      x, z,
      scale: 1.06 + (i % 3) * 0.16,
      style: treeStyles[i % treeStyles.length],
      seed: i * 1.3,
    });
    scene.add(t.g);
    trees.push(t);
  }

  const grass = createGrassAndHedges(scene, cottageDefs);

  return {
    update(time) {
      clouds.forEach((c) => {
        c.g.position.x = c.bx + Math.sin(time * 0.08 + c.ph) * 2.2;
      });
      pond.lilyPads.forEach((lp) => {
        lp.pg.position.y = lp.baseY + Math.sin(time * 1.6 + lp.ph) * 0.02;
      });
      trees.forEach((t) => {
        t.canopy.rotation.z = Math.sin(time * 0.72 + t.seed) * 0.028;
        t.canopy.rotation.x = Math.cos(time * 0.55 + t.seed) * 0.015;
      });
      cottages.forEach((c) => {
        c.smoke.forEach((p) => {
          const u = (time * 0.32 + p.ph) % 1;
          p.m.position.y = 3.55 + u * 1.65;
          p.m.position.x = 0.75 + Math.sin(u * Math.PI * 2 + p.ph) * 0.18;
          p.m.scale.setScalar(0.55 + u * 0.95);
          p.m.material.opacity = (1 - u) * 0.58;
        });
      });
      lanterns.forEach((l) => {
        l.globe.scale.setScalar(0.9 + Math.sin(time * 2.6 + l.ph) * 0.1);
      });
      fountain.drops.forEach((d) => {
        const u = (time * 0.95 + d.ph) % 1;
        const r = u * 1.15;
        const y = 1.42 + Math.sin(u * Math.PI) * 0.85 - u * 0.85;
        d.m.position.set(Math.cos(d.a) * r, y, Math.sin(d.a) * r);
        d.m.scale.setScalar(0.7 + Math.sin(u * Math.PI) * 0.55);
      });

      const { inst, meta, dummy } = grass;
      for (let i = 0; i < inst.count; i += 1) {
        const m = meta[i];
        const sway = Math.sin(time * 1.5 + m.x * 0.4 + m.z * 0.35 + m.ph) * 0.14;
        dummy.position.set(m.x, m.y, m.z);
        dummy.rotation.set(sway * 0.5, m.ry, sway);
        dummy.scale.set(m.sxz, m.sy, m.sxz);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    },
  };
}
