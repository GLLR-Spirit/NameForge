import type { LanguageCode } from '../types';
import type {
  NameOriginClassification,
  PronunciationDifficultyLevel,
  QualityCriterionKey,
  ReportVerificationStatus,
} from '../types/nameInsight';
import { canonicalLanguage, LocaleDataKey, resolveCanonicalLocale } from './localeRegistry';
import { NAME_INTELLIGENCE_EXTRAS } from './nameIntelligenceExtras';

export interface NameIntelligenceLabels {
  reportTitle: string;
  executiveBadge: string;
  sectionTitles: {
    s01: string;
    s02: string;
    s03: string;
    s04: string;
    s05: string;
    s06: string;
  };
  originClassifications: Record<NameOriginClassification, string>;
  verificationStatuses: Record<ReportVerificationStatus, string>;
  criteriaLabels: Record<QualityCriterionKey, string>;
  criteriaMethods: {
    'automatic-rule': string;
    'batch-comparison': string;
    'structural-estimate': string;
    'human-rating': string;
    'safety-screen': string;
    unmeasured: string;
  };
  pronunciationLevels: Record<PronunciationDifficultyLevel, string>;
  actions: {
    printReport: string;
    exportTxt: string;
    exportJson: string;
    compareNames: string;
    backToGenerator: string;
  };
  labels: {
    analyzedName: string;
    generationMethod: string;
    generationMethods: {
      'attested-dataset': string;
      'algorithmic-engine': string;
      'custom-input': string;
    };
    originClassification: string;
    overallStatus: string;
    writingDirection: string;
    alphabetClass: string;
    syllabicUnits: string;
    pronunciationDifficulty: string;
    phoneticProfile: string;
    morphologicalNotes: string;
    transliteration: string;
    ambiguitiesRisks: string;
    arabicChecks: string;
    japaneseChecks: string;
    soundIdentityHeading: string;
    soundIdentityDisclaimer: string;
    thematicUniverses: string;
    targetAudience: string;
    categoryCompatibility: string;
    visualPresets: string;
    presetNames: {
      'archetype-primary': string;
      'minimal-editorial': string;
      'modern-mono': string;
    };
    typographyGuide: string;
    categorizedVariations: string;
    variationGroups: {
      short: string;
      extended: string;
      alternativeSpelling: string;
      username: string;
      logoFriendly: string;
    };
    visualExtensions: string;
    extensionChannels: {
      social: string;
      profile: string;
      website: string;
      brand: string;
      gaming: string;
    };
    strengths: string;
    weaknesses: string;
    improvements: string;
    recommendedVariations: string;
    potentialConfusions: string;
    usageRecommendations: string;
    verificationChecklist: string;
    completedBadge: string;
    pendingBadge: string;
    checklistItems: {
      scriptConsistency: string;
      textCleanliness: string;
      readabilityStructure: string;
      batchComparison: string;
      preliminarySafety: string;
      nativeSpeakerReview: string;
      trademarkRegistry: string;
      domainAvailability: string;
    };
  };
  comparison: {
    openBatchCompare: string;
    batchCompareTitle: string;
    fromBatch: string;
    customPlaceholder: string;
    addCustomButton: string;
    tableCriterion: string;
    lengthMetric: string;
    measuredAvgMetric: string;
    inspectReport: string;
    summaryTitle: string;
    compactLeader: string;
    readabilityLeader: string;
    ratingLeader: string;
    noFakeWinnerNote: string;
    sourceLabels: {
      saved: string;
      batch: string;
      custom: string;
    };
  };
}

