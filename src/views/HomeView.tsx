import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useGeneratorLocalization } from '../hooks/useGeneratorLocalization';
import {
  ArrowRight,
  Shield,
  Zap,
  Compass,
  ChevronDown,
  Search,
  Star,
  Copy,
  Check,
  Bookmark,
  Layers,
  Award,
  HelpCircle,
  Lock,
  Dices,
  RefreshCw,
  X,
} from 'lucide-react';
import { ALL_GENERATORS_LIST, GENERATOR_FAMILIES_CONFIG, GENERATORS_METADATA } from '../data/generators';
import { CATALOG_MANIFEST } from '../data/catalog/catalogManifest';
import { pickRandomCatalogCategory } from '../data/catalog/catalogDataLoader';
import { GeneratedName, GeneratorId, SavedNameEntry } from '../types';
import { getSavedNames, subscribeToStorage } from '../services/storage';
import { getAppSettings, resolveGenerationLanguage, subscribeToSettings } from '../services/settings';
import { getTranslations } from '../i18n';
import { getShellLabels } from '../i18n/shell';
import { getStudioLabel } from '../i18n/studio';
import { getLocalizedStyleLabel } from '../i18n/styleLabels';
import { NameCard } from '../components/NameCard';
import { GeneratorGlyph } from '../components/GeneratorGlyph';
import { normalizeSearchText } from '../services/search';
import { copyToClipboard } from '../utils/clipboard';
import { getTextDirection } from '../utils/locale';
import { canonicalLanguage, resolveCanonicalLocale } from '../i18n/localeRegistry';
import atelierLib480Avif from '../assets/images/optimized/atelier-library-480.avif';
import atelierLib768Avif from '../assets/images/optimized/atelier-library-768.avif';
import atelierLib1100Avif from '../assets/images/optimized/atelier-library-1100.avif';
import atelierLib480Webp from '../assets/images/optimized/atelier-library-480.webp';
import atelierLib768Webp from '../assets/images/optimized/atelier-library-768.webp';
import atelierLib1100Webp from '../assets/images/optimized/atelier-library-1100.webp';
import atelierLib480Jpg from '../assets/images/optimized/atelier-library-480.jpg';
import atelierLib768Jpg from '../assets/images/optimized/atelier-library-768.jpg';
import atelierLib1100Jpg from '../assets/images/optimized/atelier-library-1100.jpg';

import coffeeDesk480Avif from '../assets/images/optimized/coffeehouse-desk-480.avif';
import coffeeDesk768Avif from '../assets/images/optimized/coffeehouse-desk-768.avif';
import coffeeDesk1100Avif from '../assets/images/optimized/coffeehouse-desk-1100.avif';
import coffeeDesk480Webp from '../assets/images/optimized/coffeehouse-desk-480.webp';
import coffeeDesk768Webp from '../assets/images/optimized/coffeehouse-desk-768.webp';
import coffeeDesk1100Webp from '../assets/images/optimized/coffeehouse-desk-1100.webp';
import coffeeDesk480Jpg from '../assets/images/optimized/coffeehouse-desk-480.jpg';
import coffeeDesk768Jpg from '../assets/images/optimized/coffeehouse-desk-768.jpg';
import coffeeDesk1100Jpg from '../assets/images/optimized/coffeehouse-desk-1100.jpg';

const HERO_IMAGE_SIZES = '(min-width: 1280px) 525px, (min-width: 1024px) 40vw, calc(100vw - 2rem)';
const CTA_IMAGE_SIZES = '(min-width: 1280px) 552px, (min-width: 1024px) 42vw, calc(100vw - 2rem)';

