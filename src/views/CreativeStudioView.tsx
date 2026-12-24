import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Bookmark,
  Check,
  Code,
  Copy,
  Dices,
  Download,
  Maximize2,
  Palette,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Type,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  UNICODE_STYLES,
  filterUnicodeStyles,
  getContrastStatus,
  isValidHexColor,
  normalizeHexColor,
  splitGraphemes,
  type UnicodeStyleFilterCategory,
  type UnicodeStyleOption,
} from '../services/textStyler';
import { getAppSettings, subscribeToSettings } from '../services/settings';
import { MAX_STUDIO_DESIGNS, upsertSavedName } from '../services/storage';
import { copyToClipboard } from '../utils/clipboard';
import { getTextDirection } from '../utils/locale';
import { canonicalLanguage, resolveCanonicalLocale } from '../i18n/localeRegistry';
import { getStudioAssetsLabels } from '../i18n/studioAssetsLabels';
import { normalizeCatalogLocale } from '../engine/catalogEngine/nativeLanguages';
import type { GeneratorId } from '../types';
import type { CreativeStudioTransferContext } from '../types/nameInsight';

type InspectorTab = 'style' | 'colors' | 'emojis' | 'methods';
type BorderStyle = 'none' | 'thin' | 'double' | 'editorial' | 'rounded';
type EffectStyle = 'none' | 'shadow' | 'glow' | 'outline' | 'underline';
type CaseMode = 'normal' | 'upper' | 'lower' | 'title' | 'alternating' | 'reverse';
type SeparatorMode = 'none' | 'space' | 'double' | 'dot' | 'bullet' | 'dash' | 'underscore';
type EmojiTarget = 'left' | 'both' | 'right';

interface Props {
  initialText?: string;
  initialContext?: CreativeStudioTransferContext;
  onNavigate: (view: string, generatorId?: GeneratorId) => void;
}

interface SavedNameDesign {
  id: string;
  rawName: string;
  output: string;
  unicodeStyleId: string;
  fontId: string;
  colorMode: 'solid' | 'gradient';
  textColor: string;
  gradientEnd: string;
  bgColor: string;
  borderStyle: BorderStyle;
  effectStyle: EffectStyle;
  prefix: string;
  suffix: string;
  caseMode: CaseMode;
  separator: SeparatorMode;
  fontSize: number;
  letterSpacing: number;
  padding: number;
  savedAt: number;
}

interface FontOption {
  id: string;
  label: string;
  cssFamily: string;
  sample: string;
}

interface StudioPreset {
  id: string;
  label: Record<'fr' | 'en', string>;
  unicodeStyleId: string;
  fontId: string;
  colorMode: 'solid' | 'gradient';
  textColor: string;
  gradientEnd: string;
  bgColor: string;
  borderStyle: BorderStyle;
  effectStyle: EffectStyle;
  prefix: string;
  suffix: string;
  caseMode: CaseMode;
  separator: SeparatorMode;
  letterSpacing: number;
}

const STORAGE_KEY = 'nf_name_designs_v1';

const SAMPLE_NAMES = [
  'Aurelion',
  'Sérénité',
  'Kaelen',
  'Velours',
  'Solstice',
  'Brûlerie',
  'Nyxara',
  'Éclat',
  'Maison Or',
  'Alchimie',
  'Zephyr',
  'Lycoris',
];

const FONT_OPTIONS: FontOption[] = [
  { id: 'display', label: 'Display', cssFamily: 'var(--nf-font-display), Georgia, serif', sample: 'Aa' },
  { id: 'serif', label: 'Serif', cssFamily: 'Georgia, "Times New Roman", serif', sample: 'Aa' },
  { id: 'sans', label: 'Sans', cssFamily: 'system-ui, -apple-system, "Segoe UI", sans-serif', sample: 'Aa' },
  { id: 'editorial', label: 'Italic Serif', cssFamily: 'Palatino, "Palatino Linotype", Georgia, serif', sample: 'Aa' },
  { id: 'mono', label: 'Monospace', cssFamily: 'ui-monospace, "SFMono-Regular", Menlo, monospace', sample: 'Aa' },
  { id: 'classic', label: 'Classic', cssFamily: '"Book Antiqua", Garamond, Georgia, serif', sample: 'Aa' },
  { id: 'geometric', label: 'Geometric', cssFamily: '"Trebuchet MS", "Segoe UI", sans-serif', sample: 'Aa' },
  { id: 'impact', label: 'Bold', cssFamily: '"Arial Black", Impact, system-ui, sans-serif', sample: 'Aa' },
  { id: 'roman', label: 'Roman', cssFamily: 'Didot, "Bodoni MT", "Times New Roman", serif', sample: 'Aa' },
  { id: 'script', label: 'Script', cssFamily: '"Snell Roundhand", "Brush Script MT", cursive', sample: 'Aa' },
  { id: 'rounded', label: 'Rounded', cssFamily: 'ui-rounded, "SF Pro Rounded", "Arial Rounded MT Bold", sans-serif', sample: 'Aa' },
  { id: 'condensed', label: 'Condensed', cssFamily: '"Franklin Gothic Medium", "Arial Narrow", sans-serif', sample: 'Aa' },
];

const EXTRA_STUDIO_STYLES: UnicodeStyleOption[] = [
  {
    id: 'double-underline',
    name: 'Double Underline',
    category: 'formal',
    sample: 'A̳b̳c̳',
    transform: (text) => splitGraphemes(text).map((g) => (/\s/.test(g) ? g : `${g}\u0333`)).join(''),
  },
  {
    id: 'overline',
    name: 'Overline',
    category: 'formal',
    sample: 'A̅b̅c̅',
    transform: (text) => splitGraphemes(text).map((g) => (/\s/.test(g) ? g : `${g}\u0305`)).join(''),
  },
  {
    id: 'slash-strike',
    name: 'Slash Strike',
    category: 'creative',
    sample: 'A̸b̸c̸',
    transform: (text) => splitGraphemes(text).map((g) => (/\s/.test(g) ? g : `${g}\u0338`)).join(''),
  },
  {
    id: 'dotted-under',
    name: 'Dotted Below',
    category: 'creative',
    sample: 'Ạḅc̣',
    transform: (text) => splitGraphemes(text).map((g) => (/\s/.test(g) ? g : `${g}\u0323`)).join(''),
  },
  {
    id: 'wide-aesthetic',
    name: 'Wide Aesthetic',
    category: 'creative',
    sample: 'Ａｂｃ',
    transform: (text) =>
      splitGraphemes(text)
        .map((c) => {
          const code = c.charCodeAt(0);
          if (code >= 33 && code <= 126) return String.fromCharCode(code + 0xfee0);
          if (c === ' ') return '\u3000';
          return c;
        })
        .join(''),
  },
  {
    id: 'tiny-caps-spaced',
    name: 'Spaced Dots',
    category: 'symbols',
    sample: 'A·b·c',
    transform: (text) =>
      text
        .split(/(\s+)/)
        .map((chunk) => (/^\s+$/.test(chunk) ? chunk : splitGraphemes(chunk).join('·')))
        .join(''),
  },
  {
    id: 'sparkle-chain',
    name: 'Sparkle Chain',
    category: 'symbols',
    sample: '✦A✦b✦c✦',
    transform: (text) => (text ? `✦ ${splitGraphemes(text).join('·')} ✦` : ''),
  },
  {
    id: 'heart-trail',
    name: 'Heart Aesthetic',
    category: 'fun',
    sample: '♡ A♡b♡c ♡',
    transform: (text) => (text ? `♡ ${text} ♡` : ''),
  },
  {
    id: 'star-trail',
    name: 'Starlight',
    category: 'fun',
    sample: '⋆.˚ A ˚.⋆',
    transform: (text) => (text ? `⋆.˚ ${text} ˚.⋆` : ''),
  },
  {
    id: 'royal-crest',
    name: 'Royal Crest',
    category: 'formal',
    sample: '♛ A b c ♛',
    transform: (text) => (text ? `♛ ${text.toLocaleUpperCase()} ♛` : ''),
  },
  {
    id: 'bracket-clean',
    name: 'Boxed Brackets',
    category: 'symbols',
    sample: '【Abc】',
    transform: (text) => (text ? `【 ${text} 】` : ''),
  },
  {
    id: 'diamond-line',
    name: 'Diamond Line',
    category: 'gothic',
    sample: '◆ Abc ◆',
    transform: (text) => (text ? `◆ ${text} ◆` : ''),
  },
  {
    id: 'cross-ornate',
    name: 'Gothic Cross',
    category: 'gothic',
    sample: '† Abc †',
    transform: (text) => (text ? `† ${text} †` : ''),
  },
  {
    id: 'wave-ribbon',
    name: 'Wave Ribbon',
    category: 'fun',
    sample: '˜”*°• Abc •°*”˜',
    transform: (text) => (text ? `˜”*°• ${text} •°*”˜` : ''),
  },
];

const ALL_STUDIO_UNICODE_STYLES: UnicodeStyleOption[] = [...UNICODE_STYLES, ...EXTRA_STUDIO_STYLES];

const COLOR_SWATCHES: Array<{
  id: string;
  label: string;
  textColor: string;
  gradientEnd: string;
  bgColor: string;
  colorMode: 'solid' | 'gradient';
}> = [
  { id: 'espresso', label: 'Espresso', textColor: '#1f1a17', gradientEnd: '#6b4226', bgColor: '#f7f1e6', colorMode: 'solid' },
  { id: 'roast-gold', label: 'Or & Café', textColor: '#e8c47a', gradientEnd: '#b8763e', bgColor: '#1d1612', colorMode: 'gradient' },
  { id: 'burgundy', label: 'Bordeaux', textColor: '#7a2634', gradientEnd: '#b34c3a', bgColor: '#fbf5ee', colorMode: 'gradient' },
  { id: 'forest', label: 'Forêt', textColor: '#1e4234', gradientEnd: '#3f765d', bgColor: '#f3f6f0', colorMode: 'gradient' },
  { id: 'midnight', label: 'Minuit', textColor: '#d9e6ff', gradientEnd: '#7ea2ff', bgColor: '#0e172a', colorMode: 'gradient' },
  { id: 'neon', label: 'Néon', textColor: '#22d3ee', gradientEnd: '#c084fc', bgColor: '#0d0b1a', colorMode: 'gradient' },
  { id: 'rose', label: 'Velours', textColor: '#fda4af', gradientEnd: '#f59e0b', bgColor: '#1f0d14', colorMode: 'gradient' },
  { id: 'ivory', label: 'Ivoire', textColor: '#f5ede0', gradientEnd: '#cbb694', bgColor: '#27211d', colorMode: 'solid' },
  { id: 'tokyo', label: 'Tokyo', textColor: '#ff4d94', gradientEnd: '#38bdf8', bgColor: '#0a0814', colorMode: 'gradient' },
  { id: 'santorini', label: 'Santorini', textColor: '#0b4f8c', gradientEnd: '#2e86ab', bgColor: '#f3f9fc', colorMode: 'gradient' },
  { id: 'marrakech', label: 'Marrakech', textColor: '#9c3d1d', gradientEnd: '#d97706', bgColor: '#fbf0e4', colorMode: 'gradient' },
  { id: 'emerald', label: 'Émeraude', textColor: '#6ee7b7', gradientEnd: '#10b981', bgColor: '#062018', colorMode: 'gradient' },
  { id: 'sakura', label: 'Sakura', textColor: '#9d174d', gradientEnd: '#f472b6', bgColor: '#fff1f5', colorMode: 'gradient' },
  { id: 'amber', label: 'Ambre', textColor: '#fde68a', gradientEnd: '#d97706', bgColor: '#17110a', colorMode: 'gradient' },
  { id: 'arctic', label: 'Arctique', textColor: '#e2e8f0', gradientEnd: '#7dd3fc', bgColor: '#0c1622', colorMode: 'gradient' },
  { id: 'amethyst', label: 'Améthyste', textColor: '#e9d5ff', gradientEnd: '#9333ea', bgColor: '#160b24', colorMode: 'gradient' },
];

