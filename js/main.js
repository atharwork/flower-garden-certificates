/**
 * المنسق الرئيسي لتجربة الحديقة التفاعلية السينمائية (v5):
 * 1) افتتاحة جوية مرتفعة جدًا (Isometric / Aerial) تُظهر كامل الحديقة والبيوت الخيالية وزهرة الدخول الكبرى
 * 2) الضغط على «زهرة الدخول» («ابدئي رحلتك») يُفتّح بتلاتها وتخرج 12 فراشة مضيئة وتعبر الكاميرا عبر قلبها!
 * 3) انتقال سينمائي سلس إلى منظور منخفض مائل يكشف الورود والبيوت الخيالية مع حركة تنفس حية هادئة
 * 4) أسماء الطالبات تظهر عند الاقتراب في المنظور المنخفض المائل دون أي تداخل + بحث مباشر + تبديل «من أعلى» ⇄ «بين الورود»
 * 5) جميع الوظائف محفوظة بالكامل: 29 طالبة بدون «شهد بندر»، الشهادة 300 DPI بدون ألقاب، PNG/PDF/واتساب، والموسيقى
 */
import * as THREE from '../assets/vendor/three.module.js';
import { GARDEN_CONFIG, resolveStudents, normalizeArabic } from '../data/garden-config.js';
import { createGardenEnvironment } from './scene.js';
import { createFlowerGarden } from './flowers.js';
import { createEntryPortalFlower } from './portal.js';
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
const portalOverlay = document.getElementById('portal-overlay');
const portalCtaBtn = document.getElementById('portal-cta-btn');
const portalGlowVeil = document.getElementById('portal-glow-veil');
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

// تعبئة النصوص من ملف البيانات
document.title = GARDEN_CONFIG.pageTitle;
document.getElementById('intro-title').textContent = GARDEN_CONFIG.intro.greetingTitle;
document.getElementById('intro-body').textContent = GARDEN_CONFIG.intro.greetingBody;
document.getElementById('portal-cta-text').textContent = GARDEN_CONFIG.intro.enterButton;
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
const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 200);

const environment = createGardenEnvironment(scene);
const garden = createFlowerGarden(scene, students);
const portal = createEntryPortalFlower(scene);
const bee = createBeeGuide(scene);
const atmosphere = createGardenAtmosphere(scene);

// أزرار أسماء الطالبات فوق الأزهار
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
    if (!state.selectedStudent && state.phase === 'explore') garden.setHovered(f.id);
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
  phase: 'portal', // portal | entering | explore
  enterProgress: 0,
  enterDuration: 4.2,
  viewMode: 'garden', // garden (low tilted cinematic) | aerial (elevated isometric)
  selectedStudent: null,
  isPortrait: window.innerHeight > window.innerWidth,
  width: window.innerWidth,
  height: window.innerHeight,
  panX: 0,
  panZ: 4.2,
  targetPanX: 0,
  targetPanZ: 4.2,
  zoom: 1.0,
  targetZoom: 1.0,
  camCurrentPos: new THREE.Vector3(0, 24.5, 27.5),
  camCurrentLook: new THREE.Vector3(0, 0.9, -0.4),
  camTargetPos: new THREE.Vector3(0, 24.5, 27.5),
  camTargetLook: new THREE.Vector3(0, 0.9, -0.4),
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

// المنظور الجوي المرتفع جدًا (Isometric / Aerial) للافتتاحية وللنظرة الشاملة
function getAerialPose(panX = 0, panZ = 0, zoom = 1.0) {
  const baseDist = state.isPortrait ? 30.8 : 25.4;
  const baseHeight = state.isPortrait ? 27.6 : 22.0;
  const look = new THREE.Vector3(panX, 0.8, panZ - 0.6);
  const pos = new THREE.Vector3(panX, baseHeight * zoom, panZ + baseDist * zoom);
  return { pos, look };
}

