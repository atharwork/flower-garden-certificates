/**
 * مؤثرات الحياة والحركة عبر الحديقة وممر الورود الافتتاحي:
 * - 14 فراشة ملونة بأجنحة مزخرفة (تشمل فراشات تحلّق داخل ممر الورود الجنوبي!)
 * - 130 لمعة ضوئية دافئة + 40 نجمة خيالية مضيئة متلألئة في الخلفية
 * - 80 بتلة ملونة تتطاير برقة عبر الحديقة وممر الدخول
 * - انفجار بريق ذهبي ووردي عند تفتح أي زهرة
 */
import * as THREE from '../assets/vendor/three.module.js';

function createSoftBokehTexture(inner = 'rgba(255,252,218,1)', outer = 'rgba(255,212,232,0.5)') {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, inner);
  g.addColorStop(0.45, outer);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createStarSpriteTexture() {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  ctx.translate(32, 32);
  const g = ctx.createRadialGradient(0, 0, 1, 0, 0, 30);
  g.addColorStop(0, 'rgba(255, 255, 240, 1)');
  g.addColorStop(0.35, 'rgba(255, 232, 165, 0.78)');
  g.addColorStop(1, 'rgba(255, 210, 235, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const r = i % 2 === 0 ? 22 : 5;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPetalSpriteTexture(topHex, botHex) {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.translate(32, 32);
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.bezierCurveTo(22, -16, 20, 16, 0, 26);
  ctx.bezierCurveTo(-20, 16, -22, -16, 0, -24);
  const g = ctx.createLinearGradient(0, -24, 0, 24);
  g.addColorStop(0, topHex);
  g.addColorStop(1, botHex);
  ctx.fillStyle = g;
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createButterflyWingTexture(baseHex, tipHex) {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 128, 128, 0);
  g.addColorStop(0, baseHex);
  g.addColorStop(1, tipHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.arc(82, 42, 14, 0, Math.PI * 2);
  ctx.arc(70, 74, 9, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createButterfly(c1, c2, seed) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.025, 0.16, 4, 6),
    new THREE.MeshBasicMaterial({ color: '#4f3744' })
  );
  body.rotation.x = Math.PI * 0.5;
  group.add(body);

  const wingGeo = new THREE.ShapeGeometry(
    (() => {
      const s = new THREE.Shape();
      s.moveTo(0, 0);
      s.bezierCurveTo(0.08, 0.18, 0.32, 0.28, 0.28, 0.08);
      s.bezierCurveTo(0.26, -0.02, 0.14, -0.06, 0.19, -0.16);
      s.bezierCurveTo(0.14, -0.24, 0.03, -0.14, 0, -0.02);
      return s;
    })(),
    10
  );

  const mat = new THREE.MeshStandardMaterial({
    map: createButterflyWingTexture(c1, c2),
    emissive: c2,
    emissiveIntensity: 0.3,
    roughness: 0.38,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.94,
  });

  const leftWing = new THREE.Group();
  const lw = new THREE.Mesh(wingGeo, mat);
  lw.rotation.x = -Math.PI * 0.5;
  leftWing.add(lw);

  const rightWing = new THREE.Group();
  const rw = new THREE.Mesh(wingGeo, mat);
  rw.rotation.x = -Math.PI * 0.5;
  rw.scale.x = -1;
  rightWing.add(rw);

  group.add(leftWing, rightWing);
  group.scale.setScalar(0.95 + (seed % 2) * 0.22);
  return { group, leftWing, rightWing, seed };
}

export function createGardenAtmosphere(scene) {
  // 1) 14 فراشة ملونة (10 فوق أرجاء الحديقة + 4 تحلّق في ممر الورود الجنوبي)
  const bDefs = [
    ['#ff7ab3', '#ffd6e8', 0.4, 2.5, 4.2, 0.48, -2.5],
    ['#ffd84d', '#fff4ba', 1.8, 2.9, 5.1, 0.44, 3.2],
    ['#b882f5', '#f2e4ff', 3.1, 2.4, 4.8, 0.42, -5.5],
    ['#ff9eb8', '#fff4f8', 4.4, 3.0, 3.8, 0.5, 5.8],
    ['#ffe066', '#fff9d6', 5.7, 2.7, 5.6, 0.46, 0.5],
    ['#d494f7', '#fae8ff', 2.6, 3.2, 4.6, 0.4, -7.2],
    ['#ffa3b5', '#ffece8', 1.1, 2.6, 4.4, 0.52, -0.8],
    ['#b8c9ff', '#eef2ff', 3.9, 2.8, 5.0, 0.45, 2.1],
    ['#ff88bb', '#ffe6f0', 0.9, 2.7, 4.0, 0.47, 6.4],
    ['#ffd154', '#fff5c8', 2.2, 3.1, 5.4, 0.41, -4.1],
    // فراشات ممر الورود أثناء الدخول السينمائي
    ['#ff7fb4', '#ffe2ef', 0.6, 1.9, 1.8, 0.65, 16.5],
    ['#c58df5', '#f3e5ff', 2.1, 2.4, 1.7, 0.58, 14.2],
    ['#ffd960', '#fff6cc', 3.8, 1.75, 1.9, 0.62, 12.6],
    ['#a3e4d7', '#e6fff9', 5.0, 2.2, 1.65, 0.56, 15.1],
  ];
  const butterflies = bDefs.map(([c1, c2, seed, baseY, rx, speed, cz]) => {
    const bf = createButterfly(c1, c2, seed);
    scene.add(bf.group);
    return { ...bf, baseY, rx, speed, cz };
  });

  // 2) 130 لمعة ضوئية دافئة موزعة على الحديقة وممر الدخول
  const spCount = 130;
  const spPos = new Float32Array(spCount * 3);
  const spMeta = [];
  for (let i = 0; i < spCount; i += 1) {
    const inCorridor = i >= 108;
    const x = inCorridor ? (Math.random() - 0.5) * 6.4 : (Math.random() - 0.5) * 21;
    const y = inCorridor ? 0.9 + Math.random() * 3.0 : 1.0 + Math.random() * 4.5;
    const z = inCorridor ? 10.5 + Math.random() * 10.5 : (Math.random() - 0.5) * 20;
    spPos[i * 3] = x;
    spPos[i * 3 + 1] = y;
    spPos[i * 3 + 2] = z;
    spMeta.push({ x, y, z, phase: Math.random() * Math.PI * 2, speed: 0.42 + Math.random() * 0.58 });
  }
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  const spMat = new THREE.PointsMaterial({
    map: createSoftBokehTexture(),
    size: 0.3,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  scene.add(new THREE.Points(spGeo, spMat));

  // 3) 40 نجمة مضيئة متلألئة فوق الخلفية الاحتفالية والعجلة والدوامة
  const starCount = 40;
  const starPos = new Float32Array(starCount * 3);
  const starMeta = [];
  for (let i = 0; i < starCount; i += 1) {
    const x = (Math.random() - 0.5) * 32;
    const y = 3.8 + Math.random() * 8.5;
    const z = -16.5 + Math.random() * 20;
    starPos[i * 3] = x;
    starPos[i * 3 + 1] = y;
    starPos[i * 3 + 2] = z;
    starMeta.push({ x, y, z, ph: Math.random() * Math.PI * 2 });
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    map: createStarSpriteTexture(),
    size: 0.56,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  scene.add(new THREE.Points(starGeo, starMat));

  // 4) 80 بتلة ملونة متطايرة بلطف (تشمل ممر الورود الجنوبي z حتى +20.5)
  const petalTextures = [
    createPetalSpriteTexture('#fff5f9', '#f68db8'),
    createPetalSpriteTexture('#fffdf0', '#ffd859'),
    createPetalSpriteTexture('#ffffff', '#ffe4ee'),
    createPetalSpriteTexture('#f7ebff', '#c996f5'),
  ];
  const pMats = petalTextures.map((tex) => new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.9,
    side: THREE.DoubleSide,
    depthWrite: false,
  }));
  const pGeo = new THREE.PlaneGeometry(0.22, 0.22);
  const fallingPetals = [];
  for (let i = 0; i < 80; i += 1) {
    const inCorridor = i >= 60;
    const m = new THREE.Mesh(pGeo, pMats[i % pMats.length]);
    m.position.set(
      inCorridor ? (Math.random() - 0.5) * 6.5 : (Math.random() - 0.5) * 20,
      0.8 + Math.random() * 6.5,
      inCorridor ? 10.5 + Math.random() * 10.0 : (Math.random() - 0.5) * 20
    );
    m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    scene.add(m);
    fallingPetals.push({
      mesh: m,
      phase: Math.random() * Math.PI * 2,
      fallSpeed: 0.26 + Math.random() * 0.22,
      drift: 0.35 + Math.random() * 0.35,
    });
  }

  // 5) انفجار البريق عند تفتح الزهرة
  const burstMax = 52;
  const burstPos = new Float32Array(burstMax * 3);
  for (let i = 0; i < burstMax; i += 1) burstPos[i * 3 + 1] = -99;
  const burstGeo = new THREE.BufferGeometry();
  burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
  const burstMat = new THREE.PointsMaterial({
    map: createSoftBokehTexture('rgba(255,252,216,1)', 'rgba(255,176,214,0.78)'),
    size: 0.4,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  scene.add(new THREE.Points(burstGeo, burstMat));
  const burstParticles = Array.from({ length: burstMax }, () => ({ life: 0, vx: 0, vy: 0, vz: 0 }));

  function spawnBloomBurst(origin, colorHex = '#ff9ec2') {
    burstMat.color.set(colorHex).lerp(new THREE.Color('#fff5cf'), 0.42);
    for (let i = 0; i < burstMax; i += 1) {
      const ang = (i / burstMax) * Math.PI * 2 + Math.random() * 0.3;
      const elev = 0.28 + Math.random() * 1.15;
      const spd = 0.85 + Math.random() * 1.75;
      burstPos[i * 3] = origin.x;
      burstPos[i * 3 + 1] = origin.y + 0.1;
      burstPos[i * 3 + 2] = origin.z;
      burstParticles[i] = {
        life: 1.05 + Math.random() * 0.65,
        vx: Math.cos(ang) * spd * 0.72,
        vy: elev * 1.5,
        vz: Math.sin(ang) * spd * 0.72,
      };
    }
    burstGeo.attributes.position.needsUpdate = true;
  }

  function update(time, dt) {
    const clampDt = Math.min(dt, 0.05);

    butterflies.forEach((bf) => {
      const t = time * bf.speed + bf.seed;
      const x = Math.sin(t) * bf.rx;
      const z = bf.cz + Math.sin(t * 2) * (bf.cz > 10 ? 0.9 : 1.65);
      const y = bf.baseY + Math.sin(t * 1.6) * 0.42;
      bf.group.position.set(x, y, z);
      bf.group.lookAt(
        Math.sin(t + 0.08) * bf.rx,
        bf.baseY + Math.sin((t + 0.08) * 1.6) * 0.42,
        bf.cz + Math.sin((t + 0.08) * 2) * (bf.cz > 10 ? 0.9 : 1.65)
      );
      const flap = Math.sin(time * 16 + bf.seed * 3) * 0.94;
      bf.leftWing.rotation.z = flap;
      bf.rightWing.rotation.z = -flap;
    });

    for (let i = 0; i < spCount; i += 1) {
      const m = spMeta[i];
      spPos[i * 3] = m.x + Math.sin(time * m.speed + m.phase) * 0.2;
      spPos[i * 3 + 1] = m.y + Math.cos(time * m.speed * 0.8 + m.phase) * 0.24;
    }
    spGeo.attributes.position.needsUpdate = true;
    spMat.opacity = 0.58 + Math.sin(time * 1.9) * 0.18;

    for (let i = 0; i < starCount; i += 1) {
      const m = starMeta[i];
      starPos[i * 3 + 1] = m.y + Math.sin(time * 0.9 + m.ph) * 0.28;
    }
    starGeo.attributes.position.needsUpdate = true;
    starMat.opacity = 0.6 + Math.sin(time * 2.4) * 0.26;

    fallingPetals.forEach((fp) => {
      fp.mesh.position.y -= fp.fallSpeed * clampDt;
      fp.mesh.position.x += Math.sin(time * 0.85 + fp.phase) * fp.drift * clampDt;
      fp.mesh.rotation.x += 0.9 * clampDt;
      fp.mesh.rotation.y += 0.72 * clampDt;
      if (fp.mesh.position.y < 0.18) {
        fp.mesh.position.y = 6.8 + Math.random() * 1.8;
      }
    });

    let active = false;
    for (let i = 0; i < burstMax; i += 1) {
      const p = burstParticles[i];
      if (p.life > 0) {
        active = true;
        p.life -= clampDt;
        p.vy -= 1.05 * clampDt;
        burstPos[i * 3] += p.vx * clampDt;
        burstPos[i * 3 + 1] += p.vy * clampDt;
        burstPos[i * 3 + 2] += p.vz * clampDt;
      } else {
        burstPos[i * 3 + 1] = -99;
      }
    }
    if (active) burstGeo.attributes.position.needsUpdate = true;
  }

  return { update, spawnBloomBurst };
}
