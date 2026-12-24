import React, { useEffect, useState } from 'react';
import { ArrowRight, Dices, Facebook, Globe, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useGeneratorLocalization } from '../hooks/useGeneratorLocalization';
import { pickRandomCatalogCategory } from '../data/catalog/catalogDataLoader';
import { CATALOG_MANIFEST } from '../data/catalog/catalogManifest';
import { CatalogFamilyId } from '../data/catalog/catalogTypes';
import { GeneratorId } from '../types';
import { Logo } from './Logo';
import { getAppSettings, subscribeToSettings } from '../services/settings';
import { getTranslations } from '../i18n';
import { canonicalLanguage, resolveCanonicalLocale } from '../i18n/localeRegistry';
import { getTextDirection } from '../utils/locale';

interface FooterProps {
  onNavigate: (view: string, generatorId?: GeneratorId | string) => void;
  currentView: string;
}

interface FooterCopy {
  exploreFamilies: string;
  allFamilies: string;
  popularStudios: string;
  workspace: string;
  home: string;
  catalog: string;
  studio: string;
  myNames: string;
  randomGen: string;
  privacyNote: string;
  familiesWord: string;
  languagesWord: string;
  generatorsWord: string;
  freeLocal: string;
}

const FOOTER_COPY: Record<string, FooterCopy> = {
  fr: {
    exploreFamilies: 'Familles du catalogue',
    allFamilies: 'Voir les 40 familles',
    popularStudios: 'Studios populaires',
    workspace: 'Outils & espace',
    home: 'Accueil',
    catalog: 'Catalogue complet',
    studio: 'Atelier de style',
    myNames: 'Mes noms & notes',
    randomGen: 'Générateur aléatoire',
    privacyNote: 'Sans compte ni serveur : vos favoris, notes et créations restent enregistrés uniquement dans votre navigateur.',
    familiesWord: 'familles',
    languagesWord: 'langues',
    generatorsWord: 'générateurs',
    freeLocal: '100 % gratuit & local',
  },
  en: {
    exploreFamilies: 'Catalog families',
    allFamilies: 'Browse all 40 families',
    popularStudios: 'Popular studios',
    workspace: 'Tools & workspace',
    home: 'Home',
    catalog: 'Full catalog',
    studio: 'Style Studio',
    myNames: 'My Names & notes',
    randomGen: 'Random generator',
    privacyNote: 'No account or tracking: your favorites, notes, and saved designs stay strictly inside your browser.',
    familiesWord: 'families',
    languagesWord: 'languages',
    generatorsWord: 'generators',
    freeLocal: '100% free & local',
  },
  es: {
    exploreFamilies: 'Familias del catálogo',
    allFamilies: 'Ver las 40 familias',
    popularStudios: 'Estudios populares',
    workspace: 'Herramientas y espacio',
    home: 'Inicio',
    catalog: 'Catálogo completo',
    studio: 'Taller de estilo',
    myNames: 'Mis nombres y notas',
    randomGen: 'Generador aleatorio',
    privacyNote: 'Sin cuenta ni servidores: tus favoritos, notas y diseños se guardan solo en tu navegador.',
    familiesWord: 'familias',
    languagesWord: 'idiomas',
    generatorsWord: 'generadores',
    freeLocal: '100 % gratis y local',
  },
  de: {
    exploreFamilies: 'Katalog-Familien',
    allFamilies: 'Alle 40 Familien ansehen',
    popularStudios: 'Beliebte Studios',
    workspace: 'Werkzeuge & Bereich',
    home: 'Startseite',
    catalog: 'Gesamter Katalog',
    studio: 'Stil-Atelier',
    myNames: 'Meine Namen & Notizen',
    randomGen: 'Zufallsgenerator',
    privacyNote: 'Ohne Konto oder Tracking: Favoriten, Notizen und Designs bleiben ausschließlich in deinem Browser.',
    familiesWord: 'Familien',
    languagesWord: 'Sprachen',
    generatorsWord: 'Generatoren',
    freeLocal: '100 % kostenlos & lokal',
  },
  ar: {
    exploreFamilies: 'عائلات الفهرس',
    allFamilies: 'استعراض العائلات الـ 40',
    popularStudios: 'أشهر الاستوديوهات',
    workspace: 'الأدوات والمساحة',
    home: 'الرئيسية',
    catalog: 'الفهرس الكامل',
    studio: 'استوديو التصميم',
    myNames: 'أسمائي وملاحظاتي',
    randomGen: 'مولّد عشوائي',
    privacyNote: 'بدون حساب أو تتبّع: تُحفظ المفضلات والملاحظات والتصاميم محليًا داخل متصفحك فقط.',
    familiesWord: 'عائلة',
    languagesWord: 'لغة',
    generatorsWord: 'مولّد',
    freeLocal: 'مجاني ومحلي 100٪',
  },
  it: {
    exploreFamilies: 'Famiglie del catalogo',
    allFamilies: 'Vedi tutte le 40 famiglie',
    popularStudios: 'Studio popolari',
    workspace: 'Strumenti e spazio',
    home: 'Home',
    catalog: 'Catalogo completo',
    studio: 'Atelier di stile',
    myNames: 'I miei nomi e note',
    randomGen: 'Generatore casuale',
    privacyNote: 'Senza account né tracciamento: preferiti, note e design restano solo nel tuo browser.',
    familiesWord: 'famiglie',
    languagesWord: 'lingue',
    generatorsWord: 'generatori',
    freeLocal: '100% gratuito e locale',
  },
  pt: {
    exploreFamilies: 'Famílias do catálogo',
    allFamilies: 'Ver todas as 40 famílias',
    popularStudios: 'Estúdios populares',
    workspace: 'Ferramentas e espaço',
    home: 'Início',
    catalog: 'Catálogo completo',
    studio: 'Ateliê de estilo',
    myNames: 'Meus nomes e notas',
    randomGen: 'Gerador aleatório',
    privacyNote: 'Sem conta nem rastreamento: favoritos, notas e designs ficam apenas no seu navegador.',
    familiesWord: 'famílias',
    languagesWord: 'idiomas',
    generatorsWord: 'geradores',
    freeLocal: '100% gratuito e local',
  },
  tr: {
    exploreFamilies: 'Katalog aileleri',
    allFamilies: '40 ailenin tümünü gör',
    popularStudios: 'Popüler stüdyolar',
    workspace: 'Araçlar ve alan',
    home: 'Ana sayfa',
    catalog: 'Tüm katalog',
    studio: 'Stil Atölyesi',
    myNames: 'İsimlerim ve notlar',
    randomGen: 'Rastgele oluşturucu',
    privacyNote: 'Hesap veya takip yok: favoriler, notlar ve tasarımlar yalnızca tarayıcınızda saklanır.',
    familiesWord: 'aile',
    languagesWord: 'dil',
    generatorsWord: 'oluşturucu',
    freeLocal: '%100 ücretsiz ve yerel',
  },
  ja: {
    exploreFamilies: 'カタログ分類',
    allFamilies: '全40分類を見る',
    popularStudios: '人気スタジオ',
    workspace: 'ツール・管理',
    home: 'ホーム',
    catalog: '全カタログ',
    studio: 'スタイル工房',
    myNames: 'マイネーム・メモ',
    randomGen: 'ランダム生成',
    privacyNote: 'アカウント不要：お気に入り・メモ・デザインはブラウザ内にのみ保存されます。',
    familiesWord: '分類',
    languagesWord: '言語',
    generatorsWord: 'ジェネレーター',
    freeLocal: '完全無料・ローカル',
  },
  ko: {
    exploreFamilies: '카탈로그 분류',
    allFamilies: '40개 분류 모두 보기',
    popularStudios: '인기 스튜디오',
    workspace: '도구 및 작업 공간',
    home: '홈',
    catalog: '전체 카탈로그',
    studio: '스타일 스튜디오',
    myNames: '내 이름 및 메모',
    randomGen: '무작위 생성기',
    privacyNote: '계정 없이 안전하게: 즐겨찾기, 메모, 디자인은 브라우저에만 저장됩니다.',
    familiesWord: '개 분류',
    languagesWord: '개 언어',
    generatorsWord: '개 생성기',
    freeLocal: '100% 무료 및 로컬',
  },
  zh: {
    exploreFamilies: '目录分类',
    allFamilies: '浏览全部 40 个分类',
    popularStudios: '热门工作室',
    workspace: '工具与空间',
    home: '首页',
    catalog: '完整目录',
    studio: '样式工坊',
    myNames: '我的名称与备注',
    randomGen: '随机生成器',
    privacyNote: '无需账号与追踪：收藏、备注与设计均仅保存在您的浏览器本地。',
    familiesWord: '个分类',
    languagesWord: '种语言',
    generatorsWord: '个生成器',
    freeLocal: '100% 免费且本地运行',
  },
  ru: {
    exploreFamilies: 'Разделы каталога',
    allFamilies: 'Все 40 разделов',
    popularStudios: 'Популярные студии',
    workspace: 'Инструменты',
    home: 'Главная',
    catalog: 'Полный каталог',
    studio: 'Студия стиля',
    myNames: 'Мои имена и заметки',
    randomGen: 'Случайный генератор',
    privacyNote: 'Без аккаунта и слежки: избранное, заметки и дизайны хранятся только в вашем браузере.',
    familiesWord: 'разделов',
    languagesWord: 'языков',
    generatorsWord: 'генераторов',
    freeLocal: 'Бесплатно и локально',
  },
  hi: {
    exploreFamilies: 'कैटलॉग परिवार',
    allFamilies: 'सभी 40 परिवार देखें',
    popularStudios: 'लोकप्रिय स्टूडियो',
    workspace: 'टूल और स्पेस',
    home: 'होम',
    catalog: 'पूरा कैटलॉग',
    studio: 'स्टाइल स्टूडियो',
    myNames: 'मेरे नाम और नोट्स',
    randomGen: 'रैंडम जनरेटर',
    privacyNote: 'बिना खाते के सुरक्षित: आपके पसंदीदा, नोट्स और डिज़ाइन केवल आपके ब्राउज़र में सहेजे जाते हैं।',
    familiesWord: 'परिवार',
    languagesWord: 'भाषाएँ',
    generatorsWord: 'जनरेटर',
    freeLocal: '100% मुफ़्त व स्थानीय',
  },
  nl: {
    exploreFamilies: 'Catalogusfamilies',
    allFamilies: 'Bekijk alle 40 families',
    popularStudios: 'Populaire studio’s',
    workspace: 'Tools & werkruimte',
    home: 'Home',
    catalog: 'Volledige catalogus',
    studio: 'Stijlatelier',
    myNames: 'Mijn namen & notities',
    randomGen: 'Willekeurige generator',
    privacyNote: 'Zonder account of tracking: favorieten, notities en ontwerpen blijven lokaal in je browser.',
    familiesWord: 'families',
    languagesWord: 'talen',
    generatorsWord: 'generatoren',
    freeLocal: '100% gratis & lokaal',
  },
  pl: {
    exploreFamilies: 'Rodziny katalogu',
    allFamilies: 'Zobacz wszystkie 40 rodzin',
    popularStudios: 'Popularne studia',
    workspace: 'Narzędzia',
    home: 'Strona główna',
    catalog: 'Pełny katalog',
    studio: 'Atelier stylu',
    myNames: 'Moje nazwy i notatki',
    randomGen: 'Losowy generator',
    privacyNote: 'Bez konta i śledzenia: ulubione, notatki i projekty zapisywane są wyłącznie w przeglądarce.',
    familiesWord: 'rodzin',
    languagesWord: 'języków',
    generatorsWord: 'generatorów',
    freeLocal: '100% za darmo i lokalnie',
  },
  id: {
    exploreFamilies: 'Keluarga katalog',
    allFamilies: 'Lihat semua 40 keluarga',
    popularStudios: 'Studio populer',
    workspace: 'Alat & ruang kerja',
    home: 'Beranda',
    catalog: 'Katalog lengkap',
    studio: 'Studio Gaya',
    myNames: 'Nama saya & catatan',
    randomGen: 'Generator acak',
    privacyNote: 'Tanpa akun atau pelacakan: favorit, catatan, dan desain hanya disimpan di browser Anda.',
    familiesWord: 'keluarga',
    languagesWord: 'bahasa',
    generatorsWord: 'generator',
    freeLocal: '100% gratis & lokal',
  },
};

