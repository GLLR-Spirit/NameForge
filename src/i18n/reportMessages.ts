import { canonicalLanguage, resolveCanonicalLocale } from './localeRegistry';
import { REPORT_MESSAGES_EXTRA } from './reportMessagesExtra';

export type ScriptClassKey =
  | 'latin'
  | 'arabic'
  | 'hebrew'
  | 'cyrillic'
  | 'greek'
  | 'devanagari'
  | 'bengali'
  | 'thai'
  | 'hangul'
  | 'hiragana'
  | 'katakana'
  | 'han'
  | 'other';

export interface ReportMessages {
  scriptClasses: Record<ScriptClassKey, string>;
  arabic: {
    noHarakat: string;
    withHarakat: string;
    mixedScript: string;
    transliterated: string;
  };
  japanese: {
    attested: string;
    animeCreative: string;
    inspired: string;
    kanjiNote: string;
    katakanaNote: string;
    hiraganaNote: string;
  };
  thematicUniverses: {
    business: [string, string, string];
    innovation: [string, string, string];
    anime: [string, string, string];
    personal: [string, string, string];
    fantasy: [string, string, string];
    creative: [string, string, string];
  };
  audiences: {
    business: [string, string, string];
    innovation: [string, string];
    fantasy: [string, string];
    creative: [string, string];
  };
  fonts: {
    arabic: [string, string, string];
    cjk: [string, string, string];
    hangul: [string, string];
    cyrillicGreek: [string, string];
    indicThai: [string, string];
    latin: [string, string, string];
  };
  presets: {
    primary: string;
    minimal: string;
    mono: string;
  };
  pronunciation: {
    arabicUnvocalized: string;
    kanji: string;
    latinCluster: string;
    latinVowel: string;
    regularMora: string;
    uncalibrated: string;
  };
  risks: {
    mixedScripts: string;
    trademarkMatch: string;
  };
  morphology: {
    compound: string;
    diacritics: string;
    singleCompact: string;
  };
  transliteration: {
    nonLatin: string;
    latinTranslit: string;
  };
  readability: {
    compact: string;
    extended: string;
    longWarning: string;
  };
  criteria: {
    scriptExact: string;
    scriptDeviation: string;
    hygieneOk: string;
    hygieneIssue: string;
    pronunciationEst: string;
    pronunciationNone: string;
    memorability: string;
    distMeasured: string;
    distUnmeasured: string;
    categoryManual: string;
    categoryPending: string;
    naturalManual: string;
    naturalAttested: string;
    naturalPending: string;
    culturalMatch: string;
    culturalClear: string;
    brandPotential: string;
  };
  overallCompositeNote: string;
  soundIdentity: {
    easy: string;
    distinct: string;
  };
  weaknesses: {
    longFormat: string;
    mixedScripts: string;
    trademarkMatch: string;
    arabicNoHarakat: string;
    kanjiReading: string;
  };
  positives: {
    styleAligned: string;
    cleanUnicode: string;
    easyPronunciation: string;
    uniqueInBatch: string;
  };
  colorIntentions: {
    primary: string;
    secondary: string;
    surface: string;
    accent: string;
  };
  improvements: {
    tryShort: string;
    unifyScript: string;
    addArabicGuide: string;
    testAloud: string;
  };
  variationRationales: {
    short: string;
    username: string;
    altSpelling: string;
  };
  exportText: {
    categoryStyle: string;
    targetLanguage: string;
    scripts: string;
    note: string;
    origin: string;
    meaning: string;
    reading: string;
    slogan: string;
  };
  comparisonObs: {
    lengthSpan: string;
    hasWarnings: string;
  };
}

const EN_REPORT_MESSAGES: ReportMessages = {
  scriptClasses: {
    latin: 'Alphabet (Latin)',
    arabic: 'Abjad (Arabic script)',
    hebrew: 'Abjad (Hebrew script)',
    cyrillic: 'Alphabet (Cyrillic)',
    greek: 'Alphabet (Greek)',
    devanagari: 'Abugida (Devanagari)',
    bengali: 'Abugida (Bengali)',
    thai: 'Abugida (Thai script)',
    hangul: 'Featural syllabic (Hangul)',
    hiragana: 'Moraic syllabary (Hiragana)',
    katakana: 'Moraic syllabary (Katakana)',
    han: 'Logographic / Morphosyllabic (Han/Kanji)',
    other: 'Mixed or common symbols',
  },
  arabic: {
    noHarakat: 'Arabic text without harakat (short vowel marks): exact vocalization depends on lexical familiarity rather than spelling alone.',
    withHarakat: 'Arabic vowel diacritics detected ({count}), aiding phonetic reading clarity.',
    mixedScript: 'Both Arabic and Latin characters appear in the same name; confirm bidirectional mixed-script styling is intentional.',
    transliterated: 'Latinized or transliterated form used with an Arabic target context; native Arabic speaker confirmation is recommended.',
  },
  japanese: {
    attested: 'Attested Japanese form from the reference directory (distinct from fictional anime coinage).',
    animeCreative: 'Creative anime or fiction styling: may use katakana or romaji resonance rather than traditional civic naming.',
    inspired: 'Locally composed Japanese-inspired pattern; kanji reading and cultural nuance require human validation.',
    kanjiNote: 'Contains {count} kanji character(s): exact reading (on\'yomi / kun\'yomi) depends on naming context without furigana.',
    katakanaNote: '{count} katakana character(s), idiomatic for stylized, foreign-origin, or fictional naming.',
    hiraganaNote: '{count} hiragana character(s) providing regular moraic reading.',
  },
  thematicUniverses: {
    business: ['Brand & product identity', 'Digital & commercial positioning', 'Studio or product line naming'],
    innovation: ['Science fiction & speculative tech', 'Software systems & innovation projects', 'Futuristic games and worldbuilding'],
    anime: ['Anime & manga storytelling', 'Action or stylized character arcs', 'Pseudonyms and visual creative projects'],
    personal: ['Personal or literary naming', 'Realistic character profiles', 'Contemporary or historical narratives'],
    fantasy: ['Fantasy fiction & tabletop RPGs', 'Worldbuilding, realms, and factions', 'Narrative campaigns and game lore'],
    creative: ['Editorial & creative projects', 'Games, storytelling, and digital identities', 'Concept naming'],
  },
  audiences: {
    business: ['Founders, startups, and creative studios', 'Product and brand teams', 'Digital product builders'],
    innovation: ['Builders, engineers, and sci-fi writers', 'Tech teams and game studios'],
    fantasy: ['Authors, game masters, and RPG players', 'Worldbuilders and indie game creators'],
    creative: ['Content creators, writers, and designers', 'Creative communities and independent projects'],
  },
  fonts: {
    arabic: ['Noto Naskh Arabic / Amiri (classical editorial)', 'IBM Plex Sans Arabic / Cairo (modern geometric)', 'Noto Kufi Arabic (structured display)'],
    cjk: ['Noto Sans CJK / Hiragino Kaku (digital clarity)', 'Shippori Mincho / Noto Serif CJK (editorial serif)', 'M PLUS Rounded (friendly modern)'],
    hangul: ['Pretendard / Noto Sans KR (modern UI sans)', 'Nanum Myeongjo / Noto Serif KR (editorial serif)'],
    cyrillicGreek: ['Plus Jakarta Sans / Manrope (clean extended glyph coverage)', 'Cormorant Garamond / PT Serif (literary serif)'],
    indicThai: ['Noto Sans / Kohinoor (clean conjunct rendering)', 'Tiro / Noto Serif (refined editorial)'],
    latin: ['Plus Jakarta Sans / Outfit (clean geometric sans)', 'Cormorant Garamond / Fraunces (editorial character serif)', 'JetBrains Mono / IBM Plex Mono (structured technical)'],
  },
  presets: {
    primary: 'Recommended baseline palette and typography matched to this category.',
    minimal: 'High-legibility editorial presentation on a clean light canvas.',
    mono: 'Technical high-contrast layout suited for software and digital interfaces.',
  },
  pronunciation: {
    arabicUnvocalized: 'Unvocalized Arabic script: mechanical pronunciation estimation is withheld without vowel marks.',
    kanji: 'Contains kanji: spoken reading depends on intended kanji reading rather than letter rules.',
    latinCluster: 'Dense consonant cluster(s) ({clusters}) may slow rapid spoken articulation.',
    latinVowel: '{ratio}% Latin vowel ratio across ~{syllables} estimated rhythmic unit(s).',
    regularMora: 'Regular phonetic cadence across {count} syllabic/moraic unit(s).',
    uncalibrated: 'Automated phonetic heuristics are not calibrated for this script; spoken human review is advised.',
  },
  risks: {
    mixedScripts: 'Mixed writing systems detected: verify visual consistency and avoid unintended homoglyph confusion.',
    trademarkMatch: 'Lexical proximity detected against known mark "{term}" in local preliminary screening.',
  },
  morphology: {
    compound: 'Compound structure containing {count} word/token separator(s).',
    diacritics: 'Includes {count} diacritical mark(s): verify fallback behavior in URLs, forms, and plain ASCII systems.',
    singleCompact: 'Single compact orthography without separators or multi-mark diacritics.',
  },
  transliteration: {
    nonLatin: 'Non-Latin script: consider defining a consistent Latin romanization for cross-border domains or handles.',
    latinTranslit: 'Adapted via transliteration; verify preferred spelling conventions in the target language.',
  },
  readability: {
    compact: 'Compact length ({count} letters) supporting quick visual scanning.',
    extended: '{count}-letter span: confirm visual wrapping across narrow mobile cards and headers.',
    longWarning: 'Extended character length; verify UI truncation.',
  },
  criteria: {
    scriptExact: 'All observed letters align with the expected writing system.',
    scriptDeviation: 'Script deviation or transliteration detected relative to the target language.',
    hygieneOk: 'No control characters, broken UTF-16 sequences, or template leaks detected.',
    hygieneIssue: 'Technical text anomalies or excessive character runs reduced hygiene.',
    pronunciationEst: 'Structural estimate derived from vowel/consonant cadence or moraic rhythm (verify spoken aloud).',
    pronunciationNone: 'Cannot be estimated reliably without explicit vowel marks or native lexical context.',
    memorability: 'Heuristic estimate based purely on compactness, low symbol noise, and structural clarity — not recall testing.',
    distMeasured: 'Compared strictly against peer names in the current batch (not an external uniqueness search).',
    distUnmeasured: 'Requires peer candidates in a batch to calculate relative distinctiveness.',
    categoryManual: 'Derived directly from your manual category fit rating.',
    categoryPending: 'Alignment with "{category}" depends on your project brief and remains pending human judgment.',
    naturalManual: 'Reflects your manual evaluation rating ({rating}/5).',
    naturalAttested: 'Attested personal name from reference corpus; still verify regional usage tone.',
    naturalPending: 'Offline software cannot certify native idiomaticity; review with a fluent speaker is pending.',
    culturalMatch: 'Resembles known mark "{term}" in local screen. Cultural and legal clearance required.',
    culturalClear: 'No conflict found in the limited local risk list; real cultural resonance and slang checks remain pending native review.',
    brandPotential: 'Structural brand portability estimate (length, typography cleanliness, basic local mark check). Does NOT verify domain or official trademark availability.',
  },
  overallCompositeNote: '{measured} locally measured criteria, {estimated} structural estimates, {pending} awaiting human or external review.',
  soundIdentity: {
    easy: 'Creative impression: crisp, approachable cadence suited for clear recall within "{category}".',
    distinct: 'Creative impression: distinctive cadence whose exact tone depends on spoken delivery in your target context.',
  },
  weaknesses: {
    longFormat: 'Relatively long for compact badges, app icons, or short handle limits.',
    mixedScripts: 'Mixed scripts may create keyboard input friction across different locales.',
    trademarkMatch: 'Potential confusion with known trademark "{term}".',
    arabicNoHarakat: 'Unvocalized Arabic spelling allows multiple possible short-vowel readings.',
    kanjiReading: 'Kanji pronunciation is not self-evident without furigana annotation.',
  },
  positives: {
    styleAligned: 'Stylistically aligned with "{style}" under {category}.',
    cleanUnicode: 'Clean Unicode encoding suitable for cross-platform copy and export.',
    easyPronunciation: 'Estimated spoken cadence appears straightforward at first glance.',
    uniqueInBatch: 'Unique within the current generated candidate batch.',
  },
  colorIntentions: {
    primary: 'Primary anchor for wordmarks, headlines, and core framing',
    secondary: 'Supporting tone for secondary sections and visual depth',
    surface: 'Canvas surface ensuring accessible foreground legibility',
    accent: 'Focused highlight tone for interactive cues and emblems',
  },
  improvements: {
    tryShort: 'Consider a compact variant such as "{variant}" for narrow UI spaces.',
    unifyScript: 'Consolidate characters into a single writing system if universal legibility is required.',
    addArabicGuide: 'Pair the name with vocalized guidance or Latin romanization for non-Arabic speakers.',
    testAloud: 'Test spoken rhythm in a natural sentence and verify legibility on both light and dark backgrounds.',
  },
  variationRationales: {
    short: 'Compact option for mobile headers and square marks',
    username: 'Normalized format suited for social handles',
    altSpelling: 'Alternate spelling option for availability testing',
  },
  exportText: {
    categoryStyle: 'Category / Style',
    targetLanguage: 'Target language',
    scripts: 'Scripts',
    note: 'Note',
    origin: 'Origin',
    meaning: 'Meaning',
    reading: 'Reading',
    slogan: 'Slogan',
  },
  comparisonObs: {
    lengthSpan: 'Letter lengths span from {min} to {max} characters.',
    hasWarnings: 'At least one option carries a script, pronunciation, or mark-proximity note worth reviewing.',
  },
};

