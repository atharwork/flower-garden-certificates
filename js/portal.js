/**
 * زهرة الدخول ثلاثية الأبعاد (بوابة العبور إلى الحديقة)
 * - تتمركز في بؤرة المشهد الجوي الافتتاحي بحجم كبير وبارز ومظهر مخملي مضيء
 * - عند الضغط عليها (أو على زر «ابدئي رحلتك» المثبّت عليها):
 *   1) تتفتح طبقات البتلات الثلاث تدريجيًا بتتابع ناعم
 *   2) تخرج 12 فراشة مضيئة من قلب الزهرة في مسارات حلزونية متلألئة
 *   3) تتوهج هالة قلب الزهرة وتذوب الزهرة بنعومة مع عبور الكاميرا داخلها
 */
import * as THREE from '../assets/vendor/three.module.js';

function createVelvetTex(outer, mid, inner, core) {
  const w = 192;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, h, 0, 0);
  g.addColorStop(0.0, core);
  g.addColorStop(0.24, inner);
  g.addColorStop(0.62, mid);
  g.addColorStop(1.0, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i += 1) {
    ctx.strokeStyle = i === 0 ? 'rgba(255,255,255,0.44)' : 'rgba(138,48,96,0.12)';
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + i * 4, h);
    ctx.quadraticCurveTo(w * 0.5 + i * 20, h * 0.45, w * 0.5 + i * 26, h * 0.08);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPetalGeometry({ width = 0.9, length = 1.15, cup = 0.24, arch = 0.2 } = {}) {
  const sx = 12;
  const sy = 12;
  const pos = [];
  const uvs = [];
  const idx = [];
  for (let iy = 0; iy <= sy; iy += 1) {
    const v = iy / sy;
    const prof = Math.pow(Math.max(0, Math.sin(Math.pow(v, 0.48) * Math.PI)), 0.42);
    const cap = v > 0.84 ? Math.cos(((v - 0.84) / 0.16) * Math.PI * 0.46) : 1.0;
    const hw = width * 0.5 * (0.18 + 0.82 * prof) * cap;
    const az = Math.pow(v, 1.25) * arch - Math.sin(v * Math.PI) * cup * 0.65;
    for (let ix = 0; ix <= sx; ix += 1) {
      const u = ix / sx;
      const n = (u - 0.5) * 2;
      pos.push(n * hw, v * length, az - (1 - n * n) * cup * Math.sin(v * Math.PI));
      uvs.push(u, v);
    }
  }
  for (let iy = 0; iy < sy; iy += 1) {
    for (let ix = 0; ix < sx; ix += 1) {
      const a = iy * (sx + 1) + ix;
      idx.push(a, a + 1, a + sx + 2, a, a + sx + 2, a + sx + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

function createGlowSpriteTexture(innerCol, midCol) {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0.0, innerCol);
  g.addColorStop(0.42, midCol);
  g.addColorStop(1.0, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowingButterfly(colorHex, seed) {
  const g = new THREE.Group();
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0);
  wingShape.bezierCurveTo(0.1, 0.22, 0.38, 0.34, 0.34, 0.1);
  wingShape.bezierCurveTo(0.32, -0.02, 0.16, -0.08, 0.22, -0.18);
  wingShape.bezierCurveTo(0.16, -0.28, 0.04, -0.16, 0, -0.02);
  const wingGeo = new THREE.ShapeGeometry(wingShape, 10);
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    blending: THREE.NormalBlending,
    depthWrite: false,
  });

  const left = new THREE.Group();
  const lm = new THREE.Mesh(wingGeo, mat);
  lm.rotation.x = -Math.PI * 0.5;
  left.add(lm);

  const right = new THREE.Group();
  const rm = new THREE.Mesh(wingGeo, mat);
  rm.rotation.x = -Math.PI * 0.5;
  rm.scale.x = -1;
  right.add(rm);

  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createGlowSpriteTexture('rgba(255,250,220,0.75)', 'rgba(255,180,220,0.32)'),
      color: colorHex,
      transparent: true,
      opacity: 0,
      blending: THREE.NormalBlending,
      depthWrite: false,
    })
  );
  glow.scale.setScalar(0.68);

  g.add(left, right, glow);
  g.scale.setScalar(0.88 + (seed % 3) * 0.14);
  g.visible = false;
  return { g, left, right, mat, glowMat: glow.material, seed };
}

