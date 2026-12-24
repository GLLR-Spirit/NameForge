import React from 'react';
import {
  RefreshCw,
  X,
  SlidersHorizontal,
  ChevronDown,
} from 'lucide-react';
import { FormatOption, GenderOption, GeneratorId, GenLanguageCode, LengthOption } from '../types';
import { getStyleOptions } from '../data/styles';
import { getAppSettings, getLocalizedGenLanguages } from '../services/settings';
import { getTranslations } from '../i18n';
import { getLocalizedStyleLabel } from '../i18n/styleLabels';
import { canonicalLanguage, getLocaleEntry, resolveCanonicalLocale } from '../i18n/localeRegistry';
import { getAutoGenFallbackNotice } from '../i18n/generatedMetadata';
import { getEngineUiLabels, getMethodOptionLabels } from '../i18n/engineLabels';
import {
  getSubcategoryProfiles,
  getN4ArchetypesForSubcategory,
  getContextualParamSchemaForGenerator,
  type ContextualParams,
  type GenerationMethod,
} from '../engine';

interface GeneratorControlProps {
  generatorId?: GeneratorId;
  style: string;
  onStyleChange: (s: string) => void;
  length: LengthOption;
  onLengthChange: (l: LengthOption) => void;
  format: FormatOption;
  onFormatChange: (f: FormatOption) => void;
  gender: GenderOption;
  onGenderChange: (g: GenderOption) => void;
  genLanguage?: GenLanguageCode;
  onGenLanguageChange?: (gl: GenLanguageCode) => void;
  quantity?: number;
  onQuantityChange?: (q: number) => void;
  keyword?: string;
  onKeywordChange?: (kw: string) => void;
  subcategoryId?: string;
  onSubcategoryChange?: (id: string | undefined) => void;
  n4ArchetypeId?: string;
  onN4ArchetypeChange?: (id: string | undefined) => void;
  contextualParams?: ContextualParams;
  onContextualParamsChange?: (params: ContextualParams) => void;
  generationMethod?: GenerationMethod | 'auto';
  onGenerationMethodChange?: (m: GenerationMethod | 'auto') => void;
  onGenerate: () => void;
  isGenerating?: boolean;
  advancedExtra?: React.ReactNode;
}

const QUANTITY_WORD: Record<string, string> = {
  en: 'names', fr: 'noms', es: 'nombres', de: 'Namen', it: 'nomi', pt: 'nomes',
  ar: 'أسماء', tr: 'isim', ja: '個', ko: '개', zh: '个名称', ru: 'имён', hi: 'नाम',
  nl: 'namen', pl: 'nazw', sv: 'namn', vi: 'tên', id: 'nama', th: 'ชื่อ', el: 'ονόματα',
  he: 'שמות', cs: 'jmen', ro: 'nume', da: 'navne', fi: 'nimeä',
  uk: 'імен', bn: 'টি নাম', nb: 'navn',
};

const KEYWORD_COPY: Record<string, { label: string; placeholder: string; clear: string }> = {
  en: { label: 'Keyword', placeholder: 'Optional keyword or root (e.g. Luna, Nova, Wolf)...', clear: 'Clear keyword' },
  fr: { label: 'Mot-clé', placeholder: 'Mot-clé optionnel (ex. Luna, Nova, Loup)...', clear: 'Effacer le mot-clé' },
  es: { label: 'Palabra clave', placeholder: 'Palabra clave opcional (p. ej., Luna, Nova)...', clear: 'Borrar palabra clave' },
  de: { label: 'Stichwort', placeholder: 'Optionales Stichwort (z. B. Luna, Nova)...', clear: 'Stichwort löschen' },
  it: { label: 'Parola chiave', placeholder: 'Parola chiave facoltativa (es. Luna, Nova)...', clear: 'Cancella parola chiave' },
  pt: { label: 'Palavra-chave', placeholder: 'Palavra-chave opcional (ex.: Luna, Nova)...', clear: 'Limpar palavra-chave' },
  ar: { label: 'كلمة مفتاحية', placeholder: 'كلمة مفتاحية اختيارية (مثل Luna، Nova)...', clear: 'مسح الكلمة المفتاحية' },
  tr: { label: 'Anahtar kelime', placeholder: 'İsteğe bağlı anahtar kelime (örn. Luna, Nova)...', clear: 'Anahtar kelimeyi temizle' },
  ja: { label: 'キーワード', placeholder: '任意のキーワード（例：Luna、Nova）…', clear: 'キーワードをクリア' },
  ko: { label: '키워드', placeholder: '선택 사항 키워드 (예: Luna, Nova)…', clear: '키워드 지우기' },
  zh: { label: '关键词', placeholder: '可选关键词（例如 Luna、Nova）…', clear: '清除关键词' },
  ru: { label: 'Ключевое слово', placeholder: 'Необязательное слово (например, Luna, Nova)...', clear: 'Очистить слово' },
  hi: { label: 'कीवर्ड', placeholder: 'वैकल्पिक कीवर्ड (जैसे Luna, Nova)…', clear: 'कीवर्ड हटाएँ' },
  nl: { label: 'Trefwoord', placeholder: 'Optioneel trefwoord (bijv. Luna, Nova)...', clear: 'Zoekwoord wissen' },
  pl: { label: 'Słowo kluczowe', placeholder: 'Opcjonalne słowo (np. Luna, Nova)...', clear: 'Wyczyść słowo' },
  id: { label: 'Kata kunci', placeholder: 'Kata kunci opsional (mis. Luna, Nova)...', clear: 'Hapus kata kunci' },
};

