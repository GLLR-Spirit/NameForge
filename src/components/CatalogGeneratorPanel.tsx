import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, Check, Copy, RefreshCw } from 'lucide-react';
import type { CatalogCategory } from '../data/catalog/catalogTypes';
import {
  CATALOG_OFFICIAL_LOCALES,
  compileCategoryRule,
  generateForCatalogCategory,
  getNativeLanguagePack,
  normalizeCatalogLocale,
  type CatalogLengthPreset,
  type CatalogToneStyle,
  type OfficialLocale16,
} from '../engine/catalogEngine';
import { CATALOG_GENERATOR_UI } from '../i18n/catalogGeneratorUi';
import { findSavedEntry, toggleSaveName } from '../services/storage';
import type { LanguageCode } from '../types';

interface CatalogGeneratorPanelProps {
  category: CatalogCategory;
  defaultLanguage: LanguageCode;
}

const STYLE_OPTIONS: readonly CatalogToneStyle[] = [
  'balanced',
  'epic',
  'poetic',
  'minimal',
  'ancient',
  'modern',
  'dark',
  'noble',
];

const LENGTH_OPTIONS: readonly CatalogLengthPreset[] = ['short', 'medium', 'long'];
const QTY_OPTIONS: readonly number[] = [6, 9, 12, 18];

