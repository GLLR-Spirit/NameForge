import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Search, X, Check, Globe, Download, ShieldCheck } from 'lucide-react';
import { LanguageCode } from '../types';
import {
  getAlphabeticalLanguages,
  getAppSettings,
  saveAppSettings,
} from '../services/settings';
import {
  getLocaleEntry,
  getLocaleRegistryStats,
  resolveLocaleDirection,
} from '../i18n/localeRegistry';
import {
  formatLanguageModalDescription,
  getLanguageModalLabels,
  getLanguageReviewUiLabels,
} from '../i18n/languageModal';
import {
  buildNativeReviewPack,
  formatNativeReviewMarkdown,
} from '../i18n/nativeReviewExport';

interface LanguageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLanguageSelected?: (lang: LanguageCode) => void;
}

type LanguageFilterTab =
  | 'all'
  | 'verified'
  | 'awaiting_review'
  | 'fallback'
  | 'rtl'
  | 'Europe'
  | 'Asie'
  | 'Moyen-Orient'
  | 'Afrique'
  | 'Inde & Asie du Sud';

export const LanguageSelectorModal: React.FC<LanguageSelectorModalProps> = ({
  isOpen,
  onClose,
  onLanguageSelected,
}) => {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<LanguageFilterTab>('all');
  const [currentLang, setCurrentLang] = useState<LanguageCode>(getAppSettings().language);
  const [reviewDownloaded, setReviewDownloaded] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const labels = getLanguageModalLabels(currentLang);
  const reviewLabels = getLanguageReviewUiLabels(currentLang);
  const stats = getLocaleRegistryStats();

  useEffect(() => {
    if (!isOpen) return;

    setCurrentLang(getAppSettings().language);
    setReviewDownloaded(false);
    previousFocusRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    inputRef.current?.focus();

    return () => {
      previousFocusRef.current?.focus();
      previousFocusRef.current = null;
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => element.getAttribute('aria-hidden') !== 'true');
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && (document.activeElement === first || !dialogRef.current.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !dialogRef.current.contains(document.activeElement))) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const sortedLanguages = useMemo(
    () => getAlphabeticalLanguages(currentLang),
    [currentLang]
  );

  const filteredLanguages = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sortedLanguages.filter((l) => {
      const entry = getLocaleEntry(l.code);
      let matchesTab = true;
      if (activeTab === 'verified') {
        matchesTab = entry.translationStatus === 'verified';
      } else if (activeTab === 'awaiting_review') {
        matchesTab = entry.translationStatus === 'awaiting_review';
      } else if (activeTab === 'fallback') {
        matchesTab = entry.translationStatus === 'fallback';
      } else if (activeTab === 'rtl') {
        matchesTab = entry.dir === 'rtl';
      } else if (activeTab !== 'all') {
        matchesTab = l.region === activeTab;
      }
      if (!matchesTab) return false;
      if (!q) return true;
      return (
        l.label.toLowerCase().includes(q) ||
        l.native.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        entry.label.toLowerCase().includes(q)
      );
    });
  }, [sortedLanguages, search, activeTab]);

  const handleSelect = (code: LanguageCode) => {
    saveAppSettings({ language: code });
    setCurrentLang(code);
    if (onLanguageSelected) {
      onLanguageSelected(code);
    }
    onClose();
  };

  const handleDownloadReviewSheet = () => {
    const pack = buildNativeReviewPack(currentLang);
    const md = formatNativeReviewMarkdown(pack);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `nameforge-review-${currentLang}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
    setReviewDownloaded(true);
    setTimeout(() => setReviewDownloaded(false), 2400);
  };

  if (!isOpen) return null;

  const activeEntry = getLocaleEntry(currentLang);
  const activeStatusText =
    activeEntry.translationStatus === 'verified'
      ? reviewLabels.verifiedStatus
      : activeEntry.translationStatus === 'awaiting_review'
        ? reviewLabels.awaitingReviewStatus
        : reviewLabels.fallbackBannerTitle;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="lang-modal-title"
      dir={resolveLocaleDirection(currentLang)}
      lang={currentLang}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/65 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-3xl bg-[var(--nf-surface)] border border-[var(--nf-border-strong)] rounded-2xl shadow-2xl flex flex-col text-[var(--nf-ink)] overflow-hidden max-h-[90vh] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-[var(--nf-border)] bg-[var(--nf-surface-muted)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[var(--nf-surface)] border border-[var(--nf-border)] flex items-center justify-center text-[var(--nf-accent-ink)] shrink-0">
              <Globe className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="lang-modal-title"
                className="text-xl sm:text-2xl font-bold text-[var(--nf-ink)] flex items-center gap-2 flex-wrap"
                style={{ fontFamily: 'var(--nf-font-display)' }}
              >
                <span>{labels.title}</span>
                <span className="font-mono text-xs font-semibold text-[var(--nf-subtle)]">
                  ({stats.total} {labels.count})
                </span>
              </h2>
              <p className="text-xs text-[var(--nf-muted)] mt-0.5">
                {formatLanguageModalDescription(labels.description, stats.total, stats.completePacks)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-lg bg-[var(--nf-surface)] border border-[var(--nf-border)] hover:border-[var(--nf-border-strong)] flex items-center justify-center text-[var(--nf-muted)] hover:text-[var(--nf-ink)] transition cursor-pointer shrink-0"
            aria-label={labels.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Status Filter Toolbar */}
        <div className="p-4 sm:p-5 border-b border-[var(--nf-border)] space-y-3 bg-[var(--nf-surface)]">
          <div className="relative">
            <Search className="w-5 h-5 text-[var(--nf-subtle)] absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={inputRef}
              type="text"
              placeholder={labels.searchPlaceholder}
              aria-label={labels.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="nf-input w-full h-11 ps-12 pe-10 text-sm font-medium"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                className="absolute end-3.5 top-1/2 -translate-y-1/2 text-[var(--nf-muted)] hover:text-[var(--nf-ink)] text-xs px-2 py-1 cursor-pointer"
                aria-label={labels.reset}
              >
                ✕
              </button>
            )}
          </div>

          {/* Status & Region Tabs */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { id: 'all', label: `${labels.all} (${stats.total})`, count: stats.total },
              { id: 'verified', label: `${reviewLabels.verifiedTab} (${stats.verified})`, count: stats.verified },
              { id: 'awaiting_review', label: `${reviewLabels.awaitingReviewTab} (${stats.awaitingReview})`, count: stats.awaitingReview },
              { id: 'fallback', label: `${reviewLabels.fallbackTab} (${stats.fallback})`, count: stats.fallback },
              { id: 'rtl', label: `${reviewLabels.rtlTab} (${stats.rtlCount})`, count: stats.rtlCount },
              { id: 'Europe', label: labels.europe, count: sortedLanguages.filter((l) => l.region === 'Europe').length },
              { id: 'Asie', label: labels.asia, count: sortedLanguages.filter((l) => l.region === 'Asie').length },
              { id: 'Moyen-Orient', label: labels.middleEast, count: sortedLanguages.filter((l) => l.region === 'Moyen-Orient').length },
              { id: 'Inde & Asie du Sud', label: labels.southAsia, count: sortedLanguages.filter((l) => l.region === 'Inde & Asie du Sud').length },
              { id: 'Afrique', label: labels.africa, count: sortedLanguages.filter((l) => l.region === 'Afrique').length },
            ]
              .filter((tab) => tab.count > 0)
              .map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as LanguageFilterTab)}
                  aria-pressed={activeTab === tab.id}
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold transition cursor-pointer border ${
                    activeTab === tab.id
                      ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                      : 'bg-[var(--nf-surface-muted)] text-[var(--nf-muted)] border-[var(--nf-border)] hover:border-[var(--nf-primary)] hover:text-[var(--nf-ink)]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
          </div>
        </div>

        {/* Scrollable Language Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto max-h-[54vh] flex-1 bg-[var(--nf-page-bg)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {filteredLanguages.map((lang) => {
              const isSelected = currentLang === lang.code;
              const entry = getLocaleEntry(lang.code);
              const statusLabel =
                entry.translationStatus === 'verified'
                  ? reviewLabels.verifiedBadge
                  : entry.translationStatus === 'awaiting_review'
                    ? reviewLabels.awaitingReviewBadge
                    : reviewLabels.fallbackBadge;
              const statusToneClass =
                entry.translationStatus === 'verified'
                  ? 'text-[var(--nf-success)]'
                  : entry.translationStatus === 'awaiting_review'
                    ? 'text-[var(--nf-secondary-ink)]'
                    : 'text-[var(--nf-warning)]';

              return (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => handleSelect(lang.code)}
                  aria-pressed={isSelected}
                  className={`p-3 rounded-xl border text-start transition flex items-center justify-between gap-2 cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--nf-primary-soft)] border-[var(--nf-primary)] text-[var(--nf-ink)]'
                      : 'bg-[var(--nf-surface)] border-[var(--nf-border)] hover:border-[var(--nf-primary)] text-[var(--nf-ink)]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      aria-hidden="true"
                      className="nf-bidi-ltr min-w-[2.25rem] h-8 px-1.5 rounded-lg bg-[var(--nf-surface-muted)] border border-[var(--nf-border)] flex items-center justify-center font-mono text-[11px] font-bold uppercase tracking-wide text-[var(--nf-muted)] shrink-0 whitespace-nowrap"
                    >
                      {lang.code}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[var(--nf-ink)] truncate flex items-center gap-1.5">
                        <span dir={lang.dir} className="truncate nf-bidi-isolate">
                          {lang.native}
                        </span>
                        {lang.dir === 'rtl' && (
                          <span className="nf-bidi-ltr font-mono text-[10px] uppercase font-bold text-[var(--nf-warning)] shrink-0">
                            RTL
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[var(--nf-muted)] truncate mt-0.5">
                        {lang.label}
                      </div>
                      <div className={`text-[10px] font-semibold leading-snug mt-0.5 flex flex-wrap items-center gap-x-1 ${statusToneClass}`}>
                        <span>{statusLabel}</span>
                        {entry.genLanguageReady && (
                          <span className="text-[var(--nf-subtle)]">
                            · {reviewLabels.genSupportedBadge}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-[var(--nf-primary)] flex items-center justify-center shrink-0 text-[var(--nf-primary-ink)]">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {filteredLanguages.length === 0 && (
            <div className="text-center py-12 text-[var(--nf-muted)] space-y-2">
              <p className="text-sm font-semibold">{labels.noResults} « {search} ».</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setActiveTab('all');
                }}
                className="text-xs text-[var(--nf-accent-ink)] hover:underline cursor-pointer font-semibold"
                aria-label={labels.reset}
              >
                {labels.reset}
              </button>
            </div>
          )}
        </div>

        {/* Footer with active review status & review pack download */}
        <div className="p-3.5 sm:px-6 border-t border-[var(--nf-border)] bg-[var(--nf-surface-muted)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 text-xs text-[var(--nf-muted)]">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <ShieldCheck className="w-3.5 h-3.5 text-[var(--nf-accent-ink)] shrink-0" aria-hidden="true" />
              <span>
                {labels.active}{' '}
                <strong dir={activeEntry.dir} className="text-[var(--nf-ink)] nf-bidi-isolate">
                  {activeEntry.native}
                </strong>
              </span>
              <span>· {activeStatusText}</span>
              {activeEntry.dir === 'rtl' && activeEntry.translationStatus === 'fallback' && (
                <span className="nf-bidi-ltr font-mono text-[11px] font-semibold text-[var(--nf-warning)]">
                  (RTL + EN)
                </span>
              )}
            </div>
            <div className="text-[11px] text-[var(--nf-subtle)]">
              {stats.verified} {reviewLabels.verifiedTab} · {stats.awaitingReview} {reviewLabels.awaitingReviewTab} · {stats.fallback} {reviewLabels.fallbackTab}
            </div>
          </div>

          <button
            type="button"
            data-testid="download-native-review-sheet"
            onClick={handleDownloadReviewSheet}
            className="nf-btn-secondary py-1.5 px-3 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            {reviewDownloaded ? (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--nf-success)]" aria-hidden="true" />
                <span>{reviewLabels.downloadedReviewMsg}</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{reviewLabels.downloadReviewBtn}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
