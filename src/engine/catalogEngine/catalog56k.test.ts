import assert from 'node:assert/strict';
import test from 'node:test';
import { loadAllCatalogCategories } from '../../data/catalog/catalogDataLoader';
import {
  ALL_FACETS,
  CATALOG_OFFICIAL_LOCALES,
  compileCategoryRule,
  generateForCatalogCategory,
  getNativeLanguagePack,
} from './index';

test('3,500 catalog categories × 16 official languages = 56,000 combinations', async () => {
  const started = Date.now();
  const categories = await loadAllCatalogCategories();

  assert.equal(categories.length, 3500, `Expected 3,500 catalog categories, got ${categories.length}`);
  assert.equal(CATALOG_OFFICIAL_LOCALES.length, 16, 'Expected exactly 16 official locales');
  assert.ok(ALL_FACETS.length >= 25, `Expected rich theme facets, got ${ALL_FACETS.length}`);

  const ruleFingerprints = new Set<string>();
  const seedSalts = new Set<number>();

  let totalCombos = 0;
  let totalNames = 0;
  let duplicateHits = 0;
  let scriptViolations = 0;
  let malformedHits = 0;
  let underfilledCombos = 0;

  const sampleErrors: string[] = [];
  const sampleGlobalUniquesByLocale: Record<string, Set<string>> = {};
  for (const loc of CATALOG_OFFICIAL_LOCALES) {
    sampleGlobalUniquesByLocale[loc] = new Set<string>();
  }

  const quantityPerCombo = 6;

  for (let ci = 0; ci < categories.length; ci++) {
    const cat = categories[ci];
    const rule = compileCategoryRule(cat);
    ruleFingerprints.add(rule.ruleFingerprint);
    seedSalts.add(rule.seedSalt);

    assert.ok(rule.facetIds.length >= 2, `Category ${cat.id} should have >=2 facets`);
    assert.ok(rule.distinctiveTokens.length >= 1, `Category ${cat.id} should extract distinctive tokens`);

    for (let li = 0; li < CATALOG_OFFICIAL_LOCALES.length; li++) {
      const locale = CATALOG_OFFICIAL_LOCALES[li];
      const pack = getNativeLanguagePack(locale);
      const seed = 4201 + ci * 13 + li * 7;

      const batch = generateForCatalogCategory(cat, {
        locale,
        quantity: quantityPerCombo,
        seed,
        length: 'medium',
      });

      totalCombos++;

      if (batch.items.length < quantityPerCombo) {
        underfilledCombos++;
        if (sampleErrors.length < 15) {
          sampleErrors.push(`UNDERFILL ${cat.id} [${locale}]: got ${batch.items.length}/${quantityPerCombo}`);
        }
      }

      const localSeen = new Set<string>();
      for (const item of batch.items) {
        totalNames++;
        const name = item.name;
        const norm = name.normalize('NFC').toLowerCase().trim();

        if (
          !norm ||
          /\b(undefined|null|nan)\b/.test(norm) ||
          norm.includes('{') ||
          norm.includes('}') ||
          /\s{2,}/.test(name)
        ) {
          malformedHits++;
          if (sampleErrors.length < 15) {
            sampleErrors.push(`MALFORMED ${cat.id} [${locale}]: "${name}"`);
          }
        }

        if (localSeen.has(norm)) {
          duplicateHits++;
          if (sampleErrors.length < 15) {
            sampleErrors.push(`DUPLICATE ${cat.id} [${locale}]: "${name}"`);
          }
        }
        localSeen.add(norm);
        sampleGlobalUniquesByLocale[locale].add(norm);

        if (pack.scriptValidationRegex && !pack.scriptValidationRegex.test(name)) {
          scriptViolations++;
          if (sampleErrors.length < 15) {
            sampleErrors.push(`SCRIPT ${cat.id} [${locale}]: "${name}"`);
          }
        }
        if (pack.scriptFamily !== 'Latin' && /[A-Za-z]{2,}/.test(name)) {
          scriptViolations++;
          if (sampleErrors.length < 15) {
            sampleErrors.push(`LATIN_LEAK ${cat.id} [${locale}]: "${name}"`);
          }
        }
      }
    }
  }

  const elapsedMs = Date.now() - started;

  console.log(
    `[56K MATRIX] combos=${totalCombos} names=${totalNames} uniqueFingerprints=${ruleFingerprints.size}/${categories.length} uniqueSalts=${seedSalts.size}/${categories.length} duplicates=${duplicateHits} scriptViolations=${scriptViolations} malformed=${malformedHits} underfilled=${underfilledCombos} elapsed=${elapsedMs}ms`
  );
  console.log(
    '[56K UNIQUE NAMES PER LOCALE]',
    Object.fromEntries(
      CATALOG_OFFICIAL_LOCALES.map((loc) => [loc, sampleGlobalUniquesByLocale[loc].size])
    )
  );

  if (sampleErrors.length > 0) {
    console.error('[56K SAMPLE ERRORS]', sampleErrors);
  }

  assert.equal(totalCombos, 56000, 'Must test all 56,000 category × language combinations');
  assert.equal(duplicateHits, 0, `Expected 0 intra-batch duplicates, got ${duplicateHits}`);
  assert.equal(scriptViolations, 0, `Expected 0 script violations, got ${scriptViolations}`);
  assert.equal(malformedHits, 0, `Expected 0 malformed names, got ${malformedHits}`);
  assert.equal(underfilledCombos, 0, `Expected 0 underfilled batches, got ${underfilledCombos}`);
  assert.ok(
    ruleFingerprints.size >= 3495,
    `Expected near-100% unique rule fingerprints across 3,500 categories, got ${ruleFingerprints.size}`
  );
});

