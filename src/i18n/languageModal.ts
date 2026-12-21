import { LanguageCode } from '../types';
import { canonicalLanguage, LocaleDataKey, resolveCanonicalLocale } from './localeRegistry';

type LanguageModalLabels = {
  title: string; count: string; description: string; close: string;
  searchPlaceholder: string; all: string; fullyTranslated: string;
  europe: string; asia: string; middleEast: string; southAsia: string; africa: string;
  complete: string; fallback: string; noResults: string; reset: string;
  active: string; completeStatus: string; standardStatus: string; fullCount: string; fallbackCount: string;
};

const LABELS: Partial<Record<LocaleDataKey, LanguageModalLabels>> = {
  en: { title:'Choose language',count:'languages',description:'{total} languages: {full} fully translated and {fallback} with automatic fallback support • Native RTL support.',close:'Close',searchPlaceholder:'Search by language name (e.g. Français, English, 日本語, Arabic)…',all:'All',fullyTranslated:'Fully translated',europe:'Europe',asia:'Asia',middleEast:'Middle East & RTL',southAsia:'South Asia',africa:'Africa',complete:'Complete',fallback:'EN fallback',noResults:'No languages match',reset:'Reset search',active:'Active:',completeStatus:'Full translation',standardStatus:'Standard support • English fallback',fullCount:'fully translated',fallbackCount:'fallback' },
  fr: { title:'Choisir la langue',count:'langues',description:'{total} langues : {full} traductions intégrales et {fallback} avec repli automatique • Prise en charge native du RTL.',close:'Fermer',searchPlaceholder:'Rechercher par nom (ex. Français, English, 日本語, Arabic)…',all:'Toutes',fullyTranslated:'Traduction intégrale',europe:'Europe',asia:'Asie',middleEast:'Moyen-Orient et RTL',southAsia:'Asie du Sud',africa:'Afrique',complete:'Intégrale',fallback:'Repli EN',noResults:'Aucune langue ne correspond à',reset:'Réinitialiser la recherche',active:'Active :',completeStatus:'Traduction intégrale',standardStatus:'Support standard • Repli anglais',fullCount:'intégrales',fallbackCount:'avec repli' },
  es: { title:'Elegir idioma',count:'idiomas',description:'{total} idiomas: {full} con traducción completa y {fallback} con respaldo automático • Compatibilidad RTL nativa.',close:'Cerrar',searchPlaceholder:'Buscar por nombre de idioma (p. ej., Français, English, 日本語)…',all:'Todos',fullyTranslated:'Traducción completa',europe:'Europa',asia:'Asia',middleEast:'Oriente Medio y RTL',southAsia:'Asia meridional',africa:'África',complete:'Completa',fallback:'Respaldo EN',noResults:'Ningún idioma coincide con',reset:'Restablecer búsqueda',active:'Activo:',completeStatus:'Traducción completa',standardStatus:'Compatibilidad estándar • Respaldo en inglés',fullCount:'completos',fallbackCount:'con respaldo' },
  de: { title:'Sprache auswählen',count:'Sprachen',description:'{total} Sprachen: {full} vollständig übersetzt und {fallback} mit automatischer Ausweichsprache • Native RTL-Unterstützung.',close:'Schließen',searchPlaceholder:'Nach Sprache suchen (z. B. Français, English, 日本語)…',all:'Alle',fullyTranslated:'Vollständig übersetzt',europe:'Europa',asia:'Asien',middleEast:'Nahost & RTL',southAsia:'Südasien',africa:'Afrika',complete:'Vollständig',fallback:'EN-Fallback',noResults:'Keine Sprache gefunden für',reset:'Suche zurücksetzen',active:'Aktiv:',completeStatus:'Vollständige Übersetzung',standardStatus:'Standardunterstützung • Englisch-Fallback',fullCount:'vollständig',fallbackCount:'mit Fallback' },
  it: { title:'Scegli la lingua',count:'lingue',description:'{total} lingue: {full} completamente tradotte e {fallback} con fallback automatico • Supporto RTL nativo.',close:'Chiudi',searchPlaceholder:'Cerca per nome della lingua (es. Français, English, 日本語)…',all:'Tutte',fullyTranslated:'Tradotte completamente',europe:'Europa',asia:'Asia',middleEast:'Medio Oriente e RTL',southAsia:'Asia meridionale',africa:'Africa',complete:'Completa',fallback:'Fallback EN',noResults:'Nessuna lingua corrisponde a',reset:'Reimposta ricerca',active:'Attiva:',completeStatus:'Traduzione completa',standardStatus:'Supporto standard • Fallback inglese',fullCount:'complete',fallbackCount:'con fallback' },
  pt: { title:'Escolher idioma',count:'idiomas',description:'{total} idiomas: {full} totalmente traduzidos e {fallback} com fallback automático • Suporte RTL nativo.',close:'Fechar',searchPlaceholder:'Pesquisar por nome do idioma (ex.: Français, English, 日本語)…',all:'Todos',fullyTranslated:'Tradução completa',europe:'Europa',asia:'Ásia',middleEast:'Oriente Médio e RTL',southAsia:'Sul da Ásia',africa:'África',complete:'Completa',fallback:'Fallback EN',noResults:'Nenhum idioma corresponde a',reset:'Limpar pesquisa',active:'Ativo:',completeStatus:'Tradução completa',standardStatus:'Suporte padrão • Fallback em inglês',fullCount:'completos',fallbackCount:'com fallback' },
  ar: { title:'اختر اللغة',count:'لغة',description:'{total} لغة: {full} مترجمة بالكامل و{fallback} مع دعم احتياطي تلقائي • دعم RTL أصلي.',close:'إغلاق',searchPlaceholder:'ابحث باسم اللغة (مثل Français أو English أو 日本語)…',all:'الكل',fullyTranslated:'مترجمة بالكامل',europe:'أوروبا',asia:'آسيا',middleEast:'الشرق الأوسط وRTL',southAsia:'جنوب آسيا',africa:'أفريقيا',complete:'كاملة',fallback:'بديل إنجليزي',noResults:'لا توجد لغة تطابق',reset:'إعادة ضبط البحث',active:'النشطة:',completeStatus:'ترجمة كاملة',standardStatus:'دعم قياسي • بديل إنجليزي',fullCount:'كاملة',fallbackCount:'احتياطية' },
  tr: { title:'Dil seçin',count:'dil',description:'{total} dil: {full} tam çeviri ve {fallback} otomatik yedek destekli • Yerel RTL desteği.',close:'Kapat',searchPlaceholder:'Dil adına göre ara (örn. Français, English, 日本語)…',all:'Tümü',fullyTranslated:'Tam çevrilenler',europe:'Avrupa',asia:'Asya',middleEast:'Orta Doğu ve RTL',southAsia:'Güney Asya',africa:'Afrika',complete:'Tam',fallback:'İngilizce yedek',noResults:'Şu aramayla eşleşen dil yok:',reset:'Aramayı sıfırla',active:'Etkin:',completeStatus:'Tam çeviri',standardStatus:'Standart destek • İngilizce yedek',fullCount:'tam',fallbackCount:'yedekli' },
  ja: { title:'言語を選択',count:'言語',description:'{total}言語：{full}言語は完全翻訳、{fallback}言語は自動フォールバック対応 • RTLを標準サポート。',close:'閉じる',searchPlaceholder:'言語名で検索（例：Français、English、日本語）…',all:'すべて',fullyTranslated:'完全翻訳',europe:'ヨーロッパ',asia:'アジア',middleEast:'中東・RTL',southAsia:'南アジア',africa:'アフリカ',complete:'完全翻訳',fallback:'英語フォールバック',noResults:'一致する言語がありません：',reset:'検索をリセット',active:'選択中：',completeStatus:'完全翻訳',standardStatus:'標準サポート • 英語フォールバック',fullCount:'完全翻訳',fallbackCount:'フォールバック' },
  ko: { title:'언어 선택',count:'개 언어',description:'{total}개 언어: {full}개 완전 번역, {fallback}개 자동 대체 지원 • RTL 기본 지원.',close:'닫기',searchPlaceholder:'언어 이름으로 검색 (예: Français, English, 日本語)…',all:'전체',fullyTranslated:'완전 번역',europe:'유럽',asia:'아시아',middleEast:'중동 및 RTL',southAsia:'남아시아',africa:'아프리카',complete:'완전 번역',fallback:'영어 대체',noResults:'일치하는 언어가 없습니다:',reset:'검색 초기화',active:'활성:',completeStatus:'전체 번역',standardStatus:'표준 지원 • 영어 대체',fullCount:'완전 번역',fallbackCount:'대체 지원' },
  zh: { title:'选择语言',count:'种语言',description:'{total} 种语言：{full} 种完整翻译，{fallback} 种支持自动回退 • 原生支持 RTL。',close:'关闭',searchPlaceholder:'按语言名称搜索（例如 Français、English、日本語）…',all:'全部',fullyTranslated:'完整翻译',europe:'欧洲',asia:'亚洲',middleEast:'中东和 RTL',southAsia:'南亚',africa:'非洲',complete:'完整',fallback:'英语回退',noResults:'没有匹配的语言：',reset:'重置搜索',active:'当前：',completeStatus:'完整翻译',standardStatus:'标准支持 • 英语回退',fullCount:'完整翻译',fallbackCount:'回退支持' },
  ru: { title:'Выбрать язык',count:'языков',description:'{total} языка: {full} полностью переведены, {fallback} используют автоматический резервный перевод • Поддержка RTL.',close:'Закрыть',searchPlaceholder:'Поиск по названию языка (например, Français, English, 日本語)…',all:'Все',fullyTranslated:'Полный перевод',europe:'Европа',asia:'Азия',middleEast:'Ближний Восток и RTL',southAsia:'Южная Азия',africa:'Африка',complete:'Полный',fallback:'Резервный EN',noResults:'Нет языков по запросу',reset:'Сбросить поиск',active:'Активный:',completeStatus:'Полный перевод',standardStatus:'Стандартная поддержка • Резервный английский',fullCount:'полностью',fallbackCount:'с резервом' },
  hi: { title:'भाषा चुनें',count:'भाषाएँ',description:'{total} भाषाएँ: {full} पूर्ण अनुवाद और {fallback} में स्वचालित फ़ॉलबैक • मूल RTL समर्थन।',close:'बंद करें',searchPlaceholder:'भाषा के नाम से खोजें (जैसे Français, English, 日本語)…',all:'सभी',fullyTranslated:'पूर्ण अनुवाद',europe:'यूरोप',asia:'एशिया',middleEast:'मध्य पूर्व और RTL',southAsia:'दक्षिण एशिया',africa:'अफ़्रीका',complete:'पूर्ण',fallback:'अंग्रेज़ी फ़ॉलबैक',noResults:'इससे मेल खाने वाली भाषा नहीं:',reset:'खोज रीसेट करें',active:'सक्रिय:',completeStatus:'पूर्ण अनुवाद',standardStatus:'मानक समर्थन • अंग्रेज़ी फ़ॉलबैक',fullCount:'पूर्ण',fallbackCount:'फ़ॉलबैक' },
  nl: { title:'Taal kiezen',count:'talen',description:'{total} talen: {full} volledig vertaald en {fallback} met automatische terugval • Native RTL-ondersteuning.',close:'Sluiten',searchPlaceholder:'Zoek op taalnaam (bijv. Français, English, 日本語)…',all:'Alle',fullyTranslated:'Volledig vertaald',europe:'Europa',asia:'Azië',middleEast:'Midden-Oosten en RTL',southAsia:'Zuid-Azië',africa:'Afrika',complete:'Volledig',fallback:'EN-terugval',noResults:'Geen talen gevonden voor',reset:'Zoekopdracht wissen',active:'Actief:',completeStatus:'Volledige vertaling',standardStatus:'Standaardondersteuning • Engelse terugval',fullCount:'volledig',fallbackCount:'met terugval' },
  pl: { title:'Wybierz język',count:'języków',description:'{total} języki: {full} w pełni przetłumaczonych i {fallback} z automatycznym tłumaczeniem zastępczym • Natywna obsługa RTL.',close:'Zamknij',searchPlaceholder:'Szukaj według nazwy języka (np. Français, English, 日本語)…',all:'Wszystkie',fullyTranslated:'Pełne tłumaczenie',europe:'Europa',asia:'Azja',middleEast:'Bliski Wschód i RTL',southAsia:'Azja Południowa',africa:'Afryka',complete:'Pełne',fallback:'Zastępczy EN',noResults:'Brak języków pasujących do',reset:'Wyczyść wyszukiwanie',active:'Aktywny:',completeStatus:'Pełne tłumaczenie',standardStatus:'Standardowa obsługa • Zastępczy angielski',fullCount:'pełne',fallbackCount:'z zastępczym' },
  id: { title:'Pilih bahasa',count:'bahasa',description:'{total} bahasa: {full} diterjemahkan penuh dan {fallback} dengan dukungan fallback otomatis • Dukungan RTL bawaan.',close:'Tutup',searchPlaceholder:'Cari berdasarkan nama bahasa (mis. Français, English, 日本語)…',all:'Semua',fullyTranslated:'Terjemahan penuh',europe:'Eropa',asia:'Asia',middleEast:'Timur Tengah & RTL',southAsia:'Asia Selatan',africa:'Afrika',complete:'Lengkap',fallback:'Fallback EN',noResults:'Tidak ada bahasa yang cocok dengan',reset:'Atur ulang pencarian',active:'Aktif:',completeStatus:'Terjemahan penuh',standardStatus:'Dukungan standar • Fallback Inggris',fullCount:'penuh',fallbackCount:'fallback' },
};