// المنظور المنخفض المائل الساحر الذي يكشف الورود والبيوت الخيالية بعد العبور
function getGardenPose(panX = 0, panZ = 4.2, zoom = 1.0) {
  const clampedZ = THREE.MathUtils.clamp(panZ, -4.5, 8.8);
  const dist = THREE.MathUtils.clamp(11.4 * zoom, 6.2, 16.5);
  const h = THREE.MathUtils.clamp(5.6 * zoom, 3.0, 9.2);
  const look = new THREE.Vector3(panX, 1.15, clampedZ - 6.8);
  const pos = new THREE.Vector3(panX, h, clampedZ + dist * 0.45);
  return { pos, look };
}

function getCurrentPose(panX, panZ, zoom) {
  return state.viewMode === 'aerial'
    ? getAerialPose(panX, panZ, zoom)
    : getGardenPose(panX, panZ, zoom);
}

function syncViewModeUI() {
  const isAerial = state.viewMode === 'aerial';
  viewModeLabel.textContent = isAerial ? 'بين الورود' : 'من أعلى';
  viewModeBtn.classList.toggle('is-walk', !isAerial);
}

function setViewMode(nextMode, instant = false) {
  state.viewMode = nextMode === 'aerial' ? 'aerial' : 'garden';
  syncViewModeUI();
  if (state.viewMode === 'aerial') {
    state.targetPanX = 0;
    state.targetPanZ = -0.2;
    state.targetZoom = state.isPortrait ? 0.92 : 0.88;
    beeBubble.classList.add('hidden');
  } else {
    state.targetPanX = 0;
    state.targetPanZ = 4.4;
    state.targetZoom = state.isPortrait ? 1.0 : 0.94;
    beeBubble.classList.remove('hidden');
    beeBubbleText.textContent = GARDEN_CONFIG.beeMessages[state.beeMsgIdx];
  }
  bee.setMode('patrol');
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
  if (state.selectedStudent || state.phase !== 'explore') return;
  setViewMode(state.viewMode === 'aerial' ? 'garden' : 'aerial');
});
syncViewModeUI();

function updateCameraFraming() {
  state.width = window.innerWidth;
  state.height = window.innerHeight;
  state.isPortrait = state.height > state.width;
  camera.aspect = state.width / state.height;
  camera.fov = state.isPortrait ? 47 : 38;
  camera.updateProjectionMatrix();
  renderer.setSize(state.width, state.height, false);
}
updateCameraFraming();
window.addEventListener('resize', updateCameraFraming);

// البداية في المنظور الجوي المرتفع جدًا كاشفًا كامل الحديقة وزهرة الدخول في المركز
const startAerial = getAerialPose(0, 0, state.isPortrait ? 1.02 : 0.98);
state.camCurrentPos.copy(startAerial.pos);
state.camCurrentLook.copy(startAerial.look);
state.camTargetPos.copy(startAerial.pos);
state.camTargetLook.copy(startAerial.look);
camera.position.copy(startAerial.pos);
camera.lookAt(startAerial.look);

function showToast(msg) {
  if (state.toastTimer) clearTimeout(state.toastTimer);
  toastEl.textContent = msg;
  toastEl.classList.remove('hidden');
  state.toastTimer = setTimeout(() => toastEl.classList.add('hidden'), 3200);
}

// الموسيقى اختيارية بالكامل ولا تعمل تلقائيًا قبل تفاعل المستخدم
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

// إنهاء العبور عبر قلب الزهرة والوصول إلى المنظور المنخفض المائل للاستكشاف
function finishPortalEntry() {
  state.phase = 'explore';
  state.enterProgress = 1;
  portal.setDissolve(1);
  portalGlowVeil.style.opacity = '0';
  portalOverlay.classList.add('is-leaving');
  portalOverlay.classList.add('hidden');
  topHud.classList.remove('hidden');
  zoomControls.classList.remove('hidden');
  gardenHint.classList.remove('hidden');
  beeBubble.classList.remove('hidden');
  beeBubbleText.textContent = GARDEN_CONFIG.beeMessages[0];
  bee.setMode('patrol');
  state.beeMsgTimer = 5.4;
  state.viewMode = 'garden';
  syncViewModeUI();
  state.panX = 0;
  state.panZ = 4.4;
  state.targetPanX = 0;
  state.targetPanZ = 4.4;
  state.zoom = state.isPortrait ? 1.0 : 0.94;
  state.targetZoom = state.zoom;
  updateProjectedUI();
}

