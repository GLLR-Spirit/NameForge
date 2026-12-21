import type { LexicalRoot, LinguisticProfileId, RootOriginDetail, SemanticConcept } from './types';

/**
 * Classifies a lexical root into the 5-way honest origin taxonomy so adapted
 * or fictional coinages are never presented as pure attested etymology.
 */
export function classifyRootOriginDetail(root: LexicalRoot): RootOriginDetail {
  if (root.originDetail) return root.originDetail;
  const src = `${root.sourceLabelFr} ${root.sourceLabelEn}`.toLowerCase();

  if (root.basis === 'creative_fictional') {
    if (/(abréviation|short form|graphie stylisée|stylized spelling|néo-latin stylisé|stylized neo-latin|stylized)/.test(src)) {
      return 'phonetic_adaptation';
    }
    if (/(inspirée|inspiré|d’inspiration|echoing|inspired|théophore|theophoric)/.test(src)) {
      return 'symbolic_interpretation';
    }
    return 'creative_fictional';
  }

  // Documented roots: separate phonetic/shortened adaptations from exact etymons
  if (/(stylisé|stylized|adapté|adapted|forme courte|short\)|forme coupée|translittération|motif)/.test(src)) {
    return 'phonetic_adaptation';
  }
  if (/\([^)]+\)/.test(root.sourceLabelFr) || /\([^)]+\)/.test(root.sourceLabelEn)) {
    return 'documented_linguistic';
  }
  return 'attested_meaning';
}

/**
 * Categorized lexical roots tagged with semantic concepts and HONEST 5-way origin attribution:
 * - `documented_linguistic`: attested historical/classical root with exact etymon
 * - `attested_meaning`: attested lexical meaning without narrow etymon form
 * - `phonetic_adaptation`: shortened, romanized, or stylized adaptation of a real form
 * - `symbolic_interpretation`: fictional root intentionally echoing a documented motif
 * - `creative_fictional`: artistic root invented for speculative worlds or branding
 */
