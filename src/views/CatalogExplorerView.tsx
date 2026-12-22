import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  ExternalLink,
  Filter,
  Globe,
  Layers,
  Search,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  CatalogCategory,
  CatalogFamily,
  CatalogFamilyId,
  CatalogPriority,
  CatalogStatus,
  HistoricalBasis,
} from '../data/catalog/catalogTypes';
import {
  CATALOG_FAMILIES,
  CATALOG_FAMILIES_BY_ID,
} from '../data/catalog/families/familiesData';
import { CATALOG_MANIFEST } from '../data/catalog/catalogManifest';
import {
  loadAllCatalogCategories,
  loadCatalogFamily,
} from '../data/catalog/catalogDataLoader';
import {
  collectDistinctNameTypes,
  filterAndSortCatalog,
  getCategoryAudience,
  getCategoryDisplayDescription,
  getCategoryDisplayName,
  getCategoryIdeas,
  getCategoryNameTypes,
  getSimilarCategories,
} from '../data/catalog/catalogIndex';
import { GeneratorGlyph } from '../components/GeneratorGlyph';
import { GENERATORS_METADATA } from '../data/generators';
import { useGeneratorLocalization } from '../hooks/useGeneratorLocalization';
import { getAppSettings, subscribeToSettings } from '../services/settings';
import { getTextDirection } from '../utils/locale';
import { GeneratorId, LanguageCode } from '../types';
import { generateCatalogCategoryNames, type CatalogGenerationLanguage } from '../services/catalogNameGenerator';

interface CatalogExplorerViewProps {
  onNavigate: (view: string, target?: GeneratorId | string) => void;
  initialFamily?: CatalogFamilyId | 'all';
}

const PAGE_SIZE = 24;

function isEnglishMode(lang: LanguageCode): boolean {
  return lang !== 'fr';
}

