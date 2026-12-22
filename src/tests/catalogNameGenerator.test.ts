import test from 'node:test';
import assert from 'node:assert/strict';
import { loadAllCatalogCategories } from '../data/catalog/catalogDataLoader';
import { CATALOG_GENERATION_LANGUAGES, generateCatalogCategoryNames, resolveCatalogContextualParams } from '../services/catalogNameGenerator';

test('catalog generation supports all 16 official language profiles', () => {
  assert.equal(CATALOG_GENERATION_LANGUAGES.length, 16);
  assert.deepEqual([...CATALOG_GENERATION_LANGUAGES], [
    'en', 'fr', 'es', 'de', 'pt', 'ja', 'zh', 'ko',
    'ar', 'ru', 'it', 'hi', 'tr', 'pl', 'nl', 'id',
  ]);
});

test('every catalog entry has an explicit live or nearest generator mapping', async () => {
  const categories = await loadAllCatalogCategories();
  assert.equal(categories.length, 3500);
  const missing = categories.filter((category) => !category.linkedGeneratorId && !category.nearestGeneratorId);
  assert.deepEqual(missing.map((category) => category.id), []);
});

test('a catalog category produces deterministic, non-empty multilingual names', async () => {
  const categories = await loadAllCatalogCategories();
  const category = categories.find((item) => item.id === 'fan-high-fantasy-heroes');
  assert.ok(category, 'expected the High Fantasy Heroes category');

  const first = generateCatalogCategoryNames(category, {
    language: 'fr',
    quantity: 5,
    seed: 'catalog-regression-2026',
  });
  const second = generateCatalogCategoryNames(category, {
    language: 'fr',
    quantity: 5,
    seed: 'catalog-regression-2026',
  });

  assert.ok(first.items.length > 0);
  assert.deepEqual(first.items.map((item) => item.name), second.items.map((item) => item.name));
  assert.ok(first.items.every((item) => item.name.trim().length > 0));
  assert.equal(new Set(first.items.map((item) => item.name.toLocaleLowerCase())).size, first.items.length);
});

test('catalog generation returns names in all 16 supported language profiles', async () => {
  const categories = await loadAllCatalogCategories();
  const category = categories.find((item) => item.id === 'fan-high-fantasy-heroes');
  assert.ok(category);

  for (const language of CATALOG_GENERATION_LANGUAGES) {
    const batch = generateCatalogCategoryNames(category, {
      language,
      quantity: 2,
      seed: `catalog-language-regression-${language}`,
    });
    assert.ok(batch.items.length > 0, `no names generated for language ${language}`);
    assert.ok(batch.items.every((item) => item.name.trim().length > 0), `empty name for ${language}`);
  }
});

test('catalog metadata resolves only valid contextual options for each category', async () => {
  const categories = await loadAllCatalogCategories();
  for (const category of categories) {
    const generatorId = category.linkedGeneratorId ?? category.nearestGeneratorId;
    assert.ok(generatorId, `missing engine mapping for ${category.id}`);
    const params = resolveCatalogContextualParams(category, generatorId);
    assert.ok(params && typeof params === 'object');
    for (const [paramId, value] of Object.entries(params)) {
      assert.ok(value.length > 0, `empty contextual value for ${category.id}:${paramId}`);
    }
  }
});
