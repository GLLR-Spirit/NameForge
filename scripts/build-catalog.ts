import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALL_GENERATORS_LIST, GENERATORS_METADATA } from '../src/data/generators';
import { SUBCATEGORIES_DATA } from '../src/data/subcategories';
import { hasLocalizedGeneratorDescription, getLocalizedGeneratorDescription } from '../src/i18n/generatorContent';
import {
  CATALOG_FAMILIES,
  CATALOG_FAMILIES_BY_ID,
} from '../src/data/catalog/families/familiesData';
import { EXISTING_GENERATORS_MAP } from '../src/data/catalog/existingGeneratorsMap';
import {
  CatalogCategory,
  CatalogFamilyId,
  CatalogStatus,
  HistoricalBasis,
} from '../src/data/catalog/catalogTypes';
import { CategorySeed, FamilySeedBlock, NameTypeCode } from './catalog-seeds/seedTypes';
import { SEED_BATCH_1 } from './catalog-seeds/batch1';
import { SEED_BATCH_2 } from './catalog-seeds/batch2';
import { SEED_BATCH_3 } from './catalog-seeds/batch3';
import { SEED_BATCH_4 } from './catalog-seeds/batch4';
import { SEED_BATCH_5 } from './catalog-seeds/batch5';
import { SEED_BATCH_6 } from './catalog-seeds/batch6';
import { SEED_BATCH_7 } from './catalog-seeds/batch7';
import { SEED_BATCH_8 } from './catalog-seeds/batch8';
import { buildWorldExpansionSeeds } from './catalog-seeds/worldExpansion';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'src', 'data', 'catalog', 'categories');

const RESERVED_SLUGS = new Set([
  'generators',
  'catalog',
  'catalogue',
  'categories',
  'category',
  'generator',
  'favorites',
  'history',
  'about',
  'privacy',
  'terms',
  'api',
  'assets',
  'fr',
  'en',
]);

function toSlug(input: string, lang: 'fr' | 'en' = 'fr'): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '-')
    .replace(/&/g, lang === 'en' ? 'and' : 'et')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 72)
    .replace(/-$/g, '');
}

