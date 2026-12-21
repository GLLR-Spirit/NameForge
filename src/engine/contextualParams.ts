import type { ContextualDomain, ContextualParamSchema, ContextualParams } from './types';

/**
 * Domain-specific contextual parameter schemas.
 * Rather than forcing the same generic dropdowns everywhere, each domain offers
 * relevant creation dimensions that genuinely change concept boosts, linguistic profiles,
 * style modifiers, and structural descriptors.
 */
export const CONTEXTUAL_PARAM_SCHEMAS: Record<ContextualDomain, ContextualParamSchema> = {
  character: {
    domain: 'character',
    labelFr: 'Contexte du personnage',
    labelEn: 'Character Context',
    params: [
      {
        id: 'archetype',
        labelFr: 'Tempérament',
        labelEn: 'Temperament',
        options: [
          { value: 'any', labelFr: 'Libre', labelEn: 'Any' },
          { value: 'valiant', labelFr: 'Vaillant / Héroïque', labelEn: 'Valiant / Heroic', conceptBoosts: ['honor', 'light', 'power'], styleHint: 'epic' },
          { value: 'cunning', labelFr: 'Rusé / Furtif', labelEn: 'Cunning / Stealthy', conceptBoosts: ['shadow', 'mystery', 'speed'], styleHint: 'mysterious' },
          { value: 'scholar', labelFr: 'Érudit / Sage', labelEn: 'Scholarly / Wise', conceptBoosts: ['wisdom', 'arcane', 'clarity'], styleHint: 'ancient' },
          { value: 'fierce', labelFr: 'Farouche / Indompté', labelEn: 'Fierce / Untamed', conceptBoosts: ['wild', 'blood', 'storm'], styleHint: 'powerful' },
          { value: 'serene', labelFr: 'Serein / Mystique', labelEn: 'Serene / Mystic', conceptBoosts: ['harmony', 'divine', 'light'], styleHint: 'mystical' },
        ],
      },
      {
        id: 'origin',
        labelFr: 'Origine',
        labelEn: 'Origin',
        options: [
          { value: 'any', labelFr: 'Libre', labelEn: 'Any' },
          { value: 'nordic', labelFr: 'Terres boréales', labelEn: 'Northern Realms', profileHint: 'nordic', conceptBoosts: ['ice', 'honor'] },
          { value: 'celtic', labelFr: 'Landes anciennes', labelEn: 'Ancient Moors', profileHint: 'celtic', conceptBoosts: ['nature', 'mystery'] },
          { value: 'eastern', labelFr: 'Archipels d’Orient', labelEn: 'Eastern Isles', profileHint: 'japanese', conceptBoosts: ['harmony', 'blade'] },
          { value: 'imperial', labelFr: 'Cour impériale', labelEn: 'Imperial Court', profileHint: 'royal', conceptBoosts: ['royalty', 'honor'] },
          { value: 'exiled', labelFr: 'Marches oubliées', labelEn: 'Forgotten Marches', profileHint: 'dark_fantasy', conceptBoosts: ['shadow', 'freedom'] },
        ],
      },
    ],
  },

  kingdom: {
    domain: 'kingdom',
    labelFr: 'Contexte du royaume',
    labelEn: 'Kingdom Context',
    params: [
      {
        id: 'regime',
        labelFr: 'Régime',
        labelEn: 'Regime',
        options: [
          { value: 'any', labelFr: 'Libre', labelEn: 'Any' },
          { value: 'empire', labelFr: 'Empire', labelEn: 'Empire', conceptBoosts: ['power', 'royalty'], descriptorsFr: ['Empire', 'Imperium'], descriptorsEn: ['Empire', 'Imperium'], styleHint: 'noble' },
          { value: 'republic', labelFr: 'République marchande', labelEn: 'Merchant Republic', conceptBoosts: ['trust', 'clarity', 'sea'], descriptorsFr: ['République', 'Ligue'], descriptorsEn: ['Republic', 'League'], styleHint: 'classic' },
          { value: 'theocracy', labelFr: 'Théocratie solaire', labelEn: 'Solar Theocracy', conceptBoosts: ['divine', 'light'], descriptorsFr: ['Sanctuaire', 'Domaine sacré'], descriptorsEn: ['Sanctum', 'Holy Dominion'], styleHint: 'mystical' },
          { value: 'duchy', labelFr: 'Duché féodal', labelEn: 'Feudal Duchy', conceptBoosts: ['honor', 'hearth', 'shield'], descriptorsFr: ['Duché', 'Marche'], descriptorsEn: ['Duchy', 'March'], styleHint: 'medieval' },
        ],
      },
      {
        id: 'geography',
        labelFr: 'Géographie',
        labelEn: 'Geography',
        options: [
          { value: 'any', labelFr: 'Libre', labelEn: 'Any' },
          { value: 'coastal', labelFr: 'Littoral & fjords', labelEn: 'Coastal & Fjords', profileHint: 'nordic', conceptBoosts: ['sea', 'storm', 'freedom'] },
          { value: 'mountain', labelFr: 'Hautes cimes', labelEn: 'High Peaks', conceptBoosts: ['earth', 'ice', 'eternity'] },
          { value: 'sylvan', labelFr: 'Sylve profonde', labelEn: 'Deep Forest', profileHint: 'celtic', conceptBoosts: ['nature', 'mystery'] },
          { value: 'solar', labelFr: 'Terres dorées', labelEn: 'Sunlit Plains', profileHint: 'royal', conceptBoosts: ['light', 'royalty'] },
        ],
      },
    ],
  },

  business: {
    domain: 'business',
    labelFr: 'Contexte de marque',
    labelEn: 'Brand Context',
    params: [
      {
        id: 'sector',
        labelFr: 'Secteur',
        labelEn: 'Sector',
        options: [
          { value: 'any', labelFr: 'Polyvalent', labelEn: 'General' },
          { value: 'craft', labelFr: 'Artisanat & Café', labelEn: 'Craft & Coffee', conceptBoosts: ['craft', 'hearth', 'earth', 'trust'], styleHint: 'realistic' },
          { value: 'luxury', labelFr: 'Luxe & Maison', labelEn: 'Luxury & Heritage', conceptBoosts: ['royalty', 'light', 'eternity'], styleHint: 'elegant' },
          { value: 'tech', labelFr: 'SaaS & Tech', labelEn: 'SaaS & Tech', profileHint: 'scifi', conceptBoosts: ['innovation', 'speed', 'clarity'], styleHint: 'minimalist' },
          { value: 'eco', labelFr: 'Durable & Nature', labelEn: 'Sustainable & Eco', profileHint: 'nature_ancient', conceptBoosts: ['nature', 'growth', 'harmony'], styleHint: 'realistic' },
        ],
      },
      {
        id: 'positioning',
        labelFr: 'Positionnement',
        labelEn: 'Positioning',
        options: [
          { value: 'any', labelFr: 'Équilibré', labelEn: 'Balanced' },
          { value: 'minimal', labelFr: 'Ultra-court & moderne', labelEn: 'Ultra-short & Modern', styleHint: 'minimalist', conceptBoosts: ['clarity', 'speed'] },
          { value: 'heritage', labelFr: 'Maison patrimoniale', labelEn: 'Heritage House', styleHint: 'classic', conceptBoosts: ['trust', 'eternity', 'craft'] },
          { value: 'bold', labelFr: 'Audacieux & disruptif', labelEn: 'Bold & Disruptive', styleHint: 'futuristic', conceptBoosts: ['innovation', 'power'] },
        ],
      },
    ],
  },

  guild: {
    domain: 'guild',
    labelFr: 'Contexte de guilde',
    labelEn: 'Guild Context',
    params: [
      {
        id: 'alignment',
        labelFr: 'Alignement',
        labelEn: 'Alignment',
        options: [
          { value: 'any', labelFr: 'Libre', labelEn: 'Any' },
          { value: 'noble', labelFr: 'Chevaleresque', labelEn: 'Chivalric', conceptBoosts: ['honor', 'light', 'shield'], styleHint: 'noble' },
          { value: 'shadow', labelFr: 'Clandestin / Ombre', labelEn: 'Clandestine / Shadow', profileHint: 'dark_fantasy', conceptBoosts: ['shadow', 'mystery', 'blade'], styleHint: 'dark' },
          { value: 'arcane', labelFr: 'Arcanique / Savant', labelEn: 'Arcane / Scholarly', profileHint: 'arcane_mystic', conceptBoosts: ['arcane', 'wisdom', 'star'], styleHint: 'mystical' },
          { value: 'mercenary', labelFr: 'Mercenaire / Libre', labelEn: 'Mercenary / Free', profileHint: 'gaming', conceptBoosts: ['freedom', 'blade', 'power'], styleHint: 'powerful' },
        ],
      },
      {
        id: 'function',
        labelFr: 'Vocation',
        labelEn: 'Purpose',
        options: [
          { value: 'any', labelFr: 'Libre', labelEn: 'Any' },
          { value: 'raid', labelFr: 'Gardiens & Raids', labelEn: 'Wardens & Raids', descriptorsFr: ['Bastion', 'Avant-garde'], descriptorsEn: ['Bastion', 'Vanguard'] },
          { value: 'trade', labelFr: 'Compagnie marchande', labelEn: 'Trade Company', descriptorsFr: ['Compagnie', 'Guilde'], descriptorsEn: ['Company', 'Guild'] },
          { value: 'order', labelFr: 'Ordre sacré', labelEn: 'Sacred Order', descriptorsFr: ['Ordre', 'Cercle'], descriptorsEn: ['Order', 'Circle'] },
        ],
      },
    ],
  },

  creature: {
    domain: 'creature',
    labelFr: 'Contexte de créature',
    labelEn: 'Creature Context',
    params: [
      {
        id: 'temperament',
        labelFr: 'Présence',
        labelEn: 'Presence',
        options: [
          { value: 'any', labelFr: 'Libre', labelEn: 'Any' },
          { value: 'mythic', labelFr: 'Légendaire & Ancien', labelEn: 'Mythic & Ancient', conceptBoosts: ['eternity', 'power', 'divine'], styleHint: 'ancient' },
          { value: 'predator', labelFr: 'Prédateur redouté', labelEn: 'Dread Predator', profileHint: 'dark_fantasy', conceptBoosts: ['blood', 'shadow', 'power'], styleHint: 'dark' },
          { value: 'ethereal', labelFr: 'Éthéré / Sacré', labelEn: 'Ethereal / Sacred', profileHint: 'celestial', conceptBoosts: ['light', 'sky', 'harmony'], styleHint: 'mystical' },
        ],
      },
    ],
  },

  place: {
    domain: 'place',
    labelFr: 'Contexte du lieu',
    labelEn: 'Place Context',
    params: [
      {
        id: 'biome',
        labelFr: 'Atmosphère',
        labelEn: 'Atmosphere',
        options: [
          { value: 'any', labelFr: 'Libre', labelEn: 'Any' },
          { value: 'coastal', labelFr: 'Port & falaises', labelEn: 'Harbor & Cliffs', conceptBoosts: ['sea', 'freedom', 'storm'] },
          { value: 'alpine', labelFr: 'Cimes & neiges', labelEn: 'Peaks & Snow', profileHint: 'nordic', conceptBoosts: ['ice', 'earth', 'eternity'] },
          { value: 'forest', labelFr: 'Clairière & sylve', labelEn: 'Glade & Forest', profileHint: 'nature_ancient', conceptBoosts: ['nature', 'mystery', 'hearth'] },
          { value: 'citadel', labelFr: 'Citadelle royale', labelEn: 'Royal Citadel', profileHint: 'royal', conceptBoosts: ['royalty', 'shield', 'honor'] },
        ],
      },
    ],
  },

  tech: {
    domain: 'tech',
    labelFr: 'Contexte technique',
    labelEn: 'Tech Context',
    params: [
      {
        id: 'tone',
        labelFr: 'Signature',
        labelEn: 'Signature',
        options: [
          { value: 'any', labelFr: 'Équilibré', labelEn: 'Balanced' },
          { value: 'precision', labelFr: 'Précision & Infra', labelEn: 'Precision & Infra', conceptBoosts: ['clarity', 'speed', 'metal'], styleHint: 'minimalist' },
          { value: 'futuristic', labelFr: 'Avant-garde / IA', labelEn: 'Avant-garde / AI', profileHint: 'scifi', conceptBoosts: ['innovation', 'star', 'clarity'], styleHint: 'futuristic' },
          { value: 'trusted', labelFr: 'Sécurité & Confiance', labelEn: 'Security & Trust', conceptBoosts: ['shield', 'trust', 'eternity'], styleHint: 'classic' },
        ],
      },
    ],
  },

  creative: {
    domain: 'creative',
    labelFr: 'Contexte créatif',
    labelEn: 'Creative Context',
    params: [
      {
        id: 'mood',
        labelFr: 'Atmosphère',
        labelEn: 'Mood',
        options: [
          { value: 'any', labelFr: 'Libre', labelEn: 'Any' },
          { value: 'poetic', labelFr: 'Poétique', labelEn: 'Poetic', conceptBoosts: ['harmony', 'light', 'nature'], styleHint: 'elegant' },
          { value: 'noir', labelFr: 'Noir & Suspense', labelEn: 'Noir & Suspense', profileHint: 'dark_fantasy', conceptBoosts: ['shadow', 'mystery', 'darkness'], styleHint: 'dark' },
          { value: 'kinetic', labelFr: 'Rythmé & Audacieux', labelEn: 'Kinetic & Bold', profileHint: 'gaming', conceptBoosts: ['speed', 'power', 'innovation'], styleHint: 'epic' },
        ],
      },
    ],
  },
};