const STUDIO_PRESETS: StudioPreset[] = [
  {
    id: 'minimal',
    label: { fr: 'Minimal', en: 'Minimal' },
    unicodeStyleId: 'normal',
    fontId: 'sans',
    colorMode: 'solid',
    textColor: '#1f1a17',
    gradientEnd: '#5a4d42',
    bgColor: '#faf6ef',
    borderStyle: 'thin',
    effectStyle: 'none',
    prefix: '',
    suffix: '',
    caseMode: 'normal',
    separator: 'none',
    letterSpacing: 1,
  },
  {
    id: 'royal',
    label: { fr: 'Royal', en: 'Royal' },
    unicodeStyleId: 'bold-serif',
    fontId: 'display',
    colorMode: 'gradient',
    textColor: '#f3d48b',
    gradientEnd: '#c2833c',
    bgColor: '#1b1511',
    borderStyle: 'double',
    effectStyle: 'shadow',
    prefix: '♛',
    suffix: '♛',
    caseMode: 'normal',
    separator: 'none',
    letterSpacing: 2,
  },
  {
    id: 'editorial',
    label: { fr: 'Éditorial', en: 'Editorial' },
    unicodeStyleId: 'small-caps',
    fontId: 'classic',
    colorMode: 'solid',
    textColor: '#2b211a',
    gradientEnd: '#7d5434',
    bgColor: '#f4ecde',
    borderStyle: 'editorial',
    effectStyle: 'underline',
    prefix: '«',
    suffix: '»',
    caseMode: 'normal',
    separator: 'space',
    letterSpacing: 3,
  },
  {
    id: 'neon',
    label: { fr: 'Néon', en: 'Neon' },
    unicodeStyleId: 'bold-sans',
    fontId: 'geometric',
    colorMode: 'gradient',
    textColor: '#38bdf8',
    gradientEnd: '#a855f7',
    bgColor: '#0b0e18',
    borderStyle: 'rounded',
    effectStyle: 'glow',
    prefix: '✦',
    suffix: '✦',
    caseMode: 'upper',
    separator: 'none',
    letterSpacing: 3,
  },
  {
    id: 'gothic',
    label: { fr: 'Gothique', en: 'Gothic' },
    unicodeStyleId: 'fraktur',
    fontId: 'serif',
    colorMode: 'gradient',
    textColor: '#fda4af',
    gradientEnd: '#e11d48',
    bgColor: '#140c0f',
    borderStyle: 'double',
    effectStyle: 'shadow',
    prefix: '꧁༺',
    suffix: '༻꧂',
    caseMode: 'normal',
    separator: 'none',
    letterSpacing: 1,
  },
  {
    id: 'celestial',
    label: { fr: 'Céleste', en: 'Celestial' },
    unicodeStyleId: 'italic-serif',
    fontId: 'editorial',
    colorMode: 'gradient',
    textColor: '#e0f2fe',
    gradientEnd: '#fcd34d',
    bgColor: '#0f172a',
    borderStyle: 'thin',
    effectStyle: 'glow',
    prefix: '☾',
    suffix: '☽',
    caseMode: 'title',
    separator: 'dot',
    letterSpacing: 2,
  },
  {
    id: 'tokyo',
    label: { fr: 'Tokyo', en: 'Tokyo' },
    unicodeStyleId: 'wide-aesthetic',
    fontId: 'geometric',
    colorMode: 'gradient',
    textColor: '#ff4d94',
    gradientEnd: '#38bdf8',
    bgColor: '#0a0814',
    borderStyle: 'rounded',
    effectStyle: 'glow',
    prefix: '『',
    suffix: '』',
    caseMode: 'normal',
    separator: 'none',
    letterSpacing: 0,
  },
  {
    id: 'parisian',
    label: { fr: 'Parisien', en: 'Parisian' },
    unicodeStyleId: 'italic-serif',
    fontId: 'roman',
    colorMode: 'solid',
    textColor: '#2c1e16',
    gradientEnd: '#8b5e3c',
    bgColor: '#f7efe3',
    borderStyle: 'editorial',
    effectStyle: 'none',
    prefix: '—',
    suffix: '—',
    caseMode: 'title',
    separator: 'none',
    letterSpacing: 4,
  },
  {
    id: 'emerald',
    label: { fr: 'Émeraude', en: 'Emerald' },
    unicodeStyleId: 'bold-serif',
    fontId: 'classic',
    colorMode: 'gradient',
    textColor: '#6ee7b7',
    gradientEnd: '#fbbf24',
    bgColor: '#062018',
    borderStyle: 'double',
    effectStyle: 'shadow',
    prefix: '◈',
    suffix: '◈',
    caseMode: 'upper',
    separator: 'none',
    letterSpacing: 3,
  },
  {
    id: 'solar',
    label: { fr: 'Solaire', en: 'Solar' },
    unicodeStyleId: 'normal',
    fontId: 'impact',
    colorMode: 'gradient',
    textColor: '#fef08a',
    gradientEnd: '#f97316',
    bgColor: '#1a0f07',
    borderStyle: 'rounded',
    effectStyle: 'glow',
    prefix: '☀️',
    suffix: '☀️',
    caseMode: 'upper',
    separator: 'space',
    letterSpacing: 3,
  },
  {
    id: 'ocean',
    label: { fr: 'Océan', en: 'Ocean' },
    unicodeStyleId: 'normal',
    fontId: 'rounded',
    colorMode: 'gradient',
    textColor: '#0b4f8c',
    gradientEnd: '#06b6d4',
    bgColor: '#f0f9ff',
    borderStyle: 'thin',
    effectStyle: 'none',
    prefix: '🌊',
    suffix: '🌊',
    caseMode: 'title',
    separator: 'none',
    letterSpacing: 1,
  },
  {
    id: 'velvet',
    label: { fr: 'Sakura', en: 'Sakura' },
    unicodeStyleId: 'script',
    fontId: 'script',
    colorMode: 'gradient',
    textColor: '#be185d',
    gradientEnd: '#f472b6',
    bgColor: '#fff1f5',
    borderStyle: 'thin',
    effectStyle: 'shadow',
    prefix: '🌸',
    suffix: '🌸',
    caseMode: 'title',
    separator: 'none',
    letterSpacing: 1,
  },
  {
    id: 'imperial',
    label: { fr: 'Impérial', en: 'Imperial' },
    unicodeStyleId: 'double-struck',
    fontId: 'roman',
    colorMode: 'gradient',
    textColor: '#e9d5ff',
    gradientEnd: '#a855f7',
    bgColor: '#160b24',
    borderStyle: 'double',
    effectStyle: 'glow',
    prefix: '⚜️',
    suffix: '⚜️',
    caseMode: 'upper',
    separator: 'none',
    letterSpacing: 2,
  },
  {
    id: 'monogram',
    label: { fr: 'Monogramme', en: 'Monogram' },
    unicodeStyleId: 'small-caps',
    fontId: 'mono',
    colorMode: 'solid',
    textColor: '#f5ede0',
    gradientEnd: '#c8a668',
    bgColor: '#1c1917',
    borderStyle: 'editorial',
    effectStyle: 'outline',
    prefix: '【',
    suffix: '】',
    caseMode: 'upper',
    separator: 'dot',
    letterSpacing: 5,
  },
];

const EMOJI_GROUPS: Array<{ id: string; label: Record<'fr' | 'en', string>; items: string[] }> = [
  {
    id: 'luxury',
    label: { fr: 'Luxe', en: 'Luxury' },
    items: ['♛', '♔', '♕', '◆', '◇', '❖', '⚜️', '👑', '💎', '🏆', '🥇', '✨'],
  },
  {
    id: 'stars',
    label: { fr: 'Cosmos', en: 'Cosmos' },
    items: ['✦', '✧', '★', '☆', '⋆', '✵', '✶', '☾', '☽', '☀️', '🌙', '💫'],
  },
  {
    id: 'nature',
    label: { fr: 'Café & Nature', en: 'Café & Nature' },
    items: ['☕', '🌿', '🍃', '🌸', '🌹', '🍀', '🌲', '❄️', '🌊', '🦋', '🕊️', '🪶'],
  },
  {
    id: 'hearts',
    label: { fr: 'Cœurs', en: 'Hearts' },
    items: ['♡', '♥', '❤', '❣', '❥', '🖤', '🤍', '🤎', '💖', '🌹', '🎀', '🫧'],
  },
  {
    id: 'gaming',
    label: { fr: 'Gaming', en: 'Gaming' },
    items: ['⚔️', '🛡️', '🗡️', '🎯', '🎮', '☠️', '🐉', '🦅', '🐺', '🦁', '♟️', '💣'],
  },
  {
    id: 'energy',
    label: { fr: 'Feu & Énergie', en: 'Fire & Energy' },
    items: ['🔥', '⚡', '💥', '☄️', '🌟', '🚀', '🧿', '🔮', '🎭', '🎶', '🎧', '🎬'],
  },
  {
    id: 'arrows',
    label: { fr: 'Flèches', en: 'Arrows' },
    items: ['»', '«', '➤', '➜', '→', '←', '◈', '◊', '※', '彡', '═', '─'],
  },
  {
    id: 'symbols',
    label: { fr: 'Symboles', en: 'Symbols' },
    items: ['•', '·', '—', '‖', '§', '∞', '†', '‡', '∆', 'Ω', '☯', '☮'],
  },
];

const SYMMETRIC_FRAMES: Array<{ id: string; prefix: string; suffix: string }> = [
  { id: 'none', prefix: '', suffix: '' },
  { id: 'ornate', prefix: '꧁༺', suffix: '༻꧂' },
  { id: 'guillemet', prefix: '«', suffix: '»' },
  { id: 'sparkle', prefix: '✧', suffix: '✧' },
  { id: 'bracket', prefix: '【', suffix: '】' },
  { id: 'diamond', prefix: '◈', suffix: '◈' },
  { id: 'angle', prefix: '⟪', suffix: '⟫' },
  { id: 'crown', prefix: '♛', suffix: '♛' },
  { id: 'star', prefix: '✦', suffix: '✦' },
  { id: 'jp', prefix: '『', suffix: '』' },
  { id: 'moon', prefix: '☾', suffix: '☽' },
  { id: 'shimmer', prefix: '★彡', suffix: '彡★' },
  { id: 'wave', prefix: '•°¯`••', suffix: '••´¯°•' },
  { id: 'block', prefix: '░▒▓', suffix: '▓▒░' },
  { id: 'wings', prefix: '꧁', suffix: '꧂' },
  { id: 'heart', prefix: '♡', suffix: '♡' },
  { id: 'sword', prefix: '⚔️', suffix: '⚔️' },
  { id: 'flourish', prefix: '❖', suffix: '❖' },
  { id: 'corner', prefix: '◤', suffix: '◢' },
  { id: 'dots', prefix: '°•.', suffix: '.•°' },
];

const EXPAND_COPY: Record<string, { expand: string; title: string; close: string; zoomIn: string; zoomOut: string }> = {
  fr: { expand: 'Agrandir', title: 'Aperçu agrandi', close: 'Fermer', zoomIn: 'Agrandir', zoomOut: 'Réduire' },
  en: { expand: 'Expand', title: 'Expanded preview', close: 'Close', zoomIn: 'Zoom in', zoomOut: 'Zoom out' },
  es: { expand: 'Ampliar', title: 'Vista ampliada', close: 'Cerrar', zoomIn: 'Acercar', zoomOut: 'Alejar' },
  de: { expand: 'Vergrößern', title: 'Großansicht', close: 'Schließen', zoomIn: 'Vergrößern', zoomOut: 'Verkleinern' },
  it: { expand: 'Ingrandisci', title: 'Anteprima ingrandita', close: 'Chiudi', zoomIn: 'Ingrandisci', zoomOut: 'Riduci' },
  pt: { expand: 'Ampliar', title: 'Visualização ampliada', close: 'Fechar', zoomIn: 'Aumentar', zoomOut: 'Diminuir' },
  ar: { expand: 'تكبير', title: 'معاينة مكبّرة', close: 'إغلاق', zoomIn: 'تكبير', zoomOut: 'تصغير' },
  tr: { expand: 'Büyüt', title: 'Büyük önizleme', close: 'Kapat', zoomIn: 'Yakınlaştır', zoomOut: 'Uzaklaştır' },
  ja: { expand: '拡大', title: '拡大プレビュー', close: '閉じる', zoomIn: '拡大', zoomOut: '縮小' },
  ko: { expand: '확대', title: '확대 미리보기', close: '닫기', zoomIn: '확대', zoomOut: '축소' },
  zh: { expand: '放大', title: '放大预览', close: '关闭', zoomIn: '放大', zoomOut: '缩小' },
  ru: { expand: 'Увеличить', title: 'Увеличенный просмотр', close: 'Закрыть', zoomIn: 'Увеличить', zoomOut: 'Уменьшить' },
  hi: { expand: 'बड़ा देखें', title: 'बड़ा पूर्वावलोकन', close: 'बंद करें', zoomIn: 'बड़ा करें', zoomOut: 'छोटा करें' },
  nl: { expand: 'Vergroten', title: 'Vergrote weergave', close: 'Sluiten', zoomIn: 'Inzoomen', zoomOut: 'Uitzoomen' },
  pl: { expand: 'Powiększ', title: 'Powiększony podgląd', close: 'Zamknij', zoomIn: 'Powiększ', zoomOut: 'Pomniejsz' },
  id: { expand: 'Perbesar', title: 'Pratinjau diperbesar', close: 'Tutup', zoomIn: 'Perbesar', zoomOut: 'Perkecil' },
};

const SEPARATOR_CHAR: Record<SeparatorMode, string> = {
  none: '',
  space: ' ',
  double: '  ',
  dot: '·',
  bullet: '•',
  dash: '-',
  underscore: '_',
};

interface StudioCopy {
  title: string;
  subtitle: string;
  nameLabel: string;
  namePlaceholder: string;
  randomBtn: string;
  clearBtn: string;
  presets: string;
  copy: string;
  copied: string;
  exportPng: string;
  copySvg: string;
  svgCopied: string;
  saveDesign: string;
  savedDesignToast: string;
  pinMyNames: string;
  pinnedToast: string;
  reset: string;
  tabs: Record<InspectorTab, string>;
  searchStyle: string;
  normalStyle: string;
  unicodeTitle: string;
  fontTitle: string;
  allCategories: string;
  categories: Record<'formal' | 'creative' | 'gothic' | 'symbols' | 'fun', string>;
  colorMode: string;
  solid: string;
  gradient: string;
  textColor: string;
  gradientEnd: string;
  bgColor: string;
  palettes: string;
  contrast: string;
  contrastLevels: Record<'AAA' | 'AA' | 'low', string>;
  frameStyle: string;
  frames: Record<BorderStyle, string>;
  effectStyle: string;
  effects: Record<EffectStyle, string>;
  targetMode: string;
  targets: Record<EmojiTarget, string>;
  quickFrames: string;
  manualPrefix: string;
  manualSuffix: string;
  caseTitle: string;
  cases: Record<CaseMode, string>;
  separatorTitle: string;
  separators: Record<SeparatorMode, string>;
  fontSize: string;
  letterSpacing: string;
  padding: string;
  savedSectionTitle: string;
  savedEmpty: string;
  loadBtn: string;
  deleteBtn: string;
  clearPrefix: string;
  clearSuffix: string;
  noStylesFound: string;
}

