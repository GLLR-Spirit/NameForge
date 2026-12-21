import assert from 'node:assert/strict';
import {
  generateNextGenNames,
  validateEngineCatalog,
  validatePhoneticNaturalness,
  evaluateCandidateQuality,
  DEFAULT_SCORING_WEIGHTS,
  getN4ArchetypesForSubcategory,
} from '../engine';
import { LINGUISTIC_PROFILES } from '../engine/linguisticProfiles';
import { LEXICAL_ROOTS, getRootOriginDetailCounts } from '../engine/lexicalRoots';
import { runEditorialEvaluation, compareEditorialReports } from '../engine/editorialEval';
import { run16LocaleAudit } from '../engine/localeAudit';
import { getEngineUiLabels, getSupportedEngineLabelLocales } from '../i18n/engineLabels';
import { runLinguisticMethod, runProceduralMethod } from '../engine/methods';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let passed = 0;
function test(name: string, fn: () => void) {
  fn();
  passed++;
  console.log(`  PASS: ${name}`);
}

console.log('Running Phase 3 Linguistic Excellence & Validation Suite...');

test('1. Profile-aware phonetics eliminates false positives and keeps flaw rejections', () => {
  // Should PASS (natural historical/mythic/epithet forms)
  assert.equal(validatePhoneticNaturalness('Sigmar', LINGUISTIC_PROFILES.medieval).rejected, false, 'Sigmar should pass');
  assert.equal(validatePhoneticNaturalness('Magnus', LINGUISTIC_PROFILES.historical).rejected, false, 'Magnus should pass');
  assert.equal(validatePhoneticNaturalness('Xue', LINGUISTIC_PROFILES.eastern_myth).rejected, false, 'Xue pinyin initial should pass');
  assert.equal(validatePhoneticNaturalness('Xiao', LINGUISTIC_PROFILES.eastern_myth).rejected, false, 'Xiao pinyin initial should pass');
  assert.equal(
    validatePhoneticNaturalness('Coria Couronne Écarlate', LINGUISTIC_PROFILES.royal).rejected,
    false,
    'Epithet modifier with natural rl/lr should pass'
  );

  // Phonetic rejections (awkward stems, doubled vowels, stray apostrophes)
  const phoneticBad = [
    ['Clarlum', LINGUISTIC_PROFILES.corporate],
    ["Kei'Heul", LINGUISTIC_PROFILES.eastern_myth],
    ['Viadiin', LINGUISTIC_PROFILES.fantasy],
    ['Saard', LINGUISTIC_PROFILES.fantasy],
    ['Brontomont', LINGUISTIC_PROFILES.fantasy],
    ['Kikedru', LINGUISTIC_PROFILES.fantasy],
  ] as const;

  for (const [word, spec] of phoneticBad) {
    const res = validatePhoneticNaturalness(word, spec);
    assert.equal(res.rejected, true, `${word} must be rejected under ${spec.id} (got score=${res.score})`);
  }

  // QualityEngine corporate verb-glue rejections
  for (const corpBad of ['Axinect', 'Novnect', 'Solvonect', 'Cornect']) {
    const q = evaluateCandidateQuality({
      trace: {
        name: corpBad,
        methodUsed: 'semantic',
        linguisticProfile: 'corporate',
        styleApplied: 'minimalist',
        concepts: ['innovation'],
        parts: [{ token: corpBad, role: 'root', basis: 'creative_fictional' }],
        originBasis: 'creative_fictional',
      },
      profile: LINGUISTIC_PROFILES.corporate,
      weights: DEFAULT_SCORING_WEIGHTS,
      length: 'medium',
      existingInBatch: [],
      recentNames: [],
      targetConcepts: ['innovation'],
      allowMultiWord: false,
    });
    assert.equal(q.rejected, true, `${corpBad} must be rejected by qualityEngine`);
  }
});

test('2. No single-character forbiddenClusters silently ignored & linguistic fixes clean', () => {
  for (const spec of Object.values(LINGUISTIC_PROFILES)) {
    for (const c of spec.forbiddenClusters) {
      assert.ok(c.length >= 2, `Profile ${spec.id} has single-char forbiddenCluster "${c}"`);
    }
    for (const e of spec.preferredEndings) {
      assert.equal(e, e.trim(), `Profile ${spec.id} has untrimmed ending "${e}"`);
    }
  }
  assert.equal(LINGUISTIC_PROFILES.demonic.preferredEndings.includes('ael'), false);
  assert.equal(LINGUISTIC_PROFILES.royal.preferredEndings.includes('eaux'), false);
});