export interface ResolvedContextEffects {
  conceptBoosts: string[];
  profileHint?: string;
  styleHint?: string;
  descriptorsFr: string[];
  descriptorsEn: string[];
  selectedLabelsFr: string[];
  selectedLabelsEn: string[];
}

export function resolveContextualEffects(
  schema: ContextualParamSchema,
  params?: ContextualParams
): ResolvedContextEffects {
  const result: ResolvedContextEffects = {
    conceptBoosts: [],
    descriptorsFr: [],
    descriptorsEn: [],
    selectedLabelsFr: [],
    selectedLabelsEn: [],
  };
  if (!params) return result;

  for (const def of schema.params) {
    const val = params[def.id];
    if (!val || val === 'any') continue;
    const opt = def.options.find((o) => o.value === val);
    if (!opt) continue;
    if (opt.conceptBoosts) result.conceptBoosts.push(...opt.conceptBoosts);
    if (opt.profileHint) result.profileHint = opt.profileHint;
    if (opt.styleHint) result.styleHint = opt.styleHint;
    if (opt.descriptorsFr) result.descriptorsFr.push(...opt.descriptorsFr);
    if (opt.descriptorsEn) result.descriptorsEn.push(...opt.descriptorsEn);
    result.selectedLabelsFr.push(`${def.labelFr}: ${opt.labelFr}`);
    result.selectedLabelsEn.push(`${def.labelEn}: ${opt.labelEn}`);
  }
  return result;
}
