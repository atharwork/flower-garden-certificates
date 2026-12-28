/**
 * مصنع الأزهار ثلاثية الأبعاد — 6 أنواع زهور مختلفة فعليًا + 30 زهرة طالبات + 360+ زهرة ربيعية ملونة
 * مصممة خصيصًا للمنظور المرتفع المائل (Elevated 3/4 Aerial View):
 * - أحجام متناسقة لا تحجب بقية الحديقة
 * - توزيع متوازن عبر الأرباع الأربعة حول البركة والممرات
 * - أسماء الطالبات تظهر دائمًا بوضوح فوق كل زهرة ولا تختفي أثناء التفتح
 */
import * as THREE from '../assets/vendor/three.module.js';
import { getTerrainHeight, isInsidePond } from './scene.js';

function createVelvetPetalTexture(palette) {
  const w = 192;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');

  const grad = ctx.createLinearGradient(0, h, 0, 0);
  grad.addColorStop(0.0, palette.accent);
  grad.addColorStop(0.24, palette.inner);
  grad.addColorStop(0.58, palette.mid);
  grad.addColorStop(0.94, palette.outer);
  grad.addColorStop(1.0, palette.glow);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.lineWidth = 1.6;
  for (let i = -3; i <= 3; i += 1) {
    ctx.strokeStyle = i === 0 ? 'rgba(255,255,255,0.38)' : 'rgba(120,48,88,0.12)';
    ctx.beginPath();
    ctx.moveTo(w * 0.5 + i * 4, h);
    ctx.quadraticCurveTo(w * 0.5 + i * 18, h * 0.48, w * 0.5 + i * 24, h * 0.1);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPetalGeo({ width = 0.5, length = 0.62, cup = 0.14, arch = 0.14, round = 0.5 } = {}) {
  const sx = 10;
  const sy = 10;
  const pos = [];
  const uvs = [];
  const idx = [];
  for (let iy = 0; iy <= sy; iy += 1) {
    const v = iy / sy;
    const prof = Math.pow(Math.max(0, Math.sin(Math.pow(v, round) * Math.PI)), 0.45);
    const cap = v > 0.85 ? Math.cos(((v - 0.85) / 0.15) * Math.PI * 0.44) : 1.0;
    const hw = width * 0.5 * (0.2 + 0.8 * prof) * cap;
    const az = Math.pow(v, 1.3) * arch - Math.sin(v * Math.PI) * cup * 0.68;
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

function createGlowTexture() {
  const s = 96;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(48, 48, 2, 48, 48, 46);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.45, 'rgba(255,232,245,0.45)');
  g.addColorStop(1, 'rgba(255,214,234,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 30 موقعًا مدروسًا بدقة عبر الأرباع الأربعة للحديقة حول البركة والممرات
 * (مسافات متوازنة تمنح كل زهرة مساحة واضحة من المنظور المرتفع المائل)
 */
const PARK_STUDENT_SPOTS = [
  // الربع الأمامي الأيسر (SW — 7 أزهار)
  { x: -2.2, z: 4.5, h: 1.05 },
  { x: -4.6, z: 3.4, h: 1.18 },
  { x: -6.9, z: 2.2, h: 1.24 },
  { x: -2.4, z: 7.1, h: 0.98 },
  { x: -5.1, z: 6.2, h: 1.08 },
  { x: -7.5, z: 4.9, h: 1.16 },
  { x: -4.0, z: 8.6, h: 0.96 },

  // الربع الأمامي الأيمن (SE — 7 أزهار)
  { x: 2.2, z: 4.5, h: 1.05 },
  { x: 4.6, z: 3.4, h: 1.18 },
  { x: 6.9, z: 2.2, h: 1.24 },
  { x: 2.4, z: 7.1, h: 0.98 },
  { x: 5.1, z: 6.2, h: 1.08 },
  { x: 7.5, z: 4.9, h: 1.16 },
  { x: 4.0, z: 8.6, h: 0.96 },

  // الربع الخلفي الأيسر (NW — 8 أزهار)
  { x: -2.5, z: -4.2, h: 1.18 },
  { x: -4.9, z: -3.2, h: 1.24 },
  { x: -7.3, z: -2.2, h: 1.32 },
  { x: -2.3, z: -6.8, h: 1.22 },
  { x: -5.0, z: -5.9, h: 1.28 },
  { x: -7.5, z: -4.9, h: 1.34 },
  { x: -3.9, z: -8.6, h: 1.26 },
  { x: -6.6, z: -7.7, h: 1.32 },

  // الربع الخلفي الأيمن (NE — 8 أزهار)
  { x: 2.5, z: -4.2, h: 1.18 },
  { x: 4.9, z: -3.2, h: 1.24 },
  { x: 7.3, z: -2.2, h: 1.32 },
  { x: 2.3, z: -6.8, h: 1.22 },
  { x: 5.0, z: -5.9, h: 1.28 },
  { x: 7.5, z: -4.9, h: 1.34 },
  { x: 3.9, z: -8.6, h: 1.26 },
  { x: 6.6, z: -7.7, h: 1.32 },
];

function computeSpotForIndex(idx) {
  if (idx < PARK_STUDENT_SPOTS.length) return PARK_STUDENT_SPOTS[idx];
  // للأعداد الإضافية مستقبلًا: توسعة دائرية متناسقة حول الحديقة
  const extra = idx - PARK_STUDENT_SPOTS.length;
  const a = extra * 0.72;
  const r = 9.2 + Math.floor(extra / 10) * 1.6;
  return { x: Math.cos(a) * r, z: Math.sin(a) * r, h: 1.2 };
}

/**
 * بناء رأس زهرة مميز حسب نوعها (6 أشكال ثلاثية الأبعاد مختلفة فعليًا!)
 */
function buildSpeciesHead(species, palette, shared) {
  const head = new THREE.Group();
  const petals = []; // { hinge, rest, bloom, whorl }

  if (!shared.mats.has(species)) {
    shared.mats.set(species, new THREE.MeshStandardMaterial({
      map: createVelvetPetalTexture(palette),
      roughness: 0.42,
      metalness: 0.02,
      emissive: new THREE.Color(palette.glow),
      emissiveIntensity: 0.08,
      side: THREE.DoubleSide,
    }));
  }
  const petalMat = shared.mats.get(species).clone();
  const coreMat = new THREE.MeshStandardMaterial({
    color: palette.accent,
    emissive: palette.accent,
    emissiveIntensity: 0.42,
    roughness: 0.35,
  });

  const addWhorl = (geo, count, r, y, rest, bloom, sc = 1, ph = 0, wIdx = 0) => {
    for (let i = 0; i < count; i += 1) {
      const rg = new THREE.Group();
      rg.rotation.y = (i / count) * Math.PI * 2 + ph;
      rg.position.y = y;
      const hinge = new THREE.Group();
      hinge.position.z = r;
      hinge.rotation.x = rest;
      const mesh = new THREE.Mesh(geo, petalMat);
      mesh.scale.setScalar(sc);
      mesh.castShadow = true;
      rg.add(mesh);
      hinge.add(mesh);
      rg.add(hinge);
      head.add(rg);
      petals.push({ hinge, rest, bloom, whorl: wIdx });
    }
  };

  if (species === 'peonyRose') {
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), coreMat);
    core.scale.set(1, 0.72, 1);
    core.position.y = 0.08;
    head.add(core);
    addWhorl(shared.geos.wide, 5, 0.09, 0.06, 0.38, 0.92, 0.78, 0, 0);
    addWhorl(shared.geos.wide, 6, 0.14, 0.03, 0.62, 1.24, 0.96, 0.52, 1);
    addWhorl(shared.geos.wide, 7, 0.17, 0.0, 0.88, 1.48, 1.1, 0.25, 2);
  } else if (species === 'gardenDaisy') {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), coreMat);
    dome.scale.set(1, 0.58, 1);
    dome.position.y = 0.07;
    head.add(dome);
    addWhorl(shared.geos.daisy, 12, 0.16, 0.01, 1.16, 1.5, 1.0, 0, 0);
  } else if (species === 'royalTulip') {
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), coreMat);
    core.position.y = 0.12;
    head.add(core);
    addWhorl(shared.geos.tulip, 3, 0.11, 0.03, 0.28, 1.05, 0.98, 0, 0);
    addWhorl(shared.geos.tulip, 3, 0.13, 0.0, 0.38, 1.22, 1.06, Math.PI / 3, 1);
  } else if (species === 'sunnyMarigold') {
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), coreMat);
    core.scale.set(1, 0.68, 1);
    core.position.y = 0.08;
    head.add(core);
    addWhorl(shared.geos.marigold, 7, 0.11, 0.06, 0.52, 1.08, 0.82, 0, 0);
    addWhorl(shared.geos.marigold, 9, 0.15, 0.0, 0.88, 1.42, 1.02, 0.36, 1);
  } else if (species === 'cherryBlossom') {
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), coreMat);
    core.scale.set(1, 0.6, 1);
    core.position.y = 0.06;
    head.add(core);
    addWhorl(shared.geos.wide, 5, 0.11, 0.0, 0.98, 1.48, 1.06, 0.1, 0);
  } else {
    // lilacHydrangea: باقة كوبية عنقودية من زهيرات ليلكية مجمّعة!
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), coreMat);
    core.position.y = 0.24;
    head.add(core);
    const flGeo = new THREE.SphereGeometry(0.19, 9, 8);
    const offsets = [
      [0, 0.24, 0], [0.22, 0.16, 0], [-0.22, 0.16, 0], [0, 0.16, 0.22], [0, 0.16, -0.22],
      [0.16, 0.12, 0.16], [-0.16, 0.12, 0.16], [0.16, 0.12, -0.16], [-0.16, 0.12, -0.16],
    ];
    offsets.forEach(([ox, oy, oz], i) => {
      const puff = new THREE.Mesh(flGeo, petalMat);
      puff.position.set(ox, oy, oz);
      puff.scale.setScalar(0.92 + (i === 0 ? 0.12 : 0));
      puff.castShadow = true;
      head.add(puff);
    });
    // 5 بتلات محيطية خفيفة تتفتح عندما تضغط الطالبة على الكوبية
    addWhorl(shared.geos.wide, 5, 0.22, 0.02, 0.72, 1.38, 0.72, 0.2, 0);
  }

  return { head, petals, petalMat, coreMat };
}

