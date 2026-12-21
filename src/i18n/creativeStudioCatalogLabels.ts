import { canonicalLanguage, resolveCanonicalLocale } from './localeRegistry';
import { CREATIVE_STUDIO_CATALOG_EXTRA } from './creativeStudioCatalogLabelsExtra';

export interface CreativeStudioCatalogBundle {
  presets: Record<'minimal' | 'royal' | 'cyber' | 'gothic' | 'cosmic' | 'gaming', string>;
  unicodeCategories: Record<'formal' | 'creative' | 'gothic' | 'symbols' | 'fun', string>;
  usernameStyles: Record<'gaming' | 'fantasy' | 'minimal' | 'elegant', string>;
  bioCategories: Record<'personal' | 'creator' | 'business' | 'minimal' | 'aesthetic', string>;
  exportScales: { scale2x: string; scale3x: string };
  usernameErrors: Record<'empty' | 'whitespace' | 'invalid-characters' | 'invalid-limits' | 'too-short' | 'too-long', string>;
  symbolCategories: Record<
    'stars' | 'arrows' | 'hearts' | 'decorative' | 'nature' | 'kaomoji' | 'emoji' | 'gaming' | 'music' | 'weather' | 'food' | 'travel',
    string
  >;
  visualEffects: Record<string, { name: string; description: string }>;
  textures: Record<string, string>;
  colorPresets: Record<string, string>;
  unicodeStyles: Record<string, string>;
  fontNames: Record<string, string>;
}

const EN_BUNDLE: CreativeStudioCatalogBundle = {
  presets: { minimal: 'Minimal', royal: 'Royal', cyber: 'Cyber', gothic: 'Gothic', cosmic: 'Cosmic', gaming: 'Gaming' },
  unicodeCategories: { formal: 'Formal', creative: 'Creative', gothic: 'Gothic', symbols: 'Symbols', fun: 'Fun' },
  usernameStyles: { gaming: 'Gaming', fantasy: 'Fantasy', minimal: 'Minimal', elegant: 'Elegant' },
  bioCategories: { personal: 'Personal', creator: 'Creator', business: 'Business', minimal: 'Minimal', aesthetic: 'Aesthetic' },
  exportScales: { scale2x: '2x Retina', scale3x: '3x Ultra HD' },
  usernameErrors: {
    empty: 'Handle is required',
    whitespace: 'Spaces are not allowed',
    'invalid-characters': 'Only letters, numbers, _ and - allowed',
    'invalid-limits': 'Invalid length limits',
    'too-short': 'Too short',
    'too-long': 'Too long',
  },
  symbolCategories: {
    stars: 'Stars', arrows: 'Arrows', hearts: 'Hearts', decorative: 'Decorative', nature: 'Nature', kaomoji: 'Kaomoji',
    emoji: 'Emoji', gaming: 'Gaming', music: 'Music', weather: 'Weather', food: 'Food', travel: 'Travel',
  },
  visualEffects: {
    'cyber-neon': { name: 'Cyber Neon Pulse', description: 'Intense cyan & purple electroluminescent neon glow' },
    'pure-gold': { name: 'Solid Gold & Platinum', description: 'Metallic golden highlights with refined specular bevel' },
    'chrome-titanium': { name: 'Liquid Chrome & Titanium', description: 'Silver mirror finish with sharp metallic contrast' },
    'magma-fire': { name: 'Embers & Magma Fire', description: 'Incandescent volcanic heat with fiery flame aura' },
    'cosmic-nebula': { name: 'Galactic Nebula', description: 'Celestial aurora gradient in indigo, deep violet, and azure' },
    'emerald-acid': { name: 'Toxic Emerald & Matrix', description: 'Radioactive fluorescent lime green and astral mint glow' },
    'synthwave-sunset': { name: 'Synthwave 80s Sunset', description: 'Neo-retro outrun fuchsia and sunset amber atmosphere' },
    'holographic-glitch': { name: 'Chromatic Hologram', description: 'RGB spectral split with cyan & magenta cyberpunk edges' },
  },
  textures: {
    'carbon-weave': 'Carbon Fiber Weave',
    'molten-magma': 'Molten Magma & Veins',
    'cosmic-nebula-texture': 'Celestial Stardust',
    'brushed-gold': 'Brushed Gold Leaf',
    'iridescent-pearl': 'Iridescent Holo Pearl',
    'matrix-rain': 'Cyber Binary Code',
  },
  colorPresets: {
    'electric-cyan': 'Electric Cyan',
    'royal-gold': 'Royal Gold',
    'crimson-ember': 'Crimson Ember',
    'emerald-matrix': 'Emerald Matrix',
    'sakura-velvet': 'Sakura Velvet',
    'editorial-ink': 'Editorial Ink',
  },
  unicodeStyles: {
    'bold-sans': 'Bold Sans Modern', 'bold-serif': 'Bold Serif Classic', 'italic-serif': 'Italic Serif Editorial',
    'italic-sans': 'Italic Sans Dynamic', 'bold-sans-italic': 'Bold Italic Sans', 'bold-italic': 'Bold Italic Impact',
    script: 'Calligraphy Script', 'bold-script': 'Bold Calligraphy', fraktur: 'Gothic Fraktur',
    'bold-fraktur': 'Dark Gothic Heavy', 'double-struck': 'Blackboard Double', monospace: 'Monospace Code',
    'small-caps': 'Small Capitals', circled: 'Circled Letters', squared: 'Squared Boxed',
    strikethrough: 'Strikethrough', underline: 'Double Underline', superscript: 'Superscript',
    subscript: 'Subscript', 'thin-spaced': 'Thin Spaced Letters', vaporwave: 'Vaporwave Fullwidth',
    inverted: 'Upside Down Flip', 'wings-royal': 'Royal Wings Emblem', 'sword-shield': 'Cyber Knight Blades',
    'star-burst': 'Cosmic Constellation', 'gamer-biohazard': 'Gamer Hazard Tag', 'japanese-brackets': 'Japanese Focus Box',
  },
  fontNames: {
    sans: '01 · Modern Sans', serif: '02 · Classic Serif', mono: '03 · Monospace', display: '04 · Impact Display',
    cursive: '05 · Calligraphy', futura: '12 · Geometric', rounded: '13 · Rounded', narrow: '14 · Condensed',
    georgia: '15 · Georgia Editorial', rockwell: '21 · Slab Serif', zapf: '28 · Decorative Script',
    fantasy: '29 · Fantasy', emoji: '30 · Emoji-friendly', math: '31 · Math & Symbols',
    cjk: '32 · CJK Fallback', arabic: '33 · Arabic Fallback', devanagari: '34 · Indic Fallback', symbol: '35 · Symbol Fallback',
  },
};

