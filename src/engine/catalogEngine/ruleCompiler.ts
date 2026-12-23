import type { CatalogCategory } from '../../data/catalog/catalogTypes';
import { FAMILY_PROFILES_40 } from './familyProfiles40';
import { THEME_FACETS_A } from './themeFacetsA';
import { THEME_FACETS_B } from './themeFacetsB';
import type {
  CatalogToneStyle,
  CategoryGeneratorRule,
  EntityArchetype,
  ThemeFacetDef,
} from './types';

export const ALL_FACETS: readonly ThemeFacetDef[] = [...THEME_FACETS_A, ...THEME_FACETS_B];

export const FACETS_BY_ID: Record<string, ThemeFacetDef> = ALL_FACETS.reduce(
  (acc, f) => {
    acc[f.id] = f;
    return acc;
  },
  {} as Record<string, ThemeFacetDef>
);

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'that', 'your', 'our', 'all', 'its', 'more',
  'name', 'names', 'generator', 'generators', 'style', 'styles', 'multiple', 'full', 'short',
  'long', 'new', 'custom', 'original', 'creative', 'inspired', 'fictional', 'fiction', 'themed',
  'nom', 'noms', 'generateur', 'generateurs', 'pour', 'dans', 'avec', 'sans', 'des', 'les',
  'une', 'sur', 'par', 'plus', 'tout', 'tous', 'toutes', 'modele', 'liste', 'base', 'type',
  'types', 'multi', 'edition', 'editions', 'serie', 'series', 'titles', 'title', 'ideas',
]);

/** Fast deterministic FNV-1a 32-bit hash. */
export function hash32(input: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function normalizeSearchText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

function extractDistinctiveTokens(cat: CatalogCategory): string[] {
  const combined = `${cat.name_en} ${cat.slug_en.replace(/-/g, ' ')} ${cat.tags.join(' ')}`;
  const norm = normalizeSearchText(combined);
  const parts = norm.split(/[^a-z0-9]+/).filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of parts) {
    if (!seen.has(p)) {
      seen.add(p);
      out.push(p);
      if (out.length >= 8) break;
    }
  }
  return out;
}

