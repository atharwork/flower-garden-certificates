/**
 * المنسق الرئيسي لتجربة الحديقة ثلاثية الأبعاد (v4):
 * - دخول سينمائي عبر ممر الورود (Dolly Forward → Bee Lead-In → Crane Reveal)
 * - تبديل سلس بين منظور «من أعلى» (Aerial 3/4) ومنظور «بين الورود» (Walk)
 * - تحكم ناعم بالسحب والتقريب/الإبعاد والنظرة الشاملة
 * - موسيقى ربيعية مرحة اختيارية لا تعمل تلقائيًا قبل تفاعل المستخدم
 * - شهادة A4 أفقية رسمية بدقة 300 DPI (3508×2480) + PNG + PDF + واتساب
 */
import * as THREE from '../assets/vendor/three.module.js';
import { GARDEN_CONFIG, resolveStudents, normalizeArabic } from '../data/garden-config.js';
import { createGardenEnvironment } from './scene.js';
import { createFlowerGarden } from './flowers.js';
import { createBeeGuide } from './bee.js';
import { createGardenAtmosphere } from './particles.js';
import { GardenAudio } from './audio.js';
import {
  renderCertificatePreview,
  exportCertificatePNG,
  exportCertificatePDF,
  shareCertificateWhatsApp,
} from './certificate.js';

const students = resolveStudents(GARDEN_CONFIG);
const audio = new GardenAudio();

// عناصر الواجهة
const canvas = document.getElementById('garden-canvas');
const labelsLayer = document.getElementById('flower-labels-layer');
const beeBubble = document.getElementById('bee-bubble');
const beeBubbleText = document.getElementById('bee-bubble-text');
const topHud = document.getElementById('top-hud');
const zoomControls = document.getElementById('zoom-controls');
const viewModeBtn = document.getElementById('view-mode-btn');
const viewModeLabel = document.getElementById('view-mode-label');
const zoomInBtn = document.getElementById('zoom-in-btn');
const zoomOutBtn = document.getElementById('zoom-out-btn');
const zoomResetBtn = document.getElementById('zoom-reset-btn');
const introOverlay = document.getElementById('intro-overlay');
const enterGardenBtn = document.getElementById('enter-garden-btn');
const skipIntroBtn = document.getElementById('skip-intro-btn');
const gardenHint = document.getElementById('garden-hint');
const searchPillBtn = document.getElementById('search-pill-btn');
const searchPanel = document.getElementById('search-panel');
const searchInput = document.getElementById('search-input');
const searchCloseBtn = document.getElementById('search-close-btn');
const searchResults = document.getElementById('search-results');
const audioToggleBtn = document.getElementById('audio-toggle-btn');
const audioIconOff = document.getElementById('audio-icon-off');
const audioIconOn = document.getElementById('audio-icon-on');
const audioPopover = document.getElementById('audio-popover');
const volumeSlider = document.getElementById('volume-slider');
const volumeValue = document.getElementById('volume-value');
const certModal = document.getElementById('certificate-modal');
const certBackdrop = document.getElementById('certificate-backdrop');
const certMount = document.getElementById('certificate-mount');
const savePngBtn = document.getElementById('save-png-btn');
const savePngText = document.getElementById('save-png-text');
const savePdfBtn = document.getElementById('save-pdf-btn');
const savePdfText = document.getElementById('save-pdf-text');
const shareWaBtn = document.getElementById('share-wa-btn');
const shareWaText = document.getElementById('share-wa-text');
const closeCertBtn = document.getElementById('close-cert-btn');
const toastEl = document.getElementById('toast');

// تعبئة النصوص من ملف الإعدادات
document.title = GARDEN_CONFIG.pageTitle;
document.getElementById('intro-title').textContent = GARDEN_CONFIG.intro.greetingTitle;
document.getElementById('intro-body').textContent = GARDEN_CONFIG.intro.greetingBody;
document.getElementById('enter-btn-text').textContent = GARDEN_CONFIG.intro.enterButton;
skipIntroBtn.textContent = GARDEN_CONFIG.intro.skipButton;
document.getElementById('garden-hint-text').textContent = GARDEN_CONFIG.intro.hintText;
document.getElementById('search-pill-label').textContent = GARDEN_CONFIG.search.openLabel;
searchInput.placeholder = GARDEN_CONFIG.search.placeholder;
document.getElementById('audio-pill-label').textContent = GARDEN_CONFIG.audio.label;
document.getElementById('volume-label').textContent = GARDEN_CONFIG.audio.volumeLabel;
savePngText.textContent = GARDEN_CONFIG.certificate.savePngButton;
savePdfText.textContent = GARDEN_CONFIG.certificate.savePdfButton;
shareWaText.textContent = GARDEN_CONFIG.certificate.shareWhatsappButton;
document.getElementById('close-cert-text').textContent = GARDEN_CONFIG.certificate.closeButton;

