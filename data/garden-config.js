/**
 * =====================================================================
 * ملف البيانات السهل للتعديل
 * =====================================================================
 *
 * جميع بيانات الحديقة والشهادة الرسمية قابلة للتعديل من هذا الملف فقط:
 *
 * - schoolName       : اسم المدرسة
 * - defaultGrade     : الصف الدراسي الافتراضي
 * - defaultSubject   : المادة أو مجال التميز الافتراضي
 * - teacherName      : اسم المعلمة
 * - principalName    : اسم مديرة المدرسة
 * - appreciationText : نص التكريم داخل الشهادة
 * - students         : قائمة أسماء الطالبات (يمكن تعديلها أو إضافة أسماء جديدة،
 *                      كما يمكن تخصيص grade أو subject أو appreciationText لأي طالبة!)
 * =====================================================================
 */

export const FLOWER_SPECIES_PRESETS = [
  {
    species: 'peonyRose',
    speciesLabel: 'الفاوانيا الوردية',
    palette: {
      outer: '#f06299',
      mid: '#f799be',
      inner: '#ffe3ee',
      accent: '#ffde7d',
      glow: '#ff96c0',
      labelDot: '#e8518b',
    },
  },
  {
    species: 'gardenDaisy',
    speciesLabel: 'الأقحوان الأبيض',
    palette: {
      outer: '#ffffff',
      mid: '#fff6fa',
      inner: '#ffeaf2',
      accent: '#ffca28',
      glow: '#fff2c2',
      labelDot: '#f2b72f',
    },
  },
  {
    species: 'royalTulip',
    speciesLabel: 'التوليب البنفسجي',
    palette: {
      outer: '#9b5de5',
      mid: '#bf8ef2',
      inner: '#eeddff',
      accent: '#ffe07d',
      glow: '#c99eff',
      labelDot: '#8e4fd8',
    },
  },
  {
    species: 'sunnyMarigold',
    speciesLabel: 'القطيفة الصفراء',
    palette: {
      outer: '#f5b623',
      mid: '#ffd75e',
      inner: '#fff5c2',
      accent: '#f07c2b',
      glow: '#ffdf78',
      labelDot: '#ea9f14',
    },
  },
  {
    species: 'cherryBlossom',
    speciesLabel: 'زهرة الكرز',
    palette: {
      outer: '#ff80b0',
      mid: '#ffb8d2',
      inner: '#fff0f6',
      accent: '#ffd866',
      glow: '#ffa8c8',
      labelDot: '#f06c9f',
    },
  },
  {
    species: 'lilacHydrangea',
    speciesLabel: 'الكوبية الليلكية',
    palette: {
      outer: '#c478f0',
      mid: '#dea8f7',
      inner: '#f7e8ff',
      accent: '#ffe694',
      glow: '#e4b3ff',
      labelDot: '#b262de',
    },
  },
];