const EN_LABELS: NameIntelligenceLabels = {
  reportTitle: 'Name Intelligence Report',
  executiveBadge: 'Transparent evaluation & decision support',
  sectionTitles: {
    s01: '01. Name Identification & Structure',
    s02: '02. Linguistic Analysis',
    s03: '03. Quality Evaluation (10 Criteria)',
    s04: '04. Creative & Semantic Analysis',
    s05: '05. Visual Identity & Name Variations',
    s06: '06. Recommendations & Decision',
  },
  originClassifications: {
    algorithmic: 'Algorithmic composition',
    'language-inspired': 'Language-inspired creative pattern',
    'source-attested': 'Source-attested personal name',
    'native-reviewed': 'Human-rated / reviewed',
    unverified: 'Unverified custom input',
  },
  verificationStatuses: {
    'automatically-verified': 'Automatically verified',
    'automatically-evaluated': 'Automatically evaluated',
    estimated: 'Estimated (structural)',
    'requires-human-review': 'Requires human review',
    'native-review-pending': 'Native review pending',
    'not-verified': 'Not verified',
    'insufficient-data': 'Insufficient data',
  },
  criteriaLabels: {
    scriptIntegrity: 'Script integrity',
    textHygiene: 'Text hygiene',
    pronunciation: 'Pronunciation clarity',
    readability: 'Length & readability',
    memorability: 'Compactness & memorability',
    distinctiveness: 'Batch distinctiveness',
    categoryFit: 'Category relevance',
    naturalness: 'Language naturalness',
    culturalSuitability: 'Cultural suitability',
    brandPotential: 'Commercial & brand portability',
  },
  criteriaMethods: {
    'automatic-rule': 'Deterministic script/Unicode rule',
    'batch-comparison': 'Batch candidate comparison',
    'structural-estimate': 'Structural heuristic estimate',
    'human-rating': 'Your manual rating',
    'safety-screen': 'Local risk & trademark screen',
    unmeasured: 'Not measurable offline',
  },
  pronunciationLevels: {
    easy: 'Straightforward',
    moderate: 'Moderate',
    challenging: 'Challenging / context-dependent',
    unknown: 'Cannot estimate reliably',
  },
  actions: {
    printReport: 'Print',
    exportTxt: 'Export .TXT',
    exportJson: 'Export .JSON',
    compareNames: 'Compare Names',
    backToGenerator: 'Open Generator',
  },
  labels: {
    analyzedName: 'Analyzed name',
    generationMethod: 'Source mode',
    generationMethods: {
      'attested-dataset': 'Attested dataset',
      'algorithmic-engine': 'Local generator engine',
      'custom-input': 'Custom entry',
    },
    originClassification: 'Origin classification',
    overallStatus: 'Verification status',
    writingDirection: 'Writing direction',
    alphabetClass: 'Script system',
    syllabicUnits: 'Syllabic / structural segmentation',
    pronunciationDifficulty: 'Indicative pronunciation',
    phoneticProfile: 'Phonetic & rhythmic observations',
    morphologicalNotes: 'Morphological & structural notes',
    transliteration: 'Transliteration & portability',
    ambiguitiesRisks: 'Potential ambiguities & risks',
    arabicChecks: 'Arabic orthography & diacritics check',
    japaneseChecks: 'Japanese script breakdown',
    soundIdentityHeading: 'Creative sound impression',
    soundIdentityDisclaimer: 'Interpretive creative reading only — not an objective phonetic law.',
    thematicUniverses: 'Relevant thematic contexts',
    targetAudience: 'Likely target contexts',
    categoryCompatibility: 'Category fit assessment',
    visualPresets: 'Preview visual direction',
    presetNames: {
      'archetype-primary': 'Category Signature',
      'minimal-editorial': 'Minimalist Editorial',
      'modern-mono': 'Structured Mono',
    },
    typographyGuide: 'Script-compatible typography',
    categorizedVariations: 'Structured name variations',
    variationGroups: {
      short: 'Short / compact',
      extended: 'Extended',
      alternativeSpelling: 'Alternative spelling',
      username: 'Handle / username',
      logoFriendly: 'Monogram / logo mark',
    },
    visualExtensions: 'Channel adaptation examples',
    extensionChannels: {
      social: 'Social handle',
      profile: 'Display profile',
      website: 'Domain concept',
      brand: 'Brand wordmark',
      gaming: 'Player tag',
    },
    strengths: 'Observed strengths',
    weaknesses: 'Observed limitations',
    improvements: 'Practical improvement paths',
    recommendedVariations: 'Actionable variation ideas',
    potentialConfusions: 'Confusion & ambiguity alerts',
    usageRecommendations: 'Suggested applications',
    verificationChecklist: 'Transparency & verification checklist',
    completedBadge: 'Done',
    pendingBadge: 'Pending',
    checklistItems: {
      scriptConsistency: 'Automatic character & script check',
      textCleanliness: 'Unicode & formatting hygiene check',
      readabilityStructure: 'Length & structural segmentation analysis',
      batchComparison: 'Uniqueness check across current batch',
      preliminarySafety: 'Local known-mark & risk screen',
      nativeSpeakerReview: 'Native speaker naturalness & idiom review',
      trademarkRegistry: 'Official trademark registry search (WIPO/EUIPO/USPTO/INPI)',
      domainAvailability: 'Live domain & social handle availability check',
    },
  },
  comparison: {
    openBatchCompare: 'Compare batch',
    batchCompareTitle: 'Compare generated names side by side',
    fromBatch: 'Add from current batch…',
    customPlaceholder: 'Enter any custom name to compare…',
    addCustomButton: 'Add',
    tableCriterion: 'Criterion',
    lengthMetric: 'Letters',
    measuredAvgMetric: 'Measured avg',
    inspectReport: 'Inspect report',
    summaryTitle: 'Comparative summary',
    compactLeader: 'Most compact:',
    readabilityLeader: 'Highest readability signal:',
    ratingLeader: 'Highest user rating:',
    noFakeWinnerNote: 'Comparison highlights measurable traits alongside pending human criteria; no automated check replaces human review or legal clearance.',
    sourceLabels: {
      saved: 'Saved',
      batch: 'Current batch',
      custom: 'Custom',
    },
  },
};