// إعداد WebGL
const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
  preserveDrawingBuffer: true,
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.03;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(36, window.innerWidth / window.innerHeight, 0.1, 180);

const environment = createGardenEnvironment(scene);
const garden = createFlowerGarden(scene, students);
const bee = createBeeGuide(scene);
const atmosphere = createGardenAtmosphere(scene);

// إنشاء أزرار أسماء الطالبات فوق الأزهار (ديناميكي من بيانات الحديقة)
const labelElements = new Map();
garden.flowers.forEach((f) => {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'flower-label is-hidden-label';
  btn.dataset.studentId = f.id;
  btn.style.setProperty('--label-accent', f.student.palette.labelDot || f.student.palette.outer);
  btn.textContent = f.student.name;
  btn.setAttribute('aria-label', `اضغطي على زهرة ${f.student.name}`);

  btn.addEventListener('pointerenter', () => {
    if (!state.selectedStudent && !state.inIntro && !state.entryActive) garden.setHovered(f.id);
  });
  btn.addEventListener('pointerleave', () => {
    if (!state.selectedStudent) garden.setHovered(null);
  });
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    selectFlower(f.id);
  });

  labelsLayer.appendChild(btn);
  labelElements.set(f.id, btn);
});

const state = {
  inIntro: true,
  entryActive: false,
  entryProgress: 0,
  entryDuration: 3.2,
  viewMode: 'aerial', // aerial | walk
  selectedStudent: null,
  isPortrait: window.innerHeight > window.innerWidth,
  width: window.innerWidth,
  height: window.innerHeight,
  panX: 0,
  panZ: 0.2,
  targetPanX: 0,
  targetPanZ: 0.2,
  zoom: 1.0,
  targetZoom: 1.0,
  camCurrentPos: new THREE.Vector3(0, 2.35, 19.3),
  camCurrentLook: new THREE.Vector3(0, 1.85, 7.5),
  camTargetPos: new THREE.Vector3(0, 2.35, 19.3),
  camTargetLook: new THREE.Vector3(0, 1.85, 7.5),
  beeMsgIdx: 0,
  beeMsgTimer: 0,
  certTimer: null,
  toastTimer: null,
  isDragging: false,
  dragStartX: 0,
  dragStartY: 0,
  dragStartPanX: 0,
  dragStartPanZ: 0,
  pointerMoved: 0,
  activePointers: new Map(),
  pinchStartDist: null,
  pinchStartZoom: 1.0,
  popoverOpen: false,
  hintFaded: false,
};

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function getAerialPose(panX, panZ, zoom) {
  const baseDist = state.isPortrait ? 22.8 : 24.4;
  const baseHeight = state.isPortrait ? 18.2 : 16.0;
  const look = new THREE.Vector3(panX, 0.85, panZ - 2.1);
  const pos = new THREE.Vector3(panX, baseHeight * zoom, panZ + baseDist * zoom);
  return { pos, look };
}

function getWalkPose(panX, panZ, zoom) {
  const clampedZ = THREE.MathUtils.clamp(panZ, -2.5, 12.0);
  const dist = THREE.MathUtils.clamp(8.4 * zoom, 4.8, 12.5);
  const h = THREE.MathUtils.clamp(2.55 * zoom + 0.55, 2.0, 4.6);
  const look = new THREE.Vector3(panX, 1.75, clampedZ - 9.2);
  const pos = new THREE.Vector3(panX, h, clampedZ + dist * 0.45);
  return { pos, look };
}

function getCurrentPose(panX, panZ, zoom) {
  return state.viewMode === 'walk'
    ? getWalkPose(panX, panZ, zoom)
    : getAerialPose(panX, panZ, zoom);
}