const NAME_TYPE_LABELS: Record<NameTypeCode, { fr: string[]; en: string[]; audFr: string; audEn: string }> = {
  person: {
    fr: ['Prénoms & noms complets', 'Titres & épithètes'],
    en: ['Full character names', 'Titles & epithets'],
    audFr: 'Auteurs, scénaristes et rôlistes',
    audEn: 'Writers, screenwriters, and RPG players',
  },
  creature: {
    fr: ['Noms d’espèces & individus', 'Surnoms évocateurs'],
    en: ['Species & individual names', 'Evocative epithets'],
    audFr: 'Créateurs d’univers, illustrateurs et maîtres de jeu',
    audEn: 'Worldbuilders, illustrators, and game masters',
  },
  place: {
    fr: ['Toponymes & lieux', 'Noms de repères géographiques'],
    en: ['Place names & toponyms', 'Landmark designations'],
    audFr: 'Cartographes, auteurs fantasy et créateurs de jeux',
    audEn: 'Mapmakers, fantasy writers, and game designers',
  },
  realm: {
    fr: ['Royaumes, nations & mondes', 'Titres souverains'],
    en: ['Realms, nations & worlds', 'Sovereign titles'],
    audFr: 'Auteurs de sagas et bâtisseurs d’atlas',
    audEn: 'Saga authors and atlas worldbuilders',
  },
  org: {
    fr: ['Noms de groupes & ordres', 'Devises & sigles'],
    en: ['Group & order names', 'Mottos & tags'],
    audFr: 'Joueurs en équipe, maîtres de jeu et créateurs',
    audEn: 'Team players, game masters, and creators',
  },
  item: {
    fr: ['Noms d’objets & artefacts', 'Épithètes légendaires'],
    en: ['Item & artifact names', 'Storied epithets'],
    audFr: 'Développeurs RPG, romanciers et rôlistes',
    audEn: 'RPG developers, novelists, and players',
  },
  spell: {
    fr: ['Incantations & techniques', 'Titres de pouvoirs'],
    en: ['Incantations & techniques', 'Ability titles'],
    audFr: 'Auteurs de fantasy/anime et game designers',
    audEn: 'Fantasy/anime writers and game designers',
  },
  title: {
    fr: ['Titres d’œuvres & récits', 'Accroches éditoriales'],
    en: ['Story & project titles', 'Editorial hooks'],
    audFr: 'Écrivains, éditeurs indépendants et créateurs',
    audEn: 'Authors, indie publishers, and creators',
  },
  brand: {
    fr: ['Noms de marques & projets', 'Déclinaisons courtes'],
    en: ['Brand & project names', 'Short variations'],
    audFr: 'Entrepreneurs, studios créatifs et fondateurs',
    audEn: 'Founders, creative studios, and marketers',
  },
  handle: {
    fr: ['Pseudos & identifiants courts', 'Variantes disponibles'],
    en: ['Short handles & tags', 'Clean variations'],
    audFr: 'Joueurs, streamers et créateurs en ligne',
    audEn: 'Gamers, streamers, and online creators',
  },
  species: {
    fr: ['Noms de peuples & lignées', 'Ethnonymes fictifs'],
    en: ['Species & lineage names', 'Fictional ethnonymes'],
    audFr: 'Auteurs SF/fantasy et concepteurs narratifs',
    audEn: 'Sci-fi/fantasy authors and narrative designers',
  },
  vessel: {
    fr: ['Noms de vaisseaux & flottes', 'Classes & indicatifs'],
    en: ['Vessel & fleet names', 'Hull classes & callsigns'],
    audFr: 'Auteurs maritimes/SF et joueurs',
    audEn: 'Naval/sci-fi writers and players',
  },
  concept: {
    fr: ['Termes de lore & concepts', 'Dénominations systémiques'],
    en: ['Lore & concept terms', 'System designations'],
    audFr: 'Worldbuilders, auteurs et concepteurs d’univers',
    audEn: 'Worldbuilders, writers, and designers',
  },
  dish: {
    fr: ['Intitulés de plats & menus', 'Variantes créatives'],
    en: ['Dish & menu titles', 'Creative pairings'],
    audFr: 'Chefs, restaurateurs et auteurs créatifs',
    audEn: 'Chefs, restaurateurs, and creative writers',
  },
  event: {
    fr: ['Noms d’événements & fêtes', 'Titres d’éditions'],
    en: ['Event & festival names', 'Edition titles'],
    audFr: 'Organisateurs, communautés et maîtres de jeu',
    audEn: 'Organizers, communities, and game masters',
  },
};

function makeSeedDescriptionFr(name: string, premise: string, hist: HistoricalBasis, famShort: string): string {
  const cap = premise.charAt(0).toUpperCase() + premise.slice(1);
  let base = `${cap} : idées dédiées à « ${name} » dans l’univers ${famShort}.`;
  if (hist === 'documented') {
    base = `Repères attestés — ${premise}, organisés pour « ${name} » (${famShort}).`;
  } else if (hist === 'fictional_inspired') {
    base = `Créations fictives inspirées : ${premise}, pour « ${name} » (${famShort}).`;
  }
  if (base.length < 72) {
    base = `${base} Format structuré prêt pour la création et le tri éditorial.`;
  }
  if (base.length > 235) {
    base = `${base.slice(0, 232).replace(/\s+\S*$/, '')}.`;
  }
  return base;
}

function makeSeedDescriptionEn(name: string, premise: string, hist: HistoricalBasis, famShort: string): string {
  const cap = premise.charAt(0).toUpperCase() + premise.slice(1);
  let base = `${cap}: dedicated naming ideas for “${name}” within ${famShort}.`;
  if (hist === 'documented') {
    base = `Attested references — ${premise}, curated for “${name}” (${famShort}).`;
  } else if (hist === 'fictional_inspired') {
    base = `Inspired fictional creations: ${premise}, crafted for “${name}” (${famShort}).`;
  }
  if (base.length < 72) {
    base = `${base} Structured concept ready for creative exploration.`;
  }
  if (base.length > 235) {
    base = `${base.slice(0, 232).replace(/\s+\S*$/, '')}.`;
  }
  return base;
}

