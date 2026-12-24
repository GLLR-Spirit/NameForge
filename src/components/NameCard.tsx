import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Bookmark, Heart, Copy, Check, FileText } from 'lucide-react';
import { GeneratedName, GeneratorId, GenLanguageCode } from '../types';
import {
  findSavedEntry,
  subscribeToStorage,
  toggleLikeName,
  toggleSaveName,
} from '../services/storage';
const CompleteNameAnalysisModal = lazy(() =>
  import('./CompleteNameAnalysisModal').then((module) => ({
    default: module.CompleteNameAnalysisModal,
  }))
);
const NoteModal = lazy(() =>
  import('./NoteModal').then((module) => ({
    default: module.NoteModal,
  }))
);
import { getAppSettings } from '../services/settings';
import { getTranslations } from '../i18n';
import { GENERATORS_METADATA } from '../data/generators';
import { getLocalizedNameMeaning, getLocalizedNameOrigin } from '../i18n/attestedNameTranslations';
import { getLocalizedStyleLabel } from '../i18n/styleLabels';
import { copyToClipboard } from '../utils/clipboard';
import { canonicalLanguage, resolveCanonicalLocale } from '../i18n/localeRegistry';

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
  { attested: string; details: string; note: string; editNote: string; sheetTitle: string }
> = {
  en: { attested: 'Verified name', details: 'Details', note: 'Add note', editNote: 'Edit note', sheetTitle: 'Complete Name Analysis' },
  fr: { attested: 'Prénom attesté', details: 'Détails', note: 'Ajouter une note', editNote: 'Modifier la note', sheetTitle: 'Fiche d’analyse complète' },
  es: { attested: 'Nombre verificado', details: 'Detalles', note: 'Añadir nota', editNote: 'Editar nota', sheetTitle: 'Ficha de análisis completo' },
  de: { attested: 'Belegter Name', details: 'Details', note: 'Notiz hinzufügen', editNote: 'Notiz bearbeiten', sheetTitle: 'Vollständige Namensanalyse' },
  it: { attested: 'Nome attestato', details: 'Dettagli', note: 'Aggiungi nota', editNote: 'Modifica nota', sheetTitle: 'Scheda di analisi completa' },
  pt: { attested: 'Nome comprovado', details: 'Detalhes', note: 'Adicionar nota', editNote: 'Editar nota', sheetTitle: 'Ficha de análise completa' },
  ar: { attested: 'اسم موثّق', details: 'التفاصيل', note: 'إضافة ملاحظة', editNote: 'تعديل الملاحظة', sheetTitle: 'بطاقة التحليل الشامل للاسم' },
  tr: { attested: 'Doğrulanmış ad', details: 'Detaylar', note: 'Not ekle', editNote: 'Notu düzenle', sheetTitle: 'Kapsamlı Ad Analizi' },
  ja: { attested: '実在名', details: '詳細', note: 'メモを追加', editNote: 'メモを編集', sheetTitle: '総合ネーム分析シート' },
  ko: { attested: '확인된 이름', details: '상세', note: '메모 추가', editNote: '메모 편집', sheetTitle: '종합 이름 분석 시트' },
  zh: { attested: '实证名称', details: '详情', note: '添加备注', editNote: '编辑备注', sheetTitle: '综合名称分析报告' },
  ru: { attested: 'Подтверждённое имя', details: 'Подробнее', note: 'Добавить заметку', editNote: 'Изменить заметку', sheetTitle: 'Полная карта анализа имени' },
  hi: { attested: 'प्रमाणित नाम', details: 'विवरण', note: 'नोट जोड़ें', editNote: 'नोट संपादित करें', sheetTitle: 'संपूर्ण नाम विश्लेषण पत्रक' },
  nl: { attested: 'Bevestigde naam', details: 'Details', note: 'Notitie toevoegen', editNote: 'Notitie bewerken', sheetTitle: 'Volledige naamanalyse' },
  pl: { attested: 'Potwierdzone imię', details: 'Szczegóły', note: 'Dodaj notatkę', editNote: 'Edytuj notatkę', sheetTitle: 'Pełna karta analizy nazwy' },
  id: { attested: 'Nama terverifikasi', details: 'Detail', note: 'Tambah catatan', editNote: 'Edit catatan', sheetTitle: 'Lembar Analisis Nama Lengkap' },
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
  const [showNote, setShowNote] = useState(false);
  const existing = findSavedEntry(item.name, item.generatorId);
  const [isSaved, setIsSaved] = useState(existing?.saved || false);
  const [isLiked, setIsLiked] = useState(existing?.liked || false);
  const [hasNote, setHasNote] = useState(Boolean(existing?.note?.trim()));

  useEffect(() => {
    const syncFromStorage = () => {
      const updated = findSavedEntry(item.name, item.generatorId);
      setIsSaved(updated?.saved || false);
      setIsLiked(updated?.liked || false);
      setHasNote(Boolean(updated?.note?.trim()));
    };
    syncFromStorage();
    return subscribeToStorage(syncFromStorage);
  }, [item.name, item.generatorId]);

  const settings = getAppSettings();
  const lang = settings.language;
  const t = getTranslations(lang).nameCard;
  const canonicalLang = resolveCanonicalLocale(lang);
  const extra = EXTRA_COPY[canonicalLanguage(canonicalLang)] || EXTRA_COPY.en;
  const generatorMeta = GENERATORS_METADATA[item.generatorId] || GENERATORS_METADATA.fantasy;

  const localizedStyle = getLocalizedStyleLabel(item.style, lang, item.generatorId);
  const cleanStyleText =
    localizedStyle.replace(/^[\p{Emoji_Presentation}\p{Extended_Pictographic}\uFE0F\u200D]+\s*/u, '').trim() ||
    localizedStyle;

  const attestedOrigin = item.origin
    ? getLocalizedNameOrigin(
        item.origin.replace(
          /^(?:Origine certifiée|Verified origin|Origen verificado|Geprüfte Herkunft|Origine verificata|Origem verificada|أصل موثّق|מקור מאומת|確認済みの由来|검증된 기원|已核验来源|Подтверждённое происхождение)\s*:\s*/i,
          ''
        ),
        lang
      )
    : '';
  const attestedMeaning = item.meaning ? getLocalizedNameMeaning(item.meaning, lang) : '';
  const compactNote =
    item.isAttested && attestedMeaning
      ? `${attestedOrigin ? `${attestedOrigin} — ` : ''}${attestedMeaning}`
      : '';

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

  const openDetails = () => {
    if (onOpenAnalysis) {
      onOpenAnalysis(item);
    } else {
      setShowAnalysis(true);
    }
  };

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

      {showNote && (
        <Suspense fallback={null}>
          <NoteModal
            name={item.name}
            generatorId={item.generatorId}
            style={item.style}
            onClose={() => setShowNote(false)}
            onSave={() => {
              const updated = findSavedEntry(item.name, item.generatorId);
              setHasNote(Boolean(updated?.note?.trim()));
              setIsSaved(updated?.saved || false);
              if (onDataChange) onDataChange();
            }}
          />
        </Suspense>
      )}

      <article className="nf-name-result-card nf-surface group relative px-5 pt-5 pb-4 transition-colors duration-150 hover:border-[var(--nf-border-strong)] flex flex-col justify-between text-start">
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={openDetails}
            className="text-start w-full cursor-pointer focus:outline-none focus-visible:underline"
          >
            <h3
              dir="auto"
              className="text-[1.45rem] sm:text-[1.6rem] font-bold text-[var(--nf-ink)] group-hover:text-[var(--nf-accent-ink)] transition-colors tracking-tight leading-[1.2] break-words nf-bidi-isolate"
              style={{ fontFamily: 'var(--nf-font-display)' }}
            >
              {item.name}
            </h3>
          </button>

          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--nf-subtle)]">
            <span>{cleanStyleText}</span>
            {item.pronunciation && (
              <>
                <span aria-hidden="true">·</span>
                <span dir="ltr" className="font-mono text-[11px] nf-bidi-isolate">
                  {item.pronunciation}
                </span>
              </>
            )}
            {item.isAttested && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--nf-success)] font-medium">{extra.attested}</span>
              </>
            )}
          </div>

          {compactNote && (
            <p dir="auto" className="pt-1 text-xs text-[var(--nf-muted)] leading-relaxed line-clamp-2">
              {compactNote}
            </p>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-[var(--nf-border)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopy}
              aria-label={`${t.copy}: ${item.name}`}
              className={`h-8 px-2.5 rounded-[var(--nf-radius-sm)] text-xs font-semibold transition inline-flex items-center gap-1.5 cursor-pointer border ${
                copied
                  ? 'bg-[var(--nf-success-bg)] text-[var(--nf-success)] border-[var(--nf-success-border)]'
                  : 'bg-[var(--nf-surface-muted)] text-[var(--nf-ink)] border-[var(--nf-border)] hover:border-[var(--nf-primary)]'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{t.copied.replace(/^✓\s*/, '')}</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 shrink-0 text-[var(--nf-muted)]" aria-hidden="true" />
                  <span>{t.copy}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSaveToggle}
              aria-pressed={isSaved}
              aria-label={`${isSaved ? t.saved : t.save}: ${item.name}`}
              title={isSaved ? t.saved : t.save}
              className={`h-8 w-8 rounded-[var(--nf-radius-sm)] inline-flex items-center justify-center transition cursor-pointer border ${
                isSaved
                  ? 'bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)] border-[var(--nf-primary)]'
                  : 'bg-transparent text-[var(--nf-muted)] border-transparent hover:bg-[var(--nf-surface-muted)] hover:text-[var(--nf-ink)]'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={handleLikeToggle}
              aria-pressed={isLiked}
              aria-label={`${isLiked ? t.liked : t.like}: ${item.name}`}
              title={isLiked ? t.liked : t.like}
              className={`h-8 w-8 rounded-[var(--nf-radius-sm)] inline-flex items-center justify-center transition cursor-pointer border ${
                isLiked
                  ? 'bg-[var(--nf-danger-bg)] text-[var(--nf-danger)] border-[var(--nf-danger-border)]'
                  : 'bg-transparent text-[var(--nf-muted)] border-transparent hover:bg-[var(--nf-surface-muted)] hover:text-[var(--nf-ink)]'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} aria-hidden="true" />
            </button>

            <button
              type="button"
              data-testid="name-note-button"
              onClick={() => {
                if (onOpenNote) {
                  onOpenNote(item.name, item.generatorId, item.style);
                } else {
                  setShowNote(true);
                }
              }}
              aria-pressed={hasNote}
              aria-label={`${hasNote ? extra.editNote : extra.note}: ${item.name}`}
              title={hasNote ? extra.editNote : extra.note}
              className={`h-8 w-8 rounded-[var(--nf-radius-sm)] inline-flex items-center justify-center transition cursor-pointer border ${
                hasNote
                  ? 'bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)] border-[var(--nf-primary)]'
                  : 'bg-transparent text-[var(--nf-muted)] border-transparent hover:bg-[var(--nf-surface-muted)] hover:text-[var(--nf-ink)]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="button"
            data-testid="name-insight-trigger"
            onClick={(e) => {
              e.stopPropagation();
              openDetails();
            }}
            className="text-xs font-medium text-[var(--nf-muted)] hover:text-[var(--nf-ink)] transition cursor-pointer px-1.5 py-1"
            title={extra.sheetTitle}
            aria-label={`${extra.sheetTitle}: ${item.name}`}
          >
            {extra.details}
          </button>
        </div>
      </article>
    </>
  );
};