function syncViewModeUI() {
  const isWalk = state.viewMode === 'walk';
  viewModeLabel.textContent = isWalk ? 'من أعلى' : 'بين الورود';
  viewModeBtn.classList.toggle('is-walk', isWalk);
}

function setViewMode(nextMode, instant = false) {
  state.viewMode = nextMode === 'walk' ? 'walk' : 'aerial';
  syncViewModeUI();
  if (state.viewMode === 'walk') {
    state.targetPanX = 0;
    state.targetPanZ = 7.4;
    state.targetZoom = state.isPortrait ? 0.96 : 0.88;
    bee.setMode('patrol');
    beeBubbleText.textContent = 'تجوّلي بين الورود وشاهدي الملاهي الخيالية خلفك! ✨';
  } else {
    state.targetPanX = 0;
    state.targetPanZ = 0.0;
    state.targetZoom = state.isPortrait ? 1.02 : 1.0;
    bee.setMode('patrol');
    beeBubbleText.textContent = GARDEN_CONFIG.beeMessages[state.beeMsgIdx];
  }
  if (instant) {
    state.panX = state.targetPanX;
    state.panZ = state.targetPanZ;
    state.zoom = state.targetZoom;
    const pose = getCurrentPose(state.panX, state.panZ, state.zoom);
    state.camCurrentPos.copy(pose.pos);
    state.camCurrentLook.copy(pose.look);
    state.camTargetPos.copy(pose.pos);
    state.camTargetLook.copy(pose.look);
    camera.position.copy(pose.pos);
    camera.lookAt(pose.look);
    updateProjectedUI();
  }
}
viewModeBtn.addEventListener('click', () => {
  if (state.selectedStudent || state.entryActive) return;
  setViewMode(state.viewMode === 'aerial' ? 'walk' : 'aerial');
});
syncViewModeUI();

function updateCameraFraming() {
  state.width = window.innerWidth;
  state.height = window.innerHeight;
  state.isPortrait = state.height > state.width;
  camera.aspect = state.width / state.height;
  camera.fov = state.isPortrait ? 46 : 36;
  camera.updateProjectionMatrix();
  renderer.setSize(state.width, state.height, false);
}
updateCameraFraming();
window.addEventListener('resize', updateCameraFraming);

// البداية فور التحميل داخل ممر الورود الجنوبي والنحلة ترحب أمام الكاميرا
camera.position.copy(state.camCurrentPos);
camera.lookAt(state.camCurrentLook);

function showToast(msg) {
  if (state.toastTimer) clearTimeout(state.toastTimer);
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  state.toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3200);
}

// الموسيقى اختيارية بالكامل ولا تعمل تلقائيًا أبدًا قبل تفاعل المستخدم
function syncAudioUI({ isPlaying, volume }) {
  audioToggleBtn.setAttribute('aria-pressed', String(isPlaying));
  audioToggleBtn.setAttribute('aria-label', isPlaying ? 'إيقاف الموسيقى' : 'تشغيل الموسيقى');
  audioIconOn.classList.toggle('hidden', !isPlaying);
  audioIconOff.classList.toggle('hidden', isPlaying);
  const pct = Math.round(volume * 100);
  volumeSlider.value = String(pct);
  volumeValue.textContent = `${pct}%`;
}
audio.onChange(syncAudioUI);
syncAudioUI({ isPlaying: false, volume: audio.volume });

audioToggleBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const playing = audio.toggle();
  audioPopover.classList.toggle('hidden', !playing);
  state.popoverOpen = playing;
});
volumeSlider.addEventListener('input', (e) => audio.setVolume(Number(e.target.value) / 100));
document.addEventListener('click', (e) => {
  if (state.popoverOpen && !audioPopover.contains(e.target) && e.target !== audioToggleBtn) {
    audioPopover.classList.add('hidden');
    state.popoverOpen = false;
  }
});

function finishEntryReveal() {
  state.entryActive = false;
  state.entryProgress = 1;
  topHud.classList.remove('hidden');
  zoomControls.classList.remove('hidden');
  gardenHint.classList.remove('hidden');
  beeBubble.classList.remove('hidden');
  beeBubbleText.textContent = GARDEN_CONFIG.beeMessages[0];
  bee.setMode('patrol');
  state.beeMsgTimer = 5.4;
  state.panX = 0;
  state.panZ = 0.0;
  state.targetPanX = 0;
  state.targetPanZ = 0.0;
  state.zoom = state.isPortrait ? 1.02 : 1.0;
  state.targetZoom = state.zoom;
  updateProjectedUI();
}

