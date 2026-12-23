import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Compass,
  Filter,
  Globe,
  Layers,
  Search,
  X,
} from 'lucide-react';
import {
  CatalogCategory,
  CatalogFamily,
  CatalogFamilyId,
  CatalogPriority,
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
  getCategoryDisplayDescription,
  getCategoryDisplayName,
} from '../data/catalog/catalogIndex';
import { GeneratorGlyph } from '../components/GeneratorGlyph';
import { normalizeCatalogLocale } from '../engine/catalogEngine/nativeLanguages';
import { CATALOG_EXPLORER_UI } from '../i18n/catalogExplorerUi';
import { getAppSettings, subscribeToSettings } from '../services/settings';
import { getTextDirection } from '../utils/locale';
import { GeneratorId, LanguageCode } from '../types';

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
  const [language, setLanguage] = useState<LanguageCode>(() => getAppSettings().language);
  const [selectedFamily, setSelectedFamily] = useState<CatalogFamilyId | 'all'>(initialFamily);
  const [selectedSubfamily, setSelectedSubfamily] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [tierFilter, setTierFilter] = useState<'all' | 'studio' | 'instant'>('all');
  const [priorityFilter, setPriorityFilter] = useState<CatalogPriority | 'all'>('all');
  const [basisFilter, setBasisFilter] = useState<HistoricalBasis | 'all'>('all');
  const [nameTypeFilter, setNameTypeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'alphabetical' | 'priority' | 'status'>('relevance');
  const [page, setPage] = useState(1);
  const [mobileFamiliesOpen, setMobileFamiliesOpen] = useState(false);

  const [loadedItems, setLoadedItems] = useState<CatalogCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [allLoaded, setAllLoaded] = useState(false);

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

  // All 3,500 categories provide live native 16-language generation on dedicated /generator/:id pages.

  const langKey = isEnglishMode(language) ? 'en' : 'fr';
  const isFr = langKey === 'fr';
  const isNonFrEn = language !== 'fr' && language !== 'en';
  const ui16 = CATALOG_EXPLORER_UI[normalizeCatalogLocale(language)];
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
    const base = filterAndSortCatalog(loadedItems, {
      query: searchQuery,
      family: selectedFamily,
      subfamily: selectedSubfamily,
      status: 'all',
      priority: priorityFilter,
      historicalBasis: basisFilter,
      nameType: nameTypeFilter,
      sortBy,
      language: langKey,
    });
    if (tierFilter === 'studio') return base.filter((c) => Boolean(c.linkedGeneratorId));
    if (tierFilter === 'instant') return base.filter((c) => !c.linkedGeneratorId);
    return base;
  }, [
    loadedItems,
    searchQuery,
    selectedFamily,
    selectedSubfamily,
    tierFilter,
    priorityFilter,
    basisFilter,
    nameTypeFilter,
    sortBy,
    langKey,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredCategories.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredCategories.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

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
    setTierFilter('all');
    setPriorityFilter('all');
    setBasisFilter('all');
    setNameTypeFilter('all');
    setSortBy('relevance');
    setPage(1);
  };

  const hasFilters =
    Boolean(searchQuery.trim()) ||
    selectedSubfamily !== 'all' ||
    tierFilter !== 'all' ||
    priorityFilter !== 'all' ||
    basisFilter !== 'all' ||
    nameTypeFilter !== 'all' ||
    sortBy !== 'relevance';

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

  const numberLocale = language === 'fr' ? 'fr-FR' : normalizeCatalogLocale(language);
  const totalFmt = CATALOG_MANIFEST.activeTotal.toLocaleString(numberLocale);
  const instantFmt = CATALOG_MANIFEST.instantEngineCount.toLocaleString(numberLocale);
  const studiosCount = CATALOG_MANIFEST.dedicatedStudioCount;
  const officialLangsCount = CATALOG_MANIFEST.officialLanguagesCount;

  const copy = isFr
    ? {
        title: ui16.title(totalFmt),
        subtitle: ui16.subtitle(
          CATALOG_MANIFEST.familyCount,
          CATALOG_MANIFEST.subfamilyCount,
          totalFmt,
          studiosCount,
          officialLangsCount
        ),
        statFamilies: ui16.statFamilies,
        statSubfamilies: ui16.statSubfamilies,
        statLive: ui16.statActive,
        statLanguages: ui16.statLanguages,
        allFamilies: ui16.allFamilies,
        searchPlaceholder: ui16.searchPlaceholder(totalFmt),
        clearSearch: 'Effacer',
        statusAll: ui16.filterAllTiers(totalFmt),
        priorityAll: 'Toutes priorités',
        basisAll: 'Toutes origines',
        typeAll: 'Tous types de noms',
        sortRelevance: 'Pertinence',
        sortAlpha: 'Alphabétique',
        sortPriority: 'Priorité',
        sortStatus: 'Studios dédiés d’abord',
        reset: ui16.reset,
        showing: ui16.showing,
        of: ui16.of,
        empty: ui16.empty,
        loading: ui16.loading,
        scopeLabel: 'Périmètre éditorial',
        subfamiliesTitle: 'Sous-familles',
        allSubfamilies: 'Toutes',
        prev: ui16.prev,
        next: ui16.next,
        pageLabel: ui16.pageLabel,
        translationBanner: ui16.translationBanner(totalFmt, officialLangsCount),
      }
    : {
        title: ui16.title(totalFmt),
        subtitle: ui16.subtitle(
          CATALOG_MANIFEST.familyCount,
          CATALOG_MANIFEST.subfamilyCount,
          totalFmt,
          studiosCount,
          officialLangsCount
        ),
        statFamilies: ui16.statFamilies,
        statSubfamilies: ui16.statSubfamilies,
        statLive: ui16.statActive,
        statLanguages: ui16.statLanguages,
        allFamilies: ui16.allFamilies,
        searchPlaceholder: ui16.searchPlaceholder(totalFmt),
        clearSearch: 'Clear',
        statusAll: ui16.filterAllTiers(totalFmt),
        priorityAll: 'All priorities',
        basisAll: 'All origins',
        typeAll: 'All name types',
        sortRelevance: 'Relevance',
        sortAlpha: 'Alphabetical',
        sortPriority: 'Priority',
        sortStatus: 'Full studios first',
        reset: ui16.reset,
        showing: ui16.showing,
        of: ui16.of,
        empty: ui16.empty,
        loading: ui16.loading,
        scopeLabel: 'Editorial scope',
        subfamiliesTitle: 'Subfamilies',
        allSubfamilies: 'All',
        prev: ui16.prev,
        next: ui16.next,
        pageLabel: ui16.pageLabel,
        translationBanner: ui16.translationBanner(totalFmt, officialLangsCount),
      };

  const activeLiveTotal = CATALOG_MANIFEST.activeTotal;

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
              {activeLiveTotal.toLocaleString(numberLocale)}
              <span className="ms-2 font-mono text-[11px] font-medium text-[var(--nf-subtle)]">
                100 %
              </span>
            </dd>
          </div>
          <div className="bg-[var(--nf-surface)] px-4 py-3.5">
            <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--nf-subtle)]">
              {copy.statLanguages}
            </dt>
            <dd
              className="mt-1 text-2xl font-bold text-[var(--nf-ink)] tabular-nums"
              style={{ fontFamily: 'var(--nf-font-display)' }}
            >
              {officialLangsCount}
              <span className="block sm:inline sm:ms-2 mt-0.5 sm:mt-0 font-mono text-[11px] font-medium text-[var(--nf-subtle)]">
                ({ui16.studiosMeta(studiosCount)})
              </span>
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
              {ui16.activeRatioHeader}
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
                  {activeLiveTotal.toLocaleString(numberLocale)}/{CATALOG_MANIFEST.totalCategories.toLocaleString(numberLocale)}
                </span>
              </button>
            </li>

            {CATALOG_FAMILIES.map((fam) => {
              const entry = manifestByFamily.get(fam.id);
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
                      {famTotal}/{famTotal}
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
                  const famStudios = stats.existing + stats.toImprove;
                  return (
                    <div className="font-mono text-[11px] text-[var(--nf-muted)] shrink-0 border-s border-[var(--nf-border)] ps-4 space-y-1">
                      <div className="text-[var(--nf-success)] tabular-nums font-semibold">
                        {ui16.activeCountLabel(stats.total)}
                      </div>
                      <div className="text-[var(--nf-ink)] tabular-nums">
                        {ui16.allActiveNote(officialLangsCount)}
                      </div>
                      {famStudios > 0 && (
                        <div className="text-[var(--nf-subtle)] tabular-nums">
                          {ui16.studioCountLabel(famStudios)}
                        </div>
                      )}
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

              <div className="flex flex-wrap items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-[var(--nf-subtle)] shrink-0" aria-hidden="true" />
                <select
                  aria-label={copy.statusAll}
                  value={tierFilter}
                  onChange={(e) => {
                    setTierFilter(e.target.value as 'all' | 'studio' | 'instant');
                    setPage(1);
                  }}
                  className="nf-input h-9 min-h-0 px-2.5 text-xs font-semibold cursor-pointer"
                >
                  <option value="all">{copy.statusAll}</option>
                  <option value="studio">{ui16.filterStudioTier(studiosCount)}</option>
                  <option value="instant">{ui16.filterInstantTier(instantFmt)}</option>
                </select>

                <select
                  aria-label={copy.priorityAll}
                  value={priorityFilter}
                  onChange={(e) => {
                    setPriorityFilter(e.target.value as CatalogPriority | 'all');
                    setPage(1);
                  }}
                  className="nf-input h-9 min-h-0 px-2.5 text-xs font-semibold cursor-pointer"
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
                  className="nf-input h-9 min-h-0 px-2.5 text-xs font-semibold cursor-pointer"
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
                    className="nf-input h-9 min-h-0 px-2.5 text-xs font-semibold cursor-pointer max-w-[180px]"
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
                  className="nf-input h-9 min-h-0 px-2.5 text-xs font-semibold cursor-pointer"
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
                  {filteredCategories.length.toLocaleString(numberLocale)}
                </strong>{' '}
                {copy.of}{' '}
                <span className="tabular-nums">
                  {(selectedFamily === 'all'
                    ? CATALOG_MANIFEST.totalCategories
                    : manifestByFamily.get(selectedFamily)?.total || 0
                  ).toLocaleString(numberLocale)}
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
                  const famMeta = CATALOG_FAMILIES_BY_ID[cat.family];
                  const sfMeta = subfamilyNameById.get(cat.subfamily);
                  return (
                    <div
                      key={cat.id}
                      data-testid="catalog-category-card"
                      className="bg-[var(--nf-surface)] p-5 flex flex-col justify-between gap-4 hover:bg-[var(--nf-surface-muted)] transition-colors"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center min-w-0">
                          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--nf-subtle)] min-w-0 flex-1 truncate">
                            {String(famMeta.order).padStart(2, '0')} · {isFr ? sfMeta?.fr : sfMeta?.en}
                          </span>
                        </div>

                        <h3 className="text-base font-bold text-[var(--nf-ink)] leading-snug" dir={isNonFrEn ? 'ltr' : undefined}>
                          <button
                            type="button"
                            onClick={() => onNavigate('generator-detail', cat.linkedGeneratorId || cat.id)}
                            className="text-start hover:text-[var(--nf-accent-ink)] transition cursor-pointer"
                          >
                            {getCategoryDisplayName(cat, langKey)}
                          </button>
                        </h3>

                        <p
                          dir={isNonFrEn ? 'ltr' : undefined}
                          className="text-xs text-[var(--nf-muted)] leading-relaxed line-clamp-3"
                        >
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
                        <div className="flex items-center shrink-0">
                          <button
                            type="button"
                            data-testid="catalog-card-generate-btn"
                            onClick={() => onNavigate('generator-detail', cat.linkedGeneratorId || cat.id)}
                            className="nf-btn-primary px-3 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{ui16.generateBtn}</span>
                            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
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
    </div>
  );
};

export default CatalogExplorerView;