const FR_LABELS: NameIntelligenceLabels = {
  reportTitle: 'Rapport d’Intelligence du Nom',
  executiveBadge: 'Évaluation transparente et aide à la décision',
  sectionTitles: {
    s01: '01. Identification et structure du nom',
    s02: '02. Analyse linguistique',
    s03: '03. Évaluation qualité (10 critères)',
    s04: '04. Analyse créative et sémantique',
    s05: '05. Identité visuelle et déclinaisons',
    s06: '06. Recommandations et décision',
  },
  originClassifications: {
    algorithmic: 'Composition algorithmique',
    'language-inspired': 'Création inspirée d’une langue',
    'source-attested': 'Prénom attesté sur source',
    'native-reviewed': 'Évalué par un utilisateur',
    unverified: 'Saisie personnalisée non vérifiée',
  },
  verificationStatuses: {
    'automatically-verified': 'Vérifié automatiquement',
    'automatically-evaluated': 'Évalué automatiquement',
    estimated: 'Estimé (structurel)',
    'requires-human-review': 'Revue humaine requise',
    'native-review-pending': 'Validation native en attente',
    'not-verified': 'Non vérifié',
    'insufficient-data': 'Données insuffisantes',
  },
  criteriaLabels: {
    scriptIntegrity: 'Intégrité du script',
    textHygiene: 'Hygiène textuelle',
    pronunciation: 'Clarté de prononciation',
    readability: 'Longueur et lisibilité',
    memorability: 'Compacité et mémorisation',
    distinctiveness: 'Distinctivité dans le lot',
    categoryFit: 'Pertinence catégorie',
    naturalness: 'Naturalité linguistique',
    culturalSuitability: 'Adéquation culturelle',
    brandPotential: 'Potentiel de marque et portabilité',
  },
  criteriaMethods: {
    'automatic-rule': 'Règle déterministe de script/Unicode',
    'batch-comparison': 'Comparaison avec le lot courant',
    'structural-estimate': 'Estimation structurelle indicative',
    'human-rating': 'Votre note manuelle',
    'safety-screen': 'Filtrage local risques & marques',
    unmeasured: 'Non mesurable hors-ligne',
  },
  pronunciationLevels: {
    easy: 'Fluide / directe',
    moderate: 'Modérée',
    challenging: 'Exigeante / contextuelle',
    unknown: 'Estimation impossible',
  },
  actions: {
    printReport: 'Imprimer',
    exportTxt: 'Exporter .TXT',
    exportJson: 'Exporter .JSON',
    compareNames: 'Comparer les noms',
    backToGenerator: 'Ouvrir le générateur',
  },
  labels: {
    analyzedName: 'Nom analysé',
    generationMethod: 'Mode d’origine',
    generationMethods: {
      'attested-dataset': 'Base attestée',
      'algorithmic-engine': 'Moteur générateur local',
      'custom-input': 'Saisie libre',
    },
    originClassification: 'Classification d’origine',
    overallStatus: 'Statut de vérification',
    writingDirection: 'Sens d’écriture',
    alphabetClass: 'Famille d’écriture',
    syllabicUnits: 'Segmentation syllabique / structurelle',
    pronunciationDifficulty: 'Difficulté de prononciation indicative',
    phoneticProfile: 'Observations rythmiques et sonores',
    morphologicalNotes: 'Notes morphologiques et structurelles',
    transliteration: 'Translittération et portabilité',
    ambiguitiesRisks: 'Ambiguïtés et risques potentiels',
    arabicChecks: 'Vérification orthographique et voyelles arabes',
    japaneseChecks: 'Répartition des écritures japonaises',
    soundIdentityHeading: 'Perception sonore créative',
    soundIdentityDisclaimer: 'Lecture créative interprétative uniquement — ne constitue pas une loi phonétique.',
    thematicUniverses: 'Univers thématiques pertinents',
    targetAudience: 'Publics ou contextes cibles',
    categoryCompatibility: 'Compatibilité avec la catégorie',
    visualPresets: 'Prévisualiser une direction visuelle',
    presetNames: {
      'archetype-primary': 'Signature catégorie',
      'minimal-editorial': 'Éditorial minimaliste',
      'modern-mono': 'Tech & Mono',
    },
    typographyGuide: 'Typographies compatibles avec le script',
    categorizedVariations: 'Déclinaisons structurées du nom',
    variationGroups: {
      short: 'Courte / compacte',
      extended: 'Étendue',
      alternativeSpelling: 'Graphie alternative',
      username: 'Pseudo / identifiant',
      logoFriendly: 'Monogramme / sigle',
    },
    visualExtensions: 'Exemples d’extensions par canal',
    extensionChannels: {
      social: 'Identifiant social',
      profile: 'Nom de profil',
      website: 'Concept de domaine',
      brand: 'Logotype marque',
      gaming: 'Tag joueur',
    },
    strengths: 'Forces observées',
    weaknesses: 'Limites observées',
    improvements: 'Pistes d’amélioration concrètes',
    recommendedVariations: 'Variantes recommandées avec justification',
    potentialConfusions: 'Risques de confusion et ambiguïtés',
    usageRecommendations: 'Usages conseillés',
    verificationChecklist: 'Liste de contrôle et transparence',
    completedBadge: 'Fait',
    pendingBadge: 'À vérifier',
    checklistItems: {
      scriptConsistency: 'Contrôle automatique des caractères et du script',
      textCleanliness: 'Contrôle d’hygiène Unicode et formatage',
      readabilityStructure: 'Analyse de longueur et segmentation structurelle',
      batchComparison: 'Vérification de distinctivité dans le lot',
      preliminarySafety: 'Filtrage local des marques connues et termes sensibles',
      nativeSpeakerReview: 'Relecture par un locuteur natif (ton, naturel, argot)',
      trademarkRegistry: 'Recherche officielle de marques (INPI, EUIPO, USPTO, WIPO)',
      domainAvailability: 'Vérification en ligne des domaines et pseudos',
    },
  },
  comparison: {
    openBatchCompare: 'Comparer le lot',
    batchCompareTitle: 'Comparer les noms générés côte à côte',
    fromBatch: 'Ajouter depuis ce lot…',
    customPlaceholder: 'Saisir un nom personnalisé à comparer…',
    addCustomButton: 'Ajouter',
    tableCriterion: 'Critère',
    lengthMetric: 'Lettres',
    measuredAvgMetric: 'Moy. mesurée',
    inspectReport: 'Ouvrir le rapport',
    summaryTitle: 'Synthèse comparative',
    compactLeader: 'Plus compact :',
    readabilityLeader: 'Meilleur signal de lisibilité :',
    ratingLeader: 'Mieux noté par vous :',
    noFakeWinnerNote: 'La comparaison distingue les mesures locales des critères nécessitant une validation humaine ou juridique.',
    sourceLabels: {
      saved: 'Enregistré',
      batch: 'Lot actuel',
      custom: 'Personnalisé',
    },
  },
};

type RecursivePartial<T> = {
  [K in keyof T]?: T[K] extends Record<string, unknown> ? RecursivePartial<T[K]> : T[K];
};

