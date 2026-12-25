import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import {
  Bookmark,
  Heart,
  FileText,
  Trash2,
  Copy,
  Check,
  Star,
  Search,
  Download,
  Upload,
  Sparkles,
  AlertTriangle,
  FolderPlus,
  History,
  Scale,
  Plus,
  Folder,
  X,
  ArrowRight,
  Type,
  ArrowUpDown,
  CheckSquare,
} from 'lucide-react';
import {
  MAX_SAVED_NAMES,
  MAX_HISTORY_ENTRIES,
  clearAllSavedNames,
  deleteSavedName,
  getSavedNames,
  setStoredRating,
  toggleLikeName,
  toggleSaveName,
  upsertSavedName,
  bulkUpsertSavedNames,
  bulkDeleteSavedNames,
  bulkAssignCollection,
  getCollections,
  deleteCollection,
  assignNameToCollection,
  getGenerationHistory,
  deleteHistoryEntry,
  clearGenerationHistory,
  exportDataJSON,
  exportDataCSV,
  importDataJSON,
  MAX_IMPORT_JSON_BYTES,
  getNameForgeStats,
  subscribeToStorage,
} from '../services/storage';
import { GeneratedName, GeneratorId, HistoryEntry, NamedCollection, SavedNameEntry, StorageStats } from '../types';
import { NoteModal } from '../components/NoteModal';
import { CollectionModal } from '../components/CollectionModal';
import { ProjectWorkspace } from '../components/ProjectWorkspace';
const CompareModal = lazy(() =>
  import('../components/CompareModal').then((module) => ({ default: module.CompareModal }))
);
import { GENERATORS_METADATA } from '../data/generators';
import { loadAllCatalogCategories } from '../data/catalog/catalogDataLoader';
import { getCategoryDisplayDescription, getCategoryDisplayName } from '../data/catalog/catalogIndex';
import type { CatalogCategory } from '../data/catalog/catalogTypes';
import { normalizeCatalogLocale, type CatalogToneStyle } from '../engine/catalogEngine';
import { CATALOG_GENERATOR_UI } from '../i18n/catalogGeneratorUi';
import { getAppSettings, subscribeToSettings } from '../services/settings';
import { getTranslations } from '../i18n';
import { getMyNamesAuditLabels } from '../i18n/myNames';
import { getLocalizedStyleLabel } from '../i18n/styleLabels';
import { getUnifiedAnalysisLabels } from '../i18n/unifiedAnalysisLabels';
import { getStudioMyNamesUiCopy } from '../i18n/studioMyNamesUi';
import { getLocalizedStorageError } from '../i18n/moduleLabels';
import { useGeneratorLocalization } from '../hooks/useGeneratorLocalization';
import { copyToClipboard } from '../utils/clipboard';
import { getTextDirection } from '../utils/locale';
import { canonicalLanguage as toDataKey, resolveCanonicalLocale } from '../i18n/localeRegistry';

const CompleteNameAnalysisModal = lazy(() =>
  import('../components/CompleteNameAnalysisModal').then((module) => ({
    default: module.CompleteNameAnalysisModal,
  }))
);

interface MyNamesViewProps {
  onNavigate: (view: string, generatorId?: GeneratorId | string) => void;
}

