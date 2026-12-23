import { CatalogFamilyId } from './catalogTypes';

export interface CatalogFamilyManifestEntry {
  familyId: CatalogFamilyId;
  total: number;
  existing: number;
  toImprove: number;
  toDevelop: number;
  subfamilyCounts: Record<string, number>;
}

export const CATALOG_MANIFEST = {
  version: '1.0.0',
  familyCount: 40,
  subfamilyCount: 224,
  totalCategories: 3500,
  activeTotal: 3500,
  dedicatedStudioCount: 234,
  instantEngineCount: 3266,
  officialLanguagesCount: 16,
  existingCount: 42,
  toImproveCount: 192,
  toDevelopCount: 3266,
  families: [
  {
    "familyId": "fantasy-high",
    "total": 120,
    "existing": 1,
    "toImprove": 0,
    "toDevelop": 119,
    "subfamilyCounts": {
      "ff-classic-epic": 21,
      "ff-dark-grim": 20,
      "ff-cultural": 20,
      "ff-elemental-fairy": 20,
      "ff-urban-modern": 20,
      "ff-hybrid": 19
    }
  },
  {
    "familyId": "mythology",
    "total": 140,
    "existing": 0,
    "toImprove": 2,
    "toDevelop": 138,
    "subfamilyCounts": {
      "my-mediterranean": 27,
      "my-northern-europe": 27,
      "my-east-asia": 24,
      "my-africa": 20,
      "my-americas": 22,
      "my-oceania-doc": 20
    }
  },
  {
    "familyId": "fantastic-creatures",
    "total": 115,
    "existing": 0,
    "toImprove": 9,
    "toDevelop": 106,
    "subfamilyCounts": {
      "fc-hybrid": 20,
      "fc-elemental-spirit": 19,
      "fc-winged": 19,
      "fc-biomes-morph": 19,
      "fc-celestial-infernal": 19,
      "fc-titans": 19
    }
  },
  {
    "familyId": "dragons",
    "total": 105,
    "existing": 1,
    "toImprove": 0,
    "toDevelop": 104,
    "subfamilyCounts": {
      "dr-ancient-royal": 18,
      "dr-elements": 18,
      "dr-aquatic-sky": 17,
      "dr-eastern-spirit": 17,
      "dr-cosmic-shadow": 17,
      "dr-morphs": 18
    }
  },
  {
    "familyId": "gaming-esport",
    "total": 110,
    "existing": 4,
    "toImprove": 12,
    "toDevelop": 94,
    "subfamilyCounts": {
      "gm-handles": 19,
      "gm-genres": 18,
      "gm-mmo": 21,
      "gm-studios": 17,
      "gm-teams": 17,
      "gm-retro-tcg": 18
    }
  },
  {
    "familyId": "anime-manga",
    "total": 105,
    "existing": 1,
    "toImprove": 8,
    "toDevelop": 96,
    "subfamilyCounts": {
      "an-archetypes": 20,
      "an-genres": 18,
      "an-schools-clans": 18,
      "an-techniques": 17,
      "an-warriors": 16,
      "an-supernatural": 16
    }
  },
  {
    "familyId": "scifi-punk",
    "total": 110,
    "existing": 4,
    "toImprove": 11,
    "toDevelop": 95,
    "subfamilyCounts": {
      "sf-transhuman": 17,
      "sf-mecha-tech": 20,
      "sf-cyber": 20,
      "sf-punk-variants": 19,
      "sf-synth": 17,
      "sf-dystopia": 17
    }
  },
  {
    "familyId": "space-cosmos",
    "total": 95,
    "existing": 2,
    "toImprove": 9,
    "toDevelop": 84,
    "subfamilyCounts": {
      "sp-planets": 16,
      "sp-ships": 17,
      "sp-aliens": 15,
      "sp-opera": 15,
      "sp-stations": 17,
      "sp-bodies": 15
    }
  },
  {
    "familyId": "rpg-tabletop",
    "total": 100,
    "existing": 4,
    "toImprove": 3,
    "toDevelop": 93,
    "subfamilyCounts": {
      "rp-classes": 17,
      "rp-npcs": 19,
      "rp-taverns": 16,
      "rp-dungeons": 16,
      "rp-quests": 17,
      "rp-systems": 15
    }
  },
  {
    "familyId": "medieval-feudal",
    "total": 85,
    "existing": 0,
    "toImprove": 2,
    "toDevelop": 83,
    "subfamilyCounts": {
      "md-knights": 18,
      "md-life": 17,
      "md-nobles": 17,
      "md-castles": 17,
      "md-orders": 16
    }
  },
  {
    "familyId": "horror-gothic",
    "total": 100,
    "existing": 1,
    "toImprove": 2,
    "toDevelop": 97,
    "subfamilyCounts": {
      "hg-vampires": 18,
      "hg-places": 18,
      "hg-lycans": 16,
      "hg-ghosts": 16,
      "hg-cosmic": 16,
      "hg-academia": 16
    }
  },
  {
    "familyId": "magic-arcane",
    "total": 95,
    "existing": 2,
    "toImprove": 6,
    "toDevelop": 87,
    "subfamilyCounts": {
      "ma-casters": 16,
      "ma-spells": 16,
      "ma-witches-druids": 16,
      "ma-alchemy-necro": 17,
      "ma-academies": 15,
      "ma-planes": 15
    }
  },
  {
    "familyId": "kingdoms-polities",
    "total": 85,
    "existing": 1,
    "toImprove": 4,
    "toDevelop": 80,
    "subfamilyCounts": {
      "kp-monarchies": 17,
      "kp-extreme": 17,
      "kp-ancestral": 19,
      "kp-cities": 16,
      "kp-galactic": 16
    }
  },
  {
    "familyId": "warriors-combat",
    "total": 85,
    "existing": 1,
    "toImprove": 1,
    "toDevelop": 83,
    "subfamilyCounts": {
      "wc-frontline": 18,
      "wc-ranged": 17,
      "wc-oath": 16,
      "wc-stealth": 17,
      "wc-special": 17
    }
  },
  {
    "familyId": "peoples-races",
    "total": 95,
    "existing": 1,
    "toImprove": 0,
    "toDevelop": 94,
    "subfamilyCounts": {
      "pr-elves": 20,
      "pr-stout": 19,
      "pr-greenskins": 19,
      "pr-fae-sea": 18,
      "pr-exotic": 19
    }
  },
  {
    "familyId": "nature-elements",
    "total": 95,
    "existing": 0,
    "toImprove": 14,
    "toDevelop": 81,
    "subfamilyCounts": {
      "ne-elements": 18,
      "ne-flora": 21,
      "ne-sanctuaries": 18,
      "ne-land": 20,
      "ne-water-ice": 18
    }
  },
  {
    "familyId": "animals-companions",
    "total": 80,
    "existing": 1,
    "toImprove": 3,
    "toDevelop": 76,
    "subfamilyCounts": {
      "ac-pets": 17,
      "ac-marine-arctic": 17,
      "ac-wild": 16,
      "ac-familiars": 15,
      "ac-prehistoric": 15
    }
  },
  {
    "familyId": "pirates-oceans",
    "total": 80,
    "existing": 0,
    "toImprove": 3,
    "toDevelop": 77,
    "subfamilyCounts": {
      "po-pirates": 17,
      "po-abyss": 16,
      "po-islands": 16,
      "po-ships": 16,
      "po-treasures": 15
    }
  },
  {
    "familyId": "history-civilizations",
    "total": 95,
    "existing": 0,
    "toImprove": 1,
    "toDevelop": 94,
    "subfamilyCounts": {
      "hc-antiquity": 20,
      "hc-near-east": 19,
      "hc-north-asia": 19,
      "hc-africa-americas": 18,
      "hc-modern-early": 19
    }
  },
  {
    "familyId": "human-identities",
    "total": 85,
    "existing": 1,
    "toImprove": 1,
    "toDevelop": 83,
    "subfamilyCounts": {
      "hi-given": 18,
      "hi-fiction": 18,
      "hi-surnames": 17,
      "hi-noble": 16,
      "hi-world": 16
    }
  },
  {
    "familyId": "places-geography",
    "total": 95,
    "existing": 1,
    "toImprove": 1,
    "toDevelop": 93,
    "subfamilyCounts": {
      "pg-urban": 20,
      "pg-citadels": 20,
      "pg-macro": 18,
      "pg-relief": 18,
      "pg-sacred": 19
    }
  },
  {
    "familyId": "clans-organizations",
    "total": 85,
    "existing": 1,
    "toImprove": 6,
    "toDevelop": 78,
    "subfamilyCounts": {
      "co-guilds": 18,
      "co-alliances": 17,
      "co-clans": 17,
      "co-secret": 16,
      "co-military": 17
    }
  },
  {
    "familyId": "objects-artifacts",
    "total": 90,
    "existing": 1,
    "toImprove": 3,
    "toDevelop": 86,
    "subfamilyCounts": {
      "oa-weapons": 19,
      "oa-relics": 19,
      "oa-armor": 18,
      "oa-jewelry": 17,
      "oa-staves-tech": 17
    }
  },
  {
    "familyId": "business-brands",
    "total": 95,
    "existing": 10,
    "toImprove": 26,
    "toDevelop": 59,
    "subfamilyCounts": {
      "bb-core": 17,
      "bb-startups": 20,
      "bb-services": 24,
      "bb-fashion": 17,
      "bb-spaces": 17
    }
  },
  {
    "familyId": "gastronomy-hospitality",
    "total": 75,
    "existing": 2,
    "toImprove": 12,
    "toDevelop": 61,
    "subfamilyCounts": {
      "gh-dishes": 13,
      "gh-restaurants": 15,
      "gh-bakery-cafe": 16,
      "gh-hotels": 17,
      "gh-drinks": 14
    }
  },
  {
    "familyId": "arts-media-music",
    "total": 90,
    "existing": 0,
    "toImprove": 23,
    "toDevelop": 67,
    "subfamilyCounts": {
      "am-literature": 18,
      "am-video-audio": 21,
      "am-visual": 16,
      "am-music": 18,
      "am-sports-games": 17
    }
  },
  {
    "familyId": "tech-ai-science",
    "total": 105,
    "existing": 2,
    "toImprove": 29,
    "toDevelop": 74,
    "subfamilyCounts": {
      "ts-software": 20,
      "ts-ai": 16,
      "ts-infra": 16,
      "ts-cyber": 14,
      "ts-maths": 20,
      "ts-science": 19
    }
  },
  {
    "familyId": "conceptual-niches",
    "total": 85,
    "existing": 0,
    "toImprove": 1,
    "toDevelop": 84,
    "subfamilyCounts": {
      "cn-systems": 18,
      "cn-micro-weird": 17,
      "cn-time": 17,
      "cn-living": 17,
      "cn-artistic": 16
    }
  },
  {
    "familyId": "world-cultures",
    "total": 75,
    "existing": 0,
    "toImprove": 0,
    "toDevelop": 75,
    "subfamilyCounts": {
      "wcu-africa": 16,
      "wcu-europe": 16,
      "wcu-asia": 15,
      "wcu-americas": 7,
      "wcu-oceania": 7,
      "wcu-inspired": 14
    }
  },
  {
    "familyId": "languages-scripts",
    "total": 65,
    "existing": 0,
    "toImprove": 0,
    "toDevelop": 65,
    "subfamilyCounts": {
      "ls-scripts": 14,
      "ls-families": 6,
      "ls-onomastics": 13,
      "ls-dialects": 6,
      "ls-conlangs": 13,
      "ls-rhetoric": 13
    }
  },
  {
    "familyId": "cinema-series-tv",
    "total": 75,
    "existing": 0,
    "toImprove": 0,
    "toDevelop": 75,
    "subfamilyCounts": {
      "cs-films": 15,
      "cs-series": 16,
      "cs-docs": 15,
      "cs-studios": 15,
      "cs-festivals": 7,
      "cs-roles": 7
    }
  },
  {
    "familyId": "architecture-monuments",
    "total": 60,
    "existing": 0,
    "toImprove": 0,
    "toDevelop": 60,
    "subfamilyCounts": {
      "arc-styles": 6,
      "arc-monuments": 12,
      "arc-housing": 12,
      "arc-urban": 12,
      "arc-firms": 12,
      "arc-interiors": 6
    }
  },
  {
    "familyId": "professions-crafts",
    "total": 60,
    "existing": 0,
    "toImprove": 0,
    "toDevelop": 60,
    "subfamilyCounts": {
      "pc-wood-metal": 12,
      "pc-textile": 12,
      "pc-paper": 12,
      "pc-modern-trades": 6,
      "pc-services": 12,
      "pc-heritage": 6
    }
  },
  {
    "familyId": "vehicles-transport",
    "total": 60,
    "existing": 0,
    "toImprove": 0,
    "toDevelop": 60,
    "subfamilyCounts": {
      "vt-auto": 12,
      "vt-moto-bike": 12,
      "vt-rail": 12,
      "vt-air": 12,
      "vt-maritime": 6,
      "vt-logistics": 6
    }
  },
  {
    "familyId": "fashion-beauty-luxury",
    "total": 65,
    "existing": 0,
    "toImprove": 0,
    "toDevelop": 65,
    "subfamilyCounts": {
      "fb-couture": 14,
      "fb-street": 6,
      "fb-perfume": 13,
      "fb-skincare": 13,
      "fb-jewelry": 13,
      "fb-world": 6
    }
  },
  {
    "familyId": "sports-competitions",
    "total": 75,
    "existing": 0,
    "toImprove": 0,
    "toDevelop": 75,
    "subfamilyCounts": {
      "sc-ball": 15,
      "sc-combat": 8,
      "sc-endurance": 15,
      "sc-water-winter": 15,
      "sc-racket": 7,
      "sc-venues": 15
    }
  },
  {
    "familyId": "music-genres-instruments",
    "total": 75,
    "existing": 0,
    "toImprove": 0,
    "toDevelop": 75,
    "subfamilyCounts": {
      "mg-global": 18,
      "mg-modern": 19,
      "mg-classical": 10,
      "mg-instruments": 10,
      "mg-festivals": 9,
      "mg-audio": 9
    }
  },
  {
    "familyId": "health-wellness-medicine",
    "total": 65,
    "existing": 0,
    "toImprove": 0,
    "toDevelop": 65,
    "subfamilyCounts": {
      "hw-clinics": 7,
      "hw-spa": 13,
      "hw-mind": 13,
      "hw-herbs": 13,
      "hw-nutrition": 13,
      "hw-healthtech": 6
    }
  },
  {
    "familyId": "education-academia",
    "total": 65,
    "existing": 0,
    "toImprove": 0,
    "toDevelop": 65,
    "subfamilyCounts": {
      "ea-schools": 7,
      "ea-edtech": 13,
      "ea-libraries": 13,
      "ea-museums": 13,
      "ea-research": 13,
      "ea-youth": 6
    }
  },
  {
    "familyId": "society-events-celebrations",
    "total": 60,
    "existing": 0,
    "toImprove": 0,
    "toDevelop": 60,
    "subfamilyCounts": {
      "se-seasons": 12,
      "se-weddings": 6,
      "se-civic": 12,
      "se-clubs": 12,
      "se-markets": 12,
      "se-world-days": 6
    }
  }
] as readonly CatalogFamilyManifestEntry[],
} as const;
