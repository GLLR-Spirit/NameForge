import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Menu, X, Settings, Globe, Dices, Info, Download } from 'lucide-react';
import { pickRandomCatalogCategory } from '../data/catalog/catalogDataLoader';
import { GeneratorId } from '../types';
import { getSavedNames, subscribeToStorage } from '../services/storage';
import { Logo } from './Logo';
import { getAppSettings, subscribeToSettings, SUPPORTED_LANGUAGES } from '../services/settings';
import { getTranslations } from '../i18n';
import { getShellLabels } from '../i18n/shell';
import { getLanguageModalLabels, getLanguageReviewUiLabels } from '../i18n/languageModal';
import { getLocaleEntry, resolveCanonicalLocale, canonicalLanguage, isFallbackUiLocale, resolveLocaleDirection } from '../i18n/localeRegistry';
import { CATALOG_MANIFEST } from '../data/catalog/catalogManifest';

const SettingsModal = lazy(() =>
  import('./SettingsModal').then((module) => ({ default: module.SettingsModal }))
);
const LanguageSelectorModal = lazy(() =>
  import('./LanguageSelectorModal').then((module) => ({ default: module.LanguageSelectorModal }))
);

interface NavbarProps {
  currentView: string;
  currentGenerator?: GeneratorId;
  onNavigate: (view: string, generatorId?: GeneratorId | string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showLangModal, setShowLangModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [savedCount, setSavedCount] = useState(0);
  const [settings, setSettings] = useState(getAppSettings());

  const t = getTranslations(settings.language).nav;
  const navCopy: Record<string, { catalog: string; categories: string; familiesWord: string; random: string; randomTitle: string; studio: string; mobileRandom: string; mobileStudio: string; menu: string; language: string; languages: string; all: string; generators: string; families: Record<string, string> }> = {
    en: { catalog: 'Catalog', categories: 'Catalog', familiesWord: 'families', random: 'Random', randomTitle: 'Open a random generator', studio: 'Style Studio', mobileRandom: 'Random generator (Surprise me)', mobileStudio: 'Style Studio (Unicode & HD Canvas)', menu: 'Menu', language: 'Language:', languages: 'languages', all: 'All', generators: 'NameForge generators', families: { fantasy: 'Fantasy & Myth', business: 'Business & Projects', creative: 'Creative & Media', innovation: 'Innovation & Tech' } },
    fr: { catalog: 'Catalogue', categories: 'Catalogue', familiesWord: 'familles', random: 'Aléatoire', randomTitle: 'Ouvrir un générateur aléatoire', studio: 'Atelier de style', mobileRandom: 'Générateur aléatoire (Surprenez-moi)', mobileStudio: 'Atelier de style (Unicode et Canvas HD)', menu: 'Menu', language: 'Langue :', languages: 'langues', all: 'Tous', generators: 'générateurs NameForge', families: { fantasy: 'Fantasy et mythes', business: 'Entreprises et projets', creative: 'Création et médias', innovation: 'Innovation et technologie' } },
    es: { catalog: 'Catálogo', categories: 'Catálogo', familiesWord: 'familias', random: 'Aleatorio', randomTitle: 'Abrir un generador aleatorio', studio: 'Estudio de estilo', mobileRandom: 'Generador aleatorio (Sorpréndeme)', mobileStudio: 'Estudio de estilo (Unicode y Canvas HD)', menu: 'Menú', language: 'Idioma:', languages: 'idiomas', all: 'Todos', generators: 'generadores NameForge', families: { fantasy: 'Fantasía y mitos', business: 'Empresas y proyectos', creative: 'Creación y medios', innovation: 'Innovación y tecnología' } },
    de: { catalog: 'Katalog', categories: 'Katalog', familiesWord: 'Familien', random: 'Zufällig', randomTitle: 'Zufälligen Generator öffnen', studio: 'Stil-Studio', mobileRandom: 'Zufälliger Generator (Überrasch mich)', mobileStudio: 'Stil-Studio (Unicode und HD-Canvas)', menu: 'Menü', language: 'Sprache:', languages: 'Sprachen', all: 'Alle', generators: 'NameForge-Generatoren', families: { fantasy: 'Fantasy und Mythen', business: 'Unternehmen und Projekte', creative: 'Kreatives und Medien', innovation: 'Innovation und Technik' } },
    it: { catalog: 'Catalogo', categories: 'Catalogo', familiesWord: 'famiglie', random: 'Casuale', randomTitle: 'Apri un generatore casuale', studio: 'Studio di stile', mobileRandom: 'Generatore casuale (Sorprendimi)', mobileStudio: 'Studio di stile (Unicode e Canvas HD)', menu: 'Menu', language: 'Lingua:', languages: 'lingue', all: 'Tutti', generators: 'generatori NameForge', families: { fantasy: 'Fantasy e miti', business: 'Aziende e progetti', creative: 'Creatività e media', innovation: 'Innovazione e tecnologia' } },
    pt: { catalog: 'Catálogo', categories: 'Catálogo', familiesWord: 'famílias', random: 'Aleatório', randomTitle: 'Abrir um gerador aleatório', studio: 'Estúdio de estilo', mobileRandom: 'Gerador aleatório (Surpreenda-me)', mobileStudio: 'Estúdio de estilo (Unicode e Canvas HD)', menu: 'Menu', language: 'Idioma:', languages: 'idiomas', all: 'Todos', generators: 'geradores NameForge', families: { fantasy: 'Fantasia e mitos', business: 'Empresas e projetos', creative: 'Criação e mídia', innovation: 'Inovação e tecnologia' } },
    nl: { catalog: 'Catalogus', categories: 'Catalogus', familiesWord: 'families', random: 'Willekeurig', randomTitle: 'Open een willekeurige generator', studio: 'Stijlstudio', mobileRandom: 'Willekeurige generator (Verras me)', mobileStudio: 'Stijlstudio (Unicode en HD-canvas)', menu: 'Menu', language: 'Taal:', languages: 'talen', all: 'Alle', generators: 'NameForge-generatoren', families: { fantasy: 'Fantasie en mythes', business: 'Bedrijven en projecten', creative: 'Creativiteit en media', innovation: 'Innovatie en technologie' } },
    pl: { catalog: 'Katalog', categories: 'Katalog', familiesWord: 'rodzin', random: 'Losuj', randomTitle: 'Otwórz losowy generator', studio: 'Studio stylu', mobileRandom: 'Losowy generator (Zaskocz mnie)', mobileStudio: 'Studio stylu (Unicode i HD Canvas)', menu: 'Menu', language: 'Język:', languages: 'języków', all: 'Wszystkie', generators: 'generatory NameForge', families: { fantasy: 'Fantastyka i mitologia', business: 'Firmy i projekty', creative: 'Kreatywność i media', innovation: 'Innowacje i technologia' } },
    ru: { catalog: 'Каталог', categories: 'Каталог', familiesWord: 'семейств', random: 'Случайный', randomTitle: 'Открыть случайный генератор', studio: 'Студия стилей', mobileRandom: 'Случайный генератор (Удиви меня)', mobileStudio: 'Студия стилей (Unicode и HD Canvas)', menu: 'Меню', language: 'Язык:', languages: 'языков', all: 'Все', generators: 'генераторы NameForge', families: { fantasy: 'Фэнтези и мифы', business: 'Бизнес и проекты', creative: 'Творчество и медиа', innovation: 'Инновации и технологии' } },
    ja: { catalog: 'カタログ', categories: 'カタログ', familiesWord: '系統', random: 'ランダム', randomTitle: 'ランダムなジェネレーターを開く', studio: 'スタイルスタジオ', mobileRandom: 'ランダム生成器 (おまかせ)', mobileStudio: 'スタイルスタジオ (Unicode と HD Canvas)', menu: 'メニュー', language: '言語：', languages: '言語', all: 'すべて', generators: 'NameForge ジェネレーター', families: { fantasy: 'ファンタジーと神話', business: 'ビジネスとプロジェクト', creative: '創作とメディア', innovation: 'イノベーションと技術' } },
    ko: { catalog: '카탈로그', categories: '카탈로그', familiesWord: '계열', random: '무작위', randomTitle: '무작위 생성기 열기', studio: '스타일 스튜디오', mobileRandom: '무작위 생성기 (놀라게 해줘)', mobileStudio: '스타일 스튜디오 (Unicode 및 HD Canvas)', menu: '메뉴', language: '언어:', languages: '개 언어', all: '전체', generators: 'NameForge 생성기', families: { fantasy: '판타지와 신화', business: '비즈니스와 프로젝트', creative: '창작과 미디어', innovation: '혁신과 기술' } },
    zh: { catalog: '目录', categories: '目录', familiesWord: '大类', random: '随机', randomTitle: '打开随机生成器', studio: '样式工作室', mobileRandom: '随机生成器（给我惊喜）', mobileStudio: '样式工作室（Unicode 与高清 Canvas）', menu: '菜单', language: '语言：', languages: '种语言', all: '全部', generators: 'NameForge 生成器', families: { fantasy: '奇幻与神话', business: '商业与项目', creative: '创意与媒体', innovation: '创新与科技' } },
    id: { catalog: 'Katalog', categories: 'Katalog', familiesWord: 'rumpun', random: 'Acak', randomTitle: 'Buka generator acak', studio: 'Studio Gaya', mobileRandom: 'Generator acak (Kejutkan saya)', mobileStudio: 'Studio Gaya (Unicode dan Canvas HD)', menu: 'Menu', language: 'Bahasa:', languages: 'bahasa', all: 'Semua', generators: 'generator NameForge', families: { fantasy: 'Fantasi dan mitos', business: 'Bisnis dan proyek', creative: 'Kreativitas dan media', innovation: 'Inovasi dan teknologi' } },
    hi: { catalog: 'कैटलॉग', categories: 'कैटलॉग', familiesWord: 'परिवार', random: 'यादृच्छिक', randomTitle: 'कोई यादृच्छिक जनरेटर खोलें', studio: 'स्टाइल स्टूडियो', mobileRandom: 'यादृच्छिक जनरेटर (मुझे चौंकाएँ)', mobileStudio: 'स्टाइल स्टूडियो (Unicode और HD Canvas)', menu: 'मेनू', language: 'भाषा:', languages: 'भाषाएँ', all: 'सभी', generators: 'NameForge जनरेटर', families: { fantasy: 'फैंटेसी और मिथक', business: 'व्यवसाय और परियोजनाएँ', creative: 'रचनात्मकता और मीडिया', innovation: 'नवाचार और तकनीक' } },
    ar: { catalog: 'الفهرس', categories: 'الفهرس', familiesWord: 'عائلات', random: 'عشوائي', randomTitle: 'افتح مولّدًا عشوائيًا', studio: 'استوديو الأنماط', mobileRandom: 'مولّد عشوائي (فاجئني)', mobileStudio: 'استوديو الأنماط (Unicode وCanvas عالي الدقة)', menu: 'القائمة', language: 'اللغة:', languages: 'لغات', all: 'الكل', generators: 'مولدات NameForge', families: { fantasy: 'الخيال والأساطير', business: 'الأعمال والمشاريع', creative: 'الإبداع والإعلام', innovation: 'الابتكار والتقنية' } },
    tr: { catalog: 'Katalog', categories: 'Katalog', familiesWord: 'aile', random: 'Rastgele', randomTitle: 'Rastgele oluşturucu aç', studio: 'Stil Stüdyosu', mobileRandom: 'Rastgele oluşturucu (Şaşırt beni)', mobileStudio: 'Stil Stüdyosu (Unicode ve HD Canvas)', menu: 'Menü', language: 'Dil:', languages: 'dil', all: 'Tümü', generators: 'NameForge oluşturucuları', families: { fantasy: 'Fantastik ve mitler', business: 'İşletmeler ve projeler', creative: 'Yaratıcılık ve medya', innovation: 'Yenilik ve teknoloji' } },
  };
  const canonicalLang = resolveCanonicalLocale(settings.language);
  const navText = navCopy[canonicalLanguage(canonicalLang)] || navCopy.en;
  const isCatalogActive =
    currentView === 'categories' ||
    currentView === 'generator-detail' ||
    currentView === 'catalog-generator';

  const updateCount = () => {
    const list = getSavedNames();
    setSavedCount(list.length);
  };

  useEffect(() => {
    updateCount();
    const unsubStorage = subscribeToStorage(updateCount);
    const unsubSettings = subscribeToSettings((s) => setSettings(s));
    return () => {
      unsubStorage();
      unsubSettings();
    };
  }, []);

  // Close transient navigation panels after route changes and support keyboard dismissal.
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentView]);

  useEffect(() => {
    const handleNavigationKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleNavigationKey);
    return () => window.removeEventListener('keydown', handleNavigationKey);
  }, []);

  const [dismissedFallbackFor, setDismissedFallbackFor] = useState<string | null>(null);
  const currentLangMeta = getLocaleEntry(settings.language);
  const activeDir = resolveLocaleDirection(settings.language);
  const showFallbackNotice = isFallbackUiLocale(settings.language) && dismissedFallbackFor !== settings.language;
  const reviewLabels = getLanguageReviewUiLabels(settings.language);

  const handleDownloadFallbackReview = async () => {
    const { buildNativeReviewPack, formatNativeReviewMarkdown } = await import('../i18n/nativeReviewExport');
    const pack = buildNativeReviewPack(settings.language);
    const md = formatNativeReviewMarkdown(pack);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `nameforge-review-${settings.language}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      {showSettingsModal && (
        <Suspense fallback={null}>
          <SettingsModal
            onClose={() => setShowSettingsModal(false)}
            onSettingsChanged={(s) => setSettings(s)}
          />
        </Suspense>
      )}

      {showLangModal && (
        <Suspense fallback={null}>
          <LanguageSelectorModal
            isOpen={showLangModal}
            onClose={() => setShowLangModal(false)}
            onLanguageSelected={() => {
              setSettings(getAppSettings());
            }}
          />
        </Suspense>
      )}

      <header
        lang={settings.language}
        dir={activeDir}
        className="nf-site-header nf-navigation-shell sticky top-0 z-40 border-b border-[var(--nf-border)] bg-[var(--nf-page-bg)]/94 backdrop-blur-md transition-colors"
      >
        <div className="nf-container min-h-[4.25rem] flex items-center justify-between gap-2 sm:gap-4">
          {/* Brand Logo */}
          <button
            onClick={() => {
              onNavigate('home');
              setMobileMenuOpen(false);
            }}
            className="cursor-pointer text-start focus:outline-none py-1 min-w-0 shrink"
            aria-label={`NameForge ${t.home}`}
          >
            <Logo size="lg" />
          </button>

          {/* Desktop Primary Nav */}
          <nav aria-label={getShellLabels(settings.language).mainNavigation} className="nf-desktop-navigation hidden lg:flex items-center gap-6">
            <button
              onClick={() => onNavigate('home')}
              aria-current={currentView === 'home' ? 'page' : undefined}
              className={`nf-nav-link text-sm font-semibold py-1.5 transition cursor-pointer whitespace-nowrap ${
                currentView === 'home'
                  ? 'text-[var(--nf-ink)] border-b-2 border-[var(--nf-accent)]'
                  : 'text-[var(--nf-muted)] hover:text-[var(--nf-ink)] border-b-2 border-transparent'
              }`}
            >
              {t.home}
            </button>

            {/* Direct 3,500 Catalog link */}
            <button
              onClick={() => onNavigate('categories')}
              aria-current={isCatalogActive ? 'page' : undefined}
              className={`nf-nav-link text-sm font-semibold py-1.5 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                isCatalogActive
                  ? 'text-[var(--nf-ink)] border-b-2 border-[var(--nf-accent)]'
                  : 'text-[var(--nf-muted)] hover:text-[var(--nf-ink)] border-b-2 border-transparent'
              }`}
            >
              <span>{navText.categories}</span>
              <span className="font-mono text-[11px] font-semibold text-[var(--nf-subtle)] tabular-nums">
                {CATALOG_MANIFEST.totalCategories.toLocaleString(canonicalLang)}
              </span>
            </button>

            {/* Unified Creative Studio */}
            <button
              onClick={() => onNavigate('creative-studio')}
              aria-current={currentView === 'creative-studio' ? 'page' : undefined}
              className={`nf-nav-link text-sm font-semibold py-1.5 flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap ${
                currentView === 'creative-studio'
                  ? 'text-[var(--nf-ink)] border-b-2 border-[var(--nf-accent)]'
                  : 'text-[var(--nf-muted)] hover:text-[var(--nf-ink)] border-b-2 border-transparent'
              }`}
            >
              <span>{navText.studio}</span>
            </button>

            {/* My Names with Live Counter */}
            <button
              onClick={() => onNavigate('my-names')}
              aria-current={currentView === 'my-names' ? 'page' : undefined}
              className={`nf-nav-link text-sm font-semibold py-1.5 flex items-center gap-2 transition cursor-pointer whitespace-nowrap ${
                currentView === 'my-names'
                  ? 'text-[var(--nf-ink)] border-b-2 border-[var(--nf-accent)]'
                  : 'text-[var(--nf-muted)] hover:text-[var(--nf-ink)] border-b-2 border-transparent'
              }`}
            >
              <span>{t.myNames}</span>
              {savedCount > 0 && (
                <span className="px-1.5 py-0.5 text-[11px] font-mono font-bold bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] rounded-[var(--nf-radius-sm)] tabular-nums leading-none">
                  {savedCount}
                </span>
              )}
            </button>
          </nav>

          {/* Right Header Tools (Random, Language, Settings) */}
          <div className="nf-header-tools hidden lg:flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                void pickRandomCatalogCategory().then((picked) => {
                  onNavigate('generator-detail', picked.linkedGeneratorId || picked.id);
                });
              }}
              className="h-9 px-3 rounded-[var(--nf-radius-md)] bg-[var(--nf-surface)] hover:bg-[var(--nf-surface-muted)] border border-[var(--nf-border)] hover:border-[var(--nf-border-strong)] text-xs font-semibold text-[var(--nf-ink)] transition flex items-center gap-1.5 cursor-pointer"
              title={navText.randomTitle}
            >
              <Dices className="w-3.5 h-3.5 text-[var(--nf-accent-ink)]" aria-hidden="true" />
              <span>{navText.random}</span>
            </button>

            <button
              onClick={() => setShowLangModal(true)}
              className="h-9 px-3 rounded-[var(--nf-radius-md)] bg-[var(--nf-surface)] hover:bg-[var(--nf-surface-muted)] border border-[var(--nf-border)] hover:border-[var(--nf-border-strong)] text-xs font-semibold text-[var(--nf-ink)] flex items-center gap-2 transition cursor-pointer"
              title={getShellLabels(settings.language).changeLanguageTitle.replace('{count}', String(SUPPORTED_LANGUAGES.length))}
              aria-label={getShellLabels(settings.language).changeLanguage}
            >
              <Globe className="w-3.5 h-3.5 text-[var(--nf-secondary-ink)]" aria-hidden="true" />
              <span className="nf-bidi-ltr font-mono uppercase text-[11px] font-bold text-[var(--nf-muted)]">{currentLangMeta.code}</span>
              <span dir={currentLangMeta.dir} className="hidden 2xl:inline nf-bidi-isolate">{currentLangMeta.native}</span>
              {isFallbackUiLocale(settings.language) && (
                <span className="nf-bidi-ltr font-mono text-[10px] font-bold text-[var(--nf-warning)]">
                  EN
                </span>
              )}
            </button>

            <button
              onClick={() => setShowSettingsModal(true)}
              className="w-9 h-9 rounded-[var(--nf-radius-md)] bg-[var(--nf-surface)] hover:bg-[var(--nf-surface-muted)] border border-[var(--nf-border)] hover:border-[var(--nf-border-strong)] flex items-center justify-center text-[var(--nf-ink)] transition cursor-pointer"
              title={t.settings}
              aria-label={t.settings}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="nf-navigation-actions flex lg:hidden items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              onClick={() => setShowLangModal(true)}
              className="h-9 px-2.5 rounded-[var(--nf-radius-md)] bg-[var(--nf-surface)] border border-[var(--nf-border)] flex items-center gap-1.5 text-xs font-bold text-[var(--nf-ink)] cursor-pointer"
              aria-label={getShellLabels(settings.language).changeLanguage}
            >
              <Globe className="w-4 h-4 text-[var(--nf-secondary-ink)]" aria-hidden="true" />
              <span className="font-mono uppercase">{currentLangMeta.code}</span>
            </button>

            <button
              onClick={() => setShowSettingsModal(true)}
              className="w-9 h-9 rounded-[var(--nf-radius-md)] bg-[var(--nf-surface)] border border-[var(--nf-border)] flex items-center justify-center text-[var(--nf-ink)] cursor-pointer"
              aria-label={t.settings}
            >
              <Settings className="w-4 h-4" />
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="nameforge-mobile-menu"
              className="w-9 h-9 rounded-[var(--nf-radius-md)] bg-[var(--nf-surface)] border border-[var(--nf-border)] flex items-center justify-center text-[var(--nf-ink)] cursor-pointer"
              aria-label={navText.menu}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <nav
            id="nameforge-mobile-menu"
            aria-label={getShellLabels(settings.language).mainNavigation}
            className="nf-mobile-navigation lg:hidden border-t border-[var(--nf-border)] bg-[var(--nf-surface)] px-4 pt-3 pb-6 space-y-1.5"
          >
            <button
              onClick={() => {
                onNavigate('home');
                setMobileMenuOpen(false);
              }}
              aria-current={currentView === 'home' ? 'page' : undefined}
              className={`nf-mobile-nav-link w-full text-start py-2.5 px-3 rounded-[var(--nf-radius-md)] text-sm font-semibold transition cursor-pointer border ${
                currentView === 'home'
                  ? 'bg-[var(--nf-primary-soft)] text-[var(--nf-ink)] border-[var(--nf-primary)]'
                  : 'border-transparent text-[var(--nf-muted)] hover:bg-[var(--nf-surface-muted)] hover:text-[var(--nf-ink)]'
              }`}
            >
              {t.home}
            </button>

            <button
              onClick={() => {
                onNavigate('categories');
                setMobileMenuOpen(false);
              }}
              aria-current={isCatalogActive ? 'page' : undefined}
              className={`nf-mobile-nav-link w-full text-start py-2.5 px-3 rounded-[var(--nf-radius-md)] text-sm font-semibold transition flex items-center justify-between cursor-pointer border ${
                isCatalogActive
                  ? 'bg-[var(--nf-primary-soft)] text-[var(--nf-ink)] border-[var(--nf-primary)]'
                  : 'border-transparent text-[var(--nf-muted)] hover:bg-[var(--nf-surface-muted)] hover:text-[var(--nf-ink)]'
              }`}
            >
              <span>{`${navText.categories} (${CATALOG_MANIFEST.familyCount} ${navText.familiesWord})`}</span>
              <span className="text-xs font-mono bg-[var(--nf-surface-muted)] border border-[var(--nf-border)] text-[var(--nf-ink)] px-2 py-0.5 rounded-[var(--nf-radius-sm)] font-bold tabular-nums">
                {CATALOG_MANIFEST.totalCategories.toLocaleString(canonicalLang)}
              </span>
            </button>

            <button
              onClick={() => {
                onNavigate('creative-studio');
                setMobileMenuOpen(false);
              }}
              aria-current={currentView === 'creative-studio' ? 'page' : undefined}
              className={`nf-mobile-nav-link w-full text-start py-2.5 px-3 rounded-[var(--nf-radius-md)] text-sm font-semibold transition flex items-center gap-2 cursor-pointer border ${
                currentView === 'creative-studio'
                  ? 'bg-[var(--nf-primary-soft)] text-[var(--nf-ink)] border-[var(--nf-primary)]'
                  : 'border-transparent text-[var(--nf-muted)] hover:bg-[var(--nf-surface-muted)] hover:text-[var(--nf-ink)]'
              }`}
            >
              <span>{navText.studio}</span>
            </button>

            <button
              onClick={() => {
                onNavigate('my-names');
                setMobileMenuOpen(false);
              }}
              aria-current={currentView === 'my-names' ? 'page' : undefined}
              className={`nf-mobile-nav-link w-full text-start py-2.5 px-3 rounded-[var(--nf-radius-md)] text-sm font-semibold transition flex items-center justify-between cursor-pointer border ${
                currentView === 'my-names'
                  ? 'bg-[var(--nf-primary-soft)] text-[var(--nf-ink)] border-[var(--nf-primary)]'
                  : 'border-transparent text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)]'
              }`}
            >
              <span>{t.myNames}</span>
              {savedCount > 0 && (
                <span className="text-xs font-mono bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] px-2 py-0.5 rounded-[var(--nf-radius-sm)] font-bold tabular-nums">
                  {savedCount}
                </span>
              )}
            </button>

            <div className="pt-2 mt-2 border-t border-[var(--nf-border)] space-y-1">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  void pickRandomCatalogCategory().then((picked) => {
                    onNavigate('generator-detail', picked.linkedGeneratorId || picked.id);
                  });
                }}
                className="w-full text-start py-2.5 px-3 rounded-[var(--nf-radius-md)] text-sm font-semibold text-[var(--nf-accent-ink)] hover:bg-[var(--nf-surface-muted)] flex items-center gap-2 cursor-pointer"
              >
                <Dices className="w-4 h-4" aria-hidden="true" />
                <span>{navText.mobileRandom}</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setShowLangModal(true);
                }}
                className="w-full text-start py-2.5 px-3 rounded-[var(--nf-radius-md)] text-sm font-semibold text-[var(--nf-muted)] hover:text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] flex items-center justify-between cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[var(--nf-secondary-ink)]" aria-hidden="true" />
                  <span>{navText.language} {currentLangMeta.native}</span>
                </span>
                <span className="text-xs text-[var(--nf-subtle)] font-semibold">
                  {SUPPORTED_LANGUAGES.length} {navText.languages}
                </span>
              </button>
            </div>
          </nav>
        )}

        {/* Subtle English-fallback transparency banner */}
        {showFallbackNotice && (
          <div
            data-testid="fallback-language-notice"
            className="border-t border-[var(--nf-warning-border)] bg-[var(--nf-warning-bg)] text-[var(--nf-ink)] text-xs"
          >
            <div className="nf-container py-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-start sm:items-center gap-2 min-w-0 flex-1 basis-60">
                <Info className="w-3.5 h-3.5 mt-0.5 sm:mt-0 text-[var(--nf-warning)] shrink-0" aria-hidden="true" />
                <span className="font-medium leading-snug">
                  <strong dir={activeDir} className="nf-bidi-isolate">{currentLangMeta.native}</strong>
                  {' · '}
                  <span dir="auto" className="nf-bidi-isolate">
                    {reviewLabels.fallbackBannerTitle}
                    {activeDir === 'rtl' ? ' (RTL)' : ''}
                  </span>
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadFallbackReview}
                  className="px-2.5 py-1 rounded-[var(--nf-radius-sm)] border border-[var(--nf-warning-border)] bg-[var(--nf-surface)] hover:bg-[var(--nf-surface-muted)] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Download className="w-3 h-3" aria-hidden="true" />
                  <span>{reviewLabels.downloadReviewBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowLangModal(true)}
                  className="px-2.5 py-1 rounded-[var(--nf-radius-sm)] bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] text-[11px] font-semibold cursor-pointer hover:opacity-90"
                >
                  {reviewLabels.switchLanguageBtn}
                </button>
                <button
                  type="button"
                  onClick={() => setDismissedFallbackFor(settings.language)}
                  className="p-1 rounded-[var(--nf-radius-sm)] hover:bg-[var(--nf-surface)] text-[var(--nf-muted)] cursor-pointer"
                  aria-label={getLanguageModalLabels(settings.language).close}
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
};