export function createEntryPortalFlower(scene) {
  const origin = new THREE.Vector3(0, 2.35, 3.3);
  const group = new THREE.Group();
  group.position.copy(origin);
  const baseScale = 2.45;
  group.scale.setScalar(baseScale);

  // إمالة خفيفة نحو الكاميرا الجوية الافتتاحية لإبراز جمال البتلات
  const blossomTilt = new THREE.Group();
  blossomTilt.rotation.x = 0.28;
  group.add(blossomTilt);

  // أوراق كأس خضراء رقيقة تحت الزهرة
  const calyxMat = new THREE.MeshStandardMaterial({
    color: '#5cbc5d',
    roughness: 0.62,
    transparent: true,
    opacity: 1,
    side: THREE.DoubleSide,
  });
  const sepalGeo = createPetalGeometry({ width: 0.5, length: 0.92, cup: 0.14, arch: 0.34 });
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Group();
    p.rotation.y = a;
    const s = new THREE.Mesh(sepalGeo, calyxMat);
    s.position.set(0, -0.08, 0.18);
    s.rotation.x = 1.48;
    p.add(s);
    blossomTilt.add(p);
  }

  // 3 طبقات بتلات مخملية متدرجة تتفتح بتتابع سينمائي
  const outerMat = new THREE.MeshStandardMaterial({
    map: createVelvetTex('#eb4d91', '#f78ec0', '#ffe0ee', '#ffe285'),
    emissive: '#ff8ec4',
    emissiveIntensity: 0.22,
    roughness: 0.36,
    transparent: true,
    opacity: 1,
    side: THREE.DoubleSide,
  });
  const midMat = new THREE.MeshStandardMaterial({
    map: createVelvetTex('#b97af0', '#e0b8ff', '#fff0fa', '#ffea9c'),
    emissive: '#d6a6ff',
    emissiveIntensity: 0.24,
    roughness: 0.34,
    transparent: true,
    opacity: 1,
    side: THREE.DoubleSide,
  });
  const innerMat = new THREE.MeshStandardMaterial({
    map: createVelvetTex('#ff95c2', '#ffd1e8', '#fff8fc', '#ffe078'),
    emissive: '#ffd2eb',
    emissiveIntensity: 0.28,
    roughness: 0.3,
    transparent: true,
    opacity: 1,
    side: THREE.DoubleSide,
  });

  const petals = [];
  const allFadeMats = [calyxMat, outerMat, midMat, innerMat];
  const tiers = [
    { count: 8, geo: createPetalGeometry({ width: 0.96, length: 1.24, cup: 0.26, arch: 0.24 }), mat: outerMat, rest: 0.62, open: 1.48, r: 0.18, y: 0.0, whorl: 0, off: 0 },
    { count: 7, geo: createPetalGeometry({ width: 0.8, length: 1.06, cup: 0.28, arch: 0.18 }), mat: midMat, rest: 0.42, open: 1.18, r: 0.14, y: 0.04, whorl: 1, off: 0.28 },
    { count: 6, geo: createPetalGeometry({ width: 0.62, length: 0.86, cup: 0.3, arch: 0.12 }), mat: innerMat, rest: 0.24, open: 0.9, r: 0.09, y: 0.08, whorl: 2, off: 0.55 },
  ];

  tiers.forEach((tier) => {
    for (let i = 0; i < tier.count; i += 1) {
      const a = (i / tier.count) * Math.PI * 2 + tier.off;
      const yaw = new THREE.Group();
      yaw.rotation.y = a;
      const hinge = new THREE.Group();
      hinge.position.set(0, tier.y, tier.r);
      hinge.rotation.x = tier.rest;
      hinge.add(new THREE.Mesh(tier.geo, tier.mat));
      yaw.add(hinge);
      blossomTilt.add(yaw);
      petals.push({ hinge, rest: tier.rest, open: tier.open, whorl: tier.whorl });
    }
  });

  // قلب الزهرة الذهبي المتوهج
  const coreMat = new THREE.MeshStandardMaterial({
    color: '#ffe378',
    emissive: '#ffc94d',
    emissiveIntensity: 0.85,
    roughness: 0.22,
    transparent: true,
    opacity: 1,
  });
  allFadeMats.push(coreMat);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), coreMat);
  core.scale.set(1, 0.55, 1);
  core.position.y = 0.14;
  blossomTilt.add(core);

  // هالة ضوئية ذهبية-وردية تحيط بالبوابة
  const haloMat = new THREE.SpriteMaterial({
    map: createGlowSpriteTexture('rgba(255,250,210,0.95)', 'rgba(255,158,208,0.58)'),
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.scale.set(3.2, 3.2, 1);
  halo.position.y = 0.25;
  blossomTilt.add(halo);

  // كرة لمس مريحة على كامل الزهرة
  const hitMesh = new THREE.Mesh(
    new THREE.SphereGeometry(1.55, 12, 10),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = 0.35;
  hitMesh.userData.isPortal = true;
  group.add(hitMesh);

  scene.add(group);

  // 12 فراشة مضيئة تنطلق من قلب الزهرة في مسارات حلزونية عند الضغط عليها
  const bfColors = ['#ffe988', '#ff99c8', '#d8aeff', '#fff8d6', '#a8f0e0', '#ffb3d6'];
  const portalButterflies = Array.from({ length: 12 }, (_, i) => {
    const bf = createGlowingButterfly(bfColors[i % bfColors.length], i * 1.13);
    scene.add(bf.g);
    return {
      ...bf,
      ang0: (i / 12) * Math.PI * 2,
      speed: 1.45 + (i % 3) * 0.28,
      radius: 2.2 + (i % 4) * 1.05,
      rise: 3.4 + (i % 3) * 1.35,
      delay: i * 0.055,
    };
  });

  // رذاذ بريق سحري ينفجر من قلب الزهرة
  const spCount = 56;
  const spPos = new Float32Array(spCount * 3);
  for (let i = 0; i < spCount; i += 1) spPos[i * 3 + 1] = -99;
  const spGeo = new THREE.BufferGeometry();
  spGeo.setAttribute('position', new THREE.BufferAttribute(spPos, 3));
  const spMat = new THREE.PointsMaterial({
    map: createGlowSpriteTexture('rgba(255,255,220,0.9)', 'rgba(255,172,220,0.52)'),
    size: 0.48,
    transparent: true,
    opacity: 0.68,
    blending: THREE.NormalBlending,
    depthWrite: false,
  });
  scene.add(new THREE.Points(spGeo, spMat));
  const spVel = Array.from({ length: spCount }, () => ({ life: 0, vx: 0, vy: 0, vz: 0 }));

  let isOpening = false;
  let openProgress = 0;
  let butterflyTime = 0;
  let dissolve = 0;
  let hovered = false;

  function triggerOpen() {
    if (isOpening) return;
    isOpening = true;
    butterflyTime = 0;
    const heart = getHeartWorld();
    for (let i = 0; i < spCount; i += 1) {
      const a = (i / spCount) * Math.PI * 2 + Math.random() * 0.3;
      const spd = 1.6 + Math.random() * 3.0;
      spPos[i * 3] = heart.x;
      spPos[i * 3 + 1] = heart.y;
      spPos[i * 3 + 2] = heart.z;
      spVel[i] = {
        life: 1.8 + Math.random() * 1.1,
        vx: Math.cos(a) * spd,
        vy: 1.8 + Math.random() * 3.2,
        vz: Math.sin(a) * spd * 0.85,
      };
    }
    spGeo.attributes.position.needsUpdate = true;
  }

  function setDissolve(t) {
    dissolve = Math.max(0, Math.min(1, t));
    const vis = 1 - dissolve;
    group.visible = vis > 0.02;
    allFadeMats.forEach((m) => { m.opacity = vis; });
    haloMat.opacity = (0.55 + openProgress * 0.4) * vis;
  }

  function setHovered(v) {
    hovered = !!v;
  }

  function getHeartWorld() {
    return new THREE.Vector3(0, 0.22, 0).applyMatrix4(blossomTilt.matrixWorld);
  }

  function getLabelAnchorWorld() {
    return new THREE.Vector3(0, 1.02, 0.2).applyMatrix4(blossomTilt.matrixWorld);
  }

  function update(time, dt) {
    const cDt = Math.min(dt, 0.05);

    if (isOpening) {
      openProgress = Math.min(1, openProgress + cDt * 0.88);
      butterflyTime += cDt;
    }

    // حركة تنفس هادئة قبل الفتح
    const breathe = Math.sin(time * 1.8) * 0.04;
    group.position.y = origin.y + Math.sin(time * 1.4) * 0.14;
    group.rotation.y = Math.sin(time * 0.45) * 0.12;
    const hoverPop = hovered && !isOpening ? 1.08 : 1.0;
    const openScale = 1 + openProgress * 0.42;
    group.scale.lerp(new THREE.Vector3().setScalar(baseScale * hoverPop * openScale), Math.min(1, cDt * 5.0));

    petals.forEach((p) => {
      const delay = Math.max(0, Math.min(1, (openProgress - p.whorl * 0.12) / 0.72));
      const eased = 1 - Math.pow(1 - delay, 3);
      p.hinge.rotation.x = p.rest + (p.open - p.rest) * eased + breathe * (1 - openProgress);
    });

    coreMat.emissiveIntensity = 0.85 + Math.sin(time * 2.4) * 0.16 + openProgress * 1.6;
    if (dissolve < 0.99) {
      haloMat.opacity = (0.55 + Math.sin(time * 2.0) * 0.08 + openProgress * 0.42) * (1 - dissolve);
      halo.scale.setScalar(3.2 + openProgress * 2.2 + Math.sin(time * 2.2) * 0.18);
    }

    // خروج الفراشات المضيئة الـ 12 في مسار حلزوني متلألئ
    if (isOpening) {
      const heart = origin;
      portalButterflies.forEach((bf) => {
        const localT = butterflyTime - bf.delay;
        if (localT <= 0 || localT > 3.15) {
          bf.g.visible = false;
          return;
        }
        bf.g.visible = true;
        const u = localT / 3.15;
        const env = u < 0.16 ? u / 0.16 : u > 0.56 ? Math.max(0, (1 - u) / 0.44) : 1.0;
        const ang = bf.ang0 + localT * bf.speed;
        const rad = Math.pow(u, 0.72) * bf.radius;
        const bx = heart.x + Math.cos(ang) * rad;
        const bz = heart.z + Math.sin(ang) * rad - u * 3.8;
        const by = heart.y + 0.5 + u * bf.rise + Math.sin(localT * 5.0 + bf.seed) * 0.3;
        bf.g.position.set(bx, by, bz);
        bf.g.lookAt(bx + Math.cos(ang + 0.3) * 0.8, by + 0.25, bz + Math.sin(ang + 0.3) * 0.8 - 0.6);
        const flap = Math.sin(time * 20 + bf.seed) * 0.95;
        bf.left.rotation.z = flap;
        bf.right.rotation.z = -flap;
        bf.mat.opacity = env * 0.66;
        bf.glowMat.opacity = env * 0.42;
      });
    }

    // تحديث رذاذ البريق السحري
    let activeSp = false;
    for (let i = 0; i < spCount; i += 1) {
      const v = spVel[i];
      if (v.life > 0) {
        activeSp = true;
        v.life -= cDt;
        v.vy -= 1.2 * cDt;
        spPos[i * 3] += v.vx * cDt;
        spPos[i * 3 + 1] += v.vy * cDt;
        spPos[i * 3 + 2] += v.vz * cDt;
      } else {
        spPos[i * 3 + 1] = -99;
      }
    }
    if (activeSp) spGeo.attributes.position.needsUpdate = true;
  }

  return {
    group,
    hitMesh,
    triggerOpen,
    setDissolve,
    setHovered,
    getHeartWorld,
    getLabelAnchorWorld,
    update,
    isOpened: () => isOpening,
  };
}