// بدء رحلة الدخول السينمائية من ممر الورود (Dolly Forward → Crane Zoom Out)
function enterGarden(fast = false) {
  if (!state.inIntro) return;
  state.inIntro = false;
  introOverlay.classList.add('is-leaving');
  state.viewMode = 'aerial';
  syncViewModeUI();
  state.entryActive = true;
  state.entryProgress = 0;
  state.entryDuration = fast ? 0.85 : 3.2;
  bee.setMode('lead-in', new THREE.Vector3(0.25, 2.8, 3.2));
}
enterGardenBtn.addEventListener('click', () => enterGarden(false));
skipIntroBtn.addEventListener('click', () => enterGarden(true));

// أزرار التقريب والنظرة الشاملة
function setZoom(nextZoom) {
  state.targetZoom = Math.max(0.52, Math.min(1.18, nextZoom));
}
zoomInBtn.addEventListener('click', () => setZoom(state.targetZoom - 0.16));
zoomOutBtn.addEventListener('click', () => setZoom(state.targetZoom + 0.16));
zoomResetBtn.addEventListener('click', () => {
  state.viewMode = 'aerial';
  syncViewModeUI();
  state.targetPanX = 0;
  state.targetPanZ = 0.0;
  state.targetZoom = state.isPortrait ? 1.02 : 1.0;
});

// اختيار زهرة الطالبة مع بقاء اسمها ظاهرًا فوقها أثناء التفتح
function selectFlower(studentId) {
  if (state.inIntro || state.entryActive) {
    state.inIntro = false;
    introOverlay.classList.add('is-leaving');
    finishEntryReveal();
  }
  if (state.selectedStudent) return;
  const target = garden.flowers.find((f) => f.id === studentId);
  if (!target) return;

  gardenHint.style.opacity = '0';
  closeSearchPanel();

  state.selectedStudent = target.student;
  garden.setHovered(null);
  garden.triggerBloom(studentId);
  audio.playFlowerBloom();

  labelElements.forEach((el, id) => {
    el.classList.toggle('is-selected', id === studentId);
    el.classList.toggle('is-dimmed', id !== studentId);
  });

  const bloomWorld = garden.getWorldPosition(studentId, 'bloom');
  bee.flyToFlower(bloomWorld);
  beeBubbleText.textContent = `هذه زهرة ${target.student.name}! ✨`;
  atmosphere.spawnBloomBurst(bloomWorld, target.student.palette.glow);

  // تقريب سينمائي لطيف نحو الزهرة المختارة
  state.targetPanX = bloomWorld.x;
  state.targetPanZ = bloomWorld.z;
  state.targetZoom = 0.56;
  state.camTargetLook.set(bloomWorld.x, bloomWorld.y + 0.2, bloomWorld.z);
  state.camTargetPos.set(bloomWorld.x, bloomWorld.y + 5.6, bloomWorld.z + 6.2);

  if (state.certTimer) clearTimeout(state.certTimer);
  state.certTimer = setTimeout(() => {
    if (!state.selectedStudent) return;
    openCertificateModal(target.student);
  }, 950);
}

async function openCertificateModal(student) {
  certModal.classList.remove('hidden');
  audio.playCertificateReveal();
  await renderCertificatePreview(certMount, student, GARDEN_CONFIG);
}

function closeCertificateModal() {
  if (state.certTimer) { clearTimeout(state.certTimer); state.certTimer = null; }
  certModal.classList.add('hidden');
  state.selectedStudent = null;
  garden.resetBlooms();
  labelElements.forEach((el) => {
    el.classList.remove('is-selected');
    el.classList.remove('is-dimmed');
  });
  if (state.viewMode === 'walk') {
    state.targetZoom = state.isPortrait ? 0.96 : 0.88;
  } else {
    state.targetPanX = 0;
    state.targetPanZ = 0.0;
    state.targetZoom = state.isPortrait ? 1.02 : 1.0;
  }
  bee.setMode('patrol');
  beeBubbleText.textContent = GARDEN_CONFIG.beeMessages[state.beeMsgIdx];
}
closeCertBtn.addEventListener('click', closeCertificateModal);
certBackdrop.addEventListener('click', closeCertificateModal);

