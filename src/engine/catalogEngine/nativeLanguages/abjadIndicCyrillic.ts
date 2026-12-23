import type { NativeLanguagePack, OfficialLocale16 } from '../types';

/**
 * Non-Latin Abjad / Indic / Cyrillic Native Language Packs:
 * - ar (Arabic, RTL): Authentic idafa constructs, definite article (الـ), native roots & gender-natural nouns.
 * - hi (Hindi, Devanagari): Authentic Sanskritic/Hindi samasa compounds & native descriptors.
 * - ru (Russian, Cyrillic): Authentic Slavic stems, endings, and gender-aware adjective/noun templates.
 */

const COMMON_FORBIDDEN = ['undefined', 'null', 'NaN', '{', '}', '  '];

function cleanScript(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/\s{2,}/g, ' ')
    .replace(/الال/g, 'ال')
    .replace(/ال\s+ال/g, 'ال')
    .replace(/^[\s\-·,.;:!?/\\]+|[\s\-·,.;:!?/\\]+$/g, '')
    .trim();
}

function joinWithSpace(a: string, b: string): string {
  const x = a.trim();
  const y = b.trim();
  if (!x) return y;
  if (!y) return x;
  return x === y ? x : `${x} ${y}`;
}

export const ARABIC_PACK: NativeLanguagePack = {
  locale: 'ar',
  nativeName: 'العربية',
  scriptFamily: 'Arabic',
  dir: 'rtl',
  syllableOnsets: ['را', 'سا', 'تا', 'نا', 'ما', 'لا', 'با', 'دا', 'حا', 'فا', 'قا', 'زا', 'شا', 'عا', 'وا', 'يا'],
  syllableNuclei: ['مي', 'ري', 'لي', 'دي', 'ني', 'سي', 'في', 'قي', 'مو', 'نو', 'رو', 'سو', 'ها', 'جا', 'با', 'كا'],
  syllableCodas: ['ر', 'ن', 'م', 'د', 'ل', 'س', 'ح', 'ق', 'ي', 'ة'],
  connectors: {
    of: 'ال',
    and: 'و',
    the: 'ال',
    from: 'من',
    orderOf: 'أخوية',
    houseOf: 'دار',
  },
  personFirst: ['طارق', 'ليلى', 'سالم', 'نورة', 'كريم', 'ياسمين', 'راشد', 'أمل', 'زياد', 'مريم', 'باسم', 'سلمى', 'عمر', 'هند', 'ماجد', 'رنا', 'سامي', 'دانة', 'فيصل', 'ريم', 'جلال', 'تالا', 'عدنان', 'لينا', 'مازن', 'ندى', 'وليد', 'سارة', 'هيثم', 'فرح'],
  personFamily: ['المنصور', 'الحسني', 'السالم', 'العامري', 'الراشد', 'الخالدي', 'التميمي', 'القرشي', 'البحري', 'الجابري', 'الشامي', 'النجار', 'الصالح', 'الفارسي', 'الزهراوي', 'الإدريسي', 'الكندي', 'المرابط', 'الحموي', 'العزيز', 'الهاشمي', 'القاسمي', 'المزروعي', 'السبيعي', 'الحربي', 'الشهري', 'النبهاني', 'المدني', 'الرافعي', 'البلقيسي'],
  toneMods: {
    balanced: ['أصيل', 'متوازن', 'صافي', 'مشرق', 'أمين', 'هادي', 'قويم', 'واضح'],
    epic: ['عظيم', 'مهيب', 'جليل', 'شامخ', 'أعظم', 'شديد', 'ظافر', 'خالد'],
    poetic: ['شاعري', 'رقيق', 'ساهر', 'أثيري', 'عذب', 'هامس', 'ناعم', 'ملهم'],
    minimal: ['صافي', 'بسيط', 'واضح', 'مجرد', 'نقي', 'خالص', 'هادئ', 'موجز'],
    ancient: ['قديم', 'عتيق', 'تليد', 'خالد', 'أزلي', 'موروث', 'غابر', 'أصيل'],
    modern: ['حديث', 'معاصر', 'مبتكر', 'جديد', 'متجدد', 'سريع', 'واعد', 'مضيء'],
    dark: ['داكن', 'غائم', 'صامت', 'كحيل', 'قاتم', 'مهيب', 'غامض', 'ساحق'],
    noble: ['نبيل', 'كريم', 'رفيع', 'ملكي', 'جليل', 'أصيل', 'سني', 'مهيب'],
  },
  archetypes: {
    character: {
      nouns: ['فارس', 'حارس', 'حكيم', 'رحّالة', 'سيد', 'قائد', 'راوي', 'سند', 'بطل', 'أمير'],
      epithets: ['ابن', 'ذو', 'صاحب', 'حامل', 'سليل', 'نصير'],
      prefixes: ['أبو', 'ابن', 'ذو', 'آل'],
      suffixes: ['الدين', 'النور', 'الحق', 'السعد', 'الفضل', 'العز', 'الخير', 'الهدى'],
    },
    creature: {
      nouns: ['كائن', 'سبع', 'صقر', 'ذئب', 'نمر', 'طيف', 'عنقاء', 'ليث', 'غزال', 'أفعى'],
      epithets: ['سيد', 'طيف', 'روح', 'حارس', 'ابن'],
      prefixes: ['ذي', 'سيد', 'روح', 'طيف'],
      suffixes: ['البر', 'البحر', 'الجبل', 'السماء', 'الليل', 'النور'],
    },
    dragon: {
      nouns: ['تنين', 'ثعبان', 'وحش', 'ملك التنانين', 'حارس الأفق', 'أصلّ', 'عنقاء التنين'],
      epithets: ['ربّ', 'جناح', 'ناب', 'زئير', 'عرش', 'ظل'],
      prefixes: ['تنين', 'ملك', 'سيد', 'حارس'],
      suffixes: ['الأفق', 'القمم', 'اللظى', 'الصقيع', 'الريح', 'السحاب', 'الأعماق'],
    },
    deity: {
      nouns: ['رمز', 'مبدأ', 'نور', 'روح', 'سيد', 'حارس', 'إله أسطوري', 'وليّ'],
      epithets: ['ربّ', 'نور', 'سرّ', 'صوت', 'عهد'],
      prefixes: ['نور', 'روح', 'رمز', 'عهد'],
      suffixes: ['الأزل', 'السماء', 'الميزان', 'الحكمة', 'القدر', 'الضياء'],
    },
    place: {
      nouns: ['وادي', 'مدينة', 'جبل', 'ساحل', 'جزيرة', 'ميناء', 'واحة', 'سهل', 'نهر', 'ربوة', 'قلعة', 'مضيق'],
      epithets: ['ديار', 'أرض', 'حدود', 'آفاق', 'مروج'],
      prefixes: ['دار', 'وادي', 'جبل', 'عين', 'رأس', 'بندر'],
      suffixes: ['الشمال', 'الجنوب', 'الشرق', 'الغرب', 'النور', 'السلام', 'الريح', 'المطر'],
    },
    building: {
      nouns: ['قلعة', 'قصر', 'دار', 'منارة', 'مرصد', 'بيت', 'برج', 'خان', 'رواق', 'مجمع', 'معبد', 'قبة'],
      epithets: ['بوابة', 'ساحة', 'قاعة', 'أروقة'],
      prefixes: ['دار', 'بيت', 'قصر', 'برج', 'قلعة', 'رواق'],
      suffixes: ['الحكمة', 'العلوم', 'الأفق', 'الضياء', 'الأمان', 'الخلود'],
    },
    org: {
      nouns: ['رابطة', 'أخوية', 'مجلس', 'اتحاد', 'جماعة', 'هيئة', 'نادي', 'فرقة', 'عشيرة', 'مؤسسة'],
      epithets: ['حماة', 'رواد', 'فرسان', 'أمناء'],
      prefixes: ['رابطة', 'مجلس', 'اتحاد', 'دار', 'فرقة'],
      suffixes: ['الغد', 'النور', 'العهد', 'العدل', 'الابتكار', 'التضامن'],
    },
    brand: {
      nouns: ['دار', 'بيت', 'متجر', 'علامة', 'ورشة', 'أتيليه', 'منصة', 'استوديو', 'شركة', 'مؤسسة'],
      epithets: ['إبداع', 'بصمة', 'صناعة', 'اختيار'],
      prefixes: ['دار', 'بيت', 'مؤسسة', 'علامة'],
      suffixes: ['الأصالة', 'الجودة', 'التميز', 'الذوق', 'النقاء', 'الفن'],
    },
    product: {
      nouns: ['إصدار', 'طراز', 'منتج', 'نسخة', 'تصميم', 'تشكيلة', 'ابتكار', 'أداة', 'قطعة', 'عمل'],
      epithets: ['صفوة', 'خلاصة', 'نخبة', 'بداية'],
      prefixes: ['طراز', 'إصدار', 'نخبة', 'مختار'],
      suffixes: ['النقاء', 'الدقة', 'المرونة', 'القوة', 'الصفاء', 'الأناقة'],
    },
    artifact: {
      nouns: ['سيف', 'درع', 'خاتم', 'مرآة', 'تاج', 'قوس', 'رمح', 'مخطوط', 'ختم', 'مصباح', 'أداة', 'قلادة'],
      epithets: ['كنز', 'أثر', 'تحفة', 'رمز'],
      prefixes: ['سيف', 'ختم', 'تاج', 'مرآة', 'مخطوط'],
      suffixes: ['العهد', 'السر', 'الأزل', 'النور', 'القضاء', 'الذاكرة'],
    },
    vehicle: {
      nouns: ['سفينة', 'مركبة', 'قطار', 'زورق', 'طائرة', 'عربة', 'مكوك', 'أسطول', 'بارجة', 'نقالة'],
      epithets: ['طيار', 'موجة', 'ريح', 'مدار'],
      prefixes: ['نجمة', 'ريح', 'سهم', 'موجة', 'طيف'],
      suffixes: ['الأفق', 'السحاب', 'المحيط', 'المسار', 'الريح', 'السرعة'],
    },
    tech: {
      nouns: ['نظام', 'محرك', 'شبكة', 'منصة', 'بروتوكول', 'وحدة', 'مختبر', 'واجهة', 'معالج', 'نواة'],
      epithets: ['بنية', 'مدار', 'محور', 'نبض'],
      prefixes: ['نواة', 'شبكة', 'منصة', 'نظام', 'محرك'],
      suffixes: ['البيانات', 'الذكاء', 'الأفق', 'الدقة', 'الأمان', 'المستقبل'],
    },
    food: {
      nouns: ['مطبخ', 'مقهى', 'مطعم', 'مخبز', 'دار ضيافة', 'مائدة', 'نزل', 'محمصة', 'مذاق', 'قاعة'],
      epithets: ['نكهة', 'عبق', 'كرم', 'ضيافة'],
      prefixes: ['مطبخ', 'مقهى', 'مطعم', 'مخبز', 'مائدة'],
      suffixes: ['النكهة', 'العطر', 'الضيافة', 'البركة', 'الموسم', 'الأصيل'],
    },
    art_title: {
      nouns: ['حكاية', 'رسالة', 'قصيدة', 'ملحمة', 'سيرة', 'ديوان', 'مذكرات', 'نغمة', 'رواية', 'لوحة'],
      epithets: ['أصداء', 'ذاكرة', 'همسات', 'ظلال'],
      prefixes: ['حكاية', 'أصداء', 'رسالة', 'قصيدة', 'ظلال'],
      suffixes: ['الزمان', 'المكان', 'الذاكرة', 'الفجر', 'المساء', 'الحلم'],
    },
    event: {
      nouns: ['مهرجان', 'موسم', 'ملتقى', 'احتفال', 'معرض', 'بطولة', 'لقاء', 'أمسية', 'سوق', 'ندوة'],
      epithets: ['ليالي', 'أيام', 'موعد', 'لقاء'],
      prefixes: ['مهرجان', 'ملتقى', 'موسم', 'ليالي', 'أيام'],
      suffixes: ['الربيع', 'الصيف', 'الخريف', 'الشتاء', 'النور', 'التراث'],
    },
    concept: {
      nouns: ['مبدأ', 'منهج', 'فلسفة', 'رؤية', 'مسار', 'نظام', 'علم', 'قانون', 'معنى', 'توازن'],
      epithets: ['روح', 'جوهر', 'أفق', 'مدار'],
      prefixes: ['مبدأ', 'رؤية', 'مسار', 'علم', 'فلسفة'],
      suffixes: ['الانسجام', 'التجدد', 'المعرفة', 'الإتقان', 'الوعي', 'الأثر'],
    },
  },
  templates: {
    character: {
      short: ['{first} {fam}', '{noun} {root}', '{first}'],
      medium: ['{first} {fam}', '{noun} {root} {tone}', '{epithet} {root}'],
      long: ['{first} {fam} {epithet} {root}', '{noun} {root} {and} {mod}', '{first}، {noun} {root}'],
    },
    creature: {
      short: ['{noun} {root}', '{noun} {mod}', '{root} {suf}'],
      medium: ['{noun} {root} {tone}', '{epithet} {root}', '{noun} {mod} {suf}'],
      long: ['{noun} {root} {and} {mod}', '{epithet} {root} {tone}', '{pre} {root} {suf}'],
    },
    dragon: {
      short: ['{noun} {root}', 'تنين {mod}', '{epithet} {root}'],
      medium: ['{noun} {root} {tone}', '{epithet} {root}', 'تنين {mod}'],
      long: ['{noun} {root} {and} {mod}', '{epithet} {root} {tone}', 'تنين {root} {tone}'],
    },
    deity: {
      short: ['{noun} {root}', '{pre} {root}', '{root} {suf}'],
      medium: ['{noun} {root} {tone}', '{epithet} {root}', '{pre} {mod} {suf}'],
      long: ['{noun} {root} {and} {mod}', '{epithet} {root} {tone}', '{noun} {mod} {suf}'],
    },
    place: {
      short: ['{noun} {root}', '{pre} {root}', '{root} {suf}'],
      medium: ['{noun} {root} {tone}', '{noun} {mod} {suf}', '{pre} {root}'],
      long: ['{noun} {root} {and} {mod}', '{epithet} {root} {tone}', '{noun} {root} {suf}'],
    },
    building: {
      short: ['{noun} {root}', '{pre} {root}', '{root} {suf}'],
      medium: ['{noun} {root} {tone}', '{pre} {root} {mod}', '{epithet} {root}'],
      long: ['{noun} {root} {and} {mod}', '{pre} {root} {suf}', '{epithet} {mod} {root}'],
    },
    org: {
      short: ['{noun} {root}', '{pre} {root}', '{noun} {mod}'],
      medium: ['{noun} {root} {tone}', '{pre} {root} {suf}', '{epithet} {root}'],
      long: ['{noun} {root} {and} {mod}', '{pre} {root} {mod} {suf}', '{epithet} {root} {tone}'],
    },
    brand: {
      short: ['{noun} {root}', '{root} {mod}', '{pre} {root}'],
      medium: ['{noun} {root} {tone}', '{pre} {root} {suf}', '{noun} {mod} {root}'],
      long: ['{noun} {root} {and} {mod}', '{epithet} {root} {suf}', '{pre} {mod} {root}'],
    },
    product: {
      short: ['{noun} {root}', '{root} {mod}', '{pre} {root}'],
      medium: ['{noun} {root} {tone}', '{pre} {root} {suf}', '{root} {mod}'],
      long: ['{noun} {root} {and} {mod}', '{epithet} {root} {suf}', '{pre} {mod} {root}'],
    },
    artifact: {
      short: ['{noun} {root}', '{pre} {root}', '{noun} {mod}'],
      medium: ['{noun} {root} {tone}', '{epithet} {root}', '{pre} {root} {suf}'],
      long: ['{noun} {root} {and} {mod}', '{epithet} {root} {tone}', '{noun} {mod} {suf}'],
    },
    vehicle: {
      short: ['{noun} {root}', '{pre} {root}', '{root} {suf}'],
      medium: ['{noun} {root} {tone}', '{pre} {root} {mod}', '{noun} {root} {suf}'],
      long: ['{noun} {root} {and} {mod}', '{epithet} {root} {tone}', '{pre} {mod} {root}'],
    },
    tech: {
      short: ['{noun} {root}', '{pre} {root}', '{root} {mod}'],
      medium: ['{noun} {root} {tone}', '{pre} {root} {suf}', '{noun} {mod} {root}'],
      long: ['{noun} {root} {and} {mod}', '{pre} {root} {mod} {suf}', '{noun} {root} {suf}'],
    },
    food: {
      short: ['{noun} {root}', '{pre} {root}', '{noun} {mod}'],
      medium: ['{noun} {root} {tone}', '{epithet} {root}', '{pre} {root} {suf}'],
      long: ['{noun} {root} {and} {mod}', '{epithet} {root} {tone}', '{pre} {mod} {root}'],
    },
    art_title: {
      short: ['{noun} {root}', '{epithet} {root}', '{root} {mod}'],
      medium: ['{noun} {root} {tone}', '{epithet} {root} {mod}', '{root} {and} {mod}'],
      long: ['{noun} {root} {and} {mod}', '{epithet} {root} {tone}', '{pre} {root} {and} {mod}'],
    },
    event: {
      short: ['{noun} {root}', '{pre} {root}', '{noun} {mod}'],
      medium: ['{noun} {root} {tone}', '{epithet} {root}', '{pre} {root} {suf}'],
      long: ['{noun} {root} {and} {mod}', '{epithet} {root} {tone}', '{pre} {mod} {root}'],
    },
    concept: {
      short: ['{noun} {root}', '{pre} {root}', '{root} {mod}'],
      medium: ['{noun} {root} {tone}', '{epithet} {root}', '{pre} {root} {suf}'],
      long: ['{noun} {root} {and} {mod}', '{epithet} {root} {tone}', '{noun} {mod} {suf}'],
    },
  },
  scriptValidationRegex: /[\u0600-\u06ff]/,
  lengthBounds: {
    short: [3, 20],
    medium: [5, 30],
    long: [7, 42],
  },
  forbiddenSubstrings: [...COMMON_FORBIDDEN, 'الال', 'ال ال'],
  postProcess: cleanScript,
  joinRoots: joinWithSpace,
  conventionNote: 'تراكيب إضافة عربية طبيعية وأدوات تعريف ومصادر أصلية (صياغة إبداعية مستلهمة)',
};

