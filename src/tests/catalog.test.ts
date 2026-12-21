import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_GENERATORS_LIST } from '../data/generators';
import { LOCALE_REGISTRY } from '../i18n/localeRegistry';
import { loadAllCatalogCategories, loadCatalogFamily } from '../data/catalog/catalogDataLoader';
import { validateCatalog } from '../data/catalog/catalogValidation';
import { CATALOG_FAMILIES, EXPECTED_TOTAL_CATEGORIES } from '../data/catalog/families/familiesData';
import { CATALOG_MANIFEST } from '../data/catalog/catalogManifest';
import { filterAndSortCatalog, getSimilarCategories } from '../data/catalog/catalogIndex';

test('catalog manifest matches 40 families, 224 subfamilies, and 3,500 categories', () => {
  assert.equal(CATALOG_FAMILIES.length, 40);
  assert.equal(CATALOG_MANIFEST.familyCount, 40);
  assert.equal(CATALOG_MANIFEST.subfamilyCount, 224);
  assert.equal(EXPECTED_TOTAL_CATEGORIES, 3500);
  assert.equal(CATALOG_MANIFEST.totalCategories, 3500);
  assert.equal(CATALOG_MANIFEST.existingCount, 42);
  assert.equal(CATALOG_MANIFEST.toImproveCount, 192);
  assert.equal(CATALOG_MANIFEST.toDevelopCount, 3266);
  assert.equal(
    CATALOG_MANIFEST.existingCount + CATALOG_MANIFEST.toImproveCount + CATALOG_MANIFEST.toDevelopCount,
    CATALOG_MANIFEST.totalCategories
  );
});

test('full catalog passes all 10 validation checks with zero errors', async () => {
  const categories = await loadAllCatalogCategories();
  const report = validateCatalog(categories, {
    liveGeneratorIds: ALL_GENERATORS_LIST.map((g) => g.id),
    allLocaleCodes: LOCALE_REGISTRY.map((l) => l.code),
  });

  assert.equal(report.totalCategories, 3500);
  assert.equal(report.linkedUniqueGenerators, 234);
  assert.equal(report.totalLiveGenerators, 234);
  assert.equal(report.unlinkedLiveGenerators.length, 0);
  assert.equal(report.duplicateIds.length, 0);
  assert.equal(report.duplicateSlugsFr.length, 0);
  assert.equal(report.duplicateSlugsEn.length, 0);
  assert.equal(report.duplicateNamesFr.length, 0);
  assert.equal(report.duplicateNamesEn.length, 0);
  assert.equal(report.duplicateDescriptionsFr.length, 0);
  assert.equal(report.duplicateDescriptionsEn.length, 0);
  assert.equal(report.invalidSlugs.length, 0);
  assert.equal(report.missingDescriptions.length, 0);
  assert.equal(report.missingHistoricalBasis.length, 0);
  assert.equal(report.semanticOverlapWarnings, 0);
  assert.equal(
    report.valid,
    true,
    `Expected valid catalog, got errors: ${JSON.stringify(report.issues.filter((i) => i.severity === 'error').slice(0, 5))}`
  );
});

test('lazy family loader returns exact expected count per family', async () => {
  const dragons = await loadCatalogFamily('dragons');
  assert.equal(dragons.length, 105);
  const myth = await loadCatalogFamily('mythology');
  assert.equal(myth.length, 140);
  assert.ok(myth.some((c) => c.historicalBasis === 'documented'));
  assert.ok(myth.some((c) => c.historicalBasis === 'fictional_inspired'));
  const worldCultures = await loadCatalogFamily('world-cultures');
  assert.equal(worldCultures.length, 75);
  const sports = await loadCatalogFamily('sports-competitions');
  assert.equal(sports.length, 75);
});

test('search, multi-facet filtering, and similarity work accurately', async () => {
  const all = await loadAllCatalogCategories();
  const dragonIce = filterAndSortCatalog(all, { query: 'glace', family: 'dragons' });
  assert.ok(dragonIce.length >= 1);
  assert.ok(dragonIce.every((c) => c.family === 'dragons'));

  const liveOnly = filterAndSortCatalog(all, { status: 'existing' });
  assert.equal(liveOnly.length, 42);

  const disambigMagic = all.find((c) => c.linkedGeneratorId === 'magic_relic');
  const disambigSacred = all.find((c) => c.linkedGeneratorId === 'sacred_artifact');
  assert.ok(disambigMagic && disambigSacred);
  assert.notEqual(disambigMagic.name, disambigSacred.name);

  const similar = getSimilarCategories(dragonIce[0], all, 5);
  assert.equal(similar.length, 5);
  assert.ok(similar.every((s) => s.id !== dragonIce[0].id));
});
