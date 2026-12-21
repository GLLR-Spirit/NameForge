import React, { useState } from 'react';
import { useEscapeKey, useModalFocus } from '../hooks';
import { X, FileText, Check } from 'lucide-react';
import { findSavedEntry, updateEntryNote } from '../services/storage';
import { GeneratorId } from '../types';
import { getAppSettings } from '../services/settings';
import { getCollectionModalLabels } from '../i18n/collectionModal';
import { getTextDirection } from '../utils/locale';
import { canonicalLanguage, resolveCanonicalLocale } from '../i18n/localeRegistry';

interface NoteModalProps {
  name: string;
  generatorId: GeneratorId | string;
  style: string;
  onClose: () => void;
  onSave?: () => void;
}

const NOTE_MODAL_COPY: Record<string, { title: string; description: string; placeholder: string; cancel: string; save: string; saved: string }> = {
  en: { title: 'Private note', description: 'Add background, ideas, or notes for', placeholder: 'Add your notes here…', cancel: 'Cancel', save: 'Save note', saved: 'Saved!' },
  fr: { title: 'Note privée', description: 'Ajoutez un contexte, des idées ou des notes pour', placeholder: 'Écrivez votre note ici…', cancel: 'Annuler', save: 'Enregistrer la note', saved: 'Enregistré !' },
  es: { title: 'Nota privada', description: 'Añade contexto, ideas o notas para', placeholder: 'Escribe tus notas aquí…', cancel: 'Cancelar', save: 'Guardar nota', saved: '¡Guardado!' },
  de: { title: 'Private Notiz', description: 'Ergänze Hintergrundinformationen, Ideen oder Notizen zu', placeholder: 'Notizen hier eingeben…', cancel: 'Abbrechen', save: 'Notiz speichern', saved: 'Gespeichert!' },
  it: { title: 'Nota privata', description: 'Aggiungi contesto, idee o note per', placeholder: 'Scrivi qui le tue note…', cancel: 'Annulla', save: 'Salva nota', saved: 'Salvato!' },
  pt: { title: 'Nota privada', description: 'Adicione contexto, ideias ou notas para', placeholder: 'Escreva suas notas aqui…', cancel: 'Cancelar', save: 'Salvar nota', saved: 'Salvo!' },
  ar: { title: 'ملاحظة خاصة', description: 'أضف معلومات تمهيدية أو أفكارًا أو ملاحظات حول', placeholder: 'اكتب ملاحظاتك هنا…', cancel: 'إلغاء', save: 'حفظ الملاحظة', saved: 'تم الحفظ!' },
  tr: { title: 'Özel not', description: 'Şunun için arka plan, fikir veya not ekleyin:', placeholder: 'Notlarınızı buraya yazın…', cancel: 'İptal', save: 'Notu kaydet', saved: 'Kaydedildi!' },
  ja: { title: 'プライベートメモ', description: '背景情報やアイデア、メモを追加：', placeholder: 'ここにメモを入力…', cancel: 'キャンセル', save: 'メモを保存', saved: '保存しました！' },
  ko: { title: '비공개 메모', description: '배경 정보, 아이디어 또는 메모를 추가하세요:', placeholder: '여기에 메모를 입력하세요…', cancel: '취소', save: '메모 저장', saved: '저장됨!' },
  zh: { title: '私人备注', description: '添加背景信息、想法或备注：', placeholder: '在此输入备注…', cancel: '取消', save: '保存备注', saved: '已保存！' },
  ru: { title: 'Личная заметка', description: 'Добавьте предысторию, идеи или заметки для', placeholder: 'Введите заметку…', cancel: 'Отмена', save: 'Сохранить заметку', saved: 'Сохранено!' },
  hi: { title: 'निजी नोट', description: 'इसके बारे में संदर्भ, विचार या नोट जोड़ें:', placeholder: 'अपने नोट यहाँ लिखें…', cancel: 'रद्द करें', save: 'नोट सहेजें', saved: 'सहेजा गया!' },
  nl: { title: 'Privénotitie', description: 'Voeg achtergrond, ideeën of notities toe voor', placeholder: 'Schrijf hier je notities…', cancel: 'Annuleren', save: 'Notitie opslaan', saved: 'Opgeslagen!' },
  pl: { title: 'Notatka prywatna', description: 'Dodaj tło, pomysły lub notatki dla', placeholder: 'Wpisz tutaj notatkę…', cancel: 'Anuluj', save: 'Zapisz notatkę', saved: 'Zapisano!' },
  id: { title: 'Catatan pribadi', description: 'Tambahkan latar belakang, ide, atau catatan untuk', placeholder: 'Tulis catatan di sini…', cancel: 'Batal', save: 'Simpan catatan', saved: 'Tersimpan!' },
};

export const NoteModal: React.FC<NoteModalProps> = ({
  name,
  generatorId,
  style,
  onClose,
  onSave,
}) => {
  useEscapeKey(onClose);
  const modalRef = useModalFocus<HTMLDivElement>();
  const language = getAppSettings().language;
  const canonicalLang = resolveCanonicalLocale(language);
  const t = NOTE_MODAL_COPY[canonicalLanguage(canonicalLang)] || NOTE_MODAL_COPY.en;
  const existing = findSavedEntry(name, generatorId);
  const [noteText, setNoteText] = useState(existing?.note || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateEntryNote(name, noteText, generatorId, style);
    setSavedSuccess(true);
    if (onSave) onSave();
    setTimeout(() => {
      onClose();
    }, 600);
  };

  return (
    <div
      data-modal-layer="top"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-fade-in"
    >
      <div
        ref={modalRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t.title}
        dir={getTextDirection(language)}
        lang={language}
        className="w-full max-w-md bg-[var(--nf-surface)] border border-[var(--nf-border-strong)] rounded-2xl p-6 shadow-2xl relative text-start text-[var(--nf-ink)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label={getCollectionModalLabels(language).close}
          className="absolute top-4 end-4 text-[var(--nf-muted)] hover:text-[var(--nf-ink)] p-1.5 rounded-lg hover:bg-[var(--nf-surface-muted)] transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-8 h-8 rounded-lg border border-[var(--nf-border)] bg-[var(--nf-surface-muted)] text-[var(--nf-accent-ink)] flex items-center justify-center">
            <FileText className="w-4 h-4" aria-hidden="true" />
          </div>
          <h3 className="text-lg font-bold text-[var(--nf-ink)]" style={{ fontFamily: 'var(--nf-font-display)' }}>
            {t.title}
          </h3>
        </div>

        <p className="text-xs text-[var(--nf-muted)] mb-4 leading-relaxed">
          {t.description}{' '}
          <span className="font-bold text-[var(--nf-primary)]">"{name}"</span>.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            rows={4}
            placeholder={t.placeholder}
            className="nf-input w-full p-3 text-xs resize-none"
            autoFocus
          />

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="nf-btn-secondary px-4 py-2 text-xs cursor-pointer"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              className="nf-btn-primary px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
            >
              {savedSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.saved}</span>
                </>
              ) : (
                <span>{t.save}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