function inferArchetype(cat: CatalogCategory, fallback: EntityArchetype): EntityArchetype {
  const text = normalizeSearchText(
    `${cat.name_en} ${cat.name} ${cat.subfamily} ${(cat.name_types_en || []).join(' ')} ${cat.slug_en}`
  );
  if (cat.family === 'dragons' && !/place|nest|lair|city|festival|order|clan|weapon|artifact/.test(text)) return 'dragon';
  if (/\b(dragon|wyrm|drake|wyvern|lindworm)\b/.test(text)) return 'dragon';
  if (/\b(deit|god|goddess|pantheon|spirit|kami|angel|seraph|oracle|mythic|dieu|deesse|divinit)\b/.test(text)) return 'deity';
  if (/\b(creature|beast|monster|yokai|familiar|pet|wolf|cat|dog|horse|bird|owl|fox|animal|fauna|titan|griffin|phoenix|hybrid)\b/.test(text)) return 'creature';
  if (/\b(ship|vessel|fleet|boat|train|rail|car|auto|moto|bike|plane|aircraft|shuttle|starship|cruiser|vehicle|transport|navire|vaisseau|train)\b/.test(text)) return 'vehicle';
  if (/\b(software|api|app|cloud|server|cli|framework|library|database|protocol|algorithm|neural|quantum|robot|mecha|cyber|ai\b|saas|os\b|logiciel)\b/.test(text)) return 'tech';
  if (/\b(weapon|sword|blade|shield|armor|ring|amulet|relic|artifact|staff|wand|codex|crown|grimoire|item|lance|bow|axe|objet|arme|artefact|relique)\b/.test(text)) return 'artifact';
  if (/\b(restaurant|cafe|coffee|bakery|bistro|hotel|dish|drink|cocktail|tea|wine|beer|spice|food|culinar|gastro|pastry|bread|chocolate|cuisine|repas)\b/.test(text)) return 'food';
  if (/\b(castle|citadel|tower|temple|palace|tavern|inn|dungeon|academy|school|museum|library|clinic|spa|venue|stadium|building|monument|house|interior|atelier|chateau|taverne|musee|ecole)\b/.test(text)) return 'building';
  if (/\b(guild|order|clan|faction|league|team|club|squad|alliance|society|council|syndicate|brotherhood|collective|agency|organisation|guilde|ordre|equipe)\b/.test(text)) return 'org';
  if (/\b(festival|event|wedding|holiday|ceremony|fair|expo|market|gala|tournament|season|celebration|ritual|fete|mariage|evenement|marche)\b/.test(text)) return 'event';
  if (/\b(film|movie|series|book|novel|poem|song|music|album|ballad|chronicle|tale|story|title|podcast|show|documentary|theatre|theater|genre|livre|titre|chanson|serie)\b/.test(text)) return 'art_title';
  if (/\b(brand|shop|store|startup|company|boutique|couture|perfume|jewelry|skincare|cosmetic|fashion|luxury|label|studio|marque|entreprise|luxe|mode)\b/.test(text)) return 'brand';
  if (/\b(product|edition|kit|instrument|luthier|gadget|tool|craft|line|collection|produit|instrument|outil)\b/.test(text)) return 'product';
  if (/\b(city|town|village|kingdom|empire|realm|island|valley|mountain|forest|ocean|sea|river|lake|planet|galaxy|system|region|biome|coast|land|zone|place|world|ville|royaume|ile|vallee|foret|planete)\b/.test(text)) return 'place';
  if (/\b(character|hero|knight|warrior|wizard|mage|witch|druid|villain|assassin|pirate|noble|king|queen|prince|given|surname|name|person|elf|dwarf|orc|vampire|lycan|ghost|npc|archetype|personnage|prenom|chevalier|guerrier|sorcier)\b/.test(text)) return 'character';
  if (/\b(concept|philosophy|language|dialect|conlang|script|alphabet|method|technique|spell|ability|lore|ethos|tradition|proverb|custom|langue|ecriture|concept|technique|sort)\b/.test(text)) return 'concept';
  return fallback;
}

function inferTone(cat: CatalogCategory, fallback: CatalogToneStyle): CatalogToneStyle {
  const text = normalizeSearchText(`${cat.name_en} ${cat.slug_en} ${cat.subfamily}`);
  if (/\b(dark|grim|shadow|horror|gothic|noir|dystop|necrot|abyss|bleak|sombre|noir)\b/.test(text)) return 'dark';
  if (/\b(minimal|clean|simple|pure|calm|quiet|zen|sobre|pur)\b/.test(text)) return 'minimal';
  if (/\b(royal|noble|imperial|luxury|prestige|couture|grand|crown|luxe|imperial)\b/.test(text)) return 'noble';
  if (/\b(ancient|old|elder|historic|classic|heritage|fossil|ancestr|antique|ancien)\b/.test(text)) return 'ancient';
  if (/\b(epic|titan|heroic|dragon|battle|cosmic|omega|prime|epique)\b/.test(text)) return 'epic';
  if (/\b(poetic|fairy|dream|lyric|folk|mist|moon|star|floral|poetique|feerique)\b/.test(text)) return 'poetic';
  if (/\b(modern|future|tech|cyber|agile|startup|digital|smart|next|moderne|futur)\b/.test(text)) return 'modern';
  return fallback;
}

