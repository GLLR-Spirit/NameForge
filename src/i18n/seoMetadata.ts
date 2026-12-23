import { canonicalLanguage } from './localeRegistry';

type SeoPage = 'home' | 'categories' | 'generators' | 'my-names' | 'style-studio' | 'generator-detail';

const COPY: Record<string, {
  home: string;
  generators: string;
  myNames: string;
  styleStudio: string;
  generator: string;
  locale: string;
}> = {
  en: { home: 'Discover 3,500 free name generators for brands, characters, games and creative projects.', generators: 'Browse NameForge name generators by category and find the right tool for your next idea.', myNames: 'Review your saved names, favorites and notes in NameForge.', styleStudio: 'Transform text with creative typography and Unicode styles using NameForge.', generator: 'Generate distinctive names with the {title} on NameForge. Explore ideas, save favorites and find inspiration for your next project.', locale: 'en_US' },
  fr: { home: 'Découvrez 3 500 générateurs de noms gratuits pour les marques, personnages, jeux et projets créatifs.', generators: 'Parcourez les générateurs de noms NameForge par catégorie et trouvez l’outil adapté à votre idée.', myNames: 'Retrouvez vos noms enregistrés, favoris et notes dans NameForge.', styleStudio: 'Transformez vos textes avec des styles typographiques et Unicode créatifs.', generator: 'Créez des noms originaux avec {title} sur NameForge. Explorez des idées et trouvez l’inspiration pour votre projet.', locale: 'fr_FR' },
  es: { home: 'Descubre 3,500 generadores de nombres gratis para marcas, personajes, juegos y proyectos creativos.', generators: 'Explora los generadores de nombres de NameForge por categoría y encuentra la herramienta ideal.', myNames: 'Consulta tus nombres guardados, favoritos y notas en NameForge.', styleStudio: 'Transforma texto con tipografías creativas y estilos Unicode.', generator: 'Genera nombres originales con {title} en NameForge y encuentra inspiración para tu próximo proyecto.', locale: 'es_ES' },
  de: { home: 'Entdecke 3.500 kostenlose Namensgeneratoren für Marken, Figuren, Spiele und kreative Projekte.', generators: 'Durchsuche die NameForge-Namensgeneratoren nach Kategorie und finde das passende Werkzeug.', myNames: 'Verwalte gespeicherte Namen, Favoriten und Notizen in NameForge.', styleStudio: 'Verwandle Texte mit kreativer Typografie und Unicode-Stilen.', generator: 'Erstelle einzigartige Namen mit {title} auf NameForge und finde Inspiration für dein nächstes Projekt.', locale: 'de_DE' },
  it: { home: 'Scopri 3.500 generatori di nomi gratuiti per marchi, personaggi, giochi e progetti creativi.', generators: 'Esplora i generatori di nomi NameForge per categoria e trova lo strumento giusto.', myNames: 'Consulta i nomi salvati, i preferiti e le note in NameForge.', styleStudio: 'Trasforma il testo con tipografia creativa e stili Unicode.', generator: 'Crea nomi originali con {title} su NameForge e trova ispirazione per il tuo prossimo progetto.', locale: 'it_IT' },
  pt: { home: 'Descubra 3.500 geradores de nomes gratuitos para marcas, personagens, jogos e projetos criativos.', generators: 'Explore os geradores de nomes NameForge por categoria e encontre a ferramenta ideal.', myNames: 'Consulte seus nomes salvos, favoritos e notas no NameForge.', styleStudio: 'Transforme textos com tipografia criativa e estilos Unicode.', generator: 'Crie nomes originais com {title} no NameForge e encontre inspiração para seu próximo projeto.', locale: 'pt_BR' },
  ar: { home: 'اكتشف 3,500 مولّد أسماء مجاني للعلامات التجارية والشخصيات والألعاب والمشاريع الإبداعية.', generators: 'تصفّح مولّدات الأسماء في NameForge حسب الفئة واعثر على الأداة المناسبة.', myNames: 'راجع الأسماء المحفوظة والمفضلة والملاحظات في NameForge.', styleStudio: 'حوّل النصوص باستخدام خطوط إبداعية وأنماط Unicode.', generator: 'أنشئ أسماء مميزة باستخدام {title} على NameForge واستلهم أفكارًا لمشروعك القادم.', locale: 'ar_SA' },
  tr: { home: 'Markalar, karakterler, oyunlar ve yaratıcı projeler için 3.500 ücretsiz isim oluşturucu keşfet.', generators: 'NameForge isim oluşturucularına kategorilere göre göz at ve doğru aracı bul.', myNames: 'Kaydettiğin isimleri, favorileri ve notları NameForge’da görüntüle.', styleStudio: 'Metinleri yaratıcı tipografi ve Unicode stilleriyle dönüştür.', generator: 'NameForge üzerinde {title} ile özgün isimler oluştur ve yeni projen için ilham bul.', locale: 'tr_TR' },
  ja: { home: 'ブランド、キャラクター、ゲーム、創作プロジェクト向けの3,500種類の無料名前ジェネレーター。', generators: 'NameForgeの名前ジェネレーターをカテゴリ別に探して、最適なツールを見つけましょう。', myNames: 'NameForgeで保存した名前、お気に入り、メモを確認できます。', styleStudio: 'クリエイティブな文字デザインとUnicodeスタイルでテキストを変換。', generator: 'NameForgeの{title}で個性的な名前を作成し、次のプロジェクトのアイデアを見つけましょう。', locale: 'ja_JP' },
  ko: { home: '브랜드, 캐릭터, 게임 및 창작 프로젝트를 위한 3,500개의 무료 이름 생성기.', generators: 'NameForge 이름 생성기를 카테고리별로 살펴보고 적합한 도구를 찾아보세요.', myNames: 'NameForge에서 저장한 이름, 즐겨찾기 및 메모를 확인하세요.', styleStudio: '창의적인 타이포그래피와 유니코드 스타일로 텍스트를 변환하세요.', generator: 'NameForge의 {title}로 독창적인 이름을 만들고 다음 프로젝트의 영감을 얻으세요.', locale: 'ko_KR' },
  zh: { home: '探索 3,500 种免费名称生成器，适用于品牌、角色、游戏和创意项目。', generators: '按类别浏览 NameForge 名称生成器，找到适合你创意的工具。', myNames: '查看你在 NameForge 中保存的名称、收藏和备注。', styleStudio: '使用创意排版和 Unicode 样式转换文本。', generator: '使用 NameForge 的{title}生成独特名称，为下一个项目寻找灵感。', locale: 'zh_CN' },
  ru: { home: '3 500 бесплатных генераторов имён для брендов, персонажей, игр и творческих проектов.', generators: 'Просматривайте генераторы имён NameForge по категориям и выбирайте подходящий инструмент.', myNames: 'Просматривайте сохранённые имена, избранное и заметки в NameForge.', styleStudio: 'Преобразуйте текст с помощью творческой типографики и стилей Unicode.', generator: 'Создавайте уникальные имена с помощью «{title}» в NameForge и находите идеи для проекта.', locale: 'ru_RU' },
  hi: { home: 'ब्रांड, पात्रों, गेम और रचनात्मक परियोजनाओं के लिए 3,500 मुफ़्त नाम जनरेटर।', generators: 'NameForge के नाम जनरेटर श्रेणी के अनुसार देखें और सही टूल चुनें।', myNames: 'NameForge में सहेजे गए नाम, पसंदीदा और नोट्स देखें।', styleStudio: 'रचनात्मक टाइपोग्राफी और Unicode शैलियों से टेक्स्ट बदलें।', generator: 'NameForge के {title} से अनोखे नाम बनाएँ और अपने अगले प्रोजेक्ट के लिए प्रेरणा पाएँ।', locale: 'hi_IN' },
  nl: { home: 'Ontdek 3.500 gratis naamgeneratoren voor merken, personages, games en creatieve projecten.', generators: 'Bekijk NameForge-naamgeneratoren per categorie en vind de juiste tool.', myNames: 'Bekijk opgeslagen namen, favorieten en notities in NameForge.', styleStudio: 'Transformeer tekst met creatieve typografie en Unicode-stijlen.', generator: 'Genereer unieke namen met {title} op NameForge en vind inspiratie voor je volgende project.', locale: 'nl_NL' },
  pl: { home: 'Odkryj 3 500 darmowych generatorów nazw dla marek, postaci, gier i kreatywnych projektów.', generators: 'Przeglądaj generatory nazw NameForge według kategorii i znajdź odpowiednie narzędzie.', myNames: 'Przeglądaj zapisane nazwy, ulubione i notatki w NameForge.', styleStudio: 'Przekształcaj tekst za pomocą kreatywnej typografii i stylów Unicode.', generator: 'Twórz wyjątkowe nazwy za pomocą {title} w NameForge i znajdź inspirację do kolejnego projektu.', locale: 'pl_PL' },
  id: { home: 'Jelajahi 3.500 generator nama gratis untuk merek, karakter, game, dan proyek kreatif.', generators: 'Jelajahi generator nama NameForge berdasarkan kategori dan temukan alat yang tepat.', myNames: 'Lihat nama tersimpan, favorit, dan catatan di NameForge.', styleStudio: 'Ubah teks dengan tipografi kreatif dan gaya Unicode.', generator: 'Buat nama unik dengan {title} di NameForge dan temukan inspirasi untuk proyek berikutnya.', locale: 'id_ID' },
};

const FALLBACK = COPY.en;

export function getSeoDescription(page: SeoPage, language: string, generatorTitle?: string): string {
  const code = canonicalLanguage(language);
  const copy = COPY[code] || FALLBACK;
  if (page === 'categories' || page === 'generators') return copy.generators;
  if (page === 'my-names') return copy.myNames;
  if (page === 'style-studio') return copy.styleStudio;
  if (page === 'generator-detail') return copy.generator.replace('{title}', generatorTitle || 'Name Generator');
  return copy.home;
}

export function getOpenGraphLocale(language: string): string {
  const code = canonicalLanguage(language);
  return (COPY[code] || FALLBACK).locale;
}

export function setMetaContent(selector: string, content: string): void {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    if (selector.startsWith('meta[property=')) {
      const property = selector.match(/property="([^"]+)"/)?.[1];
      if (property) element.setAttribute('property', property);
    } else {
      const name = selector.match(/name="([^"]+)"/)?.[1];
      if (name) element.setAttribute('name', name);
    }
    document.head.appendChild(element);
  }
  element.content = content;
}