// تفعيل بوابة «زهرة الدخول» عند الضغط عليها أو على زر «ابدئي رحلتك»
function triggerPortalEntry(fast = false) {
  if (state.phase !== 'portal') return;
  state.phase = 'entering';
  state.enterProgress = 0;
  state.enterDuration = fast ? 0.9 : 4.2;
  portalOverlay.classList.add('is-leaving');
  portal.triggerOpen();
  audio.playFlowerBloom();
  bee.setMode('portal-lead', new THREE.Vector3(0.4, 3.2, -1.8));
}
portalCtaBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  triggerPortalEntry(false);
});
skipIntroBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  triggerPortalEntry(true);
});

// أزرار التقريب والنظرة الشاملة
function setZoom(nextZoom) {
  state.targetZoom = Math.max(0.55, Math.min(1.25, nextZoom));
}
zoomInBtn.addEventListener('click', () => setZoom(state.targetZoom - 0.16));
zoomOutBtn.addEventListener('click', () => setZoom(state.targetZoom + 0.16));
zoomResetBtn.addEventListener('click', () => {
  setViewMode('aerial', false);
});

// اختيار زهرة الطالبة مع بقاء اسمها ظاهرًا فوقها أثناء التفتح
function selectFlower(studentId) {
  if (state.phase !== 'explore') {
    finishPortalEntry();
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

  // تقريب سينمائي مائل نحو الزهرة المختارة
  state.targetPanX = bloomWorld.x;
  state.targetPanZ = bloomWorld.z;
  state.targetZoom = 0.62;
  state.camTargetLook.set(bloomWorld.x, bloomWorld.y + 0.2, bloomWorld.z);
  state.camTargetPos.set(bloomWorld.x, bloomWorld.y + 4.4, bloomWorld.z + 5.8);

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
  if (state.viewMode === 'aerial') {
    state.targetPanX = 0;
    state.targetPanZ = -0.2;
    state.targetZoom = state.isPortrait ? 0.92 : 0.88;
  } else {
    state.targetZoom = state.isPortrait ? 1.0 : 0.94;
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

// التفاعل باللمس والسحب والتقريب + الضغط على زهرة الدخول ثلاثية الأبعاد
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();

function hitTestPortal(e) {
  const rect = canvas.getBoundingClientRect();
  ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);
  return raycaster.intersectObject(portal.hitMesh, false).length > 0;
}

function hitTestFlower(e) {
  const rect = canvas.getBoundingClientRect();
  ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(garden.hitMeshes, false);
  return hits.length > 0 ? hits[0].object.userData.flowerId || null : null;
}

canvas.addEventListener('pointerdown', (e) => {
  if (state.phase === 'portal') {
    state.pointerMoved = 0;
    state.dragStartX = e.clientX;
    state.dragStartY = e.clientY;
    return;
  }
  if (state.phase !== 'explore' || state.selectedStudent) return;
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
  if (state.phase === 'portal') {
    const overPortal = hitTestPortal(e);
    portal.setHovered(overPortal);
    canvas.style.cursor = overPortal ? 'pointer' : 'default';
    return;
  }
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
      const sens = state.viewMode === 'garden' ? 0.019 : 0.022 * state.zoom;
      const minZ = state.viewMode === 'garden' ? -4.5 : -6.8;
      const maxZ = state.viewMode === 'garden' ? 8.8 : 6.8;
      state.targetPanX = THREE.MathUtils.clamp(state.dragStartPanX - dx * sens, -7.2, 7.2);
      state.targetPanZ = THREE.MathUtils.clamp(state.dragStartPanZ - dy * sens, minZ, maxZ);
      if (!state.hintFaded) { state.hintFaded = true; gardenHint.style.opacity = '0.28'; }
    }
  } else if (state.phase === 'explore' && !state.selectedStudent) {
    const hid = hitTestFlower(e);
    garden.setHovered(hid);
    canvas.style.cursor = hid ? 'pointer' : 'grab';
    labelElements.forEach((el, id) => el.classList.toggle('is-hovered', id === hid));
  }
});

