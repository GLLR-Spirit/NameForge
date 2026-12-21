import type {
  EngineTrace,
  NameExplanation,
  QualityReport,
  SemanticConcept,
} from './types';
import { formatPronunciationGuide, segmentNameSyllables } from './pronunciation';
import { LINGUISTIC_PROFILES } from './linguisticProfiles';
import { STYLE_MODIFIERS } from './styles';

const CONCEPT_LABELS_FR: Record<SemanticConcept, string> = {
  power: 'puissance', wisdom: 'sagesse', light: 'lumière', darkness: 'ténèbres',
  freedom: 'liberté', nature: 'nature', fire: 'feu', ice: 'givre',
  storm: 'tempête', blood: 'sang', shadow: 'ombre', star: 'astre',
  sky: 'ciel', sea: 'mer', earth: 'terre', metal: 'métal',
  eternity: 'éternité', royalty: 'souveraineté', honor: 'honneur', mystery: 'mystère',
  death: 'mort', life: 'vie', corruption: 'corruption', divine: 'sacré',
  arcane: 'arcane', craft: 'artisanat', speed: 'vélocité', clarity: 'clarté',
  trust: 'confiance', innovation: 'innovation', growth: 'croissance', hearth: 'foyer',
  blade: 'lame', shield: 'égide', wild: 'sauvage', harmony: 'harmonie', chaos: 'chaos',
};

const CONCEPT_LABELS_EN: Record<SemanticConcept, string> = {
  power: 'power', wisdom: 'wisdom', light: 'light', darkness: 'darkness',
  freedom: 'freedom', nature: 'nature', fire: 'fire', ice: 'frost',
  storm: 'storm', blood: 'blood', shadow: 'shadow', star: 'star',
  sky: 'sky', sea: 'sea', earth: 'earth', metal: 'metal',
  eternity: 'eternity', royalty: 'royalty', honor: 'honor', mystery: 'mystery',
  death: 'death', life: 'life', corruption: 'corruption', divine: 'divine',
  arcane: 'arcane', craft: 'craft', speed: 'speed', clarity: 'clarity',
  trust: 'trust', innovation: 'innovation', growth: 'growth', hearth: 'hearth',
  blade: 'blade', shield: 'shield', wild: 'wild', harmony: 'harmony', chaos: 'chaos',
};

const METHOD_LABELS_FR: Record<string, string> = {
  linguistic: 'phonotactique linguistique',
  semantic: 'composition sémantique',
  etymological: 'synthèse étymologique',
  compositional: 'structure compositionnelle',
  procedural: 'création procédurale',
  hybrid: 'méthode hybride',
};

const METHOD_LABELS_EN: Record<string, string> = {
  linguistic: 'linguistic phonotactics',
  semantic: 'semantic pairing',
  etymological: 'etymological synthesis',
  compositional: 'compositional structure',
  procedural: 'procedural build',
  hybrid: 'hybrid method',
};

function generateNaturalVariants(name: string): string[] {
  const variants = new Set<string>();
  const words = name.trim().split(/\s+/).filter(Boolean);
  const core = words[0] || name;

  if (words.length > 1) {
    variants.add(core);
  }
  if (/^[A-Za-z]+$/.test(core) && core.length >= 4) {
    if (core.endsWith('a')) variants.add(core.slice(0, -1) + 'e');
    else if (core.endsWith('or')) variants.add(core.slice(0, -2) + 'on');
    else if (core.endsWith('is')) variants.add(core.slice(0, -2) + 'ia');
    else if (core.endsWith('us')) variants.add(core.slice(0, -2) + 'a');
    else if (core.length <= 7) variants.add(core + 'a');
    if (core.length >= 6) {
      variants.add(core.slice(0, 4) + (core.endsWith('s') ? 'is' : 'en'));
    }
  }
  variants.delete(name);
  return Array.from(variants).slice(0, 3);
}

/**
 * Builds a genuinely traceable, honest NameExplanation directly from the
 * EngineTrace that produced this specific name. Fictional coinages are ALWAYS
 * disclosed as creative interpretations rather than attested history.
 */