export const CatalogExplorerView: React.FC<CatalogExplorerViewProps> = ({
  onNavigate,
  initialFamily = 'all',
}) => {
  const { title: getLocalizedGeneratorTitle } = useGeneratorLocalization();
  const [language, setLanguage] = useState<LanguageCode>(() => getAppSettings().language);
  const [selectedFamily, setSelectedFamily] = useState<CatalogFamilyId | 'all'>(initialFamily);
  const [selectedSubfamily, setSelectedSubfamily] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<CatalogStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<CatalogPriority | 'all'>('all');
  const [basisFilter, setBasisFilter] = useState<HistoricalBasis | 'all'>('all');
  const [nameTypeFilter, setNameTypeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'alphabetical' | 'priority' | 'status'>('relevance');
  const [page, setPage] = useState(1);
  const [mobileFamiliesOpen, setMobileFamiliesOpen] = useState(false);

  const [loadedItems, setLoadedItems] = useState<CatalogCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<CatalogCategory | null>(null);
  const [catalogBatch, setCatalogBatch] = useState<ReturnType<typeof generateCatalogCategoryNames> | null>(null);
  const [catalogGenerationError, setCatalogGenerationError] = useState<string | null>(null);
  const [allLoaded, setAllLoaded] = useState(false);

  const previousRobotsRef = useRef<string | null>(null);
  const modalCloseBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => subscribeToSettings((s) => setLanguage(s.language)), []);

  useEffect(() => {
    setSelectedFamily(initialFamily);
    setSelectedSubfamily('all');
    setPage(1);
  }, [initialFamily]);

  // Determine whether we need all 28 modules or just the active family chunk
  const needsAllModules =
    selectedFamily === 'all' ||
    Boolean(searchQuery.trim()) ||
    nameTypeFilter !== 'all';

  useEffect(() => {
    let cancelled = false;
    setLoadError(null);

    if (needsAllModules) {
      if (allLoaded && loadedItems.length === CATALOG_MANIFEST.totalCategories) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      loadAllCatalogCategories()
        .then((items) => {
          if (cancelled) return;
          setLoadedItems(items);
          setAllLoaded(true);
          setIsLoading(false);
        })
        .catch(() => {
          if (cancelled) return;
          setLoadError(language === 'fr' ? 'Impossible de charger le catalogue complet.' : 'Unable to load the full catalog.');
          setIsLoading(false);
        });
    } else {
      if (allLoaded) {
        setIsLoading(false);
        return;
      }
      setIsLoading(true);
      loadCatalogFamily(selectedFamily)
        .then((items) => {
          if (cancelled) return;
          setLoadedItems(items);
          setIsLoading(false);
        })
        .catch(() => {
          if (cancelled) return;
          setLoadError(language === 'fr' ? 'Impossible de charger cette famille.' : 'Unable to load this family.');
          setIsLoading(false);
        });
    }

    return () => {
      cancelled = true;
    };
  }, [needsAllModules, selectedFamily, allLoaded, loadedItems.length, language]);

  // Apply noindex, follow while inspecting a to_develop detail sheet; restore on close/unmount
  useEffect(() => {
    const robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (activeCategory && activeCategory.status === 'to_develop') {
      if (robotsMeta) {
        if (previousRobotsRef.current === null) {
          previousRobotsRef.current = robotsMeta.getAttribute('content') || 'index, follow';
        }
        robotsMeta.setAttribute('content', 'noindex, follow');
      }
    } else if (robotsMeta && previousRobotsRef.current !== null) {
      robotsMeta.setAttribute('content', previousRobotsRef.current);
      previousRobotsRef.current = null;
    }

    return () => {
      if (robotsMeta && previousRobotsRef.current !== null) {
        robotsMeta.setAttribute('content', previousRobotsRef.current);
        previousRobotsRef.current = null;
      }
    };
  }, [activeCategory]);

  // Keyboard dismissal & focus management for the detail modal
  useEffect(() => {
    if (!activeCategory) return;
    modalCloseBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCategory(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeCategory]);

  const langKey = isEnglishMode(language) ? 'en' : 'fr';
  const isFr = langKey === 'fr';
  const isNonFrEn = language !== 'fr' && language !== 'en';
  const dir = getTextDirection(language);

  const manifestByFamily = useMemo(() => {
    const map = new Map<CatalogFamilyId, (typeof CATALOG_MANIFEST.families)[number]>();
    for (const entry of CATALOG_MANIFEST.families) map.set(entry.familyId, entry);
    return map;
  }, []);

  const currentFamilyMeta: CatalogFamily | undefined =
    selectedFamily !== 'all' ? CATALOG_FAMILIES_BY_ID[selectedFamily] : undefined;

  const distinctNameTypes = useMemo(() => {
    const scope =
      selectedFamily === 'all'
        ? loadedItems
        : loadedItems.filter((item) => item.family === selectedFamily);
    return collectDistinctNameTypes(scope, langKey);
  }, [loadedItems, selectedFamily, langKey]);

  const filteredCategories = useMemo(() => {
    return filterAndSortCatalog(loadedItems, {
      query: searchQuery,
      family: selectedFamily,
      subfamily: selectedSubfamily,
      status: statusFilter,
      priority: priorityFilter,
      historicalBasis: basisFilter,
      nameType: nameTypeFilter,
      sortBy,
      language: langKey,
    });
  }, [
    loadedItems,
    searchQuery,
    selectedFamily,
    selectedSubfamily,
    statusFilter,
    priorityFilter,
    basisFilter,
    nameTypeFilter,
    sortBy,
    langKey,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredCategories.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const runCatalogGeneration = () => {
    if (!activeCategory) return;
    try {
      setCatalogGenerationError(null);
      const generationLanguage = (language === 'zh-CN' ? 'zh' : language) as CatalogGenerationLanguage;
      setCatalogBatch(generateCatalogCategoryNames(activeCategory, {
        language: generationLanguage,
        quantity: 9,
        seed: `${activeCategory.id}:${generationLanguage}:${Date.now()}`,
      }));
    } catch (error) {
      setCatalogBatch(null);
      setCatalogGenerationError(error instanceof Error ? error.message : 'Generation failed');
    }
  };

  const similarItems = useMemo(() => {
    if (!activeCategory) return [];
    return getSimilarCategories(activeCategory, loadedItems, 6);
  }, [activeCategory, loadedItems]);

  const selectFamily = (familyId: CatalogFamilyId | 'all') => {
    setSelectedFamily(familyId);
    setSelectedSubfamily('all');
    setNameTypeFilter('all');
    setPage(1);
    setMobileFamiliesOpen(false);
    const urlPath = familyId === 'all' ? '/categories' : `/categories/${familyId}`;
    if (typeof window !== 'undefined' && window.location.pathname !== urlPath) {
      window.history.pushState(null, '', urlPath);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedSubfamily('all');
    setStatusFilter('all');
    setPriorityFilter('all');
    setBasisFilter('all');
    setNameTypeFilter('all');
    setSortBy('relevance');
    setPage(1);
  };

  const hasFilters =
    Boolean(searchQuery.trim()) ||
    selectedSubfamily !== 'all' ||
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    basisFilter !== 'all' ||
    nameTypeFilter !== 'all' ||
    sortBy !== 'relevance';

  const statusMeta = (status: CatalogStatus) => {
    if (status === 'existing') {
      return {
        label: isFr ? 'Actif complet' : 'Live complete',
        className: 'text-[var(--nf-success)] border-[var(--nf-success-border)] bg-[var(--nf-success-bg)]',
        Icon: CheckCircle2,
      };
    }
    if (status === 'to_improve') {
      return {
        label: isFr ? 'Actif à enrichir' : 'Live · to enrich',
        className: 'text-[var(--nf-warning)] border-[var(--nf-warning-border)] bg-[var(--nf-warning-bg)]',
        Icon: Wrench,
      };
    }
    return {
      label: isFr ? 'À développer' : 'Planned',
      className: 'text-[var(--nf-muted)] border-[var(--nf-border)] bg-[var(--nf-surface-muted)]',
      Icon: Clock,
    };
  };

  const basisLabel = (basis: HistoricalBasis) => {
    if (basis === 'documented') return isFr ? 'Tradition / histoire documentée' : 'Documented tradition / history';
    if (basis === 'fictional_inspired') return isFr ? 'Fiction inspirée' : 'Inspired fiction';
    if (basis === 'pure_fiction') return isFr ? 'Pure fiction' : 'Pure fiction';
    return isFr ? 'Usage réel / créatif' : 'Real-world / creative';
  };

  const priorityLabel = (priority: CatalogPriority) => {
    if (priority === 'high') return isFr ? 'Haute' : 'High';
    if (priority === 'medium') return isFr ? 'Moyenne' : 'Medium';
    return isFr ? 'Normale' : 'Standard';
  };

  const subfamilyNameById = useMemo(() => {
    const map = new Map<string, { fr: string; en: string }>();
    for (const fam of CATALOG_FAMILIES) {
      for (const sf of fam.subfamilies) {
        map.set(sf.id, { fr: sf.name, en: sf.name_en });
      }
    }
    return map;
  }, []);

  const totalFmt = CATALOG_MANIFEST.totalCategories.toLocaleString(isFr ? 'fr-FR' : 'en-US');
  const plannedFmt = CATALOG_MANIFEST.toDevelopCount.toLocaleString(isFr ? 'fr-FR' : 'en-US');

  const copy = isFr
    ? {
        eyebrow: 'Répertoire éditorial complet',
        title: `Index des ${totalFmt} catégories`,
        subtitle:
          `${CATALOG_MANIFEST.familyCount} familles thématiques, ${CATALOG_MANIFEST.subfamilyCount} sous-familles et ${totalFmt} besoins de génération distincts — reliés de manière transparente aux ${CATALOG_MANIFEST.existingCount + CATALOG_MANIFEST.toImproveCount} générateurs actuellement actifs.`,
        statFamilies: 'Familles',
        statSubfamilies: 'Sous-familles',
        statLive: 'Actifs',
        statPlanned: 'À développer',
        openLiveCatalog: `Voir les ${CATALOG_MANIFEST.existingCount + CATALOG_MANIFEST.toImproveCount} générateurs actifs`,
        allFamilies: 'Toutes les familles',
        searchPlaceholder: `Rechercher parmi ${totalFmt} catégories (ex. dragons, cyberpunk, yōkai, SaaS)…`,
        clearSearch: 'Effacer',
        statusAll: 'Tous les statuts',
        priorityAll: 'Toutes priorités',
        basisAll: 'Toutes origines',
        typeAll: 'Tous types de noms',
        sortRelevance: 'Pertinence',
        sortAlpha: 'Alphabétique',
        sortPriority: 'Priorité',
        sortStatus: 'Statut actif d’abord',
        reset: 'Réinitialiser',
        showing: 'Affichage de',
        of: 'sur',
        empty: 'Aucune catégorie ne correspond à vos critères.',
        loading: 'Chargement du répertoire…',
        scopeLabel: 'Périmètre éditorial',
        subfamiliesTitle: 'Sous-familles',
        allSubfamilies: 'Toutes',
        prev: 'Précédent',
        next: 'Suivant',
        pageLabel: 'Page',
        inspect: 'Explorer la fiche',
        openGenerator: 'Ouvrir le générateur actif',
        tryNearest: 'Essayer l’alternative active',
        nearestDisclaimer: 'Cette catégorie est planifiée : le lien ci-dessous ouvre le générateur actif le plus proche.',
        ideasTitle: 'Idées de générateurs spécialisés',
        nameTypesTitle: 'Types de noms',
        audienceTitle: 'Public cible',
        tagsTitle: 'Mots-clés & étiquettes',
        slugsTitle: 'Identifiants SEO (FR / EN)',
        bilingualTitle: 'Référence bilingue',
        similarTitle: 'Catégories proches',
        seoNotice: 'Fiche planifiée : balise robots positionnée en noindex, follow afin d’éviter toute page SEO creuse.',
        translationBanner:
          `Le répertoire taxonomique de ${totalFmt} catégories est actuellement rédigé en français et en anglais (repli affiché en anglais). Les ${CATALOG_MANIFEST.existingCount + CATALOG_MANIFEST.toImproveCount} générateurs actifs restent disponibles dans les 82 langues.`,
        closeModal: 'Fermer la fiche',
        mobileFilterFamilies: 'Choisir une famille',
      }
    : {
        eyebrow: 'Complete editorial taxonomy',
        title: `Index of ${totalFmt} Categories`,
        subtitle:
          `${CATALOG_MANIFEST.familyCount} thematic families, ${CATALOG_MANIFEST.subfamilyCount} subfamilies, and ${totalFmt} distinct naming needs — transparently mapped to all ${CATALOG_MANIFEST.existingCount + CATALOG_MANIFEST.toImproveCount} live generators.`,
        statFamilies: 'Families',
        statSubfamilies: 'Subfamilies',
        statLive: 'Live',
        statPlanned: 'Planned',
        openLiveCatalog: `Browse ${CATALOG_MANIFEST.existingCount + CATALOG_MANIFEST.toImproveCount} live generators`,
        allFamilies: 'All families',
        searchPlaceholder: `Search across ${totalFmt} categories (e.g. dragons, cyberpunk, yokai, SaaS)…`,
        clearSearch: 'Clear',
        statusAll: 'All statuses',
        priorityAll: 'All priorities',
        basisAll: 'All origins',
        typeAll: 'All name types',
        sortRelevance: 'Relevance',
        sortAlpha: 'Alphabetical',
        sortPriority: 'Priority',
        sortStatus: 'Live first',
        reset: 'Reset',
        showing: 'Showing',
        of: 'of',
        empty: 'No categories match your current filters.',
        loading: 'Loading directory…',
        scopeLabel: 'Editorial scope',
        subfamiliesTitle: 'Subfamilies',
        allSubfamilies: 'All',
        prev: 'Previous',
        next: 'Next',
        pageLabel: 'Page',
        inspect: 'Inspect sheet',
        openGenerator: 'Open live generator',
        tryNearest: 'Try closest live generator',
        nearestDisclaimer: 'This category is planned: the link below opens the closest live generator.',
        ideasTitle: 'Specialized generator ideas',
        nameTypesTitle: 'Name types',
        audienceTitle: 'Target audience',
        tagsTitle: 'Keywords & tags',
        slugsTitle: 'SEO slugs (FR / EN)',
        bilingualTitle: 'Bilingual reference',
        similarTitle: 'Related categories',
        seoNotice: 'Planned sheet: robots meta is temporarily set to noindex, follow to prevent thin SEO pages.',
        translationBanner:
          `The ${totalFmt}-category taxonomy is currently authored in French and English (English fallback displayed). All ${CATALOG_MANIFEST.existingCount + CATALOG_MANIFEST.toImproveCount} live generators remain available across 82 languages.`,
        closeModal: 'Close sheet',
        mobileFilterFamilies: 'Choose a family',
      };

  const activeLiveTotal = CATALOG_MANIFEST.existingCount + CATALOG_MANIFEST.toImproveCount;

  return (
    <div
      dir={dir}
      lang={language}
      className="nf-page nf-page-layout nf-catalog-explorer py-8 sm:py-12 space-y-8"
    >
      {/* Editorial Index Masthead */}
      <header className="border-b border-[var(--nf-border)] pb-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <h1
              className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--nf-ink)] leading-[1.08]"
              style={{ fontFamily: 'var(--nf-font-display)' }}
            >
              {copy.title}
            </h1>
            <p className="text-sm sm:text-base text-[var(--nf-muted)] leading-relaxed">
              {copy.subtitle}
            </p>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('generators')}
              className="nf-btn-secondary px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>{copy.openLiveCatalog}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Crisp Architectural Metric Ledger */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[var(--nf-border)] border border-[var(--nf-border)]">
          <div className="bg-[var(--nf-surface)] px-4 py-3.5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--nf-subtle)]">
              {copy.statFamilies}
            </dt>
            <dd
              className="mt-1 text-2xl font-bold text-[var(--nf-ink)] tabular-nums"
              style={{ fontFamily: 'var(--nf-font-display)' }}
            >
              {CATALOG_MANIFEST.familyCount}
            </dd>
          </div>
          <div className="bg-[var(--nf-surface)] px-4 py-3.5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--nf-subtle)]">
              {copy.statSubfamilies}
            </dt>
            <dd
              className="mt-1 text-2xl font-bold text-[var(--nf-ink)] tabular-nums"
              style={{ fontFamily: 'var(--nf-font-display)' }}
            >
              {CATALOG_MANIFEST.subfamilyCount}
            </dd>
          </div>
          <div className="bg-[var(--nf-surface)] px-4 py-3.5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--nf-subtle)]">
              {copy.statLive}
            </dt>
            <dd
              className="mt-1 text-2xl font-bold text-[var(--nf-success)] tabular-nums"
              style={{ fontFamily: 'var(--nf-font-display)' }}
            >
              {activeLiveTotal}
              <span className="ms-2 font-mono text-[11px] font-medium text-[var(--nf-subtle)]">
                ({CATALOG_MANIFEST.existingCount} + {CATALOG_MANIFEST.toImproveCount})
              </span>
            </dd>
          </div>
          <div className="bg-[var(--nf-surface)] px-4 py-3.5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--nf-subtle)]">
              {copy.statPlanned}
            </dt>
            <dd
              className="mt-1 text-2xl font-bold text-[var(--nf-ink)] tabular-nums"
              style={{ fontFamily: 'var(--nf-font-display)' }}
            >
              {CATALOG_MANIFEST.toDevelopCount.toLocaleString(isFr ? 'fr-FR' : 'en-US')}
            </dd>
          </div>
        </dl>

        {isNonFrEn && (
          <div
            data-testid="catalog-translation-notice"
            className="flex items-start gap-2.5 border border-[var(--nf-warning-border)] bg-[var(--nf-warning-bg)] px-4 py-3 text-xs text-[var(--nf-ink)] leading-relaxed"
          >
            <Globe className="w-4 h-4 text-[var(--nf-warning)] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{copy.translationBanner}</span>
          </div>
        )}
      </header>

      {/* Main Two-Column Taxonomy Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-[290px_minmax(0,1fr)] gap-8 items-start">
        {/* Mobile Family Selector Toggle */}
        <div className="lg:hidden">
          <button
            type="button"
            onClick={() => setMobileFamiliesOpen((v) => !v)}
            aria-expanded={mobileFamiliesOpen}
            className="w-full nf-surface px-4 py-3 flex items-center justify-between gap-3 text-sm font-semibold text-[var(--nf-ink)] cursor-pointer border border-[var(--nf-border)]"
          >
            <span className="flex items-center gap-2 min-w-0">
              <Layers className="w-4 h-4 text-[var(--nf-accent-ink)] shrink-0" aria-hidden="true" />
              <span className="truncate">
                {currentFamilyMeta
                  ? `${String(currentFamilyMeta.order).padStart(2, '0')} · ${isFr ? currentFamilyMeta.name : currentFamilyMeta.name_en}`
                  : `${copy.allFamilies} (${CATALOG_MANIFEST.totalCategories})`}
              </span>
            </span>
            <ChevronDown
              className={`w-4 h-4 shrink-0 transition-transform ${mobileFamiliesOpen ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Left Family Directory Rail */}
        <aside
          aria-label={copy.statFamilies}
          className={`${mobileFamiliesOpen ? 'block' : 'hidden'} lg:block lg:sticky lg:top-24 border border-[var(--nf-border)] bg-[var(--nf-surface)]`}
        >
          <div className="px-4 py-3 border-b border-[var(--nf-border)] flex items-center justify-between">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--nf-subtle)]">
              {CATALOG_MANIFEST.familyCount} {copy.statFamilies}
            </span>
            <span className="font-mono text-[10px] text-[var(--nf-subtle)] tabular-nums">
              {isFr ? 'Act./Tot.' : 'Live/Tot.'}
            </span>
          </div>

          <ul className="divide-y divide-[var(--nf-border)] max-h-[68vh] lg:max-h-[calc(100vh-11rem)] overflow-y-auto">
            <li>
              <button
                type="button"
                onClick={() => selectFamily('all')}
                aria-current={selectedFamily === 'all' ? 'true' : undefined}
                className={`w-full px-4 py-2.5 text-start flex items-center justify-between gap-2 text-xs transition cursor-pointer ${
                  selectedFamily === 'all'
                    ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] font-bold'
                    : 'text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] font-medium'
                }`}
              >
                <span className="flex items-center gap-2 min-w-0">
                  <Compass className="w-3.5 h-3.5 shrink-0 opacity-80" aria-hidden="true" />
                  <span className="truncate">{copy.allFamilies}</span>
                </span>
                <span className={`font-mono text-[10px] tabular-nums shrink-0 ${selectedFamily === 'all' ? 'opacity-90' : 'text-[var(--nf-subtle)]'}`}>
                  {activeLiveTotal}/{CATALOG_MANIFEST.totalCategories}
                </span>
              </button>
            </li>

            {CATALOG_FAMILIES.map((fam) => {
              const entry = manifestByFamily.get(fam.id);
              const famLive = (entry?.existing || 0) + (entry?.toImprove || 0);
              const famTotal = entry?.total || fam.targetCount;
              const active = selectedFamily === fam.id;
              return (
                <li key={fam.id}>
                  <button
                    type="button"
                    onClick={() => selectFamily(fam.id)}
                    aria-current={active ? 'true' : undefined}
                    className={`w-full px-4 py-2.5 text-start flex items-center justify-between gap-2 text-xs transition cursor-pointer ${
                      active
                        ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] font-bold'
                        : 'text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-mono text-[10px] tabular-nums shrink-0 ${
                          active ? 'opacity-80' : 'text-[var(--nf-subtle)]'
                        }`}
                      >
                        {String(fam.order).padStart(2, '0')}
                      </span>
                      <span className="truncate">
                        {isFr ? fam.shortName : fam.shortName_en}
                      </span>
                    </span>
                    <span
                      className={`font-mono text-[10px] tabular-nums shrink-0 ${
                        active ? 'opacity-90' : 'text-[var(--nf-subtle)]'
                      }`}
                    >
                      {famLive}/{famTotal}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Right Exploration Canvas */}
        <section className="min-w-0 space-y-6">
          {/* Active Family Editorial Context */}
          {currentFamilyMeta && (
            <div className="border border-[var(--nf-border)] bg-[var(--nf-surface)] p-5 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="space-y-2 min-w-0">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-[var(--nf-accent-ink)] tabular-nums">
                      #{String(currentFamilyMeta.order).padStart(2, '0')}
                    </span>
                    <span
                      aria-hidden="true"
                      className="w-9 h-9 shrink-0 rounded-[var(--nf-radius-control)] border border-[var(--nf-border)] bg-[var(--nf-surface-muted)] flex items-center justify-center text-[var(--nf-accent-ink)]"
                    >
                      <GeneratorGlyph category={currentFamilyMeta.id} className="w-4 h-4" />
                    </span>
                    <h2
                      className="text-xl sm:text-2xl font-bold text-[var(--nf-ink)] leading-snug"
                      style={{ fontFamily: 'var(--nf-font-display)' }}
                    >
                      {isFr ? currentFamilyMeta.name : currentFamilyMeta.name_en}
                    </h2>
                  </div>
                  <p className="text-sm text-[var(--nf-muted)] leading-relaxed max-w-3xl">
                    {isFr ? currentFamilyMeta.description : currentFamilyMeta.description_en}
                  </p>
                </div>

                {(() => {
                  const stats = manifestByFamily.get(currentFamilyMeta.id);
                  if (!stats) return null;
                  return (
                    <div className="font-mono text-[11px] text-[var(--nf-muted)] shrink-0 border-s border-[var(--nf-border)] ps-4 space-y-1">
                      <div>
                        <strong className="text-[var(--nf-ink)] tabular-nums">{stats.total}</strong> {isFr ? 'catégories' : 'categories'}
                      </div>
                      <div className="text-[var(--nf-success)] tabular-nums">
                        {stats.existing} {isFr ? 'complets' : 'complete'}
                      </div>
                      <div className="text-[var(--nf-warning)] tabular-nums">
                        {stats.toImprove} {isFr ? 'à enrichir' : 'to enrich'}
                      </div>
                      <div className="text-[var(--nf-subtle)] tabular-nums">
                        {stats.toDevelop} {isFr ? 'planifiés' : 'planned'}
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="border-t border-[var(--nf-border)] pt-3 text-xs text-[var(--nf-muted)] flex items-start gap-2">
                <BookOpen className="w-3.5 h-3.5 text-[var(--nf-secondary-ink)] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  <strong className="text-[var(--nf-ink)] font-semibold">{copy.scopeLabel} :</strong>{' '}
                  {isFr ? currentFamilyMeta.scopeRule : currentFamilyMeta.scopeRule_en}
                </span>
              </div>

              {/* Level-2 Subfamily Selector */}
              <div className="pt-2 space-y-2">
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--nf-subtle)]">
                  {copy.subfamiliesTitle} ({currentFamilyMeta.subfamilies.length})
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSubfamily('all');
                      setPage(1);
                    }}
                    aria-pressed={selectedSubfamily === 'all'}
                    className={`px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                      selectedSubfamily === 'all'
                        ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                        : 'bg-[var(--nf-surface-muted)] text-[var(--nf-ink)] border-[var(--nf-border)] hover:border-[var(--nf-border-strong)]'
                    }`}
                  >
                    {copy.allSubfamilies}
                  </button>
                  {currentFamilyMeta.subfamilies.map((sf) => {
                    const count = manifestByFamily.get(currentFamilyMeta.id)?.subfamilyCounts[sf.id] || 0;
                    const active = selectedSubfamily === sf.id;
                    return (
                      <button
                        key={sf.id}
                        type="button"
                        onClick={() => {
                          setSelectedSubfamily(sf.id);
                          setPage(1);
                        }}
                        aria-pressed={active}
                        className={`px-3 py-1.5 text-xs font-semibold border transition cursor-pointer inline-flex items-center gap-1.5 ${
                          active
                            ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                            : 'bg-[var(--nf-surface-muted)] text-[var(--nf-ink)] border-[var(--nf-border)] hover:border-[var(--nf-border-strong)]'
                        }`}
                      >
                        <span>{isFr ? sf.name : sf.name_en}</span>
                        <span className={`font-mono text-[10px] tabular-nums ${active ? 'opacity-80' : 'text-[var(--nf-subtle)]'}`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Architectural Search & Facet Instrument Bar */}
          <div className="border border-[var(--nf-border)] bg-[var(--nf-surface)] overflow-hidden">
            <div className="p-4 space-y-3">
              <div className="relative">
                <Search
                  className="w-4 h-4 text-[var(--nf-subtle)] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder={copy.searchPlaceholder}
                  aria-label={copy.searchPlaceholder}
                  className={`nf-input w-full h-11 ps-10 ${searchQuery ? 'pe-10' : 'pe-3'} text-sm`}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setPage(1);
                    }}
                    aria-label={copy.clearSearch}
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--nf-subtle)] hover:text-[var(--nf-ink)] cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Filter className="w-3.5 h-3.5 text-[var(--nf-subtle)] shrink-0" aria-hidden="true" />
                <select
                  aria-label={copy.statusAll}
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value as CatalogStatus | 'all');
                    setPage(1);
                  }}
                  className="nf-input h-9 min-h-0 px-3 text-xs font-semibold cursor-pointer"
                >
                  <option value="all">{copy.statusAll}</option>
                  <option value="existing">{isFr ? `Actif complet (${CATALOG_MANIFEST.existingCount})` : `Live complete (${CATALOG_MANIFEST.existingCount})`}</option>
                  <option value="to_improve">{isFr ? `Actif à enrichir (${CATALOG_MANIFEST.toImproveCount})` : `Live · to enrich (${CATALOG_MANIFEST.toImproveCount})`}</option>
                  <option value="to_develop">{isFr ? `À développer (${plannedFmt})` : `Planned (${plannedFmt})`}</option>
                </select>

                <select
                  aria-label={copy.priorityAll}
                  value={priorityFilter}
                  onChange={(e) => {
                    setPriorityFilter(e.target.value as CatalogPriority | 'all');
                    setPage(1);
                  }}
                  className="nf-input h-9 min-h-0 px-3 text-xs font-semibold cursor-pointer"
                >
                  <option value="all">{copy.priorityAll}</option>
                  <option value="high">{isFr ? 'Priorité haute' : 'High priority'}</option>
                  <option value="medium">{isFr ? 'Priorité moyenne' : 'Medium priority'}</option>
                  <option value="low">{isFr ? 'Priorité normale' : 'Standard priority'}</option>
                </select>

                <select
                  aria-label={copy.basisAll}
                  value={basisFilter}
                  onChange={(e) => {
                    setBasisFilter(e.target.value as HistoricalBasis | 'all');
                    setPage(1);
                  }}
                  className="nf-input h-9 min-h-0 px-3 text-xs font-semibold cursor-pointer"
                >
                  <option value="all">{copy.basisAll}</option>
                  <option value="documented">{isFr ? 'Tradition documentée' : 'Documented history'}</option>
                  <option value="fictional_inspired">{isFr ? 'Fiction inspirée' : 'Inspired fiction'}</option>
                  <option value="pure_fiction">{isFr ? 'Pure fiction' : 'Pure fiction'}</option>
                  <option value="n/a">{isFr ? 'Usage réel / créatif' : 'Real-world / creative'}</option>
                </select>

                {distinctNameTypes.length > 0 && (
                  <select
                    aria-label={copy.typeAll}
                    value={nameTypeFilter}
                    onChange={(e) => {
                      setNameTypeFilter(e.target.value);
                      setPage(1);
                    }}
                    className="nf-input h-9 min-h-0 px-3 text-xs font-semibold cursor-pointer max-w-[200px]"
                  >
                    <option value="all">{copy.typeAll}</option>
                    {distinctNameTypes.slice(0, 60).map((nt) => (
                      <option key={nt} value={nt}>
                        {nt}
                      </option>
                    ))}
                  </select>
                )}

                <select
                  aria-label="Sort"
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as typeof sortBy);
                    setPage(1);
                  }}
                  className="nf-input h-9 min-h-0 px-3 text-xs font-semibold cursor-pointer"
                >
                  <option value="relevance">{copy.sortRelevance}</option>
                  <option value="status">{copy.sortStatus}</option>
                  <option value="priority">{copy.sortPriority}</option>
                  <option value="alphabetical">{copy.sortAlpha}</option>
                </select>
              </div>
            </div>

            <div className="px-4 py-2.5 border-t border-[var(--nf-border)] bg-[var(--nf-surface-muted)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--nf-muted)]">
              <span aria-live="polite">
                {copy.showing}{' '}
                <strong className="text-[var(--nf-ink)] font-bold tabular-nums">
                  {filteredCategories.length.toLocaleString(isFr ? 'fr-FR' : 'en-US')}
                </strong>{' '}
                {copy.of}{' '}
                <span className="tabular-nums">
                  {(selectedFamily === 'all'
                    ? CATALOG_MANIFEST.totalCategories
                    : manifestByFamily.get(selectedFamily)?.total || 0
                  ).toLocaleString(isFr ? 'fr-FR' : 'en-US')}
                </span>
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-xs font-semibold text-[var(--nf-accent-ink)] hover:underline cursor-pointer"
                >
                  {copy.reset}
                </button>
              )}
            </div>
          </div>

          {/* Results Area */}
          {isLoading ? (
            <div className="border border-[var(--nf-border)] bg-[var(--nf-surface)] px-6 py-16 text-center text-sm text-[var(--nf-muted)]" role="status">
              {copy.loading}
            </div>
          ) : loadError ? (
            <div className="border border-[var(--nf-danger-border)] bg-[var(--nf-danger-bg)] px-6 py-10 text-center text-sm text-[var(--nf-danger)]">
              {loadError}
            </div>
          ) : filteredCategories.length === 0 ? (
            <div className="border border-dashed border-[var(--nf-border-strong)] bg-[var(--nf-surface-muted)] px-6 py-14 text-center space-y-4">
              <p className="text-sm text-[var(--nf-muted)]">{copy.empty}</p>
              <button
                type="button"
                onClick={resetFilters}
                className="nf-btn-primary px-4 py-2 text-xs cursor-pointer"
              >
                {copy.reset}
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-px bg-[var(--nf-border)] border border-[var(--nf-border)]">
                {pageItems.map((cat) => {
                  const st = statusMeta(cat.status);
                  const StatusIcon = st.Icon;
                  const famMeta = CATALOG_FAMILIES_BY_ID[cat.family];
                  const sfMeta = subfamilyNameById.get(cat.subfamily);
                  return (
                    <div
                      key={cat.id}
                      data-testid="catalog-category-card"
                      className="bg-[var(--nf-surface)] p-5 flex flex-col justify-between gap-4 hover:bg-[var(--nf-surface-muted)] transition-colors"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--nf-subtle)] truncate">
                            {String(famMeta.order).padStart(2, '0')} · {isFr ? sfMeta?.fr : sfMeta?.en}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-[10px] font-mono font-semibold border shrink-0 ${st.className}`}
                          >
                            <StatusIcon className="w-3 h-3" aria-hidden="true" />
                            <span>{st.label}</span>
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-[var(--nf-ink)] leading-snug">
                          <button
                            type="button"
                            onClick={() => { setActiveCategory(cat); setCatalogBatch(null); setCatalogGenerationError(null); }}
                            className="text-start hover:text-[var(--nf-accent-ink)] transition cursor-pointer"
                          >
                            {getCategoryDisplayName(cat, langKey)}
                          </button>
                        </h3>

                        <p className="text-xs text-[var(--nf-muted)] leading-relaxed line-clamp-3">
                          {getCategoryDisplayDescription(cat, langKey)}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[var(--nf-border)] flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] text-[var(--nf-subtle)] truncate">
                          {cat.historicalBasis === 'documented'
                            ? isFr ? 'Documenté' : 'Documented'
                            : cat.historicalBasis === 'fictional_inspired'
                            ? isFr ? 'Inspiré' : 'Inspired'
                            : priorityLabel(cat.priority)}
                        </span>
                        <div className="flex items-center gap-3 shrink-0">
                          {cat.linkedGeneratorId && (
                            <button
                              type="button"
                              onClick={() => onNavigate('generator-detail', cat.linkedGeneratorId)}
                              className="text-xs font-semibold text-[var(--nf-primary)] dark:text-[var(--nf-secondary-ink)] hover:underline inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3" aria-hidden="true" />
                              <span>{isFr ? 'Ouvrir' : 'Open'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setActiveCategory(cat)}
                            className="text-xs font-semibold text-[var(--nf-accent-ink)] hover:text-[var(--nf-ink)] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>{isFr ? 'Fiche' : 'Details'}</span>
                            <ArrowRight className="w-3 h-3 rtl:rotate-180" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav
                  aria-label="Pagination"
                  className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--nf-border)]"
                >
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="nf-btn-secondary px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                    <span>{copy.prev}</span>
                  </button>

                  <span className="font-mono text-xs text-[var(--nf-muted)] tabular-nums">
                    {copy.pageLabel} <strong className="text-[var(--nf-ink)]">{safePage}</strong> / {totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="nf-btn-secondary px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
                  >
                    <span>{copy.next}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                  </button>
                </nav>
              )}
            </>
          )}
        </section>
      </div>

      {/* Rich Category Detail Sheet Modal */}
      {activeCategory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="catalog-detail-title"
          onClick={() => { setActiveCategory(null); setCatalogBatch(null); setCatalogGenerationError(null); }}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[var(--nf-surface)] border border-[var(--nf-border-strong)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 z-10 bg-[var(--nf-surface)] border-b border-[var(--nf-border)] px-5 sm:px-7 py-4 flex items-start justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--nf-subtle)]">
                  <span>
                    #{String(CATALOG_FAMILIES_BY_ID[activeCategory.family].order).padStart(2, '0')}{' '}
                    {isFr
                      ? CATALOG_FAMILIES_BY_ID[activeCategory.family].name
                      : CATALOG_FAMILIES_BY_ID[activeCategory.family].name_en}
                  </span>
                  <span>/</span>
                  <span>
                    {isFr
                      ? subfamilyNameById.get(activeCategory.subfamily)?.fr
                      : subfamilyNameById.get(activeCategory.subfamily)?.en}
                  </span>
                </div>
                <h2
                  id="catalog-detail-title"
                  className="text-xl sm:text-2xl font-bold text-[var(--nf-ink)] leading-snug"
                  style={{ fontFamily: 'var(--nf-font-display)' }}
                >
                  {getCategoryDisplayName(activeCategory, langKey)}
                </h2>
              </div>

              <button
                ref={modalCloseBtnRef}
                type="button"
                onClick={() => setActiveCategory(null)}
                aria-label={copy.closeModal}
                className="p-2 border border-[var(--nf-border)] hover:bg-[var(--nf-surface-muted)] text-[var(--nf-ink)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-5 sm:px-7 py-6 space-y-6">
              {/* Status & Basis Strip */}
              <div className="flex flex-wrap items-center gap-2">
                {(() => {
                  const st = statusMeta(activeCategory.status);
                  const Icon = st.Icon;
                  return (
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono font-semibold border ${st.className}`}>
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{st.label}</span>
                    </span>
                  );
                })()}
                <span className="px-2.5 py-1 text-xs font-mono border border-[var(--nf-border)] bg-[var(--nf-surface-muted)] text-[var(--nf-ink)]">
                  {basisLabel(activeCategory.historicalBasis)}
                </span>
                <span className="px-2.5 py-1 text-xs font-mono border border-[var(--nf-border)] text-[var(--nf-muted)]">
                  {isFr ? 'Priorité :' : 'Priority:'} {priorityLabel(activeCategory.priority)}
                </span>
              </div>

              <p className="text-sm sm:text-base text-[var(--nf-ink)] leading-relaxed">
                {getCategoryDisplayDescription(activeCategory, langKey)}
              </p>

              {activeCategory.statusNote && (
                <div className="border-s-2 border-[var(--nf-accent)] ps-4 py-1 text-xs text-[var(--nf-muted)] leading-relaxed">
                  {activeCategory.statusNote}
                </div>
              )}

              {activeCategory.status === 'to_develop' && (
                <div className="border border-[var(--nf-border)] bg-[var(--nf-surface-muted)] px-4 py-3 text-xs text-[var(--nf-muted)] leading-relaxed">
                  {copy.seoNotice}
                </div>
              )}

              {/* Live multilingual generation for all catalog categories */}
              <section className="space-y-3 border border-[var(--nf-border-strong)] bg-[var(--nf-surface-muted)] p-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-[var(--nf-ink)]">
                      {isFr ? 'Générer des noms pour cette catégorie' : 'Generate names for this category'}
                    </h3>
                    <p className="text-xs text-[var(--nf-muted)]">
                      {isFr ? 'Moteur spécialisé, langue de génération sélectionnée dans les paramètres.' : 'Specialized engine using the generation language selected in settings.'}
                    </p>
                  </div>
                  <button type="button" onClick={runCatalogGeneration} className="nf-btn-primary px-4 py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0">
                    <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{isFr ? 'Générer 9 noms' : 'Generate 9 names'}</span>
                  </button>
                </div>
                {catalogGenerationError && (
                  <p role="alert" className="text-xs text-[var(--nf-danger)]">{catalogGenerationError}</p>
                )}
                {catalogBatch && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {catalogBatch.items.map((item, index) => (
                      <div key={`${catalogBatch.categoryId}-${index}-${item.name}`} className="border border-[var(--nf-border)] bg-[var(--nf-surface)] px-3 py-2.5">
                        <div className="text-sm font-semibold text-[var(--nf-ink)]">{item.name}</div>
                        <p className="mt-1 text-[11px] leading-relaxed text-[var(--nf-muted)]">{item.explanation.meaning || item.explanation.composition}</p>
                      </div>
                    ))}
                    {catalogBatch.items.length === 0 && (
                      <p className="text-xs text-[var(--nf-muted)]">{isFr ? 'Aucun nom n’a passé les contrôles de qualité pour cette demande.' : 'No names passed the quality checks for this request.'}</p>
                    )}
                  </div>
                )}
              </section>

              {/* Direct Live Generator / Nearest Alternative CTA */}
              {activeCategory.linkedGeneratorId && GENERATORS_METADATA[activeCategory.linkedGeneratorId] ? (
                <div className="border border-[var(--nf-success-border)] bg-[var(--nf-success-bg)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--nf-success)] font-bold">
                      {isFr ? 'Générateur actif relié' : 'Linked live generator'}
                    </div>
                    <div className="text-sm font-bold text-[var(--nf-ink)] truncate flex items-center gap-2">
                      <GeneratorGlyph
                        id={activeCategory.linkedGeneratorId}
                        category={GENERATORS_METADATA[activeCategory.linkedGeneratorId].category}
                        className="w-4 h-4 shrink-0 text-[var(--nf-success)]"
                      />
                      <span className="truncate">
                        {getLocalizedGeneratorTitle(
                          activeCategory.linkedGeneratorId,
                          language,
                          GENERATORS_METADATA[activeCategory.linkedGeneratorId].title
                        )}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const target = activeCategory.linkedGeneratorId!;
                      setActiveCategory(null);
                      onNavigate('generator-detail', target);
                    }}
                    className="nf-btn-primary px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
                  >
                    <span>{copy.openGenerator}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : activeCategory.nearestGeneratorId && GENERATORS_METADATA[activeCategory.nearestGeneratorId] ? (
                <div className="border border-[var(--nf-border-strong)] bg-[var(--nf-surface-muted)] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs text-[var(--nf-muted)]">
                      {copy.nearestDisclaimer}
                    </div>
                    <div className="text-sm font-bold text-[var(--nf-ink)] truncate flex items-center gap-2">
                      <GeneratorGlyph
                        id={activeCategory.nearestGeneratorId}
                        category={GENERATORS_METADATA[activeCategory.nearestGeneratorId].category}
                        className="w-4 h-4 shrink-0 text-[var(--nf-accent-ink)]"
                      />
                      <span className="truncate">
                        {getLocalizedGeneratorTitle(
                          activeCategory.nearestGeneratorId,
                          language,
                          GENERATORS_METADATA[activeCategory.nearestGeneratorId].title
                        )}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const target = activeCategory.nearestGeneratorId!;
                      setActiveCategory(null);
                      onNavigate('generator-detail', target);
                    }}
                    className="nf-btn-secondary px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer shrink-0"
                  >
                    <span>{copy.tryNearest}</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ) : null}

              {/* Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2 border-t border-[var(--nf-border)]">
                <div className="space-y-2">
                  <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--nf-subtle)]">
                    {copy.ideasTitle}
                  </h3>
                  <ul className="space-y-1.5 text-xs text-[var(--nf-ink)] list-disc ps-4">
                    {getCategoryIdeas(activeCategory, langKey).map((idea) => (
                      <li key={idea}>{idea}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--nf-subtle)]">
                      {copy.nameTypesTitle}
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {getCategoryNameTypes(activeCategory, langKey).map((nt) => (
                        <span key={nt} className="px-2 py-0.5 text-[11px] border border-[var(--nf-border)] bg-[var(--nf-surface-muted)] text-[var(--nf-ink)]">
                          {nt}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--nf-subtle)]">
                      {copy.audienceTitle}
                    </h3>
                    <p className="text-xs text-[var(--nf-muted)]">{getCategoryAudience(activeCategory, langKey)}</p>
                  </div>
                </div>
              </div>

              {/* Bilingual & SEO Reference */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-[var(--nf-border)] text-xs">
                <div className="space-y-1.5">
                  <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--nf-subtle)]">
                    {copy.bilingualTitle}
                  </h3>
                  <p className="text-[var(--nf-muted)]">
                    <strong className="text-[var(--nf-ink)]">FR :</strong> {activeCategory.name}
                  </p>
                  <p className="text-[var(--nf-muted)]">
                    <strong className="text-[var(--nf-ink)]">EN :</strong> {activeCategory.name_en}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--nf-subtle)]">
                    {copy.slugsTitle}
                  </h3>
                  <p className="font-mono text-[11px] text-[var(--nf-muted)] break-all">
                    /{activeCategory.slug}
                  </p>
                  <p className="font-mono text-[11px] text-[var(--nf-muted)] break-all">
                    /en/{activeCategory.slug_en}
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t border-[var(--nf-border)]">
                <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--nf-subtle)]">
                  {copy.tagsTitle}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {[...new Set([...activeCategory.tags, ...activeCategory.seo_keywords])].map((tag) => (
                    <span key={tag} className="font-mono text-[10px] px-2 py-0.5 border border-[var(--nf-border)] text-[var(--nf-muted)]">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Similar Categories */}
              {similarItems.length > 0 && (
                <div className="space-y-2.5 pt-4 border-t border-[var(--nf-border)]">
                  <h3 className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--nf-subtle)]">
                    {copy.similarTitle}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {similarItems.map((sim) => (
                      <button
                        key={sim.id}
                        type="button"
                        onClick={() => setActiveCategory(sim)}
                        className="text-start border border-[var(--nf-border)] hover:border-[var(--nf-border-strong)] bg-[var(--nf-surface-muted)] px-3 py-2 flex items-center justify-between gap-2 cursor-pointer transition"
                      >
                        <span className="text-xs font-semibold text-[var(--nf-ink)] truncate">
                          {getCategoryDisplayName(sim, langKey)}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[var(--nf-subtle)] shrink-0 rtl:rotate-180" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CatalogExplorerView;
