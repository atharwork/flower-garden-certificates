/**
 * شهادة الشكر والتقدير المدرسية الرسمية — مقاس A4 أفقي بدقة طباعة 300 DPI (3508 × 2480 بكسل)
 * تصميم احترافي فاخر مستلهم من الشهادة المرجعية بلمسات حديقة وردية وموف:
 * - خلفية وردية-موف باستيل ناعمة + بطاقة بيضاء ناصعة بظل لطيف
 * - إطار خارجي وردي-ليلكي + إطار داخلي منقّط موف
 * - سلسلة أعلام زينة باستيل مقوّسة في الأعلى على جانبي شعار وزارة التعليم
 * - باقتا بالونات باستيل شفافة لامعة مع خيوط رفيعة على الجانبين
 * - باقات زهور مائية متعددة الطبقات في الزوايا الأربع + نجوم وقلوب وزهيرات دقيقة
 * - ترتيب رسمي متوازن بدون أي أسماء ثابتة داخل التصميم، ومسمّيات «المعلمة» و«مديرة المدرسة» بدون ألقاب
 *
 * مصدر واحد للحقيقة يضمن تطابقًا تامًا بين المعاينة وPNG (300 DPI) وPDF (A4 أفقي) ومشاركة واتساب.
 */
export const CERT_WIDTH = 3508;
export const CERT_HEIGHT = 2480;