export function buildTraceableExplanation(params: {
  trace: EngineTrace;
  quality: QualityReport;
  categoryLabel: string;
  interfaceLanguage?: string;
}): NameExplanation {
  const { trace, quality, categoryLabel, interfaceLanguage = 'fr' } = params;
  const isFr = interfaceLanguage.toLowerCase().startsWith('fr');
  const spec = LINGUISTIC_PROFILES[trace.linguisticProfile];
  const styleSpec = STYLE_MODIFIERS[trace.styleApplied];
  const syllables = segmentNameSyllables(trace.name);
  const pronunciation = formatPronunciationGuide(trace.name);

  const conceptLabels = trace.concepts
    .slice(0, 3)
    .map((c) => (isFr ? CONCEPT_LABELS_FR[c] : CONCEPT_LABELS_EN[c]))
    .filter(Boolean);

  // Composition breakdown directly reflects trace.parts
  const meaningfulParts = trace.parts.filter((p) => (isFr ? p.meaningFr : p.meaningEn));
  const compositionStr = trace.parts
    .map((p) => {
      const gloss = isFr ? p.meaningFr : p.meaningEn;
      return gloss ? `${p.token} (${gloss})` : p.token;
    })
    .join(' + ');

  // Meaning string never invents disconnected lore
  let meaning: string;
  if (meaningfulParts.length >= 2) {
    const glosses = meaningfulParts.slice(0, 3).map((p) => (isFr ? p.meaningFr : p.meaningEn)).join(' · ');
    meaning = isFr
      ? `Interprétation créative : évocation de « ${glosses} ».`
      : `Creative interpretation: evokes "${glosses}".`;
  } else if (meaningfulParts.length === 1) {
    const g = isFr ? meaningfulParts[0].meaningFr : meaningfulParts[0].meaningEn;
    meaning = isFr
      ? `Interprétation créative construite autour de « ${g} » (${spec.labelFr}).`
      : `Creative interpretation built around "${g}" (${spec.labelEn}).`;
  } else {
    const themes = conceptLabels.join(', ') || (isFr ? 'identité sonore distinctive' : 'distinctive sonic identity');
    meaning = isFr
      ? `Néologisme sonore évocateur (sans étymologie attestée) orienté vers : ${themes}.`
      : `Evocative coinage (no attested etymology) tuned toward: ${themes}.`;
  }

  const origin = isFr
    ? trace.originNoteFr || spec.inspirationFr
    : trace.originNoteEn || spec.inspirationEn;

  const originDetail =
    trace.originDetail ||
    (trace.originBasis === 'documented' ? 'documented_linguistic' : 'creative_fictional');

  const ORIGIN_DETAIL_LABELS_FR: Record<string, string> = {
    documented_linguistic: 'racine linguistique documentée',
    attested_meaning: 'sens lexical attesté',
    phonetic_adaptation: 'adaptation phonétique',
    creative_fictional: 'création fictive',
    symbolic_interpretation: 'interprétation symbolique',
  };
  const ORIGIN_DETAIL_LABELS_EN: Record<string, string> = {
    documented_linguistic: 'documented linguistic root',
    attested_meaning: 'attested lexical meaning',
    phonetic_adaptation: 'phonetic adaptation',
    creative_fictional: 'creative fictional coinage',
    symbolic_interpretation: 'symbolic interpretation',
  };

  const detailLabel = isFr
    ? ORIGIN_DETAIL_LABELS_FR[originDetail] || ORIGIN_DETAIL_LABELS_FR.creative_fictional
    : ORIGIN_DETAIL_LABELS_EN[originDetail] || ORIGIN_DETAIL_LABELS_EN.creative_fictional;

  const documentedCount = trace.parts.filter((p) => p.basis === 'documented').length;
  const adaptedCount = trace.parts.filter((p) => p.originDetail === 'phonetic_adaptation').length;
  const originDisclosure =
    originDetail === 'documented_linguistic'
      ? isFr
        ? `Origine : ${detailLabel} (${documentedCount}/${trace.parts.length} racines de départ attestées), forme finale originale — score ${quality.totalScore}/100 = estimation algorithmique, non revue humaine.`
        : `Origin: ${detailLabel} (${documentedCount}/${trace.parts.length} attested source roots), final coined name is original — score ${quality.totalScore}/100 = algorithmic estimate, not human review.`
      : originDetail === 'phonetic_adaptation'
        ? isFr
          ? `Origine : ${detailLabel}${adaptedCount > 0 ? ` (${adaptedCount} élément${adaptedCount > 1 ? 's' : ''} adapté${adaptedCount > 1 ? 's' : ''})` : ''}, non étymologie historique brute — score ${quality.totalScore}/100 = estimation algorithmique, non revue humaine.`
          : `Origin: ${detailLabel}${adaptedCount > 0 ? ` (${adaptedCount} adapted element${adaptedCount > 1 ? 's' : ''})` : ''}, not raw historical etymology — score ${quality.totalScore}/100 = algorithmic estimate, not human review.`
        : isFr
          ? `Origine : ${detailLabel} (sans étymologie historique attestée) — score ${quality.totalScore}/100 = estimation algorithmique, non revue humaine.`
          : `Origin: ${detailLabel} (no attested historical etymology) — score ${quality.totalScore}/100 = algorithmic estimate, not human review.`;

  const symbolism = isFr
    ? conceptLabels.length > 0
      ? `Champs sémantiques : ${conceptLabels.join(' · ')}.`
      : `Texture sonore : ${spec.labelFr}, nuance ${styleSpec.labelFr.toLowerCase()}.`
    : conceptLabels.length > 0
      ? `Semantic fields: ${conceptLabels.join(' · ')}.`
      : `Sonic texture: ${spec.labelEn}, ${styleSpec.labelEn.toLowerCase()} nuance.`;

  const subLabel = trace.subcategory
    ? isFr
      ? trace.subcategory.labelFr
      : trace.subcategory.labelEn
    : undefined;
  const n4ArchetypeLabel = isFr ? trace.n4ArchetypeLabelFr : trace.n4ArchetypeLabelEn;

  const methodLabel = isFr ? METHOD_LABELS_FR[trace.methodUsed] : METHOD_LABELS_EN[trace.methodUsed];
  const contextNote =
    isFr && trace.contextualLabelsFr?.length
      ? ` (${trace.contextualLabelsFr.join(', ')})`
      : !isFr && trace.contextualLabelsEn?.length
        ? ` (${trace.contextualLabelsEn.join(', ')})`
        : '';
  const archNote = n4ArchetypeLabel ? (isFr ? ` [${n4ArchetypeLabel}]` : ` [${n4ArchetypeLabel}]`) : '';

  const categoryFit = isFr
    ? `Adapté à ${subLabel ? `${categoryLabel} — ${subLabel}` : categoryLabel}${archNote} via ${methodLabel} en style ${styleSpec.labelFr.toLowerCase()}${contextNote}.`
    : `Suited for ${subLabel ? `${categoryLabel} — ${subLabel}` : categoryLabel}${archNote} via ${methodLabel} in ${styleSpec.labelEn.toLowerCase()} style${contextNote}.`;

  const usageExample = isFr
    ? `« ${trace.name} » s’intègre naturellement dans un récit, un univers ou une identité ${subLabel ? subLabel.toLowerCase() : categoryLabel.toLowerCase()} (${syllables.length} syllabe${syllables.length > 1 ? 's' : ''}).`
    : `"${trace.name}" fits naturally as a ${subLabel ? subLabel.toLowerCase() : categoryLabel.toLowerCase()} name (${syllables.length} syllable${syllables.length > 1 ? 's' : ''}).`;

  return {
    pronunciation,
    syllables,
    syllableCount: syllables.length,
    meaning,
    origin,
    originBasis: trace.originBasis,
    originDetail,
    originDisclosure,
    composition: compositionStr,
    compositionParts: trace.parts,
    symbolism,
    categoryFit,
    variants: generateNaturalVariants(trace.name),
    usageExample,
    methodUsed: trace.methodUsed,
    styleApplied: trace.styleApplied,
    linguisticProfile: trace.linguisticProfile,
    subcategoryId: trace.subcategory?.id,
    subcategoryLabel: subLabel,
    n4ArchetypeId: trace.n4ArchetypeId,
    n4ArchetypeLabel,
    qualityScore: quality.totalScore,
    qualityBreakdown: quality.axes,
    concepts: trace.concepts,
  };
}
