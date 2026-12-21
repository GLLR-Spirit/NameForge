/**
 * Next-Generation NameForge Engine — Core Types
 * 4-level hierarchical taxonomy:
 *   N1 Family -> N2 Category (live generatorId) -> N3 Subcategory -> N4 Generation Profile
 */

export type EngineFamilyId =
  | 'fantasy'
  | 'dark_fantasy'
  | 'high_fantasy'
  | 'scifi'
  | 'gaming'
  | 'anime_manga'
  | 'rpg'
  | 'mythology'
  | 'history'
  | 'nature'
  | 'literature'
  | 'business_brand'
  | 'technology'
  | 'characters'
  | 'places_geography'
  | 'creatures_animals'
  | 'personal_names'
  | 'supernatural';

export type GenerationMethod =
  | 'linguistic'
  | 'semantic'
  | 'etymological'
  | 'compositional'
  | 'procedural'
  | 'hybrid';

export type LinguisticProfileId =
  | 'fantasy'
  | 'dark_fantasy'
  | 'high_fantasy'
  | 'nordic'
  | 'celtic'
  | 'japanese'
  | 'scifi'
  | 'medieval'
  | 'royal'
  | 'demonic'
  | 'celestial'
  | 'corporate'
  | 'gaming'
  | 'nature_ancient'
  | 'historical'
  | 'arcane_mystic'
  | 'eastern_myth';

export type StyleModifierId =
  | 'classic'
  | 'elegant'
  | 'ancient'
  | 'dark'
  | 'mysterious'
  | 'powerful'
  | 'noble'
  | 'mystical'
  | 'epic'
  | 'minimalist'
  | 'futuristic'
  | 'medieval'
  | 'mythological'
  | 'realistic'
  | 'exotic';

export type SemanticConcept =
  | 'power'
  | 'wisdom'
  | 'light'
  | 'darkness'
  | 'freedom'
  | 'nature'
  | 'fire'
  | 'ice'
  | 'storm'
  | 'blood'
  | 'shadow'
  | 'star'
  | 'sky'
  | 'sea'
  | 'earth'
  | 'metal'
  | 'eternity'
  | 'royalty'
  | 'honor'
  | 'mystery'
  | 'death'
  | 'life'
  | 'corruption'
  | 'divine'
  | 'arcane'
  | 'craft'
  | 'speed'
  | 'clarity'
  | 'trust'
  | 'innovation'
  | 'growth'
  | 'hearth'
  | 'blade'
  | 'shield'
  | 'wild'
  | 'harmony'
  | 'chaos';

export type OriginBasis = 'documented' | 'creative_fictional';

/**
 * 5-way honest root & name origin attribution so adapted or invented forms
 * are never conflated with pure attested historical etymology.
 */
export type RootOriginDetail =
  | 'documented_linguistic'
  | 'attested_meaning'
  | 'phonetic_adaptation'
  | 'creative_fictional'
  | 'symbolic_interpretation';

export interface N4Archetype {
  id: string;
  labelFr: string;
  labelEn: string;
  /** Structural pattern genuinely altering generation output. */
  pattern: 'single_core' | 'core_epithet' | 'descriptor_core' | 'compound_pair' | 'compact_mark';
  syllableShift?: number;
  methodBias?: GenerationMethod;
  hardnessShift?: number;
}

export type ContextualDomain =
  | 'character'
  | 'kingdom'
  | 'business'
  | 'guild'
  | 'creature'
  | 'place'
  | 'tech'
  | 'creative';

export interface LexicalRoot {
  /** Normalized root token (Title or lower, Latin script). */
  root: string;
  /** Brief honest gloss (French/English neutral short gloss). */
  meaningFr: string;
  meaningEn: string;
  /** Semantic concept tags used by the semantic & compositional engines. */
  concepts: SemanticConcept[];
  /** Explicit attribution: real documented language root vs fictional artistic coinage. */
  basis: OriginBasis;
  /** Granular 5-way honest attribution (computed if omitted on legacy entries). */
  originDetail?: RootOriginDetail;
  /** Language or inspiration label (e.g. "Vieux norrois", "Latin", "Construction fictive draconique"). */
  sourceLabelFr: string;
  sourceLabelEn: string;
  /** Preferred position in word construction. */
  position: 'prefix' | 'suffix' | 'stem' | 'either';
  /** Optional tone/hardness hint (-1 soft/melodic, 0 neutral, +1 harsh/percussive). */
  hardness: -1 | 0 | 1;
  /** Optional phonetic family affinity. */
  profiles: LinguisticProfileId[];
}

