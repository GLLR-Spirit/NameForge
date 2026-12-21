import { GeneratorId } from '../../types';
import { CatalogFamilyId, HistoricalBasis } from './catalogTypes';

export interface LiveGeneratorCatalogMapping {
  generatorId: GeneratorId;
  family: CatalogFamilyId;
  subfamily: string;
  /** Disambiguated French title for the master catalog (fixes title collisions like Reliques Sacrées) */
  nameFr?: string;
  /** Disambiguated English title */
  nameEn?: string;
  historicalBasis: HistoricalBasis;
  statusNote?: string;
}

/**
 * Complete canonical mapping of ALL 234 live NameForge generators
 * into the 28-family / Level-2 subfamily master taxonomy.
 * Preserves every existing GeneratorId and route without deletion or renaming.
 */
export const EXISTING_GENERATORS_MAP: Record<GeneratorId, LiveGeneratorCatalogMapping> = {
  // === 01. fantasy-high ===
  fantasy: { generatorId: 'fantasy', family: 'fantasy-high', subfamily: 'ff-classic-epic', historicalBasis: 'pure_fiction' },

  // === 02. mythology ===
  nordic_valkyrie: { generatorId: 'nordic_valkyrie', family: 'mythology', subfamily: 'my-northern-europe', historicalBasis: 'fictional_inspired', statusNote: 'Inspiré des figures nordiques sans reprendre de déités attestées.' },
  mythic_creature: { generatorId: 'mythic_creature', family: 'mythology', subfamily: 'my-mediterranean', historicalBasis: 'fictional_inspired', statusNote: 'Synthèse fictive inspirée des bestiaires mythologiques.' },

  // === 03. fantastic-creatures ===
  griffin_rider: { generatorId: 'griffin_rider', family: 'fantastic-creatures', subfamily: 'fc-winged', historicalBasis: 'pure_fiction' },
  phoenix_flame: { generatorId: 'phoenix_flame', family: 'fantastic-creatures', subfamily: 'fc-winged', historicalBasis: 'fictional_inspired' },
  bio_chimera: { generatorId: 'bio_chimera', family: 'fantastic-creatures', subfamily: 'fc-hybrid', historicalBasis: 'pure_fiction' },
  monster_beast: { generatorId: 'monster_beast', family: 'fantastic-creatures', subfamily: 'fc-hybrid', historicalBasis: 'pure_fiction' },
  gargoyle_sentinel: { generatorId: 'gargoyle_sentinel', family: 'fantastic-creatures', subfamily: 'fc-titans', historicalBasis: 'pure_fiction' },
  elemental_golem: { generatorId: 'elemental_golem', family: 'fantastic-creatures', subfamily: 'fc-titans', historicalBasis: 'fictional_inspired' },
  desert_djinn: { generatorId: 'desert_djinn', family: 'fantastic-creatures', subfamily: 'fc-celestial-infernal', historicalBasis: 'fictional_inspired' },
  spirit_guardian: { generatorId: 'spirit_guardian', family: 'fantastic-creatures', subfamily: 'fc-elemental-spirit', historicalBasis: 'fictional_inspired' },
  abyssal_leviathan: { generatorId: 'abyssal_leviathan', family: 'fantastic-creatures', subfamily: 'fc-biomes-morph', historicalBasis: 'fictional_inspired' },

  // === 04. dragons ===
  dragon: { generatorId: 'dragon', family: 'dragons', subfamily: 'dr-ancient-royal', historicalBasis: 'pure_fiction' },

  // === 05. gaming-esport ===
  gaming: { generatorId: 'gaming', family: 'gaming-esport', subfamily: 'gm-handles', historicalBasis: 'n/a' },
  gamertag: { generatorId: 'gamertag', family: 'gaming-esport', subfamily: 'gm-handles', historicalBasis: 'n/a' },
  handle: { generatorId: 'handle', family: 'gaming-esport', subfamily: 'gm-handles', historicalBasis: 'n/a' },
  esport_team_pro: { generatorId: 'esport_team_pro', family: 'gaming-esport', subfamily: 'gm-teams', historicalBasis: 'n/a' },
  boss: { generatorId: 'boss', family: 'gaming-esport', subfamily: 'gm-mmo', historicalBasis: 'pure_fiction', statusNote: 'Boss génériques de jeu vidéo (distinct des boss de raid MMO).' },
  raid_dungeon_boss: { generatorId: 'raid_dungeon_boss', family: 'gaming-esport', subfamily: 'gm-mmo', historicalBasis: 'pure_fiction', statusNote: 'Titres de boss de raid multi-joueurs avec épithète épique.' },
  mmorpg_server_realm: { generatorId: 'mmorpg_server_realm', family: 'gaming-esport', subfamily: 'gm-mmo', historicalBasis: 'pure_fiction' },
  survival_server: { generatorId: 'survival_server', family: 'gaming-esport', subfamily: 'gm-mmo', historicalBasis: 'n/a' },
  loot_box_tier: { generatorId: 'loot_box_tier', family: 'gaming-esport', subfamily: 'gm-mmo', historicalBasis: 'n/a' },
  videogame: { generatorId: 'videogame', family: 'gaming-esport', subfamily: 'gm-genres', historicalBasis: 'n/a' },
  moba_champion: { generatorId: 'moba_champion', family: 'gaming-esport', subfamily: 'gm-genres', historicalBasis: 'pure_fiction' },
  tcg_card_spell: { generatorId: 'tcg_card_spell', family: 'gaming-esport', subfamily: 'gm-retro-tcg', historicalBasis: 'pure_fiction', statusNote: 'Cartes/sorts orientés jeux de cartes à collectionner (distinct de spell).' },
  retro_arcade_cabinet: { generatorId: 'retro_arcade_cabinet', family: 'gaming-esport', subfamily: 'gm-retro-tcg', historicalBasis: 'n/a' },
  speedrun_marathon: { generatorId: 'speedrun_marathon', family: 'gaming-esport', subfamily: 'gm-retro-tcg', historicalBasis: 'n/a' },
  indie_game_studio: {
    generatorId: 'indie_game_studio',
    family: 'gaming-esport',
    subfamily: 'gm-studios',
    nameFr: 'Studios de Jeux Indé (Narratif & Auteur)',
    nameEn: 'Indie Game Studios (Narrative & Auteur)',
    historicalBasis: 'n/a',
    statusNote: 'Désambiguïsé vs game_dev_studio : studios indépendants créatifs et narratifs (pool à diversifier).',
  },
  game_dev_studio: {
    generatorId: 'game_dev_studio',
    family: 'gaming-esport',
    subfamily: 'gm-studios',
    nameFr: 'Studios de Développement (Technique & AA)',
    nameEn: 'Game Dev Studios (Technical & AA)',
    historicalBasis: 'n/a',
    statusNote: 'Désambiguïsé vs indie_game_studio : studios de production technique/AA et moteurs (pool à diversifier).',
  },

  // === 06. anime-manga ===
  anime: { generatorId: 'anime', family: 'anime-manga', subfamily: 'an-archetypes', historicalBasis: 'pure_fiction' },
  anime_hero: { generatorId: 'anime_hero', family: 'anime-manga', subfamily: 'an-archetypes', historicalBasis: 'pure_fiction' },
  anime_rival: { generatorId: 'anime_rival', family: 'anime-manga', subfamily: 'an-archetypes', historicalBasis: 'pure_fiction' },
  fictional_mentor: { generatorId: 'fictional_mentor', family: 'anime-manga', subfamily: 'an-archetypes', historicalBasis: 'pure_fiction' },
  magical_girl: { generatorId: 'magical_girl', family: 'anime-manga', subfamily: 'an-genres', historicalBasis: 'pure_fiction' },
  comic_manga_series: { generatorId: 'comic_manga_series', family: 'anime-manga', subfamily: 'an-genres', historicalBasis: 'n/a' },
  anime_school: { generatorId: 'anime_school', family: 'anime-manga', subfamily: 'an-schools-clans', historicalBasis: 'pure_fiction' },
  anime_faction: { generatorId: 'anime_faction', family: 'anime-manga', subfamily: 'an-schools-clans', historicalBasis: 'pure_fiction' },
  special_attack: { generatorId: 'special_attack', family: 'anime-manga', subfamily: 'an-techniques', historicalBasis: 'pure_fiction' },

  // === 07. scifi-punk ===
  'sci-fi': { generatorId: 'sci-fi', family: 'scifi-punk', subfamily: 'sf-transhuman', historicalBasis: 'pure_fiction' },
  cyberpunk: { generatorId: 'cyberpunk', family: 'scifi-punk', subfamily: 'sf-cyber', historicalBasis: 'pure_fiction' },
  cyber_hacker: { generatorId: 'cyber_hacker', family: 'scifi-punk', subfamily: 'sf-cyber', historicalBasis: 'pure_fiction' },
  ai_megacorp: { generatorId: 'ai_megacorp', family: 'scifi-punk', subfamily: 'sf-cyber', historicalBasis: 'pure_fiction' },
  cyber_medic: { generatorId: 'cyber_medic', family: 'scifi-punk', subfamily: 'sf-cyber', historicalBasis: 'pure_fiction' },
  steampunk: { generatorId: 'steampunk', family: 'scifi-punk', subfamily: 'sf-punk-variants', historicalBasis: 'pure_fiction' },
  steampunk_inventor: { generatorId: 'steampunk_inventor', family: 'scifi-punk', subfamily: 'sf-punk-variants', historicalBasis: 'pure_fiction' },
  dystopian_city_sector: { generatorId: 'dystopian_city_sector', family: 'scifi-punk', subfamily: 'sf-dystopia', historicalBasis: 'pure_fiction' },
  mecha: { generatorId: 'mecha', family: 'scifi-punk', subfamily: 'sf-mecha-tech', historicalBasis: 'pure_fiction' },
  mecha_pilot: { generatorId: 'mecha_pilot', family: 'scifi-punk', subfamily: 'sf-mecha-tech', historicalBasis: 'pure_fiction' },
  plasma_weapon: { generatorId: 'plasma_weapon', family: 'scifi-punk', subfamily: 'sf-mecha-tech', historicalBasis: 'pure_fiction' },
  nanotech_swarm: { generatorId: 'nanotech_swarm', family: 'scifi-punk', subfamily: 'sf-mecha-tech', historicalBasis: 'pure_fiction' },
  neural_interface: { generatorId: 'neural_interface', family: 'scifi-punk', subfamily: 'sf-mecha-tech', historicalBasis: 'pure_fiction' },
  cyborg_bounty_hunter: {
    generatorId: 'cyborg_bounty_hunter',
    family: 'scifi-punk',
    subfamily: 'sf-synth',
    nameFr: 'Chasseurs de Primes Cyborgs',
    nameEn: 'Cyborg Bounty Hunters',
    historicalBasis: 'pure_fiction',
    statusNote: 'Désambiguïsé vs bounty_hunter_guild : individu cyborg autonome vs organisation/guilde.',
  },
  quantum_reactor: { generatorId: 'quantum_reactor', family: 'scifi-punk', subfamily: 'sf-transhuman', historicalBasis: 'pure_fiction' },

  // === 08. space-cosmos ===
  astronomy_constellation: { generatorId: 'astronomy_constellation', family: 'space-cosmos', subfamily: 'sp-bodies', historicalBasis: 'fictional_inspired' },
  planet: { generatorId: 'planet', family: 'space-cosmos', subfamily: 'sp-planets', historicalBasis: 'pure_fiction' },
  exoplanet_biodome: { generatorId: 'exoplanet_biodome', family: 'space-cosmos', subfamily: 'sp-planets', historicalBasis: 'pure_fiction' },
  starship: { generatorId: 'starship', family: 'space-cosmos', subfamily: 'sp-ships', historicalBasis: 'pure_fiction' },
  deep_space_probe: { generatorId: 'deep_space_probe', family: 'space-cosmos', subfamily: 'sp-ships', historicalBasis: 'pure_fiction' },
  smuggler_pilot: { generatorId: 'smuggler_pilot', family: 'space-cosmos', subfamily: 'sp-ships', historicalBasis: 'pure_fiction' },
  orbital_station: { generatorId: 'orbital_station', family: 'space-cosmos', subfamily: 'sp-stations', historicalBasis: 'pure_fiction' },
  terraformed_colony: { generatorId: 'terraformed_colony', family: 'space-cosmos', subfamily: 'sp-stations', historicalBasis: 'pure_fiction' },
  interstellar_corridor: { generatorId: 'interstellar_corridor', family: 'space-cosmos', subfamily: 'sp-stations', historicalBasis: 'pure_fiction' },
  alien_species: { generatorId: 'alien_species', family: 'space-cosmos', subfamily: 'sp-aliens', historicalBasis: 'pure_fiction' },
  interstellar_empire: { generatorId: 'interstellar_empire', family: 'space-cosmos', subfamily: 'sp-opera', historicalBasis: 'pure_fiction' },

  // === 09. rpg-tabletop ===
  rpg: { generatorId: 'rpg', family: 'rpg-tabletop', subfamily: 'rp-classes', historicalBasis: 'pure_fiction' },
  character: { generatorId: 'character', family: 'rpg-tabletop', subfamily: 'rp-npcs', historicalBasis: 'pure_fiction' },
  wandering_bard: { generatorId: 'wandering_bard', family: 'rpg-tabletop', subfamily: 'rp-npcs', historicalBasis: 'pure_fiction' },
  court_diplomat: { generatorId: 'court_diplomat', family: 'rpg-tabletop', subfamily: 'rp-npcs', historicalBasis: 'pure_fiction' },
  epic_quest_name: { generatorId: 'epic_quest_name', family: 'rpg-tabletop', subfamily: 'rp-quests', historicalBasis: 'pure_fiction' },
  dungeon: { generatorId: 'dungeon', family: 'rpg-tabletop', subfamily: 'rp-dungeons', historicalBasis: 'pure_fiction' },
  tavern: { generatorId: 'tavern', family: 'rpg-tabletop', subfamily: 'rp-taverns', historicalBasis: 'pure_fiction' },

  // === 10. medieval-feudal ===
  royal_knight_order: { generatorId: 'royal_knight_order', family: 'medieval-feudal', subfamily: 'md-knights', historicalBasis: 'fictional_inspired' },
  merchant_crossroad: { generatorId: 'merchant_crossroad', family: 'medieval-feudal', subfamily: 'md-life', historicalBasis: 'fictional_inspired' },

  // === 11. horror-gothic ===
  vampire: { generatorId: 'vampire', family: 'horror-gothic', subfamily: 'hg-vampires', historicalBasis: 'pure_fiction', statusNote: 'Personnages et noms individuels vampiriques (distinct de vampire_coven).' },
  vampire_coven: { generatorId: 'vampire_coven', family: 'horror-gothic', subfamily: 'hg-vampires', historicalBasis: 'pure_fiction', statusNote: 'Covens, maisons et cours vampiriques collectives (distinct de vampire).' },
  haunted_manor: { generatorId: 'haunted_manor', family: 'horror-gothic', subfamily: 'hg-places', historicalBasis: 'pure_fiction' },

  // === 12. magic-arcane ===
  wizard: { generatorId: 'wizard', family: 'magic-arcane', subfamily: 'ma-casters', historicalBasis: 'pure_fiction' },
  celtic_druid: { generatorId: 'celtic_druid', family: 'magic-arcane', subfamily: 'ma-witches-druids', historicalBasis: 'fictional_inspired' },
  mystic_oracle: { generatorId: 'mystic_oracle', family: 'magic-arcane', subfamily: 'ma-witches-druids', historicalBasis: 'fictional_inspired' },
  alchemist_healer: { generatorId: 'alchemist_healer', family: 'magic-arcane', subfamily: 'ma-alchemy-necro', historicalBasis: 'fictional_inspired' },
  magic_potion: { generatorId: 'magic_potion', family: 'magic-arcane', subfamily: 'ma-alchemy-necro', historicalBasis: 'pure_fiction' },
  undead_lich: { generatorId: 'undead_lich', family: 'magic-arcane', subfamily: 'ma-alchemy-necro', historicalBasis: 'pure_fiction' },
  spell: { generatorId: 'spell', family: 'magic-arcane', subfamily: 'ma-spells', historicalBasis: 'pure_fiction', statusNote: 'Sorts et incantations littéraires/JDR (distinct de tcg_card_spell).' },
  magical_academy: { generatorId: 'magical_academy', family: 'magic-arcane', subfamily: 'ma-academies', historicalBasis: 'pure_fiction' },

  // === 13. kingdoms-polities ===
  kingdom: { generatorId: 'kingdom', family: 'kingdoms-polities', subfamily: 'kp-monarchies', historicalBasis: 'pure_fiction' },
  dwarven_citadel: { generatorId: 'dwarven_citadel', family: 'kingdoms-polities', subfamily: 'kp-ancestral', historicalBasis: 'pure_fiction' },
  elven_sanctuary: { generatorId: 'elven_sanctuary', family: 'kingdoms-polities', subfamily: 'kp-ancestral', historicalBasis: 'pure_fiction' },
  desert_empire: { generatorId: 'desert_empire', family: 'kingdoms-polities', subfamily: 'kp-ancestral', historicalBasis: 'fictional_inspired' },
  floating_skyland: { generatorId: 'floating_skyland', family: 'kingdoms-polities', subfamily: 'kp-extreme', historicalBasis: 'pure_fiction', statusNote: 'Archipels et terres flottantes (distinct de sky_citadel centré forteresses).' },

  // === 14. warriors-combat ===
  warrior: { generatorId: 'warrior', family: 'warriors-combat', subfamily: 'wc-frontline', historicalBasis: 'pure_fiction' },
  gladiator_champion: { generatorId: 'gladiator_champion', family: 'warriors-combat', subfamily: 'wc-ranged', historicalBasis: 'fictional_inspired' },

  // === 15. peoples-races ===
  elf: { generatorId: 'elf', family: 'peoples-races', subfamily: 'pr-elves', historicalBasis: 'pure_fiction' },

  // === 16. nature-elements ===
  elemental_power: { generatorId: 'elemental_power', family: 'nature-elements', subfamily: 'ne-elements', historicalBasis: 'pure_fiction' },
  enchanted_forest: { generatorId: 'enchanted_forest', family: 'nature-elements', subfamily: 'ne-flora', historicalBasis: 'pure_fiction' },
  carnivorous_plant: { generatorId: 'carnivorous_plant', family: 'nature-elements', subfamily: 'ne-flora', historicalBasis: 'pure_fiction' },
  ancient_tree: { generatorId: 'ancient_tree', family: 'nature-elements', subfamily: 'ne-flora', historicalBasis: 'pure_fiction' },
  tropical_rainforest: { generatorId: 'tropical_rainforest', family: 'nature-elements', subfamily: 'ne-flora', historicalBasis: 'n/a' },
  luminescent_fungi: { generatorId: 'luminescent_fungi', family: 'nature-elements', subfamily: 'ne-flora', historicalBasis: 'pure_fiction' },
  mountain_summit: { generatorId: 'mountain_summit', family: 'nature-elements', subfamily: 'ne-land', historicalBasis: 'n/a' },
  volcanic_geyser: { generatorId: 'volcanic_geyser', family: 'nature-elements', subfamily: 'ne-land', historicalBasis: 'n/a' },
  desert_oasis: { generatorId: 'desert_oasis', family: 'nature-elements', subfamily: 'ne-land', historicalBasis: 'n/a' },
  forbidden_wasteland: { generatorId: 'forbidden_wasteland', family: 'nature-elements', subfamily: 'ne-land', historicalBasis: 'pure_fiction' },
  coral_reef: { generatorId: 'coral_reef', family: 'nature-elements', subfamily: 'ne-water-ice', historicalBasis: 'n/a' },
  frozen_fjord: { generatorId: 'frozen_fjord', family: 'nature-elements', subfamily: 'ne-water-ice', historicalBasis: 'fictional_inspired' },
  crystal_mineral: { generatorId: 'crystal_mineral', family: 'nature-elements', subfamily: 'ne-sanctuaries', historicalBasis: 'n/a' },
  wild_sanctuary: { generatorId: 'wild_sanctuary', family: 'nature-elements', subfamily: 'ne-sanctuaries', historicalBasis: 'n/a' },

  // === 17. animals-companions ===
  pet_name: { generatorId: 'pet_name', family: 'animals-companions', subfamily: 'ac-pets', historicalBasis: 'n/a' },
  predatory_raptor: { generatorId: 'predatory_raptor', family: 'animals-companions', subfamily: 'ac-wild', historicalBasis: 'n/a' },
  deep_sea_species: { generatorId: 'deep_sea_species', family: 'animals-companions', subfamily: 'ac-marine-arctic', historicalBasis: 'pure_fiction' },
  arctic_creature: { generatorId: 'arctic_creature', family: 'animals-companions', subfamily: 'ac-marine-arctic', historicalBasis: 'pure_fiction' },

  // === 18. pirates-oceans ===
  space_pirate: { generatorId: 'space_pirate', family: 'pirates-oceans', subfamily: 'po-pirates', historicalBasis: 'pure_fiction' },
  pirate_haven: { generatorId: 'pirate_haven', family: 'pirates-oceans', subfamily: 'po-islands', historicalBasis: 'fictional_inspired' },
  sunken_atlantis: { generatorId: 'sunken_atlantis', family: 'pirates-oceans', subfamily: 'po-abyss', historicalBasis: 'fictional_inspired' },

  // === 19. history-civilizations ===
  ancient_pyramid_tomb: { generatorId: 'ancient_pyramid_tomb', family: 'history-civilizations', subfamily: 'hc-antiquity', historicalBasis: 'fictional_inspired', statusNote: 'Architecture funéraire antique d’inspiration égyptienne (fictif).' },

  // === 20. human-identities ===
  baby_name: { generatorId: 'baby_name', family: 'human-identities', subfamily: 'hi-given', historicalBasis: 'documented', statusNote: 'Prénoms d’usage attestés avec filtrage par culture.' },
  detective_noir: { generatorId: 'detective_noir', family: 'human-identities', subfamily: 'hi-fiction', historicalBasis: 'pure_fiction' },

  // === 21. places-geography ===
  placename: { generatorId: 'placename', family: 'places-geography', subfamily: 'pg-urban', historicalBasis: 'pure_fiction' },
  sky_citadel: { generatorId: 'sky_citadel', family: 'places-geography', subfamily: 'pg-citadels', historicalBasis: 'pure_fiction', statusNote: 'Citadelles et bastions aériens fortifiés (distinct de floating_skyland).' },

  // === 22. clans-organizations ===
  clan_name: { generatorId: 'clan_name', family: 'clans-organizations', subfamily: 'co-clans', historicalBasis: 'fictional_inspired', statusNote: 'Clans familiaux et lignées (distinct des guildes d’aventure guild).' },
  guild: { generatorId: 'guild', family: 'clans-organizations', subfamily: 'co-guilds', historicalBasis: 'pure_fiction', statusNote: 'Guildes d’aventuriers, artisans ou jeu (distinct de clan_name).' },
  shadow_assassin_guild: { generatorId: 'shadow_assassin_guild', family: 'clans-organizations', subfamily: 'co-guilds', historicalBasis: 'pure_fiction' },
  bounty_hunter_guild: {
    generatorId: 'bounty_hunter_guild',
    family: 'clans-organizations',
    subfamily: 'co-guilds',
    nameFr: 'Ligues & Guildes de Chasseurs de Primes',
    nameEn: 'Bounty Hunter Leagues & Guilds',
    historicalBasis: 'pure_fiction',
    statusNote: 'Désambiguïsé vs cyborg_bounty_hunter : collectif/organisation vs individu cyborg.',
  },
  secret_order: { generatorId: 'secret_order', family: 'clans-organizations', subfamily: 'co-secret', historicalBasis: 'pure_fiction' },
  tactical_operation: { generatorId: 'tactical_operation', family: 'clans-organizations', subfamily: 'co-military', historicalBasis: 'n/a' },
  community: { generatorId: 'community', family: 'clans-organizations', subfamily: 'co-alliances', historicalBasis: 'n/a' },

  // === 23. objects-artifacts ===
  weapon: { generatorId: 'weapon', family: 'objects-artifacts', subfamily: 'oa-weapons', historicalBasis: 'pure_fiction' },
  legendary_armor: { generatorId: 'legendary_armor', family: 'objects-artifacts', subfamily: 'oa-armor', historicalBasis: 'pure_fiction' },
  magic_relic: {
    generatorId: 'magic_relic',
    family: 'objects-artifacts',
    subfamily: 'oa-relics',
    nameFr: 'Reliques Arcaniques & Enchantées',
    nameEn: 'Arcane & Enchanted Relics',
    historicalBasis: 'pure_fiction',
    statusNote: 'Titre désambiguïsé (ancien doublon "Reliques Sacrées") : objets arcaniques enchantés distincts de sacred_artifact.',
  },
  sacred_artifact: {
    generatorId: 'sacred_artifact',
    family: 'objects-artifacts',
    subfamily: 'oa-relics',
    nameFr: 'Artefacts Sacrés & Objets de Culte',
    nameEn: 'Sacred Artifacts & Cult Objects',
    historicalBasis: 'fictional_inspired',
    statusNote: 'Titre désambiguïsé (ancien doublon "Reliques Sacrées") : artefacts rituels et de temple distincts de magic_relic.',
  },

  // === 24. business-brands ===
  brand: { generatorId: 'brand', family: 'business-brands', subfamily: 'bb-core', historicalBasis: 'n/a' },
  business: { generatorId: 'business', family: 'business-brands', subfamily: 'bb-core', historicalBasis: 'n/a' },
  product: { generatorId: 'product', family: 'business-brands', subfamily: 'bb-core', historicalBasis: 'n/a' },
  service: { generatorId: 'service', family: 'business-brands', subfamily: 'bb-core', historicalBasis: 'n/a' },
  slogan: { generatorId: 'slogan', family: 'business-brands', subfamily: 'bb-core', historicalBasis: 'n/a' },
  startup: { generatorId: 'startup', family: 'business-brands', subfamily: 'bb-startups', historicalBasis: 'n/a' },
  shop: { generatorId: 'shop', family: 'business-brands', subfamily: 'bb-startups', historicalBasis: 'n/a' },
  domain: { generatorId: 'domain', family: 'business-brands', subfamily: 'bb-startups', historicalBasis: 'n/a' },
  app: { generatorId: 'app', family: 'business-brands', subfamily: 'bb-startups', historicalBasis: 'n/a' },
  feature: { generatorId: 'feature', family: 'business-brands', subfamily: 'bb-startups', historicalBasis: 'n/a' },
  ecommerce_store: { generatorId: 'ecommerce_store', family: 'business-brands', subfamily: 'bb-startups', historicalBasis: 'n/a' },
  fintech_app: { generatorId: 'fintech_app', family: 'business-brands', subfamily: 'bb-startups', historicalBasis: 'n/a' },
  crypto_token: { generatorId: 'crypto_token', family: 'business-brands', subfamily: 'bb-startups', historicalBasis: 'n/a' },
  clothing_brand: { generatorId: 'clothing_brand', family: 'business-brands', subfamily: 'bb-fashion', historicalBasis: 'n/a', statusNote: 'Mode généraliste/lifestyle (distinct de eco_fashion).' },
  eco_fashion: { generatorId: 'eco_fashion', family: 'business-brands', subfamily: 'bb-fashion', historicalBasis: 'n/a', statusNote: 'Mode éthique, circulaire et durable (distinct de clothing_brand).' },
  jewelry_brand: { generatorId: 'jewelry_brand', family: 'business-brands', subfamily: 'bb-fashion', historicalBasis: 'n/a' },
  cosmetics_brand: { generatorId: 'cosmetics_brand', family: 'business-brands', subfamily: 'bb-fashion', historicalBasis: 'n/a' },
  luxury_perfume: { generatorId: 'luxury_perfume', family: 'business-brands', subfamily: 'bb-fashion', historicalBasis: 'n/a' },
  real_estate: { generatorId: 'real_estate', family: 'business-brands', subfamily: 'bb-spaces', historicalBasis: 'n/a' },
  architecture_studio: { generatorId: 'architecture_studio', family: 'business-brands', subfamily: 'bb-spaces', historicalBasis: 'n/a', statusNote: 'Studios de conception & design architectural (distinct de architect_firm).' },
  architect_firm: { generatorId: 'architect_firm', family: 'business-brands', subfamily: 'bb-spaces', historicalBasis: 'n/a', statusNote: 'Cabinets d’architecture institutionnels & maîtrise d’œuvre.' },
  interior_decor: { generatorId: 'interior_decor', family: 'business-brands', subfamily: 'bb-spaces', historicalBasis: 'n/a' },
  coworking_space: {
    generatorId: 'coworking_space',
    family: 'business-brands',
    subfamily: 'bb-spaces',
    nameFr: 'Espaces Coworking & Hubs Corporate',
    nameEn: 'Corporate Coworking & Business Hubs',
    historicalBasis: 'n/a',
    statusNote: 'Désambiguïsé vs creative_coworking : bureaux pros/corporate (pool à diversifier).',
  },
  creative_coworking: {
    generatorId: 'creative_coworking',
    family: 'business-brands',
    subfamily: 'bb-spaces',
    nameFr: 'Tiers-Lieux & Ateliers Partagés Créatifs',
    nameEn: 'Creative Coworking & Maker Spaces',
    historicalBasis: 'n/a',
    statusNote: 'Désambiguïsé vs coworking_space : studios d’artistes, makers et tiers-lieux (pool à diversifier).',
  },
  marketing_agency: { generatorId: 'marketing_agency', family: 'business-brands', subfamily: 'bb-services', historicalBasis: 'n/a' },
  event: { generatorId: 'event', family: 'business-brands', subfamily: 'bb-services', historicalBasis: 'n/a', statusNote: 'Événements, sommets et conférences pros (distinct de festival_event).' },
  wedding_planner: { generatorId: 'wedding_planner', family: 'business-brands', subfamily: 'bb-services', historicalBasis: 'n/a' },
  charity_ngo: { generatorId: 'charity_ngo', family: 'business-brands', subfamily: 'bb-services', historicalBasis: 'n/a' },
  local_association: { generatorId: 'local_association', family: 'business-brands', subfamily: 'bb-services', historicalBasis: 'n/a' },
  eco_initiative: { generatorId: 'eco_initiative', family: 'business-brands', subfamily: 'bb-services', historicalBasis: 'n/a' },
  green_energy_corp: { generatorId: 'green_energy_corp', family: 'business-brands', subfamily: 'bb-services', historicalBasis: 'n/a' },
  educational_project: { generatorId: 'educational_project', family: 'business-brands', subfamily: 'bb-services', historicalBasis: 'n/a' },
  online_course: { generatorId: 'online_course', family: 'business-brands', subfamily: 'bb-services', historicalBasis: 'n/a' },
  sprint_ritual: { generatorId: 'sprint_ritual', family: 'business-brands', subfamily: 'bb-services', historicalBasis: 'n/a' },
  ted_talk_theme: { generatorId: 'ted_talk_theme', family: 'business-brands', subfamily: 'bb-services', historicalBasis: 'n/a' },
  project: { generatorId: 'project', family: 'business-brands', subfamily: 'bb-services', historicalBasis: 'n/a' },

  // === 25. gastronomy-hospitality ===
  restaurant: { generatorId: 'restaurant', family: 'gastronomy-hospitality', subfamily: 'gh-restaurants', historicalBasis: 'n/a' },
  food_truck: { generatorId: 'food_truck', family: 'gastronomy-hospitality', subfamily: 'gh-restaurants', historicalBasis: 'n/a' },
  bakery: { generatorId: 'bakery', family: 'gastronomy-hospitality', subfamily: 'gh-bakery-cafe', historicalBasis: 'n/a', statusNote: 'Boulangeries de quartier généralistes (distinct de artisanal_bakery).' },
  artisanal_bakery: { generatorId: 'artisanal_bakery', family: 'gastronomy-hospitality', subfamily: 'gh-bakery-cafe', historicalBasis: 'n/a', statusNote: 'Fournils au levain et pains de spécialité.' },
  coffee_shop: { generatorId: 'coffee_shop', family: 'gastronomy-hospitality', subfamily: 'gh-bakery-cafe', historicalBasis: 'n/a', statusNote: 'Cafés conviviaux et salons de thé (distinct de specialty_coffee).' },
  specialty_coffee: { generatorId: 'specialty_coffee', family: 'gastronomy-hospitality', subfamily: 'gh-bakery-cafe', historicalBasis: 'n/a', statusNote: 'Torréfacteurs de spécialité et micro-lots.' },
  microbrewery_craft: { generatorId: 'microbrewery_craft', family: 'gastronomy-hospitality', subfamily: 'gh-drinks', historicalBasis: 'n/a' },
  cocktail_lounge: { generatorId: 'cocktail_lounge', family: 'gastronomy-hospitality', subfamily: 'gh-drinks', historicalBasis: 'n/a' },
  culinary: { generatorId: 'culinary', family: 'gastronomy-hospitality', subfamily: 'gh-dishes', historicalBasis: 'n/a' },
  hotel_name: { generatorId: 'hotel_name', family: 'gastronomy-hospitality', subfamily: 'gh-hotels', historicalBasis: 'n/a' },
  exotic_resort: { generatorId: 'exotic_resort', family: 'gastronomy-hospitality', subfamily: 'gh-hotels', historicalBasis: 'n/a' },
  travel_agency: { generatorId: 'travel_agency', family: 'gastronomy-hospitality', subfamily: 'gh-hotels', historicalBasis: 'n/a' },
  wellness_spa: { generatorId: 'wellness_spa', family: 'gastronomy-hospitality', subfamily: 'gh-hotels', historicalBasis: 'n/a' },
  fitness_studio: { generatorId: 'fitness_studio', family: 'gastronomy-hospitality', subfamily: 'gh-hotels', historicalBasis: 'n/a' },

  // === 26. arts-media-music ===
  book: { generatorId: 'book', family: 'arts-media-music', subfamily: 'am-literature', historicalBasis: 'n/a' },
  novel_series: { generatorId: 'novel_series', family: 'arts-media-music', subfamily: 'am-literature', historicalBasis: 'n/a' },
  publishing_house: { generatorId: 'publishing_house', family: 'arts-media-music', subfamily: 'am-literature', historicalBasis: 'n/a' },
  literary_magazine: { generatorId: 'literary_magazine', family: 'arts-media-music', subfamily: 'am-literature', historicalBasis: 'n/a' },
  band_name: { generatorId: 'band_name', family: 'arts-media-music', subfamily: 'am-music', historicalBasis: 'n/a' },
  album_title: { generatorId: 'album_title', family: 'arts-media-music', subfamily: 'am-music', historicalBasis: 'n/a' },
  song_title: { generatorId: 'song_title', family: 'arts-media-music', subfamily: 'am-music', historicalBasis: 'n/a' },
  indie_music_label: { generatorId: 'indie_music_label', family: 'arts-media-music', subfamily: 'am-music', historicalBasis: 'n/a' },
  experimental_cinema: { generatorId: 'experimental_cinema', family: 'arts-media-music', subfamily: 'am-video-audio', historicalBasis: 'n/a' },
  youtube: { generatorId: 'youtube', family: 'arts-media-music', subfamily: 'am-video-audio', historicalBasis: 'n/a', statusNote: 'Chaînes YouTube généralistes et formats éducatifs.' },
  streaming_channel: { generatorId: 'streaming_channel', family: 'arts-media-music', subfamily: 'am-video-audio', historicalBasis: 'n/a', statusNote: 'Chaînes Twitch/live et streaming interactif.' },
  podcast: { generatorId: 'podcast', family: 'arts-media-music', subfamily: 'am-video-audio', historicalBasis: 'n/a' },
  webradio_station: { generatorId: 'webradio_station', family: 'arts-media-music', subfamily: 'am-video-audio', historicalBasis: 'n/a' },
  newsletter: { generatorId: 'newsletter', family: 'arts-media-music', subfamily: 'am-video-audio', historicalBasis: 'n/a' },
  blog_name: { generatorId: 'blog_name', family: 'arts-media-music', subfamily: 'am-video-audio', historicalBasis: 'n/a' },
  personal_portfolio: { generatorId: 'personal_portfolio', family: 'arts-media-music', subfamily: 'am-video-audio', historicalBasis: 'n/a' },
  photo_studio: { generatorId: 'photo_studio', family: 'arts-media-music', subfamily: 'am-visual', historicalBasis: 'n/a' },
  creative_workshop: { generatorId: 'creative_workshop', family: 'arts-media-music', subfamily: 'am-visual', historicalBasis: 'n/a' },
  festival_event: { generatorId: 'festival_event', family: 'arts-media-music', subfamily: 'am-visual', historicalBasis: 'n/a', statusNote: 'Festivals culturels, musique et arts (distinct de event).' },
  sports_team: { generatorId: 'sports_team', family: 'arts-media-music', subfamily: 'am-sports-games', historicalBasis: 'n/a' },
  board_game: { generatorId: 'board_game', family: 'arts-media-music', subfamily: 'am-sports-games', historicalBasis: 'n/a', statusNote: 'Jeux de société familiaux & party games.' },
  boardgame_title: { generatorId: 'boardgame_title', family: 'arts-media-music', subfamily: 'am-sports-games', historicalBasis: 'n/a', statusNote: 'Titres de jeux de plateau stratégiques & eurogames.' },
  educational_escape_game: { generatorId: 'educational_escape_game', family: 'arts-media-music', subfamily: 'am-sports-games', historicalBasis: 'n/a' },

  // === 27. tech-ai-science ===
  framework: { generatorId: 'framework', family: 'tech-ai-science', subfamily: 'ts-software', historicalBasis: 'n/a' },
  software_tool: { generatorId: 'software_tool', family: 'tech-ai-science', subfamily: 'ts-software', historicalBasis: 'n/a' },
  browser_extension: { generatorId: 'browser_extension', family: 'tech-ai-science', subfamily: 'ts-software', historicalBasis: 'n/a' },
  code_library: { generatorId: 'code_library', family: 'tech-ai-science', subfamily: 'ts-software', historicalBasis: 'n/a' },
  api_service: { generatorId: 'api_service', family: 'tech-ai-science', subfamily: 'ts-software', historicalBasis: 'n/a' },
  opensource_project: {
    generatorId: 'opensource_project',
    family: 'tech-ai-science',
    subfamily: 'ts-software',
    nameFr: 'Projets & Dépôts Open Source (CLI & Outils)',
    nameEn: 'Open Source Projects & CLI Repos',
    historicalBasis: 'n/a',
    statusNote: 'Désambiguïsé vs open_source_framework : outils CLI/dépôts communautaires (pool à diversifier).',
  },
  open_source_framework: {
    generatorId: 'open_source_framework',
    family: 'tech-ai-science',
    subfamily: 'ts-software',
    nameFr: 'Frameworks & Architectures Open Source',
    nameEn: 'Open Source Frameworks & Architectures',
    historicalBasis: 'n/a',
    statusNote: 'Désambiguïsé vs opensource_project : cadres logiciels & SDK structurants (pool à diversifier).',
  },
  hackathon_team: { generatorId: 'hackathon_team', family: 'tech-ai-science', subfamily: 'ts-software', historicalBasis: 'n/a' },
  server_cluster: { generatorId: 'server_cluster', family: 'tech-ai-science', subfamily: 'ts-infra', historicalBasis: 'n/a' },
  os_system: { generatorId: 'os_system', family: 'tech-ai-science', subfamily: 'ts-infra', historicalBasis: 'n/a' },
  database_engine: { generatorId: 'database_engine', family: 'tech-ai-science', subfamily: 'ts-infra', historicalBasis: 'n/a' },
  cloud_platform: { generatorId: 'cloud_platform', family: 'tech-ai-science', subfamily: 'ts-infra', historicalBasis: 'n/a' },
  ai_bot: { generatorId: 'ai_bot', family: 'tech-ai-science', subfamily: 'ts-ai', historicalBasis: 'n/a' },
  ai_agent_workflow: { generatorId: 'ai_agent_workflow', family: 'tech-ai-science', subfamily: 'ts-ai', historicalBasis: 'n/a' },
  deep_learning_model: { generatorId: 'deep_learning_model', family: 'tech-ai-science', subfamily: 'ts-ai', historicalBasis: 'n/a' },
  cyber_lab: { generatorId: 'cyber_lab', family: 'tech-ai-science', subfamily: 'ts-cyber', historicalBasis: 'n/a' },
  cryptographic_protocol: { generatorId: 'cryptographic_protocol', family: 'tech-ai-science', subfamily: 'ts-cyber', historicalBasis: 'n/a' },
  math_app: { generatorId: 'math_app', family: 'tech-ai-science', subfamily: 'ts-maths', historicalBasis: 'n/a' },
  math_puzzle: { generatorId: 'math_puzzle', family: 'tech-ai-science', subfamily: 'ts-maths', historicalBasis: 'n/a' },
  fictional_theorem: { generatorId: 'fictional_theorem', family: 'tech-ai-science', subfamily: 'ts-maths', historicalBasis: 'pure_fiction' },
  geometric_object: { generatorId: 'geometric_object', family: 'tech-ai-science', subfamily: 'ts-maths', historicalBasis: 'n/a' },
  fractal_pattern: { generatorId: 'fractal_pattern', family: 'tech-ai-science', subfamily: 'ts-maths', historicalBasis: 'n/a' },
  number_system: { generatorId: 'number_system', family: 'tech-ai-science', subfamily: 'ts-maths', historicalBasis: 'pure_fiction' },
  math_olympiad_team: { generatorId: 'math_olympiad_team', family: 'tech-ai-science', subfamily: 'ts-maths', historicalBasis: 'n/a' },
  study_group: { generatorId: 'study_group', family: 'tech-ai-science', subfamily: 'ts-maths', historicalBasis: 'n/a' },
  scientific_model: { generatorId: 'scientific_model', family: 'tech-ai-science', subfamily: 'ts-science', historicalBasis: 'n/a' },
  science_popularization: { generatorId: 'science_popularization', family: 'tech-ai-science', subfamily: 'ts-science', historicalBasis: 'n/a' },
  research_project: { generatorId: 'research_project', family: 'tech-ai-science', subfamily: 'ts-science', historicalBasis: 'n/a' },
  quantum_particle: { generatorId: 'quantum_particle', family: 'tech-ai-science', subfamily: 'ts-science', historicalBasis: 'pure_fiction' },
  space_telescope: { generatorId: 'space_telescope', family: 'tech-ai-science', subfamily: 'ts-science', historicalBasis: 'n/a' },
  scientific_expedition: { generatorId: 'scientific_expedition', family: 'tech-ai-science', subfamily: 'ts-science', historicalBasis: 'n/a' },

  // === 28. conceptual-niches ===
  calendar_era: { generatorId: 'calendar_era', family: 'conceptual-niches', subfamily: 'cn-systems', historicalBasis: 'pure_fiction' },
};