function endPointer(e) {
  if (state.phase === 'portal') {
    if (Math.hypot(e.clientX - state.dragStartX, e.clientY - state.dragStartY) < 14 && hitTestPortal(e)) {
      triggerPortalEntry(false);
    }
    return;
  }
  state.activePointers.delete(e.pointerId);
  if (state.activePointers.size < 2) state.pinchStartDist = null;
  const wasTap = state.isDragging && state.pointerMoved < 12;
  state.isDragging = false;
  if (state.popoverOpen) {
    audioPopover.classList.add('hidden');
    state.popoverOpen = false;
    return;
  }
  if (wasTap && state.phase === 'explore' && !state.selectedStudent) {
    const hid = hitTestFlower(e);
    if (hid) selectFlower(hid);
  }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

canvas.addEventListener('wheel', (e) => {
  if (state.phase !== 'explore' || state.selectedStudent || !searchPanel.classList.contains('hidden')) return;
  e.preventDefault();
  setZoom(state.targetZoom + e.deltaY * 0.0008);
}, { passive: false });

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!certModal.classList.contains('hidden')) closeCertificateModal();
    else if (!searchPanel.classList.contains('hidden')) closeSearchPanel();
  }
});

// محرك عرض الأسماء:
// - في الافتتاحية وأثناء العبور: مخفية تمامًا لنقاء المشهد
// - في المنظور المنخفض المائل (garden): تظهر عند الاقتراب فقط دون تداخل!
// - في المنظور الجوي (aerial): تظهر بوضوح عبر الحديقة دون تداخل!
const proj = new THREE.Vector3();