/**
 * 360+ زهرة ربيعية ملونة تملأ أرجاء الحديقة والتلال (وردي، أصفر، أبيض، موف، ليلكي)
 */
function createDenseMeadowFlowers(scene) {
  const petalGeo = createPetalGeo({ width: 0.26, length: 0.32, cup: 0.07, arch: 0.09, round: 0.45 });
  const colors = ['#f46ca1', '#ffd84d', '#ffffff', '#b880f2', '#ff9ec2', '#d494f7', '#ffe27a'];
  const stemGeo = new THREE.CylinderGeometry(0.02, 0.026, 1, 5);
  stemGeo.translate(0, 0.5, 0);
  const coreGeo = new THREE.SphereGeometry(0.085, 6, 5);

  const count = 360;
  const stemInst = new THREE.InstancedMesh(stemGeo, new THREE.MeshStandardMaterial({ color: '#54ad52', roughness: 0.7 }), count);
  const coreInst = new THREE.InstancedMesh(coreGeo, new THREE.MeshStandardMaterial({ color: '#ffd44d', emissive: '#ffb82e', emissiveIntensity: 0.24 }), count);
  const pPer = 5;
  const petalInst = new THREE.InstancedMesh(
    petalGeo,
    new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.5, emissive: '#ffe4f2', emissiveIntensity: 0.08, side: THREE.DoubleSide }),
    count * pPer
  );

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  const breathing = [];

  let placed = 0;
  let tries = 0;
  while (placed < count && tries < 2400) {
    tries += 1;
    const x = (Math.random() - 0.5) * 24.5;
    const z = (Math.random() - 0.5) * 24.5;
    if (isInsidePond(x, z, 0.48)) continue;
    if (Math.abs(x) < 0.85 || Math.abs(z + 0.15) < 0.8) continue;

    const y = getTerrainHeight(x, z);
    const h = 0.26 + Math.random() * 0.44;
    const sc = 0.65 + Math.random() * 0.72;
    const ph = Math.random() * Math.PI * 2;

    dummy.position.set(x, y - 0.02, z);
    dummy.rotation.set(0, 0, Math.sin(ph) * 0.08);
    dummy.scale.set(1, h, 1);
    dummy.updateMatrix();
    stemInst.setMatrixAt(placed, dummy.matrix);

    dummy.position.set(x, y + h, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    coreInst.setMatrixAt(placed, dummy.matrix);

    col.set(colors[placed % colors.length]);
    for (let p = 0; p < pPer; p += 1) {
      const idx = placed * pPer + p;
      const a = (p / pPer) * Math.PI * 2 + ph * 0.25;
      const rOff = 0.05 * sc;
      dummy.position.set(x + Math.sin(a) * rOff, y + h, z + Math.cos(a) * rOff);
      dummy.rotation.order = 'YXZ';
      dummy.rotation.set(1.12, a, 0);
      dummy.scale.setScalar(sc);
      dummy.updateMatrix();
      petalInst.setMatrixAt(idx, dummy.matrix);
      petalInst.setColorAt(idx, col);
    }

    if (placed % 4 === 0) breathing.push({ i: placed, x, y: y + h, z, sc, ph });
    placed += 1;
  }

  stemInst.count = placed;
  coreInst.count = placed;
  petalInst.count = placed * pPer;
  stemInst.instanceMatrix.needsUpdate = true;
  coreInst.instanceMatrix.needsUpdate = true;
  petalInst.instanceMatrix.needsUpdate = true;
  if (petalInst.instanceColor) petalInst.instanceColor.needsUpdate = true;
  scene.add(stemInst, coreInst, petalInst);

  return {
    update(time) {
      for (let k = 0; k < breathing.length; k += 1) {
        const b = breathing[k];
        const ang = 0.72 + Math.sin(time * 0.85 + b.ph) * 0.34;
        for (let p = 0; p < pPer; p += 1) {
          const idx = b.i * pPer + p;
          const a = (p / pPer) * Math.PI * 2 + b.ph * 0.25;
          dummy.position.set(b.x + Math.sin(a) * 0.05 * b.sc, b.y, b.z + Math.cos(a) * 0.05 * b.sc);
          dummy.rotation.order = 'YXZ';
          dummy.rotation.set(ang, a, 0);
          dummy.scale.setScalar(b.sc);
          dummy.updateMatrix();
          petalInst.setMatrixAt(idx, dummy.matrix);
        }
      }
      petalInst.instanceMatrix.needsUpdate = true;
    },
  };
}