const MORE_OPTIONS_COPY: Record<string, string> = {
  en: 'More options',
  fr: 'Plus d’options',
  es: 'Más opciones',
  de: 'Weitere Optionen',
  it: 'Altre opzioni',
  pt: 'Mais opções',
  ar: 'خيارات إضافية',
  tr: 'Daha fazla seçenek',
  ja: '詳細オプション',
  ko: '추가 옵션',
  zh: '更多选项',
  ru: 'Больше параметров',
  hi: 'अधिक विकल्प',
  nl: 'Meer opties',
  pl: 'Więcej opcji',
  id: 'Opsi lainnya',
};

const EXTRA_OPTIONS_COPY: Record<
  string,
  { formatCompound: string; formatMinimal: string; genderNeutral: string }
> = {
  en: { formatCompound: 'Compound (Two-part)', formatMinimal: 'Minimal (Compact)', genderNeutral: 'Neutral / Unisex' },
  fr: { formatCompound: 'Composé (Double racine)', formatMinimal: 'Minimaliste (Court)', genderNeutral: 'Neutre / Mixte' },
  es: { formatCompound: 'Compuesto (Doble raíz)', formatMinimal: 'Minimalista (Corto)', genderNeutral: 'Neutro / Mixto' },
  de: { formatCompound: 'Zusammengesetzt', formatMinimal: 'Minimalistisch (Kurz)', genderNeutral: 'Neutral / Unisex' },
  it: { formatCompound: 'Composto (Doppia radice)', formatMinimal: 'Minimale (Breve)', genderNeutral: 'Neutro / Unisex' },
  pt: { formatCompound: 'Composto (Duas partes)', formatMinimal: 'Minimalista (Curto)', genderNeutral: 'Neutro / Unissex' },
  ar: { formatCompound: 'مركّب (ثنائي الجذر)', formatMinimal: 'موجز (قصير)', genderNeutral: 'محايد' },
  tr: { formatCompound: 'Bileşik (Çift kök)', formatMinimal: 'Minimal (Kısa)', genderNeutral: 'Nötr / Unisex' },
  ja: { formatCompound: '複合（2語構成）', formatMinimal: 'ミニマル（簡潔）', genderNeutral: '中性 / ユニセックス' },
  ko: { formatCompound: '복합형 (2어근)', formatMinimal: '미니멀 (간결형)', genderNeutral: '중성 / 남녀공용' },
  zh: { formatCompound: '复合词（双词根）', formatMinimal: '极简（短小）', genderNeutral: '中性 / 通用' },
  ru: { formatCompound: 'Составное (два корня)', formatMinimal: 'Минималистичное', genderNeutral: 'Нейтральный / Унисекс' },
  hi: { formatCompound: 'संयुक्त (दो भाग)', formatMinimal: 'न्यूनतम (संक्षिप्त)', genderNeutral: 'तटस्थ / यूनिसेक्स' },
  nl: { formatCompound: 'Samengesteld', formatMinimal: 'Minimaal (Kort)', genderNeutral: 'Neutraal / Unisex' },
  pl: { formatCompound: 'Złożony (dwuczłonowy)', formatMinimal: 'Minimalny (Krótki)', genderNeutral: 'Neutralny / Uniseks' },
  id: { formatCompound: 'Majemuk (Dua bagian)', formatMinimal: 'Minimalis (Singkat)', genderNeutral: 'Netral / Uniseks' },
};