export const CatalogGeneratorPanel: React.FC<CatalogGeneratorPanelProps> = ({
  category,
  defaultLanguage,
}) => {
  const initialLocale = useMemo(
    () => normalizeCatalogLocale(defaultLanguage),
    [defaultLanguage]
  );
  const compiledRule = useMemo(() => compileCategoryRule(category), [category]);

  const [genLocale, setGenLocale] = useState<OfficialLocale16>(initialLocale);
  const [style, setStyle] = useState<CatalogToneStyle>(compiledRule.tone);
  const [length, setLength] = useState<CatalogLengthPreset>('medium');
  const [quantity, setQuantity] = useState<number>(9);
  const [keyword, setKeyword] = useState('');
  const [seed, setSeed] = useState<number>(() => (compiledRule.seedSalt % 9000) + 101);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [savedSet, setSavedSet] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    setStyle(compiledRule.tone);
    setSeed((compiledRule.seedSalt % 9000) + 101);
    setKeyword('');
  }, [category.id, compiledRule.seedSalt, compiledRule.tone]);

  useEffect(() => {
    setGenLocale(initialLocale);
  }, [initialLocale]);

  const ui = CATALOG_GENERATOR_UI[initialLocale] ?? CATALOG_GENERATOR_UI.en;
  const pack = getNativeLanguagePack(genLocale);

  const batch = useMemo(
    () =>
      generateForCatalogCategory(category, {
        locale: genLocale,
        quantity,
        seed,
        style,
        length,
        keyword,
      }),
    [category, genLocale, quantity, seed, style, length, keyword]
  );

  useEffect(() => {
    const next = new Set<string>();
    for (const item of batch.items) {
      const entry = findSavedEntry(item.name, category.linkedGeneratorId || category.id);
      if (entry?.saved) next.add(item.name);
    }
    setSavedSet(next);
  }, [batch.items, category.id, category.linkedGeneratorId]);

  const handleCopy = async (name: string) => {
    try {
      await navigator.clipboard.writeText(name);
      setCopiedKey(name);
      window.setTimeout(() => {
        setCopiedKey((prev) => (prev === name ? null : prev));
      }, 1400);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handleSave = (name: string) => {
    const isNowSaved = toggleSaveName(
      name,
      category.linkedGeneratorId || category.id,
      style
    );
    setSavedSet((prev) => {
      const copy = new Set(prev);
      if (isNowSaved) copy.add(name);
      else copy.delete(name);
      return copy;
    });
  };

  return (
    <section
      data-testid="catalog-generator-panel"
      dir={pack.dir}
      lang={genLocale}
      className="border border-[var(--nf-border-strong)] bg-[var(--nf-surface-muted)] p-4 sm:p-5 space-y-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3
          className="text-base font-bold text-[var(--nf-ink)]"
          style={{ fontFamily: 'var(--nf-font-display)' }}
        >
          {ui.panelTitle}
        </h3>
        <button
          type="button"
          data-testid="catalog-generate-btn"
          onClick={() => setSeed((s) => (s + 37 + Math.floor(Math.random() * 997)) % 999999)}
          className="nf-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{ui.regenerate}</span>
        </button>
      </div>

      {/* Compact Responsive Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-[var(--nf-muted)]">{ui.styleLabel}</span>
          <select
            value={style}
            onChange={(e) => setStyle(e.target.value as CatalogToneStyle)}
            className="nf-input h-10 min-h-0 px-2.5 text-xs text-[var(--nf-ink)] cursor-pointer"
          >
            {(compiledRule.styleOptions ?? STYLE_OPTIONS).map((st) => (
              <option key={st} value={st}>
                {ui.styles[st]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-[var(--nf-muted)]">{ui.languageLabel}</span>
          <select
            data-testid="catalog-gen-locale-select"
            value={genLocale}
            onChange={(e) => setGenLocale(normalizeCatalogLocale(e.target.value))}
            className="nf-input h-10 min-h-0 px-2.5 text-xs text-[var(--nf-ink)] cursor-pointer"
          >
            {CATALOG_OFFICIAL_LOCALES.map((loc) => {
              const p = getNativeLanguagePack(loc);
              return (
                <option key={loc} value={loc}>
                  {p.nativeName} ({loc})
                </option>
              );
            })}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-[var(--nf-muted)]">{ui.lengthLabel}</span>
          <select
            value={length}
            onChange={(e) => setLength(e.target.value as CatalogLengthPreset)}
            className="nf-input h-10 min-h-0 px-2.5 text-xs text-[var(--nf-ink)] cursor-pointer"
          >
            {LENGTH_OPTIONS.map((len) => (
              <option key={len} value={len}>
                {ui.lengths[len]}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-[11px] font-medium text-[var(--nf-muted)]">{ui.quantityLabel}</span>
          <select
            value={quantity}
            onChange={(e) => setQuantity(Number(e.target.value))}
            className="nf-input h-10 min-h-0 px-2.5 text-xs text-[var(--nf-ink)] cursor-pointer"
          >
            {QTY_OPTIONS.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-[11px] font-medium text-[var(--nf-muted)]">{ui.keywordLabel}</span>
        <input
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder={ui.keywordPlaceholder}
          className="bg-[var(--nf-surface)] border border-[var(--nf-border)] px-3 py-2 text-xs text-[var(--nf-ink)] placeholder:text-[var(--nf-subtle)] outline-none focus:border-[var(--nf-primary)]"
        />
      </label>

      {/* Generated Name Grid (emoji-free, RTL-aware) */}
      <div
        data-testid="catalog-generated-results"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2"
      >
        {batch.items.map((item) => {
          const isCopied = copiedKey === item.name;
          const isSaved = savedSet.has(item.name);
          return (
            <div
              key={item.name}
              data-testid="catalog-generated-item"
              className="bg-[var(--nf-surface)] border border-[var(--nf-border)] px-3 py-2.5 flex items-center justify-between gap-2 min-w-0"
            >
              <span
                className="text-sm font-semibold text-[var(--nf-ink)] break-words min-w-0 rtl:tracking-normal"
                style={{ fontFamily: 'var(--nf-font-display)' }}
              >
                {item.name}
              </span>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopy(item.name)}
                  title={isCopied ? ui.copied : ui.copy}
                  aria-label={`${isCopied ? ui.copied : ui.copy}: ${item.name}`}
                  className="p-1.5 border border-[var(--nf-border)] hover:bg-[var(--nf-surface-muted)] text-[var(--nf-muted)] hover:text-[var(--nf-ink)] cursor-pointer transition"
                >
                  {isCopied ? (
                    <Check className="w-3.5 h-3.5 text-[var(--nf-success)]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleSave(item.name)}
                  title={isSaved ? ui.saved : ui.save}
                  aria-label={`${isSaved ? ui.saved : ui.save}: ${item.name}`}
                  aria-pressed={isSaved}
                  className={`p-1.5 border cursor-pointer transition ${
                    isSaved
                      ? 'border-[var(--nf-primary)] bg-[var(--nf-primary-soft)] text-[var(--nf-primary)]'
                      : 'border-[var(--nf-border)] hover:bg-[var(--nf-surface-muted)] text-[var(--nf-muted)] hover:text-[var(--nf-ink)]'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Honest origin & native convention note */}
      <div className="pt-2 border-t border-[var(--nf-border)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--nf-muted)]">
        <span className="rtl:tracking-normal">{batch.originDisclosure}</span>
        <span className="text-[10px] text-[var(--nf-subtle)] shrink-0">
          {ui.ruleSummary}: <bdi dir="ltr" className="font-mono">{batch.ruleFingerprint}</bdi>
        </span>
      </div>
    </section>
  );
};

export default CatalogGeneratorPanel;
