import React, { lazy, Suspense, useState, useEffect } from 'react';
import { useGeneratorLocalization } from './hooks/useGeneratorLocalization';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
const loadHomeView = () => import('./views/HomeView').then((module) => ({ default: module.HomeView }));
const loadGeneratorDetailView = () => import('./views/GeneratorDetailView').then((module) => ({ default: module.GeneratorDetailView }));
const loadMyNamesView = () => import('./views/MyNamesView').then((module) => ({ default: module.MyNamesView }));
const loadCreativeStudioView = () => import('./views/CreativeStudioView').then((module) => ({ default: module.CreativeStudioView }));
const loadCatalogExplorerView = () => import('./views/CatalogExplorerView').then((module) => ({ default: module.CatalogExplorerView }));
const loadCatalogGeneratorPageView = () => import('./views/CatalogGeneratorPageView').then((module) => ({ default: module.CatalogGeneratorPageView }));

const HomeView = lazy(loadHomeView);
const GeneratorDetailView = lazy(loadGeneratorDetailView);
const MyNamesView = lazy(loadMyNamesView);
const CreativeStudioView = lazy(loadCreativeStudioView);
const CatalogExplorerView = lazy(loadCatalogExplorerView);
const CatalogGeneratorPageView = lazy(loadCatalogGeneratorPageView);
import { GeneratorId } from './types';
import { GENERATORS_METADATA, ALL_GENERATORS_LIST } from './data/generators';
import { CATALOG_FAMILIES_BY_ID } from './data/catalog/families/familiesData';
import { CatalogCategory, CatalogFamilyId } from './data/catalog/catalogTypes';
import { CATALOG_MANIFEST } from './data/catalog/catalogManifest';
import { applySettingsToDOM, getAppSettings, subscribeToSettings } from './services/settings';
import { resolveLocaleDirection } from './i18n/localeRegistry';
import { getShellLabels } from './i18n/shell';
import { getOpenGraphLocale, getSeoDescription, setMetaContent } from './i18n/seoMetadata';
import { CreativeStudioTransferContext } from './types/nameInsight';
import { scrollToTop } from './utils/motion';
import { stripAppBasePath, withAppBasePath } from './utils/sitePath';
import './styles/animated-headings.css';

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export const App: React.FC = () => {
  const { title: getLocalizedGeneratorTitle, shortTitle: getLocalizedGeneratorShortTitle, description: getLocalizedGeneratorDescription } = useGeneratorLocalization();
  const [currentView, setCurrentView] = useState<string>('home');
  const [currentGenerator, setCurrentGenerator] = useState<GeneratorId>('fantasy');
  const [currentCatalogId, setCurrentCatalogId] = useState<string | null>(null);
  const [currentCatalogMeta, setCurrentCatalogMeta] = useState<CatalogCategory | null>(null);
  const [catalogFamily, setCatalogFamily] = useState<CatalogFamilyId | 'all'>('all');
  const [styleStudioText, setStyleStudioText] = useState<string>('NameForge');
  const [studioContext, setStudioContext] = useState<CreativeStudioTransferContext | undefined>(undefined);
  const [settings, setSettings] = useState(getAppSettings());

  // Initialize and subscribe to settings
  useEffect(() => {
    const initialSettings = getAppSettings();
    applySettingsToDOM(initialSettings);

    const unsub = subscribeToSettings((s) => {
      setSettings(s);
      applySettingsToDOM(s);
    });

    // Keep the "system" theme in sync when the operating system theme changes.
    const media = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;
    const handleSystemThemeChange = () => {
      const current = getAppSettings();
      if (current.theme === 'system') {
        applySettingsToDOM(current);
      }
    };

    media?.addEventListener?.('change', handleSystemThemeChange);
    // Compatibility with older browsers that expose the legacy listener API.
    if (media && !media.addEventListener) {
      media.addListener(handleSystemThemeChange);
    }

    return () => {
      unsub();
      media?.removeEventListener?.('change', handleSystemThemeChange);
      if (media && !media.removeEventListener) {
        media.removeListener(handleSystemThemeChange);
      }
    };
  }, []);

  // Resolve both clean browser paths and legacy hash links.
  const parseLocation = () => {
    const routeOverride = new URLSearchParams(window.location.search).get('__route');
    if (routeOverride) {
      const params = new URLSearchParams(window.location.search);
      params.delete('__route');
      const query = params.toString();
      const cleanRoute = '/' + routeOverride.replace(/^\/+/, '');
      window.history.replaceState(null, '', withAppBasePath(cleanRoute) + (query ? '?' + query : ''));
    }
    const legacyHash = window.location.hash;
    if (legacyHash.startsWith('#/')) {
      const rawRoute = legacyHash.slice(2);
      const [rawPath, rawQuery = ''] = rawRoute.split('?');
      const normalized = (rawPath || '').replace(/^\/+|\/+$/g, '');
      const aliases: Record<string, string> = {
        '': '/',
        faq: '/',
        catalog: '/categories',
        catalogue: '/categories',
        generators: '/categories',
        'all-name-generators': '/categories',
        'my-names': '/my-names',
        'style-studio': '/creative-studio/text-styles',
        'atelier-style': '/creative-studio/text-styles',
        'text-styler': '/creative-studio/text-styles',
        'text-art-studio': '/creative-studio/symbols-art',
        'symbols-text-art': '/creative-studio/symbols-art',
        'symboles-text-art': '/creative-studio/symbols-art',
        'bio-caption-studio': '/creative-studio/bio-caption',
        'bio-studio': '/creative-studio/bio-caption',
        'caption-studio': '/creative-studio/bio-caption',
        'username-designer': '/creative-studio/username',
        'username-generator': '/creative-studio/username',
        'pseudo-generator': '/creative-studio/username',
        'creative-studio': '/creative-studio/text-styles',
      };
      let targetPath = aliases[normalized] || (normalized.startsWith('catalog/') || normalized.startsWith('catalogue/')
        ? '/categories'
        : normalized ? '/' + normalized : '/');
      const params = new URLSearchParams(window.location.search);
      new URLSearchParams(rawQuery).forEach((value, key) => params.set(key, value));
      const query = params.toString();
      window.history.replaceState(null, '', withAppBasePath(targetPath) + (query ? '?' + query : ''));
    }

    const pathname = stripAppBasePath(window.location.pathname).replace(/\/+$/, '') || '/';
    const route = pathname.replace(/^\/+/, '');

    if (!route) {
      setCurrentView('home');
      return;
    }
    if (
      route === 'generators' ||
      route === 'all-name-generators' ||
      route === 'catalog' ||
      route === 'catalogue' ||
      route.startsWith('catalog/') ||
      route.startsWith('catalogue/')
    ) {
      window.history.replaceState(null, '', withAppBasePath('/categories'));
      setCatalogFamily('all');
      setCurrentView('categories');
      return;
    }
    if (route === 'categories' || route.startsWith('categories/')) {
      const requestedFamily = route.startsWith('categories/')
        ? decodeURIComponent(route.slice('categories/'.length)).split('/')[0]
        : '';
      if (requestedFamily && CATALOG_FAMILIES_BY_ID[requestedFamily as CatalogFamilyId]) {
        setCatalogFamily(requestedFamily as CatalogFamilyId);
      } else {
        setCatalogFamily('all');
      }
      setCurrentView('categories');
      return;
    }
    if (route === 'my-names') {
      setCurrentView('my-names');
      return;
    }
    if (route === 'creative-studio' || route.startsWith('creative-studio/')) {
      setCurrentView('creative-studio');
      return;
    }
    if (route.startsWith('generator/')) {
      let generatorId = route.slice('generator/'.length);
      try { generatorId = decodeURIComponent(generatorId); } catch { /* Keep the original route segment. */ }
      if (GENERATORS_METADATA[generatorId as GeneratorId]) {
        setCurrentGenerator(generatorId as GeneratorId);
        setCurrentCatalogId(null);
        setCurrentCatalogMeta(null);
        setCurrentView('generator-detail');
        return;
      }
      if (generatorId) {
        setCurrentCatalogId(generatorId);
        setCurrentView('catalog-generator');
        return;
      }
    }

    // Preserve older descriptive generator paths where they match a known ID.
    const legacyGeneratorId = route.replace(/-name-generator$/, '') as GeneratorId;
    if (GENERATORS_METADATA[legacyGeneratorId]) {
      setCurrentGenerator(legacyGeneratorId);
      setCurrentView('generator-detail');
      return;
    }

    setCurrentView('home');
  };

  useEffect(() => {
    parseLocation();
    window.addEventListener('popstate', parseLocation);
    const handleCustomNav = (e: Event) => {
      const detail = (e as CustomEvent<{
        view?: string;
        name?: string;
        generatorId?: GeneratorId | string;
        studioContext?: CreativeStudioTransferContext;
      }>).detail;
      if (detail?.view) {
        handleNavigate(detail.view, detail.name || detail.generatorId, detail.studioContext);
      }
    };
    window.addEventListener('nameforge:navigate', handleCustomNav);
    return () => {
      window.removeEventListener('popstate', parseLocation);
      window.removeEventListener('nameforge:navigate', handleCustomNav);
    };
  }, []);

  // Preload core view chunks during browser idle time so route switching feels instantaneous and synchronized.
  useEffect(() => {
    const preload = () => {
      void loadCatalogExplorerView();
      void loadCatalogGeneratorPageView();
      void loadCreativeStudioView();
      void loadMyNamesView();
      void loadGeneratorDetailView();
    };
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof w.requestIdleCallback === 'function') {
      const idleId = w.requestIdleCallback(preload, { timeout: 1500 });
      return () => w.cancelIdleCallback?.(idleId);
    }
    const timer = window.setTimeout(preload, 900);
    return () => window.clearTimeout(timer);
  }, []);

  const handleNavigate = (
    view: string,
    generatorId?: GeneratorId | string,
    transferContext?: CreativeStudioTransferContext
  ) => {
    if (view === 'home') {
      window.history.pushState(null, '', withAppBasePath('/'));
      setCurrentView('home');
      scrollToTop();
    } else if (view === 'generators' || view === 'catalog' || view === 'catalogue' || view === 'categories') {
      const nextFam =
        typeof generatorId === 'string' && CATALOG_FAMILIES_BY_ID[generatorId as CatalogFamilyId]
          ? (generatorId as CatalogFamilyId)
          : 'all';
      setCatalogFamily(nextFam);
      window.history.pushState(
        null,
        '',
        withAppBasePath(nextFam === 'all' ? '/categories' : '/categories/' + encodeURIComponent(nextFam))
      );
      setCurrentView('categories');
      scrollToTop();
    } else if (view === 'my-names') {
      window.history.pushState(null, '', withAppBasePath('/my-names'));
      setCurrentView('my-names');
      scrollToTop();
    } else if (['creative-studio', 'style-studio', 'text-art-studio', 'bio-caption-studio', 'username-designer'].includes(view)) {
      const tab = view === 'style-studio' ? 'text-styles'
        : view === 'username-designer' ? 'username'
        : view === 'bio-caption-studio' ? 'bio-caption'
        : view === 'text-art-studio' ? 'symbols-art' : 'text-styles';
      if (transferContext) {
        setStudioContext(transferContext);
        setStyleStudioText(transferContext.name);
      } else if (view === 'style-studio' && generatorId) {
        setStudioContext(undefined);
        setStyleStudioText(String(generatorId));
      }
      window.history.pushState(null, '', withAppBasePath('/creative-studio/' + tab));
      setCurrentView('creative-studio');
      scrollToTop();
    } else if (view === 'generator-detail' && generatorId) {
      const targetId = String(generatorId);
      window.history.pushState(null, '', withAppBasePath('/generator/' + encodeURIComponent(targetId)));
      if (GENERATORS_METADATA[targetId as GeneratorId]) {
        setCurrentGenerator(targetId as GeneratorId);
        setCurrentCatalogId(null);
        setCurrentCatalogMeta(null);
        setCurrentView('generator-detail');
      } else {
        setCurrentCatalogId(targetId);
        setCurrentCatalogMeta(null);
        setCurrentView('catalog-generator');
      }
      scrollToTop();
    }
  };

  // Keep the browser's language and reading direction synchronized with the selected language.
  useEffect(() => {
    document.documentElement.lang = settings.language;
    document.documentElement.dir = resolveLocaleDirection(settings.language);
  }, [settings.language]);

  // Keep canonical metadata synchronized when the user navigates with browser history.
  useEffect(() => {
    const syncCanonical = () => {
      const canonicalUrl = new URL(window.location.pathname, window.location.origin).href;
      const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (canonicalLink) canonicalLink.href = canonicalUrl;
      setMetaContent('meta[property="og:url"]', canonicalUrl);
    };
    window.addEventListener('popstate', syncCanonical);
    return () => window.removeEventListener('popstate', syncCanonical);
  }, []);

  // Keep browser and social metadata synchronized with the active view and language.
  // GitHub Pages serves a client-rendered app; crawlers that do not execute JavaScript
  // will still see the safe default metadata from index.html.
  useEffect(() => {
    const labels = getShellLabels(settings.language);
    const activeCatalogFamilyMeta =
      currentView === 'categories' && catalogFamily !== 'all'
        ? CATALOG_FAMILIES_BY_ID[catalogFamily]
        : undefined;
    const isFrUi = settings.language === 'fr';
    const catalogCountLabel = CATALOG_MANIFEST.totalCategories.toLocaleString(isFrUi ? 'fr-FR' : 'en-US');
    const titles: Record<string, string> = {
      home: `NameForge — ${catalogCountLabel} ${labels.pageTitles.home}`,
      categories: activeCatalogFamilyMeta
        ? `${isFrUi ? activeCatalogFamilyMeta.name : activeCatalogFamilyMeta.name_en} — ${isFrUi ? 'Catégories' : 'Categories'} | NameForge`
        : `${catalogCountLabel} ${isFrUi ? `Catégories en ${CATALOG_MANIFEST.familyCount} familles` : `Categories across ${CATALOG_MANIFEST.familyCount} families`} — NameForge`,
      'my-names': `${labels.pageTitles.myNames} — NameForge`,
      'creative-studio': `${labels.pageTitles.styleStudio} — NameForge`,
    };
    const generatorMeta = currentView === 'generator-detail' ? GENERATORS_METADATA[currentGenerator] : undefined;
    const generatorTitle = generatorMeta
      ? getLocalizedGeneratorTitle(currentGenerator, settings.language, generatorMeta.title)
      : labels.pageTitles.generator;
    const catalogGenTitle =
      currentView === 'catalog-generator' && currentCatalogMeta
        ? isFrUi
          ? currentCatalogMeta.name
          : currentCatalogMeta.name_en
        : labels.pageTitles.generator;
    const title = currentView === 'generator-detail'
      ? `${generatorTitle} | NameForge`
      : currentView === 'catalog-generator'
      ? `${catalogGenTitle} | NameForge`
      : titles[currentView] || 'NameForge';
    const description =
      currentView === 'catalog-generator' && currentCatalogMeta
        ? isFrUi
          ? currentCatalogMeta.description
          : currentCatalogMeta.description_en
        : currentView === 'categories'
        ? activeCatalogFamilyMeta
          ? isFrUi
            ? activeCatalogFamilyMeta.description
            : activeCatalogFamilyMeta.description_en
          : isFrUi
          ? `Explorez les ${CATALOG_MANIFEST.activeTotal.toLocaleString('fr-FR')} générateurs de noms actifs NameForge répartis en ${CATALOG_MANIFEST.familyCount} familles et ${CATALOG_MANIFEST.subfamilyCount} sous-familles, disponibles dans 16 langues officielles (dont ${ALL_GENERATORS_LIST.length} studios complets dédiés).`
          : `Explore NameForge's ${CATALOG_MANIFEST.activeTotal.toLocaleString('en-US')} live name generators across ${CATALOG_MANIFEST.familyCount} families and ${CATALOG_MANIFEST.subfamilyCount} subfamilies in 16 official languages (including ${ALL_GENERATORS_LIST.length} dedicated full studios).`
        : getSeoDescription(
            (currentView === 'creative-studio' ? 'style-studio' : currentView === 'catalog-generator' ? 'generator-detail' : currentView) as
              | 'home'
              | 'categories'
              | 'my-names'
              | 'style-studio'
              | 'generator-detail',
            settings.language,
            currentView === 'creative-studio' ? labels.pageTitles.styleStudio : currentView === 'catalog-generator' ? catalogGenTitle : generatorTitle
          );

    document.title = title;
    const canonicalUrl = new URL(window.location.pathname, window.location.origin).href;
    const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalLink) canonicalLink.href = canonicalUrl;
    setMetaContent('meta[property="og:url"]', canonicalUrl);
    setMetaContent('meta[name="description"]', description);
    setMetaContent('meta[property="og:title"]', title);
    setMetaContent('meta[property="og:description"]', description);
    setMetaContent('meta[property="og:locale"]', getOpenGraphLocale(settings.language));
    setMetaContent('meta[name="twitter:title"]', title);
    setMetaContent('meta[name="twitter:description"]', description);

    // Send one page_view for the initial route and each client-side navigation.
    window.gtag?.('event', 'page_view', {
      page_title: document.title,
      page_location: window.location.href,
      page_path: window.location.pathname + window.location.search,
    });
  }, [currentView, currentGenerator, currentCatalogMeta, catalogFamily, settings.language, getLocalizedGeneratorTitle]);

  return (
    <div className="nf-app-shell min-h-screen flex flex-col font-sans transition-colors duration-200">
      {/* Accessibility Skip Link */}
      <button
        type="button"
        onClick={() => document.getElementById('main-content')?.focus()}
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-[var(--nf-primary)] focus:text-[var(--nf-primary-ink)] focus:rounded-[var(--nf-radius-md)] focus:shadow-lg focus:outline-none"
      >
        {getShellLabels(settings.language).skipToMain}
      </button>

      <Navbar
        currentView={currentView}
        currentGenerator={currentView === 'generator-detail' ? currentGenerator : undefined}
        onNavigate={handleNavigate}
      />

      <main id="main-content" className="nf-site-main flex-1 focus:outline-none" tabIndex={-1}>
        <Suspense
          fallback={
            <div className="flex min-h-[40vh] items-center justify-center px-6" role="status" aria-live="polite">
              <span className="text-sm font-medium text-[var(--nf-muted)]">{getShellLabels(settings.language).loading}</span>
            </div>
          }
        >
          <div
            key={`${currentView}:${currentView === 'generator-detail' ? currentGenerator : currentView === 'catalog-generator' ? currentCatalogId || '' : currentView === 'categories' ? catalogFamily : ''}`}
            className="nf-page-transition"
          >
            {currentView === 'home' && <HomeView onNavigate={handleNavigate} />}
            {currentView === 'categories' && (
              <CatalogExplorerView onNavigate={handleNavigate} initialFamily={catalogFamily} />
            )}
            {currentView === 'generator-detail' && (
              <GeneratorDetailView generatorId={currentGenerator} onNavigate={handleNavigate} />
            )}
            {currentView === 'catalog-generator' && currentCatalogId && (
              <CatalogGeneratorPageView
                categoryId={currentCatalogId}
                onNavigate={handleNavigate}
                onMetaLoaded={setCurrentCatalogMeta}
              />
            )}
            {currentView === 'my-names' && <MyNamesView onNavigate={handleNavigate} />}
            {currentView === 'creative-studio' && (
              <CreativeStudioView
                onNavigate={handleNavigate}
                initialText={styleStudioText}
                initialContext={studioContext}
              />
            )}
          </div>
        </Suspense>
      </main>

      <Footer onNavigate={handleNavigate} currentView={currentView} />
    </div>
  );
};

export default App;
