/**
 * شخصية النحلة الكرتونية ثلاثية الأبعاد المطوّرة (أسلوب Pixar لطيف ودافئ)
 * - جسم دمعة منحوت بانسيابية بخطوط عسلية ذهبية وبنية مخملية
 * - طوق عنق كريمي منفوش من كرات فرو صغيرة
 * - عيون كبيرة لامعة مع قوس عسلي سفلي ونقطتي بريق ورموش ناعمة ورمش طبيعي
 * - خدود وردية، ابتسامة دافئة، 4 أقدام صغيرة لطيفة، وقرون استشعار متوهجة
 * - زوجان من الأجنحة الشفافة القزحية بعروق ذهبية ترفرف بخفة
 * - ترافق الطالبة تلقائيًا بين المروج وتطير بسعادة نحو الزهرة المختارة
 */
import * as THREE from '../assets/vendor/three.module.js';

function createPlushBeeTexture() {
  const w = 512;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  // أصفر عسلي مشرق ومخملّي
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#3e251a');
  grad.addColorStop(0.14, '#3e251a');
  grad.addColorStop(0.18, '#ffc938');
  grad.addColorStop(0.32, '#ffd85c');
  grad.addColorStop(0.36, '#43271b');
  grad.addColorStop(0.49, '#43271b');
  grad.addColorStop(0.53, '#ffcb3d');
  grad.addColorStop(0.68, '#ffdb66');
  grad.addColorStop(0.72, '#43271b');
  grad.addColorStop(0.84, '#43271b');
  grad.addColorStop(0.88, '#ffd452');
  grad.addColorStop(1.0, '#f5a61f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // ملمس فرو ناعم
  for (let i = 0; i < 850; i += 1) {
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(65,30,10,0.06)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 5, 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createIridescentWingTexture() {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');

  const g = ctx.createRadialGradient(s * 0.3, s * 0.5, 8, s * 0.5, s * 0.5, s * 0.48);
  g.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
  g.addColorStop(0.55, 'rgba(232, 245, 255, 0.78)');
  g.addColorStop(0.85, 'rgba(248, 224, 255, 0.58)');
  g.addColorStop(1, 'rgba(255, 232, 198, 0.25)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  ctx.strokeStyle = 'rgba(222, 178, 102, 0.62)';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, s * 0.5);
  ctx.quadraticCurveTo(s * 0.48, s * 0.36, s * 0.95, s * 0.34);
  ctx.moveTo(s * 0.24, s * 0.47);
  ctx.quadraticCurveTo(s * 0.56, s * 0.66, s * 0.88, s * 0.72);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPollenSparkleTexture() {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 250, 200, 1)');
  g.addColorStop(0.45, 'rgba(255, 214, 108, 0.72)');
  g.addColorStop(1, 'rgba(255, 214, 108, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return new THREE.CanvasTexture(c);
}

export function createBeeGuide(scene) {
  const group = new THREE.Group();
  group.name = 'bee-guide';
  group.scale.setScalar(1.26);
  scene.add(group);

  const inner = new THREE.Group();
  group.add(inner);

  // 1) جسم دمعة منحوت بانسيابية بـ LatheGeometry
  const profile = [];
  for (let i = 0; i <= 18; i += 1) {
    const t = i / 18; // 0 ذيل -> 1 صدر
    const y = (t - 0.5) * 0.86;
    const r = Math.sin(Math.pow(t, 0.62) * Math.PI) * 0.34;
    profile.push(new THREE.Vector2(Math.max(0.012, r), y));
  }
  const bodyGeo = new THREE.LatheGeometry(profile, 28);
  bodyGeo.rotateX(Math.PI * 0.5);
  const bodyMat = new THREE.MeshStandardMaterial({
    map: createPlushBeeTexture(),
    roughness: 0.48,
    metalness: 0.04,
  });
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.castShadow = true;
  inner.add(body);

  // 2) طوق عنق كريمي منفوش من كرات فرو صغيرة
  const fluffMat = new THREE.MeshStandardMaterial({
    color: '#ffe696',
    emissive: '#ffcf5c',
    emissiveIntensity: 0.14,
    roughness: 0.76,
  });
  const fluffGeo = new THREE.SphereGeometry(0.115, 10, 8);
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const puff = new THREE.Mesh(fluffGeo, fluffMat);
    puff.position.set(Math.cos(a) * 0.21, Math.sin(a) * 0.19 + 0.02, 0.27);
    inner.add(puff);
  }

  // 3) الرأس الكرتوني اللطيف
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.285, 26, 20),
    new THREE.MeshStandardMaterial({ color: '#ffcf4c', roughness: 0.42 })
  );
  head.position.set(0, 0.09, 0.42);
  head.castShadow = true;
  inner.add(head);

  // 4) عيون Pixar كبيرة لامعة مع قوس عسلي ونقطتي بريق ورموش صغيرة
  const eyes = [];
  const darkMat = new THREE.MeshStandardMaterial({ color: '#211411', roughness: 0.1, metalness: 0.12 });
  const irisWarmMat = new THREE.MeshBasicMaterial({ color: '#784824', transparent: true, opacity: 0.65 });
  const glintMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const lashMat = new THREE.MeshBasicMaterial({ color: '#2a1813' });

  [-1, 1].forEach((side) => {
    const eg = new THREE.Group();
    eg.position.set(side * 0.118, 0.135, 0.625);

    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.086, 16, 14), darkMat);
    sclera.scale.set(0.95, 1.12, 0.68);
    const warmArc = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), irisWarmMat);
    warmArc.position.set(0, -0.028, 0.036);
    const bigGlint = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), glintMat);
    bigGlint.position.set(side * 0.022, 0.034, 0.056);
    const tinyGlint = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), glintMat);
    tinyGlint.position.set(-side * 0.018, -0.022, 0.058);

    // رمشان لطيفان عند الزاوية الخارجية للعين
    const lash = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.036, 4, 4), lashMat);
    lash.position.set(side * 0.068, 0.06, 0.028);
    lash.rotation.z = -side * 0.95;

    eg.add(sclera, warmArc, bigGlint, tinyGlint, lash);
    inner.add(eg);
    eyes.push(eg);
  });

  // خدود وردية ناعمة
  const blushMat = new THREE.MeshBasicMaterial({ color: '#ff8cae', transparent: true, opacity: 0.78 });
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), blushMat);
    cheek.scale.set(1.3, 0.7, 0.42);
    cheek.position.set(side * 0.175, 0.04, 0.595);
    inner.add(cheek);
  });

  // ابتسامة لطيفة دافئة
  const smileCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.06, 0.045, 0.675),
    new THREE.Vector3(0, 0.012, 0.695),
    new THREE.Vector3(0.06, 0.045, 0.675),
  ]);
  inner.add(new THREE.Mesh(
    new THREE.TubeGeometry(smileCurve, 12, 0.012, 6, false),
    new THREE.MeshBasicMaterial({ color: '#3b2116' })
  ));

  // 5) 4 أقدام صغيرة لطيفة أسفل الجسم
  const pawMat = new THREE.MeshStandardMaterial({ color: '#3d2419', roughness: 0.55 });
  const paws = [];
  [[-0.14, -0.24, 0.12], [0.14, -0.24, 0.12], [-0.12, -0.24, -0.14], [0.12, -0.24, -0.14]].forEach(([px, py, pz], i) => {
    const pg = new THREE.Group();
    pg.position.set(px, py, pz);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.09, 5, 6), pawMat);
    leg.rotation.x = 0.45;
    pg.add(leg);
    inner.add(pg);
    paws.push({ pg, ph: i * 1.1 });
  });

  // 6) قرون استشعار مرنة تنتهي بكرات ذهبية متوهجة
  const antMat = new THREE.MeshStandardMaterial({ color: '#3f251a', roughness: 0.55 });
  const bobMat = new THREE.MeshStandardMaterial({
    color: '#ffe875',
    emissive: '#ffc93b',
    emissiveIntensity: 0.62,
  });
  const antennae = [];
  [-1, 1].forEach((side) => {
    const piv = new THREE.Group();
    piv.position.set(side * 0.088, 0.315, 0.46);
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(side * 0.07, 0.16, 0.04),
      new THREE.Vector3(side * 0.15, 0.25, 0.08),
    ]);
    const stalk = new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.017, 6, false), antMat);
    const bob = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), bobMat);
    bob.position.set(side * 0.15, 0.25, 0.08);
    piv.add(stalk, bob);
    inner.add(piv);
    antennae.push({ piv, side });
  });

  // 7) زوجان من الأجنحة الشفافة القزحية بعروق ذهبية
  const wingMat = new THREE.MeshStandardMaterial({
    map: createIridescentWingTexture(),
    color: '#fefaff',
    transparent: true,
    opacity: 0.94,
    roughness: 0.12,
    metalness: 0.18,
    emissive: '#eedcff',
    emissiveIntensity: 0.34,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const makeWing = (rx, ry) => {
    const s = new THREE.Shape();
    s.absellipse(rx * 0.82, 0, rx, ry, 0, Math.PI * 2, false, 0);
    return new THREE.ShapeGeometry(s, 18);
  };
  const bigWingGeo = makeWing(0.36, 0.2);
  const smallWingGeo = makeWing(0.24, 0.13);
  const wings = [];
  [-1, 1].forEach((side) => {
    const bp = new THREE.Group();
    bp.position.set(side * 0.1, 0.26, 0.06);
    const bm = new THREE.Mesh(bigWingGeo, wingMat);
    bm.scale.x = side;
    bm.rotation.x = -Math.PI * 0.34;
    bp.add(bm);
    inner.add(bp);
    wings.push({ piv: bp, side, ph: 0, baseZ: side * 0.24 });

    const sp = new THREE.Group();
    sp.position.set(side * 0.09, 0.21, -0.1);
    const sm = new THREE.Mesh(smallWingGeo, wingMat);
    sm.scale.x = side;
    sm.rotation.x = -Math.PI * 0.42;
    sp.add(sm);
    inner.add(sp);
    wings.push({ piv: sp, side, ph: 0.42, baseZ: side * 0.34 });
  });

  // 8) أثر بريق ذهبي خلف النحلة
  const trailCount = 22;
  const trailPos = new Float32Array(trailCount * 3);
  const trailData = [];
  for (let i = 0; i < trailCount; i += 1) {
    trailPos[i * 3 + 1] = -99;
    trailData.push({ life: 0, vx: 0, vy: 0, vz: 0 });
  }
  const trailGeo = new THREE.BufferGeometry();
  trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPos, 3));
  const trailPoints = new THREE.Points(
    trailGeo,
    new THREE.PointsMaterial({
      map: createPollenSparkleTexture(),
      size: 0.26,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  scene.add(trailPoints);

  // حركة النحلة بجانب زهرة الدخول ثم مرافقة الطالبة بين الأزهار دون حجب الأسماء
  const currentPos = new THREE.Vector3(3.15, 5.0, 3.25);
  const targetPos = new THREE.Vector3(3.15, 5.0, 3.25);
  const lookTarget = new THREE.Vector3(0, 2.5, 3.3);
  group.position.copy(currentPos);

  let mode = 'portal-hover'; // portal-hover | portal-lead | patrol | focus
  let patrolTimer = 0;
  let patrolIndex = 0;
  let spawnTimer = 0;
  let trailCursor = 0;
  let blinkTimer = 2.4;
  let blinkAmount = 0;

  function setMode(nextMode, dest = null) {
    mode = nextMode;
    if (dest) targetPos.copy(dest);
    if (nextMode === 'patrol') patrolTimer = 0.25;
  }

  function flyToFlower(worldPos) {
    mode = 'focus';
    targetPos.copy(worldPos).add(new THREE.Vector3(1.65, 1.95, 0.35));
    lookTarget.copy(worldPos);
  }

  function update(time, dt, activeGladeFlowers = [], cameraPos = null) {
    const clampDt = Math.min(dt, 0.05);

    if (mode === 'portal-hover') {
      targetPos.set(3.2 + Math.sin(time * 0.95) * 0.4, 5.05 + Math.cos(time * 1.15) * 0.22, 3.25 + Math.sin(time * 0.7) * 0.28);
    } else if (mode === 'patrol' && activeGladeFlowers.length > 0) {
      patrolTimer -= clampDt;
      if (patrolTimer <= 0) {
        let picked = null;
        for (let attempt = 0; attempt < activeGladeFlowers.length; attempt += 1) {
          patrolIndex = (patrolIndex + 3) % activeGladeFlowers.length;
          const cand = activeGladeFlowers[patrolIndex];
          if (!cameraPos || cand.distanceTo(cameraPos) >= 9.0) {
            picked = cand;
            break;
          }
        }
        const fp = picked || activeGladeFlowers[patrolIndex % activeGladeFlowers.length];
        const sideSign = fp.x > 0 ? -1.45 : 1.45;
        targetPos.set(fp.x + sideSign, fp.y + 1.95, fp.z + 0.4);
        patrolTimer = 3.2 + Math.random() * 1.4;
      }
    }

    const spd = mode === 'focus' ? 4.2 : mode === 'portal-lead' ? 3.5 : mode === 'portal-hover' ? 2.8 : 1.95;
    const prevX = currentPos.x;
    const prevZ = currentPos.z;
    currentPos.lerp(targetPos, Math.min(1, clampDt * spd));

    const bobY = Math.sin(time * 4.5) * 0.12;
    const swayX = Math.sin(time * 2.2) * 0.065;
    group.position.set(currentPos.x + swayX, currentPos.y + bobY, currentPos.z);

    const dx = currentPos.x - prevX;
    const dz = currentPos.z - prevZ;
    let desiredLook;
    if (mode === 'portal-hover') {
      desiredLook = cameraPos ? lookTarget.clone().lerp(cameraPos, 0.55) : lookTarget;
    } else if (mode === 'portal-lead') {
      desiredLook = new THREE.Vector3(0, 2.2, currentPos.z - 5.5);
    } else if (mode === 'focus') {
      desiredLook = cameraPos ? lookTarget.clone().lerp(cameraPos, 0.45) : lookTarget;
    } else if (cameraPos) {
      desiredLook = cameraPos.clone().lerp(targetPos, 0.24);
    } else {
      desiredLook = new THREE.Vector3(0, 2.2, 8);
    }

    const dummyLook = new THREE.Object3D();
    dummyLook.position.copy(group.position);
    dummyLook.lookAt(desiredLook);
    group.quaternion.slerp(dummyLook.quaternion, Math.min(1, clampDt * 4.8));

    inner.rotation.z = THREE.MathUtils.clamp(-dx * 3.5, -0.26, 0.26) + Math.sin(time * 2.8) * 0.04;
    inner.rotation.x = THREE.MathUtils.clamp(dz * 2.0, -0.18, 0.18);

    wings.forEach((w) => {
      w.piv.rotation.z = w.baseZ + w.side * Math.sin(time * 38 + w.ph) * 0.54;
    });
    antennae.forEach((a) => {
      a.piv.rotation.x = Math.sin(time * 6.8 + a.side) * 0.12;
      a.piv.rotation.z = Math.cos(time * 5.0 + a.side) * 0.08;
    });
    paws.forEach((p) => {
      p.pg.rotation.x = Math.sin(time * 5.2 + p.ph) * 0.14;
    });

    blinkTimer -= clampDt;
    if (blinkTimer <= 0) {
      blinkAmount = 1;
      blinkTimer = 2.5 + Math.random() * 2.5;
    }
    if (blinkAmount > 0) {
      blinkAmount = Math.max(0, blinkAmount - clampDt * 7.8);
      const sy = 1 - Math.sin(blinkAmount * Math.PI) * 0.88;
      eyes.forEach((e) => { e.scale.y = Math.max(0.12, sy); });
    } else {
      eyes.forEach((e) => { e.scale.y = 1; });
    }

    spawnTimer -= clampDt;
    if (spawnTimer <= 0) {
      spawnTimer = 0.075;
      const idx = trailCursor % trailCount;
      trailPos[idx * 3] = group.position.x + (Math.random() - 0.5) * 0.16;
      trailPos[idx * 3 + 1] = group.position.y + (Math.random() - 0.5) * 0.14;
      trailPos[idx * 3 + 2] = group.position.z - 0.22;
      trailData[idx] = {
        life: 0.72,
        vx: (Math.random() - 0.5) * 0.18,
        vy: 0.14 + Math.random() * 0.18,
        vz: (Math.random() - 0.5) * 0.14,
      };
      trailCursor += 1;
    }
    for (let i = 0; i < trailCount; i += 1) {
      const d = trailData[i];
      if (d.life > 0) {
        d.life -= clampDt;
        trailPos[i * 3] += d.vx * clampDt;
        trailPos[i * 3 + 1] += d.vy * clampDt;
        trailPos[i * 3 + 2] += d.vz * clampDt;
      } else {
        trailPos[i * 3 + 1] = -99;
      }
    }
    trailGeo.attributes.position.needsUpdate = true;
  }

  return {
    group,
    setMode,
    flyToFlower,
    update,
    getBubbleAnchorWorld: () => group.position.clone().add(new THREE.Vector3(0, 0.62, 0)),
  };
}
