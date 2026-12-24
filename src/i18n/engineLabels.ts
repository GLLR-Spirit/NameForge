import { resolveCanonicalLocale } from './localeRegistry';
import type { RootOriginDetail } from '../engine/types';

export interface EngineUiLabels {
  subcategories: string;
  archetypes: string;
  all: string;
  allForms: string;
  method: string;
  autoHybrid: string;
  contextOptions: string;
  constructionOrigin: string;
  structure: string;
  origin: string;
  variants: string;
  algoScore: string;
  algoScoreTooltip: string;
  originDetail: Record<RootOriginDetail, string>;
}

const EN_LABELS: EngineUiLabels = {
  subcategories: 'Subcategory',
  archetypes: 'Form',
  all: 'All',
  allForms: 'Default',
  method: 'Method',
  autoHybrid: 'Auto (hybrid)',
  contextOptions: 'Context options',
  constructionOrigin: 'Construction & origin',
  structure: 'Structure',
  origin: 'Origin',
  variants: 'Variants',
  algoScore: 'Algo. score',
  algoScoreTooltip: 'Automated heuristic estimate, not human editorial validation',
  originDetail: {
    documented_linguistic: 'Documented linguistic root',
    attested_meaning: 'Attested lexical meaning',
    phonetic_adaptation: 'Phonetic adaptation',
    creative_fictional: 'Fictional coinage',
    symbolic_interpretation: 'Symbolic interpretation',
  },
};

const FR_LABELS: EngineUiLabels = {
  subcategories: 'Sous-catégorie',
  archetypes: 'Forme',
  all: 'Toutes',
  allForms: 'Standard',
  method: 'Méthode',
  autoHybrid: 'Auto (hybride)',
  contextOptions: 'Options contextuelles',
  constructionOrigin: 'Construction & origine',
  structure: 'Structure',
  origin: 'Origine',
  variants: 'Variantes',
  algoScore: 'Score algo.',
  algoScoreTooltip: 'Estimation algorithmique automatique, non validation humaine',
  originDetail: {
    documented_linguistic: 'Racine documentée',
    attested_meaning: 'Sens attesté',
    phonetic_adaptation: 'Adaptation phonétique',
    creative_fictional: 'Création fictive',
    symbolic_interpretation: 'Interprétation symbolique',
  },
};