savePngBtn.addEventListener('click', async () => {
  if (!state.selectedStudent) return;
  savePngBtn.disabled = true;
  const orig = savePngText.textContent;
  savePngText.textContent = GARDEN_CONFIG.certificate.preparingLabel;
  try {
    await exportCertificatePNG(state.selectedStudent, GARDEN_CONFIG);
    audio.playSaveSuccess();
    showToast(GARDEN_CONFIG.certificate.savedPngToast);
  } catch (err) {
    console.error(err);
    showToast('تعذر حفظ الصورة، حاولي مرة أخرى.');
  } finally {
    savePngBtn.disabled = false;
    savePngText.textContent = orig;
  }
});

savePdfBtn.addEventListener('click', async () => {
  if (!state.selectedStudent) return;
  savePdfBtn.disabled = true;
  const orig = savePdfText.textContent;
  savePdfText.textContent = GARDEN_CONFIG.certificate.preparingLabel;
  try {
    await exportCertificatePDF(state.selectedStudent, GARDEN_CONFIG);
    audio.playSaveSuccess();
    showToast(GARDEN_CONFIG.certificate.savedPdfToast);
  } catch (err) {
    console.error(err);
    showToast('تعذر تجهيز ملف PDF، حاولي مرة أخرى.');
  } finally {
    savePdfBtn.disabled = false;
    savePdfText.textContent = orig;
  }
});

shareWaBtn.addEventListener('click', async () => {
  if (!state.selectedStudent) return;
  shareWaBtn.disabled = true;
  const orig = shareWaText.textContent;
  shareWaText.textContent = GARDEN_CONFIG.certificate.preparingLabel;
  try {
    const res = await shareCertificateWhatsApp(state.selectedStudent, GARDEN_CONFIG);
    if (res.mode === 'fallback-whatsapp-url') {
      showToast(GARDEN_CONFIG.certificate.whatsappFallbackToast);
    }
  } catch (err) {
    console.error(err);
    showToast('تعذرت المشاركة، يمكنكِ حفظ الشهادة ثم إرسالها.');
  } finally {
    shareWaBtn.disabled = false;
    shareWaText.textContent = orig;
  }
});

// البحث المرن عن الطالبات
function renderSearchResults(query) {
  const normQ = normalizeArabic(query);
  const matches = normQ
    ? students.filter((s) => normalizeArabic(s.name).includes(normQ))
    : students;
  searchResults.innerHTML = '';
  if (matches.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'search-empty';
    empty.textContent = GARDEN_CONFIG.search.emptyResult;
    searchResults.appendChild(empty);
    return;
  }
  matches.forEach((s) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'search-chip';
    chip.textContent = `❀ ${s.name}`;
    chip.addEventListener('click', () => selectFlower(s.id));
    searchResults.appendChild(chip);
  });
}

function openSearchPanel() {
  searchPanel.classList.remove('hidden');
  searchPillBtn.setAttribute('aria-expanded', 'true');
  renderSearchResults(searchInput.value);
  setTimeout(() => searchInput.focus(), 60);
}
function closeSearchPanel() {
  searchPanel.classList.add('hidden');
  searchPillBtn.setAttribute('aria-expanded', 'false');
}

searchPillBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (searchPanel.classList.contains('hidden')) openSearchPanel();
  else closeSearchPanel();
});
searchCloseBtn.addEventListener('click', closeSearchPanel);
searchInput.addEventListener('input', () => renderSearchResults(searchInput.value));

// التفاعل باللمس والسحب والتقريب بإصبعين (Pinch)
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();

function hitTestFlower(e) {
  const rect = canvas.getBoundingClientRect();
  ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(garden.hitMeshes, false);
  return hits.length > 0 ? hits[0].object.userData.flowerId || null : null;
}

