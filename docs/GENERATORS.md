# Generators and the naming engine

234 generators are declared in `src/data/generators.ts`; their vocabularies are in `src/data/subcategories.ts`
(351 styles). `generateNames(options)` in `src/services/generatorEngine.ts` is the single entry point.

## Options

`generator`, `style`, `length`, `format`, `gender`, `genLanguage`, `quantity`, `keyword` and `seed`.

- `genLanguage` is the language of the *names*; it is independent from the interface language. `auto` follows the
  interface language (`resolveGenerationLanguage` in `settings.ts`) and falls back to English for languages without a
  phonetic profile. An explicit choice always wins.
- `seed` (string or number) makes a batch reproducible: the same seed and options always return the same names. While
  seeded, the recent-names history is ignored so output does not depend on previous batches. The UI does not expose a
  seed field yet; the option is available to code and tests.

## Strategies

| Case | Behaviour |
|------|-----------|
| Syllable vocabularies (fantasy, elf, dragon…) | phonetic harmony, neologism, portmanteau, punchy and epic-compound strategies |
| Whole-word vocabularies (surnames, places, weapons, handles, non-Latin scripts) | never cut into syllables: `isWholeWordVocabulary` |
| Sentence-like and venue generators (19 of them) | curated native phrase banks per language (`src/data/phraseBanks.ts`) |
| Other generators with a chosen language | built from that language's roots (`LANGUAGE_PHONETICS`) |
| `baby_name` | attested names; meanings and origins are translated (`attestedNameTranslations.ts`) |

Assembly rules live in `combineParts` (roman numerals, `USS`-style prefixes, hyphenated toponyms, French
article/preposition merging, adjective agreement). Candidates are scored and de-duplicated; recent names are filtered
through a 100-name sliding window stored locally.

## Limits

- Invented names are phonetic creations, not documented etymologies. The details modal says so explicitly; only the
  attested baby names carry an origin and meaning.
- Availability of names, domains or trademarks is never checked by the engine.
- Phrase banks hold 10 phrases per language (20 for restaurants, taverns and video games), so large batches repeat.
- About 130 phrase-style generators still use French source vocabulary when the interface language is French; with any
  other language they are built from that language's roots.

## Generating names from all 3,500 catalog categories\n\n`src/services/catalogNameGenerator.ts` adapts each catalog category to its explicitly linked generator or its declared nearest generator. It then scores the category's own name, tags, name types and keywords against available N3 subcategory profiles and uses the best match when one exists. A stable category/language seed makes batches reproducible. The catalog detail panel exposes this engine for all categories, including entries marked `to_develop`; this does not change their editorial implementation status.\n\nThe adapter accepts all 16 generation language profiles: `en`, `fr`, `es`, `de`, `pt`, `ja`, `zh`, `ko`, `ar`, `ru`, `it`, `hi`, `tr`, `pl`, `nl`, `id`. It does not claim native-speaker validation: generated invented names still require linguistic review, and documented historical names must use evidence-backed datasets rather than synthetic phonetics.\n\n## Adding a generator or phrase bank

1. Add the metadata to `generators.ts` and vocabularies to `subcategories.ts`.
2. Add its subject word per language in `i18n/generatorTitles.ts` (16 official languages; data key `zh` for `zh-CN`).
3. For a sentence-like generator, add a bank to `RAW_BANKS` in `phraseBanks.ts` (16 languages, equal size) and its id to
   `isSentenceLikeGenerator` in the engine.
4. Run `npm test`; the regression suite scans every generator and style for assembly defects.