function buildCategoryStyleOptions(
  cat: CatalogCategory,
  primaryTone: CatalogToneStyle,
  archetype: EntityArchetype,
  hardness: -1 | 0 | 1,
  seedSalt: number
): readonly CatalogToneStyle[] {
  const familyStyleMatrix: Record<string, readonly CatalogToneStyle[]> = {
    'fantasy-high': ['epic', 'noble', 'poetic', 'ancient', 'dark'],
    mythology: ['ancient', 'epic', 'noble', 'poetic', 'dark'],
    'fantastic-creatures': ['epic', 'ancient', 'dark', 'poetic', 'balanced'],
    dragons: ['epic', 'ancient', 'dark', 'noble', 'poetic'],
    'gaming-esport': ['modern', 'epic', 'dark', 'minimal', 'balanced'],
    'anime-manga': ['poetic', 'epic', 'dark', 'noble', 'modern'],
    'scifi-punk': ['modern', 'dark', 'minimal', 'epic', 'balanced'],
    'space-cosmos': ['epic', 'modern', 'poetic', 'minimal', 'ancient'],
    'rpg-tabletop': ['ancient', 'epic', 'balanced', 'dark', 'poetic'],
    'medieval-feudal': ['noble', 'ancient', 'epic', 'dark', 'balanced'],
    'horror-gothic': ['dark', 'ancient', 'poetic', 'noble', 'minimal'],
    'magic-arcane': ['poetic', 'ancient', 'dark', 'noble', 'epic'],
    'kingdoms-polities': ['noble', 'ancient', 'epic', 'poetic', 'balanced'],
    'warriors-combat': ['epic', 'dark', 'ancient', 'noble', 'balanced'],
    'peoples-races': ['ancient', 'poetic', 'noble', 'balanced', 'epic'],
    'nature-elements': ['poetic', 'minimal', 'ancient', 'balanced', 'epic'],
    'animals-companions': ['balanced', 'poetic', 'minimal', 'ancient', 'epic'],
    'pirates-oceans': ['epic', 'dark', 'ancient', 'balanced', 'poetic'],
    'history-civilizations': ['ancient', 'noble', 'balanced', 'poetic', 'epic'],
    'human-identities': ['balanced', 'poetic', 'noble', 'ancient', 'minimal'],
    'places-geography': ['poetic', 'ancient', 'minimal', 'noble', 'balanced'],
    'clans-organizations': ['noble', 'epic', 'dark', 'ancient', 'balanced'],
    'objects-artifacts': ['ancient', 'noble', 'epic', 'dark', 'poetic'],
    'business-brands': ['modern', 'minimal', 'balanced', 'noble', 'poetic'],
    'gastronomy-hospitality': ['balanced', 'poetic', 'minimal', 'ancient', 'noble'],
    'arts-media-music': ['poetic', 'modern', 'minimal', 'balanced', 'dark'],
    'tech-ai-science': ['modern', 'minimal', 'balanced', 'epic', 'dark'],
    'conceptual-niches': ['minimal', 'poetic', 'modern', 'balanced', 'dark'],
    'world-cultures': ['ancient', 'poetic', 'noble', 'balanced', 'minimal'],
    'languages-scripts': ['minimal', 'ancient', 'poetic', 'modern', 'balanced'],
    'cinema-series-tv': ['modern', 'dark', 'epic', 'poetic', 'minimal'],
    'architecture-monuments': ['minimal', 'noble', 'ancient', 'modern', 'epic'],
    'professions-crafts': ['balanced', 'ancient', 'minimal', 'noble', 'modern'],
    'transport-vehicles': ['modern', 'epic', 'minimal', 'balanced', 'dark'],
    'fashion-beauty': ['noble', 'minimal', 'modern', 'poetic', 'balanced'],
    'sports-competitions': ['epic', 'modern', 'balanced', 'noble', 'minimal'],
    'music-world': ['poetic', 'ancient', 'modern', 'balanced', 'minimal'],
    'health-wellness': ['minimal', 'balanced', 'poetic', 'modern', 'ancient'],
    'education-knowledge': ['noble', 'ancient', 'balanced', 'minimal', 'modern'],
    'festivals-society': ['poetic', 'noble', 'ancient', 'balanced', 'modern'],
  };

  const base = familyStyleMatrix[cat.family] || ['balanced', 'modern', 'poetic', 'minimal', 'ancient'];
  const ordered: CatalogToneStyle[] = [primaryTone];

  // Rotate secondary candidates deterministically per category so sibling generators highlight distinct styles
  const rotation = seedSalt % base.length;
  for (let i = 0; i < base.length; i++) {
    const candidate = base[(i + rotation) % base.length];
    if (!ordered.includes(candidate)) ordered.push(candidate);
  }

  // Add archetype-fitting complementary tone if space allows
  const archExtra: Partial<Record<EntityArchetype, CatalogToneStyle>> = {
    dragon: 'ancient',
    deity: 'noble',
    tech: 'minimal',
    brand: 'modern',
    food: 'poetic',
    vehicle: 'epic',
    artifact: 'ancient',
    art_title: 'poetic',
  };
  const extra = archExtra[archetype];
  if (extra && !ordered.includes(extra)) {
    ordered.push(extra);
  } else if (hardness < 0 && !ordered.includes('minimal')) {
    ordered.push('minimal');
  } else if (hardness > 0 && !ordered.includes('dark')) {
    ordered.push('dark');
  }

  return ordered.slice(0, 6);
}