const FR_REPORT_MESSAGES: ReportMessages = {
  scriptClasses: {
    latin: 'Alphabet (latin)',
    arabic: 'Abjad (écriture arabe)',
    hebrew: 'Abjad (écriture hébraïque)',
    cyrillic: 'Alphabet (cyrillique)',
    greek: 'Alphabet (grec)',
    devanagari: 'Alphasyllabaire (dévanâgarî)',
    bengali: 'Alphasyllabaire (bengali)',
    thai: 'Alphasyllabaire (thaï)',
    hangul: 'Syllabaire featural (hangeul)',
    hiragana: 'Syllabaire moraïque (hiragana)',
    katakana: 'Syllabaire moraïque (katakana)',
    han: 'Logographique (Han / Kanji)',
    other: 'Symboles communs ou mixtes',
  },
  arabic: {
    noHarakat: 'Écriture arabe sans harakat (voyelles brèves) : la prononciation exacte dépend de l’usage lexical et ne peut pas être déduite avec certitude de la seule graphie.',
    withHarakat: 'Voyelles diacritiques arabes détectées ({count}) facilitant la lecture phonétique.',
    mixedScript: 'Présence simultanée de caractères arabes et latins : vérifiez que cette insertion bidirectionnelle est volontaire.',
    transliterated: 'Nom translittéré ou latinisé pour un contexte arabe : une vérification par un locuteur arabophone est conseillée.',
  },
  japanese: {
    attested: 'Forme japonaise attestée issue du répertoire de référence (distincte d’un néologisme d’anime).',
    animeCreative: 'Création stylistique d’inspiration anime/fiction : peut adopter des sonorités katakana ou romaji sans prétendre à l’état civil japonais.',
    inspired: 'Nom d’inspiration japonaise généré localement ; la lecture des kanji et la pertinence culturelle exigent une relecture humaine.',
    kanjiNote: 'Contient {count} kanji : la lecture exacte (on’yomi / kun’yomi) dépend du contexte et ne peut pas être garantie sans furigana.',
    katakanaNote: '{count} caractère(s) katakana (registre courant pour les noms stylisés, d’emprunt ou de fiction).',
    hiraganaNote: '{count} caractère(s) hiragana offrant une lecture syllabique régulière en mores.',
  },
  thematicUniverses: {
    business: ['Identité de marque & produit', 'Positionnement commercial et digital', 'Architecture de gamme ou studio'],
    innovation: ['Science-fiction & univers technologiques', 'Systèmes innovants et projets numériques', 'Littérature spéculative et jeux futuristes'],
    anime: ['Fiction anime & manga', 'Arcs narratifs d’action ou de fantasy stylisée', 'Personnages, pseudonymes et créations visuelles'],
    personal: ['Nommage personnel ou littéraire', 'Fiches de personnages réalistes', 'Récits contemporains ou historiques'],
    fantasy: ['Littérature et jeux de rôle fantasy', 'Construction d’univers et factions', 'Campagnes narratives et JDR'],
    creative: ['Création éditoriale et artistique', 'Projets numériques, jeux et récits', 'Identités conceptuelles'],
  },
  audiences: {
    business: ['Fondateurs, startups et studios créatifs', 'Équipes produit & marketing', 'Porteurs de projets numériques'],
    innovation: ['Développeurs, chercheurs et créateurs sci-fi', 'Équipes tech et studios de jeu vidéo'],
    fantasy: ['Auteurs, maîtres du jeu et joueurs JDR', 'Concepteurs d’univers et créateurs indépendants'],
    creative: ['Créateurs de contenu, auteurs et designers', 'Communautés créatives et projets indépendants'],
  },
  fonts: {
    arabic: ['Noto Naskh Arabic / Amiri (éditorial classique)', 'IBM Plex Sans Arabic / Cairo (moderne géométrique)', 'Noto Kufi Arabic (titres structurés)'],
    cjk: ['Noto Sans JP / Hiragino Kaku (clarté numérique)', 'Shippori Mincho / Noto Serif JP (éditorial)', 'M PLUS Rounded (moderne accessible)'],
    hangul: ['Pretendard / Noto Sans KR (interface moderne)', 'Nanum Myeongjo / Noto Serif KR (littéraire)'],
    cyrillicGreek: ['Plus Jakarta Sans / Manrope (support étendu propre)', 'Cormorant Garamond / PT Serif (littéraire & historique)'],
    indicThai: ['Noto Sans / Kohinoor (lisibilité des ligatures)', 'Tiro / Noto Serif (édition soignée)'],
    latin: ['Plus Jakarta Sans / Outfit (sans-serif géométrique moderne)', 'Cormorant Garamond / Fraunces (sérif éditorial de caractère)', 'JetBrains Mono / IBM Plex Mono (signature technique)'],
  },
  presets: {
    primary: 'Direction recommandée alignée sur l’archétype de la catégorie.',
    minimal: 'Présentation sobre à fort contraste éditorial sur fond clair.',
    mono: 'Système technique sombre orienté interfaces, code et médias numériques.',
  },
  pronunciation: {
    arabicUnvocalized: 'Graphie consonantique non vocalisée : impossible d’estimer mécaniquement la prononciation exacte.',
    kanji: 'Présence de kanji : la lecture dépend de l’usage choisi et requiert une confirmation humaine.',
    latinCluster: 'Groupe(s) consonantique(s) dense(s) ({clusters}) pouvant demander une articulation plus appuyée.',
    latinVowel: 'Équilibre vocalique latin de {ratio}% sur {syllables} unité(s) rythmique(s) estimée(s).',
    regularMora: 'Structure phonétique régulière en {count} unité(s) syllabique(s)/moraïque(s).',
    uncalibrated: 'Évaluation phonétique automatique non calibrée pour ce système d’écriture ; test oral recommandé.',
  },
  risks: {
    mixedScripts: 'Systèmes d’écriture mélangés : risque d’incohérence typographique ou d’homoglyphes visuels.',
    trademarkMatch: 'Proximité lexicale détectée avec une marque connue (« {term} ») lors du contrôle local préliminaire.',
  },
  morphology: {
    compound: 'Structure composée avec {count} séparateur(s) (espace, tiret ou apostrophe).',
    diacritics: 'Contient {count} signe(s) diacritique(s) : vérifier la conservation dans les URL, formulaires et exports ASCII.',
    singleCompact: 'Graphie d’un seul tenant sans séparateur ni diacritique complexe.',
  },
  transliteration: {
    nonLatin: 'Nom hors alphabet latin : prévoir une transcription romanisée cohérente pour les contextes internationaux.',
    latinTranslit: 'Adapté par translittération vers l’alphabet de travail ; vérifier l’orthographe naturelle dans la langue cible.',
  },
  readability: {
    compact: 'Longueur compacte ({count} lettres) offrant une lecture visuelle rapide.',
    extended: 'Format de {count} lettres : vérifiez l’encombrement sur mobile, cartes et en-têtes.',
    longWarning: 'Nom long à tester dans des espaces réduits.',
  },
  criteria: {
    scriptExact: 'Tous les caractères détectés correspondent à l’écriture attendue.',
    scriptDeviation: 'Écart d’écriture ou translittération détectée par rapport à la langue cible.',
    hygieneOk: 'Aucun caractère de contrôle, marqueur technique ou défaut Unicode détecté.',
    hygieneIssue: 'Des anomalies techniques ou répétitions excessives ont pénalisé l’hygiène du texte.',
    pronunciationEst: 'Estimation structurelle basée sur l’alternance voyelles/consonnes ou mores (à confirmer à l’oral).',
    pronunciationNone: 'Impossible à estimer de façon fiable sans voyelles explicites ou lecture native.',
    memorability: 'Estimation basée uniquement sur la compacité, l’absence de chiffres/symboles parasites et la structure visuelle.',
    distMeasured: 'Comparé aux autres propositions du lot courant (aucune vérification web/registre externe).',
    distUnmeasured: 'Aucun lot comparatif fourni pour mesurer l’unicité relative.',
    categoryManual: 'Score issu de votre évaluation manuelle d’adéquation.',
    categoryPending: 'La pertinence éditoriale pour « {category} » dépend de votre briefing et reste en attente d’évaluation humaine.',
    naturalManual: 'Alimenté par votre note manuelle ({rating}/5).',
    naturalAttested: 'Prénom attesté issu d’une base documentée ; vérifier toutefois le registre d’usage souhaité.',
    naturalPending: 'Aucun validateur hors-ligne ne peut certifier la naturalité idiomatique : avis d’un locuteur natif requis.',
    culturalMatch: 'Similitude détectée avec une marque connue (« {term} »). Vérification culturelle et juridique indispensable.',
    culturalClear: 'Aucun conflit détecté dans la liste locale limitée ; la sensibilité culturelle réelle exige une revue humaine native.',
    brandPotential: 'Potentiel structurel de marque (portabilité texte, longueur, absence d’ambiguïté de marque évidente). Ne remplace aucune recherche INPI/EUIPO/USPTO ni disponibilité de domaine.',
  },
  overallCompositeNote: '{measured} critère(s) mesuré(s) localement, {estimated} estimé(s), {pending} en attente de validation humaine ou externe.',
  soundIdentity: {
    easy: 'Lecture créative : cadence concise et fluide qui peut évoquer clarté et accessibilité dans un univers « {category} ».',
    distinct: 'Lecture créative : sonorité plus singulière et marquée ; l’impression exacte dépend de la prononciation choisie dans votre contexte.',
  },
  weaknesses: {
    longFormat: 'Format relativement long pour des logos carrés, pseudos courts ou badges compacts.',
    mixedScripts: 'Mélange de systèmes d’écriture pouvant compliquer la saisie clavier sur certains appareils.',
    trademarkMatch: 'Risque de confusion commerciale avec « {term} ».',
    arabicNoHarakat: 'Sans harakat, plusieurs lectures vocaliques peuvent exister.',
    kanjiReading: 'La lecture des kanji n’est pas univoque sans furigana.',
  },
  positives: {
    styleAligned: 'Aligné sur la stylistique « {style} » de la catégorie {category}.',
    cleanUnicode: 'Chaîne Unicode propre et prête pour le copier-coller multi-plateformes.',
    easyPronunciation: 'Structure phonétique estimée accessible à première lecture.',
    uniqueInBatch: 'Distinctif par rapport aux autres noms générés dans ce lot.',
  },
  colorIntentions: {
    primary: 'Ancrage principal des titres, logotypes et éléments clés',
    secondary: 'Soutien graphique pour sous-titres et contrastes doux',
    surface: 'Arrière-plan garantissant le contraste du nom affiché',
    accent: 'Touches d’intention pour repères actifs et détails visuels',
  },
  improvements: {
    tryShort: 'Tester une version raccourcie comme « {variant} » pour les emplacements étroits.',
    unifyScript: 'Unifier le nom dans un seul système d’écriture si vous visez une lisibilité universelle.',
    addArabicGuide: 'Ajouter une vocalisation indicative ou une translittération latine pour le public non arabophone.',
    testAloud: 'Tester le nom à voix haute dans une phrase réelle et sur fond clair/sombre avant validation finale.',
  },
  variationRationales: {
    short: 'Option compacte pour logos carrés ou badges mobiles',
    username: 'Format normalisé prêt pour profil social',
    altSpelling: 'Variante graphique alternative pour tester la disponibilité',
  },
  exportText: {
    categoryStyle: 'Catégorie / Style',
    targetLanguage: 'Langue cible',
    scripts: 'Systèmes d’écriture',
    note: 'Remarque',
    origin: 'Origine',
    meaning: 'Signification',
    reading: 'Lecture',
    slogan: 'Slogan',
  },
  comparisonObs: {
    lengthSpan: 'Longueur comprise entre {min} et {max} lettres.',
    hasWarnings: 'Au moins une option présente un avertissement linguistique ou de similitude à vérifier avant choix final.',
  },
};