function updateProjectedUI() {
  if (state.phase === 'portal') {
    proj.copy(portal.getLabelAnchorWorld()).project(camera);
    const px = (proj.x * 0.5 + 0.5) * state.width;
    const py = (-proj.y * 0.5 + 0.5) * state.height;
    portalCtaBtn.style.left = `${px.toFixed(1)}px`;
    portalCtaBtn.style.top = `${Math.max(120, Math.min(state.height - 96, py)).toFixed(1)}px`;
    return;
  }
  if (state.phase === 'entering') return;

  const padX = state.isPortrait ? 14 : 30;
  const minY = state.isPortrait ? 78 : 76;
  const maxY = state.height - (state.isPortrait ? 58 : 48);

  const isGardenMode = state.viewMode === 'garden';
  const maxProxDist = isGardenMode ? (state.isPortrait ? 23.5 : 27.0) : 999;

  const candidates = [];
  garden.flowers.forEach((f) => {
    const el = labelElements.get(f.id);
    if (!el) return;

    const isSelected = state.selectedStudent && state.selectedStudent.id === f.id;
    const worldPt = garden.getWorldPosition(f.id, 'label');
    const dist = camera.position.distanceTo(worldPt);
    proj.copy(worldPt).project(camera);

    const insideNdc = proj.z > -1 && proj.z < 1 && Math.abs(proj.x) <= 0.99 && Math.abs(proj.y) <= 0.97;
    if ((!insideNdc || dist > maxProxDist) && !isSelected) {
      el.classList.add('is-hidden-label');
      return;
    }

    const x = (proj.x * 0.5 + 0.5) * state.width;
    const y = (-proj.y * 0.5 + 0.5) * state.height;
    candidates.push({ el, x, y, dist, fixed: isSelected });
  });

  // في المنظور المنخفض المائل نختار أقرب الأسماء فقط لإبقاء المشهد نظيفًا ومقروءًا
  candidates.sort((a, b) => (a.fixed === b.fixed ? a.dist - b.dist : a.fixed ? -1 : 1));
  const cap = isGardenMode ? (state.isPortrait ? 10 : 14) : candidates.length;
  const visible = [];
  candidates.forEach((c, idx) => {
    if (idx < cap || c.fixed) {
      c.el.classList.remove('is-hidden-label');
      const w = c.el.offsetWidth || 68;
      const h = c.el.offsetHeight || 28;
      visible.push({
        el: c.el,
        x: Math.max(padX + w * 0.5, Math.min(state.width - padX - w * 0.5, c.x)),
        y: Math.max(minY + h, Math.min(maxY, c.y)),
        w,
        h,
        fixed: c.fixed,
      });
    } else {
      c.el.classList.add('is-hidden-label');
    }
  });

  const gap = 6;
  for (let pass = 0; pass < 26; pass += 1) {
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

// حلقة الرسوم المتحركة السينمائية
let lastTime = performance.now();
const clockStart = lastTime;

const _pA = new THREE.Vector3();
const _pB = new THREE.Vector3();
const _lA = new THREE.Vector3();
const _lB = new THREE.Vector3();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  const elapsed = (now - clockStart) / 1000;

  if (state.phase === 'portal') {
    // دوران جوي مرتفع وهادئ يُظهر الحديقة كاملة وزهرة الدخول الكبيرة في المركز
    const base = getAerialPose(0, 0, state.isPortrait ? 1.02 : 0.98);
    state.camTargetPos.set(base.pos.x + Math.sin(elapsed * 0.24) * 2.4, base.pos.y + Math.cos(elapsed * 0.3) * 0.65, base.pos.z);
    state.camTargetLook.set(0, 1.05, 0.6);
  } else if (state.phase === 'entering') {
    state.enterProgress = Math.min(1, state.enterProgress + dt / state.enterDuration);
    const t = state.enterProgress;
    const baseAerial = getAerialPose(0, 0, state.isPortrait ? 1.02 : 0.98);
    const heart = new THREE.Vector3(0, 2.75, 3.3);
    const gardenEnd = getGardenPose(0, 4.4, state.isPortrait ? 1.0 : 0.94);

    if (t < 0.36) {
      // نزول سينمائي تدريجي من الأعلى نحو الزهرة المتفتحة وخروج الفراشات المضيئة
      const u = easeInOutCubic(t / 0.36);
      _pA.copy(baseAerial.pos);
      _pB.set(0, 6.2, 11.2);
      state.camCurrentPos.lerpVectors(_pA, _pB, u);
      _lA.set(0, 1.05, 0.6);
      _lB.copy(heart);
      state.camCurrentLook.lerpVectors(_lA, _lB, u);
      portal.setDissolve(0);
      portalGlowVeil.style.opacity = String(u * 0.14);
      bee.setMode('portal-lead', new THREE.Vector3(0.4, 3.8, 0.8));
    } else if (t < 0.68) {
      // Dolly Forward سلسة مباشرة عبر قلب الزهرة المضيء
      const u = easeInOutCubic((t - 0.36) / 0.32);
      _pA.set(0, 6.2, 11.2);
      _pB.set(0, 2.95, 1.8);
      state.camCurrentPos.lerpVectors(_pA, _pB, u);
      _lA.copy(heart);
      _lB.set(0, 1.65, -7.2);
      state.camCurrentLook.lerpVectors(_lA, _lB, u);

      const veil = Math.sin(u * Math.PI) * 0.56;
      portalGlowVeil.style.opacity = veil.toFixed(3);
      portal.setDissolve(Math.max(0, Math.min(1, (u - 0.25) / 0.72)));
      bee.setMode('portal-lead', new THREE.Vector3(Math.sin(u * Math.PI) * 0.9, 3.0, -1.8 - u * 2.5));
    } else {
      // انبثاق داخل الحديقة بمسار قوسي ناعم (Pan + Dolly) إلى المنظور المنخفض المائل
      const u = easeInOutCubic((t - 0.68) / 0.32);
      _pA.set(0, 2.95, 1.8);
      state.camCurrentPos.lerpVectors(_pA, gardenEnd.pos, u);
      state.camCurrentPos.x += Math.sin(u * Math.PI) * 1.15;
      _lA.set(0, 1.65, -7.2);
      state.camCurrentLook.lerpVectors(_lA, gardenEnd.look, u);

      portal.setDissolve(1);
      portalGlowVeil.style.opacity = String(Math.max(0, (1 - u) * 0.14));
      bee.setMode('portal-lead', new THREE.Vector3(1.2, 3.3, -2.5));
    }
    state.camTargetPos.copy(state.camCurrentPos);
    state.camTargetLook.copy(state.camCurrentLook);
    if (state.enterProgress >= 1) finishPortalEntry();
  } else if (!state.selectedStudent) {
    state.panX += (state.targetPanX - state.panX) * Math.min(1, dt * 5.0);
    state.panZ += (state.targetPanZ - state.panZ) * Math.min(1, dt * 5.0);
    state.zoom += (state.targetZoom - state.zoom) * Math.min(1, dt * 4.5);
    const pose = getCurrentPose(state.panX, state.panZ, state.zoom);
    // تمايل سينمائي لطيف جدًا حتى لا تكون الكاميرا جامدة أبدًا
    const gentleDriftX = Math.sin(elapsed * 0.32) * 0.16;
    const gentleDriftY = Math.cos(elapsed * 0.28) * 0.08;
    state.camTargetPos.set(pose.pos.x + gentleDriftX, pose.pos.y + gentleDriftY, pose.pos.z);
    state.camTargetLook.copy(pose.look);

    state.beeMsgTimer -= dt;
    if (state.beeMsgTimer <= 0) {
      state.beeMsgIdx = (state.beeMsgIdx + 1) % GARDEN_CONFIG.beeMessages.length;
      beeBubbleText.textContent = GARDEN_CONFIG.beeMessages[state.beeMsgIdx];
      state.beeMsgTimer = 5.8;
    }
  }

  if (state.phase !== 'entering') {
    state.camCurrentPos.lerp(state.camTargetPos, Math.min(1, dt * 4.2));
    state.camCurrentLook.lerp(state.camTargetLook, Math.min(1, dt * 4.5));
  }
  camera.position.copy(state.camCurrentPos);
  camera.lookAt(state.camCurrentLook);

  environment.update(elapsed);
  garden.update(elapsed, dt);
  portal.update(elapsed, dt);
  atmosphere.update(elapsed, dt);

  const flowerPts = garden.flowers.map((f) => garden.getWorldPosition(f.id, 'bloom'));
  bee.update(elapsed, dt, flowerPts, camera.position);

  renderer.render(scene, camera);
  updateProjectedUI();
}

// واجهة مساعدة لاختبار النسخة v5
window.__GARDEN_DEBUG__ = {
  getStudents: () => students.map((s) => ({ id: s.id, name: s.name, grade: s.grade })),
  triggerPortal: (fast = false) => triggerPortalEntry(fast),
  skipToExplore: (mode = 'garden') => {
    finishPortalEntry();
    setViewMode(mode, true);
  },
  setViewMode: (mode, instant = false) => setViewMode(mode, instant),
  setView: (px, pz, zm) => {
    state.targetPanX = px; state.targetPanZ = pz; state.targetZoom = zm;
    state.panX = px; state.panZ = pz; state.zoom = zm;
    const pose = getCurrentPose(px, pz, zm);
    state.camCurrentPos.copy(pose.pos); state.camCurrentLook.copy(pose.look);
    state.camTargetPos.copy(pose.pos); state.camTargetLook.copy(pose.look);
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
    phase: state.phase,
    enterProgress: state.enterProgress,
    viewMode: state.viewMode,
    portalOpened: portal.isOpened(),
    selectedStudent: state.selectedStudent?.name || null,
    isPlayingAudio: audio.isPlaying,
    panX: state.panX,
    panZ: state.panZ,
    zoom: state.zoom,
  }),
};

requestAnimationFrame(animate);