export const HINDI_PACK: NativeLanguagePack = {
  locale: 'hi',
  nativeName: 'हिन्दी',
  scriptFamily: 'Devanagari',
  dir: 'ltr',
  syllableOnsets: ['अ', 'इ', 'उ', 'क', 'ग', 'च', 'ज', 'त', 'द', 'ध', 'न', 'प', 'ब', 'भ', 'म', 'र', 'ल', 'व', 'श', 'स', 'ह'],
  syllableNuclei: ['र', 'न', 'म', 'ल', 'व', 'क', 'त', 'द', 'श', 'ध', 'ज', 'प', 'य', 'भ'],
  syllableCodas: ['', 'न', 'र', 'म', 'ल', 'क', 'त', 'श', 'य'],
  connectors: {
    of: 'का',
    and: 'और',
    the: '',
    from: 'से',
    orderOf: 'संघ',
    houseOf: 'भवन',
  },
  personFirst: ['आरव', 'अनन्या', 'विवान', 'दीया', 'कबीर', 'काव्या', 'अर्जुन', 'मीरा', 'रुद्र', 'तारा', 'ईशान', 'साक्षी', 'विक्रम', 'नंदिनी', 'रोहन', 'अदिति', 'देव', 'आर्या', 'निखिल', 'प्रिया', 'सिद्धार्थ', 'ईशा', 'आदित्य', 'गौरी', 'माधव', 'श्रेया', 'ध्रुव', 'अवनी', 'राघव', 'वैशाली'],
  personFamily: ['शर्मा', 'वर्मा', 'मेहता', 'कपूर', 'जोशी', 'देशमुख', 'पटेल', 'कुलकर्णी', 'बोस', 'मुखर्जी', 'राठौर', 'सिंह', 'त्रिवेदी', 'आचार्य', 'नायर', 'मेनन', 'भट्ट', 'पंडित', 'राव', 'ठाकुर', 'अग्रवाल', 'बंसल', 'खन्ना', 'मलिक', 'शास्त्री', 'पांडे', 'तिवारी', 'मिश्र', 'सक्सेना', 'चक्रवर्ती'],
  toneMods: {
    balanced: ['नव', 'सु', 'सम', 'शुभ', 'सत्', 'प्र', 'स्व', 'सहज'],
    epic: ['महा', 'परम', 'उग्र', 'वीर', 'दिव्य', 'तेज', 'प्रबल', 'अतुल'],
    poetic: ['मृदु', 'मधुर', 'चारु', 'ललित', 'शान्त', 'नीरव', 'कोमल', 'रम्य'],
    minimal: ['सरल', 'शुद्ध', 'एक', 'निर्मल', 'स्वच्छ', 'शांत', 'मौन', 'लघु'],
    ancient: ['पुरा', 'प्राचीन', 'सनातन', 'आदि', 'चिर', 'मूल', 'गंभीर', 'शाश्वत'],
    modern: ['नव', 'आधुनिक', 'अग्र', 'तेज', 'स्फूर्त', 'सक्रिय', 'उन्नत', 'युग'],
    dark: ['तम', 'कृष्ण', 'नीर', 'गहन', 'घोर', 'छाया', 'श्याम', 'निशा'],
    noble: ['राज', 'श्री', 'आर्य', 'भव्य', 'उत्तम', 'श्रेष्ठ', 'वरिष्ठ', 'स्वर्ण'],
  },
  archetypes: {
    character: {
      nouns: ['वीर', 'रक्षक', 'ऋषि', 'यात्री', 'स्वामी', 'नायक', 'साधक', 'दूत', 'मित्र', 'सेनानी'],
      epithets: ['रक्षक', 'वंशज', 'प्रहरी', 'साधक', 'पुत्र', 'स्वामी'],
      prefixes: ['श्री', 'महा', 'वीर', 'राज', 'नव', 'सत्'],
      suffixes: ['देव', 'राज', 'नाथ', 'मित्र', 'धर', 'वर्मा', 'सेन', 'रत्न', 'कांत', 'पाल'],
    },
    creature: {
      nouns: ['जीव', 'सिंह', 'गरुड़', 'वृक', 'शार्दूल', 'नाग', 'हंस', 'मयूर', 'गज', 'वनराज'],
      epithets: ['स्वामी', 'अवतार', 'प्रहरी', 'वाहन', 'वंशज'],
      prefixes: ['वन', 'महा', 'दिव्य', 'तेज', 'नील', 'श्वेत'],
      suffixes: ['राज', 'नाग', 'सिंह', 'पक्षी', 'जीव', 'रूप', 'गण', 'वाहन', 'दंत', 'नेत्र'],
    },
    dragon: {
      nouns: ['नागराज', 'महानाग', 'अग्निनाग', 'व्योमनाग', 'जलनाग', 'सपनाग', 'ड्रैगन'],
      epithets: ['सम्राट', 'शिखा', 'पंख', 'गर्जना', 'अधिपति'],
      prefixes: ['महा', 'अग्नि', 'हिम', 'वज्र', 'नील', 'स्वर्ण', 'रक्त', 'तिमिर'],
      suffixes: ['नाग', 'राज', 'केतु', 'शिखा', 'वज्र', 'पंख', 'असुर', 'देव', 'ध्वज', 'मुकुट'],
    },
    deity: {
      nouns: ['देव', 'देवी', 'ईश', 'प्रभु', 'नाथ', 'स्वामी', 'आराध्य', 'शक्ति'],
      epithets: ['अधिपति', 'प्रदाता', 'संरक्षक', 'ज्योति'],
      prefixes: ['परम', 'महा', 'दिव्य', 'आदि', 'श्री', 'सर्व'],
      suffixes: ['देव', 'नाथ', 'ईश', 'पति', 'स्वामी', 'ज्योति', 'शक्ति', 'प्रभु', 'मूर्ति', 'धाम'],
    },
    place: {
      nouns: ['पुर', 'नगर', 'गढ़', 'घाटी', 'शिखर', 'द्वीप', 'सागर', 'वन', 'तट', 'धाम', 'क्षेत्र', 'ग्राम'],
      epithets: ['भूमि', 'अंचल', 'प्रांत', 'उपत्यका'],
      prefixes: ['नव', 'पुरा', 'उत्तर', 'दक्षिण', 'पूर्व', 'पश्चिम', 'हरित', 'स्वर्ण'],
      suffixes: ['पुर', 'नगर', 'गढ़', 'ग्राम', 'वन', 'गिरि', 'तट', 'धाम', 'लोक', 'खंड', 'तीर्थ', 'द्वीप'],
    },
    building: {
      nouns: ['दुर्ग', 'महल', 'भवन', 'मंदिर', 'आश्रम', 'सभा', 'शाला', 'केंद्र', 'स्तंभ', 'कुटीर', 'द्वार', 'प्रासाद'],
      epithets: ['प्रांगण', 'मंडप', 'शिखर', 'सदन'],
      prefixes: ['राज', 'महा', 'नव', 'श्री', 'दिव्य', 'शांत'],
      suffixes: ['भवन', 'शाला', 'धाम', 'गृह', 'सदन', 'दुर्ग', 'महल', 'कुंज', 'पीठ', 'आलय'],
    },
    org: {
      nouns: ['संघ', 'समिति', 'सभा', 'मंडल', 'दल', 'परिषद', 'संगठन', 'पीठ', 'संस्था', 'कुल'],
      epithets: ['संगठन', 'अभियान', 'समूह', 'एकता'],
      prefixes: ['अखिल', 'नव', 'लोक', 'जन', 'महा', 'विश्व'],
      suffixes: ['संघ', 'सभा', 'दल', 'मंडल', 'पीठ', 'कुल', 'परिषद', 'मंच', 'संस्था', 'समुदाय'],
    },
    brand: {
      nouns: ['शाला', 'भंडार', 'सदन', 'केंद्र', 'उद्योग', 'कुंज', 'गृह', 'कला', 'प्रतिष्ठान', 'मंच'],
      epithets: ['संग्रह', 'शैली', 'पहचान', 'रचना'],
      prefixes: ['नव', 'सु', 'श्री', 'शुभ', 'आर्य', 'रस'],
      suffixes: ['शाला', 'सदन', 'गृह', 'कुंज', 'मंच', 'केंद्र', 'संग्रह', 'रचना', 'कला', 'उद्योग'],
    },
    product: {
      nouns: ['संस्करण', 'रूप', 'कृति', 'उत्पाद', 'श्रेणी', 'रचना', 'मानक', 'यंत्र', 'सामग्री', 'चयन'],
      epithets: ['विशेष', 'श्रेष्ठ', 'संकलन', 'नवीन'],
      prefixes: ['नव', 'सु', 'प्र', 'उत्तम', 'श्रेष्ठ', 'प्रथम'],
      suffixes: ['रूप', 'कृति', 'श्रेणी', 'मानक', 'संस्करण', 'चयन', 'सूत्र', 'प्रणाली', 'अंक', 'धारा'],
    },
    artifact: {
      nouns: ['खड्ग', 'कवच', 'अस्त्र', 'दर्पण', 'मुकुट', 'धनुष', 'भाला', 'मुद्रा', 'ग्रंथ', 'मणि', 'चक्र', 'रत्न'],
      epithets: ['निधि', 'धरोहर', 'प्रतीक', 'तेज'],
      prefixes: ['दिव्य', 'महा', 'राज', 'पुरा', 'सिद्ध', 'तेज'],
      suffixes: ['अस्त्र', 'खड्ग', 'रत्न', 'मणि', 'चक्र', 'कवच', 'मुकुट', 'दर्पण', 'मुद्रा', 'ग्रंथ'],
    },
    vehicle: {
      nouns: ['यान', 'रथ', 'नौका', 'पोत', 'वाहन', 'विमान', 'रेल', 'बेड़ा', 'चक्र', 'पथिक'],
      epithets: ['प्रवाह', 'गति', 'पंख', 'यात्रा'],
      prefixes: ['तेज', 'नव', 'पवन', 'अग्नि', 'व्योम', 'नील'],
      suffixes: ['यान', 'रथ', 'पोत', 'नौका', 'वाहन', 'विमान', 'एक्सप्रेस', 'गति', 'पंख', 'मार्ग'],
    },
    tech: {
      nouns: ['प्रणाली', 'यंत्र', 'जाल', 'सूत्र', 'केंद्र', 'इंजन', 'कोश', 'तंत्र', 'प्रयोगशाला', 'सेतु'],
      epithets: ['संरचना', 'धारा', 'मानक', 'प्रवाह'],
      prefixes: ['नव', 'तेज', 'सूक्ष्म', 'महा', 'डिजिटल', 'प्रकाश'],
      suffixes: ['तंत्र', 'प्रणाली', 'यंत्र', 'जाल', 'सूत्र', 'कोश', 'सेतु', 'केंद्र', 'मंच', 'धारा'],
    },
    food: {
      nouns: ['रसोई', 'भोज', 'गृह', 'कुटीर', 'वाटिका', 'मंच', 'सदन', 'स्वाद', 'सुगंध', 'व्यंजन', 'भंडार', 'शाला'],
      epithets: ['स्वाद', 'महक', 'परंपरा', 'आनंद'],
      prefixes: ['रस', 'स्वाद', 'मधुर', 'शुद्ध', 'ताजा', 'नव'],
      suffixes: ['रसोई', 'भोज', 'सदन', 'वाटिका', 'गृह', 'कुंज', 'शाला', 'दरबार', 'स्वाद', 'धाम'],
    },
    art_title: {
      nouns: ['गाथा', 'कथा', 'गीत', 'काव्य', 'अध्याय', 'रागिनी', 'चरित', 'संग्रह', 'संदेश', 'धारा'],
      epithets: ['स्मृति', 'प्रतिध्वनि', 'ध्वनि', 'कथा'],
      prefixes: ['नव', 'चिर', 'प्रथम', 'मौन', 'मधुर', 'गहन'],
      suffixes: ['गाथा', 'कथा', 'गीत', 'काव्य', 'अध्याय', 'चरित', 'संग्रह', 'धारा', 'स्वर', 'लेखा'],
    },
    event: {
      nouns: ['उत्सव', 'महोत्सव', 'मेला', 'समारोह', 'सम्मेलन', 'पर्व', 'प्रतियोगिता', 'संध्या', 'सभा', 'संगम'],
      epithets: ['संगम', 'संध्या', 'उत्सव', 'पर्व'],
      prefixes: ['महा', 'वसंत', 'शरद', 'नव', 'लोक', 'विश्व'],
      suffixes: ['उत्सव', 'महोत्सव', 'पर्व', 'मेला', 'समारोह', 'संगम', 'सभा', 'कप', 'पुरस्कार', 'यात्रा'],
    },
    concept: {
      nouns: ['मार्ग', 'सिद्धांत', 'दर्शन', 'विधान', 'सूत्र', 'प्रणाली', 'तत्त्व', 'संतुलन', 'ज्ञान', 'विज्ञान'],
      epithets: ['सत्व', 'प्रवाह', 'दृष्टि', 'आधार'],
      prefixes: ['मूल', 'नव', 'सम', 'परम', 'सत्', 'विश्व'],
      suffixes: ['मार्ग', 'सिद्धांत', 'दर्शन', 'सूत्र', 'प्रणाली', 'तत्त्व', 'दृष्टि', 'विज्ञान', 'ज्ञान', 'चक्र'],
    },
  },
  templates: {
    character: {
      short: ['{first} {fam}', '{root}{suf}', '{mod} {noun}'],
      medium: ['{first} {fam}', '{mod} {root} {noun}', '{root} {epithet}'],
      long: ['{first} {fam} ({root} {noun})', '{tone} {mod} {root} {epithet}', '{pre} {root} {noun}'],
    },
    creature: {
      short: ['{root}{noun}', '{mod} {root}', '{tone}{suf}'],
      medium: ['{mod} {root} {noun}', '{tone} {root} {noun}', '{root} {epithet}'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {and} {mod} {noun}', '{root} {mod} {epithet}'],
    },
    dragon: {
      short: ['{root}नाग', '{tone}{root}', '{mod}{suf}'],
      medium: ['{mod} {root}नाग', '{tone} {root} {noun}', '{pre}{root}राज'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {and} {mod} नाग', '{root} {mod} {epithet}'],
    },
    deity: {
      short: ['{root}देव', '{tone}{noun}', '{mod}{suf}'],
      medium: ['{mod} {root}देव', '{tone} {root} {noun}', '{pre}{root}नाथ'],
      long: ['{tone} {mod} {root}देव', '{pre} {root} {mod} {noun}', '{root} {mod} {epithet}'],
    },
    place: {
      short: ['{root}{noun}', '{mod}{suf}', '{pre}{root}'],
      medium: ['{mod} {root} {noun}', '{tone} {root}{suf}', '{root} {noun}'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {and} {mod} {noun}', '{root} {mod} {epithet}'],
    },
    building: {
      short: ['{root}{noun}', '{mod}{suf}', '{tone}{noun}'],
      medium: ['{mod} {root} {noun}', '{pre} {root}{suf}', '{root} {noun}'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {mod} {noun}', '{root} {mod} {epithet}'],
    },
    org: {
      short: ['{root} {noun}', '{tone}{suf}', '{mod}{root}'],
      medium: ['{mod} {root} {noun}', '{pre} {root} {noun}', '{tone} {root} संघ'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {and} {mod} {noun}', '{root} {mod} {epithet}'],
    },
    brand: {
      short: ['{root}{suf}', '{tone}{root}', '{mod} {noun}'],
      medium: ['{mod} {root} {noun}', '{tone} {root}{suf}', '{root} {epithet}'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {mod} {suf}', '{root} {and} {mod} {noun}'],
    },
    product: {
      short: ['{root}{suf}', '{tone}{root}', '{mod} {noun}'],
      medium: ['{mod} {root} {noun}', '{tone} {root}{suf}', '{root} {mod}'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {mod} {suf}', '{root} {and} {mod} {noun}'],
    },
    artifact: {
      short: ['{root}{noun}', '{tone}{root}', '{mod}{suf}'],
      medium: ['{mod} {root} {noun}', '{pre} {root}{suf}', '{root} {epithet}'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {tone} {root} {noun}', '{root} {mod} {epithet}'],
    },
    vehicle: {
      short: ['{root}यान', '{tone}{noun}', '{mod}{suf}'],
      medium: ['{mod} {root}यान', '{tone} {root} {noun}', '{pre}{root}रथ'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {mod} यान', '{root} {mod} {epithet}'],
    },
    tech: {
      short: ['{root}{suf}', '{mod}{root}', '{tone}{root}'],
      medium: ['{mod} {root} {noun}', '{pre} {root} {noun}', '{root} {suf}'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {mod} {noun}', '{root} {and} {mod} {noun}'],
    },
    food: {
      short: ['{root}{noun}', '{mod}{suf}', '{tone}{root}'],
      medium: ['{mod} {root} {noun}', '{tone} {root} रसोई', '{root} {epithet}'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {mod} {noun}', '{root} {and} {mod} {noun}'],
    },
    art_title: {
      short: ['{root} {noun}', '{mod}{root}', '{tone}{suf}'],
      medium: ['{root} {and} {mod} {noun}', '{tone} {root} {noun}', '{mod} {root}{suf}'],
      long: ['{tone} {root} {and} {mod} {noun}', '{mod} {root} {epithet}', '{pre} {root} {noun}'],
    },
    event: {
      short: ['{root} उत्सव', '{mod}{noun}', '{tone}{root}'],
      medium: ['{mod} {root} {noun}', '{tone} {root} पर्व', '{pre} {root} उत्सव'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {and} {mod} उत्सव', '{root} {mod} {epithet}'],
    },
    concept: {
      short: ['{root}{noun}', '{mod}{root}', '{tone}{suf}'],
      medium: ['{mod} {root} {noun}', '{tone} {root} {noun}', '{pre} {root} {suf}'],
      long: ['{tone} {mod} {root} {noun}', '{root} {and} {mod} {noun}', '{pre} {root} {mod} {suf}'],
    },
  },
  scriptValidationRegex: /[\u0900-\u097f]/,
  lengthBounds: {
    short: [3, 18],
    medium: [4, 28],
    long: [6, 40],
  },
  forbiddenSubstrings: COMMON_FORBIDDEN,
  postProcess: cleanScript,
  joinRoots: (a, b) => {
    const x = a.trim();
    const y = b.trim();
    if (!x) return y;
    if (!y) return x;
    return x === y ? x : `${x}${y}`;
  },
  conventionNote: 'देवनागरी लिपि में संस्कृत-हिन्दी समास एवं स्वाभाविक नाम-रचना (रचनात्मक एवं प्रेरणा-आधारित)',
};

export const RUSSIAN_PACK: NativeLanguagePack = {
  locale: 'ru',
  nativeName: 'Русский',
  scriptFamily: 'Cyrillic',
  dir: 'ltr',
  syllableOnsets: ['Вар', 'Свет', 'Зар', 'Мир', 'Гор', 'Дар', 'Яр', 'Тор', 'Бел', 'Вла', 'Гро', 'Доб', 'Крас', 'Люд', 'Мор', 'Нор', 'Огн', 'Рад', 'Слав', 'Хра'],
  syllableNuclei: ['о', 'а', 'е', 'и', 'у', 'я'],
  syllableCodas: ['мир', 'слав', 'гор', 'град', 'бор', 'дар', 'яр', 'ник', 'ов', 'ин', 'ец', ''],
  connectors: {
    of: 'из',
    and: 'и',
    the: '',
    from: 'от',
    orderOf: 'Орден',
    houseOf: 'Дом',
  },
  personFirst: ['Александр', 'Милена', 'Дарья', 'Артемий', 'Владимир', 'Алина', 'Кирилл', 'Елена', 'Ярослав', 'София', 'Богдан', 'Вера', 'Матвей', 'Надежда', 'Тимофей', 'Полина', 'Святослав', 'Ксения', 'Григорий', 'Лада', 'Даниил', 'Василиса', 'Роман', 'Ольга', 'Всеволод', 'Мирослава', 'Егор', 'Анна', 'Лев', 'Ирина'],
  personFamily: ['Волков', 'Соколов', 'Морозов', 'Орлов', 'Зайцев', 'Белов', 'Новиков', 'Федоров', 'Лебедев', 'Ковалёв', 'Зорин', 'Светлов', 'Громов', 'Мельников', 'Северный', 'Воронов', 'Дубровин', 'Речной', 'Полянский', 'Соловьёв', 'Каменский', 'Берёзов', 'Кузнецов', 'Радужный', 'Зверев', 'Тихомиров', 'Гордеев', 'Крылов', 'Туманов', 'Ясный'],
  toneMods: {
    balanced: ['Ясный', 'Верный', 'Светлый', 'Чистый', 'Добрый', 'Живой', 'Ровный', 'Тихий'],
    epic: ['Великий', 'Могучий', 'Грозный', 'Вечный', 'Славный', 'Несокрушимый', 'Державный', 'Буйный'],
    poetic: ['Нежный', 'Лунный', 'Хрупкий', 'Туманный', 'Тихий', 'Звонкий', 'Прозрачный', 'Ранний'],
    minimal: ['Простой', 'Чистый', 'Точный', 'Ясный', 'Лёгкий', 'Ровный', 'Малый', 'Белый'],
    ancient: ['Древний', 'Старый', 'Былой', 'Исконный', 'Забытый', 'Вечный', 'Глубокий', 'Седой'],
    modern: ['Новый', 'Смелый', 'Быстрый', 'Живой', 'Открытый', 'Гибкий', 'Свежий', 'Яркий'],
    dark: ['Тёмный', 'Мрачный', 'Ночной', 'Глухой', 'Сумрачный', 'Холодный', 'Чёрный', 'Теневой'],
    noble: ['Благородный', 'Царский', 'Золотой', 'Высокий', 'Знатный', 'Величественный', 'Светлый', 'Серебряный'],
  },
  archetypes: {
    character: {
      nouns: ['Страж', 'Рыцарь', 'Мудрец', 'Странник', 'Хранитель', 'Воин', 'Мастер', 'Вестник', 'Наставник', 'Искатель'],
      epithets: ['Хранитель', 'Странник', 'Вестник', 'Наследник', 'Страж', 'Витязь'],
      prefixes: ['Великий', 'Старый', 'Северный', 'Вольный', 'Тайный', 'Добрый'],
      suffixes: ['мир', 'слав', 'дар', 'гор', 'бор', 'яр', 'ник', 'ец', 'арь', 'ин'],
    },
    creature: {
      nouns: ['Зверь', 'Волк', 'Сокол', 'Медведь', 'Рысь', 'Лисица', 'Дух', 'Грифон', 'Ворон', 'Олень'],
      epithets: ['Дух', 'Страж', 'Голос', 'Тень', 'Клык', 'Крыло'],
      prefixes: ['Дикий', 'Лесной', 'Горный', 'Северный', 'Древний', 'Лунный'],
      suffixes: ['хвост', 'крыл', 'зуб', 'рог', 'глаз', 'дух', 'зверь', 'лик', 'ход', 'бой'],
    },
    dragon: {
      nouns: ['Дракон', 'Змей', 'Виверна', 'Крылатый Змей', 'Владыка Неба', 'Древний Дракон'],
      epithets: ['Владыка', 'Крыло', 'Чешуя', 'Рык', 'Дыхание', 'Престол'],
      prefixes: ['Алый', 'Ледяной', 'Грозовой', 'Чёрный', 'Золотой', 'Северный', 'Древний'],
      suffixes: ['змей', 'крыл', 'огнь', 'чешуй', 'жар', 'вихрь', 'град', 'глас', 'пасть', 'хват'],
    },
    deity: {
      nouns: ['Дух', 'Хранитель', 'Владыка', 'Покровитель', 'Вестник', 'Свет', 'Лик', 'Престол'],
      epithets: ['Хранитель', 'Светоч', 'Покровитель', 'Слово', 'Завет'],
      prefixes: ['Светлый', 'Вечный', 'Высший', 'Древний', 'Небесный'],
      suffixes: ['свет', 'мир', 'дар', 'слав', 'век', 'глас', 'дух', 'лик', 'зорь', 'луч'],
    },
    place: {
      nouns: ['Град', 'Долина', 'Утёс', 'Остров', 'Залив', 'Край', 'Берег', 'Бор', 'Гора', 'Застава', 'Пристань', 'Село'],
      epithets: ['Просторы', 'Рубежи', 'Долины', 'Урочище'],
      prefixes: ['Бело', 'Ново', 'Старо', 'Верх', 'Север', 'Красно', 'Ясно'],
      suffixes: ['град', 'горск', 'бор', 'полье', 'речье', 'лесье', 'озёрск', 'морск', 'доль', 'яры', 'стан', 'горье'],
    },
    building: {
      nouns: ['Крепость', 'Дворец', 'Башня', 'Обитель', 'Терем', 'Зал', 'Дом', 'Чертог', 'Галерея', 'Бастион', 'Маяк', 'Палата'],
      epithets: ['Врата', 'Чертоги', 'Свод', 'Застава'],
      prefixes: ['Белый', 'Каменный', 'Северный', 'Старый', 'Новый', 'Светлый'],
      suffixes: ['дом', 'зал', 'двор', 'башня', 'свод', 'град', 'чертог', 'терем', 'маяк', 'стан'],
    },
    org: {
      nouns: ['Орден', 'Союз', 'Гильдия', 'Братство', 'Совет', 'Дружина', 'Клуб', 'Круг', 'Лига', 'Корпус'],
      epithets: ['Братство', 'Союз', 'Дружина', 'Стража'],
      prefixes: ['Северный', 'Вольный', 'Тайный', 'Новый', 'Единый', 'Древний'],
      suffixes: ['союз', 'круг', 'ряд', 'строй', 'стан', 'полк', 'мир', 'ход', 'сбор', 'знамя'],
    },
    brand: {
      nouns: ['Мастерская', 'Дом', 'Ателье', 'Студия', 'Лавка', 'Фабрика', 'Бюро', 'Коллекция', 'Линия', 'Марка'],
      epithets: ['Выбор', 'Почерк', 'Стиль', 'Дело'],
      prefixes: ['Новый', 'Родной', 'Светлый', 'Чистый', 'Добрый', 'Живой'],
      suffixes: ['дом', 'дар', 'стиль', 'мир', 'град', 'знак', 'круг', 'дело', 'мастер', 'вкус'],
    },
    product: {
      nouns: ['Серия', 'Модель', 'Выпуск', 'Издание', 'Версия', 'Прибор', 'Изделие', 'Линейка', 'Форма', 'Сбор'],
      epithets: ['Серия', 'Образец', 'Набор', 'Вариант'],
      prefixes: ['Новый', 'Точный', 'Лёгкий', 'Прочный', 'Ясный'],
      suffixes: ['про', 'лайт', 'макс', 'плюс', 'тип', 'ряд', 'код', 'шаг', 'ход', 'звук'],
    },
    artifact: {
      nouns: ['Клинок', 'Щит', 'Перстень', 'Зеркало', 'Венец', 'Лук', 'Копьё', 'Свиток', 'Печать', 'Амулет', 'Ларец', 'Жезл'],
      epithets: ['Реликвия', 'Наследие', 'Символ', 'Знак'],
      prefixes: ['Древний', 'Кованый', 'Лунный', 'Светлый', 'Тайный'],
      suffixes: ['клинок', 'щит', 'знак', 'луч', 'камень', 'венец', 'звук', 'свод', 'дар', 'ключ'],
    },
    vehicle: {
      nouns: ['Корабль', 'Лайнер', 'Поезд', 'Катер', 'Борт', 'Аппарат', 'Фрегат', 'Экспресс', 'Модуль', 'Судно'],
      epithets: ['Крыло', 'Курс', 'Волна', 'Поток'],
      prefixes: ['Северный', 'Стремительный', 'Стальной', 'Новый', 'Дальний'],
      suffixes: ['ход', 'лёт', 'плав', 'воз', 'град', 'курс', 'луч', 'поток', 'ветер', 'путь'],
    },
    tech: {
      nouns: ['Система', 'Двигатель', 'Сеть', 'Платформа', 'Протокол', 'Ядро', 'Модуль', 'Контур', 'Узел', 'Инструмент'],
      epithets: ['Контур', 'Основа', 'Ядро', 'Канал'],
      prefixes: ['Умный', 'Быстрый', 'Открытый', 'Точный', 'Новый'],
      suffixes: ['тех', 'нет', 'код', 'линк', 'узел', 'ядро', 'блок', 'поток', 'счет', 'лаб'],
    },
    food: {
      nouns: ['Кухня', 'Кофейня', 'Пекарня', 'Трактир', 'Бистро', 'Лавка', 'Погребок', 'Чайная', 'Стол', 'Дом Вкуса'],
      epithets: ['Аромат', 'Вкус', 'Очаг', 'Щедрость'],
      prefixes: ['Тёплый', 'Свежий', 'Домашний', 'Пряный', 'Добрый'],
      suffixes: ['хлеб', 'чай', 'сад', 'вкус', 'печь', 'дом', 'двор', 'стол', 'жар', 'мёд'],
    },
    art_title: {
      nouns: ['Хроника', 'Сказание', 'Песнь', 'Повесть', 'Дневник', 'Сборник', 'Эхо', 'Глава', 'Записки', 'Баллада'],
      epithets: ['Эхо', 'Память', 'Шёпот', 'Тени'],
      prefixes: ['Тихий', 'Дальний', 'Первый', 'Последний', 'Светлый'],
      suffixes: ['сказ', 'песнь', 'весть', 'глас', 'след', 'круг', 'дом', 'луч', 'сон', 'миг'],
    },
    event: {
      nouns: ['Фестиваль', 'Праздник', 'Форум', 'Ярмарка', 'Турнир', 'Встреча', 'Салон', 'Вечер', 'Смотр', 'Сбор'],
      epithets: ['Дни', 'Ночи', 'Сезон', 'Встречи'],
      prefixes: ['Большой', 'Весенний', 'Летний', 'Осенний', 'Зимний'],
      suffixes: ['фест', 'сбор', 'круг', 'мир', 'день', 'вечер', 'смотр', 'кубок', 'ход', 'звон'],
    },
    concept: {
      nouns: ['Принцип', 'Путь', 'Метод', 'Подход', 'Порядок', 'Цикл', 'Школа', 'Закон', 'Смысл', 'Баланс'],
      epithets: ['Дух', 'Суть', 'Вектор', 'Основа'],
      prefixes: ['Новый', 'Живой', 'Ясный', 'Глубокий', 'Чистый'],
      suffixes: ['путь', 'лад', 'ход', 'свод', 'строй', 'круг', 'мир', 'ритм', 'тон', 'знак'],
    },
  },
  templates: {
    character: {
      short: ['{first} {fam}', '{root}{suf}', '{noun} {root}'],
      medium: ['{first} {fam}', '{mod} {root} {noun}', '{root} · {epithet}'],
      long: ['{first} {fam}, {noun} {root}', '{tone} {mod} {root} {epithet}', '{pre} {root} {noun}'],
    },
    creature: {
      short: ['{root} {noun}', '{mod} {root}', '{root}{suf}'],
      medium: ['{mod} {root} {noun}', '{tone} {root} {noun}', '{epithet} · {root}'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {and} {mod} {noun}', '{noun} · {root} {mod}'],
    },
    dragon: {
      short: ['{root} {noun}', 'Змей {root}', '{root}{suf}'],
      medium: ['{mod} {root} {noun}', '{tone} {root} · {noun}', '{pre} {root} {suf}'],
      long: ['{tone} {mod} {root} {noun}', '{epithet} · {root} {mod}', '{pre} {root} {and} {mod}'],
    },
    deity: {
      short: ['{root} {noun}', '{pre} {root}', '{root}{suf}'],
      medium: ['{mod} {root} {noun}', '{tone} {root} {noun}', '{epithet} · {root}'],
      long: ['{tone} {mod} {root} {noun}', '{epithet} · {root} {and} {mod}', '{pre} {root} {suf}'],
    },
    place: {
      short: ['{root}{suf}', '{mod} {noun}', '{root} {noun}'],
      medium: ['{mod} {root} {noun}', '{tone} {root}{suf}', '{pre} {root} {noun}'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {and} {mod}', '{noun} · {root} {mod}'],
    },
    building: {
      short: ['{noun} {root}', '{root}{suf}', '{mod} {noun}'],
      medium: ['{mod} {root} {noun}', '{pre} {root} {noun}', '{noun} · {root}'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {and} {mod}', '{epithet} · {root} {mod}'],
    },
    org: {
      short: ['{noun} {root}', '{pre} {root}', '{root}{suf}'],
      medium: ['{noun} · {mod} {root}', '{tone} {root} {noun}', '{pre} {root} {suf}'],
      long: ['{tone} {noun} {root} {and} {mod}', '{pre} {root} {mod} {noun}', '{epithet} · {root} {mod}'],
    },
    brand: {
      short: ['{root}{suf}', '{mod} {root}', '{noun} {root}'],
      medium: ['{noun} · {root} {mod}', '{tone} {root}{suf}', '{pre} {root}'],
      long: ['{tone} {noun} {root} {and} {mod}', '{pre} {root} {mod} {suf}', '{root} · {mod} {noun}'],
    },
    product: {
      short: ['{root}{suf}', '{mod} {root}', '{noun} {root}'],
      medium: ['{noun} · {root} {mod}', '{tone} {root}{suf}', '{pre} {root}'],
      long: ['{tone} {noun} {root} {and} {mod}', '{pre} {root} {mod} {suf}', '{root} · {mod} {noun}'],
    },
    artifact: {
      short: ['{noun} {root}', '{root}{suf}', '{mod} {noun}'],
      medium: ['{mod} {root} {noun}', '{epithet} · {root}', '{pre} {root} {noun}'],
      long: ['{tone} {mod} {root} {noun}', '{epithet} · {root} {and} {mod}', '{pre} {root} {mod} {noun}'],
    },
    vehicle: {
      short: ['{root}{suf}', '{noun} {root}', '{mod} {root}'],
      medium: ['{mod} {root} {noun}', '{tone} {root}{suf}', '{pre} {root} {noun}'],
      long: ['{tone} {mod} {root} {noun}', '{pre} {root} {mod} {suf}', '{root} · {mod} {noun}'],
    },
    tech: {
      short: ['{root}{suf}', '{noun} {root}', '{mod} {root}'],
      medium: ['{noun} · {root} {mod}', '{tone} {root}{suf}', '{pre} {root}'],
      long: ['{tone} {noun} {root} {and} {mod}', '{pre} {root} {mod} {suf}', '{root} · {mod} {noun}'],
    },
    food: {
      short: ['{noun} {root}', '{root}{suf}', '{mod} {noun}'],
      medium: ['{noun} · {root} {mod}', '{tone} {root}{suf}', '{pre} {root}'],
      long: ['{tone} {noun} {root} {and} {mod}', '{epithet} · {root} {mod}', '{pre} {root} {mod} {noun}'],
    },
    art_title: {
      short: ['{noun} {root}', '{epithet} {root}', '{mod} {root}'],
      medium: ['{noun}: {root} {and} {mod}', '{tone} {root} {noun}', '{epithet} · {root}'],
      long: ['{tone} {noun} {root} {and} {mod}', '{epithet} · {root} {mod} {noun}', '{pre} {root} {and} {mod}'],
    },
    event: {
      short: ['{noun} {root}', '{root}{suf}', '{mod} {noun}'],
      medium: ['{noun} · {root} {mod}', '{tone} {root} {noun}', '{pre} {root} {suf}'],
      long: ['{tone} {noun} {root} {and} {mod}', '{epithet} · {root} {mod}', '{pre} {root} {mod} {noun}'],
    },
    concept: {
      short: ['{noun} {root}', '{root}{suf}', '{mod} {root}'],
      medium: ['{noun} · {root} {mod}', '{tone} {root} {noun}', '{pre} {root} {suf}'],
      long: ['{tone} {noun} {root} {and} {mod}', '{epithet} · {root} {mod}', '{pre} {root} {mod} {suf}'],
    },
  },
  scriptValidationRegex: /[\u0400-\u04ff]/,
  lengthBounds: {
    short: [3, 20],
    medium: [5, 32],
    long: [7, 46],
  },
  forbiddenSubstrings: COMMON_FORBIDDEN,
  postProcess: cleanScript,
  joinRoots: (a, b) => {
    const x = a.trim();
    const y = b.trim();
    if (!x) return y;
    if (!y) return x;
    return x === y ? x : `${x} ${y}`;
  },
  conventionNote: 'Русская кириллическая традиция: славянские основы, суффиксы (-град, -бор, -дар) и естественные сочетания',
};

export const ABJAD_INDIC_CYRILLIC_PACKS: Partial<Record<OfficialLocale16, NativeLanguagePack>> = {
  ar: ARABIC_PACK,
  hi: HINDI_PACK,
  ru: RUSSIAN_PACK,
};