canvas.addEventListener('pointerdown', (e) => {
  if (state.inIntro || state.entryActive || state.selectedStudent) return;
  state.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (state.activePointers.size === 2) {
    const pts = [...state.activePointers.values()];
    state.pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    state.pinchStartZoom = state.targetZoom;
    state.isDragging = false;
  } else {
    state.isDragging = true;
    state.pointerMoved = 0;
    state.dragStartX = e.clientX;
    state.dragStartY = e.clientY;
    state.dragStartPanX = state.targetPanX;
    state.dragStartPanZ = state.targetPanZ;
  }
});

canvas.addEventListener('pointermove', (e) => {
  if (state.activePointers.has(e.pointerId)) {
    state.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
  if (state.activePointers.size === 2 && state.pinchStartDist) {
    const pts = [...state.activePointers.values()];
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    setZoom(state.pinchStartZoom * (state.pinchStartDist / Math.max(20, dist)));
    return;
  }
  if (state.isDragging) {
    const dx = e.clientX - state.dragStartX;
    const dy = e.clientY - state.dragStartY;
    state.pointerMoved = Math.max(state.pointerMoved, Math.hypot(dx, dy));
    if (state.pointerMoved > 6) {
      const sens = state.viewMode === 'walk' ? 0.018 : 0.022 * state.zoom;
      const minZ = state.viewMode === 'walk' ? -2.0 : -6.8;
      const maxZ = state.viewMode === 'walk' ? 12.0 : 6.8;
      state.targetPanX = THREE.MathUtils.clamp(state.dragStartPanX - dx * sens, -6.8, 6.8);
      state.targetPanZ = THREE.MathUtils.clamp(state.dragStartPanZ - dy * sens, minZ, maxZ);
      if (!state.hintFaded) { state.hintFaded = true; gardenHint.style.opacity = '0.28'; }
    }
  } else if (!state.inIntro && !state.entryActive && !state.selectedStudent) {
    const hid = hitTestFlower(e);
    garden.setHovered(hid);
    canvas.style.cursor = hid ? 'pointer' : 'grab';
    labelElements.forEach((el, id) => el.classList.toggle('is-hovered', id === hid));
  }
});

function endPointer(e) {
  state.activePointers.delete(e.pointerId);
  if (state.activePointers.size < 2) state.pinchStartDist = null;
  const wasTap = state.isDragging && state.pointerMoved < 12;
  state.isDragging = false;
  if (state.popoverOpen) {
    audioPopover.classList.add('hidden');
    state.popoverOpen = false;
    return;
  }
  if (wasTap && !state.inIntro && !state.entryActive && !state.selectedStudent) {
    const hid = hitTestFlower(e);
    if (hid) selectFlower(hid);
  }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

canvas.addEventListener('wheel', (e) => {
  if (state.inIntro || state.entryActive || state.selectedStudent || !searchPanel.classList.contains('hidden')) return;
  e.preventDefault();
  setZoom(state.targetZoom + e.deltaY * 0.0008);
}, { passive: false });

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!certModal.classList.contains('hidden')) closeCertificateModal();
    else if (!searchPanel.classList.contains('hidden')) closeSearchPanel();
  }
});

// محرك عرض الأسماء فوق الزهور ومنع أي تداخل على الشاشة
const proj = new THREE.Vector3();

