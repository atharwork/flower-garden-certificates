/**
 * عالم الحديقة الثلاثي الأبعاد — مصمم لمنظور مرتفع مائل (Elevated 3/4 Aerial Diorama)
 * - بركة ماء في المنتصف محاطة بأحجار كريمية وأوراق لوتس وزهور مائية وجسر خشبي مقوّس لطيف
 * - ممرات حجرية دائرية ومتفرعة تربط 4 حدائق زهور منسقة (NW, NE, SW, SE)
 * - 16 شجرة قصصية متنوعة تحيط بالحديقة من الأطراف فقط فلا تحجب أي زهرة أو اسم من الأعلى
 * - قوسا زهور أبيضان وذهبيان + 3 مقاعد حديقة بيضاء + شجيرات كوبية + فطر باستيل
 * - 800+ نصل عشب متمايل وسحب ثلاثية الأبعاد على الأفق
 */
import * as THREE from '../assets/vendor/three.module.js';

export function isInsidePond(x, z, pad = 0) {
  const rx = 2.35 + pad;
  const rz = 1.65 + pad;
  const dz = z + 0.15;
  return (x * x) / (rx * rx) + (dz * dz) / (rz * rz) < 1.0;
}

export function getTerrainHeight(x, z) {
  // أرضية الحديقة مستوية في المنتصف وعلى امتداد ممر الورود الجنوبي ثم ترتفع كتلال خضراء حول المشهد
  if (Math.abs(x) < 3.9 && z > 8.0 && z < 23.0) return 0.0;
  const r = Math.hypot(x * 0.92, z);
  const pondDip = isInsidePond(x, z, 0.35)
    ? -0.32 * Math.max(0, 1 - Math.hypot(x / 2.6, (z + 0.15) / 1.9))
    : 0;
  const corridorBlend = z > 8 && Math.abs(x) < 6.5 ? Math.max(0, (Math.abs(x) - 3.9) / 2.6) : 1.0;
  const rimRise = r > 11.2 ? Math.min(Math.pow((r - 11.2) * 0.24, 1.48) * 1.9, 5.2) * corridorBlend : 0;
  const gentleWave = Math.sin(x * 0.22 + 0.3) * Math.cos(z * 0.2 - 0.2) * (r > 5 ? 0.16 : 0.04) * corridorBlend;
  return gentleWave + rimRise + pondDip;
}

