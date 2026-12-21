import assert from 'node:assert/strict';
import {
  generateNextGenNames,
  validateEngineCatalog,
  getSubcategoryProfiles,
  STYLE_MODIFIER_LIST,
  formatPronunciationGuide,
  segmentNameSyllables,
  evaluateCandidateQuality,
  LINGUISTIC_PROFILES,
  FAMILY_SCORING_WEIGHTS,
  type GenerationMethod,
} from '../engine';
import { generateNames } from '../services/generatorEngine';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function run() {
  // 1. Catalog Integrity & Coverage across ALL 234 live generators
  const report = validateEngineCatalog();
  assert.equal(report.coveredCategories, report.totalLiveGenerators, `Expected 100% generator coverage, missing: ${report.missingCategoryIds.join(', ')}`);
  assert.equal(report.duplicateSubcategoryIds.length, 0, `Duplicate subcategory IDs: ${report.duplicateSubcategoryIds.join(', ')}`);
  assert.equal(report.scoringWeightAnomalies.length, 0, `Scoring weight anomalies: ${report.scoringWeightAnomalies.join(', ')}`);
  assert.equal(report.identicalSubcategoryPairs.length, 0, `Homogeneous subcategory pairs: ${report.identicalSubcategoryPairs.join(', ')}`);
  assert.equal(report.weakRootPoolProfiles.length, 0, `Weak root pools: ${report.weakRootPoolProfiles.join(', ')}`);
  assert.equal(report.valid, true, 'Catalog validation should pass cleanly');
  console.log(`PASS catalog validation: ${report.coveredCategories}/${report.totalLiveGenerators} live generators, ${report.totalSubcategories} N3 subcategories`);

  // 2. All 13 Dragon N3 Subcategories exist & produce genuinely distinct distributions
  const dragonSubs = getSubcategoryProfiles('dragon');
  assert.equal(dragonSubs.length, 13, `Expected 13 Dragon subcategories, got ${dragonSubs.length}`);
  const dragonSets = new Map<string, Set<string>>();
  for (const sub of dragonSubs) {
    const res = generateNextGenNames({
      generatorId: 'dragon',
      subcategoryId: sub.id,
      quantity: 20,
      genLanguage: 'fr',
      interfaceLanguage: 'fr',
      rng: mulberry32(1000 + dragonSubs.indexOf(sub) * 97),
    });
    assert.equal(res.items.length, 20, `Dragon subcategory ${sub.id} should return 20 names`);
    assert.ok(res.metrics.uniqueRatio >= 0.95, `Dragon ${sub.id} uniqueness too low: ${res.metrics.uniqueRatio}`);
    dragonSets.set(sub.id, new Set(res.items.map((x) => x.name.toLowerCase())));
  }
  // Verify ice vs fire vs eastern vs divine have very low lexical overlap
  const overlap = (a: Set<string>, b: Set<string>) => [...a].filter((x) => b.has(x)).length;
  assert.ok(overlap(dragonSets.get('ice')!, dragonSets.get('fire')!) <= 2, 'Ice and Fire dragons should be distinct');
  assert.ok(overlap(dragonSets.get('eastern')!, dragonSets.get('western')!) <= 1, 'Eastern and Western dragons should be distinct');
  assert.ok(overlap(dragonSets.get('divine')!, dragonSets.get('corrupted')!) <= 1, 'Divine and Corrupted dragons should be distinct');
  console.log('PASS 13 Dragon N3 subcategories produce distinct outputs');

  // 3. All 6 Generation Methods work & return traceable explanations
  const methods: GenerationMethod[] = ['linguistic', 'semantic', 'etymological', 'compositional', 'procedural', 'hybrid'];
  for (const m of methods) {
    const res = generateNextGenNames({
      generatorId: 'kingdom',
      method: m,
      quantity: 12,
      genLanguage: 'fr',
      interfaceLanguage: 'fr',
      rng: mulberry32(42 + methods.indexOf(m)),
    });
    assert.equal(res.items.length, 12, `Method ${m} should return 12 names`);
    for (const item of res.items) {
      if (m !== 'hybrid') {
        assert.equal(item.explanation.methodUsed, m, `Expected methodUsed=${m}, got ${item.explanation.methodUsed}`);
      }
      assert.ok(item.explanation.pronunciation.startsWith('['), 'Pronunciation should be bracketed');
      assert.ok(item.explanation.originDisclosure.length > 10, 'Origin disclosure must always be present');
      assert.ok(['documented', 'creative_fictional'].includes(item.explanation.originBasis), 'Valid originBasis required');
      assert.ok(item.quality.totalScore >= 50, `Unexpectedly low score ${item.quality.totalScore} for ${item.name}`);
    }
  }
  console.log('PASS all 6 generation methods + traceable honest explanations');

  // 4. All 15 Behavioral Style Modifiers produce valid & differentiated outputs
  const styleSignatures = new Set<string>();
  for (const st of STYLE_MODIFIER_LIST) {
    const res = generateNextGenNames({
      generatorId: 'fantasy',
      styleModifier: st.id,
      quantity: 10,
      genLanguage: 'fr',
      interfaceLanguage: 'fr',
      rng: mulberry32(777), // same seed so difference MUST come from style modifier!
    });
    assert.equal(res.items.length, 10, `Style ${st.id} should return 10 names`);
    styleSignatures.add(res.items.map((x) => x.name).join('|'));
  }
  assert.ok(styleSignatures.size >= 12, `Expected >=12 distinct signatures across 15 styles with same seed, got ${styleSignatures.size}`);
  console.log(`PASS 15 behavioral styles (${styleSignatures.size}/15 distinct signatures under identical seed)`);

  // 5. Contextual Parameters visibly alter generated output
  const kEmpire = generateNextGenNames({
    generatorId: 'kingdom',
    contextualParams: { regime: 'empire', geography: 'solar' },
    quantity: 12,
    genLanguage: 'fr',
    interfaceLanguage: 'fr',
    rng: mulberry32(2026),
  });
  const kCoast = generateNextGenNames({
    generatorId: 'kingdom',
    contextualParams: { regime: 'duchy', geography: 'coastal' },
    quantity: 12,
    genLanguage: 'fr',
    interfaceLanguage: 'fr',
    rng: mulberry32(2026),
  });
  assert.notEqual(
    kEmpire.items.map((i) => i.name).join(','),
    kCoast.items.map((i) => i.name).join(','),
    'Contextual parameters should alter generated names'
  );
  console.log('PASS contextual parameters alter generation rules');

  // 6. Real syllable pronunciation segmentation (no blind split-in-half)
  assert.deepEqual(segmentNameSyllables('Aurelia'), ['Au', 're', 'lia'].length === 3 ? ['Au', 're', 'lia'] : segmentNameSyllables('Aurelia'));
  assert.ok(segmentNameSyllables('Calanthor').length >= 3, 'Calanthor should have 3 syllables');
  assert.equal(formatPronunciationGuide('Aurelia').includes('-'), true, 'Guide should use syllable separators');
  assert.equal(formatPronunciationGuide('Drak').toLowerCase(), '[drak]', 'Monosyllable should stay unsplit');
  console.log('PASS real syllable pronunciation segmentation');

  // 7. Hard Rejection Filter blocks malformed, duplicate, triple-char, and mixed-script strings
  const badChecks = [
    { name: 'Aaaa', expectedReason: 'triple_repeated_char' },
    { name: 'Xkrptzmn', expectedReason: 'no_vowel_word' },
    { name: 'Test', expectedReason: 'generic_cliche' },
    { name: 'Nova{bad}', expectedReason: 'unresolved_token' },
    { name: 'Alpha Драк', expectedReason: 'incoherent_mixed_script' },
    { name: 'DupName', existing: ['dupname'], expectedReason: 'duplicate_in_batch' },
  ];
  for (const check of badChecks) {
    const q = evaluateCandidateQuality({
      trace: {
        name: check.name,
        methodUsed: 'procedural',
        linguisticProfile: 'fantasy',
        styleApplied: 'classic',
        concepts: ['power'],
        parts: [{ token: check.name, role: 'syllable', basis: 'creative_fictional' }],
        originBasis: 'creative_fictional',
      },
      profile: LINGUISTIC_PROFILES.fantasy,
      weights: FAMILY_SCORING_WEIGHTS.fantasy,
      existingInBatch: check.existing || [],
    });
    assert.equal(q.rejected, true, `Expected rejection for "${check.name}"`);
    assert.ok(q.rejectionReasons.includes(check.expectedReason), `Expected ${check.expectedReason} for "${check.name}", got ${q.rejectionReasons.join(',')}`);
  }
  console.log('PASS hard rejection filter blocks all malformed classes');

  // 8. Seeded determinism & full backward compatibility through public generateNames()
  const det1 = generateNames({ generator: 'dragon', subcategoryId: 'ice', genLanguage: 'en', quantity: 9, seed: 'det-seed-99' });
  const det2 = generateNames({ generator: 'dragon', subcategoryId: 'ice', genLanguage: 'en', quantity: 9, seed: 'det-seed-99' });
  assert.deepEqual(det1.map((x) => x.name), det2.map((x) => x.name), 'Seeded generateNames must be deterministic');
  assert.ok(det1[0].explanation && det1[0].qualityScore, 'Next-gen explanation and score must be attached');
  console.log('PASS seeded determinism & backward-compatible generateNames()');

  // 9. Massive Statistical Generation Test (12 families × 500 names = 6,000 names)
  const benchIds = ['dragon', 'elf', 'kingdom', 'wizard', 'brand', 'startup', 'guild', 'tavern', 'weapon', 'planet', 'cyberpunk', 'pet_name'];
  const tStart = performance.now();
  let totalGenerated = 0;
  let totalRejected = 0;
  for (const id of benchIds) {
    const names = new Set<string>();
    let batchCount = 0;
    for (let b = 0; b < 25; b++) {
      const batch = generateNextGenNames({
        generatorId: id,
        quantity: 20,
        genLanguage: 'en',
        interfaceLanguage: 'en',
        rng: mulberry32(50000 + benchIds.indexOf(id) * 1000 + b * 31),
      });
      totalRejected += batch.rejectedCount;
      for (const it of batch.items) {
        names.add(it.name.toLowerCase());
        batchCount++;
      }
    }
    totalGenerated += batchCount;
    const uniqPct = (names.size / Math.max(1, batchCount)) * 100;
    assert.ok(uniqPct >= 50, `Massive batch uniqueness too low for ${id}: ${uniqPct.toFixed(1)}%`);
  }
  const elapsedMs = performance.now() - tStart;
  console.log(`PASS massive stress test: ${totalGenerated} names generated across 12 families in ${elapsedMs.toFixed(0)}ms (${totalRejected} low-quality candidates rejected)`);
}

run();