const FOOTER_LANGUAGE_NOTICE: Record<string, string> = {
  en: 'NameForge generators adapt their naming styles to the selected language. Some generators are more closely aligned with specific linguistic and cultural conventions. Choosing a compatible language can help produce more coherent results. Other language choices may create alternative creative styles.',
  fr: 'Les générateurs NameForge adaptent leur style à la langue sélectionnée. Certains générateurs s’alignent plus étroitement sur des conventions linguistiques et culturelles spécifiques. Choisir une langue compatible favorise des résultats cohérents, tandis que d’autres choix créent des styles alternatifs.',
  es: 'Los generadores de NameForge adaptan su estilo al idioma seleccionado. Algunos se alinean más con convenciones lingüísticas y culturales concretas. Elegir un idioma compatible produce resultados más coherentes; otros idiomas crean estilos alternativos.',
  de: 'NameForge-Generatoren passen ihren Namensstil an die gewählte Sprache an. Einige Generatoren orientieren sich enger an bestimmten sprachlichen und kulturellen Konventionen. Eine passende Sprache sorgt für stimmigere Ergebnisse; andere Sprachen schaffen alternative kreative Stile.',
  it: 'I generatori NameForge adattano lo stile alla lingua selezionata. Alcuni seguono convenzioni linguistiche e culturali specifiche. Scegliere una lingua compatibile offre risultati più coerenti; altre opzioni creano stili alternativi.',
  pt: 'Os geradores do NameForge adaptam seu estilo ao idioma selecionado. Alguns geradores seguem mais de perto convenções linguísticas e culturais específicas. Escolher um idioma compatível favorece resultados coerentes; outras escolhas geram estilos alternativos.',
  nl: 'NameForge-generators passen hun stijl aan op de gekozen taal. Sommige sluiten nauwer aan bij specifieke taal- en cultuurconventies. Een compatibele taal geeft meer samenhang; andere keuzes bieden alternatieve creatieve stijlen.',
  pl: 'Generatory NameForge dopasowują styl do wybranego języka. Niektóre są mocniej powiązane z określonymi konwencjami językowymi i kulturowymi. Zgodny język poprawia spójność, a inne wybory tworzą alternatywne style.',
  ru: 'Генераторы NameForge адаптируют стиль к выбранному языку. Некоторые категории теснее связаны с конкретными языковыми и культурными традициями: совместимый язык повышает связность, а другие создают альтернативный стиль.',
  ja: 'NameForgeのジェネレーターは選択した言語に合わせて命名スタイルを調整します。特定の言語的・文化的慣習に近いカテゴリもあり、適合する言語を選ぶと一貫性が増し、別の言語では代替的な創作スタイルが生まれます。',
  ko: 'NameForge 생성기는 선택한 언어에 맞춰 작명 스타일을 조정합니다. 일부 생성기는 특정 언어·문화 관습에 더 밀접하며, 호환되는 언어를 선택하면 일관된 결과를 얻고 다른 언어에서는 대안 스타일을 만들 수 있습니다.',
  zh: 'NameForge 生成器会根据所选语言调整命名风格。部分生成器更贴合特定的语言与文化传统；选择兼容语言有助于产出更连贯的结果，其他语言则会呈现替代性的创意风格。',
  id: 'Generator NameForge menyesuaikan gaya penamaan dengan bahasa yang dipilih. Sebagian generator selaras erat dengan konvensi bahasa dan budaya tertentu. Bahasa yang kompatibel memberi hasil lebih koheren; pilihan lain menciptakan gaya kreatif alternatif.',
  hi: 'NameForge जनरेटर चुनी गई भाषा के अनुसार अपनी शैली ढालते हैं। कुछ जनरेटर विशिष्ट भाषायी व सांस्कृतिक परंपराओं से जुड़े हैं। उपयुक्त भाषा सुसंगत परिणाम देती है, जबकि अन्य विकल्प वैकल्पिक रचनात्मक शैलियाँ बनाते हैं।',
  ar: 'تُكيّف مولّدات NameForge أسلوب التسمية وفق اللغة المختارة. ترتبط بعض المولّدات بتقاليد لغوية وثقافية محددة؛ فاختيار لغة متوافقة يعزز التناسق، بينما تنتج الخيارات الأخرى أساليب إبداعية بديلة.',
  tr: 'NameForge oluşturucuları adlandırma stillerini seçilen dile uyarlar. Bazı oluşturucular belirli dilsel ve kültürel geleneklere daha yakındır. Uyumlu bir dil tutarlılığı artırır; diğer diller alternatif stiller oluşturur.',
};