function createLushParkTexture() {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');

  // أخضر عشبي مشرق ودافئ مثالي للقطات الجوية
  const g = ctx.createRadialGradient(256, 256, 16, 256, 256, 360);
  g.addColorStop(0, '#9be06c');
  g.addColorStop(0.58, '#73c658');
  g.addColorStop(1, '#58ae4b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // لمسات شمس ناعمة وبقع برسيم
  for (let i = 0; i < 620; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 8 + Math.random() * 42;
    const rg = ctx.createRadialGradient(x, y, 0, x, y, r);
    const k = i % 4;
    if (k === 0) rg.addColorStop(0, 'rgba(208, 246, 134, 0.32)');
    else if (k === 1) rg.addColorStop(0, 'rgba(66, 158, 66, 0.22)');
    else if (k === 2) rg.addColorStop(0, 'rgba(246, 250, 178, 0.18)');
    else rg.addColorStop(0, 'rgba(116, 206, 94, 0.22)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // خطوط عشب دقيقة
  for (let i = 0; i < 1800; i += 1) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 3 + Math.random() * 8;
    const a = -Math.PI * 0.5 + (Math.random() - 0.5) * 0.9;
    ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(220,250,158,0.28)' : 'rgba(54,132,54,0.2)';
    ctx.lineWidth = 1.2 + Math.random() * 1.2;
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
  g.addColorStop(0, '#c6f4ff');
  g.addColorStop(0.55, '#76d6f2');
  g.addColorStop(1, '#52b8df');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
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
  g.addColorStop(0, '#fffdf7');
  g.addColorStop(0.7, '#f4e8d6');
  g.addColorStop(1, '#e2cdb7');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAerialSky() {
  const geo = new THREE.SphereGeometry(95, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uZenith: { value: new THREE.Color('#9cdbff') },
      uMid: { value: new THREE.Color('#ebe6ff') },
      uHorizon: { value: new THREE.Color('#ffeedb') },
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
    [-18, 10.5, -24, 1.35],
    [16, 11.2, -26, 1.45],
    [-2, 12.6, -32, 1.75],
    [26, 9.8, -14, 1.25],
    [-25, 10.0, -13, 1.2],
    [10, 11.8, -36, 1.55],
    [-12, 12.0, -34, 1.5],
  ];
  return defs.map(([x, y, z, s], i) => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    [[0, 0.2, 0, 2.1, 1.05, 1.3], [-1.6, -0.1, 0.1, 1.45, 0.85, 1.05], [1.7, -0.08, -0.1, 1.55, 0.9, 1.1], [0.55, 0.58, 0.2, 1.25, 0.8, 1.0]].forEach(([px, py, pz, sx, sy, sz]) => {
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

  // سطح الماء اللامع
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

  // حافة أحجار كريمية تحيط بالبركة
  const rimGeo = new THREE.SphereGeometry(0.32, 10, 8);
  const rimCount = 26;
  for (let i = 0; i < rimCount; i += 1) {
    const a = (i / rimCount) * Math.PI * 2;
    const rx = Math.cos(a) * 2.42;
    const rz = Math.sin(a) * 1.72;
    const st = new THREE.Mesh(rimGeo, stoneMat);
    st.position.set(rx, 0.03, rz);
    st.scale.set(1.15 + (i % 2) * 0.22, 0.44, 0.92 + ((i + 1) % 2) * 0.2);
    st.rotation.y = -a;
    st.receiveShadow = true;
    st.castShadow = true;
    group.add(st);
  }

  // أوراق لوتس خضراء وزهور مائية وردية وبيضاء لطيفة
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

  // الجسر الخشبي الكريمي المقوّس يعبر فوق البركة (من الشمال للجنوب)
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

  // درابزين أبيض أنيق على جانبي الجسر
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

  // ممر دائري لطيف يطوف حول البركة الوسطى
  for (let i = 0; i < 28; i += 1) {
    const a = (i / 28) * Math.PI * 2;
    const x = Math.cos(a) * 3.45;
    const z = Math.sin(a) * 2.65 - 0.15;
    placeStone(x, z, 1.05, 0.85, -a);
  }

  // ممرات متفرعة نحو الشمال والجنوب والشرق والغرب
  for (let s = 3.2; s <= 10.6; s += 1.08) {
    placeStone(Math.sin(s * 0.35) * 0.25, s, 1.15, 0.88, 0.1);
    placeStone(Math.sin(s * 0.35) * 0.25, -s - 0.2, 1.15, 0.88, -0.1);
    placeStone(s + 0.65, Math.sin(s * 0.4) * 0.28 - 0.15, 0.92, 1.12, Math.PI * 0.5);
    placeStone(-s - 0.65, Math.sin(s * 0.4) * 0.28 - 0.15, 0.92, 1.12, Math.PI * 0.5);
  }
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

function createFloralArch(x, z, rotY = 0) {
  const g = new THREE.Group();
  g.position.set(x, getTerrainHeight(x, z) - 0.08, z);
  g.rotation.y = rotY;

  const pearlMat = new THREE.MeshStandardMaterial({ color: '#fffbf6', roughness: 0.42 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#e6c684', roughness: 0.3, metalness: 0.48 });
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.15, 0, 0),
    new THREE.Vector3(-2.05, 1.95, 0),
    new THREE.Vector3(-1.1, 3.2, 0),
    new THREE.Vector3(0, 3.6, 0),
    new THREE.Vector3(1.1, 3.2, 0),
    new THREE.Vector3(2.05, 1.95, 0),
    new THREE.Vector3(2.15, 0, 0),
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.095, 8, false), pearlMat));
  const inner = new THREE.Mesh(new THREE.TubeGeometry(curve, 28, 0.045, 6, false), goldMat);
  inner.position.z = 0.08;
  g.add(inner);

  const roseGeo = new THREE.DodecahedronGeometry(0.22, 1);
  const leafGeo = new THREE.SphereGeometry(0.18, 7, 6);
  const leafMat = new THREE.MeshStandardMaterial({ color: '#4fae55', roughness: 0.65 });
  const rMats = ['#f26da2', '#ffd659', '#c28cf2', '#ffffff', '#ff98b6'].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, emissive: c, emissiveIntensity: 0.14 })
  );
  for (let i = 0; i <= 24; i += 1) {
    const pt = curve.getPoint(i / 24);
    const lf = new THREE.Mesh(leafGeo, leafMat);
    lf.position.set(pt.x + Math.sin(i * 2) * 0.16, pt.y + Math.cos(i * 1.7) * 0.12, 0.1);
    lf.scale.set(1.25, 0.6, 0.9);
    g.add(lf);
    const r = new THREE.Mesh(roseGeo, rMats[i % rMats.length]);
    r.position.set(pt.x + Math.cos(i * 2.5) * 0.15, pt.y + Math.sin(i * 2.1) * 0.12, 0.18);
    r.scale.setScalar(0.68 + (i % 3) * 0.14);
    g.add(r);
  }
  return g;
}

function createGrassAndHedges(scene) {
  // 14 شجيرة كوبية مزهرة لطيفة عند حدود الممرات والتلال
  const shrubGeo = new THREE.IcosahedronGeometry(1, 2);
  const sMats = ['#4fae56', '#67c75c', '#84d86b'].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8 }));
  const bGeo = new THREE.SphereGeometry(0.16, 7, 6);
  const bMats = ['#ff85b8', '#ffd84d', '#d0a2f5', '#fff8fb'].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.15 })
  );
  for (let i = 0; i < 14; i += 1) {
    const a = (i / 14) * Math.PI * 2 + 0.18;
    const rad = 10.6 + (i % 2) * 1.1;
    const x = Math.cos(a) * rad;
    const z = Math.sin(a) * rad;
    if (z > 8.0 && Math.abs(x) < 3.8) continue;
    const sg = new THREE.Group();
    sg.position.set(x, getTerrainHeight(x, z) + 0.28, z);
    const sc = 0.72 + (i % 3) * 0.18;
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

  // 800 نصل عشب متمايل حول الحديقة والتلال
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
    // إبقاء الممرات المتعامدة نظيفة نسبيًا
    if (Math.abs(x) < 0.75 || Math.abs(z + 0.15) < 0.72) continue;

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

function createFestiveArch(x, z, rotY = 0) {
  const g = createFloralArch(x, z, rotY);
  const bulbGeo = new THREE.SphereGeometry(0.085, 8, 8);
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff3b8' });
  const bulbs = [];
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.12, 0.25, 0.16),
    new THREE.Vector3(-2.0, 1.98, 0.16),
    new THREE.Vector3(-1.1, 3.22, 0.16),
    new THREE.Vector3(0, 3.62, 0.16),
    new THREE.Vector3(1.1, 3.22, 0.16),
    new THREE.Vector3(2.0, 1.98, 0.16),
    new THREE.Vector3(2.12, 0.25, 0.16),
  ]);
  const flagColors = ['#ff8ec0', '#c89cf5', '#ffe17d', '#9ee6d4', '#ffb899'];
  const flagGeo = new THREE.ConeGeometry(0.14, 0.28, 3);
  flagGeo.rotateX(Math.PI);

  for (let i = 1; i < 12; i += 1) {
    const pt = curve.getPoint(i / 12);
    const bulb = new THREE.Mesh(bulbGeo, bulbMat.clone());
    bulb.position.copy(pt).add(new THREE.Vector3(0, -0.14, 0.12));
    g.add(bulb);
    bulbs.push({ mesh: bulb, ph: i * 0.7 });

    if (i >= 3 && i <= 9) {
      const col = flagColors[i % flagColors.length];
      const flag = new THREE.Mesh(
        flagGeo,
        new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.45, roughness: 0.55 })
      );
      flag.position.copy(pt).add(new THREE.Vector3(0, -0.34, 0.08));
      g.add(flag);
    }
  }
  return { g, bulbs };
}