function makeIdeasFr(name: string, t: NameTypeCode): string[] {
  switch (t) {
    case 'person':
      return [`${name} — profils classiques`, `${name} — variantes rares`, `${name} — titres et surnoms`];
    case 'creature':
      return [`${name} — noms individuels`, `${name} — variantes anciennes`, `${name} — épithètes mythiques`];
    case 'place':
    case 'realm':
      return [`${name} — formes poétiques`, `${name} — noms composés`, `${name} — variantes régionales`];
    case 'org':
      return [`${name} — noms solennels`, `${name} — devises associées`, `${name} — sigles et acronymes`];
    case 'brand':
      return [`${name} — noms courts`, `${name} — formes évocatrices`, `${name} — variantes modernes`];
    case 'handle':
      return [`${name} — tags courts 4–8 car.`, `${name} — variantes minimalistes`, `${name} — style compétitif`];
    default:
      return [`${name} — formats directs`, `${name} — variantes narratives`, `${name} — éditions thématiques`];
  }
}

function makeIdeasEn(name: string, t: NameTypeCode): string[] {
  switch (t) {
    case 'person':
      return [`${name} — classic profiles`, `${name} — rare variants`, `${name} — titles & epithets`];
    case 'creature':
      return [`${name} — individual names`, `${name} — elder forms`, `${name} — mythic epithets`];
    case 'place':
    case 'realm':
      return [`${name} — poetic forms`, `${name} — compound names`, `${name} — regional variants`];
    case 'org':
      return [`${name} — formal titles`, `${name} — paired mottos`, `${name} — short tags`];
    case 'brand':
      return [`${name} — short brandables`, `${name} — evocative names`, `${name} — modern styles`];
    case 'handle':
      return [`${name} — short 4–8 char tags`, `${name} — minimalist styles`, `${name} — competitive variants`];
    default:
      return [`${name} — direct formats`, `${name} — narrative variants`, `${name} — themed sets`];
  }
}

function computeLiveStatus(id: string): CatalogStatus {
  const sd = (SUBCATEGORIES_DATA as Record<string, any>)[id];
  const styles = Object.values(sd?.subcategories || sd || {}) as Array<any>;
  const hasGoodPool = styles.some(
    (st) => (st?.attestedItems?.length || 0) > 0 || (st?.prefixes?.length || 0) * (st?.suffixes?.length || 0) >= 150
  );
  const hasEn = hasLocalizedGeneratorDescription(id, 'en');
  return styles.length >= 2 && hasGoodPool && hasEn ? 'existing' : 'to_improve';
}

function ensureUniqueSlug(baseSlug: string, used: Set<string>, fallbackSuffix: string): string {
  let clean = toSlug(baseSlug);
  if (!clean || RESERVED_SLUGS.has(clean)) {
    clean = toSlug(`${clean || 'cat'}-${fallbackSuffix}`);
  }
  let candidate = clean;
  let n = 2;
  while (used.has(candidate) || RESERVED_SLUGS.has(candidate)) {
    candidate = `${clean}-${n++}`;
  }
  used.add(candidate);
  return candidate;
}