const CORE_OTHER_REPORT_MESSAGES: Record<string, ReportMessages> = {
  es: {
    scriptClasses: {
      latin: 'Alfabeto (latino)', arabic: 'Abjad (escritura árabe)', hebrew: 'Abjad (escritura hebrea)',
      cyrillic: 'Alfabeto (cirílico)', greek: 'Alfabeto (griego)', devanagari: 'Abugida (devanagari)',
      bengali: 'Abugida (bengalí)', thai: 'Abugida (escritura tailandesa)', hangul: 'Silábico featural (hangul)',
      hiragana: 'Silabario moraico (hiragana)', katakana: 'Silabario moraico (katakana)', han: 'Logográfico (Han / Kanji)',
      other: 'Símbolos mixtos o comunes',
    },
    arabic: {
      noHarakat: 'Texto árabe sin harakat (vocales cortas): la vocalización exacta depende de la familiaridad léxica más que de la grafía.',
      withHarakat: 'Se detectaron diacríticos vocálicos árabes ({count}), que facilitan la lectura fonética.',
      mixedScript: 'Aparecen caracteres árabes y latinos juntos; confirma que este estilo bidireccional es intencionado.',
      transliterated: 'Forma latinizada o transliterada en un contexto árabe; se recomienda confirmación por hablante nativo.',
    },
    japanese: {
      attested: 'Forma japonesa documentada del repertorio de referencia (distinta de creaciones ficticias de anime).',
      animeCreative: 'Estilo creativo de anime o ficción: puede usar resonancia katakana o romaji en lugar de nombres civiles.',
      inspired: 'Patrón de inspiración japonesa generado localmente; la lectura de kanji y los matices culturales requieren validación humana.',
      kanjiNote: 'Contiene {count} carácter(es) kanji: la lectura exacta (on’yomi / kun’yomi) depende del contexto sin furigana.',
      katakanaNote: '{count} carácter(es) katakana, habitual en nombres estilizados, extranjeros o ficticios.',
      hiraganaNote: '{count} carácter(es) hiragana que ofrecen lectura moraica regular.',
    },
    thematicUniverses: {
      business: ['Identidad de marca y producto', 'Posicionamiento digital y comercial', 'Denominación de estudio o gama'],
      innovation: ['Ciencia ficción y tecnología especulativa', 'Sistemas de software e innovación', 'Juegos futuristas y creación de mundos'],
      anime: ['Narrativa anime y manga', 'Arcos de acción o personajes estilizados', 'Seudónimos y proyectos visuales'],
      personal: ['Nombramiento personal o literario', 'Perfiles de personajes realistas', 'Relatos contemporáneos o históricos'],
      fantasy: ['Ficción fantástica y juegos de rol', 'Creación de mundos, reinos y facciones', 'Campañas narrativas y lore'],
      creative: ['Proyectos editoriales y creativos', 'Juegos, narrativa e identidades digitales', 'Denominación conceptual'],
    },
    audiences: {
      business: ['Fundadores, startups y estudios creativos', 'Equipos de producto y marca', 'Creadores digitales'],
      innovation: ['Desarrolladores, ingenieros y autores sci-fi', 'Equipos tech y estudios de videojuegos'],
      fantasy: ['Autores, directores de juego y jugadores de rol', 'Creadores de mundos y juegos indie'],
      creative: ['Creadores de contenido, escritores y diseñadores', 'Comunidades creativas y proyectos independientes'],
    },
    fonts: {
      arabic: ['Noto Naskh Arabic / Amiri (editorial clásico)', 'IBM Plex Sans Arabic / Cairo (geométrico moderno)', 'Noto Kufi Arabic (titulares estructurados)'],
      cjk: ['Noto Sans CJK / Hiragino Kaku (claridad digital)', 'Shippori Mincho / Noto Serif CJK (serif editorial)', 'M PLUS Rounded (moderno amigable)'],
      hangul: ['Pretendard / Noto Sans KR (UI moderna)', 'Nanum Myeongjo / Noto Serif KR (serif literario)'],
      cyrillicGreek: ['Plus Jakarta Sans / Manrope (cobertura ampliada limpia)', 'Cormorant Garamond / PT Serif (serif literario)'],
      indicThai: ['Noto Sans / Kohinoor (ligaduras limpias)', 'Tiro / Noto Serif (editorial cuidado)'],
      latin: ['Plus Jakarta Sans / Outfit (sans geométrica limpia)', 'Cormorant Garamond / Fraunces (serif editorial con carácter)', 'JetBrains Mono / IBM Plex Mono (técnica estructurada)'],
    },
    presets: {
      primary: 'Paleta base y tipografía recomendadas ajustadas a esta categoría.',
      minimal: 'Presentación editorial de alta legibilidad sobre lienzo claro limpio.',
      mono: 'Diseño técnico de alto contraste pensado para software e interfaces digitales.',
    },
    pronunciation: {
      arabicUnvocalized: 'Escritura árabe no vocalizada: se omite la estimación mecánica sin marcas vocálicas.',
      kanji: 'Contiene kanji: la lectura oral depende del kanji previsto y no de reglas de letras.',
      latinCluster: 'Grupo(s) consonántico(s) denso(s) ({clusters}) pueden ralentizar la articulación rápida.',
      latinVowel: '{ratio}% de proporción vocálica latina en ~{syllables} unidad(es) rítmica(s) estimada(s).',
      regularMora: 'Cadencia fonética regular en {count} unidad(es) silábica(s)/moraica(s).',
      uncalibrated: 'Las heurísticas fonéticas automáticas no están calibradas para este sistema; se aconseja prueba oral.',
    },
    risks: {
      mixedScripts: 'Sistemas de escritura mixtos detectados: verifica la coherencia visual y evita homóglifos.',
      trademarkMatch: 'Proximidad léxica detectada frente a la marca conocida «{term}» en el filtro local preliminar.',
    },
    morphology: {
      compound: 'Estructura compuesta con {count} separador(es) de palabras o segmentos.',
      diacritics: 'Incluye {count} marca(s) diacrítica(s): verifica el comportamiento en URLs, formularios y ASCII.',
      singleCompact: 'Ortografía compacta de una sola pieza sin separadores ni diacríticos complejos.',
    },
    transliteration: {
      nonLatin: 'Escritura no latina: considera definir una romanización latina coherente para dominios y cuentas.',
      latinTranslit: 'Adaptado mediante transliteración; confirma las convenciones ortográficas en el idioma objetivo.',
    },
    readability: {
      compact: 'Longitud compacta ({count} letras) que facilita la lectura visual rápida.',
      extended: 'Extensión de {count} letras: comprueba el ajuste en tarjetas móviles estrechas y cabeceras.',
      longWarning: 'Longitud extensa; verifica el truncado en la interfaz.',
    },
    criteria: {
      scriptExact: 'Todas las letras observadas coinciden con el sistema de escritura esperado.',
      scriptDeviation: 'Se detectó desviación de escritura o transliteración respecto al idioma objetivo.',
      hygieneOk: 'No se detectaron caracteres de control, secuencias UTF-16 rotas ni restos de plantilla.',
      hygieneIssue: 'Anomalías técnicas de texto o repeticiones excesivas redujeron la higiene.',
      pronunciationEst: 'Estimación estructural según cadencia vocal/consonante o mora (pruébalo en voz alta).',
      pronunciationNone: 'No se puede estimar con fiabilidad sin marcas vocálicas explícitas ni contexto léxico nativo.',
      memorability: 'Estimación heurística basada solo en compacidad y limpieza estructural — no es prueba de recuerdo.',
      distMeasured: 'Comparado únicamente con los otros nombres del lote actual (no es búsqueda externa).',
      distUnmeasured: 'Requiere candidatos del mismo lote para calcular la singularidad relativa.',
      categoryManual: 'Derivado directamente de tu valoración manual de ajuste a categoría.',
      categoryPending: 'La afinidad con «{category}» depende de tu proyecto y espera criterio humano.',
      naturalManual: 'Refleja tu valoración manual ({rating}/5).',
      naturalAttested: 'Nombre personal documentado del corpus de referencia; confirma igualmente el registro de uso.',
      naturalPending: 'El software sin conexión no certifica naturalidad idiomática; queda pendiente de hablante nativo.',
      culturalMatch: 'Se asemeja a la marca conocida «{term}». Requiere revisión cultural y legal.',
      culturalClear: 'Sin conflicto en la lista local limitada; la resonancia cultural real requiere revisión nativa.',
      brandPotential: 'Estimación estructural de portabilidad de marca. NO verifica disponibilidad de dominios ni marcas oficiales.',
    },
    overallCompositeNote: '{measured} criterios medidos localmente, {estimated} estimaciones estructurales, {pending} pendientes de revisión humana o externa.',
    soundIdentity: {
      easy: 'Impresión creativa: cadencia nítida y accesible, idónea para fácil recuerdo en «{category}».',
      distinct: 'Impresión creativa: cadencia distintiva cuyo matiz exacto depende de la pronunciación en contexto.',
    },
    weaknesses: {
      longFormat: 'Relativamente largo para insignias cuadradas, iconos o límites breves de usuario.',
      mixedScripts: 'La mezcla de escrituras puede dificultar la entrada de teclado entre regiones.',
      trademarkMatch: 'Posible confusión con la marca conocida «{term}».',
      arabicNoHarakat: 'La grafía árabe sin vocales admite varias lecturas de vocales cortas.',
      kanjiReading: 'La lectura de kanji no es evidente sin anotación furigana.',
    },
    positives: {
      styleAligned: 'Alineado estilísticamente con «{style}» dentro de {category}.',
      cleanUnicode: 'Codificación Unicode limpia apta para copiar y exportar entre plataformas.',
      easyPronunciation: 'La cadencia oral estimada resulta fluida a primera vista.',
      uniqueInBatch: 'Único dentro del lote actual de candidatos generados.',
    },
    colorIntentions: {
      primary: 'Anclaje principal para logotipos, titulares y marcos clave',
      secondary: 'Tono de apoyo para secciones secundarias y profundidad visual',
      surface: 'Superficie de fondo que garantiza contraste legible',
      accent: 'Tono de realce focalizado para indicadores interactivos y emblemas',
    },
    improvements: {
      tryShort: 'Considera una variante compacta como «{variant}» para espacios reducidos.',
      unifyScript: 'Unifica los caracteres en un solo sistema de escritura si buscas legibilidad universal.',
      addArabicGuide: 'Combina el nombre con guía vocalizada o romanización latina para no arabófonos.',
      testAloud: 'Prueba el ritmo en voz alta en una frase natural y verifica la legibilidad sobre fondo claro y oscuro.',
    },
    variationRationales: {
      short: 'Opción compacta para cabeceras móviles y emblemas cuadrados',
      username: 'Formato normalizado apto para redes sociales',
      altSpelling: 'Grafía alternativa para comprobar disponibilidad',
    },
    exportText: {
      categoryStyle: 'Categoría / Estilo',
      targetLanguage: 'Idioma objetivo',
      scripts: 'Escrituras',
      note: 'Nota',
      origin: 'Origen',
      meaning: 'Significado',
      reading: 'Lectura',
      slogan: 'Eslogan',
    },
    comparisonObs: {
      lengthSpan: 'Las longitudes abarcan de {min} a {max} caracteres.',
      hasWarnings: 'Al menos una opción incluye una advertencia de escritura, pronunciación o cercanía de marca.',
    },
  },
  de: {
    scriptClasses: {
      latin: 'Alphabet (lateinisch)', arabic: 'Abdschad (arabische Schrift)', hebrew: 'Abdschad (hebräische Schrift)',
      cyrillic: 'Alphabet (kyrillisch)', greek: 'Alphabet (griechisch)', devanagari: 'Abugida (Devanagari)',
      bengali: 'Abugida (Bengalisch)', thai: 'Abugida (thailändische Schrift)', hangul: 'Merkmals-Silbenschrift (Hangul)',
      hiragana: 'Morensilbenschrift (Hiragana)', katakana: 'Morensilbenschrift (Katakana)', han: 'Logographisch (Han/Kanji)',
      other: 'Gemischte oder allgemeine Symbole',
    },
    arabic: {
      noHarakat: 'Arabischer Text ohne Harakat (Kurzvokalzeichen): die genaue Aussprache hängt von Wortschatzkenntnis ab.',
      withHarakat: 'Arabische Vokaldiakritika erkannt ({count}), hilfreich für die phonetische Lesbarkeit.',
      mixedScript: 'Sowohl arabische als auch lateinische Zeichen im Namen; prüfen Sie, ob diese bidirektionale Mischung beabsichtigt ist.',
      transliterated: 'Latinsierte oder transliterierte Form im arabischen Zielkontext; Prüfung durch Muttersprachler empfohlen.',
    },
    japanese: {
      attested: 'Belegte japanische Form aus dem Referenzregister (abgegrenzt von fiktiven Anime-Neubildungen).',
      animeCreative: 'Kreativer Anime- oder Fiktionsstil: nutzt ggf. Katakana- oder Romaji-Klang statt traditioneller bürgerlicher Namen.',
      inspired: 'Lokal erstelltes japanisch inspiriertes Muster; Kanji-Lesung und kulturelle Nuancen erfordern menschliche Prüfung.',
      kanjiNote: 'Enthält {count} Kanji-Zeichen: exakte Lesung (On’yomi / Kun’yomi) hängt ohne Furigana vom Kontext ab.',
      katakanaNote: '{count} Katakana-Zeichen, typisch für stilisierte, fremdsprachige oder fiktionale Namen.',
      hiraganaNote: '{count} Hiragana-Zeichen mit regelmäßiger morenweiser Lesung.',
    },
    thematicUniverses: {
      business: ['Marken- & Produktidentität', 'Digitale & kommerzielle Positionierung', 'Studio- oder Produktlinien-Naming'],
      innovation: ['Science-Fiction & spekulative Tech', 'Softwaresysteme & Innovationsprojekte', 'Futuristische Spiele & Worldbuilding'],
      anime: ['Anime- & Manga-Erzählungen', 'Action- oder stilisierte Charakterbögen', 'Pseudonyme & visuelle Kreativprojekte'],
      personal: ['Persönliche oder literarische Namensgebung', 'Realistische Charakterprofile', 'Zeitgenössische oder historische Erzählungen'],
      fantasy: ['Fantasy-Literatur & Tabletop-RPGs', 'Weltenbau, Reiche & Fraktionen', 'Erzählkampagnen & Game-Lore'],
      creative: ['Redaktionelle & kreative Projekte', 'Spiele, Storytelling & digitale Identitäten', 'Konzept-Naming'],
    },
    audiences: {
      business: ['Gründer, Startups & Kreativstudios', 'Produkt- & Markenteams', 'Entwickler digitaler Produkte'],
      innovation: ['Entwickler, Ingenieure & Sci-Fi-Autoren', 'Tech-Teams & Spielestudios'],
      fantasy: ['Autoren, Spielleiter & RPG-Spieler', 'Weltenbauer & Indie-Game-Macher'],
      creative: ['Content-Creator, Autoren & Designer', 'Kreative Communities & unabhängige Projekte'],
    },
    fonts: {
      arabic: ['Noto Naskh Arabic / Amiri (klassisch redaktionell)', 'IBM Plex Sans Arabic / Cairo (modern geometrisch)', 'Noto Kufi Arabic (strukturierte Headlines)'],
      cjk: ['Noto Sans CJK / Hiragino Kaku (digitale Klarheit)', 'Shippori Mincho / Noto Serif CJK (redaktionelle Serif)', 'M PLUS Rounded (freundlich modern)'],
      hangul: ['Pretendard / Noto Sans KR (moderne UI-Sans)', 'Nanum Myeongjo / Noto Serif KR (literarische Serif)'],
      cyrillicGreek: ['Plus Jakarta Sans / Manrope (saubere erweiterte Glyphen)', 'Cormorant Garamond / PT Serif (literarische Serif)'],
      indicThai: ['Noto Sans / Kohinoor (saubere Ligaturen)', 'Tiro / Noto Serif (verfeinerte Redaktion)'],
      latin: ['Plus Jakarta Sans / Outfit (klare geometrische Sans)', 'Cormorant Garamond / Fraunces (charaktervolle Serif)', 'JetBrains Mono / IBM Plex Mono (technisch strukturiert)'],
    },
    presets: {
      primary: 'Empfohlene Basispalette und Typografie passend zu dieser Kategorie.',
      minimal: 'Gut lesbare redaktionelle Darstellung auf hellem, sauberem Hintergrund.',
      mono: 'Kontrastreiches technisches Layout für Software und digitale Oberflächen.',
    },
    pronunciation: {
      arabicUnvocalized: 'Unvokalisierte arabische Schrift: mechanische Ausspracheschätzung ohne Vokalzeichen zurückgestellt.',
      kanji: 'Enthält Kanji: die gesprochene Lesung richtet sich nach der beabsichtigten Kanji-Lesart.',
      latinCluster: 'Dichte Konsonantencluster ({clusters}) können schnelles Aussprechen verlangsamen.',
      latinVowel: '{ratio}% lateinischer Vokalanteil über ~{syllables} geschätzte Rhythmuseinheiten.',
      regularMora: 'Regelmäßige phonetische Kadenz über {count} Silben-/Moreneinheiten.',
      uncalibrated: 'Automatische Phonetik-Heuristiken sind für diese Schrift nicht kalibriert; Sprechprobe empfohlen.',
    },
    risks: {
      mixedScripts: 'Gemischte Schriftsysteme erkannt: visuelle Konsistenz prüfen und Homoglyph-Verwechslung vermeiden.',
      trademarkMatch: 'Lexikalische Nähe zur bekannten Marke „{term}“ im lokalen Vorab-Check erkannt.',
    },
    morphology: {
      compound: 'Zusammengesetzte Struktur mit {count} Wort-/Trennzeichen.',
      diacritics: 'Enthält {count} diakritische(s) Zeichen: Verhalten in URLs, Formularen und reinem ASCII prüfen.',
      singleCompact: 'Einzelne kompakte Schreibweise ohne Trennzeichen oder komplexe Diakritika.',
    },
    transliteration: {
      nonLatin: 'Nicht-lateinische Schrift: erwägen Sie eine einheitliche lateinische Umschrift für Domains und Handles.',
      latinTranslit: 'Per Transliteration angepasst; prüfen Sie übliche Schreibkonventionen in der Zielsprache.',
    },
    readability: {
      compact: 'Kompakte Länge ({count} Buchstaben) für schnelle visuelle Erfassung.',
      extended: 'Länge von {count} Buchstaben: Zeilenumbruch auf schmalen Mobilkarten und in Headern prüfen.',
      longWarning: 'Erhöhte Zeichenlänge; UI-Kürzung prüfen.',
    },
    criteria: {
      scriptExact: 'Alle beobachteten Buchstaben entsprechen dem erwarteten Schriftsystem.',
      scriptDeviation: 'Schriftabweichung oder Transliteration im Vergleich zur Zielsprache erkannt.',
      hygieneOk: 'Keine Steuerzeichen, fehlerhaften UTF-16-Sequenzen oder Vorlagenreste erkannt.',
      hygieneIssue: 'Technische Textanomalien oder übermäßige Wiederholungen minderten die Texthygiene.',
      pronunciationEst: 'Strukturelle Schätzung aus Vokal-/Konsonantenrhythmus oder Moren (laut aussprechen testen).',
      pronunciationNone: 'Ohne explizite Vokalzeichen oder lexikalischen Kontext nicht zuverlässig schätzbar.',
      memorability: 'Heuristische Schätzung rein nach Kürze und klarer Struktur — kein Gedächtnistest.',
      distMeasured: 'Nur mit Kandidaten derselben Serie verglichen (keine externe Markenrecherche).',
      distUnmeasured: 'Benötigt Vergleichskandidaten in einer Serie zur relativen Unterscheidbarkeit.',
      categoryManual: 'Direkt aus Ihrer manuellen Bewertung der Kategorie-Passung abgeleitet.',
      categoryPending: 'Die Passung zu „{category}“ hängt vom Projektbriefing ab und erfordert menschliche Beurteilung.',
      naturalManual: 'Spiegelt Ihre manuelle Bewertung wider ({rating}/5).',
      naturalAttested: 'Belegter Personenname aus dem Referenzkorpus; gewünschte Stilebene dennoch prüfen.',
      naturalPending: 'Offline-Software kann idiomatische Natürlichkeit nicht bescheinigen; Muttersprachler-Prüfung offen.',
      culturalMatch: 'Ähnelt der bekannten Marke „{term}“ im lokalen Screening. Kulturelle und rechtliche Klärung erforderlich.',
      culturalClear: 'Kein Konflikt in der begrenzten lokalen Liste; echte kulturelle Wirkung erfordert Muttersprachler-Review.',
      brandPotential: 'Strukturelle Einschätzung zur Markenportabilität. Prüft KEINE Domain- oder Markenverfügbarkeit.',
    },
    overallCompositeNote: '{measured} lokal gemessene Kriterien, {estimated} strukturelle Schätzungen, {pending} warten auf menschliche oder externe Prüfung.',
    soundIdentity: {
      easy: 'Kreativer Eindruck: klare, zugängliche Kadenz für gute Merkbarkeit in „{category}“.',
      distinct: 'Kreativer Eindruck: markante Kadenz, deren genauer Ton von der Aussprache im Kontext abhängt.',
    },
    weaknesses: {
      longFormat: 'Relativ lang für quadratische Abzeichen, App-Icons oder kurze Handle-Limits.',
      mixedScripts: 'Gemischte Schriften können die Tastatureingabe in verschiedenen Regionen erschweren.',
      trademarkMatch: 'Mögliche Verwechslung mit bekannter Marke „{term}“.',
      arabicNoHarakat: 'Unvokalisierte arabische Schreibweise lässt mehrere Kurzvokallesarten zu.',
      kanjiReading: 'Kanji-Aussprache ist ohne Furigana-Hinweis nicht eindeutig.',
    },
    positives: {
      styleAligned: 'Stilistisch passend zu „{style}“ in der Kategorie {category}.',
      cleanUnicode: 'Saubere Unicode-Kodierung für plattformübergreifendes Kopieren und Exportieren.',
      easyPronunciation: 'Geschätzte Sprechkadenz wirkt auf den ersten Blick flüssig.',
      uniqueInBatch: 'Einzigartig innerhalb der aktuell generierten Kandidatenserie.',
    },
    colorIntentions: {
      primary: 'Hauptanker für Wortmarken, Überschriften und zentrale Rahmen',
      secondary: 'Unterstützender Farbton für sekundäre Bereiche und Tiefenwirkung',
      surface: 'Hintergrundfläche für barrierefreien Lesekontrast',
      accent: 'Gezielter Akzentton für interaktive Hinweise und Embleme',
    },
    improvements: {
      tryShort: 'Prüfen Sie eine kompakte Variante wie „{variant}“ für schmale UI-Bereiche.',
      unifyScript: 'Vereinheitlichen Sie die Zeichen in einem Schriftsystem für universelle Lesbarkeit.',
      addArabicGuide: 'Ergänzen Sie vokalisierte Hinweise oder lateinische Umschrift für nicht-arabische Leser.',
      testAloud: 'Testen Sie den Klang laut in einem natürlichen Satz sowie die Lesbarkeit auf hellem und dunklem Grund.',
    },
    variationRationales: {
      short: 'Kompakte Option für mobile Header und quadratische Marken',
      username: 'Normalisiertes Format für Social-Handles',
      altSpelling: 'Alternative Schreibweise für Verfügbarkeitstests',
    },
    exportText: {
      categoryStyle: 'Kategorie / Stil',
      targetLanguage: 'Zielsprache',
      scripts: 'Schriftsysteme',
      note: 'Hinweis',
      origin: 'Herkunft',
      meaning: 'Bedeutung',
      reading: 'Lesung',
      slogan: 'Slogan',
    },
    comparisonObs: {
      lengthSpan: 'Namenslängen reichen von {min} bis {max} Zeichen.',
      hasWarnings: 'Mindestens eine Option enthält einen Prüfhinweis zu Schrift, Aussprache oder Markenähnlichkeit.',
    },
  },
  it: {
    scriptClasses: {
      latin: 'Alfabeto (latino)', arabic: 'Abjad (scrittura araba)', hebrew: 'Abjad (scrittura ebraica)',
      cyrillic: 'Alfabeto (cirillico)', greek: 'Alfabeto (greco)', devanagari: 'Abugida (devanagari)',
      bengali: 'Abugida (bengalese)', thai: 'Abugida (scrittura thailandese)', hangul: 'Sillabico featurale (hangul)',
      hiragana: 'Sillabario moraico (hiragana)', katakana: 'Sillabario moraico (katakana)', han: 'Logografico (Han / Kanji)',
      other: 'Simboli misti o comuni',
    },
    arabic: {
      noHarakat: 'Testo arabo senza harakat (vocali brevi): la pronuncia esatta dipende dalla conoscenza lessicale più che dalla sola grafia.',
      withHarakat: 'Rilevati segni diacritici vocalici arabi ({count}), utili per una lettura fonetica chiara.',
      mixedScript: 'Compaiono caratteri arabi e latini nello stesso nome; conferma che lo stile misto bidirezionale sia voluto.',
      transliterated: 'Forma latinizzata o traslitterata per un contesto arabo; si consiglia verifica di un parlante nativo.',
    },
    japanese: {
      attested: 'Forma giapponese attestata dal repertorio di riferimento (distinta da neologismi anime di fantasia).',
      animeCreative: 'Stile creativo anime o di finzione: può usare sonorità katakana o romaji invece di nomi civili tradizionali.',
      inspired: 'Modello d’ispirazione giapponese generato localmente; lettura kanji e sfumature culturali richiedono verifica umana.',
      kanjiNote: 'Contiene {count} carattere/i kanji: la lettura esatta (on’yomi / kun’yomi) dipende dal contesto senza furigana.',
      katakanaNote: '{count} carattere/i katakana, tipico per nomi stilizzati, stranieri o di fantasia.',
      hiraganaNote: '{count} carattere/i hiragana che offrono una lettura moraica regolare.',
    },
    thematicUniverses: {
      business: ['Identità di marca e prodotto', 'Posizionamento digitale e commerciale', 'Naming per studio o linea di prodotti'],
      innovation: ['Fantascienza e tecnologia speculativa', 'Sistemi software e progetti innovativi', 'Giochi futuristici e worldbuilding'],
      anime: ['Narrativa anime e manga', 'Archi narrativi d’azione o stilizzati', 'Pseudonimi e progetti creativi visivi'],
      personal: ['Naming personale o letterario', 'Profili di personaggi realistici', 'Racconti contemporanei o storici'],
      fantasy: ['Narrativa fantasy e giochi di ruolo', 'Worldbuilding, regni e fazioni', 'Campagne narrative e lore di gioco'],
      creative: ['Progetti editoriali e creativi', 'Giochi, storytelling e identità digitali', 'Naming concettuale'],
    },
    audiences: {
      business: ['Fondatori, startup e studi creativi', 'Team di prodotto e brand', 'Creatori di prodotti digitali'],
      innovation: ['Sviluppatori, ingegneri e autori sci-fi', 'Team tech e studi videoludici'],
      fantasy: ['Autori, game master e giocatori RPG', 'Creatori di mondi e giochi indie'],
      creative: ['Creator, scrittori e designer', 'Comunità creative e progetti indipendenti'],
    },
    fonts: {
      arabic: ['Noto Naskh Arabic / Amiri (editoriale classico)', 'IBM Plex Sans Arabic / Cairo (geometrico moderno)', 'Noto Kufi Arabic (titoli strutturati)'],
      cjk: ['Noto Sans CJK / Hiragino Kaku (chiarezza digitale)', 'Shippori Mincho / Noto Serif CJK (serif editoriale)', 'M PLUS Rounded (moderno amichevole)'],
      hangul: ['Pretendard / Noto Sans KR (UI moderna)', 'Nanum Myeongjo / Noto Serif KR (serif letterario)'],
      cyrillicGreek: ['Plus Jakarta Sans / Manrope (ampia copertura glifi)', 'Cormorant Garamond / PT Serif (serif letterario)'],
      indicThai: ['Noto Sans / Kohinoor (legature pulite)', 'Tiro / Noto Serif (editoriale raffinato)'],
      latin: ['Plus Jakarta Sans / Outfit (sans geometrico pulito)', 'Cormorant Garamond / Fraunces (serif editoriale di carattere)', 'JetBrains Mono / IBM Plex Mono (tecnico strutturato)'],
    },
    presets: {
      primary: 'Palette di base e tipografia consigliate allineate a questa categoria.',
      minimal: 'Presentazione editoriale ad alta leggibilità su sfondo chiaro e pulito.',
      mono: 'Layout tecnico ad alto contrasto ideale per software e interfacce digitali.',
    },
    pronunciation: {
      arabicUnvocalized: 'Scrittura araba non vocalizzata: stima meccanica della pronuncia sospesa senza segni vocalici.',
      kanji: 'Contiene kanji: la lettura parlata dipende dal kanji inteso anziché dalle regole alfabetiche.',
      latinCluster: 'Gruppo/i consonantico/i denso/i ({clusters}) può rallentare la pronuncia rapida.',
      latinVowel: '{ratio}% di vocali latine su ~{syllables} unità ritmiche stimate.',
      regularMora: 'Cadenza fonetica regolare su {count} unità sillabiche/moraiche.',
      uncalibrated: 'Euristiche fonetiche automatiche non calibrate per questo sistema; si consiglia verifica orale.',
    },
    risks: {
      mixedScripts: 'Sistemi di scrittura misti rilevati: verifica la coerenza visiva ed evita ambiguità di omoglifi.',
      trademarkMatch: 'Prossimità lessicale rilevata con il marchio noto «{term}» nel controllo locale preliminare.',
    },
    morphology: {
      compound: 'Struttura composta con {count} separatore/i di parole o segmenti.',
      diacritics: 'Include {count} segno/i diacritico/i: verifica la resa in URL, moduli e sistemi ASCII.',
      singleCompact: 'Ortografia singola compatta senza separatori né diacritici complessi.',
    },
    transliteration: {
      nonLatin: 'Scrittura non latina: valuta una romanizzazione latina coerente per domini e handle internazionali.',
      latinTranslit: 'Adattato tramite traslitterazione; verifica le convenzioni ortografiche nella lingua di destinazione.',
    },
    readability: {
      compact: 'Lunghezza compatta ({count} lettere) adatta a una rapida lettura visiva.',
      extended: 'Estensione di {count} lettere: controlla l’andata a capo su schede mobili strette e testate.',
      longWarning: 'Lunghezza elevata; verifica il troncamento nell’interfaccia.',
    },
    criteria: {
      scriptExact: 'Tutte le lettere osservate corrispondono al sistema di scrittura atteso.',
      scriptDeviation: 'Rilevata deviazione di scrittura o traslitterazione rispetto alla lingua di destinazione.',
      hygieneOk: 'Nessun carattere di controllo, sequenza UTF-16 incompleta o residuo di template rilevato.',
      hygieneIssue: 'Anomalie tecniche o ripetizioni eccessive hanno ridotto l’igiene del testo.',
      pronunciationEst: 'Stima strutturale dalla cadenza vocali/consonanti o more (verifica a voce alta).',
      pronunciationNone: 'Non stimabile in modo affidabile senza segni vocalici o contesto lessicale nativo.',
      memorability: 'Stima euristica basata solo su sintesi e pulizia strutturale — non è un test mnemonico.',
      distMeasured: 'Confrontato solo con altri nomi del lotto corrente (non è una ricerca esterna).',
      distUnmeasured: 'Richiede candidati nello stesso lotto per calcolare la distintività relativa.',
      categoryManual: 'Derivato direttamente dalla tua valutazione manuale di aderenza alla categoria.',
      categoryPending: 'L’allineamento con «{category}» dipende dal brief di progetto e attende giudizio umano.',
      naturalManual: 'Riflette la tua valutazione manuale ({rating}/5).',
      naturalAttested: 'Nome proprio attestato da corpus di riferimento; verifica comunque il registro d’uso.',
      naturalPending: 'Il software offline non può certificare la naturalezza idiomatica; attesa revisione madrelingua.',
      culturalMatch: 'Richiama il marchio noto «{term}» nel controllo locale. Necessaria verifica culturale e legale.',
      culturalClear: 'Nessun conflitto nella lista locale limitata; l’impatto culturale reale richiede verifica madrelingua.',
      brandPotential: 'Stima strutturale della portabilità del brand. NON verifica disponibilità di domini o marchi ufficiali.',
    },
    overallCompositeNote: '{measured} criteri misurati localmente, {estimated} stime strutturali, {pending} in attesa di revisione umana o esterna.',
    soundIdentity: {
      easy: 'Impressione creativa: cadenza nitida e accessibile adatta a un ricordo immediato in «{category}».',
      distinct: 'Impressione creativa: cadenza distintiva il cui tono esatto dipende dalla pronuncia nel tuo contesto.',
    },
    weaknesses: {
      longFormat: 'Relativamente lungo per badge quadrati, icone app o limiti di username brevi.',
      mixedScripts: 'Scritture miste possono creare difficoltà di digitazione su tastiere in aree diverse.',
      trademarkMatch: 'Possibile confusione con il marchio noto «{term}».',
      arabicNoHarakat: 'La grafia araba senza vocali brevi consente più letture possibili.',
      kanjiReading: 'La pronuncia dei kanji non è univoca senza furigana.',
    },
    positives: {
      styleAligned: 'Stilisticamente in linea con «{style}» nella categoria {category}.',
      cleanUnicode: 'Codifica Unicode pulita idonea per copia ed esportazione multipiattaforma.',
      easyPronunciation: 'La cadenza orale stimata appare lineare a prima vista.',
      uniqueInBatch: 'Unico nel lotto corrente di candidati generati.',
    },
    colorIntentions: {
      primary: 'Ancoraggio principale per logotipi, titoli e cornici chiave',
      secondary: 'Tono di supporto per sezioni secondarie e profondità visiva',
      surface: 'Superficie di sfondo che assicura contrasto accessibile',
      accent: 'Tono d’accento mirato per indicatori interattivi ed emblemi',
    },
    improvements: {
      tryShort: 'Valuta una variante compatta come «{variant}» per spazi UI ristretti.',
      unifyScript: 'Unifica i caratteri in un unico sistema di scrittura se cerchi leggibilità universale.',
      addArabicGuide: 'Abbina il nome a guida vocalizzata o romanizzazione latina per lettori non arabofoni.',
      testAloud: 'Prova il ritmo ad alta voce in una frase naturale e verifica la leggibilità su sfondo chiaro e scuro.',
    },
    variationRationales: {
      short: 'Opzione compatta per intestazioni mobili e marchi quadrati',
      username: 'Formato normalizzato adatto a profili social',
      altSpelling: 'Grafia alternativa per verificare la disponibilità',
    },
    exportText: {
      categoryStyle: 'Categoria / Stile',
      targetLanguage: 'Lingua di destinazione',
      scripts: 'Scritture',
      note: 'Nota',
      origin: 'Origine',
      meaning: 'Significato',
      reading: 'Lettura',
      slogan: 'Slogan',
    },
    comparisonObs: {
      lengthSpan: 'Le lunghezze variano da {min} a {max} caratteri.',
      hasWarnings: 'Almeno un’opzione presenta una nota su scrittura, pronuncia o prossimità di marchio.',
    },
  },
  pt: {
    scriptClasses: {
      latin: 'Alfabeto (latino)', arabic: 'Abjad (escrita árabe)', hebrew: 'Abjad (escrita hebraica)',
      cyrillic: 'Alfabeto (cirílico)', greek: 'Alfabeto (grego)', devanagari: 'Abugida (devanágari)',
      bengali: 'Abugida (bengali)', thai: 'Abugida (escrita tailandesa)', hangul: 'Silábico featural (hangul)',
      hiragana: 'Silabário moraico (hiragana)', katakana: 'Silabário moraico (katakana)', han: 'Logográfico (Han / Kanji)',
      other: 'Símbolos mistos ou comuns',
    },
    arabic: {
      noHarakat: 'Texto árabe sem harakat (vogais curtas): a pronúncia exata depende de familiaridade lexical e não só da grafia.',
      withHarakat: 'Sinais vocálicos árabes detectados ({count}), auxiliando a leitura fonética.',
      mixedScript: 'Caracteres árabes e latinos aparecem juntos; confirme se a mistura bidirecional é intencional.',
      transliterated: 'Forma latinizada ou transliterada em contexto árabe; recomenda-se revisão por falante nativo.',
    },
    japanese: {
      attested: 'Forma japonesa documentada no diretório de referência (distinta de neologismos fictícios de anime).',
      animeCreative: 'Estilo criativo de anime ou ficção: pode usar sonoridade katakana ou romaji fora de nomes civis.',
      inspired: 'Padrão de inspiração japonesa gerado localmente; leitura de kanji e nuances culturais exigem revisão humana.',
      kanjiNote: 'Contém {count} caractere(s) kanji: a leitura exata (on’yomi / kun’yomi) depende do contexto sem furigana.',
      katakanaNote: '{count} caractere(s) katakana, comum em nomes estilizados, estrangeiros ou fictícios.',
      hiraganaNote: '{count} caractere(s) hiragana oferecendo leitura moraica regular.',
    },
    thematicUniverses: {
      business: ['Identidade de marca e produto', 'Posicionamento digital e comercial', 'Nomeação de estúdio ou linha de produtos'],
      innovation: ['Ficção científica e tecnologia especulativa', 'Sistemas de software e inovação', 'Jogos futuristas e criação de mundos'],
      anime: ['Narrativas de anime e mangá', 'Arcos de ação ou personagens estilizados', 'Pseudônimos e projetos visuais'],
      personal: ['Nomeação pessoal ou literária', 'Perfis de personagens realistas', 'Narrativas contemporâneas ou históricas'],
      fantasy: ['Ficção fantástica e RPG de mesa', 'Construção de mundos, reinos e facções', 'Campanhas narrativas e lore'],
      creative: ['Projetos editoriais e criativos', 'Jogos, narrativa e identidades digitais', 'Nomeação conceitual'],
    },
    audiences: {
      business: ['Fundadores, startups e estúdios criativos', 'Equipes de produto e marca', 'Criadores de produtos digitais'],
      innovation: ['Desenvolvedores, engenheiros e autores sci-fi', 'Equipes de tecnologia e estúdios de jogos'],
      fantasy: ['Autores, mestres de jogo e jogadores de RPG', 'Criadores de mundos e jogos indie'],
      creative: ['Criadores de conteúdo, escritores e designers', 'Comunidades criativas e projetos independentes'],
    },
    fonts: {
      arabic: ['Noto Naskh Arabic / Amiri (editorial clássico)', 'IBM Plex Sans Arabic / Cairo (geométrico moderno)', 'Noto Kufi Arabic (títulos estruturados)'],
      cjk: ['Noto Sans CJK / Hiragino Kaku (clareza digital)', 'Shippori Mincho / Noto Serif CJK (serif editorial)', 'M PLUS Rounded (moderno acessível)'],
      hangul: ['Pretendard / Noto Sans KR (UI moderna)', 'Nanum Myeongjo / Noto Serif KR (serif literário)'],
      cyrillicGreek: ['Plus Jakarta Sans / Manrope (ampla cobertura de glifos)', 'Cormorant Garamond / PT Serif (serif literário)'],
      indicThai: ['Noto Sans / Kohinoor (ligaduras limpas)', 'Tiro / Noto Serif (editorial refinado)'],
      latin: ['Plus Jakarta Sans / Outfit (sans geométrica limpa)', 'Cormorant Garamond / Fraunces (serif editorial marcante)', 'JetBrains Mono / IBM Plex Mono (técnica estruturada)'],
    },
    presets: {
      primary: 'Paleta base e tipografia recomendadas alinhadas a esta categoria.',
      minimal: 'Apresentação editorial de alta legibilidade em fundo claro limpo.',
      mono: 'Layout técnico de alto contraste indicado para software e interfaces digitais.',
    },
    pronunciation: {
      arabicUnvocalized: 'Escrita árabe não vocalizada: estimativa mecânica de pronúncia omitida sem marcas vocálicas.',
      kanji: 'Contém kanji: a leitura falada depende do kanji pretendido e não de regras de letras.',
      latinCluster: 'Encontro(s) consonantal(is) denso(s) ({clusters}) podem desacelerar a fala rápida.',
      latinVowel: '{ratio}% de proporção vocálica latina em ~{syllables} unidade(s) rítmica(s) estimada(s).',
      regularMora: 'Cadência fonética regular ao longo de {count} unidade(s) silábica(s)/moraica(s).',
      uncalibrated: 'Heurísticas fonéticas automáticas não calibradas para este sistema; recomenda-se teste oral.',
    },
    risks: {
      mixedScripts: 'Sistemas de escrita mistos detectados: verifique consistência visual e evite homóglifos.',
      trademarkMatch: 'Proximidade lexical detectada com a marca conhecida "{term}" na triagem local preliminar.',
    },
    morphology: {
      compound: 'Estrutura composta com {count} separador(es) de palavras ou blocos.',
      diacritics: 'Inclui {count} sinal(is) diacrítico(s): verifique comportamento em URLs, formulários e ASCII.',
      singleCompact: 'Ortografia única compacta sem separadores nem diacríticos complexos.',
    },
    transliteration: {
      nonLatin: 'Escrita não latina: considere definir uma romanização latina consistente para domínios e perfis.',
      latinTranslit: 'Adaptado via transliteração; verifique convenções ortográficas no idioma-alvo.',
    },
    readability: {
      compact: 'Comprimento compacto ({count} letras) favorecendo leitura visual rápida.',
      extended: 'Extensão de {count} letras: confirme quebra de linha em cartões móveis e cabeçalhos estreitos.',
      longWarning: 'Comprimento extenso; verifique truncamento na interface.',
    },
    criteria: {
      scriptExact: 'Todas as letras observadas seguem o sistema de escrita esperado.',
      scriptDeviation: 'Desvio de escrita ou transliteração detectado em relação ao idioma-alvo.',
      hygieneOk: 'Nenhum caractere de controle, sequência UTF-16 quebrada ou resíduo de modelo detectado.',
      hygieneIssue: 'Anomalias técnicas ou repetições excessivas reduziram a higiene do texto.',
      pronunciationEst: 'Estimativa estrutural por cadência vogal/consoante ou mora (teste em voz alta).',
      pronunciationNone: 'Não é possível estimar com segurança sem sinais vocálicos ou contexto lexical nativo.',
      memorability: 'Estimativa heurística baseada apenas em concisão e limpeza estrutural — não é teste de memória.',
      distMeasured: 'Comparado estritamente com outros nomes do lote atual (não é busca externa).',
      distUnmeasured: 'Requer outros candidatos no lote para calcular distintividade relativa.',
      categoryManual: 'Derivado diretamente da sua avaliação manual de aderência à categoria.',
      categoryPending: 'O alinhamento com "{category}" depende do briefing do projeto e aguarda avaliação humana.',
      naturalManual: 'Reflete sua avaliação manual ({rating}/5).',
      naturalAttested: 'Nome pessoal documentado do acervo de referência; ainda assim verifique o tom regional.',
      naturalPending: 'Software offline não certifica naturalidade idiomática; revisão por falante nativo pendente.',
      culturalMatch: 'Assemelha-se à marca conhecida "{term}" na triagem local. Exige checagem cultural e jurídica.',
      culturalClear: 'Nenhum conflito na lista local limitada; ressonância cultural real aguarda revisão nativa.',
      brandPotential: 'Estimativa estrutural de portabilidade da marca. NÃO verifica disponibilidade de domínio nem registro oficial.',
    },
    overallCompositeNote: '{measured} critérios medidos localmente, {estimated} estimativas estruturais, {pending} aguardando revisão humana ou externa.',
    soundIdentity: {
      easy: 'Impressão criativa: cadência nítida e acessível adequada para fácil lembrança em "{category}".',
      distinct: 'Impressão criativa: cadência distinta cujo tom exato depende da pronúncia no seu contexto.',
    },
    weaknesses: {
      longFormat: 'Relativamente longo para emblemas quadrados, ícones de app ou limites curtos de usuário.',
      mixedScripts: 'Escritas mistas podem dificultar a digitação em teclados de diferentes regiões.',
      trademarkMatch: 'Possível confusão com a marca conhecida "{term}".',
      arabicNoHarakat: 'Grafia árabe sem vocalização permite múltiplas leituras de vogais curtas.',
      kanjiReading: 'A pronúncia de kanji não é evidente sem anotação furigana.',
    },
    positives: {
      styleAligned: 'Estilisticamente alinhado com "{style}" em {category}.',
      cleanUnicode: 'Codificação Unicode limpa adequada para cópia e exportação multiplataforma.',
      easyPronunciation: 'Cadência falada estimada parece direta à primeira vista.',
      uniqueInBatch: 'Único dentro do lote atual de candidatos gerados.',
    },
    colorIntentions: {
      primary: 'Âncora principal para wordmarks, títulos e molduras centrais',
      secondary: 'Tom de apoio para seções secundárias e profundidade visual',
      surface: 'Superfície de fundo garantindo contraste legível',
      accent: 'Tom de destaque focado para sinais interativos e emblemas',
    },
    improvements: {
      tryShort: 'Considere uma variante compacta como "{variant}" para espaços estreitos de UI.',
      unifyScript: 'Unifique os caracteres em um único sistema de escrita para legibilidade universal.',
      addArabicGuide: 'Combine o nome com guia vocalizado ou romanização latina para não falantes de árabe.',
      testAloud: 'Teste o ritmo em voz alta em uma frase natural e verifique legibilidade em fundos claros e escuros.',
    },
    variationRationales: {
      short: 'Opção compacta para cabeçalhos móveis e marcas quadradas',
      username: 'Formato normalizado adequado para perfis sociais',
      altSpelling: 'Grafia alternativa para testes de disponibilidade',
    },
    exportText: {
      categoryStyle: 'Categoria / Estilo',
      targetLanguage: 'Idioma-alvo',
      scripts: 'Escritas',
      note: 'Nota',
      origin: 'Origem',
      meaning: 'Significado',
      reading: 'Leitura',
      slogan: 'Slogan',
    },
    comparisonObs: {
      lengthSpan: 'Os comprimentos variam de {min} a {max} caracteres.',
      hasWarnings: 'Pelo menos uma opção traz nota sobre escrita, pronúncia ou proximidade de marca.',
    },
  },
  ar: {
    scriptClasses: {
      latin: 'أبجدية (لاتينية)', arabic: 'أبجد (الكتابة العربية)', hebrew: 'أبجد (الكتابة العبرية)',
      cyrillic: 'أبجدية (سيريلية)', greek: 'أبجدية (يونانية)', devanagari: 'أبوغيدا (ديفاناغاري)',
      bengali: 'أبوغيدا (بنغالية)', thai: 'أبوغيدا (الكتابة التايلاندية)', hangul: 'مقطعية صوتية (هانغول)',
      hiragana: 'مقطعية مورا (هيراغانا)', katakana: 'مقطعية مورا (كاتاكانا)', han: 'مقطعية رمزية (هان / كانجي)',
      other: 'رموز مختلطة أو شائعة',
    },
    arabic: {
      noHarakat: 'نص عربي دون حركات (تشكيل): النطق الدقيق يعتمد على المعرفة المعجمية لا على الرسم الإملائي وحده.',
      withHarakat: 'تم رصد حركات تشكيل عربية ({count})، مما يعين على وضوح القراءة الصوتية.',
      mixedScript: 'تظهر أحرف عربية ولاتينية معاً في الاسم؛ تأكد من أن هذا المزج ثنائي الاتجاه مقصود.',
      transliterated: 'صيغة منقحرة أو لاتينية في سياق عربي؛ يُنصح بمراجعة متحدث عربي أصلي.',
    },
    japanese: {
      attested: 'صيغة يابانية موثقة من الدليل المرجعي (متميزة عن ابتكارات الأنمي الخيالية).',
      animeCreative: 'أسلوب أنمي أو خيال إبداعي: قد يعتمد إيقاع كاتاكانا أو روماجي بدلاً من التسمية المدنية التقليدية.',
      inspired: 'نمط مستوحى من اليابانية مؤلف محلياً؛ قراءة الكانجي والفروق الثقافية تتطلب مراجعة بشرية.',
      kanjiNote: 'يحتوي على {count} حرف كانجي: القراءة الدقيقة (on’yomi / kun’yomi) تعتمد على السياق دون فوريغانا.',
      katakanaNote: '{count} حرف كاتاكانا، شائع للأسماء الأسلوبية أو الدخيلة أو الخيالية.',
      hiraganaNote: '{count} حرف هيراغانا يتيح قراءة مقطعية منتظمة.',
    },
    thematicUniverses: {
      business: ['هوية العلامة والمنتج', 'التموضع الرقمي والتجاري', 'تسمية الاستوديوهات أو خطوط المنتجات'],
      innovation: ['الخيال العلمي والتقنية المستقبلية', 'أنظمة البرمجيات ومشاريع الابتكار', 'الألعاب المستقبلية وبناء العوالم'],
      anime: ['سرديات الأنمي والمانغا', 'مسارات الأكشن والشخصيات الأسلوبية', 'الأسماء المستعارة والمشاريع البصرية'],
      personal: ['التسمية الشخصية أو الأدبية', 'ملفات الشخصيات الواقعية', 'القصص المعاصرة أو التاريخية'],
      fantasy: ['أدب الفانتازيا وألعاب تقمص الأدوار', 'بناء العوالم والممالك والفصائل', 'الحملات السردية وتاريخ الألعاب'],
      creative: ['المشاريع التحريرية والإبداعية', 'الألعاب والسرد والهويات الرقمية', 'التسمية المفاهيمية'],
    },
    audiences: {
      business: ['المؤسسون والشركات الناشئة والاستوديوهات الإبداعية', 'فرق المنتجات والعلامات التجارية', 'بناة المنتجات الرقمية'],
      innovation: ['المطورون والمهندسون وكتاب الخيال العلمي', 'فرق التقنية واستوديوهات الألعاب'],
      fantasy: ['المؤلفون ومديرو الألعاب ولاعبو RPG', 'بناة العوالم ومطورو الألعاب المستقلون'],
      creative: ['صناع المحتوى والكتاب والمصممون', 'المجتمعات الإبداعية والمشاريع المستقلة'],
    },
    fonts: {
      arabic: ['Noto Naskh Arabic / Amiri (تحريري كلاسيكي)', 'IBM Plex Sans Arabic / Cairo (هندسي حديث)', 'Noto Kufi Arabic (عناوين منظمة)'],
      cjk: ['Noto Sans CJK / Hiragino Kaku (وضوح رقمي)', 'Shippori Mincho / Noto Serif CJK (تحريري مذيل)', 'M PLUS Rounded (حديث وودود)'],
      hangul: ['Pretendard / Noto Sans KR (واجهة حديثة)', 'Nanum Myeongjo / Noto Serif KR (أدبي مذيل)'],
      cyrillicGreek: ['Plus Jakarta Sans / Manrope (دعم موسع للأحرف)', 'Cormorant Garamond / PT Serif (أدبي مذيل)'],
      indicThai: ['Noto Sans / Kohinoor (وضوح الترابطات)', 'Tiro / Noto Serif (تحريري متقن)'],
      latin: ['Plus Jakarta Sans / Outfit (خط هندسي نظيف)', 'Cormorant Garamond / Fraunces (تحريري ذو طابع)', 'JetBrains Mono / IBM Plex Mono (تقني منظم)'],
    },
    presets: {
      primary: 'لوحة ألوان وخطوط أساسية مقترحة ومتوافقة مع هذه الفئة.',
      minimal: 'عرض تحريري عالي المقروئية على خلفية فاتحة نقية.',
      mono: 'تصميم تقني عالي التباين مناسب للبرمجيات والواجهات الرقمية.',
    },
    pronunciation: {
      arabicUnvocalized: 'نص عربي غير مشكول: يُعلق التقدير الآلي للنطق في غياب الحركات.',
      kanji: 'يحتوي على كانجي: النطق المنطوق يعتمد على قراءة الكانجي المقصودة لا قواعد الحروف.',
      latinCluster: 'تجمع صامت كثيف ({clusters}) قد يبطئ النطق السريع.',
      latinVowel: 'نسبة الصوائت اللاتينية {ratio}% عبر نحو {syllables} وحدة إيقاعية.',
      regularMora: 'إيقاع صوتي منتظم عبر {count} وحدة مقطعية.',
      uncalibrated: 'الاستدلال الصوتي الآلي غير معاير لهذا النظام الكتابي؛ يُنصح بالمراجعة الصوتية البشرية.',
    },
    risks: {
      mixedScripts: 'تم رصد أنظمة كتابة مختلطة: تحقق من التناسق البصري وتجنب التباس الأحرف المتشابهة.',
      trademarkMatch: 'رُصد تقارب لفظي مع العلامة المعروفة "{term}" في الفحص المحلي المبدئي.',
    },
    morphology: {
      compound: 'بنية مركبة تتضمن {count} فاصل(فواصل) بين الكلمات أو الأجزاء.',
      diacritics: 'يتضمن {count} علامة تشكيل/إعجام: تحقق من التوافق في الروابط والنماذج وأنظمة ASCII.',
      singleCompact: 'تهجئة مفردة موجزة دون فواصل أو علامات تشكيل معقدة.',
    },
    transliteration: {
      nonLatin: 'كتابة غير لاتينية: يُنصح باعتماد نقحرة لاتينية متسقة للنطاقات والمعرفات الدولية.',
      latinTranslit: 'مُكيّف بالنقحرة؛ تحقق من قواعد التهجئة المفضلة في اللغة المستهدفة.',
    },
    readability: {
      compact: 'طول موجز ({count} أحرف) ييسر المسح البصري السريع.',
      extended: 'امتداد من {count} حرفاً: تحقق من التفاف النص في بطاقات الجوال الضيقة والعناوين.',
      longWarning: 'طول أحرف ممتد؛ تحقق من عدم الاقتطاع في الواجهة.',
    },
    criteria: {
      scriptExact: 'جميع الأحرف المرصودة تتوافق مع نظام الكتابة المتوقع.',
      scriptDeviation: 'تم رصد انحراف كتابي أو نقحرة مقارنة باللغة المستهدفة.',
      hygieneOk: 'لم يتم رصد أحرف تحكم أو تسلسلات UTF-16 تالفة أو بقايا قوالب.',
      hygieneIssue: 'أدت شذوذات نصية تقنية أو تكرار مفرط إلى خفض نظافة النص.',
      pronunciationEst: 'تقدير بنيوي مستمد من تتابع الحروف أو المقاطع (تحقق بالنطق جهراً).',
      pronunciationNone: 'يتعذر التقدير بدقة دون حركات واضحة أو سياق معجمي أصيل.',
      memorability: 'تقدير استرشادي قائم فقط على الإيجاز ووضوح البنية — وليس اختبار تذكر.',
      distMeasured: 'قورن حصراً بالأسماء الأخرى في الدفعة الحالية (وليس بحث تفرد خارجي).',
      distUnmeasured: 'يتطلب وجود مرشحين مقارنين في دفعة واحدة لحساب التميز النسبي.',
      categoryManual: 'مشتق مباشرة من تقييمك اليدوي لملاءمة الفئة.',
      categoryPending: 'التوافق مع "{category}" يعتمد على موجز مشروعك وبانتظار التقييم البشري.',
      naturalManual: 'يعكس تقييمك اليدوي ({rating}/5).',
      naturalAttested: 'اسم شخصي موثق من المدونة المرجعية؛ مع التحقق من أسلوب الاستخدام المرغوب.',
      naturalPending: 'البرمجيات المحلية لا تضمن الطبيعية اللغوية الأصيلة؛ بانتظار مراجعة متحدث أصلي.',
      culturalMatch: 'يشبه العلامة المعروفة "{term}" في الفحص المحلي. يلزم تدقيق ثقافي وقانوني.',
      culturalClear: 'لا تعارض في القائمة المحلية المحدودة؛ الأثر الثقافي الحقيقي يتطلب مراجعة متحدث أصلي.',
      brandPotential: 'تقدير بنيوي لقابلية استخدام العلامة. لا يتحقق من توفر النطاقات أو العلامات التجارية الرسمية.',
    },
    overallCompositeNote: '{measured} معايير مقاسة محلياً، {estimated} تقديرات بنيوية، {pending} بانتظار مراجعة بشرية أو خارجية.',
    soundIdentity: {
      easy: 'انطباع إبداعي: إيقاع واضح وسلس يلائم سهولة التذكر ضمن "{category}".',
      distinct: 'انطباع إبداعي: إيقاع مميز يعتمد وقعه الدقيق على طريقة نطقه في سياقك.',
    },
    weaknesses: {
      longFormat: 'طويل نسبياً للشارات المربعة وأيقونات التطبيقات وحدود المعرفات القصيرة.',
      mixedScripts: 'الخطوط المختلطة قد تسبب عوائق في لوحة المفاتيح عبر المناطق المختلفة.',
      trademarkMatch: 'احتمال التباس مع العلامة التجارية المعروفة "{term}".',
      arabicNoHarakat: 'التهجئة العربية غير المشكولة تتيح عدة قراءات محتملة للحركات القصيرة.',
      kanjiReading: 'نطق الكانجي ليس بديهياً دون توضيح فوريغانا.',
    },
    positives: {
      styleAligned: 'متوافق أسلوبياً مع "{style}" ضمن فئة {category}.',
      cleanUnicode: 'ترميز Unicode نظيف مناسب للنسخ والتصدير عبر المنصات.',
      easyPronunciation: 'يبدو الإيقاع الصوتي المقدر سلساً من النظرة الأولى.',
      uniqueInBatch: 'فريد ضمن دفعة المرشحين المولدة حالياً.',
    },
    colorIntentions: {
      primary: 'مرتكز أساسي للشعارات النصية والعناوين والإطارات الرئيسية',
      secondary: 'درجة مساندة للأقسام الثانوية والعمق البصري',
      surface: 'سطح خلفية يضمن تباين قراءة ميسراً',
      accent: 'لون إبراز مركز للمؤشرات التفاعلية والشارات',
    },
    improvements: {
      tryShort: 'جرّب صيغة موجزة مثل "{variant}" للمساحات الضيقة في الواجهة.',
      unifyScript: 'وحّد الأحرف في نظام كتابة واحد إذا كنت تستهدف مقروئية عالمية.',
      addArabicGuide: 'أرفق الاسم بتشكيل إرشادي أو نقحرة لاتينية لغير الناطقين بالعربية.',
      testAloud: 'اختبر الإيقاع بصوت عالٍ في جملة طبيعية وتحقق من الوضوح على الخلفيات الفاتحة والداكنة.',
    },
    variationRationales: {
      short: 'خيار موجز لعناوين الجوال والرموز المربعة',
      username: 'صيغة موحدة ملائمة للمعرفات الاجتماعية',
      altSpelling: 'تهجئة بديلة لاختبار التوفر',
    },
    exportText: {
      categoryStyle: 'الفئة / الأسلوب',
      targetLanguage: 'اللغة المستهدفة',
      scripts: 'أنظمة الكتابة',
      note: 'ملاحظة',
      origin: 'الأصل',
      meaning: 'المعنى',
      reading: 'القراءة',
      slogan: 'الشعار اللفظي',
    },
    comparisonObs: {
      lengthSpan: 'تتراوح أطوال الأسماء بين {min} و{max} حرفاً.',
      hasWarnings: 'يحمل خيار واحد على الأقل ملاحظة تتعلق بالخط أو النطق أو تشابه العلامات تستحق المراجعة.',
    },
  },
  tr: {
    scriptClasses: {
      latin: 'Alfabe (Latin)', arabic: 'Ebced (Arap yazısı)', hebrew: 'Ebced (İbrani yazısı)',
      cyrillic: 'Alfabe (Kiril)', greek: 'Alfabe (Yunan)', devanagari: 'Abugida (Devanagari)',
      bengali: 'Abugida (Bengal)', thai: 'Abugida (Tay yazısı)', hangul: 'Özellikli hece yazısı (Hangul)',
      hiragana: 'Moraik hece yazısı (Hiragana)', katakana: 'Moraik hece yazısı (Katakana)', han: 'Logografik (Han / Kanji)',
      other: 'Karma veya ortak semboller',
    },
    arabic: {
      noHarakat: 'Harekesiz Arapça metin: kesin sesletim yalnızca yazıma değil sözcük bilgisine bağlıdır.',
      withHarakat: 'Fonetik okumaya yardımcı {count} Arapça sesli hareke algılandı.',
      mixedScript: 'Aynı adda hem Arap hem Latin harfleri var; çift yönlü karma stilin kasıtlı olduğunu doğrulayın.',
      transliterated: 'Arapça hedef bağlamda Latinize veya yazı çevirili biçim kullanıldı; ana dil konuşuru onayı önerilir.',
    },
    japanese: {
      attested: 'Referans dizinden belgelenmiş Japonca biçim (kurgusal anime türetmelerinden ayrı).',
      animeCreative: 'Yaratıcı anime veya kurgu stili: geleneksel adlandırma yerine katakana veya romaji tınısı kullanabilir.',
      inspired: 'Yerel olarak oluşturulmuş Japonca esinli örüntü; kanji okuması ve kültürel nüans insan doğrulaması gerektirir.',
      kanjiNote: '{count} kanji karakteri içerir: furigana olmadan kesin okuma (on’yomi / kun’yomi) bağlama bağlıdır.',
      katakanaNote: '{count} katakana karakteri; stilize, yabancı kökenli veya kurgusal adlar için yaygındır.',
      hiraganaNote: '{count} hiragana karakteri düzenli mora okuması sağlar.',
    },
    thematicUniverses: {
      business: ['Marka ve ürün kimliği', 'Dijital ve ticari konumlandırma', 'Stüdyo veya ürün hattı adlandırması'],
      innovation: ['Bilimkurgu ve ileri teknoloji', 'Yazılım sistemleri ve yenilikçi projeler', 'Fütüristik oyunlar ve evren tasarımı'],
      anime: ['Anime ve manga hikâye anlatımı', 'Aksiyon veya stilize karakter öyküleri', 'Takma adlar ve görsel yaratıcı projeler'],
      personal: ['Kişisel veya edebi adlandırma', 'Gerçekçi karakter profilleri', 'Çağdaş veya tarihsel anlatılar'],
      fantasy: ['Fantastik edebiyat ve masaüstü RPG', 'Dünya kurgusu, krallıklar ve gruplar', 'Anlatı kampanyaları ve oyun lore’u'],
      creative: ['Editoryal ve yaratıcı projeler', 'Oyunlar, hikâyeler ve dijital kimlikler', 'Kavram adlandırması'],
    },
    audiences: {
      business: ['Kurucular, girişimler ve yaratıcı stüdyolar', 'Ürün ve marka ekipleri', 'Dijital ürün geliştiricileri'],
      innovation: ['Geliştiriciler, mühendisler ve bilimkurgu yazarları', 'Teknoloji ekipleri ve oyun stüdyoları'],
      fantasy: ['Yazarlar, oyun yöneticileri ve RPG oyuncuları', 'Evren tasarımcıları ve bağımsız oyun yapımcıları'],
      creative: ['İçerik üreticileri, yazarlar ve tasarımcılar', 'Yaratıcı topluluklar ve bağımsız projeler'],
    },
    fonts: {
      arabic: ['Noto Naskh Arabic / Amiri (klasik editoryal)', 'IBM Plex Sans Arabic / Cairo (modern geometrik)', 'Noto Kufi Arabic (yapılandırılmış başlık)'],
      cjk: ['Noto Sans CJK / Hiragino Kaku (dijital netlik)', 'Shippori Mincho / Noto Serif CJK (editoryal serif)', 'M PLUS Rounded (dostane modern)'],
      hangul: ['Pretendard / Noto Sans KR (modern arayüz)', 'Nanum Myeongjo / Noto Serif KR (edebi serif)'],
      cyrillicGreek: ['Plus Jakarta Sans / Manrope (geniş karakter desteği)', 'Cormorant Garamond / PT Serif (edebi serif)'],
      indicThai: ['Noto Sans / Kohinoor (temiz bitişik harfler)', 'Tiro / Noto Serif (özenli editoryal)'],
      latin: ['Plus Jakarta Sans / Outfit (temiz geometrik sans)', 'Cormorant Garamond / Fraunces (karakterli editoryal serif)', 'JetBrains Mono / IBM Plex Mono (teknik düzenli)'],
    },
    presets: {
      primary: 'Bu kategoriye uyarlanmış önerilen temel renk paleti ve tipografi.',
      minimal: 'Temiz açık zemin üzerinde yüksek okunurluklu editoryal sunum.',
      mono: 'Yazılım ve dijital arayüzler için yüksek kontrastlı teknik düzen.',
    },
    pronunciation: {
      arabicUnvocalized: 'Hareketsiz Arap yazısı: sesli işaretler olmadan mekanik telaffuz tahmini verilmez.',
      kanji: 'Kanji içerir: sözlü okuma harf kurallarına değil hedeflenen kanji okumasına bağlıdır.',
      latinCluster: 'Yoğun ünsüz kümeleri ({clusters}) hızlı telaffuzu yavaşlatabilir.',
      latinVowel: '~{syllables} tahmini ritim biriminde %{ratio} Latin ünlü oranı.',
      regularMora: '{count} hece/mora biriminde düzenli fonetik akış.',
      uncalibrated: 'Otomatik fonetik sezgisel analiz bu yazı için kalibre edilmemiştir; sesli insan kontrolü önerilir.',
    },
    risks: {
      mixedScripts: 'Karma yazı sistemleri algılandı: görsel tutarlılığı doğrulayın ve eş görünümlü karakter karışıklığından kaçının.',
      trademarkMatch: 'Ön yerel taramada bilinen "{term}" markasıyla sözcüksel yakınlık algılandı.',
    },
    morphology: {
      compound: '{count} sözcük/parça ayırıcı içeren bileşik yapı.',
      diacritics: '{count} ayırıcı işaret içerir: URL, form ve düz ASCII sistemlerde davranışı doğrulayın.',
      singleCompact: 'Ayırıcı veya karmaşık ayırıcı işaret içermeyen tekil kompakt yazım.',
    },
    transliteration: {
      nonLatin: 'Latin dışı yazı: uluslararası alan adları ve kullanıcı adları için tutarlı bir Latin çevriyazı belirleyin.',
      latinTranslit: 'Yazı çevirisiyle uyarlandı; hedef dildeki tercih edilen yazım kurallarını doğrulayın.',
    },
    readability: {
      compact: 'Hızlı görsel taramayı destekleyen kompakt uzunluk ({count} harf).',
      extended: '{count} harflik uzunluk: dar mobil kartlarda ve başlıklarda satır kaymasını kontrol edin.',
      longWarning: 'Uzun karakter sayısı; arayüz kırpılmasını doğrulayın.',
    },
    criteria: {
      scriptExact: 'Gözlemlenen tüm harfler beklenen yazı sistemiyle uyumludur.',
      scriptDeviation: 'Hedef dile göre yazı sapması veya yazı çevirisi algılandı.',
      hygieneOk: 'Kontrol karakteri, bozuk UTF-16 dizisi veya şablon artığı algılanmadı.',
      hygieneIssue: 'Teknik metin anormallikleri veya aşırı karakter tekrarı metin hijyenini düşürdü.',
      pronunciationEst: 'Ünlü/ünsüz ritminden veya moradan türetilen yapısal tahmin (sesli okuyarak doğrulayın).',
      pronunciationNone: 'Açık sesli işaretler veya yerel sözlük bağlamı olmadan güvenilir tahmin yapılamaz.',
      memorability: 'Yalnızca kısalık, düşük sembol gürültüsü ve yapısal netliğe dayalı sezgisel tahmin — bellek testi değildir.',
      distMeasured: 'Yalnızca mevcut serideki diğer adlarla karşılaştırıldı (harici benzersizlik araması değildir).',
      distUnmeasured: 'Göreli ayırt ediciliği hesaplamak için aynı seride diğer adaylar gerekir.',
      categoryManual: 'Doğrudan sizin manuel kategori uyumu puanınızdan türetildi.',
      categoryPending: '"{category}" ile uyum proje özetinize bağlıdır ve insan yargısı beklemektedir.',
      naturalManual: 'Manuel değerlendirme puanınızı yansıtır ({rating}/5).',
      naturalAttested: 'Referans derlemden belgelenmiş kişi adı; yine de bölgesel kullanım tonunu doğrulayın.',
      naturalPending: 'Çevrimdışı yazılım deyimsel doğallığı belgeleyemez; akıcı bir konuşur incelemesi bekleniyor.',
      culturalMatch: 'Yerel taramada bilinen "{term}" markasına benziyor. Kültürel ve hukuki onay gerekir.',
      culturalClear: 'Sınırlı yerel risk listesinde çakışma bulunmadı; gerçek kültürel etki ana dil incelemesi gerektirir.',
      brandPotential: 'Yapısal marka taşınabilirliği tahmini. Alan adı veya resmi marka tescil uygunluğunu DOĞRULAMAZ.',
    },
    overallCompositeNote: '{measured} yerel ölçülen ölçüt, {estimated} yapısal tahmin, {pending} insan veya harici inceleme bekliyor.',
    soundIdentity: {
      easy: 'Yaratıcı izlenim: "{category}" içinde kolay hatırlamaya uygun net ve akıcı ritim.',
      distinct: 'Yaratıcı izlenim: kesin tonu hedef bağlamdaki telaffuza bağlı belirgin ritim.',
    },
    weaknesses: {
      longFormat: 'Kare rozetler, uygulama simgeleri veya kısa kullanıcı adı sınırları için görece uzun.',
      mixedScripts: 'Karma yazılar farklı bölgelerde klavye giriş zorluğu yaratabilir.',
      trademarkMatch: 'Bilinen "{term}" markasıyla olası karışıklık.',
      arabicNoHarakat: 'Harekesiz Arapça yazım birden fazla kısa ünlü okumasına izin verir.',
      kanjiReading: 'Kanji telaffuzu furigana açıklaması olmadan kendiliğinden belli değildir.',
    },
    positives: {
      styleAligned: '{category} altında "{style}" ile stilistik olarak uyumlu.',
      cleanUnicode: 'Platformlar arası kopyalama ve dışa aktarıma uygun temiz Unicode kodlaması.',
      easyPronunciation: 'Tahmini sözlü akış ilk bakışta doğrudan görünüyor.',
      uniqueInBatch: 'Mevcut üretilen aday serisi içinde benzersiz.',
    },
    colorIntentions: {
      primary: 'Sözcük logoları, başlıklar ve ana çerçeve için birincil dayanak',
      secondary: 'İkincil bölümler ve görsel derinlik için destekleyici ton',
      surface: 'Erişilebilir okuma kontrastı sağlayan arka plan yüzeyi',
      accent: 'Etkileşimli ipuçları ve amblemler için odaklı vurgu tonu',
    },
    improvements: {
      tryShort: 'Dar arayüz alanları için "{variant}" gibi kompakt bir seçenek düşünün.',
      unifyScript: 'Evrensel okunabilirlik gerekiyorsa karakterleri tek yazı sisteminde birleştirin.',
      addArabicGuide: 'Arapça bilmeyen okurlar için harekeli kılavuz veya Latin çevriyazı ekleyin.',
      testAloud: 'Doğal bir cümlede sesli ritmi test edin ve açık/koyu arka planlarda okunabilirliği doğrulayın.',
    },
    variationRationales: {
      short: 'Mobil başlıklar ve kare işaretler için kompakt seçenek',
      username: 'Sosyal hesaplara uygun standart biçim',
      altSpelling: 'Uygunluk testi için alternatif yazım seçeneği',
    },
    exportText: {
      categoryStyle: 'Kategori / Stil',
      targetLanguage: 'Hedef dil',
      scripts: 'Yazı sistemleri',
      note: 'Not',
      origin: 'Köken',
      meaning: 'Anlam',
      reading: 'Okuma',
      slogan: 'Slogan',
    },
    comparisonObs: {
      lengthSpan: 'Harf uzunlukları {min} ile {max} karakter arasında değişiyor.',
      hasWarnings: 'En az bir seçenekte gözden geçirilmesi gereken yazı, telaffuz veya marka benzerliği notu bulunuyor.',
    },
  },
  ja: {
    scriptClasses: {
      latin: 'アルファベット（ラテン文字）', arabic: 'アブジャド（アラビア文字）', hebrew: 'アブジャド（ヘブライ文字）',
      cyrillic: 'アルファベット（キリル文字）', greek: 'アルファベット（ギリシャ文字）', devanagari: 'アブギダ（デーヴァナーガリー）',
      bengali: 'アブギダ（ベンガル文字）', thai: 'アブギダ（タイ文字）', hangul: '素性文字音節（ハングル）',
      hiragana: 'モーラ音節文字（ひらがな）', katakana: 'モーラ音節文字（カタカナ）', han: '表語文字（漢字・漢）',
      other: '混合または一般記号',
    },
    arabic: {
      noHarakat: '母音記号（ハラカト）なしのアラビア文字：正確な発音は綴りだけでなく語彙知識に依存します。',
      withHarakat: 'アラビア語母音記号が {count} 個検出され、音声読解に役立ちます。',
      mixedScript: '同じ名称にアラビア文字とラテン文字が混在しています。意図的な双方向表記か確認してください。',
      transliterated: 'アラビア語対象文脈でのラテン文字転写形式です。ネイティブ話者の確認を推奨します。',
    },
    japanese: {
      attested: '参照名簿に基づく実在確認済みの日本語名（創作アニメ造語とは区別）。',
      animeCreative: '創作アニメ・フィクション風：伝統的な戸籍名ではなくカタカナやローマ字の響きを用いる場合があります。',
      inspired: 'ローカル生成された和風パターンです。漢字の読みと文化的ニュアンスは人手確認が必要です。',
      kanjiNote: '{count} 文字の漢字を含みます：フリガナがない場合、正確な読み（音読み・訓読み）は文脈依存です。',
      katakanaNote: 'カタカナ {count} 文字。様式化された名前、外来風、創作名に適しています。',
      hiraganaNote: 'ひらがな {count} 文字。規則的なモーラリズムでの発音が可能です。',
    },
    thematicUniverses: {
      business: ['ブランド・製品アイデンティティ', 'デジタル・商業ポジショニング', 'スタジオや製品ラインの命名'],
      innovation: ['SF・先端テクノロジー', 'ソフトウェア基盤・革新プロジェクト', '未来的ゲームと世界観構築'],
      anime: ['アニメ・マンガの物語表現', 'アクションや様式美あるキャラクター造形', 'ペンネーム・ビジュアル創作'],
      personal: ['個人名・文芸命名', 'リアルなキャラクター設定', '現代劇・歴史物語'],
      fantasy: ['ファンタジー小説・TRPG', '世界観・王国・勢力の構築', '物語キャンペーンとゲーム伝承'],
      creative: ['編集・クリエイティブ企画', 'ゲーム・物語・デジタルID', 'コンセプトネーミング'],
    },
    audiences: {
      business: ['創業者・スタートアップ・制作スタジオ', 'プロダクト／ブランドチーム', 'デジタル製品開発者'],
      innovation: ['開発者・技術者・SF作家', 'テックチーム・ゲームスタジオ'],
      fantasy: ['作家・ゲームマスター・RPGプレイヤー', '世界観設計者・インディーゲーム制作者'],
      creative: ['コンテンツ制作者・ライター・デザイナー', '創作コミュニティ・個人プロジェクト'],
    },
    fonts: {
      arabic: ['Noto Naskh Arabic / Amiri（古典編集調）', 'IBM Plex Sans Arabic / Cairo（現代ジオメトリック）', 'Noto Kufi Arabic（構造的見出し）'],
      cjk: ['Noto Sans JP / ヒラギノ角ゴ（デジタル明瞭性）', 'しっぽり明朝 / Noto Serif JP（編集用明朝）', 'M PLUS Rounded（親しみやすい現代調）'],
      hangul: ['Pretendard / Noto Sans KR（現代UIゴシック）', 'Nanum Myeongjo / Noto Serif KR（文芸明朝）'],
      cyrillicGreek: ['Plus Jakarta Sans / Manrope（拡張文字対応）', 'Cormorant Garamond / PT Serif（文芸セリフ）'],
      indicThai: ['Noto Sans / Kohinoor（結合文字の可読性）', 'Tiro / Noto Serif（洗練された編集書体）'],
      latin: ['Plus Jakarta Sans / Outfit（端正な幾何学サンセリフ）', 'Cormorant Garamond / Fraunces（表情豊かなセリフ）', 'JetBrains Mono / IBM Plex Mono（構造的技術書体）'],
    },
    presets: {
      primary: 'このカテゴリに合わせて推奨される基本配色とタイポグラフィ。',
      minimal: '清潔なライト背景で高い可読性を保つ編集プレゼンテーション。',
      mono: 'ソフトウェアやデジタルUI向けのハイコントラスト技術レイアウト。',
    },
    pronunciation: {
      arabicUnvocalized: '母音記号なしのアラビア文字のため、機械的な発音推定は保留しています。',
      kanji: '漢字を含むため、音声読みは文字規則ではなく意図された漢字の読みに依存します。',
      latinCluster: '連続子音群（{clusters}）は速い口頭発音で詰まりやすい場合があります。',
      latinVowel: '推定 {syllables} リズム単位に対してラテン母音率 {ratio}%。',
      regularMora: '{count} 音節／モーラ単位の規則的な音声リズム。',
      uncalibrated: 'この文字体系向けの自動音韻推定は未調整です。口頭での人間確認を推奨します。',
    },
    risks: {
      mixedScripts: '複数の文字体系が混在しています。視覚的統一感とホモグリフ混同を確認してください。',
      trademarkMatch: 'ローカル予備検査で既知ブランド「{term}」との語彙的近接が検出されました。',
    },
    morphology: {
      compound: '{count} 個の語／要素区切りを含む複合構造。',
      diacritics: '{count} 個の補助記号を含みます：URL・フォーム・ASCII環境での扱いを検証してください。',
      singleCompact: '区切りや複雑な補助記号のない単一コンパクト表記。',
    },
    transliteration: {
      nonLatin: '非ラテン文字：海外ドメインやID向けに一貫したローマ字表記の定義を検討してください。',
      latinTranslit: '音訳により適応されています。対象言語の一般的な綴り慣習を確認してください。',
    },
    readability: {
      compact: 'コンパクトな長さ（{count} 文字）で素早く視認できます。',
      extended: '{count} 文字の幅：狭いモバイルカードや見出しでの折り返しを確認してください。',
      longWarning: '長めの文字数です。UIでの省略表示を確認してください。',
    },
    criteria: {
      scriptExact: '検出されたすべての文字が想定の文字体系と一致しています。',
      scriptDeviation: '対象言語に対して文字体系の相違または音訳が検出されました。',
      hygieneOk: '制御文字、不正なUTF-16配列、テンプレート残留は検出されませんでした。',
      hygieneIssue: '技術的な文字異常または過度な連続重複によりテキスト衛生が低下しました。',
      pronunciationEst: '母音・子音のリズムまたはモーラに基づく構造的推定（声に出して確認してください）。',
      pronunciationNone: '明示的な母音記号や語彙文脈なしでは信頼できる推定ができません。',
      memorability: '簡潔さ・記号ノイズの少なさ・構造の明瞭さのみに基づく推定であり、記憶テストではありません。',
      distMeasured: '現在のバッチ内の他候補とのみ比較（外部の商標・重複調査ではありません）。',
      distUnmeasured: '相対的な独自性を算出するには同一バッチの比較候補が必要です。',
      categoryManual: '手動で入力したカテゴリ適合評価から直接算出されました。',
      categoryPending: '「{category}」との適合性は企画要件に依存するため、人間による判断待ちです。',
      naturalManual: 'あなたの手動評価スコア（{rating}/5）を反映しています。',
      naturalAttested: '参照コーパスで確認された実在人名ですが、用途に合う語感は確認してください。',
      naturalPending: 'オフラインソフトではネイティブらしい自然さを保証できません。話者レビュー待ちです。',
      culturalMatch: 'ローカル検査で既知ブランド「{term}」に類似しています。文化的・法的確認が必要です。',
      culturalClear: '限定的なローカルリストでは競合なし。実際の文化的響きはネイティブ確認が必要です。',
      brandPotential: 'ブランド展開の構造的推定です。ドメインや公式商標の空き状況は確認しません。',
    },
    overallCompositeNote: 'ローカル計測 {measured} 項目、構造的推定 {estimated} 項目、人間・外部レビュー待ち {pending} 項目。',
    soundIdentity: {
      easy: '創作上の印象：「{category}」で明快に覚えやすい軽やかな響きです。',
      distinct: '創作上の印象：際立ったリズムを持ち、実際の印象は対象文脈での発音に左右されます。',
    },
    weaknesses: {
      longFormat: '正方形バッジ、アプリアイコン、短いハンドル制限にはやや長めです。',
      mixedScripts: '文字種の混在により地域ごとのキーボード入力が煩雑になる場合があります。',
      trademarkMatch: '既知商標「{term}」との混同リスクがあります。',
      arabicNoHarakat: '母音記号のないアラビア語綴りは複数の短母音読みを許します。',
      kanjiReading: 'フリガナ注記なしでは漢字の読み方が一意に決まりません。',
    },
    positives: {
      styleAligned: '{category} の「{style}」スタイルに適合しています。',
      cleanUnicode: 'マルチプラットフォームでのコピー・書き出しに適したクリーンなUnicode符号化です。',
      easyPronunciation: '推定発音リズムは一読して滑らかに見えます。',
      uniqueInBatch: '現在生成された候補バッチ内で重複がありません。',
    },
    colorIntentions: {
      primary: 'ワードマーク・見出し・主要フレームの基準色',
      secondary: '副次セクションと視覚的奥行きを支える補助トーン',
      surface: '可読コントラストを確保する背景サーフェス',
      accent: '操作サインやエンブレム用の焦点アクセント色',
    },
    improvements: {
      tryShort: '狭いUI領域向けに「{variant}」のような短縮案も検討してください。',
      unifyScript: '普遍的な可読性を優先する場合は単一の文字体系に統一してください。',
      addArabicGuide: '非アラビア語話者向けに母音付きガイドやラテン文字転写を併記してください。',
      testAloud: '自然な文中で声に出してリズムを試し、明暗両方の背景で視認性を確認してください。',
    },
    variationRationales: {
      short: 'モバイル見出しや正方形ロゴ向けの短縮案',
      username: 'SNSハンドル向けに正規化した形式',
      altSpelling: '空き状況テスト用の別表記案',
    },
    exportText: {
      categoryStyle: 'カテゴリ / スタイル',
      targetLanguage: '対象言語',
      scripts: '文字体系',
      note: '注記',
      origin: '由来',
      meaning: '意味',
      reading: '読み・解説',
      slogan: 'スローガン',
    },
    comparisonObs: {
      lengthSpan: '文字数は {min} 〜 {max} 文字の範囲です。',
      hasWarnings: '少なくとも1件に文字・発音・商標類似に関する要確認メモがあります。',
    },
  },
  ko: {
    scriptClasses: {
      latin: '알파벳(라틴)', arabic: '아브자드(아랍 문자)', hebrew: '아브자드(히브리 문자)',
      cyrillic: '알파벳(키릴)', greek: '알파벳(그리스)', devanagari: '아부기다(데바나가리)',
      bengali: '아부기다(벵골)', thai: '아부기다(태국 문자)', hangul: '자질 음절 문자(한글)',
      hiragana: '모라 음절 문자(히라가나)', katakana: '모라 음절 문자(가타카나)', han: '표의 문자(한자)',
      other: '혼합 또는 일반 기호',
    },
    arabic: {
      noHarakat: '모음 부호(하라카트)가 없는 아랍어 표기: 정확한 발음은 철자만이 아니라 어휘 지식에 따라 달라집니다.',
      withHarakat: '아랍어 모음 부호({count}개)가 감지되어 음성 읽기에 도움이 됩니다.',
      mixedScript: '아랍 문자와 라틴 문자가 함께 사용되었습니다. 양방향 혼용이 의도된 것인지 확인하세요.',
      transliterated: '아랍어 대상 문맥에서 라틴화 또는 음역된 형태입니다. 원어민 확인을 권장합니다.',
    },
    japanese: {
      attested: '참조 목록에서 확인된 일본어 형태(가상 애니메이션 조어와 구분됨).',
      animeCreative: '창작 애니메이션/픽션 스타일: 전통 호적 이름 대신 가타카나나 로마자 어감을 사용할 수 있습니다.',
      inspired: '로컬에서 생성된 일본풍 패턴으로, 한자 읽기와 문화적 뉘앙스는 사람의 확인이 필요합니다.',
      kanjiNote: '한자 {count}자 포함: 후리가나 없이는 정확한 읽기(음독/훈독)가 문맥에 따라 달라집니다.',
      katakanaNote: '가타카나 {count}자(스타일화된 이름, 외래어풍, 창작 이름에 흔히 사용).',
      hiraganaNote: '히라가나 {count}자(규칙적인 모라 단위 읽기 제공).',
    },
    thematicUniverses: {
      business: ['브랜드 및 제품 정체성', '디지털 및 상업적 포지셔닝', '스튜디오 또는 제품 라인 네이밍'],
      innovation: ['SF 및 미래 기술', '소프트웨어 시스템 및 혁신 프로젝트', '미래지향적 게임 및 세계관'],
      anime: ['애니메이션 및 만화 서사', '액션 또는 스타일리시한 캐릭터 서사', '필명 및 시각 창작 프로젝트'],
      personal: ['개인 또는 문학 네이밍', '사실적인 캐릭터 프로필', '현대극 또는 역사 서사'],
      fantasy: ['판타지 문학 및 TRPG', '세계관, 왕국 및 세력 구축', '서사 캠페인 및 게임 로어'],
      creative: ['편집 및 예술 프로젝트', '게임, 스토리텔링 및 디지털 아이덴티티', '콘셉트 네이밍'],
    },
    audiences: {
      business: ['창업자, 스타트업 및 크리에이티브 스튜디오', '제품 및 브랜드 팀', '디지털 제품 제작자'],
      innovation: ['개발자, 엔지니어 및 SF 작가', '테크 팀 및 게임 스튜디오'],
      fantasy: ['작가, 게임 마스터 및 RPG 플레이어', '세계관 설계자 및 인디 게임 제작자'],
      creative: ['콘텐츠 크리에이터, 작가 및 디자이너', '창작 커뮤니티 및 독립 프로젝트'],
    },
    fonts: {
      arabic: ['Noto Naskh Arabic / Amiri(고전 편집용)', 'IBM Plex Sans Arabic / Cairo(현대 기하학)', 'Noto Kufi Arabic(구조적 제목)'],
      cjk: ['Noto Sans CJK / Hiragino Kaku(디지털 선명도)', 'Shippori Mincho / Noto Serif CJK(편집 세리프)', 'M PLUS Rounded(친근한 현대풍)'],
      hangul: ['Pretendard / Noto Sans KR(현대 UI 산세리프)', 'Nanum Myeongjo / Noto Serif KR(문학 명조)'],
      cyrillicGreek: ['Plus Jakarta Sans / Manrope(넓은 글자 지원)', 'Cormorant Garamond / PT Serif(문학 세리프)'],
      indicThai: ['Noto Sans / Kohinoor(깔끔한 합자 표현)', 'Tiro / Noto Serif(정제된 편집체)'],
      latin: ['Plus Jakarta Sans / Outfit(깔끔한 기하학 산세리프)', 'Cormorant Garamond / Fraunces(개성 있는 세리프)', 'JetBrains Mono / IBM Plex Mono(구조적 기술체)'],
    },
    presets: {
      primary: '이 카테고리에 맞춰 권장되는 기본 색상 팔레트와 타이포그래피입니다.',
      minimal: '깔끔한 밝은 배경 위의 가독성 높은 에디토리얼 구성.',
      mono: '소프트웨어와 디지털 인터페이스에 적합한 고대비 기술 레이아웃.',
    },
    pronunciation: {
      arabicUnvocalized: '모음 표기가 없는 아랍 문자: 모음 부호 없이 기계적 발음 추정을 보류합니다.',
      kanji: '한자 포함: 실제 발음은 문자 규칙이 아니라 의도된 한자 읽기에 달려 있습니다.',
      latinCluster: '조밀한 자음군({clusters})은 빠른 발음을 어렵게 만들 수 있습니다.',
      latinVowel: '약 {syllables}개 리듬 단위 기준 라틴 모음 비율 {ratio}%.',
      regularMora: '{count}개 음절/모라 단위에 걸친 규칙적인 음성 리듬.',
      uncalibrated: '이 문자 체계에 대한 자동 음성 휴리스틱이 보정되지 않았습니다. 직접 발음 확인을 권장합니다.',
    },
    risks: {
      mixedScripts: '혼합 문자 체계 감지됨: 시각적 일관성을 확인하고 동형 문자 혼동을 피하세요.',
      trademarkMatch: '로컬 사전 선별에서 알려진 상표 "{term}"와 어휘적 유사성이 감지되었습니다.',
    },
    morphology: {
      compound: '{count}개의 단어/구분 기호가 포함된 복합 구조.',
      diacritics: '{count}개의 발음 구별 기호 포함: URL, 입력 폼, ASCII 시스템에서의 호환성을 확인하세요.',
      singleCompact: '구분 기호나 복잡한 발음 구별 기호가 없는 단일 컴팩트 철자.',
    },
    transliteration: {
      nonLatin: '비라틴 문자: 국제 도메인 및 핸들을 위해 일관된 로마자 표기를 정의하세요.',
      latinTranslit: '음역을 통해 적응됨: 대상 언어의 선호 철자 관례를 확인하세요.',
    },
    readability: {
      compact: '짧고 간결한 길이({count}자)로 빠른 시각적 인식이 가능합니다.',
      extended: '{count}자 길이: 좁은 모바일 카드와 헤더에서의 줄바꿈을 확인하세요.',
      longWarning: '길이가 긴 이름입니다. UI 잘림 여부를 확인하세요.',
    },
    criteria: {
      scriptExact: '관찰된 모든 문자가 예상 문자 체계와 일치합니다.',
      scriptDeviation: '대상 언어 대비 문자 이탈 또는 음역이 감지되었습니다.',
      hygieneOk: '제어 문자, 손상된 UTF-16 시퀀스 또는 템플릿 잔여물이 없습니다.',
      hygieneIssue: '기술적 텍스트 이상 또는 과도한 문자 반복으로 텍스트 위생 점수가 낮아졌습니다.',
      pronunciationEst: '모음/자음 리듬 또는 모라 기반 구조적 추정(소리 내어 확인하세요).',
      pronunciationNone: '명시적 모음 표기나 원어민 어휘 문맥 없이는 신뢰할 수 있는 추정이 불가능합니다.',
      memorability: '짧은 길이, 낮은 기호 잡음, 구조적 명료성만 반영한 휴리스틱 추정이며 기억력 테스트가 아닙니다.',
      distMeasured: '현재 배치 내 다른 이름들과만 비교되었습니다(외부 고유성 검색 아님).',
      distUnmeasured: '상대적 변별력을 계산하려면 같은 배치의 비교 후보가 필요합니다.',
      categoryManual: '카테고리 적합성 수동 평가 점수에서 직접 도출되었습니다.',
      categoryPending: '"{category}"와의 적합성은 프로젝트 브리프에 달려 있으며 사람 판단을 기다립니다.',
      naturalManual: '수동 평가 점수({rating}/5)를 반영합니다.',
      naturalAttested: '참조 말뭉치에서 확인된 실제 인명이나, 사용 어조는 여전히 확인이 필요합니다.',
      naturalPending: '오프라인 소프트웨어는 관용적 자연스러움을 보증할 수 없어 원어민 검토가 필요합니다.',
      culturalMatch: '로컬 선별에서 알려진 상표 "{term}"와 유사합니다. 문화적 및 법적 확인이 필요합니다.',
      culturalClear: '제한된 로컬 위험 목록에서는 충돌이 없으나, 실제 문화적 울림은 원어민 검토가 필요합니다.',
      brandPotential: '구조적 브랜드 이식성 추정치입니다. 도메인이나 공식 상표 사용 가능 여부는 확인하지 않습니다.',
    },
    overallCompositeNote: '로컬 측정 {measured}개 기준, 구조적 추정 {estimated}개, 사람/외부 검토 대기 {pending}개.',
    soundIdentity: {
      easy: '창의적 인상: "{category}"에서 또렷하게 기억되기 좋은 깔끔하고 친근한 리듬입니다.',
      distinct: '창의적 인상: 개성 있는 어조를 지녔으며 실제 느낌은 대상 문맥의 발음에 달려 있습니다.',
    },
    weaknesses: {
      longFormat: '정사각형 배지, 앱 아이콘 또는 짧은 핸들 제한에는 다소 길 수 있습니다.',
      mixedScripts: '혼합 문자는 지역별 키보드 입력에 불편을 줄 수 있습니다.',
      trademarkMatch: '알려진 상표 "{term}"와 혼동될 가능성이 있습니다.',
      arabicNoHarakat: '모음 없는 아랍어 철자는 여러 단모음 읽기를 허용합니다.',
      kanjiReading: '후리가나 표기 없이는 한자 발음이 자명하지 않습니다.',
    },
    positives: {
      styleAligned: '{category}의 "{style}" 스타일과 잘 어울립니다.',
      cleanUnicode: '플랫폼 간 복사 및 내보내기에 적합한 깔끔한 유니코드 인코딩입니다.',
      easyPronunciation: '추정 발음 리듬이 첫눈에 매끄러워 보입니다.',
      uniqueInBatch: '현재 생성된 후보 배치 내에서 고유합니다.',
    },
    colorIntentions: {
      primary: '워드마크, 제목 및 핵심 프레임을 위한 주된 기준 색',
      secondary: '보조 섹션과 시각적 깊이감을 위한 지원 톤',
      surface: '접근성 있는 가독성 대비를 보장하는 배경 표면',
      accent: '상호작용 단서와 엠블럼을 위한 집중 강조 톤',
    },
    improvements: {
      tryShort: '좁은 UI 공간에는 "{variant}" 같은 간결한 변형을 고려하세요.',
      unifyScript: '보편적 가독성이 필요하면 단일 문자 체계로 통일하세요.',
      addArabicGuide: '비(非)아랍어 사용자를 위해 모음 표기 안내 또는 로마자 음역을 병기하세요.',
      testAloud: '자연스러운 문장에서 소리 내어 리듬을 시험하고 밝은/어두운 배경에서의 가독성을 확인하세요.',
    },
    variationRationales: {
      short: '모바일 헤더와 정사각형 심볼용 컴팩트 옵션',
      username: '소셜 핸들에 적합한 표준화 형식',
      altSpelling: '사용 가능 여부 테스트용 대체 철자',
    },
    exportText: {
      categoryStyle: '카테고리 / 스타일',
      targetLanguage: '대상 언어',
      scripts: '문자 체계',
      note: '메모',
      origin: '기원',
      meaning: '의미',
      reading: '해석',
      slogan: '슬로건',
    },
    comparisonObs: {
      lengthSpan: '이름 길이는 {min}자에서 {max}자 사이입니다.',
      hasWarnings: '적어도 하나의 옵션에 문자, 발음 또는 상표 유사성 관련 검토 메모가 있습니다.',
    },
  },
  zh: {
    scriptClasses: {
      latin: '字母文字（拉丁字母）', arabic: '辅音音素文字（阿拉伯文）', hebrew: '辅音音素文字（希伯来文）',
      cyrillic: '字母文字（西里尔字母）', greek: '字母文字（希腊字母）', devanagari: '元音附标文字（天城文）',
      bengali: '元音附标文字（孟加拉文）', thai: '元音附标文字（泰文）', hangul: '特征音节文字（韩文）',
      hiragana: '音拍音节文字（平假名）', katakana: '音拍音节文字（片假名）', han: '语素文字（汉字）',
      other: '混合或通用符号',
    },
    arabic: {
      noHarakat: '无短元音符号（Harakat）的阿拉伯文：准确读音取决于词汇熟悉度，不能仅凭拼写推断。',
      withHarakat: '检测到 {count} 个阿拉伯语元音符号，有助于清晰拼读。',
      mixedScript: '同一名称中同时包含阿拉伯文和拉丁字母；请确认这种双向混排为有意设计。',
      transliterated: '阿拉伯语目标语境下使用了拉丁化或音译形式；建议由阿拉伯语母语者复核。',
    },
    japanese: {
      attested: '来自参考名录的实证日语形式（区别于虚构动漫造词）。',
      animeCreative: '创意动漫或虚构风格：可能采用片假名或罗马音韵律，而非传统户籍命名。',
      inspired: '本地生成的日语风格命名模式；汉字读音与文化语感需人工校验。',
      kanjiNote: '包含 {count} 个日语汉字：若无振假名标注，准确读音（音读/训读）取决于命名语境。',
      katakanaNote: '包含 {count} 个片假名字符，常用于风格化、外来语感或虚构命名。',
      hiraganaNote: '包含 {count} 个平假名字符，具备规律的音拍读音。',
    },
    thematicUniverses: {
      business: ['品牌与产品识别', '数字与商业定位', '工作室或产品线命名'],
      innovation: ['科幻与前沿科技', '软件系统与创新项目', '未来题材游戏与世界观构建'],
      anime: ['动漫与漫画叙事', '动作或风格化角色弧线', '笔名与视觉创意项目'],
      personal: ['个人或文学命名', '写实角色档案', '当代或历史叙事'],
      fantasy: ['奇幻文学与桌面角色扮演游戏', '世界观、王国与阵营构建', '剧情战役与游戏设定集'],
      creative: ['编辑与艺术创意项目', '游戏、故事与数字身份', '概念命名'],
    },
    audiences: {
      business: ['创始人、初创团队与创意工作室', '产品与品牌团队', '数字产品建设者'],
      innovation: ['开发者、工程师与科幻作者', '技术团队与游戏工作室'],
      fantasy: ['作家、主持人与 RPG 玩家', '世界观架构师与独立游戏创作者'],
      creative: ['内容创作者、作家与设计师', '创意社群与独立项目'],
    },
    fonts: {
      arabic: ['Noto Naskh Arabic / Amiri（经典编辑风）', 'IBM Plex Sans Arabic / Cairo（现代几何风）', 'Noto Kufi Arabic（结构化标题）'],
      cjk: ['Noto Sans CJK / Hiragino Kaku（数字清晰度）', 'Shippori Mincho / Noto Serif CJK（编辑衬线）', 'M PLUS Rounded（亲和现代）'],
      hangul: ['Pretendard / Noto Sans KR（现代界面）', 'Nanum Myeongjo / Noto Serif KR（文学衬线）'],
      cyrillicGreek: ['Plus Jakarta Sans / Manrope（完整扩展字形支持）', 'Cormorant Garamond / PT Serif（文学衬线）'],
      indicThai: ['Noto Sans / Kohinoor（连字清晰）', 'Tiro / Noto Serif（精致编辑体）'],
      latin: ['Plus Jakarta Sans / Outfit（简洁几何无衬线）', 'Cormorant Garamond / Fraunces（富有个性的衬线）', 'JetBrains Mono / IBM Plex Mono（结构化技术等宽）'],
    },
    presets: {
      primary: '与该类别相匹配的推荐基础配色与字体方向。',
      minimal: '浅色干净画布上的高可读性编辑呈现。',
      mono: '适用于软件与数字界面的高对比技术排版。',
    },
    pronunciation: {
      arabicUnvocalized: '未标音的阿拉伯文：缺乏元音符号时暂不作机械发音估算。',
      kanji: '包含汉字：口头读音取决于预期汉字读法，而非字母规则。',
      latinCluster: '密集辅音连缀（{clusters}）可能降低快速朗读流畅度。',
      latinVowel: '约 {syllables} 个估算节奏单位中拉丁元音占比为 {ratio}%。',
      regularMora: '跨 {count} 个音节/音拍单位的规律语音节奏。',
      uncalibrated: '自动语音启发式尚未针对此书写系统校准；建议人工试读。',
    },
    risks: {
      mixedScripts: '检测到混合书写系统：请核实视觉一致性并避免同形字混淆。',
      trademarkMatch: '在本地初筛中检测到与已知商标“{term}”的词形接近。',
    },
    morphology: {
      compound: '包含 {count} 个词语/片段分隔符的复合结构。',
      diacritics: '包含 {count} 个变音符号：请核查其在 URL、表单与纯 ASCII 系统中的兼容表现。',
      singleCompact: '无分隔符或复杂变音符号的单一紧凑拼写。',
    },
    transliteration: {
      nonLatin: '非拉丁文字：建议为跨境域名或账号制定一致的拉丁转写拼法。',
      latinTranslit: '经音译适配；请在目标语言中核查常用拼写惯例。',
    },
    readability: {
      compact: '长度精炼（{count} 个字母），便于快速视觉扫读。',
      extended: '长度共 {count} 个字母：请在窄屏移动端卡片与页眉中确认换行表现。',
      longWarning: '字符偏长；请核实界面截断风险。',
    },
    criteria: {
      scriptExact: '所有检测到的字符均符合目标书写系统。',
      scriptDeviation: '相对于目标语言检测到文字偏差或音译形式。',
      hygieneOk: '未检测到控制字符、损坏的 UTF-16 序列或模板残留。',
      hygieneIssue: '技术文本异常或过多重复字符降低了文本纯净度。',
      pronunciationEst: '基于元辅音节奏或音拍的结构估算（请出声朗读确认）。',
      pronunciationNone: '缺乏明确元音标注或母语词汇语境，无法可靠估算。',
      memorability: '仅基于紧凑度、低符号干扰与结构清晰度的启发式估算 — 并非记忆力测试。',
      distMeasured: '仅与当前批次中的其他候选名称对比（非外部全网查重）。',
      distUnmeasured: '需同一批次中的候选词方可计算相对独特性。',
      categoryManual: '直接源自您手动评定的类别匹配度评分。',
      categoryPending: '与“{category}”的契合度取决于项目需求，正等待人工判断。',
      naturalManual: '反映您的手动评分（{rating}/5）。',
      naturalAttested: '来自参考语料库的实证人名；仍请核实用词场合与语气。',
      naturalPending: '离线软件无法认证地道母语语感；尚待母语者审校。',
      culturalMatch: '本地筛查中与已知商标“{term}”相似，必须进行文化与法律审核。',
      culturalClear: '有限的本地风险清单中未见冲突；真实文化反响仍需母语者审核。',
      brandPotential: '结构化品牌可移植性估算（长度、排版整洁度及本地商标初查）。不核验域名或官方商标注册情况。',
    },
    overallCompositeNote: '本地实测 {measured} 项，结构估算 {estimated} 项，待人工或外部复核 {pending} 项。',
    soundIdentity: {
      easy: '创意听感：节奏明快亲和，适合在“{category}”中形成清晰记忆。',
      distinct: '创意听感：节奏独特鲜明，具体语感取决于目标语境中的实际读音。',
    },
    weaknesses: {
      longFormat: '对于方形徽章、应用图标或短账号长度限制而言偏长。',
      mixedScripts: '混合文字可能在不同地区造成键盘输入不便。',
      trademarkMatch: '可能与已知商标“{term}”产生混淆。',
      arabicNoHarakat: '未标元音的阿拉伯语拼写存在多种短元音读法。',
      kanjiReading: '若无振假名注释，汉字读音并非不言自明。',
    },
    positives: {
      styleAligned: '风格契合 {category} 下的“{style}”。',
      cleanUnicode: '纯净的 Unicode 编码，适合跨平台复制与导出。',
      easyPronunciation: '估算发音节奏乍看之下清晰顺畅。',
      uniqueInBatch: '在当前生成的候选批次中具有唯一性。',
    },
    colorIntentions: {
      primary: '字标、主标题与核心框架的主视觉锚点',
      secondary: '用于次级区块与视觉层次的辅助色调',
      surface: '确保文字无障碍可读对比度的背景基底',
      accent: '用于交互提示与徽章的聚焦点缀色',
    },
    improvements: {
      tryShort: '对于窄小 UI 空间，可考虑如“{variant}”之类的精简变体。',
      unifyScript: '如需普遍可读性，请将字符统一至同一书写系统。',
      addArabicGuide: '为非阿拉伯语读者配合标音指南或拉丁转写。',
      testAloud: '在自然语句中大声试读节奏，并核查浅色与深色背景下的清晰度。',
    },
    variationRationales: {
      short: '适用于移动端页眉与方形标识的紧凑方案',
      username: '适用于社交账号的规范化格式',
      altSpelling: '用于测试可用性的替代拼写方案',
    },
    exportText: {
      categoryStyle: '类别 / 风格',
      targetLanguage: '目标语言',
      scripts: '书写系统',
      note: '说明',
      origin: '来源',
      meaning: '含义',
      reading: '读解',
      slogan: '口号',
    },
    comparisonObs: {
      lengthSpan: '名称长度范围为 {min} 至 {max} 个字符。',
      hasWarnings: '至少有一个选项带有关于文字、发音或商标近似的提示需要复核。',
    },
  },
  ru: {
    scriptClasses: {
      latin: 'Алфавит (латиница)', arabic: 'Абджад (арабское письмо)', hebrew: 'Абджад (еврейское письмо)',
      cyrillic: 'Алфавит (кириллица)', greek: 'Алфавит (греческий)', devanagari: 'Абугида (деванагари)',
      bengali: 'Абугида (бенгальское)', thai: 'Абугида (тайское письмо)', hangul: 'Фонетико-слоговое (хангыль)',
      hiragana: 'Мораическая слоговая (хирагана)', katakana: 'Мораическая слоговая (катакана)', han: 'Логографическое (хань / кандзи)',
      other: 'Смешанные или общие символы',
    },
    arabic: {
      noHarakat: 'Арабский текст без харакатов (кратких гласных): точное произношение зависит от знания лексики, а не только от написания.',
      withHarakat: 'Обнаружены арабские диакритические гласные ({count}), облегчающие фонетическое чтение.',
      mixedScript: 'В одном имени сочетаются арабские и латинские символы; убедитесь, что двунаправленное смешение намеренно.',
      transliterated: 'Латинизированная или транслитерированная форма для арабского контекста; рекомендуется проверка носителем языка.',
    },
    japanese: {
      attested: 'Подтверждённая японская форма из справочного каталога (в отличие от вымышленных аниме-неологизмов).',
      animeCreative: 'Творческий стиль аниме или фикшна: может опираться на звучание катаканы или ромадзи вместо традиционных имён.',
      inspired: 'Локально составленный паттерн в японском стиле; чтение кандзи и культурные нюансы требуют проверки человеком.',
      kanjiNote: 'Содержит {count} иероглиф(а/ов) кандзи: точное чтение (онъёми / кунъёми) зависит от контекста без фуриганы.',
      katakanaNote: '{count} символ(а/ов) катаканы, характерных для стилизованных, заимствованных или вымышленных имён.',
      hiraganaNote: '{count} символ(а/ов) хираганы, обеспечивающих регулярное мораическое чтение.',
    },
    thematicUniverses: {
      business: ['Айдентика бренда и продукта', 'Цифровое и коммерческое позиционирование', 'Нейминг студии или линейки продуктов'],
      innovation: ['Научная фантастика и технологии будущего', 'Программные системы и инновационные проекты', 'Футуристичные игры и создание миров'],
      anime: ['Аниме и манга-повествование', 'Экшен и стилизованные арки персонажей', 'Псевдонимы и визуальные творческие проекты'],
      personal: ['Личный или литературный нейминг', 'Реалистичные профили персонажей', 'Современные или исторические сюжеты'],
      fantasy: ['Фэнтези-литература и настольные НРИ', 'Создание миров, королевств и фракций', 'Сюжетные кампании и лор игр'],
      creative: ['Редакционные и художественные проекты', 'Игры, сторителлинг и цифровые идентичности', 'Концептуальный нейминг'],
    },
    audiences: {
      business: ['Основатели, стартапы и креативные студии', 'Продуктовые и бренд-команды', 'Создатели цифровых продуктов'],
      innovation: ['Разработчики, инженеры и авторы НФ', 'Тех-команды и игровые студии'],
      fantasy: ['Авторы, мастера игр и игроки НРИ', 'Создатели миров и инди-игр'],
      creative: ['Контент-мейкеры, писатели и дизайнеры', 'Творческие сообщества и независимые проекты'],
    },
    fonts: {
      arabic: ['Noto Naskh Arabic / Amiri (классический редакционный)', 'IBM Plex Sans Arabic / Cairo (современный геометрический)', 'Noto Kufi Arabic (структурированные заголовки)'],
      cjk: ['Noto Sans CJK / Hiragino Kaku (цифровая чёткость)', 'Shippori Mincho / Noto Serif CJK (редакционная антиква)', 'M PLUS Rounded (дружелюбный современный)'],
      hangul: ['Pretendard / Noto Sans KR (современный интерфейс)', 'Nanum Myeongjo / Noto Serif KR (литературная антиква)'],
      cyrillicGreek: ['Plus Jakarta Sans / Manrope (чистая поддержка кириллицы)', 'Cormorant Garamond / PT Serif (литературная антиква)'],
      indicThai: ['Noto Sans / Kohinoor (чёткие лигатуры)', 'Tiro / Noto Serif (выверенный редакционный)'],
      latin: ['Plus Jakarta Sans / Outfit (чистый геометрический гротеск)', 'Cormorant Garamond / Fraunces (характерная антиква)', 'JetBrains Mono / IBM Plex Mono (технический моноширинный)'],
    },
    presets: {
      primary: 'Рекомендуемая базовая палитра и типографика, подобранная под эту категорию.',
      minimal: 'Высокочитаемая редакционная подача на чистом светлом фоне.',
      mono: 'Контрастный технический макет для программного обеспечения и цифровых интерфейсов.',
    },
    pronunciation: {
      arabicUnvocalized: 'Невокализованное арабское письмо: автоматическая оценка произношения приостановлена без знаков гласных.',
      kanji: 'Содержит кандзи: устное чтение зависит от задуманного чтения иероглифов, а не от правил букв.',
      latinCluster: 'Плотные стечения согласных ({clusters}) могут замедлять быстрое произношение.',
      latinVowel: 'Доля латинских гласных {ratio}% в ~{syllables} оценочных ритмических единицах.',
      regularMora: 'Регулярный фонетический ритм в {count} слоговых/мораических единицах.',
      uncalibrated: 'Автоматическая фонетическая эвристика не откалибрована для этой письменности; рекомендуется устная проверка.',
    },
    risks: {
      mixedScripts: 'Обнаружены смешанные системы письма: проверьте визуальную цельность и исключите путаницу гомоглифов.',
      trademarkMatch: 'При локальном предварительном скрининге выявлена лексическая близость к известной марке «{term}».',
    },
    morphology: {
      compound: 'Составная структура с {count} разделителем(-ями) слов или сегментов.',
      diacritics: 'Включает {count} диакритический(-х) знак(а): проверьте поведение в URL, формах и ASCII.',
      singleCompact: 'Единое компактное написание без разделителей и сложной диакритики.',
    },
    transliteration: {
      nonLatin: 'Нелатинское письмо: стоит определить последовательную латинскую романизацию для доменов и никнеймов.',
      latinTranslit: 'Адаптировано транслитерацией; проверьте принятые нормы правописания в целевом языке.',
    },
    readability: {
      compact: 'Компактная длина ({count} букв), удобная для быстрого визуального считывания.',
      extended: 'Длина {count} букв: проверьте перенос строк на узких мобильных карточках и в шапках.',
      longWarning: 'Увеличенная длина символов; проверьте обрезку в интерфейсе.',
    },
    criteria: {
      scriptExact: 'Все обнаруженные буквы соответствуют ожидаемой системе письма.',
      scriptDeviation: 'Выявлено отклонение письменности или транслитерация относительно целевого языка.',
      hygieneOk: 'Управляющие символы, битые последовательности UTF-16 и остатки шаблонов не обнаружены.',
      hygieneIssue: 'Технические аномалии текста или чрезмерные повторы снизили чистоту текста.',
      pronunciationEst: 'Структурная оценка по чередованию гласных/согласных или мор (проверьте вслух).',
      pronunciationNone: 'Невозможно надёжно оценить без явных гласных или лексического контекста носителя.',
      memorability: 'Эвристическая оценка только по компактности и чистоте формы — не заменяет тест запоминаемости.',
      distMeasured: 'Сравнено строго с другими именами текущей подборки (не является внешним поиском уникальности).',
      distUnmeasured: 'Требуются другие кандидаты в подборке для расчёта относительной выразности.',
      categoryManual: 'Получено напрямую из вашей ручной оценки соответствия категории.',
      categoryPending: 'Соответствие категории «{category}» зависит от брифа проекта и ожидает оценки человека.',
      naturalManual: 'Отражает вашу ручную оценку ({rating}/5).',
      naturalAttested: 'Подтверждённое личное имя из справочного корпуса; всё равно проверьте желаемый стиль.',
      naturalPending: 'Офлайн-программа не может сертифицировать идиоматическую естественность; требуется проверка носителем.',
      culturalMatch: 'Похоже на известную марку «{term}» по локальной проверке. Требуется культурная и юридическая проверка.',
      culturalClear: 'Конфликтов в ограниченном локальном списке не найдено; реальное восприятие требует оценки носителя.',
      brandPotential: 'Структурная оценка переносимости бренда. НЕ проверяет занятость доменов или официальных товарных знаков.',
    },
    overallCompositeNote: '{measured} локально измеренных критериев, {estimated} структурных оценок, {pending} ожидают человеческой или внешней проверки.',
    soundIdentity: {
      easy: 'Творческое впечатление: чёткий, доступный ритм, подходящий для лёгкого запоминания в «{category}».',
      distinct: 'Творческое впечатление: характерная каденция, точный оттенок которой зависит от произношения в контексте.',
    },
    weaknesses: {
      longFormat: 'Довольно длинное для квадратных бейджей, иконок приложений или коротких никнеймов.',
      mixedScripts: 'Смешанное письмо может создавать неудобства при вводе с клавиатуры в разных регионах.',
      trademarkMatch: 'Возможная путаница с известным товарным знаком «{term}».',
      arabicNoHarakat: 'Невокализованное арабское написание допускает несколько вариантов чтения кратких гласных.',
      kanjiReading: 'Чтение кандзи неочевидно без подсказки фуриганы.',
    },
    positives: {
      styleAligned: 'Стилистически согласовано со стилем «{style}» в категории {category}.',
      cleanUnicode: 'Чистая кодировка Unicode, готовая к копированию и экспорту между платформами.',
      easyPronunciation: 'Оценочный ритм произношения выглядит лёгким на первый взгляд.',
      uniqueInBatch: 'Уникально в текущей сгенерированной подборке кандидатов.',
    },
    colorIntentions: {
      primary: 'Основной якорь для логотипов, заголовков и ключевых рамок',
      secondary: 'Поддерживающий тон для второстепенных секций и глубины',
      surface: 'Фоновая поверхность, обеспечивающая читаемый контраст',
      accent: 'Акцентный тон для интерактивных сигналов и эмблем',
    },
    improvements: {
      tryShort: 'Рассмотрите компактный вариант, например «{variant}», для узких элементов интерфейса.',
      unifyScript: 'Объедините символы в одной системе письма, если требуется универсальная читаемость.',
      addArabicGuide: 'Добавьте вокализованную подсказку или латинскую романизацию для неарабоязычных читателей.',
      testAloud: 'Проверьте ритм вслух в живой фразе и читаемость на светлом и тёмном фоне.',
    },
    variationRationales: {
      short: 'Компактный вариант для мобильных шапок и квадратных знаков',
      username: 'Нормализованный формат для социальных хэндлов',
      altSpelling: 'Альтернативное написание для проверки доступности',
    },
    exportText: {
      categoryStyle: 'Категория / Стиль',
      targetLanguage: 'Целевой язык',
      scripts: 'Письменности',
      note: 'Примечание',
      origin: 'Происхождение',
      meaning: 'Значение',
      reading: 'Чтение',
      slogan: 'Слоган',
    },
    comparisonObs: {
      lengthSpan: 'Длина имён составляет от {min} до {max} символов.',
      hasWarnings: 'Как минимум один вариант содержит примечание о письме, произношении или близости к марке.',
    },
  },
};

const ALL_REPORT_MESSAGES: Record<string, ReportMessages> = {
  en: EN_REPORT_MESSAGES,
  fr: FR_REPORT_MESSAGES,
  ...CORE_OTHER_REPORT_MESSAGES,
  ...REPORT_MESSAGES_EXTRA,
};

export function getReportMessages(language: string): ReportMessages {
  const dataKey = canonicalLanguage(resolveCanonicalLocale(language));
  return ALL_REPORT_MESSAGES[dataKey] || EN_REPORT_MESSAGES;
}

export function interpolateReportMsg(
  template: string,
  vars: Record<string, string | number>
): string {
  let out = template;
  for (const [k, v] of Object.entries(vars)) {
    out = out.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
  }
  return out;
}