function createEntranceRoseWalkway(scene, stoneMat) {
  const bulbs = [];
  // تمديد ممر الحجر الكريمي الجنوبي للدخول السينمائي (z = 11.2 -> 21.0)
  const stepGeo = new THREE.CylinderGeometry(0.48, 0.54, 0.09, 12);
  for (let z = 11.2; z <= 21.2; z += 1.05) {
    const m = new THREE.Mesh(stepGeo, stoneMat);
    m.position.set(Math.sin(z * 0.28) * 0.16, 0.025, z);
    m.scale.set(1.38, 1, 0.92);
    m.receiveShadow = true;
    scene.add(m);
  }

  // قوسان مزهران مع أضواء وأعلام زينة باستيل على طول ممر الدخول
  const archFar = createFestiveArch(0, 11.2, 0);
  const archNear = createFestiveArch(0, 16.0, 0);
  scene.add(archFar.g, archNear.g);
  bulbs.push(...archFar.bulbs, ...archNear.bulbs);

  // صفّان غنيّان من شجيرات الورود المتنوعة والفوانيس البيضاء على جانبي الممر
  const shrubGeo = new THREE.IcosahedronGeometry(0.68, 1);
  const leafMats = ['#4dad55', '#64c65c', '#7fd669'].map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.78 })
  );
  const roseGeo = new THREE.DodecahedronGeometry(0.24, 1);
  const roseColors = ['#f2649d', '#ff9ec4', '#b882f2', '#fff7fb', '#ffd75e', '#d69cf5'];
  const roseMats = roseColors.map(
    (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, emissive: c, emissiveIntensity: 0.14 })
  );

  const postMat = new THREE.MeshStandardMaterial({ color: '#fffaf5', roughness: 0.45 });
  const lampBulbMat = new THREE.MeshBasicMaterial({ color: '#fff2b0' });

  const zSpots = [11.9, 13.0, 14.1, 15.1, 16.8, 17.9, 19.0, 20.1];
  zSpots.forEach((z, idx) => {
    [-1, 1].forEach((side) => {
      const bx = side * (2.15 + (idx % 2) * 0.35);
      const bush = new THREE.Group();
      bush.position.set(bx, 0.32, z);
      const s = 0.85 + ((idx + (side > 0 ? 1 : 0)) % 3) * 0.18;
      bush.scale.set(s * 1.12, s * 0.88, s * 1.12);

      const foliage = new THREE.Mesh(shrubGeo, leafMats[(idx + (side > 0 ? 1 : 0)) % leafMats.length]);
      foliage.castShadow = true;
      bush.add(foliage);

      for (let k = 0; k < 6; k += 1) {
        const ang = (k / 6) * Math.PI * 2 + idx * 0.5;
        const rose = new THREE.Mesh(roseGeo, roseMats[(idx * 2 + k + (side > 0 ? 2 : 0)) % roseMats.length]);
        rose.position.set(Math.cos(ang) * 0.46, 0.24 + (k % 2) * 0.18, Math.sin(ang) * 0.42);
        rose.scale.setScalar(0.75 + (k % 3) * 0.16);
        bush.add(rose);
      }
      scene.add(bush);

      // فوانيس حديقة بيضاء صغيرة دافئة على جانبي الممر
      if (idx === 1 || idx === 5) {
        const lp = new THREE.Group();
        lp.position.set(side * 1.85, 0, z + 0.45);
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 1.85, 8), postMat);
        pole.position.y = 0.92;
        const globe = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), lampBulbMat.clone());
        globe.position.y = 1.94;
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.16, 8), postMat);
        cap.position.y = 2.12;
        lp.add(pole, globe, cap);
        scene.add(lp);
        bulbs.push({ mesh: globe, ph: idx + side });
      }
    });
  });

  return { bulbs };
}