export interface PhonotacticSpec {
  id: LinguisticProfileId;
  labelFr: string;
  labelEn: string;
  descriptionFr: string;
  descriptionEn: string;
  /** Syllable onset consonants/clusters (weighted by repetition or explicit weights). */
  onsets: Array<{ token: string; weight: number }>;
  /** Vowel nuclei / diphthongs. */
  nuclei: Array<{ token: string; weight: number }>;
  /** Syllable codas (empty token represents open syllable). */
  codas: Array<{ token: string; weight: number }>;
  /** Canonical syllable patterns such as CV, CVC, V, CVV, CCV. */
  patterns: Array<{ pattern: string; weight: number }>;
  /** Preferred finishing endings that reinforce linguistic identity. */
  preferredEndings: string[];
  /** Clusters or sequences strictly forbidden in generated forms. */
  forbiddenClusters: string[];
  /** Preferred vowel harmony sets (optional). */
  frontVowels?: string[];
  backVowels?: string[];
  useVowelHarmony?: boolean;
  /** Target syllable count range for medium length. */
  minSyllables: number;
  maxSyllables: number;
  /** Probability of allowing internal apostrophe/hyphen (kept very low for cleanliness). */
  separatorChance: number;
  /** Default semantic concepts associated with this linguistic sound system. */
  defaultConcepts: SemanticConcept[];
  /** Honest attribution of the phonetic system. */
  inspirationFr: string;
  inspirationEn: string;
  basis: OriginBasis;
}

export interface StyleModifierSpec {
  id: StyleModifierId;
  labelFr: string;
  labelEn: string;
  descriptionFr: string;
  descriptionEn: string;
  /** Adjusts consonant hardness preference (-1 softer, +1 harder). */
  hardnessShift: number;
  /** Adjusts target syllable count (-1 shorter, +1 longer). */
  syllableShift: number;
  /** Boosted semantic concepts when this style is active. */
  conceptBoosts: SemanticConcept[];
  /** Preferred generation method weights when using hybrid mode. */
  methodWeights: Partial<Record<GenerationMethod, number>>;
  /** Optional linguistic profile bias. */
  preferredEndings?: string[];
  /** Whether titles/epithets are encouraged in compositional structures. */
  epithetChanceDelta: number;
  /** Preferred consonant characters to upweight in phonotactics. */
  favorOnsets?: string[];
  /** Onsets to dampen in phonotactics. */
  dampenOnsets?: string[];
}

export interface ScoringWeights {
  originality: number;
  thematicCoherence: number;
  phoneticQuality: number;
  pronunciation: number;
  memorability: number;
  semanticCoherence: number;
  diversity: number;
}

export interface QualityAxisScores {
  originality: number;
  thematicCoherence: number;
  phoneticQuality: number;
  pronunciation: number;
  memorability: number;
  semanticCoherence: number;
  diversity: number;
  naturalness?: number;
  simplicity?: number;
  commercialRelevance?: number;
  linguisticCoherence?: number;
}

export interface QualityReport {
  totalScore: number;
  axes: QualityAxisScores;
  rejected: boolean;
  rejectionReasons: string[];
  warnings: string[];
  phoneticScore?: number;
  phoneticSkeleton?: string;
  /** Explicitly marks scores as automated heuristics rather than human editorial judgments. */
  scoreBasis?: 'algorithmic_estimate_not_human';
}

export interface CompositionPart {
  token: string;
  role: 'prefix' | 'root' | 'suffix' | 'syllable' | 'epithet' | 'descriptor' | 'connector';
  meaningFr?: string;
  meaningEn?: string;
  basis: OriginBasis;
  originDetail?: RootOriginDetail;
  sourceLabelFr?: string;
  sourceLabelEn?: string;
}

export interface NameExplanation {
  pronunciation: string;
  syllables: string[];
  syllableCount: number;
  meaning: string;
  origin: string;
  originBasis: OriginBasis;
  originDetail?: RootOriginDetail;
  originDisclosure: string;
  composition: string;
  compositionParts: CompositionPart[];
  symbolism: string;
  categoryFit: string;
  variants: string[];
  usageExample: string;
  methodUsed: GenerationMethod;
  styleApplied: StyleModifierId;
  linguisticProfile: LinguisticProfileId;
  subcategoryId?: string;
  subcategoryLabel?: string;
  n4ArchetypeId?: string;
  n4ArchetypeLabel?: string;
  qualityScore: number;
  qualityBreakdown: QualityAxisScores;
  concepts: SemanticConcept[];
}

export interface ContextualParamOption {
  value: string;
  labelFr: string;
  labelEn: string;
  /** Semantic concepts boosted by choosing this option. */
  conceptBoosts?: SemanticConcept[];
  /** Linguistic profile override/bias. */
  profileHint?: LinguisticProfileId;
  /** Behavioral style modifier hint. */
  styleHint?: StyleModifierId;
  /** Structural descriptor words injected in compositional mode (optional). */
  descriptorsFr?: string[];
  descriptorsEn?: string[];
}

export interface ContextualParamDef {
  id: string;
  labelFr: string;
  labelEn: string;
  options: ContextualParamOption[];
}

export interface ContextualParamSchema {
  domain: ContextualDomain;
  labelFr: string;
  labelEn: string;
  params: ContextualParamDef[];
}