test('3. Japanese Hepburn mapping & eastern_myth procedural purity', () => {
  const jaSpec = LINGUISTIC_PROFILES.japanese;
  for (let i = 0; i < 40; i++) {
    const trace = runLinguisticMethod({
      profile: {
        id: 'test-ja',
        linguisticProfile: 'japanese',
        methodWeights: { linguistic: 1, semantic: 0, etymological: 0, compositional: 0, procedural: 0, hybrid: 0 },
        concepts: ['honor', 'blade'],
        minQualityScore: 50,
        allowEpithets: false,
      },
      linguisticProfileId: 'japanese',
      styleId: 'classic',
      concepts: ['honor', 'blade'],
      length: 'medium',
      genLanguage: 'en',
      descriptorsFr: [],
      descriptorsEn: [],
      epithetsFr: [],
      epithetsEn: [],
      contextualLabelsFr: [],
      contextualLabelsEn: [],
      rng: mulberry32(500 + i),
    });
    assert.ok(!/(?:si|ti|tu|hu)/i.test(trace.name), `Japanese name "${trace.name}" violated Hepburn rule`);
  }

  for (let i = 0; i < 30; i++) {
    const trace = runProceduralMethod({
      profile: {
        id: 'test-east',
        linguisticProfile: 'eastern_myth',
        secondaryProfiles: ['fantasy', 'nordic'],
        methodWeights: { linguistic: 0, semantic: 0, etymological: 0, compositional: 0, procedural: 1, hybrid: 0 },
        concepts: ['sky', 'harmony'],
        minQualityScore: 50,
        allowEpithets: false,
      },
      linguisticProfileId: 'eastern_myth',
      styleId: 'exotic',
      concepts: ['sky', 'harmony'],
      length: 'medium',
      genLanguage: 'fr',
      descriptorsFr: [],
      descriptorsEn: [],
      epithetsFr: [],
      epithetsEn: [],
      contextualLabelsFr: [],
      contextualLabelsEn: [],
      rng: mulberry32(900 + i),
    });
    // Ensure every part comes strictly from eastern_myth
    for (const part of trace.parts) {
      assert.equal(part.sourceLabelEn, LINGUISTIC_PROFILES.eastern_myth.labelEn, `Leaked non-Eastern syllable in ${trace.name}`);
    }
  }
  assert.ok(jaSpec.id === 'japanese');
});

test('4. 5-way RootOriginDetail taxonomy stays strictly honest', () => {
  const counts = getRootOriginDetailCounts();
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  assert.equal(total, LEXICAL_ROOTS.length);
  assert.ok(counts.documented_linguistic > 0, 'Must have documented_linguistic roots');
  assert.ok(counts.phonetic_adaptation > 0, 'Must have phonetic_adaptation roots');
  assert.ok(counts.creative_fictional > 0, 'Must have creative_fictional roots');
  assert.ok(counts.symbolic_interpretation > 0, 'Must have symbolic_interpretation roots');

  for (const r of LEXICAL_ROOTS) {
    assert.ok(r.originDetail, `Root ${r.root} missing originDetail`);
    if (r.basis === 'creative_fictional') {
      assert.notEqual(
        r.originDetail,
        'documented_linguistic',
        `Fictional root ${r.root} must NOT be labeled documented_linguistic`
      );
    }
  }
  console.log('    Origin counts:', JSON.stringify(counts));
});

test('5. Expanded N3 catalog (31 specialized categories, 128 N3) & zero identical pairs', () => {
  const report = validateEngineCatalog();
  assert.equal(report.valid, true, `Catalog invalid: ${JSON.stringify({
    missing: report.missingCategoryIds,
    dup: report.duplicateSubcategoryIds,
    weights: report.scoringWeightAnomalies,
    weak: report.weakRootPoolProfiles,
    identical: report.identicalSubcategoryPairs,
  })}`);
  assert.equal(report.totalLiveGenerators, 234);
  assert.equal(report.coveredCategories, 234);
  assert.ok(report.specializedCategories >= 31, `Expected >= 31 specialized categories, got ${report.specializedCategories}`);
  assert.ok(report.totalSubcategories >= 125, `Expected >= 125 N3 subcategories, got ${report.totalSubcategories}`);
  assert.ok(report.totalN4Archetypes >= 30, `Expected >= 30 real N4 archetypes, got ${report.totalN4Archetypes}`);
  assert.equal(report.identicalSubcategoryPairs.length, 0);
  console.log(`    Catalog: ${report.specializedCategories}/${report.coveredCategories} specialized (${report.genericCategories} generic), ${report.totalSubcategories} N3, ${report.totalN4Archetypes} N4`);
});