const STUDIO_COPY: Record<string, StudioCopy> = {
  fr: {
    title: 'Atelier de style',
    subtitle: 'Personnalisez uniquement votre nom : typographie, couleurs, emojis, effets et sauvegarde locale.',
    nameLabel: 'Votre nom',
    namePlaceholder: 'Écrivez un nom…',
    randomBtn: 'Aléatoire',
    clearBtn: 'Effacer',
    presets: 'Préréglages rapides',
    copy: 'Copier',
    copied: 'Copié',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVG copié',
    saveDesign: 'Sauvegarder',
    savedDesignToast: 'Design sauvegardé',
    pinMyNames: 'Mes noms',
    pinnedToast: 'Ajouté à Mes noms',
    reset: 'Réinitialiser',
    tabs: { style: 'Style', colors: 'Couleurs', emojis: 'Emojis', methods: 'Méthodes' },
    searchStyle: 'Rechercher un style…',
    normalStyle: 'Classique',
    unicodeTitle: 'Styles Unicode (copiables)',
    fontTitle: 'Police d’aperçu',
    allCategories: 'Tous',
    categories: { formal: 'Formel', creative: 'Créatif', gothic: 'Gothique', symbols: 'Symboles', fun: 'Ludique' },
    colorMode: 'Remplissage',
    solid: 'Uni',
    gradient: 'Dégradé',
    textColor: 'Couleur du texte',
    gradientEnd: 'Fin du dégradé',
    bgColor: 'Fond de la carte',
    palettes: 'Palettes rapides',
    contrast: 'Contraste',
    contrastLevels: { AAA: 'AAA Excellent', AA: 'AA Lisible', low: 'Faible' },
    frameStyle: 'Bordure',
    frames: { none: 'Aucune', thin: 'Fine', double: 'Double', editorial: 'Éditoriale', rounded: 'Arrondie' },
    effectStyle: 'Effet visuel',
    effects: { none: 'Aucun', shadow: 'Ombre', glow: 'Halo', outline: 'Contour', underline: 'Souligné' },
    targetMode: 'Position du clic',
    targets: { left: 'Gauche', both: 'Les deux', right: 'Droite' },
    quickFrames: 'Cadres symétriques',
    manualPrefix: 'Préfixe',
    manualSuffix: 'Suffixe',
    caseTitle: 'Casse & transformation',
    cases: { normal: 'Normale', upper: 'MAJ', lower: 'min', title: 'Titre', alternating: 'aLtErN', reverse: 'Inversé' },
    separatorTitle: 'Espacement & séparateurs',
    separators: { none: 'Aucun', space: 'Espace', double: 'Double', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'Taille du texte',
    letterSpacing: 'Interlettrage',
    padding: 'Marge interne',
    savedSectionTitle: 'Designs sauvegardés',
    savedEmpty: 'Aucun design sauvegardé pour l’instant. Cliquez sur « Sauvegarder » pour conserver vos créations ici.',
    loadBtn: 'Charger',
    deleteBtn: 'Supprimer',
    clearPrefix: 'Vider préfixe',
    clearSuffix: 'Vider suffixe',
    noStylesFound: 'Aucun style ne correspond à cette recherche.',
  },
  en: {
    title: 'Style Studio',
    subtitle: 'Design your name alone: typography, colors, emojis, transformations, export, and local saves.',
    nameLabel: 'Your name',
    namePlaceholder: 'Type a name…',
    randomBtn: 'Random',
    clearBtn: 'Clear',
    presets: 'Quick presets',
    copy: 'Copy',
    copied: 'Copied',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVG copied',
    saveDesign: 'Save design',
    savedDesignToast: 'Design saved',
    pinMyNames: 'My Names',
    pinnedToast: 'Saved to My Names',
    reset: 'Reset',
    tabs: { style: 'Style', colors: 'Colors', emojis: 'Emojis', methods: 'Methods' },
    searchStyle: 'Search a style…',
    normalStyle: 'Classic',
    unicodeTitle: 'Unicode styles (copyable)',
    fontTitle: 'Preview font',
    allCategories: 'All',
    categories: { formal: 'Formal', creative: 'Creative', gothic: 'Gothic', symbols: 'Symbols', fun: 'Fun' },
    colorMode: 'Fill',
    solid: 'Solid',
    gradient: 'Gradient',
    textColor: 'Text color',
    gradientEnd: 'Gradient end',
    bgColor: 'Card background',
    palettes: 'Quick palettes',
    contrast: 'Contrast',
    contrastLevels: { AAA: 'AAA Excellent', AA: 'AA Readable', low: 'Low' },
    frameStyle: 'Border',
    frames: { none: 'None', thin: 'Thin', double: 'Double', editorial: 'Editorial', rounded: 'Rounded' },
    effectStyle: 'Visual effect',
    effects: { none: 'None', shadow: 'Shadow', glow: 'Glow', outline: 'Outline', underline: 'Underline' },
    targetMode: 'Placement',
    targets: { left: 'Left', both: 'Both', right: 'Right' },
    quickFrames: 'Symmetric frames',
    manualPrefix: 'Prefix',
    manualSuffix: 'Suffix',
    caseTitle: 'Case & transform',
    cases: { normal: 'Normal', upper: 'UPPER', lower: 'lower', title: 'Title', alternating: 'aLtErN', reverse: 'Reverse' },
    separatorTitle: 'Spacing & separators',
    separators: { none: 'None', space: 'Space', double: 'Double', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'Font size',
    letterSpacing: 'Letter spacing',
    padding: 'Padding',
    savedSectionTitle: 'Saved designs',
    savedEmpty: 'No saved designs yet. Click “Save design” to store your creations locally.',
    loadBtn: 'Load',
    deleteBtn: 'Delete',
    clearPrefix: 'Clear prefix',
    clearSuffix: 'Clear suffix',
    noStylesFound: 'No styles match this search.',
  },
  es: {
    title: 'Taller de estilo',
    subtitle: 'Diseña únicamente tu nombre: tipografía, colores, emojis, efectos y guardado local.',
    nameLabel: 'Tu nombre',
    namePlaceholder: 'Escribe un nombre…',
    randomBtn: 'Aleatorio',
    clearBtn: 'Borrar',
    presets: 'Estilos rápidos',
    copy: 'Copiar',
    copied: 'Copiado',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVG copiado',
    saveDesign: 'Guardar',
    savedDesignToast: 'Diseño guardado',
    pinMyNames: 'Mis nombres',
    pinnedToast: 'Guardado en Mis nombres',
    reset: 'Restablecer',
    tabs: { style: 'Estilo', colors: 'Colores', emojis: 'Emojis', methods: 'Métodos' },
    searchStyle: 'Buscar estilo…',
    normalStyle: 'Clásico',
    unicodeTitle: 'Estilos Unicode',
    fontTitle: 'Tipografía de vista previa',
    allCategories: 'Todos',
    categories: { formal: 'Formal', creative: 'Creativo', gothic: 'Gótico', symbols: 'Símbolos', fun: 'Divertido' },
    colorMode: 'Relleno',
    solid: 'Sólido',
    gradient: 'Degradado',
    textColor: 'Color de texto',
    gradientEnd: 'Fin del degradado',
    bgColor: 'Fondo',
    palettes: 'Paletas',
    contrast: 'Contraste',
    contrastLevels: { AAA: 'AAA Excelente', AA: 'AA Legible', low: 'Bajo' },
    frameStyle: 'Borde',
    frames: { none: 'Ninguno', thin: 'Fino', double: 'Doble', editorial: 'Editorial', rounded: 'Redondeado' },
    effectStyle: 'Efecto visual',
    effects: { none: 'Ninguno', shadow: 'Sombra', glow: 'Brillo', outline: 'Contorno', underline: 'Subrayado' },
    targetMode: 'Posición',
    targets: { left: 'Izquierda', both: 'Ambos', right: 'Derecha' },
    quickFrames: 'Marcos simétricos',
    manualPrefix: 'Prefijo',
    manualSuffix: 'Sufijo',
    caseTitle: 'Mayúsculas y transformación',
    cases: { normal: 'Normal', upper: 'MAYÚS', lower: 'minús', title: 'Título', alternating: 'aLtErN', reverse: 'Invertir' },
    separatorTitle: 'Separadores',
    separators: { none: 'Ninguno', space: 'Espacio', double: 'Doble', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'Tamaño',
    letterSpacing: 'Espaciado',
    padding: 'Relleno interno',
    savedSectionTitle: 'Diseños guardados',
    savedEmpty: 'Aún no hay diseños guardados.',
    loadBtn: 'Cargar',
    deleteBtn: 'Eliminar',
    clearPrefix: 'Borrar prefijo',
    clearSuffix: 'Borrar sufijo',
    noStylesFound: 'Sin estilos coincidentes.',
  },
  de: {
    title: 'Stil-Atelier',
    subtitle: 'Gestalte nur deinen Namen: Typografie, Farben, Emojis, Effekte und lokale Speicherung.',
    nameLabel: 'Dein Name',
    namePlaceholder: 'Namen eingeben…',
    randomBtn: 'Zufall',
    clearBtn: 'Leeren',
    presets: 'Schnellvorlagen',
    copy: 'Kopieren',
    copied: 'Kopiert',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVG kopiert',
    saveDesign: 'Speichern',
    savedDesignToast: 'Design gespeichert',
    pinMyNames: 'Meine Namen',
    pinnedToast: 'In Meine Namen gespeichert',
    reset: 'Zurücksetzen',
    tabs: { style: 'Stil', colors: 'Farben', emojis: 'Emojis', methods: 'Methoden' },
    searchStyle: 'Stil suchen…',
    normalStyle: 'Klassisch',
    unicodeTitle: 'Unicode-Stile',
    fontTitle: 'Vorschauschrift',
    allCategories: 'Alle',
    categories: { formal: 'Formal', creative: 'Kreativ', gothic: 'Gotisch', symbols: 'Symbole', fun: 'Verspielt' },
    colorMode: 'Füllung',
    solid: 'Uni',
    gradient: 'Verlauf',
    textColor: 'Textfarbe',
    gradientEnd: 'Verlaufsende',
    bgColor: 'Hintergrund',
    palettes: 'Paletten',
    contrast: 'Kontrast',
    contrastLevels: { AAA: 'AAA Sehr gut', AA: 'AA Lesbar', low: 'Niedrig' },
    frameStyle: 'Rahmen',
    frames: { none: 'Keiner', thin: 'Dünn', double: 'Doppelt', editorial: 'Editorial', rounded: 'Gerundet' },
    effectStyle: 'Effekt',
    effects: { none: 'Keiner', shadow: 'Schatten', glow: 'Leuchten', outline: 'Kontur', underline: 'Unterstrichen' },
    targetMode: 'Position',
    targets: { left: 'Links', both: 'Beide', right: 'Rechts' },
    quickFrames: 'Rahmenmuster',
    manualPrefix: 'Präfix',
    manualSuffix: 'Suffix',
    caseTitle: 'Groß-/Kleinschreibung',
    cases: { normal: 'Normal', upper: 'GROSS', lower: 'klein', title: 'Titel', alternating: 'aLtErN', reverse: 'Umgekehrt' },
    separatorTitle: 'Trennzeichen',
    separators: { none: 'Keine', space: 'Leer', double: 'Doppelt', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'Schriftgröße',
    letterSpacing: 'Laufweite',
    padding: 'Innenabstand',
    savedSectionTitle: 'Gespeicherte Designs',
    savedEmpty: 'Noch keine Designs gespeichert.',
    loadBtn: 'Laden',
    deleteBtn: 'Löschen',
    clearPrefix: 'Präfix leeren',
    clearSuffix: 'Suffix leeren',
    noStylesFound: 'Kein passender Stil gefunden.',
  },
  ar: {
    title: 'استوديو التصميم',
    subtitle: 'صمّم اسمك فقط: الخطوط، الألوان، الرموز التعبيرية، التأثيرات والحفظ المحلي.',
    nameLabel: 'اسمك',
    namePlaceholder: 'اكتب اسمًا…',
    randomBtn: 'عشوائي',
    clearBtn: 'مسح',
    presets: 'قوالب سريعة',
    copy: 'نسخ',
    copied: 'تم النسخ',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'تم نسخ SVG',
    saveDesign: 'حفظ التصميم',
    savedDesignToast: 'تم حفظ التصميم',
    pinMyNames: 'أسمائي',
    pinnedToast: 'أُضيف إلى أسمائي',
    reset: 'إعادة ضبط',
    tabs: { style: 'النمط', colors: 'الألوان', emojis: 'الرموز', methods: 'الأساليب' },
    searchStyle: 'ابحث عن نمط…',
    normalStyle: 'كلاسيكي',
    unicodeTitle: 'أنماط Unicode',
    fontTitle: 'خط المعاينة',
    allCategories: 'الكل',
    categories: { formal: 'رسمي', creative: 'إبداعي', gothic: 'قوطي', symbols: 'رموز', fun: 'مرح' },
    colorMode: 'التعبئة',
    solid: 'ثابت',
    gradient: 'متدرج',
    textColor: 'لون النص',
    gradientEnd: 'نهاية التدرج',
    bgColor: 'خلفية البطاقة',
    palettes: 'ألوان سريعة',
    contrast: 'التباين',
    contrastLevels: { AAA: 'AAA ممتاز', AA: 'AA واضح', low: 'منخفض' },
    frameStyle: 'الإطار',
    frames: { none: 'بلا', thin: 'رفيع', double: 'مزدوج', editorial: 'تحريري', rounded: 'دائري' },
    effectStyle: 'التأثير',
    effects: { none: 'بلا', shadow: 'ظل', glow: 'توهج', outline: 'حدود', underline: 'تسطير' },
    targetMode: 'الموضع',
    targets: { left: 'يسار', both: 'الطرفان', right: 'يمين' },
    quickFrames: 'إطارات متماثلة',
    manualPrefix: 'بادئة',
    manualSuffix: 'لاحقة',
    caseTitle: 'حالة الأحرف والتحويل',
    cases: { normal: 'عادي', upper: 'كبير', lower: 'صغير', title: 'عنوان', alternating: 'متناوب', reverse: 'عكسي' },
    separatorTitle: 'الفواصل والتباعد',
    separators: { none: 'بلا', space: 'مسافة', double: 'مضاعف', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'حجم الخط',
    letterSpacing: 'تباعد الأحرف',
    padding: 'الهوامش الداخلية',
    savedSectionTitle: 'التصاميم المحفوظة',
    savedEmpty: 'لا توجد تصاميم محفوظة بعد.',
    loadBtn: 'تحميل',
    deleteBtn: 'حذف',
    clearPrefix: 'مسح البادئة',
    clearSuffix: 'مسح اللاحقة',
    noStylesFound: 'لا توجد أنماط مطابقة.',
  },
  it: {
    title: 'Atelier di stile',
    subtitle: 'Progetta solo il tuo nome: caratteri, colori, emoji, effetti e salvataggio locale.',
    nameLabel: 'Il tuo nome',
    namePlaceholder: 'Scrivi un nome…',
    randomBtn: 'Casuale',
    clearBtn: 'Cancella',
    presets: 'Preset rapidi',
    copy: 'Copia',
    copied: 'Copiato',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVG copiato',
    saveDesign: 'Salva design',
    savedDesignToast: 'Design salvato',
    pinMyNames: 'I miei nomi',
    pinnedToast: 'Salvato in I miei nomi',
    reset: 'Ripristina',
    tabs: { style: 'Stile', colors: 'Colori', emojis: 'Emoji', methods: 'Metodi' },
    searchStyle: 'Cerca stile…',
    normalStyle: 'Classico',
    unicodeTitle: 'Stili Unicode',
    fontTitle: 'Carattere anteprima',
    allCategories: 'Tutti',
    categories: { formal: 'Formale', creative: 'Creativo', gothic: 'Gotico', symbols: 'Simboli', fun: 'Divertente' },
    colorMode: 'Riempimento',
    solid: 'Solido',
    gradient: 'Sfumatura',
    textColor: 'Colore testo',
    gradientEnd: 'Fine sfumatura',
    bgColor: 'Sfondo',
    palettes: 'Palette',
    contrast: 'Contrasto',
    contrastLevels: { AAA: 'AAA Eccellente', AA: 'AA Leggibile', low: 'Basso' },
    frameStyle: 'Bordo',
    frames: { none: 'Nessuno', thin: 'Sottile', double: 'Doppio', editorial: 'Editoriale', rounded: 'Arrotondato' },
    effectStyle: 'Effetto',
    effects: { none: 'Nessuno', shadow: 'Ombra', glow: 'Bagliore', outline: 'Contorno', underline: 'Sottolineato' },
    targetMode: 'Posizione',
    targets: { left: 'Sinistra', both: 'Entrambi', right: 'Destra' },
    quickFrames: 'Cornici simmetriche',
    manualPrefix: 'Prefisso',
    manualSuffix: 'Suffisso',
    caseTitle: 'Maiuscole e trasformazione',
    cases: { normal: 'Normale', upper: 'MAIUS', lower: 'minus', title: 'Titolo', alternating: 'aLtErN', reverse: 'Inverso' },
    separatorTitle: 'Separatori',
    separators: { none: 'Nessuno', space: 'Spazio', double: 'Doppio', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'Dimensione',
    letterSpacing: 'Spaziatura',
    padding: 'Margine interno',
    savedSectionTitle: 'Design salvati',
    savedEmpty: 'Nessun design salvato.',
    loadBtn: 'Carica',
    deleteBtn: 'Elimina',
    clearPrefix: 'Svuota prefisso',
    clearSuffix: 'Svuota suffisso',
    noStylesFound: 'Nessuno stile trovato.',
  },
  pt: {
    title: 'Ateliê de estilo',
    subtitle: 'Personalize apenas o seu nome: tipografia, cores, emojis, efeitos e salvamento local.',
    nameLabel: 'Seu nome',
    namePlaceholder: 'Digite um nome…',
    randomBtn: 'Aleatório',
    clearBtn: 'Limpar',
    presets: 'Modelos rápidos',
    copy: 'Copiar',
    copied: 'Copiado',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVG copiado',
    saveDesign: 'Salvar',
    savedDesignToast: 'Design salvo',
    pinMyNames: 'Meus nomes',
    pinnedToast: 'Salvo em Meus nomes',
    reset: 'Redefinir',
    tabs: { style: 'Estilo', colors: 'Cores', emojis: 'Emojis', methods: 'Métodos' },
    searchStyle: 'Buscar estilo…',
    normalStyle: 'Clássico',
    unicodeTitle: 'Estilos Unicode',
    fontTitle: 'Fonte de prévia',
    allCategories: 'Todos',
    categories: { formal: 'Formal', creative: 'Criativo', gothic: 'Gótico', symbols: 'Símbolos', fun: 'Divertido' },
    colorMode: 'Preenchimento',
    solid: 'Sólido',
    gradient: 'Gradiente',
    textColor: 'Cor do texto',
    gradientEnd: 'Fim do gradiente',
    bgColor: 'Fundo',
    palettes: 'Paletas',
    contrast: 'Contraste',
    contrastLevels: { AAA: 'AAA Excelente', AA: 'AA Legível', low: 'Baixo' },
    frameStyle: 'Borda',
    frames: { none: 'Nenhuma', thin: 'Fina', double: 'Dupla', editorial: 'Editorial', rounded: 'Arredondada' },
    effectStyle: 'Efeito',
    effects: { none: 'Nenhum', shadow: 'Sombra', glow: 'Brilho', outline: 'Contorno', underline: 'Sublinhado' },
    targetMode: 'Posição',
    targets: { left: 'Esquerda', both: 'Ambos', right: 'Direita' },
    quickFrames: 'Molduras',
    manualPrefix: 'Prefixo',
    manualSuffix: 'Sufixo',
    caseTitle: 'Caixa e transformação',
    cases: { normal: 'Normal', upper: 'MAIÚS', lower: 'minús', title: 'Título', alternating: 'aLtErN', reverse: 'Inverso' },
    separatorTitle: 'Separadores',
    separators: { none: 'Nenhum', space: 'Espaço', double: 'Duplo', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'Tamanho',
    letterSpacing: 'Espaçamento',
    padding: 'Margem',
    savedSectionTitle: 'Designs salvos',
    savedEmpty: 'Nenhum design salvo ainda.',
    loadBtn: 'Carregar',
    deleteBtn: 'Excluir',
    clearPrefix: 'Limpar prefixo',
    clearSuffix: 'Limpar sufixo',
    noStylesFound: 'Nenhum estilo encontrado.',
  },
  tr: {
    title: 'Stil Atölyesi',
    subtitle: 'Yalnızca isminizi tasarlayın: yazı tipi, renkler, emojiler, efektler ve yerel kayıt.',
    nameLabel: 'İsminiz',
    namePlaceholder: 'Bir isim yazın…',
    randomBtn: 'Rastgele',
    clearBtn: 'Temizle',
    presets: 'Hazır ayarlar',
    copy: 'Kopyala',
    copied: 'Kopyalandı',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVG kopyalandı',
    saveDesign: 'Kaydet',
    savedDesignToast: 'Tasarım kaydedildi',
    pinMyNames: 'İsimlerim',
    pinnedToast: 'İsimlerim’e eklendi',
    reset: 'Sıfırla',
    tabs: { style: 'Stil', colors: 'Renkler', emojis: 'Emoji', methods: 'Yöntemler' },
    searchStyle: 'Stil ara…',
    normalStyle: 'Klasik',
    unicodeTitle: 'Unicode stilleri',
    fontTitle: 'Önizleme yazı tipi',
    allCategories: 'Tümü',
    categories: { formal: 'Resmi', creative: 'Yaratıcı', gothic: 'Gotik', symbols: 'Sembol', fun: 'Eğlenceli' },
    colorMode: 'Dolgu',
    solid: 'Düz',
    gradient: 'Gradyan',
    textColor: 'Metin rengi',
    gradientEnd: 'Gradyan sonu',
    bgColor: 'Arka plan',
    palettes: 'Paletler',
    contrast: 'Kontrast',
    contrastLevels: { AAA: 'AAA Mükemmel', AA: 'AA Okunaklı', low: 'Düşük' },
    frameStyle: 'Çerçeve',
    frames: { none: 'Yok', thin: 'İnce', double: 'Çift', editorial: 'Editoryal', rounded: 'Yuvarlak' },
    effectStyle: 'Efekt',
    effects: { none: 'Yok', shadow: 'Gölge', glow: 'Parıltı', outline: 'Kontur', underline: 'Alt çizgi' },
    targetMode: 'Konum',
    targets: { left: 'Sol', both: 'İki taraf', right: 'Sağ' },
    quickFrames: 'Simetrik çerçeveler',
    manualPrefix: 'Ön ek',
    manualSuffix: 'Son ek',
    caseTitle: 'Harf biçimi',
    cases: { normal: 'Normal', upper: 'BÜYÜK', lower: 'küçük', title: 'Başlık', alternating: 'aLtErN', reverse: 'Ters' },
    separatorTitle: 'Ayırıcılar',
    separators: { none: 'Yok', space: 'Boşluk', double: 'Çift', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'Boyut',
    letterSpacing: 'Harf aralığı',
    padding: 'İç boşluk',
    savedSectionTitle: 'Kayıtlı tasarımlar',
    savedEmpty: 'Henüz kayıtlı tasarım yok.',
    loadBtn: 'Yükle',
    deleteBtn: 'Sil',
    clearPrefix: 'Ön eki sil',
    clearSuffix: 'Son eki sil',
    noStylesFound: 'Stil bulunamadı.',
  },
  ja: {
    title: 'スタイル工房',
    subtitle: '名前だけを自由にデザイン：フォント、色、絵文字、エフェクト、ローカル保存。',
    nameLabel: '名前',
    namePlaceholder: '名前を入力…',
    randomBtn: 'ランダム',
    clearBtn: 'クリア',
    presets: 'プリセット',
    copy: 'コピー',
    copied: 'コピー済み',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVGをコピー',
    saveDesign: '保存',
    savedDesignToast: 'デザインを保存しました',
    pinMyNames: 'マイリスト',
    pinnedToast: 'マイリストに保存しました',
    reset: 'リセット',
    tabs: { style: 'スタイル', colors: '色', emojis: '絵文字', methods: '変換' },
    searchStyle: 'スタイル検索…',
    normalStyle: '標準',
    unicodeTitle: 'Unicodeスタイル',
    fontTitle: 'プレビューフォント',
    allCategories: 'すべて',
    categories: { formal: 'フォーマル', creative: 'クリエイティブ', gothic: 'ゴシック', symbols: '記号', fun: 'ポップ' },
    colorMode: '塗り',
    solid: '単色',
    gradient: 'グラデーション',
    textColor: '文字色',
    gradientEnd: 'グラデーション終点',
    bgColor: '背景色',
    palettes: 'パレット',
    contrast: 'コントラスト',
    contrastLevels: { AAA: 'AAA 優秀', AA: 'AA 良好', low: '低い' },
    frameStyle: '枠線',
    frames: { none: 'なし', thin: '細線', double: '二重', editorial: 'エディトリアル', rounded: '角丸' },
    effectStyle: 'エフェクト',
    effects: { none: 'なし', shadow: '影', glow: '発光', outline: '輪郭', underline: '下線' },
    targetMode: '配置',
    targets: { left: '左', both: '両側', right: '右' },
    quickFrames: '飾り枠',
    manualPrefix: '接頭辞',
    manualSuffix: '接尾辞',
    caseTitle: '大文字・変換',
    cases: { normal: '標準', upper: '大文字', lower: '小文字', title: '先頭大文字', alternating: '交互', reverse: '反転' },
    separatorTitle: '区切り文字',
    separators: { none: 'なし', space: '空白', double: '二重空白', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'サイズ',
    letterSpacing: '文字間隔',
    padding: '余白',
    savedSectionTitle: '保存したデザイン',
    savedEmpty: '保存されたデザインはまだありません。',
    loadBtn: '読込',
    deleteBtn: '削除',
    clearPrefix: '接頭辞をクリア',
    clearSuffix: '接尾辞をクリア',
    noStylesFound: '該当するスタイルがありません。',
  },
  ko: {
    title: '스타일 스튜디오',
    subtitle: '이름만 집중적으로 디자인하세요: 서체, 색상, 이모지, 효과 및 로컬 저장.',
    nameLabel: '이름',
    namePlaceholder: '이름 입력…',
    randomBtn: '무작위',
    clearBtn: '지우기',
    presets: '빠른 프리셋',
    copy: '복사',
    copied: '복사됨',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVG 복사됨',
    saveDesign: '저장',
    savedDesignToast: '디자인이 저장됨',
    pinMyNames: '내 이름',
    pinnedToast: '내 이름에 저장됨',
    reset: '초기화',
    tabs: { style: '스타일', colors: '색상', emojis: '이모지', methods: '변환' },
    searchStyle: '스타일 검색…',
    normalStyle: '기본',
    unicodeTitle: 'Unicode 스타일',
    fontTitle: '미리보기 글꼴',
    allCategories: '전체',
    categories: { formal: '포멀', creative: '크리에이티브', gothic: '고딕', symbols: '기호', fun: '재미' },
    colorMode: '채우기',
    solid: '단색',
    gradient: '그라데이션',
    textColor: '글자색',
    gradientEnd: '끝 색상',
    bgColor: '배경색',
    palettes: '팔레트',
    contrast: '대비',
    contrastLevels: { AAA: 'AAA 우수', AA: 'AA 양호', low: '낮음' },
    frameStyle: '테두리',
    frames: { none: '없음', thin: '얇게', double: '이중선', editorial: '에디토리얼', rounded: '둥글게' },
    effectStyle: '효과',
    effects: { none: '없음', shadow: '그림자', glow: '발광', outline: '윤곽선', underline: '밑줄' },
    targetMode: '위치',
    targets: { left: '왼쪽', both: '양쪽', right: '오른쪽' },
    quickFrames: '대칭 프레임',
    manualPrefix: '앞 장식',
    manualSuffix: '뒤 장식',
    caseTitle: '대소문자 및 변환',
    cases: { normal: '기본', upper: '대문자', lower: '소문자', title: '제목형', alternating: '교차', reverse: '역순' },
    separatorTitle: '구분자',
    separators: { none: '없음', space: '공백', double: '두 칸', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: '크기',
    letterSpacing: '자간',
    padding: '여백',
    savedSectionTitle: '저장된 디자인',
    savedEmpty: '저장된 디자인이 아직 없습니다.',
    loadBtn: '불러오기',
    deleteBtn: '삭제',
    clearPrefix: '앞 장식 지우기',
    clearSuffix: '뒤 장식 지우기',
    noStylesFound: '일치하는 스타일이 없습니다.',
  },
  zh: {
    title: '样式工坊',
    subtitle: '专注设计名称本身：字体、配色、表情符号、变换与本地保存。',
    nameLabel: '名称',
    namePlaceholder: '输入名称…',
    randomBtn: '随机',
    clearBtn: '清空',
    presets: '快速预设',
    copy: '复制',
    copied: '已复制',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: '已复制 SVG',
    saveDesign: '保存设计',
    savedDesignToast: '设计已保存',
    pinMyNames: '我的名称',
    pinnedToast: '已保存到我的名称',
    reset: '重置',
    tabs: { style: '样式', colors: '配色', emojis: '表情', methods: '变换' },
    searchStyle: '搜索样式…',
    normalStyle: '默认',
    unicodeTitle: 'Unicode 样式',
    fontTitle: '预览字体',
    allCategories: '全部',
    categories: { formal: '正式', creative: '创意', gothic: '哥特', symbols: '符号', fun: '趣味' },
    colorMode: '填充',
    solid: '纯色',
    gradient: '渐变',
    textColor: '文字颜色',
    gradientEnd: '渐变终点',
    bgColor: '背景颜色',
    palettes: '快速配色',
    contrast: '对比度',
    contrastLevels: { AAA: 'AAA 极佳', AA: 'AA 清晰', low: '偏低' },
    frameStyle: '边框',
    frames: { none: '无', thin: '细线', double: '双线', editorial: '社论', rounded: '圆角' },
    effectStyle: '视觉效果',
    effects: { none: '无', shadow: '阴影', glow: '发光', outline: '描边', underline: '下划线' },
    targetMode: '位置',
    targets: { left: '左侧', both: '两侧', right: '右侧' },
    quickFrames: '对称边框',
    manualPrefix: '前缀',
    manualSuffix: '后缀',
    caseTitle: '大小写与变换',
    cases: { normal: '默认', upper: '大写', lower: '小写', title: '标题', alternating: '交替', reverse: '反转' },
    separatorTitle: '分隔符',
    separators: { none: '无', space: '空格', double: '双空格', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: '字号',
    letterSpacing: '字距',
    padding: '内边距',
    savedSectionTitle: '已保存的设计',
    savedEmpty: '暂无已保存的设计。',
    loadBtn: '载入',
    deleteBtn: '删除',
    clearPrefix: '清空前缀',
    clearSuffix: '清空后缀',
    noStylesFound: '未找到匹配样式。',
  },
  ru: {
    title: 'Студия стиля',
    subtitle: 'Оформляйте только имя: шрифты, цвета, эмодзи, эффекты и локальное сохранение.',
    nameLabel: 'Ваше имя',
    namePlaceholder: 'Введите имя…',
    randomBtn: 'Случайно',
    clearBtn: 'Очистить',
    presets: 'Готовые пресеты',
    copy: 'Копировать',
    copied: 'Скопировано',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVG скопирован',
    saveDesign: 'Сохранить',
    savedDesignToast: 'Дизайн сохранён',
    pinMyNames: 'Мои имена',
    pinnedToast: 'Добавлено в Мои имена',
    reset: 'Сбросить',
    tabs: { style: 'Стиль', colors: 'Цвета', emojis: 'Эмодзи', methods: 'Методы' },
    searchStyle: 'Поиск стиля…',
    normalStyle: 'Обычный',
    unicodeTitle: 'Стили Unicode',
    fontTitle: 'Шрифт предпросмотра',
    allCategories: 'Все',
    categories: { formal: 'Строгий', creative: 'Креативный', gothic: 'Готический', symbols: 'Символы', fun: 'Весёлый' },
    colorMode: 'Заливка',
    solid: 'Сплошная',
    gradient: 'Градиент',
    textColor: 'Цвет текста',
    gradientEnd: 'Конец градиента',
    bgColor: 'Фон',
    palettes: 'Палитры',
    contrast: 'Контраст',
    contrastLevels: { AAA: 'AAA Отлично', AA: 'AA Читаемо', low: 'Низкий' },
    frameStyle: 'Рамка',
    frames: { none: 'Нет', thin: 'Тонкая', double: 'Двойная', editorial: 'Журнальная', rounded: 'Скруглённая' },
    effectStyle: 'Эффект',
    effects: { none: 'Нет', shadow: 'Тень', glow: 'Свечение', outline: 'Контур', underline: 'Подчёркивание' },
    targetMode: 'Позиция',
    targets: { left: 'Слева', both: 'С двух сторон', right: 'Справа' },
    quickFrames: 'Симметричные рамки',
    manualPrefix: 'Префикс',
    manualSuffix: 'Суффикс',
    caseTitle: 'Регистр и форма',
    cases: { normal: 'Обычный', upper: 'ВЕРХ', lower: 'нижн', title: 'Заголовок', alternating: 'Черед', reverse: 'Реверс' },
    separatorTitle: 'Разделители',
    separators: { none: 'Нет', space: 'Пробел', double: 'Двойной', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'Размер',
    letterSpacing: 'Интервал',
    padding: 'Отступы',
    savedSectionTitle: 'Сохранённые дизайны',
    savedEmpty: 'Сохранённых дизайнов пока нет.',
    loadBtn: 'Загрузить',
    deleteBtn: 'Удалить',
    clearPrefix: 'Очистить префикс',
    clearSuffix: 'Очистить суффикс',
    noStylesFound: 'Подходящие стили не найдены.',
  },
  hi: {
    title: 'स्टाइल स्टूडियो',
    subtitle: 'सिर्फ़ अपना नाम सजाएँ: फ़ॉन्ट, रंग, इमोजी, प्रभाव और स्थानीय सहेजाव।',
    nameLabel: 'आपका नाम',
    namePlaceholder: 'नाम लिखें…',
    randomBtn: 'रैंडम',
    clearBtn: 'साफ़ करें',
    presets: 'त्वरित प्रीसेट',
    copy: 'कॉपी करें',
    copied: 'कॉपी हुआ',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVG कॉपी हुआ',
    saveDesign: 'सहेजें',
    savedDesignToast: 'डिज़ाइन सहेजा गया',
    pinMyNames: 'मेरे नाम',
    pinnedToast: 'मेरे नाम में जोड़ा गया',
    reset: 'रीसेट',
    tabs: { style: 'शैली', colors: 'रंग', emojis: 'इमोजी', methods: 'विधियाँ' },
    searchStyle: 'शैली खोजें…',
    normalStyle: 'सामान्य',
    unicodeTitle: 'Unicode शैलियाँ',
    fontTitle: 'फ़ॉन्ट',
    allCategories: 'सभी',
    categories: { formal: 'औपचारिक', creative: 'रचनात्मक', gothic: 'गॉथिक', symbols: 'प्रतीक', fun: 'मज़ेदार' },
    colorMode: 'रंग भरण',
    solid: 'ठोस',
    gradient: 'ग्रेडिएंट',
    textColor: 'टेक्स्ट रंग',
    gradientEnd: 'दूसरा रंग',
    bgColor: 'पृष्ठभूमि',
    palettes: 'पैलेट',
    contrast: 'कंट्रास्ट',
    contrastLevels: { AAA: 'AAA उत्तम', AA: 'AA पठनीय', low: 'कम' },
    frameStyle: 'बॉर्डर',
    frames: { none: 'कोई नहीं', thin: 'पतला', double: 'दोहरा', editorial: 'संपादकीय', rounded: 'गोल' },
    effectStyle: 'प्रभाव',
    effects: { none: 'कोई नहीं', shadow: 'छाया', glow: 'चमक', outline: 'रेखा', underline: 'अंडरलाइन' },
    targetMode: 'स्थान',
    targets: { left: 'बायाँ', both: 'दोनों तरफ़', right: 'दायाँ' },
    quickFrames: 'सममित फ़्रेम',
    manualPrefix: 'उपसर्ग',
    manualSuffix: 'प्रत्यय',
    caseTitle: 'केस और रूपांतरण',
    cases: { normal: 'सामान्य', upper: 'बड़े', lower: 'छोटे', title: 'शीर्षक', alternating: 'वैकल्पिक', reverse: 'उल्टा' },
    separatorTitle: 'विभाजक',
    separators: { none: 'कोई नहीं', space: 'स्पेस', double: 'डबल', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'आकार',
    letterSpacing: 'अक्षर दूरी',
    padding: 'पैडिंग',
    savedSectionTitle: 'सहेजे गए डिज़ाइन',
    savedEmpty: 'अभी कोई डिज़ाइन सहेजा नहीं गया है।',
    loadBtn: 'लोड करें',
    deleteBtn: 'हटाएँ',
    clearPrefix: 'उपसर्ग साफ़ करें',
    clearSuffix: 'प्रत्यय साफ़ करें',
    noStylesFound: 'कोई शैली नहीं मिली।',
  },
  nl: {
    title: 'Stijlatelier',
    subtitle: 'Ontwerp alleen je naam: typografie, kleuren, emoji’s, effecten en lokaal opslaan.',
    nameLabel: 'Jouw naam',
    namePlaceholder: 'Typ een naam…',
    randomBtn: 'Willekeurig',
    clearBtn: 'Wissen',
    presets: 'Snelle presets',
    copy: 'Kopiëren',
    copied: 'Gekopieerd',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVG gekopieerd',
    saveDesign: 'Opslaan',
    savedDesignToast: 'Ontwerp opgeslagen',
    pinMyNames: 'Mijn namen',
    pinnedToast: 'Opgeslagen in Mijn namen',
    reset: 'Resetten',
    tabs: { style: 'Stijl', colors: 'Kleuren', emojis: 'Emoji’s', methods: 'Methoden' },
    searchStyle: 'Zoek stijl…',
    normalStyle: 'Klassiek',
    unicodeTitle: 'Unicode-stijlen',
    fontTitle: 'Voorbeeldlettertype',
    allCategories: 'Alle',
    categories: { formal: 'Formeel', creative: 'Creatief', gothic: 'Gotisch', symbols: 'Symbolen', fun: 'Speels' },
    colorMode: 'Vulling',
    solid: 'Effen',
    gradient: 'Verloop',
    textColor: 'Tekstkleur',
    gradientEnd: 'Eindkleur',
    bgColor: 'Achtergrond',
    palettes: 'Paletten',
    contrast: 'Contrast',
    contrastLevels: { AAA: 'AAA Uitstekend', AA: 'AA Leesbaar', low: 'Laag' },
    frameStyle: 'Rand',
    frames: { none: 'Geen', thin: 'Dun', double: 'Dubbel', editorial: 'Redactioneel', rounded: 'Afgerond' },
    effectStyle: 'Effect',
    effects: { none: 'Geen', shadow: 'Schaduw', glow: 'Gloed', outline: 'Omlijning', underline: 'Onderstreept' },
    targetMode: 'Positie',
    targets: { left: 'Links', both: 'Beide', right: 'Rechts' },
    quickFrames: 'Symmetrische kaders',
    manualPrefix: 'Voorvoegsel',
    manualSuffix: 'Achtervoegsel',
    caseTitle: 'Hoofdletters & vorm',
    cases: { normal: 'Normaal', upper: 'HOOFD', lower: 'klein', title: 'Titel', alternating: 'aLtErN', reverse: 'Omgekeerd' },
    separatorTitle: 'Scheidingstekens',
    separators: { none: 'Geen', space: 'Spatie', double: 'Dubbel', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'Grootte',
    letterSpacing: 'Letterafstand',
    padding: 'Opvulling',
    savedSectionTitle: 'Opgeslagen ontwerpen',
    savedEmpty: 'Nog geen opgeslagen ontwerpen.',
    loadBtn: 'Laden',
    deleteBtn: 'Verwijderen',
    clearPrefix: 'Wis voorvoegsel',
    clearSuffix: 'Wis achtervoegsel',
    noStylesFound: 'Geen stijlen gevonden.',
  },
  pl: {
    title: 'Atelier stylu',
    subtitle: 'Projektuj wyłącznie nazwę: typografia, kolory, emoji, efekty i zapis lokalny.',
    nameLabel: 'Twoja nazwa',
    namePlaceholder: 'Wpisz nazwę…',
    randomBtn: 'Losowa',
    clearBtn: 'Wyczyść',
    presets: 'Szybkie style',
    copy: 'Kopiuj',
    copied: 'Skopiowano',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVG skopiowany',
    saveDesign: 'Zapisz',
    savedDesignToast: 'Projekt zapisany',
    pinMyNames: 'Moje nazwy',
    pinnedToast: 'Zapisano w Moje nazwy',
    reset: 'Resetuj',
    tabs: { style: 'Styl', colors: 'Kolory', emojis: 'Emoji', methods: 'Metody' },
    searchStyle: 'Szukaj stylu…',
    normalStyle: 'Klasyczny',
    unicodeTitle: 'Style Unicode',
    fontTitle: 'Czcionka podglądu',
    allCategories: 'Wszystkie',
    categories: { formal: 'Formalny', creative: 'Kreatywny', gothic: 'Gotycki', symbols: 'Symbole', fun: 'Zabawny' },
    colorMode: 'Wypełnienie',
    solid: 'Jednolity',
    gradient: 'Gradient',
    textColor: 'Kolor tekstu',
    gradientEnd: 'Koniec gradientu',
    bgColor: 'Tło',
    palettes: 'Palety',
    contrast: 'Kontrast',
    contrastLevels: { AAA: 'AAA Doskonały', AA: 'AA Czytelny', low: 'Niski' },
    frameStyle: 'Ramka',
    frames: { none: 'Brak', thin: 'Cienka', double: 'Podwójna', editorial: 'Redakcyjna', rounded: 'Zaokrąglona' },
    effectStyle: 'Efekt',
    effects: { none: 'Brak', shadow: 'Cień', glow: 'Poświata', outline: 'Kontur', underline: 'Podkreślenie' },
    targetMode: 'Pozycja',
    targets: { left: 'Lewo', both: 'Obie', right: 'Prawo' },
    quickFrames: 'Ramki symetryczne',
    manualPrefix: 'Prefiks',
    manualSuffix: 'Sufiks',
    caseTitle: 'Wielkość liter',
    cases: { normal: 'Normalna', upper: 'WIELKIE', lower: 'małe', title: 'Tytuł', alternating: 'NaPrZeM', reverse: 'Odwrotna' },
    separatorTitle: 'Separatory',
    separators: { none: 'Brak', space: 'Spacja', double: 'Podwójna', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'Rozmiar',
    letterSpacing: 'Odstępy',
    padding: 'Margines',
    savedSectionTitle: 'Zapisane projekty',
    savedEmpty: 'Brak zapisanych projektów.',
    loadBtn: 'Wczytaj',
    deleteBtn: 'Usuń',
    clearPrefix: 'Wyczyść prefiks',
    clearSuffix: 'Wyczyść sufiks',
    noStylesFound: 'Nie znaleziono stylów.',
  },
  id: {
    title: 'Studio Gaya',
    subtitle: 'Desain nama Anda saja: tipografi, warna, emoji, efek, dan penyimpanan lokal.',
    nameLabel: 'Nama Anda',
    namePlaceholder: 'Ketik nama…',
    randomBtn: 'Acak',
    clearBtn: 'Hapus',
    presets: 'Preset cepat',
    copy: 'Salin',
    copied: 'Tersalin',
    exportPng: 'PNG',
    copySvg: 'SVG',
    svgCopied: 'SVG tersalin',
    saveDesign: 'Simpan',
    savedDesignToast: 'Desain tersimpan',
    pinMyNames: 'Nama Saya',
    pinnedToast: 'Disimpan ke Nama Saya',
    reset: 'Reset',
    tabs: { style: 'Gaya', colors: 'Warna', emojis: 'Emoji', methods: 'Metode' },
    searchStyle: 'Cari gaya…',
    normalStyle: 'Klasik',
    unicodeTitle: 'Gaya Unicode',
    fontTitle: 'Font pratinjau',
    allCategories: 'Semua',
    categories: { formal: 'Formal', creative: 'Kreatif', gothic: 'Gotik', symbols: 'Simbol', fun: 'Seru' },
    colorMode: 'Isian',
    solid: 'Solid',
    gradient: 'Gradien',
    textColor: 'Warna teks',
    gradientEnd: 'Akhir gradien',
    bgColor: 'Latar kartu',
    palettes: 'Palet',
    contrast: 'Kontras',
    contrastLevels: { AAA: 'AAA Sangat baik', AA: 'AA Terbaca', low: 'Rendah' },
    frameStyle: 'Bingkai',
    frames: { none: 'Tanpa', thin: 'Tipis', double: 'Ganda', editorial: 'Editorial', rounded: 'Bulat' },
    effectStyle: 'Efek',
    effects: { none: 'Tanpa', shadow: 'Bayangan', glow: 'Cahaya', outline: 'Garis luar', underline: 'Garis bawah' },
    targetMode: 'Posisi',
    targets: { left: 'Kiri', both: 'Keduanya', right: 'Kanan' },
    quickFrames: 'Bingkai simetris',
    manualPrefix: 'Awalan',
    manualSuffix: 'Akhiran',
    caseTitle: 'Kapitalisasi',
    cases: { normal: 'Normal', upper: 'BESAR', lower: 'kecil', title: 'Judul', alternating: 'BeRgAnT', reverse: 'Terbalik' },
    separatorTitle: 'Pemisah',
    separators: { none: 'Tanpa', space: 'Spasi', double: 'Ganda', dot: '·', bullet: '•', dash: '-', underscore: '_' },
    fontSize: 'Ukuran',
    letterSpacing: 'Jarak huruf',
    padding: 'Padding',
    savedSectionTitle: 'Desain tersimpan',
    savedEmpty: 'Belum ada desain yang disimpan.',
    loadBtn: 'Muat',
    deleteBtn: 'Hapus',
    clearPrefix: 'Hapus awalan',
    clearSuffix: 'Hapus akhiran',
    noStylesFound: 'Gaya tidak ditemukan.',
  },
};

function readSavedDesigns(): SavedNameDesign[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SavedNameDesign =>
        Boolean(item && typeof item.id === 'string' && typeof item.rawName === 'string' && typeof item.output === 'string')
    );
  } catch {
    return [];
  }
}

function writeSavedDesigns(designs: SavedNameDesign[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(designs.slice(0, MAX_STUDIO_DESIGNS)));
  } catch {
    // Ignore quota errors gracefully
  }
}

function applyCaseMode(text: string, mode: CaseMode): string {
  if (!text || mode === 'normal') return text;
  if (mode === 'upper') return text.toLocaleUpperCase();
  if (mode === 'lower') return text.toLocaleLowerCase();
  if (mode === 'title') {
    return text.replace(/(^|\s)(\p{L})/gu, (_m, sp, ch) => `${sp}${ch.toLocaleUpperCase()}`);
  }
  if (mode === 'alternating') {
    let idx = 0;
    return splitGraphemes(text)
      .map((g) => {
        if (!/\p{L}/u.test(g)) return g;
        const out = idx % 2 === 0 ? g.toLocaleLowerCase() : g.toLocaleUpperCase();
        idx += 1;
        return out;
      })
      .join('');
  }
  return splitGraphemes(text).reverse().join('');
}

function applySeparator(text: string, separator: SeparatorMode): string {
  if (!text || separator === 'none') return text;
  const sep = SEPARATOR_CHAR[separator];
  return text
    .split(/(\s+)/)
    .map((chunk) => {
      if (/^\s+$/.test(chunk)) return chunk;
      return splitGraphemes(chunk).join(sep);
    })
    .join('');
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function hexToRgba(hex: string, alpha: number): string {
  const norm = normalizeHexColor(hex, '#1f1a17').slice(1);
  const r = parseInt(norm.slice(0, 2), 16);
  const g = parseInt(norm.slice(2, 4), 16);
  const b = parseInt(norm.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export const CreativeStudioView: React.FC<Props> = ({ initialText, initialContext }) => {
  const [settings, setSettings] = useState(getAppSettings());
  useEffect(() => subscribeToSettings(setSettings), []);

  const canonicalLang = resolveCanonicalLocale(settings.language);
  const dataLang = canonicalLanguage(canonicalLang);
  const t = STUDIO_COPY[dataLang] || STUDIO_COPY.en;
  const assetLabels = getStudioAssetsLabels(normalizeCatalogLocale(canonicalLang));
  const dir = getTextDirection(settings.language);

  const [rawName, setRawName] = useState<string>(initialText?.trim() || 'Aurelion');
  const [activeTab, setActiveTab] = useState<InspectorTab>('style');
  const [unicodeStyleId, setUnicodeStyleId] = useState<string>('normal');
  const [styleSearch, setStyleSearch] = useState<string>('');
  const [styleCategory, setStyleCategory] = useState<UnicodeStyleFilterCategory>('all');
  const [fontId, setFontId] = useState<string>('display');
  const [colorMode, setColorMode] = useState<'solid' | 'gradient'>('solid');
  const [textColor, setTextColor] = useState<string>('#1f1a17');
  const [gradientEnd, setGradientEnd] = useState<string>('#9c6239');
  const [bgColor, setBgColor] = useState<string>('#faf6ef');
  const [borderStyle, setBorderStyle] = useState<BorderStyle>('thin');
  const [effectStyle, setEffectStyle] = useState<EffectStyle>('none');
  const [emojiTarget, setEmojiTarget] = useState<EmojiTarget>('both');
  const [emojiGroup, setEmojiGroup] = useState<string>('luxury');
  const [prefix, setPrefix] = useState<string>('');
  const [suffix, setSuffix] = useState<string>('');
  const [caseMode, setCaseMode] = useState<CaseMode>('normal');
  const [separator, setSeparator] = useState<SeparatorMode>('none');
  const [fontSize, setFontSize] = useState<number>(52);
  const [letterSpacing, setLetterSpacing] = useState<number>(1);
  const [padding, setPadding] = useState<number>(44);

  const [savedDesigns, setSavedDesigns] = useState<SavedNameDesign[]>(() => readSavedDesigns());
  const [feedback, setFeedback] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showExpanded, setShowExpanded] = useState<boolean>(false);
  const [expandedZoom, setExpandedZoom] = useState<number>(1.35);
  const feedbackTimerRef = useRef<number | null>(null);
  const expandCopy = EXPAND_COPY[dataLang] || EXPAND_COPY.en;

  useEffect(() => {
    if (!showExpanded) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowExpanded(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showExpanded]);

  useEffect(() => {
    if (initialText && initialText.trim()) {
      setRawName(initialText.trim());
    }
  }, [initialText]);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const showToast = (msg: string) => {
    setFeedback(msg);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => setFeedback(null), 1800);
  };

  const selectedFont = useMemo(
    () => FONT_OPTIONS.find((f) => f.id === fontId) || FONT_OPTIONS[0],
    [fontId]
  );

  const filteredStyles = useMemo(
    () => filterUnicodeStyles(ALL_STUDIO_UNICODE_STYLES, styleSearch, styleCategory),
    [styleSearch, styleCategory]
  );

  const activeUnicode = useMemo(
    () => ALL_STUDIO_UNICODE_STYLES.find((s) => s.id === unicodeStyleId),
    [unicodeStyleId]
  );

  const styledCore = useMemo(() => {
    const clean = rawName.trim();
    if (!clean) return '';
    const cased = applyCaseMode(clean, caseMode);
    const spaced = applySeparator(cased, separator);
    return activeUnicode ? activeUnicode.transform(spaced) : spaced;
  }, [rawName, caseMode, separator, activeUnicode]);

  const finalOutput = useMemo(() => {
    if (!styledCore) return '';
    const left = prefix ? `${prefix}${/\s$/.test(prefix) ? '' : ' '}` : '';
    const right = suffix ? `${/^\s/.test(suffix) ? '' : ' '}${suffix}` : '';
    return `${left}${styledCore}${right}`;
  }, [styledCore, prefix, suffix]);

  const safeTextHex = useMemo(() => normalizeHexColor(textColor, '#1f1a17'), [textColor]);
  const safeEndHex = useMemo(() => normalizeHexColor(gradientEnd, '#9c6239'), [gradientEnd]);
  const safeBgHex = useMemo(() => normalizeHexColor(bgColor, '#faf6ef'), [bgColor]);
  const contrast = useMemo(() => getContrastStatus(safeTextHex, safeBgHex), [safeTextHex, safeBgHex]);

  const hasNonLatin = useMemo(
    () => /[\u0600-\u06FF\u0750-\u077F\u3040-\u30FF\u4E00-\u9FFF\uAC00-\uD7AF\u0900-\u09FF]/.test(rawName),
    [rawName]
  );

  const stageBorderStyle = useMemo<React.CSSProperties>(() => {
    const borderInk = hexToRgba(safeTextHex, 0.28);
    if (borderStyle === 'none') return { border: '1px solid transparent', borderRadius: '14px' };
    if (borderStyle === 'thin') return { border: `1px solid ${borderInk}`, borderRadius: '14px' };
    if (borderStyle === 'double') return { border: `4px double ${hexToRgba(safeTextHex, 0.55)}`, borderRadius: '14px' };
    if (borderStyle === 'rounded') return { border: `2px solid ${hexToRgba(safeTextHex, 0.45)}`, borderRadius: '28px' };
    return {
      borderTop: `2px solid ${hexToRgba(safeTextHex, 0.65)}`,
      borderBottom: `2px solid ${hexToRgba(safeTextHex, 0.65)}`,
      borderLeft: `1px solid ${hexToRgba(safeTextHex, 0.16)}`,
      borderRight: `1px solid ${hexToRgba(safeTextHex, 0.16)}`,
      borderRadius: '4px',
    };
  }, [borderStyle, safeTextHex]);

  const stageTextStyle = useMemo<React.CSSProperties>(() => {
    const isWide = unicodeStyleId === 'wide-aesthetic';
    const effectiveFontSize = isWide ? Math.round(fontSize * 0.7) : fontSize;
    const base: React.CSSProperties = {
      fontFamily: hasNonLatin ? 'system-ui, -apple-system, sans-serif' : selectedFont.cssFamily,
      fontSize: `clamp(20px, ${Math.max(4.5, effectiveFontSize / 8.5)}vw, ${effectiveFontSize}px)`,
      letterSpacing: hasNonLatin || isWide ? '0px' : `${letterSpacing}px`,
      lineHeight: 1.25,
      wordBreak: 'break-word',
    };

    if (colorMode === 'gradient') {
      base.backgroundImage = `linear-gradient(125deg, ${safeTextHex}, ${safeEndHex})`;
      base.WebkitBackgroundClip = 'text';
      base.backgroundClip = 'text';
      base.color = 'transparent';
    } else {
      base.color = safeTextHex;
    }

    if (effectStyle === 'shadow') {
      base.filter = `drop-shadow(0 4px 10px ${hexToRgba(safeTextHex, 0.35)})`;
    } else if (effectStyle === 'glow') {
      base.filter = `drop-shadow(0 0 12px ${hexToRgba(safeTextHex, 0.65)}) drop-shadow(0 0 24px ${hexToRgba(
        colorMode === 'gradient' ? safeEndHex : safeTextHex,
        0.35
      )})`;
    } else if (effectStyle === 'outline') {
      base.WebkitTextStroke = `1px ${hexToRgba(safeTextHex, 0.85)}`;
      if (colorMode === 'solid') base.color = 'transparent';
    } else if (effectStyle === 'underline') {
      base.textDecoration = 'underline';
      base.textDecorationColor = colorMode === 'gradient' ? safeEndHex : safeTextHex;
      base.textDecorationThickness = '2px';
      base.textUnderlineOffset = '8px';
    }

    return base;
  }, [hasNonLatin, selectedFont.cssFamily, fontSize, letterSpacing, colorMode, safeTextHex, safeEndHex, effectStyle]);

  const applyPreset = (preset: StudioPreset) => {
    setUnicodeStyleId(preset.unicodeStyleId);
    setFontId(preset.fontId);
    setColorMode(preset.colorMode);
    setTextColor(preset.textColor);
    setGradientEnd(preset.gradientEnd);
    setBgColor(preset.bgColor);
    setBorderStyle(preset.borderStyle);
    setEffectStyle(preset.effectStyle);
    setPrefix(preset.prefix);
    setSuffix(preset.suffix);
    setCaseMode(preset.caseMode);
    setSeparator(preset.separator);
    setLetterSpacing(preset.letterSpacing);
  };

  const handleRandomSample = () => {
    const candidates = SAMPLE_NAMES.filter((n) => n.toLowerCase() !== rawName.trim().toLowerCase());
    const next = candidates[Math.floor(Math.random() * candidates.length)] || SAMPLE_NAMES[0];
    setRawName(next);
  };

  const handleEmojiClick = (symbol: string) => {
    if (emojiTarget === 'left') {
      setPrefix((p) => (p ? `${p}${symbol}` : symbol));
    } else if (emojiTarget === 'right') {
      setSuffix((s) => (s ? `${symbol}${s}` : symbol));
    } else {
      setPrefix((p) => (p ? `${p}${symbol}` : symbol));
      setSuffix((s) => (s ? `${symbol}${s}` : symbol));
    }
  };

  const handleCopyText = async () => {
    if (!finalOutput) return;
    if (await copyToClipboard(finalOutput)) {
      setCopiedId('main');
      showToast(t.copied);
      window.setTimeout(() => setCopiedId((prev) => (prev === 'main' ? null : prev)), 1400);
    }
  };

  const handleSaveDesign = () => {
    if (!finalOutput) return;
    const entry: SavedNameDesign = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      rawName: rawName.trim(),
      output: finalOutput,
      unicodeStyleId,
      fontId,
      colorMode,
      textColor: safeTextHex,
      gradientEnd: safeEndHex,
      bgColor: safeBgHex,
      borderStyle,
      effectStyle,
      prefix,
      suffix,
      caseMode,
      separator,
      fontSize,
      letterSpacing,
      padding,
      savedAt: Date.now(),
    };
    const next = [entry, ...savedDesigns].slice(0, MAX_STUDIO_DESIGNS);
    setSavedDesigns(next);
    writeSavedDesigns(next);
    showToast(t.savedDesignToast);
  };

  const handleSaveToMyNames = () => {
    if (!finalOutput) return;
    upsertSavedName({
      name: finalOutput,
      generator: 'brand',
      style: initialContext?.sourceCategoryLabel || activeUnicode?.name || 'Style Studio',
      saved: true,
      note: rawName.trim() !== finalOutput ? `Original: ${rawName.trim()}` : undefined,
    });
    showToast(t.pinnedToast);
  };

  const handleLoadDesign = (design: SavedNameDesign) => {
    setRawName(design.rawName);
    setUnicodeStyleId(design.unicodeStyleId);
    setFontId(design.fontId);
    setColorMode(design.colorMode);
    setTextColor(design.textColor);
    setGradientEnd(design.gradientEnd);
    setBgColor(design.bgColor);
    setBorderStyle(design.borderStyle);
    setEffectStyle(design.effectStyle);
    setPrefix(design.prefix);
    setSuffix(design.suffix);
    setCaseMode(design.caseMode);
    setSeparator(design.separator);
    setFontSize(design.fontSize);
    setLetterSpacing(design.letterSpacing);
    setPadding(design.padding);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteDesign = (id: string) => {
    const next = savedDesigns.filter((item) => item.id !== id);
    setSavedDesigns(next);
    writeSavedDesigns(next);
  };

  const handleReset = () => {
    setUnicodeStyleId('normal');
    setStyleSearch('');
    setStyleCategory('all');
    setFontId('display');
    setColorMode('solid');
    setTextColor('#1f1a17');
    setGradientEnd('#9c6239');
    setBgColor('#faf6ef');
    setBorderStyle('thin');
    setEffectStyle('none');
    setPrefix('');
    setSuffix('');
    setCaseMode('normal');
    setSeparator('none');
    setFontSize(52);
    setLetterSpacing(1);
    setPadding(44);
  };

  const handleDownloadPng = () => {
    if (!finalOutput) return;
    const width = 1200;
    const height = Math.max(420, Math.round(padding * 4 + fontSize * 3.4));
    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(scale, scale);

    ctx.fillStyle = safeBgHex;
    ctx.fillRect(0, 0, width, height);

    if (borderStyle === 'thin') {
      ctx.strokeStyle = hexToRgba(safeTextHex, 0.35);
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 24, width - 48, height - 48);
    } else if (borderStyle === 'double') {
      ctx.strokeStyle = hexToRgba(safeTextHex, 0.55);
      ctx.lineWidth = 2;
      ctx.strokeRect(24, 24, width - 48, height - 48);
      ctx.strokeRect(34, 34, width - 68, height - 68);
    } else if (borderStyle === 'editorial') {
      ctx.strokeStyle = hexToRgba(safeTextHex, 0.65);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(40, 32);
      ctx.lineTo(width - 40, 32);
      ctx.moveTo(40, height - 32);
      ctx.lineTo(width - 40, height - 32);
      ctx.stroke();
    } else if (borderStyle === 'rounded') {
      ctx.strokeStyle = hexToRgba(safeTextHex, 0.5);
      ctx.lineWidth = 3;
      const r = 36;
      const x = 28;
      const y = 28;
      const w = width - 56;
      const h = height - 56;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.stroke();
    }

    const canvasFontFamily = selectedFont.cssFamily.replace(/var\(--nf-font-display\),?\s*/g, '');
    const drawSize = Math.min(118, Math.max(40, Math.round(fontSize * 1.45)));
    ctx.font = `700 ${drawSize}px ${canvasFontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (effectStyle === 'shadow') {
      ctx.shadowColor = hexToRgba(safeTextHex, 0.35);
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
    } else if (effectStyle === 'glow') {
      ctx.shadowColor = hexToRgba(safeTextHex, 0.72);
      ctx.shadowBlur = 28;
    }

    const cx = width / 2;
    const cy = height / 2;

    if (colorMode === 'gradient') {
      const grad = ctx.createLinearGradient(width * 0.2, 0, width * 0.8, height);
      grad.addColorStop(0, safeTextHex);
      grad.addColorStop(1, safeEndHex);
      ctx.fillStyle = grad;
      ctx.strokeStyle = grad;
    } else {
      ctx.fillStyle = safeTextHex;
      ctx.strokeStyle = safeTextHex;
    }

    if (effectStyle === 'outline') {
      ctx.lineWidth = 2.5;
      ctx.strokeText(finalOutput, cx, cy, width - 120);
    } else {
      ctx.fillText(finalOutput, cx, cy, width - 120);
    }

    if (effectStyle === 'underline') {
      const metrics = ctx.measureText(finalOutput);
      const lineW = Math.min(width - 140, metrics.width);
      ctx.shadowBlur = 0;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx - lineW / 2, cy + drawSize * 0.56);
      ctx.lineTo(cx + lineW / 2, cy + drawSize * 0.56);
      ctx.stroke();
    }

    const link = document.createElement('a');
    const slug = (rawName.trim() || 'nameforge-design')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'nameforge-design';
    link.download = `${slug}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const handleCopySvg = async () => {
    if (!finalOutput) return;
    const svgFontFamily = escapeXml(selectedFont.cssFamily.replace(/var\(--nf-font-display\),?\s*/g, '').replace(/"/g, ''));
    const gradDef =
      colorMode === 'gradient'
        ? `<defs><linearGradient id="nfGrad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="${safeTextHex}"/><stop offset="100%" stop-color="${safeEndHex}"/></linearGradient></defs>`
        : '';
    const fillAttr = colorMode === 'gradient' ? 'url(#nfGrad)' : safeTextHex;
    const borderRect =
      borderStyle === 'thin'
        ? `<rect x="20" y="20" width="860" height="240" rx="14" fill="none" stroke="${safeTextHex}" stroke-opacity="0.32" stroke-width="1.5"/>`
        : borderStyle === 'double'
          ? `<rect x="20" y="20" width="860" height="240" rx="14" fill="none" stroke="${safeTextHex}" stroke-opacity="0.55" stroke-width="2"/><rect x="28" y="28" width="844" height="224" rx="10" fill="none" stroke="${safeTextHex}" stroke-opacity="0.55" stroke-width="2"/>`
          : borderStyle === 'rounded'
            ? `<rect x="20" y="20" width="860" height="240" rx="34" fill="none" stroke="${safeTextHex}" stroke-opacity="0.45" stroke-width="2"/>`
            : borderStyle === 'editorial'
              ? `<line x1="36" y1="28" x2="864" y2="28" stroke="${safeTextHex}" stroke-opacity="0.65" stroke-width="2"/><line x1="36" y1="252" x2="864" y2="252" stroke="${safeTextHex}" stroke-opacity="0.65" stroke-width="2"/>`
              : '';
    const strokeAttr = effectStyle === 'outline' ? `fill="none" stroke="${fillAttr}" stroke-width="2"` : `fill="${fillAttr}"`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 280" width="900" height="280">${gradDef}<rect width="900" height="280" rx="16" fill="${safeBgHex}"/>${borderRect}<text x="50%" y="52%" dominant-baseline="middle" text-anchor="middle" font-family="${svgFontFamily}" font-size="${Math.min(82, fontSize + 8)}" font-weight="700" letter-spacing="${letterSpacing}" ${strokeAttr}>${escapeXml(finalOutput)}</text></svg>`;
    if (await copyToClipboard(svg)) {
      showToast(t.svgCopied);
    }
  };

  const activeEmojiItems = EMOJI_GROUPS.find((g) => g.id === emojiGroup)?.items || EMOJI_GROUPS[0].items;

  return (
    <div dir={dir} lang={settings.language} className="pb-16 sm:pb-24 pt-6 sm:pt-8 animate-fade-in">
      <div className="nf-container space-y-8">
        {/* Focused Name Header */}
        <header className="nf-surface p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h1
                className="text-2xl sm:text-3xl font-bold text-[var(--nf-ink)] tracking-tight"
                style={{ fontFamily: 'var(--nf-font-display)' }}
              >
                {t.title}
              </h1>
              <p className="text-xs sm:text-sm text-[var(--nf-muted)] max-w-2xl">
                {t.subtitle}
              </p>
            </div>
            {feedback && (
              <div
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--nf-radius-sm)] border border-[var(--nf-success-border)] bg-[var(--nf-success-bg)] text-[var(--nf-success)] text-xs font-semibold"
              >
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{feedback}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1 min-w-0">
              <label htmlFor="nf-studio-name-input" className="sr-only">
                {t.nameLabel}
              </label>
              <input
                id="nf-studio-name-input"
                data-testid="studio-name-input"
                type="text"
                dir="auto"
                value={rawName}
                onChange={(e) => setRawName(e.target.value)}
                placeholder={t.namePlaceholder}
                className="nf-input w-full h-12 px-4 pe-10 text-base sm:text-lg font-semibold"
              />
              {rawName && (
                <button
                  type="button"
                  onClick={() => setRawName('')}
                  aria-label={t.clearBtn}
                  className="absolute inset-y-0 end-2 my-auto h-8 w-8 rounded-[var(--nf-radius-sm)] inline-flex items-center justify-center text-[var(--nf-subtle)] hover:text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] transition cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={handleRandomSample}
              className="nf-btn-secondary h-12 px-4 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 shrink-0 cursor-pointer whitespace-nowrap"
            >
              <Dices className="w-4 h-4 text-[var(--nf-accent-ink)]" aria-hidden="true" />
              <span>{t.randomBtn}</span>
            </button>
          </div>

          {/* 6 One-Click Signature Presets */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--nf-subtle)] me-1">
              {t.presets}
            </span>
            {STUDIO_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset)}
                className="px-3 py-1.5 rounded-[var(--nf-radius-sm)] border border-[var(--nf-border)] bg-[var(--nf-surface-muted)] hover:border-[var(--nf-border-strong)] text-xs font-medium text-[var(--nf-ink)] transition cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span
                  aria-hidden="true"
                  className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                  style={{
                    background:
                      preset.colorMode === 'gradient'
                        ? `linear-gradient(135deg, ${preset.textColor}, ${preset.gradientEnd})`
                        : preset.textColor,
                  }}
                />
                <span>{assetLabels.presets[preset.id] || preset.label.en}</span>
              </button>
            ))}
          </div>
        </header>

        {/* Main 2-Column Editorial Studio */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Sticky Live Preview Stage */}
          <section className="lg:col-span-6 lg:sticky lg:top-24 space-y-4">
            <div className="nf-surface p-4 sm:p-5 space-y-4">
              <div
                data-testid="studio-live-preview"
                className="w-full min-h-[240px] flex items-center justify-center text-center overflow-hidden transition-all duration-150"
                style={{
                  backgroundColor: safeBgHex,
                  padding: `${padding}px 24px`,
                  ...stageBorderStyle,
                }}
              >
                <div dir="auto" className="max-w-full font-bold select-all" style={stageTextStyle}>
                  {finalOutput || t.namePlaceholder}
                </div>
              </div>

              {/* Clean Action Row */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    data-testid="studio-copy-button"
                    onClick={() => void handleCopyText()}
                    disabled={!finalOutput}
                    className="nf-btn-primary px-4 py-2 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 whitespace-nowrap"
                  >
                    {copiedId === 'main' ? (
                      <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
                    ) : (
                      <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{copiedId === 'main' ? t.copied : t.copy}</span>
                  </button>

                  <button
                    type="button"
                    data-testid="studio-save-design-button"
                    onClick={handleSaveDesign}
                    disabled={!finalOutput}
                    className="nf-btn-secondary px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5 text-[var(--nf-accent-ink)]" aria-hidden="true" />
                    <span>{t.saveDesign}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveToMyNames}
                    disabled={!finalOutput}
                    className="nf-btn-secondary px-3 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-45 whitespace-nowrap"
                  >
                    <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.pinMyNames}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    data-testid="studio-expand-button"
                    onClick={() => {
                      setExpandedZoom(1.35);
                      setShowExpanded(true);
                    }}
                    disabled={!finalOutput}
                    className="nf-btn-secondary px-2.5 py-2 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 whitespace-nowrap"
                    title={expandCopy.expand}
                    aria-label={expandCopy.expand}
                  >
                    <Maximize2 className="w-3.5 h-3.5 text-[var(--nf-accent-ink)]" aria-hidden="true" />
                    <span>{expandCopy.expand}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    disabled={!finalOutput}
                    className="nf-btn-secondary px-2.5 py-2 text-xs font-medium inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 whitespace-nowrap"
                    title="PNG"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.exportPng}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCopySvg()}
                    disabled={!finalOutput}
                    className="nf-btn-secondary px-2.5 py-2 text-xs font-medium inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 whitespace-nowrap"
                    title="SVG"
                  >
                    <Code className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.copySvg}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="p-2 rounded-[var(--nf-radius-sm)] border border-[var(--nf-border)] text-[var(--nf-muted)] hover:text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] transition cursor-pointer"
                    title={t.reset}
                    aria-label={t.reset}
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Compact Contrast Readout */}
              <div className="pt-2 border-t border-[var(--nf-border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--nf-subtle)]">
                <div className="inline-flex items-center gap-2">
                  <span>{t.contrast}</span>
                  <span className="font-mono text-[var(--nf-ink)] tabular-nums">{contrast.ratio}:1</span>
                  <span
                    className={`font-semibold ${
                      contrast.level === 'low' ? 'text-[var(--nf-danger)]' : 'text-[var(--nf-success)]'
                    }`}
                  >
                    {t.contrastLevels[contrast.level]}
                  </span>
                </div>
                <span className="font-mono text-[11px] tabular-nums">
                  {splitGraphemes(finalOutput).length} chars
                </span>
              </div>
            </div>
          </section>

          {/* Right Focused 4-Tab Inspector */}
          <section className="lg:col-span-6 nf-surface overflow-hidden">
            <div role="tablist" className="grid grid-cols-4 border-b border-[var(--nf-border)] bg-[var(--nf-surface-muted)]/60">
              {(
                [
                  { id: 'style', icon: Type },
                  { id: 'colors', icon: Palette },
                  { id: 'emojis', icon: Sparkles },
                  { id: 'methods', icon: SlidersHorizontal },
                ] as const
              ).map(({ id, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    data-testid={`studio-tab-${id}`}
                    onClick={() => setActiveTab(id)}
                    className={`py-3 px-2 text-xs font-semibold inline-flex items-center justify-center gap-1.5 border-b-2 transition cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'border-[var(--nf-primary)] text-[var(--nf-ink)] bg-[var(--nf-surface)]'
                        : 'border-transparent text-[var(--nf-muted)] hover:text-[var(--nf-ink)]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{t.tabs[id]}</span>
                  </button>
                );
              })}
            </div>

            <div className="p-5 space-y-6">
              {/* TAB 1: STYLE (Unicode + Visual Fonts) */}
              {activeTab === 'style' && (
                <>
                  <div className="space-y-3">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--nf-subtle)]">
                      {t.fontTitle}
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {FONT_OPTIONS.map((font) => {
                        const active = fontId === font.id;
                        return (
                          <button
                            key={font.id}
                            type="button"
                            onClick={() => setFontId(font.id)}
                            className={`p-2.5 rounded-[var(--nf-radius-sm)] border text-center transition cursor-pointer ${
                              active
                                ? 'border-[var(--nf-primary)] bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)]'
                                : 'border-[var(--nf-border)] bg-[var(--nf-surface)] text-[var(--nf-ink)] hover:border-[var(--nf-border-strong)]'
                            }`}
                          >
                            <div className="text-lg font-bold leading-none mb-1" style={{ fontFamily: font.cssFamily }}>
                              {font.sample}
                            </div>
                            <div className="text-[11px] text-[var(--nf-muted)] truncate">{font.label}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[var(--nf-border)]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--nf-subtle)]">
                        {t.unicodeTitle}
                      </h2>
                      <div className="relative w-full sm:w-48">
                        <Search
                          className="w-3.5 h-3.5 text-[var(--nf-subtle)] absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={styleSearch}
                          onChange={(e) => setStyleSearch(e.target.value)}
                          placeholder={t.searchStyle}
                          className="nf-input w-full h-8 min-h-0 ps-8 pe-2 text-xs"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {(['all', 'formal', 'creative', 'gothic', 'symbols', 'fun'] as const).map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setStyleCategory(cat)}
                          className={`px-2.5 py-1 rounded-[var(--nf-radius-sm)] border text-xs font-medium transition cursor-pointer ${
                            styleCategory === cat
                              ? 'border-[var(--nf-primary)] bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)]'
                              : 'border-[var(--nf-border)] text-[var(--nf-muted)] hover:text-[var(--nf-ink)]'
                          }`}
                        >
                          {cat === 'all' ? t.allCategories : t.categories[cat]}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[340px] overflow-y-auto pe-1">
                      <button
                        type="button"
                        onClick={() => setUnicodeStyleId('normal')}
                        className={`p-3 rounded-[var(--nf-radius-sm)] border text-start transition cursor-pointer ${
                          unicodeStyleId === 'normal'
                            ? 'border-[var(--nf-primary)] bg-[var(--nf-primary-soft)]'
                            : 'border-[var(--nf-border)] bg-[var(--nf-surface)] hover:border-[var(--nf-border-strong)]'
                        }`}
                      >
                        <div className="text-[11px] text-[var(--nf-subtle)] mb-0.5">{t.normalStyle}</div>
                        <div dir="auto" className="text-base font-semibold text-[var(--nf-ink)] truncate">
                          {rawName.trim() || 'Aurelion'}
                        </div>
                      </button>

                      {filteredStyles.map((styleOpt) => {
                        const active = unicodeStyleId === styleOpt.id;
                        const preview = styleOpt.transform(rawName.trim() || 'Aurelion');
                        return (
                          <button
                            key={styleOpt.id}
                            type="button"
                            onClick={() => setUnicodeStyleId(styleOpt.id)}
                            className={`p-3 rounded-[var(--nf-radius-sm)] border text-start transition cursor-pointer ${
                              active
                                ? 'border-[var(--nf-primary)] bg-[var(--nf-primary-soft)]'
                                : 'border-[var(--nf-border)] bg-[var(--nf-surface)] hover:border-[var(--nf-border-strong)]'
                            }`}
                          >
                            <div className="text-[11px] text-[var(--nf-subtle)] mb-0.5 truncate">{styleOpt.name}</div>
                            <div dir="auto" className="text-base text-[var(--nf-ink)] truncate">
                              {preview}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {filteredStyles.length === 0 && (
                      <p className="text-xs text-[var(--nf-subtle)] text-center py-4">{t.noStylesFound}</p>
                    )}
                  </div>
                </>
              )}

              {/* TAB 2: COLORS (Solid/Gradient + Bg + Swatches + Border + Effect) */}
              {activeTab === 'colors' && (
                <>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--nf-subtle)]">
                        {t.colorMode}
                      </h2>
                      <div className="inline-flex border border-[var(--nf-border)] rounded-[var(--nf-radius-sm)] overflow-hidden">
                        {(['solid', 'gradient'] as const).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setColorMode(mode)}
                            className={`px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                              colorMode === mode
                                ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)]'
                                : 'bg-[var(--nf-surface)] text-[var(--nf-muted)] hover:text-[var(--nf-ink)]'
                            }`}
                          >
                            {mode === 'solid' ? t.solid : t.gradient}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="space-y-1.5 text-xs">
                        <span className="font-medium text-[var(--nf-muted)]">{t.textColor}</span>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={safeTextHex}
                            onChange={(e) => setTextColor(e.target.value)}
                            className="w-9 h-9 rounded-[var(--nf-radius-sm)] border border-[var(--nf-border)] bg-transparent cursor-pointer shrink-0"
                          />
                          <input
                            type="text"
                            value={textColor}
                            onChange={(e) => setTextColor(e.target.value)}
                            onBlur={() => {
                              if (!isValidHexColor(textColor)) setTextColor(safeTextHex);
                            }}
                            className="nf-input w-full h-9 min-h-0 px-2 font-mono text-xs"
                          />
                        </div>
                      </label>

                      {colorMode === 'gradient' && (
                        <label className="space-y-1.5 text-xs">
                          <span className="font-medium text-[var(--nf-muted)]">{t.gradientEnd}</span>
                          <div className="flex items-center gap-2">
                            <input
                              type="color"
                              value={safeEndHex}
                              onChange={(e) => setGradientEnd(e.target.value)}
                              className="w-9 h-9 rounded-[var(--nf-radius-sm)] border border-[var(--nf-border)] bg-transparent cursor-pointer shrink-0"
                            />
                            <input
                              type="text"
                              value={gradientEnd}
                              onChange={(e) => setGradientEnd(e.target.value)}
                              onBlur={() => {
                                if (!isValidHexColor(gradientEnd)) setGradientEnd(safeEndHex);
                              }}
                              className="nf-input w-full h-9 min-h-0 px-2 font-mono text-xs"
                            />
                          </div>
                        </label>
                      )}

                      <label className="space-y-1.5 text-xs">
                        <span className="font-medium text-[var(--nf-muted)]">{t.bgColor}</span>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={safeBgHex}
                            onChange={(e) => setBgColor(e.target.value)}
                            className="w-9 h-9 rounded-[var(--nf-radius-sm)] border border-[var(--nf-border)] bg-transparent cursor-pointer shrink-0"
                          />
                          <input
                            type="text"
                            value={bgColor}
                            onChange={(e) => setBgColor(e.target.value)}
                            onBlur={() => {
                              if (!isValidHexColor(bgColor)) setBgColor(safeBgHex);
                            }}
                            className="nf-input w-full h-9 min-h-0 px-2 font-mono text-xs"
                          />
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[var(--nf-border)]">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--nf-subtle)]">
                      {t.palettes}
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {COLOR_SWATCHES.map((sw) => (
                        <button
                          key={sw.id}
                          type="button"
                          onClick={() => {
                            setColorMode(sw.colorMode);
                            setTextColor(sw.textColor);
                            setGradientEnd(sw.gradientEnd);
                            setBgColor(sw.bgColor);
                          }}
                          className="p-2 rounded-[var(--nf-radius-sm)] border border-[var(--nf-border)] hover:border-[var(--nf-border-strong)] transition cursor-pointer text-start space-y-1.5"
                          style={{ backgroundColor: sw.bgColor }}
                        >
                          <div
                            className="h-3 rounded-[2px]"
                            style={{
                              background:
                                sw.colorMode === 'gradient'
                                  ? `linear-gradient(90deg, ${sw.textColor}, ${sw.gradientEnd})`
                                  : sw.textColor,
                            }}
                          />
                          <div className="text-[11px] font-semibold truncate" style={{ color: sw.textColor }}>
                            {assetLabels.palettes[sw.id] || sw.label}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[var(--nf-border)]">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--nf-subtle)]">
                      {t.frameStyle}
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      {(['none', 'thin', 'double', 'editorial', 'rounded'] as const).map((frame) => (
                        <button
                          key={frame}
                          type="button"
                          onClick={() => setBorderStyle(frame)}
                          className={`px-3 py-1.5 rounded-[var(--nf-radius-sm)] border text-xs font-medium transition cursor-pointer ${
                            borderStyle === frame
                              ? 'border-[var(--nf-primary)] bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)]'
                              : 'border-[var(--nf-border)] text-[var(--nf-muted)] hover:text-[var(--nf-ink)]'
                          }`}
                        >
                          {t.frames[frame]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[var(--nf-border)]">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--nf-subtle)]">
                      {t.effectStyle}
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      {(['none', 'shadow', 'glow', 'outline', 'underline'] as const).map((eff) => (
                        <button
                          key={eff}
                          type="button"
                          onClick={() => setEffectStyle(eff)}
                          className={`px-3 py-1.5 rounded-[var(--nf-radius-sm)] border text-xs font-medium transition cursor-pointer ${
                            effectStyle === eff
                              ? 'border-[var(--nf-primary)] bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)]'
                              : 'border-[var(--nf-border)] text-[var(--nf-muted)] hover:text-[var(--nf-ink)]'
                          }`}
                        >
                          {t.effects[eff]}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* TAB 3: EMOJIS & FRAMES */}
              {activeTab === 'emojis' && (
                <>
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--nf-subtle)]">
                        {t.targetMode}
                      </h2>
                      <div className="inline-flex border border-[var(--nf-border)] rounded-[var(--nf-radius-sm)] overflow-hidden">
                        {(['left', 'both', 'right'] as const).map((pos) => (
                          <button
                            key={pos}
                            type="button"
                            onClick={() => setEmojiTarget(pos)}
                            className={`px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                              emojiTarget === pos
                                ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)]'
                                : 'bg-[var(--nf-surface)] text-[var(--nf-muted)] hover:text-[var(--nf-ink)]'
                            }`}
                          >
                            {t.targets[pos]}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {EMOJI_GROUPS.map((group) => (
                        <button
                          key={group.id}
                          type="button"
                          onClick={() => setEmojiGroup(group.id)}
                          className={`px-2.5 py-1 rounded-[var(--nf-radius-sm)] border text-xs font-medium transition cursor-pointer ${
                            emojiGroup === group.id
                              ? 'border-[var(--nf-primary)] bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)]'
                              : 'border-[var(--nf-border)] text-[var(--nf-muted)] hover:text-[var(--nf-ink)]'
                          }`}
                        >
                          {assetLabels.emojiGroups[group.id] || group.label.en}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-6 gap-2">
                      {activeEmojiItems.map((sym, idx) => (
                        <button
                          key={`${emojiGroup}-${idx}`}
                          type="button"
                          onClick={() => handleEmojiClick(sym)}
                          className="h-11 rounded-[var(--nf-radius-sm)] border border-[var(--nf-border)] bg-[var(--nf-surface)] hover:border-[var(--nf-primary)] hover:bg-[var(--nf-surface-muted)] text-lg inline-flex items-center justify-center transition cursor-pointer"
                        >
                          {sym}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[var(--nf-border)]">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--nf-subtle)]">
                      {t.quickFrames}
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {SYMMETRIC_FRAMES.map((frame) => {
                        const active = prefix === frame.prefix && suffix === frame.suffix;
                        return (
                          <button
                            key={frame.id}
                            type="button"
                            onClick={() => {
                              setPrefix(frame.prefix);
                              setSuffix(frame.suffix);
                            }}
                            className={`px-2.5 py-2 rounded-[var(--nf-radius-sm)] border text-xs font-medium transition cursor-pointer truncate ${
                              active
                                ? 'border-[var(--nf-primary)] bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)]'
                                : 'border-[var(--nf-border)] bg-[var(--nf-surface)] text-[var(--nf-ink)] hover:border-[var(--nf-border-strong)]'
                            }`}
                          >
                            {frame.id === 'none' ? t.frames.none : `${frame.prefix} Abc ${frame.suffix}`}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 border-t border-[var(--nf-border)]">
                    <div className="space-y-1.5">
                      <label htmlFor="nf-prefix-input" className="text-xs font-medium text-[var(--nf-muted)]">
                        {t.manualPrefix}
                      </label>
                      <div className="relative">
                        <input
                          id="nf-prefix-input"
                          type="text"
                          value={prefix}
                          onChange={(e) => setPrefix(e.target.value)}
                          className="nf-input w-full h-9 min-h-0 px-3 pe-8 text-xs"
                        />
                        {prefix && (
                          <button
                            type="button"
                            onClick={() => setPrefix('')}
                            aria-label={t.clearPrefix}
                            className="absolute inset-y-0 end-1.5 my-auto h-6 w-6 inline-flex items-center justify-center text-[var(--nf-subtle)] hover:text-[var(--nf-ink)] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label htmlFor="nf-suffix-input" className="text-xs font-medium text-[var(--nf-muted)]">
                        {t.manualSuffix}
                      </label>
                      <div className="relative">
                        <input
                          id="nf-suffix-input"
                          type="text"
                          value={suffix}
                          onChange={(e) => setSuffix(e.target.value)}
                          className="nf-input w-full h-9 min-h-0 px-3 pe-8 text-xs"
                        />
                        {suffix && (
                          <button
                            type="button"
                            onClick={() => setSuffix('')}
                            aria-label={t.clearSuffix}
                            className="absolute inset-y-0 end-1.5 my-auto h-6 w-6 inline-flex items-center justify-center text-[var(--nf-subtle)] hover:text-[var(--nf-ink)] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* TAB 4: METHODS (Casing, Separators, Sliders) */}
              {activeTab === 'methods' && (
                <>
                  <div className="space-y-3">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--nf-subtle)]">
                      {t.caseTitle}
                    </h2>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                      {(['normal', 'upper', 'lower', 'title', 'alternating', 'reverse'] as const).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => setCaseMode(mode)}
                          className={`px-2 py-2 rounded-[var(--nf-radius-sm)] border text-xs font-semibold transition cursor-pointer ${
                            caseMode === mode
                              ? 'border-[var(--nf-primary)] bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)]'
                              : 'border-[var(--nf-border)] text-[var(--nf-muted)] hover:text-[var(--nf-ink)]'
                          }`}
                        >
                          {t.cases[mode]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 pt-4 border-t border-[var(--nf-border)]">
                    <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--nf-subtle)]">
                      {t.separatorTitle}
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      {(['none', 'space', 'double', 'dot', 'bullet', 'dash', 'underscore'] as const).map((sep) => (
                        <button
                          key={sep}
                          type="button"
                          onClick={() => setSeparator(sep)}
                          className={`px-3 py-1.5 rounded-[var(--nf-radius-sm)] border text-xs font-semibold transition cursor-pointer min-w-[44px] ${
                            separator === sep
                              ? 'border-[var(--nf-primary)] bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)]'
                              : 'border-[var(--nf-border)] text-[var(--nf-muted)] hover:text-[var(--nf-ink)]'
                          }`}
                        >
                          {t.separators[sep]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-5 pt-4 border-t border-[var(--nf-border)]">
                    <label className="block space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[var(--nf-muted)]">{t.fontSize}</span>
                        <span className="font-mono text-[var(--nf-ink)] tabular-nums">{fontSize}px</span>
                      </div>
                      <input
                        type="range"
                        min={24}
                        max={88}
                        value={fontSize}
                        onChange={(e) => setFontSize(Number(e.target.value))}
                        className="w-full accent-[var(--nf-primary)] cursor-pointer"
                      />
                    </label>

                    <label className="block space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[var(--nf-muted)]">{t.letterSpacing}</span>
                        <span className="font-mono text-[var(--nf-ink)] tabular-nums">{letterSpacing}px</span>
                      </div>
                      <input
                        type="range"
                        min={-2}
                        max={16}
                        value={letterSpacing}
                        onChange={(e) => setLetterSpacing(Number(e.target.value))}
                        className="w-full accent-[var(--nf-primary)] cursor-pointer"
                      />
                    </label>

                    <label className="block space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[var(--nf-muted)]">{t.padding}</span>
                        <span className="font-mono text-[var(--nf-ink)] tabular-nums">{padding}px</span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={72}
                        value={padding}
                        onChange={(e) => setPadding(Number(e.target.value))}
                        className="w-full accent-[var(--nf-primary)] cursor-pointer"
                      />
                    </label>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        {/* Saved Name Designs Shelf */}
        <section data-testid="studio-saved-shelf" className="pt-8 border-t border-[var(--nf-border)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2
              className="text-lg sm:text-xl font-bold text-[var(--nf-ink)]"
              style={{ fontFamily: 'var(--nf-font-display)' }}
            >
              {t.savedSectionTitle}{' '}
              <span className="font-mono text-sm font-normal text-[var(--nf-subtle)] tabular-nums">
                ({savedDesigns.length})
              </span>
            </h2>
          </div>

          {savedDesigns.length === 0 ? (
            <div className="nf-surface p-6 text-center text-xs sm:text-sm text-[var(--nf-muted)]">
              {t.savedEmpty}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {savedDesigns.map((design) => {
                const miniFont = FONT_OPTIONS.find((f) => f.id === design.fontId)?.cssFamily || FONT_OPTIONS[0].cssFamily;
                const miniBorder =
                  design.borderStyle === 'none'
                    ? '1px solid transparent'
                    : design.borderStyle === 'double'
                      ? `3px double ${hexToRgba(design.textColor, 0.55)}`
                      : `1px solid ${hexToRgba(design.textColor, 0.35)}`;
                const miniTextStyle: React.CSSProperties =
                  design.colorMode === 'gradient'
                    ? {
                        fontFamily: miniFont,
                        backgroundImage: `linear-gradient(125deg, ${design.textColor}, ${design.gradientEnd})`,
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        color: 'transparent',
                      }
                    : { fontFamily: miniFont, color: design.textColor };

                return (
                  <article key={design.id} data-testid="studio-saved-card" className="nf-surface p-3.5 space-y-3 flex flex-col">
                    <div
                      className="min-h-[84px] px-4 py-5 flex items-center justify-center text-center overflow-hidden"
                      style={{
                        backgroundColor: design.bgColor,
                        border: miniBorder,
                        borderRadius: design.borderStyle === 'rounded' ? '18px' : '8px',
                      }}
                    >
                      <div dir="auto" className="text-lg font-bold break-words max-w-full" style={miniTextStyle}>
                        {design.output}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-auto">
                      <button
                        type="button"
                        onClick={() => handleLoadDesign(design)}
                        className="nf-btn-secondary px-3 py-1.5 text-xs font-semibold cursor-pointer"
                      >
                        {t.loadBtn}
                      </button>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={async () => {
                            if (await copyToClipboard(design.output)) {
                              setCopiedId(design.id);
                              showToast(t.copied);
                              window.setTimeout(() => setCopiedId((prev) => (prev === design.id ? null : prev)), 1300);
                            }
                          }}
                          className="h-8 w-8 rounded-[var(--nf-radius-sm)] border border-[var(--nf-border)] inline-flex items-center justify-center text-[var(--nf-muted)] hover:text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] transition cursor-pointer"
                          title={t.copy}
                          aria-label={t.copy}
                        >
                          {copiedId === design.id ? (
                            <Check className="w-3.5 h-3.5 text-[var(--nf-success)]" aria-hidden="true" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDesign(design.id)}
                          className="h-8 w-8 rounded-[var(--nf-radius-sm)] border border-[var(--nf-border)] inline-flex items-center justify-center text-[var(--nf-muted)] hover:text-[var(--nf-danger)] hover:border-[var(--nf-danger-border)] hover:bg-[var(--nf-danger-bg)] transition cursor-pointer"
                          title={t.deleteBtn}
                          aria-label={t.deleteBtn}
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {showExpanded &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            data-modal-layer="top"
            data-testid="studio-fullscreen-modal"
            className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-8 bg-black/75 backdrop-blur-sm"
            onClick={() => setShowExpanded(false)}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={expandCopy.title}
              className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-[var(--nf-surface)] border border-[var(--nf-border-strong)] rounded-2xl p-4 sm:p-6 shadow-2xl space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                  className="text-base sm:text-lg font-bold text-[var(--nf-ink)]"
                  style={{ fontFamily: 'var(--nf-font-display)' }}
                >
                  {expandCopy.title}
                </h2>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedZoom((z) => Math.max(0.7, Number((z - 0.15).toFixed(2))))}
                    aria-label={expandCopy.zoomOut}
                    className="h-8 w-8 rounded-[var(--nf-radius-sm)] border border-[var(--nf-border)] inline-flex items-center justify-center text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="font-mono text-xs text-[var(--nf-muted)] w-12 text-center tabular-nums">
                    {Math.round(expandedZoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() => setExpandedZoom((z) => Math.min(2.0, Number((z + 0.15).toFixed(2))))}
                    aria-label={expandCopy.zoomIn}
                    className="h-8 w-8 rounded-[var(--nf-radius-sm)] border border-[var(--nf-border)] inline-flex items-center justify-center text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowExpanded(false)}
                    aria-label={expandCopy.close}
                    className="h-8 w-8 rounded-[var(--nf-radius-sm)] border border-[var(--nf-border)] inline-flex items-center justify-center text-[var(--nf-muted)] hover:text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] cursor-pointer ms-1"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div
                className="w-full min-h-[280px] sm:min-h-[380px] flex items-center justify-center text-center overflow-auto px-6 sm:px-12 py-12"
                style={{
                  backgroundColor: safeBgHex,
                  ...stageBorderStyle,
                }}
              >
                <div
                  dir="auto"
                  className="font-bold select-all"
                  style={{
                    ...stageTextStyle,
                    fontSize: `clamp(24px, ${Math.round(Math.max(5.5, (unicodeStyleId === 'wide-aesthetic' ? fontSize * 0.65 : fontSize) / 6.5) * expandedZoom)}vw, ${Math.round((unicodeStyleId === 'wide-aesthetic' ? fontSize * 0.7 : fontSize) * expandedZoom)}px)`,
                  }}
                >
                  {finalOutput}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-2 text-xs text-[var(--nf-subtle)]">
                  <span>{t.contrast}</span>
                  <span className="font-mono text-[var(--nf-ink)] tabular-nums">{contrast.ratio}:1</span>
                  <span className={contrast.level === 'low' ? 'text-[var(--nf-danger)] font-semibold' : 'text-[var(--nf-success)] font-semibold'}>
                    {t.contrastLevels[contrast.level]}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyText()}
                    className="nf-btn-primary px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedId === 'main' ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : <Copy className="w-3.5 h-3.5" aria-hidden="true" />}
                    <span>{copiedId === 'main' ? t.copied : t.copy}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadPng}
                    className="nf-btn-secondary px-3.5 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.exportPng}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};

export default CreativeStudioView;