const TOP_FAMILY_LABELS: Record<string, { name: string; name_en: string }> = {
  'fantasy-high': { name: 'Fantasy & High Fantasy', name_en: 'Fantasy & High Fantasy' },
  dragons: { name: 'Dragons & Espèces draconiques', name_en: 'Dragons & Draconic Species' },
  'gaming-esport': { name: 'Gaming, Esport & Jeux vidéo', name_en: 'Gaming, Esports & Video Games' },
  'scifi-punk': { name: 'Science-fiction & Genres -punk', name_en: 'Sci-Fi & -Punk Genres' },
  'business-brands': { name: 'Entreprises, Marques & Commerce', name_en: 'Business, Brands & Commerce' },
  'human-identities': { name: 'Noms humains & Identités fictives', name_en: 'Human Names & Fictional Identities' },
};

const TOP_FAMILIES: CatalogFamilyId[] = [
  'fantasy-high',
  'dragons',
  'gaming-esport',
  'scifi-punk',
  'business-brands',
  'human-identities',
];

const TOP_STUDIO_FALLBACKS: Record<string, string> = {
  brand: 'Marques',
  fantasy: 'Fantasy',
  character: 'Personnages',
  gamertag: 'GamerTag',
  startup: 'Startups',
  restaurant: 'Restaurants',
};