const ruleCache = new Map<string, CategoryGeneratorRule>();

const SHORT_KW_CACHE = new Map<string, RegExp>();
function matchesKeyword(text: string, kw: string): boolean {
  const k = normalizeSearchText(kw);
  if (!k) return false;
  // Exact word-start / word-boundary check prevents "ai" matching "fairy", "arch" matching "monarch", "or" matching "lore", etc.
  if (k.length <= 5 || /^[a-z]+$/.test(k)) {
    let re = SHORT_KW_CACHE.get(k);
    if (!re) {
      const escaped = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      re = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:s|es|ed|ing|ic|al|y|er|ian|ish|ise|ize)?(?:$|[^a-z0-9])`);
      SHORT_KW_CACHE.set(k, re);
    }
    return re.test(text);
  }
  return text.includes(k);
}

/**
 * Compiles a unique, deterministic CategoryGeneratorRule for ANY of the 3,500
 * catalog categories. Guarantees distinct seed salts, theme facets, cultural
 * overrides, archetype bindings, and honest historical-basis flags.
 */
export function compileCategoryRule(cat: CatalogCategory): CategoryGeneratorRule {
  const cached = ruleCache.get(cat.id);
  if (cached) return cached;

  const fam = FAMILY_PROFILES_40[cat.family];
  const primaryText = normalizeSearchText(`${cat.name_en} ${cat.name} ${cat.slug_en.replace(/-/g, ' ')}`);
  const secondaryText = normalizeSearchText(
    `${cat.subfamily} ${cat.tags.join(' ')} ${cat.description_en} ${cat.description}`
  );
  const allowsCulturalFromDesc =
    cat.family === 'world-cultures' ||
    cat.family === 'history-civilizations' ||
    cat.family === 'mythology' ||
    cat.family === 'human-identities';

  // Score every theme facet by keyword hits (title/slug weigh 3× description/tags)
  const scored: Array<{ id: string; score: number; isCultural: boolean; titleHit: boolean }> = [];
  for (const facet of ALL_FACETS) {
    let score = 0;
    let titleHit = false;
    for (const kw of facet.keywords) {
      if (matchesKeyword(primaryText, kw)) {
        score += 3 * (facet.specificity / 10);
        titleHit = true;
      } else if (matchesKeyword(secondaryText, kw)) {
        // Never leak cultural facets (e.g. Maghrebi saffron, African baobab) from boilerplate descriptions
        if (facet.isCultural && !allowsCulturalFromDesc) continue;
        score += 0.9 * (facet.specificity / 10);
      }
    }
    if (score > 0 && (!facet.isCultural || titleHit || allowsCulturalFromDesc)) {
      scored.push({ id: facet.id, score, isCultural: Boolean(facet.isCultural), titleHit });
    }
  }
  scored.sort(
    (a, b) =>
      Number(b.titleHit) - Number(a.titleHit) ||
      b.score - a.score ||
      a.id.localeCompare(b.id)
  );

  // Only keep cultural facet if it actually hit title/slug (or belongs to a cultural family)
  const primaryMatches = scored.filter((s) => s.titleHit).slice(0, 3);
  const fallbackMatches = scored.filter((s) => !s.titleHit).slice(0, Math.max(0, 2 - primaryMatches.length));
  const selected = [...primaryMatches, ...fallbackMatches];

  const matchedFacetIds = selected.map((s) => s.id);
  const culturalMatch = selected.find((s) => s.isCultural);
  const culturalFacetId = culturalMatch ? culturalMatch.id : null;

  // Ensure every category has at least 2 facets without diluting a pure elemental match (e.g. Ice Dragons must NOT pull in Fire!)
  const PURE_ELEMENTAL_FACETS = new Set([
    'fire', 'magma', 'ember_ash', 'ice', 'storm', 'wind', 'earth',
    'acid_venom', 'forest', 'ocean', 'coral', 'river', 'shadow',
    'solar', 'lunar', 'blood_bone',
  ]);
  const facetIds: string[] = [...matchedFacetIds];
  const hasPureTitleElement = primaryMatches.some((m) => PURE_ELEMENTAL_FACETS.has(m.id));
  if (facetIds.length < 2 && !hasPureTitleElement) {
    for (const anchor of fam.anchorFacets) {
      if (!facetIds.includes(anchor)) {
        // Never pollute a specific cultural category with a mismatched cultural anchor
        const anchorFacet = FACETS_BY_ID[anchor];
        if (culturalFacetId && anchorFacet?.isCultural && anchor !== culturalFacetId) continue;
        if (PURE_ELEMENTAL_FACETS.has(anchor) && facetIds.some((f) => PURE_ELEMENTAL_FACETS.has(f))) continue;
        facetIds.push(anchor);
        if (facetIds.length >= 2) break;
      }
    }
  }
  if (facetIds.length === 0) {
    facetIds.push(fam.anchorFacets[0] || 'business');
  }
  if (facetIds.length === 1) {
    facetIds.push(facetIds[0]);
  }

  const archetype = inferArchetype(cat, fam.defaultArchetype);
  const secondaryArchetype =
    fam.secondaryArchetypes.find((a) => a !== archetype) || fam.defaultArchetype;
  const tone = inferTone(cat, fam.defaultTone);
  const seedSalt = hash32(`${cat.id}|${cat.family}|${cat.subfamily}|${cat.slug_en}`);
  const styleOptions = buildCategoryStyleOptions(cat, tone, archetype, fam.hardness, seedSalt);
  const templateOffset = seedSalt % 7;
  const distinctiveTokens = extractDistinctiveTokens(cat);

  const fingerprintRaw = [
    cat.id,
    cat.family,
    cat.subfamily,
    archetype,
    secondaryArchetype,
    tone,
    styleOptions.join(','),
    facetIds.join(','),
    culturalFacetId || 'none',
    String(seedSalt.toString(16)),
  ].join('|');
  const ruleFingerprint = `nf-${hash32(fingerprintRaw).toString(16).padStart(8, '0')}`;

  const rule: CategoryGeneratorRule = {
    categoryId: cat.id,
    familyId: cat.family,
    subfamilyId: cat.subfamily,
    archetype,
    secondaryArchetype,
    tone,
    styleOptions,
    facetIds,
    culturalFacetId,
    seedSalt,
    ruleFingerprint,
    allowCoinage: fam.allowCoinage,
    hardness: fam.hardness,
    historicalBasis: cat.historicalBasis,
    requiresOriginDisclosure:
      cat.historicalBasis === 'documented' || cat.historicalBasis === 'fictional_inspired',
    distinctiveTokens,
    templateOffset,
    minLengthBonus: (seedSalt % 3) === 0 ? 1 : 0,
    maxLengthBonus: (seedSalt % 4) === 0 ? 2 : 0,
  };

  ruleCache.set(cat.id, rule);
  return rule;
}

export function getCategoryStyleOptions(cat: CatalogCategory): readonly CatalogToneStyle[] {
  return compileCategoryRule(cat).styleOptions;
}

export function clearCompiledRuleCache(): void {
  ruleCache.clear();
}