const COMPACT_OVERRIDES: Partial<Record<LocaleDataKey, RecursivePartial<NameIntelligenceLabels>>> = {
  es: {
    reportTitle: 'Informe de Inteligencia del Nombre',
    executiveBadge: 'Evaluación transparente y apoyo a la decisión',
    sectionTitles: {
      s01: '01. Identificación y estructura del nombre',
      s02: '02. Análisis lingüístico',
      s03: '03. Evaluación de calidad (10 criterios)',
      s04: '04. Análisis creativo y semántico',
      s05: '05. Identidad visual y variantes',
      s06: '06. Recomendaciones y decisión',
    },
    originClassifications: {
      algorithmic: 'Composición algorítmica',
      'language-inspired': 'Creación inspirada en el idioma',
      'source-attested': 'Nombre atestiguado en fuente',
      'native-reviewed': 'Revisado por el usuario',
      unverified: 'Entrada personalizada sin verificar',
    },
    verificationStatuses: {
      'automatically-verified': 'Verificado automáticamente',
      'automatically-evaluated': 'Evaluado automáticamente',
      estimated: 'Estimado (estructural)',
      'requires-human-review': 'Requiere revisión humana',
      'native-review-pending': 'Revisión nativa pendiente',
      'not-verified': 'No verificado',
      'insufficient-data': 'Datos insuficientes',
    },
    criteriaLabels: {
      scriptIntegrity: 'Integridad de escritura',
      textHygiene: 'Higiene del texto',
      pronunciation: 'Claridad de pronunciación',
      readability: 'Longitud y legibilidad',
      memorability: 'Compacidad y memorización',
      distinctiveness: 'Distintividad en el lote',
      categoryFit: 'Relevancia de categoría',
      naturalness: 'Naturalidad lingüística',
      culturalSuitability: 'Adecuación cultural',
      brandPotential: 'Portabilidad y potencial de marca',
    },
    actions: { printReport: 'Imprimir', exportTxt: 'Exportar .TXT', exportJson: 'Exportar .JSON', compareNames: 'Comparar nombres', backToGenerator: 'Abrir generador' },
    comparison: { openBatchCompare: 'Comparar lote', summaryTitle: 'Resumen comparativo', compactLeader: 'Más compacto:', readabilityLeader: 'Mayor legibilidad:', ratingLeader: 'Mejor valorado:', customPlaceholder: 'Introduce un nombre para comparar…', addCustomButton: 'Añadir' },
  },
  de: {
    reportTitle: 'Namens-Intelligenzbericht',
    executiveBadge: 'Transparente Bewertung & Entscheidungshilfe',
    sectionTitles: {
      s01: '01. Namensidentifikation & Struktur',
      s02: '02. Linguistische Analyse',
      s03: '03. Qualitätsbewertung (10 Kriterien)',
      s04: '04. Kreative & semantische Analyse',
      s05: '05. Visuelle Identität & Varianten',
      s06: '06. Empfehlungen & Entscheidung',
    },
    originClassifications: {
      algorithmic: 'Algorithmische Komposition',
      'language-inspired': 'Sprachinspirierte Schöpfung',
      'source-attested': 'Quellenbelegter Name',
      'native-reviewed': 'Vom Nutzer bewertet',
      unverified: 'Ungeprüfte Eigeneingabe',
    },
    verificationStatuses: {
      'automatically-verified': 'Automatisch geprüft',
      'automatically-evaluated': 'Automatisch bewertet',
      estimated: 'Geschätzt (strukturell)',
      'requires-human-review': 'Menschliche Prüfung nötig',
      'native-review-pending': 'Muttersprachliche Prüfung ausstehend',
      'not-verified': 'Nicht verifiziert',
      'insufficient-data': 'Unzureichende Daten',
    },
    criteriaLabels: {
      scriptIntegrity: 'Schriftkonsistenz',
      textHygiene: 'Texthygiene',
      pronunciation: 'Ausspracheklarheit',
      readability: 'Länge & Lesbarkeit',
      memorability: 'Einprägsamkeit',
      distinctiveness: 'Eigenständigkeit im Stapel',
      categoryFit: 'Kategorie-Passung',
      naturalness: 'Sprachliche Natürlichkeit',
      culturalSuitability: 'Kulturelle Eignung',
      brandPotential: 'Marken-Portabilität',
    },
    actions: { printReport: 'Drucken', exportTxt: 'Export .TXT', exportJson: 'Export .JSON', compareNames: 'Namen vergleichen', backToGenerator: 'Generator öffnen' },
    comparison: { openBatchCompare: 'Stapel vergleichen', summaryTitle: 'Vergleichsübersicht', compactLeader: 'Kompaktester Name:', readabilityLeader: 'Beste Lesbarkeit:', ratingLeader: 'Höchste Bewertung:', customPlaceholder: 'Eigenen Namen zum Vergleichen eingeben…', addCustomButton: 'Hinzufügen' },
  },
  it: {
    reportTitle: 'Report di Intelligenza del Nome',
    executiveBadge: 'Valutazione trasparente e supporto decisionale',
    sectionTitles: {
      s01: '01. Identificazione e struttura del nome',
      s02: '02. Analisi linguistica',
      s03: '03. Valutazione qualità (10 criteri)',
      s04: '04. Analisi creativa e semantica',
      s05: '05. Identità visiva e varianti',
      s06: '06. Raccomandazioni e decisione',
    },
    originClassifications: {
      algorithmic: 'Composizione algoritmica',
      'language-inspired': 'Creazione ispirata alla lingua',
      'source-attested': 'Nome attestato da fonte',
      'native-reviewed': 'Valutato dall’utente',
      unverified: 'Voce personalizzata non verificata',
    },
    verificationStatuses: {
      'automatically-verified': 'Verificato automaticamente',
      'automatically-evaluated': 'Valutato automaticamente',
      estimated: 'Stimato (strutturale)',
      'requires-human-review': 'Richiede revisione umana',
      'native-review-pending': 'Revisione madrelingua in attesa',
      'not-verified': 'Non verificato',
      'insufficient-data': 'Dati insufficienti',
    },
    criteriaLabels: {
      scriptIntegrity: 'Integrità della scrittura',
      textHygiene: 'Igiene del testo',
      pronunciation: 'Chiarezza di pronuncia',
      readability: 'Lunghezza e leggibilità',
      memorability: 'Compattezza e memorabilità',
      distinctiveness: 'Distintività nel lotto',
      categoryFit: 'Pertinenza categoria',
      naturalness: 'Naturalezza linguistica',
      culturalSuitability: 'Idoneità culturale',
      brandPotential: 'Portabilità e potenziale brand',
    },
    actions: { printReport: 'Stampa', exportTxt: 'Esporta .TXT', exportJson: 'Esporta .JSON', compareNames: 'Confronta nomi', backToGenerator: 'Apri generatore' },
    comparison: { openBatchCompare: 'Confronta lotto', summaryTitle: 'Sintesi comparativa', compactLeader: 'Più compatto:', readabilityLeader: 'Migliore leggibilità:', ratingLeader: 'Più votato:', customPlaceholder: 'Inserisci un nome da confrontare…', addCustomButton: 'Aggiungi' },
  },
  pt: {
    reportTitle: 'Relatório de Inteligência do Nome',
    executiveBadge: 'Avaliação transparente e apoio à decisão',
    sectionTitles: {
      s01: '01. Identificação e estrutura do nome',
      s02: '02. Análise linguística',
      s03: '03. Avaliação de qualidade (10 critérios)',
      s04: '04. Análise criativa e semântica',
      s05: '05. Identidade visual e variações',
      s06: '06. Recomendações e decisão',
    },
    originClassifications: {
      algorithmic: 'Composição algorítmica',
      'language-inspired': 'Criação inspirada no idioma',
      'source-attested': 'Nome atestado em fonte',
      'native-reviewed': 'Avaliado pelo usuário',
      unverified: 'Entrada personalizada não verificada',
    },
    verificationStatuses: {
      'automatically-verified': 'Verificado automaticamente',
      'automatically-evaluated': 'Avaliado automaticamente',
      estimated: 'Estimado (estrutural)',
      'requires-human-review': 'Requer revisão humana',
      'native-review-pending': 'Revisão nativa pendente',
      'not-verified': 'Não verificado',
      'insufficient-data': 'Dados insuficientes',
    },
    criteriaLabels: {
      scriptIntegrity: 'Integridade da escrita',
      textHygiene: 'Higiene do texto',
      pronunciation: 'Clareza de pronúncia',
      readability: 'Comprimento e legibilidade',
      memorability: 'Concisão e memorização',
      distinctiveness: 'Distintividade no lote',
      categoryFit: 'Aderência à categoria',
      naturalness: 'Naturalidade linguística',
      culturalSuitability: 'Adequação cultural',
      brandPotential: 'Portabilidade e potencial de marca',
    },
    actions: { printReport: 'Imprimir', exportTxt: 'Exportar .TXT', exportJson: 'Exportar .JSON', compareNames: 'Comparar nomes', backToGenerator: 'Abrir gerador' },
    comparison: { openBatchCompare: 'Comparar lote', summaryTitle: 'Resumo comparativo', compactLeader: 'Mais compacto:', readabilityLeader: 'Maior legibilidade:', ratingLeader: 'Melhor avaliado:', customPlaceholder: 'Digite um nome para comparar…', addCustomButton: 'Adicionar' },
  },
  ar: {
    reportTitle: 'تقرير ذكاء الاسم الشامل',
    executiveBadge: 'تقييم شفاف ودعم لاتخاذ القرار',
    sectionTitles: {
      s01: '01. تعريف الاسم وبنيته',
      s02: '02. التحليل اللغوي والكتابي',
      s03: '03. تقييم الجودة (10 معايير)',
      s04: '04. التحليل الإبداعي والدلالي',
      s05: '05. الهوية البصرية والتنويعات',
      s06: '06. التوصيات والقرار النهائي',
    },
    originClassifications: {
      algorithmic: 'تركيب خوارزمي محلي',
      'language-inspired': 'نمط إبداعي مستوحى من اللغة',
      'source-attested': 'اسم شخصي موثّق المصدر',
      'native-reviewed': 'مُقيّم بشريًا',
      unverified: 'إدخال مخصص غير متحقق منه',
    },
    verificationStatuses: {
      'automatically-verified': 'تم التحقق آليًا',
      'automatically-evaluated': 'تم التقييم آليًا',
      estimated: 'تقدير بنيوي',
      'requires-human-review': 'يتطلب مراجعة بشرية',
      'native-review-pending': 'بانتظار مراجعة متحدث أصلي',
      'not-verified': 'غير متحقق منه',
      'insufficient-data': 'بيانات غير كافية',
    },
    criteriaLabels: {
      scriptIntegrity: 'سلامة الخط ونظام الكتابة',
      textHygiene: 'نظافة النص والترميز',
      pronunciation: 'وضوح النطق المبدئي',
      readability: 'الطول وسهولة القراءة',
      memorability: 'الإيجاز وسهولة التذكر',
      distinctiveness: 'التفرّد ضمن الدفعة',
      categoryFit: 'ملاءمة الفئة',
      naturalness: 'الطبيعية اللغوية',
      culturalSuitability: 'الملاءمة الثقافية',
      brandPotential: 'قابلية الاستخدام كعلامة',
    },
    actions: { printReport: 'طباعة', exportTxt: 'تصدير .TXT', exportJson: 'تصدير .JSON', compareNames: 'مقارنة الأسماء', backToGenerator: 'فتح المولّد' },
    comparison: { openBatchCompare: 'مقارنة المجموعة', summaryTitle: 'ملخص المقارنة', compactLeader: 'الأكثر إيجازًا:', readabilityLeader: 'أعلى وضوح قراءة:', ratingLeader: 'الأعلى تقييمًا:', customPlaceholder: 'أدخل اسمًا للمقارنة…', addCustomButton: 'إضافة', tableCriterion: 'المعيار' },
  },
  tr: {
    reportTitle: 'Kapsamlı Ad Zekâsı Raporu',
    executiveBadge: 'Şeffaf değerlendirme ve karar desteği',
    sectionTitles: {
      s01: '01. Ad Kimliği ve Yapısı',
      s02: '02. Dilbilimsel Analiz',
      s03: '03. Kalite Değerlendirmesi (10 Ölçüt)',
      s04: '04. Yaratıcı ve Anlamsal Analiz',
      s05: '05. Görsel Kimlik ve Varyasyonlar',
      s06: '06. Öneriler ve Karar',
    },
    originClassifications: {
      algorithmic: 'Algoritmik bileşim',
      'language-inspired': 'Dilden esinlenen yaratıcı ad',
      'source-attested': 'Kaynakla doğrulanmış ad',
      'native-reviewed': 'Kullanıcı tarafından değerlendirildi',
      unverified: 'Doğrulanmamış özel giriş',
    },
    verificationStatuses: {
      'automatically-verified': 'Otomatik doğrulandı',
      'automatically-evaluated': 'Otomatik değerlendirildi',
      estimated: 'Tahmini (yapısal)',
      'requires-human-review': 'İnsan incelemesi gerekli',
      'native-review-pending': 'Ana dil incelemesi bekliyor',
      'not-verified': 'Doğrulanmadı',
      'insufficient-data': 'Yetersiz veri',
    },
    criteriaLabels: {
      scriptIntegrity: 'Yazı sistemi bütünlüğü',
      textHygiene: 'Metin ve kodlama temizliği',
      pronunciation: 'Telaffuz açıklığı',
      readability: 'Uzunluk ve okunabilirlik',
      memorability: 'Kısalık ve akılda kalıcılık',
      distinctiveness: 'Liste içi özgünlük',
      categoryFit: 'Kategori uyumu',
      naturalness: 'Dilsel doğallık',
      culturalSuitability: 'Kültürel uygunluk',
      brandPotential: 'Marka taşınabilirliği',
    },
    actions: { printReport: 'Yazdır', exportTxt: '.TXT İndir', exportJson: '.JSON İndir', compareNames: 'Adları Karşılaştır', backToGenerator: 'Oluşturucuyu Aç' },
    comparison: { openBatchCompare: 'Listeyi karşılaştır', summaryTitle: 'Karşılaştırma özeti', compactLeader: 'En kısa:', readabilityLeader: 'En okunaklı:', ratingLeader: 'En yüksek puan:', customPlaceholder: 'Karşılaştırmak için ad yazın…', addCustomButton: 'Ekle' },
  },
  ja: {
    reportTitle: 'ネーミング総合インテリジェンスレポート',
    executiveBadge: '透明性の高い評価と意思決定サポート',
    sectionTitles: {
      s01: '01. 名前の識別と構造',
      s02: '02. 言語・文字分析',
      s03: '03. 品質評価（10項目）',
      s04: '04. 創作的・意味的分析',
      s05: '05. ビジュアル方向性と派生案',
      s06: '06. 推奨事項と最終判断',
    },
    originClassifications: {
      algorithmic: 'アルゴリズム合成',
      'language-inspired': '言語着想の創作名',
      'source-attested': '出典確認済みの名前',
      'native-reviewed': 'ユーザー評価済み',
      unverified: '未検証の自由入力',
    },
    verificationStatuses: {
      'automatically-verified': '自動検証済み',
      'automatically-evaluated': '自動評価済み',
      estimated: '推定（構造ベース）',
      'requires-human-review': '人の確認が必要',
      'native-review-pending': '母語話者の確認待ち',
      'not-verified': '未検証',
      'insufficient-data': 'データ不足',
    },
    criteriaLabels: {
      scriptIntegrity: '文字体系の整合性',
      textHygiene: 'テキストと表記の整然性',
      pronunciation: '発音の明瞭さ',
      readability: '長さと読みやすさ',
      memorability: '簡潔さと記憶定着性',
      distinctiveness: 'バッチ内の独自性',
      categoryFit: 'カテゴリ適合性',
      naturalness: '言語的な自然さ',
      culturalSuitability: '文化的適合性',
      brandPotential: 'ブランド汎用性',
    },
    actions: { printReport: '印刷', exportTxt: '.TXT出力', exportJson: '.JSON出力', compareNames: '名前を比較', backToGenerator: 'ジェネレーターを開く' },
    comparison: { openBatchCompare: '一括比較', summaryTitle: '比較サマリー', compactLeader: '最も簡潔:', readabilityLeader: '読みやすさ指標トップ:', ratingLeader: '最高評価:', customPlaceholder: '比較したい名前を入力…', addCustomButton: '追加' },
  },
  ko: {
    reportTitle: '이름 인텔리전스 종합 리포트',
    executiveBadge: '투명한 평가 및 의사결정 지원',
    sectionTitles: {
      s01: '01. 이름 식별 및 구조',
      s02: '02. 언어 및 문자 분석',
      s03: '03. 품질 평가 (10개 기준)',
      s04: '04. 창의적 · 의미적 분석',
      s05: '05. 시각적 정체성 및 변형안',
      s06: '06. 권장 사항 및 결정',
    },
    originClassifications: {
      algorithmic: '알고리즘 조합',
      'language-inspired': '언어에서 영감을 얻은 창작',
      'source-attested': '출처 확인된 이름',
      'native-reviewed': '사용자 평가됨',
      unverified: '미검증 사용자 입력',
    },
    verificationStatuses: {
      'automatically-verified': '자동 검증됨',
      'automatically-evaluated': '자동 평가됨',
      estimated: '추정치 (구조 기반)',
      'requires-human-review': '사람의 검토 필요',
      'native-review-pending': '원어민 검토 대기',
      'not-verified': '미검증',
      'insufficient-data': '데이터 부족',
    },
    criteriaLabels: {
      scriptIntegrity: '문자 체계 일관성',
      textHygiene: '텍스트 및 유니코드 정합성',
      pronunciation: '발음 명확성',
      readability: '길이 및 가독성',
      memorability: '간결함 및 기억 용이성',
      distinctiveness: '목록 내 차별성',
      categoryFit: '카테고리 적합성',
      naturalness: '언어적 자연스러움',
      culturalSuitability: '문화적 적절성',
      brandPotential: '브랜드 확장성',
    },
    actions: { printReport: '인쇄', exportTxt: '.TXT 내보내기', exportJson: '.JSON 내보내기', compareNames: '이름 비교', backToGenerator: '생성기 열기' },
    comparison: { openBatchCompare: '목록 비교', summaryTitle: '비교 요약', compactLeader: '가장 간결함:', readabilityLeader: '가독성 신호 우수:', ratingLeader: '최고 평점:', customPlaceholder: '비교할 이름 입력…', addCustomButton: '추가' },
  },
  zh: {
    reportTitle: '名称智能分析与决策报告',
    executiveBadge: '透明评估与命名决策支持',
    sectionTitles: {
      s01: '01. 名称识别与结构',
      s02: '02. 语言与文字分析',
      s03: '03. 质量评估（10项指标）',
      s04: '04. 创意与语义分析',
      s05: '05. 视觉识别与名称变体',
      s06: '06. 实用建议与决策清单',
    },
    originClassifications: {
      algorithmic: '算法组合生成',
      'language-inspired': '受语言启发的创意名称',
      'source-attested': '有出处记载的名称',
      'native-reviewed': '用户已评分',
      unverified: '未验证的自定义输入',
    },
    verificationStatuses: {
      'automatically-verified': '已自动校验',
      'automatically-evaluated': '已自动评估',
      estimated: '结构估算',
      'requires-human-review': '需人工复核',
      'native-review-pending': '待母语者审核',
      'not-verified': '未验证',
      'insufficient-data': '数据不足',
    },
    criteriaLabels: {
      scriptIntegrity: '文字体系一致性',
      textHygiene: '文本与编码规范性',
      pronunciation: '发音清晰度',
      readability: '长度与可读性',
      memorability: '简洁度与记忆度',
      distinctiveness: '同批区分度',
      categoryFit: '类别契合度',
      naturalness: '语言自然度',
      culturalSuitability: '文化适配度',
      brandPotential: '品牌通用潜力',
    },
    actions: { printReport: '打印', exportTxt: '导出 .TXT', exportJson: '导出 .JSON', compareNames: '对比名称', backToGenerator: '打开生成器' },
    comparison: { openBatchCompare: '对比本批', summaryTitle: '对比摘要', compactLeader: '最简洁:', readabilityLeader: '可读性最高:', ratingLeader: '评分最高:', customPlaceholder: '输入任意名称进行对比…', addCustomButton: '添加' },
  },
  ru: {
    reportTitle: 'Интеллектуальный отчёт по имени',
    executiveBadge: 'Прозрачная оценка и поддержка выбора',
    sectionTitles: {
      s01: '01. Идентификация и структура имени',
      s02: '02. Лингвистический анализ',
      s03: '03. Оценка качества (10 критериев)',
      s04: '04. Творческий и семантический анализ',
      s05: '05. Визуальная айдентика и вариации',
      s06: '06. Рекомендации и решение',
    },
    originClassifications: {
      algorithmic: 'Алгоритмическая композиция',
      'language-inspired': 'Стилизация на основе языка',
      'source-attested': 'Подтверждённое источником имя',
      'native-reviewed': 'Оценено пользователем',
      unverified: 'Непроверенный пользовательский ввод',
    },
    verificationStatuses: {
      'automatically-verified': 'Автопроверка пройдена',
      'automatically-evaluated': 'Оценено автоматически',
      estimated: 'Оценка (структурная)',
      'requires-human-review': 'Нужна проверка человеком',
      'native-review-pending': 'Ожидает носителя языка',
      'not-verified': 'Не проверено',
      'insufficient-data': 'Недостаточно данных',
    },
    criteriaLabels: {
      scriptIntegrity: 'Целостность письменности',
      textHygiene: 'Чистота текста и Unicode',
      pronunciation: 'Ясность произношения',
      readability: 'Длина и читаемость',
      memorability: 'Краткость и запоминаемость',
      distinctiveness: 'Выделимость в подборке',
      categoryFit: 'Соответствие категории',
      naturalness: 'Языковая естественность',
      culturalSuitability: 'Культурная уместность',
      brandPotential: 'Бренд-потенциал и переносимость',
    },
    actions: { printReport: 'Печать', exportTxt: 'Экспорт .TXT', exportJson: 'Экспорт .JSON', compareNames: 'Сравнить имена', backToGenerator: 'Открыть генератор' },
    comparison: { openBatchCompare: 'Сравнить подборку', summaryTitle: 'Сводка сравнения', compactLeader: 'Самое компактное:', readabilityLeader: 'Лучшая читаемость:', ratingLeader: 'Высшая оценка:', customPlaceholder: 'Введите имя для сравнения…', addCustomButton: 'Добавить' },
  },
  hi: {
    reportTitle: 'नाम इंटेलिजेंस रिपोर्ट',
    executiveBadge: 'पारदर्शी मूल्यांकन और निर्णय सहायता',
    sectionTitles: {
      s01: '01. नाम पहचान और संरचना',
      s02: '02. भाषाई विश्लेषण',
      s03: '03. गुणवत्ता मूल्यांकन (10 मानदंड)',
      s04: '04. रचनात्मक और अर्थ विश्लेषण',
      s05: '05. दृश्य पहचान और विविध रूप',
      s06: '06. सुझाव और निर्णय',
    },
    originClassifications: {
      algorithmic: 'एल्गोरिदमिक संयोजन',
      'language-inspired': 'भाषा-प्रेरित रचना',
      'source-attested': 'स्रोत-प्रमाणित नाम',
      'native-reviewed': 'उपयोगकर्ता द्वारा समीक्षित',
      unverified: 'असत्यापित कस्टम इनपुट',
    },
    verificationStatuses: {
      'automatically-verified': 'स्वचालित रूप से सत्यापित',
      'automatically-evaluated': 'स्वचालित मूल्यांकित',
      estimated: 'अनुमानित (संरचनात्मक)',
      'requires-human-review': 'मानवीय समीक्षा आवश्यक',
      'native-review-pending': 'मूल वक्ता समीक्षा लंबित',
      'not-verified': 'सत्यापित नहीं',
      'insufficient-data': 'अपर्याप्त डेटा',
    },
    criteriaLabels: {
      scriptIntegrity: 'लिपि की एकरूपता',
      textHygiene: 'टेक्स्ट एवं यूनिकोड स्वच्छता',
      pronunciation: 'उच्चारण स्पष्टता',
      readability: 'लंबाई और पठनीयता',
      memorability: 'संक्षिप्तता और स्मरणीयता',
      distinctiveness: 'बैच में विशिष्टता',
      categoryFit: 'श्रेणी उपयुक्तता',
      naturalness: 'भाषाई स्वाभाविकता',
      culturalSuitability: 'सांस्कृतिक उपयुक्तता',
      brandPotential: 'ब्रांड और पोर्टेबिलिटी क्षमता',
    },
    actions: { printReport: 'प्रिंट', exportTxt: '.TXT निर्यात', exportJson: '.JSON निर्यात', compareNames: 'नामों की तुलना करें', backToGenerator: 'जनरेटर खोलें' },
    comparison: { openBatchCompare: 'बैच तुलना करें', summaryTitle: 'तुलनात्मक सारांश', compactLeader: 'सबसे संक्षिप्त:', readabilityLeader: 'सर्वश्रेष्ठ पठनीयता:', ratingLeader: 'उच्चतम रेटिंग:', customPlaceholder: 'तुलना के लिए नाम दर्ज करें…', addCustomButton: 'जोड़ें' },
  },
  nl: {
    reportTitle: 'Naamintelligentierapport',
    executiveBadge: 'Transparante evaluatie en keuzehulp',
    sectionTitles: {
      s01: '01. Naamidentificatie en structuur',
      s02: '02. Taalkundige analyse',
      s03: '03. Kwaliteitsbeoordeling (10 criteria)',
      s04: '04. Creatieve en semantische analyse',
      s05: '05. Visuele identiteit en variaties',
      s06: '06. Aanbevelingen en beslissing',
    },
    originClassifications: {
      algorithmic: 'Algoritmische samenstelling',
      'language-inspired': 'Taal-geïnspireerde creatie',
      'source-attested': 'Bron-geattesteerde naam',
      'native-reviewed': 'Door gebruiker beoordeeld',
      unverified: 'Ongecontroleerde eigen invoer',
    },
    verificationStatuses: {
      'automatically-verified': 'Automatisch gecontroleerd',
      'automatically-evaluated': 'Automatisch geëvalueerd',
      estimated: 'Geschat (structureel)',
      'requires-human-review': 'Menselijke controle vereist',
      'native-review-pending': 'Controle door moedertaalspreker vereist',
      'not-verified': 'Niet geverifieerd',
      'insufficient-data': 'Onvoldoende gegevens',
    },
    criteriaLabels: {
      scriptIntegrity: 'Schriftintegriteit',
      textHygiene: 'Teksthygiëne',
      pronunciation: 'Uitspraakduidelijkheid',
      readability: 'Lengte en leesbaarheid',
      memorability: 'Beknoptheid en herkenbaarheid',
      distinctiveness: 'Onderscheidendheid in batch',
      categoryFit: 'Categorie-geschiktheid',
      naturalness: 'Taalkundige natuurlijkheid',
      culturalSuitability: 'Culturele geschiktheid',
      brandPotential: 'Merkpotentieel & draagbaarheid',
    },
    actions: { printReport: 'Afdrukken', exportTxt: 'Exporteer .TXT', exportJson: 'Exporteer .JSON', compareNames: 'Namen vergelijken', backToGenerator: 'Open generator' },
    comparison: { openBatchCompare: 'Batch vergelijken', summaryTitle: 'Vergelijkingsoverzicht', compactLeader: 'Meest compact:', readabilityLeader: 'Hoogste leesbaarheid:', ratingLeader: 'Hoogste score:', customPlaceholder: 'Voer een naam in om te vergelijken…', addCustomButton: 'Toevoegen' },
  },
  pl: {
    reportTitle: 'Raport Inteligencji Nazwy',
    executiveBadge: 'Przejrzysta ocena i wsparcie decyzji',
    sectionTitles: {
      s01: '01. Identyfikacja i struktura nazwy',
      s02: '02. Analiza językowa',
      s03: '03. Ocena jakości (10 kryteriów)',
      s04: '04. Analiza twórcza i semantyczna',
      s05: '05. Tożsamość wizualna i warianty',
      s06: '06. Rekomendacje i decyzja',
    },
    originClassifications: {
      algorithmic: 'Kompozycja algorytmiczna',
      'language-inspired': 'Twórczość inspirowana językiem',
      'source-attested': 'Nazwa potwierdzona źródłowo',
      'native-reviewed': 'Oceniona przez użytkownika',
      unverified: 'Niezweryfikowany wpis własny',
    },
    verificationStatuses: {
      'automatically-verified': 'Zweryfikowano automatycznie',
      'automatically-evaluated': 'Oceniono automatycznie',
      estimated: 'Szacowane (strukturalnie)',
      'requires-human-review': 'Wymaga przeglądu człowieka',
      'native-review-pending': 'Oczekuje na native speakera',
      'not-verified': 'Niezweryfikowano',
      'insufficient-data': 'Za mało danych',
    },
    criteriaLabels: {
      scriptIntegrity: 'Spójność pisma',
      textHygiene: 'Higiena tekstu i Unicode',
      pronunciation: 'Przejrzystość wymowy',
      readability: 'Długość i czytelność',
      memorability: 'Zwięzłość i zapamiętywalność',
      distinctiveness: 'Wyróżnialność w zestawie',
      categoryFit: 'Dopasowanie do kategorii',
      naturalness: 'Naturalność językowa',
      culturalSuitability: 'Stosowność kulturowa',
      brandPotential: 'Potencjał marki i przenośność',
    },
    actions: { printReport: 'Drukuj', exportTxt: 'Eksport .TXT', exportJson: 'Eksport .JSON', compareNames: 'Porównaj nazwy', backToGenerator: 'Otwórz generator' },
    comparison: { openBatchCompare: 'Porównaj zestaw', summaryTitle: 'Podsumowanie porównania', compactLeader: 'Najkrótsza:', readabilityLeader: 'Najlepsza czytelność:', ratingLeader: 'Najwyższa ocena:', customPlaceholder: 'Wpisz nazwę do porównania…', addCustomButton: 'Dodaj' },
  },
  id: {
    reportTitle: 'Laporan Intelijen Nama',
    executiveBadge: 'Evaluasi transparan & dukungan keputusan',
    sectionTitles: {
      s01: '01. Identifikasi & Struktur Nama',
      s02: '02. Analisis Linguistik',
      s03: '03. Evaluasi Kualitas (10 Kriteria)',
      s04: '04. Analisis Kreatif & Semantik',
      s05: '05. Identitas Visual & Variasi',
      s06: '06. Rekomendasi & Keputusan',
    },
    originClassifications: {
      algorithmic: 'Komposisi algoritmik',
      'language-inspired': 'Kreasi terinspirasi bahasa',
      'source-attested': 'Nama terverifikasi sumber',
      'native-reviewed': 'Dinilai oleh pengguna',
      unverified: 'Input kustom belum terverifikasi',
    },
    verificationStatuses: {
      'automatically-verified': 'Diverifikasi otomatis',
      'automatically-evaluated': 'Dievaluasi otomatis',
      estimated: 'Perkiraan (struktural)',
      'requires-human-review': 'Perlu tinjauan manusia',
      'native-review-pending': 'Menunggu penutur asli',
      'not-verified': 'Belum terverifikasi',
      'insufficient-data': 'Data tidak cukup',
    },
    criteriaLabels: {
      scriptIntegrity: 'Integritas aksara',
      textHygiene: 'Kebersihan teks & Unicode',
      pronunciation: 'Kejelasan pelafalan',
      readability: 'Panjang & keterbacaan',
      memorability: 'Keringkasan & daya ingat',
      distinctiveness: 'Keunikan dalam batch',
      categoryFit: 'Kesesuaian kategori',
      naturalness: 'Kealamian bahasa',
      culturalSuitability: 'Kesesuaian budaya',
      brandPotential: 'Potensi & portabilitas merek',
    },
    actions: { printReport: 'Cetak', exportTxt: 'Ekspor .TXT', exportJson: 'Ekspor .JSON', compareNames: 'Bandingkan Nama', backToGenerator: 'Buka Generator' },
    comparison: { openBatchCompare: 'Bandingkan batch', summaryTitle: 'Ringkasan perbandingan', compactLeader: 'Paling ringkas:', readabilityLeader: 'Keterbacaan terbaik:', ratingLeader: 'Nilai tertinggi:', customPlaceholder: 'Masukkan nama untuk dibandingkan…', addCustomButton: 'Tambah' },
  },
};