const FR_BUNDLE: CreativeStudioCatalogBundle = {
  presets: { minimal: 'Minimal', royal: 'Royal', cyber: 'Cyber', gothic: 'Gothique', cosmic: 'Cosmique', gaming: 'Gaming' },
  unicodeCategories: { formal: 'Formel', creative: 'Créatif', gothic: 'Gothique', symbols: 'Symboles', fun: 'Ludique' },
  usernameStyles: { gaming: 'Gaming', fantasy: 'Fantasy', minimal: 'Minimal', elegant: 'Élégant' },
  bioCategories: { personal: 'Personnel', creator: 'Créateur', business: 'Entreprise', minimal: 'Minimal', aesthetic: 'Esthétique' },
  exportScales: { scale2x: '2x Retina', scale3x: '3x Ultra HD' },
  usernameErrors: {
    empty: 'Le pseudo est requis',
    whitespace: 'Les espaces ne sont pas autorisés',
    'invalid-characters': 'Uniquement lettres, chiffres, _ et -',
    'invalid-limits': 'Limites de longueur invalides',
    'too-short': 'Trop court',
    'too-long': 'Trop long',
  },
  symbolCategories: {
    stars: 'Étoiles', arrows: 'Flèches', hearts: 'Cœurs', decorative: 'Décoratifs', nature: 'Nature', kaomoji: 'Kaomoji',
    emoji: 'Émoji', gaming: 'Jeux', music: 'Musique', weather: 'Météo', food: 'Cuisine', travel: 'Voyage',
  },
  visualEffects: {
    'cyber-neon': { name: 'Impulsion Néon Cyber', description: 'Halo électroluminescent cyan & pourpre avec rétro-éclairage intense' },
    'pure-gold': { name: 'Or Massif & Platine', description: 'Reflets métalliques dorés avec éclats spéculaires et biseau précieux' },
    'chrome-titanium': { name: 'Chrome & Titane Liquide', description: 'Miroir argenté avec contraste tranchant et éclats métalliques' },
    'magma-fire': { name: 'Braises & Magma Épique', description: 'Chaleur incandescente du cœur volcanique avec aura de flammes' },
    'cosmic-nebula': { name: 'Nébuleuse Galactique', description: 'Dégradé d’aurore céleste indigo, violet profond et bleu azur' },
    'emerald-acid': { name: 'Émeraude Toxique & Matrix', description: 'Fluorescence radioactive vert pomme et menthe astrale' },
    'synthwave-sunset': { name: 'Synthwave 80s Coucher de Soleil', description: 'Atmosphère néo-rétro outrun rose fuchsia et soleil orangé' },
    'holographic-glitch': { name: 'Hologramme Chromatique', description: 'Séparation spectrale RVB avec liserés cyan & magenta cyberpunk' },
  },
  textures: {
    'carbon-weave': 'Fibre de Carbone',
    'molten-magma': 'Magma & Veines Volcaniques',
    'cosmic-nebula-texture': 'Poussière d’Étoiles Céleste',
    'brushed-gold': 'Feuille d’Or Brossée',
    'iridescent-pearl': 'Nacre Iridescente Holo',
    'matrix-rain': 'Code Binaire Cyber',
  },
  colorPresets: {
    'electric-cyan': 'Cyan Électrique',
    'royal-gold': 'Or Royal',
    'crimson-ember': 'Braise Pourpre',
    'emerald-matrix': 'Matrice Émeraude',
    'sakura-velvet': 'Velours Sakura',
    'editorial-ink': 'Encre Éditoriale',
  },
  unicodeStyles: {
    'bold-sans': 'Sans Gras Moderne', 'bold-serif': 'Serif Gras Classique', 'italic-serif': 'Serif Italique Éditorial',
    'italic-sans': 'Sans Italique Dynamique', 'bold-sans-italic': 'Sans Gras Italique', 'bold-italic': 'Gras Italique Impact',
    script: 'Calligraphie Script', 'bold-script': 'Calligraphie Grasse', fraktur: 'Gothique Fraktur',
    'bold-fraktur': 'Gothique Sombre Épais', 'double-struck': 'Double Trait Tableau', monospace: 'Code Monospace',
    'small-caps': 'Petites Capitales', circled: 'Lettres Cerclées', squared: 'Lettres Encadrées',
    strikethrough: 'Texte Barré', underline: 'Double Souligné', superscript: 'Exposant',
    subscript: 'Indice', 'thin-spaced': 'Espacement Fin', vaporwave: 'Vaporwave Pleine Largeur',
    inverted: 'Texte Renversé', 'wings-royal': 'Ailes Royales', 'sword-shield': 'Lames Cyber-Chevalier',
    'star-burst': 'Constellation Cosmique', 'gamer-biohazard': 'Badge Danger Gamer', 'japanese-brackets': 'Cadre Focus Japonais',
  },
  fontNames: {
    sans: '01 · Sans Moderne', serif: '02 · Serif Classique', mono: '03 · Monospace', display: '04 · Impact Titre',
    cursive: '05 · Calligraphie', futura: '12 · Géométrique', rounded: '13 · Arrondie', narrow: '14 · Condensée',
    georgia: '15 · Georgia Éditorial', rockwell: '21 · Mécane Slab', zapf: '28 · Script Décoratif',
    fantasy: '29 · Fantaisie', emoji: '30 · Compatible Émoji', math: '31 · Maths & Symboles',
    cjk: '32 · Secours CJK', arabic: '33 · Secours Arabe', devanagari: '34 · Secours Indien', symbol: '35 · Secours Symboles',
  },
};