export type ContextualParams = Record<string, string>;

export interface CompositionalTemplate {
  id: string;
  /** e.g. "{root}{suffix}", "{prefix} {root}", "{root} {epithet}", "{descriptor} de {root}" */
  pattern: string;
  weight: number;
  /** Languages where this phrasing template applies ('any' or explicit code list). */
  languages?: string[];
  /** Optional concept focus. */
  concepts?: SemanticConcept[];
}

/** N4: Concrete generation profile powering a category or subcategory. */
export interface GenerationProfile {
  id: string;
  linguisticProfile: LinguisticProfileId;
  secondaryProfiles?: LinguisticProfileId[];
  methodWeights: Record<GenerationMethod, number>;
  concepts: SemanticConcept[];
  preferredRoots?: string[];
  preferredEndings?: string[];
  epithetsFr?: string[];
  epithetsEn?: string[];
  descriptorsFr?: string[];
  descriptorsEn?: string[];
  templates?: CompositionalTemplate[];
  /** N4 structural archetypes genuinely modifying morphology and rhythm inside an N3 subcategory. */
  n4Archetypes?: N4Archetype[];
  /** Optional hardness override (-1 soft .. +1 harsh). */
  hardnessBias?: number;
  /** Optional length target shift (-1 shorter .. +1 longer). */
  syllableShift?: number;
  /** Default style modifier if none explicitly provided. */
  defaultStyle?: StyleModifierId;
  /** Minimum acceptable total quality score (0-100). */
  minQualityScore: number;
  /** Allow multi-word titles/epithets in compositional mode. */
  allowEpithets: boolean;
}

/** N3: Distinct subcategory with its own construction profile (NOT just word swaps). */
export interface SubcategoryProfile {
  id: string;
  parentCategoryId: string;
  labelFr: string;
  labelEn: string;
  descriptionFr: string;
  descriptionEn: string;
  generationProfile: GenerationProfile;
}

/** N2: Full category profile attached to a live generatorId. */
export interface CategoryEngineProfile {
  categoryId: string;
  familyId: EngineFamilyId;
  labelFr: string;
  labelEn: string;
  contextualDomain: ContextualDomain;
  scoringWeights: ScoringWeights;
  defaultProfile: GenerationProfile;
  subcategories: SubcategoryProfile[];
  /** Whether attested-only bank applies (e.g. baby_name). */
  attestedOnly?: boolean;
  /** Whether cultural script preservation is strict (e.g. anime JP). */
  strictCulturalScript?: boolean;
}

export interface EngineTrace {
  name: string;
  methodUsed: GenerationMethod;
  linguisticProfile: LinguisticProfileId;
  styleApplied: StyleModifierId;
  subcategory?: SubcategoryProfile;
  concepts: SemanticConcept[];
  parts: CompositionPart[];
  originBasis: OriginBasis;
  originDetail?: RootOriginDetail;
  originNoteFr?: string;
  originNoteEn?: string;
  contextualLabelsFr?: string[];
  contextualLabelsEn?: string[];
  templateId?: string;
  n4ArchetypeId?: string;
  n4ArchetypeLabelFr?: string;
  n4ArchetypeLabelEn?: string;
}

export interface EngineBatchOptions {
  generatorId: string;
  familyId?: EngineFamilyId;
  subcategoryId?: string;
  n4ArchetypeId?: string;
  styleModifier?: StyleModifierId | string;
  method?: GenerationMethod | 'auto';
  length?: 'short' | 'medium' | 'long';
  format?: 'title' | 'full' | 'group' | 'compound' | 'minimal';
  gender?: 'any' | 'male' | 'female' | 'neutral';
  genLanguage?: string;
  interfaceLanguage?: string;
  keyword?: string;
  contextualParams?: ContextualParams;
  quantity?: number;
  /** Deterministic PRNG injected by caller so seeding stays 100% reproducible. */
  rng: () => number;
  /** Recent names to avoid repeating across consecutive batches. */
  recentNames?: string[];
}

export interface EngineCandidate {
  trace: EngineTrace;
  quality: QualityReport;
}

export interface RejectedSample {
  name: string;
  methodUsed: GenerationMethod;
  reasons: string[];
  score: number;
}

export interface HomogeneityMetrics {
  total: number;
  uniqueCount: number;
  uniqueRatio: number;
  skeletonUniqueRatio?: number;
  onsetEntropy: number;
  endingEntropy: number;
  maxOnsetShare: number;
  maxEndingShare: number;
  methodCount: number;
  structureCount: number;
  lengthStdDev: number;
  isTooHomogeneous: boolean;
  flags: string[];
}

export interface EngineBatchResult {
  items: Array<{
    name: string;
    explanation: NameExplanation;
    quality: QualityReport;
    trace: EngineTrace;
  }>;
  metrics: HomogeneityMetrics;
  rejectedCount: number;
  attemptsCount: number;
  regeneratedCount?: number;
  rejectedSamples?: RejectedSample[];
}
