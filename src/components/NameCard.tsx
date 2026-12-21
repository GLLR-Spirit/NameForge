import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Bookmark, Heart, FileText, Copy, Check, Star, Volume2, Wand2, BookOpen, ChevronDown } from 'lucide-react';
import { GeneratedName, GeneratorId, GenLanguageCode } from '../types';
import {
  findSavedEntry,
  getStoredRating,
  setStoredRating,
  subscribeToStorage,
  toggleLikeName,
  toggleSaveName,
} from '../services/storage';
const CompleteNameAnalysisModal = lazy(() =>
  import('./CompleteNameAnalysisModal').then((module) => ({
    default: module.CompleteNameAnalysisModal,
  }))
);
import { getAppSettings, resolveGenerationLanguage } from '../services/settings';
import { getTranslations } from '../i18n';
import { GENERATORS_METADATA } from '../data/generators';
import { getLocalizedGeneratorDescription } from '../i18n/generatorContent';
import { getLocalizedNameMeaning, getLocalizedNameOrigin } from '../i18n/attestedNameTranslations';
import { getUnifiedAnalysisLabels } from '../i18n/unifiedAnalysisLabels';
import { getShellLabels } from '../i18n/shell';
import { getLocalizedStyleLabel } from '../i18n/styleLabels';
import { copyToClipboard } from '../utils/clipboard';
import { canonicalLanguage, resolveCanonicalLocale } from '../i18n/localeRegistry';
import { getEngineUiLabels } from '../i18n/engineLabels';

interface NameCardProps {
  item: GeneratedName;
  batchNames?: string[];
  generationLanguage?: GenLanguageCode;
  onOpenNote?: (name: string, generatorId: GeneratorId, style: string) => void;
  onOpenAnalysis?: (item: GeneratedName) => void;
  onDataChange?: () => void;
}

const EXTRA_COPY: Record<
  string,
  { styleName: string; spoken: string; attested: string; creative: string; rating: string }
> = {
  en: { styleName: 'Style this name (Unicode & Visual)', spoken: 'Listen to pronunciation', attested: 'Verified real name', creative: 'Creative mode', rating: 'Rating' },
  fr: { styleName: 'Styliser ce nom (Unicode & Visuel)', spoken: 'Écouter la prononciation', attested: 'Prénom réel attesté', creative: 'Mode créatif', rating: 'Note' },
  es: { styleName: 'Estilizar este nombre (Unicode y visual)', spoken: 'Escuchar pronunciación', attested: 'Nombre real verificado', creative: 'Modo creativo', rating: 'Valoración' },
  de: { styleName: 'Namen gestalten (Unicode und visuelle Effekte)', spoken: 'Aussprache anhören', attested: 'Belegter echter Name', creative: 'Kreativmodus', rating: 'Bewertung' },
  it: { styleName: 'Dai stile al nome (Unicode e visivo)', spoken: 'Ascolta la pronuncia', attested: 'Nome reale attestato', creative: 'Modalità creativa', rating: 'Valutazione' },
  pt: { styleName: 'Estilizar este nome (Unicode e visual)', spoken: 'Ouvir pronúncia', attested: 'Nome real comprovado', creative: 'Modo criativo', rating: 'Avaliação' },
  ar: { styleName: 'تنسيق الاسم (Unicode والتأثيرات البصرية)', spoken: 'استمع إلى النطق', attested: 'اسم حقيقي موثّق', creative: 'الوضع الإبداعي', rating: 'التقييم' },
  tr: { styleName: 'İsmi biçimlendir (Unicode ve görsel)', spoken: 'Telaffuzu dinle', attested: 'Doğrulanmış gerçek isim', creative: 'Yaratıcı mod', rating: 'Puan' },
  ja: { styleName: '名前をスタイル設定（Unicode・ビジュアル）', spoken: '発音を聞く', attested: '実在が確認された名前', creative: 'クリエイティブモード', rating: '評価' },
  ko: { styleName: '이름 스타일 지정 (유니코드 및 시각 효과)', spoken: '발음 듣기', attested: '실재가 확인된 이름', creative: '창작 모드', rating: '평점' },
  zh: { styleName: '设置名称样式（Unicode 与视觉效果）', spoken: '收听发音', attested: '有资料佐证的真实姓名', creative: '创意模式', rating: '评分' },
  ru: { styleName: 'Стилизовать имя (Unicode и визуальные эффекты)', spoken: 'Прослушать произношение', attested: 'Подтверждённое настоящее имя', creative: 'Творческий режим', rating: 'Оценка' },
  hi: { styleName: 'नाम की शैली बदलें (Unicode और दृश्य प्रभाव)', spoken: 'उच्चारण सुनें', attested: 'प्रमाणित वास्तविक नाम', creative: 'रचनात्मक मोड', rating: 'रेटिंग' },
  nl: { styleName: 'Geef deze naam een stijl (Unicode en visueel)', spoken: 'Uitspraak beluisteren', attested: 'Bevestigde echte naam', creative: 'Creatieve modus', rating: 'Beoordeling' },
  pl: { styleName: 'Stylizuj nazwę (Unicode i efekty wizualne)', spoken: 'Odsłuchaj wymowę', attested: 'Potwierdzone prawdziwe imię', creative: 'Tryb kreatywny', rating: 'Ocena' },
  id: { styleName: 'Tata gaya nama (Unicode dan visual)', spoken: 'Dengarkan pelafalan', attested: 'Nama asli terverifikasi', creative: 'Mode kreatif', rating: 'Penilaian' },
};

