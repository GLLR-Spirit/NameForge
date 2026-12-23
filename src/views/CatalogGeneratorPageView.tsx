import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  ChevronDown,
  Copy,
  FileText,
  Heart,
  Info,
  RefreshCw,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { CatalogCategory } from '../data/catalog/catalogTypes';
import { findCatalogCategoryById, loadCatalogFamily } from '../data/catalog/catalogDataLoader';
import {
  getCategoryAudience,
  getCategoryDisplayDescription,
  getCategoryDisplayName,
  getCategoryIdeas,
  getCategoryNameTypes,
  getSimilarCategories,
} from '../data/catalog/catalogIndex';
import { CATALOG_FAMILIES_BY_ID } from '../data/catalog/families/familiesData';
import { GENERATORS_METADATA } from '../data/generators';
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
import { getAppSettings, subscribeToSettings } from '../services/settings';
import { findSavedEntry, subscribeToStorage, toggleLikeName, toggleSaveName } from '../services/storage';
import { copyToClipboard } from '../utils/clipboard';
import { getTextDirection } from '../utils/locale';
import { GeneratorGlyph } from '../components/GeneratorGlyph';
import { NoteModal } from '../components/NoteModal';
import { useGeneratorLocalization } from '../hooks/useGeneratorLocalization';
import type { GeneratorId } from '../types';