export const MyNamesView: React.FC<MyNamesViewProps> = ({ onNavigate }) => {
  const { shortTitle: getLocalizedGeneratorShortTitle } = useGeneratorLocalization();
  const [currentLanguage, setCurrentLanguage] = useState(() => getAppSettings().language);
  useEffect(() => subscribeToSettings((settings) => setCurrentLanguage(settings.language)), []);
  const canonicalLanguage = resolveCanonicalLocale(currentLanguage);
  const dataLang = toDataKey(canonicalLanguage);

  const libraryText: Record<string, { empty: string; emptyDescription: string; generate: string; noResults: string; collections: string; collectionsDescription: string; create: string; noCollections: string; noCollectionsDescription: string; clear: string }> = {
    fr: { empty: 'Votre collection est vide', emptyDescription: "Vous n’avez pas encore enregistré de nom. Utilisez les actions « Enregistrer » ou « J’aime » dans un générateur pour constituer votre collection !", generate: 'Générer des noms', noResults: 'Aucun nom ne correspond à vos critères de recherche.', collections: 'Vos collections thématiques', collectionsDescription: 'Regroupez vos noms par livre, faction, campagne ou équipe.', create: 'Créer une collection', noCollections: 'Aucune collection créée', noCollectionsDescription: 'Créez votre première collection pour classer vos noms par projet ou campagne.', clear: 'Tout supprimer' },
    en: { empty: 'Your collection is empty', emptyDescription: 'You have not saved any names yet. Use Save or Like in a generator to build your collection!', generate: 'Generate names', noResults: 'No names match your search criteria.', collections: 'Your themed collections', collectionsDescription: 'Group names by book, faction, campaign, or team.', create: 'Create a collection', noCollections: 'No collections created', noCollectionsDescription: 'Create your first collection to organize names by project or campaign.', clear: 'Delete all' },
    es: { empty: 'Tu colección está vacía', emptyDescription: 'Aún no has guardado nombres. Usa Guardar o Me gusta en un generador para crear tu colección.', generate: 'Generar nombres', noResults: 'Ningún nombre coincide con tu búsqueda.', collections: 'Tus colecciones temáticas', collectionsDescription: 'Agrupa nombres por libro, facción, campaña o equipo.', create: 'Crear una colección', noCollections: 'No hay colecciones', noCollectionsDescription: 'Crea tu primera colección para organizar nombres por proyecto o campaña.', clear: 'Eliminar todo' },
    de: { empty: 'Deine Sammlung ist leer', emptyDescription: 'Du hast noch keine Namen gespeichert. Nutze Speichern oder Gefällt mir in einem Generator.', generate: 'Namen generieren', noResults: 'Keine Namen entsprechen deiner Suche.', collections: 'Deine thematischen Sammlungen', collectionsDescription: 'Gruppiere Namen nach Buch, Fraktion, Kampagne oder Team.', create: 'Sammlung erstellen', noCollections: 'Keine Sammlungen vorhanden', noCollectionsDescription: 'Erstelle deine erste Sammlung, um Namen nach Projekt oder Kampagne zu ordnen.', clear: 'Alle löschen' },
    ar: { empty: 'مجموعتك فارغة', emptyDescription: 'لم تحفظ أي أسماء بعد. استخدم الحفظ أو الإعجاب من أي مولّد لإضافة الأسماء إلى مجموعتك.', generate: 'إنشاء أسماء', noResults: 'لا توجد أسماء تطابق معايير البحث.', collections: 'مجموعاتك الموضوعية', collectionsDescription: 'نظّم الأسماء حسب الكتاب أو الفصيل أو الحملة أو الفريق.', create: 'إنشاء مجموعة', noCollections: 'لا توجد مجموعات', noCollectionsDescription: 'أنشئ مجموعتك الأولى لتنظيم الأسماء حسب المشروع أو الحملة.', clear: 'حذف الكل' },
    pt: { empty: 'Sua coleção está vazia', emptyDescription: 'Você ainda não salvou nomes. Use Salvar ou Curtir em um gerador para montar sua coleção.', generate: 'Gerar nomes', noResults: 'Nenhum nome corresponde à sua pesquisa.', collections: 'Suas coleções temáticas', collectionsDescription: 'Agrupe nomes por livro, facção, campanha ou equipe.', create: 'Criar coleção', noCollections: 'Nenhuma coleção criada', noCollectionsDescription: 'Crie sua primeira coleção para organizar nomes por projeto ou campanha.', clear: 'Excluir tudo' },
    it: { empty: 'La tua raccolta è vuota', emptyDescription: 'Non hai ancora salvato nomi. Usa Salva o Mi piace in un generatore per creare la raccolta.', generate: 'Genera nomi', noResults: 'Nessun nome corrisponde alla ricerca.', collections: 'Le tue raccolte tematiche', collectionsDescription: 'Raggruppa i nomi per libro, fazione, campagna o squadra.', create: 'Crea una raccolta', noCollections: 'Nessuna raccolta creata', noCollectionsDescription: 'Crea la prima raccolta per organizzare i nomi per progetto o campagna.', clear: 'Elimina tutto' },
    tr: { empty: 'Koleksiyonun boş', emptyDescription: 'Henüz isim kaydetmedin. Koleksiyonunu oluşturmak için oluşturucularda Kaydet veya Beğen seçeneklerini kullan.', generate: 'İsim oluştur', noResults: 'Aramanla eşleşen isim yok.', collections: 'Tematik koleksiyonların', collectionsDescription: 'İsimleri kitap, grup, kampanya veya takıma göre grupla.', create: 'Koleksiyon oluştur', noCollections: 'Henüz koleksiyon yok', noCollectionsDescription: 'İsimleri projeye veya kampanyaya göre düzenlemek için ilk koleksiyonunu oluştur.', clear: 'Tümünü sil' },
    ja: { empty: 'コレクションは空です', emptyDescription: 'まだ名前が保存されていません。ジェネレーターで保存またはいいねを使ってください。', generate: '名前を生成', noResults: '検索条件に一致する名前はありません。', collections: 'テーマ別コレクション', collectionsDescription: '本、陣営、キャンペーン、チームごとに名前を整理します。', create: 'コレクションを作成', noCollections: 'コレクションはありません', noCollectionsDescription: '最初のコレクションを作成して、プロジェクト別に名前を整理しましょう。', clear: 'すべて削除' },
    ko: { empty: '컬렉션이 비어 있습니다', emptyDescription: '아직 저장한 이름이 없습니다. 생성기에서 저장 또는 좋아요를 사용하세요.', generate: '이름 생성', noResults: '검색 조건과 일치하는 이름이 없습니다.', collections: '테마별 컬렉션', collectionsDescription: '책, 진영, 캠페인 또는 팀별로 이름을 묶으세요.', create: '컬렉션 만들기', noCollections: '생성된 컬렉션이 없습니다', noCollectionsDescription: '프로젝트나 캠페인별로 이름을 정리할 첫 컬렉션을 만드세요.', clear: '모두 삭제' },
    zh: { empty: '你的收藏集为空', emptyDescription: '你还没有保存名称。请在生成器中使用保存或点赞来添加名称。', generate: '生成名称', noResults: '没有名称符合搜索条件。', collections: '主题收藏集', collectionsDescription: '按书籍、阵营、战役或团队整理名称。', create: '创建收藏集', noCollections: '尚无收藏集', noCollectionsDescription: '创建第一个收藏集，按项目或战役整理名称。', clear: '全部删除' },
    ru: { empty: 'Ваша коллекция пуста', emptyDescription: 'Вы ещё не сохраняли имена. Используйте «Сохранить» или «Нравится» в генераторе.', generate: 'Создать имена', noResults: 'Нет имён, соответствующих поиску.', collections: 'Тематические коллекции', collectionsDescription: 'Группируйте имена по книгам, фракциям, кампаниям или командам.', create: 'Создать коллекцию', noCollections: 'Коллекций пока нет', noCollectionsDescription: 'Создайте первую коллекцию для организации имён по проектам.', clear: 'Удалить всё' },
    hi: { empty: 'आपका संग्रह खाली है', emptyDescription: 'आपने अभी तक कोई नाम सहेजा नहीं है। नाम जोड़ने के लिए जनरेटर में सेव या लाइक करें।', generate: 'नाम बनाएँ', noResults: 'आपकी खोज से कोई नाम मेल नहीं खाता।', collections: 'विषयगत संग्रह', collectionsDescription: 'नामों को किताब, गुट, अभियान या टीम के अनुसार व्यवस्थित करें।', create: 'संग्रह बनाएँ', noCollections: 'कोई संग्रह नहीं', noCollectionsDescription: 'नामों को व्यवस्थित करने के लिए अपना पहला संग्रह बनाएँ।', clear: 'सभी हटाएँ' },
    nl: { empty: 'Je collectie is leeg', emptyDescription: 'Je hebt nog geen namen opgeslagen. Gebruik Opslaan of Leuk in een generator.', generate: 'Namen genereren', noResults: 'Geen namen voldoen aan je zoekopdracht.', collections: 'Je themacollecties', collectionsDescription: 'Groepeer namen per boek, factie, campagne of team.', create: 'Collectie maken', noCollections: 'Nog geen collecties', noCollectionsDescription: 'Maak je eerste collectie om namen per project te ordenen.', clear: 'Alles verwijderen' },
    pl: { empty: 'Twoja kolekcja jest pusta', emptyDescription: 'Nie zapisano jeszcze żadnych nazw. Użyj opcji Zapisz lub Polub w generatorze.', generate: 'Generuj nazwy', noResults: 'Brak nazw pasujących do wyszukiwania.', collections: 'Kolekcje tematyczne', collectionsDescription: 'Grupuj nazwy według książki, frakcji, kampanii lub zespołu.', create: 'Utwórz kolekcję', noCollections: 'Brak kolekcji', noCollectionsDescription: 'Utwórz pierwszą kolekcję, aby uporządkować nazwy według projektu.', clear: 'Usuń wszystko' },
    sv: { empty: 'Din samling är tom', emptyDescription: 'Du har inte sparat några namn ännu. Använd Spara eller Gilla i en generator.', generate: 'Generera namn', noResults: 'Inga namn matchar din sökning.', collections: 'Dina temasamlingar', collectionsDescription: 'Gruppera namn efter bok, fraktion, kampanj eller lag.', create: 'Skapa samling', noCollections: 'Inga samlingar ännu', noCollectionsDescription: 'Skapa din första samling för att organisera namn efter projekt.', clear: 'Ta bort alla' },
    vi: { empty: 'Bộ sưu tập của bạn đang trống', emptyDescription: 'Bạn chưa lưu tên nào. Hãy dùng Lưu hoặc Thích trong trình tạo.', generate: 'Tạo tên', noResults: 'Không có tên phù hợp với tìm kiếm.', collections: 'Bộ sưu tập theo chủ đề', collectionsDescription: 'Nhóm tên theo sách, phe phái, chiến dịch hoặc đội.', create: 'Tạo bộ sưu tập', noCollections: 'Chưa có bộ sưu tập', noCollectionsDescription: 'Tạo bộ sưu tập đầu tiên để sắp xếp tên theo dự án.', clear: 'Xóa tất cả' },
    id: { empty: 'Koleksi Anda kosong', emptyDescription: 'Anda belum menyimpan nama. Gunakan Simpan atau Suka di generator.', generate: 'Buat nama', noResults: 'Tidak ada nama yang cocok dengan pencarian.', collections: 'Koleksi bertema', collectionsDescription: 'Kelompokkan nama berdasarkan buku, faksi, kampanye, atau tim.', create: 'Buat koleksi', noCollections: 'Belum ada koleksi', noCollectionsDescription: 'Buat koleksi pertama untuk mengatur nama berdasarkan proyek.', clear: 'Hapus semua' },
    th: { empty: 'คอลเลกชันของคุณว่างเปล่า', emptyDescription: 'คุณยังไม่ได้บันทึกชื่อ ใช้บันทึกหรือถูกใจในตัวสร้างเพื่อเพิ่มชื่อ', generate: 'สร้างชื่อ', noResults: 'ไม่พบชื่อที่ตรงกับการค้นหา', collections: 'คอลเลกชันตามธีม', collectionsDescription: 'จัดกลุ่มชื่อตามหนังสือ ฝ่าย แคมเปญ หรือทีม', create: 'สร้างคอลเลกชัน', noCollections: 'ยังไม่มีคอลเลกชัน', noCollectionsDescription: 'สร้างคอลเลกชันแรกเพื่อจัดระเบียบชื่อตามโปรเจกต์', clear: 'ลบทั้งหมด' },
    el: { empty: 'Η συλλογή σας είναι κενή', emptyDescription: 'Δεν έχετε αποθηκεύσει ονόματα ακόμη. Χρησιμοποιήστε Αποθήκευση ή Μου αρέσει σε μια γεννήτρια.', generate: 'Δημιουργία ονομάτων', noResults: 'Δεν βρέθηκαν ονόματα που να ταιριάζουν.', collections: 'Θεματικές συλλογές', collectionsDescription: 'Ομαδοποιήστε ονόματα ανά βιβλίο, παράταξη, εκστρατεία ή ομάδα.', create: 'Δημιουργία συλλογής', noCollections: 'Δεν υπάρχουν συλλογές', noCollectionsDescription: 'Δημιουργήστε την πρώτη συλλογή για να οργανώσετε ονόματα ανά έργο.', clear: 'Διαγραφή όλων' },
    he: { empty: 'האוסף שלך ריק', emptyDescription: 'עדיין לא שמרת שמות. השתמש בשמירה או בלייק במחולל כדי להוסיף שמות.', generate: 'יצירת שמות', noResults: 'לא נמצאו שמות התואמים לחיפוש.', collections: 'אוספים לפי נושא', collectionsDescription: 'קבץ שמות לפי ספר, סיעה, מערכה או צוות.', create: 'יצירת אוסף', noCollections: 'אין עדיין אוספים', noCollectionsDescription: 'צור את האוסף הראשון כדי לארגן שמות לפי פרויקט.', clear: 'מחיקת הכול' },
    cs: { empty: 'Vaše kolekce je prázdná', emptyDescription: 'Zatím jste neuložili žádná jména. Použijte Uložit nebo Líbí se mi v generátoru.', generate: 'Generovat jména', noResults: 'Žádná jména neodpovídají hledání.', collections: 'Tematické kolekce', collectionsDescription: 'Třiďte jména podle knihy, frakce, kampaně nebo týmu.', create: 'Vytvořit kolekci', noCollections: 'Zatím žádné kolekce', noCollectionsDescription: 'Vytvořte první kolekci a uspořádejte jména podle projektu.', clear: 'Smazat vše' },
    ro: { empty: 'Colecția ta este goală', emptyDescription: 'Nu ai salvat încă nume. Folosește Salvează sau Îmi place într-un generator.', generate: 'Generează nume', noResults: 'Niciun nume nu corespunde căutării.', collections: 'Colecții tematice', collectionsDescription: 'Grupează numele după carte, facțiune, campanie sau echipă.', create: 'Creează o colecție', noCollections: 'Nu există colecții', noCollectionsDescription: 'Creează prima colecție pentru a organiza numele după proiect.', clear: 'Șterge tot' },
    da: { empty: 'Din samling er tom', emptyDescription: 'Du har ikke gemt nogen navne endnu. Brug Gem eller Synes godt om i en generator.', generate: 'Generér navne', noResults: 'Ingen navne matcher din søgning.', collections: 'Temasamlinger', collectionsDescription: 'Gruppér navne efter bog, fraktion, kampagne eller hold.', create: 'Opret samling', noCollections: 'Ingen samlinger endnu', noCollectionsDescription: 'Opret din første samling for at organisere navne efter projekt.', clear: 'Slet alle' },
    fi: { empty: 'Kokoelmasi on tyhjä', emptyDescription: 'Et ole vielä tallentanut nimiä. Lisää nimiä käyttämällä Tallenna- tai Tykkää-toimintoa generaattorissa.', generate: 'Luo nimiä', noResults: 'Hakua vastaavia nimiä ei löytynyt.', collections: 'Aihekokoelmat', collectionsDescription: 'Ryhmittele nimet kirjan, ryhmittymän, kampanjan tai tiimin mukaan.', create: 'Luo kokoelma', noCollections: 'Ei vielä kokoelmia', noCollectionsDescription: 'Luo ensimmäinen kokoelmasi järjestääksesi nimet projektin mukaan.', clear: 'Poista kaikki' },
    uk: { empty: 'Ваша добірка порожня', emptyDescription: 'Ви ще не зберегли жодного імені. Скористайтеся «Зберегти» або «Подобається» в генераторі, щоб наповнити добірку!', generate: 'Створити імена', noResults: 'Жодне ім’я не відповідає вашому запиту.', collections: 'Ваші тематичні добірки', collectionsDescription: 'Групуйте імена за книгою, фракцією, кампанією чи командою.', create: 'Створити добірку', noCollections: 'Добірок ще немає', noCollectionsDescription: 'Створіть першу добірку, щоб упорядкувати імена за проєктом чи кампанією.', clear: 'Видалити все' },
    bn: { empty: 'আপনার সংগ্রহ খালি', emptyDescription: 'আপনি এখনও কোনো নাম সংরক্ষণ করেননি। সংগ্রহ গড়তে জেনারেটরে সংরক্ষণ বা পছন্দ ব্যবহার করুন!', generate: 'নাম তৈরি করুন', noResults: 'আপনার অনুসন্ধানের সঙ্গে কোনো নাম মেলেনি।', collections: 'আপনার থিমভিত্তিক সংগ্রহ', collectionsDescription: 'বই, দল, ক্যাম্পেইন বা টিম অনুযায়ী নাম গুছিয়ে রাখুন।', create: 'সংগ্রহ তৈরি করুন', noCollections: 'কোনো সংগ্রহ তৈরি হয়নি', noCollectionsDescription: 'প্রকল্প বা ক্যাম্পেইন অনুযায়ী নাম সাজাতে প্রথম সংগ্রহটি তৈরি করুন।', clear: 'সব মুছুন' },
    nb: { empty: 'Samlingen din er tom', emptyDescription: 'Du har ikke lagret noen navn ennå. Bruk Lagre eller Lik i en generator for å bygge samlingen din!', generate: 'Lag navn', noResults: 'Ingen navn samsvarer med søket ditt.', collections: 'Dine tematiske samlinger', collectionsDescription: 'Grupper navn etter bok, fraksjon, kampanje eller team.', create: 'Opprett en samling', noCollections: 'Ingen samlinger opprettet', noCollectionsDescription: 'Opprett din første samling for å organisere navn etter prosjekt eller kampanje.', clear: 'Slett alle' },
  };
  const copy = libraryText[dataLang] || libraryText.en;

  const controlText: Record<string, {
    compareLimit: string; localBadge: string; exportJson: string; exportCsv: string;
    restore: string; allCollections: string; noCollection: string; allGenerators: string;
    searchPlaceholder: string; compare: string; recentHistory: string; emptyHistory: string;
  }> = {
    fr: { compareLimit: "Vous pouvez comparer jusqu’à 4 noms simultanément.", localBadge: "ESPACE PERSONNEL LOCAL", exportJson: "Sauvegarder tout en JSON", exportCsv: "Exporter en tableau CSV", restore: "Restaurer un fichier JSON", allCollections: "Toutes les collections", noCollection: "Sans collection", allGenerators: "Tous les générateurs", searchPlaceholder: "Filtrer par nom, note ou style...", compare: "Comparer", recentHistory: "Historique récent des générations", emptyHistory: "Historique vide" },
    en: { compareLimit: "You can compare up to 4 names at once.", localBadge: "LOCAL PERSONAL SPACE", exportJson: "Back up everything as JSON", exportCsv: "Export as CSV spreadsheet", restore: "Restore a JSON file", allCollections: "All collections", noCollection: "No collection", allGenerators: "All generators", searchPlaceholder: "Filter by name, note, or style...", compare: "Compare", recentHistory: "Recent generation history", emptyHistory: "History is empty" },
    es: { compareLimit: "Puedes comparar hasta 4 nombres a la vez.", localBadge: "ESPACIO PERSONAL LOCAL", exportJson: "Guardar todo como JSON", exportCsv: "Exportar como hoja CSV", restore: "Restaurar archivo JSON", allCollections: "Todas las colecciones", noCollection: "Sin colección", allGenerators: "Todos los generadores", searchPlaceholder: "Filtrar por nombre, nota o estilo...", compare: "Comparar", recentHistory: "Historial reciente de generación", emptyHistory: "Historial vacío" },
    de: { compareLimit: "Du kannst bis zu 4 Namen gleichzeitig vergleichen.", localBadge: "LOKALER PERSÖNLICHER BEREICH", exportJson: "Alles als JSON sichern", exportCsv: "Als CSV-Tabelle exportieren", restore: "JSON-Datei wiederherstellen", allCollections: "Alle Sammlungen", noCollection: "Keine Sammlung", allGenerators: "Alle Generatoren", searchPlaceholder: "Nach Name, Notiz oder Stil filtern...", compare: "Vergleichen", recentHistory: "Letzter Generierungsverlauf", emptyHistory: "Verlauf ist leer" },
    ar: { compareLimit: "يمكنك مقارنة 4 أسماء كحد أقصى في الوقت نفسه.", localBadge: "مساحة شخصية محلية", exportJson: "حفظ الكل بصيغة JSON", exportCsv: "تصدير كجدول CSV", restore: "استعادة ملف JSON", allCollections: "كل المجموعات", noCollection: "بلا مجموعة", allGenerators: "كل المولّدات", searchPlaceholder: "تصفية حسب الاسم أو الملاحظة أو النمط...", compare: "مقارنة", recentHistory: "سجل التوليد الأخير", emptyHistory: "السجل فارغ" },
    pt: { compareLimit: "Você pode comparar até 4 nomes ao mesmo tempo.", localBadge: "ESPAÇO PESSOAL LOCAL", exportJson: "Guardar tudo como JSON", exportCsv: "Exportar como planilha CSV", restore: "Restaurar arquivo JSON", allCollections: "Todas as coleções", noCollection: "Sem coleção", allGenerators: "Todos os geradores", searchPlaceholder: "Filtrar por nome, nota ou estilo...", compare: "Comparar", recentHistory: "Histórico recente de geração", emptyHistory: "Histórico vazio" },
    it: { compareLimit: "Puoi confrontare fino a 4 nomi contemporaneamente.", localBadge: "SPAZIO PERSONALE LOCALE", exportJson: "Salva tutto come JSON", exportCsv: "Esporta come foglio CSV", restore: "Ripristina file JSON", allCollections: "Tutte le raccolte", noCollection: "Nessuna raccolta", allGenerators: "Tutti i generatori", searchPlaceholder: "Filtra per nome, nota o stile...", compare: "Confronta", recentHistory: "Cronologia recente delle generazioni", emptyHistory: "Cronologia vuota" },
    tr: { compareLimit: "Aynı anda en fazla 4 ismi karşılaştırabilirsin.", localBadge: "YEREL KİŞİSEL ALAN", exportJson: "Tümünü JSON olarak yedekle", exportCsv: "CSV tablosu olarak dışa aktar", restore: "JSON dosyasını geri yükle", allCollections: "Tüm koleksiyonlar", noCollection: "Koleksiyon yok", allGenerators: "Tüm oluşturucular", searchPlaceholder: "İsim, not veya stile göre filtrele...", compare: "Karşılaştır", recentHistory: "Son oluşturma geçmişi", emptyHistory: "Geçmiş boş" },
    ja: { compareLimit: "一度に比較できる名前は最大4件です。", localBadge: "ローカル個人スペース", exportJson: "すべてJSONでバックアップ", exportCsv: "CSV表としてエクスポート", restore: "JSONファイルを復元", allCollections: "すべてのコレクション", noCollection: "コレクションなし", allGenerators: "すべてのジェネレーター", searchPlaceholder: "名前・メモ・スタイルで絞り込む...", compare: "比較", recentHistory: "最近の生成履歴", emptyHistory: "履歴は空です" },
    ko: { compareLimit: "한 번에 최대 4개의 이름을 비교할 수 있습니다.", localBadge: "로컬 개인 공간", exportJson: "모두 JSON으로 백업", exportCsv: "CSV 스프레드시트로 내보내기", restore: "JSON 파일 복원", allCollections: "모든 컬렉션", noCollection: "컬렉션 없음", allGenerators: "모든 생성기", searchPlaceholder: "이름, 메모 또는 스타일로 필터링...", compare: "비교", recentHistory: "최근 생성 기록", emptyHistory: "기록이 비어 있습니다" },
    zh: { compareLimit: "一次最多可比较 4 个名称。", localBadge: "本地个人空间", exportJson: "备份为 JSON", exportCsv: "导出为 CSV 表格", restore: "恢复 JSON 文件", allCollections: "所有收藏集", noCollection: "未分类", allGenerators: "所有生成器", searchPlaceholder: "按名称、备注或风格筛选...", compare: "比较", recentHistory: "最近生成记录", emptyHistory: "记录为空" },
    ru: { compareLimit: "Можно сравнить не более 4 имён одновременно.", localBadge: "ЛИЧНОЕ ЛОКАЛЬНОЕ ПРОСТРАНСТВО", exportJson: "Сохранить всё в JSON", exportCsv: "Экспортировать в CSV", restore: "Восстановить файл JSON", allCollections: "Все коллекции", noCollection: "Без коллекции", allGenerators: "Все генераторы", searchPlaceholder: "Поиск по имени, заметке или стилю...", compare: "Сравнить", recentHistory: "Недавняя история генераций", emptyHistory: "История пуста" },
    hi: { compareLimit: "आप एक बार में अधिकतम 4 नामों की तुलना कर सकते हैं।", localBadge: "स्थानीय व्यक्तिगत स्थान", exportJson: "JSON में सबका बैकअप लें", exportCsv: "CSV के रूप में निर्यात करें", restore: "JSON फ़ाइल पुनर्स्थापित करें", allCollections: "सभी संग्रह", noCollection: "कोई संग्रह नहीं", allGenerators: "सभी जनरेटर", searchPlaceholder: "नाम, नोट या शैली से फ़िल्टर करें...", compare: "तुलना करें", recentHistory: "हाल का जनरेशन इतिहास", emptyHistory: "इतिहास खाली है" },
    nl: { compareLimit: "Je kunt maximaal 4 namen tegelijk vergelijken.", localBadge: "LOKALE PERSOONLIJKE RUIMTE", exportJson: "Alles als JSON back-uppen", exportCsv: "Exporteren als CSV", restore: "JSON-bestand herstellen", allCollections: "Alle collecties", noCollection: "Geen collectie", allGenerators: "Alle generators", searchPlaceholder: "Filter op naam, notitie of stijl...", compare: "Vergelijken", recentHistory: "Recente generatiegeschiedenis", emptyHistory: "Geschiedenis is leeg" },
    pl: { compareLimit: "Możesz porównać maksymalnie 4 nazwy naraz.", localBadge: "LOKALNA PRZESTRZEŃ OSOBISTA", exportJson: "Zapisz kopię w JSON", exportCsv: "Eksportuj do CSV", restore: "Przywróć plik JSON", allCollections: "Wszystkie kolekcje", noCollection: "Bez kolekcji", allGenerators: "Wszystkie generatory", searchPlaceholder: "Filtruj według nazwy, notatki lub stylu...", compare: "Porównaj", recentHistory: "Ostatnia historia generowania", emptyHistory: "Historia jest pusta" },
    sv: { compareLimit: "Du kan jämföra högst 4 namn åt gången.", localBadge: "LOKALT PERSONLIGT UTRYMME", exportJson: "Säkerhetskopiera som JSON", exportCsv: "Exportera som CSV", restore: "Återställ JSON-fil", allCollections: "Alla samlingar", noCollection: "Ingen samling", allGenerators: "Alla generatorer", searchPlaceholder: "Filtrera efter namn, anteckning eller stil...", compare: "Jämför", recentHistory: "Senaste genereringshistorik", emptyHistory: "Historiken är tom" },
    vi: { compareLimit: "Bạn có thể so sánh tối đa 4 tên cùng lúc.", localBadge: "KHÔNG GIAN CÁ NHÂN CỤC BỘ", exportJson: "Sao lưu tất cả dưới dạng JSON", exportCsv: "Xuất bảng CSV", restore: "Khôi phục tệp JSON", allCollections: "Tất cả bộ sưu tập", noCollection: "Chưa phân loại", allGenerators: "Tất cả trình tạo", searchPlaceholder: "Lọc theo tên, ghi chú hoặc phong cách...", compare: "So sánh", recentHistory: "Lịch sử tạo gần đây", emptyHistory: "Lịch sử trống" },
    id: { compareLimit: "Anda dapat membandingkan hingga 4 nama sekaligus.", localBadge: "RUANG PRIBADI LOKAL", exportJson: "Cadangkan semua sebagai JSON", exportCsv: "Ekspor sebagai CSV", restore: "Pulihkan file JSON", allCollections: "Semua koleksi", noCollection: "Tanpa koleksi", allGenerators: "Semua generator", searchPlaceholder: "Filter berdasarkan nama, catatan, atau gaya...", compare: "Bandingkan", recentHistory: "Riwayat pembuatan terbaru", emptyHistory: "Riwayat kosong" },
    th: { compareLimit: "คุณสามารถเปรียบเทียบชื่อได้สูงสุด 4 ชื่อพร้อมกัน", localBadge: "พื้นที่ส่วนตัวในเครื่อง", exportJson: "สำรองทั้งหมดเป็น JSON", exportCsv: "ส่งออกเป็น CSV", restore: "กู้คืนไฟล์ JSON", allCollections: "คอลเลกชันทั้งหมด", noCollection: "ไม่มีคอลเลกชัน", allGenerators: "ตัวสร้างทั้งหมด", searchPlaceholder: "กรองตามชื่อ บันทึก หรือสไตล์...", compare: "เปรียบเทียบ", recentHistory: "ประวัติการสร้างล่าสุด", emptyHistory: "ประวัติว่างเปล่า" },
    el: { compareLimit: "Μπορείτε να συγκρίνετε έως 4 ονόματα ταυτόχρονα.", localBadge: "ΤΟΠΙΚΟΣ ΠΡΟΣΩΠΙΚΟΣ ΧΩΡΟΣ", exportJson: "Αντίγραφο ασφαλείας σε JSON", exportCsv: "Εξαγωγή σε CSV", restore: "Επαναφορά αρχείου JSON", allCollections: "Όλες οι συλλογές", noCollection: "Χωρίς συλλογή", allGenerators: "Όλες οι γεννήτριες", searchPlaceholder: "Φιλτράρισμα με όνομα, σημείωση ή στυλ...", compare: "Σύγκριση", recentHistory: "Πρόσφατο ιστορικό δημιουργίας", emptyHistory: "Το ιστορικό είναι κενό" },
    he: { compareLimit: "ניתן להשוות עד 4 שמות בו־זמנית.", localBadge: "מרחב אישי מקומי", exportJson: "גיבוי הכול כ־JSON", exportCsv: "ייצוא כטבלת CSV", restore: "שחזור קובץ JSON", allCollections: "כל האוספים", noCollection: "ללא אוסף", allGenerators: "כל המחוללים", searchPlaceholder: "סינון לפי שם, הערה או סגנון...", compare: "השוואה", recentHistory: "היסטוריית יצירה אחרונה", emptyHistory: "ההיסטוריה ריקה" },
    cs: { compareLimit: "Najednou můžete porovnat až 4 jména.", localBadge: "MÍSTNÍ OSOBNÍ PROSTOR", exportJson: "Zálohovat vše do JSON", exportCsv: "Exportovat jako CSV", restore: "Obnovit soubor JSON", allCollections: "Všechny kolekce", noCollection: "Bez kolekce", allGenerators: "Všechny generátory", searchPlaceholder: "Filtrovat podle jména, poznámky nebo stylu...", compare: "Porovnat", recentHistory: "Nedávná historie generování", emptyHistory: "Historie je prázdná" },
    ro: { compareLimit: "Poți compara cel mult 4 nume simultan.", localBadge: "SPAȚIU PERSONAL LOCAL", exportJson: "Fă backup în JSON", exportCsv: "Exportă ca tabel CSV", restore: "Restabilește fișierul JSON", allCollections: "Toate colecțiile", noCollection: "Fără colecție", allGenerators: "Toți generatorii", searchPlaceholder: "Filtrează după nume, notă sau stil...", compare: "Compară", recentHistory: "Istoricul generărilor recente", emptyHistory: "Istoricul este gol" },
    da: { compareLimit: "Du kan sammenligne op til 4 navne ad gangen.", localBadge: "LOKALT PERSONLIGT OMRÅDE", exportJson: "Sikkerhedskopiér som JSON", exportCsv: "Eksportér som CSV", restore: "Gendan JSON-fil", allCollections: "Alle samlinger", noCollection: "Ingen samling", allGenerators: "Alle generatorer", searchPlaceholder: "Filtrér efter navn, note eller stil...", compare: "Sammenlign", recentHistory: "Seneste genereringshistorik", emptyHistory: "Historikken er tom" },
    fi: { compareLimit: "Voit vertailla enintään neljää nimeä kerralla.", localBadge: "PAIKALLINEN HENKILÖKOHTAINEN TILA", exportJson: "Varmuuskopioi JSON-muodossa", exportCsv: "Vie CSV-taulukkona", restore: "Palauta JSON-tiedosto", allCollections: "Kaikki kokoelmat", noCollection: "Ei kokoelmaa", allGenerators: "Kaikki generaattorit", searchPlaceholder: "Suodata nimen, muistiinpanon tai tyylin mukaan...", compare: "Vertaa", recentHistory: "Viimeisin luontihistoria", emptyHistory: "Historia on tyhjä" },
    uk: { compareLimit: "Можна порівнювати одночасно до 4 імен.", localBadge: "ЛОКАЛЬНИЙ ОСОБИСТИЙ ПРОСТІР", exportJson: "Резервна копія всього у JSON", exportCsv: "Експорт у таблицю CSV", restore: "Відновити з файлу JSON", allCollections: "Усі добірки", noCollection: "Без добірки", allGenerators: "Усі генератори", searchPlaceholder: "Фільтр за іменем, нотаткою чи стилем...", compare: "Порівняти", recentHistory: "Недавня історія генерації", emptyHistory: "Історія порожня" },
    bn: { compareLimit: "একসঙ্গে সর্বোচ্চ ৪টি নাম তুলনা করা যায়।", localBadge: "স্থানীয় ব্যক্তিগত স্থান", exportJson: "সবকিছু JSON হিসেবে ব্যাকআপ করুন", exportCsv: "CSV স্প্রেডশিট হিসেবে রপ্তানি", restore: "JSON ফাইল থেকে পুনরুদ্ধার", allCollections: "সব সংগ্রহ", noCollection: "কোনো সংগ্রহ নেই", allGenerators: "সব জেনারেটর", searchPlaceholder: "নাম, নোট বা স্টাইল দিয়ে ফিল্টার করুন...", compare: "তুলনা", recentHistory: "সাম্প্রতিক তৈরির ইতিহাস", emptyHistory: "ইতিহাস খালি" },
    nb: { compareLimit: "Du kan sammenligne opptil 4 navn samtidig.", localBadge: "LOKALT PERSONLIG ROM", exportJson: "Sikkerhetskopier alt som JSON", exportCsv: "Eksporter som CSV-regneark", restore: "Gjenopprett fra en JSON-fil", allCollections: "Alle samlinger", noCollection: "Ingen samling", allGenerators: "Alle generatorer", searchPlaceholder: "Filtrer etter navn, notat eller stil...", compare: "Sammenlign", recentHistory: "Nylig genereringshistorikk", emptyHistory: "Historikken er tom" },
  };
  const controls = controlText[dataLang] || controlText.en;
  const extraLabels = getMyNamesAuditLabels(canonicalLanguage);
  const ui = getStudioMyNamesUiCopy(canonicalLanguage);
  const t = getTranslations(canonicalLanguage);

  const actionText: Record<string, {
    deleteCollectionConfirm: string; clearHistoryConfirm: string; clearHistory: string;
    assignFolder: string; copyName: string; deleteForever: string; editCollection: string;
    delete: string; save: string; like: string; recentHistoryShort: string;
    copyFiltered: string; copyAll: string; copied: string; copyShort: string;
  }> = {
    fr: { copyFiltered: "Copier les noms filtrés", copyAll: "Tout copier", copied: "Copié", copyShort: "Copier", deleteCollectionConfirm: "Supprimer toute votre collection ?", clearHistoryConfirm: "Vider l’historique des générations ?", clearHistory: "Vider l’historique", assignFolder: "Classer dans un dossier...", copyName: "Copier le nom", deleteForever: "Supprimer définitivement", editCollection: "Modifier la collection", delete: "Supprimer", save: "Enregistrer", like: "Aimer", recentHistoryShort: "Historique récent" },
    en: { copyFiltered: "Copy filtered names", copyAll: "Copy all", copied: "Copied", copyShort: "Copy", deleteCollectionConfirm: "Delete your entire collection?", clearHistoryConfirm: "Clear generation history?", clearHistory: "Clear history", assignFolder: "Move to a collection...", copyName: "Copy name", deleteForever: "Delete permanently", editCollection: "Edit collection", delete: "Delete", save: "Save", like: "Like", recentHistoryShort: "Recent history" },
    es: { copyFiltered: "Copiar nombres filtrados", copyAll: "Copiar todo", copied: "Copiado", copyShort: "Copiar", deleteCollectionConfirm: "¿Eliminar toda tu colección?", clearHistoryConfirm: "¿Vaciar el historial de generación?", clearHistory: "Vaciar historial", assignFolder: "Organizar en una carpeta...", copyName: "Copiar nombre", deleteForever: "Eliminar definitivamente", editCollection: "Editar colección", delete: "Eliminar", save: "Guardar", like: "Me gusta", recentHistoryShort: "Historial reciente" },
    de: { copyFiltered: "Gefilterte Namen kopieren", copyAll: "Alle kopieren", copied: "Kopiert", copyShort: "Kopieren", deleteCollectionConfirm: "Gesamte Sammlung löschen?", clearHistoryConfirm: "Generierungsverlauf leeren?", clearHistory: "Verlauf leeren", assignFolder: "In einen Ordner verschieben...", copyName: "Namen kopieren", deleteForever: "Endgültig löschen", editCollection: "Sammlung bearbeiten", delete: "Löschen", save: "Speichern", like: "Gefällt mir", recentHistoryShort: "Letzter Verlauf" },
    ar: { copyFiltered: "نسخ الأسماء المُصفّاة", copyAll: "نسخ الكل", copied: "تم النسخ", copyShort: "نسخ", deleteCollectionConfirm: "هل تريد حذف مجموعتك بالكامل؟", clearHistoryConfirm: "هل تريد مسح سجل التوليد؟", clearHistory: "مسح السجل", assignFolder: "التصنيف في مجلد...", copyName: "نسخ الاسم", deleteForever: "حذف نهائي", editCollection: "تعديل المجموعة", delete: "حذف", save: "حفظ", like: "إعجاب", recentHistoryShort: "السجل الأخير" },
    pt: { copyFiltered: "Copiar nomes filtrados", copyAll: "Copiar tudo", copied: "Copiado", copyShort: "Copiar", deleteCollectionConfirm: "Excluir toda a sua coleção?", clearHistoryConfirm: "Limpar o histórico de geração?", clearHistory: "Limpar histórico", assignFolder: "Organizar em uma pasta...", copyName: "Copiar nome", deleteForever: "Excluir permanentemente", editCollection: "Editar coleção", delete: "Excluir", save: "Salvar", like: "Curtir", recentHistoryShort: "Histórico recente" },
    it: { copyFiltered: "Copia i nomi filtrati", copyAll: "Copia tutto", copied: "Copiato", copyShort: "Copia", deleteCollectionConfirm: "Eliminare tutta la raccolta?", clearHistoryConfirm: "Svuotare la cronologia delle generazioni?", clearHistory: "Svuota cronologia", assignFolder: "Organizza in una cartella...", copyName: "Copia nome", deleteForever: "Elimina definitivamente", editCollection: "Modifica raccolta", delete: "Elimina", save: "Salva", like: "Mi piace", recentHistoryShort: "Cronologia recente" },
    tr: { copyFiltered: "Filtrelenen adları kopyala", copyAll: "Tümünü kopyala", copied: "Kopyalandı", copyShort: "Kopyala", deleteCollectionConfirm: "Tüm koleksiyon silinsin mi?", clearHistoryConfirm: "Oluşturma geçmişi temizlensin mi?", clearHistory: "Geçmişi temizle", assignFolder: "Bir klasöre yerleştir...", copyName: "İsmi kopyala", deleteForever: "Kalıcı olarak sil", editCollection: "Koleksiyonu düzenle", delete: "Sil", save: "Kaydet", like: "Beğen", recentHistoryShort: "Son geçmiş" },
    ja: { copyFiltered: "絞り込んだ名前をコピー", copyAll: "すべてコピー", copied: "コピーしました", copyShort: "コピー", deleteCollectionConfirm: "コレクション全体を削除しますか？", clearHistoryConfirm: "生成履歴を消去しますか？", clearHistory: "履歴を消去", assignFolder: "フォルダーに分類...", copyName: "名前をコピー", deleteForever: "完全に削除", editCollection: "コレクションを編集", delete: "削除", save: "保存", like: "いいね", recentHistoryShort: "最近の履歴" },
    ko: { copyFiltered: "필터링된 이름 복사", copyAll: "모두 복사", copied: "복사됨", copyShort: "복사", deleteCollectionConfirm: "컬렉션 전체를 삭제할까요?", clearHistoryConfirm: "생성 기록을 지울까요?", clearHistory: "기록 지우기", assignFolder: "폴더에 정리...", copyName: "이름 복사", deleteForever: "영구 삭제", editCollection: "컬렉션 편집", delete: "삭제", save: "저장", like: "좋아요", recentHistoryShort: "최근 기록" },
    zh: { copyFiltered: "复制筛选后的名称", copyAll: "全部复制", copied: "已复制", copyShort: "复制", deleteCollectionConfirm: "删除整个收藏集？", clearHistoryConfirm: "清除生成历史记录？", clearHistory: "清除历史", assignFolder: "移至收藏集...", copyName: "复制名称", deleteForever: "永久删除", editCollection: "编辑收藏集", delete: "删除", save: "保存", like: "喜欢", recentHistoryShort: "最近记录" },
    ru: { copyFiltered: "Копировать отфильтрованные имена", copyAll: "Копировать всё", copied: "Скопировано", copyShort: "Копировать", deleteCollectionConfirm: "Удалить всю коллекцию?", clearHistoryConfirm: "Очистить историю генераций?", clearHistory: "Очистить историю", assignFolder: "Переместить в коллекцию...", copyName: "Копировать имя", deleteForever: "Удалить навсегда", editCollection: "Изменить коллекцию", delete: "Удалить", save: "Сохранить", like: "Нравится", recentHistoryShort: "Недавняя история" },
    hi: { copyFiltered: "फ़िल्टर किए गए नाम कॉपी करें", copyAll: "सभी कॉपी करें", copied: "कॉपी किया गया", copyShort: "कॉपी करें", deleteCollectionConfirm: "पूरा संग्रह हटाएँ?", clearHistoryConfirm: "जनरेशन इतिहास साफ़ करें?", clearHistory: "इतिहास साफ़ करें", assignFolder: "संग्रह में ले जाएँ...", copyName: "नाम कॉपी करें", deleteForever: "हमेशा के लिए हटाएँ", editCollection: "संग्रह संपादित करें", delete: "हटाएँ", save: "सहेजें", like: "पसंद", recentHistoryShort: "हाल का इतिहास" },
    nl: { copyFiltered: "Gefilterde namen kopiëren", copyAll: "Alles kopiëren", copied: "Gekopieerd", copyShort: "Kopiëren", deleteCollectionConfirm: "Je volledige collectie verwijderen?", clearHistoryConfirm: "Generatiegeschiedenis wissen?", clearHistory: "Geschiedenis wissen", assignFolder: "Verplaatsen naar collectie...", copyName: "Naam kopiëren", deleteForever: "Definitief verwijderen", editCollection: "Collectie bewerken", delete: "Verwijderen", save: "Opslaan", like: "Leuk", recentHistoryShort: "Recente geschiedenis" },
    pl: { copyFiltered: "Kopiuj przefiltrowane nazwy", copyAll: "Kopiuj wszystko", copied: "Skopiowano", copyShort: "Kopiuj", deleteCollectionConfirm: "Usunąć całą kolekcję?", clearHistoryConfirm: "Wyczyścić historię generowania?", clearHistory: "Wyczyść historię", assignFolder: "Przenieś do kolekcji...", copyName: "Kopiuj nazwę", deleteForever: "Usuń na stałe", editCollection: "Edytuj kolekcję", delete: "Usuń", save: "Zapisz", like: "Lubię", recentHistoryShort: "Ostatnia historia" },
    sv: { copyFiltered: "Kopiera filtrerade namn", copyAll: "Kopiera alla", copied: "Kopierat", copyShort: "Kopiera", deleteCollectionConfirm: "Ta bort hela samlingen?", clearHistoryConfirm: "Rensa genereringshistoriken?", clearHistory: "Rensa historik", assignFolder: "Flytta till samling...", copyName: "Kopiera namn", deleteForever: "Ta bort permanent", editCollection: "Redigera samling", delete: "Ta bort", save: "Spara", like: "Gilla", recentHistoryShort: "Senaste historik" },
    vi: { copyFiltered: "Sao chép tên đã lọc", copyAll: "Sao chép tất cả", copied: "Đã sao chép", copyShort: "Sao chép", deleteCollectionConfirm: "Xóa toàn bộ bộ sưu tập?", clearHistoryConfirm: "Xóa lịch sử tạo tên?", clearHistory: "Xóa lịch sử", assignFolder: "Chuyển vào bộ sưu tập...", copyName: "Sao chép tên", deleteForever: "Xóa vĩnh viễn", editCollection: "Chỉnh sửa bộ sưu tập", delete: "Xóa", save: "Lưu", like: "Thích", recentHistoryShort: "Lịch sử gần đây" },
    id: { copyFiltered: "Salin nama yang difilter", copyAll: "Salin semua", copied: "Disalin", copyShort: "Salin", deleteCollectionConfirm: "Hapus seluruh koleksi?", clearHistoryConfirm: "Hapus riwayat pembuatan?", clearHistory: "Hapus riwayat", assignFolder: "Pindahkan ke koleksi...", copyName: "Salin nama", deleteForever: "Hapus permanen", editCollection: "Edit koleksi", delete: "Hapus", save: "Simpan", like: "Suka", recentHistoryShort: "Riwayat terbaru" },
    th: { copyFiltered: "คัดลอกชื่อที่กรองแล้ว", copyAll: "คัดลอกทั้งหมด", copied: "คัดลอกแล้ว", copyShort: "คัดลอก", deleteCollectionConfirm: "ลบคอลเลกชันทั้งหมดหรือไม่", clearHistoryConfirm: "ล้างประวัติการสร้างหรือไม่", clearHistory: "ล้างประวัติ", assignFolder: "ย้ายไปยังคอลเลกชัน...", copyName: "คัดลอกชื่อ", deleteForever: "ลบถาวร", editCollection: "แก้ไขคอลเลกชัน", delete: "ลบ", save: "บันทึก", like: "ถูกใจ", recentHistoryShort: "ประวัติล่าสุด" },
    el: { copyFiltered: "Αντιγραφή φιλτραρισμένων ονομάτων", copyAll: "Αντιγραφή όλων", copied: "Αντιγράφηκε", copyShort: "Αντιγραφή", deleteCollectionConfirm: "Να διαγραφεί ολόκληρη η συλλογή;", clearHistoryConfirm: "Να διαγραφεί το ιστορικό δημιουργίας;", clearHistory: "Εκκαθάριση ιστορικού", assignFolder: "Μετακίνηση σε συλλογή...", copyName: "Αντιγραφή ονόματος", deleteForever: "Οριστική διαγραφή", editCollection: "Επεξεργασία συλλογής", delete: "Διαγραφή", save: "Αποθήκευση", like: "Μου αρέσει", recentHistoryShort: "Πρόσφατο ιστορικό" },
    he: { copyFiltered: "העתקת שמות מסוננים", copyAll: "העתקת הכול", copied: "הועתק", copyShort: "העתקה", deleteCollectionConfirm: "למחוק את כל האוסף?", clearHistoryConfirm: "לנקות את היסטוריית היצירה?", clearHistory: "ניקוי היסטוריה", assignFolder: "העברה לאוסף...", copyName: "העתקת שם", deleteForever: "מחיקה לצמיתות", editCollection: "עריכת אוסף", delete: "מחיקה", save: "שמירה", like: "אהבתי", recentHistoryShort: "היסטוריה אחרונה" },
    cs: { copyFiltered: "Kopírovat filtrovaná jména", copyAll: "Kopírovat vše", copied: "Zkopírováno", copyShort: "Kopírovat", deleteCollectionConfirm: "Smazat celou kolekci?", clearHistoryConfirm: "Vymazat historii generování?", clearHistory: "Vymazat historii", assignFolder: "Přesunout do kolekce...", copyName: "Kopírovat jméno", deleteForever: "Trvale smazat", editCollection: "Upravit kolekci", delete: "Smazat", save: "Uložit", like: "Líbí se mi", recentHistoryShort: "Nedávná historie" },
    ro: { copyFiltered: "Copiază numele filtrate", copyAll: "Copiază tot", copied: "Copiat", copyShort: "Copiază", deleteCollectionConfirm: "Ștergi întreaga colecție?", clearHistoryConfirm: "Ștergi istoricul generării?", clearHistory: "Șterge istoricul", assignFolder: "Mută în colecție...", copyName: "Copiază numele", deleteForever: "Șterge definitiv", editCollection: "Editează colecția", delete: "Șterge", save: "Salvează", like: "Îmi place", recentHistoryShort: "Istoric recent" },
    da: { copyFiltered: "Kopiér filtrerede navne", copyAll: "Kopiér alle", copied: "Kopieret", copyShort: "Kopiér", deleteCollectionConfirm: "Slet hele samlingen?", clearHistoryConfirm: "Rydde genereringshistorikken?", clearHistory: "Ryd historik", assignFolder: "Flyt til samling...", copyName: "Kopiér navn", deleteForever: "Slet permanent", editCollection: "Rediger samling", delete: "Slet", save: "Gem", like: "Synes godt om", recentHistoryShort: "Seneste historik" },
    fi: { copyFiltered: "Kopioi suodatetut nimet", copyAll: "Kopioi kaikki", copied: "Kopioitu", copyShort: "Kopioi", deleteCollectionConfirm: "Poistetaanko koko kokoelma?", clearHistoryConfirm: "Tyhjennetäänkö luontihistoria?", clearHistory: "Tyhjennä historia", assignFolder: "Siirrä kokoelmaan...", copyName: "Kopioi nimi", deleteForever: "Poista pysyvästi", editCollection: "Muokkaa kokoelmaa", delete: "Poista", save: "Tallenna", like: "Tykkää", recentHistoryShort: "Viimeisin historia" },
    uk: { copyFiltered: "Копіювати відфільтровані імена", copyAll: "Копіювати все", copied: "Скопійовано", copyShort: "Копіювати", deleteCollectionConfirm: "Видалити всю добірку?", clearHistoryConfirm: "Очистити історію генерації?", clearHistory: "Очистити історію", assignFolder: "Перемістити до добірки...", copyName: "Копіювати ім’я", deleteForever: "Видалити назавжди", editCollection: "Редагувати добірку", delete: "Видалити", save: "Зберегти", like: "Подобається", recentHistoryShort: "Нещодавня історія" },
    bn: { copyFiltered: "ফিল্টার করা নাম কপি করুন", copyAll: "সব কপি করুন", copied: "কপি হয়েছে", copyShort: "কপি", deleteCollectionConfirm: "আপনার পুরো সংগ্রহ মুছে ফেলবেন?", clearHistoryConfirm: "তৈরির ইতিহাস মুছবেন?", clearHistory: "ইতিহাস মুছুন", assignFolder: "একটি সংগ্রহে সরান...", copyName: "নাম কপি করুন", deleteForever: "স্থায়ীভাবে মুছুন", editCollection: "সংগ্রহ সম্পাদনা", delete: "মুছুন", save: "সংরক্ষণ", like: "পছন্দ", recentHistoryShort: "সাম্প্রতিক ইতিহাস" },
    nb: { copyFiltered: "Kopier filtrerte navn", copyAll: "Kopier alle", copied: "Kopiert", copyShort: "Kopier", deleteCollectionConfirm: "Slette hele samlingen din?", clearHistoryConfirm: "Tømme genereringshistorikken?", clearHistory: "Tøm historikk", assignFolder: "Flytt til en samling...", copyName: "Kopier navnet", deleteForever: "Slett permanent", editCollection: "Rediger samling", delete: "Slett", save: "Lagre", like: "Lik", recentHistoryShort: "Nylig historikk" },
  };
  const actions = actionText[dataLang] || actionText.en;

  const [entries, setEntries] = useState<SavedNameEntry[]>([]);
  const [collections, setCollections] = useState<NamedCollection[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [stats, setStats] = useState<StorageStats>({
    total: 0,
    saved: 0,
    liked: 0,
    notes: 0,
    generators: 0,
    collections: 0,
    history: 0,
  });

  const [activeMainTab, setActiveMainTab] = useState<'names' | 'collections' | 'history'>('names');
  const [filterTab, setFilterTab] = useState<'all' | 'saved' | 'liked' | 'notes'>('all');
  const [filterGenerator, setFilterGenerator] = useState<string>('all');
  const [filterCollectionId, setFilterCollectionId] = useState<string>('all');
  const [ratingFilter, setRatingFilter] = useState<'all' | '5' | '4' | '3' | 'unrated'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'az' | 'za' | 'rating'>('newest');
  const [search, setSearch] = useState('');

  const [showQuickAdd, setShowQuickAdd] = useState(false);
  const [quickAddTab, setQuickAddTab] = useState<'single' | 'batch'>('single');
  const [quickName, setQuickName] = useState('');
  const [quickNote, setQuickNote] = useState('');
  const [quickCollectionId, setQuickCollectionId] = useState('');
  const [batchText, setBatchText] = useState('');
  const [quickAddError, setQuickAddError] = useState<string | null>(null);

  const [bulkMode, setBulkMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [confirmBulkDelete, setConfirmBulkDelete] = useState(false);

  const [historySearch, setHistorySearch] = useState('');
  const [historyGenerator, setHistoryGenerator] = useState('all');
  const [visibleNamesLimit, setVisibleNamesLimit] = useState(60);
  const [visibleHistoryLimit, setVisibleHistoryLimit] = useState(60);
  const [copiedHistoryAll, setCopiedHistoryAll] = useState(false);
  const [copiedCollectionId, setCopiedCollectionId] = useState<string | null>(null);

  const [copiedName, setCopiedName] = useState<string | null>(null);
  const [copiedAll, setCopiedAll] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showClearHistoryConfirm, setShowClearHistoryConfirm] = useState(false);
  const [confirmDeleteCollectionId, setConfirmDeleteCollectionId] = useState<string | null>(null);
  const [confirmDeleteEntryId, setConfirmDeleteEntryId] = useState<string | null>(null);

  const [selectedForCompare, setSelectedForCompare] = useState<string[]>([]);
  const [compareNotice, setCompareNotice] = useState<string | null>(null);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const [editingCollection, setEditingCollection] = useState<NamedCollection | null | undefined>(undefined);
  const [activeNoteModal, setActiveNoteModal] = useState<{
    name: string;
    generatorId: string;
    style: string;
  } | null>(null);
  const [activeAnalysisItem, setActiveAnalysisItem] = useState<{
    item: GeneratedName;
    batchNames?: string[];
  } | null>(null);
  const analysisLabels = getUnifiedAnalysisLabels(currentLanguage);

  const [importStatus, setImportStatus] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const reloadData = () => {
    setEntries(getSavedNames());
    setCollections(getCollections());
    setHistory(getGenerationHistory());
    setStats(getNameForgeStats());
  };

  const [catalogMetaMap, setCatalogMetaMap] = useState<Map<string, CatalogCategory>>(() => new Map());

  useEffect(() => {
    const hasCatalogId =
      entries.some((e) => !(e.generator in GENERATORS_METADATA)) ||
      history.some((h) => !(h.generator in GENERATORS_METADATA));
    if (!hasCatalogId || catalogMetaMap.size > 0) return;
    let cancelled = false;
    loadAllCatalogCategories()
      .then((items) => {
        if (cancelled) return;
        const map = new Map<string, CatalogCategory>();
        for (const cat of items) map.set(cat.id, cat);
        setCatalogMetaMap(map);
      })
      .catch(() => {
        // Fallback helper below still humanizes raw catalog slugs gracefully.
      });
    return () => {
      cancelled = true;
    };
  }, [entries, history, catalogMetaMap.size]);

  const catalogLangKey = canonicalLanguage === 'fr' ? 'fr' : 'en';
  const ui16Catalog = CATALOG_GENERATOR_UI[normalizeCatalogLocale(currentLanguage)];

  const resolveGeneratorLabel = (genId: string): string => {
    if (genId in GENERATORS_METADATA) {
      return getLocalizedGeneratorShortTitle(genId as GeneratorId, currentLanguage, genId);
    }
    const cat = catalogMetaMap.get(genId);
    if (cat) return getCategoryDisplayName(cat, catalogLangKey);
    const cleaned = genId.replace(/^[a-z]{2,4}-/, '').replace(/[-_]+/g, ' ').trim();
    return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : genId;
  };

  const resolveGeneratorDescription = (genId: string): string => {
    if (genId in GENERATORS_METADATA) {
      return GENERATORS_METADATA[genId as GeneratorId].description;
    }
    const cat = catalogMetaMap.get(genId);
    if (cat) return getCategoryDisplayDescription(cat, catalogLangKey);
    return GENERATORS_METADATA.fantasy.description;
  };

  const resolveStyleLabel = (style: string, genId: string): string => {
    if (!(genId in GENERATORS_METADATA) && style in ui16Catalog.styles) {
      return ui16Catalog.styles[style as CatalogToneStyle];
    }
    return getLocalizedStyleLabel(style, currentLanguage, genId);
  };

  useEffect(() => {
    reloadData();
    const unsubscribe = subscribeToStorage(reloadData);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setVisibleNamesLimit(60);
  }, [filterTab, filterGenerator, filterCollectionId, ratingFilter, sortBy, search]);

  useEffect(() => {
    setVisibleHistoryLimit(60);
  }, [historySearch, historyGenerator]);

  const handleCopySingle = async (name: string) => {
    const ok = await copyToClipboard(name);
    if (ok) {
      setCopiedName(name);
      setTimeout(() => setCopiedName(null), 1400);
    }
  };

  const handleCopyAll = async () => {
    if (!filteredEntries.length) return;
    const text = filteredEntries.map((e) => e.name).join('\n');
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1600);
    }
  };

  const showTransientStatus = (message: string, duration = 3500) => {
    setImportStatus(message);
    window.setTimeout(() => setImportStatus(null), duration);
  };

  const handleExportJSON = () => {
    const jsonStr = exportDataJSON();
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nameforge-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showTransientStatus(`${ui.exportSuccess} (JSON)`);
  };

  const handleExportCSV = () => {
    const csvStr = exportDataCSV();
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nameforge-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showTransientStatus(`${ui.exportSuccess} (CSV)`);
  };

  const handleExportTXT = () => {
    const list = filteredEntries.length ? filteredEntries : entries;
    if (!list.length) return;
    const text = list.map((e) => e.name).join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nameforge-names-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showTransientStatus(`${ui.exportSuccess} (TXT)`);
  };

  const handleExportMarkdown = () => {
    const list = filteredEntries.length ? filteredEntries : entries;
    if (!list.length) return;
    const colMap = new Map(collections.map((c) => [c.id, c.name]));
    const lines = [
      `# ${t.nav.myNames} (${list.length})`,
      '',
      ...list.map((e) => {
        const meta: string[] = [];
        if (e.rating) meta.push(`${e.rating}/5`);
        if (e.collectionId && colMap.has(e.collectionId)) meta.push(colMap.get(e.collectionId)!);
        if (e.generator) meta.push(e.generator);
        const suffix = meta.length ? ` — *${meta.join(' · ')}*` : '';
        const noteLine = e.note ? `\n  > ${e.note.replace(/\r?\n/g, ' ')}` : '';
        return `- **${e.name}**${suffix}${noteLine}`;
      }),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nameforge-shortlist-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showTransientStatus(`${ui.exportSuccess} (Markdown)`);
  };

  const handleQuickAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = quickName.trim();
    if (!clean) {
      setQuickAddError(ui.quickAddEmptyError);
      return;
    }
    const res = upsertSavedName({
      name: clean,
      generator: 'custom',
      style: 'manual',
      note: quickNote.trim() || undefined,
      collectionId: quickCollectionId || undefined,
      saved: true,
    });
    if (res.status === 'limit_reached') {
      setQuickAddError(ui.limitReachedNames);
      return;
    }
    if (res.status !== 'invalid') {
      setQuickName('');
      setQuickNote('');
      setQuickAddError(null);
      setActiveMainTab('names');
      reloadData();
      showTransientStatus(res.status === 'added' ? ui.quickAddAdded : ui.quickAddUpdated);
    }
  };

  const handleBatchImportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parts = batchText
      .split(/\r?\n|,|;/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (!parts.length) {
      setQuickAddError(ui.quickAddEmptyError);
      return;
    }
    const res = bulkUpsertSavedNames(
      parts.map((name) => ({ name })),
      {
        generator: 'custom',
        style: 'manual',
        collectionId: quickCollectionId || undefined,
      }
    );
    setQuickAddError(null);
    if (res.added > 0 || res.updated > 0) {
      setBatchText('');
      setActiveMainTab('names');
      reloadData();
    }
    showTransientStatus(
      ui.batchImportResult
        .replace('{added}', String(res.added))
        .replace('{updated}', String(res.updated))
        .replace('{skipped}', String(res.skippedLimit)),
      4500
    );
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_IMPORT_JSON_BYTES) {
      setImportStatus(`${extraLabels.importError}: ${getLocalizedStorageError('fileTooLarge', canonicalLanguage)}`);
      setTimeout(() => setImportStatus(null), 5000);
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content !== 'string') {
        setImportStatus(`${extraLabels.importError}: ${getLocalizedStorageError('jsonReadError', canonicalLanguage)}`);
        setTimeout(() => setImportStatus(null), 5000);
        return;
      }
      const res = importDataJSON(content);
      if (res.success) {
        setImportStatus(
          extraLabels.importSuccess
            .replace('{added}', String(res.added))
            .replace('{updated}', String(res.updated))
            .replace('{skipped}', String(res.skipped))
        );
        reloadData();
      } else {
        setImportStatus(`${extraLabels.importError}: ${res.errors.join(', ')}`);
      }
      setTimeout(() => setImportStatus(null), 5000);
    };
    reader.onerror = () => {
      setImportStatus(`${extraLabels.importError}: ${getLocalizedStorageError('jsonReadError', canonicalLanguage)}`);
      setTimeout(() => setImportStatus(null), 5000);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleToggleCompareSelection = (name: string) => {
    if (selectedForCompare.includes(name)) {
      setSelectedForCompare(selectedForCompare.filter((n) => n !== name));
      setCompareNotice(null);
    } else {
      if (selectedForCompare.length >= 4) {
        setCompareNotice(controls.compareLimit);
        return;
      }
      setCompareNotice(null);
      setSelectedForCompare([...selectedForCompare, name]);
    }
  };

  const handleRate = (name: string, r: number, currentRating: number = 0) => {
    const next = currentRating === r ? 0 : r;
    setStoredRating(name, next);
    reloadData();
  };

  const handleDelete = (name: string, generator?: string, id?: string) => {
    deleteSavedName(name, generator);
    setSelectedForCompare(selectedForCompare.filter((n) => n !== name));
    if (id) setSelectedIds((prev) => prev.filter((x) => x !== id));
    reloadData();
  };

  const handleClearEverything = () => {
    clearAllSavedNames();
    setShowClearConfirm(false);
    setSelectedForCompare([]);
    setSelectedIds([]);
    setConfirmBulkDelete(false);
    reloadData();
  };

  const handleClearHistory = () => {
    clearGenerationHistory();
    setShowClearHistoryConfirm(false);
    reloadData();
  };

  const handleToggleBulkSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setConfirmBulkDelete(false);
  };

  const handleBulkCopySelected = async () => {
    const names = entries.filter((e) => selectedIds.includes(e.id)).map((e) => e.name);
    if (!names.length) return;
    const ok = await copyToClipboard(names.join('\n'));
    if (ok) showTransientStatus(`${actions.copied} (${names.length})`, 2200);
  };

  const handleBulkMove = (targetCollectionId: string) => {
    if (!selectedIds.length) return;
    const count = bulkAssignCollection(selectedIds, targetCollectionId || undefined);
    if (count > 0) {
      reloadData();
      showTransientStatus(`${count}`, 2200);
    }
  };

  const handleBulkDeleteConfirmed = () => {
    if (!selectedIds.length) return;
    bulkDeleteSavedNames(selectedIds);
    setSelectedIds([]);
    setConfirmBulkDelete(false);
    setBulkMode(false);
    reloadData();
  };

  const handleCopyCollectionNames = async (colId: string) => {
    const names = entries.filter((e) => e.collectionId === colId).map((e) => e.name);
    if (!names.length) return;
    const ok = await copyToClipboard(names.join('\n'));
    if (ok) {
      setCopiedCollectionId(colId);
      setTimeout(() => setCopiedCollectionId(null), 1500);
    }
  };

  const availableGenerators = Array.from(
    new Set(entries.map((item) => item.generator).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const availableHistoryGenerators = Array.from(
    new Set(history.map((item) => item.generator).filter(Boolean))
  ).sort((a, b) => a.localeCompare(b));

  const filteredHistory = history.filter((item) => {
    if (historyGenerator !== 'all' && item.generator !== historyGenerator) return false;
    if (historySearch.trim()) {
      const q = historySearch.toLowerCase();
      if (
        !item.name.toLowerCase().includes(q) &&
        !(item.style || '').toLowerCase().includes(q) &&
        !(item.generator || '').toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    return true;
  });

  const handleCopyVisibleHistory = async () => {
    if (!filteredHistory.length) return;
    const ok = await copyToClipboard(filteredHistory.map((h) => h.name).join('\n'));
    if (ok) {
      setCopiedHistoryAll(true);
      setTimeout(() => setCopiedHistoryAll(false), 1600);
    }
  };

  const handleSaveVisibleHistory = () => {
    if (!filteredHistory.length) return;
    const res = bulkUpsertSavedNames(
      filteredHistory.map((h) => ({ name: h.name, generator: h.generator, style: h.style }))
    );
    reloadData();
    showTransientStatus(
      ui.batchImportResult
        .replace('{added}', String(res.added))
        .replace('{updated}', String(res.updated))
        .replace('{skipped}', String(res.skippedLimit)),
      4500
    );
  };

  const filteredEntries = entries
    .filter((item) => {
      if (filterTab === 'saved' && !item.saved) return false;
      if (filterTab === 'liked' && !item.liked) return false;
      if (filterTab === 'notes' && !item.note?.trim()) return false;

      if (filterGenerator !== 'all' && item.generator.toLowerCase() !== filterGenerator.toLowerCase()) {
        return false;
      }

      if (filterCollectionId !== 'all') {
        if (filterCollectionId === 'none' && item.collectionId) return false;
        if (filterCollectionId !== 'none' && item.collectionId !== filterCollectionId) return false;
      }

      if (ratingFilter === '5' && (item.rating || 0) < 5) return false;
      if (ratingFilter === '4' && (item.rating || 0) < 4) return false;
      if (ratingFilter === '3' && (item.rating || 0) < 3) return false;
      if (ratingFilter === 'unrated' && (item.rating || 0) > 0) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = item.name.toLowerCase().includes(q);
        const matchNote = item.note?.toLowerCase().includes(q);
        const matchStyle = item.style?.toLowerCase().includes(q);
        const matchGen = item.generator?.toLowerCase().includes(q);
        if (!matchName && !matchNote && !matchStyle && !matchGen) return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'az') return a.name.localeCompare(b.name, canonicalLanguage);
      if (sortBy === 'za') return b.name.localeCompare(a.name, canonicalLanguage);
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0) || b.createdAt.localeCompare(a.createdAt);
      if (sortBy === 'oldest') return a.createdAt.localeCompare(b.createdAt);
      return b.createdAt.localeCompare(a.createdAt);
    });

  const withNotesStatLabel = extraLabels.withNotes.replace(/^📝\s*/, '');

  return (
    <div
      dir={getTextDirection(currentLanguage)}
      lang={currentLanguage}
      className="nf-page nf-page-layout nf-library nf-personal-workspace py-10 text-start"
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileImport}
        accept=".json"
        className="hidden"
      />

      {activeNoteModal && (
        <NoteModal
          name={activeNoteModal.name}
          generatorId={activeNoteModal.generatorId}
          style={activeNoteModal.style}
          onClose={() => setActiveNoteModal(null)}
          onSave={reloadData}
        />
      )}

      {editingCollection !== undefined && (
        <CollectionModal
          collection={editingCollection}
          onClose={() => setEditingCollection(undefined)}
          onSaved={reloadData}
        />
      )}

      {showCompareModal && (
        <Suspense fallback={null}>
          <CompareModal
            initialNames={selectedForCompare}
            onInspectReport={(name, genId, style) => {
              const matchedResult = entries.find((e) => e.name.toLowerCase() === name.toLowerCase());
              const matchedHist = history.find((h) => h.name.toLowerCase() === name.toLowerCase());
              const targetGen = (matchedResult?.generator || matchedHist?.generator || genId) as GeneratorId;
              setShowCompareModal(false);
              setActiveAnalysisItem({
                item: {
                  name,
                  generatorId: targetGen,
                  style: matchedResult?.style || matchedHist?.style || style || 'default',
                  tone: '',
                  description: matchedResult?.note || '',
                  bestFor: '',
                  icon: '',
                },
                batchNames: selectedForCompare.length ? selectedForCompare : entries.map((e) => e.name),
              });
            }}
            onClose={() => setShowCompareModal(false)}
            onUpdate={reloadData}
          />
        </Suspense>
      )}

      {activeAnalysisItem && (
        <Suspense fallback={null}>
          <CompleteNameAnalysisModal
            item={activeAnalysisItem.item}
            batchNames={activeAnalysisItem.batchNames}
            onClose={() => setActiveAnalysisItem(null)}
            onUpdate={reloadData}
            onOpenNote={(name, generatorId, style) => {
              setActiveNoteModal({ name, generatorId, style });
            }}
          />
        </Suspense>
      )}

      {showClearConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="nf-surface w-full max-w-md border border-[var(--nf-danger-border)] rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5 text-[var(--nf-danger)]">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-base font-bold text-[var(--nf-ink)]">{actions.deleteCollectionConfirm}</h3>
            </div>
            <p className="text-xs text-[var(--nf-muted)] leading-relaxed">
              {t.settingsModal.confirmClearMsg} {ui.projectsKeptHint}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="nf-btn-secondary px-4 py-2 text-xs cursor-pointer"
              >
                {t.settingsModal.confirmClearCancel}
              </button>
              <button
                type="button"
                onClick={handleClearEverything}
                className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#b42338] hover:bg-[#991b2e] cursor-pointer"
              >
                {t.settingsModal.confirmClearYes}
              </button>
            </div>
          </div>
        </div>
      )}

      {showClearHistoryConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="nf-surface w-full max-w-md border border-[var(--nf-danger-border)] rounded-xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5 text-[var(--nf-danger)]">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-base font-bold text-[var(--nf-ink)]">{actions.clearHistoryConfirm}</h3>
            </div>
            <p className="text-xs text-[var(--nf-muted)] leading-relaxed">
              {actions.clearHistoryConfirm}
            </p>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowClearHistoryConfirm(false)}
                className="nf-btn-secondary px-4 py-2 text-xs cursor-pointer"
              >
                {t.settingsModal.confirmClearCancel}
              </button>
              <button
                type="button"
                onClick={handleClearHistory}
                className="px-4 py-2 rounded-lg text-xs font-bold text-white bg-[#b42338] hover:bg-[#991b2e] cursor-pointer"
              >
                {actions.clearHistory}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Editorial Foundry Archive Header */}
      <header className="nf-page-header text-start border-b border-[var(--nf-border)] pb-6 mb-0">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="min-w-0">
            <h1
              className="text-3xl sm:text-5xl font-bold tracking-tight text-[var(--nf-ink)] leading-tight"
              style={{ fontFamily: 'var(--nf-font-display)' }}
            >
              {t.nav.myNames}
            </h1>
            <p className="mt-1.5 text-sm text-[var(--nf-muted)] max-w-2xl leading-relaxed">
              {t.settingsModal.dataDesc}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowQuickAdd((v) => !v);
                setQuickAddError(null);
              }}
              aria-expanded={showQuickAdd}
              className="nf-btn-primary inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{ui.quickAddToggle}</span>
            </button>
          </div>
        </div>
      </header>

      {showQuickAdd && (
        <div
          className="nf-surface p-4 sm:p-5 rounded-[var(--nf-radius-card)] border border-[var(--nf-primary)] space-y-3"
          role="region"
          aria-label={ui.quickAddTitle}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={quickAddTab === 'single'}
                onClick={() => {
                  setQuickAddTab('single');
                  setQuickAddError(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                  quickAddTab === 'single'
                    ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                    : 'bg-[var(--nf-surface-muted)] text-[var(--nf-muted)] border-[var(--nf-border)] hover:text-[var(--nf-ink)]'
                }`}
              >
                {ui.singleTab}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={quickAddTab === 'batch'}
                onClick={() => {
                  setQuickAddTab('batch');
                  setQuickAddError(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer border ${
                  quickAddTab === 'batch'
                    ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                    : 'bg-[var(--nf-surface-muted)] text-[var(--nf-muted)] border-[var(--nf-border)] hover:text-[var(--nf-ink)]'
                }`}
              >
                {ui.batchImportTab}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowQuickAdd(false)}
              aria-label={ui.close}
              className="p-1 rounded-lg text-[var(--nf-subtle)] hover:text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {quickAddTab === 'single' ? (
            <form onSubmit={handleQuickAddSubmit} className="space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_180px_auto] gap-2.5">
                <input
                  type="text"
                  value={quickName}
                  onChange={(e) => {
                    setQuickName(e.target.value);
                    if (quickAddError) setQuickAddError(null);
                  }}
                  placeholder={ui.quickAddNamePlaceholder}
                  aria-label={ui.quickAddNamePlaceholder}
                  maxLength={120}
                  className="nf-input h-10 px-3 text-sm font-semibold"
                  autoFocus
                />
                <input
                  type="text"
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                  placeholder={ui.quickAddNotePlaceholder}
                  aria-label={ui.quickAddNotePlaceholder}
                  maxLength={300}
                  className="nf-input h-10 px-3 text-xs"
                />
                <select
                  value={quickCollectionId}
                  onChange={(e) => setQuickCollectionId(e.target.value)}
                  aria-label={controls.allCollections}
                  className="nf-input h-10 px-3 text-xs font-semibold cursor-pointer"
                >
                  <option value="">{controls.noCollection}</option>
                  {collections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="nf-btn-primary h-10 px-4 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{ui.quickAddSubmit}</span>
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleBatchImportSubmit} className="space-y-2.5">
              <textarea
                value={batchText}
                onChange={(e) => {
                  setBatchText(e.target.value);
                  if (quickAddError) setQuickAddError(null);
                }}
                rows={4}
                placeholder={ui.batchImportPlaceholder}
                aria-label={ui.batchImportTab}
                className="nf-input w-full p-3 text-sm leading-relaxed"
                autoFocus
              />
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <select
                  value={quickCollectionId}
                  onChange={(e) => setQuickCollectionId(e.target.value)}
                  aria-label={controls.allCollections}
                  className="nf-input h-9 px-3 text-xs font-semibold cursor-pointer"
                >
                  <option value="">{controls.noCollection}</option>
                  {collections.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="nf-btn-primary h-9 px-4 text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{ui.batchImportSubmit}</span>
                </button>
              </div>
            </form>
          )}

          {quickAddError && (
            <p className="text-xs font-semibold text-[var(--nf-danger)]">{quickAddError}</p>
          )}
        </div>
      )}

      {importStatus && (
        <div
          role="status"
          className="p-3.5 rounded-2xl bg-[var(--nf-primary-soft)] border border-[var(--nf-primary)] text-xs text-[var(--nf-ink)] text-center font-semibold animate-fade-in"
        >
          {importStatus}
        </div>
      )}

      {compareNotice && (
        <div
          role="status"
          className="p-3.5 rounded-2xl bg-[var(--nf-warning-bg)] border border-[var(--nf-warning-border)] text-xs text-[var(--nf-warning)] flex items-center justify-between gap-3 font-semibold animate-fade-in"
        >
          <span>{compareNotice}</span>
          <button
            type="button"
            onClick={() => setCompareNotice(null)}
            aria-label={t.settingsModal.confirmClearCancel}
            className="p-1 rounded-lg hover:bg-[var(--nf-surface)] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Unified Hairline Architectural Ledger */}
      <div className="nf-library-stats grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-px bg-[var(--nf-border)] border border-[var(--nf-border)] rounded-[var(--nf-radius-card)] overflow-hidden">
        <div className="bg-[var(--nf-surface)] px-3.5 py-3 text-start">
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--nf-ink)]">{stats.total}</div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] rtl:tracking-normal text-[var(--nf-subtle)] mt-1">
            {extraLabels.trackedNames}
          </div>
        </div>
        <div className="bg-[var(--nf-surface)] px-3.5 py-3 text-start">
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--nf-accent-ink)]">{stats.saved}</div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] rtl:tracking-normal text-[var(--nf-subtle)] mt-1">
            {t.nameCard.saved}
          </div>
        </div>
        <div className="bg-[var(--nf-surface)] px-3.5 py-3 text-start">
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--nf-danger)]">{stats.liked}</div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] rtl:tracking-normal text-[var(--nf-subtle)] mt-1">
            {t.nameCard.liked}
          </div>
        </div>
        <div className="bg-[var(--nf-surface)] px-3.5 py-3 text-start">
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--nf-secondary-ink)]">{stats.collections}</div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] rtl:tracking-normal text-[var(--nf-subtle)] mt-1">
            {copy.collections}
          </div>
        </div>
        <div className="bg-[var(--nf-surface)] px-3.5 py-3 text-start">
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--nf-warning)]">{stats.notes}</div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] rtl:tracking-normal text-[var(--nf-subtle)] mt-1">
            {withNotesStatLabel}
          </div>
        </div>
        <div className="bg-[var(--nf-surface)] px-3.5 py-3 text-start">
          <div className="font-mono text-2xl font-bold tabular-nums text-[var(--nf-success)]">{stats.history}</div>
          <div className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] rtl:tracking-normal text-[var(--nf-subtle)] mt-1">
            {actions.recentHistoryShort}
          </div>
        </div>
      </div>

      {/* 100-Slot Capacity Progress Bars */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[
          {
            label: ui.capacityNamesLabel,
            used: entries.length,
            max: MAX_SAVED_NAMES,
          },
          {
            label: ui.capacityHistoryLabel,
            used: history.length,
            max: MAX_HISTORY_ENTRIES,
          },
        ].map((meter) => {
          const pct = Math.min(100, Math.round((meter.used / meter.max) * 100));
          const color =
            meter.used >= meter.max
              ? 'var(--nf-danger)'
              : pct >= 85
              ? 'var(--nf-warning)'
              : 'var(--nf-primary)';
          return (
            <div
              key={meter.label}
              className="nf-surface px-4 py-2.5 rounded-[var(--nf-radius-control)] space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-semibold">
                <span className="uppercase tracking-[0.12em] rtl:tracking-normal text-[var(--nf-muted)]">
                  {meter.label}
                </span>
                <span className="tabular-nums" style={{ color: pct >= 85 ? color : 'var(--nf-ink)' }}>
                  {meter.used} / {meter.max}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--nf-surface-muted)]">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${pct}%`, backgroundColor: color }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Mode Tabs & Export/Backup Controls */}
      <div className="nf-library-tabs flex flex-col lg:flex-row lg:items-center justify-between border-b border-[var(--nf-border)] pb-3 gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0">
          <button
            type="button"
            onClick={() => setActiveMainTab('names')}
            aria-pressed={activeMainTab === 'names'}
            className={`px-3.5 py-2 text-xs font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 tabular-nums ${
              activeMainTab === 'names' ? 'nf-btn-primary' : 'nf-btn-secondary'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            <span>
              {t.nav.myNames} ({entries.length}/{MAX_SAVED_NAMES})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('collections')}
            aria-pressed={activeMainTab === 'collections'}
            className={`px-3.5 py-2 text-xs font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 tabular-nums ${
              activeMainTab === 'collections' ? 'nf-btn-primary' : 'nf-btn-secondary'
            }`}
          >
            <Folder className="w-3.5 h-3.5" />
            <span>
              {copy.collections} ({collections.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMainTab('history')}
            aria-pressed={activeMainTab === 'history'}
            className={`px-3.5 py-2 text-xs font-bold transition cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 tabular-nums ${
              activeMainTab === 'history' ? 'nf-btn-primary' : 'nf-btn-secondary'
            }`}
          >
            <History className="w-3.5 h-3.5" />
            <span>
              {actions.recentHistoryShort} ({history.length}/{MAX_HISTORY_ENTRIES})
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {selectedForCompare.length > 0 && (
            <button
              type="button"
              onClick={() => setShowCompareModal(true)}
              className="nf-btn-primary px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Scale className="w-3.5 h-3.5" />
              <span>
                {extraLabels.compare} ({selectedForCompare.length})
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExportTXT}
            disabled={entries.length === 0}
            className="nf-btn-secondary px-2.5 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
            title={ui.exportTxt}
          >
            <Download className="w-3.5 h-3.5 text-[var(--nf-muted)]" />
            <span>{ui.exportTxt}</span>
          </button>

          <button
            type="button"
            onClick={handleExportMarkdown}
            disabled={entries.length === 0}
            className="nf-btn-secondary px-2.5 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
            title={ui.exportMd}
          >
            <Download className="w-3.5 h-3.5 text-[var(--nf-muted)]" />
            <span>{ui.exportMd}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            disabled={entries.length === 0}
            className="nf-btn-secondary px-2.5 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
            title={controls.exportCsv}
          >
            <Download className="w-3.5 h-3.5 text-[var(--nf-secondary-ink)]" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportJSON}
            className="nf-btn-secondary px-2.5 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer"
            title={controls.exportJson}
          >
            <Download className="w-3.5 h-3.5 text-[var(--nf-accent-ink)]" />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="nf-btn-secondary px-2.5 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer"
            title={controls.restore}
          >
            <Upload className="w-3.5 h-3.5 text-[var(--nf-success)]" />
            <span>{extraLabels.restore}</span>
          </button>
        </div>
      </div>

      {/* TAB 1: Saved Names */}
      {activeMainTab === 'names' && (
        <div className="space-y-6">
          <div className="nf-surface nf-library-toolbar space-y-3.5 p-4 rounded-[var(--nf-radius-card)]">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {(
                  [
                    ['all', extraLabels.all, null],
                    ['saved', extraLabels.saved, Bookmark],
                    ['liked', extraLabels.favorites, Heart],
                    ['notes', extraLabels.withNotes, FileText],
                  ] as const
                ).map(([tabKey, rawLabel, Icon]) => {
                  const cleanLabel = rawLabel.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '');
                  const active = filterTab === tabKey;
                  return (
                    <button
                      key={tabKey}
                      type="button"
                      onClick={() => setFilterTab(tabKey)}
                      aria-pressed={active}
                      className={`px-3 py-1.5 rounded-[var(--nf-radius-control)] text-xs font-semibold transition whitespace-nowrap cursor-pointer border inline-flex items-center gap-1.5 ${
                        active
                          ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                          : 'bg-[var(--nf-surface-muted)] text-[var(--nf-ink)] border-[var(--nf-border)] hover:border-[var(--nf-primary)]'
                      }`}
                    >
                      {Icon && (
                        <Icon
                          className={`w-3.5 h-3.5 shrink-0 ${active ? '' : 'text-[var(--nf-accent-ink)]'}`}
                          aria-hidden="true"
                        />
                      )}
                      <span>{cleanLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 w-full sm:w-auto">
                <select
                  aria-label={controls.allCollections}
                  value={filterCollectionId}
                  onChange={(e) => setFilterCollectionId(e.target.value)}
                  className="nf-input h-9 px-3 text-xs font-semibold cursor-pointer"
                >
                  <option value="all">{controls.allCollections}</option>
                  <option value="none">{controls.noCollection}</option>
                  {collections.map((col) => (
                    <option key={col.id} value={col.id}>
                      {col.name}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={controls.allGenerators}
                  value={filterGenerator}
                  onChange={(e) => setFilterGenerator(e.target.value)}
                  className="nf-input h-9 px-3 text-xs font-semibold cursor-pointer"
                >
                  <option value="all">{controls.allGenerators}</option>
                  {availableGenerators.map((genId) => (
                    <option key={genId} value={genId}>
                      {resolveGeneratorLabel(genId)}
                    </option>
                  ))}
                </select>

                <select
                  aria-label={ui.ratingAll}
                  value={ratingFilter}
                  onChange={(e) => setRatingFilter(e.target.value as typeof ratingFilter)}
                  className="nf-input h-9 px-3 text-xs font-semibold cursor-pointer"
                >
                  <option value="all">{ui.ratingAll}</option>
                  <option value="5">{ui.rating5}</option>
                  <option value="4">{ui.rating4Plus}</option>
                  <option value="3">{ui.rating3Plus}</option>
                  <option value="unrated">{ui.ratingUnrated}</option>
                </select>

                <div className="relative flex items-center">
                  <ArrowUpDown className="w-3.5 h-3.5 text-[var(--nf-subtle)] absolute start-2.5 pointer-events-none" />
                  <select
                    aria-label={ui.sortLabel}
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="nf-input h-9 w-full ps-8 pe-3 text-xs font-semibold cursor-pointer"
                  >
                    <option value="newest">{ui.sortNewest}</option>
                    <option value="oldest">{ui.sortOldest}</option>
                    <option value="az">{ui.sortAZ}</option>
                    <option value="za">{ui.sortZA}</option>
                    <option value="rating">{ui.sortRating}</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-[var(--nf-border)]">
              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 w-full sm:w-auto">
                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-[var(--nf-subtle)] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    aria-label={controls.searchPlaceholder}
                    placeholder={controls.searchPlaceholder}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className={`nf-input w-full h-9 ps-9 ${search ? 'pe-8' : 'pe-3'} text-xs`}
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label={extraLabels.resetFilters}
                      className="absolute end-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-[var(--nf-subtle)] hover:text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] transition cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
                {entries.length > 0 && (
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-[var(--nf-subtle)] whitespace-nowrap">
                    {ui.showingCount
                      .replace('{shown}', String(filteredEntries.length))
                      .replace('{total}', String(entries.length))}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
                {entries.length > 0 && (
                  <button
                    type="button"
                    aria-pressed={bulkMode}
                    onClick={() => {
                      setBulkMode((prev) => {
                        if (prev) {
                          setSelectedIds([]);
                          setConfirmBulkDelete(false);
                        }
                        return !prev;
                      });
                    }}
                    className={`px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 rounded-lg border transition cursor-pointer ${
                      bulkMode
                        ? 'bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)] border-[var(--nf-primary)]'
                        : 'nf-btn-secondary'
                    }`}
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span>{ui.bulkSelectToggle}</span>
                  </button>
                )}

                {filteredEntries.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleCopyAll()}
                    className="nf-btn-secondary px-3 py-1.5 text-xs flex items-center gap-1.5 cursor-pointer"
                    title={actions.copyFiltered}
                  >
                    {copiedAll ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[var(--nf-success)]" />
                        <span>
                          {actions.copied} {filteredEntries.length}
                        </span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>
                          {actions.copyAll} ({filteredEntries.length})
                        </span>
                      </>
                    )}
                  </button>
                )}

                {entries.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowClearConfirm(true)}
                    className="px-3 py-1.5 rounded-lg bg-[var(--nf-danger-bg)] text-[var(--nf-danger)] border border-[var(--nf-danger-border)] text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{copy.clear}</span>
                  </button>
                )}
              </div>
            </div>

            {bulkMode && (
              <div className="pt-3 border-t border-[var(--nf-border)] flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold tabular-nums text-[var(--nf-accent-ink)]">
                    {ui.selectedCount.replace('{count}', String(selectedIds.length))}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedIds(filteredEntries.map((e) => e.id))}
                    className="nf-btn-secondary px-2.5 py-1 text-xs cursor-pointer"
                  >
                    {ui.selectAllVisible}
                  </button>
                  {selectedIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedIds([]);
                        setConfirmBulkDelete(false);
                      }}
                      className="nf-btn-secondary px-2.5 py-1 text-xs cursor-pointer"
                    >
                      {ui.clearSelection}
                    </button>
                  )}
                </div>

                {selectedIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void handleBulkCopySelected()}
                      className="nf-btn-secondary px-2.5 py-1 text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{ui.copySelected}</span>
                    </button>
                    {collections.length > 0 && (
                      <select
                        aria-label={ui.moveSelectedTo}
                        defaultValue=""
                        onChange={(e) => {
                          if (e.target.value !== '') {
                            handleBulkMove(e.target.value === '__none__' ? '' : e.target.value);
                            e.target.value = '';
                          }
                        }}
                        className="nf-input h-8 px-2.5 text-xs font-semibold cursor-pointer"
                      >
                        <option value="" disabled>{ui.moveSelectedTo}</option>
                        <option value="__none__">{controls.noCollection}</option>
                        {collections.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    )}
                    {confirmBulkDelete ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleBulkDeleteConfirmed}
                          className="rounded-lg bg-[#b42338] px-2.5 py-1 text-xs font-bold text-white cursor-pointer"
                        >
                          {ui.confirmDeleteSelected.replace('{count}', String(selectedIds.length))}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmBulkDelete(false)}
                          className="nf-btn-secondary px-2 py-1 text-xs cursor-pointer"
                        >
                          {ui.cancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmBulkDelete(true)}
                        className="px-2.5 py-1 rounded-lg bg-[var(--nf-danger-bg)] text-[var(--nf-danger)] border border-[var(--nf-danger-border)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>{ui.deleteSelected}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {entries.length === 0 ? (
            <div className="nf-surface p-10 sm:p-12 text-center rounded-[var(--nf-radius-card)] space-y-4">
              <div className="w-12 h-12 rounded-[var(--nf-radius-control)] bg-[var(--nf-primary-soft)] border border-[var(--nf-border)] text-[var(--nf-accent-ink)] flex items-center justify-center mx-auto">
                <Bookmark className="w-5 h-5" />
              </div>
              <h3
                className="text-2xl font-bold text-[var(--nf-ink)]"
                style={{ fontFamily: 'var(--nf-font-display)' }}
              >
                {copy.empty}
              </h3>
              <p className="text-sm text-[var(--nf-muted)] max-w-md mx-auto leading-relaxed">
                {copy.emptyDescription}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('categories')}
                  className="nf-btn-primary px-5 py-2.5 text-xs inline-flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{copy.generate}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowQuickAdd(true)}
                  className="nf-btn-secondary px-5 py-2.5 text-xs inline-flex items-center gap-2 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>{ui.quickAddToggle}</span>
                </button>
              </div>
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="nf-surface rounded-[var(--nf-radius-card)] text-center py-12 px-4 text-[var(--nf-muted)]">
              <p className="text-sm">{copy.noResults}</p>
              <button
                type="button"
                onClick={() => {
                  setFilterTab('all');
                  setFilterGenerator('all');
                  setFilterCollectionId('all');
                  setRatingFilter('all');
                  setSearch('');
                }}
                className="mt-2 text-xs font-bold text-[var(--nf-accent-ink)] hover:underline cursor-pointer"
              >
                {extraLabels.resetFilters}
              </button>
            </div>
          ) : (
            <>
              <div className="nf-library-card-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredEntries.slice(0, visibleNamesLimit).map((item) => {
                const assignedCol = collections.find((c) => c.id === item.collectionId);
                const isSelected = selectedForCompare.includes(item.name);
                const isBulkSelected = selectedIds.includes(item.id);
                const localizedGen = resolveGeneratorLabel(item.generator);

                return (
                  <article
                    key={item.id}
                    className={`nf-surface p-5 rounded-[var(--nf-radius-card)] transition flex flex-col justify-between space-y-4 ${
                      isBulkSelected || isSelected ? 'ring-2 ring-[var(--nf-primary)] border-[var(--nf-primary)]' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div className="flex items-center gap-2 flex-wrap min-w-0 font-mono text-[10px] font-semibold">
                          {bulkMode && (
                            <input
                              type="checkbox"
                              checked={isBulkSelected}
                              onChange={() => handleToggleBulkSelect(item.id)}
                              aria-label={item.name}
                              className="h-4 w-4 rounded accent-[var(--nf-primary)] cursor-pointer shrink-0"
                            />
                          )}
                          <span className="uppercase tracking-[0.14em] rtl:tracking-normal text-[var(--nf-accent-ink)]">
                            {localizedGen}
                          </span>
                          {assignedCol && (
                            <>
                              <span aria-hidden="true" className="text-[var(--nf-subtle)]">
                                ·
                              </span>
                              <span className="inline-flex items-center gap-1.5 text-[var(--nf-muted)] truncate font-sans text-[11px]">
                                <span
                                  className="w-2 h-2 rounded-sm shrink-0"
                                  style={{ backgroundColor: assignedCol.color || 'var(--nf-primary)' }}
                                />
                                <span className="truncate">{assignedCol.name}</span>
                              </span>
                            </>
                          )}
                        </div>

                        <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--nf-muted)] hover:text-[var(--nf-ink)] cursor-pointer shrink-0">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleCompareSelection(item.name)}
                            className="rounded border-[var(--nf-border-strong)] accent-[var(--nf-primary)] cursor-pointer"
                          />
                          <span>{controls.compare}</span>
                        </label>
                      </div>

                      <h3
                        className="text-2xl font-bold tracking-tight text-[var(--nf-ink)] break-words leading-snug"
                        style={{ fontFamily: 'var(--nf-font-display)' }}
                      >
                        {item.name}
                      </h3>
                      {item.style && (
                        <p className="text-xs text-[var(--nf-muted)] font-medium mt-0.5">
                          {resolveStyleLabel(item.style, item.generator)}
                        </p>
                      )}

                      <div className="flex items-center gap-1 mt-2.5">
                        {[1, 2, 3, 4, 5].map((starIndex) => (
                          <button
                            key={starIndex}
                            type="button"
                            onClick={() => handleRate(item.name, starIndex, item.rating)}
                            className="p-0.5 text-[var(--nf-subtle)] hover:text-[var(--nf-warning)] transition cursor-pointer"
                            title={extraLabels.rateStars.replace('{count}', String(starIndex))}
                            aria-label={extraLabels.rateStars.replace('{count}', String(starIndex))}
                          >
                            <Star
                              className={`w-3.5 h-3.5 ${
                                starIndex <= (item.rating || 0)
                                  ? 'text-[var(--nf-warning)] fill-[var(--nf-warning)]'
                                  : 'text-[var(--nf-border-strong)]'
                              }`}
                            />
                          </button>
                        ))}
                        <span className="font-mono text-[11px] tabular-nums text-[var(--nf-subtle)] ms-1">
                          {item.rating ? `${item.rating}/5` : extraLabels.notRated}
                        </span>
                      </div>

                      <div className="mt-2.5">
                        <select
                          aria-label={actions.assignFolder}
                          value={item.collectionId || ''}
                          onChange={(e) => {
                            assignNameToCollection(item.name, e.target.value || undefined);
                            reloadData();
                          }}
                          className="nf-input w-full text-xs px-2.5 py-1.5 cursor-pointer"
                        >
                          <option value="">{actions.assignFolder}</option>
                          {collections.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      {item.note ? (
                        <div className="mt-3 p-2.5 rounded-r-lg border-s-2 border-[var(--nf-accent)] bg-[var(--nf-surface-muted)] text-xs text-[var(--nf-ink)] leading-relaxed italic">
                          "{item.note}"
                        </div>
                      ) : null}
                    </div>

                    <div className="pt-3 border-t border-[var(--nf-border)] space-y-2">
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            toggleSaveName(item.name, item.generator, item.style);
                            reloadData();
                          }}
                          aria-pressed={item.saved}
                          className={`py-1.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                            item.saved
                              ? 'bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)] border-[var(--nf-primary)]'
                              : 'nf-btn-secondary'
                          }`}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${item.saved ? 'fill-current' : ''}`} />
                          <span>{item.saved ? t.nameCard.saved : actions.save}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            toggleLikeName(item.name, item.generator, item.style);
                            reloadData();
                          }}
                          aria-pressed={item.liked}
                          className={`py-1.5 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                            item.liked
                              ? 'bg-[var(--nf-danger-bg)] text-[var(--nf-danger)] border-[var(--nf-danger-border)]'
                              : 'nf-btn-secondary'
                          }`}
                        >
                          <Heart className={`w-3.5 h-3.5 ${item.liked ? 'fill-current' : ''}`} />
                          <span>{actions.like}</span>
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          data-testid="name-insight-trigger"
                          onClick={() => {
                            const genId = item.generator as GeneratorId;
                            const studioMeta = GENERATORS_METADATA[genId];
                            const resolvedLabel = resolveGeneratorLabel(item.generator);
                            setActiveAnalysisItem({
                              item: {
                                name: item.name,
                                generatorId: genId,
                                style: resolveStyleLabel(item.style, item.generator),
                                description: resolveGeneratorDescription(item.generator),
                                icon: studioMeta?.icon || GENERATORS_METADATA.fantasy.icon,
                                bestFor: studioMeta?.shortTitle || resolvedLabel,
                                tone: resolveStyleLabel(item.style, item.generator),
                              },
                              batchNames: filteredEntries.map((e) => e.name),
                            });
                          }}
                          className="nf-btn-secondary py-1.5 px-2.5 text-xs flex items-center justify-center gap-1 text-[var(--nf-primary)] cursor-pointer"
                          title={analysisLabels.sheetTitle}
                          aria-label={`${analysisLabels.sheetTitle}: ${item.name}`}
                        >
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          <span className="hidden sm:inline">{analysisLabels.triggerLabel}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setActiveNoteModal({
                              name: item.name,
                              generatorId: item.generator,
                              style: item.style,
                            })
                          }
                          className="nf-btn-secondary flex-1 py-1.5 px-2 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5 text-[var(--nf-accent-ink)]" />
                          <span>{item.note ? t.nameCard.editNote : t.nameCard.note}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onNavigate('style-studio', item.name)}
                          className="nf-btn-secondary py-1.5 px-2.5 text-xs flex items-center justify-center cursor-pointer"
                          title={ui.styleInStudio}
                          aria-label={`${ui.styleInStudio}: ${item.name}`}
                        >
                          <Type className="w-3.5 h-3.5 text-[var(--nf-accent-ink)]" />
                        </button>

                        <button
                          type="button"
                          onClick={() => void handleCopySingle(item.name)}
                          className="nf-btn-secondary py-1.5 px-2.5 text-xs flex items-center justify-center gap-1 cursor-pointer"
                          title={actions.copyName}
                          aria-label={actions.copyName}
                        >
                          {copiedName === item.name ? (
                            <Check className="w-3.5 h-3.5 text-[var(--nf-success)]" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                        {confirmDeleteEntryId === item.id ? (
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => {
                                handleDelete(item.name, item.generator, item.id);
                                setConfirmDeleteEntryId(null);
                              }}
                              className="py-1.5 px-2 rounded-xl bg-[#b42338] text-white text-[11px] font-bold cursor-pointer"
                              aria-label={actions.deleteForever}
                            >
                              {ui.clearNameConfirm}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteEntryId(null)}
                              className="nf-btn-secondary py-1.5 px-1.5 text-xs cursor-pointer"
                              aria-label={ui.cancel}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteEntryId(item.id)}
                            className="py-1.5 px-2.5 rounded-xl bg-[var(--nf-danger-bg)] text-[var(--nf-danger)] border border-[var(--nf-danger-border)] text-xs cursor-pointer"
                            title={actions.deleteForever}
                            aria-label={actions.deleteForever}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
              </div>
              {filteredEntries.length > visibleNamesLimit && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleNamesLimit((n) => n + 60)}
                    className="nf-btn-secondary px-5 py-2.5 text-xs font-bold tabular-nums cursor-pointer"
                  >
                    + {Math.min(60, filteredEntries.length - visibleNamesLimit)} ({visibleNamesLimit} / {filteredEntries.length})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* TAB 2: Collections */}
      {activeMainTab === 'collections' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <h2
                className="text-2xl font-bold text-[var(--nf-ink)]"
                style={{ fontFamily: 'var(--nf-font-display)' }}
              >
                {copy.collections}
              </h2>
              <p className="text-xs text-[var(--nf-muted)] mt-0.5">{copy.collectionsDescription}</p>
            </div>
            <button
              type="button"
              onClick={() => setEditingCollection(null)}
              className="nf-btn-primary px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{copy.create}</span>
            </button>
          </div>

          {collections.length === 0 ? (
            <div className="nf-surface p-12 text-center rounded-[var(--nf-radius-card)] space-y-3">
              <FolderPlus className="w-10 h-10 text-[var(--nf-accent-ink)] mx-auto opacity-85" />
              <h3
                className="text-lg font-bold text-[var(--nf-ink)]"
                style={{ fontFamily: 'var(--nf-font-display)' }}
              >
                {copy.noCollections}
              </h3>
              <p className="text-xs text-[var(--nf-muted)] max-w-sm mx-auto">
                {copy.noCollectionsDescription}
              </p>
              <button
                type="button"
                onClick={() => setEditingCollection(null)}
                className="nf-btn-primary mt-2 px-4 py-2 text-xs cursor-pointer"
              >
                + {copy.create}
              </button>
            </div>
          ) : (
            <div className="nf-collections-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {collections.map((col) => {
                const count = entries.filter((e) => e.collectionId === col.id).length;
                const isConfirmingDelete = confirmDeleteCollectionId === col.id;
                return (
                  <div
                    key={col.id}
                    className="nf-surface p-5 rounded-[var(--nf-radius-card)] transition flex flex-col justify-between space-y-4"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <div
                          className="w-3.5 h-3.5 rounded-sm border border-[var(--nf-border)]"
                          style={{ backgroundColor: col.color || 'var(--nf-primary)' }}
                        />
                        <span className="font-mono text-[11px] font-semibold tabular-nums text-[var(--nf-accent-ink)]">
                          {count} · {extraLabels.trackedNames}
                        </span>
                      </div>

                      <h3
                        className="text-xl font-bold text-[var(--nf-ink)]"
                        style={{ fontFamily: 'var(--nf-font-display)' }}
                      >
                        {col.name}
                      </h3>
                      {col.description && (
                        <p className="text-xs text-[var(--nf-muted)] mt-1 line-clamp-2">{col.description}</p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[var(--nf-border)] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setFilterCollectionId(col.id);
                            setActiveMainTab('names');
                          }}
                          className="text-xs font-bold text-[var(--nf-accent-ink)] hover:underline cursor-pointer inline-flex items-center gap-1"
                        >
                          <span>{`${t.nav.myNames} (${count})`}</span>
                          <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
                        </button>

                        <div className="flex items-center gap-1.5">
                          {count > 0 && (
                            <button
                              type="button"
                              onClick={() => void handleCopyCollectionNames(col.id)}
                              className="nf-btn-secondary px-2 py-1.5 text-xs inline-flex items-center gap-1 cursor-pointer"
                              title={ui.copyCollectionNames}
                              aria-label={ui.copyCollectionNames}
                            >
                              {copiedCollectionId === col.id ? (
                                <Check className="w-3.5 h-3.5 text-[var(--nf-success)]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setEditingCollection(col)}
                            className="nf-btn-secondary px-2.5 py-1.5 text-xs cursor-pointer"
                            title={actions.editCollection}
                          >
                            {actions.editCollection}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setConfirmDeleteCollectionId(isConfirmingDelete ? null : col.id)
                            }
                            className="p-1.5 rounded-lg bg-[var(--nf-danger-bg)] text-[var(--nf-danger)] border border-[var(--nf-danger-border)] text-xs cursor-pointer"
                            title={actions.delete}
                            aria-label={actions.delete}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {isConfirmingDelete && (
                        <div className="p-2.5 rounded-lg bg-[var(--nf-danger-bg)] border border-[var(--nf-danger-border)] flex items-center justify-between gap-2 text-xs">
                          <span className="text-[var(--nf-danger)] font-semibold truncate">
                            {actions.deleteCollectionConfirm}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCollectionId(null)}
                              className="nf-btn-secondary px-2 py-1 text-[11px] cursor-pointer"
                            >
                              {t.settingsModal.confirmClearCancel}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                deleteCollection(col.id);
                                setConfirmDeleteCollectionId(null);
                                reloadData();
                              }}
                              className="px-2 py-1 rounded-md bg-[#b42338] hover:bg-[#991b2e] text-white text-[11px] font-bold cursor-pointer"
                            >
                              {actions.delete}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Recent History */}
      {activeMainTab === 'history' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 flex-wrap">
            <div>
              <h2
                className="text-2xl font-bold text-[var(--nf-ink)] tabular-nums"
                style={{ fontFamily: 'var(--nf-font-display)' }}
              >
                {controls.recentHistory} ({history.length}/{MAX_HISTORY_ENTRIES})
              </h2>
            </div>
            {history.length > 0 && (
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleSaveVisibleHistory}
                  disabled={filteredHistory.length === 0}
                  className="nf-btn-secondary px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
                >
                  <Bookmark className="w-3.5 h-3.5 text-[var(--nf-accent-ink)]" />
                  <span>{ui.saveVisibleHistory} ({filteredHistory.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopyVisibleHistory()}
                  disabled={filteredHistory.length === 0}
                  className="nf-btn-secondary px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-45"
                >
                  {copiedHistoryAll ? (
                    <Check className="w-3.5 h-3.5 text-[var(--nf-success)]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedHistoryAll ? actions.copied : ui.copyVisibleHistory}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowClearHistoryConfirm(true)}
                  className="px-3 py-1.5 rounded-lg bg-[var(--nf-danger-bg)] text-[var(--nf-danger)] border border-[var(--nf-danger-border)] text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{actions.clearHistory}</span>
                </button>
              </div>
            )}
          </div>

          {history.length > 0 && (
            <div className="nf-surface p-3.5 rounded-[var(--nf-radius-card)] flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-[var(--nf-subtle)] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  aria-label={ui.historySearchPlaceholder}
                  placeholder={ui.historySearchPlaceholder}
                  value={historySearch}
                  onChange={(e) => setHistorySearch(e.target.value)}
                  className={`nf-input w-full h-9 ps-9 ${historySearch ? 'pe-8' : 'pe-3'} text-xs`}
                />
                {historySearch && (
                  <button
                    type="button"
                    onClick={() => setHistorySearch('')}
                    aria-label={extraLabels.resetFilters}
                    className="absolute end-2 top-1/2 -translate-y-1/2 p-1 rounded-md text-[var(--nf-subtle)] hover:text-[var(--nf-ink)] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
              <select
                aria-label={controls.allGenerators}
                value={historyGenerator}
                onChange={(e) => setHistoryGenerator(e.target.value)}
                className="nf-input h-9 px-3 text-xs font-semibold cursor-pointer sm:w-52"
              >
                <option value="all">{controls.allGenerators}</option>
                {availableHistoryGenerators.map((genId) => (
                  <option key={genId} value={genId}>
                    {resolveGeneratorLabel(genId)}
                  </option>
                ))}
              </select>
            </div>
          )}

          {history.length === 0 ? (
            <div className="nf-surface p-12 text-center rounded-[var(--nf-radius-card)] space-y-3">
              <History className="w-10 h-10 text-[var(--nf-subtle)] mx-auto" />
              <h3
                className="text-lg font-bold text-[var(--nf-ink)]"
                style={{ fontFamily: 'var(--nf-font-display)' }}
              >
                {controls.emptyHistory}
              </h3>
              <p className="text-xs text-[var(--nf-muted)]">{copy.emptyDescription}</p>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="nf-surface p-10 text-center rounded-[var(--nf-radius-card)] text-sm text-[var(--nf-muted)]">
              <p>{copy.noResults}</p>
            </div>
          ) : (
            <>
              <div className="nf-history-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {filteredHistory.slice(0, visibleHistoryLimit).map((item) => {
                const isSaved = entries.some(
                  (e) => e.name.toLowerCase() === item.name.toLowerCase() && e.saved
                );
                const isLiked = entries.some(
                  (e) => e.name.toLowerCase() === item.name.toLowerCase() && e.liked
                );
                const genDate = new Date(item.generatedAt);

                return (
                  <div
                    key={item.id}
                    className="nf-surface p-4 rounded-[var(--nf-radius-card)] transition flex flex-col justify-between space-y-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] rtl:tracking-normal text-[var(--nf-accent-ink)] truncate">
                          {resolveGeneratorLabel(item.generator)}
                        </span>
                        <span className="font-mono text-[10px] tabular-nums text-[var(--nf-subtle)] whitespace-nowrap shrink-0">
                          {genDate.toLocaleDateString(canonicalLanguage, {
                            month: 'short',
                            day: 'numeric',
                          })}{' '}
                          ·{' '}
                          {genDate.toLocaleTimeString(canonicalLanguage, {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>

                      <h4
                        className="text-xl font-bold text-[var(--nf-ink)] break-words leading-snug"
                        style={{ fontFamily: 'var(--nf-font-display)' }}
                      >
                        {item.name}
                      </h4>
                      {item.style && (
                        <p className="text-xs text-[var(--nf-muted)] font-medium mt-0.5">
                          {resolveStyleLabel(item.style, item.generator)}
                        </p>
                      )}
                    </div>

                    <div className="pt-2.5 border-t border-[var(--nf-border)] flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const genId = item.generator as GeneratorId;
                            const studioMeta = GENERATORS_METADATA[genId];
                            const resolvedLabel = resolveGeneratorLabel(item.generator);
                            const resolvedStyle = resolveStyleLabel(item.style, item.generator);
                            setActiveAnalysisItem({
                              item: {
                                name: item.name,
                                generatorId: genId,
                                style: resolvedStyle,
                                description: item.description || resolveGeneratorDescription(item.generator),
                                icon: studioMeta?.icon || GENERATORS_METADATA.fantasy.icon,
                                bestFor: item.bestFor || studioMeta?.shortTitle || resolvedLabel,
                                tone: item.tone || resolvedStyle,
                              },
                              batchNames: history.map((h) => h.name),
                            });
                          }}
                          className="p-1.5 rounded-lg border text-xs font-bold nf-btn-secondary text-[var(--nf-primary)] cursor-pointer"
                          title={analysisLabels.sheetTitle}
                          aria-label={`${analysisLabels.sheetTitle}: ${item.name}`}
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onNavigate('style-studio', item.name)}
                          className="p-1.5 rounded-lg border text-xs font-bold nf-btn-secondary cursor-pointer"
                          title={ui.styleInStudio}
                          aria-label={`${ui.styleInStudio}: ${item.name}`}
                        >
                          <Type className="w-3.5 h-3.5 text-[var(--nf-accent-ink)]" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            if (isSaved) {
                              toggleSaveName(item.name, item.generator, item.style);
                            } else {
                              const res = upsertSavedName({
                                name: item.name,
                                generator: item.generator,
                                style: item.style,
                                saved: true,
                              });
                              if (res.status === 'limit_reached') {
                                showTransientStatus(ui.limitReachedNames, 4000);
                                return;
                              }
                            }
                            reloadData();
                          }}
                          aria-pressed={isSaved}
                          className={`p-1.5 rounded-lg border text-xs font-bold transition cursor-pointer ${
                            isSaved
                              ? 'bg-[var(--nf-primary-soft)] text-[var(--nf-accent-ink)] border-[var(--nf-primary)]'
                              : 'nf-btn-secondary'
                          }`}
                          title={actions.save}
                          aria-label={actions.save}
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            toggleLikeName(item.name, item.generator, item.style);
                            reloadData();
                          }}
                          aria-pressed={isLiked}
                          className={`p-1.5 rounded-lg border text-xs font-bold transition cursor-pointer ${
                            isLiked
                              ? 'bg-[var(--nf-danger-bg)] text-[var(--nf-danger)] border-[var(--nf-danger-border)]'
                              : 'nf-btn-secondary'
                          }`}
                          title={actions.like}
                          aria-label={actions.like}
                        >
                          <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-current' : ''}`} />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            deleteHistoryEntry(item.id);
                            reloadData();
                          }}
                          className="p-1.5 rounded-lg border text-xs nf-btn-secondary text-[var(--nf-subtle)] hover:text-[var(--nf-danger)] cursor-pointer"
                          title={ui.removeHistoryItem}
                          aria-label={`${ui.removeHistoryItem}: ${item.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleCopySingle(item.name)}
                        className="nf-btn-secondary px-2.5 py-1.5 text-xs flex items-center gap-1 cursor-pointer"
                      >
                        {copiedName === item.name ? (
                          <Check className="w-3.5 h-3.5 text-[var(--nf-success)]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
              </div>
              {filteredHistory.length > visibleHistoryLimit && (
                <div className="flex justify-center pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleHistoryLimit((n) => n + 60)}
                    className="nf-btn-secondary px-5 py-2.5 text-xs font-bold tabular-nums cursor-pointer"
                  >
                    + {Math.min(60, filteredHistory.length - visibleHistoryLimit)} ({visibleHistoryLimit} / {filteredHistory.length})
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Collapsible Projects Workspace (moved below main saved names area so names appear above the fold) */}
      <ProjectWorkspace />
    </div>
  );
};
