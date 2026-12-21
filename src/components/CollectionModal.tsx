import React, { useState } from 'react';
import { useEscapeKey, useModalFocus } from '../hooks';
import { X, FolderPlus, Check } from 'lucide-react';
import { createCollection, updateCollection } from '../services/storage';
import { NamedCollection } from '../types';
import { getAppSettings } from '../services/settings';
import { getCollectionModalLabels } from '../i18n/collectionModal';
import { getTextDirection } from '../utils/locale';

interface CollectionModalProps {
  collection?: NamedCollection | null;
  onClose: () => void;
  onSaved: () => void;
}

const COLOR_OPTIONS = [
  '#1e3a5f', // Mineral Indigo
  '#b44d25', // Burnished Copper
  '#155956', // Deep Viridian
  '#6d3b6e', // Archival Plum
  '#9a6715', // Foundry Brass
  '#2f5e4e', // Sage Laurel
  '#3f4d63', // Slate Ink
];

export const CollectionModal: React.FC<CollectionModalProps> = ({
  collection,
  onClose,
  onSaved,
}) => {
  useEscapeKey(onClose);
  const modalRef = useModalFocus<HTMLDivElement>();
  const [name, setName] = useState(collection?.name || '');
  const [description, setDescription] = useState(collection?.description || '');
  const [color, setColor] = useState(collection?.color || '#1e3a5f');
  const [success, setSuccess] = useState(false);
  const language = getAppSettings().language;
  const t = getCollectionModalLabels(language);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (collection) {
      updateCollection(collection.id, name.trim(), description.trim(), color);
    } else {
      createCollection(name.trim(), description.trim(), color);
    }

    setSuccess(true);
    onSaved();
    setTimeout(() => {
      onClose();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-fade-in">
      <div
        ref={modalRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="collection-modal-title"
        dir={getTextDirection(language)}
        lang={language}
        className="w-full max-w-md bg-[var(--nf-surface)] border border-[var(--nf-border-strong)] rounded-2xl p-6 shadow-2xl relative text-start text-[var(--nf-ink)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 end-4 text-[var(--nf-muted)] hover:text-[var(--nf-ink)] p-1.5 rounded-lg hover:bg-[var(--nf-surface-muted)] transition cursor-pointer"
          aria-label={t.close}
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-8 h-8 rounded-lg border border-[var(--nf-border)] bg-[var(--nf-surface-muted)] text-[var(--nf-accent-ink)] flex items-center justify-center">
            <FolderPlus className="w-4 h-4" aria-hidden="true" />
          </div>
          <h3
            id="collection-modal-title"
            className="text-lg font-bold text-[var(--nf-ink)]"
            style={{ fontFamily: 'var(--nf-font-display)' }}
          >
            {collection ? t.titleEdit : t.titleNew}
          </h3>
        </div>

        <p className="text-xs text-[var(--nf-muted)] mb-5 leading-relaxed">
          {t.intro}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--nf-subtle)] mb-1.5">
              {t.nameLabel}
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.namePlaceholder}
              className="nf-input w-full h-10 px-3 text-xs"
              autoFocus
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--nf-subtle)] mb-1.5">
              {t.descriptionLabel}
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder={t.descriptionPlaceholder}
              className="nf-input w-full p-3 text-xs resize-none"
            />
          </div>

          <div>
            <label className="block font-mono text-[11px] font-bold uppercase tracking-wider text-[var(--nf-subtle)] mb-2">
              {t.colorLabel}
            </label>
            <div className="flex items-center gap-2.5">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  style={{ backgroundColor: c }}
                  aria-label={`${t.colorLabel}: ${c}`}
                  aria-pressed={color === c}
                  className={`w-7 h-7 rounded-lg transition transform cursor-pointer ${
                    color === c
                      ? 'scale-110 ring-2 ring-[var(--nf-ink)] ring-offset-2 ring-offset-[var(--nf-surface)]'
                      : 'opacity-75 hover:opacity-100'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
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
              {success ? (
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
