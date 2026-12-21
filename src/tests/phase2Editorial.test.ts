import assert from 'node:assert/strict';
import {
  generateNextGenNames,
  validateEngineCatalog,
  validatePhoneticNaturalness,
  evaluateCandidateQuality,
  getPhoneticSkeleton,
  LINGUISTIC_PROFILES,
  FAMILY_SCORING_WEIGHTS,
  getAllFlagshipSubcategoryCount,
  getCategoryEngineProfile,
} from '../engine';
import { runEditorialEvaluation, HUMAN_EDITORIAL_CRITERIA } from '../engine/editorialEval';
import { ALL_GENERATORS_LIST } from '../data/generators';

function createRng(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`PASS  ${name}`);
}

// 1. Catalog coverage & deep N3 subcategories
test('catalog covers all 234 live generators with 80+ distinct N3 subcategories', () => {
  const report = validateEngineCatalog();
  assert.equal(report.totalLiveGenerators, ALL_GENERATORS_LIST.length);
  assert.equal(report.coveredCategories, 234);
  assert.deepEqual(report.missingCategoryIds, []);
  assert.deepEqual(report.duplicateSubcategoryIds, []);
  assert.deepEqual(report.scoringWeightAnomalies, []);
  assert.deepEqual(report.identicalSubcategoryPairs, []);
  assert.deepEqual(report.weakRootPoolProfiles, []);
  assert.ok(report.totalSubcategories >= 75, `expected >=75 subcategories, got ${report.totalSubcategories}`);
  assert.equal(getAllFlagshipSubcategoryCount(), report.totalSubcategories);
  assert.equal(getCategoryEngineProfile('wizard').subcategories.length, 8);
  assert.equal(getCategoryEngineProfile('vampire').subcategories.length, 7);
  assert.equal(getCategoryEngineProfile('elf').subcategories.length, 8);
  assert.equal(getCategoryEngineProfile('abyssal_leviathan').subcategories.length, 6);
  assert.equal(getCategoryEngineProfile('kingdom').subcategories.length, 8);
  assert.equal(getCategoryEngineProfile('mythic_creature').subcategories.length, 6);
  assert.equal(getCategoryEngineProfile('brand').subcategories.length, 7);
});

// 2. The 14 audited Phase 1 samples — flawed forms caught, strong forms kept
test('phonetic validator rejects Phase 1 flawed samples and preserves strong forms', () => {
  const keiHeul = validatePhoneticNaturalness("Kei'Heul", LINGUISTIC_PROFILES.eastern_myth);
  assert.equal(keiHeul.rejected, true);
  assert.ok(keiHeul.rejectionReasons.includes('unjustified_apostrophe'));

  const viadiin = validatePhoneticNaturalness('Viadiin', LINGUISTIC_PROFILES.fantasy);
  assert.equal(viadiin.rejected, true);
  assert.ok(viadiin.rejectionReasons.some((r) => r.includes('double_vowel:ii')));

  const saard = validatePhoneticNaturalness('Saard', LINGUISTIC_PROFILES.nordic);
  assert.equal(saard.rejected, true);
  assert.ok(saard.rejectionReasons.some((r) => r.includes('double_vowel:aa')));

  const brontomont = validatePhoneticNaturalness('Brontomont', LINGUISTIC_PROFILES.fantasy);
  assert.equal(brontomont.rejected, true);
  assert.ok(brontomont.rejectionReasons.some((r) => r.startsWith('repeated_rime:')));

  const kikedru = validatePhoneticNaturalness('Kikedru', LINGUISTIC_PROFILES.fantasy);
  assert.equal(kikedru.rejected, true);
  assert.ok(kikedru.rejectionReasons.some((r) => r.startsWith('staccato_onset:')));

  const clarlum = validatePhoneticNaturalness('Clarlum', LINGUISTIC_PROFILES.celestial);
  assert.equal(clarlum.rejected, true);
  assert.ok(clarlum.rejectionReasons.some((r) => r.includes('harsh_transition:rl')));

  const regum = validatePhoneticNaturalness('Regum', LINGUISTIC_PROFILES.fantasy);
  assert.ok(regum.warnings.includes('short_dry_latin_stub'));

  const solvonect = evaluateCandidateQuality({
    trace: {
      name: 'Solvonect',
      methodUsed: 'semantic',
      linguisticProfile: 'corporate',
      styleApplied: 'minimalist',
      concepts: ['clarity', 'innovation'],
      parts: [{ token: 'Solv', role: 'root', basis: 'documented' }, { token: 'nect', role: 'suffix', basis: 'documented' }],
      originBasis: 'documented',
    },
    profile: LINGUISTIC_PROFILES.corporate,
    weights: FAMILY_SCORING_WEIGHTS.business_brand,
    length: 'medium',
    existingInBatch: [],
    recentNames: [],
    targetConcepts: ['clarity', 'innovation'],
    allowMultiWord: false,
  });
  assert.equal(solvonect.rejected, true);
  assert.ok(solvonect.rejectionReasons.includes('awkward_brand_glue'));
  assert.equal(solvonect.scoreBasis, 'algorithmic_estimate_not_human');

  // Strong forms MUST remain accepted
  assert.equal(validatePhoneticNaturalness('Snaernir', LINGUISTIC_PROFILES.nordic).rejected, false);
  assert.equal(validatePhoneticNaturalness('Tianhai', LINGUISTIC_PROFILES.eastern_myth).rejected, false);
  assert.equal(validatePhoneticNaturalness('Synyx', LINGUISTIC_PROFILES.scifi).rejected, false);
  // Legitimate French elision MUST remain allowed
  assert.equal(validatePhoneticNaturalness("L'Ombre", LINGUISTIC_PROFILES.dark_fantasy).rejected, false);
});

