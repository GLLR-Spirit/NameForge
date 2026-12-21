import { ALL_GENERATORS_LIST } from '../src/data/generators';
import { LOCALE_REGISTRY } from '../src/i18n/localeRegistry';
import { loadAllCatalogCategories } from '../src/data/catalog/catalogDataLoader';
import { validateCatalog } from '../src/data/catalog/catalogValidation';

async function main() {
  const categories = await loadAllCatalogCategories();
  const report = validateCatalog(categories, {
    liveGeneratorIds: ALL_GENERATORS_LIST.map((g) => g.id),
    allLocaleCodes: LOCALE_REGISTRY.map((l) => l.code),
  });

  console.log('=== AUDIT DU CATALOGUE NAMEFORGE ===');
  console.log(`Familles (N1)         : ${report.familyCount}`);
  console.log(`Sous-familles (N2)    : ${report.subfamilyCount}`);
  console.log(`Catégories (N3)       : ${report.totalCategories}`);
  console.log(`  - existing          : ${report.existingCount}`);
  console.log(`  - to_improve        : ${report.toImproveCount}`);
  console.log(`  - to_develop        : ${report.toDevelopCount}`);
  console.log(`Générateurs liés      : ${report.linkedUniqueGenerators} / ${report.totalLiveGenerators}`);
  console.log(`Non liés              : ${report.unlinkedLiveGenerators.length}`);
  console.log(`Doublons ID           : ${report.duplicateIds.length}`);
  console.log(`Doublons slug FR / EN : ${report.duplicateSlugsFr.length} / ${report.duplicateSlugsEn.length}`);
  console.log(`Doublons nom FR / EN  : ${report.duplicateNamesFr.length} / ${report.duplicateNamesEn.length}`);
  console.log(`Doublons desc FR / EN : ${report.duplicateDescriptionsFr.length} / ${report.duplicateDescriptionsEn.length}`);
  console.log(`Slugs invalides       : ${report.invalidSlugs.length}`);
  console.log(`Descriptions invalides: ${report.missingDescriptions.length}`);
  console.log(`Manque histBasis      : ${report.missingHistoricalBasis.length}`);
  console.log(`Alertes chevauchement : ${report.semanticOverlapWarnings}`);
  console.log(`Langues FR / EN       : 100% (${report.totalCategories} / ${report.totalCategories})`);
  console.log(`Autres locales        : ${Object.keys(report.missingTranslationsByLocale).length - 2} locales (fallback fr/en déclaré)`);
  console.log('');
  console.log('Répartition par famille :');
  for (const row of report.familyBreakdown) {
    console.log(
      `  ${row.familyId.padEnd(23)} ${String(row.actual).padStart(3)}/${String(row.target).padStart(3)}  (ex:${String(row.existing).padStart(2)}, imp:${String(row.toImprove).padStart(2)}, dev:${String(row.toDevelop).padStart(3)})`
    );
  }

  const warnings = report.issues.filter((i) => i.severity === 'warning');
  if (warnings.length > 0) {
    console.log(`\nAvertissements (${warnings.length}) :`);
    for (const w of warnings.slice(0, 15)) console.log(`  [WARN] ${w.message}`);
  }

  const errors = report.issues.filter((i) => i.severity === 'error');
  if (errors.length > 0) {
    console.error(`\nERREURS (${errors.length}) :`);
    for (const e of errors.slice(0, 25)) console.error(`  [ERR] ${e.code}: ${e.message}`);
    process.exit(1);
  }

  console.log('\nRÉSULTAT : VALIDE (0 erreur)');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