function createFairytaleFerrisWheel(scene, x = -10.6, z = -13.2) {
  const baseY = getTerrainHeight(x, z) - 0.15;
  const g = new THREE.Group();
  g.position.set(x, baseY, z);
  g.rotation.y = 0.42;

  const creamMat = new THREE.MeshStandardMaterial({ color: '#fff8f2', roughness: 0.42 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#e6be72', roughness: 0.3, metalness: 0.48 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: '#f68ec0', roughness: 0.42, emissive: '#f68ec0', emissiveIntensity: 0.12 });

  // قاعدة ودعامتان على شكل A
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.9, 0.34, 16), creamMat);
  platform.position.y = 0.17;
  g.add(platform);

  const hubY = 4.55;
  [-0.55, 0.55].forEach((sz) => {
    [-1.4, 1.4].forEach((sx) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 4.9, 8), creamMat);
      leg.position.set(sx * 0.55, hubY * 0.5, sz);
      leg.rotation.z = sx > 0 ? 0.28 : -0.28;
      g.add(leg);
    });
  });

  const rotor = new THREE.Group();
  rotor.position.y = hubY;
  const R = 3.15;

  // حلقتان مزدوجتان + إطارات مضيئة
  [-0.42, 0.42].forEach((rz) => {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(R, 0.085, 8, 32), pinkMat);
    rim.position.z = rz;
    rotor.add(rim);
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(R * 0.62, 0.055, 6, 24), goldMat);
    innerRim.position.z = rz;
    rotor.add(innerRim);
  });

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 1.25, 14), goldMat);
  hub.rotation.x = Math.PI * 0.5;
  rotor.add(hub);

  const gondolaColors = ['#ff85b8', '#c190f5', '#ffd85e', '#98e2d2', '#ffb294', '#a8d5ff', '#ff9ec8', '#d2a8f7'];
  const gondolas = [];
  const lights = [];
  const bulbGeo = new THREE.SphereGeometry(0.095, 7, 6);
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff3ba' });

  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, R * 2, 6), goldMat);
    spoke.rotation.z = a;
    rotor.add(spoke);

    const cx = Math.cos(a) * R;
    const cy = Math.sin(a) * R;

    const bulb = new THREE.Mesh(bulbGeo, bulbMat.clone());
    bulb.position.set(cx, cy, 0.5);
    rotor.add(bulb);
    lights.push({ mesh: bulb, ph: i * 0.8 });

    const gPiv = new THREE.Group();
    gPiv.position.set(cx, cy, 0);

    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.9, 6), goldMat);
    bar.rotation.x = Math.PI * 0.5;
    gPiv.add(bar);

    const carMat = new THREE.MeshStandardMaterial({
      color: gondolaColors[i],
      roughness: 0.38,
      emissive: gondolaColors[i],
      emissiveIntensity: 0.14,
    });
    const car = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), carMat);
    car.position.y = -0.44;
    car.scale.set(0.95, 1.05, 0.95);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.24, 10), creamMat);
    roof.position.y = 0.04;
    gPiv.add(car, roof);

    rotor.add(gPiv);
    gondolas.push(gPiv);
  }

  g.add(rotor);
  scene.add(g);
  return { rotor, gondolas, lights };
}

