import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { useGeneratorLocalization } from '../hooks/useGeneratorLocalization';
import {
  ChevronDown,
  Check,
  ArrowLeft,
  ShieldAlert,
  Info,
  Star,
  Copy,
  Scale,
  Globe,
  CheckCircle2,
  Sparkles,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';
import { GeneratorControl } from '../components/GeneratorControl';
import { NameCard } from '../components/NameCard';
import { NoteModal } from '../components/NoteModal';
import { GeneratorGlyph } from '../components/GeneratorGlyph';
const CompareModal = lazy(() =>
  import('../components/CompareModal').then((module) => ({ default: module.CompareModal }))
);
import { GENERATORS_METADATA, ALL_GENERATORS_LIST } from '../data/generators';
import { generateNames } from '../services/generatorEngine';
import { findSavedEntry, getTopRatedNamesByCategory, subscribeToStorage } from '../services/storage';
import {
  FormatOption,
  GenderOption,
  GeneratedName,
  GeneratorId,
  GenLanguageCode,
  LengthOption,
  SavedNameEntry,
} from '../types';
import type { ContextualParams, GenerationMethod } from '../engine';
import { getAppSettings, getLocalizedGenLanguages, resolveGenerationLanguage, subscribeToSettings } from '../services/settings';
import {
  getCategoryLanguageCompatibility,
  getCompatibilitySuggestedLabel,
  getGeneratorCompatibilityAssessment,
  type CompatibilityLevel,
} from '../services/languageCompatibility';
import { getLocalizedStyleLabel } from '../i18n/styleLabels';
import { getLocalizedEditorialMeta } from '../i18n/localizedGeneratorMeta';
import { copyToClipboard } from '../utils/clipboard';
import { getTextDirection } from '../utils/locale';
import { getSeedCopy } from '../i18n/moduleLabels';
import { getNameIntelligenceLabels } from '../i18n/nameIntelligenceLabels';
import { getEnhancementsLabels } from '../i18n/enhancementsLabels';
import { canonicalLanguage as toDataKey, resolveCanonicalLocale } from '../i18n/localeRegistry';

const CompleteNameAnalysisModal = lazy(() =>
  import('../components/CompleteNameAnalysisModal').then((module) => ({
    default: module.CompleteNameAnalysisModal,
  }))
);

interface GeneratorDetailViewProps {
  generatorId: GeneratorId;
  onNavigate: (view: string, genId?: GeneratorId) => void;
}

export const GeneratorDetailView: React.FC<GeneratorDetailViewProps> = ({
  generatorId,
  onNavigate,
}) => {
  const {
    title: getLocalizedGeneratorTitle,
    shortTitle: getLocalizedGeneratorShortTitle,
    description: getLocalizedGeneratorDescription,
  } = useGeneratorLocalization();
  const sourceMeta = GENERATORS_METADATA[generatorId] || GENERATORS_METADATA.fantasy;
  const settings = getAppSettings();
  const [language, setLanguage] = useState(settings.language);
  const canonicalLanguage = resolveCanonicalLocale(language);
  const dataLang = toDataKey(canonicalLanguage);
  const localizedTitle = getLocalizedGeneratorTitle(generatorId, canonicalLanguage, sourceMeta.title);
  const localizedShortTitle = getLocalizedGeneratorShortTitle(generatorId, canonicalLanguage, sourceMeta.shortTitle);
  const meta = getLocalizedEditorialMeta(sourceMeta, canonicalLanguage, localizedShortTitle);
  const localizedDescription = getLocalizedGeneratorDescription(sourceMeta, canonicalLanguage);

  useEffect(() => subscribeToSettings((next) => setLanguage(next.language)), []);

  const ui: Record<string, Record<string, string>> = {
    en: { back: 'Back to catalog', proposals: 'names generated', inspired: 'Inspired by:', tip: 'Tip: Press', tipEnd: 'to forge a new batch instantly.', leaderboard: 'Independent Leaderboard', bestNames: 'Your Top Rated Names', leaderboardDesc: 'Ranked strictly by your 1–5 star ratings for this category.', ratedCount: 'rated suggestion(s)', stars: 'stars', copied: 'Copied', copy: 'Copy', noRatings: 'No ratings yet for', noRatingsDesc: 'Rate the names above to build your personal leaderboard for this generator.', advantages: 'Key Advantages', limits: 'Points to Consider', explore: 'Explore other categories' },
    fr: { back: 'Retour au catalogue', proposals: 'propositions façonnées', inspired: 'Inspiré de :', tip: 'Astuce : appuyez sur', tipEnd: 'pour forger un nouveau lot instantanément.', leaderboard: 'Palmarès indépendant', bestNames: 'Vos meilleurs noms évalués', leaderboardDesc: 'Classement basé sur vos notes de 1 à 5 étoiles pour cette catégorie.', ratedCount: 'proposition(s) notée(s)', stars: 'étoiles', copied: 'Copié', copy: 'Copier', noRatings: 'Pas encore d’évaluation pour', noRatingsDesc: 'Attribuez des étoiles aux noms générés ci-dessus pour bâtir votre palmarès personnel.', advantages: 'Avantages clés', limits: 'Points de vigilance', explore: 'Explorer d’autres catégories' },
    ar: { back: 'العودة إلى الفهرس', proposals: 'أسماء تم إنشاؤها', inspired: 'مستوحى من:', tip: 'نصيحة: اضغط على', tipEnd: 'لإنشاء مجموعة جديدة فورًا.', leaderboard: 'قائمة التقييم المستقلة', bestNames: 'الأسماء الأعلى تقييمًا', leaderboardDesc: 'ترتيب وفق تقييماتك من نجمة إلى خمس نجوم لهذه الفئة.', ratedCount: 'اقتراحات مقيّمة', stars: 'نجوم', copied: 'تم النسخ', copy: 'نسخ', noRatings: 'لا توجد تقييمات بعد لـ', noRatingsDesc: 'قيّم الأسماء أعلاه لبناء قائمتك الشخصية لهذا المولد.', advantages: 'المزايا الرئيسية', limits: 'نقاط يجب مراعاتها', explore: 'استكشف فئات أخرى' },
    es: { back: 'Volver al catálogo', proposals: 'nombres generados', inspired: 'Inspirado en:', tip: 'Consejo: pulsa', tipEnd: 'para crear un lote nuevo al instante.', leaderboard: 'Clasificación independiente', bestNames: 'Tus nombres mejor valorados', leaderboardDesc: 'Clasificación basada en tus valoraciones de 1 a 5 estrellas para esta categoría.', ratedCount: 'propuesta(s) valorada(s)', stars: 'estrellas', copied: 'Copiado', copy: 'Copiar', noRatings: 'Aún no hay valoraciones para', noRatingsDesc: 'Valora los nombres anteriores para crear tu clasificación personal.', advantages: 'Ventajas principales', limits: 'Aspectos a tener en cuenta', explore: 'Explorar otras categorías' },
    de: { back: 'Zurück zum Katalog', proposals: 'generierte Namen', inspired: 'Inspiriert von:', tip: 'Tipp: Drücke', tipEnd: ', um sofort einen neuen Stapel zu erstellen.', leaderboard: 'Unabhängige Rangliste', bestNames: 'Deine bestbewerteten Namen', leaderboardDesc: 'Rangliste anhand deiner Bewertungen von 1 bis 5 Sternen für diese Kategorie.', ratedCount: 'bewertete Vorschläge', stars: 'Sterne', copied: 'Kopiert', copy: 'Kopieren', noRatings: 'Noch keine Bewertungen für', noRatingsDesc: 'Bewerte die Namen oben, um deine persönliche Rangliste aufzubauen.', advantages: 'Wichtige Vorteile', limits: 'Zu beachten', explore: 'Weitere Kategorien entdecken' },
    it: { back: 'Torna al catalogo', proposals: 'nomi generati', inspired: 'Ispirato da:', tip: 'Suggerimento: premi', tipEnd: 'per creare subito un nuovo lotto.', leaderboard: 'Classifica indipendente', bestNames: 'I tuoi nomi più votati', leaderboardDesc: 'Classifica basata sulle tue valutazioni da 1 a 5 stelle per questa categoria.', ratedCount: 'proposta/e valutata/e', stars: 'stelle', copied: 'Copiato', copy: 'Copia', noRatings: 'Ancora nessuna valutazione per', noRatingsDesc: 'Valuta i nomi qui sopra per creare la tua classifica personale.', advantages: 'Vantaggi principali', limits: 'Aspetti da considerare', explore: 'Esplora altre categorie' },
    pt: { back: 'Voltar ao catálogo', proposals: 'nomes gerados', inspired: 'Inspirado em:', tip: 'Dica: pressione', tipEnd: 'para criar um novo lote instantaneamente.', leaderboard: 'Classificação independente', bestNames: 'Seus nomes mais bem avaliados', leaderboardDesc: 'Classificação baseada nas suas avaliações de 1 a 5 estrelas nesta categoria.', ratedCount: 'sugestão(ões) avaliada(s)', stars: 'estrelas', copied: 'Copiado', copy: 'Copiar', noRatings: 'Ainda sem avaliações para', noRatingsDesc: 'Avalie os nomes acima para criar sua classificação pessoal.', advantages: 'Principais vantagens', limits: 'Pontos de atenção', explore: 'Explorar outras categorias' },
    tr: { back: 'Kataloğa dön', proposals: 'oluşturulan ad', inspired: 'Şundan ilham aldı:', tip: 'İpucu: Yeni bir liste oluşturmak için', tipEnd: 'tuşuna basın.', leaderboard: 'Bağımsız Sıralama', bestNames: 'En yüksek puanlı adlarınız', leaderboardDesc: 'Bu kategori için 1–5 yıldız puanlarınıza göre sıralanır.', ratedCount: 'puanlanan öneri', stars: 'yıldız', copied: 'Kopyalandı', copy: 'Kopyala', noRatings: 'Henüz puan yok:', noRatingsDesc: 'Kişisel sıralamanızı oluşturmak için yukarıdaki adları puanlayın.', advantages: 'Temel avantajlar', limits: 'Dikkat edilmesi gerekenler', explore: 'Diğer kategorileri keşfet' },
    ja: { back: 'カタログに戻る', proposals: '生成された名前', inspired: '着想元：', tip: 'ヒント：', tipEnd: 'キーを押すとすぐに新しい候補を生成できます。', leaderboard: '独立ランキング', bestNames: '高評価の名前', leaderboardDesc: 'このカテゴリでの1〜5つ星評価に基づくランキングです。', ratedCount: '件の評価済み候補', stars: 'つ星', copied: 'コピー済み', copy: 'コピー', noRatings: 'まだ評価がありません：', noRatingsDesc: '上の名前を評価して、自分だけのランキングを作成しましょう。', advantages: '主なメリット', limits: '注意点', explore: 'ほかのカテゴリを探す' },
    ko: { back: '카탈로그로 돌아가기', proposals: '생성된 이름', inspired: '영감 출처:', tip: '팁: ', tipEnd: ' 키를 누르면 새 목록을 바로 생성합니다.', leaderboard: '독립 순위표', bestNames: '최고 평점 이름', leaderboardDesc: '이 카테고리의 1~5점 별점 평가를 기준으로 합니다.', ratedCount: '개 평가된 제안', stars: '개 별', copied: '복사됨', copy: '복사', noRatings: '아직 평가가 없습니다:', noRatingsDesc: '위의 이름에 별점을 주어 개인 순위표를 만들어 보세요.', advantages: '주요 장점', limits: '유의 사항', explore: '다른 카테고리 둘러보기' },
    zh: { back: '返回目录', proposals: '已生成的名称', inspired: '灵感来源：', tip: '提示：按下', tipEnd: '即可立即生成新的一批。', leaderboard: '独立排行榜', bestNames: '评分最高的名称', leaderboardDesc: '严格按此类别的 1–5 星评分排序。', ratedCount: '条已评分建议', stars: '星', copied: '已复制', copy: '复制', noRatings: '暂无评分：', noRatingsDesc: '为上方名称评分，建立此生成器的个人排行榜。', advantages: '主要优势', limits: '注意事项', explore: '探索其他类别' },
    ru: { back: 'Назад в каталог', proposals: 'сгенерированных имён', inspired: 'Вдохновлено:', tip: 'Совет: нажмите', tipEnd: ', чтобы создать новую подборку.', leaderboard: 'Независимый рейтинг', bestNames: 'Лучшие имена по оценкам', leaderboardDesc: 'Сортировка по вашим оценкам от 1 до 5 звёзд.', ratedCount: 'оценённых предложений', stars: 'звёзд', copied: 'Скопировано', copy: 'Копировать', noRatings: 'Пока нет оценок для', noRatingsDesc: 'Оцените имена выше, чтобы создать личный рейтинг.', advantages: 'Преимущества', limits: 'Что учесть', explore: 'Другие категории' },
    hi: { back: 'कैटलॉग पर वापस जाएँ', proposals: 'बनाए गए नाम', inspired: 'प्रेरणा स्रोत:', tip: 'सुझाव: दबाएँ', tipEnd: ' और तुरंत नए नाम बनाएँ।', leaderboard: 'स्वतंत्र रैंकिंग', bestNames: 'सबसे अधिक रेट किए गए नाम', leaderboardDesc: 'इस श्रेणी में आपकी 1–5 स्टार रेटिंग के आधार पर।', ratedCount: 'रेट किए गए सुझाव', stars: 'स्टार', copied: 'कॉपी हुआ', copy: 'कॉपी करें', noRatings: 'अभी रेटिंग नहीं है:', noRatingsDesc: 'अपनी व्यक्तिगत रैंकिंग बनाने के लिए ऊपर के नामों को रेट करें।', advantages: 'मुख्य लाभ', limits: 'ध्यान देने योग्य बातें', explore: 'अन्य श्रेणियाँ देखें' },
    nl: { back: 'Terug naar catalogus', proposals: 'gegenereerde namen', inspired: 'Geïnspireerd door:', tip: 'Tip: druk op', tipEnd: ' om direct een nieuwe batch te maken.', leaderboard: 'Onafhankelijke ranglijst', bestNames: 'Best beoordeelde namen', leaderboardDesc: 'Gerangschikt op jouw beoordelingen van 1–5 sterren.', ratedCount: 'beoordeelde suggesties', stars: 'sterren', copied: 'Gekopieerd', copy: 'Kopiëren', noRatings: 'Nog geen beoordelingen voor', noRatingsDesc: 'Beoordeel de namen hierboven om je persoonlijke ranglijst op te bouwen.', advantages: 'Belangrijkste voordelen', limits: 'Aandachtspunten', explore: 'Andere categorieën bekijken' },
    pl: { back: 'Wróć do katalogu', proposals: 'wygenerowanych nazw', inspired: 'Inspiracja:', tip: 'Wskazówka: naciśnij', tipEnd: ', aby natychmiast utworzyć nowy zestaw.', leaderboard: 'Niezależny ranking', bestNames: 'Najwyżej oceniane nazwy', leaderboardDesc: 'Ranking według ocen od 1 do 5 gwiazdek w tej kategorii.', ratedCount: 'ocenionych propozycji', stars: 'gwiazdek', copied: 'Skopiowano', copy: 'Kopiuj', noRatings: 'Brak ocen dla', noRatingsDesc: 'Oceń powyższe nazwy, aby utworzyć własny ranking.', advantages: 'Najważniejsze zalety', limits: 'Warto rozważyć', explore: 'Poznaj inne kategorie' },
    sv: { back: 'Tillbaka till katalogen', proposals: 'genererade namn', inspired: 'Inspirerad av:', tip: 'Tips: tryck på', tipEnd: ' för att skapa en ny omgång direkt.', leaderboard: 'Oberoende topplista', bestNames: 'Högst betygsatta namn', leaderboardDesc: 'Sorterat efter dina betyg på 1–5 stjärnor.', ratedCount: 'betygsatta förslag', stars: 'stjärnor', copied: 'Kopierat', copy: 'Kopiera', noRatings: 'Inga betyg ännu för', noRatingsDesc: 'Betygsätt namnen ovan för att skapa din personliga topplista.', advantages: 'Viktiga fördelar', limits: 'Att tänka på', explore: 'Utforska fler kategorier' },
    vi: { back: 'Quay lại danh mục', proposals: 'tên đã tạo', inspired: 'Lấy cảm hứng từ:', tip: 'Mẹo: nhấn', tipEnd: ' để tạo ngay một danh sách mới.', leaderboard: 'Bảng xếp hạng độc lập', bestNames: 'Tên được đánh giá cao nhất', leaderboardDesc: 'Xếp hạng theo đánh giá 1–5 sao của bạn.', ratedCount: 'gợi ý đã đánh giá', stars: 'sao', copied: 'Đã sao chép', copy: 'Sao chép', noRatings: 'Chưa có đánh giá cho', noRatingsDesc: 'Đánh giá tên phía trên để tạo bảng xếp hạng riêng.', advantages: 'Ưu điểm chính', limits: 'Điểm cần cân nhắc', explore: 'Khám phá danh mục khác' },
    id: { back: 'Kembali ke katalog', proposals: 'nama dihasilkan', inspired: 'Terinspirasi oleh:', tip: 'Tips: tekan', tipEnd: ' untuk membuat kumpulan baru seketika.', leaderboard: 'Peringkat independen', bestNames: 'Nama dengan nilai tertinggi', leaderboardDesc: 'Diurutkan berdasarkan penilaian 1–5 bintang Anda.', ratedCount: 'saran dinilai', stars: 'bintang', copied: 'Disalin', copy: 'Salin', noRatings: 'Belum ada penilaian untuk', noRatingsDesc: 'Nilai nama di atas untuk membuat peringkat pribadi.', advantages: 'Keunggulan utama', limits: 'Hal yang perlu dipertimbangkan', explore: 'Jelajahi kategori lain' },
    th: { back: 'กลับไปยังแค็ตตาล็อก', proposals: 'ชื่อที่สร้างแล้ว', inspired: 'แรงบันดาลใจจาก:', tip: 'เคล็ดลับ: กด', tipEnd: ' เพื่อสร้างชุดใหม่ทันที', leaderboard: 'อันดับอิสระ', bestNames: 'ชื่อที่ได้คะแนนสูงสุด', leaderboardDesc: 'จัดอันดับจากคะแนน 1–5 ดาวของคุณในหมวดนี้', ratedCount: 'ข้อเสนอที่ให้คะแนนแล้ว', stars: 'ดาว', copied: 'คัดลอกแล้ว', copy: 'คัดลอก', noRatings: 'ยังไม่มีคะแนนสำหรับ', noRatingsDesc: 'ให้คะแนนชื่อด้านบนเพื่อสร้างอันดับส่วนตัว', advantages: 'ข้อดีหลัก', limits: 'ข้อควรพิจารณา', explore: 'สำรวจหมวดหมู่อื่น' },
    el: { back: 'Επιστροφή στον κατάλογο', proposals: 'ονόματα που δημιουργήθηκαν', inspired: 'Έμπνευση από:', tip: 'Συμβουλή: πατήστε', tipEnd: ' για να δημιουργήσετε αμέσως νέα λίστα.', leaderboard: 'Ανεξάρτητη κατάταξη', bestNames: 'Ονόματα με τις υψηλότερες βαθμολογίες', leaderboardDesc: 'Ταξινόμηση βάσει των αξιολογήσεών σας 1–5 αστέρων.', ratedCount: 'αξιολογημένες προτάσεις', stars: 'αστέρια', copied: 'Αντιγράφηκε', copy: 'Αντιγραφή', noRatings: 'Δεν υπάρχουν ακόμη αξιολογήσεις για', noRatingsDesc: 'Βαθμολογήστε τα παραπάνω ονόματα για προσωπική κατάταξη.', advantages: 'Βασικά πλεονεκτήματα', limits: 'Σημεία προσοχής', explore: 'Εξερευνήστε άλλες κατηγορίες' },
    he: { back: 'חזרה לקטלוג', proposals: 'שמות שנוצרו', inspired: 'בהשראת:', tip: 'טיפ: לחצו על', tipEnd: ' כדי ליצור אוסף חדש מיד.', leaderboard: 'דירוג עצמאי', bestNames: 'השמות בעלי הדירוג הגבוה ביותר', leaderboardDesc: 'ממוינים לפי הדירוג שלך מ־1 עד 5 כוכבים.', ratedCount: 'הצעות שדורגו', stars: 'כוכבים', copied: 'הועתק', copy: 'העתקה', noRatings: 'עדיין אין דירוגים עבור', noRatingsDesc: 'דרגו את השמות למעלה כדי ליצור דירוג אישי.', advantages: 'יתרונות מרכזיים', limits: 'נקודות שכדאי לשקול', explore: 'גילוי קטגוריות נוספות' },
    cs: { back: 'Zpět do katalogu', proposals: 'vygenerovaných jmen', inspired: 'Inspirace:', tip: 'Tip: stiskněte', tipEnd: ' a okamžitě vytvoříte novou sadu.', leaderboard: 'Nezávislý žebříček', bestNames: 'Nejlépe hodnocená jména', leaderboardDesc: 'Seřazeno podle vašich hodnocení 1–5 hvězdiček.', ratedCount: 'hodnocených návrhů', stars: 'hvězdiček', copied: 'Zkopírováno', copy: 'Kopírovat', noRatings: 'Zatím žádná hodnocení pro', noRatingsDesc: 'Ohodnoťte jména výše a vytvořte osobní žebříček.', advantages: 'Hlavní výhody', limits: 'Na co myslet', explore: 'Prozkoumat další kategorie' },
    ro: { back: 'Înapoi la catalog', proposals: 'nume generate', inspired: 'Inspirat de:', tip: 'Sfat: apasă', tipEnd: ' pentru a crea imediat un lot nou.', leaderboard: 'Clasament independent', bestNames: 'Nume cel mai bine evaluate', leaderboardDesc: 'Ordonate după evaluările tale de la 1 la 5 stele.', ratedCount: 'sugestii evaluate', stars: 'stele', copied: 'Copiat', copy: 'Copiază', noRatings: 'Încă nu există evaluări pentru', noRatingsDesc: 'Evaluează numele de mai sus pentru a crea clasamentul personal.', advantages: 'Avantaje principale', limits: 'Aspecte de luat în calcul', explore: 'Explorează alte categorii' },
    da: { back: 'Tilbage til kataloget', proposals: 'genererede navne', inspired: 'Inspireret af:', tip: 'Tip: tryk på', tipEnd: ' for straks at lave en ny omgang.', leaderboard: 'Uafhængig topliste', bestNames: 'Bedst bedømte navne', leaderboardDesc: 'Rangeret efter dine vurderinger fra 1 til 5 stjerner.', ratedCount: 'bedømte forslag', stars: 'stjerner', copied: 'Kopieret', copy: 'Kopiér', noRatings: 'Ingen vurderinger endnu for', noRatingsDesc: 'Bedøm navnene ovenfor for at opbygge din personlige topliste.', advantages: 'Vigtigste fordele', limits: 'Overvejelser', explore: 'Udforsk andre kategorier' },
    fi: { back: 'Takaisin luetteloon', proposals: 'luotua nimeä', inspired: 'Innoittajana:', tip: 'Vinkki: paina', tipEnd: ' luodaksesi uuden erän heti.', leaderboard: 'Riippumaton listaus', bestNames: 'Parhaiten arvioidut nimet', leaderboardDesc: 'Järjestetty tämän luokan 1–5 tähden arvioidesi mukaan.', ratedCount: 'arvioitua ehdotusta', stars: 'tähteä', copied: 'Kopioitu', copy: 'Kopioi', noRatings: 'Ei vielä arvioita kohteelle', noRatingsDesc: 'Arvioi yllä olevat nimet rakentaaksesi oman listasi.', advantages: 'Keskeiset edut', limits: 'Huomioitavaa', explore: 'Tutustu muihin luokkiin' },
    uk: { back: 'Назад до каталогу', proposals: 'створених імен', inspired: 'Натхнення:', tip: 'Порада: натисніть', tipEnd: ', щоб миттєво викувати новий набір.', leaderboard: 'Незалежний рейтинг', bestNames: 'Ваші найвище оцінені імена', leaderboardDesc: 'Упорядковано лише за вашими оцінками від 1 до 5 зірок у цій категорії.', ratedCount: 'оцінених пропозицій', stars: 'зір.', copied: 'Скопійовано', copy: 'Копіювати', noRatings: 'Оцінок ще немає для', noRatingsDesc: 'Оцініть імена вище, щоб створити особистий рейтинг для цього генератора.', advantages: 'Ключові переваги', limits: 'Що варто врахувати', explore: 'Дослідити інші категорії' },
    bn: { back: 'ক্যাটালগে ফিরে যান', proposals: 'টি নাম তৈরি হয়েছে', inspired: 'অনুপ্রেরণা:', tip: 'পরামর্শ: চাপুন', tipEnd: ' — মুহূর্তেই নতুন ব্যাচ গড়তে।', leaderboard: 'স্বাধীন লিডারবোর্ড', bestNames: 'আপনার সর্বোচ্চ রেটিংপ্রাপ্ত নাম', leaderboardDesc: 'এই বিভাগে আপনার ১–৫ তারা রেটিং অনুযায়ী কঠোরভাবে সাজানো।', ratedCount: 'টি রেটিংপ্রাপ্ত প্রস্তাব', stars: 'তারা', copied: 'কপি হয়েছে', copy: 'কপি', noRatings: 'এখনও কোনো রেটিং নেই:', noRatingsDesc: 'এই জেনারেটরের ব্যক্তিগত লিডারবোর্ড গড়তে ওপরের নামগুলোকে রেটিং দিন।', advantages: 'প্রধান সুবিধা', limits: 'বিবেচ্য বিষয়', explore: 'অন্যান্য বিভাগ ঘুরে দেখুন' },
    nb: { back: 'Tilbake til katalogen', proposals: 'navn generert', inspired: 'Inspirert av:', tip: 'Tips: Trykk', tipEnd: 'for å smi en ny serie umiddelbart.', leaderboard: 'Uavhengig toppliste', bestNames: 'Dine høyest rangerte navn', leaderboardDesc: 'Rangert utelukkende etter dine 1–5-stjernevurderinger i denne kategorien.', ratedCount: 'vurderte forslag', stars: 'stjerner', copied: 'Kopiert', copy: 'Kopier', noRatings: 'Ingen vurderinger ennå for', noRatingsDesc: 'Vurder navnene ovenfor for å bygge din personlige toppliste for denne generatoren.', advantages: 'Viktige fordeler', limits: 'Ting å vurdere', explore: 'Utforsk andre kategorier' },
  };
  const text = ui[dataLang] || ui.en;
  const seedCopy = getSeedCopy(canonicalLanguage);
  const intelLabels = getNameIntelligenceLabels(canonicalLanguage);

  const [selectedStyle, setSelectedStyle] = useState('default');
  const [selectedLength, setSelectedLength] = useState<LengthOption>('medium');
  const [selectedFormat, setSelectedFormat] = useState<FormatOption>('title');
  const [selectedGender, setSelectedGender] = useState<GenderOption>('any');
  const [selectedGenLanguage, setSelectedGenLanguage] = useState<GenLanguageCode>(
    settings.defaultGenLanguage || 'auto'
  );
  const previousDefaultGenLanguage = useRef<GenLanguageCode>(settings.defaultGenLanguage || 'auto');

  useEffect(() => subscribeToSettings((next) => {
    const nextDefault = next.defaultGenLanguage || 'auto';
    if (nextDefault !== previousDefaultGenLanguage.current) {
      previousDefaultGenLanguage.current = nextDefault;
      setSelectedGenLanguage(nextDefault);
    }
  }), []);

  const [quantity, setQuantity] = useState(9);
  const [keyword, setKeyword] = useState('');
  const [seed, setSeed] = useState('');
  const [subcategoryId, setSubcategoryId] = useState<string | undefined>(undefined);
  const [n4ArchetypeId, setN4ArchetypeId] = useState<string | undefined>(undefined);
  const [contextualParams, setContextualParams] = useState<ContextualParams>({});
  const [generationMethod, setGenerationMethod] = useState<GenerationMethod | 'auto'>('auto');
  const [results, setResults] = useState<GeneratedName[]>([]);

  useEffect(() => {
    setSubcategoryId(undefined);
    setN4ArchetypeId(undefined);
    setContextualParams({});
    setGenerationMethod('auto');
  }, [generatorId]);

  const handleSubcategoryChange = (nextSub: string | undefined) => {
    setSubcategoryId(nextSub);
    setN4ArchetypeId(undefined);
  };
  const [isGenerating, setIsGenerating] = useState(false);
  const generationTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [noteModalData, setNoteModalData] = useState<{
    name: string;
    generatorId: GeneratorId | string;
    style: string;
  } | null>(null);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [inspectedBatchItem, setInspectedBatchItem] = useState<GeneratedName | null>(null);

  const [categoryTopRated, setCategoryTopRated] = useState<SavedNameEntry[]>([]);
  const [copiedTopName, setCopiedTopName] = useState<string | null>(null);

  useEffect(() => () => {
    if (generationTimeout.current) clearTimeout(generationTimeout.current);
  }, []);

  const refreshCategoryTopRated = () => {
    setCategoryTopRated(getTopRatedNamesByCategory(generatorId, 6));
  };

  useEffect(() => {
    refreshCategoryTopRated();
    const unsub = subscribeToStorage(refreshCategoryTopRated);
    return () => unsub();
  }, [generatorId]);

  const handleCopyTop = async (nameText: string) => {
    if (await copyToClipboard(nameText)) {
      setCopiedTopName(nameText);
      setTimeout(() => setCopiedTopName(null), 1400);
    }
  };

  const handleGenerate = () => {
    if (generationTimeout.current) clearTimeout(generationTimeout.current);
    setIsGenerating(true);
    generationTimeout.current = setTimeout(() => {
      const effectiveGenLanguage: GenLanguageCode = resolveGenerationLanguage(selectedGenLanguage, language);
      const generated = generateNames({
        generator: generatorId,
        style: selectedStyle,
        length: selectedLength,
        format: selectedFormat,
        gender: selectedGender,
        genLanguage: effectiveGenLanguage,
        interfaceLanguage: language,
        quantity,
        keyword,
        seed: seed.trim() || undefined,
        subcategoryId,
        n4ArchetypeId,
        contextualParams,
        generationMethod,
      });
      setResults(generated);
      setIsGenerating(false);
      generationTimeout.current = null;
    }, 280);
  };

  const generateRef = useRef(handleGenerate);
  generateRef.current = handleGenerate;

  useEffect(() => {
    handleGenerate();
    return () => {
      if (generationTimeout.current) {
        clearTimeout(generationTimeout.current);
        generationTimeout.current = null;
      }
    };
  }, [
    generatorId,
    selectedStyle,
    selectedLength,
    selectedFormat,
    selectedGender,
    selectedGenLanguage,
    language,
    quantity,
    keyword,
    seed,
    subcategoryId,
    n4ArchetypeId,
    contextualParams,
    generationMethod,
  ]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.key === 'g' || e.key === 'G') {
        e.preventDefault();
        generateRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const compatibility = getCategoryLanguageCompatibility(
    generatorId,
    selectedGenLanguage,
    language
  );
  const assessment = getGeneratorCompatibilityAssessment(
    generatorId,
    selectedGenLanguage,
    language
  );
  const enh = getEnhancementsLabels(language);
  const dir = getTextDirection(language);

  const getBadgeStyle = (level: CompatibilityLevel) => {
    switch (level) {
      case 'highly-compatible':
        return {
          Icon: CheckCircle2,
          classes:
            'bg-[var(--nf-success-bg)] text-[var(--nf-success)] border-[var(--nf-success-border)]',
        };
      case 'compatible':
        return {
          Icon: Check,
          classes:
            'bg-[var(--nf-primary-soft)] text-[var(--nf-ink)] border-[var(--nf-border-strong)]',
        };
      case 'alternative-style':
        return {
          Icon: Sparkles,
          classes:
            'bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)] border-[var(--nf-border-strong)]',
        };
      case 'limited-resources':
        return {
          Icon: Info,
          classes:
            'bg-[var(--nf-warning-bg)] text-[var(--nf-warning)] border-[var(--nf-warning-border)]',
        };
      case 'requires-review':
        return {
          Icon: AlertTriangle,
          classes:
            'bg-[var(--nf-danger-bg)] text-[var(--nf-danger)] border-[var(--nf-danger-border)]',
        };
      case 'not-evaluated':
      default:
        return {
          Icon: HelpCircle,
          classes:
            'bg-[var(--nf-surface-muted)] text-[var(--nf-muted)] border-[var(--nf-border)]',
        };
    }
  };
  const badgeStyle = getBadgeStyle(assessment.level);
  const quickLangsToShow =
    compatibility.suggestedLanguages.length > 0
      ? compatibility.suggestedLanguages
      : assessment.quickSuggestedLanguages;

  const aboutGuideLabel: Record<string, string> = {
    en: 'Guide, tips & FAQ',
    fr: 'Guide, conseils et FAQ',
    es: 'Guía, consejos y preguntas frecuentes',
    de: 'Leitfaden, Tipps & FAQ',
    it: 'Guida, consigli e FAQ',
    pt: 'Guia, dicas e FAQ',
    ar: 'الدليل والنصائح والأسئلة الشائعة',
    tr: 'Rehber, ipuçları ve SSS',
    ja: 'ガイド・ヒント・FAQ',
    ko: '가이드, 팁 및 FAQ',
    zh: '指南、技巧与常见问题',
    ru: 'Руководство, советы и FAQ',
    hi: 'मार्गदर्शिका, सुझाव और FAQ',
    nl: 'Gids, tips en FAQ',
    pl: 'Poradnik, wskazówki i FAQ',
    id: 'Panduan, tips & FAQ',
  };
  const guideToggleLabel = aboutGuideLabel[dataLang] || aboutGuideLabel.en;

  const advancedExtra = (
    <div className="space-y-4 pt-3 border-t border-[var(--nf-border)]">
      {/* Reproducibility Seed */}
      <div>
        <label htmlFor="nameforge-seed" className="mb-1.5 block text-[11px] font-semibold text-[var(--nf-muted)]">
          {seedCopy.label}
        </label>
        <div className="flex gap-2">
          <input
            id="nameforge-seed"
            type="text"
            value={seed}
            onChange={(event) => setSeed(event.target.value)}
            placeholder={seedCopy.placeholder}
            maxLength={120}
            className="nf-input min-w-0 flex-1 h-10 min-h-0 px-3 text-xs sm:text-sm"
          />
          <button
            type="button"
            onClick={() => setSeed(typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2, 12))}
            className="nf-btn-secondary px-3 py-1.5 text-xs shrink-0 cursor-pointer"
          >
            {seedCopy.newSeed}
          </button>
        </div>
        <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--nf-subtle)]">
          {seedCopy.help}
        </p>
      </div>

      {/* Language Compatibility Details */}
      <div
        data-testid="generator-compatibility-notice"
        role="note"
        className="rounded-[var(--nf-radius-md)] border p-3.5 text-xs space-y-2"
        style={
          compatibility.showNotice && compatibility.tone === 'warning'
            ? {
                backgroundColor: 'var(--nf-warning-bg)',
                borderColor: 'var(--nf-warning-border)',
                color: 'var(--nf-warning)',
              }
            : {
                backgroundColor: 'var(--nf-surface-muted)',
                borderColor: 'var(--nf-border)',
                color: 'var(--nf-ink)',
              }
        }
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-semibold">
            <Globe className="h-3.5 w-3.5 text-[var(--nf-accent-ink)] shrink-0" aria-hidden="true" />
            <span>{enh.compatibility.heading}</span>
          </div>
          <span
            className={`inline-flex items-center gap-1 rounded-[var(--nf-radius-sm)] border px-2 py-0.5 text-[11px] font-semibold ${badgeStyle.classes}`}
          >
            <badgeStyle.Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>{assessment.badgeLabel}</span>
          </span>
        </div>

        <p className="leading-relaxed text-[var(--nf-muted)]">
          {compatibility.showNotice
            ? compatibility.noticeMessage
            : `${assessment.statusExplanation} ${assessment.profile.whyLanguagesFit}`}
        </p>

        {quickLangsToShow.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
            <span className="text-[11px] font-semibold opacity-80">
              {compatibility.suggestedLanguages.length > 0
                ? getCompatibilitySuggestedLabel(language)
                : `${enh.compatibility.suitableLanguagesLabel}:`}
            </span>
            {quickLangsToShow.map((langCode) => {
              const langOption = getLocalizedGenLanguages(language).find((item) => item.code === langCode);
              const isCurrent = selectedGenLanguage === langCode;
              return (
                <button
                  key={langCode}
                  type="button"
                  onClick={() => setSelectedGenLanguage(langCode)}
                  aria-pressed={isCurrent}
                  className={`px-2.5 py-1 rounded-[var(--nf-radius-sm)] text-[11px] font-semibold border transition cursor-pointer ${
                    isCurrent
                      ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                      : 'bg-[var(--nf-surface)] text-[var(--nf-ink)] border-[var(--nf-border)] hover:border-[var(--nf-primary)]'
                  }`}
                >
                  {langOption ? langOption.label : langCode}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div dir={dir} lang={language} className="nf-page nf-page-layout nf-generator-detail pb-20">
      {noteModalData && (
        <NoteModal
          name={noteModalData.name}
          generatorId={noteModalData.generatorId}
          style={noteModalData.style}
          onClose={() => setNoteModalData(null)}
          onSave={refreshCategoryTopRated}
        />
      )}

      {showCompareModal && (
        <Suspense fallback={null}>
          <CompareModal
            initialNames={results.slice(0, 2).map((r) => r.name)}
            availableBatchNames={results.map((r) => r.name)}
            defaultGeneratorId={generatorId}
            generationLanguage={selectedGenLanguage}
            onInspectReport={(name, genId, style) => {
              const foundResult = results.find((r) => r.name.toLowerCase() === name.toLowerCase());
              const savedEntry = findSavedEntry(name);
              setShowCompareModal(false);
              setInspectedBatchItem(
                foundResult || {
                  name,
                  generatorId: (savedEntry?.generator || genId) as GeneratorId,
                  style: savedEntry?.style || style || 'default',
                  tone: '',
                  description: savedEntry?.note || '',
                  bestFor: '',
                  icon: sourceMeta.icon,
                }
              );
            }}
            onClose={() => setShowCompareModal(false)}
            onUpdate={refreshCategoryTopRated}
          />
        </Suspense>
      )}

      {inspectedBatchItem && (
        <Suspense fallback={null}>
          <CompleteNameAnalysisModal
            item={inspectedBatchItem}
            meta={sourceMeta}
            generationLanguage={selectedGenLanguage}
            batchNames={results.map((r) => r.name)}
            onClose={() => setInspectedBatchItem(null)}
            onUpdate={refreshCategoryTopRated}
            onOpenNote={(name, genId, style) =>
              setNoteModalData({ name, generatorId: genId, style })
            }
          />
        </Suspense>
      )}

      {/* Calm, Minimal Page Header */}
      <div className="nf-container pt-7">
        <button
          type="button"
          onClick={() => onNavigate('categories')}
          className="nf-btn-ghost inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs mb-4 cursor-pointer -ms-2.5"
        >
          <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
          <span>{text.back}</span>
        </button>

        <header className="space-y-2 max-w-3xl pb-2">
          <h1 dir="auto" className="nf-animated-heading text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            {localizedTitle}
          </h1>

          <p dir="auto" className="text-sm sm:text-base text-[var(--nf-muted)] leading-relaxed">
            {localizedDescription}
          </p>

          {meta.legalDisclaimer && (
            <div
              dir="auto"
              className="mt-2 py-2 px-3 rounded-[var(--nf-radius-md)] inline-flex items-center gap-2 max-w-2xl text-xs border"
              style={{
                backgroundColor: 'var(--nf-warning-bg)',
                borderColor: 'var(--nf-warning-border)',
                color: 'var(--nf-warning)',
              }}
            >
              <ShieldAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{meta.legalDisclaimer}</span>
            </div>
          )}
        </header>
      </div>

      {/* Focused Workbench Controls */}
      <section id="generator" className="nf-container space-y-4">
        <div className="nf-generator-panel nf-surface rounded-[var(--nf-radius-card)] p-5 sm:p-6">
          <GeneratorControl
            generatorId={generatorId}
            style={selectedStyle}
            onStyleChange={setSelectedStyle}
            length={selectedLength}
            onLengthChange={setSelectedLength}
            format={selectedFormat}
            onFormatChange={setSelectedFormat}
            gender={selectedGender}
            onGenderChange={setSelectedGender}
            genLanguage={selectedGenLanguage}
            onGenLanguageChange={setSelectedGenLanguage}
            quantity={quantity}
            onQuantityChange={setQuantity}
            keyword={keyword}
            onKeywordChange={setKeyword}
            subcategoryId={subcategoryId}
            onSubcategoryChange={handleSubcategoryChange}
            n4ArchetypeId={n4ArchetypeId}
            onN4ArchetypeChange={setN4ArchetypeId}
            contextualParams={contextualParams}
            onContextualParamsChange={setContextualParams}
            generationMethod={generationMethod}
            onGenerationMethodChange={setGenerationMethod}
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
            advancedExtra={advancedExtra}
          />
        </div>

        {/* Slim Warning Strip ONLY when current language genuinely needs a hint */}
        {compatibility.showNotice && compatibility.tone === 'warning' && (
          <div
            role="note"
            className="rounded-[var(--nf-radius-md)] border px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2"
            style={{
              backgroundColor: 'var(--nf-warning-bg)',
              borderColor: 'var(--nf-warning-border)',
              color: 'var(--nf-warning)',
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="font-medium">{compatibility.noticeTitle || compatibility.noticeMessage}</span>
            </div>
            {quickLangsToShow.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {quickLangsToShow.slice(0, 4).map((langCode) => {
                  const langOption = getLocalizedGenLanguages(language).find((item) => item.code === langCode);
                  return (
                    <button
                      key={langCode}
                      type="button"
                      onClick={() => setSelectedGenLanguage(langCode)}
                      className="px-2 py-0.5 rounded-[var(--nf-radius-sm)] text-[11px] font-semibold border border-[var(--nf-warning-border)] bg-[var(--nf-surface)] text-[var(--nf-ink)] hover:border-[var(--nf-primary)] cursor-pointer transition"
                    >
                      {langOption ? langOption.label : langCode}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Clean Results Header + Specimen Grid */}
      <section className="nf-container space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[var(--nf-muted)]">
            <span className="font-mono">{results.length} {text.proposals}</span>
            {keyword && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--nf-accent-ink)]">
                  {text.inspired} “{keyword}”
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {results.length > 0 && (
              <button
                type="button"
                data-testid="batch-compare-button"
                onClick={() => setShowCompareModal(true)}
                className="nf-btn-secondary py-1.5 px-3 text-xs flex items-center gap-1.5 cursor-pointer"
                title={intelLabels.comparison.batchCompareTitle}
              >
                <Scale className="w-3.5 h-3.5 text-[var(--nf-primary)]" aria-hidden="true" />
                <span>{intelLabels.comparison.openBatchCompare}</span>
              </button>
            )}
          </div>
        </div>

        <div className="nf-results-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <NameCard
              key={item.name}
              item={item}
              batchNames={results.map((r) => r.name)}
              generationLanguage={selectedGenLanguage}
              onOpenNote={(name, genId, st) =>
                setNoteModalData({ name, generatorId: genId, style: st })
              }
              onOpenAnalysis={setInspectedBatchItem}
              onDataChange={refreshCategoryTopRated}
            />
          ))}
        </div>

        <div className="text-center pt-1 text-xs text-[var(--nf-subtle)]">
          {text.tip}{' '}
          <kbd className="px-1.5 py-0.5 rounded-[var(--nf-radius-sm)] bg-[var(--nf-surface)] text-[var(--nf-ink)] font-mono text-[11px] border border-[var(--nf-border)]">
            G
          </kbd>{' '}
          {text.tipEnd}
        </div>
      </section>

      {/* Personal Top Rated — Shown ONLY when user actually rated names */}
      {categoryTopRated.length > 0 && (
        <section className="nf-container">
          <div className="border-t border-[var(--nf-border)] pt-8 space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-2">
              <h2 className="nf-animated-heading text-xl sm:text-2xl font-bold tracking-tight">
                {text.bestNames}
              </h2>
              <span className="font-mono text-xs text-[var(--nf-subtle)]">
                {categoryTopRated.length} {text.ratedCount}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categoryTopRated.map((item) => (
                <div
                  key={item.id}
                  className="nf-surface p-4 rounded-[var(--nf-radius-md)] flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <h3
                      className="text-lg font-bold text-[var(--nf-ink)] tracking-tight truncate"
                      style={{ fontFamily: 'var(--nf-font-display)' }}
                    >
                      {item.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-[var(--nf-subtle)] mt-0.5">
                      <span className="inline-flex items-center gap-1 font-mono text-[var(--nf-warning)]">
                        <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                        {item.rating || 5}/5
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{getLocalizedStyleLabel(item.style, language, generatorId)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyTop(item.name)}
                    className="nf-btn-secondary py-1.5 px-2.5 text-xs flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    {copiedTopName === item.name ? (
                      <>
                        <Check className="w-3 h-3 text-[var(--nf-success)]" aria-hidden="true" />
                        <span>{text.copied}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        <span>{text.copy}</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Collapsible Editorial Guide, Advantages/Limits & FAQ */}
      <section className="nf-container">
        <details className="group border-t border-[var(--nf-border)] pt-6">
          <summary className="list-none flex items-center justify-between gap-3 cursor-pointer py-2 text-sm font-semibold text-[var(--nf-muted)] hover:text-[var(--nf-ink)] transition">
            <span className="inline-flex items-center gap-2">
              <Info className="w-4 h-4 text-[var(--nf-accent-ink)] shrink-0" aria-hidden="true" />
              <span>{guideToggleLabel}</span>
            </span>
            <ChevronDown
              className="w-4 h-4 text-[var(--nf-subtle)] transition-transform group-open:rotate-180 shrink-0"
              aria-hidden="true"
            />
          </summary>

          <div className="pt-8 space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5">
                <h2 className="nf-animated-heading text-xl sm:text-2xl font-bold tracking-tight">
                  {meta.guideTitle}
                </h2>
              </div>
              <div className="lg:col-span-7 divide-y divide-[var(--nf-border)] border-y border-[var(--nf-border)]">
                {meta.guide.map((step, idx) => (
                  <div key={idx} className="py-4 flex items-start gap-4">
                    <span className="font-mono text-xs font-bold text-[var(--nf-accent-ink)] pt-0.5 shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-[var(--nf-ink)]">{step.h}</h3>
                      <p className="text-xs sm:text-sm text-[var(--nf-muted)] leading-relaxed">{step.p}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {meta.cards && meta.cards.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {meta.cards.map((card, idx) => (
                  <div key={idx} className="nf-surface p-5 rounded-[var(--nf-radius-md)]">
                    <h3 className="text-sm font-bold text-[var(--nf-ink)] mb-1.5">{card.h}</h3>
                    <p className="text-xs sm:text-sm text-[var(--nf-muted)] leading-relaxed">{card.p}</p>
                  </div>
                ))}
              </div>
            )}

            {(meta.advantages || meta.limits) && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {meta.advantages && (
                  <div
                    className="p-5 rounded-[var(--nf-radius-md)] border"
                    style={{
                      backgroundColor: 'var(--nf-success-bg)',
                      borderColor: 'var(--nf-success-border)',
                    }}
                  >
                    <h3 className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5" style={{ color: 'var(--nf-success)' }}>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{text.advantages}</span>
                    </h3>
                    <ul className="space-y-2 text-xs sm:text-sm text-[var(--nf-ink)]">
                      {meta.advantages.map((adv, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span style={{ color: 'var(--nf-success)' }} aria-hidden="true">•</span>
                          <span>{adv}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {meta.limits && (
                  <div
                    className="p-5 rounded-[var(--nf-radius-md)] border"
                    style={{
                      backgroundColor: 'var(--nf-warning-bg)',
                      borderColor: 'var(--nf-warning-border)',
                    }}
                  >
                    <h3 className="text-xs font-bold uppercase tracking-wider mb-3 flex items-center gap-1.5" style={{ color: 'var(--nf-warning)' }}>
                      <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{text.limits}</span>
                    </h3>
                    <ul className="space-y-2 text-xs sm:text-sm text-[var(--nf-ink)]">
                      {meta.limits.map((lim, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span style={{ color: 'var(--nf-warning)' }} aria-hidden="true">•</span>
                          <span>{lim}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {meta.faq && meta.faq.length > 0 && (
              <div className="max-w-3xl">
                <h2 className="nf-animated-heading text-lg sm:text-xl font-bold mb-4">
                  {meta.faqTitle}
                </h2>
                <div className="divide-y divide-[var(--nf-border)] border-y border-[var(--nf-border)]">
                  {meta.faq.map((item, idx) => (
                    <details key={idx} className="py-3.5 group/faq">
                      <summary className="list-none flex items-center justify-between gap-3 cursor-pointer text-sm font-semibold text-[var(--nf-ink)]">
                        <span>{item.q}</span>
                        <ChevronDown className="w-4 h-4 text-[var(--nf-subtle)] transition-transform group-open/faq:rotate-180 shrink-0" aria-hidden="true" />
                      </summary>
                      <p className="mt-2.5 text-xs sm:text-sm text-[var(--nf-muted)] leading-relaxed">
                        {item.a}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            )}
          </div>
        </details>
      </section>

      {/* Compact Other Generators Switcher */}
      <section className="nf-container pt-6 border-t border-[var(--nf-border)]">
        <h3 className="text-xs font-semibold text-[var(--nf-subtle)] mb-3">
          {text.explore}
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          {ALL_GENERATORS_LIST.filter((g) => g.id !== generatorId).slice(0, 8).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => onNavigate('generator-detail', g.id)}
              className="nf-btn-secondary py-1.5 px-3 text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <GeneratorGlyph id={g.id} category={g.category} className="w-3.5 h-3.5 shrink-0 text-[var(--nf-accent-ink)]" />
              <span>{getLocalizedGeneratorShortTitle(g.id, language, g.shortTitle)}</span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