interface CatalogGeneratorPageViewProps {
  categoryId: string;
  onNavigate: (view: string, target?: GeneratorId | string) => void;
  onMetaLoaded?: (category: CatalogCategory | null) => void;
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

const UNIT_WORD: Record<OfficialLocale16, string> = {
  en: 'names',
  fr: 'noms',
  es: 'nombres',
  de: 'Namen',
  pt: 'nomes',
  it: 'nomi',
  ar: 'أسماء',
  tr: 'isim',
  ja: '個',
  ko: '개',
  'zh-CN': '个名称',
  ru: 'имён',
  hi: 'नाम',
  nl: 'namen',
  pl: 'nazw',
  id: 'nama',
};

const CLEAR_LABEL: Record<OfficialLocale16, string> = {
  en: 'Clear keyword',
  fr: 'Effacer le mot-clé',
  es: 'Borrar palabra clave',
  de: 'Stichwort löschen',
  pt: 'Limpar palavra-chave',
  it: 'Cancella parola chiave',
  ar: 'مسح الكلمة المفتاحية',
  tr: 'Anahtar kelimeyi temizle',
  ja: 'キーワードをクリア',
  ko: '키워드 지우기',
  'zh-CN': '清除关键词',
  ru: 'Очистить слово',
  hi: 'कीवर्ड हटाएँ',
  nl: 'Zoekwoord wissen',
  pl: 'Wyczyść słowo',
  id: 'Hapus kata kunci',
};

const NOTE_LABELS: Record<OfficialLocale16, { add: string; edit: string }> = {
  en: { add: 'Add note', edit: 'Edit note' },
  fr: { add: 'Ajouter une note', edit: 'Modifier la note' },
  es: { add: 'Añadir nota', edit: 'Editar nota' },
  de: { add: 'Notiz hinzufügen', edit: 'Notiz bearbeiten' },
  pt: { add: 'Adicionar nota', edit: 'Editar nota' },
  it: { add: 'Aggiungi nota', edit: 'Modifica nota' },
  ar: { add: 'إضافة ملاحظة', edit: 'تعديل الملاحظة' },
  tr: { add: 'Not ekle', edit: 'Notu düzenle' },
  ja: { add: 'メモを追加', edit: 'メモを編集' },
  ko: { add: '메모 추가', edit: '메모 편집' },
  'zh-CN': { add: '添加备注', edit: '编辑备注' },
  ru: { add: 'Добавить заметку', edit: 'Изменить заметку' },
  hi: { add: 'नोट जोड़ें', edit: 'नोट संपादित करें' },
  nl: { add: 'Notitie toevoegen', edit: 'Notitie bewerken' },
  pl: { add: 'Dodaj notatkę', edit: 'Edytuj notatkę' },
  id: { add: 'Tambah catatan', edit: 'Edit catatan' },
};

const PAGE_COPY: Record<
  string,
  {
    back: string;
    proposals: string;
    inspired: string;
    moreOptions: string;
    seedLabel: string;
    seedBtn: string;
    aboutGuide: string;
    ideas: string;
    types: string;
    audience: string;
    similar: string;
    openStudio: string;
    tip: string;
    tipEnd: string;
    notFoundTitle: string;
    notFoundDesc: string;
    save: string;
    saved: string;
    like: string;
    liked: string;
  }
> = {
  fr: {
    back: 'Retour au catalogue',
    proposals: 'propositions façonnées',
    inspired: 'Inspiré de :',
    moreOptions: 'Plus d’options',
    seedLabel: 'Graine (reproductibilité)',
    seedBtn: 'Nouvelle graine',
    aboutGuide: 'À propos de ce générateur',
    ideas: 'Idées et angles',
    types: 'Types de noms',
    audience: 'Public idéal',
    similar: 'Générateurs proches',
    openStudio: 'Ouvrir le studio complet proche',
    tip: 'Astuce : appuyez sur',
    tipEnd: 'pour forger un nouveau lot instantanément.',
    notFoundTitle: 'Générateur introuvable',
    notFoundDesc: 'Ce générateur n’existe pas dans le catalogue actuel.',
    save: 'Enregistrer',
    saved: 'Enregistré',
    like: 'Favori',
    liked: 'Aimé',
  },
  en: {
    back: 'Back to catalog',
    proposals: 'names generated',
    inspired: 'Inspired by:',
    moreOptions: 'More options',
    seedLabel: 'Seed (reproducibility)',
    seedBtn: 'New seed',
    aboutGuide: 'About this generator',
    ideas: 'Angles & ideas',
    types: 'Name types',
    audience: 'Ideal audience',
    similar: 'Related generators',
    openStudio: 'Open closest full studio',
    tip: 'Tip: Press',
    tipEnd: 'to forge a new batch instantly.',
    notFoundTitle: 'Generator not found',
    notFoundDesc: 'This generator could not be found in the current catalog.',
    save: 'Save',
    saved: 'Saved',
    like: 'Like',
    liked: 'Liked',
  },
  es: {
    back: 'Volver al catálogo',
    proposals: 'nombres generados',
    inspired: 'Inspirado en:',
    moreOptions: 'Más opciones',
    seedLabel: 'Semilla',
    seedBtn: 'Nueva semilla',
    aboutGuide: 'Acerca de este generador',
    ideas: 'Ideas y enfoques',
    types: 'Tipos de nombres',
    audience: 'Público ideal',
    similar: 'Generadores similares',
    openStudio: 'Abrir estudio completo cercano',
    tip: 'Consejo: pulsa',
    tipEnd: 'para crear un lote nuevo.',
    notFoundTitle: 'Generador no encontrado',
    notFoundDesc: 'No se encontró este generador en el catálogo.',
    save: 'Guardar',
    saved: 'Guardado',
    like: 'Me gusta',
    liked: 'Favorito',
  },
  de: {
    back: 'Zurück zum Katalog',
    proposals: 'generierte Namen',
    inspired: 'Inspiriert von:',
    moreOptions: 'Weitere Optionen',
    seedLabel: 'Seed',
    seedBtn: 'Neuer Seed',
    aboutGuide: 'Über diesen Generator',
    ideas: 'Ideen',
    types: 'Namenstypen',
    audience: 'Zielgruppe',
    similar: 'Ähnliche Generatoren',
    openStudio: 'Nächstes Vollstudio öffnen',
    tip: 'Tipp: Drücke',
    tipEnd: 'für einen neuen Stapel.',
    notFoundTitle: 'Generator nicht gefunden',
    notFoundDesc: 'Dieser Generator ist im Katalog nicht vorhanden.',
    save: 'Speichern',
    saved: 'Gespeichert',
    like: 'Gefällt mir',
    liked: 'Favorit',
  },
  ar: {
    back: 'العودة إلى الفهرس',
    proposals: 'أسماء تم إنشاؤها',
    inspired: 'مستوحى من:',
    moreOptions: 'خيارات إضافية',
    seedLabel: 'البذرة',
    seedBtn: 'بذرة جديدة',
    aboutGuide: 'حول هذا المولّد',
    ideas: 'أفكار واتجاهات',
    types: 'أنواع الأسماء',
    audience: 'الجمهور المناسب',
    similar: 'مولّدات مشابهة',
    openStudio: 'فتح الاستوديو الكامل الأقرب',
    tip: 'نصيحة: اضغط على',
    tipEnd: 'لإنشاء مجموعة جديدة.',
    notFoundTitle: 'المولّد غير موجود',
    notFoundDesc: 'لم يتم العثور على هذا المولّد في الفهرس.',
    save: 'حفظ',
    saved: 'محفوظ',
    like: 'أعجبني',
    liked: 'مفضل',
  },
  pt: {
    back: 'Voltar ao catálogo',
    proposals: 'nomes gerados',
    inspired: 'Inspirado em:',
    moreOptions: 'Mais opções',
    seedLabel: 'Semente (reprodutibilidade)',
    seedBtn: 'Nova semente',
    aboutGuide: 'Sobre este gerador',
    ideas: 'Ideias e ângulos',
    types: 'Tipos de nomes',
    audience: 'Público ideal',
    similar: 'Geradores relacionados',
    openStudio: 'Abrir estúdio completo próximo',
    tip: 'Dica: pressione',
    tipEnd: 'para gerar um novo lote.',
    notFoundTitle: 'Gerador não encontrado',
    notFoundDesc: 'Este gerador não está no catálogo atual.',
    save: 'Salvar',
    saved: 'Salvo',
    like: 'Curtir',
    liked: 'Curtido',
  },
  it: {
    back: 'Torna al catalogo',
    proposals: 'nomi generati',
    inspired: 'Ispirato a:',
    moreOptions: 'Altre opzioni',
    seedLabel: 'Seed (riproducibilità)',
    seedBtn: 'Nuovo seed',
    aboutGuide: 'Informazioni su questo generatore',
    ideas: 'Idee e spunti',
    types: 'Tipi di nomi',
    audience: 'Pubblico ideale',
    similar: 'Generatori simili',
    openStudio: 'Apri lo studio completo più vicino',
    tip: 'Suggerimento: premi',
    tipEnd: 'per creare un nuovo lotto.',
    notFoundTitle: 'Generatore non trovato',
    notFoundDesc: 'Questo generatore non è presente nel catalogo.',
    save: 'Salva',
    saved: 'Salvato',
    like: 'Preferito',
    liked: 'Piaciuto',
  },
  tr: {
    back: 'Kataloğa dön',
    proposals: 'oluşturulan ad',
    inspired: 'İlham kaynağı:',
    moreOptions: 'Daha fazla seçenek',
    seedLabel: 'Tohum (Seed)',
    seedBtn: 'Yeni tohum',
    aboutGuide: 'Bu oluşturucu hakkında',
    ideas: 'Fikirler',
    types: 'Ad türleri',
    audience: 'Hedef kitle',
    similar: 'Benzer oluşturucular',
    openStudio: 'En yakın tam stüdyoyu aç',
    tip: 'İpucu: Yeni liste için',
    tipEnd: 'tuşuna basın.',
    notFoundTitle: 'Oluşturucu bulunamadı',
    notFoundDesc: 'Bu oluşturucu katalogda bulunamadı.',
    save: 'Kaydet',
    saved: 'Kaydedildi',
    like: 'Beğen',
    liked: 'Beğenildi',
  },
  ja: {
    back: 'カタログに戻る',
    proposals: '件生成',
    inspired: 'キーワード:',
    moreOptions: '詳細オプション',
    seedLabel: 'シード値',
    seedBtn: '新しいシード',
    aboutGuide: 'このジェネレーターについて',
    ideas: 'アイデア',
    types: '名前の種類',
    audience: 'おすすめの対象',
    similar: '関連ジェネレーター',
    openStudio: '近いフルスタジオを開く',
    tip: 'ヒント:',
    tipEnd: 'キーですぐに再生成できます。',
    notFoundTitle: 'ジェネレーターが見つかりません',
    notFoundDesc: '現在のカタログにこのジェネレーターはありません。',
    save: '保存',
    saved: '保存済み',
    like: 'お気に入り',
    liked: 'お気に入り済み',
  },
  ko: {
    back: '카탈로그로 돌아가기',
    proposals: '개 생성됨',
    inspired: '키워드:',
    moreOptions: '추가 옵션',
    seedLabel: '시드 값',
    seedBtn: '새 시드',
    aboutGuide: '이 생성기 정보',
    ideas: '아이디어',
    types: '이름 유형',
    audience: '추천 대상',
    similar: '관련 생성기',
    openStudio: '가장 가까운 스튜디오 열기',
    tip: '팁:',
    tipEnd: '키로 바로 다시 생성할 수 있습니다.',
    notFoundTitle: '생성기를 찾을 수 없습니다',
    notFoundDesc: '현재 카탈로그에 해당 생성기가 없습니다.',
    save: '저장',
    saved: '저장됨',
    like: '좋아요',
    liked: '좋아함',
  },
  'zh-CN': {
    back: '返回目录',
    proposals: '个已生成名称',
    inspired: '关键词：',
    moreOptions: '更多选项',
    seedLabel: '随机种子',
    seedBtn: '新种子',
    aboutGuide: '关于此生成器',
    ideas: '灵感方向',
    types: '名称类型',
    audience: '适用对象',
    similar: '相关生成器',
    openStudio: '打开最相近的完整工作室',
    tip: '提示：按下',
    tipEnd: '即可立即重新生成。',
    notFoundTitle: '未找到生成器',
    notFoundDesc: '当前目录中不存在此生成器。',
    save: '保存',
    saved: '已保存',
    like: '收藏',
    liked: '已收藏',
  },
  ru: {
    back: 'Назад в каталог',
    proposals: 'имён создано',
    inspired: 'Ключевое слово:',
    moreOptions: 'Больше параметров',
    seedLabel: 'Зерно (Seed)',
    seedBtn: 'Новое зерно',
    aboutGuide: 'Об этом генераторе',
    ideas: 'Идеи',
    types: 'Типы имён',
    audience: 'Для кого подходит',
    similar: 'Похожие генераторы',
    openStudio: 'Открыть ближайшую полную студию',
    tip: 'Совет: нажмите',
    tipEnd: 'для новой подборки.',
    notFoundTitle: 'Генератор не найден',
    notFoundDesc: 'Этот генератор отсутствует в каталоге.',
    save: 'Сохранить',
    saved: 'Сохранено',
    like: 'Нравится',
    liked: 'В избранном',
  },
  hi: {
    back: 'कैटलॉग पर वापस जाएँ',
    proposals: 'नाम बनाए गए',
    inspired: 'कीवर्ड:',
    moreOptions: 'अधिक विकल्प',
    seedLabel: 'सीड (Seed)',
    seedBtn: 'नया सीड',
    aboutGuide: 'इस जनरेटर के बारे में',
    ideas: 'विचार',
    types: 'नाम के प्रकार',
    audience: 'उपयुक्त दर्शक',
    similar: 'संबंधित जनरेटर',
    openStudio: 'निकटतम पूर्ण स्टूडियो खोलें',
    tip: 'सुझाव:',
    tipEnd: 'दबाकर तुरंत नए नाम बनाएँ।',
    notFoundTitle: 'जनरेटर नहीं मिला',
    notFoundDesc: 'यह जनरेटर वर्तमान कैटलॉग में नहीं है।',
    save: 'सहेजें',
    saved: 'सहेजा गया',
    like: 'पसंद',
    liked: 'पसंदीदा',
  },
  nl: {
    back: 'Terug naar catalogus',
    proposals: 'namen gemaakt',
    inspired: 'Geïnspireerd door:',
    moreOptions: 'Meer opties',
    seedLabel: 'Seed',
    seedBtn: 'Nieuwe seed',
    aboutGuide: 'Over deze generator',
    ideas: 'Ideeën',
    types: 'Naamtypes',
    audience: 'Doelgroep',
    similar: 'Vergelijkbare generators',
    openStudio: 'Open dichtstbijzijnde studio',
    tip: 'Tip: druk op',
    tipEnd: 'voor een nieuwe reeks.',
    notFoundTitle: 'Generator niet gevonden',
    notFoundDesc: 'Deze generator staat niet in de catalogus.',
    save: 'Opslaan',
    saved: 'Opgeslagen',
    like: 'Favoriet',
    liked: 'Geliket',
  },
  pl: {
    back: 'Wróć do katalogu',
    proposals: 'wygenerowanych nazw',
    inspired: 'Słowo kluczowe:',
    moreOptions: 'Więcej opcji',
    seedLabel: 'Ziarno (Seed)',
    seedBtn: 'Nowe ziarno',
    aboutGuide: 'O tym generatorze',
    ideas: 'Pomysły',
    types: 'Typy nazw',
    audience: 'Odbiorcy',
    similar: 'Podobne generatory',
    openStudio: 'Otwórz najbliższe pełne studio',
    tip: 'Wskazówka: naciśnij',
    tipEnd: 'aby wygenerować nowy zestaw.',
    notFoundTitle: 'Nie znaleziono generatora',
    notFoundDesc: 'Tego generatora nie ma w katalogu.',
    save: 'Zapisz',
    saved: 'Zapisano',
    like: 'Lubię',
    liked: 'Ulubione',
  },
  id: {
    back: 'Kembali ke katalog',
    proposals: 'nama dihasilkan',
    inspired: 'Kata kunci:',
    moreOptions: 'Opsi lainnya',
    seedLabel: 'Seed',
    seedBtn: 'Seed baru',
    aboutGuide: 'Tentang generator ini',
    ideas: 'Ide',
    types: 'Jenis nama',
    audience: 'Audiens ideal',
    similar: 'Generator terkait',
    openStudio: 'Buka studio lengkap terdekat',
    tip: 'Tips: tekan',
    tipEnd: 'untuk membuat daftar baru.',
    notFoundTitle: 'Generator tidak ditemukan',
    notFoundDesc: 'Generator ini tidak ada di katalog saat ini.',
    save: 'Simpan',
    saved: 'Tersimpan',
    like: 'Suka',
    liked: 'Disukai',
  },
};

export const CatalogGeneratorPageView: React.FC<CatalogGeneratorPageViewProps> = ({
  categoryId,
  onNavigate,
  onMetaLoaded,
}) => {
  const { title: getLocalizedGeneratorTitle } = useGeneratorLocalization();
  const [settings, setSettings] = useState(getAppSettings());
  const [category, setCategory] = useState<CatalogCategory | null>(null);
  const [familyPool, setFamilyPool] = useState<CatalogCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => subscribeToSettings(setSettings), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    findCatalogCategoryById(categoryId)
      .then(async (found) => {
        if (!active) return;
        setCategory(found);
        onMetaLoaded?.(found);
        if (found) {
          const pool = await loadCatalogFamily(found.family);
          if (active) setFamilyPool(pool);
        } else {
          setFamilyPool([]);
        }
        setLoading(false);
      })
      .catch(() => {
        if (active) {
          setCategory(null);
          setFamilyPool([]);
          onMetaLoaded?.(null);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [categoryId, onMetaLoaded]);

  const uiLang = normalizeCatalogLocale(settings.language);
  const pageCopy = PAGE_COPY[uiLang] || PAGE_COPY.en;
  const dir = getTextDirection(settings.language);
  const isFr = uiLang === 'fr';
  const displayLang = isFr ? 'fr' : 'en';

  const compiledRule = useMemo(
    () => (category ? compileCategoryRule(category) : null),
    [category]
  );

  const [genLocale, setGenLocale] = useState<OfficialLocale16>(uiLang);
  const [style, setStyle] = useState<CatalogToneStyle>('balanced');
  const [length, setLength] = useState<CatalogLengthPreset>('medium');
  const [quantity, setQuantity] = useState<number>(9);
  const [keyword, setKeyword] = useState('');
  const [seed, setSeed] = useState<number>(101);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copiedName, setCopiedName] = useState<string | null>(null);
  const [savedNames, setSavedNames] = useState<Set<string>>(() => new Set());
  const [likedNames, setLikedNames] = useState<Set<string>>(() => new Set());
  const [noteNames, setNoteNames] = useState<Set<string>>(() => new Set());
  const [activeNoteName, setActiveNoteName] = useState<string | null>(null);
  const genTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const noteLabel = NOTE_LABELS[uiLang] || NOTE_LABELS.en;

  useEffect(() => {
    if (compiledRule) {
      setStyle(compiledRule.tone);
      setSeed((compiledRule.seedSalt % 9000) + 101);
      setKeyword('');
    }
  }, [category?.id, compiledRule]);

  useEffect(() => {
    setGenLocale(uiLang);
  }, [uiLang]);

  useEffect(
    () => () => {
      if (genTimer.current) clearTimeout(genTimer.current);
    },
    []
  );

  const batch = useMemo(() => {
    if (!category) return null;
    return generateForCatalogCategory(category, {
      locale: genLocale,
      quantity,
      seed,
      style,
      length,
      keyword,
    });
  }, [category, genLocale, quantity, seed, style, length, keyword]);

  const storageGenId = category?.linkedGeneratorId || category?.id || categoryId;

  useEffect(() => {
    const sync = () => {
      if (!batch) return;
      const nextSaved = new Set<string>();
      const nextLiked = new Set<string>();
      const nextNotes = new Set<string>();
      for (const item of batch.items) {
        const entry = findSavedEntry(item.name, storageGenId);
        if (entry?.saved) nextSaved.add(item.name);
        if (entry?.liked) nextLiked.add(item.name);
        if (entry?.note?.trim()) nextNotes.add(item.name);
      }
      setSavedNames(nextSaved);
      setLikedNames(nextLiked);
      setNoteNames(nextNotes);
    };
    sync();
    return subscribeToStorage(sync);
  }, [batch, storageGenId]);

  const triggerRegenerate = () => {
    if (genTimer.current) {
      clearTimeout(genTimer.current);
      genTimer.current = null;
    }
    setIsGenerating(false);
    setSeed((s) => (s + 37 + Math.floor(Math.random() * 997)) % 999999);
  };

  const regenRef = useRef(triggerRegenerate);
  regenRef.current = triggerRegenerate;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        regenRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const similarItems = useMemo(() => {
    if (!category || familyPool.length === 0) return [];
    return getSimilarCategories(category, familyPool, 8);
  }, [category, familyPool]);

  const ui = CATALOG_GENERATOR_UI[uiLang] ?? CATALOG_GENERATOR_UI.en;
  const pack = getNativeLanguagePack(genLocale);

  const handleCopyOne = async (name: string) => {
    if (await copyToClipboard(name)) {
      setCopiedName(name);
      setTimeout(() => setCopiedName((prev) => (prev === name ? null : prev)), 1400);
    }
  };

  const handleToggleSave = (name: string) => {
    const saved = toggleSaveName(name, storageGenId, style);
    setSavedNames((prev) => {
      const next = new Set(prev);
      if (saved) next.add(name);
      else next.delete(name);
      return next;
    });
  };

  const handleToggleLike = (name: string) => {
    const liked = toggleLikeName(name, storageGenId, style);
    setLikedNames((prev) => {
      const next = new Set(prev);
      if (liked) next.add(name);
      else next.delete(name);
      return next;
    });
  };

  if (loading) {
    return (
      <div className="nf-container py-24 text-center" role="status" aria-live="polite">
        <span className="text-sm font-medium text-[var(--nf-muted)]">…</span>
      </div>
    );
  }

  if (!category || !batch) {
    return (
      <div dir={dir} lang={settings.language} className="nf-container py-20 max-w-xl text-center space-y-4">
        <h1 className="nf-animated-heading text-2xl sm:text-3xl font-bold">{pageCopy.notFoundTitle}</h1>
        <p className="text-sm text-[var(--nf-muted)]">{pageCopy.notFoundDesc}</p>
        <button
          type="button"
          onClick={() => onNavigate('categories')}
          className="nf-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
          <span>{pageCopy.back}</span>
        </button>
      </div>
    );
  }

  const displayTitle = getCategoryDisplayName(category, displayLang);
  const displayDesc = getCategoryDisplayDescription(category, displayLang);
  const famMeta = CATALOG_FAMILIES_BY_ID[category.family];
  const selectClass = 'nf-input w-full h-10 min-h-0 px-3 text-xs sm:text-[13px] font-medium cursor-pointer';
  const labelClass = 'block text-[11px] font-semibold text-[var(--nf-muted)] mb-1.5';

  return (
    <div dir={dir} lang={settings.language} className="nf-page nf-page-layout nf-generator-detail pb-20">
      {/* Calm Minimal Header */}
      <div className="nf-container pt-7">
        <button
          type="button"
          onClick={() => onNavigate('categories', category.family)}
          className="nf-btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs mb-4 cursor-pointer -ms-2.5"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
          <span>
            {pageCopy.back}
            {famMeta ? ` · ${isFr ? famMeta.name : famMeta.name_en}` : ''}
          </span>
        </button>

        <header className="space-y-2 max-w-3xl pb-2">
          <h1 dir="auto" className="nf-animated-heading text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            {displayTitle}
          </h1>
          <p dir="auto" className="text-sm sm:text-base text-[var(--nf-muted)] leading-relaxed">
            {displayDesc}
          </p>
        </header>
      </div>

      {/* Focused 4-Control Workbench */}
      <section className="nf-container">
        <div className="nf-generator-panel nf-surface rounded-[var(--nf-radius-card)] p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label htmlFor="cat-gen-style" className={labelClass}>
                {ui.styleLabel}
              </label>
              <select
                id="cat-gen-style"
                data-testid="catalog-gen-style-select"
                value={style}
                onChange={(e) => setStyle(e.target.value as CatalogToneStyle)}
                className={selectClass}
              >
                {(compiledRule?.styleOptions ?? STYLE_OPTIONS).map((st) => (
                  <option key={st} value={st}>
                    {ui.styles[st]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cat-gen-lang" className={labelClass}>
                {ui.languageLabel}
              </label>
              <select
                id="cat-gen-lang"
                data-testid="catalog-gen-locale-select"
                value={genLocale}
                onChange={(e) => setGenLocale(normalizeCatalogLocale(e.target.value))}
                className={selectClass}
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
            </div>

            <div>
              <label htmlFor="cat-gen-length" className={labelClass}>
                {ui.lengthLabel}
              </label>
              <select
                id="cat-gen-length"
                value={length}
                onChange={(e) => setLength(e.target.value as CatalogLengthPreset)}
                className={selectClass}
              >
                {LENGTH_OPTIONS.map((len) => (
                  <option key={len} value={len}>
                    {ui.lengths[len]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cat-gen-qty" className={labelClass}>
                {ui.quantityLabel}
              </label>
              <select
                id="cat-gen-qty"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className={selectClass}
              >
                {QTY_OPTIONS.map((q) => (
                  <option key={q} value={q}>
                    {`${q} ${UNIT_WORD[uiLang] || 'names'}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 min-w-0">
              <label htmlFor="cat-gen-keyword" className="sr-only">
                {ui.keywordLabel}
              </label>
              <input
                id="cat-gen-keyword"
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') triggerRegenerate();
                }}
                placeholder={ui.keywordPlaceholder}
                className="nf-input w-full h-11 px-4 pe-9 text-xs sm:text-sm font-medium"
              />
              {keyword && (
                <button
                  type="button"
                  onClick={() => setKeyword('')}
                  aria-label={CLEAR_LABEL[uiLang] || CLEAR_LABEL.en}
                  title={CLEAR_LABEL[uiLang] || CLEAR_LABEL.en}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1 rounded-[var(--nf-radius-sm)] text-[var(--nf-subtle)] hover:text-[var(--nf-ink)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              data-testid="catalog-generate-btn"
              onClick={triggerRegenerate}
              disabled={isGenerating}
              className="nf-btn-primary w-full sm:w-auto min-w-[180px] h-11 px-6 text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65 whitespace-nowrap shrink-0"
            >
              {isGenerating && <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{ui.regenerate}</span>
            </button>
          </div>

          <div className="pt-2 border-t border-[var(--nf-border)]">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              aria-expanded={showAdvanced}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--nf-muted)] hover:text-[var(--nf-ink)] transition cursor-pointer py-0.5"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--nf-accent-ink)]" aria-hidden="true" />
              <span>{pageCopy.moreOptions}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${showAdvanced ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>

            {showAdvanced && (
              <div className="mt-4 pt-4 border-t border-[var(--nf-border)] space-y-4 animate-fade-in">
                <div>
                  <label htmlFor="cat-gen-seed" className={labelClass}>
                    {pageCopy.seedLabel}
                  </label>
                  <div className="flex gap-2 max-w-md">
                    <input
                      id="cat-gen-seed"
                      type="number"
                      value={seed}
                      onChange={(e) => setSeed(Number(e.target.value) || 1)}
                      className="nf-input min-w-0 flex-1 h-10 min-h-0 px-3 text-xs sm:text-sm font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setSeed((s) => (s + 37 + Math.floor(Math.random() * 997)) % 999999)}
                      className="nf-btn-secondary px-3 py-1.5 text-xs shrink-0 cursor-pointer"
                    >
                      {pageCopy.seedBtn}
                    </button>
                  </div>
                </div>

                <div className="rounded-[var(--nf-radius-md)] border border-[var(--nf-border)] bg-[var(--nf-surface-muted)] px-3.5 py-2.5 text-xs text-[var(--nf-muted)] flex flex-wrap items-center justify-between gap-2">
                  <span>{batch.originDisclosure}</span>
                  <span className="text-[11px] text-[var(--nf-subtle)] shrink-0">
                    {ui.ruleSummary}: <bdi dir="ltr" className="font-mono">{batch.ruleFingerprint}</bdi>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Clean Results Toolbar & Specimen Cards */}
      <section className="nf-container space-y-4" dir={pack.dir} lang={genLocale}>
        <div className="flex flex-wrap items-center justify-between gap-3" dir={dir} lang={settings.language}>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--nf-muted)]">
            <span className="font-mono">
              {batch.items.length} {pageCopy.proposals}
            </span>
            {keyword && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--nf-accent-ink)]">
                  {pageCopy.inspired} “{keyword}”
                </span>
              </>
            )}
          </div>
        </div>

        <div
          data-testid="catalog-generated-results"
          className="nf-results-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
        >
          {batch.items.map((item) => {
            const isCopied = copiedName === item.name;
            const isSaved = savedNames.has(item.name);
            const isLiked = likedNames.has(item.name);
            const hasNote = noteNames.has(item.name);
            return (
              <article
                key={item.name}
                data-testid="catalog-generated-item"
                className="nf-name-result-card nf-surface px-5 pt-5 pb-4 transition-colors duration-150 hover:border-[var(--nf-border-strong)] flex flex-col justify-between text-start"
              >
                <div className="space-y-1.5">
                  <h3
                    dir="auto"
                    className="text-[1.45rem] sm:text-[1.6rem] font-bold text-[var(--nf-ink)] tracking-tight leading-[1.2] break-words nf-bidi-isolate"
                    style={{ fontFamily: 'var(--nf-font-display)' }}
                  >
                    {item.name}
                  </h3>
                  <div className="text-xs text-[var(--nf-subtle)]">
                    <span>{ui.styles[style]}</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--nf-border)] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleCopyOne(item.name)}
                      aria-label={`${ui.copy}: ${item.name}`}
                      className={`h-8 px-2.5 rounded-[var(--nf-radius-sm)] text-xs font-semibold transition inline-flex items-center gap-1.5 cursor-pointer border ${
                        isCopied
                          ? 'bg-[var(--nf-success-bg)] text-[var(--nf-success)] border-[var(--nf-success-border)]'
                          : 'bg-[var(--nf-surface-muted)] text-[var(--nf-ink)] border-[var(--nf-border)] hover:border-[var(--nf-primary)]'
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{ui.copied}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 shrink-0 text-[var(--nf-muted)]" aria-hidden="true" />
                          <span>{ui.copy}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleSave(item.name)}
                      aria-pressed={isSaved}
                      aria-label={`${isSaved ? pageCopy.saved : pageCopy.save}: ${item.name}`}
                      title={isSaved ? pageCopy.saved : pageCopy.save}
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
                      onClick={() => handleToggleLike(item.name)}
                      aria-pressed={isLiked}
                      aria-label={`${isLiked ? pageCopy.liked : pageCopy.like}: ${item.name}`}
                      title={isLiked ? pageCopy.liked : pageCopy.like}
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
                      data-testid="catalog-name-note-button"
                      onClick={() => setActiveNoteName(item.name)}
                      aria-pressed={hasNote}
                      aria-label={`${hasNote ? noteLabel.edit : noteLabel.add}: ${item.name}`}
                      title={hasNote ? noteLabel.edit : noteLabel.add}
                      className={`h-8 w-8 rounded-[var(--nf-radius-sm)] inline-flex items-center justify-center transition cursor-pointer border ${
                        hasNote
                          ? 'bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)] border-[var(--nf-primary)]'
                          : 'bg-transparent text-[var(--nf-muted)] border-transparent hover:bg-[var(--nf-surface-muted)] hover:text-[var(--nf-ink)]'
                      }`}
                    >
                      <FileText className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="text-center pt-1 text-xs text-[var(--nf-subtle)]" dir={dir}>
          {pageCopy.tip}{' '}
          <kbd className="px-1.5 py-0.5 rounded-[var(--nf-radius-sm)] bg-[var(--nf-surface)] text-[var(--nf-ink)] font-mono text-[11px] border border-[var(--nf-border)]">
            G
          </kbd>{' '}
          {pageCopy.tipEnd}
        </div>
      </section>

      {/* Collapsible About & Reference */}
      <section className="nf-container">
        <details className="group border-t border-[var(--nf-border)] pt-6">
          <summary className="list-none flex items-center justify-between gap-3 cursor-pointer py-2 text-sm font-semibold text-[var(--nf-muted)] hover:text-[var(--nf-ink)] transition">
            <span className="inline-flex items-center gap-2">
              <Info className="w-4 h-4 text-[var(--nf-accent-ink)] shrink-0" aria-hidden="true" />
              <span>{pageCopy.aboutGuide}</span>
            </span>
            <ChevronDown
              className="w-4 h-4 text-[var(--nf-subtle)] transition-transform group-open:rotate-180 shrink-0"
              aria-hidden="true"
            />
          </summary>

          <div className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-6 text-xs sm:text-sm">
            <div className="space-y-2">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--nf-subtle)]">
                {pageCopy.ideas}
              </h3>
              <ul className="space-y-1.5 text-[var(--nf-muted)] list-disc ps-4">
                {getCategoryIdeas(category, displayLang).map((idea) => (
                  <li key={idea}>{idea}</li>
                ))}
              </ul>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--nf-subtle)]">
                  {pageCopy.types}
                </h3>
                <p className="text-[var(--nf-muted)]">
                  {getCategoryNameTypes(category, displayLang).join(' · ')}
                </p>
              </div>
              <div className="space-y-1">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--nf-subtle)]">
                  {pageCopy.audience}
                </h3>
                <p className="text-[var(--nf-muted)]">{getCategoryAudience(category, displayLang)}</p>
              </div>
              {category.nearestGeneratorId && GENERATORS_METADATA[category.nearestGeneratorId] && (
                <button
                  type="button"
                  onClick={() => onNavigate('generator-detail', category.nearestGeneratorId)}
                  className="nf-btn-secondary px-3.5 py-2 text-xs inline-flex items-center gap-2 cursor-pointer"
                >
                  <GeneratorGlyph
                    id={category.nearestGeneratorId}
                    category={GENERATORS_METADATA[category.nearestGeneratorId].category}
                    className="w-3.5 h-3.5 text-[var(--nf-accent-ink)]"
                  />
                  <span>
                    {pageCopy.openStudio} —{' '}
                    {getLocalizedGeneratorTitle(
                      category.nearestGeneratorId,
                      settings.language,
                      GENERATORS_METADATA[category.nearestGeneratorId].title
                    )}
                  </span>
                </button>
              )}
            </div>
          </div>
        </details>
      </section>

      {/* Related Generators Switcher */}
      {similarItems.length > 0 && (
        <section className="nf-container pt-6 border-t border-[var(--nf-border)]">
          <h3 className="text-xs font-semibold text-[var(--nf-subtle)] mb-3">
            {pageCopy.similar}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            {similarItems.map((sim) => (
              <button
                key={sim.id}
                type="button"
                onClick={() => onNavigate('generator-detail', sim.linkedGeneratorId || sim.id)}
                className="nf-btn-secondary py-1.5 px-3 text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>{getCategoryDisplayName(sim, displayLang)}</span>
                <ArrowRight className="w-3 h-3 text-[var(--nf-subtle)] rtl:rotate-180" aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      )}

      {activeNoteName && (
        <NoteModal
          name={activeNoteName}
          generatorId={storageGenId}
          style={style}
          onClose={() => setActiveNoteName(null)}
          onSave={() => {
            const entry = findSavedEntry(activeNoteName, storageGenId);
            setNoteNames((prev) => {
              const next = new Set(prev);
              if (entry?.note?.trim()) next.add(activeNoteName);
              else next.delete(activeNoteName);
              return next;
            });
            if (entry?.saved) {
              setSavedNames((prev) => {
                const next = new Set(prev);
                next.add(activeNoteName);
                return next;
              });
            }
          }}
        />
      )}
    </div>
  );
};

export default CatalogGeneratorPageView;