function createFairytaleCarousel(scene, x = 10.6, z = -12.8) {
  const baseY = getTerrainHeight(x, z) - 0.15;
  const g = new THREE.Group();
  g.position.set(x, baseY, z);

  const creamMat = new THREE.MeshStandardMaterial({ color: '#fffaf4', roughness: 0.44 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#e6be72', roughness: 0.28, metalness: 0.5 });
  const pinkMat = new THREE.MeshStandardMaterial({ color: '#f584b7', roughness: 0.44, emissive: '#f584b7', emissiveIntensity: 0.1 });
  const lilacMat = new THREE.MeshStandardMaterial({ color: '#c496f5', roughness: 0.44, emissive: '#c496f5', emissiveIntensity: 0.1 });

  // المنصة الدائرية
  const base = new THREE.Mesh(new THREE.CylinderGeometry(2.85, 3.05, 0.46, 20), creamMat);
  base.position.y = 0.23;
  base.receiveShadow = true;
  g.add(base);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.86, 0.08, 8, 28), goldMat);
  rim.rotation.x = Math.PI * 0.5;
  rim.position.y = 0.45;
  g.add(rim);

  const spinner = new THREE.Group();
  // العمود المركزي
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.52, 3.4, 14), goldMat);
  core.position.y = 2.1;
  spinner.add(core);

  // السقف المخروطي المخطط بنعومة بالوردي والموف والأبيض (بدون أي نتوءات)
  const roofY = 3.7;
  const roofH = 1.95;
  const roofCanvas = document.createElement('canvas');
  roofCanvas.width = 512;
  roofCanvas.height = 128;
  const rctx = roofCanvas.getContext('2d');
  const stripeCols = ['#ff8cc0', '#fffaf5', '#c89cf5', '#fffaf5'];
  const stripeCount = 16;
  const sw = roofCanvas.width / stripeCount;
  for (let s = 0; s < stripeCount; s += 1) {
    rctx.fillStyle = stripeCols[s % stripeCols.length];
    rctx.fillRect(s * sw, 0, sw + 1, roofCanvas.height);
  }
  const roofTex = new THREE.CanvasTexture(roofCanvas);
  roofTex.colorSpace = THREE.SRGBColorSpace;
  const canopyMat = new THREE.MeshStandardMaterial({
    map: roofTex,
    roughness: 0.42,
    emissive: '#ffdfee',
    emissiveIntensity: 0.14,
  });
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(3.05, roofH, 32), canopyMat);
  canopy.position.y = roofY + roofH * 0.5;
  spinner.add(canopy);
  const valance = new THREE.Mesh(new THREE.TorusGeometry(3.02, 0.1, 8, 32), goldMat);
  valance.rotation.x = Math.PI * 0.5;
  valance.position.y = roofY + 0.05;
  spinner.add(valance);
  const spire = new THREE.Mesh(new THREE.SphereGeometry(0.26, 10, 8), goldMat);
  spire.position.y = roofY + roofH + 0.14;
  spinner.add(spire);

  // أضواء احتفالية على حافة السقف
  const lights = [];
  const bulbGeo = new THREE.SphereGeometry(0.09, 7, 6);
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff3ba' });
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const b = new THREE.Mesh(bulbGeo, bulbMat.clone());
    b.position.set(Math.cos(a) * 2.98, roofY + 0.04, Math.sin(a) * 2.98);
    spinner.add(b);
    lights.push({ mesh: b, ph: i * 0.6 });
  }

  // 6 أعمدة ذهبية و6 خيول كرتونية باستيل لطيفة تتمايل صعودًا وهبوطًا
  const ponyColors = ['#ffd6e8', '#ffffff', '#e6d4ff', '#fff0b8', '#d2f5ec', '#ffe0cc'];
  const ponies = [];
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const px = Math.cos(a) * 2.08;
    const pz = Math.sin(a) * 2.08;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 3.3, 6), goldMat);
    pole.position.set(px, 2.05, pz);
    spinner.add(pole);

    const pg = new THREE.Group();
    pg.position.set(px, 1.45, pz);
    pg.rotation.y = -a + Math.PI * 0.5;
    const pMat = new THREE.MeshStandardMaterial({ color: ponyColors[i], roughness: 0.48 });
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.44, 5, 8), pMat);
    body.rotation.x = Math.PI * 0.5;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), pMat);
    head.position.set(0, 0.28, 0.34);
    const saddle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.26), i % 2 === 0 ? pinkMat : lilacMat);
    saddle.position.set(0, 0.18, 0);
    pg.add(body, head, saddle);
    spinner.add(pg);
    ponies.push({ pg, ph: i * 1.1 });
  }

  g.add(spinner);
  scene.add(g);
  return { spinner, ponies, lights };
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

  // قطرات ماء متألقة تصعد وتتساقط في أقواس ناعمة
  const dropGeo = new THREE.SphereGeometry(0.068, 6, 6);
  const dropMat = new THREE.MeshBasicMaterial({ color: '#e6faff', transparent: true, opacity: 0.85 });
  const drops = [];
  for (let i = 0; i < 18; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const m = new THREE.Mesh(dropGeo, dropMat);
    g.add(m);
    drops.push({ m, a, ph: (i / 18) });
  }

  scene.add(g);
  return { drops };
}