export interface LanguageReviewUiLabels {
  verifiedBadge: string;
  awaitingReviewBadge: string;
  fallbackBadge: string;
  genSupportedBadge: string;
  verifiedTab: string;
  awaitingReviewTab: string;
  fallbackTab: string;
  rtlTab: string;
  verifiedStatus: string;
  awaitingReviewStatus: string;
  fallbackBannerTitle: string;
  fallbackBannerDesc: string;
  reviewBannerTitle: string;
  reviewBannerDesc: string;
  downloadReviewBtn: string;
  downloadedReviewMsg: string;
  switchLanguageBtn: string;
}

const REVIEW_UI_LABELS: Partial<Record<LocaleDataKey, LanguageReviewUiLabels>> & {
  en: LanguageReviewUiLabels;
  fr: LanguageReviewUiLabels;
} = {
  en: {
    verifiedBadge: 'Verified',
    awaitingReviewBadge: 'Complete · Needs review',
    fallbackBadge: 'EN fallback',
    genSupportedBadge: 'Generator language',
    verifiedTab: 'Verified',
    awaitingReviewTab: 'Awaiting native review',
    fallbackTab: 'EN fallback',
    rtlTab: 'RTL',
    verifiedStatus: 'Complete baseline · Native human review not recorded',
    awaitingReviewStatus: 'Complete translation · Awaiting native-speaker review',
    fallbackBannerTitle: 'English fallback active for this interface language',
    fallbackBannerDesc: 'This language keeps its regional identity and RTL layout where applicable, while interface labels fall back to English until a native-reviewed pack is added.',
    reviewBannerTitle: 'Native-speaker review status',
    reviewBannerDesc: 'Download a structured review pack with UI copy and generated name samples to audit accuracy and naturalness.',
    downloadReviewBtn: 'Download review sheet (.md)',
    downloadedReviewMsg: 'Review sheet downloaded',
    switchLanguageBtn: 'Change language',
  },
  fr: {
    verifiedBadge: 'Vérifiée',
    awaitingReviewBadge: 'Complète · Relecture requise',
    fallbackBadge: 'Repli EN',
    genSupportedBadge: 'Langue de génération',
    verifiedTab: 'Vérifiées',
    awaitingReviewTab: 'En attente de relecture',
    fallbackTab: 'Repli EN',
    rtlTab: 'RTL',
    verifiedStatus: 'Base complète · Relecture humaine native non enregistrée',
    awaitingReviewStatus: 'Traduction complète · En attente de relecture native',
    fallbackBannerTitle: 'Repli anglais actif pour cette langue d’interface',
    fallbackBannerDesc: 'Cette langue conserve sa direction (RTL/LTR) et son identité, tandis que les libellés d’interface s’affichent en anglais en attendant un pack relu.',
    reviewBannerTitle: 'Statut de relecture native',
    reviewBannerDesc: 'Téléchargez une fiche structurée contenant les libellés d’interface et des exemples générés pour vérifier la qualité linguistique.',
    downloadReviewBtn: 'Télécharger la fiche de relecture (.md)',
    downloadedReviewMsg: 'Fiche téléchargée',
    switchLanguageBtn: 'Changer de langue',
  },
  es: {
    verifiedBadge: 'Verificado',
    awaitingReviewBadge: 'Completa · Por revisar',
    fallbackBadge: 'Respaldo EN',
    genSupportedBadge: 'Idioma de generación',
    verifiedTab: 'Verificados',
    awaitingReviewTab: 'Pendiente de revisión nativa',
    fallbackTab: 'Respaldo EN',
    rtlTab: 'RTL',
    verifiedStatus: 'Traducción verificada por hablantes nativos',
    awaitingReviewStatus: 'Traducción completa · Pendiente de revisión nativa',
    fallbackBannerTitle: 'Respaldo en inglés activo para este idioma',
    fallbackBannerDesc: 'Este idioma conserva su dirección de lectura (RTL/LTR), mientras que la interfaz usa inglés hasta contar con un paquete revisado.',
    reviewBannerTitle: 'Estado de revisión nativa',
    reviewBannerDesc: 'Descarga una hoja estructurada con textos de la interfaz y muestras generadas para revisar naturalidad y precisión.',
    downloadReviewBtn: 'Descargar hoja de revisión (.md)',
    downloadedReviewMsg: 'Hoja descargada',
    switchLanguageBtn: 'Cambiar idioma',
  },
  de: {
    verifiedBadge: 'Geprüft',
    awaitingReviewBadge: 'Vollständig · Prüfung offen',
    fallbackBadge: 'EN-Fallback',
    genSupportedBadge: 'Generierungssprache',
    verifiedTab: 'Geprüft',
    awaitingReviewTab: 'Muttersprachliche Prüfung offen',
    fallbackTab: 'EN-Fallback',
    rtlTab: 'RTL',
    verifiedStatus: 'Muttersprachlich geprüfte Übersetzung',
    awaitingReviewStatus: 'Vollständig übersetzt · Muttersprachliche Prüfung steht aus',
    fallbackBannerTitle: 'Englischer Fallback für diese Oberflächensprache aktiv',
    fallbackBannerDesc: 'Leserichtung (RTL/LTR) bleibt erhalten; Oberflächentexte nutzen Englisch, bis eine geprüfte Übersetzung vorliegt.',
    reviewBannerTitle: 'Status der muttersprachlichen Prüfung',
    reviewBannerDesc: 'Lade eine strukturierte Prüfvorlage mit UI-Texten und Beispielnamen herunter.',
    downloadReviewBtn: 'Prüfbogen herunterladen (.md)',
    downloadedReviewMsg: 'Prüfbogen heruntergeladen',
    switchLanguageBtn: 'Sprache ändern',
  },
  ar: {
    verifiedBadge: 'موثّقة',
    awaitingReviewBadge: 'مكتملة · بانتظار المراجعة',
    fallbackBadge: 'بديل إنجليزي',
    genSupportedBadge: 'لغة توليد مدعومة',
    verifiedTab: 'موثّقة',
    awaitingReviewTab: 'بانتظار مراجعة ناطقين',
    fallbackTab: 'بديل إنجليزي',
    rtlTab: 'RTL',
    verifiedStatus: 'ترجمة مراجَعة من ناطقين أصليين',
    awaitingReviewStatus: 'ترجمة مكتملة · بانتظار مراجعة ناطق أصلي',
    fallbackBannerTitle: 'الواجهة الإنجليزية الاحتياطية مفعّلة لهذه اللغة',
    fallbackBannerDesc: 'تحافظ هذه اللغة على اتجاه الكتابة (من اليمين إلى اليسار عند الحاجة)، بينما تُعرض نصوص الواجهة بالإنجليزية لحين توفّر ترجمة مراجَعة.',
    reviewBannerTitle: 'حالة المراجعة اللغوية',
    reviewBannerDesc: 'نزّل ورقة مراجعة منظّمة تتضمن نصوص الواجهة وعينات من الأسماء المولّدة للتدقيق اللغوي.',
    downloadReviewBtn: 'تنزيل ورقة المراجعة (.md)',
    downloadedReviewMsg: 'تم تنزيل ورقة المراجعة',
    switchLanguageBtn: 'تغيير اللغة',
  },
  ja: {
    verifiedBadge: '検証済み',
    awaitingReviewBadge: '翻訳完了・査読待ち',
    fallbackBadge: '英語フォールバック',
    genSupportedBadge: '生成言語対応',
    verifiedTab: '検証済み',
    awaitingReviewTab: 'ネイティブ査読待ち',
    fallbackTab: '英語フォールバック',
    rtlTab: 'RTL',
    verifiedStatus: 'ネイティブ査読済みの翻訳',
    awaitingReviewStatus: 'UI翻訳完了・ネイティブ話者による査読待ち',
    fallbackBannerTitle: 'この表示言語では英語フォールバックを使用中です',
    fallbackBannerDesc: '文字方向（RTL/LTR）を維持しつつ、ネイティブ査読済みパックが追加されるまでUI文言は英語で表示されます。',
    reviewBannerTitle: 'ネイティブ査読ステータス',
    reviewBannerDesc: 'UI文言と生成サンプル名を含む査読用シート（Markdown）をダウンロードできます。',
    downloadReviewBtn: '査読シートをダウンロード (.md)',
    downloadedReviewMsg: '査読シートをダウンロードしました',
    switchLanguageBtn: '言語を変更',
  },
  ko: {
    verifiedBadge: '검증됨',
    awaitingReviewBadge: '번역 완료 · 검수 대기',
    fallbackBadge: '영어 대체',
    genSupportedBadge: '생성 언어 지원',
    verifiedTab: '검증됨',
    awaitingReviewTab: '원어민 검수 대기',
    fallbackTab: '영어 대체',
    rtlTab: 'RTL',
    verifiedStatus: '원어민 검수가 완료된 번역',
    awaitingReviewStatus: '전체 번역 완료 · 원어민 검수 대기 중',
    fallbackBannerTitle: '이 인터페이스 언어는 영어 대체 표시 중입니다',
    fallbackBannerDesc: '읽기 방향(RTL/LTR)은 유지되며 검수된 번역 팩이 추가될 때까지 UI 문구는 영어로 표시됩니다.',
    reviewBannerTitle: '원어민 검수 상태',
    reviewBannerDesc: 'UI 문구와 생성 이름 샘플이 포함된 검수 시트를 다운로드할 수 있습니다.',
    downloadReviewBtn: '검수 시트 다운로드 (.md)',
    downloadedReviewMsg: '검수 시트를 다운로드했습니다',
    switchLanguageBtn: '언어 변경',
  },
  zh: {
    verifiedBadge: '已审校',
    awaitingReviewBadge: '完整翻译 · 待审校',
    fallbackBadge: '英语回退',
    genSupportedBadge: '生成语言支持',
    verifiedTab: '已审校',
    awaitingReviewTab: '待母语审校',
    fallbackTab: '英语回退',
    rtlTab: 'RTL',
    verifiedStatus: '已通过母语者审校的翻译',
    awaitingReviewStatus: '完整界面翻译 · 等待母语者审校',
    fallbackBannerTitle: '当前界面语言正使用英语回退',
    fallbackBannerDesc: '在保留语言排版方向（如 RTL）的同时，界面文案暂以英语显示，直至补充经审校的完整语言包。',
    reviewBannerTitle: '母语审校状态',
    reviewBannerDesc: '可下载包含界面文案与生成名称示例的审校清单（Markdown）进行核对。',
    downloadReviewBtn: '下载审校清单 (.md)',
    downloadedReviewMsg: '审校清单已下载',
    switchLanguageBtn: '切换语言',
  },
  ru: {
    verifiedBadge: 'Проверено',
    awaitingReviewBadge: 'Полный · ждёт проверки',
    fallbackBadge: 'Резервный EN',
    genSupportedBadge: 'Язык генерации',
    verifiedTab: 'Проверенные',
    awaitingReviewTab: 'Ожидают проверки носителем',
    fallbackTab: 'Резервный EN',
    rtlTab: 'RTL',
    verifiedStatus: 'Перевод проверен носителями языка',
    awaitingReviewStatus: 'Полный перевод · ожидает проверки носителем языка',
    fallbackBannerTitle: 'Для этого языка используется резервный английский интерфейс',
    fallbackBannerDesc: 'Направление письма (RTL/LTR) сохраняется, а тексты интерфейса показываются на английском до проверки перевода.',
    reviewBannerTitle: 'Статус лингвистической проверки',
    reviewBannerDesc: 'Скачайте структурированный лист проверки с интерфейсом и примерами генерации.',
    downloadReviewBtn: 'Скачать лист проверки (.md)',
    downloadedReviewMsg: 'Лист проверки скачан',
    switchLanguageBtn: 'Сменить язык',
  },
  it: {
    verifiedBadge: 'Verificata',
    awaitingReviewBadge: 'Completa · Da revisionare',
    fallbackBadge: 'Fallback EN',
    genSupportedBadge: 'Lingua di generazione',
    verifiedTab: 'Verificate',
    awaitingReviewTab: 'In attesa di revisione nativa',
    fallbackTab: 'Fallback EN',
    rtlTab: 'RTL',
    verifiedStatus: 'Traduzione verificata da madrelingua',
    awaitingReviewStatus: 'Traduzione completa · In attesa di revisione madrelingua',
    fallbackBannerTitle: 'Fallback in inglese attivo per questa lingua',
    fallbackBannerDesc: 'La direzione di lettura (RTL/LTR) viene mantenuta, mentre l’interfaccia usa l’inglese fino al completamento della revisione.',
    reviewBannerTitle: 'Stato della revisione madrelingua',
    reviewBannerDesc: 'Scarica una scheda strutturata con i testi dell’interfaccia ed esempi generati per verificarne naturalezza e precisione.',
    downloadReviewBtn: 'Scarica scheda di revisione (.md)',
    downloadedReviewMsg: 'Scheda scaricata',
    switchLanguageBtn: 'Cambia lingua',
  },
  pt: {
    verifiedBadge: 'Verificado',
    awaitingReviewBadge: 'Completa · Aguardando revisão',
    fallbackBadge: 'Fallback EN',
    genSupportedBadge: 'Idioma de geração',
    verifiedTab: 'Verificados',
    awaitingReviewTab: 'Aguardando revisão nativa',
    fallbackTab: 'Fallback EN',
    rtlTab: 'RTL',
    verifiedStatus: 'Tradução verificada por falantes nativos',
    awaitingReviewStatus: 'Tradução completa · Aguardando revisão nativa',
    fallbackBannerTitle: 'Fallback em inglês ativo para este idioma',
    fallbackBannerDesc: 'O idioma mantém sua direção de leitura (RTL/LTR), enquanto a interface exibe textos em inglês até receber revisão nativa.',
    reviewBannerTitle: 'Status da revisão nativa',
    reviewBannerDesc: 'Baixe uma ficha estruturada com textos da interface e exemplos gerados para avaliar precisão e naturalidade.',
    downloadReviewBtn: 'Baixar ficha de revisão (.md)',
    downloadedReviewMsg: 'Ficha baixada',
    switchLanguageBtn: 'Alterar idioma',
  },
  tr: {
    verifiedBadge: 'Doğrulandı',
    awaitingReviewBadge: 'Tamamlandı · İnceleme bekliyor',
    fallbackBadge: 'İngilizce yedek',
    genSupportedBadge: 'Üretim dili',
    verifiedTab: 'Doğrulananlar',
    awaitingReviewTab: 'Ana dil incelemesi bekliyor',
    fallbackTab: 'İngilizce yedek',
    rtlTab: 'RTL',
    verifiedStatus: 'Ana dil konuşurlarınca doğrulanmış çeviri',
    awaitingReviewStatus: 'Tam çeviri · Ana dil incelemesi bekleniyor',
    fallbackBannerTitle: 'Bu arayüz dili için İngilizce yedek etkin',
    fallbackBannerDesc: 'Okuma yönü (RTL/LTR) korunurken, gözden geçirilmiş paket eklenene kadar arayüz metinleri İngilizce gösterilir.',
    reviewBannerTitle: 'Ana dil inceleme durumu',
    reviewBannerDesc: 'Doğallık ve doğruluk kontrolü için arayüz metinlerini ve örnek adları içeren inceleme belgesini indirin.',
    downloadReviewBtn: 'İnceleme formunu indir (.md)',
    downloadedReviewMsg: 'İnceleme formu indirildi',
    switchLanguageBtn: 'Dili değiştir',
  },
  hi: {
    verifiedBadge: 'सत्यापित',
    awaitingReviewBadge: 'पूर्ण · समीक्षा शेष',
    fallbackBadge: 'अंग्रेज़ी फ़ॉलबैक',
    genSupportedBadge: 'निर्माण भाषा',
    verifiedTab: 'सत्यापित',
    awaitingReviewTab: 'मातृभाषी समीक्षा की प्रतीक्षा',
    fallbackTab: 'अंग्रेज़ी फ़ॉलबैक',
    rtlTab: 'RTL',
    verifiedStatus: 'मातृभाषियों द्वारा सत्यापित अनुवाद',
    awaitingReviewStatus: 'पूर्ण अनुवाद · मातृभाषी समीक्षा लंबित',
    fallbackBannerTitle: 'इस इंटरफ़ेस भाषा के लिए अंग्रेज़ी फ़ॉलबैक सक्रिय है',
    fallbackBannerDesc: 'पठनीय दिशा (RTL/LTR) सुरक्षित रहती है, और समीक्षित पैक जुड़ने तक UI लेबल अंग्रेज़ी में दिखते हैं।',
    reviewBannerTitle: 'मातृभाषी समीक्षा स्थिति',
    reviewBannerDesc: 'सटीकता और स्वाभाविकता जांचने के लिए UI पाठ और नमूना नामों वाली समीक्षा शीट डाउनलोड करें।',
    downloadReviewBtn: 'समीक्षा शीट डाउनलोड करें (.md)',
    downloadedReviewMsg: 'समीक्षा शीट डाउनलोड हुई',
    switchLanguageBtn: 'भाषा बदलें',
  },
  nl: {
    verifiedBadge: 'Geverifieerd',
    awaitingReviewBadge: 'Volledig · Review vereist',
    fallbackBadge: 'EN-terugval',
    genSupportedBadge: 'Generatietaal',
    verifiedTab: 'Geverifieerd',
    awaitingReviewTab: 'Wacht op moedertaalreview',
    fallbackTab: 'EN-terugval',
    rtlTab: 'RTL',
    verifiedStatus: 'Door moedertaalsprekers gecontroleerde vertaling',
    awaitingReviewStatus: 'Volledige vertaling · Wacht op controle door moedertaalspreker',
    fallbackBannerTitle: 'Engelse terugval actief voor deze interfacetaal',
    fallbackBannerDesc: 'De leesrichting (RTL/LTR) blijft behouden, terwijl interfacelabels in het Engels worden getoond tot een nagekeken pakket beschikbaar is.',
    reviewBannerTitle: 'Status moedertaalcontrole',
    reviewBannerDesc: 'Download een overzichtelijk controlebestand met UI-teksten en voorbeeldnamen.',
    downloadReviewBtn: 'Controleblad downloaden (.md)',
    downloadedReviewMsg: 'Controleblad gedownload',
    switchLanguageBtn: 'Taal wijzigen',
  },
  pl: {
    verifiedBadge: 'Zweryfikowano',
    awaitingReviewBadge: 'Pełny · Do przeglądu',
    fallbackBadge: 'Zastępczy EN',
    genSupportedBadge: 'Język generowania',
    verifiedTab: 'Zweryfikowane',
    awaitingReviewTab: 'Oczekuje na weryfikację natywną',
    fallbackTab: 'Zastępczy EN',
    rtlTab: 'RTL',
    verifiedStatus: 'Tłumaczenie zweryfikowane przez native speakerów',
    awaitingReviewStatus: 'Pełne tłumaczenie · Oczekuje na korektę native speakera',
    fallbackBannerTitle: 'Dla tego języka aktywny jest zastępczy interfejs angielski',
    fallbackBannerDesc: 'Kierunek pisma (RTL/LTR) jest zachowany, a etykiety interfejsu wyświetlają się po angielsku do czasu weryfikacji pakietu.',
    reviewBannerTitle: 'Status korekty językowej',
    reviewBannerDesc: 'Pobierz uporządkowany arkusz z tekstami interfejsu i próbkami wygenerowanych nazw.',
    downloadReviewBtn: 'Pobierz arkusz weryfikacji (.md)',
    downloadedReviewMsg: 'Pobrano arkusz weryfikacji',
    switchLanguageBtn: 'Zmień język',
  },
  id: {
    verifiedBadge: 'Terverifikasi',
    awaitingReviewBadge: 'Lengkap · Perlu tinjauan',
    fallbackBadge: 'Fallback EN',
    genSupportedBadge: 'Bahasa generasi',
    verifiedTab: 'Terverifikasi',
    awaitingReviewTab: 'Menunggu tinjauan penutur asli',
    fallbackTab: 'Fallback EN',
    rtlTab: 'RTL',
    verifiedStatus: 'Terjemahan diverifikasi oleh penutur asli',
    awaitingReviewStatus: 'Terjemahan lengkap · Menunggu tinjauan penutur asli',
    fallbackBannerTitle: 'Fallback bahasa Inggris aktif untuk bahasa antarmuka ini',
    fallbackBannerDesc: 'Arah penulisan (RTL/LTR) tetap dipertahankan sementara label antarmuka memakai bahasa Inggris hingga paket terjemahan tersedia.',
    reviewBannerTitle: 'Status tinjauan penutur asli',
    reviewBannerDesc: 'Unduh lembar tinjauan terstruktur berisi teks antarmuka dan contoh nama.',
    downloadReviewBtn: 'Unduh lembar tinjauan (.md)',
    downloadedReviewMsg: 'Lembar tinjauan diunduh',
    switchLanguageBtn: 'Ubah bahasa',
  },
};

export function getLanguageReviewUiLabels(language: LanguageCode): LanguageReviewUiLabels {
  const key = canonicalLanguage(resolveCanonicalLocale(language));
  return REVIEW_UI_LABELS[key] || REVIEW_UI_LABELS.en;
}

export function getLanguageModalLabels(language: LanguageCode): LanguageModalLabels {
  const key = canonicalLanguage(resolveCanonicalLocale(language));
  return LABELS[key] || LABELS.en!;
}

/**
 * Fills the language-count sentence. Older languages store the counts as literal numbers
 * (82 / 25 / 57); newer ones use {total}, {full} and {fallback} placeholders. Both are supported so the
 * text always matches the real number of languages.
 */
export function formatLanguageModalDescription(description: string, total: number, full: number): string {
  const fallback = total - full;
  return description
    .replace(/\{total\}/g, String(total))
    .replace(/\{full\}/g, String(full))
    .replace(/\{fallback\}/g, String(fallback))
    .replace(/\b82\b/, String(total))
    .replace(/\b25\b/, String(full))
    .replace(/\b57\b/, String(fallback));
}