export const GeneratorControl: React.FC<GeneratorControlProps> = ({
  generatorId,
  style,
  onStyleChange,
  length,
  onLengthChange,
  format,
  onFormatChange,
  gender,
  onGenderChange,
  genLanguage = 'auto',
  onGenLanguageChange,
  quantity = 9,
  onQuantityChange,
  keyword = '',
  onKeywordChange,
  subcategoryId,
  onSubcategoryChange,
  n4ArchetypeId,
  onN4ArchetypeChange,
  contextualParams = {},
  onContextualParamsChange,
  generationMethod = 'auto',
  onGenerationMethodChange,
  onGenerate,
  isGenerating = false,
  advancedExtra,
}) => {
  const settings = getAppSettings();
  const lang = resolveCanonicalLocale(settings.language);
  const t = getTranslations(lang).generatorControl;
  const engineLabels = getEngineUiLabels(lang);
  const styles = getStyleOptions(generatorId);
  const dataLang = canonicalLanguage(lang);
  const namesLabel = QUANTITY_WORD[dataLang] || 'names';
  const keywordLabels = KEYWORD_COPY[dataLang] || KEYWORD_COPY.en;
  const moreOptionsLabel = MORE_OPTIONS_COPY[dataLang] || MORE_OPTIONS_COPY.en;
  const extraOptions = EXTRA_OPTIONS_COPY[dataLang] || EXTRA_OPTIONS_COPY.en;
  const methodOptions = getMethodOptionLabels(lang);
  const genLanguages = React.useMemo(() => getLocalizedGenLanguages(lang), [lang]);
  const showAutoFallbackNotice = genLanguage === 'auto' && !getLocaleEntry(lang).genLanguageReady;
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  const isFr = lang.startsWith('fr');
  const subcategories = React.useMemo(
    () => (generatorId ? getSubcategoryProfiles(generatorId) : []),
    [generatorId]
  );
  const n4Archetypes = React.useMemo(
    () => (generatorId && subcategoryId ? getN4ArchetypesForSubcategory(generatorId, subcategoryId) : []),
    [generatorId, subcategoryId]
  );
  const contextSchema = React.useMemo(
    () => (generatorId ? getContextualParamSchemaForGenerator(generatorId) : null),
    [generatorId]
  );

  const activeAdvancedCount =
    (subcategoryId ? 1 : 0) +
    (n4ArchetypeId ? 1 : 0) +
    (format !== 'title' ? 1 : 0) +
    (gender !== 'any' ? 1 : 0) +
    Object.values(contextualParams).filter((v) => v && v !== 'any').length +
    (generationMethod && generationMethod !== 'auto' ? 1 : 0);

  React.useEffect(() => {
    if (styles.length > 0 && !styles.some((s) => s.key === style)) {
      onStyleChange(styles[0].key);
    }
  }, [generatorId, styles, style, onStyleChange]);

  const selectClass = 'nf-input w-full h-10 min-h-0 px-3 text-xs sm:text-[13px] font-medium cursor-pointer';
  const labelClass = 'block text-[11px] font-semibold text-[var(--nf-muted)] mb-1.5';

  return (
    <div className="nf-generator-controls w-full space-y-4">
      {/* Focused Primary Row: 4 essential controls only */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label htmlFor="generator-style" className={labelClass}>
            {t.styleLabel}
          </label>
          <select
            id="generator-style"
            aria-label={t.styleLabel}
            value={style}
            onChange={(e) => onStyleChange(e.target.value)}
            className={selectClass}
          >
            {styles.map((s) => (
              <option key={s.key} value={s.key}>
                {getLocalizedStyleLabel(s.label, lang, generatorId)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="generator-language" className={labelClass}>
            {t.genLangLabel}
          </label>
          <select
            id="generator-language"
            aria-label={t.genLangLabel}
            value={genLanguage}
            onChange={(e) => onGenLanguageChange && onGenLanguageChange(e.target.value as GenLanguageCode)}
            className={selectClass}
          >
            {genLanguages.map((gl) => (
              <option key={gl.code} value={gl.code} title={gl.desc}>
                {gl.label}
              </option>
            ))}
          </select>
          {showAutoFallbackNotice && (
            <p
              data-testid="auto-generation-fallback-notice"
              className="mt-1 text-[10px] leading-snug text-[var(--nf-warning)]"
            >
              {getAutoGenFallbackNotice(lang)}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="generator-length" className={labelClass}>
            {t.lengthLabel}
          </label>
          <select
            id="generator-length"
            aria-label={t.lengthLabel}
            value={length}
            onChange={(e) => onLengthChange(e.target.value as LengthOption)}
            className={selectClass}
          >
            <option value="short">{t.shortLength}</option>
            <option value="medium">{t.mediumLength}</option>
            <option value="long">{t.longLength}</option>
          </select>
        </div>

        <div>
          <label htmlFor="generator-quantity" className={labelClass}>
            {t.quantityLabel}
          </label>
          <select
            id="generator-quantity"
            aria-label={t.quantityLabel}
            value={quantity}
            onChange={(e) => onQuantityChange && onQuantityChange(Number(e.target.value))}
            className={selectClass}
          >
            <option value={6}>{`6 ${namesLabel}`}</option>
            <option value={9}>{`9 ${namesLabel}`}</option>
            <option value={12}>{`12 ${namesLabel}`}</option>
            <option value={18}>{`18 ${namesLabel}`}</option>
          </select>
        </div>
      </div>

      {/* Keyword + Primary Generate Action */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <label htmlFor="generator-keyword" className="sr-only">
            {keywordLabels.label}
          </label>
          <input
            id="generator-keyword"
            type="text"
            aria-label={keywordLabels.label}
            placeholder={keywordLabels.placeholder}
            value={keyword}
            onChange={(e) => onKeywordChange && onKeywordChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onGenerate();
            }}
            className="nf-input w-full h-11 px-4 pe-9 text-xs sm:text-sm font-medium"
          />
          {keyword && onKeywordChange && (
            <button
              type="button"
              onClick={() => onKeywordChange('')}
              className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[var(--nf-subtle)] hover:text-[var(--nf-ink)] p-1 rounded-[var(--nf-radius-sm)] cursor-pointer"
              title={keywordLabels.clear}
              aria-label={keywordLabels.clear}
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onGenerate}
          disabled={isGenerating}
          className="nf-btn-primary w-full sm:w-auto min-w-[180px] h-11 px-6 text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed whitespace-nowrap shrink-0"
        >
          {isGenerating && <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />}
          <span>{isGenerating ? t.generatingBtn : t.generateBtn}</span>
        </button>
      </div>

      {/* Single Calm Collapsible "More options" Disclosure */}
      <div className="pt-2 border-t border-[var(--nf-border)]">
        <button
          type="button"
          data-testid="toggle-engine-context"
          onClick={() => setShowAdvanced((v) => !v)}
          aria-expanded={showAdvanced}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--nf-muted)] hover:text-[var(--nf-ink)] transition cursor-pointer py-0.5"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--nf-accent-ink)]" aria-hidden="true" />
          <span>
            {moreOptionsLabel}
            {activeAdvancedCount > 0 ? ` (${activeAdvancedCount})` : ''}
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 ${showAdvanced ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {showAdvanced && (
          <div className="mt-4 pt-4 border-t border-[var(--nf-border)] space-y-5 animate-fade-in">
            {/* Format, Gender, Method & Contextual Params */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label htmlFor="generator-format" className={labelClass}>
                  {t.formatLabel}
                </label>
                <select
                  id="generator-format"
                  aria-label={t.formatLabel}
                  value={format}
                  onChange={(e) => onFormatChange(e.target.value as FormatOption)}
                  className={selectClass}
                >
                  <option value="title">{t.formatTitle}</option>
                  <option value="full">{t.formatFull}</option>
                  <option value="group">{t.formatGroup}</option>
                  <option value="compound">{extraOptions.formatCompound}</option>
                  <option value="minimal">{extraOptions.formatMinimal}</option>
                </select>
              </div>

              <div>
                <label htmlFor="generator-gender" className={labelClass}>
                  {t.genderLabel}
                </label>
                <select
                  id="generator-gender"
                  aria-label={t.genderLabel}
                  value={gender}
                  onChange={(e) => onGenderChange(e.target.value as GenderOption)}
                  className={selectClass}
                >
                  <option value="any">{t.genderAny}</option>
                  <option value="female">{t.genderFemale}</option>
                  <option value="male">{t.genderMale}</option>
                  <option value="neutral">{extraOptions.genderNeutral}</option>
                </select>
              </div>

              {onGenerationMethodChange && (
                <div>
                  <label htmlFor="generator-method" className={labelClass}>
                    {engineLabels.method}
                  </label>
                  <select
                    id="generator-method"
                    value={generationMethod}
                    onChange={(e) => onGenerationMethodChange(e.target.value as GenerationMethod | 'auto')}
                    className={selectClass}
                  >
                    <option value="auto">{engineLabels.autoHybrid}</option>
                    <option value="linguistic">{methodOptions.linguistic}</option>
                    <option value="semantic">{methodOptions.semantic}</option>
                    <option value="etymological">{methodOptions.etymological}</option>
                    <option value="compositional">{methodOptions.compositional}</option>
                    <option value="procedural">{methodOptions.procedural}</option>
                  </select>
                </div>
              )}

              {contextSchema && onContextualParamsChange && contextSchema.params.map((param) => (
                <div key={param.id}>
                  <label htmlFor={`ctx-${param.id}`} className={labelClass}>
                    {isFr ? param.labelFr : param.labelEn}
                  </label>
                  <select
                    id={`ctx-${param.id}`}
                    value={contextualParams[param.id] || 'any'}
                    onChange={(e) =>
                      onContextualParamsChange({
                        ...contextualParams,
                        [param.id]: e.target.value,
                      })
                    }
                    className={selectClass}
                  >
                    {param.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {isFr ? opt.labelFr : opt.labelEn}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>

            {/* Optional Subcategories & Archetypes */}
            {subcategories.length > 0 && onSubcategoryChange && (
              <div className="space-y-2" data-testid="engine-subcategory-strip">
                <div className="flex items-center justify-between gap-2">
                  <span className={labelClass}>{engineLabels.subcategories}</span>
                  {subcategoryId && (
                    <button
                      type="button"
                      onClick={() => onSubcategoryChange(undefined)}
                      className="text-[11px] font-semibold text-[var(--nf-muted)] hover:text-[var(--nf-ink)] cursor-pointer"
                    >
                      {engineLabels.all}
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label={engineLabels.subcategories}>
                  <button
                    type="button"
                    onClick={() => onSubcategoryChange(undefined)}
                    aria-pressed={!subcategoryId}
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-[var(--nf-radius-sm)] border transition cursor-pointer ${
                      !subcategoryId
                        ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                        : 'bg-[var(--nf-surface-muted)] text-[var(--nf-ink)] border-[var(--nf-border)] hover:border-[var(--nf-border-strong)]'
                    }`}
                  >
                    {engineLabels.all}
                  </button>
                  {subcategories.map((sub) => {
                    const active = subcategoryId === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => onSubcategoryChange(active ? undefined : sub.id)}
                        aria-pressed={active}
                        title={isFr ? sub.descriptionFr : sub.descriptionEn}
                        className={`px-2.5 py-1.5 text-xs font-medium rounded-[var(--nf-radius-sm)] border transition cursor-pointer ${
                          active
                            ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                            : 'bg-[var(--nf-surface-muted)] text-[var(--nf-ink)] border-[var(--nf-border)] hover:border-[var(--nf-border-strong)]'
                        }`}
                      >
                        {isFr ? sub.labelFr : sub.labelEn}
                      </button>
                    );
                  })}
                </div>

                {n4Archetypes.length > 0 && onN4ArchetypeChange && (
                  <div className="pt-2 flex flex-wrap items-center gap-1.5" data-testid="engine-n4-strip">
                    <span className="text-[11px] font-medium text-[var(--nf-subtle)] me-1">
                      {engineLabels.archetypes}:
                    </span>
                    <button
                      type="button"
                      onClick={() => onN4ArchetypeChange(undefined)}
                      aria-pressed={!n4ArchetypeId}
                      className={`px-2 py-1 text-[11px] font-medium rounded-[var(--nf-radius-sm)] border transition cursor-pointer ${
                        !n4ArchetypeId
                          ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                          : 'bg-[var(--nf-surface)] text-[var(--nf-muted)] border-[var(--nf-border)] hover:border-[var(--nf-border-strong)]'
                      }`}
                    >
                      {engineLabels.allForms}
                    </button>
                    {n4Archetypes.map((arch) => {
                      const active = n4ArchetypeId === arch.id;
                      return (
                        <button
                          key={arch.id}
                          type="button"
                          onClick={() => onN4ArchetypeChange(active ? undefined : arch.id)}
                          aria-pressed={active}
                          className={`px-2 py-1 text-[11px] font-medium rounded-[var(--nf-radius-sm)] border transition cursor-pointer ${
                            active
                              ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                              : 'bg-[var(--nf-surface)] text-[var(--nf-muted)] border-[var(--nf-border)] hover:border-[var(--nf-border-strong)]'
                          }`}
                        >
                          {isFr ? arch.labelFr : arch.labelEn}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {advancedExtra}
          </div>
        )}
      </div>
    </div>
  );
};
