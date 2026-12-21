import { CatalogCategory, CatalogFamilyId, CatalogFamilyModule } from './catalogTypes';
import { CATALOG_FAMILIES } from './families/familiesData';

type ModuleLoader = () => Promise<{ default: CatalogFamilyModule }>;

/**
 * Explicit Vite-friendly dynamic import map for all 28 catalog family modules.
 * Ensures zero catalog payload overhead in the initial landing bundle while
 * emitting 28 clean code-split chunks under dist/assets/.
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
let allCache: CatalogCategory[] | null = null;
let allPromise: Promise<CatalogCategory[]> | null = null;

export async function loadCatalogFamily(familyId: CatalogFamilyId): Promise<CatalogCategory[]> {
  const cached = familyCache.get(familyId);
  if (cached) return cached;
  const loader = FAMILY_LOADERS[familyId];
  const mod = await loader();
  const categories = mod.default.categories;
  familyCache.set(familyId, categories);
  return categories;
}

export async function loadAllCatalogCategories(): Promise<CatalogCategory[]> {
  if (allCache) return allCache;
  if (allPromise) return allPromise;
  allPromise = Promise.all(CATALOG_FAMILIES.map((f) => loadCatalogFamily(f.id))).then((groups) => {
    const flat = groups.flat();
    allCache = flat;
    return flat;
  });
  return allPromise;
}

export function clearCatalogCacheForTests(): void {
  familyCache.clear();
  allCache = null;
  allPromise = null;
}
