import { CatalogCategory, CatalogFamilyId, CatalogFamilyModule } from './catalogTypes';
import { CATALOG_FAMILIES } from './families/familiesData';
import { CATALOG_MANIFEST } from './catalogManifest';

type ModuleLoader = () => Promise<{ default: CatalogFamilyModule }>;

/**
 * Explicit Vite-friendly dynamic import map for all 40 catalog family modules.
 * Ensures zero catalog payload overhead in the initial landing bundle while
 * emitting clean code-split chunks under dist/assets/.
 */
const FAMILY_LOADERS: Record<CatalogFamilyId, ModuleLoader> = {
  'fantasy-high': () => import('./categories/fantasy-high'),
  mythology: () => import('./categories/mythology'),
  'fantastic-creatures': () => import('./categories/fantastic-creatures'),
  dragons: () => import('./categories/dragons'),
  'gaming-esport': () => import('./categories/gaming-esport'),
  'anime-manga': () => import('./categories/anime-manga'),
  'scifi-punk': () => import('./categories/scifi-punk'),
  'space-cosmos': () => import('./categories/space-cosmos'),
  'rpg-tabletop': () => import('./categories/rpg-tabletop'),
  'medieval-feudal': () => import('./categories/medieval-feudal'),
  'horror-gothic': () => import('./categories/horror-gothic'),
  'magic-arcane': () => import('./categories/magic-arcane'),
  'kingdoms-polities': () => import('./categories/kingdoms-polities'),
  'warriors-combat': () => import('./categories/warriors-combat'),
  'peoples-races': () => import('./categories/peoples-races'),
  'nature-elements': () => import('./categories/nature-elements'),
  'animals-companions': () => import('./categories/animals-companions'),
  'pirates-oceans': () => import('./categories/pirates-oceans'),
  'history-civilizations': () => import('./categories/history-civilizations'),
  'human-identities': () => import('./categories/human-identities'),
  'places-geography': () => import('./categories/places-geography'),
  'clans-organizations': () => import('./categories/clans-organizations'),
  'objects-artifacts': () => import('./categories/objects-artifacts'),
  'business-brands': () => import('./categories/business-brands'),
  'gastronomy-hospitality': () => import('./categories/gastronomy-hospitality'),
  'arts-media-music': () => import('./categories/arts-media-music'),
  'tech-ai-science': () => import('./categories/tech-ai-science'),
  'conceptual-niches': () => import('./categories/conceptual-niches'),
  'world-cultures': () => import('./categories/world-cultures'),
  'languages-scripts': () => import('./categories/languages-scripts'),
  'cinema-series-tv': () => import('./categories/cinema-series-tv'),
  'architecture-monuments': () => import('./categories/architecture-monuments'),
  'professions-crafts': () => import('./categories/professions-crafts'),
  'vehicles-transport': () => import('./categories/vehicles-transport'),
  'fashion-beauty-luxury': () => import('./categories/fashion-beauty-luxury'),
  'sports-competitions': () => import('./categories/sports-competitions'),
  'music-genres-instruments': () => import('./categories/music-genres-instruments'),
  'health-wellness-medicine': () => import('./categories/health-wellness-medicine'),
  'education-academia': () => import('./categories/education-academia'),
  'society-events-celebrations': () => import('./categories/society-events-celebrations'),
};

const familyCache = new Map<CatalogFamilyId, CatalogCategory[]>();
const familyPromiseCache = new Map<CatalogFamilyId, Promise<CatalogCategory[]>>();
const categoryLookupCache = new Map<string, CatalogCategory>();
let allCache: CatalogCategory[] | null = null;
let allPromise: Promise<CatalogCategory[]> | null = null;

function indexCategories(categories: readonly CatalogCategory[]): void {
  for (const cat of categories) {
    if (!categoryLookupCache.has(cat.id)) categoryLookupCache.set(cat.id, cat);
    if (cat.slug && !categoryLookupCache.has(cat.slug)) categoryLookupCache.set(cat.slug, cat);
    if (cat.slug_en && !categoryLookupCache.has(cat.slug_en)) categoryLookupCache.set(cat.slug_en, cat);
  }
}

export async function loadCatalogFamily(familyId: CatalogFamilyId): Promise<CatalogCategory[]> {
  const cached = familyCache.get(familyId);
  if (cached) return cached;

  const inflight = familyPromiseCache.get(familyId);
  if (inflight) return inflight;

  const loader = FAMILY_LOADERS[familyId];
  const promise = loader()
    .then((mod) => {
      const categories = mod.default.categories;
      familyCache.set(familyId, categories);
      indexCategories(categories);
      familyPromiseCache.delete(familyId);
      return categories;
    })
    .catch((err) => {
      familyPromiseCache.delete(familyId);
      throw err;
    });

  familyPromiseCache.set(familyId, promise);
  return promise;
}

export async function loadAllCatalogCategories(): Promise<CatalogCategory[]> {
  if (allCache) return allCache;
  if (allPromise) return allPromise;
  allPromise = Promise.all(CATALOG_FAMILIES.map((f) => loadCatalogFamily(f.id)))
    .then((groups) => {
      const flat = groups.flat();
      allCache = flat;
      indexCategories(flat);
      return flat;
    })
    .catch((err) => {
      allPromise = null;
      throw err;
    });
  return allPromise;
}

export async function findCatalogCategoryById(idOrSlug: string): Promise<CatalogCategory | null> {
  if (!idOrSlug) return null;
  const target = idOrSlug.trim();

  const fastHit = categoryLookupCache.get(target);
  if (fastHit) return fastHit;

  if (allCache) return null;

  await loadAllCatalogCategories();
  return categoryLookupCache.get(target) || null;
}

/**
 * Picks a uniformly random generator across ALL 3,500 catalog entries.
 * If the full catalog is already cached, runs in O(1).
 * Otherwise, performs weighted family sampling and loads only 1 tiny family chunk.
 */
export async function pickRandomCatalogCategory(excludeId?: string): Promise<CatalogCategory> {
  if (allCache && allCache.length > 0) {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const picked = allCache[Math.floor(Math.random() * allCache.length)];
      if (!excludeId || (picked.id !== excludeId && picked.linkedGeneratorId !== excludeId)) {
        return picked;
      }
    }
    return allCache[Math.floor(Math.random() * allCache.length)];
  }

  const manifestFamilies = CATALOG_MANIFEST.families;
  const totalWeight = manifestFamilies.reduce((sum, entry) => sum + entry.total, 0);
  let r = Math.random() * totalWeight;
  let chosenFamily: CatalogFamilyId = manifestFamilies[0].familyId;

  for (const entry of manifestFamilies) {
    r -= entry.total;
    if (r <= 0) {
      chosenFamily = entry.familyId;
      break;
    }
  }

  const list = await loadCatalogFamily(chosenFamily);
  if (list.length === 1) return list[0];

  for (let attempt = 0; attempt < 5; attempt += 1) {
    const picked = list[Math.floor(Math.random() * list.length)];
    if (!excludeId || (picked.id !== excludeId && picked.linkedGeneratorId !== excludeId)) {
      return picked;
    }
  }
  return list[Math.floor(Math.random() * list.length)];
}

export function clearCatalogCacheForTests(): void {
  familyCache.clear();
  familyPromiseCache.clear();
  categoryLookupCache.clear();
  allCache = null;
  allPromise = null;
}