const TOP_STUDIO_IDS: GeneratorId[] = [
  'brand',
  'fantasy',
  'character',
  'gamertag',
  'startup',
  'restaurant',
];

export const Footer: React.FC<FooterProps> = ({ onNavigate, currentView }) => {
  const { shortTitle: getLocalizedGeneratorShortTitle } = useGeneratorLocalization();
  const [settings, setSettings] = useState(getAppSettings());

  useEffect(() => subscribeToSettings(setSettings), []);

  const t = getTranslations(settings.language).footer;
  const canonicalLang = resolveCanonicalLocale(settings.language);
  const langKey = canonicalLanguage(canonicalLang);
  const labels = FOOTER_COPY[langKey] || FOOTER_COPY.en;
  const isFr = langKey === 'fr';
  const countLocale = isFr ? 'fr-FR' : 'en-US';
  const totalCount = CATALOG_MANIFEST.totalCategories.toLocaleString(countLocale);

  const dir = getTextDirection(settings.language);

  return (
    <footer
      lang={settings.language}
      dir={dir}
      className="nf-site-footer nf-band-espresso border-t border-[#c8a668]/30 py-14 sm:py-16 mt-20 text-[#c8bfae]"
    >
      <div className="nf-container">
        <div className="nf-footer-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 pb-10">
          {/* Brand & Key Facts Column */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="cursor-pointer text-start focus:outline-none"
            >
              <Logo size="lg" variant="inverted" />
            </button>
            <p className="text-xs sm:text-[13px] text-[#d5cdbe] leading-relaxed max-w-sm">
              {t.tagline}
            </p>

            <div className="font-mono text-[11px] text-[#dec087] leading-relaxed tabular-nums">
              {totalCount} {labels.generatorsWord} · {CATALOG_MANIFEST.familyCount} {labels.familiesWord} · {CATALOG_MANIFEST.officialLanguagesCount} {labels.languagesWord}
            </div>

            <div className="flex items-start gap-2 text-[11px] text-[#b8af9e] leading-relaxed max-w-sm pt-1">
              <ShieldCheck className="w-4 h-4 text-[#93c5a6] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{labels.privacyNote}</span>
            </div>

            <div className="pt-1">
              <a
                href="https://web.facebook.com/profile.php?id=61593116982219"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook — NameForge"
                className="nf-footer-social-link inline-flex items-center gap-2 rounded-[var(--nf-radius-md)] border border-[#ebe3d5]/20 bg-[#2b241f] px-3 py-1.5 text-xs font-semibold text-[#f5f0e6] transition hover:border-[#c8a668]"
              >
                <Facebook className="h-3.5 w-3.5 text-[#dec087]" aria-hidden="true" />
                <span>Facebook</span>
                <span className="sr-only"> — NameForge</span>
              </a>
            </div>
          </div>

          {/* Catalog Families Column */}
          <div className="lg:col-span-3">
            <h2 className="nf-footer-heading nf-stamp-kicker text-[11px] text-[#f5f0e6] mb-4 pb-2 border-b border-[#ebe3d5]/18">
              {labels.exploreFamilies}
            </h2>
            <ul className="space-y-2.5 text-xs">
              {TOP_FAMILIES.map((familyId) => {
                const family = TOP_FAMILY_LABELS[familyId];
                if (!family) return null;
                return (
                  <li key={familyId}>
                    <button
                      type="button"
                      onClick={() => onNavigate('categories', familyId)}
                      className="text-[#c8bfae] hover:text-[#f5f0e6] transition cursor-pointer text-start"
                    >
                      {isFr ? family.name : family.name_en}
                    </button>
                  </li>
                );
              })}
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('categories')}
                  className="inline-flex items-center gap-1.5 text-[#dec087] hover:underline font-semibold cursor-pointer"
                >
                  <span>{labels.allFamilies}</span>
                  <ArrowRight className="w-3 h-3 rtl:rotate-180" aria-hidden="true" />
                </button>
              </li>
            </ul>
          </div>

          {/* Popular Dedicated Studios Column */}
          <div className="lg:col-span-2">
            <h2 className="nf-footer-heading nf-stamp-kicker text-[11px] text-[#f5f0e6] mb-4 pb-2 border-b border-[#ebe3d5]/18">
              {labels.popularStudios}
            </h2>
            <ul className="space-y-2.5 text-xs">
              {TOP_STUDIO_IDS.map((genId) => {
                const fallbackTitle = TOP_STUDIO_FALLBACKS[genId];
                if (!fallbackTitle) return null;
                return (
                  <li key={genId}>
                    <button
                      type="button"
                      onClick={() => onNavigate('generator-detail', genId)}
                      className="text-[#c8bfae] hover:text-[#f5f0e6] transition cursor-pointer text-start capitalize"
                    >
                      {getLocalizedGeneratorShortTitle(genId, settings.language, fallbackTitle)}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Tools & Workspace Column */}
          <div className="lg:col-span-3">
            <h2 className="nf-footer-heading nf-stamp-kicker text-[11px] text-[#f5f0e6] mb-4 pb-2 border-b border-[#ebe3d5]/18">
              {labels.workspace}
            </h2>
            <ul className="space-y-2.5 text-xs">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  aria-current={currentView === 'home' ? 'page' : undefined}
                  className={`transition cursor-pointer text-start ${
                    currentView === 'home'
                      ? 'text-[#dec087] font-semibold'
                      : 'text-[#c8bfae] hover:text-[#f5f0e6]'
                  }`}
                >
                  {labels.home}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('categories')}
                  aria-current={currentView === 'categories' ? 'page' : undefined}
                  className={`transition cursor-pointer text-start ${
                    currentView === 'categories'
                      ? 'text-[#dec087] font-semibold'
                      : 'text-[#c8bfae] hover:text-[#f5f0e6]'
                  }`}
                >
                  {labels.catalog} ({totalCount})
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('style-studio')}
                  aria-current={currentView === 'creative-studio' ? 'page' : undefined}
                  className={`transition cursor-pointer text-start ${
                    currentView === 'creative-studio'
                      ? 'text-[#dec087] font-semibold'
                      : 'text-[#c8bfae] hover:text-[#f5f0e6]'
                  }`}
                >
                  {labels.studio}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('my-names')}
                  aria-current={currentView === 'my-names' ? 'page' : undefined}
                  className={`transition cursor-pointer text-start ${
                    currentView === 'my-names'
                      ? 'text-[#dec087] font-semibold'
                      : 'text-[#c8bfae] hover:text-[#f5f0e6]'
                  }`}
                >
                  {labels.myNames}
                </button>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  data-testid="footer-random-generator"
                  onClick={() => {
                    void pickRandomCatalogCategory().then((picked) => {
                      onNavigate('generator-detail', picked.linkedGeneratorId || picked.id);
                    });
                  }}
                  className="inline-flex items-center gap-1.5 text-[#dec087] hover:underline font-semibold cursor-pointer"
                >
                  <Dices className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{labels.randomGen} ({totalCount})</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        {/* Balanced Info Strip: Language Compatibility & Legal Notice */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-5 border-y border-[#ebe3d5]/14 text-[11px] text-[#b8af9e] leading-relaxed">
          <div data-testid="footer-language-notice" className="flex items-start gap-2.5">
            <Globe className="w-4 h-4 text-[#a6b5a8] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{FOOTER_LANGUAGE_NOTICE[langKey] || FOOTER_LANGUAGE_NOTICE.en}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="w-4 h-4 text-[#dec087] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{t.legalNote}</span>
          </div>
        </div>

        {/* Clean Colophon */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#a99f90]">
          <div className="font-mono">© {new Date().getFullYear()} NameForge · {t.rights}</div>
          <div className="font-mono text-[#dec087]/90">{labels.freeLocal}</div>
        </div>
      </div>
    </footer>
  );
};