export function createFlowerGarden(scene, students) {
  const shared = {
    glowTex: createGlowTexture(),
    leafGeo: createPetalGeo({ width: 0.36, length: 0.68, cup: 0.06, arch: 0.24, round: 0.7 }),
    mats: new Map(),
    geos: {
      wide: createPetalGeo({ width: 0.54, length: 0.58, cup: 0.16, arch: 0.12, round: 0.45 }),
      daisy: createPetalGeo({ width: 0.22, length: 0.6, cup: 0.06, arch: 0.14, round: 0.55 }),
      tulip: createPetalGeo({ width: 0.44, length: 0.68, cup: 0.18, arch: 0.08, round: 0.52 }),
      marigold: createPetalGeo({ width: 0.34, length: 0.5, cup: 0.12, arch: 0.14, round: 0.42 }),
    },
  };

  const leafMat = new THREE.MeshStandardMaterial({ color: '#58b355', roughness: 0.46, side: THREE.DoubleSide });
  const stemMat = new THREE.MeshStandardMaterial({ color: '#4d9d4d', roughness: 0.58 });

  const flowers = students.map((student, idx) => {
    const spot = computeSpotForIndex(idx);
    const group = new THREE.Group();
    const gy = getTerrainHeight(spot.x, spot.z);
    group.position.set(spot.x, gy - 0.03, spot.z);

    // الساق والأوراق الخضراء
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.064, spot.h, 7), stemMat);
    stem.position.y = spot.h * 0.5;
    stem.castShadow = true;
    group.add(stem);

    for (let l = 0; l < 3; l += 1) {
      const lp = new THREE.Group();
      lp.position.y = spot.h * 0.3 + l * 0.14;
      lp.rotation.y = idx * 0.8 + l * ((Math.PI * 2) / 3);
      lp.rotation.x = 1.15;
      const leaf = new THREE.Mesh(shared.leafGeo, leafMat);
      leaf.scale.setScalar(0.75);
      lp.add(leaf);
      group.add(lp);
    }

    // رأس الزهرة المتنوع والمواجه بلطف للأعلى (مثالي للمنظور المرتفع المائل!)
    const { head, petals, petalMat, coreMat } = buildSpeciesHead(student.species, student.palette, shared);
    head.position.y = spot.h;
    head.rotation.x = 0.18;
    group.add(head);

    // هالة نور ناعمة
    const haloMat = new THREE.SpriteMaterial({
      map: shared.glowTex,
      color: student.palette.glow,
      transparent: true,
      opacity: 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const halo = new THREE.Sprite(haloMat);
    halo.scale.set(1.65, 1.65, 1);
    halo.position.y = 0.16;
    head.add(halo);

    // كرة لمس مريحة
    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.78, 8, 6),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.position.y = spot.h + 0.1;
    hitMesh.userData.flowerId = student.id;
    group.add(hitMesh);

    scene.add(group);

    return {
      id: student.id,
      student,
      group,
      head,
      petals,
      petalMat,
      coreMat,
      halo,
      haloMat,
      hitMesh,
      // تثبيت الاسم دائمًا فوق الزهرة بوضوح حتى أثناء التفتح
      labelAnchor: new THREE.Vector3(0, spot.h + 0.62, 0),
      bloomAnchor: new THREE.Vector3(0, spot.h + 0.12, 0),
      phase: idx * 1.1 + 0.25,
      currentBloom: 0,
      targetBloom: 0,
      hoverLevel: 0,
      targetHover: 0,
      spot,
    };
  });

  const meadow = createDenseMeadowFlowers(scene);
  const hitMeshes = flowers.map((f) => f.hitMesh);
  const flowerMap = new Map(flowers.map((f) => [f.id, f]));

  function getWorldPosition(id, anchor = 'bloom') {
    const f = flowerMap.get(id);
    if (!f) return new THREE.Vector3(0, 1.2, 0);
    return (anchor === 'label' ? f.labelAnchor : f.bloomAnchor).clone().applyMatrix4(f.group.matrixWorld);
  }

  return {
    flowers,
    hitMeshes,
    getWorldPosition,
    setHovered: (id) => flowers.forEach((f) => { f.targetHover = f.id === id ? 1 : 0; }),
    triggerBloom: (id) => flowers.forEach((f) => { f.targetBloom = f.id === id ? 1 : 0; }),
    resetBlooms: () => flowers.forEach((f) => { f.targetBloom = 0; }),
    update(time, dt) {
      const cDt = Math.min(dt, 0.05);
      meadow.update(time);
      flowers.forEach((f) => {
        f.group.rotation.z = Math.sin(time * 1.2 + f.phase) * 0.04;
        f.group.rotation.x = Math.cos(time * 0.9 + f.phase) * 0.025;

        const bSpd = f.targetBloom > f.currentBloom ? 3.5 : 2.4;
        f.currentBloom += (f.targetBloom - f.currentBloom) * Math.min(1, cDt * bSpd);
        f.hoverLevel += (f.targetHover - f.hoverLevel) * Math.min(1, cDt * 7.5);

        const breathe = Math.sin(time * 1.15 + f.phase) * 0.04;
        f.petals.forEach((p) => {
          const delay = Math.max(0, Math.min(1, (f.currentBloom - p.whorl * 0.08) / 0.84));
          const eased = 1 - Math.pow(1 - delay, 3);
          p.hinge.rotation.x = p.rest + (p.bloom - p.rest) * eased + f.hoverLevel * 0.14 + breathe;
        });

        const pop = 1 + f.hoverLevel * 0.1 + f.currentBloom * 0.24;
        f.head.scale.setScalar(pop);
        f.petalMat.emissiveIntensity = 0.08 + f.hoverLevel * 0.24 + f.currentBloom * 0.34;
        f.coreMat.emissiveIntensity = 0.42 + f.hoverLevel * 0.32 + f.currentBloom * 0.56;
        f.haloMat.opacity = 0.16 + Math.sin(time * 1.8 + f.phase) * 0.04 + f.hoverLevel * 0.28 + f.currentBloom * 0.42;
      });
    },
  };
}