const CORE_BUNDLES: Record<string, CreativeStudioCatalogBundle> = {
  en: EN_BUNDLE,
  fr: FR_BUNDLE,
  es: {
    presets: { minimal: 'Minimal', royal: 'Real', cyber: 'Ciber', gothic: 'Gótico', cosmic: 'Cósmico', gaming: 'Gaming' },
    unicodeCategories: { formal: 'Formal', creative: 'Creativo', gothic: 'Gótico', symbols: 'Símbolos', fun: 'Divertido' },
    usernameStyles: { gaming: 'Gaming', fantasy: 'Fantasía', minimal: 'Minimal', elegant: 'Elegante' },
    bioCategories: { personal: 'Personal', creator: 'Creador', business: 'Negocios', minimal: 'Minimal', aesthetic: 'Estético' },
    exportScales: { scale2x: '2x Retina', scale3x: '3x Ultra HD' },
    usernameErrors: {
      empty: 'Se requiere un alias', whitespace: 'No se permiten espacios', 'invalid-characters': 'Solo letras, números, _ y -',
      'invalid-limits': 'Límites de longitud inválidos', 'too-short': 'Demasiado corto', 'too-long': 'Demasiado largo',
    },
    symbolCategories: {
      stars: 'Estrellas', arrows: 'Flechas', hearts: 'Corazones', decorative: 'Decorativos', nature: 'Naturaleza', kaomoji: 'Kaomoji',
      emoji: 'Emoji', gaming: 'Juegos', music: 'Música', weather: 'Clima', food: 'Comida', travel: 'Viajes',
    },
    visualEffects: {
      'cyber-neon': { name: 'Pulso Neón Ciber', description: 'Halo electroluminiscente cian y púrpura intenso' },
      'pure-gold': { name: 'Oro Macizo y Platino', description: 'Reflejos metálicos dorados con bisel refinado' },
      'chrome-titanium': { name: 'Cromo y Titanio Líquido', description: 'Espejo plateado con contraste metálico nítido' },
      'magma-fire': { name: 'Brasas y Magma Épico', description: 'Calor volcánico incandescente con aura de llamas' },
      'cosmic-nebula': { name: 'Nebulosa Galáctica', description: 'Degradado celestial índigo, violeta profundo y azul' },
      'emerald-acid': { name: 'Esmeralda y Matrix', description: 'Fluorescencia verde lima y menta astral' },
      'synthwave-sunset': { name: 'Atardecer Synthwave 80s', description: 'Atmósfera retro fucsia y naranja de ocaso' },
      'holographic-glitch': { name: 'Holograma Cromático', description: 'Separación espectral RGB con bordes cian y magenta' },
    },
    textures: {
      'carbon-weave': 'Fibra de Carbono', 'molten-magma': 'Magma Fundido', 'cosmic-nebula-texture': 'Polvo Estelar Celeste',
      'brushed-gold': 'Pan de Oro Cepillado', 'iridescent-pearl': 'Nácar Iridiscente Holo', 'matrix-rain': 'Código Binario Ciber',
    },
    colorPresets: {
      'electric-cyan': 'Cian Eléctrico', 'royal-gold': 'Oro Real', 'crimson-ember': 'Brasa Carmesí',
      'emerald-matrix': 'Matriz Esmeralda', 'sakura-velvet': 'Terciopelo Sakura', 'editorial-ink': 'Tinta Editorial',
    },
    unicodeStyles: {
      'bold-sans': 'Sans Negrita Moderna', 'bold-serif': 'Serif Negrita Clásica', 'italic-serif': 'Serif Cursiva Editorial',
      'italic-sans': 'Sans Cursiva Dinámica', 'bold-sans-italic': 'Sans Negrita Cursiva', 'bold-italic': 'Negrita Cursiva Impacto',
      script: 'Caligrafía Script', 'bold-script': 'Caligrafía Negrita', fraktur: 'Gótica Fraktur',
      'bold-fraktur': 'Gótica Oscura Pesada', 'double-struck': 'Doble Trazo Pizarra', monospace: 'Código Monoespaciado',
      'small-caps': 'Versalitas', circled: 'Letras en Círculo', squared: 'Letras en Cuadro',
      strikethrough: 'Tachado', underline: 'Doble Subrayado', superscript: 'Superíndice',
      subscript: 'Subíndice', 'thin-spaced': 'Espaciado Fino', vaporwave: 'Vaporwave Ancho Completo',
      inverted: 'Texto Invertido', 'wings-royal': 'Alas Reales', 'sword-shield': 'Hojas Ciber-Caballero',
      'star-burst': 'Constelación Cósmica', 'gamer-biohazard': 'Etiqueta Gamer', 'japanese-brackets': 'Marco Japonés',
    },
    fontNames: {
      sans: '01 · Sans Moderna', serif: '02 · Serif Clásica', mono: '03 · Monoespaciada', display: '04 · Impact Display',
      cursive: '05 · Caligrafía', futura: '12 · Geométrica', rounded: '13 · Redondeada', narrow: '14 · Condensada',
      georgia: '15 · Georgia Editorial', rockwell: '21 · Slab Serif', zapf: '28 · Script Decorativo',
      fantasy: '29 · Fantasía', emoji: '30 · Apta para Emoji', math: '31 · Mates y Símbolos',
      cjk: '32 · Respaldo CJK', arabic: '33 · Respaldo Árabe', devanagari: '34 · Respaldo Índico', symbol: '35 · Respaldo Símbolos',
    },
  },
  de: {
    presets: { minimal: 'Minimal', royal: 'Königlich', cyber: 'Cyber', gothic: 'Gotisch', cosmic: 'Kosmisch', gaming: 'Gaming' },
    unicodeCategories: { formal: 'Formell', creative: 'Kreativ', gothic: 'Gotisch', symbols: 'Symbole', fun: 'Verspielt' },
    usernameStyles: { gaming: 'Gaming', fantasy: 'Fantasie', minimal: 'Minimal', elegant: 'Elegant' },
    bioCategories: { personal: 'Persönlich', creator: 'Creator', business: 'Unternehmen', minimal: 'Minimal', aesthetic: 'Ästhetisch' },
    exportScales: { scale2x: '2x Retina', scale3x: '3x Ultra HD' },
    usernameErrors: {
      empty: 'Benutzername erforderlich', whitespace: 'Keine Leerzeichen erlaubt', 'invalid-characters': 'Nur Buchstaben, Ziffern, _ und -',
      'invalid-limits': 'Ungültige Längenbegrenzung', 'too-short': 'Zu kurz', 'too-long': 'Zu lang',
    },
    symbolCategories: {
      stars: 'Sterne', arrows: 'Pfeile', hearts: 'Herzen', decorative: 'Dekorativ', nature: 'Natur', kaomoji: 'Kaomoji',
      emoji: 'Emoji', gaming: 'Gaming', music: 'Musik', weather: 'Wetter', food: 'Essen', travel: 'Reisen',
    },
    visualEffects: {
      'cyber-neon': { name: 'Cyber Neon Puls', description: 'Intensives Cyan- & Purpur-Leuchten im Neonstil' },
      'pure-gold': { name: 'Massivgold & Platin', description: 'Metallische Goldreflexe mit edlem Glanzlicht' },
      'chrome-titanium': { name: 'Chrom & Flüssigtitan', description: 'Silberspiegel mit scharfem Metallkontrast' },
      'magma-fire': { name: 'Glut & Magmafeuer', description: 'Vulkanische Hitze mit glühender Flammenaura' },
      'cosmic-nebula': { name: 'Galaktischer Nebel', description: 'Himmlischer Verlauf in Indigo, Violett und Azurblau' },
      'emerald-acid': { name: 'Smaragd & Matrix', description: 'Leuchtendes Neongrün und astrales Minzleuchten' },
      'synthwave-sunset': { name: 'Synthwave 80s Sonnenuntergang', description: 'Retro-Fuchsia und goldorange Abendstimmung' },
      'holographic-glitch': { name: 'Chromatisches Hologramm', description: 'RGB-Spektraltrennung mit Cyan- & Magenta-Kanten' },
    },
    textures: {
      'carbon-weave': 'Carbonfaser-Gewebe', 'molten-magma': 'Flüssiges Magma', 'cosmic-nebula-texture': 'Kosmischer Sternenstaub',
      'brushed-gold': 'Gebürstetes Blattgold', 'iridescent-pearl': 'Irisierendes Perlmutt Holo', 'matrix-rain': 'Cyber-Binärcode',
    },
    colorPresets: {
      'electric-cyan': 'Elektrisches Cyan', 'royal-gold': 'Königsgold', 'crimson-ember': 'Karmesinglut',
      'emerald-matrix': 'Smaragd-Matrix', 'sakura-velvet': 'Sakura-Samt', 'editorial-ink': 'Redaktionstinte',
    },
    unicodeStyles: {
      'bold-sans': 'Fettes Sans Modern', 'bold-serif': 'Fettes Serif Klassisch', 'italic-serif': 'Kursives Serif Redaktionell',
      'italic-sans': 'Kursives Sans Dynamisch', 'bold-sans-italic': 'Fett-Kursiv Sans', 'bold-italic': 'Fett-Kursiv Impact',
      script: 'Kalligrafie-Schrift', 'bold-script': 'Fette Kalligrafie', fraktur: 'Gotische Fraktur',
      'bold-fraktur': 'Schwere Dunkle Gotik', 'double-struck': 'Doppellinie Tafel', monospace: 'Monospace-Code',
      'small-caps': 'Kapitälchen', circled: 'Eingekreiste Zeichen', squared: 'Eingerahmte Zeichen',
      strikethrough: 'Durchgestrichen', underline: 'Doppelt Unterstrichen', superscript: 'Hochgestellt',
      subscript: 'Tiefgestellt', 'thin-spaced': 'Fein Gesperrt', vaporwave: 'Vaporwave Vollbreite',
      inverted: 'Auf dem Kopf', 'wings-royal': 'Königliche Flügel', 'sword-shield': 'Cyber-Ritter-Klingen',
      'star-burst': 'Kosmische Konstellation', 'gamer-biohazard': 'Gamer-Gefahrenzeichen', 'japanese-brackets': 'Japanischer Fokusrahmen',
    },
    fontNames: {
      sans: '01 · Modernes Sans', serif: '02 · Klassisches Serif', mono: '03 · Monospace', display: '04 · Impact Display',
      cursive: '05 · Kalligrafie', futura: '12 · Geometrisch', rounded: '13 · Abgerundet', narrow: '14 · Schmal',
      georgia: '15 · Georgia Redaktionell', rockwell: '21 · Slab Serif', zapf: '28 · Zierschrift',
      fantasy: '29 · Fantasie', emoji: '30 · Emoji-freundlich', math: '31 · Mathe & Symbole',
      cjk: '32 · CJK-Ausweichschrift', arabic: '33 · Arabisch-Ausweichschrift', devanagari: '34 · Indisch-Ausweichschrift', symbol: '35 · Symbol-Ausweichschrift',
    },
  },
  it: {
    presets: { minimal: 'Minimale', royal: 'Reale', cyber: 'Cyber', gothic: 'Gotico', cosmic: 'Cosmico', gaming: 'Gaming' },
    unicodeCategories: { formal: 'Formale', creative: 'Creativo', gothic: 'Gotico', symbols: 'Simboli', fun: 'Divertente' },
    usernameStyles: { gaming: 'Gaming', fantasy: 'Fantasy', minimal: 'Minimale', elegant: 'Elegante' },
    bioCategories: { personal: 'Personale', creator: 'Creator', business: 'Aziendale', minimal: 'Minimale', aesthetic: 'Estetico' },
    exportScales: { scale2x: '2x Retina', scale3x: '3x Ultra HD' },
    usernameErrors: {
      empty: 'Nome utente obbligatorio', whitespace: 'Spazi non consentiti', 'invalid-characters': 'Solo lettere, numeri, _ e -',
      'invalid-limits': 'Limiti di lunghezza non validi', 'too-short': 'Troppo corto', 'too-long': 'Troppo lungo',
    },
    symbolCategories: {
      stars: 'Stelle', arrows: 'Frecce', hearts: 'Cuori', decorative: 'Decorativi', nature: 'Natura', kaomoji: 'Kaomoji',
      emoji: 'Emoji', gaming: 'Gaming', music: 'Musica', weather: 'Meteo', food: 'Cibo', travel: 'Viaggi',
    },
    visualEffects: {
      'cyber-neon': { name: 'Impulso Neon Cyber', description: 'Bagliore neon elettroluminescente ciano e viola' },
      'pure-gold': { name: 'Oro Massiccio e Platino', description: 'Riflessi dorati metallici con riflesso prezioso' },
      'chrome-titanium': { name: 'Cromo e Titanio Liquido', description: 'Specchio argento con contrasto netto' },
      'magma-fire': { name: 'Braci e Magma Epico', description: 'Calore vulcanico incandescente con aura di fiamme' },
      'cosmic-nebula': { name: 'Nebulosa Galattica', description: 'Sfumatura celeste indaco, viola intenso e azzurro' },
      'emerald-acid': { name: 'Smeraldo e Matrix', description: 'Fluorescenza verde acceso e menta astrale' },
      'synthwave-sunset': { name: 'Tramonto Synthwave 80s', description: 'Atmosfera retrò fucsia e tramonto aranciato' },
      'holographic-glitch': { name: 'Ologramma Cromatico', description: 'Separazione spettrale RGB con bordi ciano e magenta' },
    },
    textures: {
      'carbon-weave': 'Fibra di Carbonio', 'molten-magma': 'Magma Fuso', 'cosmic-nebula-texture': 'Polvere di Stelle',
      'brushed-gold': 'Foglia d’Oro Spazzolata', 'iridescent-pearl': 'Madreperla Iridescente Holo', 'matrix-rain': 'Codice Binario Cyber',
    },
    colorPresets: {
      'electric-cyan': 'Ciano Elettrico', 'royal-gold': 'Oro Reale', 'crimson-ember': 'Brace Cremisi',
      'emerald-matrix': 'Matrice Smeraldo', 'sakura-velvet': 'Velluto Sakura', 'editorial-ink': 'Inchiostro Editoriale',
    },
    unicodeStyles: {
      'bold-sans': 'Sans Grassetto Moderno', 'bold-serif': 'Serif Grassetto Classico', 'italic-serif': 'Serif Corsivo Editoriale',
      'italic-sans': 'Sans Corsivo Dinamico', 'bold-sans-italic': 'Sans Grassetto Corsivo', 'bold-italic': 'Grassetto Corsivo Impact',
      script: 'Calligrafico Script', 'bold-script': 'Calligrafico Grassetto', fraktur: 'Gotico Fraktur',
      'bold-fraktur': 'Gotico Scuro Pesante', 'double-struck': 'Doppio Tratto Lavagna', monospace: 'Codice Monospace',
      'small-caps': 'Maiuscoletto', circled: 'Lettere Cerchiate', squared: 'Lettere Riquadrate',
      strikethrough: 'Barrato', underline: 'Doppia Sottolineatura', superscript: 'Apice',
      subscript: 'Pedice', 'thin-spaced': 'Spaziatura Sottile', vaporwave: 'Vaporwave Larghezza Piena',
      inverted: 'Capovolto', 'wings-royal': 'Ali Reali', 'sword-shield': 'Lame Cavaliere Cyber',
      'star-burst': 'Costellazione Cosmica', 'gamer-biohazard': 'Tag Pericolo Gamer', 'japanese-brackets': 'Cornice Giapponese',
    },
    fontNames: {
      sans: '01 · Sans Moderno', serif: '02 · Serif Classico', mono: '03 · Monospace', display: '04 · Impact Display',
      cursive: '05 · Calligrafia', futura: '12 · Geometrico', rounded: '13 · Arrotondato', narrow: '14 · Condensato',
      georgia: '15 · Georgia Editoriale', rockwell: '21 · Slab Serif', zapf: '28 · Script Decorativo',
      fantasy: '29 · Fantasy', emoji: '30 · Adatto a Emoji', math: '31 · Matematica e Simboli',
      cjk: '32 · Riserva CJK', arabic: '33 · Riserva Arabo', devanagari: '34 · Riserva Indico', symbol: '35 · Riserva Simboli',
    },
  },
  pt: {
    presets: { minimal: 'Minimal', royal: 'Real', cyber: 'Ciber', gothic: 'Gótico', cosmic: 'Cósmico', gaming: 'Gaming' },
    unicodeCategories: { formal: 'Formal', creative: 'Criativo', gothic: 'Gótico', symbols: 'Símbolos', fun: 'Divertido' },
    usernameStyles: { gaming: 'Gaming', fantasy: 'Fantasia', minimal: 'Minimal', elegant: 'Elegante' },
    bioCategories: { personal: 'Pessoal', creator: 'Criador', business: 'Negócios', minimal: 'Minimal', aesthetic: 'Estético' },
    exportScales: { scale2x: '2x Retina', scale3x: '3x Ultra HD' },
    usernameErrors: {
      empty: 'Nome de usuário obrigatório', whitespace: 'Espaços não são permitidos', 'invalid-characters': 'Apenas letras, números, _ e -',
      'invalid-limits': 'Limites de tamanho inválidos', 'too-short': 'Muito curto', 'too-long': 'Muito longo',
    },
    symbolCategories: {
      stars: 'Estrelas', arrows: 'Setas', hearts: 'Corações', decorative: 'Decorativos', nature: 'Natureza', kaomoji: 'Kaomoji',
      emoji: 'Emoji', gaming: 'Jogos', music: 'Música', weather: 'Clima', food: 'Comida', travel: 'Viagem',
    },
    visualEffects: {
      'cyber-neon': { name: 'Pulso Neon Ciber', description: 'Brilho neon ciano e roxo eletroluminescente intenso' },
      'pure-gold': { name: 'Ouro Maciço e Platina', description: 'Reflexos metálicos dourados com brilho refinado' },
      'chrome-titanium': { name: 'Cromo e Titânio Líquido', description: 'Espelho prateado com contraste metálico nítido' },
      'magma-fire': { name: 'Brasas e Magma Épico', description: 'Calor vulcânico incandescente com aura de chamas' },
      'cosmic-nebula': { name: 'Nebulosa Galáctica', description: 'Gradiente celeste índigo, violeta profundo e azul' },
      'emerald-acid': { name: 'Esmeralda e Matrix', description: 'Fluorescência verde-limão e menta astral' },
      'synthwave-sunset': { name: 'Pôr do Sol Synthwave 80s', description: 'Clima retrô fúcsia e laranja de entardecer' },
      'holographic-glitch': { name: 'Holograma Cromático', description: 'Separação espectral RGB com bordas ciano e magenta' },
    },
    textures: {
      'carbon-weave': 'Fibra de Carbono', 'molten-magma': 'Magma Derretido', 'cosmic-nebula-texture': 'Poeira Estelar Celeste',
      'brushed-gold': 'Folha de Ouro Escovada', 'iridescent-pearl': 'Madrepérola Iridescente Holo', 'matrix-rain': 'Código Binário Ciber',
    },
    colorPresets: {
      'electric-cyan': 'Ciano Elétrico', 'royal-gold': 'Ouro Real', 'crimson-ember': 'Brasa Carmesim',
      'emerald-matrix': 'Matriz Esmeralda', 'sakura-velvet': 'Veludo Sakura', 'editorial-ink': 'Tinta Editorial',
    },
    unicodeStyles: {
      'bold-sans': 'Sans Negrito Moderno', 'bold-serif': 'Serif Negrito Clássico', 'italic-serif': 'Serif Itálico Editorial',
      'italic-sans': 'Sans Itálico Dinâmico', 'bold-sans-italic': 'Sans Negrito Itálico', 'bold-italic': 'Negrito Itálico Impacto',
      script: 'Caligrafia Script', 'bold-script': 'Caligrafia Negrito', fraktur: 'Gótico Fraktur',
      'bold-fraktur': 'Gótico Escuro Pesado', 'double-struck': 'Traço Duplo Quadro', monospace: 'Código Monoespaçado',
      'small-caps': 'Versalete', circled: 'Letras Circuladas', squared: 'Letras em Quadro',
      strikethrough: 'Tachado', underline: 'Sublinhado Duplo', superscript: 'Sobrescrito',
      subscript: 'Subscrito', 'thin-spaced': 'Espaçamento Fino', vaporwave: 'Vaporwave Largura Total',
      inverted: 'Invertido de Ponta-Cabeça', 'wings-royal': 'Asas Reais', 'sword-shield': 'Lâminas Cavaleiro Ciber',
      'star-burst': 'Constelação Cósmica', 'gamer-biohazard': 'Selo Perigo Gamer', 'japanese-brackets': 'Moldura Japonesa',
    },
    fontNames: {
      sans: '01 · Sans Moderno', serif: '02 · Serif Clássico', mono: '03 · Monoespaçado', display: '04 · Impact Display',
      cursive: '05 · Caligrafia', futura: '12 · Geométrico', rounded: '13 · Arredondado', narrow: '14 · Condensado',
      georgia: '15 · Georgia Editorial', rockwell: '21 · Slab Serif', zapf: '28 · Script Decorativo',
      fantasy: '29 · Fantasia', emoji: '30 · Compatível com Emoji', math: '31 · Matemática e Símbolos',
      cjk: '32 · Alternativa CJK', arabic: '33 · Alternativa Árabe', devanagari: '34 · Alternativa Índica', symbol: '35 · Alternativa Símbolos',
    },
  },
  ar: {
    presets: { minimal: 'بسيط', royal: 'ملكي', cyber: 'سايبر', gothic: 'قوطي', cosmic: 'كوني', gaming: 'ألعاب' },
    unicodeCategories: { formal: 'رسمي', creative: 'إبداعي', gothic: 'قوطي', symbols: 'رموز', fun: 'مرح' },
    usernameStyles: { gaming: 'ألعاب', fantasy: 'خيال', minimal: 'بسيط', elegant: 'أنيق' },
    bioCategories: { personal: 'شخصي', creator: 'صانع محتوى', business: 'أعمال', minimal: 'بسيط', aesthetic: 'جمالي' },
    exportScales: { scale2x: '2x ريتينا', scale3x: '3x فائق الدقة' },
    usernameErrors: {
      empty: 'اسم المستخدم مطلوب', whitespace: 'المسافات غير مسموحة', 'invalid-characters': 'أحرف وأرقام و _ و - فقط',
      'invalid-limits': 'حدود طول غير صالحة', 'too-short': 'قصير جداً', 'too-long': 'طويل جداً',
    },
    symbolCategories: {
      stars: 'نجوم', arrows: 'أسهم', hearts: 'قلوب', decorative: 'زخرفية', nature: 'طبيعة', kaomoji: 'كاوموجي',
      emoji: 'إيموجي', gaming: 'ألعاب', music: 'موسيقى', weather: 'طقس', food: 'طعام', travel: 'سفر',
    },
    visualEffects: {
      'cyber-neon': { name: 'نبض النيون السيبري', description: 'توهج نيون سماوي وأرجواني ساطع' },
      'pure-gold': { name: 'ذهب خالص وبلاتين', description: 'لمعان معدني ذهبي فاخر مع بريق واضح' },
      'chrome-titanium': { name: 'كروم وتيتانيوم سائل', description: 'مرآة فضية بتباين معدني حاد' },
      'magma-fire': { name: 'جمر وصهارة بركانية', description: 'حرارة بركانية متوهجة مع هالة لهب' },
      'cosmic-nebula': { name: 'سديم مجري', description: 'تدرج سماوي نيلي وبنفسجي عميق وأزرق' },
      'emerald-acid': { name: 'زمرد وماتريكس', description: 'توهج أخضر فسفوري ونعناع نجمي' },
      'synthwave-sunset': { name: 'غروب سينثويف الثمانينات', description: 'أجواء ريترو وردية وبرتقالية عند الغروب' },
      'holographic-glitch': { name: 'هولوغرام لوني', description: 'انفصال طيفي RGB بحواف سماوية وأرجوانية' },
    },
    textures: {
      'carbon-weave': 'نسيج ألياف الكربون', 'molten-magma': 'صهارة منصهرة', 'cosmic-nebula-texture': 'غبار النجوم السماوي',
      'brushed-gold': 'رقائق ذهب مصقولة', 'iridescent-pearl': 'لؤلؤ قزحي هولو', 'matrix-rain': 'شفرة ثنائية سيبرية',
    },
    colorPresets: {
      'electric-cyan': 'سماوي كهربائي', 'royal-gold': 'ذهب ملكي', 'crimson-ember': 'جمر قرمزي',
      'emerald-matrix': 'مصفوفة زمردية', 'sakura-velvet': 'مخمل ساكورا', 'editorial-ink': 'حبر تحريري',
    },
    unicodeStyles: {
      'bold-sans': 'سانس عريض عصري', 'bold-serif': 'سيريف عريض كلاسيكي', 'italic-serif': 'سيريف مائل تحريري',
      'italic-sans': 'سانس مائل ديناميكي', 'bold-sans-italic': 'سانس عريض مائل', 'bold-italic': 'عريض مائل بارز',
      script: 'خط كاليغرافي', 'bold-script': 'كاليغرافي عريض', fraktur: 'خط قوطي فركتور',
      'bold-fraktur': 'قوطي داكن ثقيل', 'double-struck': 'خط مزدوج', monospace: 'أحادي المسافة',
      'small-caps': 'أحرف كبيرة مصغرة', circled: 'أحرف داخل دوائر', squared: 'أحرف داخل مربعات',
      strikethrough: 'نص مشطوب', underline: 'تسطير مزدوج', superscript: 'نص علوي',
      subscript: 'نص سفلي', 'thin-spaced': 'تباعد رفيع', vaporwave: 'فيبورويف كامل العرض',
      inverted: 'نص مقلوب', 'wings-royal': 'أجنحة ملكية', 'sword-shield': 'نصال فارس سايبر',
      'star-burst': 'كوكبة كونية', 'gamer-biohazard': 'شارة خطر للاعبين', 'japanese-brackets': 'إطار تركيز ياباني',
    },
    fontNames: {
      sans: '01 · سانس عصري', serif: '02 · سيريف كلاسيكي', mono: '03 · أحادي المسافة', display: '04 · عرض بارز',
      cursive: '05 · خط زخرفي', futura: '12 · هندسي', rounded: '13 · مستدير', narrow: '14 · مضغوط',
      georgia: '15 · جورجيا تحريري', rockwell: '21 · سلاب سيريف', zapf: '28 · خط مزخرف',
      fantasy: '29 · خيالي', emoji: '30 · داعم للإيموجي', math: '31 · رياضيات ورموز',
      cjk: '32 · بديل CJK', arabic: '33 · بديل عربي', devanagari: '34 · بديل هندي', symbol: '35 · بديل رموز',
    },
  },
  tr: {
    presets: { minimal: 'Minimal', royal: 'Kraliyet', cyber: 'Siber', gothic: 'Gotik', cosmic: 'Kozmik', gaming: 'Oyun' },
    unicodeCategories: { formal: 'Resmi', creative: 'Yaratıcı', gothic: 'Gotik', symbols: 'Semboller', fun: 'Eğlenceli' },
    usernameStyles: { gaming: 'Oyun', fantasy: 'Fantastik', minimal: 'Minimal', elegant: 'Zarif' },
    bioCategories: { personal: 'Kişisel', creator: 'Üretici', business: 'İşletme', minimal: 'Minimal', aesthetic: 'Estetik' },
    exportScales: { scale2x: '2x Retina', scale3x: '3x Ultra HD' },
    usernameErrors: {
      empty: 'Kullanıcı adı gerekli', whitespace: 'Boşluk kullanılamaz', 'invalid-characters': 'Yalnızca harf, rakam, _ ve -',
      'invalid-limits': 'Geçersiz uzunluk sınırları', 'too-short': 'Çok kısa', 'too-long': 'Çok uzun',
    },
    symbolCategories: {
      stars: 'Yıldızlar', arrows: 'Oklar', hearts: 'Kalpler', decorative: 'Süsleme', nature: 'Doğa', kaomoji: 'Kaomoji',
      emoji: 'Emoji', gaming: 'Oyun', music: 'Müzik', weather: 'Hava', food: 'Yiyecek', travel: 'Seyahat',
    },
    visualEffects: {
      'cyber-neon': { name: 'Siber Neon Nabız', description: 'Yoğun camgöbeği ve mor neon ışıltısı' },
      'pure-gold': { name: 'Saf Altın ve Platin', description: 'Zarif parlaklığa sahip metalik altın yansımalar' },
      'chrome-titanium': { name: 'Krom ve Sıvı Titanyum', description: 'Keskin metalik kontrastlı gümüş ayna' },
      'magma-fire': { name: 'Kor ve Magma Ateşi', description: 'Alev halesiyle volkanik sıcaklık efekti' },
      'cosmic-nebula': { name: 'Galaktik Bulutsu', description: 'Çivit, koyu mor ve gök mavisi geçişi' },
      'emerald-acid': { name: 'Zümrüt ve Matrix', description: 'Parlak yeşil ve nane rengi floresan ışıltı' },
      'synthwave-sunset': { name: 'Synthwave 80’ler Gün Batımı', description: 'Retro fuşya ve gün batımı turuncusu atmosferi' },
      'holographic-glitch': { name: 'Kromatik Hologram', description: 'Camgöbeği ve macenta kenarlı RGB spektral ayrım' },
    },
    textures: {
      'carbon-weave': 'Karbon Fiber Doku', 'molten-magma': 'Erimiş Magma', 'cosmic-nebula-texture': 'Göksel Yıldız Tozu',
      'brushed-gold': 'Fırçalanmış Altın Varak', 'iridescent-pearl': 'Yanardöner İnci Holo', 'matrix-rain': 'Siber İkili Kod',
    },
    colorPresets: {
      'electric-cyan': 'Elektrik Camgöbeği', 'royal-gold': 'Kraliyet Altını', 'crimson-ember': 'Kızıl Kor',
      'emerald-matrix': 'Zümrüt Matrix', 'sakura-velvet': 'Sakura Kadifesi', 'editorial-ink': 'Editöryal Mürekkep',
    },
    unicodeStyles: {
      'bold-sans': 'Kalın Sans Modern', 'bold-serif': 'Kalın Serif Klasik', 'italic-serif': 'İtalik Serif Editöryal',
      'italic-sans': 'İtalik Sans Dinamik', 'bold-sans-italic': 'Kalın İtalik Sans', 'bold-italic': 'Kalın İtalik Vurgulu',
      script: 'Kaligrafi El Yazısı', 'bold-script': 'Kalın Kaligrafi', fraktur: 'Gotik Fraktur',
      'bold-fraktur': 'Ağır Koyu Gotik', 'double-struck': 'Çift Çizgili', monospace: 'Eşit Aralıklı Kod',
      'small-caps': 'Küçük Büyük Harf', circled: 'Daireli Harfler', squared: 'Kareli Harfler',
      strikethrough: 'Üstü Çizili', underline: 'Çift Alt Çizgi', superscript: 'Üst Simge',
      subscript: 'Alt Simge', 'thin-spaced': 'İnce Aralıklı', vaporwave: 'Vaporwave Tam Genişlik',
      inverted: 'Ters Çevrilmiş', 'wings-royal': 'Kraliyet Kanatları', 'sword-shield': 'Siber Şövalye Kılıçları',
      'star-burst': 'Kozmik Takımyıldız', 'gamer-biohazard': 'Oyuncu Tehlike Etiketi', 'japanese-brackets': 'Japon Odak Çerçevesi',
    },
    fontNames: {
      sans: '01 · Modern Sans', serif: '02 · Klasik Serif', mono: '03 · Monospace', display: '04 · Impact Başlık',
      cursive: '05 · Kaligrafi', futura: '12 · Geometrik', rounded: '13 · Yuvarlatılmış', narrow: '14 · Daraltılmış',
      georgia: '15 · Georgia Editöryal', rockwell: '21 · Slab Serif', zapf: '28 · Dekoratif El Yazısı',
      fantasy: '29 · Fantastik', emoji: '30 · Emoji Uyumlu', math: '31 · Matematik ve Semboller',
      cjk: '32 · CJK Yedek', arabic: '33 · Arapça Yedek', devanagari: '34 · Hint Yedek', symbol: '35 · Sembol Yedek',
    },
  },
  ja: {
    presets: { minimal: 'ミニマル', royal: 'ロイヤル', cyber: 'サイバー', gothic: 'ゴシック', cosmic: 'コズミック', gaming: 'ゲーミング' },
    unicodeCategories: { formal: 'フォーマル', creative: 'クリエイティブ', gothic: 'ゴシック', symbols: '記号', fun: 'ユニーク' },
    usernameStyles: { gaming: 'ゲーミング', fantasy: 'ファンタジー', minimal: 'ミニマル', elegant: 'エレガント' },
    bioCategories: { personal: '個人', creator: 'クリエイター', business: 'ビジネス', minimal: 'ミニマル', aesthetic: 'エモ系' },
    exportScales: { scale2x: '2x Retina', scale3x: '3x Ultra HD' },
    usernameErrors: {
      empty: 'ハンドル名を入力してください', whitespace: '空白は使用できません', 'invalid-characters': '文字・数字・_・- のみ使用可',
      'invalid-limits': '文字数の範囲が無効です', 'too-short': '短すぎます', 'too-long': '長すぎます',
    },
    symbolCategories: {
      stars: '星', arrows: '矢印', hearts: 'ハート', decorative: '装飾', nature: '自然', kaomoji: '顔文字',
      emoji: '絵文字', gaming: 'ゲーム', music: '音楽', weather: '天気', food: 'グルメ', travel: '旅行',
    },
    visualEffects: {
      'cyber-neon': { name: 'サイバーネオン・パルス', description: 'シアン＆パープルの強烈なネオン発光効果' },
      'pure-gold': { name: '純金＆プラチナ', description: '金属的なゴールドの光沢と立体ハイライト' },
      'chrome-titanium': { name: 'リキッドクローム＆チタン', description: '鋭いコントラストの銀色ミラー質感' },
      'magma-fire': { name: 'マグマ＆灼熱の炎', description: '火山の高熱と炎のオーラをまとった質感' },
      'cosmic-nebula': { name: 'ギャラクティック星雲', description: 'インディゴ・深紫・空色の天体グラデーション' },
      'emerald-acid': { name: 'エメラルド＆マトリックス', description: '鮮やかな蛍光グリーンとミントの発光' },
      'synthwave-sunset': { name: '80s シンセウェーブ夕陽', description: 'レトロなフューシャと夕焼けオレンジ' },
      'holographic-glitch': { name: 'クロマティック・ホログラム', description: 'シアン＆マゼンタのRGBグリッチ分離効果' },
    },
    textures: {
      'carbon-weave': 'カーボンファイバー織り', 'molten-magma': '溶岩マグマ脈', 'cosmic-nebula-texture': '天の川スターダスト',
      'brushed-gold': 'ブラッシュド金箔', 'iridescent-pearl': '虹色パールホロ', 'matrix-rain': 'サイバー二進コード',
    },
    colorPresets: {
      'electric-cyan': 'エレクトリックシアン', 'royal-gold': 'ロイヤルゴールド', 'crimson-ember': 'クリムゾン熾火',
      'emerald-matrix': 'エメラルドマトリックス', 'sakura-velvet': '桜ベルベット', 'editorial-ink': 'エディトリアルインク',
    },
    unicodeStyles: {
      'bold-sans': 'ボールドサンズ・モダン', 'bold-serif': 'ボールドセリフ・クラシック', 'italic-serif': 'イタリックセリフ',
      'italic-sans': 'イタリックサンズ', 'bold-sans-italic': 'ボールドイタリック・サンズ', 'bold-italic': 'ボールドイタリック',
      script: 'カリグラフィ筆記体', 'bold-script': '太字カリグラフィ', fraktur: 'ゴシック・フラクトゥール',
      'bold-fraktur': 'ヘヴィダークゴシック', 'double-struck': '黒板太字（二重線）', monospace: '等幅コードフォント',
      'small-caps': 'スモールキャップス', circled: '丸囲み文字', squared: '四角囲み文字',
      strikethrough: '取り消し線', underline: '二重下線', superscript: '上付き文字',
      subscript: '下付き文字', 'thin-spaced': '細幅スペース', vaporwave: 'ヴェイパーウェイヴ全角',
      inverted: '上下反転テキスト', 'wings-royal': '王家の翼エンブレム', 'sword-shield': 'サイバー騎士の双剣',
      'star-burst': 'コズミック星座', 'gamer-biohazard': 'ゲーマー危険タグ', 'japanese-brackets': '墨付き括弧フォーカス',
    },
    fontNames: {
      sans: '01 · モダンサンズ', serif: '02 · クラシックセリフ', mono: '03 · 等幅フォント', display: '04 · インパクト見出し',
      cursive: '05 · カリグラフィ', futura: '12 · ジオメトリック', rounded: '13 · 丸ゴシック系', narrow: '14 · コンデンス',
      georgia: '15 · ジョージア誌面', rockwell: '21 · スラブセリフ', zapf: '28 · 装飾筆記体',
      fantasy: '29 · ファンタジー', emoji: '30 · 絵文字対応', math: '31 · 数学・記号',
      cjk: '32 · CJK フォールバック', arabic: '33 · アラビア語代替', devanagari: '34 · インド文字代替', symbol: '35 · 記号代替',
    },
  },
  ko: {
    presets: { minimal: '미니멀', royal: '로열', cyber: '사이버', gothic: '고딕', cosmic: '코스믹', gaming: '게이밍' },
    unicodeCategories: { formal: '포멀', creative: '크리에이티브', gothic: '고딕', symbols: '기호', fun: '재미' },
    usernameStyles: { gaming: '게이밍', fantasy: '판타지', minimal: '미니멀', elegant: '엘레강스' },
    bioCategories: { personal: '개인', creator: '크리에이터', business: '비즈니스', minimal: '미니멀', aesthetic: '감성' },
    exportScales: { scale2x: '2x 레티나', scale3x: '3x 울트라 HD' },
    usernameErrors: {
      empty: '핸들을 입력해 주세요', whitespace: '공백은 허용되지 않습니다', 'invalid-characters': '문자, 숫자, _, -만 사용 가능',
      'invalid-limits': '길이 제한이 올바르지 않습니다', 'too-short': '너무 짧음', 'too-long': '너무 김',
    },
    symbolCategories: {
      stars: '별', arrows: '화살표', hearts: '하트', decorative: '장식', nature: '자연', kaomoji: '이모티콘',
      emoji: '이모지', gaming: '게임', music: '음악', weather: '날씨', food: '음식', travel: '여행',
    },
    visualEffects: {
      'cyber-neon': { name: '사이버 네온 펄스', description: '강렬한 시안 & 퍼플 네온 발광 효과' },
      'pure-gold': { name: '순금 & 플래티넘', description: '금속성 골드 광택과 입체 하이라이트' },
      'chrome-titanium': { name: '리퀴드 크롬 & 티타늄', description: '날카로운 대비의 실버 미러 질감' },
      'magma-fire': { name: '마그마 & 작열의 불꽃', description: '화산의 열기와 불꽃 오라 효과' },
      'cosmic-nebula': { name: '은하 성운', description: '인디고, 딥 바이올렛, 하늘색 천체 그라데이션' },
      'emerald-acid': { name: '에메랄드 & 매트릭스', description: '선명한 형광 그린과 아스트랄 민트 발광' },
      'synthwave-sunset': { name: '신스웨이브 80s 노을', description: '레트로 퓨시아와 석양 오렌지 분위기' },
      'holographic-glitch': { name: '크로마틱 홀로그램', description: '시안 & 마젠타 경계의 RGB 스펙트럼 분리' },
    },
    textures: {
      'carbon-weave': '카본 파이버 직조', 'molten-magma': '용암 마그마 결', 'cosmic-nebula-texture': '천체 별빛 먼지',
      'brushed-gold': '브러시드 금박', 'iridescent-pearl': '무지개 진주 홀로', 'matrix-rain': '사이버 이진 코드',
    },
    colorPresets: {
      'electric-cyan': '일렉트릭 시안', 'royal-gold': '로열 골드', 'crimson-ember': '크림슨 엠버',
      'emerald-matrix': '에메랄드 매트릭스', 'sakura-velvet': '사쿠라 벨벳', 'editorial-ink': '에디토리얼 잉크',
    },
    unicodeStyles: {
      'bold-sans': '볼드 산스 모던', 'bold-serif': '볼드 세리프 클래식', 'italic-serif': '이탤릭 세리프',
      'italic-sans': '이탤릭 산스 다이내믹', 'bold-sans-italic': '볼드 이탤릭 산스', 'bold-italic': '볼드 이탤릭 임팩트',
      script: '캘리그라피 필기체', 'bold-script': '굵은 캘리그라피', fraktur: '고딕 프락투어',
      'bold-fraktur': '헤비 다크 고딕', 'double-struck': '이중선 칠판체', monospace: '고정폭 코드',
      'small-caps': '작은 대문자', circled: '원형 문자', squared: '사각 박스 문자',
      strikethrough: '취소선', underline: '이중 밑줄', superscript: '위 첨자',
      subscript: '아래 첨자', 'thin-spaced': '얇은 자간', vaporwave: '베이퍼웨이브 전각',
      inverted: '상하 반전', 'wings-royal': '왕실의 날개', 'sword-shield': '사이버 기사의 검',
      'star-burst': '코스믹 별자리', 'gamer-biohazard': '게이머 위험 태그', 'japanese-brackets': '일본식 괄호 박스',
    },
    fontNames: {
      sans: '01 · 모던 산스', serif: '02 · 클래식 세리프', mono: '03 · 고정폭', display: '04 · 임팩트 디스플레이',
      cursive: '05 · 캘리그라피', futura: '12 · 기하학적', rounded: '13 · 둥근 서체', narrow: '14 · 좁은 폭',
      georgia: '15 · 조지아 에디토리얼', rockwell: '21 · 슬랩 세리프', zapf: '28 · 장식 스크립트',
      fantasy: '29 · 판타지', emoji: '30 · 이모지 지원', math: '31 · 수학 및 기호',
      cjk: '32 · CJK 대체 글꼴', arabic: '33 · 아랍어 대체', devanagari: '34 · 인도 문자 대체', symbol: '35 · 기호 대체',
    },
  },
  zh: {
    presets: { minimal: '极简', royal: '皇家', cyber: '赛博', gothic: '哥特', cosmic: '宇宙', gaming: '游戏' },
    unicodeCategories: { formal: '正式', creative: '创意', gothic: '哥特', symbols: '符号', fun: '趣味' },
    usernameStyles: { gaming: '游戏', fantasy: '奇幻', minimal: '极简', elegant: '优雅' },
    bioCategories: { personal: '个人', creator: '创作者', business: '商业', minimal: '极简', aesthetic: '美学' },
    exportScales: { scale2x: '2x 高清', scale3x: '3x 超高清' },
    usernameErrors: {
      empty: '需要输入用户名', whitespace: '不允许包含空格', 'invalid-characters': '仅支持字母、数字、_ 和 -',
      'invalid-limits': '长度限制无效', 'too-short': '太短', 'too-long': '太长',
    },
    symbolCategories: {
      stars: '星辰', arrows: '箭头', hearts: '爱心', decorative: '装饰', nature: '自然', kaomoji: '颜文字',
      emoji: '表情', gaming: '游戏', music: '音乐', weather: '天气', food: '美食', travel: '旅行',
    },
    visualEffects: {
      'cyber-neon': { name: '赛博霓虹脉冲', description: '强烈青色与紫罗兰霓虹发光效果' },
      'pure-gold': { name: '纯金与铂金', description: '金属质感金色高光与精致浮雕' },
      'chrome-titanium': { name: '液态铬与钛金', description: '锐利金属对比度的银色镜面效果' },
      'magma-fire': { name: '熔岩与烈焰', description: '火山炽热光晕与火焰质感' },
      'cosmic-nebula': { name: '星系星云', description: '靛蓝、深紫与天蓝的星际渐变' },
      'emerald-acid': { name: '翡翠与矩阵', description: '荧光亮绿与星辰薄荷发光效果' },
      'synthwave-sunset': { name: '80年代合成波落日', description: '复古品红与日落橙光氛围' },
      'holographic-glitch': { name: '全息色差故障', description: '青色与洋红边缘的 RGB 分离质感' },
    },
    textures: {
      'carbon-weave': '碳纤维编织', 'molten-magma': '炽热熔岩脉', 'cosmic-nebula-texture': '天体星尘',
      'brushed-gold': '拉丝金箔', 'iridescent-pearl': '幻彩珍珠全息', 'matrix-rain': '赛博二进制代码',
    },
    colorPresets: {
      'electric-cyan': '电光青', 'royal-gold': '皇家金', 'crimson-ember': '绯红余烬',
      'emerald-matrix': '翡翠矩阵', 'sakura-velvet': '樱花天鹅绒', 'editorial-ink': '刊物墨黑',
    },
    unicodeStyles: {
      'bold-sans': '现代粗无衬线', 'bold-serif': '经典粗衬线', 'italic-serif': '刊物斜体衬线',
      'italic-sans': '动感斜体无衬线', 'bold-sans-italic': '粗斜体无衬线', 'bold-italic': '醒目粗斜体',
      script: '花体手写体', 'bold-script': '加粗手写体', fraktur: '哥特尖角体',
      'bold-fraktur': '暗黑重哥特', 'double-struck': '双线黑板体', monospace: '等宽代码体',
      'small-caps': '小型大写字母', circled: '圆圈字母', squared: '方框字母',
      strikethrough: '删除线', underline: '双下划线', superscript: '上标字体',
      subscript: '下标字体', 'thin-spaced': '细微间距', vaporwave: '蒸汽波全角',
      inverted: '上下翻转', 'wings-royal': '皇家羽翼徽章', 'sword-shield': '赛博骑士双刃',
      'star-burst': '宇宙星座', 'gamer-biohazard': '玩家警示徽标', 'japanese-brackets': '日式焦点方括号',
    },
    fontNames: {
      sans: '01 · 现代无衬线', serif: '02 · 经典衬线', mono: '03 · 等宽字体', display: '04 · 醒目标题体',
      cursive: '05 · 书法手写', futura: '12 · 几何体', rounded: '13 · 圆润体', narrow: '14 · 窄体',
      georgia: '15 · Georgia 刊物体', rockwell: '21 · 粗衬线体', zapf: '28 · 装饰花体',
      fantasy: '29 · 奇幻字体', emoji: '30 · 表情符号友好', math: '31 · 数学与符号',
      cjk: '32 · 中日韩备用', arabic: '33 · 阿拉伯文备用', devanagari: '34 · 印地文备用', symbol: '35 · 符号备用',
    },
  },
  ru: {
    presets: { minimal: 'Минимал', royal: 'Королевский', cyber: 'Кибер', gothic: 'Готика', cosmic: 'Космос', gaming: 'Гейминг' },
    unicodeCategories: { formal: 'Строгий', creative: 'Креативный', gothic: 'Готика', symbols: 'Символы', fun: 'Весёлый' },
    usernameStyles: { gaming: 'Гейминг', fantasy: 'Фэнтези', minimal: 'Минимал', elegant: 'Элегантный' },
    bioCategories: { personal: 'Личное', creator: 'Автор', business: 'Бизнес', minimal: 'Минимал', aesthetic: 'Эстетика' },
    exportScales: { scale2x: '2x Retina', scale3x: '3x Ultra HD' },
    usernameErrors: {
      empty: 'Укажите никнейм', whitespace: 'Пробелы не допускаются', 'invalid-characters': 'Только буквы, цифры, _ и -',
      'invalid-limits': 'Неверные ограничения длины', 'too-short': 'Слишком короткий', 'too-long': 'Слишком длинный',
    },
    symbolCategories: {
      stars: 'Звёзды', arrows: 'Стрелки', hearts: 'Сердца', decorative: 'Декор', nature: 'Природа', kaomoji: 'Каомодзи',
      emoji: 'Эмодзи', gaming: 'Игры', music: 'Музыка', weather: 'Погода', food: 'Еда', travel: 'Путешествия',
    },
    visualEffects: {
      'cyber-neon': { name: 'Кибер Неон Пульс', description: 'Яркое неоновое свечение в циане и фиолетовом' },
      'pure-gold': { name: 'Чистое Золото и Платина', description: 'Металлические золотые блики и благородный глянец' },
      'chrome-titanium': { name: 'Хром и Жидкий Титан', description: 'Серебряное зеркало с чётким контрастом' },
      'magma-fire': { name: 'Угли и Магма', description: 'Раскалённый вулканический жар и огненная аура' },
      'cosmic-nebula': { name: 'Галактическая Туманность', description: 'Небесный градиент индиго, фиолетового и лазури' },
      'emerald-acid': { name: 'Изумруд и Матрица', description: 'Флуоресцентное салатово-мятное сияние' },
      'synthwave-sunset': { name: 'Синтвейв 80-х Закат', description: 'Ретро-атмосфера фуксии и заката солнца' },
      'holographic-glitch': { name: 'Хроматическая Голограмма', description: 'Спектральное разделение RGB с цианом и пурпуром' },
    },
    textures: {
      'carbon-weave': 'Карбоновое Плетение', 'molten-magma': 'Расплавленная Магма', 'cosmic-nebula-texture': 'Звёздная Пыль',
      'brushed-gold': 'Матовое Сусальное Золото', 'iridescent-pearl': 'Перламутр Голо', 'matrix-rain': 'Кибер Двоичный Код',
    },
    colorPresets: {
      'electric-cyan': 'Электрический Циан', 'royal-gold': 'Королевское Золото', 'crimson-ember': 'Багровый Жар',
      'emerald-matrix': 'Изумрудная Матрица', 'sakura-velvet': 'Бархат Сакуры', 'editorial-ink': 'Редакционные Чернила',
    },
    unicodeStyles: {
      'bold-sans': 'Жирный Гротеск Модерн', 'bold-serif': 'Жирная Антиква Классика', 'italic-serif': 'Курсивная Антиква',
      'italic-sans': 'Динамичный Курсив Гротеск', 'bold-sans-italic': 'Жирный Курсив Гротеск', 'bold-italic': 'Жирный Курсив Импакт',
      script: 'Каллиграфия', 'bold-script': 'Жирная Каллиграфия', fraktur: 'Готика Фрактура',
      'bold-fraktur': 'Тяжёлая Тёмная Готика', 'double-struck': 'Двойной Контур', monospace: 'Моноширинный Код',
      'small-caps': 'Капитель', circled: 'Буквы в Кружках', squared: 'Буквы в Квадратах',
      strikethrough: 'Зачёркнутый', underline: 'Двойное Подчёркивание', superscript: 'Надстрочный',
      subscript: 'Подстрочный', 'thin-spaced': 'Тонкая Разрядка', vaporwave: 'Vaporwave Полная Ширина',
      inverted: 'Вверх Ногами', 'wings-royal': 'Королевские Крылья', 'sword-shield': 'Клинки Киберрыцаря',
      'star-burst': 'Космическое Созвездие', 'gamer-biohazard': 'Геймерский Тег Опасности', 'japanese-brackets': 'Японская Рамка',
    },
    fontNames: {
      sans: '01 · Современный Sans', serif: '02 · Классический Serif', mono: '03 · Моноширинный', display: '04 · Impact Заголовок',
      cursive: '05 · Каллиграфия', futura: '12 · Геометрический', rounded: '13 · Скруглённый', narrow: '14 · Узкий',
      georgia: '15 · Georgia Редакционный', rockwell: '21 · Брусковый Serif', zapf: '28 · Декоративный Рукописный',
      fantasy: '29 · Фэнтези', emoji: '30 · Поддержка Эмодзи', math: '31 · Математика и Символы',
      cjk: '32 · Запасной CJK', arabic: '33 · Запасной Арабский', devanagari: '34 · Запасной Индийский', symbol: '35 · Запасной Символов',
    },
  },
};