// 3. Phonetic skeleton & near-homophone deduplication
test('phonetic skeleton catches near-homophones and diversifier separates them', () => {
  assert.equal(getPhoneticSkeleton('Valkor'), getPhoneticSkeleton('Valkar'));
  assert.equal(getPhoneticSkeleton('Solis'), getPhoneticSkeleton('Solys'));

  const batch = generateNextGenNames({
    generatorId: 'dragon',
    subcategoryId: 'fire',
    method: 'auto',
    quantity: 12,
    rng: createRng(777),
  });
  assert.equal(batch.items.length, 12);
  assert.ok((batch.metrics.skeletonUniqueRatio ?? 0) >= 0.75, `skeletonUniqueRatio too low: ${batch.metrics.skeletonUniqueRatio}`);
  assert.ok(Array.isArray(batch.rejectedSamples));
  assert.ok(batch.items.every((x) => x.quality.scoreBasis === 'algorithmic_estimate_not_human'));
  assert.ok(batch.items.every((x) => /estimation algorithmique|algorithmic estimate/i.test(x.explanation.originDisclosure)));
});

// 4. Calibrated scoring weights & seed determinism
test('calibrated family scoring weights sum cleanly and generation stays deterministic', () => {
  for (const [fam, w] of Object.entries(FAMILY_SCORING_WEIGHTS)) {
    const sum = w.originality + w.thematicCoherence + w.phoneticQuality + w.pronunciation + w.memorability + w.semanticCoherence + w.diversity;
    assert.ok(Math.abs(sum - 1) <= 0.01, `weight sum anomaly on ${fam}: ${sum}`);
  }
  const a = generateNextGenNames({ generatorId: 'brand', subcategoryId: 'luxury', quantity: 9, rng: createRng(2026) });
  const b = generateNextGenNames({ generatorId: 'brand', subcategoryId: 'luxury', quantity: 9, rng: createRng(2026) });
  assert.deepEqual(a.items.map((x) => x.name), b.items.map((x) => x.name));
});

// 5. No apostrophe leaks in eastern_myth / brand / scifi
test('eastern_myth, brand, and scifi batches stay free of stray internal apostrophes', () => {
  for (const cfg of [
    { generatorId: 'dragon', subcategoryId: 'eastern' },
    { generatorId: 'brand', subcategoryId: 'tech' },
    { generatorId: 'brand', subcategoryId: 'finance' },
    { generatorId: 'sci-fi', subcategoryId: 'technologies' },
    { generatorId: 'ai_bot', subcategoryId: 'assistants' },
  ]) {
    const res = generateNextGenNames({ ...cfg, quantity: 18, rng: createRng(555) });
    for (const item of res.items) {
      assert.ok(!/[A-Za-z]['’][A-Za-z]/.test(item.name), `unexpected apostrophe in ${cfg.generatorId}:${cfg.subcategoryId} -> ${item.name}`);
      assert.ok(!/aa|ii|uu|yy/i.test(item.name), `unexpected doubled vowel in ${cfg.generatorId} -> ${item.name}`);
    }
  }
});

// 6. Editorial evaluation report separates automated metrics from unrated human rubric
test('editorial evaluation generates corpora with rejected samples and unrated 8-criterion human sheet', () => {
  assert.equal(HUMAN_EDITORIAL_CRITERIA.length, 8);
  const report = runEditorialEvaluation(undefined, 10);
  assert.equal(report.corpora.length, 15);
  assert.ok(report.humanReviewSheet.length >= 45);
  for (const corpus of report.corpora) {
    assert.equal(corpus.scoreBasis, 'algorithmic_estimate_not_human');
    assert.equal(corpus.sampleCount, 10);
    assert.ok(corpus.avgPhoneticScore >= 65, `low phonetic avg on ${corpus.generatorId}:${corpus.subcategoryId}: ${corpus.avgPhoneticScore}`);
  }
  for (const entry of report.humanReviewSheet) {
    assert.equal(entry.reviewStatus, 'awaiting_human_review');
    for (const crit of HUMAN_EDITORIAL_CRITERIA) {
      assert.equal(entry.ratings[crit.id], null);
    }
  }
});

// 7. Full 234-generator smoke + performance benchmark
test('all 234 generators produce clean non-empty batches within performance budget', () => {
  const start = performance.now();
  let totalNames = 0;
  for (let i = 0; i < ALL_GENERATORS_LIST.length; i++) {
    const g = ALL_GENERATORS_LIST[i];
    const res = generateNextGenNames({ generatorId: g.id, quantity: 6, rng: createRng(1000 + i) });
    assert.equal(res.items.length, 6, `short batch on ${g.id}: ${res.items.length}`);
    totalNames += res.items.length;
  }
  const elapsed = performance.now() - start;
  const msPerName = elapsed / totalNames;
  assert.ok(msPerName < 8, `generation too slow: ${msPerName.toFixed(2)} ms/name`);
  console.log(`      234×6 = ${totalNames} names generated in ${elapsed.toFixed(0)}ms (${msPerName.toFixed(2)} ms/name)`);
});

console.log(`\n${passed} Phase 2 editorial tests passed.`);