function main() {
  const allSeeds: FamilySeedBlock[] = [
    SEED_BATCH_1,
    SEED_BATCH_2,
    SEED_BATCH_3,
    SEED_BATCH_4,
    SEED_BATCH_5,
    SEED_BATCH_6,
    SEED_BATCH_7,
    SEED_BATCH_8,
  ];

  const mergedSeeds: Partial<Record<CatalogFamilyId, CategorySeed[]>> = {};
  for (const block of allSeeds) {
    for (const [famId, list] of Object.entries(block)) {
      const k = famId as CatalogFamilyId;
      mergedSeeds[k] = [...(mergedSeeds[k] || []), ...(list || [])];
    }
  }

  const usedIds = new Set<string>();
  const usedSlugsFr = new Set<string>();
  const usedSlugsEn = new Set<string>();
  const usedNamesFr = new Set<string>();
  const usedNamesEn = new Set<string>();
  const usedDescsFr = new Set<string>();
  const usedDescsEn = new Set<string>();

  const byFamily: Record<CatalogFamilyId, CatalogCategory[]> = Object.fromEntries(
    CATALOG_FAMILIES.map((f) => [f.id, [] as CatalogCategory[]])
  ) as Record<CatalogFamilyId, CatalogCategory[]>;

  // 1. Add all 234 live generators first
  for (const gen of ALL_GENERATORS_LIST) {
    const id = gen.id;
    const mapping = EXISTING_GENERATORS_MAP[id];
    if (!mapping) throw new Error(`Missing EXISTING_GENERATORS_MAP entry for ${id}`);
    const fam = CATALOG_FAMILIES_BY_ID[mapping.family];
    if (!fam) throw new Error(`Invalid family ${mapping.family} for ${id}`);
    const meta = GENERATORS_METADATA[id];
    const status = computeLiveStatus(id);

    const nameFr = mapping.nameFr || meta.shortTitle || meta.title;
    const nameEn =
      mapping.nameEn ||
      meta.seoEn?.title?.replace(/\s*Name Generator.*$/i, '').replace(/\s*Generator.*$/i, '').trim() ||
      id.replace(/[_-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    let descFr = (meta.description || `Générateur interactif dédié à « ${nameFr} » dans NameForge.`).trim();
    if (descFr.length < 65) {
      descFr = `${descFr} Disponible en génération immédiate dans la famille ${fam.shortName}.`;
    }
    if (descFr.length > 235) descFr = `${descFr.slice(0, 232).replace(/\s+\S*$/, '')}.`;

    const subMeta = fam.subfamilies.find((s) => s.id === mapping.subfamily);
    const seoEnDesc = meta.seoEn?.description?.trim();
    const rawEnDesc = getLocalizedGeneratorDescription(id, 'en', meta.description || '').trim();
    const isBoilerplateEn =
      /^Find names for (stories|brands|creative|fantasy|business|innovative|projects)/i.test(rawEnDesc);
    const tailoredEnDesc =
      seoEnDesc && seoEnDesc.length >= 60
        ? seoEnDesc
        : hasLocalizedGeneratorDescription(id, 'en') && !isBoilerplateEn
        ? rawEnDesc
        : `Generate original ${nameEn} ideas within ${subMeta?.name_en || fam.name_en} (${fam.shortName_en}), complete with instant variations, favorites, and multilingual options.`;
    let descEn = tailoredEnDesc.trim();
    if (descEn.length < 65) {
      descEn = `${descEn} Live generator ready in the ${fam.shortName_en} family.`;
    }
    if (descEn.length > 235) descEn = `${descEn.slice(0, 232).replace(/\s+\S*$/, '')}.`;

    // Guarantee exact uniqueness of names and descriptions even if two live generators share phrasing
    let uniqueNameFr = nameFr;
    if (usedNamesFr.has(uniqueNameFr.toLowerCase())) {
      uniqueNameFr = `${nameFr} (${fam.shortName})`;
    }
    let uniqueNameEn = nameEn;
    if (usedNamesEn.has(uniqueNameEn.toLowerCase())) {
      uniqueNameEn = `${nameEn} (${fam.shortName_en})`;
    }
    if (usedDescsFr.has(descFr.toLowerCase())) {
      descFr = `${descFr.replace(/\.$/, '')} — générateur « ${uniqueNameFr} ».`;
    }
    if (usedDescsEn.has(descEn.toLowerCase())) {
      descEn = `${descEn.replace(/\.$/, '')} — generator “${uniqueNameEn}”.`;
    }

    const catId = `gen-${toSlug(id)}`;
    usedIds.add(catId);
    usedNamesFr.add(uniqueNameFr.toLowerCase());
    usedNamesEn.add(uniqueNameEn.toLowerCase());
    usedDescsFr.add(descFr.toLowerCase());
    usedDescsEn.add(descEn.toLowerCase());

    const slugFr = ensureUniqueSlug(toSlug(uniqueNameFr, 'fr'), usedSlugsFr, mapping.family);
    const slugEn = ensureUniqueSlug(toSlug(`${uniqueNameEn}-en`, 'en'), usedSlugsEn, mapping.family);

    const tags = Array.from(
      new Set([fam.id, mapping.subfamily, status === 'existing' ? 'live' : 'enrich', toSlug(fam.shortName_en)])
    );

    const entry: CatalogCategory = {
      id: catId,
      name: uniqueNameFr,
      name_en: uniqueNameEn,
      family: mapping.family,
      subfamily: mapping.subfamily,
      description: descFr,
      description_en: descEn,
      slug: slugFr,
      slug_en: slugEn,
      generator_ideas: [
        `${uniqueNameFr} — mode classique`,
        `${uniqueNameFr} — variantes thématiques`,
        `${uniqueNameFr} — export & favoris`,
      ],
      generator_ideas_en: [
        `${uniqueNameEn} — classic mode`,
        `${uniqueNameEn} — themed variants`,
        `${uniqueNameEn} — save & export`,
      ],
      name_types: status === 'existing' ? ['Générateur complet', 'Styles multiples'] : ['Générateur actif', 'À enrichir'],
      name_types_en: status === 'existing' ? ['Full generator', 'Multiple styles'] : ['Live generator', 'To enrich'],
      audience: 'Créateurs, auteurs, joueurs et professionnels',
      audience_en: 'Creators, writers, gamers, and founders',
      seo_keywords: [
        `générateur ${uniqueNameFr.toLowerCase()}`,
        `${uniqueNameEn.toLowerCase()} name generator`,
        fam.shortName.toLowerCase(),
      ],
      tags,
      status,
      priority: status === 'existing' ? 'high' : 'high',
      historicalBasis: mapping.historicalBasis,
      translationStatus: 'fr-en-only',
      linkedGeneratorId: id,
      ...(mapping.statusNote ? { statusNote: mapping.statusNote } : {}),
    };

    byFamily[mapping.family].push(entry);
  }

  // 2. Add all 2,466 curated to_develop seeds, then fill every family up to fam.targetCount (250) with world-scale seeds
  for (const fam of CATALOG_FAMILIES) {
    const curatedSeeds = mergedSeeds[fam.id] || [];
    const subSet = new Set(fam.subfamilies.map((x) => x.id));

    // Pre-reserve curated names before generating world expansion seeds to prevent collisions
    const reservedFr = new Set(usedNamesFr);
    const reservedEn = new Set(usedNamesEn);
    for (const seed of curatedSeeds) {
      reservedFr.add(seed.fr.trim().toLowerCase());
      reservedEn.add(seed.en.trim().toLowerCase());
    }

    const needed = Math.max(0, fam.targetCount - byFamily[fam.id].length - curatedSeeds.length);
    const expansionSeeds = needed > 0 ? buildWorldExpansionSeeds(fam.id, needed, reservedFr, reservedEn) : [];
    const seeds = [...curatedSeeds, ...expansionSeeds];

    for (let idx = 0; idx < seeds.length; idx++) {
      const seed = seeds[idx];
      if (!subSet.has(seed.sub)) {
        throw new Error(`Invalid subfamily "${seed.sub}" in family "${fam.id}" for "${seed.fr}"`);
      }

      const nameFr = seed.fr.trim();
      const nameEn = seed.en.trim();
      let uniqueFr = nameFr;
      if (usedNamesFr.has(uniqueFr.toLowerCase())) {
        uniqueFr = `${nameFr} — ${fam.shortName}`;
      }
      let uniqueEn = nameEn;
      if (usedNamesEn.has(uniqueEn.toLowerCase())) {
        uniqueEn = `${nameEn} (${fam.shortName_en})`;
      }

      const hist: HistoricalBasis = seed.hist || 'pure_fiction';
      let descFr = makeSeedDescriptionFr(uniqueFr, seed.pFr, hist, fam.shortName);
      let descEn = makeSeedDescriptionEn(uniqueEn, seed.pEn, hist, fam.shortName_en);
      if (usedDescsFr.has(descFr.toLowerCase())) {
        descFr = `${descFr.replace(/\.$/, '')} (volet ${seed.sub}).`;
      }
      if (usedDescsEn.has(descEn.toLowerCase())) {
        descEn = `${descEn.replace(/\.$/, '')} (section ${seed.sub}).`;
      }

      const slugBaseFr = toSlug(uniqueFr, 'fr');
      const slugBaseEn = toSlug(uniqueEn, 'en');
      const slugFr = ensureUniqueSlug(slugBaseFr, usedSlugsFr, fam.id);
      const slugEn = ensureUniqueSlug(slugBaseEn, usedSlugsEn, fam.id);

      let catId = `${fam.id.slice(0, 3)}-${toSlug(uniqueEn, 'en')}`.slice(0, 64).replace(/-$/, '');
      let idN = 2;
      while (usedIds.has(catId)) {
        catId = `${fam.id.slice(0, 3)}-${toSlug(uniqueEn, 'en').slice(0, 56)}-${idN++}`;
      }

      usedIds.add(catId);
      usedNamesFr.add(uniqueFr.toLowerCase());
      usedNamesEn.add(uniqueEn.toLowerCase());
      usedDescsFr.add(descFr.toLowerCase());
      usedDescsEn.add(descEn.toLowerCase());

      const nt = NAME_TYPE_LABELS[seed.t];
      const tags = Array.from(new Set([fam.id, seed.sub, seed.t, toSlug(fam.shortName_en)]));

      const entry: CatalogCategory = {
        id: catId,
        name: uniqueFr,
        name_en: uniqueEn,
        family: fam.id,
        subfamily: seed.sub,
        description: descFr,
        description_en: descEn,
        slug: slugFr,
        slug_en: slugEn,
        generator_ideas: makeIdeasFr(uniqueFr, seed.t),
        generator_ideas_en: makeIdeasEn(uniqueEn, seed.t),
        name_types: nt.fr,
        name_types_en: nt.en,
        audience: nt.audFr,
        audience_en: nt.audEn,
        seo_keywords: [
          `générateur ${uniqueFr.toLowerCase()}`,
          `${uniqueEn.toLowerCase()} generator`,
          fam.shortName.toLowerCase(),
        ],
        tags,
        status: 'to_develop',
        priority: seed.prio || 'medium',
        historicalBasis: hist,
        translationStatus: 'fr-en-only',
        ...(seed.near ? { nearestGeneratorId: seed.near } : {}),
      };

      byFamily[fam.id].push(entry);
    }
  }

  // 3. Emit 28 lazy-loadable TS modules
  fs.mkdirSync(OUT_DIR, { recursive: true });
  let total = 0;
  let existingTotal = 0;
  let improveTotal = 0;
  let developTotal = 0;

  const manifestFamilies: Array<{
    familyId: CatalogFamilyId;
    total: number;
    existing: number;
    toImprove: number;
    toDevelop: number;
    subfamilyCounts: Record<string, number>;
  }> = [];

  for (const fam of CATALOG_FAMILIES) {
    const items = byFamily[fam.id];
    const ex = items.filter((c) => c.status === 'existing').length;
    const im = items.filter((c) => c.status === 'to_improve').length;
    const dv = items.filter((c) => c.status === 'to_develop').length;
    total += items.length;
    existingTotal += ex;
    improveTotal += im;
    developTotal += dv;

    const subCounts: Record<string, number> = {};
    for (const c of items) subCounts[c.subfamily] = (subCounts[c.subfamily] || 0) + 1;

    manifestFamilies.push({
      familyId: fam.id,
      total: items.length,
      existing: ex,
      toImprove: im,
      toDevelop: dv,
      subfamilyCounts: subCounts,
    });

    if (items.length !== fam.targetCount) {
      console.warn(`COUNT MISMATCH: ${fam.id} has ${items.length}, target ${fam.targetCount} (diff ${items.length - fam.targetCount})`);
    }

    const serializedItems = items.map((item) => `  ${JSON.stringify(item)}`).join(',\n');
    const code = `import { CatalogFamilyModule } from '../catalogTypes';

const moduleData: CatalogFamilyModule = {
  familyId: ${JSON.stringify(fam.id)},
  categories: [
${serializedItems}
  ],
};

export default moduleData;
`;
    fs.writeFileSync(path.join(OUT_DIR, `${fam.id}.ts`), code, 'utf8');
  }

  // 4. Emit compact lightweight manifest (no full category list in main bundle!)
  const manifestCode = `import { CatalogFamilyId } from './catalogTypes';

export interface CatalogFamilyManifestEntry {
  familyId: CatalogFamilyId;
  total: number;
  existing: number;
  toImprove: number;
  toDevelop: number;
  subfamilyCounts: Record<string, number>;
}

export const CATALOG_MANIFEST = {
  version: '1.0.0',
  familyCount: ${CATALOG_FAMILIES.length},
  subfamilyCount: ${CATALOG_FAMILIES.reduce((s, f) => s + f.subfamilies.length, 0)},
  totalCategories: ${total},
  existingCount: ${existingTotal},
  toImproveCount: ${improveTotal},
  toDevelopCount: ${developTotal},
  families: ${JSON.stringify(manifestFamilies, null, 2)} as readonly CatalogFamilyManifestEntry[],
} as const;
`;
  fs.writeFileSync(path.join(ROOT, 'src', 'data', 'catalog', 'catalogManifest.ts'), manifestCode, 'utf8');

  console.log(`Built ${CATALOG_FAMILIES.length} modules -> TOTAL=${total} (existing=${existingTotal}, to_improve=${improveTotal}, to_develop=${developTotal})`);
}

main();