const ALL_BUNDLES: Record<string, CreativeStudioCatalogBundle> = {
  ...CORE_BUNDLES,
  ...CREATIVE_STUDIO_CATALOG_EXTRA,
};

export function getCreativeStudioCatalogBundle(language: string): CreativeStudioCatalogBundle {
  const key = canonicalLanguage(resolveCanonicalLocale(language));
  return ALL_BUNDLES[key] || EN_BUNDLE;
}

export function getLocalizedVisualEffectName(effectId: string, language: string, fallback: string): string {
  return getCreativeStudioCatalogBundle(language).visualEffects[effectId]?.name ?? fallback;
}

export function getLocalizedVisualEffectDescription(effectId: string, language: string, fallback: string): string {
  return getCreativeStudioCatalogBundle(language).visualEffects[effectId]?.description ?? fallback;
}

export function getLocalizedTextureFillName(textureId: string, language: string, fallback: string): string {
  return getCreativeStudioCatalogBundle(language).textures[textureId] ?? fallback;
}

export function getLocalizedColorPresetName(presetId: string, language: string, fallback: string): string {
  return getCreativeStudioCatalogBundle(language).colorPresets[presetId] ?? fallback;
}

export function getLocalizedUnicodeStyleName(styleId: string, language: string, fallback: string): string {
  return getCreativeStudioCatalogBundle(language).unicodeStyles[styleId] ?? fallback;
}

export function getLocalizedSymbolCategoryLabel(
  category: CreativeStudioCatalogBundle['symbolCategories'] extends Record<infer K, string> ? K : string,
  language: string
): string {
  const map = getCreativeStudioCatalogBundle(language).symbolCategories as Record<string, string>;
  return map[category] ?? category;
}

export function getLocalizedFontOptionLabel(fontId: string, language: string, fallback: string): string {
  return getCreativeStudioCatalogBundle(language).fontNames[fontId] ?? fallback;
}

export function getLocalizedUsernameValidationErrors(errors: string[], language: string): string[] {
  const errMap = getCreativeStudioCatalogBundle(language).usernameErrors as Record<string, string>;
  return errors.map((code) => errMap[code] ?? code);
}