function updateProjectedUI() {
  if (state.inIntro || state.entryActive) return;

  const padX = state.isPortrait ? 20 : 34;
  const minY = state.isPortrait ? 78 : 76;
  const maxY = state.height - (state.isPortrait ? 58 : 48);

  const visible = [];
  garden.flowers.forEach((f) => {
    const el = labelElements.get(f.id);
    if (!el) return;

    const isSelected = state.selectedStudent && state.selectedStudent.id === f.id;
    proj.copy(garden.getWorldPosition(f.id, 'label')).project(camera);

    const insideNdc = proj.z > -1 && proj.z < 1 && Math.abs(proj.x) <= 0.98 && Math.abs(proj.y) <= 0.96;
    if (!insideNdc && !isSelected) {
      el.classList.add('is-hidden-label');
      return;
    }

    el.classList.remove('is-hidden-label');
    let x = (proj.x * 0.5 + 0.5) * state.width;
    let y = (-proj.y * 0.5 + 0.5) * state.height;
    const w = el.offsetWidth || 68;
    const h = el.offsetHeight || 28;
    x = Math.max(padX + w * 0.5, Math.min(state.width - padX - w * 0.5, x));
    y = Math.max(minY + h, Math.min(maxY, y));
    visible.push({ el, x, y, w, h, fixed: isSelected });
  });

  const gap = 4;
  for (let pass = 0; pass < 14; pass += 1) {
    for (let i = 0; i < visible.length; i += 1) {
      for (let j = i + 1; j < visible.length; j += 1) {
        const a = visible[i];
        const b = visible[j];
        const ox = (a.w + b.w) * 0.5 + gap - Math.abs(a.x - b.x);
        const oy = (a.h + b.h) * 0.5 + gap - Math.abs((a.y - a.h * 0.5) - (b.y - b.h * 0.5));
        if (ox > 0 && oy > 0) {
          if (oy < ox) {
            const p = oy * 0.5 + 0.5;
            if (!a.fixed) a.y += a.y <= b.y ? -p : p;
            if (!b.fixed) b.y += a.y <= b.y ? p : -p;
          } else {
            const p = ox * 0.5 + 0.5;
            if (!a.fixed) a.x += a.x <= b.x ? -p : p;
            if (!b.fixed) b.x += a.x <= b.x ? p : -p;
          }
          [a, b].forEach((bx) => {
            bx.x = Math.max(padX + bx.w * 0.5, Math.min(state.width - padX - bx.w * 0.5, bx.x));
            bx.y = Math.max(minY + bx.h, Math.min(maxY, bx.y));
          });
        }
      }
    }
  }

  visible.forEach((b) => {
    b.el.style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) translate(-50%, -100%)`;
  });

  if (!beeBubble.classList.contains('hidden')) {
    proj.copy(bee.getBubbleAnchorWorld()).project(camera);
    const bx = (proj.x * 0.5 + 0.5) * state.width;
    const by = (-proj.y * 0.5 + 0.5) * state.height;
    const bp = Math.min(120, state.width * 0.34);
    const cX = Math.max(bp, Math.min(state.width - bp, bx));
    const cY = Math.max(108, Math.min(state.height - 120, by));
    beeBubble.style.transform = `translate(${cX.toFixed(1)}px, ${cY.toFixed(1)}px) translate(-50%, -100%)`;
  }
}

// حلقة الرسوم المتحركة
let lastTime = performance.now();
const clockStart = lastTime;

const _pA = new THREE.Vector3();
const _pB = new THREE.Vector3();
const _pC = new THREE.Vector3();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  const elapsed = (now - clockStart) / 1000;

  if (state.inIntro) {
    // وقفة سينمائية حية داخل ممر الورود الجنوبي مع حركة تنفس لطيفة جدًا
    state.camTargetPos.set(Math.sin(elapsed * 0.45) * 0.24, 2.35 + Math.cos(elapsed * 0.6) * 0.08, 19.3 + Math.sin(elapsed * 0.35) * 0.25);
    state.camTargetLook.set(Math.sin(elapsed * 0.3) * 0.25, 1.9, 7.2);
  } else if (state.entryActive) {
    state.entryProgress = Math.min(1, state.entryProgress + dt / state.entryDuration);
    const t = state.entryProgress;
    const aerialEnd = getAerialPose(0, 0.0, state.isPortrait ? 1.02 : 1.0);

    if (t < 0.48) {
      // Dolly Forward عبر ممر الورود تحت قوسي الأزهار
      const u = easeInOutCubic(t / 0.48);
      _pA.set(0, 2.35, 19.3);
      _pB.set(0, 3.45, 9.2);
      state.camCurrentPos.lerpVectors(_pA, _pB, u);
      state.camCurrentPos.x += Math.sin(u * Math.PI) * 0.28;
      _pA.set(0, 1.9, 7.2);
      _pB.set(0, 2.15, -2.5);
      state.camCurrentLook.lerpVectors(_pA, _pB, u);
      bee.setMode('lead-in', new THREE.Vector3(Math.sin(u * Math.PI) * 0.55, 2.4 + u * 1.1, 13.8 - u * 10.6));
    } else {
      // Crane Zoom Out + Pan خفيف يكشف الحديقة والعجلة الدوارة والدوامة والنافورة
      const u = easeInOutCubic((t - 0.48) / 0.52);
      _pB.set(0, 3.45, 9.2);
      state.camCurrentPos.lerpVectors(_pB, aerialEnd.pos, u);
      state.camCurrentPos.x += Math.sin(u * Math.PI) * 1.4;
      _pC.set(0, 2.15, -2.5);
      state.camCurrentLook.lerpVectors(_pC, aerialEnd.look, u);
      bee.setMode('lead-in', new THREE.Vector3(Math.sin(u * Math.PI) * 0.8, 3.3, 2.2 - u * 2.0));
    }
    state.camTargetPos.copy(state.camCurrentPos);
    state.camTargetLook.copy(state.camCurrentLook);

    if (state.entryProgress >= 1) finishEntryReveal();
  } else if (!state.selectedStudent) {
    state.panX += (state.targetPanX - state.panX) * Math.min(1, dt * 5.0);
    state.panZ += (state.targetPanZ - state.panZ) * Math.min(1, dt * 5.0);
    state.zoom += (state.targetZoom - state.zoom) * Math.min(1, dt * 4.5);
    const pose = getCurrentPose(state.panX, state.panZ, state.zoom);
    state.camTargetPos.copy(pose.pos);
    state.camTargetLook.copy(pose.look);

    state.beeMsgTimer -= dt;
    if (state.beeMsgTimer <= 0) {
      state.beeMsgIdx = (state.beeMsgIdx + 1) % GARDEN_CONFIG.beeMessages.length;
      beeBubbleText.textContent = GARDEN_CONFIG.beeMessages[state.beeMsgIdx];
      state.beeMsgTimer = 5.8;
    }
  }

  if (!state.entryActive) {
    state.camCurrentPos.lerp(state.camTargetPos, Math.min(1, dt * 4.2));
    state.camCurrentLook.lerp(state.camTargetLook, Math.min(1, dt * 4.5));
  }
  camera.position.copy(state.camCurrentPos);
  camera.lookAt(state.camCurrentLook);

  environment.update(elapsed);
  garden.update(elapsed, dt);
  atmosphere.update(elapsed, dt);

  const flowerPts = garden.flowers.map((f) => garden.getWorldPosition(f.id, 'bloom'));
  bee.update(elapsed, dt, flowerPts, camera.position);

  renderer.render(scene, camera);
  updateProjectedUI();
}

// واجهة مساعدة لاختبار وتسجيل النسخة v4
window.__GARDEN_DEBUG__ = {
  getStudents: () => students.map((s) => ({ id: s.id, name: s.name, grade: s.grade })),
  enterGarden: (fast = false) => enterGarden(fast),
  skipToPark: () => {
    state.inIntro = false;
    introOverlay.classList.add('is-leaving');
    finishEntryReveal();
    const pose = getAerialPose(0, 0.0, state.isPortrait ? 1.02 : 1.0);
    state.camCurrentPos.copy(pose.pos);
    state.camCurrentLook.copy(pose.look);
    state.camTargetPos.copy(pose.pos);
    state.camTargetLook.copy(pose.look);
    camera.position.copy(pose.pos);
    camera.lookAt(pose.look);
    updateProjectedUI();
  },
  setViewMode: (mode, instant = false) => setViewMode(mode, instant),
  setView: (px, pz, zm) => {
    state.targetPanX = px; state.targetPanZ = pz; state.targetZoom = zm;
    state.panX = px; state.panZ = pz; state.zoom = zm;
    const pose = getCurrentPose(px, pz, zm);
    state.camCurrentPos.copy(pose.pos); state.camCurrentLook.copy(pose.look);
    camera.position.copy(pose.pos); camera.lookAt(pose.look);
    updateProjectedUI();
  },
  selectFlower: (id) => selectFlower(id),
  openCertificateInstant: async (id) => {
    const f = garden.flowers.find((fl) => fl.id === id);
    if (!f) return null;
    state.selectedStudent = f.student;
    await openCertificateModal(f.student);
    return f.student.name;
  },
  closeCertificate: () => closeCertificateModal(),
  getState: () => ({
    inIntro: state.inIntro,
    entryActive: state.entryActive,
    viewMode: state.viewMode,
    selectedStudent: state.selectedStudent?.name || null,
    isPlayingAudio: audio.isPlaying,
    panX: state.panX,
    panZ: state.panZ,
    zoom: state.zoom,
  }),
};

requestAnimationFrame(animate);