const LABELS_BY_LOCALE: Record<string, EngineUiLabels> = {
  fr: FR_LABELS,
  en: EN_LABELS,
  es: {
    subcategories: 'Subcategoría',
    archetypes: 'Forma',
    all: 'Todas',
    allForms: 'Estándar',
    method: 'Método',
    autoHybrid: 'Auto (híbrido)',
    contextOptions: 'Opciones de contexto',
    constructionOrigin: 'Construcción y origen',
    structure: 'Estructura',
    origin: 'Origen',
    variants: 'Variantes',
    algoScore: 'Punt. algor.',
    algoScoreTooltip: 'Estimación heurística automática, no revisión humana',
    originDetail: {
      documented_linguistic: 'Raíz documentada',
      attested_meaning: 'Significado atestiguado',
      phonetic_adaptation: 'Adaptación fonética',
      creative_fictional: 'Creación ficticia',
      symbolic_interpretation: 'Interpretación simbólica',
    },
  },
  de: {
    subcategories: 'Unterkategorie',
    archetypes: 'Form',
    all: 'Alle',
    allForms: 'Standard',
    method: 'Methode',
    autoHybrid: 'Auto (hybrid)',
    contextOptions: 'Kontextoptionen',
    constructionOrigin: 'Aufbau & Herkunft',
    structure: 'Struktur',
    origin: 'Herkunft',
    variants: 'Varianten',
    algoScore: 'Algo.-Wert',
    algoScoreTooltip: 'Automatische Heuristik, keine menschliche Prüfung',
    originDetail: {
      documented_linguistic: 'Belegte Wortwurzel',
      attested_meaning: 'Belegte Bedeutung',
      phonetic_adaptation: 'Phonetische Anpassung',
      creative_fictional: 'Fiktive Prägung',
      symbolic_interpretation: 'Symbolische Deutung',
    },
  },
  it: {
    subcategories: 'Sottocategoria',
    archetypes: 'Forma',
    all: 'Tutte',
    allForms: 'Standard',
    method: 'Metodo',
    autoHybrid: 'Auto (ibrido)',
    contextOptions: 'Opzioni contestuali',
    constructionOrigin: 'Costruzione e origine',
    structure: 'Struttura',
    origin: 'Origine',
    variants: 'Varianti',
    algoScore: 'Punteggio alg.',
    algoScoreTooltip: 'Stima euristica automatica, non revisione umana',
    originDetail: {
      documented_linguistic: 'Radice documentata',
      attested_meaning: 'Significato attestato',
      phonetic_adaptation: 'Adattamento fonetico',
      creative_fictional: 'Conio fittizio',
      symbolic_interpretation: 'Interpretazione simbolica',
    },
  },
  pt: {
    subcategories: 'Subcategoria',
    archetypes: 'Forma',
    all: 'Todas',
    allForms: 'Padrão',
    method: 'Método',
    autoHybrid: 'Auto (híbrido)',
    contextOptions: 'Opções contextuais',
    constructionOrigin: 'Construção e origem',
    structure: 'Estrutura',
    origin: 'Origem',
    variants: 'Variantes',
    algoScore: 'Nota algor.',
    algoScoreTooltip: 'Estimativa heurística automática, não revisão humana',
    originDetail: {
      documented_linguistic: 'Raiz documentada',
      attested_meaning: 'Significado atestado',
      phonetic_adaptation: 'Adaptação fonética',
      creative_fictional: 'Criação fictícia',
      symbolic_interpretation: 'Interpretação simbólica',
    },
  },
  ar: {
    subcategories: 'الفئة الفرعية',
    archetypes: 'البنية',
    all: 'الكل',
    allForms: 'افتراضي',
    method: 'الطريقة',
    autoHybrid: 'تلقائي (هجين)',
    contextOptions: 'خيارات السياق',
    constructionOrigin: 'التركيب والأصل',
    structure: 'البنية',
    origin: 'الأصل',
    variants: 'البدائل',
    algoScore: 'تقدير آلي',
    algoScoreTooltip: 'تقدير خوارزمي آلي وليس مراجعة بشرية',
    originDetail: {
      documented_linguistic: 'جذر لغوي موثق',
      attested_meaning: 'معنى معجمي موثق',
      phonetic_adaptation: 'تكييف صوتي',
      creative_fictional: 'صياغة خيالية',
      symbolic_interpretation: 'تفسير رمزي',
    },
  },
  tr: {
    subcategories: 'Alt kategori',
    archetypes: 'Biçim',
    all: 'Tümü',
    allForms: 'Varsayılan',
    method: 'Yöntem',
    autoHybrid: 'Otomatik (hibrit)',
    contextOptions: 'Bağlam seçenekleri',
    constructionOrigin: 'Yapı ve köken',
    structure: 'Yapı',
    origin: 'Köken',
    variants: 'Varyantlar',
    algoScore: 'Algo. puan',
    algoScoreTooltip: 'Otomatik sezgisel tahmin, insan incelemesi değildir',
    originDetail: {
      documented_linguistic: 'Belgeli kök',
      attested_meaning: 'Doğrulanmış anlam',
      phonetic_adaptation: 'Fonetik uyarlama',
      creative_fictional: 'Kurgusal türetme',
      symbolic_interpretation: 'Sembolik yorum',
    },
  },
  ja: {
    subcategories: 'サブカテゴリ',
    archetypes: '構造',
    all: 'すべて',
    allForms: '標準',
    method: '生成方式',
    autoHybrid: '自動（ハイブリッド）',
    contextOptions: '文脈オプション',
    constructionOrigin: '構成と由来',
    structure: '構成',
    origin: '由来',
    variants: 'バリエーション',
    algoScore: '自動評価',
    algoScoreTooltip: 'アルゴリズムによる推定値（人間による検証ではありません）',
    originDetail: {
      documented_linguistic: '文献に基づく語根',
      attested_meaning: '確認された語義',
      phonetic_adaptation: '音韻的翻案',
      creative_fictional: '創作語',
      symbolic_interpretation: '象徴的解釈',
    },
  },
  ko: {
    subcategories: '하위 분류',
    archetypes: '형태',
    all: '전체',
    allForms: '기본',
    method: '생성 방식',
    autoHybrid: '자동 (하이브리드)',
    contextOptions: '맥락 옵션',
    constructionOrigin: '구성 및 어원',
    structure: '구조',
    origin: '기원',
    variants: '변형',
    algoScore: '자동 점수',
    algoScoreTooltip: '알고리즘 추정치이며 사람의 검수가 아닙니다',
    originDetail: {
      documented_linguistic: '문헌상 어근',
      attested_meaning: '확인된 의미',
      phonetic_adaptation: '음성적 변형',
      creative_fictional: '창작 조어',
      symbolic_interpretation: '상징적 해석',
    },
  },
  'zh-CN': {
    subcategories: '子类别',
    archetypes: '结构',
    all: '全部',
    allForms: '默认',
    method: '生成方法',
    autoHybrid: '自动（混合）',
    contextOptions: '语境选项',
    constructionOrigin: '构成与来源',
    structure: '结构',
    origin: '来源',
    variants: '变体',
    algoScore: '算法评分',
    algoScoreTooltip: '算法启发式估算，非人工审核',
    originDetail: {
      documented_linguistic: '有据可查的词根',
      attested_meaning: '确证词义',
      phonetic_adaptation: '语音改编',
      creative_fictional: '虚构创作',
      symbolic_interpretation: '象征诠释',
    },
  },
  ru: {
    subcategories: 'Подкатегория',
    archetypes: 'Форма',
    all: 'Все',
    allForms: 'Стандарт',
    method: 'Метод',
    autoHybrid: 'Авто (гибрид)',
    contextOptions: 'Контекстные параметры',
    constructionOrigin: 'Структура и происхождение',
    structure: 'Структура',
    origin: 'Происхождение',
    variants: 'Варианты',
    algoScore: 'Алго-оценка',
    algoScoreTooltip: 'Автоматическая оценка алгоритма, не проверка человеком',
    originDetail: {
      documented_linguistic: 'Документированный корень',
      attested_meaning: 'Подтверждённое значение',
      phonetic_adaptation: 'Фонетическая адаптация',
      creative_fictional: 'Вымышленная форма',
      symbolic_interpretation: 'Символическая трактовка',
    },
  },
  hi: {
    subcategories: 'उपश्रेणी',
    archetypes: 'संरचना',
    all: 'सभी',
    allForms: 'डिफ़ॉल्ट',
    method: 'विधि',
    autoHybrid: 'स्वतः (मिश्रित)',
    contextOptions: 'संदर्भ विकल्प',
    constructionOrigin: 'रचना और उत्पत्ति',
    structure: 'संरचना',
    origin: 'उत्पत्ति',
    variants: 'रूपभेद',
    algoScore: 'एल्गो. स्कोर',
    algoScoreTooltip: 'स्वचालित अनुमान, मानवीय समीक्षा नहीं',
    originDetail: {
      documented_linguistic: 'प्रलेखित मूल',
      attested_meaning: 'प्रमाणित अर्थ',
      phonetic_adaptation: 'ध्वनि रूपांतरण',
      creative_fictional: 'काल्पनिक निर्माण',
      symbolic_interpretation: 'प्रतीकात्मक व्याख्या',
    },
  },
  nl: {
    subcategories: 'Subcategorie',
    archetypes: 'Vorm',
    all: 'Alle',
    allForms: 'Standaard',
    method: 'Methode',
    autoHybrid: 'Auto (hybride)',
    contextOptions: 'Contextopties',
    constructionOrigin: 'Opbouw & herkomst',
    structure: 'Structuur',
    origin: 'Herkomst',
    variants: 'Varianten',
    algoScore: 'Algo.-score',
    algoScoreTooltip: 'Automatische schatting, geen menselijke beoordeling',
    originDetail: {
      documented_linguistic: 'Gedocumenteerde stam',
      attested_meaning: 'Aangetoonde betekenis',
      phonetic_adaptation: 'Fonetische aanpassing',
      creative_fictional: 'Fictieve vorming',
      symbolic_interpretation: 'Symbolische duiding',
    },
  },
  pl: {
    subcategories: 'Podkategoria',
    archetypes: 'Forma',
    all: 'Wszystkie',
    allForms: 'Domyślna',
    method: 'Metoda',
    autoHybrid: 'Auto (hybryda)',
    contextOptions: 'Opcje kontekstu',
    constructionOrigin: 'Budowa i pochodzenie',
    structure: 'Struktura',
    origin: 'Pochodzenie',
    variants: 'Warianty',
    algoScore: 'Ocena alg.',
    algoScoreTooltip: 'Automatyczne oszacowanie, nie ocena człowieka',
    originDetail: {
      documented_linguistic: 'Udokumentowany rdzeń',
      attested_meaning: 'Poświadczone znaczenie',
      phonetic_adaptation: 'Adaptacja fonetyczna',
      creative_fictional: 'Forma fikcyjna',
      symbolic_interpretation: 'Interpretacja symboliczna',
    },
  },
  id: {
    subcategories: 'Subkategori',
    archetypes: 'Bentuk',
    all: 'Semua',
    allForms: 'Standar',
    method: 'Metode',
    autoHybrid: 'Otomatis (hibrida)',
    contextOptions: 'Opsi konteks',
    constructionOrigin: 'Konstruksi & asal',
    structure: 'Struktur',
    origin: 'Asal',
    variants: 'Varian',
    algoScore: 'Skor algo.',
    algoScoreTooltip: 'Estimasi otomatis, bukan ulasan manusia',
    originDetail: {
      documented_linguistic: 'Akar terdokumentasi',
      attested_meaning: 'Arti terverifikasi',
      phonetic_adaptation: 'Adaptasi fonetik',
      creative_fictional: 'Koinase fiktif',
      symbolic_interpretation: 'Interpretasi simbolik',
    },
  },
};