function mergeDeep<T extends Record<string, unknown>>(base: T, override?: RecursivePartial<T>): T {
  if (!override) return base;
  const out: Record<string, unknown> = { ...base };
  for (const key of Object.keys(override)) {
    const ov = override[key];
    if (ov === undefined) continue;
    const bv = base[key];
    if (bv && typeof bv === 'object' && !Array.isArray(bv) && ov && typeof ov === 'object' && !Array.isArray(ov)) {
      out[key] = mergeDeep(bv as Record<string, unknown>, ov as RecursivePartial<Record<string, unknown>>);
    } else {
      out[key] = ov;
    }
  }
  return out as T;
}

export function getNameIntelligenceLabels(language: string): NameIntelligenceLabels {
  const canonical = resolveCanonicalLocale(language) as LanguageCode;
  if (canonical === 'fr') return FR_LABELS;
  if (canonical === 'en') return EN_LABELS;
  const dataKey = canonicalLanguage(canonical);
  const withCompact = mergeDeep(
    EN_LABELS as unknown as Record<string, unknown>,
    COMPACT_OVERRIDES[dataKey] as unknown as RecursivePartial<Record<string, unknown>>
  );
  return mergeDeep(
    withCompact,
    NAME_INTELLIGENCE_EXTRAS[dataKey] as unknown as RecursivePartial<Record<string, unknown>>
  ) as unknown as NameIntelligenceLabels;
}