interface HomeViewProps {
  onNavigate: (view: string, generatorId?: GeneratorId | string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onNavigate }) => {
  const {
    title: getLocalizedGeneratorTitle,
    shortTitle: getLocalizedGeneratorShortTitle,
    description: getLocalizedGeneratorDescription,
  } = useGeneratorLocalization();
  const [settings, setSettings] = useState(getAppSettings());
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFamily, setSelectedFamily] = useState<string>('all');
  const [faqCategory, setFaqCategory] = useState<string>('all');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [savedEntries, setSavedEntries] = useState<SavedNameEntry[]>([]);
  const [copiedName, setCopiedName] = useState<string | null>(null);
  const [localizedFaq, setLocalizedFaq] = useState<ReturnType<typeof import('../i18n/localizedFaq').getLocalizedFaq>>([]);
  const [faqNearViewport, setFaqNearViewport] = useState(false);
  const faqSectionRef = useRef<HTMLElement | null>(null);

  // Quick Express Forge state
  const [quickGenId, setQuickGenId] = useState<GeneratorId>('brand');
  const [quickKeyword, setQuickKeyword] = useState('');
  const [quickResults, setQuickResults] = useState<GeneratedName[]>([]);
  const [quickGenerating, setQuickGenerating] = useState(false);

  const canonicalLang = resolveCanonicalLocale(settings.language);
  const dataLang = canonicalLanguage(canonicalLang);
  const t = getTranslations(canonicalLang);
  const shellLabels = getShellLabels(canonicalLang);
  const familyLabels = shellLabels.families;

  const quickForgeCopy: Record<string, { badge: string; title: string; description: string; regenerate: string; categories: string[]; random?: string; randomTitle?: string }> = {
    fr: { badge: 'FORGE EXPRESS DIRECTE', title: 'Essayez NameForge en 1 clic', description: 'Sélectionnez un univers, tapez un mot-clé (optionnel) et forgez 3 identités en direct.', regenerate: 'Forger à nouveau', categories: ['Marque & Business', 'Fantasy & Héros', 'Startup & Tech', 'Dragon & Mythe', 'Noms & Prénoms', 'Pseudo & Gamer', 'Resto & Café', 'Agent & IA'] },
    en: { badge: 'QUICK NAME FORGE', title: 'Try NameForge in one click', description: 'Choose a universe, enter an optional keyword, and forge 3 identities instantly.', regenerate: 'Forge again', categories: ['Brand & Business', 'Fantasy & Heroes', 'Startup & Tech', 'Dragon & Myth', 'Baby Names', 'Gamertags', 'Restaurant & Café', 'AI Agent'] },
    es: { badge: 'GENERADOR RÁPIDO', title: 'Prueba NameForge con un clic', description: 'Elige un universo, escribe una palabra opcional y genera 3 identidades al instante.', regenerate: 'Generar de nuevo', categories: ['Marca y negocios', 'Fantasía y héroes', 'Startup y tecnología', 'Dragón y mito', 'Nombres', 'Gamertags', 'Restaurante y café', 'Agente IA'] },
    de: { badge: 'SCHNELLGENERATOR', title: 'NameForge mit einem Klick testen', description: 'Wähle ein Universum, gib optional ein Stichwort ein und erstelle sofort 3 Namen.', regenerate: 'Erneut generieren', categories: ['Marke & Business', 'Fantasy & Helden', 'Startup & Technik', 'Drache & Mythos', 'Vornamen', 'Gamertags', 'Restaurant & Café', 'KI-Agent'] },
    ar: { badge: 'توليد سريع للأسماء', title: 'جرّب NameForge بنقرة واحدة', description: 'اختر عالمًا واكتب كلمة اختيارية وأنشئ 3 هويات فورًا.', regenerate: 'أنشئ من جديد', categories: ['العلامات والأعمال', 'الخيال والأبطال', 'الشركات والتقنية', 'التنين والأساطير', 'أسماء الأطفال', 'أسماء اللاعبين', 'مطعم ومقهى', 'وكيل ذكاء اصطناعي'] },
    pt: { badge: 'GERADOR RÁPIDO', title: 'Experimente o NameForge com um clique', description: 'Escolha um universo, digite uma palavra opcional e gere 3 identidades na hora.', regenerate: 'Gerar novamente', categories: ['Marca e negócios', 'Fantasia e heróis', 'Startup e tecnologia', 'Dragão e mito', 'Nomes próprios', 'Gamertags', 'Restaurante e café', 'Agente de IA'] },
    it: { badge: 'GENERATORE RAPIDO', title: 'Prova NameForge con un clic', description: 'Scegli un universo, inserisci una parola facoltativa e crea subito 3 identità.', regenerate: 'Genera di nuovo', categories: ['Brand e business', 'Fantasy ed eroi', 'Startup e tecnologia', 'Drago e mito', 'Nomi propri', 'Gamertag', 'Ristorante e caffè', 'Agente IA'] },
    tr: { badge: 'HIZLI İSİM ÜRETİCİ', title: 'NameForge’u tek tıkla dene', description: 'Bir evren seç, isteğe bağlı anahtar kelime gir ve anında 3 kimlik oluştur.', regenerate: 'Yeniden oluştur', categories: ['Marka ve iş', 'Fantastik kahramanlar', 'Girişim ve teknoloji', 'Ejderha ve mit', 'İsimler', 'Oyuncu adları', 'Restoran ve kafe', 'Yapay zekâ ajanı'] },
    ja: { badge: 'クイック生成', title: 'ワンクリックでNameForgeを試す', description: '世界観を選び、任意のキーワードを入力すると、3つの名前をすぐに生成します。', regenerate: 'もう一度生成', categories: ['ブランド・ビジネス', 'ファンタジー・英雄', 'スタートアップ・技術', 'ドラゴン・神話', '名前', 'ゲーム名', 'レストラン・カフェ', 'AIエージェント'] },
    ko: { badge: '빠른 이름 생성', title: '한 번의 클릭으로 NameForge 체험', description: '세계관을 선택하고 선택적으로 키워드를 입력하면 이름 3개를 즉시 만듭니다.', regenerate: '다시 생성', categories: ['브랜드·비즈니스', '판타지·영웅', '스타트업·기술', '용·신화', '이름', '게임 닉네임', '식당·카페', 'AI 에이전트'] },
    zh: { badge: '快速命名', title: '一键体验 NameForge', description: '选择一个主题，可输入关键词，即刻生成 3 个名称。', regenerate: '再次生成', categories: ['品牌与商业', '奇幻与英雄', '初创与科技', '巨龙与神话', '人名', '游戏昵称', '餐厅与咖啡馆', 'AI 代理'] },
    ru: { badge: 'БЫСТРАЯ ГЕНЕРАЦИЯ', title: 'Попробуйте NameForge в один клик', description: 'Выберите тему, при желании введите ключевое слово и мгновенно получите 3 имени.', regenerate: 'Создать ещё', categories: ['Бренды и бизнес', 'Фэнтези и герои', 'Стартапы и технологии', 'Драконы и мифы', 'Имена', 'Игровые ники', 'Рестораны и кафе', 'ИИ-агенты'] },
    hi: { badge: 'त्वरित नाम निर्माण', title: 'एक क्लिक में NameForge आज़माएँ', description: 'एक दुनिया चुनें, चाहें तो कीवर्ड डालें और तुरंत 3 नाम बनाएँ।', regenerate: 'फिर से बनाएँ', categories: ['ब्रांड और व्यवसाय', 'फैंटेसी और नायक', 'स्टार्टअप और तकनीक', 'ड्रैगन और मिथक', 'नाम', 'गेमर टैग', 'रेस्तराँ और कैफ़े', 'AI एजेंट'] },
    nl: { badge: 'SNELLE NAMENMAKER', title: 'Probeer NameForge met één klik', description: 'Kies een wereld, voer eventueel een trefwoord in en maak direct 3 namen.', regenerate: 'Opnieuw genereren', categories: ['Merk en bedrijf', 'Fantasy en helden', 'Start-ups en tech', 'Draak en mythe', 'Voornamen', 'Gamertags', 'Restaurant en café', 'AI-agent'] },
    pl: { badge: 'SZYBKIE TWORZENIE NAZW', title: 'Wypróbuj NameForge jednym kliknięciem', description: 'Wybierz świat, opcjonalnie wpisz słowo kluczowe i od razu utwórz 3 nazwy.', regenerate: 'Generuj ponownie', categories: ['Marki i biznes', 'Fantasy i bohaterowie', 'Startupy i technologia', 'Smoki i mity', 'Imiona', 'Nicki graczy', 'Restauracje i kawiarnie', 'Agenci AI'] },
    sv: { badge: 'SNABB NAMNGENERATOR', title: 'Testa NameForge med ett klick', description: 'Välj en värld, ange valfritt ett nyckelord och skapa 3 namn direkt.', regenerate: 'Skapa igen', categories: ['Varumärken och företag', 'Fantasy och hjältar', 'Startup och teknik', 'Drakar och myter', 'Namn', 'Spelarnamn', 'Restaurang och café', 'AI-agent'] },
    vi: { badge: 'TẠO TÊN NHANH', title: 'Thử NameForge chỉ với một cú nhấp', description: 'Chọn một thế giới, nhập từ khóa tùy chọn và tạo ngay 3 tên.', regenerate: 'Tạo lại', categories: ['Thương hiệu và kinh doanh', 'Fantasy và anh hùng', 'Startup và công nghệ', 'Rồng và thần thoại', 'Tên riêng', 'Tên game thủ', 'Nhà hàng và cà phê', 'Tác nhân AI'] },
    id: { badge: 'PEMBUAT NAMA CEPAT', title: 'Coba NameForge dengan satu klik', description: 'Pilih dunia, masukkan kata kunci jika mau, lalu buat 3 nama seketika.', regenerate: 'Buat lagi', categories: ['Merek dan bisnis', 'Fantasi dan pahlawan', 'Startup dan teknologi', 'Naga dan mitos', 'Nama', 'Nama gamer', 'Restoran dan kafe', 'Agen AI'] },
    th: { badge: 'สร้างชื่ออย่างรวดเร็ว', title: 'ลองใช้ NameForge ในคลิกเดียว', description: 'เลือกโลกที่ต้องการ ใส่คำค้นหาหากต้องการ แล้วสร้างชื่อ 3 ชื่อทันที', regenerate: 'สร้างอีกครั้ง', categories: ['แบรนด์และธุรกิจ', 'แฟนตาซีและวีรบุรุษ', 'สตาร์ทอัพและเทคโนโลยี', 'มังกรและตำนาน', 'ชื่อบุคคล', 'ชื่อเกมเมอร์', 'ร้านอาหารและคาเฟ่', 'เอเจนต์ AI'] },
    el: { badge: 'ΓΡΗΓΟΡΗ ΔΗΜΙΟΥΡΓΙΑ ΟΝΟΜΑΤΩΝ', title: 'Δοκιμάστε το NameForge με ένα κλικ', description: 'Επιλέξτε έναν κόσμο, προσθέστε προαιρετικά μια λέξη-κλειδί και δημιουργήστε αμέσως 3 ονόματα.', regenerate: 'Δημιουργία ξανά', categories: ['Μάρκες και επιχειρήσεις', 'Φαντασία και ήρωες', 'Startup και τεχνολογία', 'Δράκοι και μύθοι', 'Ονόματα', 'Ψευδώνυμα παικτών', 'Εστιατόριο και καφέ', 'Πράκτορας AI'] },
    he: { badge: 'יצירת שמות מהירה', title: 'נסו את NameForge בלחיצה אחת', description: 'בחרו עולם, הוסיפו מילת מפתח אם תרצו וקבלו מיד 3 שמות.', regenerate: 'יצירה מחדש', categories: ['מותגים ועסקים', 'פנטזיה וגיבורים', 'סטארטאפים וטכנולוגיה', 'דרקונים ומיתוסים', 'שמות', 'כינויי גיימרים', 'מסעדות ובתי קפה', 'סוכן AI'] },
    cs: { badge: 'RYCHLÉ TVOŘENÍ JMEN', title: 'Vyzkoušejte NameForge jedním kliknutím', description: 'Vyberte svět, případně zadejte klíčové slovo a ihned vytvořte 3 jména.', regenerate: 'Vytvořit znovu', categories: ['Značky a podnikání', 'Fantasy a hrdinové', 'Startupy a technologie', 'Draci a mýty', 'Jména', 'Herní přezdívky', 'Restaurace a kavárny', 'AI agenti'] },
    ro: { badge: 'GENERATOR RAPID DE NUME', title: 'Încearcă NameForge cu un singur clic', description: 'Alege un univers, introdu opțional un cuvânt-cheie și generează instant 3 nume.', regenerate: 'Generează din nou', categories: ['Mărci și afaceri', 'Fantasy și eroi', 'Startup și tehnologie', 'Dragoni și mituri', 'Prenume', 'Nume de gameri', 'Restaurant și cafenea', 'Agent AI'] },
    da: { badge: 'HURTIG NAVNEGENERATOR', title: 'Prøv NameForge med ét klik', description: 'Vælg et univers, indtast eventuelt et nøgleord, og skab straks 3 navne.', regenerate: 'Generér igen', categories: ['Brands og virksomheder', 'Fantasy og helte', 'Startup og teknologi', 'Drager og myter', 'Navne', 'Gamernavne', 'Restaurant og café', 'AI-agent'] },
    fi: { badge: 'NOPEA NIMIGENERAATTORI', title: 'Kokeile NameForgea yhdellä napsautuksella', description: 'Valitse maailma, lisää halutessasi hakusana ja luo heti 3 nimeä.', regenerate: 'Luo uudelleen', categories: ['Brändit ja yritykset', 'Fantasia ja sankarit', 'Startupit ja tekniikka', 'Lohikäärmeet ja myytit', 'Etunimet', 'Pelaajanimet', 'Ravintola ja kahvila', 'Tekoälyagentti'] },
    uk: { badge: 'ШВИДКА КУЗНЯ ІМЕН', title: 'Спробуйте NameForge одним кліком', description: 'Оберіть всесвіт, введіть необов’язкове ключове слово — і миттєво викуйте 3 ідентичності.', regenerate: 'Викувати знову', categories: ['Бренд і бізнес', 'Фентезі та герої', 'Стартап і технології', 'Дракони та міфи', 'Дитячі імена', 'Ігрові ніки', 'Ресторан і кафе', 'ШІ-агент'] },
    bn: { badge: 'দ্রুত নাম নির্মাণ', title: 'এক ক্লিকে NameForge চেষ্টা করুন', description: 'একটি জগৎ বেছে নিন, ঐচ্ছিক কীওয়ার্ড দিন এবং মুহূর্তেই ৩টি পরিচয় গড়ে নিন।', regenerate: 'আবার গড়ুন', categories: ['ব্র্যান্ড ও ব্যবসা', 'ফ্যান্টাসি ও বীর', 'স্টার্টআপ ও প্রযুক্তি', 'ড্রাগন ও পুরাণ', 'শিশুর নাম', 'গেমারট্যাগ', 'রেস্তোরাঁ ও ক্যাফে', 'এআই এজেন্ট'] },
    nb: { badge: 'RASK NAVNESMIE', title: 'Prøv NameForge med ett klikk', description: 'Velg et univers, skriv inn et valgfritt nøkkelord og smi 3 identiteter umiddelbart.', regenerate: 'Smi på nytt', categories: ['Merkevare og forretning', 'Fantasy og helter', 'Oppstart og teknologi', 'Drager og myter', 'Barnenavn', 'Gamertags', 'Restaurant og kafé', 'KI-agent'] },
  };
  const quickCopy: { badge: string; title: string; description: string; regenerate: string; categories: string[]; random?: string; randomTitle?: string } =
    quickForgeCopy[dataLang] || quickForgeCopy.en;

  const catalogCountLabel = CATALOG_MANIFEST.activeTotal.toLocaleString(canonicalLang);

  const homeCtaCopy: Record<string, { title: string; description: string; browse: string; favorites: string }> = {
    en: { title: 'Ready to forge the perfect name for your project?', description: `Explore our ${catalogCountLabel} themed generators across 16 languages and save your favorite creations to private collections.`, browse: `Explore all ${catalogCountLabel} generators`, favorites: 'View my favorites' },
    fr: { title: 'Prêt à forger le nom idéal pour votre projet ?', description: `Explorez nos ${catalogCountLabel} générateurs thématiques en 16 langues et sauvegardez vos créations préférées dans vos collections privées.`, browse: `Explorer les ${catalogCountLabel} générateurs`, favorites: 'Consulter mes favoris' },
    es: { title: '¿Listo para crear el nombre ideal para tu proyecto?', description: `Explora nuestros ${catalogCountLabel} generadores temáticos en 16 idiomas y guarda tus creaciones favoritas en colecciones privadas.`, browse: `Explorar los ${catalogCountLabel} generadores`, favorites: 'Ver mis favoritos' },
    de: { title: 'Bereit, den idealen Namen für dein Projekt zu finden?', description: `Entdecke unsere ${catalogCountLabel} thematischen Generatoren in 16 Sprachen und speichere deine Favoriten in privaten Sammlungen.`, browse: `Alle ${catalogCountLabel} Generatoren ansehen`, favorites: 'Meine Favoriten ansehen' },
    it: { title: 'Pronto a creare il nome ideale per il tuo progetto?', description: `Esplora i nostri ${catalogCountLabel} generatori tematici in 16 lingue e salva le tue creazioni preferite nelle raccolte private.`, browse: `Esplora tutti i ${catalogCountLabel} generatori`, favorites: 'Visualizza i miei preferiti' },
    pt: { title: 'Pronto para criar o nome ideal para o seu projeto?', description: `Explore os nossos ${catalogCountLabel} geradores temáticos em 16 idiomas e guarde as suas criações favoritas em coleções privadas.`, browse: `Explorar todos os ${catalogCountLabel} geradores`, favorites: 'Ver os meus favoritos' },
    ar: { title: 'هل أنت مستعد لإنشاء الاسم المثالي لمشروعك؟', description: `استكشف ${catalogCountLabel} مولّد حسب الموضوع بـ 16 لغة واحفظ إبداعاتك المفضلة في مجموعات خاصة.`, browse: `استكشف جميع المولّدات (${catalogCountLabel})`, favorites: 'عرض المفضلة' },
    tr: { title: 'Projen için ideal ismi oluşturmaya hazır mısın?', description: `16 dilde çalışan temalı ${catalogCountLabel} isim oluşturucumuzu keşfet ve favori çalışmalarını özel koleksiyonlarında sakla.`, browse: `${catalogCountLabel} oluşturucunun tümünü keşfet`, favorites: 'Favorilerimi görüntüle' },
    ja: { title: 'プロジェクトにぴったりの名前を作りませんか？', description: `16言語対応の${catalogCountLabel}種類のテーマ別ジェネレーターを探索し、お気に入りをプライベートコレクションに保存できます。`, browse: `${catalogCountLabel}種類すべてのジェネレーターを見る`, favorites: 'お気に入りを見る' },
    ko: { title: '프로젝트에 꼭 맞는 이름을 만들 준비가 되셨나요?', description: `16개 언어를 지원하는 테마별 생성기 ${catalogCountLabel}개를 살펴보고 마음에 드는 결과를 비공개 컬렉션에 저장하세요.`, browse: `${catalogCountLabel}개 생성기 모두 보기`, favorites: '즐겨찾기 보기' },
    zh: { title: '准备好为你的项目打造理想名称了吗？', description: `探索我们支持16种语言的 ${catalogCountLabel} 个主题生成器，并将喜欢的结果保存到私人收藏集中。`, browse: `浏览全部 ${catalogCountLabel} 个生成器`, favorites: '查看我的收藏' },
    ru: { title: 'Готовы подобрать идеальное имя для своего проекта?', description: `Изучите ${catalogCountLabel} тематических генераторов на 16 языках и сохраняйте понравившиеся варианты в личных коллекциях.`, browse: `Все генераторы: ${catalogCountLabel}`, favorites: 'Мои избранные' },
    hi: { title: 'क्या आप अपने प्रोजेक्ट के लिए सही नाम बनाने को तैयार हैं?', description: `16 भाषाओं में हमारे ${catalogCountLabel} विषयगत जनरेटर देखें और पसंदीदा नाम निजी संग्रहों में सहेजें।`, browse: `सभी ${catalogCountLabel} जनरेटर देखें`, favorites: 'मेरे पसंदीदा देखें' },
    nl: { title: 'Klaar om de perfecte naam voor je project te bedenken?', description: `Ontdek onze ${catalogCountLabel} thematische generators in 16 talen en bewaar je favorieten in privécollecties.`, browse: `Bekijk alle ${catalogCountLabel} generators`, favorites: 'Mijn favorieten bekijken' },
    pl: { title: 'Gotowy, aby stworzyć idealną nazwę dla swojego projektu?', description: `Poznaj nasze ${catalogCountLabel} tematycznych generatorów w 16 językach i zapisuj ulubione propozycje w prywatnych kolekcjach.`, browse: `Zobacz wszystkie generatory (${catalogCountLabel})`, favorites: 'Zobacz moje ulubione' },
    sv: { title: 'Redo att skapa det perfekta namnet för ditt projekt?', description: `Utforska våra ${catalogCountLabel} tematiska generatorer och spara favoriter i privata samlingar.`, browse: `Utforska alla ${catalogCountLabel} generatorer`, favorites: 'Visa mina favoriter' },
    vi: { title: 'Sẵn sàng tạo tên hoàn hảo cho dự án của bạn?', description: `Khám phá ${catalogCountLabel} công cụ tạo tên theo chủ đề và lưu các lựa chọn yêu thích vào bộ sưu tập riêng.`, browse: `Khám phá tất cả ${catalogCountLabel} công cụ`, favorites: 'Xem mục yêu thích' },
    id: { title: 'Siap membuat nama yang tepat untuk proyek Anda?', description: `Jelajahi ${catalogCountLabel} generator bertema dalam 16 bahasa dan simpan hasil favorit dalam koleksi pribadi.`, browse: `Jelajahi semua ${catalogCountLabel} generator`, favorites: 'Lihat favorit saya' },
    th: { title: 'พร้อมสร้างชื่อที่เหมาะกับโปรเจกต์ของคุณหรือยัง?', description: `สำรวจเครื่องมือสร้างชื่อตามธีม ${catalogCountLabel} รายการ และบันทึกชื่อที่ชอบไว้ในคอลเลกชันส่วนตัว`, browse: `ดูเครื่องมือสร้างชื่อทั้งหมด ${catalogCountLabel} รายการ`, favorites: 'ดูรายการโปรดของฉัน' },
    el: { title: 'Έτοιμοι να δημιουργήσετε το ιδανικό όνομα για το έργο σας;', description: `Εξερευνήστε τις ${catalogCountLabel} θεματικές γεννήτριές μας και αποθηκεύστε τις αγαπημένες σας δημιουργίες σε ιδιωτικές συλλογές.`, browse: `Δείτε και τις ${catalogCountLabel} γεννήτριες`, favorites: 'Προβολή αγαπημένων' },
    he: { title: 'מוכנים ליצור את השם המושלם לפרויקט שלכם?', description: `גלו את ${catalogCountLabel} מחוללי השמות לפי נושא ושמרו יצירות מועדפות באוספים פרטיים.`, browse: `לכל ${catalogCountLabel} המחוללים`, favorites: 'הצגת המועדפים שלי' },
    cs: { title: 'Jste připraveni vytvořit ideální název pro svůj projekt?', description: `Prozkoumejte našich ${catalogCountLabel} tematických generátorů a ukládejte oblíbené návrhy do soukromých kolekcí.`, browse: `Prozkoumat všech ${catalogCountLabel} generátorů`, favorites: 'Zobrazit oblíbené' },
    ro: { title: 'Ești gata să creezi numele ideal pentru proiectul tău?', description: `Explorează cei ${catalogCountLabel} de generatori tematici și salvează creațiile preferate în colecții private.`, browse: `Explorează toți cei ${catalogCountLabel} de generatori`, favorites: 'Vezi favoritele mele' },
    da: { title: 'Klar til at skabe det perfekte navn til dit projekt?', description: `Udforsk vores ${catalogCountLabel} tematiske generatorer, og gem dine favoritter i private samlinger.`, browse: `Udforsk alle ${catalogCountLabel} generatorer`, favorites: 'Se mine favoritter' },
    fi: { title: 'Valmis luomaan projektiisi täydellisen nimen?', description: `Tutustu ${catalogCountLabel} teemakohtaiseen generaattoriimme ja tallenna suosikkisi yksityisiin kokoelmiin.`, browse: `Tutustu kaikkiin ${catalogCountLabel} generaattoriin`, favorites: 'Näytä suosikkini' },
    uk: { title: 'Готові викувати ідеальне ім’я для свого проєкту?', description: `Досліджуйте наші ${catalogCountLabel} тематичних генераторів і зберігайте улюблені творіння в приватних добірках.`, browse: `Переглянути всі ${catalogCountLabel} генераторів`, favorites: 'Мої улюблені' },
    bn: { title: 'আপনার প্রকল্পের জন্য নিখুঁত নাম গড়তে প্রস্তুত?', description: `আমাদের ${catalogCountLabel}টি থিমভিত্তিক জেনারেটর ঘুরে দেখুন এবং প্রিয় সৃষ্টিগুলো ব্যক্তিগত সংগ্রহে সংরক্ষণ করুন।`, browse: `সব ${catalogCountLabel}টি জেনারেটর দেখুন`, favorites: 'আমার প্রিয়গুলো দেখুন' },
    nb: { title: 'Klar til å smi det perfekte navnet til prosjektet ditt?', description: `Utforsk våre ${catalogCountLabel} tematiske generatorer og lagre favorittskapelsene dine i private samlinger.`, browse: `Utforsk alle ${catalogCountLabel} generatorene`, favorites: 'Se favorittene mine' },
  };
  const homeCta = homeCtaCopy[dataLang] || homeCtaCopy.en;

  const faqUi: Record<string, { badge: string; title: string; description: string; all: string; general: string; features: string; technical: string; legal: string }> = {
    fr: { badge: 'RÉPONSES CLAIRES & HONNÊTES', title: 'Foire aux questions', description: 'Tout ce que vous devez savoir sur le moteur, les usages légaux et vos données.', all: 'Toutes les questions (18)', general: 'Principes généraux', features: 'Fonctionnalités', technical: 'Technique & vie privée', legal: 'Aspects légaux & marques' },
    en: { badge: 'CLEAR & HONEST ANSWERS', title: 'Frequently Asked Questions', description: 'Everything you need to know about the engine, legal use, and your data.', all: 'All questions (18)', general: 'General', features: 'Features', technical: 'Technical & privacy', legal: 'Legal & trademarks' },
    ar: { badge: 'إجابات واضحة وصادقة', title: 'الأسئلة الشائعة', description: 'كل ما تحتاج إلى معرفته عن المحرك والاستخدام القانوني وبياناتك.', all: 'كل الأسئلة (18)', general: 'معلومات عامة', features: 'الميزات', technical: 'التقنية والخصوصية', legal: 'القانون والعلامات التجارية' },
    tr: { badge: 'AÇIK VE DÜRÜST YANITLAR', title: 'Sıkça Sorulan Sorular', description: 'Motor, yasal kullanım ve verileriniz hakkında bilmeniz gerekenler.', all: 'Tüm sorular (18)', general: 'Genel bilgiler', features: 'Özellikler', technical: 'Teknik ve gizlilik', legal: 'Hukuk ve markalar' },
    es: { badge: 'RESPUESTAS CLARAS Y HONESTAS', title: 'Preguntas frecuentes', description: 'Todo lo que necesitas saber sobre el motor, el uso legal y tus datos.', all: 'Todas las preguntas (18)', general: 'Información general', features: 'Funciones', technical: 'Técnica y privacidad', legal: 'Legal y marcas' },
    de: { badge: 'KLARE UND EHRLICHE ANTWORTEN', title: 'Häufig gestellte Fragen', description: 'Alles Wissenswerte über die Engine, die rechtliche Nutzung und deine Daten.', all: 'Alle Fragen (18)', general: 'Allgemeines', features: 'Funktionen', technical: 'Technik & Datenschutz', legal: 'Recht & Marken' },
    it: { badge: 'RISPOSTE CHIARE E ONESTE', title: 'Domande frequenti', description: 'Tutto ciò che devi sapere sul motore, sull’uso legale e sui tuoi dati.', all: 'Tutte le domande (18)', general: 'Informazioni generali', features: 'Funzionalità', technical: 'Tecnica e privacy', legal: 'Aspetti legali e marchi' },
    pt: { badge: 'RESPOSTAS CLARAS E HONESTAS', title: 'Perguntas frequentes', description: 'Tudo o que precisa saber sobre o motor, o uso legal e os seus dados.', all: 'Todas as perguntas (18)', general: 'Informações gerais', features: 'Funcionalidades', technical: 'Técnica e privacidade', legal: 'Questões legais e marcas' },
    ja: { badge: '明確で誠実な回答', title: 'よくある質問', description: '生成エンジン、法的な利用、データについて知っておきたいこと。', all: 'すべての質問（18）', general: '一般', features: '機能', technical: '技術とプライバシー', legal: '法律と商標' },
    ko: { badge: '명확하고 솔직한 답변', title: '자주 묻는 질문', description: '이름 생성 엔진, 합법적 사용, 데이터에 대해 알아야 할 모든 내용입니다.', all: '전체 질문 (18)', general: '일반', features: '기능', technical: '기술 및 개인정보', legal: '법률 및 상표' },
    zh: { badge: '清晰诚实的解答', title: '常见问题', description: '了解命名引擎、合法使用和数据隐私所需的一切信息。', all: '全部问题（18）', general: '常规问题', features: '功能', technical: '技术与隐私', legal: '法律与商标' },
    ru: { badge: 'ЧЕСТНЫЕ И ПОНЯТНЫЕ ОТВЕТЫ', title: 'Часто задаваемые вопросы', description: 'Всё о движке, законном использовании и ваших данных.', all: 'Все вопросы (18)', general: 'Общие вопросы', features: 'Возможности', technical: 'Техника и конфиденциальность', legal: 'Право и товарные знаки' },
    hi: { badge: 'स्पष्ट और ईमानदार जवाब', title: 'अक्सर पूछे जाने वाले प्रश्न', description: 'नाम इंजन, कानूनी उपयोग और आपके डेटा के बारे में ज़रूरी जानकारी।', all: 'सभी प्रश्न (18)', general: 'सामान्य', features: 'सुविधाएँ', technical: 'तकनीक और गोपनीयता', legal: 'कानून और ट्रेडमार्क' },
    nl: { badge: 'DUIDELIJKE EN EERLIJKE ANTWOORDEN', title: 'Veelgestelde vragen', description: 'Alles over de naamgenerator, legaal gebruik en je gegevens.', all: 'Alle vragen (18)', general: 'Algemeen', features: 'Functies', technical: 'Techniek en privacy', legal: 'Juridisch en merken' },
    pl: { badge: 'JASNE I UCZCIWE ODPOWIEDZI', title: 'Często zadawane pytania', description: 'Wszystko o generatorze, legalnym użyciu i Twoich danych.', all: 'Wszystkie pytania (18)', general: 'Ogólne', features: 'Funkcje', technical: 'Technika i prywatność', legal: 'Prawo i znaki towarowe' },
    sv: { badge: 'TYDLIGA OCH ÄRLIGA SVAR', title: 'Vanliga frågor', description: 'Allt du behöver veta om motorn, laglig användning och dina data.', all: 'Alla frågor (18)', general: 'Allmänt', features: 'Funktioner', technical: 'Teknik och integritet', legal: 'Juridik och varumärken' },
    vi: { badge: 'CÂU TRẢ LỜI RÕ RÀNG VÀ TRUNG THỰC', title: 'Câu hỏi thường gặp', description: 'Thông tin về công cụ tạo tên, việc sử dụng hợp pháp và dữ liệu của bạn.', all: 'Tất cả câu hỏi (18)', general: 'Tổng quan', features: 'Tính năng', technical: 'Kỹ thuật và quyền riêng tư', legal: 'Pháp lý và nhãn hiệu' },
    id: { badge: 'JAWABAN JELAS DAN JUJUR', title: 'Pertanyaan yang Sering Diajukan', description: 'Semua yang perlu diketahui tentang mesin, penggunaan legal, dan data Anda.', all: 'Semua pertanyaan (18)', general: 'Umum', features: 'Fitur', technical: 'Teknis dan privasi', legal: 'Hukum dan merek dagang' },
    th: { badge: 'คำตอบที่ชัดเจนและตรงไปตรงมา', title: 'คำถามที่พบบ่อย', description: 'ทุกสิ่งที่ควรรู้เกี่ยวกับระบบ การใช้งานอย่างถูกกฎหมาย และข้อมูลของคุณ', all: 'คำถามทั้งหมด (18)', general: 'ทั่วไป', features: 'คุณสมบัติ', technical: 'เทคนิคและความเป็นส่วนตัว', legal: 'กฎหมายและเครื่องหมายการค้า' },
    el: { badge: 'ΣΑΦΕΙΣ ΚΑΙ ΕΙΛΙΚΡΙΝΕΙΣ ΑΠΑΝΤΗΣΕΙΣ', title: 'Συχνές ερωτήσεις', description: 'Όλα όσα πρέπει να γνωρίζετε για τη μηχανή, τη νόμιμη χρήση και τα δεδομένα σας.', all: 'Όλες οι ερωτήσεις (18)', general: 'Γενικά', features: 'Λειτουργίες', technical: 'Τεχνικά και απόρρητο', legal: 'Νομικά και εμπορικά σήματα' },
    he: { badge: 'תשובות ברורות וכנות', title: 'שאלות נפוצות', description: 'כל מה שחשוב לדעת על המנוע, שימוש חוקי והנתונים שלך.', all: 'כל השאלות (18)', general: 'כללי', features: 'תכונות', technical: 'טכנולוגיה ופרטיות', legal: 'משפט וסימני מסחר' },
    cs: { badge: 'JASNÉ A UPŘÍMNÉ ODPOVĚDI', title: 'Často kladené otázky', description: 'Vše o generátoru, legálním použití a vašich datech.', all: 'Všechny otázky (18)', general: 'Obecné', features: 'Funkce', technical: 'Technika a soukromí', legal: 'Právo a ochranné známky' },
    ro: { badge: 'RĂSPUNSURI CLARE ȘI SINCERE', title: 'Întrebări frecvente', description: 'Tot ce trebuie să știi despre motor, utilizarea legală și datele tale.', all: 'Toate întrebările (18)', general: 'General', features: 'Funcții', technical: 'Tehnic și confidențialitate', legal: 'Legal și mărci comerciale' },
    da: { badge: 'KLARE OG ÆRLIGE SVAR', title: 'Ofte stillede spørgsmål', description: 'Alt, du bør vide om motoren, lovlig brug og dine data.', all: 'Alle spørgsmål (18)', general: 'Generelt', features: 'Funktioner', technical: 'Teknik og privatliv', legal: 'Jura og varemærker' },
    fi: { badge: 'SELKEÄT JA REHELLISET VASTAUKSET', title: 'Usein kysytyt kysymykset', description: 'Kaikki olennainen generaattorista, laillisesta käytöstä ja tiedoistasi.', all: 'Kaikki kysymykset (18)', general: 'Yleistä', features: 'Ominaisuudet', technical: 'Tekniikka ja tietosuoja', legal: 'Laki ja tavaramerkit' },
    uk: { badge: 'ЗРОЗУМІЛІ ТА ЧЕСНІ ВІДПОВІДІ', title: 'Поширені запитання', description: 'Усе, що потрібно знати про рушій, правове використання та ваші дані.', all: 'Усі запитання (18)', general: 'Загальне', features: 'Можливості', technical: 'Технічне й приватність', legal: 'Право й торгові марки' },
    bn: { badge: 'স্পষ্ট ও সৎ উত্তর', title: 'সচরাচর জিজ্ঞাস্য', description: 'ইঞ্জিন, আইনি ব্যবহার এবং আপনার তথ্য সম্পর্কে যা কিছু জানা দরকার।', all: 'সব প্রশ্ন (১৮)', general: 'সাধারণ', features: 'বৈশিষ্ট্য', technical: 'প্রযুক্তি ও গোপনীয়তা', legal: 'আইন ও ট্রেডমার্ক' },
    nb: { badge: 'KLARE OG ÆRLIGE SVAR', title: 'Ofte stilte spørsmål', description: 'Alt du trenger å vite om motoren, juridisk bruk og dataene dine.', all: 'Alle spørsmål (18)', general: 'Generelt', features: 'Funksjoner', technical: 'Teknisk og personvern', legal: 'Juridisk og varemerker' },
  };
  const faqLabels = faqUi[dataLang] || faqUi.en;

  const homeSearchUi: Record<string, { title: string; featuredBadge: string; featuredTitle: string; catalog: string }> = {
    en: { title: 'What would you like to name?', featuredBadge: 'FEATURED PICKS', featuredTitle: 'Popular Generators', catalog: `View the full catalog (${catalogCountLabel})` },
    fr: { title: 'Quel univers souhaitez-vous nommer ?', featuredBadge: 'SÉLECTIONS À DÉCOUVRIR', featuredTitle: 'Générateurs populaires', catalog: `Voir tout le catalogue (${catalogCountLabel})` },
    es: { title: '¿Qué te gustaría nombrar?', featuredBadge: 'SELECCIÓN DESTACADA', featuredTitle: 'Generadores populares', catalog: `Ver el catálogo completo (${catalogCountLabel})` },
    de: { title: 'Was möchtest du benennen?', featuredBadge: 'EMPFOHLENE AUSWAHL', featuredTitle: 'Beliebte Generatoren', catalog: `Gesamten Katalog ansehen (${catalogCountLabel})` },
    it: { title: 'Che cosa vorresti nominare?', featuredBadge: 'SCELTE IN EVIDENZA', featuredTitle: 'Generatori popolari', catalog: `Vedi il catalogo completo (${catalogCountLabel})` },
    pt: { title: 'O que gostaria de nomear?', featuredBadge: 'SELEÇÕES EM DESTAQUE', featuredTitle: 'Geradores populares', catalog: `Ver catálogo completo (${catalogCountLabel})` },
    ar: { title: 'ما الذي ترغب في اختيار اسم له؟', featuredBadge: 'اختيارات مميزة', featuredTitle: 'مولّدات شائعة', catalog: `عرض الفهرس الكامل (${catalogCountLabel})` },
    tr: { title: 'Neye isim vermek istiyorsun?', featuredBadge: 'ÖNE ÇIKAN SEÇİMLER', featuredTitle: 'Popüler oluşturucular', catalog: `Tüm kataloğu gör (${catalogCountLabel})` },
    ja: { title: '何に名前を付けますか？', featuredBadge: 'おすすめ', featuredTitle: '人気のジェネレーター', catalog: `カタログをすべて見る（${catalogCountLabel}）` },
    ko: { title: '무엇의 이름을 만들고 싶으신가요?', featuredBadge: '추천 항목', featuredTitle: '인기 생성기', catalog: `전체 카탈로그 보기 (${catalogCountLabel})` },
    zh: { title: '你想为哪些事物取名？', featuredBadge: '精选推荐', featuredTitle: '热门生成器', catalog: `查看完整目录（${catalogCountLabel}）` },
    ru: { title: 'Для чего вы хотите придумать название?', featuredBadge: 'РЕКОМЕНДУЕМЫЕ ВАРИАНТЫ', featuredTitle: 'Популярные генераторы', catalog: `Весь каталог (${catalogCountLabel})` },
    hi: { title: 'आप किस चीज़ का नाम रखना चाहते हैं?', featuredBadge: 'चुनिंदा विकल्प', featuredTitle: 'लोकप्रिय जनरेटर', catalog: `पूरा कैटलॉग देखें (${catalogCountLabel})` },
    nl: { title: 'Wat wil je een naam geven?', featuredBadge: 'UITGELICHTE KEUZES', featuredTitle: 'Populaire generators', catalog: `Bekijk de volledige catalogus (${catalogCountLabel})` },
    pl: { title: 'Czemu chcesz nadać nazwę?', featuredBadge: 'POLECANE WYBORY', featuredTitle: 'Popularne generatory', catalog: `Zobacz cały katalog (${catalogCountLabel})` },
    sv: { title: 'Vad vill du hitta ett namn till?', featuredBadge: 'UTVALDA TIPS', featuredTitle: 'Populära generatorer', catalog: `Visa hela katalogen (${catalogCountLabel})` },
    vi: { title: 'Bạn muốn đặt tên cho điều gì?', featuredBadge: 'LỰA CHỌN NỔI BẬT', featuredTitle: 'Công cụ tạo tên phổ biến', catalog: `Xem toàn bộ danh mục (${catalogCountLabel})` },
    id: { title: 'Apa yang ingin Anda beri nama?', featuredBadge: 'PILIHAN UNGGULAN', featuredTitle: 'Generator populer', catalog: `Lihat katalog lengkap (${catalogCountLabel})` },
    th: { title: 'คุณต้องการตั้งชื่อให้สิ่งใด?', featuredBadge: 'รายการแนะนำ', featuredTitle: 'เครื่องมือสร้างชื่อยอดนิยม', catalog: `ดูแค็ตตาล็อกทั้งหมด (${catalogCountLabel})` },
    el: { title: 'Τι θα θέλατε να ονομάσετε;', featuredBadge: 'ΠΡΟΤΕΙΝΟΜΕΝΕΣ ΕΠΙΛΟΓΕΣ', featuredTitle: 'Δημοφιλείς γεννήτριες', catalog: `Προβολή πλήρους καταλόγου (${catalogCountLabel})` },
    he: { title: 'למה תרצו לתת שם?', featuredBadge: 'בחירות מומלצות', featuredTitle: 'מחוללים פופולריים', catalog: `צפייה בקטלוג המלא (${catalogCountLabel})` },
    cs: { title: 'Čemu chcete vymyslet název?', featuredBadge: 'DOPORUČENÝ VÝBĚR', featuredTitle: 'Oblíbené generátory', catalog: `Zobrazit celý katalog (${catalogCountLabel})` },
    ro: { title: 'Pentru ce ai dori să găsești un nume?', featuredBadge: 'ALEGERI RECOMANDATE', featuredTitle: 'Generatoare populare', catalog: `Vezi catalogul complet (${catalogCountLabel})` },
    da: { title: 'Hvad vil du finde et navn til?', featuredBadge: 'UDVALGTE FORSLAG', featuredTitle: 'Populære generatorer', catalog: `Se hele kataloget (${catalogCountLabel})` },
    fi: { title: 'Mille haluaisit keksiä nimen?', featuredBadge: 'NOSTOT', featuredTitle: 'Suositut generaattorit', catalog: `Näytä koko luettelo (${catalogCountLabel})` },
    uk: { title: 'Що б ви хотіли назвати?', featuredBadge: 'ВИБІР РЕДАКЦІЇ', featuredTitle: 'Популярні генератори', catalog: `Переглянути весь каталог (${catalogCountLabel})` },
    bn: { title: 'আপনি কী নামকরণ করতে চান?', featuredBadge: 'বাছাই করা', featuredTitle: 'জনপ্রিয় জেনারেটর', catalog: `পুরো ক্যাটালগ দেখুন (${catalogCountLabel})` },
    nb: { title: 'Hva vil du gi navn?', featuredBadge: 'UTVALGTE', featuredTitle: 'Populære generatorer', catalog: `Se hele katalogen (${catalogCountLabel})` },
  };
  const homeSearchLabels = homeSearchUi[dataLang] || homeSearchUi.en;

  const searchFeedbackUi: Record<string, { found: (count: number) => string; noResults: string }> = {
    en: { found: (count) => `${count} generator(s) found`, noResults: 'No exact matches; try different keywords' },
    fr: { found: (count) => `${count} générateur(s) trouvé(s)`, noResults: "Aucun résultat exact, essayez d'autres mots-clés" },
    es: { found: (count) => `${count} generador(es) encontrado(s)`, noResults: 'No hay coincidencias exactas; prueba otras palabras clave' },
    de: { found: (count) => `${count} Generator(en) gefunden`, noResults: 'Keine genauen Treffer; versuche andere Suchbegriffe' },
    it: { found: (count) => `${count} generatori trovati`, noResults: 'Nessuna corrispondenza esatta; prova altre parole chiave' },
    pt: { found: (count) => `${count} gerador(es) encontrado(s)`, noResults: 'Nenhuma correspondência exata; tente outras palavras-chave' },
    ar: { found: (count) => `تم العثور على ${count} مولّد(ات)`, noResults: 'لا توجد نتائج مطابقة تمامًا؛ جرّب كلمات مفتاحية أخرى' },
    tr: { found: (count) => `${count} oluşturucu bulundu`, noResults: 'Tam eşleşme yok; farklı anahtar kelimeler deneyin' },
    ja: { found: (count) => `${count} 件のジェネレーターが見つかりました`, noResults: '一致する結果がありません。別のキーワードをお試しください' },
    ko: { found: (count) => `${count}개의 생성기를 찾았습니다`, noResults: '일치하는 결과가 없습니다. 다른 검색어를 시도해 보세요' },
    zh: { found: (count) => `找到 ${count} 个生成器`, noResults: '没有完全匹配的结果，请尝试其他关键词' },
    ru: { found: (count) => `Найдено генераторов: ${count}`, noResults: 'Точных совпадений нет; попробуйте другие ключевые слова' },
    hi: { found: (count) => `${count} जनरेटर मिले`, noResults: 'सटीक परिणाम नहीं मिले; दूसरे कीवर्ड आज़माएँ' },
    nl: { found: (count) => `${count} generator(s) gevonden`, noResults: 'Geen exacte overeenkomsten; probeer andere zoekwoorden' },
    pl: { found: (count) => `Znaleziono generatorów: ${count}`, noResults: 'Brak dokładnych wyników; spróbuj innych słów kluczowych' },
    sv: { found: (count) => `${count} generator(er) hittades`, noResults: 'Inga exakta träffar; prova andra sökord' },
    vi: { found: (count) => `Tìm thấy ${count} công cụ tạo tên`, noResults: 'Không có kết quả khớp chính xác; hãy thử từ khóa khác' },
    id: { found: (count) => `Ditemukan ${count} generator`, noResults: 'Tidak ada kecocokan tepat; coba kata kunci lain' },
    th: { found: (count) => `พบเครื่องมือสร้างชื่อ ${count} รายการ`, noResults: 'ไม่พบผลลัพธ์ที่ตรงกัน ลองใช้คำค้นหาอื่น' },
    el: { found: (count) => `Βρέθηκαν ${count} γεννήτριες`, noResults: 'Δεν βρέθηκαν ακριβείς αντιστοιχίες· δοκιμάστε άλλες λέξεις-κλειδιά' },
    he: { found: (count) => `נמצאו ${count} מחוללים`, noResults: 'לא נמצאו התאמות מדויקות; נסו מילות מפתח אחרות' },
    cs: { found: (count) => `Nalezeno generátorů: ${count}`, noResults: 'Žádné přesné shody; zkuste jiná klíčová slova' },
    ro: { found: (count) => `Au fost găsite ${count} generatoare`, noResults: 'Nicio potrivire exactă; încearcă alte cuvinte-cheie' },
    da: { found: (count) => `Fandt ${count} generatorer`, noResults: 'Ingen præcise match; prøv andre søgeord' },
    fi: { found: (count) => `Löytyi ${count} generaattoria`, noResults: 'Tarkkoja osumia ei löytynyt; kokeile muita hakusanoja' },
    uk: { found: (count) => `Знайдено генераторів: ${count}`, noResults: 'Точних збігів немає; спробуйте інші ключові слова' },
    bn: { found: (count) => `${count}টি জেনারেটর পাওয়া গেছে`, noResults: 'হুবহু কোনো মিল নেই; অন্য কীওয়ার্ড চেষ্টা করুন' },
    nb: { found: (count) => `${count} generator(er) funnet`, noResults: 'Ingen eksakte treff; prøv andre nøkkelord' },
  };
  const searchFeedback = searchFeedbackUi[dataLang] || searchFeedbackUi.en;

  const quickSearchUi: Record<string, { keywordPlaceholder: string; apply: string; advancedHint: string; openGenerator: string }> = {
    en: { keywordPlaceholder: 'Keyword or inspiration theme (e.g. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Apply', advancedHint: 'Like these suggestions? Explore advanced options:', openGenerator: 'Full generator' },
    fr: { keywordPlaceholder: 'Mot-clé ou thème d’inspiration (ex. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Appliquer', advancedHint: 'Vous aimez ces propositions ? Accédez aux options approfondies :', openGenerator: 'Générateur complet' },
    es: { keywordPlaceholder: 'Palabra clave o tema de inspiración (p. ej., Nova, Wolf, Luna, Spark, Zen)…', apply: 'Aplicar', advancedHint: '¿Te gustan estas propuestas? Explora las opciones avanzadas:', openGenerator: 'Generador completo' },
    de: { keywordPlaceholder: 'Stichwort oder Inspiration (z. B. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Anwenden', advancedHint: 'Diese Vorschläge gefallen dir? Entdecke die erweiterten Optionen:', openGenerator: 'Vollständiger Generator' },
    it: { keywordPlaceholder: 'Parola chiave o tema d’ispirazione (es. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Applica', advancedHint: 'Ti piacciono questi suggerimenti? Scopri le opzioni avanzate:', openGenerator: 'Generatore completo' },
    pt: { keywordPlaceholder: 'Palavra-chave ou tema de inspiração (ex.: Nova, Wolf, Luna, Spark, Zen)…', apply: 'Aplicar', advancedHint: 'Gostou destas sugestões? Explore as opções avançadas:', openGenerator: 'Gerador completo' },
    ar: { keywordPlaceholder: 'كلمة مفتاحية أو فكرة إلهام (مثل Nova وWolf وLuna وSpark وZen)…', apply: 'تطبيق', advancedHint: 'هل أعجبتك هذه الاقتراحات؟ اكتشف الخيارات المتقدمة:', openGenerator: 'المولّد الكامل' },
    tr: { keywordPlaceholder: 'Anahtar kelime veya ilham teması (örn. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Uygula', advancedHint: 'Bu önerileri beğendiniz mi? Gelişmiş seçenekleri keşfedin:', openGenerator: 'Tam oluşturucu' },
    ja: { keywordPlaceholder: 'キーワードやテーマ（例：Nova、Wolf、Luna、Spark、Zen）…', apply: '適用', advancedHint: 'この候補が気に入りましたか？ 詳細オプションをご覧ください：', openGenerator: '詳細ジェネレーター' },
    ko: { keywordPlaceholder: '키워드 또는 영감 테마 (예: Nova, Wolf, Luna, Spark, Zen)…', apply: '적용', advancedHint: '이 제안이 마음에 드시나요? 고급 옵션을 확인하세요:', openGenerator: '전체 생성기' },
    zh: { keywordPlaceholder: '关键词或灵感主题（例如 Nova、Wolf、Luna、Spark、Zen）…', apply: '应用', advancedHint: '喜欢这些建议吗？探索高级选项：', openGenerator: '完整生成器' },
    ru: { keywordPlaceholder: 'Ключевое слово или тема для вдохновения (например, Nova, Wolf, Luna, Spark, Zen)…', apply: 'Применить', advancedHint: 'Нравятся варианты? Изучите расширенные настройки:', openGenerator: 'Полный генератор' },
    hi: { keywordPlaceholder: 'कीवर्ड या प्रेरणा का विषय (जैसे Nova, Wolf, Luna, Spark, Zen)…', apply: 'लागू करें', advancedHint: 'क्या ये सुझाव पसंद आए? उन्नत विकल्प देखें:', openGenerator: 'पूरा जनरेटर' },
    nl: { keywordPlaceholder: 'Zoekwoord of inspiratie (bijv. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Toepassen', advancedHint: 'Bevallen deze suggesties? Bekijk de geavanceerde opties:', openGenerator: 'Volledige generator' },
    pl: { keywordPlaceholder: 'Słowo kluczowe lub inspiracja (np. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Zastosuj', advancedHint: 'Podobają Ci się te propozycje? Sprawdź opcje zaawansowane:', openGenerator: 'Pełny generator' },
    sv: { keywordPlaceholder: 'Nyckelord eller inspirationstema (t.ex. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Tillämpa', advancedHint: 'Gillar du förslagen? Utforska de avancerade alternativen:', openGenerator: 'Fullständig generator' },
    vi: { keywordPlaceholder: 'Từ khóa hoặc chủ đề gợi ý (ví dụ Nova, Wolf, Luna, Spark, Zen)…', apply: 'Áp dụng', advancedHint: 'Bạn thích các gợi ý này? Khám phá tùy chọn nâng cao:', openGenerator: 'Công cụ tạo tên đầy đủ' },
    id: { keywordPlaceholder: 'Kata kunci atau tema inspirasi (mis. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Terapkan', advancedHint: 'Suka saran ini? Jelajahi opsi lanjutan:', openGenerator: 'Generator lengkap' },
    th: { keywordPlaceholder: 'คำค้นหาหรือธีมสร้างแรงบันดาลใจ (เช่น Nova, Wolf, Luna, Spark, Zen)…', apply: 'นำไปใช้', advancedHint: 'ชอบคำแนะนำเหล่านี้ไหม ดูตัวเลือกขั้นสูง:', openGenerator: 'เครื่องมือสร้างชื่อเต็ม' },
    el: { keywordPlaceholder: 'Λέξη-κλειδί ή θέμα έμπνευσης (π.χ. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Εφαρμογή', advancedHint: 'Σας αρέσουν αυτές οι προτάσεις; Δείτε τις σύνθετες επιλογές:', openGenerator: 'Πλήρης γεννήτρια' },
    he: { keywordPlaceholder: 'מילת מפתח או נושא השראה (למשל Nova, Wolf, Luna, Spark, Zen)…', apply: 'החלה', advancedHint: 'אהבתם את ההצעות? גלו אפשרויות מתקדמות:', openGenerator: 'מחולל מלא' },
    cs: { keywordPlaceholder: 'Klíčové slovo nebo inspirace (např. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Použít', advancedHint: 'Líbí se vám návrhy? Prozkoumejte pokročilé možnosti:', openGenerator: 'Plný generátor' },
    ro: { keywordPlaceholder: 'Cuvânt-cheie sau temă de inspirație (ex. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Aplică', advancedHint: 'Îți plac sugestiile? Explorează opțiunile avansate:', openGenerator: 'Generator complet' },
    da: { keywordPlaceholder: 'Søgeord eller inspirationstema (f.eks. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Anvend', advancedHint: 'Kan du lide forslagene? Se de avancerede muligheder:', openGenerator: 'Fuld generator' },
    fi: { keywordPlaceholder: 'Hakusana tai inspiraation aihe (esim. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Käytä', advancedHint: 'Pidätkö ehdotuksista? Tutustu lisäasetuksiin:', openGenerator: 'Täysi generaattori' },
    uk: { keywordPlaceholder: 'Ключове слово чи тема натхнення (напр. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Застосувати', advancedHint: 'Сподобались пропозиції? Дослідіть розширені параметри:', openGenerator: 'Повний генератор' },
    bn: { keywordPlaceholder: 'কীওয়ার্ড বা অনুপ্রেরণার বিষয় (যেমন Nova, Wolf, Luna, Spark, Zen)…', apply: 'প্রয়োগ করুন', advancedHint: 'এই প্রস্তাবগুলো ভালো লাগছে? উন্নত অপশন দেখুন:', openGenerator: 'পূর্ণ জেনারেটর' },
    nb: { keywordPlaceholder: 'Nøkkelord eller inspirasjonstema (f.eks. Nova, Wolf, Luna, Spark, Zen)…', apply: 'Bruk', advancedHint: 'Liker du disse forslagene? Utforsk avanserte valg:', openGenerator: 'Full generator' },
  };
  const quickSearchLabels = quickSearchUi[dataLang] || quickSearchUi.en;

  const topRatedUi: Record<string, { badge: string; notice: string; filterLabel: string; fantasy: string; business: string; creative: string; innovation: string; stars: string }> = {
    en: { badge: 'INDEPENDENT USER RATINGS', notice: 'Your personal ranking uses your actual 1–5 star ratings stored in this browser.', filterLabel: 'Filter by category:', fantasy: 'Fantasy, Myths & Games', business: 'Business & Brands', creative: 'Creative & eSports', innovation: 'Systems & Web3', stars: 'stars' },
    fr: { badge: 'PALMARÈS INDÉPENDANT DES ÉVALUATIONS', notice: 'Classement personnel établi d’après vos véritables notes par étoiles (1 à 5★) stockées sur ce navigateur.', filterLabel: 'Filtrer par domaine :', fantasy: 'Fantasy, mythes et jeux', business: 'Entreprises et marques', creative: 'Création et eSport', innovation: 'Systèmes et Web3', stars: 'étoiles' },
    es: { badge: 'VALORACIONES INDEPENDIENTES', notice: 'Tu clasificación personal usa tus valoraciones reales de 1 a 5 estrellas guardadas en este navegador.', filterLabel: 'Filtrar por categoría:', fantasy: 'Fantasía, mitos y juegos', business: 'Empresas y marcas', creative: 'Creatividad y eSports', innovation: 'Sistemas y Web3', stars: 'estrellas' },
    de: { badge: 'UNABHÄNGIGE NUTZERBEWERTUNGEN', notice: 'Deine persönliche Rangliste basiert auf deinen echten Bewertungen von 1 bis 5 Sternen in diesem Browser.', filterLabel: 'Nach Kategorie filtern:', fantasy: 'Fantasy, Mythen & Spiele', business: 'Unternehmen & Marken', creative: 'Kreatives & eSports', innovation: 'Systeme & Web3', stars: 'Sterne' },
    it: { badge: 'VALUTAZIONI INDIPENDENTI DEGLI UTENTI', notice: 'La tua classifica personale usa le valutazioni reali da 1 a 5 stelle salvate in questo browser.', filterLabel: 'Filtra per categoria:', fantasy: 'Fantasy, miti e giochi', business: 'Aziende e marchi', creative: 'Creatività ed eSport', innovation: 'Sistemi e Web3', stars: 'stelle' },
    pt: { badge: 'AVALIAÇÕES INDEPENDENTES DOS UTILIZADORES', notice: 'A tua classificação pessoal usa as avaliações reais de 1 a 5 estrelas guardadas neste navegador.', filterLabel: 'Filtrar por categoria:', fantasy: 'Fantasia, mitos e jogos', business: 'Empresas e marcas', creative: 'Criatividade e eSports', innovation: 'Sistemas e Web3', stars: 'estrelas' },
    ar: { badge: 'تقييمات المستخدمين المستقلة', notice: 'يعتمد ترتيبك الشخصي على تقييماتك الفعلية من نجمة إلى خمس نجوم المحفوظة في هذا المتصفح.', filterLabel: 'تصفية حسب الفئة:', fantasy: 'الخيال والأساطير والألعاب', business: 'الشركات والعلامات التجارية', creative: 'الإبداع والرياضات الإلكترونية', innovation: 'الأنظمة وWeb3', stars: 'نجوم' },
    tr: { badge: 'BAĞIMSIZ KULLANICI PUANLARI', notice: 'Kişisel sıralamanız bu tarayıcıda saklanan gerçek 1–5 yıldız puanlarınızı kullanır.', filterLabel: 'Kategoriye göre filtrele:', fantasy: 'Fantastik, Mitler ve Oyunlar', business: 'Şirketler ve Markalar', creative: 'Yaratıcılık ve eSpor', innovation: 'Sistemler ve Web3', stars: 'yıldız' },
    ja: { badge: 'ユーザーによる独立評価', notice: '個人ランキングには、このブラウザーに保存された実際の1〜5つ星評価が使われます。', filterLabel: 'カテゴリで絞り込む：', fantasy: 'ファンタジー・神話・ゲーム', business: '企業・ブランド', creative: 'クリエイティブ・eスポーツ', innovation: 'システム・Web3', stars: 'つ星' },
    ko: { badge: '독립 사용자 평점', notice: '개인 순위는 이 브라우저에 저장된 실제 1~5점 별점을 사용합니다.', filterLabel: '카테고리 필터:', fantasy: '판타지·신화·게임', business: '기업·브랜드', creative: '창작·e스포츠', innovation: '시스템·Web3', stars: '별' },
    zh: { badge: '独立用户评分', notice: '个人排名依据保存在此浏览器中的真实 1–5 星评分。', filterLabel: '按类别筛选：', fantasy: '奇幻、神话与游戏', business: '企业与品牌', creative: '创意与电子竞技', innovation: '系统与 Web3', stars: '星' },
    ru: { badge: 'НЕЗАВИСИМЫЕ ОЦЕНКИ ПОЛЬЗОВАТЕЛЕЙ', notice: 'Личный рейтинг основан на ваших реальных оценках от 1 до 5 звёзд, сохранённых в этом браузере.', filterLabel: 'Фильтр по категории:', fantasy: 'Фэнтези, мифы и игры', business: 'Компании и бренды', creative: 'Творчество и киберспорт', innovation: 'Системы и Web3', stars: 'звёзд' },
    hi: { badge: 'स्वतंत्र उपयोगकर्ता रेटिंग', notice: 'आपकी व्यक्तिगत रैंकिंग इस ब्राउज़र में सहेजी गई आपकी वास्तविक 1–5 स्टार रेटिंग का उपयोग करती है।', filterLabel: 'श्रेणी के अनुसार फ़िल्टर करें:', fantasy: 'फैंटेसी, मिथक और गेम', business: 'व्यवसाय और ब्रांड', creative: 'रचनात्मकता और ई-स्पोर्ट्स', innovation: 'सिस्टम और Web3', stars: 'स्टार' },
    nl: { badge: 'ONAFHANKELIJKE GEBRUIKERSBEOORDELINGEN', notice: 'Je persoonlijke ranglijst gebruikt je echte beoordelingen van 1 tot 5 sterren die in deze browser zijn opgeslagen.', filterLabel: 'Filter op categorie:', fantasy: 'Fantasy, mythen en games', business: 'Bedrijven en merken', creative: 'Creatief en eSports', innovation: 'Systemen en Web3', stars: 'sterren' },
    pl: { badge: 'NIEZALEŻNE OCENY UŻYTKOWNIKÓW', notice: 'Twój ranking wykorzystuje rzeczywiste oceny od 1 do 5 gwiazdek zapisane w tej przeglądarce.', filterLabel: 'Filtruj według kategorii:', fantasy: 'Fantasy, mity i gry', business: 'Firmy i marki', creative: 'Kreatywność i e-sport', innovation: 'Systemy i Web3', stars: 'gwiazdek' },
    sv: { badge: 'OBEROENDE ANVÄNDARBETYG', notice: 'Din personliga ranking använder dina faktiska betyg från 1 till 5 stjärnor som sparats i den här webbläsaren.', filterLabel: 'Filtrera efter kategori:', fantasy: 'Fantasy, myter och spel', business: 'Företag och varumärken', creative: 'Kreativitet och e-sport', innovation: 'System och Web3', stars: 'stjärnor' },
    vi: { badge: 'ĐÁNH GIÁ ĐỘC LẬP CỦA NGƯỜI DÙNG', notice: 'Bảng xếp hạng cá nhân dùng đánh giá 1–5 sao thực tế được lưu trong trình duyệt này.', filterLabel: 'Lọc theo danh mục:', fantasy: 'Fantasy, thần thoại và trò chơi', business: 'Doanh nghiệp và thương hiệu', creative: 'Sáng tạo và thể thao điện tử', innovation: 'Hệ thống và Web3', stars: 'sao' },
    id: { badge: 'PENILAIAN PENGGUNA INDEPENDEN', notice: 'Peringkat pribadi menggunakan penilaian nyata 1–5 bintang yang tersimpan di browser ini.', filterLabel: 'Filter berdasarkan kategori:', fantasy: 'Fantasi, mitos, dan game', business: 'Bisnis dan merek', creative: 'Kreatif dan eSports', innovation: 'Sistem dan Web3', stars: 'bintang' },
    th: { badge: 'คะแนนจากผู้ใช้โดยอิสระ', notice: 'อันดับส่วนตัวใช้คะแนนจริง 1–5 ดาวที่บันทึกไว้ในเบราว์เซอร์นี้', filterLabel: 'กรองตามหมวดหมู่:', fantasy: 'แฟนตาซี ตำนาน และเกม', business: 'ธุรกิจและแบรนด์', creative: 'งานสร้างสรรค์และอีสปอร์ต', innovation: 'ระบบและ Web3', stars: 'ดาว' },
    el: { badge: 'ΑΝΕΞΑΡΤΗΤΕΣ ΑΞΙΟΛΟΓΗΣΕΙΣ ΧΡΗΣΤΩΝ', notice: 'Η προσωπική κατάταξη χρησιμοποιεί τις πραγματικές βαθμολογίες 1–5 αστέρων που είναι αποθηκευμένες σε αυτό το πρόγραμμα περιήγησης.', filterLabel: 'Φιλτράρισμα ανά κατηγορία:', fantasy: 'Φαντασία, μύθοι και παιχνίδια', business: 'Επιχειρήσεις και επωνυμίες', creative: 'Δημιουργία και eSports', innovation: 'Συστήματα και Web3', stars: 'αστέρια' },
    he: { badge: 'דירוגי משתמשים עצמאיים', notice: 'הדירוג האישי מבוסס על דירוגי 1–5 כוכבים אמיתיים שנשמרו בדפדפן הזה.', filterLabel: 'סינון לפי קטגוריה:', fantasy: 'פנטזיה, מיתוסים ומשחקים', business: 'עסקים ומותגים', creative: 'יצירה וספורט אלקטרוני', innovation: 'מערכות ו-Web3', stars: 'כוכבים' },
    cs: { badge: 'NEZÁVISLÁ HODNOCENÍ UŽIVATELŮ', notice: 'Osobní žebříček používá vaše skutečná hodnocení 1–5 hvězdičkami uložená v tomto prohlížeči.', filterLabel: 'Filtrovat podle kategorie:', fantasy: 'Fantasy, mýty a hry', business: 'Firmy a značky', creative: 'Tvorba a eSport', innovation: 'Systémy a Web3', stars: 'hvězdičky' },
    ro: { badge: 'EVALUĂRI INDEPENDENTE ALE UTILIZATORILOR', notice: 'Clasamentul personal folosește evaluările reale de la 1 la 5 stele salvate în acest browser.', filterLabel: 'Filtrează după categorie:', fantasy: 'Fantasy, mituri și jocuri', business: 'Companii și mărci', creative: 'Creativitate și eSports', innovation: 'Sisteme și Web3', stars: 'stele' },
    da: { badge: 'UAFHÆNGIGE BRUGERVURDERINGER', notice: 'Din personlige rangliste bruger dine faktiske vurderinger fra 1 til 5 stjerner gemt i denne browser.', filterLabel: 'Filtrer efter kategori:', fantasy: 'Fantasy, myter og spil', business: 'Virksomheder og brands', creative: 'Kreativitet og e-sport', innovation: 'Systemer og Web3', stars: 'stjerner' },
    fi: { badge: 'RIIPPUMATTOMAT KÄYTTÄJÄARVIOT', notice: 'Henkilökohtainen järjestys käyttää tähän selaimeen tallennettuja todellisia 1–5 tähden arvioitasi.', filterLabel: 'Suodata kategorian mukaan:', fantasy: 'Fantasia, myytit ja pelit', business: 'Yritykset ja brändit', creative: 'Luovuus ja e-urheilu', innovation: 'Järjestelmät ja Web3', stars: 'tähteä' },
    uk: { badge: 'НЕЗАЛЕЖНІ ОЦІНКИ КОРИСТУВАЧІВ', notice: 'Ваш особистий рейтинг використовує ваші справжні оцінки від 1 до 5 зірок, збережені в цьому браузері.', filterLabel: 'Фільтр за категорією:', fantasy: 'Фентезі, міфи та ігри', business: 'Бізнес і бренди', creative: 'Творчість і кіберспорт', innovation: 'Системи та Web3', stars: 'зір.' },
    bn: { badge: 'স্বাধীন ব্যবহারকারী রেটিং', notice: 'আপনার ব্যক্তিগত র‍্যাঙ্কিং এই ব্রাউজারে সংরক্ষিত আপনার আসল ১–৫ তারা রেটিং ব্যবহার করে।', filterLabel: 'বিভাগ অনুযায়ী ফিল্টার:', fantasy: 'ফ্যান্টাসি, পুরাণ ও গেম', business: 'ব্যবসা ও ব্র্যান্ড', creative: 'সৃজনশীলতা ও ইস্পোর্টস', innovation: 'সিস্টেম ও Web3', stars: 'তারা' },
    nb: { badge: 'UAVHENGIGE BRUKERVURDERINGER', notice: 'Din personlige rangering bruker dine faktiske 1–5-stjernevurderinger lagret i denne nettleseren.', filterLabel: 'Filtrer etter kategori:', fantasy: 'Fantasy, myter og spill', business: 'Forretning og merkevarer', creative: 'Kreativt og e-sport', innovation: 'Systemer og Web3', stars: 'stjerner' },
  };
  const topRatedLabels = topRatedUi[dataLang] || topRatedUi.en;

  const refreshSaved = () => {
    setSavedEntries(getSavedNames());
  };

  const handleQuickForge = (targetId?: GeneratorId) => {
    const id = targetId || quickGenId;
    setQuickGenerating(true);
    setTimeout(async () => {
      try {
        const { generateNames } = await import('../services/generatorEngine');
        const currentSettings = getAppSettings();
        const res = generateNames({
          generator: id,
          quantity: 3,
          keyword: quickKeyword,
          genLanguage: resolveGenerationLanguage(currentSettings.defaultGenLanguage || 'auto', currentSettings.language),
          interfaceLanguage: currentSettings.language,
        });
        setQuickResults(res);
      } finally {
        setQuickGenerating(false);
      }
    }, 80);
  };

  useEffect(() => {
    refreshSaved();
    const unsubStorage = subscribeToStorage(refreshSaved);
    const unsubSettings = subscribeToSettings((s) => setSettings(s));
    return () => {
      unsubStorage();
      unsubSettings();
    };
  }, []);

  useEffect(() => {
    handleQuickForge();
  }, [settings.language, settings.defaultGenLanguage]);

  const searchedGenerators = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const q = normalizeSearchText(searchQuery);
    return ALL_GENERATORS_LIST.filter(
      (gen) =>
        normalizeSearchText(getLocalizedGeneratorTitle(gen.id, settings.language, gen.title)).includes(q) ||
        normalizeSearchText(gen.title).includes(q) ||
        normalizeSearchText(getLocalizedGeneratorShortTitle(gen.id, settings.language, gen.shortTitle)).includes(q) ||
        normalizeSearchText(gen.shortTitle).includes(q) ||
        normalizeSearchText(getLocalizedGeneratorDescription(gen, settings.language)).includes(q) ||
        normalizeSearchText(gen.description).includes(q) ||
        normalizeSearchText(gen.badge).includes(q)
    );
  }, [searchQuery, settings.language]);

  const familyGenerators = useMemo(() => {
    if (selectedFamily === 'all') return [];
    return ALL_GENERATORS_LIST.filter((generator) => generator.category === selectedFamily);
  }, [selectedFamily]);

  const featuredGenerators = useMemo(() => {
    const featuredIds: GeneratorId[] = [
      'brand',
      'baby_name',
      'gaming',
      'startup',
      'fantasy',
      'anime',
      'domain',
      'videogame',
    ];
    return featuredIds
      .map((id) => ALL_GENERATORS_LIST.find((generator) => generator.id === id))
      .filter((generator): generator is (typeof ALL_GENERATORS_LIST)[number] => Boolean(generator));
  }, []);

  const [ratedCategoryFilter, setRatedCategoryFilter] = useState<string>('all');

  const topRatedItems = useMemo(() => {
    const rated = savedEntries.filter((e) => {
      const hasRating = typeof e.rating === 'number' && e.rating > 0;
      if (!hasRating) return false;
      if (ratedCategoryFilter === 'all') return true;
      const meta = GENERATORS_METADATA[e.generator as GeneratorId];
      return meta && meta.category === ratedCategoryFilter;
    });

    rated.sort((a, b) => {
      const diff = (b.rating || 0) - (a.rating || 0);
      if (diff !== 0) return diff;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });

    return rated.slice(0, 12);
  }, [savedEntries, ratedCategoryFilter]);

  const handleCopy = async (text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedName(text);
      setTimeout(() => setCopiedName(null), 1400);
    }
  };

  useEffect(() => {
    const section = faqSectionRef.current;
    if (!section) return;
    if (!('IntersectionObserver' in window)) {
      setFaqNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setFaqNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '800px 0px' }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!faqNearViewport) return;
    let cancelled = false;
    import('../i18n/localizedFaq').then(({ getLocalizedFaq }) => {
      if (!cancelled) setLocalizedFaq(getLocalizedFaq(settings.language));
    });
    return () => {
      cancelled = true;
    };
  }, [faqNearViewport, settings.language]);

  const filteredFaq = useMemo(() => {
    if (faqCategory === 'all') return localizedFaq;
    return localizedFaq.filter((item) => item.category === faqCategory);
  }, [faqCategory, localizedFaq]);

  const quickForgeUniverses: { id: GeneratorId; label: string }[] = [
    { id: 'brand', label: quickCopy.categories[0] },
    { id: 'fantasy', label: quickCopy.categories[1] },
    { id: 'startup', label: quickCopy.categories[2] },
    { id: 'dragon', label: quickCopy.categories[3] },
    { id: 'baby_name', label: quickCopy.categories[4] },
    { id: 'gamertag', label: quickCopy.categories[5] },
    { id: 'restaurant', label: quickCopy.categories[6] },
    { id: 'ai_bot', label: quickCopy.categories[7] },
  ];

  const activeQuickGenerator = GENERATORS_METADATA[quickGenId];
  const activeQuickGeneratorTitle = activeQuickGenerator
    ? getLocalizedGeneratorShortTitle(quickGenId, settings.language, activeQuickGenerator.shortTitle)
    : '';

  const heroSpecimens: {
    name: string;
    ipa: string;
    generatorId: GeneratorId;
    familyKey: 'fantasy' | 'business' | 'creative' | 'innovation';
    accentVar: string;
  }[] = [
    { name: 'Aurelion', ipa: '/ɔːˈrɛl.i.ən/', generatorId: 'fantasy', familyKey: 'fantasy', accentVar: 'var(--nf-fam-fantasy)' },
    { name: 'Vektoris', ipa: '/vɛkˈtɔːr.ɪs/', generatorId: 'brand', familyKey: 'business', accentVar: 'var(--nf-fam-business)' },
    { name: 'Kurohane', ipa: '/kɯ.ɾo.ha.ne/', generatorId: 'anime', familyKey: 'creative', accentVar: 'var(--nf-fam-creative)' },
    { name: 'Nyxara-9', ipa: '/nɪkˈsɑːr.ə/', generatorId: 'scifi', familyKey: 'innovation', accentVar: 'var(--nf-fam-innovation)' },
  ];

  const advantageItems = [
    { num: '01', icon: Zap, title: t.advantages.adv1Title, desc: t.advantages.adv1Desc },
    { num: '02', icon: Layers, title: t.advantages.adv2Title.replace(/\b134\b/g, catalogCountLabel), desc: t.advantages.adv2Desc },
    { num: '03', icon: Shield, title: t.advantages.adv3Title, desc: t.advantages.adv3Desc },
    { num: '04', icon: Lock, title: t.advantages.adv4Title, desc: t.advantages.adv4Desc },
  ];

  const familyAccentVar: Record<string, string> = {
    fantasy: 'var(--nf-fam-fantasy)',
    business: 'var(--nf-fam-business)',
    creative: 'var(--nf-fam-creative)',
    innovation: 'var(--nf-fam-innovation)',
  };

  return (
    <div dir={getTextDirection(settings.language)} lang={settings.language} className="nf-page nf-page-layout nf-home pb-20">
      {/* 1. Asymmetrical Editorial Split Hero */}
      <section className="nf-home-hero nf-container pt-8 sm:pt-12 pb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Column: Editorial Masthead & Clear Action Hierarchy */}
          <div className="lg:col-span-7 space-y-6">
            <h1 className="nf-animated-heading nf-hero-heading text-4xl sm:text-5xl lg:text-[3.85rem] font-extrabold tracking-tight leading-[1.06] text-[var(--nf-ink)]">
              {t.hero.titleA} <span className="italic font-semibold text-[var(--nf-accent-ink)]">{t.hero.titleB}</span>
            </h1>

            <p className="text-base sm:text-lg text-[var(--nf-muted)] max-w-2xl leading-relaxed">
              {t.hero.subtitle}
            </p>

            {/* Primary, Secondary & Ghost Action Hierarchy */}
            <div className="nf-home-hero-actions flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('categories')}
                className="nf-btn-primary nf-home-action nf-home-action--primary w-full sm:w-auto px-6 py-3.5 text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{t.hero.exploreBtn.replace(/\b134\b/g, catalogCountLabel)}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>

              <button
                type="button"
                onClick={() => {
                  void pickRandomCatalogCategory().then((picked) => {
                    onNavigate('generator-detail', picked.linkedGeneratorId || picked.id);
                  });
                }}
                className="nf-btn-secondary nf-home-action nf-home-action--secondary w-full sm:w-auto px-5 py-3.5 text-sm flex items-center justify-center gap-2 cursor-pointer"
                title={quickCopy.randomTitle || shellLabels.randomGeneratorTitle.replace('{count}', catalogCountLabel)}
              >
                <Dices className="w-4 h-4 text-[var(--nf-accent-ink)]" aria-hidden="true" />
                <span>{(quickCopy.random || shellLabels.surpriseMe).replace(/^\s*🎲\s*/, '')}</span>
              </button>

              <button
                type="button"
                data-testid="home-collections-button"
                onClick={() => onNavigate('my-names')}
                className="nf-home-action nf-home-action--tertiary w-full sm:w-auto px-5 py-3.5 text-sm font-semibold border border-[#1f1a17] dark:border-[#f0e8da] bg-[var(--nf-surface)] text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] rounded-[var(--nf-radius-control)] transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <Bookmark className="w-4 h-4" aria-hidden="true" />
                <span>{t.hero.myNamesBtn}</span>
              </button>
            </div>
          </div>

          {/* Right Column: Roaster's Specimen Ledger */}
          <aside className="lg:col-span-5">
            <div className="nf-menu-frame overflow-hidden">
              <div className="relative h-44 sm:h-52 overflow-hidden border-b border-[var(--nf-border)]">
                <picture className="block w-full h-full">
                  <source
                    type="image/avif"
                    srcSet={`${atelierLib480Avif} 480w, ${atelierLib768Avif} 768w, ${atelierLib1100Avif} 1100w`}
                    sizes={HERO_IMAGE_SIZES}
                  />
                  <source
                    type="image/webp"
                    srcSet={`${atelierLib480Webp} 480w, ${atelierLib768Webp} 768w, ${atelierLib1100Webp} 1100w`}
                    sizes={HERO_IMAGE_SIZES}
                  />
                  <img
                    src={atelierLib768Jpg}
                    srcSet={`${atelierLib480Jpg} 480w, ${atelierLib768Jpg} 768w, ${atelierLib1100Jpg} 1100w`}
                    sizes={HERO_IMAGE_SIZES}
                    width={1100}
                    height={614}
                    alt=""
                    aria-hidden="true"
                    loading="eager"
                    decoding="async"
                    {...({ fetchpriority: 'high' } as React.ImgHTMLAttributes<HTMLImageElement>)}
                    className="w-full h-full object-cover object-center"
                  />
                </picture>
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#1e1916]/82 via-[#1e1916]/25 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute inset-x-0 bottom-0 px-5 py-3.5 flex items-end justify-end gap-2 text-[#f5f0e6]">
                  <span className="font-mono text-[11px] text-[#ebe3d5] tabular-nums">
                    {catalogCountLabel} {t.nav.generators.toLowerCase()}
                  </span>
                </div>
              </div>

              <div className="divide-y divide-[var(--nf-border)] p-1.5">
                {heroSpecimens.map((spec, idx) => {
                  const meta = GENERATORS_METADATA[spec.generatorId];
                  const genTitle = meta
                    ? getLocalizedGeneratorShortTitle(spec.generatorId, settings.language, meta.shortTitle)
                    : spec.generatorId;
                  const famName = familyLabels[spec.familyKey] || spec.familyKey;
                  return (
                    <button
                      key={spec.name}
                      type="button"
                      onClick={() => onNavigate('generator-detail', spec.generatorId)}
                      className="w-full px-3.5 py-3 text-start flex items-center justify-between gap-3 hover:bg-[var(--nf-surface-muted)] rounded-[var(--nf-radius-control)] transition group cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="min-w-0">
                          <div className="flex items-baseline gap-2.5 flex-wrap">
                            <span
                              className="text-lg sm:text-xl font-bold tracking-tight text-[var(--nf-ink)] group-hover:text-[var(--nf-accent-ink)] transition"
                              style={{ fontFamily: 'var(--nf-font-display)' }}
                            >
                              {spec.name}
                            </span>
                            <span className="font-mono text-[11px] text-[var(--nf-subtle)] nf-bidi-ltr">
                              {spec.ipa}
                            </span>
                          </div>
                          <div className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--nf-muted)]">
                            <span className="font-mono text-[11px] text-[var(--nf-accent-ink)] tabular-nums">
                              0{idx + 1}
                            </span>
                            <span aria-hidden="true" className="text-[var(--nf-subtle)]">·</span>
                            <span className="truncate font-medium">{genTitle}</span>
                            <span aria-hidden="true" className="text-[var(--nf-subtle)]">·</span>
                            <span className="truncate text-[var(--nf-subtle)]">{famName}</span>
                          </div>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-[var(--nf-subtle)] group-hover:text-[var(--nf-ink)] shrink-0 rtl:rotate-180 transition" />
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {/* 2. Express Quick Forge Workbench */}
      <section className="nf-container">
        <div className="nf-surface rounded-[var(--nf-radius-card)] overflow-hidden border-[var(--nf-border-strong)]">
          <div className="nf-band-espresso px-5 sm:px-8 py-5 border-b border-[#b89352]/35 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h2 className="nf-animated-heading text-xl sm:text-2xl font-bold tracking-tight text-[#f5f0e6]">
                {quickCopy.title}
              </h2>
              <p className="nf-muted-on-espresso text-xs sm:text-sm mt-1">
                {quickCopy.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleQuickForge()}
              disabled={quickGenerating}
              className="py-2.5 px-5 text-xs font-bold rounded-[var(--nf-radius-control)] bg-[#c8a668] hover:bg-[#d6b67a] text-[#1a1512] border border-[#c8a668] transition flex items-center gap-2 cursor-pointer disabled:opacity-60 shrink-0"
            >
              {quickGenerating && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>{quickCopy.regenerate}</span>
            </button>
          </div>

          <div className="p-5 sm:p-8 space-y-5">
            <div className="flex items-center gap-1.5 flex-wrap">
              {quickForgeUniverses.map((chip) => {
                const isSelected = quickGenId === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      setQuickGenId(chip.id);
                      handleQuickForge(chip.id);
                    }}
                    className={`py-1.5 px-3 rounded-[var(--nf-radius-control)] text-xs font-semibold transition cursor-pointer border ${
                      isSelected
                        ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                        : 'bg-[var(--nf-surface-muted)] text-[var(--nf-ink)] border-[var(--nf-border)] hover:border-[var(--nf-border-strong)]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                aria-label={quickSearchLabels.keywordPlaceholder}
                placeholder={quickSearchLabels.keywordPlaceholder}
                value={quickKeyword}
                onChange={(e) => setQuickKeyword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleQuickForge();
                }}
                className="nf-input min-w-0 flex-1 px-3.5 sm:px-4 text-xs sm:text-sm font-medium"
              />
              <button
                type="button"
                onClick={() => handleQuickForge()}
                className="nf-btn-secondary shrink-0 px-4 sm:px-5 text-xs font-semibold cursor-pointer"
              >
                {quickSearchLabels.apply}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {quickResults.map((item) => (
                <NameCard
                  key={item.name}
                  item={item}
                  generationLanguage={settings.defaultGenLanguage}
                  onDataChange={refreshSaved}
                />
              ))}
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--nf-muted)] border-t border-[var(--nf-border)]">
              <span>{quickSearchLabels.advancedHint}</span>
              <button
                type="button"
                onClick={() => onNavigate('generator-detail', quickGenId)}
                className="text-[var(--nf-accent-ink)] hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <span>
                  {quickSearchLabels.openGenerator} — {activeQuickGeneratorTitle}
                </span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Platform Capabilities — Editorial Numbered Ledger (Unboxed) */}
      <section className="nf-container py-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end mb-8">
          <div className="lg:col-span-7">
            <h2 className="nf-animated-heading text-2xl sm:text-4xl font-bold tracking-tight">
              {t.advantages.title}
            </h2>
          </div>
          <p className="lg:col-span-5 text-sm text-[var(--nf-muted)] leading-relaxed">
            {t.advantages.subtitle}
          </p>
        </div>

        <div className="nf-benefits-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-6 border-y border-[var(--nf-border-strong)] py-8">
          {advantageItems.map((adv) => {
            const IconComp = adv.icon;
            return (
              <div key={adv.num} className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--nf-border)]">
                  <span className="nf-stamp-kicker text-xs text-[var(--nf-accent-ink)] tabular-nums">
                    {adv.num}
                  </span>
                  <IconComp className="w-4 h-4 text-[var(--nf-secondary-ink)]" aria-hidden="true" />
                </div>
                <h3 className="text-base font-bold text-[var(--nf-ink)] leading-snug">
                  {adv.title}
                </h3>
                <p className="text-xs sm:text-sm text-[var(--nf-muted)] leading-relaxed">
                  {adv.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Interactive Generator Finder Band (Coffee Cream Surface) */}
      <section className="nf-band-cream py-10 sm:py-12">
        <div className="nf-reading-container space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="nf-animated-heading text-xl sm:text-3xl font-bold tracking-tight">
                {homeSearchLabels.title}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--nf-muted)] mt-1">
                {t.categories.subtitle}
              </p>
            </div>
            <span className="nf-stamp-kicker text-[11px] text-[var(--nf-subtle)] shrink-0 tabular-nums">
              {catalogCountLabel} {t.nav.generators}
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[var(--nf-subtle)] absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              aria-label={t.nav.searchPlaceholder}
              placeholder={t.nav.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`nf-input w-full h-12 ps-11 ${searchQuery ? 'pe-10' : 'pe-4'} text-sm font-medium`}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={getStudioLabel(settings.language, 'clearInput')}
                className="absolute end-3 top-1/2 -translate-y-1/2 p-1 rounded-[var(--nf-radius-control)] text-[var(--nf-subtle)] hover:text-[var(--nf-ink)] hover:bg-[var(--nf-surface-muted)] transition cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {searchQuery.trim() && (
            <div className="pt-1 animate-fade-in space-y-2.5">
              <div className="text-xs font-semibold text-[var(--nf-muted)] flex items-center justify-between gap-2">
                <span>{searchFeedback.found(searchedGenerators.length)}</span>
                {searchedGenerators.length === 0 && (
                  <span className="text-[var(--nf-danger)]">{searchFeedback.noResults}</span>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto">
                {searchedGenerators.map((gen) => (
                  <button
                    key={gen.id}
                    type="button"
                    onClick={() => onNavigate('generator-detail', gen.id)}
                    className="nf-surface p-3 rounded-[var(--nf-radius-control)] hover:border-[var(--nf-primary)] transition text-start flex items-center justify-between group cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-[var(--nf-ink)] text-xs group-hover:text-[var(--nf-accent-ink)] transition truncate">
                          {getLocalizedGeneratorTitle(gen.id, settings.language, gen.title)}
                        </div>
                        <div className="text-[11px] text-[var(--nf-muted)] truncate">
                          {familyLabels[gen.category as keyof typeof familyLabels] || familyLabels.all}
                        </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[var(--nf-subtle)] group-hover:text-[var(--nf-ink)] transition shrink-0 rtl:rotate-180" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. Popular / Featured Generators — Signature Espresso + Heritage Frame Spotlights + 6 Index Grid */}
      <section className="nf-container">
        <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 pb-5 mb-6 border-b border-[var(--nf-border-strong)]">
          <div>
            <h2 className="nf-animated-heading text-2xl sm:text-4xl font-bold tracking-tight">
              {homeSearchLabels.featuredTitle}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('categories')}
            className="text-xs font-semibold text-[var(--nf-accent-ink)] hover:underline transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>{homeSearchLabels.catalog}</span>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          </button>
        </div>

        {/* Lead 2 Asymmetric Spotlight Generators */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
          {featuredGenerators.slice(0, 2).map((gen, idx) => {
            const familyLabel = familyLabels[gen.category as keyof typeof familyLabels] || familyLabels.all;
            const isEspresso = idx === 0;
            return (
              <div
                key={gen.id}
                className={`nf-featured-card p-6 sm:p-7 rounded-[var(--nf-radius-card)] flex flex-col justify-between gap-5 transition ${
                  isEspresso
                    ? 'nf-band-espresso border border-[#b89352]/40'
                    : 'nf-menu-frame hover:border-[var(--nf-primary)]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span
                      className={`nf-stamp-kicker inline-flex items-center gap-2 text-[11px] ${
                        isEspresso ? 'nf-accent-on-espresso' : 'text-[var(--nf-accent-ink)]'
                      }`}
                    >
                      <span
                        className="inline-block w-2 h-2 rounded-full"
                        style={{ backgroundColor: isEspresso ? '#c8a668' : (familyAccentVar[gen.category] || 'var(--nf-accent)') }}
                        aria-hidden="true"
                      />
                      <span>{familyLabel}</span>
                    </span>
                  </div>

                  <h3
                    dir="auto"
                    className={`nf-featured-card-title text-2xl sm:text-[1.7rem] font-bold mb-2 ${
                      isEspresso ? '!text-[#f5f0e6]' : 'text-[var(--nf-ink)]'
                    }`}
                    style={{ fontFamily: 'var(--nf-font-display)' }}
                  >
                    {getLocalizedGeneratorShortTitle(gen.id, settings.language, gen.shortTitle)}
                  </h3>

                  <p
                    dir="auto"
                    className={`nf-featured-card-description text-sm leading-relaxed ${
                      isEspresso ? 'nf-muted-on-espresso' : 'text-[var(--nf-muted)]'
                    }`}
                  >
                    {getLocalizedGeneratorDescription(gen, settings.language)}
                  </p>
                </div>

                <div
                  className={`pt-4 border-t flex items-center justify-between gap-3 ${
                    isEspresso ? 'border-[#ebe3d5]/15' : 'border-[var(--nf-border)]'
                  }`}
                >
                  <span
                    className={`font-mono text-[11px] truncate ${
                      isEspresso ? 'nf-subtle-on-espresso' : 'text-[var(--nf-subtle)]'
                    }`}
                  >
                    /{gen.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('generator-detail', gen.id)}
                    className={`py-2 px-4 text-xs font-bold rounded-[var(--nf-radius-control)] flex items-center gap-1.5 cursor-pointer shrink-0 transition ${
                      isEspresso
                        ? 'bg-[#c8a668] hover:bg-[#d6b67a] text-[#1a1512] border border-[#c8a668]'
                        : 'nf-btn-primary'
                    }`}
                  >
                    <span>{t.categories.openGenerator}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Supporting 6 Curated Entries */}
        <div className="nf-featured-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredGenerators.slice(2).map((gen) => {
            const familyLabel = familyLabels[gen.category as keyof typeof familyLabels] || familyLabels.all;
            return (
              <div
                key={gen.id}
                className="nf-featured-card nf-surface p-5 rounded-[var(--nf-radius-card)] hover:border-[var(--nf-border-strong)] transition flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="mb-2.5 min-w-0">
                    <h3 dir="auto" className="nf-featured-card-title text-base font-bold text-[var(--nf-ink)] truncate">
                      {getLocalizedGeneratorShortTitle(gen.id, settings.language, gen.shortTitle)}
                    </h3>
                  </div>
                  <p dir="auto" className="nf-featured-card-description text-xs text-[var(--nf-muted)] leading-relaxed line-clamp-2">
                    {getLocalizedGeneratorDescription(gen, settings.language)}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--nf-border)] flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--nf-muted)] truncate">
                    <span
                      className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: familyAccentVar[gen.category] || 'var(--nf-accent)' }}
                      aria-hidden="true"
                    />
                    <span className="truncate">{familyLabel}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate('generator-detail', gen.id)}
                    className="text-xs font-semibold text-[var(--nf-accent-ink)] hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <span>{t.categories.openGenerator}</span>
                    <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. Explore Generator Families — Unboxed Editorial Directory */}
      <section className="nf-container py-2">
        <div className="border-t border-[var(--nf-border-strong)] pt-10 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <h2 className="nf-animated-heading text-2xl sm:text-4xl font-bold tracking-tight">
                {selectedFamily === 'all'
                  ? t.categories.title
                  : familyLabels[selectedFamily as keyof typeof familyLabels]}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('categories')}
              className="nf-btn-secondary inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs cursor-pointer shrink-0 self-start lg:self-auto"
            >
              <span>{homeCta.browse}</span>
              <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" />
            </button>
          </div>

          <div className="nf-family-filter flex flex-wrap items-center gap-2">
            {GENERATOR_FAMILIES_CONFIG.map((fam) => {
              const active = selectedFamily === fam.id;
              return (
                <button
                  key={fam.id}
                  type="button"
                  onClick={() => setSelectedFamily(fam.id)}
                  aria-pressed={active}
                  className={`py-2 px-3.5 rounded-[var(--nf-radius-control)] text-xs sm:text-sm font-semibold transition flex items-center gap-2 cursor-pointer border ${
                    active
                      ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                      : 'bg-[var(--nf-surface)] text-[var(--nf-ink)] border-[var(--nf-border)] hover:border-[var(--nf-border-strong)]'
                  }`}
                >
                  {fam.id !== 'all' && (
                    <span
                      className="inline-block w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: active ? 'var(--nf-primary-ink)' : (familyAccentVar[fam.id] || 'var(--nf-accent)') }}
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    {familyLabels[fam.id as keyof typeof familyLabels]}
                  </span>
                  {fam.id !== 'all' && (
                    <span className={`font-mono text-[11px] tabular-nums ${active ? 'opacity-85' : 'text-[var(--nf-subtle)]'}`}>
                      {fam.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {familyGenerators.length > 0 && (
            <div className="nf-family-results grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-start pt-2">
              {familyGenerators.slice(0, 8).map((gen) => (
                <button
                  key={gen.id}
                  type="button"
                  onClick={() => onNavigate('generator-detail', gen.id)}
                  className="nf-surface nf-family-result flex min-w-0 items-center gap-3 rounded-[var(--nf-radius-card)] p-4 text-start transition hover:border-[var(--nf-primary)] cursor-pointer group"
                >
                  <span className="min-w-0 flex-1">
                    <span dir="auto" className="block truncate text-sm font-bold text-[var(--nf-ink)] group-hover:text-[var(--nf-accent-ink)] transition">
                      {getLocalizedGeneratorShortTitle(gen.id, settings.language, gen.shortTitle)}
                    </span>
                    <span dir="auto" className="mt-0.5 block text-xs text-[var(--nf-muted)] line-clamp-2">
                      {getLocalizedGeneratorDescription(gen, settings.language)}
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[var(--nf-subtle)] group-hover:text-[var(--nf-ink)] rtl:rotate-180" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. Top Rated Names — Framed Coffeehouse Tasting Ledger */}
      <section className="nf-container">
        <div className="nf-menu-frame p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 border-b border-[var(--nf-border)] pb-5">
            <div>
              <h2 className="nf-animated-heading text-2xl sm:text-3xl font-bold tracking-tight">
                {t.topRated.title}
              </h2>
              <p className="text-xs sm:text-sm text-[var(--nf-muted)] mt-1">
                {t.topRated.subtitle}
              </p>
            </div>

            <p className="text-xs text-[var(--nf-muted)] max-w-sm leading-relaxed">
              {topRatedLabels.notice}
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs text-[var(--nf-muted)] font-semibold me-1">
              {topRatedLabels.filterLabel}
            </span>
            {(
              [
                ['all', t.topRated.filterAll],
                ['fantasy', topRatedLabels.fantasy],
                ['business', topRatedLabels.business],
                ['creative', topRatedLabels.creative],
                ['innovation', topRatedLabels.innovation],
              ] as const
            ).map(([catKey, label]) => {
              const active = ratedCategoryFilter === catKey;
              return (
                <button
                  key={catKey}
                  type="button"
                  onClick={() => setRatedCategoryFilter(catKey)}
                  aria-pressed={active}
                  className={`py-1.5 px-3 rounded-[var(--nf-radius-control)] text-xs font-semibold transition cursor-pointer border ${
                    active
                      ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                      : 'bg-[var(--nf-surface-muted)] text-[var(--nf-ink)] border-[var(--nf-border)] hover:border-[var(--nf-border-strong)]'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {topRatedItems.length > 0 ? (
            <div className="nf-top-rated-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {topRatedItems.map((entry) => {
                const localizedGenTitle = getLocalizedGeneratorShortTitle(
                  entry.generator as GeneratorId,
                  settings.language,
                  GENERATORS_METADATA[entry.generator as GeneratorId]?.shortTitle || entry.generator
                );
                const localizedStyle = getLocalizedStyleLabel(
                  entry.style || '',
                  settings.language,
                  entry.generator
                );
                return (
                  <div
                    key={entry.id}
                    className="nf-top-rated-card nf-panel p-4 rounded-[var(--nf-radius-control)] hover:border-[var(--nf-primary)] transition flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2 text-[11px] font-semibold">
                        <span className="text-[var(--nf-warning)] flex items-center gap-1 font-mono">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>
                            {entry.rating || 5}/5 {topRatedLabels.stars}
                          </span>
                        </span>
                        <span className="uppercase tracking-wider text-[var(--nf-muted)] truncate">
                          {localizedGenTitle}
                        </span>
                      </div>

                      <h3
                        dir="auto"
                        className="text-xl font-bold text-[var(--nf-ink)] tracking-tight break-words nf-bidi-isolate"
                        style={{ fontFamily: 'var(--nf-font-display)' }}
                      >
                        {entry.name}
                      </h3>

                      <p className="text-xs text-[var(--nf-muted)] mt-1 line-clamp-2">
                        {entry.note || `${localizedStyle} · ${localizedGenTitle}`}
                      </p>
                    </div>

                    <div className="pt-3 mt-3 border-t border-[var(--nf-border)] flex items-center justify-between gap-2">
                      <span className="text-[11px] text-[var(--nf-accent-ink)] font-semibold truncate">
                        {localizedStyle}
                      </span>
                      <button
                        type="button"
                        onClick={() => void handleCopy(entry.name)}
                        className="nf-btn-secondary py-1 px-2.5 text-xs flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        {copiedName === entry.name ? (
                          <>
                            <Check className="w-3 h-3 text-[var(--nf-success)]" />
                            <span>{t.nameCard.copied.replace(/^✓\s*/, '')}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>{t.nameCard.copy}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="py-8 px-4 border-t border-[var(--nf-border)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3 max-w-lg">
                <Star className="w-5 h-5 text-[var(--nf-warning)] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-sm font-bold text-[var(--nf-ink)]">{t.topRated.emptyText}</h3>
                  <p className="text-xs text-[var(--nf-muted)] mt-0.5 leading-relaxed">
                    {t.topRated.emptySubtext}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('categories')}
                className="nf-btn-secondary py-2 px-4 text-xs cursor-pointer shrink-0"
              >
                {t.topRated.discoverBtn}
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 8. How It Works — Heritage 3-Column Menu Timeline */}
      <section className="nf-container py-4">
        <div className="max-w-2xl mb-8">
          <h2 className="nf-animated-heading text-2xl sm:text-4xl font-bold tracking-tight mb-2">
            {t.howItWorks.title}
          </h2>
          <p className="text-sm text-[var(--nf-muted)]">{t.howItWorks.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[var(--nf-border-strong)] pt-8">
          <div className="space-y-2.5">
            <div className="text-4xl font-bold text-[var(--nf-accent-ink)] tabular-nums" style={{ fontFamily: 'var(--nf-font-slab)' }}>
              01
            </div>
            <h3 className="text-lg font-bold text-[var(--nf-ink)]">{t.howItWorks.step1Title}</h3>
            <p className="text-xs sm:text-sm text-[var(--nf-muted)] leading-relaxed">
              {t.howItWorks.step1Desc.replace(/\b134\b/g, catalogCountLabel)}
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="text-4xl font-bold text-[var(--nf-accent-ink)] tabular-nums" style={{ fontFamily: 'var(--nf-font-slab)' }}>
              02
            </div>
            <h3 className="text-lg font-bold text-[var(--nf-ink)]">{t.howItWorks.step2Title}</h3>
            <p className="text-xs sm:text-sm text-[var(--nf-muted)] leading-relaxed">{t.howItWorks.step2Desc}</p>
          </div>

          <div className="space-y-2.5">
            <div className="text-4xl font-bold text-[var(--nf-accent-ink)] tabular-nums" style={{ fontFamily: 'var(--nf-font-slab)' }}>
              03
            </div>
            <h3 className="text-lg font-bold text-[var(--nf-ink)]">{t.howItWorks.step3Title}</h3>
            <p className="text-xs sm:text-sm text-[var(--nf-muted)] leading-relaxed">{t.howItWorks.step3Desc}</p>
          </div>
        </div>
      </section>

      {/* 9. Frequently Asked Questions — 2-Column Editorial Accordion */}
      <section ref={faqSectionRef} data-testid="home-faq-section" className="nf-container nf-faq-section py-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start border-t border-[var(--nf-border-strong)] pt-10">
          <div className="lg:col-span-4 space-y-4">
            <h2 className="nf-animated-heading text-2xl sm:text-3xl font-bold tracking-tight">
              {faqLabels.title}
            </h2>
            <p className="text-sm text-[var(--nf-muted)] leading-relaxed">
              {faqLabels.description}
            </p>

            <div className="nf-faq-filters flex flex-wrap items-center gap-2 pt-2">
              {[
                { id: 'all', label: faqLabels.all },
                { id: 'general', label: faqLabels.general },
                { id: 'features', label: faqLabels.features },
                { id: 'technical', label: faqLabels.technical },
                { id: 'legal', label: faqLabels.legal },
              ].map((cat) => {
                const active = faqCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setFaqCategory(cat.id)}
                    aria-pressed={active}
                    className={`py-1.5 px-3 rounded-[var(--nf-radius-control)] text-xs font-semibold transition cursor-pointer border ${
                      active
                        ? 'bg-[var(--nf-primary)] text-[var(--nf-primary-ink)] border-[var(--nf-primary)]'
                        : 'bg-[var(--nf-surface)] text-[var(--nf-ink)] border-[var(--nf-border)] hover:border-[var(--nf-border-strong)]'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="nf-faq-list divide-y divide-[var(--nf-border)] border-y border-[var(--nf-border-strong)]">
              {filteredFaq.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={idx} className="nf-faq-item">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                      className="nf-faq-question w-full py-4 sm:py-5 px-2 text-start flex items-center justify-between gap-4 cursor-pointer hover:bg-[var(--nf-surface-muted)]/60 transition"
                    >
                      <span className="font-bold text-[var(--nf-ink)] text-sm sm:text-base leading-snug">
                        {item.q}
                      </span>
                      <ChevronDown
                        className={`w-5 h-5 text-[var(--nf-accent-ink)] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="nf-faq-answer px-2 pb-5 pt-1 text-xs sm:text-sm text-[var(--nf-muted)] leading-relaxed animate-fade-in">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 10. Signature Deep Espresso Closing Atelier Band */}
      <section className="nf-container">
        <div className="nf-band-espresso rounded-[var(--nf-radius-card)] border border-[#b89352]/40 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-7 p-7 sm:p-10 flex flex-col justify-center space-y-5">
            <div className="space-y-2.5 max-w-xl">
              <h2 className="nf-animated-heading text-2xl sm:text-3xl font-bold tracking-tight text-[#f5f0e6]">
                {homeCta.title}
              </h2>
              <p className="nf-muted-on-espresso text-sm leading-relaxed">
                {homeCta.description}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('categories')}
                className="py-3 px-6 text-sm font-bold rounded-[var(--nf-radius-control)] bg-[#c8a668] hover:bg-[#d6b67a] text-[#1a1512] border border-[#c8a668] transition inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{homeCta.browse}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('my-names')}
                className="py-3 px-5 text-sm font-semibold rounded-[var(--nf-radius-control)] border border-[#ebe3d5]/35 text-[#f5f0e6] hover:bg-[#2b241f] transition inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Bookmark className="w-4 h-4 text-[#dec087]" aria-hidden="true" />
                <span>{homeCta.favorites}</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 relative min-h-[220px] lg:min-h-0 border-t lg:border-t-0 lg:border-s border-[#b89352]/30">
            <picture className="block w-full h-full">
              <source
                type="image/avif"
                srcSet={`${coffeeDesk480Avif} 480w, ${coffeeDesk768Avif} 768w, ${coffeeDesk1100Avif} 1100w`}
                sizes={CTA_IMAGE_SIZES}
              />
              <source
                type="image/webp"
                srcSet={`${coffeeDesk480Webp} 480w, ${coffeeDesk768Webp} 768w, ${coffeeDesk1100Webp} 1100w`}
                sizes={CTA_IMAGE_SIZES}
              />
              <img
                src={coffeeDesk768Jpg}
                srcSet={`${coffeeDesk480Jpg} 480w, ${coffeeDesk768Jpg} 768w, ${coffeeDesk1100Jpg} 1100w`}
                sizes={CTA_IMAGE_SIZES}
                width={1100}
                height={821}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                {...({ fetchpriority: 'low' } as React.ImgHTMLAttributes<HTMLImageElement>)}
                className="w-full h-full object-cover object-center"
              />
            </picture>
            <div
              className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#1e1916]/55 via-transparent to-transparent"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>
    </div>
  );
};