export const ENGINE_LABELS_LOCALE_COUNT = Object.keys(LABELS_BY_LOCALE).length;

export function getEngineUiLabels(interfaceLanguage: string | undefined): EngineUiLabels {
  const code = resolveCanonicalLocale(interfaceLanguage);
  return LABELS_BY_LOCALE[code] || EN_LABELS;
}

export interface MethodOptionLabels {
  linguistic: string;
  semantic: string;
  etymological: string;
  compositional: string;
  procedural: string;
}

const METHOD_OPTIONS_BY_LOCALE: Record<string, MethodOptionLabels> = {
  en: { linguistic: 'Linguistic', semantic: 'Semantic', etymological: 'Etymological', compositional: 'Compositional', procedural: 'Procedural' },
  fr: { linguistic: 'Linguistique', semantic: 'Sémantique', etymological: 'Étymologique', compositional: 'Compositionnel', procedural: 'Procédural' },
  es: { linguistic: 'Lingüístico', semantic: 'Semántico', etymological: 'Etimológico', compositional: 'Compositivo', procedural: 'Procedimental' },
  de: { linguistic: 'Linguistisch', semantic: 'Semantisch', etymological: 'Etymologisch', compositional: 'Kompositionell', procedural: 'Prozedural' },
  it: { linguistic: 'Linguistico', semantic: 'Semantico', etymological: 'Etimologico', compositional: 'Compositivo', procedural: 'Procedurale' },
  pt: { linguistic: 'Linguístico', semantic: 'Semântico', etymological: 'Etimológico', compositional: 'Composicional', procedural: 'Procedural' },
  ar: { linguistic: 'لغوي', semantic: 'دلالي', etymological: 'اشتقاقي', compositional: 'تركيبي', procedural: 'إجرائي' },
  tr: { linguistic: 'Dilbilimsel', semantic: 'Anlamsal', etymological: 'Kökenbilimsel', compositional: 'Birleşimsel', procedural: 'Yöntemsel' },
  ja: { linguistic: '言語学的', semantic: '意味論的', etymological: '語源ベース', compositional: '合成型', procedural: '手続き型' },
  ko: { linguistic: '언어학적', semantic: '의미론적', etymological: '어원 기반', compositional: '결합형', procedural: '절차적' },
  'zh-CN': { linguistic: '语言学', semantic: '语义', etymological: '词源', compositional: '组合', procedural: '程序化' },
  ru: { linguistic: 'Лингвистический', semantic: 'Семантический', etymological: 'Этимологический', compositional: 'Композиционный', procedural: 'Процедурный' },
  hi: { linguistic: 'भाषाई', semantic: 'अर्थगत', etymological: 'व्युत्पत्तिगत', compositional: 'संयोजन', procedural: 'प्रक्रियात्मक' },
  nl: { linguistic: 'Taalkundig', semantic: 'Semantisch', etymological: 'Etymologisch', compositional: 'Samengesteld', procedural: 'Procedureel' },
  pl: { linguistic: 'Językowy', semantic: 'Semantyczny', etymological: 'Etymologiczny', compositional: 'Kompozycyjny', procedural: 'Proceduralny' },
  id: { linguistic: 'Linguistik', semantic: 'Semantik', etymological: 'Etimologis', compositional: 'Komposisional', procedural: 'Prosedural' },
};

export function getMethodOptionLabels(interfaceLanguage: string | undefined): MethodOptionLabels {
  const code = resolveCanonicalLocale(interfaceLanguage);
  return METHOD_OPTIONS_BY_LOCALE[code] || METHOD_OPTIONS_BY_LOCALE.en;
}

export function getSupportedEngineLabelLocales(): string[] {
  return Object.keys(LABELS_BY_LOCALE);
}