export const NameCard: React.FC<NameCardProps> = ({
  item,
  batchNames,
  generationLanguage,
  onOpenNote,
  onOpenAnalysis,
  onDataChange,
}) => {
  const [copied, setCopied] = useState(false);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const existing = findSavedEntry(item.name, item.generatorId);
  const [isSaved, setIsSaved] = useState(existing?.saved || false);
  const [isLiked, setIsLiked] = useState(existing?.liked || false);
  const [hasNote, setHasNote] = useState(Boolean(existing?.note));
  const [rating, setRating] = useState<number>(getStoredRating(item.name));

  useEffect(() => {
    const syncFromStorage = () => {
      const updated = findSavedEntry(item.name, item.generatorId);
      setIsSaved(updated?.saved || false);
      setIsLiked(updated?.liked || false);
      setHasNote(Boolean(updated?.note));
      setRating(getStoredRating(item.name));
    };
    syncFromStorage();
    return subscribeToStorage(syncFromStorage);
  }, [item.name, item.generatorId]);

  const settings = getAppSettings();
  const lang = settings.language;
  const t = getTranslations(lang).nameCard;
  const analysisLabels = getUnifiedAnalysisLabels(lang);
  const familyLabels = getShellLabels(lang).families;
  const canonicalLang = resolveCanonicalLocale(lang);
  const extra = EXTRA_COPY[canonicalLanguage(canonicalLang)] || EXTRA_COPY.en;
  const engineLabels = getEngineUiLabels(canonicalLang);
  const generatorMeta = GENERATORS_METADATA[item.generatorId] || GENERATORS_METADATA.fantasy;

  const localizedStyle = getLocalizedStyleLabel(item.style, lang, item.generatorId);
  const cleanStyleText = localizedStyle.replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\u200D]+\s*/u, '').trim() || localizedStyle;
  const familyLabel = familyLabels[generatorMeta.category as keyof typeof familyLabels] || familyLabels.all;

  // Render localized per-item context: attested names translate etymology & origin into the 16 priority languages,
  // French UI shows the generator's per-item description, and non-French UI falls back to localized generator copy
  // unless an item carries non-default localized metadata.
  const attestedOrigin = item.origin
    ? getLocalizedNameOrigin(
        item.origin.replace(/^(?:Origine certifiée|Verified origin|Origen verificado|Geprüfte Herkunft|Origine verificata|Origem verificada|أصل موثّق|מקור מאומת|確認済みの由来|검증된 기원|已核验来源|Подтверждённое происхождение)\s*:\s*/i, ''),
        lang
      )
    : '';
  const attestedMeaning = item.meaning ? getLocalizedNameMeaning(item.meaning, lang) : '';
  const cardDescription =
    item.isAttested && attestedMeaning
      ? `${attestedOrigin ? `${attestedOrigin} — ` : ''}${attestedMeaning}`
      : lang === 'fr' && item.description?.trim()
        ? item.description
        : getLocalizedGeneratorDescription(generatorMeta, lang);

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(item.name);
      const resolvedLang = resolveGenerationLanguage(
        generationLanguage || settings.defaultGenLanguage || 'auto',
        lang
      );
      const speechLangMap: Record<string, string> = {
        latin: 'la',
        nordic: 'nb',
        tech: 'en',
        nb: 'nb-NO',
      };
      utterance.lang = speechLangMap[resolvedLang] || resolvedLang;
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleCopy = async () => {
    if (await copyToClipboard(item.name)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
  };

  const handleSaveToggle = () => {
    const newState = toggleSaveName(item.name, item.generatorId, item.style);
    setIsSaved(newState);
    if (onDataChange) onDataChange();
  };

  const handleLikeToggle = () => {
    const newState = toggleLikeName(item.name, item.generatorId, item.style);
    setIsLiked(newState);
    if (onDataChange) onDataChange();
  };

  const handleRate = (r: number) => {
    const next = rating === r ? 0 : r;
    setRating(next);
    setStoredRating(item.name, next);
    if (onDataChange) onDataChange();
  };

  const showAttestedBadge = item.isAttested === true;
  const showCreativeBadge = item.isAttested === false && item.generatorId === 'baby_name';

  return (
    <>
      {showAnalysis && (
        <Suspense fallback={null}>
          <CompleteNameAnalysisModal
            item={item}
            meta={generatorMeta}
            batchNames={batchNames}
            generationLanguage={generationLanguage}
            onClose={() => setShowAnalysis(false)}
            onUpdate={onDataChange}
            onOpenNote={onOpenNote}
          />
        </Suspense>
      )}

      <article className="nf-name-result-card nf-surface group relative p-5 transition-colors duration-150 hover:border-[var(--nf-border-strong)] flex flex-col justify-between text-start">
        <div>
          {/* Top Specimen Meta Bar */}
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--nf-border)]">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--nf-muted)] min-w-0 truncate">
              {cleanStyleText}
            </span>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  window.dispatchEvent(
                    new CustomEvent('nameforge:navigate', {
                      detail: { view: 'style-studio', name: item.name },
                    })
                  );
                }}
                className="p-1.5 rounded-[var(--nf-radius-sm)] text-[var(--nf-muted)] hover:text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] transition cursor-pointer"
                title={extra.styleName}
                aria-label={`${extra.styleName}: ${item.name}`}
              >
                <Wand2 className="w-3.5 h-3.5 text-[var(--nf-accent-ink)]" />
              </button>

              <button
                type="button"
                onClick={handleSpeak}
                className="p-1.5 rounded-[var(--nf-radius-sm)] text-[var(--nf-muted)] hover:text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] transition cursor-pointer"
                title={extra.spoken}
                aria-label={`${extra.spoken}: ${item.name}`}
              >
                <Volume2 className="w-3.5 h-3.5 text-[var(--nf-secondary-ink)]" />
              </button>

              <button
                type="button"
                data-testid="name-insight-trigger"
                onClick={(e) => {
                  e.stopPropagation();
                  if (onOpenAnalysis) {
                    onOpenAnalysis(item);
                  } else {
                    setShowAnalysis(true);
                  }
                }}
                className="text-[11px] font-semibold text-[var(--nf-ink)] bg-[var(--nf-surface-muted)] hover:border-[var(--nf-primary)] transition flex items-center gap-1 px-2 py-1 rounded-[var(--nf-radius-sm)] border border-[var(--nf-border)] cursor-pointer"
                title={analysisLabels.sheetTitle}
                aria-label={`${analysisLabels.sheetTitle}: ${item.name}`}
              >
                <span>{analysisLabels.triggerLabel}</span>
              </button>
            </div>
          </div>

          {/* Primary Specimen Name */}
          <div className="pt-4 pb-2">
            <h3
              dir="auto"
              className="text-2xl sm:text-[1.65rem] font-bold text-[var(--nf-ink)] tracking-tight leading-[1.2] break-words nf-bidi-isolate"
              style={{ fontFamily: 'var(--nf-font-display)' }}
            >
              {item.name}
            </h3>

            {(item.pronunciation || showAttestedBadge || showCreativeBadge) && (
              <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[var(--nf-subtle)]">
                {item.pronunciation && (
                  <span dir="ltr" className="font-mono text-[11px] nf-bidi-isolate">
                    {item.pronunciation}
                  </span>
                )}
                {item.pronunciation && (showAttestedBadge || showCreativeBadge) && (
                  <span aria-hidden="true">·</span>
                )}
                {showAttestedBadge && (
                  <span className="text-[var(--nf-success)] font-semibold">{extra.attested}</span>
                )}
                {showCreativeBadge && (
                  <span className="text-[var(--nf-accent-ink)] font-semibold">{extra.creative}</span>
                )}
              </div>
            )}
          </div>

          <p dir="auto" className="text-xs sm:text-[13px] text-[var(--nf-muted)] leading-relaxed line-clamp-3">
            {cardDescription}
          </p>

          {item.explanation && (
            <div className="mt-2.5">
              <button
                type="button"
                data-testid="name-explanation-toggle"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowExplanation((v) => !v);
                }}
                aria-expanded={showExplanation}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--nf-accent-ink)] hover:text-[var(--nf-ink)] transition cursor-pointer"
              >
                <BookOpen className="w-3 h-3 shrink-0" aria-hidden="true" />
                <span>{engineLabels.constructionOrigin}</span>
                <ChevronDown
                  className={`w-3 h-3 transition-transform duration-150 ${showExplanation ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>

              {showExplanation && (
                <div
                  data-testid="name-explanation-panel"
                  className="mt-2 p-3 rounded-[var(--nf-radius-sm)] bg-[var(--nf-surface-muted)] border border-[var(--nf-border)] space-y-1.5 text-[11px] leading-relaxed text-[var(--nf-muted)]"
                >
                  {item.explanation.originDetail && (
                    <div className="flex flex-wrap items-center gap-1.5 pb-1 border-b border-[var(--nf-border)]">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] px-1.5 py-0.5 rounded-[var(--nf-radius-sm)] bg-[var(--nf-surface)] border border-[var(--nf-border-strong)] text-[var(--nf-accent-ink)]">
                        {engineLabels.originDetail[item.explanation.originDetail]}
                      </span>
                      {item.explanation.n4ArchetypeLabel && (
                        <span className="font-mono text-[10px] text-[var(--nf-subtle)]">
                          {item.explanation.n4ArchetypeLabel}
                        </span>
                      )}
                    </div>
                  )}
                  {item.explanation.composition && (
                    <p>
                      <strong className="text-[var(--nf-ink)] font-semibold">
                        {`${engineLabels.structure}: `}
                      </strong>
                      <span className="font-mono text-[10.5px]">{item.explanation.composition}</span>
                    </p>
                  )}
                  <p>
                    <strong className="text-[var(--nf-ink)] font-semibold">
                      {`${engineLabels.origin}: `}
                    </strong>
                    {item.explanation.origin}
                  </p>
                  <p className="text-[10.5px] italic text-[var(--nf-subtle)]">
                    {item.explanation.originDisclosure}
                  </p>
                  {item.explanation.variants.length > 0 && (
                    <p>
                      <strong className="text-[var(--nf-ink)] font-semibold">
                        {`${engineLabels.variants}: `}
                      </strong>
                      {item.explanation.variants.join(', ')}
                    </p>
                  )}
                  <div className="pt-1 flex items-center justify-between gap-2 font-mono text-[10px] text-[var(--nf-subtle)] border-t border-[var(--nf-border)]">
                    <span className="uppercase tracking-[0.06em]">{item.explanation.methodUsed}</span>
                    <span title={engineLabels.algoScoreTooltip}>
                      {engineLabels.algoScore} {item.explanation.qualityScore}/100
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Clean Action Bar Footer */}
        <div className="mt-4 pt-3 border-t border-[var(--nf-border)] space-y-2.5">
          <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--nf-subtle)]">
            <span className="truncate">
              <strong className="text-[var(--nf-ink)] font-semibold">{t.idealFor}</strong> {familyLabel}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onOpenNote && onOpenNote(item.name, item.generatorId, item.style)}
              className="text-xs font-semibold text-[var(--nf-muted)] hover:text-[var(--nf-ink)] transition flex items-center gap-1 cursor-pointer py-1"
            >
              <FileText className="w-3.5 h-3.5 text-[var(--nf-primary)]" />
              <span>{hasNote ? t.editNote : t.note}</span>
            </button>

            <div className="flex items-center gap-0.5" role="group" aria-label={extra.rating}>
              {[1, 2, 3, 4, 5].map((starIndex) => (
                <button
                  key={starIndex}
                  type="button"
                  onClick={() => handleRate(starIndex)}
                  aria-label={`${extra.rating} ${starIndex}/5`}
                  aria-pressed={rating === starIndex}
                  className="p-0.5 text-[var(--nf-subtle)] hover:text-[var(--nf-warning)] transition cursor-pointer"
                  title={`${extra.rating} ${starIndex}/5`}
                >
                  <Star
                    className={`w-3.5 h-3.5 ${
                      starIndex <= rating ? 'text-[var(--nf-warning)] fill-current' : 'text-[var(--nf-border-strong)]'
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={handleSaveToggle}
              aria-pressed={isSaved}
              className={`py-2 px-2 rounded-[var(--nf-radius-sm)] text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer border ${
                isSaved
                  ? 'bg-[var(--nf-primary-soft)] text-[var(--nf-ink)] border-[var(--nf-primary)]'
                  : 'nf-btn-secondary'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 shrink-0 ${isSaved ? 'text-[var(--nf-accent-ink)] fill-current' : ''}`} />
              <span className="truncate">{isSaved ? t.saved : t.save}</span>
            </button>

            <button
              type="button"
              onClick={handleLikeToggle}
              aria-pressed={isLiked}
              className={`py-2 px-2 rounded-[var(--nf-radius-sm)] text-xs font-semibold flex items-center justify-center gap-1 transition cursor-pointer border ${
                isLiked
                  ? 'bg-[var(--nf-danger-bg)] text-[var(--nf-danger)] border-[var(--nf-danger-border)]'
                  : 'nf-btn-secondary'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 shrink-0 ${isLiked ? 'fill-current' : ''}`} />
              <span className="truncate">{isLiked ? t.liked : t.like}</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              className={`py-2 px-2 rounded-[var(--nf-radius-sm)] text-xs font-semibold transition flex items-center justify-center gap-1 cursor-pointer border ${
                copied
                  ? 'bg-[var(--nf-success-bg)] text-[var(--nf-success)] border-[var(--nf-success-border)]'
                  : 'nf-btn-secondary'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.copied}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{t.copy}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </article>
    </>
  );
};