let cachedCanvas = null;
let cachedStudentId = null;
let cachedMoeLogo = null;

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapArabicText(ctx, text, maxWidth) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';
  for (let i = 0; i < words.length; i += 1) {
    const test = line ? `${line} ${words[i]}` : words[i];
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = words[i];
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function loadLocalImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

async function getMoeLogo(path) {
  if (cachedMoeLogo) return cachedMoeLogo;
  if (!path) return null;
  cachedMoeLogo = await loadLocalImage(path);
  return cachedMoeLogo;
}

async function ensureFontsReady(studentName, config) {
  if (!document.fonts) return;
  const race = (p, ms = 1800) => Promise.race([p, new Promise((r) => setTimeout(r, ms))]);
  await race(document.fonts.ready, 1800);
  await race(
    Promise.allSettled([
      document.fonts.load('800 170px "Tajawal"', config.certificate.heading),
      document.fonts.load('800 198px "Tajawal"', studentName),
      document.fonts.load('700 58px "Tajawal"', config.schoolName),
      document.fonts.load('500 60px "Tajawal"', config.certificate.subtitle),
      document.fonts.load('700 60px "Tajawal"', config.teacherName),
      document.fonts.load('700 60px "Tajawal"', config.principalName),
      document.fonts.load('700 50px "Tajawal"', config.teacherLabel),
      document.fonts.load('700 50px "Tajawal"', config.principalLabel),
    ]),
    1800
  );
}

/**
 * سلسلة أعلام زينة احتفالية باستيل مقوّسة أعلى الشهادة على جانبي شعار وزارة التعليم
 */
function drawBuntingGarland(ctx, W) {
  const colors = ['#f6a5c6', '#c8a8ed', '#a8e0d1', '#fde293', '#fbc0a9', '#f2b8da'];

  const drawStrand = (x0, y0, cx, cy, x1, y1, flags) => {
    ctx.save();
    ctx.strokeStyle = 'rgba(182, 146, 178, 0.48)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();

    const evalPt = (t) => {
      const mt = 1 - t;
      return {
        x: mt * mt * x0 + 2 * mt * t * cx + t * t * x1,
        y: mt * mt * y0 + 2 * mt * t * cy + t * t * y1,
      };
    };

    for (let i = 0; i < flags; i += 1) {
      const t0 = (i + 0.14) / flags;
      const t1 = (i + 0.86) / flags;
      const tm = (t0 + t1) * 0.5;
      const p0 = evalPt(t0);
      const p1 = evalPt(t1);
      const pm = evalPt(tm);

      // اتجاه العمودي للأسفل لرسم مثلث متدلٍ بشكل طبيعي
      const dx = p1.x - p0.x;
      const dy = p1.y - p0.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const drop = 112 + Math.sin(i * 0.9) * 10;

      ctx.fillStyle = colors[(i + (x0 > W * 0.5 ? 2 : 0)) % colors.length];
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.lineTo(pm.x + nx * drop, pm.y + ny * drop);
      ctx.closePath();
      ctx.fill();

      // ظل حافة فاتحة داخلية لإحساس ورقي أنيق
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    ctx.restore();
  };

  // قوسان متناسقان يمتدان من الزاويتين نحو شعار وزارة التعليم دون لمسه
  drawStrand(340, 152, 860, 290, 1465, 198, 9);
  drawStrand(W - 1465, 198, W - 860, 290, W - 340, 152, 9);
}

/**
 * باقة بالونات باستيل شفافة لامعة (3 بالونات متداخلة برقة مع خيوط منحنية)
 */
function drawBalloonBouquet(ctx, cx, cy, mirror = false) {
  ctx.save();
  ctx.translate(cx, cy);
  if (mirror) ctx.scale(-1, 1);

  const balloons = [
    { x: -102, y: 12, rx: 86, ry: 108, rot: -0.24, cTop: '#e3c7fc', cBot: '#b689e8' },
    { x: 96, y: 128, rx: 80, ry: 102, rot: 0.2, cTop: '#ffeaa8', cBot: '#f5be6b' },
    { x: 6, y: -62, rx: 94, ry: 118, rot: -0.04, cTop: '#ffc4dc', cBot: '#ee7ca8' },
    { x: -64, y: 148, rx: 72, ry: 90, rot: -0.14, cTop: '#c4f2e6', cBot: '#8ed3c2' },
  ];

  // الخيوط المنحنية المتجمعة أسفل الباقة
  ctx.strokeStyle = 'rgba(170, 140, 166, 0.45)';
  ctx.lineWidth = 3.2;
  balloons.forEach((b) => {
    const kx = b.x + Math.sin(b.rot) * b.ry * 0.85;
    const ky = b.y + Math.cos(b.rot) * b.ry * 0.98;
    ctx.beginPath();
    ctx.moveTo(kx, ky);
    ctx.bezierCurveTo(kx - 20, ky + 140, 14, 420, -4, 540);
    ctx.stroke();
  });

  // البالونات بتدرج ثلاثي الأبعاد ولمعة زجاجية
  balloons.forEach((b) => {
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(b.rot);

    // عقدة البالون السفلية
    ctx.fillStyle = b.cBot;
    ctx.beginPath();
    ctx.moveTo(-12, b.ry - 4);
    ctx.lineTo(12, b.ry - 4);
    ctx.lineTo(0, b.ry + 16);
    ctx.closePath();
    ctx.fill();

    const grad = ctx.createRadialGradient(-b.rx * 0.34, -b.ry * 0.38, b.rx * 0.1, 0, 0, b.ry * 1.15);
    grad.addColorStop(0, '#fffdfd');
    grad.addColorStop(0.24, b.cTop);
    grad.addColorStop(1, b.cBot);
    ctx.fillStyle = grad;
    ctx.globalAlpha = 0.86;
    ctx.beginPath();
    ctx.ellipse(0, 0, b.rx, b.ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // لمعة ضوئية بيضاوية ناعمة
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.ellipse(-b.rx * 0.34, -b.ry * 0.34, b.rx * 0.16, b.ry * 0.28, 0.35, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  });

  ctx.restore();
}

/**
 * باقة زهور مائية راقية في الزوايا الأربع (بتلات متعددة الطبقات بتدرج لوني ناعم)
 */
function drawCornerWatercolorFlowers(ctx, x, y, flipX, flipY, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX * scale, flipY * scale);

  // هالة مائية باستيل خفيفة في خلفية الزاوية
  const wash = ctx.createRadialGradient(88, 88, 10, 120, 120, 380);
  wash.addColorStop(0, 'rgba(252, 206, 228, 0.38)');
  wash.addColorStop(0.55, 'rgba(226, 202, 248, 0.2)');
  wash.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = wash;
  ctx.beginPath();
  ctx.arc(100, 100, 360, 0, Math.PI * 2);
  ctx.fill();

  // أوراق نباتية ميرمية ناعمة
  const drawLeaf = (lx, ly, rot, rx, ry, c1, c2) => {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);
    const g = ctx.createLinearGradient(-rx, 0, rx, 0);
    g.addColorStop(0, c1);
    g.addColorStop(1, c2);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-rx * 0.72, 0);
    ctx.lineTo(rx * 0.72, 0);
    ctx.stroke();
    ctx.restore();
  };

  drawLeaf(210, 102, -0.28, 82, 27, '#8ec996', '#b8e0b2');
  drawLeaf(108, 215, -1.24, 78, 26, '#86c28e', '#b4dca8');
  drawLeaf(336, 70, -0.14, 58, 19, '#a5d4a6', '#d2ecc8');
  drawLeaf(72, 336, -1.42, 56, 18, '#a5d4a6', '#d2ecc8');

  // زهرة مائية متدرجة
  const drawLayeredRose = (cx, cy, r, cOuter, cMid, cInner, cCore) => {
    ctx.save();
    ctx.translate(cx, cy);
    for (let i = 0; i < 6; i += 1) {
      const a = (i / 6) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      const pg = ctx.createRadialGradient(r * 0.34, 0, r * 0.08, r * 0.56, 0, r * 0.62);
      pg.addColorStop(0, cInner);
      pg.addColorStop(0.55, cMid);
      pg.addColorStop(1, cOuter);
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.ellipse(r * 0.56, 0, r * 0.56, r * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2 + 0.35;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = cInner;
      ctx.globalAlpha = 0.88;
      ctx.beginPath();
      ctx.ellipse(r * 0.3, 0, r * 0.32, r * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = cCore;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.21, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath();
    ctx.arc(-r * 0.06, -r * 0.06, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawLayeredRose(112, 112, 92, '#ed77a8', '#f9b2cf', '#ffe5f0', '#f7c858');
  drawLayeredRose(280, 74, 58, '#ab7ce0', '#d0b0f5', '#f3e7ff', '#f7cf6a');
  drawLayeredRose(78, 272, 54, '#f8d268', '#ffebb0', '#fff9e4', '#e59d3c');
  drawLayeredRose(204, 186, 36, '#f6bdd6', '#ffe4f0', '#ffffff', '#e9b85c');

  // براعم لؤلؤية صغيرة
  [['#f6a8cb', 392, 66, 13], ['#cfaef5', 68, 392, 12], ['#eac46a', 352, 108, 7], ['#eac46a', 112, 348, 7]].forEach(([c, dx, dy, dr]) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(dx, dy, dr, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

/**
 * نجوم ذهبية وقلوب باستيل وزهيرات صغيرة متناثرة برقة في الهوامش
 */
function drawMarginAccents(ctx, W, H) {
  const drawMiniStar = (cx, cy, r, col) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = col;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? r : r * 0.44;
      if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
      else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const drawHeart = (cx, cy, s, col) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = col;
    ctx.globalAlpha = 0.72;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.35);
    ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.9, -s * 1.1, 0, -s * 0.42);
    ctx.bezierCurveTo(s * 0.9, -s * 1.1, s, -s * 0.35, 0, s * 0.35);
    ctx.fill();
    ctx.restore();
  };

  const drawTinyBlossom = (cx, cy, r, col) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = col;
    for (let i = 0; i < 5; i += 1) {
      const a = (i / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.44, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffe078';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const items = [
    [290, 560, 22, '#f7c858', 'star'],
    [470, 680, 18, '#f595bd', 'heart'],
    [255, 860, 20, '#8ad5c6', 'star'],
    [290, 1680, 22, '#f4a2c4', 'flower'],
    [495, 1910, 19, '#c79ef2', 'heart'],
    [320, 1980, 20, '#f7c858', 'star'],
    [880, 2120, 18, '#a0dbcd', 'heart'],
    [W - 290, 560, 22, '#c79ef2', 'star'],
    [W - 470, 680, 18, '#f595bd', 'heart'],
    [W - 255, 860, 20, '#f7c858', 'star'],
    [W - 290, 1680, 22, '#d2aef5', 'flower'],
    [W - 495, 1910, 19, '#f595bd', 'heart'],
    [W - 320, 1980, 20, '#f7c858', 'star'],
    [W - 880, 2120, 18, '#f5a8c6', 'heart'],
    [680, 390, 17, '#f7c858', 'star'],
    [W - 680, 390, 17, '#f7c858', 'star'],
  ];

  items.forEach(([x, y, r, col, kind]) => {
    if (kind === 'star') drawMiniStar(x, y, r, col);
    else if (kind === 'heart') drawHeart(x, y, r, col);
    else drawTinyBlossom(x, y, r, col);
  });
}

/**
 * شارة التكريم الذهبية الفاخرة ذات الشريطين الوردي والموف في أسفل المنتصف
 */
function drawAwardRosette(ctx, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);

  // ظل ناعم تحت الشارة
  ctx.fillStyle = 'rgba(130, 82, 128, 0.14)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 114, 114, 0, 0, Math.PI * 2);
  ctx.fill();

  const drawRibbon = (ang, fillCol, rimCol) => {
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = fillCol;
    ctx.beginPath();
    ctx.moveTo(-38, 56);
    ctx.lineTo(38, 56);
    ctx.lineTo(38, 206);
    ctx.lineTo(0, 168);
    ctx.lineTo(-38, 206);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = rimCol;
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  };
  drawRibbon(0.28, '#ef8bb8', 'rgba(255,255,255,0.45)');
  drawRibbon(-0.28, '#b586e6', 'rgba(255,255,255,0.45)');

  // الإطار المسنن الذهبي المتدرج
  const rimGrad = ctx.createRadialGradient(-28, -32, 18, 0, 0, 120);
  rimGrad.addColorStop(0, '#fff2b2');
  rimGrad.addColorStop(0.55, '#f6ca5b');
  rimGrad.addColorStop(1, '#d99e32');
  ctx.fillStyle = rimGrad;
  ctx.strokeStyle = '#c88d22';
  ctx.lineWidth = 4;
  ctx.beginPath();
  const pts = 24;
  for (let i = 0; i <= pts * 2; i += 1) {
    const a = (i / (pts * 2)) * Math.PI * 2;
    const r = i % 2 === 0 ? 114 : 99;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // القرص الداخلي الكريمي والنجمة الذهبية اللامعة
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.arc(0, 0, 76, 0, Math.PI * 2);
  ctx.fill();

  const starGrad = ctx.createLinearGradient(-40, -40, 40, 40);
  starGrad.addColorStop(0, '#ffd45e');
  starGrad.addColorStop(1, '#df9a26');
  ctx.fillStyle = starGrad;
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? 50 : 22;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

/**
 * إنشاء لوحة شهادة A4 أفقية فائقة الدقة 300 DPI (3508 × 2480)
 */
export async function renderLandscapeCertificateCanvas(student, config) {
  const [, moeLogo] = await Promise.all([
    ensureFontsReady(student.name, config),
    getMoeLogo(config.moeLogoPath),
  ]);

  const W = CERT_WIDTH;
  const H = CERT_HEIGHT;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.direction = 'rtl';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // 1) الإطار الخارجي الوردي والموف الناعم
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0.0, '#fde4f1');
  bg.addColorStop(0.5, '#f5e4fb');
  bg.addColorStop(1.0, '#fce7f2');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // 2) بطاقة الشهادة البيضاء الناصعة بظل ناعم وإطار مزدوج
  ctx.save();
  ctx.shadowColor = 'rgba(130, 74, 128, 0.14)';
  ctx.shadowBlur = 46;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = '#ffffff';
  drawRoundedRect(ctx, 102, 92, W - 204, H - 184, 54);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#d499c7';
  ctx.lineWidth = 8;
  drawRoundedRect(ctx, 102, 92, W - 204, H - 184, 54);
  ctx.stroke();

  ctx.save();
  ctx.setLineDash([22, 16]);
  ctx.strokeStyle = 'rgba(182, 130, 206, 0.56)';
  ctx.lineWidth = 4.5;
  drawRoundedRect(ctx, 148, 138, W - 296, H - 276, 38);
  ctx.stroke();
  ctx.restore();

  // 3) أعلام الزينة العلوية، البالونات الجانبية، الزهور المائية، واللمسات الدقيقة
  drawBuntingGarland(ctx, W);
  drawBalloonBouquet(ctx, 456, 1210, false);
  drawBalloonBouquet(ctx, W - 456, 1210, true);
  drawCornerWatercolorFlowers(ctx, 84, 78, 1, 1, 0.96);
  drawCornerWatercolorFlowers(ctx, W - 84, 78, -1, 1, 0.96);
  drawCornerWatercolorFlowers(ctx, 84, H - 78, 1, -1, 0.9);
  drawCornerWatercolorFlowers(ctx, W - 84, H - 78, -1, -1, 0.9);
  drawMarginAccents(ctx, W, H);

  // === الترتيب الرسمي الدقيق لعناصر الشهادة (بدون أي نصوص ثابتة) ===

  // 1) شعار وزارة التعليم الرسمي في أعلى منتصف الشهادة
  if (moeLogo) {
    const logoH = 224;
    const logoW = (moeLogo.naturalWidth / moeLogo.naturalHeight) * logoH;
    ctx.drawImage(moeLogo, (W - logoW) * 0.5, 224, logoW, logoH);
  }

  // 2) اسم المدرسة أسفل الشعار
  ctx.fillStyle = '#6c5170';
  ctx.font = '700 56px "Tajawal", sans-serif';
  ctx.fillText(config.schoolName, W * 0.5, 514);

  // 3) عنوان «شهادة شكر وتقدير» بخط كبير باللون الموف
  ctx.fillStyle = '#7e499e';
  ctx.font = '800 172px "Tajawal", sans-serif';
  ctx.fillText(config.certificate.heading, W * 0.5, 728);

  // فاصل رقيق متدرج وردي وموف مع نجمة ذهبية وسطية صغيرة
  const divGrad = ctx.createLinearGradient(W * 0.5 - 480, 0, W * 0.5 + 480, 0);
  divGrad.addColorStop(0, 'rgba(223, 72, 136, 0)');
  divGrad.addColorStop(0.5, 'rgba(196, 128, 206, 0.72)');
  divGrad.addColorStop(1, 'rgba(223, 72, 136, 0)');
  ctx.fillStyle = divGrad;
  ctx.fillRect(W * 0.5 - 480, 844, 960, 5);
  ctx.fillStyle = '#f2be4c';
  ctx.beginPath();
  ctx.arc(W * 0.5, 846, 10, 0, Math.PI * 2);
  ctx.fill();

  // 4) عبارة التقديم
  ctx.fillStyle = '#5a455e';
  ctx.font = '500 60px "Tajawal", sans-serif';
  ctx.fillText(config.certificate.subtitle, W * 0.5, 964);

  // 5) اسم الطالبة بحجم كبير جدًا وواضح باللون الوردي مع تصغير تلقائي للأسماء الطويلة فقط
  ctx.fillStyle = '#df4888';
  let nameFontSize = 198;
  ctx.font = `800 ${nameFontSize}px "Tajawal", sans-serif`;
  const maxNameWidth = 2360;
  while (ctx.measureText(student.name).width > maxNameWidth && nameFontSize > 106) {
    nameFontSize -= 6;
    ctx.font = `800 ${nameFontSize}px "Tajawal", sans-serif`;
  }
  ctx.fillText(student.name, W * 0.5, 1196);

  // 6) الصف الدراسي أسفل الاسم
  const gradeText = student.grade || config.defaultGrade;
  ctx.fillStyle = '#7c5d80';
  ctx.font = '700 58px "Tajawal", sans-serif';
  ctx.fillText(gradeText, W * 0.5, 1360);

  // 7) عبارة التكريم (سطران متناسقان مع مساحة بيضاء مريحة)
  const appText = String(student.appreciationText || config.certificate.appreciationText)
    .replace('{subject}', student.subject || config.defaultSubject || '');
  ctx.fillStyle = '#533e55';
  ctx.font = '500 60px "Tajawal", sans-serif';
  const bodyLines = wrapArabicText(ctx, appText, 2060);
  let yCursor = 1524;
  bodyLines.forEach((ln) => {
    ctx.fillText(ln, W * 0.5, yCursor);
    yCursor += 102;
  });

  // 8) التذييل السفلي: المعلمة (يمين) • شارة التكريم (وسط) • مديرة المدرسة (يسار)
  // الأسماء تظهر دون أي لقب (مثل الأستاذة) حسب الطلب
  const footerY = 1988;

  const drawFooterBlock = (cx, label, name) => {
    ctx.fillStyle = '#8b6a8e';
    ctx.font = '700 50px "Tajawal", sans-serif';
    ctx.fillText(label, cx, footerY - 52);

    ctx.fillStyle = '#472c4a';
    ctx.font = '700 62px "Tajawal", sans-serif';
    ctx.fillText(name, cx, footerY + 42);

    // خط توقيع زخرفي رقيق أسفل الاسم
    const lg = ctx.createLinearGradient(cx - 210, 0, cx + 210, 0);
    lg.addColorStop(0, 'rgba(202, 148, 198, 0)');
    lg.addColorStop(0.5, 'rgba(202, 148, 198, 0.72)');
    lg.addColorStop(1, 'rgba(202, 148, 198, 0)');
    ctx.fillStyle = lg;
    ctx.fillRect(cx - 210, footerY + 104, 420, 4);
  };

  drawFooterBlock(W * 0.76, config.teacherLabel, config.teacherName);
  drawFooterBlock(W * 0.24, config.principalLabel, config.principalName);
  drawAwardRosette(ctx, W * 0.5, footerY + 14);

  cachedCanvas = canvas;
  cachedStudentId = student.id;
  return canvas;
}

async function getReadyCanvas(student, config) {
  if (cachedCanvas && cachedStudentId === student.id) return cachedCanvas;
  return renderLandscapeCertificateCanvas(student, config);
}

export async function renderCertificatePreview(mountEl, student, config) {
  mountEl.innerHTML = `<div class="cert-loading-shimmer">جارٍ تجهيز الشهادة...</div>`;
  const canvas = await renderLandscapeCertificateCanvas(student, config);
  const url = canvas.toDataURL('image/png', 1.0);
  mountEl.innerHTML = `
    <div class="cert-frame-landscape" id="certificate-card" data-student-name="${student.name}" data-orientation="landscape">
      <img class="cert-preview-img" src="${url}" alt="شهادة شكر وتقدير للطالبة ${student.name}" />
      <span id="cert-student-name" class="sr-only">${student.name}</span>
    </div>
  `;
  return url;
}

function dataUrlToBytes(dataUrl) {
  const b64 = dataUrl.split(',')[1];
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export async function exportCertificatePNG(student, config) {
  const canvas = await getReadyCanvas(student, config);
  const filename = `شهادة-شكر-وتقدير-${student.name.replace(/\s+/g, '-')}.png`;
  const blob = new Blob([dataUrlToBytes(canvas.toDataURL('image/png', 1.0))], { type: 'image/png' });
  triggerDownload(blob, filename);
  return { filename, width: canvas.width, height: canvas.height, size: blob.size };
}

function buildLandscapeA4PdfBytes(jpegBytes, imgW, imgH) {
  const enc = new TextEncoder();
  const pageW = 841.89;
  const pageH = 595.28;
  const contentStream = `q\n${pageW.toFixed(2)} 0 0 ${pageH.toFixed(2)} 0 0 cm\n/Im0 Do\nQ\n`;
  const contentBytes = enc.encode(contentStream);
  const chunks = [];
  const offsets = [0];
  let cursor = 0;
  const push = (arr) => { chunks.push(arr); cursor += arr.length; };
  const pushStr = (s) => push(enc.encode(s));

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');
  offsets.push(cursor);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');
  offsets.push(cursor);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');
  offsets.push(cursor);
  pushStr(`3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW.toFixed(2)} ${pageH.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`);
  offsets.push(cursor);
  pushStr(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgW} /Height ${imgH} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`);
  push(jpegBytes);
  pushStr('\nendstream\nendobj\n');
  offsets.push(cursor);
  pushStr(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`);
  push(contentBytes);
  pushStr('endstream\nendobj\n');

  const xrefOffset = cursor;
  pushStr(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  for (let i = 1; i < offsets.length; i += 1) {
    pushStr(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`);
  }
  pushStr(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`);

  const out = new Uint8Array(cursor);
  let pos = 0;
  for (const ch of chunks) { out.set(ch, pos); pos += ch.length; }
  return out;
}

export async function exportCertificatePDF(student, config) {
  const canvas = await getReadyCanvas(student, config);
  const jpegBytes = dataUrlToBytes(canvas.toDataURL('image/jpeg', 0.95));
  const pdfBytes = buildLandscapeA4PdfBytes(jpegBytes, canvas.width, canvas.height);
  const filename = `شهادة-شكر-وتقدير-${student.name.replace(/\s+/g, '-')}-A4.pdf`;
  const blob = new Blob([pdfBytes], { type: 'application/pdf' });
  triggerDownload(blob, filename);
  return { filename, size: blob.size, widthPt: 841.89, heightPt: 595.28 };
}

export async function shareCertificateWhatsApp(student, config) {
  const canvas = await getReadyCanvas(student, config);
  const shareText = config.certificate.whatsappTextTemplate
    .replace('{name}', student.name)
    .replace('{school}', config.schoolName);
  const filename = `شهادة-شكر-وتقدير-${student.name.replace(/\s+/g, '-')}.png`;
  const bytes = dataUrlToBytes(canvas.toDataURL('image/png', 1.0));
  const file = new File([bytes], filename, { type: 'image/png' });

  if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({
        title: `${config.certificate.heading} - ${student.name}`,
        text: shareText,
        files: [file],
      });
      return { mode: 'native-file', shareText, filename };
    } catch (err) {
      if (err && err.name === 'AbortError') return { mode: 'cancelled', shareText, filename };
    }
  }

  triggerDownload(new Blob([bytes], { type: 'image/png' }), filename);
  const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${window.location.href}`)}`;
  window.open(waUrl, '_blank', 'noopener,noreferrer');
  return { mode: 'fallback-whatsapp-url', shareText, waUrl, filename };
}
