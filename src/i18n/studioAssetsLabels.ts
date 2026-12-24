import type { OfficialLocale16 } from '../engine/catalogEngine/types';

export interface StudioAssetsLabels {
  presets: Record<string, string>;
  palettes: Record<string, string>;
  emojiGroups: Record<string, string>;
}

const LABELS: Record<OfficialLocale16, StudioAssetsLabels> = {
  en: {
    presets: { minimal: 'Minimal', royal: 'Royal', editorial: 'Editorial', neon: 'Neon', gothic: 'Gothic', celestial: 'Celestial', tokyo: 'Tokyo', parisian: 'Parisian', emerald: 'Emerald', solar: 'Solar', ocean: 'Ocean', velvet: 'Sakura', imperial: 'Imperial', monogram: 'Monogram' },
    palettes: { espresso: 'Espresso', 'roast-gold': 'Roast Gold', burgundy: 'Burgundy', forest: 'Forest', midnight: 'Midnight', neon: 'Neon', rose: 'Velvet', ivory: 'Ivory', tokyo: 'Tokyo', santorini: 'Santorini', marrakech: 'Marrakech', emerald: 'Emerald', sakura: 'Sakura', amber: 'Amber', arctic: 'Arctic', amethyst: 'Amethyst' },
    emojiGroups: { luxury: 'Luxury', stars: 'Cosmos', nature: 'Café & Nature', hearts: 'Hearts', gaming: 'Gaming', energy: 'Fire & Energy', arrows: 'Arrows', symbols: 'Symbols' },
  },
  fr: {
    presets: { minimal: 'Minimal', royal: 'Royal', editorial: 'Éditorial', neon: 'Néon', gothic: 'Gothique', celestial: 'Céleste', tokyo: 'Tokyo', parisian: 'Parisien', emerald: 'Émeraude', solar: 'Solaire', ocean: 'Océan', velvet: 'Sakura', imperial: 'Impérial', monogram: 'Monogramme' },
    palettes: { espresso: 'Espresso', 'roast-gold': 'Or & Café', burgundy: 'Bordeaux', forest: 'Forêt', midnight: 'Minuit', neon: 'Néon', rose: 'Velours', ivory: 'Ivoire', tokyo: 'Tokyo', santorini: 'Santorini', marrakech: 'Marrakech', emerald: 'Émeraude', sakura: 'Sakura', amber: 'Ambre', arctic: 'Arctique', amethyst: 'Améthyste' },
    emojiGroups: { luxury: 'Luxe', stars: 'Cosmos', nature: 'Café & Nature', hearts: 'Cœurs', gaming: 'Gaming', energy: 'Feu & Énergie', arrows: 'Flèches', symbols: 'Symboles' },
  },
  es: {
    presets: { minimal: 'Minimal', royal: 'Real', editorial: 'Editorial', neon: 'Neón', gothic: 'Gótico', celestial: 'Celestial', tokyo: 'Tokio', parisian: 'Parisino', emerald: 'Esmeralda', solar: 'Solar', ocean: 'Océano', velvet: 'Sakura', imperial: 'Imperial', monogram: 'Monograma' },
    palettes: { espresso: 'Espresso', 'roast-gold': 'Oro y Café', burgundy: 'Burdeos', forest: 'Bosque', midnight: 'Medianoche', neon: 'Neón', rose: 'Terciopelo', ivory: 'Marfil', tokyo: 'Tokio', santorini: 'Santorini', marrakech: 'Marrakech', emerald: 'Esmeralda', sakura: 'Sakura', amber: 'Ámbar', arctic: 'Ártico', amethyst: 'Amatista' },
    emojiGroups: { luxury: 'Lujo', stars: 'Cosmos', nature: 'Café y Naturaleza', hearts: 'Corazones', gaming: 'Gaming', energy: 'Fuego y Energía', arrows: 'Flechas', symbols: 'Símbolos' },
  },
  de: {
    presets: { minimal: 'Minimal', royal: 'Königlich', editorial: 'Editorial', neon: 'Neon', gothic: 'Gotisch', celestial: 'Himmlisch', tokyo: 'Tokio', parisian: 'Pariser', emerald: 'Smaragd', solar: 'Solar', ocean: 'Ozean', velvet: 'Sakura', imperial: 'Imperial', monogram: 'Monogramm' },
    palettes: { espresso: 'Espresso', 'roast-gold': 'Röstgold', burgundy: 'Burgunder', forest: 'Wald', midnight: 'Mitternacht', neon: 'Neon', rose: 'Samt', ivory: 'Elfenbein', tokyo: 'Tokio', santorini: 'Santorini', marrakech: 'Marrakesch', emerald: 'Smaragd', sakura: 'Sakura', amber: 'Bernstein', arctic: 'Arktis', amethyst: 'Amethyst' },
    emojiGroups: { luxury: 'Luxus', stars: 'Kosmos', nature: 'Café & Natur', hearts: 'Herzen', gaming: 'Gaming', energy: 'Feuer & Energie', arrows: 'Pfeile', symbols: 'Symbole' },
  },
  pt: {
    presets: { minimal: 'Minimal', royal: 'Real', editorial: 'Editorial', neon: 'Neon', gothic: 'Gótico', celestial: 'Celestial', tokyo: 'Tóquio', parisian: 'Parisiense', emerald: 'Esmeralda', solar: 'Solar', ocean: 'Oceano', velvet: 'Sakura', imperial: 'Imperial', monogram: 'Monograma' },
    palettes: { espresso: 'Espresso', 'roast-gold': 'Ouro & Café', burgundy: 'Bordô', forest: 'Floresta', midnight: 'Meia-noite', neon: 'Neon', rose: 'Veludo', ivory: 'Marfim', tokyo: 'Tóquio', santorini: 'Santorini', marrakech: 'Marrakech', emerald: 'Esmeralda', sakura: 'Sakura', amber: 'Âmbar', arctic: 'Ártico', amethyst: 'Ametista' },
    emojiGroups: { luxury: 'Luxo', stars: 'Cosmos', nature: 'Café & Natureza', hearts: 'Corações', gaming: 'Gaming', energy: 'Fogo & Energia', arrows: 'Setas', symbols: 'Símbolos' },
  },
  ja: {
    presets: { minimal: 'ミニマル', royal: 'ロイヤル', editorial: 'エディトリアル', neon: 'ネオン', gothic: 'ゴシック', celestial: 'セレスティアル', tokyo: '東京', parisian: 'パリ', emerald: 'エメラルド', solar: 'ソーラー', ocean: 'オーシャン', velvet: 'サクラ', imperial: 'インペリアル', monogram: 'モノグラム' },
    palettes: { espresso: 'エスプレッソ', 'roast-gold': 'ローストゴールド', burgundy: 'バーガンディ', forest: 'フォレスト', midnight: 'ミッドナイト', neon: 'ネオン', rose: 'ベルベット', ivory: 'アイボリー', tokyo: '東京', santorini: 'サントリーニ', marrakech: 'マラケシュ', emerald: 'エメラルド', sakura: 'サクラ', amber: 'アンバー', arctic: 'アークティック', amethyst: 'アメジスト' },
    emojiGroups: { luxury: 'ラグジュアリー', stars: 'コスモス', nature: 'カフェ・自然', hearts: 'ハート', gaming: 'ゲーム', energy: '炎・エネルギー', arrows: '矢印', symbols: '記号' },
  },
  'zh-CN': {
    presets: { minimal: '极简', royal: '皇家', editorial: '编辑', neon: '霓虹', gothic: '哥特', celestial: '星辰', tokyo: '东京', parisian: '巴黎', emerald: '祖母绿', solar: '耀阳', ocean: '海洋', velvet: '樱花', imperial: '帝王', monogram: '字母徽章' },
    palettes: { espresso: '浓缩咖啡', 'roast-gold': '烘焙金', burgundy: '酒红', forest: '森林', midnight: '午夜', neon: '霓虹', rose: '丝绒', ivory: '象牙白', tokyo: '东京', santorini: '圣托里尼', marrakech: '马拉喀什', emerald: '祖母绿', sakura: '樱花', amber: '琥珀', arctic: '极地', amethyst: '紫水晶' },
    emojiGroups: { luxury: '奢华', stars: '星空', nature: '咖啡与自然', hearts: '爱心', gaming: '游戏', energy: '火焰与能量', arrows: '箭头', symbols: '符号' },
  },
  ko: {
    presets: { minimal: '미니멀', royal: '로열', editorial: '에디토리얼', neon: '네온', gothic: '고딕', celestial: '천체', tokyo: '도쿄', parisian: '파리지앵', emerald: '에메랄드', solar: '솔라', ocean: '오션', velvet: '사쿠라', imperial: '임페리얼', monogram: '모노그램' },
    palettes: { espresso: '에스프레소', 'roast-gold': '로스트 골드', burgundy: '버건디', forest: '포레스트', midnight: '미드나이트', neon: '네온', rose: '벨벳', ivory: '아이보리', tokyo: '도쿄', santorini: '산토리니', marrakech: '마라케시', emerald: '에메랄드', sakura: '사쿠라', amber: '앰버', arctic: '아크틱', amethyst: '자수정' },
    emojiGroups: { luxury: '럭셔리', stars: '코스모스', nature: '카페 & 자연', hearts: '하트', gaming: '게이밍', energy: '불꽃 & 에너지', arrows: '화살표', symbols: '기호' },
  },
  ar: {
    presets: { minimal: 'بسيط', royal: 'ملكي', editorial: 'تحريري', neon: 'نيون', gothic: 'قوطي', celestial: 'سماوي', tokyo: 'طوكيو', parisian: 'باريسي', emerald: 'زمردي', solar: 'شمسي', ocean: 'محيطي', velvet: 'ساكورا', imperial: 'إمبراطوري', monogram: 'مونوغرام' },
    palettes: { espresso: 'إسبريسو', 'roast-gold': 'ذهب القهوة', burgundy: 'خمري', forest: 'غابة', midnight: 'منتصف الليل', neon: 'نيون', rose: 'مخمل', ivory: 'عاجي', tokyo: 'طوكيو', santorini: 'سانتوريني', marrakech: 'مراكش', emerald: 'زمرد', sakura: 'ساكورا', amber: 'عنبر', arctic: 'قطبي', amethyst: 'جمشت' },
    emojiGroups: { luxury: 'فخامة', stars: 'كون', nature: 'قهوة وطبيعة', hearts: 'قلوب', gaming: 'ألعاب', energy: 'نار وطاقة', arrows: 'أسهم', symbols: 'رموز' },
  },
  ru: {
    presets: { minimal: 'Минимал', royal: 'Королевский', editorial: 'Редакционный', neon: 'Неон', gothic: 'Готика', celestial: 'Небесный', tokyo: 'Токио', parisian: 'Парижский', emerald: 'Изумруд', solar: 'Солнечный', ocean: 'Океан', velvet: 'Сакура', imperial: 'Имперский', monogram: 'Монограмма' },
    palettes: { espresso: 'Эспрессо', 'roast-gold': 'Золото обжарки', burgundy: 'Бордо', forest: 'Лес', midnight: 'Полночь', neon: 'Неон', rose: 'Бархат', ivory: 'Слоновая кость', tokyo: 'Токио', santorini: 'Санторини', marrakech: 'Марракеш', emerald: 'Изумруд', sakura: 'Сакура', amber: 'Янтарь', arctic: 'Арктика', amethyst: 'Аметист' },
    emojiGroups: { luxury: 'Роскошь', stars: 'Космос', nature: 'Кофе и природа', hearts: 'Сердца', gaming: 'Игры', energy: 'Огонь и энергия', arrows: 'Стрелки', symbols: 'Символы' },
  },
  it: {
    presets: { minimal: 'Minimal', royal: 'Reale', editorial: 'Editoriale', neon: 'Neon', gothic: 'Gotico', celestial: 'Celestiale', tokyo: 'Tokyo', parisian: 'Parigino', emerald: 'Smeraldo', solar: 'Solare', ocean: 'Oceano', velvet: 'Sakura', imperial: 'Imperiale', monogram: 'Monogramma' },
    palettes: { espresso: 'Espresso', 'roast-gold': 'Oro & Caffè', burgundy: 'Bordeaux', forest: 'Foresta', midnight: 'Mezzanotte', neon: 'Neon', rose: 'Velluto', ivory: 'Avorio', tokyo: 'Tokyo', santorini: 'Santorini', marrakech: 'Marrakech', emerald: 'Smeraldo', sakura: 'Sakura', amber: 'Ambra', arctic: 'Artico', amethyst: 'Ametista' },
    emojiGroups: { luxury: 'Lusso', stars: 'Cosmo', nature: 'Caffè & Natura', hearts: 'Cuori', gaming: 'Gaming', energy: 'Fuoco & Energia', arrows: 'Frecce', symbols: 'Simboli' },
  },
  hi: {
    presets: { minimal: 'मिनिमल', royal: 'रॉयल', editorial: 'संपादकीय', neon: 'नियॉन', gothic: 'गॉथिक', celestial: 'आकाशीय', tokyo: 'टोक्यो', parisian: 'पेरिसियन', emerald: 'पन्ना', solar: 'सौर', ocean: 'सागर', velvet: 'साकुरा', imperial: 'शाही', monogram: 'मोनोग्राम' },
    palettes: { espresso: 'एस्प्रेसो', 'roast-gold': 'रोस्ट गोल्ड', burgundy: 'बरगंडी', forest: 'वन', midnight: 'आधी रात', neon: 'नियॉन', rose: 'मखमल', ivory: 'हाथीदाँत', tokyo: 'टोक्यो', santorini: 'सैंटोरीनी', marrakech: 'माराकेच', emerald: 'पन्ना', sakura: 'साकुरा', amber: 'अंबर', arctic: 'आर्कटिक', amethyst: 'नीलमणि' },
    emojiGroups: { luxury: 'लक्ज़री', stars: 'ब्रह्मांड', nature: 'कैफ़े व प्रकृति', hearts: 'दिल', gaming: 'गेमिंग', energy: 'अग्नि व ऊर्जा', arrows: 'तीर', symbols: 'प्रतीक' },
  },
  tr: {
    presets: { minimal: 'Minimal', royal: 'Kraliyet', editorial: 'Editoryal', neon: 'Neon', gothic: 'Gotik', celestial: 'Göksel', tokyo: 'Tokyo', parisian: 'Paris', emerald: 'Zümrüt', solar: 'Güneş', ocean: 'Okyanus', velvet: 'Sakura', imperial: 'İmparatorluk', monogram: 'Monogram' },
    palettes: { espresso: 'Espresso', 'roast-gold': 'Kavruk Altın', burgundy: 'Bordo', forest: 'Orman', midnight: 'Gece Yarısı', neon: 'Neon', rose: 'Kadife', ivory: 'Fildişi', tokyo: 'Tokyo', santorini: 'Santorini', marrakech: 'Marakeş', emerald: 'Zümrüt', sakura: 'Sakura', amber: 'Kehribar', arctic: 'Arktik', amethyst: 'Ametist' },
    emojiGroups: { luxury: 'Lüks', stars: 'Kozmos', nature: 'Kafe & Doğa', hearts: 'Kalpler', gaming: 'Oyun', energy: 'Ateş & Enerji', arrows: 'Oklar', symbols: 'Semboller' },
  },
  pl: {
    presets: { minimal: 'Minimal', royal: 'Królewski', editorial: 'Redakcyjny', neon: 'Neon', gothic: 'Gotyk', celestial: 'Niebiański', tokyo: 'Tokio', parisian: 'Paryski', emerald: 'Szmaragd', solar: 'Solarny', ocean: 'Ocean', velvet: 'Sakura', imperial: 'Cesarski', monogram: 'Monogram' },
    palettes: { espresso: 'Espresso', 'roast-gold': 'Złota Kawa', burgundy: 'Bordowy', forest: 'Las', midnight: 'Północ', neon: 'Neon', rose: 'Aksamit', ivory: 'Kość słoniowa', tokyo: 'Tokio', santorini: 'Santorini', marrakech: 'Marrakesz', emerald: 'Szmaragd', sakura: 'Sakura', amber: 'Bursztyn', arctic: 'Arktyka', amethyst: 'Ametyst' },
    emojiGroups: { luxury: 'Luksus', stars: 'Kosmos', nature: 'Kawa i natura', hearts: 'Serca', gaming: 'Gaming', energy: 'Ogień i energia', arrows: 'Strzałki', symbols: 'Symbole' },
  },
  nl: {
    presets: { minimal: 'Minimaal', royal: 'Koninklijk', editorial: 'Redactioneel', neon: 'Neon', gothic: 'Gotisch', celestial: 'Hemels', tokyo: 'Tokio', parisian: 'Parijs', emerald: 'Smaragd', solar: 'Zonnig', ocean: 'Oceaan', velvet: 'Sakura', imperial: 'Keizerlijk', monogram: 'Monogram' },
    palettes: { espresso: 'Espresso', 'roast-gold': 'Koffiegoud', burgundy: 'Bordeaux', forest: 'Bos', midnight: 'Middernacht', neon: 'Neon', rose: 'Fluweel', ivory: 'Ivoor', tokyo: 'Tokio', santorini: 'Santorini', marrakech: 'Marrakech', emerald: 'Smaragd', sakura: 'Sakura', amber: 'Amber', arctic: 'Arctisch', amethyst: 'Amethist' },
    emojiGroups: { luxury: 'Luxe', stars: 'Kosmos', nature: 'Café & Natuur', hearts: 'Harten', gaming: 'Gaming', energy: 'Vuur & Energie', arrows: 'Pijlen', symbols: 'Symbolen' },
  },
  id: {
    presets: { minimal: 'Minimal', royal: 'Kerajaan', editorial: 'Editorial', neon: 'Neon', gothic: 'Gotik', celestial: 'Surgawi', tokyo: 'Tokyo', parisian: 'Paris', emerald: 'Zamrud', solar: 'Surya', ocean: 'Samudra', velvet: 'Sakura', imperial: 'Imperial', monogram: 'Monogram' },
    palettes: { espresso: 'Espresso', 'roast-gold': 'Emas Kopi', burgundy: 'Burgundi', forest: 'Hutan', midnight: 'Tengah Malam', neon: 'Neon', rose: 'Beludru', ivory: 'Gading', tokyo: 'Tokyo', santorini: 'Santorini', marrakech: 'Marrakesh', emerald: 'Zamrud', sakura: 'Sakura', amber: 'Kuning Amber', arctic: 'Arktik', amethyst: 'Kecubung' },
    emojiGroups: { luxury: 'Mewah', stars: 'Kosmos', nature: 'Kafe & Alam', hearts: 'Hati', gaming: 'Gaming', energy: 'Api & Energi', arrows: 'Panah', symbols: 'Simbol' },
  },
};

export function getStudioAssetsLabels(locale: OfficialLocale16): StudioAssetsLabels {
  return LABELS[locale] || LABELS.en;
}