test('6. Real N4 archetypes genuinely alter output structure & length', () => {
  const fireN4 = getN4ArchetypesForSubcategory('dragon', 'fire');
  assert.ok(fireN4.length >= 3);

  const compact = generateNextGenNames({
    generatorId: 'dragon',
    subcategoryId: 'fire',
    n4ArchetypeId: 'compact_ember',
    quantity: 8,
    rng: mulberry32(42),
  });
  const epithet = generateNextGenNames({
    generatorId: 'dragon',
    subcategoryId: 'fire',
    n4ArchetypeId: 'crowned_wyrm',
    quantity: 8,
    rng: mulberry32(42),
  });

  const avgCompact = compact.items.reduce((s, x) => s + x.name.length, 0) / compact.items.length;
  const avgEpithet = epithet.items.reduce((s, x) => s + x.name.length, 0) / epithet.items.length;

  assert.ok(
    compact.items.every((x) => !x.name.includes(' ')),
    `compact_ember must produce single-word names: ${compact.items.map((x) => x.name).join(', ')}`
  );
  assert.ok(
    epithet.items.filter((x) => x.name.includes(' ')).length >= 6,
    `crowned_wyrm must produce multi-word epithets: ${epithet.items.map((x) => x.name).join(', ')}`
  );
  assert.ok(avgCompact < avgEpithet, `Expected avgCompact (${avgCompact.toFixed(1)}) < avgEpithet (${avgEpithet.toFixed(1)})`);
  assert.equal(compact.items[0].explanation.n4ArchetypeId, 'compact_ember');
  assert.equal(epithet.items[0].explanation.n4ArchetypeId, 'crowned_wyrm');
});

test('7. Individual 16-locale audit preserves scripts, RTL, and honest maturity tiers', () => {
  const audit = run16LocaleAudit();
  assert.equal(audit.totalLocales, 16);
  assert.equal(audit.registeredCount, 16);
  assert.equal(audit.rtlCount, 1);
  assert.equal(audit.latinScriptCount, 10);
  assert.equal(audit.nonLatinScriptCount, 6);
  assert.equal(audit.genLanguageAvailableCount, 16);
  assert.equal(audit.genLanguageTestedCount, 16);
  assert.equal(audit.linguisticallyValidatedCount, 0, 'Must never claim unverified native human validation');
  for (const l of audit.locales) {
    assert.equal(l.tiers.linguisticallyValidated, false);
    if (l.dir === 'rtl') assert.equal(l.rtlReady, true);
  }
});

test('8. engineLabels covers all 16 official priority locales with zero French leakage', () => {
  const supported = getSupportedEngineLabelLocales();
  assert.equal(supported.length, 16, `Expected 16 engine UI locales, got ${supported.length}`);
  const frOnly = ['Sous-catégorie', 'Construction & origine', 'Score algo.', 'Création fictive'];
  for (const code of ['en', 'es', 'de', 'ar', 'ja', 'zh-CN', 'ko', 'ru', 'hi', 'tr', 'pl', 'nl', 'id', 'pt', 'it']) {
    const labels = getEngineUiLabels(code);
    const flat = JSON.stringify(labels);
    for (const token of frOnly) {
      assert.equal(flat.includes(token), false, `French leakage "${token}" found in locale ${code}`);
    }
  }
});

test('9. Comparative editorial evaluation & determinism', () => {
  const a1 = runEditorialEvaluation(undefined, 8);
  const a2 = runEditorialEvaluation(undefined, 8);
  assert.deepEqual(
    a1.corpora.map((c) => c.sampleAccepted),
    a2.corpora.map((c) => c.sampleAccepted),
    'Evaluation must be deterministic'
  );
  const cmp = compareEditorialReports(a1, a2);
  assert.equal(cmp.matchedCorpora, a1.corpora.length);
  assert.equal(cmp.avgScoreDelta, 0);
  assert.equal(cmp.scoreBasis, 'algorithmic_estimate_not_human');
  assert.ok(a1.humanReviewSheet.every((e) => e.reviewStatus === 'awaiting_human_review'));
});

console.log(`\nPhase 3 suite passed: ${passed}/9 tests.`);