export const GARDEN_CONFIG = {
  pageTitle: 'حديقتك الجميلة 🌸',

  // ★ شعار وزارة التعليم المحلي الرسمي
  moeLogoPath: './assets/images/moe-logo.png',

  // ★ البيانات الرسمية للشهادة (عدّليها من هنا فقط)
  schoolName: 'المدرسة الابتدائية الأولى',
  defaultGrade: 'الصف الثاني الابتدائي',
  defaultSubject: 'المهارات والتميّز',
  teacherLabel: 'المعلمة',
  teacherName: 'سارة العتيبي',
  principalLabel: 'مديرة المدرسة',
  principalName: 'نورة الشهري',

  // ★ نصوص الترحيب والتعليمات (بدون أي اسم تجاري أو إعلاني)
  intro: {
    greetingTitle: 'أهلًا بكِ في حديقتك الجميلة!',
    greetingBody:
      'ابحثي عن اسمك بين الورود والأزهار، واضغطي على زهرتك لتشاهدي شهادتك.',
    enterButton: 'ادخلي إلى الحديقة',
    skipButton: 'تخطي',
    hintText: 'اسحبي للتجول • اضغطي على زهرتك',
  },

  // رسائل النحلة اللطيفة داخل الحديقة
  beeMessages: [
    'أهلًا بكِ في حديقتك الجميلة! 🌸',
    'ابحثي عن اسمك بين الورود والأزهار!',
    'اضغطي على زهرتك لتشاهدي شهادتك ✨',
    'جرّبي التبديل بين «من أعلى» و«بين الورود»!',
  ],

  // نصوص البحث والتحكم
  search: {
    openLabel: 'ابحثي عن اسمك',
    placeholder: 'ابحثي عن اسمك...',
    emptyResult: 'لم يتم العثور على هذا الاسم بين الأزهار',
  },

  audio: {
    label: 'الموسيقى',
    volumeLabel: 'مستوى الصوت',
  },

  // ★ نصوص الشهادة المدرسية الرسمية (A4 أفقي 300 DPI)
  certificate: {
    heading: 'شهادة شكر وتقدير',
    subtitle: 'بكل فخر وسعادة نقدم هذه الشهادة لطالبتنا الموهوبة والمبدعة',
    appreciationText:
      'تقديرًا لإبداعها وتميزها وجهودها، مع تمنياتنا لها بمزيد من التألق والنجاح',
    savePngButton: 'حفظ صورة PNG',
    savePdfButton: 'حفظ PDF للطباعة',
    shareWhatsappButton: 'مشاركة عبر واتساب',
    closeButton: 'العودة إلى الحديقة',
    preparingLabel: 'جارٍ التجهيز...',
    savedPngToast: 'تم حفظ الشهادة بجودة طباعة عالية (300 DPI)!',
    savedPdfToast: 'تم حفظ الشهادة بصيغة PDF بمقاس A4 أفقي!',
    whatsappFallbackToast: 'تم حفظ صورة الشهادة وفتح واتساب لإرفاقها ومشاركتها!',
    whatsappTextTemplate: 'شهادة شكر وتقدير للطالبة {name} — {school} 🌸',
  },

  // ★ قائمة الطالبات (29 اسمًا ثنائيًا) — قابلة للتعديل أو الزيادة بسهولة
  students: [
    { name: 'نورة محمد' },
    { name: 'سارة أحمد' },
    { name: 'جود خالد' },
    { name: 'لمى عبدالله' },
    { name: 'ريما فهد' },
    { name: 'ليان سعود' },
    { name: 'غلا ناصر' },
    { name: 'ميار تركي' },
    { name: 'جنى سلطان' },
    { name: 'دانة فيصل' },
    { name: 'ريتال ماجد' },
    { name: 'أريام نايف' },
    { name: 'لانا سعد' },
    { name: 'تالا عبدالعزيز' },
    { name: 'مريم سلمان' },
    { name: 'لين طارق' },
    { name: 'روان بدر' },
    { name: 'رغد يوسف' },
    { name: 'أثير عمر' },
    { name: 'هيا إبراهيم' },
    { name: 'العنود مشعل' },
    { name: 'بسمة راشد' },
    { name: 'أمل زياد' },
    { name: 'نوف صالح' },
    { name: 'يارا وليد' },
    { name: 'لوجين عادل' },
    { name: 'ملك حسن' },
    { name: 'ترف منصور' },
    { name: 'ديم حمد' },
  ],
};

/**
 * تجهيز قائمة الطالبات مع ربط بيانات الشهادة وألوان وأشكال الزهور المتنوعة
 */
export function resolveStudents(config = GARDEN_CONFIG) {
  return (config.students || []).map((student, index) => {
    const preset = FLOWER_SPECIES_PRESETS[index % FLOWER_SPECIES_PRESETS.length];
    return {
      id: student.id || `student-${index + 1}`,
      name: student.name,
      grade: student.grade || config.defaultGrade,
      subject: student.subject || config.defaultSubject,
      appreciationText: student.appreciationText || config.certificate.appreciationText,
      species: student.species || preset.species,
      speciesLabel: student.speciesLabel || preset.speciesLabel,
      palette: {
        ...preset.palette,
        ...(student.palette || {}),
      },
      index,
    };
  });
}

/**
 * تطبيع النص العربي لتسهيل البحث (مثل أ/إ/آ -> ا و ة -> ه و ى -> ي)
 */
export function normalizeArabic(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/\s+/g, ' ');
}