test('seeded reproducibility & sibling thematic distinctiveness across key scripts', async () => {
  const categories = await loadAllCatalogCategories();
  const fire = categories.find((c) => c.id === 'dra-fire-dragons');
  const ice = categories.find((c) => c.id === 'dra-ice-dragons');
  const coral = categories.find((c) => c.id === 'dra-coral-reef-dragons');
  const jp = categories.find((c) => c.id.startsWith('wor-japanese-archipelago-'));
  assert.ok(fire && ice && coral && jp, 'Expected sample categories to exist');

  // Reproducibility
  const a1 = generateForCatalogCategory(fire, { locale: 'ja', quantity: 10, seed: 999 });
  const a2 = generateForCatalogCategory(fire, { locale: 'ja', quantity: 10, seed: 999 });
  const a3 = generateForCatalogCategory(fire, { locale: 'ja', quantity: 10, seed: 1000 });
  assert.deepEqual(
    a1.items.map((i) => i.name),
    a2.items.map((i) => i.name),
    'Same seed must reproduce exact same batch'
  );
  assert.notDeepEqual(
    a1.items.map((i) => i.name),
    a3.items.map((i) => i.name),
    'Different seed must produce different batch'
  );

  // Sibling thematic distinctiveness across en, fr, ja, zh-CN, ko, ar, hi, ru, tr
  for (const loc of ['en', 'fr', 'ja', 'zh-CN', 'ko', 'ar', 'hi', 'ru', 'tr'] as const) {
    const fBatch = generateForCatalogCategory(fire, { locale: loc, quantity: 8, seed: 2025 });
    const iBatch = generateForCatalogCategory(ice, { locale: loc, quantity: 8, seed: 2025 });
    const cBatch = generateForCatalogCategory(coral, { locale: loc, quantity: 8, seed: 2025 });
    const fSet = new Set(fBatch.items.map((x) => x.name));
    const iSet = new Set(iBatch.items.map((x) => x.name));
    const cSet = new Set(cBatch.items.map((x) => x.name));

    const fiOverlap = [...fSet].filter((x) => iSet.has(x)).length;
    const fcOverlap = [...fSet].filter((x) => cSet.has(x)).length;
    assert.equal(fiOverlap, 0, `Fire vs Ice Dragons should have 0 overlap in ${loc}`);
    assert.equal(fcOverlap, 0, `Fire vs Coral Dragons should have 0 overlap in ${loc}`);
  }

  // Inspect authentic native samples
  console.log('\n[NATIVE AUTHENTICITY SAMPLES]');
  for (const loc of ['ja', 'zh-CN', 'ko', 'ar', 'hi', 'ru', 'tr', 'fr', 'de'] as const) {
    const fb = generateForCatalogCategory(fire, { locale: loc, quantity: 4, seed: 777 });
    const ib = generateForCatalogCategory(ice, { locale: loc, quantity: 4, seed: 777 });
    const jb = generateForCatalogCategory(jp, { locale: loc, quantity: 4, seed: 777 });
    console.log(`  ${loc.padEnd(5)} | Fire: ${fb.items.map((x) => x.name).join(' / ')}`);
    console.log(`        | Ice : ${ib.items.map((x) => x.name).join(' / ')}`);
    console.log(`        | JP  : ${jb.items.map((x) => x.name).join(' / ')}`);
  }

  // Documented basis must carry honest disclosure
  const docCat = categories.find((c) => c.historicalBasis === 'documented');
  assert.ok(docCat, 'Expected a documented-basis category');
  const docBatch = generateForCatalogCategory(docCat, { locale: 'fr', quantity: 5, seed: 55 });
  assert.equal(docBatch.items[0].originBasis, 'inspired_fictional');
  assert.match(docBatch.originDisclosure, /non attestée/i);
});