function createFestiveLightGarlands(scene) {
  const bulbs = [];
  const bulbGeo = new THREE.SphereGeometry(0.09, 7, 6);
  const bulbMat = new THREE.MeshBasicMaterial({ color: '#fff3ba' });
  const wireMat = new THREE.MeshBasicMaterial({ color: '#e6c69c', transparent: true, opacity: 0.55 });

  const spans = [
    [new THREE.Vector3(-8.4, 3.8, -10.8), new THREE.Vector3(-2.1, 3.55, -10.8)],
    [new THREE.Vector3(2.1, 3.55, -10.8), new THREE.Vector3(8.4, 3.8, -10.8)],
  ];
  spans.forEach(([p0, p2], si) => {
    const mid = p0.clone().lerp(p2, 0.5);
    mid.y -= 0.72;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.02, 5, false), wireMat));
    for (let i = 1; i < 9; i += 1) {
      const b = new THREE.Mesh(bulbGeo, bulbMat.clone());
      b.position.copy(curve.getPoint(i / 9)).add(new THREE.Vector3(0, -0.06, 0));
      scene.add(b);
      bulbs.push({ mesh: b, ph: si * 2 + i * 0.75 });
    }
  });
  return bulbs;
}

export function createGardenEnvironment(scene) {
  scene.fog = new THREE.FogExp2('#f6edf8', 0.0046);
  scene.background = new THREE.Color('#d2ecff');

  // إضاءة نهارية ربيعية مشرقة تمنح المنظور الجوي وممر الورود وضوحًا وعمقًا رائعين
  scene.add(new THREE.HemisphereLight('#fffaf5', '#4b9e4b', 1.16));

  const sun = new THREE.DirectionalLight('#fff2d6', 1.38);
  sun.position.set(16, 28, 16);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 4;
  sun.shadow.camera.far = 75;
  const sd = 22;
  sun.shadow.camera.left = -sd;
  sun.shadow.camera.right = sd;
  sun.shadow.camera.top = sd;
  sun.shadow.camera.bottom = -sd;
  sun.shadow.bias = -0.0005;
  scene.add(sun);

  const rim = new THREE.DirectionalLight('#ebd2ff', 0.56);
  rim.position.set(-14, 12, -16);
  scene.add(rim);

  scene.add(createAerialSky());
  const clouds = createFluffyClouds(scene);

  // أرضية الحديقة الكبيرة المتدرجة كتلال دائرية خضراء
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

  // البركة والجسر المقوس والممرات
  const pond = createCentralPondAndBridge(scene, stoneMat);
  createParkPathways(scene, stoneMat);

  // ممر الورود السينمائي للدخول من الجنوب + القوس الشمالي المزيّن بالأضواء
  const walkway = createEntranceRoseWalkway(scene, stoneMat);
  const northArch = createFestiveArch(0, -10.8, 0);
  scene.add(northArch.g);
  const garlandBulbs = createFestiveLightGarlands(scene);
  const allBulbs = [...walkway.bulbs, ...northArch.bulbs, ...garlandBulbs];

  // لمسات الملاهي الخيالية والنافورة في الخلفية (لا تحجب أي زهرة أو اسم)
  const ferris = createFairytaleFerrisWheel(scene, -7.8, -12.6);
  const carousel = createFairytaleCarousel(scene, 7.8, -12.6);
  const fountain = createGardenFountain(scene, 0, -8.3);
  allBulbs.push(...ferris.lights, ...carousel.lights);

  // 3 مقاعد حديقة بيضاء لطيفة
  scene.add(createGardenBench(-4.2, -0.15, Math.PI * 0.5));
  scene.add(createGardenBench(4.2, -0.15, -Math.PI * 0.5));
  scene.add(createGardenBench(0, -6.1, 0));

  // أشجار قصصية تحيط بمحيط الحديقة (مفتوحة أمام ممر الورود الجنوبي وأمام العجلة والدوامة!)
  const treeStyles = ['pink', 'green', 'lilac', 'yellow', 'pink', 'green', 'lilac', 'pink'];
  const trees = [];
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2 + 0.14;
    const rad = 12.8 + (i % 3) * 1.25;
    const x = Math.cos(a) * rad;
    const z = Math.sin(a) * rad;
    // فتح مجال ممر الورود الجنوبي
    if (z > 8.5 && Math.abs(x) < 5.6) continue;
    // إبقاء العجلة الدوارة والدوامة مكشوفتين بوضوح في الخلفية
    if (Math.hypot(x + 7.8, z + 12.6) < 6.4) continue;
    if (Math.hypot(x - 7.8, z + 12.6) < 6.4) continue;
    const t = createPerimeterTree({
      x, z,
      scale: 1.05 + (i % 3) * 0.18,
      style: treeStyles[i % treeStyles.length],
      seed: i * 1.3,
    });
    scene.add(t.g);
    trees.push(t);
  }

  const grass = createGrassAndHedges(scene);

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

      // دوران العجلة الدوارة وثبات الكبائن عموديًا
      ferris.rotor.rotation.z = time * 0.28;
      ferris.gondolas.forEach((gp) => {
        gp.rotation.z = -ferris.rotor.rotation.z;
      });

      // دوران دوامة الخيل وتمايل الخيول
      carousel.spinner.rotation.y = time * 0.55;
      carousel.ponies.forEach((p) => {
        p.pg.position.y = 1.45 + Math.sin(time * 3.1 + p.ph) * 0.24;
      });

      // حركة أقواس ماء النافورة
      fountain.drops.forEach((d) => {
        const u = (time * 0.95 + d.ph) % 1;
        const r = u * 1.15;
        const y = 1.42 + Math.sin(u * Math.PI) * 0.85 - u * 0.85;
        d.m.position.set(Math.cos(d.a) * r, y, Math.sin(d.a) * r);
        const s = 0.7 + Math.sin(u * Math.PI) * 0.55;
        d.m.scale.setScalar(s);
      });

      // تلألؤ ناعم للأضواء الاحتفالية
      allBulbs.forEach((b) => {
        const pulse = 0.85 + Math.sin(time * 3.2 + b.ph) * 0.15;
        b.mesh.scale.setScalar(pulse);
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
