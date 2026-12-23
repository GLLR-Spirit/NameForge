import React, { useMemo, useState } from 'react';
import { useEscapeKey, useModalFocus } from '../hooks';
import {
  X,
  Globe,
  Sun,
  Moon,
  Laptop,
  Type,
  Zap,
  Trash2,
  AlertTriangle,
  Check,
  RotateCcw,
  Download,
  Search,
  Database,
  Palette,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { AppSettings, GenLanguageCode, TextSizeMode } from '../types';
import {
  getAlphabeticalLanguages,
  getAppSettings,
  getLocalizedGenLanguages,
  resetAllLocalData,
  saveAppSettings,
} from '../services/settings';
import {
  exportDataJSON,
  getCollections,
  getGenerationHistory,
  getSavedNames,
} from '../services/storage';
import { getTranslations } from '../i18n';
import { getLanguageReviewUiLabels } from '../i18n/languageModal';
import { getSettingsUiLabels } from '../i18n/settingsUi';
import {
  getLocaleEntry,
  getLocaleRegistryStats,
  resolveCanonicalLocale,
  resolveLocaleDirection,
} from '../i18n/localeRegistry';
import { getAutoGenFallbackNotice } from '../i18n/generatedMetadata';
import { canonicalLanguage } from '../i18n/localeRegistry';

const ANIMATIONS_TOGGLE_COPY: Record<string, { title: string; desc: string }> = {
  fr: { title: 'Animations', desc: 'Désactivées par défaut. Activez pour profiter de transitions fluides entre les pages, cartes et fenêtres.' },
  en: { title: 'Animations', desc: 'Off by default. Turn on for smooth transitions between pages, cards, and modals.' },
  es: { title: 'Animaciones', desc: 'Desactivadas por defecto. Actívalas para disfrutar de transiciones suaves entre páginas y tarjetas.' },
  de: { title: 'Animationen', desc: 'Standardmäßig deaktiviert. Aktivieren für sanfte Übergänge zwischen Seiten und Karten.' },
  it: { title: 'Animazioni', desc: 'Disattivate per impostazione predefinita. Attivale per transizioni fluide tra pagine e schede.' },
  pt: { title: 'Animações', desc: 'Desativadas por padrão. Ative para ter transições suaves entre páginas e cartões.' },
  ar: { title: 'الحركات', desc: 'مُعطّلة افتراضيًا. فعّلها للحصول على انتقالات سلسة بين الصفحات والبطاقات.' },
  tr: { title: 'Animasyonlar', desc: 'Varsayılan olarak kapalı. Sayfalar ve kartlar arasında akıcı geçişler için açın.' },
  ja: { title: 'アニメーション', desc: '初期設定ではオフです。オンにするとページやカードの切り替えが滑らかになります。' },
  ko: { title: '애니메이션', desc: '기본값은 꺼짐입니다. 켜면 페이지 및 카드 전환이 부드럽게 표시됩니다.' },
  zh: { title: '动画效果', desc: '默认关闭。开启后可在切换页面、卡片和弹窗时体验流畅过渡。' },
  ru: { title: 'Анимации', desc: 'По умолчанию отключены. Включите для плавных переходов между страницами и карточками.' },
  hi: { title: 'एनीमेशन', desc: 'डिफ़ॉल्ट रूप से बंद। पेज और कार्ड के बीच सहज संक्रमण के लिए चालू करें।' },
  nl: { title: 'Animaties', desc: 'Standaard uitgeschakeld. Schakel in voor vloeiende overgangen tussen pagina’s en kaarten.' },
  pl: { title: 'Animacje', desc: 'Domyślnie wyłączone. Włącz, aby uzyskać płynne przejścia między stronami i kartami.' },
  id: { title: 'Animasi', desc: 'Nonaktif secara default. Aktifkan untuk transisi halus antar halaman dan kartu.' },
};
import {
  buildNativeReviewPack,
  formatNativeReviewMarkdown,
} from '../i18n/nativeReviewExport';

interface SettingsModalProps {
  onClose: () => void;
  onSettingsChanged?: (settings: AppSettings) => void;
}

type SettingsTab = 'appearance' | 'languages' | 'data';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  onClose,
  onSettingsChanged,
}) => {
  useEscapeKey(onClose);
  const modalRef = useModalFocus<HTMLDivElement>();
  const [settings, setSettings] = useState<AppSettings>(getAppSettings());
  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');
  const [langQuery, setLangQuery] = useState('');
  const [showConfirmReset, setShowConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);
  const [prefsDone, setPrefsDone] = useState(false);
  const [backupDone, setBackupDone] = useState(false);
  const [reviewDownloaded, setReviewDownloaded] = useState(false);
  const [dataTick, setDataTick] = useState(0);

  const canonicalLang = resolveCanonicalLocale(settings.language);
  const t = getTranslations(canonicalLang).settingsModal;
  const ui = getSettingsUiLabels(canonicalLang);
  const reviewLabels = getLanguageReviewUiLabels(canonicalLang);
  const stats = getLocaleRegistryStats();
  const activeEntry = getLocaleEntry(canonicalLang);
  const activeDir = resolveLocaleDirection(canonicalLang);

  const storageSummary = useMemo(() => {
    void dataTick;
    return {
      saved: getSavedNames().length,
      collections: getCollections().length,
      history: getGenerationHistory().length,
    };
  }, [dataTick]);

  const sortedLanguages = useMemo(
    () => getAlphabeticalLanguages(canonicalLang),
    [canonicalLang]
  );
  const filteredLanguages = useMemo(() => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return sortedLanguages;
    return sortedLanguages.filter(
      (lang) =>
        lang.code.toLowerCase().includes(q) ||
        lang.label.toLowerCase().includes(q) ||
        lang.native.toLowerCase().includes(q)
    );
  }, [sortedLanguages, langQuery]);

  const localizedGenLanguages = useMemo(
    () => getLocalizedGenLanguages(canonicalLang),
    [canonicalLang]
  );

  const handleUpdate = (partial: Partial<AppSettings>) => {
    const updated = saveAppSettings(partial);
    setSettings(updated);
    if (onSettingsChanged) onSettingsChanged(updated);
  };

  const handleResetPreferences = () => {
    handleUpdate({
      theme: 'light',
      textSize: 'normal',
      reduceMotion: true,
      defaultGenLanguage: 'auto',
    });
    setPrefsDone(true);
    setTimeout(() => setPrefsDone(false), 2400);
  };

  const handleExportBackup = () => {
    const payload = exportDataJSON();
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    const dateTag = new Date().toISOString().slice(0, 10);
    anchor.href = url;
    anchor.download = `nameforge-backup-${dateTag}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
    setBackupDone(true);
    setTimeout(() => setBackupDone(false), 2400);
  };

  const handleResetData = () => {
    resetAllLocalData();
    setShowConfirmReset(false);
    setDataTick((n) => n + 1);
    setResetDone(true);
    setTimeout(() => setResetDone(false), 2600);
  };

  const handleDownloadReview = () => {
    const pack = buildNativeReviewPack(settings.language);
    const md = formatNativeReviewMarkdown(pack);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `nameforge-review-${settings.language}.md`;
    anchor.click();
    URL.revokeObjectURL(url);
    setReviewDownloaded(true);
    setTimeout(() => setReviewDownloaded(false), 2400);
  };

  const activeThemeLabel =
    settings.theme === 'dark'
      ? t.themeDark
      : settings.theme === 'light'
        ? t.themeLight
        : t.themeSystem;

  const activeSizeLabel =
    settings.textSize === 'compact'
      ? t.textCompact
      : settings.textSize === 'large'
        ? t.textLarge
        : t.textNormal;

  const previewFontSizeClass =
    settings.textSize === 'compact'
      ? 'text-xs'
      : settings.textSize === 'large'
        ? 'text-base'
        : 'text-sm';

  const tabs: Array<{
    id: SettingsTab;
    label: string;
    hint: string;
    Icon: React.FC<{ className?: string }>;
  }> = [
    {
      id: 'appearance',
      label: ui.tabs.appearance,
      hint: `${activeThemeLabel} · ${activeSizeLabel}`,
      Icon: Palette,
    },
    {
      id: 'languages',
      label: ui.tabs.languages,
      hint: `${activeEntry.code.toUpperCase()} · ${stats.total}`,
      Icon: Globe,
    },
    {
      id: 'data',
      label: ui.tabs.data,
      hint: `${ui.savedNamesLabel}: ${storageSummary.saved}`,
      Icon: Database,
    },
  ];

  return (
    <div
      ref={modalRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      dir={activeDir}
      lang={canonicalLang}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/65 backdrop-blur-sm animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-3xl bg-[var(--nf-surface)] border-t sm:border border-[var(--nf-border-strong)] rounded-t-2xl sm:rounded-[var(--nf-radius-card)] shadow-2xl overflow-hidden max-h-[92dvh] sm:max-h-[90vh] md:h-[min(88vh,740px)] flex flex-col text-[var(--nf-ink)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5 border-b border-[var(--nf-border)] bg-[var(--nf-surface-muted)] shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[var(--nf-surface)] border border-[var(--nf-border)] flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4 text-[var(--nf-accent-ink)]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2
                id="settings-title"
                className="text-lg sm:text-xl font-bold text-[var(--nf-ink)] leading-tight"
                style={{ fontFamily: 'var(--nf-font-display)' }}
              >
                {t.title}
              </h2>
              <p className="text-xs text-[var(--nf-muted)] mt-0.5 line-clamp-2">{t.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl bg-[var(--nf-surface)] border border-[var(--nf-border)] hover:border-[var(--nf-border-strong)] flex items-center justify-center text-[var(--nf-muted)] hover:text-[var(--nf-ink)] transition cursor-pointer shrink-0"
            aria-label={t.closeBtn}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mobile / Compact 3-Column Tab Bar */}
        <div
          role="tablist"
          aria-label={t.title}
          className="grid grid-cols-3 md:hidden gap-1.5 px-3 py-2.5 border-b border-[var(--nf-border)] bg-[var(--nf-page-bg)] shrink-0"
        >
          {tabs.map(({ id, label, Icon }) => {
            const isSelected = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(id)}
                className={`min-h-[54px] px-1.5 py-2 rounded-xl text-[11px] font-semibold flex flex-col items-center justify-center gap-1 min-w-0 leading-tight text-center transition cursor-pointer border ${
                  isSelected
                    ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                    : 'bg-[var(--nf-surface)] text-[var(--nf-muted)] border-[var(--nf-border)]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="line-clamp-1 max-w-full">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Main Body: Sidebar (desktop) + Active Panel */}
        <div className="flex flex-1 min-h-0 flex-col md:flex-row">
          {/* Desktop Sidebar Navigation */}
          <aside
            role="tablist"
            aria-label={t.title}
            aria-orientation="vertical"
            className="hidden md:flex md:flex-col md:w-56 shrink-0 border-e border-[var(--nf-border)] bg-[var(--nf-page-bg)] p-3 gap-1.5"
          >
            {tabs.map(({ id, label, hint, Icon }) => {
              const isSelected = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveTab(id)}
                  className={`w-full text-start px-3 py-3 rounded-xl border transition flex items-start gap-2.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--nf-surface)] border-[var(--nf-primary)] text-[var(--nf-ink)] shadow-sm'
                      : 'bg-transparent border-transparent text-[var(--nf-muted)] hover:bg-[var(--nf-surface)] hover:text-[var(--nf-ink)]'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      isSelected ? 'text-[var(--nf-accent-ink)]' : 'text-[var(--nf-subtle)]'
                    }`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-bold leading-snug">{label}</div>
                    <div className="text-[10px] text-[var(--nf-subtle)] truncate mt-0.5 nf-bidi-isolate">
                      {hint}
                    </div>
                  </div>
                </button>
              );
            })}

            <div className="mt-auto p-3 rounded-xl bg-[var(--nf-surface)] border border-[var(--nf-border)] text-[11px] text-[var(--nf-muted)] space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[var(--nf-ink)]">
                <ShieldCheck className="w-3.5 h-3.5 text-[var(--nf-success)] shrink-0" aria-hidden="true" />
                <span>{ui.tabs.data}</span>
              </div>
              <p className="leading-snug text-[10px]">{ui.storedLocallyTitle}</p>
            </div>
          </aside>

          {/* Right Scrollable Content Panel */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 text-xs">
            {/* Inline Feedback Banners */}
            {resetDone && (
              <div role="status" className="p-3 bg-[var(--nf-success-bg)] border border-[var(--nf-success-border)] rounded-xl text-[var(--nf-success)] flex items-center gap-2 font-semibold">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.dataClearedMsg}</span>
              </div>
            )}
            {prefsDone && (
              <div role="status" className="p-3 bg-[var(--nf-success-bg)] border border-[var(--nf-success-border)] rounded-xl text-[var(--nf-success)] flex items-center gap-2 font-semibold">
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{ui.resetPrefsDone}</span>
              </div>
            )}

            {/* TAB 1: APPEARANCE & READING */}
            {activeTab === 'appearance' && (
              <div className="space-y-6">
                {/* Theme Selector with Mini Visual Swatches */}
                <section className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--nf-ink)] flex items-center gap-2">
                      <Sun className="w-4 h-4 text-[var(--nf-accent-ink)]" aria-hidden="true" />
                      <span>{t.themeTitle}</span>
                    </h3>
                    <p className="text-[var(--nf-muted)] mt-1 leading-relaxed">
                      {t.themeDesc} {ui.themePreviewNote}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {([
                      { id: 'light', label: t.themeLight, Icon: Sun, swatch: 'bg-[#FAF6F0] border-[#D8CBB8]' },
                      { id: 'dark', label: t.themeDark, Icon: Moon, swatch: 'bg-[#1D1611] border-[#4A3B30]' },
                      { id: 'system', label: t.themeSystem, Icon: Laptop, swatch: 'bg-gradient-to-br from-[#FAF6F0] via-[#FAF6F0] to-[#1D1611] border-[#A6927A]' },
                    ] as const).map(({ id, label, Icon, swatch }) => {
                      const isActive = settings.theme === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => handleUpdate({ theme: id })}
                          aria-pressed={isActive}
                          className={`min-h-[76px] p-3 rounded-xl border text-start transition flex flex-col justify-between gap-2 cursor-pointer ${
                            isActive
                              ? 'bg-[var(--nf-primary-soft)] border-[var(--nf-primary)] text-[var(--nf-ink)] ring-1 ring-[var(--nf-primary)]'
                              : 'bg-[var(--nf-surface-muted)] border-[var(--nf-border)] hover:border-[var(--nf-primary)] text-[var(--nf-muted)]'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full">
                            <span
                              aria-hidden="true"
                              className={`w-8 h-5 rounded-md border ${swatch}`}
                            />
                            {isActive ? (
                              <span className="w-5 h-5 rounded-full bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] flex items-center justify-center">
                                <Check className="w-3 h-3" aria-hidden="true" />
                              </span>
                            ) : (
                              <Icon className="w-4 h-4 text-[var(--nf-subtle)]" aria-hidden="true" />
                            )}
                          </div>
                          <span className="text-xs font-bold text-[var(--nf-ink)]">{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Text Size Selector with Live Preview */}
                <section className="space-y-3 pt-5 border-t border-[var(--nf-border)]">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--nf-ink)] flex items-center gap-2">
                      <Type className="w-4 h-4 text-[var(--nf-secondary-ink)]" aria-hidden="true" />
                      <span>{t.textSizeTitle}</span>
                    </h3>
                    <p className="text-[var(--nf-muted)] mt-1 leading-relaxed">{t.textSizeDesc}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {([
                      { size: 'compact' as TextSizeMode, label: t.textCompact, scale: 'text-xs' },
                      { size: 'normal' as TextSizeMode, label: t.textNormal, scale: 'text-sm' },
                      { size: 'large' as TextSizeMode, label: t.textLarge, scale: 'text-base' },
                    ]).map(({ size, label, scale }) => {
                      const isActive = settings.textSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => handleUpdate({ textSize: size })}
                          aria-pressed={isActive}
                          className={`min-h-[56px] p-2.5 rounded-xl border flex flex-col items-center justify-center gap-0.5 transition cursor-pointer ${
                            isActive
                              ? 'bg-[var(--nf-primary-soft)] border-[var(--nf-primary)] text-[var(--nf-ink)] font-bold ring-1 ring-[var(--nf-primary)]'
                              : 'bg-[var(--nf-surface-muted)] border-[var(--nf-border)] hover:border-[var(--nf-primary)] text-[var(--nf-muted)]'
                          }`}
                        >
                          <span className={`${scale} font-bold leading-none`} aria-hidden="true">Aa</span>
                          <span className="text-[11px]">{label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="p-3.5 rounded-xl bg-[var(--nf-page-bg)] border border-[var(--nf-border)] space-y-1">
                    <div className="font-mono text-[10px] uppercase tracking-[0.12em] rtl:font-sans rtl:normal-case rtl:tracking-normal rtl:text-[11px] rtl:font-semibold text-[var(--nf-subtle)]">
                      {ui.textSizePreviewLabel}
                    </div>
                    <p className={`${previewFontSizeClass} text-[var(--nf-ink)] font-medium leading-relaxed transition-all`}>
                      {ui.textSizePreviewSample}
                    </p>
                  </div>
                </section>

                {/* Animations Toggle (OFF by default) */}
                {(() => {
                  const animationsOn = !settings.reduceMotion;
                  const animCopy = ANIMATIONS_TOGGLE_COPY[canonicalLanguage(canonicalLang)] || ANIMATIONS_TOGGLE_COPY.en;
                  return (
                    <section className="pt-5 border-t border-[var(--nf-border)]">
                      <div className="p-3.5 rounded-xl bg-[var(--nf-surface-muted)] border border-[var(--nf-border)] flex items-center justify-between gap-4">
                        <div className="min-w-0">
                          <h3 className="text-sm font-bold text-[var(--nf-ink)] flex items-center gap-2">
                            <Zap className="w-4 h-4 text-[var(--nf-accent-ink)] shrink-0" aria-hidden="true" />
                            <span>{animCopy.title}</span>
                          </h3>
                          <p className="text-[var(--nf-muted)] mt-1 leading-relaxed">{animCopy.desc}</p>
                        </div>
                        <div className="flex items-center gap-2.5 shrink-0">
                          <span className={`font-mono text-[10px] font-bold uppercase ${animationsOn ? 'text-[var(--nf-primary)]' : 'text-[var(--nf-subtle)]'}`}>
                            {animationsOn ? ui.onLabel : ui.offLabel}
                          </span>
                          <button
                            type="button"
                            role="switch"
                            data-testid="settings-animations-switch"
                            aria-checked={animationsOn}
                            aria-label={animCopy.title}
                            onClick={() => handleUpdate({ reduceMotion: animationsOn })}
                            className={`relative w-12 h-7 rounded-full transition-colors cursor-pointer shrink-0 border ${
                              animationsOn
                                ? 'bg-[var(--nf-primary)] border-[var(--nf-primary)]'
                                : 'bg-[var(--nf-border-strong)] border-[var(--nf-border-strong)]'
                            }`}
                          >
                            <span
                              className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${
                                animationsOn
                                  ? 'translate-x-[22px] rtl:-translate-x-[22px]'
                                  : 'translate-x-[3px] rtl:-translate-x-[3px]'
                              }`}
                            />
                          </button>
                        </div>
                      </div>
                    </section>
                  );
                })()}
              </div>
            )}

            {/* TAB 2: LANGUAGES */}
            {activeTab === 'languages' && (
              <div className="space-y-6">
                <section className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-[var(--nf-ink)] flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[var(--nf-accent-ink)]" aria-hidden="true" />
                      <span>{t.languageTitle} ({stats.completePacks}/{stats.total})</span>
                    </h3>
                    <span dir={activeEntry.dir} className="font-mono text-[11px] font-semibold text-[var(--nf-primary)] nf-bidi-isolate">
                      {activeEntry.native} · {activeEntry.code}
                    </span>
                  </div>
                  <p className="text-[var(--nf-muted)] leading-relaxed">{t.languageDesc}</p>

                  {/* Search Filter */}
                  <div className="relative">
                    <Search className="w-4 h-4 text-[var(--nf-subtle)] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                      type="text"
                      value={langQuery}
                      onChange={(e) => setLangQuery(e.target.value)}
                      placeholder={ui.searchLanguagePlaceholder}
                      aria-label={ui.searchLanguagePlaceholder}
                      className="nf-input w-full h-11 ps-10 pe-9 text-xs font-medium"
                    />
                    {langQuery && (
                      <button
                        type="button"
                        onClick={() => setLangQuery('')}
                        className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 text-[var(--nf-muted)] hover:text-[var(--nf-ink)] cursor-pointer"
                        aria-label={t.closeBtn}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {/* 16-Language Responsive Grid */}
                  {filteredLanguages.length === 0 ? (
                    <div className="p-4 rounded-xl border border-dashed border-[var(--nf-border-strong)] text-center text-[var(--nf-muted)]">
                      {ui.noLanguageFound}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[19rem] overflow-y-auto pe-1">
                      {filteredLanguages.map((lang) => {
                        const isActive = canonicalLang === lang.code;
                        const entry = getLocaleEntry(lang.code);
                        const isHumanVerified = Boolean(entry.nativeHumanValidated);
                        const statusBadge = isHumanVerified
                          ? reviewLabels.verifiedBadge
                          : reviewLabels.awaitingReviewBadge;
                        const statusClass = isHumanVerified
                          ? 'text-[var(--nf-success)]'
                          : 'text-[var(--nf-secondary-ink)]';
                        return (
                          <button
                            key={lang.code}
                            type="button"
                            onClick={() => handleUpdate({ language: lang.code })}
                            aria-pressed={isActive}
                            className={`min-h-[54px] py-2.5 px-3 rounded-xl border text-start transition flex items-center justify-between gap-2 cursor-pointer ${
                              isActive
                                ? 'bg-[var(--nf-primary-soft)] border-[var(--nf-primary)] text-[var(--nf-ink)] ring-1 ring-[var(--nf-primary)]'
                                : 'bg-[var(--nf-surface-muted)] border-[var(--nf-border)] hover:border-[var(--nf-primary)] text-[var(--nf-muted)]'
                            }`}
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                aria-hidden="true"
                                className="nf-bidi-ltr min-w-[2.5rem] h-8 px-1.5 rounded-lg bg-[var(--nf-surface)] border border-[var(--nf-border)] flex items-center justify-center font-mono text-[10px] font-bold uppercase text-[var(--nf-muted)] shrink-0 whitespace-nowrap"
                              >
                                {lang.code}
                              </span>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                  <span dir={lang.dir} className="text-xs font-bold leading-tight truncate text-[var(--nf-ink)] nf-bidi-isolate">
                                    {lang.native}
                                  </span>
                                  {lang.dir === 'rtl' && (
                                    <span className="nf-bidi-ltr font-mono text-[9px] font-bold uppercase text-[var(--nf-warning)] shrink-0">
                                      RTL
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] text-[var(--nf-subtle)] truncate">{lang.label}</div>
                                <div className={`text-[9px] font-semibold truncate ${statusClass}`}>
                                  {statusBadge}
                                </div>
                              </div>
                            </div>
                            {isActive && (
                              <span className="w-5 h-5 rounded-full bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] flex items-center justify-center shrink-0">
                                <Check className="w-3 h-3" aria-hidden="true" />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Honest Review Status Banner */}
                  <div className="p-3 rounded-xl border border-[var(--nf-border)] bg-[var(--nf-surface-muted)] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="space-y-0.5 min-w-0">
                      <p className="font-bold text-[var(--nf-ink)]">{reviewLabels.reviewBannerTitle}</p>
                      <p className="text-[11px] text-[var(--nf-muted)] leading-relaxed">
                        {activeEntry.translationStatus === 'verified'
                          ? reviewLabels.verifiedStatus
                          : `${reviewLabels.awaitingReviewStatus}.`}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleDownloadReview}
                      className="nf-btn-secondary min-h-[38px] py-1.5 px-3 text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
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
                </section>

                {/* Default Generation Language */}
                <section className="space-y-3 pt-5 border-t border-[var(--nf-border)]">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--nf-ink)] flex items-center gap-2">
                      <Globe className="w-4 h-4 text-[var(--nf-primary)]" aria-hidden="true" />
                      <span>{t.genLangTitle}</span>
                    </h3>
                    <p className="text-[var(--nf-muted)] mt-1 leading-relaxed">{ui.genLangHint}</p>
                  </div>
                  <select
                    id="settings-default-generation-language"
                    aria-label={t.genLangTitle}
                    value={settings.defaultGenLanguage}
                    onChange={(e) =>
                      handleUpdate({ defaultGenLanguage: e.target.value as GenLanguageCode })
                    }
                    className="nf-input w-full h-11 px-3 text-xs font-medium"
                  >
                    {localizedGenLanguages.map((gl) => (
                      <option key={gl.code} value={gl.code}>
                        {gl.label} — {gl.desc}
                      </option>
                    ))}
                  </select>
                  {settings.defaultGenLanguage === 'auto' && !activeEntry.genLanguageReady && (
                    <p className="text-[11px] text-[var(--nf-warning)] bg-[var(--nf-warning-bg)] border border-[var(--nf-warning-border)] rounded-lg px-2.5 py-1.5 leading-relaxed">
                      {getAutoGenFallbackNotice(canonicalLang)}
                    </p>
                  )}
                </section>
              </div>
            )}

            {/* TAB 3: DATA, BACKUP & RESET */}
            {activeTab === 'data' && (
              <div className="space-y-6">
                {/* Local Storage Summary */}
                <section className="space-y-3">
                  <div>
                    <h3 className="text-sm font-bold text-[var(--nf-ink)] flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[var(--nf-success)]" aria-hidden="true" />
                      <span>{ui.storedLocallyTitle}</span>
                    </h3>
                    <p className="text-[var(--nf-muted)] mt-1 leading-relaxed">{t.dataDesc}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {[
                      { label: ui.savedNamesLabel, value: storageSummary.saved },
                      { label: ui.collectionsLabel, value: storageSummary.collections },
                      { label: ui.historyLabel, value: storageSummary.history },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className="p-3 rounded-xl bg-[var(--nf-page-bg)] border border-[var(--nf-border)] text-center"
                      >
                        <div className="text-lg sm:text-xl font-bold font-mono text-[var(--nf-ink)] tabular-nums">
                          {stat.value}
                        </div>
                        <div className="text-[10px] sm:text-[11px] text-[var(--nf-muted)] mt-0.5 truncate">
                          {stat.label}
                        </div>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={handleExportBackup}
                    className="nf-btn-secondary w-full sm:w-auto min-h-[42px] py-2 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {backupDone ? (
                      <>
                        <Check className="w-4 h-4 text-[var(--nf-success)]" aria-hidden="true" />
                        <span>{ui.exportedJsonMsg}</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" aria-hidden="true" />
                        <span>{ui.exportJsonBtn}</span>
                      </>
                    )}
                  </button>
                </section>

                {/* Reset Display Preferences (Non-Destructive) */}
                <section className="space-y-2.5 pt-5 border-t border-[var(--nf-border)]">
                  <h3 className="text-sm font-bold text-[var(--nf-ink)] flex items-center gap-2">
                    <RotateCcw className="w-4 h-4 text-[var(--nf-secondary-ink)]" aria-hidden="true" />
                    <span>{ui.resetPrefsTitle}</span>
                  </h3>
                  <p className="text-[var(--nf-muted)] leading-relaxed">{ui.resetPrefsDesc}</p>
                  <button
                    type="button"
                    onClick={handleResetPreferences}
                    className="nf-btn-secondary w-full sm:w-auto min-h-[42px] py-2 px-4 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{ui.resetPrefsBtn}</span>
                  </button>
                </section>

                {/* Destructive Data Clear */}
                <section className="space-y-3 pt-5 border-t border-[var(--nf-border)]">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--nf-danger)]">
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                    <h3>{ui.dangerZoneTitle}</h3>
                  </div>
                  {!showConfirmReset ? (
                    <button
                      type="button"
                      onClick={() => setShowConfirmReset(true)}
                      className="w-full sm:w-auto min-h-[42px] py-2.5 px-4 rounded-xl border border-[var(--nf-danger-border)] bg-[var(--nf-danger-bg)] text-[var(--nf-danger)] font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      <span>{t.clearDataBtn}</span>
                    </button>
                  ) : (
                    <div className="p-4 rounded-xl bg-[var(--nf-danger-bg)] border border-[var(--nf-danger-border)] space-y-3">
                      <div className="flex items-start gap-2.5 text-[var(--nf-danger)]">
                        <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <h4 className="font-bold text-[var(--nf-ink)]">{t.confirmClearTitle}</h4>
                          <p className="text-[11px] text-[var(--nf-muted)] mt-1 leading-relaxed">
                            {t.confirmClearMsg}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleResetData}
                          className="min-h-[42px] py-2 px-4 rounded-lg bg-[var(--nf-danger)] text-white font-bold transition cursor-pointer"
                        >
                          {t.confirmClearYes}
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowConfirmReset(false)}
                          className="nf-btn-secondary min-h-[42px] py-2 px-4 text-xs cursor-pointer"
                        >
                          {t.confirmClearCancel}
                        </button>
                      </div>
                    </div>
                  )}
                </section>
              </div>
            )}
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-t border-[var(--nf-border)] bg-[var(--nf-surface-muted)] flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] text-[var(--nf-muted)] truncate nf-bidi-isolate">
            {activeEntry.native} · {activeThemeLabel} · {activeSizeLabel}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="nf-btn-primary min-h-[40px] py-2 px-5 text-xs font-semibold cursor-pointer shrink-0"
          >
            {t.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
};
