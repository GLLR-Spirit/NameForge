import { canonicalLanguage } from './localeRegistry';

type SeoPage = 'home' | 'categories' | 'generators' | 'my-names' | 'style-studio' | 'generator-detail';

const COPY: Record<string, {
  home: string;
  homeTitle: string;
  generators: string;
  categories: string;
  myNames: string;
  styleStudio: string;
  generator: string;
  imageAlt: string;
  locale: string;
}> = {
  en: { home: 'Discover 3,500 creative name generators for fantasy, gaming, brands & characters. Create original names in 16 languages with NameForge, free, no registration.', homeTitle: 'NameForge — 3,500 Free Creative Name Generators', generators: 'Browse NameForge name generators by category and find the right tool for your next idea.', categories: 'Explore NameForge’s {total} live name generators across {families} families and {subfamilies} subfamilies in 16 languages, including {studios} full studios.', myNames: 'Review your saved names, favorites and notes in NameForge.', styleStudio: 'Transform text with creative typography and Unicode styles using NameForge.', generator: 'Generate distinctive names with the {title} on NameForge. Explore ideas, save favorites and find inspiration for your next project.', imageAlt: 'NameForge — 3,500 free creative name generators across 16 languages', locale: 'en_US' },
  fr: { home: 'Découvrez 3 500 générateurs de noms créatifs pour la fantasy, le jeu vidéo, les marques et personnages. Créez en 16 langues avec NameForge, gratuit et sans compte.', homeTitle: 'NameForge — 3 500 générateurs de noms créatifs gratuits', generators: 'Parcourez les générateurs de noms NameForge par catégorie et trouvez l’outil adapté à votre idée.', categories: 'Explorez les {total} générateurs de noms NameForge répartis en {families} familles et {subfamilies} sous-familles dans 16 langues, dont {studios} studios dédiés.', myNames: 'Retrouvez vos noms enregistrés, favoris et notes dans NameForge.', styleStudio: 'Transformez vos textes avec des styles typographiques et Unicode créatifs sur NameForge.', generator: 'Créez des noms originaux avec {title} sur NameForge. Explorez des idées et trouvez l’inspiration pour votre projet.', imageAlt: 'NameForge — 3 500 générateurs de noms créatifs gratuits en 16 langues', locale: 'fr_FR' },
  es: { home: 'Descubre 3.500 generadores de nombres creativos para fantasía, juegos, marcas y personajes. Crea en 16 idiomas con NameForge, gratis y sin registro.', homeTitle: 'NameForge — 3.500 generadores de nombres creativos gratis', generators: 'Explora los generadores de nombres de NameForge por categoría y encuentra la herramienta ideal.', categories: 'Explora los {total} generadores activos de NameForge en {families} familias y {subfamilies} subfamilias en 16 idiomas ({studios} estudios completos).', myNames: 'Consulta tus nombres guardados, favoritos y notas en NameForge.', styleStudio: 'Transforma texto con tipografías creativas y estilos Unicode en NameForge.', generator: 'Genera nombres originales con {title} en NameForge y encuentra inspiración para tu próximo proyecto.', imageAlt: 'NameForge — 3.500 generadores de nombres creativos gratis en 16 idiomas', locale: 'es_ES' },
  de: { home: 'Entdecke 3.500 kreative Namensgeneratoren für Fantasy, Gaming, Marken und Figuren. Erstelle Namen in 16 Sprachen mit NameForge – kostenlos, ohne Konto.', homeTitle: 'NameForge — 3.500 kostenlose kreative Namensgeneratoren', generators: 'Durchsuche die NameForge-Namensgeneratoren nach Kategorie und finde das passende Werkzeug.', categories: 'Entdecke {total} aktive NameForge-Generatoren in {families} Familien und {subfamilies} Unterfamilien in 16 Sprachen ({studios} Voll-Studios).', myNames: 'Verwalte gespeicherte Namen, Favoriten und Notizen in NameForge.', styleStudio: 'Verwandle Texte mit kreativer Typografie und Unicode-Stilen auf NameForge.', generator: 'Erstelle einzigartige Namen mit {title} auf NameForge und finde Inspiration für dein nächstes Projekt.', imageAlt: 'NameForge — 3.500 kostenlose kreative Namensgeneratoren in 16 Sprachen', locale: 'de_DE' },
  it: { home: 'Scopri 3.500 generatori di nomi creativi per fantasy, gaming, marchi e personaggi. Crea in 16 lingue con NameForge, gratis e senza registrazione.', homeTitle: 'NameForge — 3.500 generatori di nomi creativi gratuiti', generators: 'Esplora i generatori di nomi NameForge per categoria e trova lo strumento giusto.', categories: 'Esplora i {total} generatori attivi di NameForge in {families} famiglie e {subfamilies} sottofamiglie in 16 lingue ({studios} studi completi).', myNames: 'Consulta i nomi salvati, i preferiti e le note in NameForge.', styleStudio: 'Trasforma il testo con tipografia creativa e stili Unicode su NameForge.', generator: 'Crea nomi originali con {title} su NameForge e trova ispirazione per il tuo prossimo progetto.', imageAlt: 'NameForge — 3.500 generatori di nomi creativi gratuiti in 16 lingue', locale: 'it_IT' },
  pt: { home: 'Descubra 3.500 geradores de nomes criativos para fantasia, jogos, marcas e personagens. Crie em 16 idiomas com NameForge, grátis e sem cadastro.', homeTitle: 'NameForge — 3.500 geradores de nomes criativos gratuitos', generators: 'Explore os geradores de nomes NameForge por categoria e encontre a ferramenta ideal.', categories: 'Explore os {total} geradores ativos do NameForge em {families} famílias e {subfamilies} subfamílias em 16 idiomas ({studios} estúdios completos).', myNames: 'Consulte seus nomes salvos, favoritos e notas no NameForge.', styleStudio: 'Transforme textos com tipografia criativa e estilos Unicode no NameForge.', generator: 'Crie nomes originais com {title} no NameForge e encontre inspiração para seu próximo projeto.', imageAlt: 'NameForge — 3.500 geradores de nomes criativos gratuitos em 16 idiomas', locale: 'pt_BR' },
  ar: { home: 'اكتشف 3,500 مولّد أسماء إبداعي للفانتازيا والألعاب والعلامات التجارية والشخصيات. أنشئ أسماء بـ 16 لغة مع NameForge، مجانًا وبدون تسجيل.', homeTitle: 'NameForge — 3,500 مولّد أسماء إبداعي مجاني', generators: 'تصفّح مولّدات الأسماء في NameForge حسب الفئة واعثر على الأداة المناسبة.', categories: 'استكشف {total} مولّد أسماء نشط في NameForge عبر {families} عائلة و{subfamilies} فئة فرعية بـ 16 لغة ({studios} استوديو متكامل).', myNames: 'راجع الأسماء المحفوظة والمفضلة والملاحظات في NameForge.', styleStudio: 'حوّل النصوص باستخدام خطوط إبداعية وأنماط Unicode على NameForge.', generator: 'أنشئ أسماء مميزة باستخدام {title} على NameForge واستلهم أفكارًا لمشروعك القادم.', imageAlt: 'NameForge — 3,500 مولّد أسماء إبداعي مجاني بـ 16 لغة', locale: 'ar_SA' },
  tr: { home: 'Fantastik, oyun, marka ve karakterler için 3.500 yaratıcı isim oluşturucu keşfet. NameForge ile 16 dilde ücretsiz ve kayıtsız özgün isimler üret.', homeTitle: 'NameForge — 3.500 Ücretsiz Yaratıcı İsim Oluşturucu', generators: 'NameForge isim oluşturucularına kategorilere göre göz at ve doğru aracı bul.', categories: '16 dilde {families} aile ve {subfamilies} alt ailede {total} aktif NameForge oluşturucusunu ({studios} tam stüdyo) keşfet.', myNames: 'Kaydettiğin isimleri, favorileri ve notları NameForge’da görüntüle.', styleStudio: 'NameForge ile metinleri yaratıcı tipografi ve Unicode stilleriyle dönüştür.', generator: 'NameForge üzerinde {title} ile özgün isimler oluştur ve yeni projen için ilham bul.', imageAlt: 'NameForge — 16 dilde 3.500 ücretsiz yaratıcı isim oluşturucu', locale: 'tr_TR' },
  ja: { home: 'ファンタジー・ゲーム・ブランド・キャラクター向けの3,500種類の無料名前ジェネレーター。NameForgeなら登録不要・16言語でオリジナル名を作成できます。', homeTitle: 'NameForge — 3,500種類の無料クリエイティブ名前ジェネレーター', generators: 'NameForgeの名前ジェネレーターをカテゴリ別に探して、最適なツールを見つけましょう。', categories: '16言語対応・{families}分類・{subfamilies}サブ分類にわたる{total}件のNameForgeジェネレーター（専用スタジオ{studios}件）を探索。', myNames: 'NameForgeで保存した名前、お気に入り、メモを確認できます。', styleStudio: 'NameForgeのクリエイティブな文字デザインとUnicodeスタイルでテキストを変換。', generator: 'NameForgeの{title}で個性的な名前を作成し、次のプロジェクトのアイデアを見つけましょう。', imageAlt: 'NameForge — 16言語対応3,500種類の無料名前ジェネレーター', locale: 'ja_JP' },
  ko: { home: '판타지, 게임, 브랜드, 캐릭터를 위한 3,500개의 무료 창의적 이름 생성기. NameForge에서 가입 없이 16개 언어로 독창적인 이름을 만들어 보세요.', homeTitle: 'NameForge — 3,500개 무료 창의적 이름 생성기', generators: 'NameForge 이름 생성기를 카테고리별로 살펴보고 적합한 도구를 찾아보세요.', categories: '16개 언어, {families}개 계열, {subfamilies}개 세부 분류의 NameForge 생성기 {total}개(전용 스튜디오 {studios}개 포함)를 살펴보세요.', myNames: 'NameForge에서 저장한 이름, 즐겨찾기 및 메모를 확인하세요.', styleStudio: 'NameForge에서 창의적인 타이포그래피와 유니코드 스타일로 텍스트를 변환하세요.', generator: 'NameForge의 {title}로 독창적인 이름을 만들고 다음 프로젝트의 영감을 얻으세요.', imageAlt: 'NameForge — 16개 언어 지원 3,500개 무료 이름 생성기', locale: 'ko_KR' },
  zh: { home: '探索 3,500 款奇幻、游戏、品牌与角色创意名称生成器。使用 NameForge 免费免注册生成 16 种语言的原创名称。', homeTitle: 'NameForge — 3,500 款免费创意名称生成器', generators: '按类别浏览 NameForge 名称生成器，找到适合你创意的工具。', categories: '探索 NameForge 涵盖 {families} 个大类、{subfamilies} 个子分类的 {total} 款生成器，支持 16 种语言（含 {studios} 个完整工作室）。', myNames: '查看你在 NameForge 中保存的名称、收藏和备注。', styleStudio: '在 NameForge 中使用创意排版和 Unicode 样式转换文本。', generator: '使用 NameForge 的{title}生成独特名称，为下一个项目寻找灵感。', imageAlt: 'NameForge — 支持 16 种语言的 3,500 款免费创意名称生成器', locale: 'zh_CN' },
  ru: { home: 'Откройте 3 500 генераторов имён для фэнтези, игр, брендов и персонажей. Создавайте оригинальные названия на 16 языках в NameForge бесплатно и без регистрации.', homeTitle: 'NameForge — 3 500 бесплатных генераторов имён', generators: 'Просматривайте генераторы имён NameForge по категориям и выбирайте подходящий инструмент.', categories: 'Изучите {total} активных генераторов NameForge в {families} семействах и {subfamilies} подкатегориях на 16 языках ({studios} полных студий).', myNames: 'Просматривайте сохранённые имена, избранное и заметки в NameForge.', styleStudio: 'Преобразуйте текст с помощью творческой типографики и стилей Unicode в NameForge.', generator: 'Создавайте уникальные имена с помощью «{title}» в NameForge и находите идеи для проекта.', imageAlt: 'NameForge — 3 500 бесплатных генераторов имён на 16 языках', locale: 'ru_RU' },
  hi: { home: 'फैंटेसी, गेमिंग, ब्रांड और पात्रों के लिए 3,500 रचनात्मक नाम जनरेटर खोजें। NameForge के साथ बिना पंजीकरण 16 भाषाओं में मुफ़्त और अनोखे नाम बनाएँ।', homeTitle: 'NameForge — 3,500 मुफ़्त रचनात्मक नाम जनरेटर', generators: 'NameForge के नाम जनरेटर श्रेणी के अनुसार देखें और सही टूल चुनें।', categories: '16 भाषाओं में {families} परिवारों और {subfamilies} उप-परिवारों में फैले {total} सक्रिय NameForge जनरेटर ({studios} पूर्ण स्टूडियो) देखें।', myNames: 'NameForge में सहेजे गए नाम, पसंदीदा और नोट्स देखें।', styleStudio: 'NameForge में रचनात्मक टाइपोग्राफी और Unicode शैलियों से टेक्स्ट बदलें।', generator: 'NameForge के {title} से अनोखे नाम बनाएँ और अपने अगले प्रोजेक्ट के लिए प्रेरणा पाएँ।', imageAlt: 'NameForge — 16 भाषाओं में 3,500 मुफ़्त रचनात्मक नाम जनरेटर', locale: 'hi_IN' },
  nl: { home: 'Ontdek 3.500 creatieve naamgeneratoren voor fantasy, gaming, merken en personages. Maak gratis en zonder registratie originele namen in 16 talen met NameForge.', homeTitle: 'NameForge — 3.500 gratis creatieve naamgeneratoren', generators: 'Bekijk NameForge-naamgeneratoren per categorie en vind de juiste tool.', categories: 'Verken {total} actieve NameForge-generatoren in {families} families en {subfamilies} subfamilies in 16 talen ({studios} volledige studio’s).', myNames: 'Bekijk opgeslagen namen, favorieten en notities in NameForge.', styleStudio: 'Transformeer tekst met creatieve typografie en Unicode-stijlen in NameForge.', generator: 'Genereer unieke namen met {title} op NameForge en vind inspiratie voor je volgende project.', imageAlt: 'NameForge — 3.500 gratis creatieve naamgeneratoren in 16 talen', locale: 'nl_NL' },
  pl: { home: 'Odkryj 3 500 kreatywnych generatorów nazw do fantasy, gier, marek i postaci. Twórz oryginalne nazwy w 16 językach w NameForge za darmo i bez rejestracji.', homeTitle: 'NameForge — 3 500 darmowych kreatywnych generatorów nazw', generators: 'Przeglądaj generatory nazw NameForge według kategorii i znajdź odpowiednie narzędzie.', categories: 'Poznaj {total} aktywnych generatorów NameForge w {families} rodzinach i {subfamilies} podrodzinach w 16 językach ({studios} pełnych studiów).', myNames: 'Przeglądaj zapisane nazwy, ulubione i notatki w NameForge.', styleStudio: 'Przekształcaj tekst za pomocą kreatywnej typografii i stylów Unicode w NameForge.', generator: 'Twórz wyjątkowe nazwy za pomocą {title} w NameForge i znajdź inspirację do kolejnego projektu.', imageAlt: 'NameForge — 3 500 darmowych kreatywnych generatorów nazw w 16 językach', locale: 'pl_PL' },
  id: { home: 'Jelajahi 3.500 generator nama kreatif untuk fantasi, game, merek & karakter. Buat nama orisinal dalam 16 bahasa bersama NameForge, gratis tanpa registrasi.', homeTitle: 'NameForge — 3.500 Generator Nama Kreatif Gratis', generators: 'Jelajahi generator nama NameForge berdasarkan kategori dan temukan alat yang tepat.', categories: 'Jelajahi {total} generator aktif NameForge di {families} rumpun dan {subfamilies} subkategori dalam 16 bahasa ({studios} studio lengkap).', myNames: 'Lihat nama tersimpan, favorit, dan catatan di NameForge.', styleStudio: 'Ubah teks dengan tipografi kreatif dan gaya Unicode di NameForge.', generator: 'Buat nama unik dengan {title} di NameForge dan temukan inspirasi untuk proyek berikutnya.', imageAlt: 'NameForge — 3.500 generator nama kreatif gratis dalam 16 bahasa', locale: 'id_ID' },
};

const FALLBACK = COPY.en;

export function getSeoHomeTitle(language: string): string {
  const code = canonicalLanguage(language);
  return (COPY[code] || FALLBACK).homeTitle;
}

export function getSeoImageAlt(language: string): string {
  const code = canonicalLanguage(language);
  return (COPY[code] || FALLBACK).imageAlt;
}

export function getSeoCategoriesDescription(
  language: string,
  counts: { total: string; families: number; subfamilies: number; studios: number }
): string {
  const code = canonicalLanguage(language);
  const template = (COPY[code] || FALLBACK).categories;
  return template
    .replace('{total}', counts.total)
    .replace('{families}', String(counts.families))
    .replace('{subfamilies}', String(counts.subfamilies))
    .replace('{studios}', String(counts.studios));
}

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