const RAW_LEXICAL_ROOTS: LexicalRoot[] = [
  // ── FIRE / EMBER / VOLCANIC ───────────────────────────────────────────
  { root: 'Ign', meaningFr: 'feu', meaningEn: 'fire', concepts: ['fire', 'power'], basis: 'documented', sourceLabelFr: 'Latin (ignis)', sourceLabelEn: 'Latin (ignis)', position: 'prefix', hardness: 0, profiles: ['fantasy', 'historical', 'royal', 'arcane_mystic'] },
  { root: 'Pyr', meaningFr: 'flamme ardente', meaningEn: 'blazing flame', concepts: ['fire', 'power', 'chaos'], basis: 'documented', sourceLabelFr: 'Grec ancien (pŷr)', sourceLabelEn: 'Ancient Greek (pŷr)', position: 'prefix', hardness: 1, profiles: ['fantasy', 'dark_fantasy', 'scifi', 'arcane_mystic'] },
  { root: 'Sol', meaningFr: 'soleil', meaningEn: 'sun', concepts: ['fire', 'light', 'divine', 'royalty'], basis: 'documented', sourceLabelFr: 'Latin (sol)', sourceLabelEn: 'Latin (sol)', position: 'either', hardness: -1, profiles: ['fantasy', 'high_fantasy', 'celestial', 'royal', 'corporate', 'historical'] },
  { root: 'Heli', meaningFr: 'astre solaire', meaningEn: 'solar orb', concepts: ['fire', 'light', 'star'], basis: 'documented', sourceLabelFr: 'Grec ancien (hḗlios)', sourceLabelEn: 'Ancient Greek (hḗlios)', position: 'prefix', hardness: -1, profiles: ['high_fantasy', 'celestial', 'scifi', 'historical'] },
  { root: 'Eld', meaningFr: 'braise ancienne', meaningEn: 'old ember', concepts: ['fire', 'eternity'], basis: 'documented', sourceLabelFr: 'Vieux norrois (eldr)', sourceLabelEn: 'Old Norse (eldr)', position: 'prefix', hardness: 0, profiles: ['nordic', 'fantasy', 'medieval'] },
  { root: 'Cinder', meaningFr: 'cendre incandescente', meaningEn: 'glowing cinder', concepts: ['fire', 'darkness', 'death'], basis: 'documented', sourceLabelFr: 'Anglais ancien (sinder)', sourceLabelEn: 'Old English (sinder)', position: 'prefix', hardness: 0, profiles: ['dark_fantasy', 'fantasy', 'medieval'] },
  { root: 'Ash', meaningFr: 'cendre', meaningEn: 'ash', concepts: ['fire', 'death', 'shadow'], basis: 'documented', sourceLabelFr: 'Anglais ancien (æsce)', sourceLabelEn: 'Old English (æsce)', position: 'either', hardness: 0, profiles: ['dark_fantasy', 'nordic', 'gaming'] },
  { root: 'Huo', meaningFr: 'feu céleste', meaningEn: 'celestial fire', concepts: ['fire', 'power'], basis: 'documented', sourceLabelFr: 'Romanisation chinoise (huǒ)', sourceLabelEn: 'Chinese romanization (huǒ)', position: 'either', hardness: -1, profiles: ['eastern_myth'] },
  { root: 'Yan', meaningFr: 'flamme vive', meaningEn: 'bright flame', concepts: ['fire', 'light'], basis: 'documented', sourceLabelFr: 'Romanisation chinoise (yán)', sourceLabelEn: 'Chinese romanization (yán)', position: 'either', hardness: -1, profiles: ['eastern_myth'] },
  { root: 'Valk', meaningFr: 'brasier draconique', meaningEn: 'draconic blaze', concepts: ['fire', 'power', 'blade'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive draconique', sourceLabelEn: 'Fictional draconic root', position: 'prefix', hardness: 1, profiles: ['dark_fantasy', 'fantasy', 'gaming'] },
  { root: 'Krag', meaningFr: 'roche en fusion', meaningEn: 'molten crag', concepts: ['fire', 'earth', 'power'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive volcanique', sourceLabelEn: 'Fictional volcanic root', position: 'prefix', hardness: 1, profiles: ['dark_fantasy', 'nordic', 'demonic'] },
  { root: 'Aethr', meaningFr: 'souffle ardent', meaningEn: 'burning breath', concepts: ['fire', 'sky', 'arcane'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive inspirée du grec aithḗr', sourceLabelEn: 'Fictional root echoing Greek aithḗr', position: 'prefix', hardness: 0, profiles: ['fantasy', 'high_fantasy', 'arcane_mystic'] },
  { root: 'rax', meaningFr: 'flamme souveraine', meaningEn: 'sovereign flame', concepts: ['fire', 'power', 'royalty'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif draconique', sourceLabelEn: 'Fictional draconic suffix', position: 'suffix', hardness: 1, profiles: ['dark_fantasy', 'fantasy', 'demonic'] },

  // ── ICE / FROST / WINTER ──────────────────────────────────────────────
  { root: 'Gel', meaningFr: 'gel', meaningEn: 'frost', concepts: ['ice', 'clarity'], basis: 'documented', sourceLabelFr: 'Latin (gelu)', sourceLabelEn: 'Latin (gelu)', position: 'prefix', hardness: -1, profiles: ['fantasy', 'historical', 'arcane_mystic'] },
  { root: 'Cry', meaningFr: 'glace cristalline', meaningEn: 'crystalline ice', concepts: ['ice', 'clarity', 'mystery'], basis: 'documented', sourceLabelFr: 'Grec ancien (krýos)', sourceLabelEn: 'Ancient Greek (krýos)', position: 'prefix', hardness: 0, profiles: ['scifi', 'arcane_mystic', 'fantasy', 'gaming'] },
  { root: 'Glaci', meaningFr: 'banquise', meaningEn: 'glacier', concepts: ['ice', 'eternity', 'earth'], basis: 'documented', sourceLabelFr: 'Latin (glacies)', sourceLabelEn: 'Latin (glacies)', position: 'prefix', hardness: -1, profiles: ['fantasy', 'high_fantasy', 'scifi'] },
  { root: 'Frost', meaningFr: 'givre', meaningEn: 'frost', concepts: ['ice', 'wild', 'storm'], basis: 'documented', sourceLabelFr: 'Germanique commun (*frustaz)', sourceLabelEn: 'Proto-Germanic (*frustaz)', position: 'prefix', hardness: 1, profiles: ['nordic', 'fantasy', 'gaming', 'medieval'] },
  { root: 'Hrim', meaningFr: 'givre ancien', meaningEn: 'rime frost', concepts: ['ice', 'eternity', 'darkness'], basis: 'documented', sourceLabelFr: 'Vieux norrois (hrím)', sourceLabelEn: 'Old Norse (hrím)', position: 'prefix', hardness: 0, profiles: ['nordic', 'dark_fantasy'] },
  { root: 'Snaer', meaningFr: 'neige éternelle', meaningEn: 'eternal snow', concepts: ['ice', 'sky', 'nature'], basis: 'documented', sourceLabelFr: 'Vieux norrois (snær)', sourceLabelEn: 'Old Norse (snær)', position: 'prefix', hardness: -1, profiles: ['nordic', 'high_fantasy'] },
  { root: 'Bore', meaningFr: 'vent du nord', meaningEn: 'north wind', concepts: ['ice', 'storm', 'sky'], basis: 'documented', sourceLabelFr: 'Grec ancien (boréas)', sourceLabelEn: 'Ancient Greek (boréas)', position: 'prefix', hardness: 0, profiles: ['historical', 'celestial', 'fantasy', 'scifi'] },
  { root: 'Rime', meaningFr: 'frimas', meaningEn: 'hoarfrost', concepts: ['ice', 'mystery', 'clarity'], basis: 'documented', sourceLabelFr: 'Anglais ancien (hrīm)', sourceLabelEn: 'Old English (hrīm)', position: 'either', hardness: -1, profiles: ['nordic', 'celtic', 'fantasy'] },
  { root: 'Shuang', meaningFr: 'givre argenté', meaningEn: 'silver frost', concepts: ['ice', 'harmony', 'clarity'], basis: 'documented', sourceLabelFr: 'Romanisation chinoise (shuāng)', sourceLabelEn: 'Chinese romanization (shuāng)', position: 'either', hardness: -1, profiles: ['eastern_myth'] },
  { root: 'Xue', meaningFr: 'neige pure', meaningEn: 'pure snow', concepts: ['ice', 'light', 'clarity'], basis: 'documented', sourceLabelFr: 'Romanisation chinoise (xuě)', sourceLabelEn: 'Chinese romanization (xuě)', position: 'either', hardness: -1, profiles: ['eastern_myth'] },
  { root: 'nir', meaningFr: 'pic glacé', meaningEn: 'frozen peak', concepts: ['ice', 'eternity'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif boréal', sourceLabelEn: 'Fictional boreal suffix', position: 'suffix', hardness: -1, profiles: ['nordic', 'high_fantasy', 'fantasy'] },
  { root: 'thyr', meaningFr: 'aiguille de givre', meaningEn: 'frost spire', concepts: ['ice', 'blade', 'mystery'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive nordique', sourceLabelEn: 'Fictional Nordic root', position: 'either', hardness: 0, profiles: ['nordic', 'dark_fantasy', 'fantasy'] },

  // ── SHADOW / DARKNESS / CORRUPTION / BLOOD ────────────────────────────
  { root: 'Noct', meaningFr: 'nuit', meaningEn: 'night', concepts: ['darkness', 'shadow', 'mystery'], basis: 'documented', sourceLabelFr: 'Latin (nox, noctis)', sourceLabelEn: 'Latin (nox, noctis)', position: 'prefix', hardness: 0, profiles: ['dark_fantasy', 'arcane_mystic', 'royal', 'gaming'] },
  { root: 'Umbr', meaningFr: 'ombre portée', meaningEn: 'deep shadow', concepts: ['shadow', 'darkness', 'mystery'], basis: 'documented', sourceLabelFr: 'Latin (umbra)', sourceLabelEn: 'Latin (umbra)', position: 'prefix', hardness: -1, profiles: ['dark_fantasy', 'arcane_mystic', 'high_fantasy', 'fantasy'] },
  { root: 'Tenebr', meaningFr: 'ténèbres', meaningEn: 'gloom', concepts: ['darkness', 'shadow', 'death'], basis: 'documented', sourceLabelFr: 'Latin (tenebrae)', sourceLabelEn: 'Latin (tenebrae)', position: 'prefix', hardness: 0, profiles: ['dark_fantasy', 'demonic', 'arcane_mystic'] },
  { root: 'Nyx', meaningFr: 'nuit primordiale', meaningEn: 'primordial night', concepts: ['shadow', 'darkness', 'star', 'mystery'], basis: 'documented', sourceLabelFr: 'Grec ancien (nýx)', sourceLabelEn: 'Ancient Greek (nýx)', position: 'either', hardness: 1, profiles: ['dark_fantasy', 'gaming', 'scifi', 'arcane_mystic'] },
  { root: 'Mor', meaningFr: 'mort / destin sombre', meaningEn: 'death / dark fate', concepts: ['death', 'darkness', 'corruption'], basis: 'documented', sourceLabelFr: 'Latin (mors)', sourceLabelEn: 'Latin (mors)', position: 'prefix', hardness: 0, profiles: ['dark_fantasy', 'demonic', 'medieval'] },
  { root: 'Sangu', meaningFr: 'sang', meaningEn: 'blood', concepts: ['blood', 'royalty', 'power'], basis: 'documented', sourceLabelFr: 'Latin (sanguis)', sourceLabelEn: 'Latin (sanguis)', position: 'prefix', hardness: 0, profiles: ['dark_fantasy', 'royal', 'demonic'] },
  { root: 'Cruor', meaningFr: 'sang versé', meaningEn: 'shed blood', concepts: ['blood', 'death', 'chaos'], basis: 'documented', sourceLabelFr: 'Latin (cruor)', sourceLabelEn: 'Latin (cruor)', position: 'prefix', hardness: 1, profiles: ['dark_fantasy', 'demonic'] },
  { root: 'Hem', meaningFr: 'flux vital', meaningEn: 'vital blood', concepts: ['blood', 'life', 'darkness'], basis: 'documented', sourceLabelFr: 'Grec ancien (haîma)', sourceLabelEn: 'Ancient Greek (haîma)', position: 'prefix', hardness: 0, profiles: ['dark_fantasy', 'arcane_mystic', 'scifi'] },
  { root: 'Kage', meaningFr: 'ombre silencieuse', meaningEn: 'silent shadow', concepts: ['shadow', 'mystery', 'blade'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (kage)', sourceLabelEn: 'Japanese romanization (kage)', position: 'either', hardness: -1, profiles: ['japanese', 'eastern_myth', 'gaming'] },
  { root: 'Yami', meaningFr: 'obscurité', meaningEn: 'darkness', concepts: ['darkness', 'shadow', 'chaos'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (yami)', sourceLabelEn: 'Japanese romanization (yami)', position: 'either', hardness: -1, profiles: ['japanese', 'eastern_myth'] },
  { root: 'Mal', meaningFr: 'fléau / mal', meaningEn: 'blight / ill', concepts: ['corruption', 'darkness', 'chaos'], basis: 'documented', sourceLabelFr: 'Latin (malum)', sourceLabelEn: 'Latin (malum)', position: 'prefix', hardness: 0, profiles: ['dark_fantasy', 'demonic'] },
  { root: 'Vex', meaningFr: 'tourment / morsure', meaningEn: 'torment / sting', concepts: ['shadow', 'corruption', 'chaos'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive inspirée du latin vexare', sourceLabelEn: 'Fictional root echoing Latin vexare', position: 'prefix', hardness: 1, profiles: ['dark_fantasy', 'demonic', 'gaming'] },
  { root: 'oth', meaningFr: 'sceau abyssal', meaningEn: 'abyssal seal', concepts: ['darkness', 'eternity', 'corruption'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif occulte', sourceLabelEn: 'Fictional occult suffix', position: 'suffix', hardness: 1, profiles: ['dark_fantasy', 'demonic', 'arcane_mystic'] },
  { root: 'mord', meaningFr: 'morsure d’ombre', meaningEn: 'shadow bite', concepts: ['death', 'corruption', 'darkness'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif sombre', sourceLabelEn: 'Fictional dark suffix', position: 'suffix', hardness: 1, profiles: ['dark_fantasy', 'demonic'] },
  { root: 'veil', meaningFr: 'voile', meaningEn: 'veil', concepts: ['shadow', 'mystery', 'arcane'], basis: 'documented', sourceLabelFr: 'Ancien français (veile)', sourceLabelEn: 'Old French (veile)', position: 'suffix', hardness: -1, profiles: ['dark_fantasy', 'arcane_mystic', 'celtic', 'fantasy'] },
  { root: 'gath', meaningFr: 'brèche obscure', meaningEn: 'dark breach', concepts: ['corruption', 'chaos', 'death'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif infernal', sourceLabelEn: 'Fictional infernal suffix', position: 'suffix', hardness: 1, profiles: ['demonic', 'dark_fantasy'] },

  // ── CELESTIAL / DIVINE / LIGHT / STAR ─────────────────────────────────
  { root: 'Astr', meaningFr: 'étoile', meaningEn: 'star', concepts: ['star', 'celestial' as never, 'sky', 'mystery'].filter((x) => x !== ('celestial' as never)) as SemanticConcept[], basis: 'documented', sourceLabelFr: 'Grec ancien (ástron)', sourceLabelEn: 'Ancient Greek (ástron)', position: 'prefix', hardness: -1, profiles: ['celestial', 'high_fantasy', 'scifi', 'arcane_mystic'] },
  { root: 'Stell', meaningFr: 'constellation', meaningEn: 'starlight', concepts: ['star', 'light', 'sky'], basis: 'documented', sourceLabelFr: 'Latin (stella)', sourceLabelEn: 'Latin (stella)', position: 'prefix', hardness: -1, profiles: ['celestial', 'high_fantasy', 'royal', 'corporate'] },
  { root: 'Lum', meaningFr: 'lumière', meaningEn: 'light', concepts: ['light', 'clarity', 'divine', 'innovation'], basis: 'documented', sourceLabelFr: 'Latin (lumen)', sourceLabelEn: 'Latin (lumen)', position: 'prefix', hardness: -1, profiles: ['celestial', 'high_fantasy', 'corporate', 'scifi', 'royal'] },
  { root: 'Aur', meaningFr: 'aurore / or', meaningEn: 'dawn / gold', concepts: ['light', 'royalty', 'divine', 'trust'], basis: 'documented', sourceLabelFr: 'Latin (aurum / aurora)', sourceLabelEn: 'Latin (aurum / aurora)', position: 'prefix', hardness: -1, profiles: ['royal', 'celestial', 'high_fantasy', 'corporate', 'fantasy'] },
  { root: 'Cael', meaningFr: 'voûte céleste', meaningEn: 'heavenly vault', concepts: ['sky', 'divine', 'star', 'eternity'], basis: 'documented', sourceLabelFr: 'Latin (caelum)', sourceLabelEn: 'Latin (caelum)', position: 'prefix', hardness: -1, profiles: ['celestial', 'high_fantasy', 'royal', 'fantasy'] },
  { root: 'Seraph', meaningFr: 'ardeur céleste', meaningEn: 'celestial radiance', concepts: ['divine', 'light', 'fire'], basis: 'documented', sourceLabelFr: 'Hébreu biblique (seraphim, forme stylisée)', sourceLabelEn: 'Biblical Hebrew (seraphim, stylized)', position: 'prefix', hardness: -1, profiles: ['celestial', 'high_fantasy'] },
  { root: 'Tian', meaningFr: 'ciel souverain', meaningEn: 'sovereign heaven', concepts: ['sky', 'divine', 'royalty'], basis: 'documented', sourceLabelFr: 'Romanisation chinoise (tiān)', sourceLabelEn: 'Chinese romanization (tiān)', position: 'either', hardness: -1, profiles: ['eastern_myth'] },
  { root: 'Hosh', meaningFr: 'astre nocturne', meaningEn: 'night star', concepts: ['star', 'light', 'mystery'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (hoshi)', sourceLabelEn: 'Japanese romanization (hoshi)', position: 'prefix', hardness: -1, profiles: ['japanese', 'eastern_myth'] },
  { root: 'Hikari', meaningFr: 'rayonnement', meaningEn: 'radiance', concepts: ['light', 'clarity', 'harmony'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (hikari)', sourceLabelEn: 'Japanese romanization (hikari)', position: 'either', hardness: -1, profiles: ['japanese'] },
  { root: 'Or', meaningFr: 'lumière dorée', meaningEn: 'golden light', concepts: ['light', 'royalty', 'eternity'], basis: 'documented', sourceLabelFr: 'Français / Latin (aurum)', sourceLabelEn: 'French / Latin (aurum)', position: 'either', hardness: -1, profiles: ['royal', 'fantasy', 'corporate'] },
  { root: 'iel', meaningFr: 'porteur de clarté', meaningEn: 'bearer of clarity', concepts: ['divine', 'light', 'harmony'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif d’inspiration théophore', sourceLabelEn: 'Fictional theophoric-inspired suffix', position: 'suffix', hardness: -1, profiles: ['celestial', 'high_fantasy', 'arcane_mystic'] },
  { root: 'ora', meaningFr: 'souffle / halo', meaningEn: 'breath / halo', concepts: ['light', 'eternity', 'harmony'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif lumineux', sourceLabelEn: 'Fictional luminous suffix', position: 'suffix', hardness: -1, profiles: ['celestial', 'corporate', 'high_fantasy'] },
  { root: 'ion', meaningFr: 'éclat / ère', meaningEn: 'radiance / eon', concepts: ['star', 'eternity', 'innovation'], basis: 'documented', sourceLabelFr: 'Grec ancien (aiṓn)', sourceLabelEn: 'Ancient Greek (aiṓn)', position: 'suffix', hardness: -1, profiles: ['scifi', 'celestial', 'high_fantasy', 'royal', 'corporate'] },

  // ── STORM / SKY / SEA / WIND ──────────────────────────────────────────
  { root: 'Fulg', meaningFr: 'éclair', meaningEn: 'lightning flash', concepts: ['storm', 'speed', 'power'], basis: 'documented', sourceLabelFr: 'Latin (fulgur)', sourceLabelEn: 'Latin (fulgur)', position: 'prefix', hardness: 1, profiles: ['fantasy', 'historical', 'gaming', 'scifi'] },
  { root: 'Tempest', meaningFr: 'tempête', meaningEn: 'tempest', concepts: ['storm', 'sea', 'chaos', 'power'], basis: 'documented', sourceLabelFr: 'Latin (tempestas)', sourceLabelEn: 'Latin (tempestas)', position: 'prefix', hardness: 1, profiles: ['fantasy', 'nordic', 'dark_fantasy'] },
  { root: 'Bront', meaningFr: 'tonnerre', meaningEn: 'thunder', concepts: ['storm', 'power', 'sky'], basis: 'documented', sourceLabelFr: 'Grec ancien (brontḗ)', sourceLabelEn: 'Ancient Greek (brontḗ)', position: 'prefix', hardness: 1, profiles: ['fantasy', 'historical', 'nordic'] },
  { root: 'Thorn', meaningFr: 'ronce / pointe', meaningEn: 'thorn / spike', concepts: ['nature', 'storm', 'wild', 'blade'], basis: 'documented', sourceLabelFr: 'Anglais ancien (þorn)', sourceLabelEn: 'Old English (þorn)', position: 'either', hardness: 1, profiles: ['nature_ancient', 'nordic', 'medieval', 'celtic'] },
  { root: 'Thalass', meaningFr: 'haute mer', meaningEn: 'open sea', concepts: ['sea', 'eternity', 'mystery'], basis: 'documented', sourceLabelFr: 'Grec ancien (thálassa)', sourceLabelEn: 'Ancient Greek (thálassa)', position: 'prefix', hardness: -1, profiles: ['historical', 'high_fantasy', 'fantasy'] },
  { root: 'Mar', meaningFr: 'mer', meaningEn: 'sea', concepts: ['sea', 'freedom', 'eternity'], basis: 'documented', sourceLabelFr: 'Latin (mare)', sourceLabelEn: 'Latin (mare)', position: 'either', hardness: -1, profiles: ['fantasy', 'historical', 'royal', 'celtic'] },
  { root: 'Zephyr', meaningFr: 'vent d’ouest', meaningEn: 'west wind', concepts: ['sky', 'freedom', 'speed', 'harmony'], basis: 'documented', sourceLabelFr: 'Grec ancien (zéphyros)', sourceLabelEn: 'Ancient Greek (zéphyros)', position: 'prefix', hardness: -1, profiles: ['high_fantasy', 'celestial', 'scifi', 'corporate'] },
  { root: 'Feng', meaningFr: 'vent impérial', meaningEn: 'sovereign wind', concepts: ['storm', 'sky', 'speed'], basis: 'documented', sourceLabelFr: 'Romanisation chinoise (fēng)', sourceLabelEn: 'Chinese romanization (fēng)', position: 'either', hardness: -1, profiles: ['eastern_myth'] },
  { root: 'Yun', meaningFr: 'nuage élevé', meaningEn: 'high cloud', concepts: ['sky', 'mystery', 'harmony'], basis: 'documented', sourceLabelFr: 'Romanisation chinoise (yún)', sourceLabelEn: 'Chinese romanization (yún)', position: 'either', hardness: -1, profiles: ['eastern_myth'] },
  { root: 'Rai', meaningFr: 'foudre', meaningEn: 'thunderbolt', concepts: ['storm', 'speed', 'power'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (rai)', sourceLabelEn: 'Japanese romanization (rai)', position: 'prefix', hardness: 0, profiles: ['japanese', 'eastern_myth', 'gaming'] },
  { root: 'Kaze', meaningFr: 'vent vif', meaningEn: 'swift wind', concepts: ['sky', 'speed', 'freedom'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (kaze)', sourceLabelEn: 'Japanese romanization (kaze)', position: 'either', hardness: -1, profiles: ['japanese'] },
  { root: 'Storm', meaningFr: 'orage', meaningEn: 'storm', concepts: ['storm', 'power', 'wild'], basis: 'documented', sourceLabelFr: 'Vieux norrois / Anglais ancien (storm)', sourceLabelEn: 'Old Norse / Old English (storm)', position: 'prefix', hardness: 1, profiles: ['nordic', 'gaming', 'fantasy'] },
  { root: 'Volc', meaningFr: 'souffle tellurique', meaningEn: 'telluric surge', concepts: ['storm', 'fire', 'earth'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive tellurique', sourceLabelEn: 'Fictional telluric root', position: 'prefix', hardness: 1, profiles: ['fantasy', 'scifi', 'gaming'] },
  { root: 'gale', meaningFr: 'rafale', meaningEn: 'gale', concepts: ['storm', 'sky', 'freedom'], basis: 'documented', sourceLabelFr: 'Anglais / Scandinave (gale)', sourceLabelEn: 'English / Scandinavian (gale)', position: 'suffix', hardness: 0, profiles: ['nordic', 'fantasy', 'celtic'] },

  // ── NATURE / EARTH / LIFE / EASTERN DRAGONS ───────────────────────────
  { root: 'Sylv', meaningFr: 'forêt profonde', meaningEn: 'deep forest', concepts: ['nature', 'life', 'mystery'], basis: 'documented', sourceLabelFr: 'Latin (silva)', sourceLabelEn: 'Latin (silva)', position: 'prefix', hardness: -1, profiles: ['nature_ancient', 'high_fantasy', 'celtic', 'fantasy'] },
  { root: 'Terr', meaningFr: 'terre / socle', meaningEn: 'earth / ground', concepts: ['earth', 'nature', 'trust', 'growth'], basis: 'documented', sourceLabelFr: 'Latin (terra)', sourceLabelEn: 'Latin (terra)', position: 'prefix', hardness: 0, profiles: ['nature_ancient', 'corporate', 'scifi', 'medieval'] },
  { root: 'Verd', meaningFr: 'verdure', meaningEn: 'greenery', concepts: ['nature', 'growth', 'life', 'harmony'], basis: 'documented', sourceLabelFr: 'Latin (viridis)', sourceLabelEn: 'Latin (viridis)', position: 'prefix', hardness: -1, profiles: ['nature_ancient', 'corporate', 'high_fantasy', 'celtic'] },
  { root: 'Lith', meaningFr: 'pierre', meaningEn: 'stone', concepts: ['earth', 'eternity', 'shield'], basis: 'documented', sourceLabelFr: 'Grec ancien (líthos)', sourceLabelEn: 'Ancient Greek (líthos)', position: 'either', hardness: 0, profiles: ['fantasy', 'high_fantasy', 'scifi', 'medieval'] },
  { root: 'Bry', meaningFr: 'colline / mousse', meaningEn: 'hill / moss', concepts: ['nature', 'earth', 'wild'], basis: 'documented', sourceLabelFr: 'Celtique / Gallois (bryn)', sourceLabelEn: 'Celtic / Welsh (bryn)', position: 'prefix', hardness: -1, profiles: ['celtic', 'nature_ancient'] },
  { root: 'Mori', meaningFr: 'bois sacré', meaningEn: 'sacred grove', concepts: ['nature', 'harmony', 'mystery'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (mori)', sourceLabelEn: 'Japanese romanization (mori)', position: 'suffix', hardness: -1, profiles: ['japanese', 'nature_ancient'] },
  { root: 'Long', meaningFr: 'dragon oriental', meaningEn: 'eastern dragon', concepts: ['power', 'divine', 'sky', 'wisdom'], basis: 'documented', sourceLabelFr: 'Romanisation chinoise (lóng)', sourceLabelEn: 'Chinese romanization (lóng)', position: 'suffix', hardness: -1, profiles: ['eastern_myth'] },
  { root: 'Shan', meaningFr: 'montagne sacrée', meaningEn: 'sacred mountain', concepts: ['earth', 'eternity', 'harmony'], basis: 'documented', sourceLabelFr: 'Romanisation chinoise (shān)', sourceLabelEn: 'Chinese romanization (shān)', position: 'either', hardness: -1, profiles: ['eastern_myth'] },
  { root: 'Hai', meaningFr: 'océan immense', meaningEn: 'vast ocean', concepts: ['sea', 'freedom', 'wisdom'], basis: 'documented', sourceLabelFr: 'Romanisation chinoise (hǎi)', sourceLabelEn: 'Chinese romanization (hǎi)', position: 'either', hardness: -1, profiles: ['eastern_myth'] },
  { root: 'Ryu', meaningFr: 'dragon impérial', meaningEn: 'imperial dragon', concepts: ['power', 'honor', 'storm', 'sky'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (ryū)', sourceLabelEn: 'Japanese romanization (ryū)', position: 'prefix', hardness: 0, profiles: ['japanese', 'eastern_myth', 'gaming'] },
  { root: 'Jade', meaningFr: 'pierre céleste', meaningEn: 'jade stone', concepts: ['harmony', 'earth', 'royalty'], basis: 'documented', sourceLabelFr: 'Espagnol / Chinois (yù via jade)', sourceLabelEn: 'Traditional jade motif', position: 'prefix', hardness: -1, profiles: ['eastern_myth', 'royal', 'nature_ancient'] },
  { root: 'Ling', meaningFr: 'esprit subtil', meaningEn: 'subtle spirit', concepts: ['arcane', 'wisdom', 'harmony'], basis: 'documented', sourceLabelFr: 'Romanisation chinoise (líng)', sourceLabelEn: 'Chinese romanization (líng)', position: 'suffix', hardness: -1, profiles: ['eastern_myth', 'arcane_mystic'] },
  { root: 'wood', meaningFr: 'bois / forêt', meaningEn: 'wood / forest', concepts: ['nature', 'wild', 'hearth'], basis: 'documented', sourceLabelFr: 'Anglais ancien (wudu)', sourceLabelEn: 'Old English (wudu)', position: 'suffix', hardness: -1, profiles: ['nature_ancient', 'medieval', 'celtic'] },
  { root: 'moss', meaningFr: 'mousse ancienne', meaningEn: 'old moss', concepts: ['nature', 'earth', 'eternity'], basis: 'documented', sourceLabelFr: 'Germanique ancien (*musa)', sourceLabelEn: 'Proto-Germanic (*musa)', position: 'suffix', hardness: -1, profiles: ['nature_ancient', 'celtic'] },

  // ── ROYALTY / HONOR / ANCIENT / MEDIEVAL / WEAPON ─────────────────────
  { root: 'Val', meaningFr: 'vaillance / vallée', meaningEn: 'valor / valley', concepts: ['honor', 'power', 'earth', 'royalty'], basis: 'documented', sourceLabelFr: 'Latin (valere / vallis)', sourceLabelEn: 'Latin (valere / vallis)', position: 'prefix', hardness: 0, profiles: ['fantasy', 'royal', 'medieval', 'corporate'] },
  { root: 'Reg', meaningFr: 'souveraineté', meaningEn: 'sovereignty', concepts: ['royalty', 'power', 'honor'], basis: 'documented', sourceLabelFr: 'Latin (rex, regis)', sourceLabelEn: 'Latin (rex, regis)', position: 'prefix', hardness: 0, profiles: ['royal', 'historical', 'fantasy'] },
  { root: 'Cor', meaningFr: 'cœur / couronne', meaningEn: 'heart / crown', concepts: ['royalty', 'honor', 'trust', 'life'], basis: 'documented', sourceLabelFr: 'Latin (cor / corona)', sourceLabelEn: 'Latin (cor / corona)', position: 'prefix', hardness: 0, profiles: ['royal', 'medieval', 'corporate', 'fantasy'] },
  { root: 'Alder', meaningFr: 'ancien / aulne', meaningEn: 'elder / alder', concepts: ['eternity', 'wisdom', 'nature', 'royalty'], basis: 'documented', sourceLabelFr: 'Anglais ancien (alor / eald)', sourceLabelEn: 'Old English (alor / eald)', position: 'prefix', hardness: -1, profiles: ['medieval', 'royal', 'fantasy', 'nature_ancient'] },
  { root: 'Chron', meaningFr: 'temps long', meaningEn: 'deep time', concepts: ['eternity', 'wisdom', 'arcane'], basis: 'documented', sourceLabelFr: 'Grec ancien (chrónos)', sourceLabelEn: 'Ancient Greek (chrónos)', position: 'prefix', hardness: 0, profiles: ['historical', 'arcane_mystic', 'scifi'] },
  { root: 'Aev', meaningFr: 'âge / ère', meaningEn: 'epoch / age', concepts: ['eternity', 'wisdom', 'royalty'], basis: 'documented', sourceLabelFr: 'Latin (aevum)', sourceLabelEn: 'Latin (aevum)', position: 'prefix', hardness: -1, profiles: ['royal', 'high_fantasy', 'historical', 'corporate'] },
  { root: 'Ferr', meaningFr: 'fer forgé', meaningEn: 'forged iron', concepts: ['metal', 'shield', 'craft', 'power'], basis: 'documented', sourceLabelFr: 'Latin (ferrum)', sourceLabelEn: 'Latin (ferrum)', position: 'prefix', hardness: 1, profiles: ['medieval', 'fantasy', 'nordic', 'gaming'] },
  { root: 'Aeg', meaningFr: 'égide / bouclier', meaningEn: 'aegis / shield', concepts: ['shield', 'honor', 'divine', 'trust'], basis: 'documented', sourceLabelFr: 'Grec ancien (aigís)', sourceLabelEn: 'Ancient Greek (aigís)', position: 'prefix', hardness: 0, profiles: ['historical', 'celestial', 'royal', 'corporate', 'gaming'] },
  { root: 'mont', meaningFr: 'montagne / bastide', meaningEn: 'mount / keep', concepts: ['earth', 'royalty', 'shield'], basis: 'documented', sourceLabelFr: 'Français / Latin (mons)', sourceLabelEn: 'French / Latin (mons)', position: 'suffix', hardness: 0, profiles: ['royal', 'medieval', 'fantasy', 'historical'] },
  { root: 'gard', meaningFr: 'enceinte fortifiée', meaningEn: 'stronghold', concepts: ['shield', 'honor', 'metal'], basis: 'documented', sourceLabelFr: 'Vieux norrois (garðr)', sourceLabelEn: 'Old Norse (garðr)', position: 'suffix', hardness: 1, profiles: ['nordic', 'medieval', 'fantasy'] },
  { root: 'heim', meaningFr: 'domaine / foyer', meaningEn: 'realm / home', concepts: ['hearth', 'earth', 'royalty'], basis: 'documented', sourceLabelFr: 'Vieux norrois (heimr)', sourceLabelEn: 'Old Norse (heimr)', position: 'suffix', hardness: -1, profiles: ['nordic', 'medieval', 'fantasy'] },
  { root: 'mere', meaningFr: 'marche / lac royal', meaningEn: 'march / mere', concepts: ['sea', 'royalty', 'nature'], basis: 'documented', sourceLabelFr: 'Anglais ancien (mere)', sourceLabelEn: 'Old English (mere)', position: 'suffix', hardness: -1, profiles: ['medieval', 'royal', 'celtic', 'fantasy'] },
  { root: 'ford', meaningFr: 'gué / passage', meaningEn: 'crossing / ford', concepts: ['hearth', 'earth', 'freedom'], basis: 'documented', sourceLabelFr: 'Anglais ancien (ford)', sourceLabelEn: 'Old English (ford)', position: 'suffix', hardness: 0, profiles: ['medieval', 'historical'] },
  { root: 'burg', meaningFr: 'bourg fortifié', meaningEn: 'walled town', concepts: ['shield', 'hearth', 'craft'], basis: 'documented', sourceLabelFr: 'Germanique ancien (*burgs)', sourceLabelEn: 'Proto-Germanic (*burgs)', position: 'suffix', hardness: 1, profiles: ['medieval', 'nordic', 'historical'] },
  { root: 'ric', meaningFr: 'souverain / puissant', meaningEn: 'ruler / mighty', concepts: ['royalty', 'power', 'honor'], basis: 'documented', sourceLabelFr: 'Germanique ancien (*rīks)', sourceLabelEn: 'Proto-Germanic (*rīks)', position: 'suffix', hardness: 0, profiles: ['medieval', 'nordic', 'royal', 'fantasy'] },
  { root: 'thorn', meaningFr: 'épine de fer', meaningEn: 'iron thorn', concepts: ['blade', 'nature', 'shield'], basis: 'documented', sourceLabelFr: 'Anglais ancien (þorn)', sourceLabelEn: 'Old English (þorn)', position: 'suffix', hardness: 1, profiles: ['medieval', 'celtic', 'dark_fantasy'] },
  { root: 'vale', meaningFr: 'vallée noble', meaningEn: 'noble vale', concepts: ['nature', 'harmony', 'royalty'], basis: 'documented', sourceLabelFr: 'Ancien français (val)', sourceLabelEn: 'Old French (val)', position: 'suffix', hardness: -1, profiles: ['royal', 'medieval', 'nature_ancient', 'corporate'] },

  // ── CORPORATE / TECH / CLARITY / INNOVATION / CRAFT ───────────────────
  { root: 'Nov', meaningFr: 'nouveau / renouveau', meaningEn: 'new / renewal', concepts: ['innovation', 'light', 'growth'], basis: 'documented', sourceLabelFr: 'Latin (novus)', sourceLabelEn: 'Latin (novus)', position: 'prefix', hardness: -1, profiles: ['corporate', 'scifi', 'gaming'] },
  { root: 'Ver', meaningFr: 'vrai / sincère', meaningEn: 'true / candid', concepts: ['trust', 'clarity', 'honor'], basis: 'documented', sourceLabelFr: 'Latin (verus)', sourceLabelEn: 'Latin (verus)', position: 'prefix', hardness: -1, profiles: ['corporate', 'royal', 'historical'] },
  { root: 'Clar', meaningFr: 'clarté', meaningEn: 'clarity', concepts: ['clarity', 'light', 'trust'], basis: 'documented', sourceLabelFr: 'Latin (clarus)', sourceLabelEn: 'Latin (clarus)', position: 'prefix', hardness: -1, profiles: ['corporate', 'celestial', 'royal'] },
  { root: 'Art', meaningFr: 'savoir-faire', meaningEn: 'craft / skill', concepts: ['craft', 'harmony', 'innovation'], basis: 'documented', sourceLabelFr: 'Latin (ars, artis)', sourceLabelEn: 'Latin (ars, artis)', position: 'prefix', hardness: 0, profiles: ['corporate', 'medieval', 'historical'] },
  { root: 'Syn', meaningFr: 'union / ensemble', meaningEn: 'together / synthesis', concepts: ['innovation', 'harmony', 'clarity'], basis: 'documented', sourceLabelFr: 'Grec ancien (sýn)', sourceLabelEn: 'Ancient Greek (sýn)', position: 'prefix', hardness: 0, profiles: ['scifi', 'corporate', 'gaming'] },
  { root: 'Kine', meaningFr: 'mouvement', meaningEn: 'motion', concepts: ['speed', 'innovation', 'freedom'], basis: 'documented', sourceLabelFr: 'Grec ancien (kínēsis)', sourceLabelEn: 'Ancient Greek (kínēsis)', position: 'prefix', hardness: 0, profiles: ['scifi', 'corporate', 'gaming'] },
  { root: 'Veloc', meaningFr: 'vitesse', meaningEn: 'swiftness', concepts: ['speed', 'innovation', 'power'], basis: 'documented', sourceLabelFr: 'Latin (velox)', sourceLabelEn: 'Latin (velox)', position: 'prefix', hardness: 0, profiles: ['scifi', 'corporate', 'gaming'] },
  { root: 'Axi', meaningFr: 'axe / valeur', meaningEn: 'axis / worth', concepts: ['clarity', 'trust', 'innovation'], basis: 'documented', sourceLabelFr: 'Grec ancien (áxios)', sourceLabelEn: 'Ancient Greek (áxios)', position: 'prefix', hardness: 0, profiles: ['scifi', 'corporate', 'gaming'] },
  { root: 'Orbi', meaningFr: 'orbite / cercle', meaningEn: 'orbit / sphere', concepts: ['star', 'innovation', 'eternity'], basis: 'documented', sourceLabelFr: 'Latin (orbis)', sourceLabelEn: 'Latin (orbis)', position: 'prefix', hardness: -1, profiles: ['scifi', 'corporate'] },
  { root: 'Nect', meaningFr: 'relier', meaningEn: 'connect', concepts: ['trust', 'harmony', 'innovation'], basis: 'documented', sourceLabelFr: 'Latin (nectere)', sourceLabelEn: 'Latin (nectere)', position: 'either', hardness: 0, profiles: ['corporate', 'scifi'] },
  { root: 'Vect', meaningFr: 'vecteur / portée', meaningEn: 'vector / carry', concepts: ['speed', 'innovation', 'clarity'], basis: 'documented', sourceLabelFr: 'Latin (vector)', sourceLabelEn: 'Latin (vector)', position: 'prefix', hardness: 1, profiles: ['scifi', 'corporate', 'gaming'] },
  { root: 'Form', meaningFr: 'structure / forme', meaningEn: 'form / shape', concepts: ['craft', 'clarity', 'innovation'], basis: 'documented', sourceLabelFr: 'Latin (forma)', sourceLabelEn: 'Latin (forma)', position: 'either', hardness: 0, profiles: ['corporate', 'scifi'] },
  { root: 'Bram', meaningFr: 'atelier / terre brune', meaningEn: 'hearth / loam', concepts: ['craft', 'hearth', 'earth', 'trust'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive artisanale', sourceLabelEn: 'Fictional artisanal root', position: 'prefix', hardness: -1, profiles: ['corporate', 'medieval', 'nature_ancient'] },
  { root: 'Ald', meaningFr: 'aîné / fondateur', meaningEn: 'elder / founder', concepts: ['trust', 'eternity', 'craft'], basis: 'documented', sourceLabelFr: 'Germanique ancien (*aldaz)', sourceLabelEn: 'Proto-Germanic (*aldaz)', position: 'prefix', hardness: -1, profiles: ['corporate', 'medieval', 'nordic'] },
  { root: 'Solv', meaningFr: 'résoudre / délier', meaningEn: 'resolve', concepts: ['clarity', 'wisdom', 'innovation'], basis: 'documented', sourceLabelFr: 'Latin (solvere)', sourceLabelEn: 'Latin (solvere)', position: 'prefix', hardness: 0, profiles: ['corporate', 'scifi'] },
  { root: 'is', meaningFr: 'suffixe d’essence', meaningEn: 'essence suffix', concepts: ['clarity', 'harmony', 'eternity'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe néo-latin stylisé', sourceLabelEn: 'Stylized neo-Latin suffix', position: 'suffix', hardness: -1, profiles: ['corporate', 'scifi', 'fantasy', 'arcane_mystic', 'celestial'] },
  { root: 'ix', meaningFr: 'suffixe dynamique', meaningEn: 'dynamic suffix', concepts: ['innovation', 'speed', 'power'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe technique stylisé', sourceLabelEn: 'Stylized tech suffix', position: 'suffix', hardness: 1, profiles: ['corporate', 'scifi', 'gaming'] },
  { root: 'os', meaningFr: 'suffixe de système', meaningEn: 'system suffix', concepts: ['clarity', 'innovation', 'eternity'], basis: 'documented', sourceLabelFr: 'Grec ancien (-os, forme adaptée)', sourceLabelEn: 'Ancient Greek (-os, adapted)', position: 'suffix', hardness: -1, profiles: ['scifi', 'corporate', 'historical', 'arcane_mystic'] },
  { root: 'en', meaningFr: 'suffixe équilibré', meaningEn: 'balanced suffix', concepts: ['trust', 'harmony', 'hearth'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe euphonique moderne', sourceLabelEn: 'Modern euphonic suffix', position: 'suffix', hardness: -1, profiles: ['corporate', 'celtic', 'medieval', 'nature_ancient'] },
  { root: 'um', meaningFr: 'domaine / corpus', meaningEn: 'domain / corpus', concepts: ['trust', 'eternity', 'wisdom'], basis: 'documented', sourceLabelFr: 'Latin (-um)', sourceLabelEn: 'Latin (-um)', position: 'suffix', hardness: -1, profiles: ['historical', 'corporate', 'scifi', 'arcane_mystic'] },
  { root: 'ly', meaningFr: 'élan fluide', meaningEn: 'fluid cadence', concepts: ['speed', 'clarity', 'harmony'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe de marque moderne', sourceLabelEn: 'Modern brand suffix', position: 'suffix', hardness: -1, profiles: ['corporate'] },
  { root: 'ra', meaningFr: 'résonance ouverte', meaningEn: 'open resonance', concepts: ['light', 'clarity', 'growth'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe vocalique créatif', sourceLabelEn: 'Creative vocalic suffix', position: 'suffix', hardness: -1, profiles: ['corporate', 'celestial', 'high_fantasy'] },

  // ── ARCANE / WISDOM / MYSTERY / GAMING ────────────────────────────────
  { root: 'Arc', meaningFr: 'secret / voûte', meaningEn: 'secret / vault', concepts: ['arcane', 'mystery', 'wisdom'], basis: 'documented', sourceLabelFr: 'Latin (arcanus)', sourceLabelEn: 'Latin (arcanus)', position: 'prefix', hardness: 0, profiles: ['arcane_mystic', 'fantasy', 'gaming', 'scifi'] },
  { root: 'Soph', meaningFr: 'sagesse', meaningEn: 'wisdom', concepts: ['wisdom', 'clarity', 'arcane'], basis: 'documented', sourceLabelFr: 'Grec ancien (sophía)', sourceLabelEn: 'Ancient Greek (sophía)', position: 'prefix', hardness: -1, profiles: ['historical', 'arcane_mystic', 'corporate'] },
  { root: 'Run', meaningFr: 'signe gravé', meaningEn: 'carved glyph', concepts: ['arcane', 'wisdom', 'eternity'], basis: 'documented', sourceLabelFr: 'Vieux norrois (rún)', sourceLabelEn: 'Old Norse (rún)', position: 'prefix', hardness: -1, profiles: ['nordic', 'arcane_mystic', 'fantasy', 'gaming'] },
  { root: 'Enig', meaningFr: 'énigme', meaningEn: 'riddle', concepts: ['mystery', 'wisdom', 'arcane'], basis: 'documented', sourceLabelFr: 'Grec ancien (aínigma)', sourceLabelEn: 'Ancient Greek (aínigma)', position: 'prefix', hardness: 0, profiles: ['arcane_mystic', 'scifi', 'gaming'] },
  { root: 'Kuro', meaningFr: 'noir profond', meaningEn: 'deep black', concepts: ['darkness', 'shadow', 'blade'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (kuro)', sourceLabelEn: 'Japanese romanization (kuro)', position: 'prefix', hardness: 0, profiles: ['japanese', 'gaming', 'dark_fantasy'] },
  { root: 'Shiro', meaningFr: 'blanc pur / château', meaningEn: 'pure white / citadel', concepts: ['light', 'honor', 'shield'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (shiro)', sourceLabelEn: 'Japanese romanization (shiro)', position: 'prefix', hardness: -1, profiles: ['japanese', 'eastern_myth'] },
  { root: 'Aka', meaningFr: 'cramoisi', meaningEn: 'crimson', concepts: ['fire', 'blood', 'power'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (aka)', sourceLabelEn: 'Japanese romanization (aka)', position: 'prefix', hardness: 0, profiles: ['japanese', 'gaming'] },
  { root: 'Sora', meaningFr: 'ciel libre', meaningEn: 'open sky', concepts: ['sky', 'freedom', 'harmony'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (sora)', sourceLabelEn: 'Japanese romanization (sora)', position: 'either', hardness: -1, profiles: ['japanese', 'eastern_myth'] },
  { root: 'Akir', meaningFr: 'clarté / éveil', meaningEn: 'bright / dawn', concepts: ['light', 'wisdom', 'honor'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (akira, forme coupée)', sourceLabelEn: 'Japanese romanization (akira)', position: 'prefix', hardness: -1, profiles: ['japanese'] },
  { root: 'Ren', meaningFr: 'lotus / lame pure', meaningEn: 'lotus / forged', concepts: ['harmony', 'blade', 'honor'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (ren)', sourceLabelEn: 'Japanese romanization (ren)', position: 'either', hardness: -1, profiles: ['japanese', 'gaming', 'eastern_myth'] },
  { root: 'Shin', meaningFr: 'vérité / esprit', meaningEn: 'truth / spirit', concepts: ['wisdom', 'honor', 'divine'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (shin)', sourceLabelEn: 'Japanese romanization (shin)', position: 'prefix', hardness: -1, profiles: ['japanese', 'eastern_myth'] },
  { root: 'ken', meaningFr: 'épée / lame', meaningEn: 'sword / blade', concepts: ['blade', 'honor', 'power'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (ken)', sourceLabelEn: 'Japanese romanization (ken)', position: 'suffix', hardness: 0, profiles: ['japanese', 'gaming'] },
  { root: 'to', meaningFr: 'passage / lame', meaningEn: 'path / blade', concepts: ['freedom', 'blade', 'speed'], basis: 'documented', sourceLabelFr: 'Romanisation japonaise (to)', sourceLabelEn: 'Japanese romanization (to)', position: 'suffix', hardness: -1, profiles: ['japanese'] },
  { root: 'Zeph', meaningFr: 'souffle agile', meaningEn: 'nimble breath', concepts: ['speed', 'sky', 'freedom'], basis: 'creative_fictional', sourceLabelFr: 'Abréviation créative de zéphyr', sourceLabelEn: 'Creative short form of zephyr', position: 'prefix', hardness: 0, profiles: ['gaming', 'scifi', 'fantasy'] },
  { root: 'Valkyr', meaningFr: 'élan guerrier', meaningEn: 'warlike surge', concepts: ['honor', 'power', 'sky', 'blade'], basis: 'documented', sourceLabelFr: 'Vieux norrois (valkyrja, stylisé)', sourceLabelEn: 'Old Norse (valkyrja, stylized)', position: 'prefix', hardness: 1, profiles: ['nordic', 'gaming', 'fantasy'] },
  { root: 'Drak', meaningFr: 'dragon / serpent', meaningEn: 'dragon / wyrm', concepts: ['power', 'fire', 'eternity'], basis: 'documented', sourceLabelFr: 'Grec ancien (drákōn)', sourceLabelEn: 'Ancient Greek (drákōn)', position: 'prefix', hardness: 1, profiles: ['fantasy', 'dark_fantasy', 'gaming', 'demonic'] },
  { root: 'Wyrm', meaningFr: 'grand ver ancien', meaningEn: 'ancient wyrm', concepts: ['eternity', 'power', 'earth'], basis: 'documented', sourceLabelFr: 'Anglais ancien (wyrm)', sourceLabelEn: 'Old English (wyrm)', position: 'either', hardness: 1, profiles: ['nordic', 'dark_fantasy', 'fantasy'] },
  { root: 'az', meaningFr: 'scintillement vif', meaningEn: 'sharp glint', concepts: ['power', 'chaos', 'fire'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif percussif', sourceLabelEn: 'Fictional percussive suffix', position: 'suffix', hardness: 1, profiles: ['demonic', 'gaming', 'scifi'] },
  { root: 'yx', meaningFr: 'écho cryptique', meaningEn: 'cryptic echo', concepts: ['mystery', 'arcane', 'shadow'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif arcanique', sourceLabelEn: 'Fictional arcane suffix', position: 'suffix', hardness: 1, profiles: ['arcane_mystic', 'scifi', 'gaming', 'dark_fantasy'] },
  { root: 'ar', meaningFr: 'porteur / sommet', meaningEn: 'bearer / ridge', concepts: ['power', 'honor', 'eternity'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif héroïque', sourceLabelEn: 'Fictional heroic suffix', position: 'suffix', hardness: 0, profiles: ['fantasy', 'royal', 'scifi', 'historical', 'gaming'] },
  { root: 'dor', meaningFr: 'don / terre', meaningEn: 'gift / land', concepts: ['earth', 'honor', 'eternity'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif épique', sourceLabelEn: 'Fictional epic suffix', position: 'suffix', hardness: 0, profiles: ['fantasy', 'royal', 'medieval'] },
  { root: 'wyn', meaningFr: 'joie / souffle blanc', meaningEn: 'blessed / pale breeze', concepts: ['light', 'harmony', 'freedom'], basis: 'documented', sourceLabelFr: 'Gallois ancien (gwyn)', sourceLabelEn: 'Old Welsh (gwyn)', position: 'suffix', hardness: -1, profiles: ['celtic', 'high_fantasy', 'fantasy'] },
  { root: 'eth', meaningFr: 'souffle ancien', meaningEn: 'old breath', concepts: ['eternity', 'mystery', 'arcane'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif ancien', sourceLabelEn: 'Fictional archaic suffix', position: 'suffix', hardness: -1, profiles: ['high_fantasy', 'arcane_mystic', 'celestial', 'dark_fantasy'] },
  { root: 'ath', meaningFr: 'serment / colère', meaningEn: 'oath / wrath', concepts: ['power', 'honor', 'fire'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif dramatique', sourceLabelEn: 'Fictional dramatic suffix', position: 'suffix', hardness: 1, profiles: ['dark_fantasy', 'demonic', 'fantasy'] },
  { root: 'ael', meaningFr: 'lumière élevée', meaningEn: 'high light', concepts: ['light', 'sky', 'divine'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif céleste', sourceLabelEn: 'Fictional celestial suffix', position: 'suffix', hardness: -1, profiles: ['celestial', 'high_fantasy'] },
  { root: 'orn', meaningFr: 'serre / cime', meaningEn: 'talon / peak', concepts: ['power', 'wild', 'storm'], basis: 'documented', sourceLabelFr: 'Vieux norrois (örn)', sourceLabelEn: 'Old Norse (örn)', position: 'suffix', hardness: 0, profiles: ['nordic', 'fantasy', 'medieval'] },
  { root: 'ulf', meaningFr: 'loup', meaningEn: 'wolf', concepts: ['wild', 'power', 'honor'], basis: 'documented', sourceLabelFr: 'Vieux norrois (úlfr)', sourceLabelEn: 'Old Norse (úlfr)', position: 'suffix', hardness: 0, profiles: ['nordic', 'medieval'] },
  { root: 'mir', meaningFr: 'paix / monde', meaningEn: 'peace / world', concepts: ['harmony', 'eternity', 'royalty'], basis: 'documented', sourceLabelFr: 'Slave commun (*mirъ)', sourceLabelEn: 'Proto-Slavic (*mirъ)', position: 'suffix', hardness: -1, profiles: ['fantasy', 'royal', 'nordic', 'historical'] },
  { root: 'dahl', meaningFr: 'vallée profonde', meaningEn: 'deep valley', concepts: ['earth', 'hearth', 'nature'], basis: 'documented', sourceLabelFr: 'Germanique du Nord (dal)', sourceLabelEn: 'North Germanic (dal)', position: 'suffix', hardness: -1, profiles: ['nordic', 'medieval'] },
  { root: 'vik', meaningFr: 'baie / crique', meaningEn: 'bay / cove', concepts: ['sea', 'freedom', 'hearth'], basis: 'documented', sourceLabelFr: 'Vieux norrois (vík)', sourceLabelEn: 'Old Norse (vík)', position: 'suffix', hardness: 0, profiles: ['nordic', 'medieval'] },
  { root: 'k', meaningFr: 'tranchant', meaningEn: 'edge', concepts: ['blade', 'speed'], basis: 'creative_fictional', sourceLabelFr: 'Formant consonantique sec', sourceLabelEn: 'Crisp consonant formant', position: 'suffix', hardness: 1, profiles: ['gaming'] },
  { root: 'us', meaningFr: 'stature classique', meaningEn: 'classical stature', concepts: ['honor', 'eternity', 'royalty'], basis: 'documented', sourceLabelFr: 'Latin (-us)', sourceLabelEn: 'Latin (-us)', position: 'suffix', hardness: -1, profiles: ['historical', 'royal', 'scifi'] },
  { root: 'ia', meaningFr: 'terre / royaume', meaningEn: 'land / realm', concepts: ['earth', 'royalty', 'harmony'], basis: 'documented', sourceLabelFr: 'Grec / Latin (-ia)', sourceLabelEn: 'Greek / Latin (-ia)', position: 'suffix', hardness: -1, profiles: ['royal', 'historical', 'high_fantasy', 'corporate', 'scifi'] },

  // ── PHASE 2 : VAMPIRES / GOTHIC / ARISTOCRATIC NIGHT ──────────────────
  { root: 'Vesp', meaningFr: 'crépuscule', meaningEn: 'dusk / evening star', concepts: ['darkness', 'shadow', 'royalty'], basis: 'documented', sourceLabelFr: 'Latin (vesper)', sourceLabelEn: 'Latin (vesper)', position: 'prefix', hardness: -1, profiles: ['dark_fantasy', 'royal', 'arcane_mystic'] },
  { root: 'Carm', meaningFr: 'cramoisi sombre', meaningEn: 'deep crimson', concepts: ['blood', 'royalty', 'mystery'], basis: 'documented', sourceLabelFr: 'Latin médiéval (carminium)', sourceLabelEn: 'Medieval Latin (carminium)', position: 'prefix', hardness: -1, profiles: ['dark_fantasy', 'royal'] },
  { root: 'Vlad', meaningFr: 'régent / souverain', meaningEn: 'ruler / lord', concepts: ['royalty', 'power', 'darkness'], basis: 'documented', sourceLabelFr: 'Slave ancien (*voldь / vladěti)', sourceLabelEn: 'Old Slavic (vladěti)', position: 'prefix', hardness: 0, profiles: ['dark_fantasy', 'royal', 'historical'] },
  { root: 'Drac', meaningFr: 'lignée du dragon', meaningEn: 'dragon lineage', concepts: ['blood', 'royalty', 'darkness', 'eternity'], basis: 'documented', sourceLabelFr: 'Roumain / Latin (draco)', sourceLabelEn: 'Romanian / Latin (draco)', position: 'prefix', hardness: 1, profiles: ['dark_fantasy', 'royal', 'historical'] },
  { root: 'Osten', meaningFr: 'maison ancienne', meaningEn: 'ancient estate', concepts: ['royalty', 'eternity', 'shadow'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive gothique', sourceLabelEn: 'Fictional gothic root', position: 'prefix', hardness: -1, profiles: ['dark_fantasy', 'royal', 'medieval'] },
  { root: 'Velv', meaningFr: 'velours nocturne', meaningEn: 'night velvet', concepts: ['shadow', 'royalty', 'mystery'], basis: 'creative_fictional', sourceLabelFr: 'Abréviation créative de velours', sourceLabelEn: 'Creative short form of velvet', position: 'prefix', hardness: -1, profiles: ['dark_fantasy', 'royal', 'corporate'] },
  { root: 'Raven', meaningFr: 'corbeau', meaningEn: 'raven', concepts: ['shadow', 'darkness', 'wisdom', 'mystery'], basis: 'documented', sourceLabelFr: 'Anglais ancien (hræfn)', sourceLabelEn: 'Old English (hræfn)', position: 'prefix', hardness: -1, profiles: ['dark_fantasy', 'nordic', 'celtic'] },
  { root: 'more', meaningFr: 'lande / demeure sombre', meaningEn: 'moor / dark keep', concepts: ['shadow', 'eternity', 'earth'], basis: 'documented', sourceLabelFr: 'Anglais ancien (mōr)', sourceLabelEn: 'Old English (mōr)', position: 'suffix', hardness: -1, profiles: ['dark_fantasy', 'royal', 'medieval'] },
  { root: 'crest', meaningFr: 'blason / faîte', meaningEn: 'crest / ridge', concepts: ['royalty', 'honor', 'shield'], basis: 'documented', sourceLabelFr: 'Ancien français (creste)', sourceLabelEn: 'Old French (creste)', position: 'suffix', hardness: 0, profiles: ['royal', 'medieval', 'dark_fantasy'] },
  { root: 'mont', meaningFr: 'domaine élevé', meaningEn: 'high seat', concepts: ['royalty', 'eternity', 'earth'], basis: 'documented', sourceLabelFr: 'Français / Latin (mons)', sourceLabelEn: 'French / Latin (mons)', position: 'suffix', hardness: -1, profiles: ['dark_fantasy', 'royal', 'medieval'] },
  { root: 'vaine', meaningFr: 'veine noble', meaningEn: 'noble vein', concepts: ['blood', 'eternity', 'mystery'], basis: 'creative_fictional', sourceLabelFr: 'Graphie stylisée de veine', sourceLabelEn: 'Stylized spelling of vein', position: 'suffix', hardness: -1, profiles: ['dark_fantasy', 'royal'] },

  // ── PHASE 2 : WIZARDS / ARCANE / NECROMANCY / ELEMENTAL MAGIC ─────────
  { root: 'Thaum', meaningFr: 'prodige / miracle', meaningEn: 'wonder / marvel', concepts: ['arcane', 'wisdom', 'divine'], basis: 'documented', sourceLabelFr: 'Grec ancien (thaûma)', sourceLabelEn: 'Ancient Greek (thaûma)', position: 'prefix', hardness: -1, profiles: ['arcane_mystic', 'high_fantasy', 'historical'] },
  { root: 'Myst', meaningFr: 'initié des mystères', meaningEn: 'initiate / secret', concepts: ['mystery', 'arcane', 'wisdom'], basis: 'documented', sourceLabelFr: 'Grec ancien (mýstēs)', sourceLabelEn: 'Ancient Greek (mýstēs)', position: 'prefix', hardness: -1, profiles: ['arcane_mystic', 'fantasy'] },
  { root: 'Glyph', meaningFr: 'signe gravé', meaningEn: 'carved sign', concepts: ['arcane', 'wisdom', 'clarity'], basis: 'documented', sourceLabelFr: 'Grec ancien (glýphē)', sourceLabelEn: 'Ancient Greek (glýphē)', position: 'either', hardness: 0, profiles: ['arcane_mystic', 'scifi', 'gaming'] },
  { root: 'Sigm', meaningFr: 'sceau / empreinte', meaningEn: 'sigil / mark', concepts: ['arcane', 'trust', 'wisdom'], basis: 'documented', sourceLabelFr: 'Latin (signum)', sourceLabelEn: 'Latin (signum)', position: 'prefix', hardness: 0, profiles: ['arcane_mystic', 'corporate', 'scifi'] },
  { root: 'Omen', meaningFr: 'présage', meaningEn: 'omen / augury', concepts: ['mystery', 'arcane', 'shadow'], basis: 'documented', sourceLabelFr: 'Latin (omen)', sourceLabelEn: 'Latin (omen)', position: 'prefix', hardness: -1, profiles: ['arcane_mystic', 'dark_fantasy'] },
  { root: 'Necr', meaningFr: 'mémoire des morts', meaningEn: 'of the dead', concepts: ['death', 'darkness', 'arcane'], basis: 'documented', sourceLabelFr: 'Grec ancien (nekrós)', sourceLabelEn: 'Ancient Greek (nekrós)', position: 'prefix', hardness: 1, profiles: ['dark_fantasy', 'arcane_mystic', 'demonic'] },
  { root: 'Sepul', meaningFr: 'sépulcre / veille', meaningEn: 'tomb / vigil', concepts: ['death', 'eternity', 'shadow'], basis: 'documented', sourceLabelFr: 'Latin (sepulcrum)', sourceLabelEn: 'Latin (sepulcrum)', position: 'prefix', hardness: -1, profiles: ['dark_fantasy', 'arcane_mystic'] },
  { root: 'Aether', meaningFr: 'éther céleste', meaningEn: 'celestial ether', concepts: ['arcane', 'sky', 'star'], basis: 'documented', sourceLabelFr: 'Grec ancien (aithḗr)', sourceLabelEn: 'Ancient Greek (aithḗr)', position: 'prefix', hardness: -1, profiles: ['arcane_mystic', 'celestial', 'high_fantasy'] },
  { root: 'Sage', meaningFr: 'érudit / sage', meaningEn: 'wise / sage', concepts: ['wisdom', 'arcane', 'harmony'], basis: 'documented', sourceLabelFr: 'Ancien français / Latin (sapidus)', sourceLabelEn: 'Old French / Latin (sapidus)', position: 'either', hardness: -1, profiles: ['arcane_mystic', 'historical', 'high_fantasy'] },
  { root: 'mancer', meaningFr: 'devin / praticien', meaningEn: 'seer / caster', concepts: ['arcane', 'wisdom', 'mystery'], basis: 'documented', sourceLabelFr: 'Grec ancien (-manteía)', sourceLabelEn: 'Ancient Greek (-manteía)', position: 'suffix', hardness: -1, profiles: ['arcane_mystic', 'dark_fantasy'] },
  { root: 'vorn', meaningFr: 'voix scellée', meaningEn: 'sealed voice', concepts: ['arcane', 'eternity', 'power'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif arcanique', sourceLabelEn: 'Fictional arcane suffix', position: 'suffix', hardness: 0, profiles: ['arcane_mystic', 'dark_fantasy', 'nordic'] },

  // ── PHASE 2 : DEMONS / INFERNAL / ABYSSAL ─────────────────────────────
  { root: 'Azar', meaningFr: 'brasier noir', meaningEn: 'dark hearth', concepts: ['fire', 'chaos', 'darkness'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive infernale', sourceLabelEn: 'Fictional infernal root', position: 'prefix', hardness: 0, profiles: ['demonic', 'dark_fantasy'] },
  { root: 'Bel', meaningFr: 'seigneur déchu', meaningEn: 'fallen lord', concepts: ['royalty', 'darkness', 'power'], basis: 'documented', sourceLabelFr: 'Sémitique ancien (ba‘l, stylisé)', sourceLabelEn: 'Ancient Semitic (ba‘l, stylized)', position: 'prefix', hardness: 0, profiles: ['demonic', 'historical', 'dark_fantasy'] },
  { root: 'Zul', meaningFr: 'faille profonde', meaningEn: 'deep rift', concepts: ['shadow', 'chaos', 'corruption'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive abyssale', sourceLabelEn: 'Fictional abyssal root', position: 'prefix', hardness: 1, profiles: ['demonic', 'dark_fantasy'] },
  { root: 'Bane', meaningFr: 'fléau / perte', meaningEn: 'ruin / scourge', concepts: ['death', 'corruption', 'power'], basis: 'documented', sourceLabelFr: 'Anglais ancien (bana)', sourceLabelEn: 'Old English (bana)', position: 'either', hardness: 1, profiles: ['demonic', 'dark_fantasy', 'nordic'] },
  { root: 'Grim', meaningFr: 'farouche / sévère', meaningEn: 'fierce / stern', concepts: ['darkness', 'power', 'death'], basis: 'documented', sourceLabelFr: 'Vieux norrois (grimmr)', sourceLabelEn: 'Old Norse (grimmr)', position: 'prefix', hardness: 1, profiles: ['demonic', 'dark_fantasy', 'nordic', 'medieval'] },
  { root: 'baal', meaningFr: 'couronne d’ombre', meaningEn: 'shadow crown', concepts: ['royalty', 'chaos', 'darkness'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif d’inspiration antique', sourceLabelEn: 'Fictional ancient-inspired suffix', position: 'suffix', hardness: 0, profiles: ['demonic'] },
  { root: 'rak', meaningFr: 'brèche de fer', meaningEn: 'iron maw', concepts: ['power', 'chaos', 'blade'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif percutant', sourceLabelEn: 'Fictional percussive suffix', position: 'suffix', hardness: 1, profiles: ['demonic', 'dark_fantasy', 'gaming'] },
  { root: 'esh', meaningFr: 'cendre vive', meaningEn: 'live ember', concepts: ['fire', 'death', 'corruption'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif ardent', sourceLabelEn: 'Fictional ember suffix', position: 'suffix', hardness: 0, profiles: ['demonic', 'dark_fantasy'] },

  // ── PHASE 2 : ELVES (MOON / SUN / SEA / HIGH) ─────────────────────────
  { root: 'Lune', meaningFr: 'lune argentée', meaningEn: 'silver moon', concepts: ['star', 'mystery', 'light', 'harmony'], basis: 'documented', sourceLabelFr: 'Latin (luna)', sourceLabelEn: 'Latin (luna)', position: 'prefix', hardness: -1, profiles: ['high_fantasy', 'celestial', 'celtic'] },
  { root: 'Sel', meaningFr: 'clarté lunaire', meaningEn: 'moonlit glow', concepts: ['star', 'light', 'harmony'], basis: 'documented', sourceLabelFr: 'Grec ancien (selḗnē, forme courte)', sourceLabelEn: 'Ancient Greek (selḗnē, short)', position: 'prefix', hardness: -1, profiles: ['high_fantasy', 'celestial', 'royal'] },
  { root: 'Elen', meaningFr: 'étoile claire', meaningEn: 'bright star', concepts: ['star', 'light', 'eternity'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive elfique', sourceLabelEn: 'Fictional elven root', position: 'prefix', hardness: -1, profiles: ['high_fantasy', 'celestial'] },
  { root: 'Thal', meaningFr: 'écume / courant', meaningEn: 'seafoam / tide', concepts: ['sea', 'freedom', 'harmony'], basis: 'documented', sourceLabelFr: 'Grec ancien (thálassa, racine courte)', sourceLabelEn: 'Ancient Greek (thálassa, short)', position: 'prefix', hardness: -1, profiles: ['high_fantasy', 'celtic', 'historical'] },
  { root: 'Nere', meaningFr: 'onde marine', meaningEn: 'ocean swell', concepts: ['sea', 'mystery', 'harmony'], basis: 'documented', sourceLabelFr: 'Grec ancien (nēreís)', sourceLabelEn: 'Ancient Greek (nēreís)', position: 'prefix', hardness: -1, profiles: ['high_fantasy', 'historical', 'nature_ancient'] },
  { root: 'Fael', meaningFr: 'clarté sylvestre', meaningEn: 'sylvan grace', concepts: ['nature', 'light', 'harmony'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive féerique', sourceLabelEn: 'Fictional fey root', position: 'prefix', hardness: -1, profiles: ['high_fantasy', 'celtic'] },
  { root: 'Lir', meaningFr: 'chant marin / lyre', meaningEn: 'sea song / lyre', concepts: ['sea', 'harmony', 'freedom'], basis: 'documented', sourceLabelFr: 'Irlandais ancien (ler)', sourceLabelEn: 'Old Irish (ler)', position: 'prefix', hardness: -1, profiles: ['celtic', 'high_fantasy'] },
  { root: 'wen', meaningFr: 'pur / clair', meaningEn: 'fair / bright', concepts: ['light', 'harmony', 'nature'], basis: 'documented', sourceLabelFr: 'Gallois (gwen)', sourceLabelEn: 'Welsh (gwen)', position: 'suffix', hardness: -1, profiles: ['celtic', 'high_fantasy', 'nature_ancient'] },
  { root: 'las', meaningFr: 'feuillage / vert', meaningEn: 'leaf / green', concepts: ['nature', 'life', 'harmony'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif sylvestre', sourceLabelEn: 'Fictional sylvan suffix', position: 'suffix', hardness: -1, profiles: ['high_fantasy', 'celtic'] },
  { root: 'riel', meaningFr: 'couronne claire', meaningEn: 'bright garland', concepts: ['light', 'royalty', 'star'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe fictif de haute lignée', sourceLabelEn: 'Fictional high-lineage suffix', position: 'suffix', hardness: -1, profiles: ['high_fantasy', 'celestial', 'royal'] },

  // ── PHASE 2 : KINGDOMS (DESERT / FROZEN / CELESTIAL / MYTHIC) ─────────
  { root: 'Qar', meaningFr: 'oasis / pierre chaude', meaningEn: 'oasis / warm stone', concepts: ['earth', 'fire', 'eternity'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive désertique', sourceLabelEn: 'Fictional desert root', position: 'prefix', hardness: 0, profiles: ['historical', 'royal', 'fantasy'] },
  { root: 'Sahr', meaningFr: 'dune / vaste plaine', meaningEn: 'dune / broad plain', concepts: ['earth', 'freedom', 'light'], basis: 'documented', sourceLabelFr: 'Arabe (ṣaḥrāʾ, translittération adaptée)', sourceLabelEn: 'Arabic (ṣaḥrāʾ, adapted)', position: 'prefix', hardness: -1, profiles: ['historical', 'royal', 'nature_ancient'] },
  { root: 'Dune', meaningFr: 'crête de sable', meaningEn: 'sand ridge', concepts: ['earth', 'wild', 'freedom'], basis: 'documented', sourceLabelFr: 'Néerlandais ancien (dūn)', sourceLabelEn: 'Old Dutch (dūn)', position: 'either', hardness: -1, profiles: ['nature_ancient', 'historical', 'scifi'] },
  { root: 'Zaph', meaningFr: 'saphir / ciel sec', meaningEn: 'sapphire / clear sky', concepts: ['light', 'royalty', 'star'], basis: 'documented', sourceLabelFr: 'Grec / Sémitique (sáppheiros)', sourceLabelEn: 'Greek / Semitic (sáppheiros)', position: 'prefix', hardness: -1, profiles: ['royal', 'celestial', 'high_fantasy'] },
  { root: 'stad', meaningFr: 'cité / siège', meaningEn: 'stead / city', concepts: ['hearth', 'shield', 'earth'], basis: 'documented', sourceLabelFr: 'Scandinave (stad)', sourceLabelEn: 'Scandinavian (stad)', position: 'suffix', hardness: 0, profiles: ['nordic', 'medieval', 'historical'] },
  { root: 'mark', meaningFr: 'marche frontière', meaningEn: 'border march', concepts: ['shield', 'honor', 'earth'], basis: 'documented', sourceLabelFr: 'Germanique ancien (*markō)', sourceLabelEn: 'Proto-Germanic (*markō)', position: 'suffix', hardness: 0, profiles: ['nordic', 'medieval'] },
  { root: 'polis', meaningFr: 'cité souveraine', meaningEn: 'sovereign city', concepts: ['wisdom', 'royalty', 'trust'], basis: 'documented', sourceLabelFr: 'Grec ancien (pólis)', sourceLabelEn: 'Ancient Greek (pólis)', position: 'suffix', hardness: -1, profiles: ['historical', 'scifi', 'royal'] },

  // ── PHASE 2 : SCI-FI / AI / SPACE / CYBERPUNK ─────────────────────────
  { root: 'Quanta', meaningFr: 'palier / mesure', meaningEn: 'quantum step', concepts: ['innovation', 'star', 'clarity'], basis: 'documented', sourceLabelFr: 'Latin (quantum)', sourceLabelEn: 'Latin (quantum)', position: 'prefix', hardness: 0, profiles: ['scifi', 'corporate'] },
  { root: 'Nebul', meaningFr: 'nuée stellaire', meaningEn: 'star cloud', concepts: ['star', 'mystery', 'sky'], basis: 'documented', sourceLabelFr: 'Latin (nebula)', sourceLabelEn: 'Latin (nebula)', position: 'prefix', hardness: -1, profiles: ['scifi', 'celestial'] },
  { root: 'Nex', meaningFr: 'lien / nœud', meaningEn: 'link / nexus', concepts: ['innovation', 'trust', 'speed'], basis: 'documented', sourceLabelFr: 'Latin (nexus)', sourceLabelEn: 'Latin (nexus)', position: 'prefix', hardness: 0, profiles: ['scifi', 'corporate', 'gaming'] },
  { root: 'Cyber', meaningFr: 'gouverne / flux', meaningEn: 'steer / signal', concepts: ['innovation', 'speed', 'shadow'], basis: 'documented', sourceLabelFr: 'Grec ancien (kybernḗtēs)', sourceLabelEn: 'Ancient Greek (kybernḗtēs)', position: 'prefix', hardness: 0, profiles: ['scifi', 'gaming'] },
  { root: 'Aegis', meaningFr: 'bouclier orbital', meaningEn: 'orbital shield', concepts: ['shield', 'trust', 'power'], basis: 'documented', sourceLabelFr: 'Grec ancien (aigís)', sourceLabelEn: 'Ancient Greek (aigís)', position: 'prefix', hardness: 0, profiles: ['scifi', 'corporate', 'historical'] },
  { root: 'Nova', meaningFr: 'étoile neuve', meaningEn: 'new star', concepts: ['star', 'innovation', 'light'], basis: 'documented', sourceLabelFr: 'Latin (nova)', sourceLabelEn: 'Latin (nova)', position: 'either', hardness: -1, profiles: ['scifi', 'corporate', 'celestial'] },
  { root: 'Puls', meaningFr: 'impulsion', meaningEn: 'pulse / beat', concepts: ['speed', 'star', 'power'], basis: 'documented', sourceLabelFr: 'Latin (pulsus)', sourceLabelEn: 'Latin (pulsus)', position: 'prefix', hardness: 0, profiles: ['scifi', 'gaming'] },
  { root: 'tron', meaningFr: 'instrument / unité', meaningEn: 'device / unit', concepts: ['innovation', 'power', 'clarity'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe technologique moderne', sourceLabelEn: 'Modern tech suffix', position: 'suffix', hardness: 1, profiles: ['scifi', 'gaming'] },
  { root: 'ara', meaningFr: 'horizon ouvert', meaningEn: 'open horizon', concepts: ['star', 'harmony', 'clarity'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe vocalique fluide', sourceLabelEn: 'Fluid vocalic suffix', position: 'suffix', hardness: -1, profiles: ['scifi', 'corporate', 'celestial', 'royal'] },
  { root: 'ex', meaningFr: 'sortie / élan', meaningEn: 'surge / outward', concepts: ['speed', 'innovation'], basis: 'documented', sourceLabelFr: 'Latin (ex-)', sourceLabelEn: 'Latin (ex-)', position: 'suffix', hardness: 1, profiles: ['scifi', 'corporate', 'gaming'] },

  // ── PHASE 2 : CORPORATE / LUXURY / FASHION / FINANCE / ARCHITECTURE ───
  { root: 'Bell', meaningFr: 'élégance / beau', meaningEn: 'beauty / grace', concepts: ['harmony', 'light', 'royalty'], basis: 'documented', sourceLabelFr: 'Latin (bellus)', sourceLabelEn: 'Latin (bellus)', position: 'prefix', hardness: -1, profiles: ['corporate', 'royal'] },
  { root: 'Vair', meaningFr: 'noble / fourrure rare', meaningEn: 'fine / heraldic', concepts: ['royalty', 'craft', 'trust'], basis: 'documented', sourceLabelFr: 'Ancien français (vair)', sourceLabelEn: 'Old French (vair)', position: 'prefix', hardness: -1, profiles: ['royal', 'corporate', 'medieval'] },
  { root: 'Sable', meaningFr: 'noir mat / noblesse', meaningEn: 'matte black / fine', concepts: ['shadow', 'craft', 'royalty'], basis: 'documented', sourceLabelFr: 'Ancien français (sable)', sourceLabelEn: 'Old French (sable)', position: 'prefix', hardness: -1, profiles: ['corporate', 'royal', 'dark_fantasy'] },
  { root: 'Loom', meaningFr: 'métier / tissage', meaningEn: 'loom / weave', concepts: ['craft', 'harmony', 'growth'], basis: 'documented', sourceLabelFr: 'Anglais ancien (gelōma)', sourceLabelEn: 'Old English (gelōma)', position: 'either', hardness: -1, profiles: ['corporate', 'nature_ancient'] },
  { root: 'Moda', meaningFr: 'allure / mesure', meaningEn: 'measure / style', concepts: ['craft', 'clarity', 'harmony'], basis: 'documented', sourceLabelFr: 'Latin (modus)', sourceLabelEn: 'Latin (modus)', position: 'prefix', hardness: -1, profiles: ['corporate', 'royal'] },
  { root: 'Fidel', meaningFr: 'fidélité / fiabilité', meaningEn: 'fidelity / trust', concepts: ['trust', 'honor', 'clarity'], basis: 'documented', sourceLabelFr: 'Latin (fidelis)', sourceLabelEn: 'Latin (fidelis)', position: 'prefix', hardness: -1, profiles: ['corporate', 'royal'] },
  { root: 'Arch', meaningFr: 'charpente / voûte', meaningEn: 'arch / structure', concepts: ['craft', 'clarity', 'eternity'], basis: 'documented', sourceLabelFr: 'Latin (arcus)', sourceLabelEn: 'Latin (arcus)', position: 'prefix', hardness: 0, profiles: ['corporate', 'historical', 'medieval'] },
  { root: 'Kova', meaningFr: 'atelier / forge', meaningEn: 'forge / studio', concepts: ['craft', 'innovation', 'metal'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive artisanale', sourceLabelEn: 'Fictional studio root', position: 'prefix', hardness: 0, profiles: ['corporate', 'gaming', 'scifi'] },
  { root: 'Maren', meaningFr: 'ligne claire / mer', meaningEn: 'clear line / sea', concepts: ['sea', 'clarity', 'harmony'], basis: 'creative_fictional', sourceLabelFr: 'Racine fictive contemporaine', sourceLabelEn: 'Fictional modern root', position: 'prefix', hardness: -1, profiles: ['corporate', 'royal', 'nature_ancient'] },
  { root: 'ella', meaningFr: 'suffixe raffiné', meaningEn: 'refined suffix', concepts: ['harmony', 'light', 'royalty'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe stylisé de maison', sourceLabelEn: 'Stylized house suffix', position: 'suffix', hardness: -1, profiles: ['corporate', 'royal'] },
  { root: 'ova', meaningFr: 'nouvelle impulsion', meaningEn: 'new spark', concepts: ['innovation', 'light', 'growth'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe moderne ouvert', sourceLabelEn: 'Modern open suffix', position: 'suffix', hardness: -1, profiles: ['corporate', 'scifi'] },
  { root: 'ico', meaningFr: 'forme concise', meaningEn: 'concise form', concepts: ['clarity', 'craft', 'innovation'], basis: 'creative_fictional', sourceLabelFr: 'Suffixe de studio moderne', sourceLabelEn: 'Modern studio suffix', position: 'suffix', hardness: -1, profiles: ['corporate', 'scifi'] },
];

export const LEXICAL_ROOTS: LexicalRoot[] = RAW_LEXICAL_ROOTS.map((r) => ({
  ...r,
  originDetail: classifyRootOriginDetail(r),
}));

export function getRootOriginDetailCounts(): Record<RootOriginDetail, number> {
  const counts: Record<RootOriginDetail, number> = {
    documented_linguistic: 0,
    attested_meaning: 0,
    phonetic_adaptation: 0,
    creative_fictional: 0,
    symbolic_interpretation: 0,
  };
  for (const r of LEXICAL_ROOTS) {
    const key = r.originDetail || classifyRootOriginDetail(r);
    counts[key]++;
  }
  return counts;
}

/** Fast selector filtering roots by linguistic profile, concepts, position, and hardness bias. */
export function selectLexicalRoots(params: {
  profile: LinguisticProfileId;
  concepts?: SemanticConcept[];
  position?: 'prefix' | 'suffix' | 'stem' | 'either';
  hardnessBias?: number;
  preferDocumented?: boolean;
  preferredRoots?: string[];
}): LexicalRoot[] {
  const {
    profile,
    concepts = [],
    position = 'either',
    hardnessBias = 0,
    preferDocumented = false,
    preferredRoots = [],
  } = params;

  const prefSet = new Set(preferredRoots.map((r) => r.toLowerCase()));
  const conceptSet = new Set(concepts);

  const isEastProfile = profile === 'eastern_myth' || profile === 'japanese';
  const scored = LEXICAL_ROOTS.filter((r) => r.root.length >= 2).map((root) => {
    const isEastRoot = root.profiles.every((p) => p === 'eastern_myth' || p === 'japanese');
    if (isEastRoot && !isEastProfile) return { root, score: -99 };
    if (!isEastRoot && isEastProfile && !root.profiles.includes(profile)) return { root, score: -40 };

    let score = 0;
    if (root.profiles.includes(profile)) score += 11;
    else score -= 4;
    if (prefSet.has(root.root.toLowerCase())) score += 9;
    const conceptMatches = root.concepts.filter((c) => conceptSet.has(c)).length;
    score += conceptMatches * 4;
    if (position === 'either' || root.position === 'either' || root.position === position) {
      score += 4;
    } else {
      score -= 8;
    }
    if (preferDocumented && root.basis === 'documented') score += 4;
    if (hardnessBias > 0.3 && root.hardness >= 0) score += root.hardness * 2;
    if (hardnessBias < -0.3 && root.hardness <= 0) score += -root.hardness * 2;
    return { root, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const viable = scored.filter((s) => s.score >= 8);
  if (viable.length >= 6) return viable.map((s) => s.root);
  const fallback = scored.filter((s) => s.score > -20).slice(0, 14);
  return (fallback.length > 0 ? fallback : scored.slice(0, 10)).map((s) => s.root);
}

export function findLexicalRoot(token: string): LexicalRoot | undefined {
  const low = token.toLowerCase();
  return LEXICAL_ROOTS.find((r) => r.root.toLowerCase() === low);
}
