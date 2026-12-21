import { GeneratorId } from '../../src/types';
import { CatalogFamilyId, CatalogPriority, HistoricalBasis } from '../../src/data/catalog/catalogTypes';
import { CategorySeed, NameTypeCode } from './seedTypes';

interface Lens {
  fr: string;
  en: string;
  ctxFr: string;
  ctxEn: string;
  hist?: HistoricalBasis;
}

interface Archetype {
  sub: string;
  fr: string;
  en: string;
  actFr: string;
  actEn: string;
  t: NameTypeCode;
  prio?: CatalogPriority;
  hist?: HistoricalBasis;
  near?: GeneratorId;
}

/** 26 global cultural, regional, and heritage lenses interleaved across every continent. */
const WORLD_REGIONS: readonly Lens[] = [
  { fr: 'Nordiques & Fjords', en: 'Nordic & Fjord', ctxFr: 'inspiré des littoraux nordiques', ctxEn: 'inspired by northern fjords' },
  { fr: 'Japonais & Archipel', en: 'Japanese Archipelago', ctxFr: 'inspiré des îles et saisons japonaises', ctxEn: 'inspired by Japanese islands and seasons' },
  { fr: 'Sahéliens & Ouest-Africains', en: 'Sahelian & West African', ctxFr: 'inspiré du Sahel et du fleuve Niger', ctxEn: 'inspired by Sahelian traditions' },
  { fr: 'Méditerranéens', en: 'Mediterranean', ctxFr: 'tourné vers les rives méditerranéennes', ctxEn: 'shaped by Mediterranean coasts' },
  { fr: 'Indiens & Dravidiens', en: 'Indian & Dravidian', ctxFr: 'nourri par les traditions du sous-continent', ctxEn: 'rooted in South Asian heritage' },
  { fr: 'Mésoaméricains', en: 'Mesoamerican', ctxFr: 'inspiré des cités de jade et de maïs', ctxEn: 'evoking jade and temple cities' },
  { fr: 'Maghrébins & Amazighs', en: 'Maghrebi & Amazigh', ctxFr: 'puise dans l’Atlas et les oasis', ctxEn: 'rooted in Atlas and oasis heritage' },
  { fr: 'Polynésiens & Pacifique', en: 'Polynesian & Pacific', ctxFr: 'orienté par les étoiles et lagons du Pacifique', ctxEn: 'guided by Pacific star-paths' },
  { fr: 'Chinois & Impériaux', en: 'Chinese & Imperial', ctxFr: 'modelé par les dynasties de l’Empire du Milieu', ctxEn: 'shaped by imperial Chinese aesthetics' },
  { fr: 'Celtiques & Gaëls', en: 'Celtic & Gaelic', ctxFr: 'ancré dans les landes celtiques', ctxEn: 'rooted in Celtic highlands' },
  { fr: 'Perses & Iraniens', en: 'Persian & Iranian', ctxFr: 'inspiré des jardins et cours persanes', ctxEn: 'echoing Persian courts and gardens' },
  { fr: 'Andins & Altiplano', en: 'Andean & Altiplano', ctxFr: 'ancré sur les terrasses des Andes', ctxEn: 'set across high Andean terraces' },
  { fr: 'Éthiopiens & Nubiens', en: 'Ethiopian & Nubian', ctxFr: 'issu des hauts plateaux et du Nil', ctxEn: 'inspired by Nile and highland lore' },
  { fr: 'Coréens & Joseon', en: 'Korean & Joseon', ctxFr: 'ancré dans les cours et montagnes coréennes', ctxEn: 'evoking Korean mountain courts' },
  { fr: 'Slaves & Carpates', en: 'Slavic & Carpathian', ctxFr: 'issu des forêts slaves', ctxEn: 'drawn from Carpathian forests' },
  { fr: 'Asie du Sud-Est', en: 'Southeast Asian', ctxFr: 'nourri par les archipels et moussons d’Asie du Sud-Est', ctxEn: 'inspired by monsoon archipelagos' },
  { fr: 'Caribéens & Créoles', en: 'Caribbean & Creole', ctxFr: 'rythmé par les alizés et métissages caribéens', ctxEn: 'shaped by Caribbean trade winds' },
  { fr: 'Afrique Australe', en: 'Southern African', ctxFr: 'ancré dans la savane australe', ctxEn: 'drawn from southern African landscapes' },
  { fr: 'Mésopotamiens', en: 'Mesopotamian', ctxFr: 'inspiré des cités du Tigre et de l’Euphrate', ctxEn: 'echoing ancient river kingdoms' },
  { fr: 'Anatoliens & Caucasiens', en: 'Anatolian & Caucasian', ctxFr: 'situé aux carrefours d’Anatolie et du Caucase', ctxEn: 'evoking Anatolian and Caucasian crossroads' },
  { fr: 'Himalayens & Tibétains', en: 'Himalayan & Tibetan', ctxFr: 'inspiré des hauts sommets himalayens', ctxEn: 'inspired by Himalayan peaks' },
  { fr: 'Steppes & Nomades', en: 'Steppe & Nomadic', ctxFr: 'lié aux cavaliers des grandes steppes', ctxEn: 'echoing great steppe nomads' },
  { fr: 'Aborigènes & Océanie', en: 'Oceanic & Outback', ctxFr: 'inspiré des terres anciennes d’Océanie', ctxEn: 'inspired by ancient Oceanic lands' },
  { fr: 'Amazoniens & Fluviaux', en: 'Amazonian & Riverine', ctxFr: 'plongé dans la canopée amazonienne', ctxEn: 'immersed in equatorial river canopy' },
  { fr: 'Balkans & Adriatique', en: 'Balkan & Adriatic', ctxFr: 'marqué par les reliefs balkaniques', ctxEn: 'evoking Balkan ridges' },
  { fr: 'Arctiques & Boréaux', en: 'Arctic & Boreal', ctxFr: 'façonné par la toundra et les aurores boréales', ctxEn: 'forged by tundra and polar skies' },
];

/** 16 creative tone & era lenses for fantasy, sci-fi, horror, RPG, and conceptual families. */
const FICTION_TONES: readonly Lens[] = [
  { fr: 'Solaires & Lumineux', en: 'Solar & Luminous', ctxFr: 'aux accents radieux et héroïques', ctxEn: 'with radiant heroic cadence' },
  { fr: 'Crépusculaires', en: 'Twilight & Dusk', ctxFr: 'd’ambiance mélancolique et voilée', ctxEn: 'in veiled dusk atmosphere' },
  { fr: 'Abysseaux & Brumeux', en: 'Abyssal & Mistborn', ctxFr: 'enveloppés de brume et de mystère', ctxEn: 'wrapped in deep mist and mystery' },
  { fr: 'Célestes & Astraux', en: 'Celestial & Astral', ctxFr: 'tournés vers les constellations', ctxEn: 'tuned to starlit constellations' },
  { fr: 'Minéraux & Souterrains', en: 'Mineral & Subterranean', ctxFr: 'taillés pour les galeries de pierre', ctxEn: 'carved for deep stone caverns' },
  { fr: 'Sylvestres & Anciens', en: 'Sylvan & Ancient', ctxFr: 'issus des futaies millénaires', ctxEn: 'born in primeval groves' },
  { fr: 'Volcaniques & Forgés', en: 'Volcanic & Forged', ctxFr: 'trempés dans la lave et le fer', ctxEn: 'tempered in lava and iron' },
  { fr: 'Glaciaires & Boréaux', en: 'Glacial & Frostbound', ctxFr: 'sculptés dans le givre et la banquise', ctxEn: 'sculpted from eternal frost' },
  { fr: 'Désertiques & Dorés', en: 'Desert & Gilded', ctxFr: 'portés par les vents de sable chaud', ctxEn: 'carried by golden desert winds' },
  { fr: 'Maritimes & Salins', en: 'Maritime & Saltworn', ctxFr: 'battus par les embruns du large', ctxEn: 'weathered by ocean spray' },
  { fr: 'Royaux & Solennels', en: 'Royal & Ceremonial', ctxFr: 'destinés aux cours souveraines', ctxEn: 'fit for sovereign courts' },
  { fr: 'Runiques & Arcaniques', en: 'Runic & Arcane', ctxFr: 'gravés de symboles mystiques', ctxEn: 'inscribed with arcane sigils' },
  { fr: 'Mécaniques & Laiton', en: 'Clockwork & Brass', ctxFr: 'rythmés d’engrenages et de vapeur', ctxEn: 'driven by gears and brass' },
  { fr: 'Oniriques & Éthérés', en: 'Dreamlike & Ethereal', ctxFr: 'flottant aux confins des songes', ctxEn: 'drifting at the edge of dreams' },
  { fr: 'Sauvages & Primaux', en: 'Primal & Untamed', ctxFr: 'animés d’une énergie brute', ctxEn: 'charged with raw primal energy' },
  { fr: 'Érudits & Archivistiques', en: 'Scholarly & Archival', ctxFr: 'conservés dans les grimoires savants', ctxEn: 'preserved in archival codices' },
];

/** 16 positioning & style lenses for modern business, tech, fashion, health, transport, sports & education. */
const MODERN_STYLES: readonly Lens[] = [
  { fr: 'Minimalistes & Épurés', en: 'Minimalist & Clean', ctxFr: 'au positionnement sobre et lisible', ctxEn: 'with crisp minimalist clarity' },
  { fr: 'Premium & Prestige', en: 'Premium & Prestige', ctxFr: 'pensés pour le haut de gamme', ctxEn: 'positioned for luxury audiences' },
  { fr: 'Écologiques & Durables', en: 'Eco & Sustainable', ctxFr: 'engagés dans la transition durable', ctxEn: 'built around sustainability' },
  { fr: 'Artisanaux & Locaux', en: 'Artisan & Local', ctxFr: 'valorisant le circuit court et le geste', ctxEn: 'championing local craft heritage' },
  { fr: 'Technologiques & Agiles', en: 'Tech-Forward & Agile', ctxFr: 'orientés produit et rapidité', ctxEn: 'built for fast-moving digital teams' },
  { fr: 'Humains & Chaleureux', en: 'Warm & Human', ctxFr: 'axés sur la proximité et la confiance', ctxEn: 'centered on warmth and trust' },
  { fr: 'Internationaux & Globaux', en: 'Global & Borderless', ctxFr: 'faciles à prononcer dans toute langue', ctxEn: 'easy to pronounce worldwide' },
  { fr: 'Audacieux & Avant-garde', en: 'Bold & Avant-Garde', ctxFr: 'taillés pour bousculer les codes', ctxEn: 'designed to break conventions' },
  { fr: 'Néo-Rétro & Patrimoine', en: 'Neo-Retro & Heritage', ctxFr: 'mêlant charme classique et modernité', ctxEn: 'blending classic heritage and modern flair' },
  { fr: 'Scientifiques & Précis', en: 'Scientific & Precise', ctxFr: 'appuyés sur la rigueur et la donnée', ctxEn: 'grounded in data and precision' },
  { fr: 'Poétiques & Évocateurs', en: 'Poetic & Evocative', ctxFr: 'riches d’images mémorables', ctxEn: 'rich with memorable imagery' },
  { fr: 'Communautaires & Collectifs', en: 'Community & Co-op', ctxFr: 'fédérant membres et initiatives', ctxEn: 'uniting members and shared goals' },
  { fr: 'Urbains & Contemporains', en: 'Urban & Contemporary', ctxFr: 'taillés pour la vie métropolitaine', ctxEn: 'tailored to contemporary city life' },
  { fr: 'Nomades & Voyage', en: 'Nomadic & Travel', ctxFr: 'pensés pour la mobilité et l’ailleurs', ctxEn: 'crafted for travelers and explorers' },
  { fr: 'Éducatifs & Accessibles', en: 'Accessible & Learning', ctxFr: 'favorisant la pédagogie claire', ctxEn: 'designed for clear accessible learning' },
  { fr: 'Spécialistes & Boutique', en: 'Boutique & Specialist', ctxFr: 'dédiés aux niches exigeantes', ctxEn: 'focused on discerning niche markets' },
];

/** 12 global regional lenses interleaved across every continent for modern real-world families. */
const MODERN_REGIONS: readonly Lens[] = [
  { fr: 'Europe de l’Ouest', en: 'Western European', ctxFr: 'adaptés aux marchés d’Europe de l’Ouest', ctxEn: 'tailored to Western European contexts' },
  { fr: 'Amérique du Nord', en: 'North American', ctxFr: 'pensés pour l’écosystème nord-américain', ctxEn: 'built for North American audiences' },
  { fr: 'Japon, Corée & Chine', en: 'East Asian', ctxFr: 'inspirés des codes japonais, coréens et chinois', ctxEn: 'inspired by East Asian aesthetics' },
  { fr: 'Afrique & Maghreb', en: 'African & Maghrebi', ctxFr: 'ancrés dans le dynamisme africain', ctxEn: 'rooted in African innovation and craft' },
  { fr: 'Amérique Latine', en: 'Latin American', ctxFr: 'vibrants d’influences latino-américaines', ctxEn: 'rich with Latin American energy' },
  { fr: 'Inde & Sous-continent', en: 'South Asian', ctxFr: 'nourris par la richesse sud-asiatique', ctxEn: 'drawn from South Asian vitality' },
  { fr: 'Moyen-Orient', en: 'Middle Eastern', ctxFr: 'mêlant héritage et modernité du Levant au Golfe', ctxEn: 'bridging heritage and modern Gulf hubs' },
  { fr: 'Europe du Nord', en: 'Nordic', ctxFr: 'inspirés du design et des usages nordiques', ctxEn: 'inspired by Nordic simplicity' },
  { fr: 'Mékong & Archipels ASEAN', en: 'Southeast Asian', ctxFr: 'portés par les métropoles d’Asie du Sud-Est', ctxEn: 'tuned to Southeast Asian dynamism' },
  { fr: 'Océanie & Pacifique', en: 'Oceanic & Pacific', ctxFr: 'inspirés du littoral australien et pacifique', ctxEn: 'inspired by coastal Pacific culture' },
  { fr: 'Méditerranée', en: 'Mediterranean', ctxFr: 'portés par la chaleur méditerranéenne', ctxEn: 'infused with Mediterranean warmth' },
  { fr: 'Europe Centrale & Est', en: 'Central & Eastern European', ctxFr: 'marqués par l’héritage d’Europe centrale', ctxEn: 'shaped by Central European traditions' },
];

interface FamilyPlan {
  lenses: readonly Lens[];
  archetypes: readonly Archetype[];
  defaultHist: HistoricalBasis;
  defaultNear: GeneratorId;
}

const PLANS: Record<CatalogFamilyId, FamilyPlan> = {
  'fantasy-high': {
    lenses: [...WORLD_REGIONS.slice(0, 14), ...FICTION_TONES.slice(0, 8)],
    defaultHist: 'pure_fiction',
    defaultNear: 'fantasy',
    archetypes: [
      { sub: 'ff-classic-epic', fr: 'Chroniques Héroïques', en: 'Heroic Chronicles', actFr: 'titres de sagas et quêtes fondatrices', actEn: 'saga titles and founding quests', t: 'title' },
      { sub: 'ff-dark-grim', fr: 'Cendres & Serments Brisés', en: 'Ashen & Broken Oaths', actFr: 'récits crépusculaires et citadelles déchues', actEn: 'grimdark tales and fallen keeps', t: 'title' },
      { sub: 'ff-cultural', fr: 'Cours & Royaumes Imaginaires', en: 'Imagined Fantasy Courts', actFr: 'fresques dynastiques et cours royales', actEn: 'dynastic courts and royal houses', t: 'realm' },
      { sub: 'ff-elemental-fairy', fr: 'Contes Féeriques & Songes', en: 'Fairy Tales & Dream Courts', actFr: 'enchantements saisonniers et bosquets', actEn: 'seasonal enchantments and groves', t: 'concept' },
      { sub: 'ff-urban-modern', fr: 'Enclaves Magiques Urbaines', en: 'Urban Hidden Enclaves', actFr: 'quartiers secrets et agences occultes', actEn: 'hidden districts and occult bureaus', t: 'place' },
      { sub: 'ff-hybrid', fr: 'Aventures Pulp & Poudre', en: 'Pulp & Flintlock Adventures', actFr: 'compagnies errantes et frontières sauvages', actEn: 'roving companies and wild frontiers', t: 'org' },
      { sub: 'ff-classic-epic', fr: 'Prophéties & Âges d’Or', en: 'Prophecies & Golden Ages', actFr: 'ères légendaires et augures épiques', actEn: 'legendary eras and epic auguries', t: 'concept' },
    ],
  },
  mythology: {
    lenses: WORLD_REGIONS,
    defaultHist: 'fictional_inspired',
    defaultNear: 'fantasy',
    archetypes: [
      { sub: 'my-mediterranean', fr: 'Panthéons & Divinités Fictives', en: 'Inspired Pantheons & Deities', actFr: 'figures divines inspirées de la tradition', actEn: 'deity concepts inspired by tradition', t: 'person', hist: 'fictional_inspired' },
      { sub: 'my-northern-europe', fr: 'Héros & Figures Épiques', en: 'Epic Mythic Heroes', actFr: 'figures légendaires de récits anciens', actEn: 'legendary figures of ancient lore', t: 'person', hist: 'documented' },
      { sub: 'my-east-asia', fr: 'Esprits Protecteurs & Génies', en: 'Guardian Spirits & Genius Loci', actFr: 'entités tutélaires de lieux sacrés', actEn: 'tutelary spirits of sacred sites', t: 'creature', hist: 'fictional_inspired' },
      { sub: 'my-africa', fr: 'Récits Cosmogoniques', en: 'Cosmogonic Creation Lore', actFr: 'noms de genèses et âges primordiaux', actEn: 'primordial creation ages and myths', t: 'concept', hist: 'documented' },
      { sub: 'my-americas', fr: 'Sanctuaires & Lieux Sacrés', en: 'Sacred Mythic Sanctuaries', actFr: 'lieux de légende et monts vénérés', actEn: 'legendary peaks and sanctuaries', t: 'place', hist: 'documented' },
      { sub: 'my-oceania-doc', fr: 'Oracles, Prophètes & Passeurs', en: 'Oracles, Seers & Guides', actFr: 'figures de sagesse et passeurs de mythes', actEn: 'sages, seers, and mythic guides', t: 'person', hist: 'fictional_inspired' },
    ],
  },
  'fantastic-creatures': {
    lenses: [...WORLD_REGIONS.slice(0, 14), ...FICTION_TONES.slice(0, 8)],
    defaultHist: 'pure_fiction',
    defaultNear: 'dragon',
    archetypes: [
      { sub: 'fc-hybrid', fr: 'Chimères & Hybrides Bestiaires', en: 'Bestiary Hybrids & Chimeras', actFr: 'espèces croisées pour récits et RPG', actEn: 'crossbred species for fiction and RPG', t: 'creature' },
      { sub: 'fc-elemental-spirit', fr: 'Élémentaires & Gardiens d’Essence', en: 'Elementals & Essence Wardens', actFr: 'êtres faits de matière et d’éther', actEn: 'beings forged from raw essence', t: 'creature' },
      { sub: 'fc-winged', fr: 'Griffons, Rapaces & Ailés', en: 'Griffins, Raptors & Winged Folk', actFr: 'montures et seigneurs des airs', actEn: 'skyborne mounts and apex flyers', t: 'creature' },
      { sub: 'fc-biomes-morph', fr: 'Métamorphes & Créatures de Biome', en: 'Shapeshifters & Biome Beasts', actFr: 'prédateurs adaptés aux milieux extrêmes', actEn: 'predators shaped by harsh biomes', t: 'creature' },
      { sub: 'fc-celestial-infernal', fr: 'Anges, Démons & Archontes', en: 'Angels, Fiends & Archons', actFr: 'entités célestes et infernales', actEn: 'celestial and infernal entities', t: 'creature' },
      { sub: 'fc-titans', fr: 'Colosses, Géants & Béhémoths', en: 'Titans, Giants & Behemoths', actFr: 'créatures cyclopéennes millénaires', actEn: 'colossal primeval behemoths', t: 'creature' },
      { sub: 'fc-hybrid', fr: 'Esprits Follets & Compagnons', en: 'Sprites & Mythic Companions', actFr: 'petites créatures malicieuses et alliées', actEn: 'small mischievous mythic companions', t: 'creature' },
    ],
  },
  dragons: {
    lenses: [...FICTION_TONES, ...WORLD_REGIONS.slice(0, 12)],
    defaultHist: 'pure_fiction',
    defaultNear: 'dragon',
    archetypes: [
      { sub: 'dr-ancient-royal', fr: 'Patriarches & Dynasties Draconiques', en: 'Dragon Patriarchs & Dynasties', actFr: 'noms souverains de dragons anciens', actEn: 'sovereign elder dragon names', t: 'creature' },
      { sub: 'dr-elements', fr: 'Dragons Élémentaires', en: 'Elemental Dragons', actFr: 'souffles de feu, glace, foudre ou pierre', actEn: 'flame, frost, storm, and stone wyrms', t: 'creature' },
      { sub: 'dr-aquatic-sky', fr: 'Dragons des Mers & des Cieux', en: 'Sea & Sky Dragons', actFr: 'serpents des courants et des nuages', actEn: 'serpents of currents and clouds', t: 'creature' },
      { sub: 'dr-eastern-spirit', fr: 'Dragons Spirituels & Sages', en: 'Spirit & Sage Dragons', actFr: 'gardiens célestes et esprits de fleuves', actEn: 'celestial river and spirit dragons', t: 'creature', hist: 'fictional_inspired' },
      { sub: 'dr-cosmic-shadow', fr: 'Dragons Astraux & d’Ombre', en: 'Astral & Shadow Dragons', actFr: 'titans nés d’éclipses et de nébuleuses', actEn: 'wyrms of eclipses and nebulae', t: 'creature' },
      { sub: 'dr-morphs', fr: 'Wyvernes, Drakes & Automates', en: 'Wyverns, Drakes & Automata', actFr: 'lignées ailées, terrestres et mécaniques', actEn: 'winged, ground, and clockwork drakes', t: 'creature' },
      { sub: 'dr-ancient-royal', fr: 'Titres & Épithètes Draconiques', en: 'Draconic Titles & Epithets', actFr: 'surnoms rituels de grands wyrms', actEn: 'ceremonial epithets of great wyrms', t: 'title' },
    ],
  },
  'gaming-esport': {
    lenses: [...MODERN_STYLES, ...WORLD_REGIONS.slice(0, 10)],
    defaultHist: 'n/a',
    defaultNear: 'gamertag',
    archetypes: [
      { sub: 'gm-handles', fr: 'Gamertags & Pseudos Pro', en: 'Pro Gamertags & Handles', actFr: 'identifiants courts pour tournois et streams', actEn: 'short handles for tournaments and streams', t: 'handle' },
      { sub: 'gm-genres', fr: 'Personnages & Classes JV', en: 'Video Game Characters', actFr: 'héros, rivaux et avatars jouables', actEn: 'playable heroes, rivals, and avatars', t: 'person' },
      { sub: 'gm-mmo', fr: 'Serveurs, Royaumes & Guildes MMO', en: 'MMO Realms & Guilds', actFr: 'communautés, raids et donjons', actEn: 'communities, raids, and dungeons', t: 'org' },
      { sub: 'gm-studios', fr: 'Studios Indés & Éditeurs', en: 'Indie Studios & Publishers', actFr: 'marques de studios de création vidéoludique', actEn: 'independent game studio brands', t: 'brand' },
      { sub: 'gm-teams', fr: 'Équipes & Clans E-sport', en: 'Esports Teams & Clans', actFr: 'rosters compétitifs et sigles de ligues', actEn: 'competitive rosters and league tags', t: 'org' },
      { sub: 'gm-retro-tcg', fr: 'Jeux Rétro, Cartes & Tournois', en: 'Retro, TCG & Events', actFr: 'extensions, tournois et trophées arcade', actEn: 'expansions, cups, and arcade titles', t: 'event' },
    ],
  },
  'anime-manga': {
    lenses: [...FICTION_TONES, ...WORLD_REGIONS.slice(0, 10)],
    defaultHist: 'pure_fiction',
    defaultNear: 'anime',
    archetypes: [
      { sub: 'an-archetypes', fr: 'Protagonistes & Anti-Héros', en: 'Protagonists & Antiheroes', actFr: 'figures marquantes inspirées du manga', actEn: 'striking manga-inspired leads', t: 'person' },
      { sub: 'an-genres', fr: 'Titres de Séries & Arcs', en: 'Series & Story Arc Titles', actFr: 'intitulés évocateurs de saisons et sagas', actEn: 'evocative seasonal story arc titles', t: 'title' },
      { sub: 'an-schools-clans', fr: 'Académies, Dojo & Clans', en: 'Academies, Dojos & Clans', actFr: 'lignées et écoles aux codes japonais', actEn: 'lineages and schools in anime style', t: 'org' },
      { sub: 'an-techniques', fr: 'Techniques & Attaques Spéciales', en: 'Signature Techniques & Moves', actFr: 'noms de coups ultimes et transformations', actEn: 'ultimate moves and transformations', t: 'spell' },
      { sub: 'an-warriors', fr: 'Ninjas, Samouraïs & Ronins', en: 'Ninjas, Samurai & Ronin', actFr: 'guerriers errants et maîtres de lame', actEn: 'wandering blades and shinobi', t: 'person' },
      { sub: 'an-supernatural', fr: 'Esprits, Yōkai & Exorcistes', en: 'Spirits, Yokai & Exorcists', actFr: 'entités surnaturelles de fiction japonaise', actEn: 'supernatural beings in anime fiction', t: 'creature', hist: 'fictional_inspired' },
    ],
  },
  'scifi-punk': {
    lenses: [...MODERN_STYLES, ...FICTION_TONES.slice(0, 10)],
    defaultHist: 'pure_fiction',
    defaultNear: 'sci-fi',
    archetypes: [
      { sub: 'sf-transhuman', fr: 'Androïdes, Cyborgs & Clones', en: 'Androids, Cyborgs & Clones', actFr: 'identités augmentées et matricules synthétiques', actEn: 'augmented identities and synth codes', t: 'person' },
      { sub: 'sf-mecha-tech', fr: 'Méchas, Exo-armures & IA', en: 'Mecha, Exosuits & AI', actFr: 'unités lourdes et intelligences embarquées', actEn: 'heavy units and onboard AIs', t: 'item' },
      { sub: 'sf-cyber', fr: 'Mégacorpos & Hackers Cyber', en: 'Megacorps & Netrunners', actFr: 'syndicats technologiques et alias réseau', actEn: 'tech syndicates and netrunner aliases', t: 'org' },
      { sub: 'sf-punk-variants', fr: 'Univers Punk & Rétrofutur', en: 'Punk & Retrofuturist Worlds', actFr: 'cités solar, steam, diesel ou biopunk', actEn: 'solar, steam, diesel, and biopunk cities', t: 'place' },
      { sub: 'sf-synth', fr: 'Synthétiques & Bio-ingénierie', en: 'Bio-Engineering & Synths', actFr: 'lignées modifiées et protocoles génétiques', actEn: 'engineered strains and gene protocols', t: 'species' },
      { sub: 'sf-dystopia', fr: 'Factions & Enclaves Dystopiques', en: 'Dystopian Factions & Bunkers', actFr: 'abris, résistances et zones interdites', actEn: 'shelters, resistance cells, and zones', t: 'org' },
    ],
  },
  'space-cosmos': {
    lenses: [...FICTION_TONES, ...WORLD_REGIONS.slice(0, 10)],
    defaultHist: 'pure_fiction',
    defaultNear: 'planet',
    archetypes: [
      { sub: 'sp-planets', fr: 'Exoplanètes & Mondes Habitables', en: 'Exoplanets & Colony Worlds', actFr: 'planètes, lunes et systèmes lointains', actEn: 'distant planets, moons, and systems', t: 'place' },
      { sub: 'sp-ships', fr: 'Vaisseaux, Frégates & Flottes', en: 'Starships, Frigates & Fleets', actFr: 'noms de coques et indicatifs orbitaux', actEn: 'hull names and orbital callsigns', t: 'vessel' },
      { sub: 'sp-aliens', fr: 'Espèces & Civilisations Aliens', en: 'Alien Species & Civilizations', actFr: 'peuples stellaires et empires galactiques', actEn: 'stellar species and galactic empires', t: 'species' },
      { sub: 'sp-opera', fr: 'Sagas de Space Opera', en: 'Space Opera Campaigns', actFr: 'épopées interstellaires et traités', actEn: 'interstellar epics and treaties', t: 'title' },
      { sub: 'sp-stations', fr: 'Stations Orbitales & Colonies', en: 'Orbital Stations & Outposts', actFr: 'anneaux spatiaux et avant-postes', actEn: 'orbital rings and frontier outposts', t: 'place' },
      { sub: 'sp-bodies', fr: 'Nébuleuses, Trous Noirs & Étoiles', en: 'Nebulae, Black Holes & Stars', actFr: 'phénomènes et repères astrométriques', actEn: 'cosmic anomalies and star charts', t: 'place' },
    ],
  },
  'rpg-tabletop': {
    lenses: [...WORLD_REGIONS.slice(0, 14), ...FICTION_TONES.slice(0, 10)],
    defaultHist: 'pure_fiction',
    defaultNear: 'rpg',
    archetypes: [
      { sub: 'rp-classes', fr: 'Archétypes & Classes de PJ', en: 'PC Archetypes & Classes', actFr: 'spécialisations et sous-classes de jeu', actEn: 'playable specializations and subclasses', t: 'person' },
      { sub: 'rp-npcs', fr: 'PNJ, Marchands & Informateurs', en: 'NPCs, Merchants & Contacts', actFr: 'personnages secondaires mémorables', actEn: 'memorable supporting cast names', t: 'person' },
      { sub: 'rp-taverns', fr: 'Tavernes, Auberges & Échoppes', en: 'Taverns, Inns & Shops', actFr: 'enseignes chaleureuses ou suspectes', actEn: 'cozy or shady shopfront signs', t: 'place' },
      { sub: 'rp-dungeons', fr: 'Donjons, Cryptes & Labyrinthes', en: 'Dungeons, Crypts & Vaults', actFr: 'sites d’exploration et pièges antiques', actEn: 'exploration sites and ancient vaults', t: 'place' },
      { sub: 'rp-quests', fr: 'Quêtes, Intrigues & Campagnes', en: 'Quests, Hooks & Campaigns', actFr: 'accroches de scénarios pour maîtres de jeu', actEn: 'adventure hooks for game masters', t: 'title' },
      { sub: 'rp-systems', fr: 'Règles, Tables & Systèmes Maison', en: 'Homebrew Rules & Systems', actFr: 'noms de suppléments et mécaniques JDR', actEn: 'supplement titles and mechanics', t: 'concept' },
    ],
  },
  'medieval-feudal': {
    lenses: WORLD_REGIONS,
    defaultHist: 'fictional_inspired',
    defaultNear: 'kingdom',
    archetypes: [
      { sub: 'md-knights', fr: 'Ordres de Chevalerie & Hérauts', en: 'Chivalric Orders & Heralds', actFr: 'bannières, serments et champions', actEn: 'banners, oaths, and champions', t: 'org' },
      { sub: 'md-life', fr: 'Villages, Foires & Artisanat Ancien', en: 'Villages, Fairs & Old Crafts', actFr: 'lieux de vie rurale et échoppes', actEn: 'rural hamlets and market stalls', t: 'place' },
      { sub: 'md-nobles', fr: 'Maisons Nobles & Héraldique', en: 'Noble Houses & Heraldry', actFr: 'lignées seigneuriales et devises', actEn: 'seigneurial lineages and mottos', t: 'org' },
      { sub: 'md-castles', fr: 'Châteaux, Donjons & Forteresses', en: 'Castles, Keeps & Bastions', actFr: 'places fortes sur pitons et gués', actEn: 'fortified keeps and river forts', t: 'place' },
      { sub: 'md-orders', fr: 'Abbayes, Cloîtres & Chroniques', en: 'Abbeys, Cloisters & Chronicles', actFr: 'centres de copie et ordres savants', actEn: 'scriptoria and scholarly orders', t: 'place' },
      { sub: 'md-life', fr: 'Tournois, Joutes & Banquets', en: 'Tournaments, Jousts & Feasts', actFr: 'fêtes seigneuriales et lice d’armes', actEn: 'noble feasts and tilting lists', t: 'event' },
    ],
  },
  'horror-gothic': {
    lenses: [...FICTION_TONES, ...WORLD_REGIONS.slice(0, 12)],
    defaultHist: 'pure_fiction',
    defaultNear: 'vampire',
    archetypes: [
      { sub: 'hg-vampires', fr: 'Lignées & Cours Vampiriques', en: 'Vampire Bloodlines & Courts', actFr: 'maisons nocturnes et seigneurs de sang', actEn: 'nocturnal houses and blood lords', t: 'org' },
      { sub: 'hg-places', fr: 'Manoirs, Asiles & Lieux Hantés', en: 'Manors, Asylums & Haunts', actFr: 'demeures abandonnées et landes maudites', actEn: 'abandoned halls and cursed moors', t: 'place' },
      { sub: 'hg-lycans', fr: 'Meutes & Métamorphes Nocturnes', en: 'Packs & Night Shifters', actFr: 'clans de loups-garous et bêtes lunaires', actEn: 'werewolf packs and lunar beasts', t: 'org' },
      { sub: 'hg-ghosts', fr: 'Spectres, Apparitions & Échos', en: 'Ghosts, Apparitions & Echoes', actFr: 'esprits errants et légendes de maison', actEn: 'wandering spirits and local lore', t: 'creature' },
      { sub: 'hg-cosmic', fr: 'Entités Cosmiques & Cultes', en: 'Cosmic Horrors & Cults', actFr: 'abîmes indicibles et sectes secrètes', actEn: 'eldritch entities and secret cults', t: 'creature' },
      { sub: 'hg-academia', fr: 'Dark Academia & Archives Occultes', en: 'Dark Academia & Occult Stacks', actFr: 'bibliothèques interdites et cercles privés', actEn: 'forbidden stacks and secret societies', t: 'org' },
    ],
  },
  'magic-arcane': {
    lenses: [...FICTION_TONES, ...WORLD_REGIONS.slice(0, 12)],
    defaultHist: 'pure_fiction',
    defaultNear: 'wizard',
    archetypes: [
      { sub: 'ma-casters', fr: 'Mages, Enchanteurs & Arcanistes', en: 'Mages, Enchanters & Arcanists', actFr: 'praticiens de hauts savoirs occultes', actEn: 'practitioners of high arcane lore', t: 'person' },
      { sub: 'ma-spells', fr: 'Sortilèges, Rituels & Incantations', en: 'Spells, Rituals & Incantations', actFr: 'formules de bataille et cérémonies', actEn: 'battle formulas and ceremonies', t: 'spell' },
      { sub: 'ma-witches-druids', fr: 'Sorcières, Druides & Cercles', en: 'Witches, Druids & Circles', actFr: 'traditions naturelles et herboristerie', actEn: 'nature circles and herbal lore', t: 'org' },
      { sub: 'ma-alchemy-necro', fr: 'Alchimie, Runes & Nécromancie', en: 'Alchemy, Runes & Necromancy', actFr: 'transmutations, potions et arts sombres', actEn: 'elixirs, runes, and dark arts', t: 'concept' },
      { sub: 'ma-academies', fr: 'Écoles, Tours & Conservatoires', en: 'Schools, Towers & Colleges', actFr: 'institutions de formation magique', actEn: 'arcane colleges and spire towers', t: 'org' },
      { sub: 'ma-planes', fr: 'Plans Astraux & Dimensions', en: 'Astral Planes & Realms', actFr: 'mondes parallèles et seuils éthérés', actEn: 'parallel planes and ethereal thresholds', t: 'place' },
    ],
  },
  'kingdoms-polities': {
    lenses: WORLD_REGIONS,
    defaultHist: 'fictional_inspired',
    defaultNear: 'kingdom',
    archetypes: [
      { sub: 'kp-monarchies', fr: 'Royaumes, Empires & Principautés', en: 'Kingdoms, Empires & Principalities', actFr: 'États souverains et cours dynastiques', actEn: 'sovereign realms and dynasties', t: 'realm' },
      { sub: 'kp-extreme', fr: 'Théocraties, Républiques & Guildes-États', en: 'Republics, Theocracies & Guild-States', actFr: 'régimes politiques singuliers', actEn: 'distinct political regimes', t: 'realm' },
      { sub: 'kp-ancestral', fr: 'Terres Ancestrales & Confédérations', en: 'Ancestral Lands & Confederacies', actFr: 'unions de provinces et ligues', actEn: 'united provinces and leagues', t: 'realm' },
      { sub: 'kp-cities', fr: 'Cités-États & Ports Libres', en: 'City-States & Free Ports', actFr: 'métropoles marchandes indépendantes', actEn: 'independent merchant metropolises', t: 'place' },
      { sub: 'kp-galactic', fr: 'Fédérations & Hégémonies', en: 'Federations & Hegemonies', actFr: 'blocs diplomatiques de grande échelle', actEn: 'large-scale diplomatic blocs', t: 'realm' },
      { sub: 'kp-monarchies', fr: 'Titres Souverains & Charges', en: 'Sovereign Titles & Offices', actFr: 'dignités impériales et ministères', actEn: 'imperial titles and high offices', t: 'title' },
    ],
  },
  'warriors-combat': {
    lenses: WORLD_REGIONS,
    defaultHist: 'fictional_inspired',
    defaultNear: 'warrior',
    archetypes: [
      { sub: 'wc-frontline', fr: 'Guerriers de Ligne & Champions', en: 'Frontline Warriors & Champions', actFr: 'combattants d’assaut et défenseurs', actEn: 'shock fighters and stalwart defenders', t: 'person' },
      { sub: 'wc-ranged', fr: 'Archers, Lanciers & Tireurs', en: 'Archers, Lancers & Marksmen', actFr: 'spécialistes de portée et voltige', actEn: 'ranged specialists and skirmishers', t: 'person' },
      { sub: 'wc-oath', fr: 'Paladins, Gardiens & Serments', en: 'Paladins, Wardens & Oaths', actFr: 'ordres guerriers à code d’honneur', actEn: 'honor-bound warrior orders', t: 'org' },
      { sub: 'wc-stealth', fr: 'Assassins, Éclaireurs & Ombres', en: 'Assassins, Scouts & Shadows', actFr: 'opérations discrètes et pistes sauvages', actEn: 'stealth agents and frontier trackers', t: 'person' },
      { sub: 'wc-special', fr: 'Gladiateurs, Mercenaires & Corsaires', en: 'Gladiators, Mercenaries & Raiders', actFr: 'compagnies libres et champions d’arène', actEn: 'free companies and arena champions', t: 'person' },
      { sub: 'wc-oath', fr: 'Épithètes & Surnoms de Bataille', en: 'Battle Epithets & War-Names', actFr: 'noms gagnés sur les champs de bataille', actEn: 'epithets earned in combat', t: 'title' },
    ],
  },
  'peoples-races': {
    lenses: [...FICTION_TONES, ...WORLD_REGIONS.slice(0, 10)],
    defaultHist: 'pure_fiction',
    defaultNear: 'elf',
    archetypes: [
      { sub: 'pr-elves', fr: 'Lignées Elfiques & Sylvains', en: 'Elven & Sylvan Lineages', actFr: 'peuples gracieux des bois et étoiles', actEn: 'graceful woodland and star folk', t: 'species' },
      { sub: 'pr-stout', fr: 'Nains, Gnomes & Artisans Souterrains', en: 'Dwarves, Gnomes & Delvers', actFr: 'bâtisseurs des montagnes et forges', actEn: 'mountain builders and master smiths', t: 'species' },
      { sub: 'pr-greenskins', fr: 'Orcs, Gobelins & Clans Sauvages', en: 'Orcs, Goblins & Wild Clans', actFr: 'tribus robustes des steppes et grottes', actEn: 'hardy clans of steppes and caves', t: 'species' },
      { sub: 'pr-fae-sea', fr: 'Fées, Ondins & Peuples Aquatiques', en: 'Fae, Merfolk & Sea Peoples', actFr: 'habitants des lagons et clairières', actEn: 'dwellers of lagoons and glades', t: 'species' },
      { sub: 'pr-exotic', fr: 'Peuples Cristallins, Ailés & Éthérés', en: 'Crystalline, Winged & Ethereal Folk', actFr: 'espèces originales de fantasy et SF', actEn: 'original fantasy and sci-fi peoples', t: 'species' },
      { sub: 'pr-elves', fr: 'Ethnonymes & Noms de Tribus', en: 'Ethnonyms & Tribal Names', actFr: 'appellations collectives et dialectales', actEn: 'collective tribal designations', t: 'species' },
    ],
  },
  'nature-elements': {
    lenses: WORLD_REGIONS,
    defaultHist: 'n/a',
    defaultNear: 'placename',
    archetypes: [
      { sub: 'ne-elements', fr: 'Phénomènes Météo & Saisons', en: 'Weather & Seasonal Forces', actFr: 'vents, tempêtes et cycles naturels', actEn: 'winds, storms, and natural cycles', t: 'concept' },
      { sub: 'ne-flora', fr: 'Flore, Arbres & Herbes Rares', en: 'Flora, Trees & Rare Herbs', actFr: 'espèces botaniques et fleurs sauvages', actEn: 'botanical species and wild blooms', t: 'item' },
      { sub: 'ne-sanctuaries', fr: 'Réserves, Parcs & Sanctuaires', en: 'Reserves, Parks & Sanctuaries', actFr: 'espaces protégés et clairières sacrées', actEn: 'protected havens and sacred glades', t: 'place' },
      { sub: 'ne-land', fr: 'Montagnes, Vallées & Plateaux', en: 'Peaks, Valleys & Plateaus', actFr: 'toponymes de reliefs et cols', actEn: 'ridge, pass, and plateau toponyms', t: 'place' },
      { sub: 'ne-water-ice', fr: 'Fleuves, Lacs, Cascades & Glaciers', en: 'Rivers, Lakes, Falls & Glaciers', actFr: 'hydronymes et sources limpides', actEn: 'hydronyms and glacial springs', t: 'place' },
      { sub: 'ne-flora', fr: 'Champignons, Mousses & Minéraux', en: 'Fungi, Mosses & Minerals', actFr: 'spécimens forestiers et gemmes brutes', actEn: 'forest fungi and raw gemstones', t: 'item' },
    ],
  },
  'animals-companions': {
    lenses: WORLD_REGIONS,
    defaultHist: 'n/a',
    defaultNear: 'pet_name',
    archetypes: [
      { sub: 'ac-pets', fr: 'Chiens, Chats & Compagnons', en: 'Dogs, Cats & Pets', actFr: 'noms affectueux pour animaux de compagnie', actEn: 'warm names for household pets', t: 'creature' },
      { sub: 'ac-marine-arctic', fr: 'Faune Marine & Polaire', en: 'Marine & Polar Wildlife', actFr: 'cétacés, phoques, oiseaux marins', actEn: 'whales, seals, and seabirds', t: 'creature' },
      { sub: 'ac-wild', fr: 'Fauves, Rapaces & Faune Sauvage', en: 'Big Cats, Raptors & Wildlife', actFr: 'noms d’individus et de meutes sauvages', actEn: 'wild predator and flock names', t: 'creature' },
      { sub: 'ac-familiars', fr: 'Familiers & Montures de Fiction', en: 'Familiars & Story Mounts', actFr: 'chevaux, hiboux, renards et esprits liés', actEn: 'steeds, owls, foxes, and bonded spirits', t: 'creature', hist: 'pure_fiction' },
      { sub: 'ac-prehistoric', fr: 'Espèces Préhistoriques & Fossiles', en: 'Prehistoric & Fossil Beasts', actFr: 'dinosaures, mammouths et faune ancienne', actEn: 'dinosaurs and ice-age megafauna', t: 'creature' },
      { sub: 'ac-pets', fr: 'Refuges, Élevages & Associations', en: 'Shelters, Kennels & Sanctuaries', actFr: 'structures dédiées au bien-être animal', actEn: 'animal care and rescue centers', t: 'org' },
    ],
  },
  'pirates-oceans': {
    lenses: WORLD_REGIONS.slice(0, 22),
    defaultHist: 'fictional_inspired',
    defaultNear: 'fantasy',
    archetypes: [
      { sub: 'po-pirates', fr: 'Capitaines & Équipages Pirates', en: 'Pirate Captains & Crews', actFr: 'flottes corsaires et surnoms de pont', actEn: 'corsair crews and deck nicknames', t: 'person' },
      { sub: 'po-abyss', fr: 'Abysses, Récifs & Monstres Marins', en: 'Abysses, Reefs & Sea Monsters', actFr: 'fosses océaniques et léviathans', actEn: 'ocean trenches and leviathans', t: 'creature' },
      { sub: 'po-islands', fr: 'Îles, Atolls & Criques Secrètes', en: 'Islands, Atolls & Hidden Coves', actFr: 'escales lointaines et repaires maritimes', actEn: 'remote ports and smuggler coves', t: 'place' },
      { sub: 'po-ships', fr: 'Galions, Brigantins & Frégates', en: 'Galleons, Brigantines & Frigates', actFr: 'noms de navires à voiles et pavillons', actEn: 'sailing ship names and flags', t: 'vessel' },
      { sub: 'po-treasures', fr: 'Trésors, Cartes & Reliques Marines', en: 'Treasures, Charts & Sea Relics', actFr: 'butins légendaires et compas ensorcelés', actEn: 'storied hoards and brass compasses', t: 'item' },
      { sub: 'po-islands', fr: 'Tavernes de Port & Phares', en: 'Harbor Taverns & Lighthouses', actFr: 'repères des quais et feux côtiers', actEn: 'dockside inns and coastal beacons', t: 'place' },
    ],
  },
  'history-civilizations': {
    lenses: WORLD_REGIONS,
    defaultHist: 'documented',
    defaultNear: 'kingdom',
    archetypes: [
      { sub: 'hc-antiquity', fr: 'Cités & Royaumes Antiques', en: 'Ancient Cities & Kingdoms', actFr: 'repères historiques documentés de l’Antiquité', actEn: 'documented ancient urban centers', t: 'place', hist: 'documented' },
      { sub: 'hc-near-east', fr: 'Dynasties & Souverains Historiques', en: 'Historical Dynasties & Rulers', actFr: 'inspiration nominative par époque documentée', actEn: 'period naming drawn from history', t: 'person', hist: 'documented' },
      { sub: 'hc-north-asia', fr: 'Routes Commerciales & Caravanes', en: 'Trade Routes & Caravans', actFr: 'axes historiques d’échanges et comptoirs', actEn: 'historic trade networks and posts', t: 'concept', hist: 'documented' },
      { sub: 'hc-africa-americas', fr: 'Patrimoines & Archéologie', en: 'Heritage & Archaeological Eras', actFr: 'périodes, sites et monuments d’archives', actEn: 'eras, sites, and archival heritage', t: 'place', hist: 'documented' },
      { sub: 'hc-modern-early', fr: 'Uchronies & Empires Inspirés', en: 'Alternate History Empires', actFr: 'reconstructions fictives inspirées de l’Histoire', actEn: 'fictional empires inspired by history', t: 'realm', hist: 'fictional_inspired' },
      { sub: 'hc-modern-early', fr: 'Traités, Guerres & Événements Fictifs', en: 'Inspired Treaties & Events', actFr: 'chronologies alternatives pour récits', actEn: 'alternate timelines for fiction', t: 'event', hist: 'fictional_inspired' },
    ],
  },
  'human-identities': {
    lenses: WORLD_REGIONS,
    defaultHist: 'documented',
    defaultNear: 'baby_name',
    archetypes: [
      { sub: 'hi-given', fr: 'Prénoms Féminins Traditionnels', en: 'Traditional Feminine Given Names', actFr: 'prénoms réalistes et héritages culturels', actEn: 'authentic cultural feminine names', t: 'person' },
      { sub: 'hi-given', fr: 'Prénoms Masculins Traditionnels', en: 'Traditional Masculine Given Names', actFr: 'prénoms classiques ancrés localement', actEn: 'authentic cultural masculine names', t: 'person' },
      { sub: 'hi-fiction', fr: 'Prénoms Mixtes & Contemporains', en: 'Neutral & Modern Given Names', actFr: 'choix actuels et polyvalents', actEn: 'versatile modern given names', t: 'person' },
      { sub: 'hi-surnames', fr: 'Noms de Famille & Patronymes', en: 'Surnames & Family Names', actFr: 'patronymes régionaux pour personnages', actEn: 'regional family names for fiction', t: 'person' },
      { sub: 'hi-noble', fr: 'Lignées & Titres de Noblesse', en: 'Noble Titles & Lineages', actFr: 'appellations de rang et particules', actEn: 'noble forms and hereditary styles', t: 'title', hist: 'fictional_inspired' },
      { sub: 'hi-world', fr: 'Pseudonymes & Noms de Plume', en: 'Pen Names & Aliases', actFr: 'signatures littéraires et artistiques', actEn: 'literary and artistic pen names', t: 'person', hist: 'n/a' },
      { sub: 'hi-fiction', fr: 'Noms de Personnages de Roman', en: 'Novel Character Names', actFr: 'identités crédibles pour fiction contemporaine', actEn: 'grounded names for contemporary fiction', t: 'person', hist: 'n/a' },
    ],
  },
  'places-geography': {
    lenses: WORLD_REGIONS,
    defaultHist: 'fictional_inspired',
    defaultNear: 'placename',
    archetypes: [
      { sub: 'pg-urban', fr: 'Quartiers, Rues & Places', en: 'Districts, Streets & Squares', actFr: 'toponymie urbaine réaliste ou fictive', actEn: 'realistic or fictional urban names', t: 'place' },
      { sub: 'pg-citadels', fr: 'Citadelles, Tours & Remparts', en: 'Citadels, Spires & Walls', actFr: 'places fortes monumentales', actEn: 'monumental fortified landmarks', t: 'place', hist: 'pure_fiction' },
      { sub: 'pg-macro', fr: 'Continents, Régions & Archipels', en: 'Continents, Regions & Archipelagos', actFr: 'macro-toponymes d’atlas imaginaires', actEn: 'worldbuilding atlas macro-names', t: 'place', hist: 'pure_fiction' },
      { sub: 'pg-relief', fr: 'Cols, Grottes & Canyons', en: 'Passes, Caves & Canyons', actFr: 'accidents de relief pour cartographie', actEn: 'terrain landmarks for mapmaking', t: 'place' },
      { sub: 'pg-sacred', fr: 'Temples, Sanctuaires & Ruines', en: 'Temples, Shrines & Ruins', actFr: 'hauts lieux spirituels ou oubliés', actEn: 'sacred sites and forgotten ruins', t: 'place' },
      { sub: 'pg-urban', fr: 'Bourgades, Hameaux & Ports', en: 'Towns, Hamlets & Harbors', actFr: 'localités de carte régionale', actEn: 'regional town and harbor names', t: 'place' },
    ],
  },
  'clans-organizations': {
    lenses: WORLD_REGIONS,
    defaultHist: 'fictional_inspired',
    defaultNear: 'community',
    archetypes: [
      { sub: 'co-guilds', fr: 'Guildes Marchandes & Corps', en: 'Merchant Guilds & Charters', actFr: 'associations de négoce et artisans', actEn: 'trade guilds and merchant houses', t: 'org' },
      { sub: 'co-alliances', fr: 'Alliances, Coalitions & Ligues', en: 'Alliances, Coalitions & Leagues', actFr: 'pactes politiques et fédérations', actEn: 'political pacts and federations', t: 'org' },
      { sub: 'co-clans', fr: 'Clans Familiaux & Tribus', en: 'Family Clans & Tribes', actFr: 'maisons soudées et lignages anciens', actEn: 'tight-knit clans and kin groups', t: 'org' },
      { sub: 'co-secret', fr: 'Sociétés Secrètes & Cercles', en: 'Secret Societies & Orders', actFr: 'confréries discrètes et loges', actEn: 'hidden fraternities and lodges', t: 'org', hist: 'pure_fiction' },
      { sub: 'co-military', fr: 'Légions, Régiments & Escadrons', en: 'Legions, Regiments & Squads', actFr: 'corps d’armée fictifs et devises', actEn: 'fictional regiments and squad mottos', t: 'org' },
      { sub: 'co-guilds', fr: 'Syndicats & Coopératives Modernes', en: 'Modern Co-ops & Collectives', actFr: 'groupements citoyens et professionnels', actEn: 'civic and professional collectives', t: 'org', hist: 'n/a' },
    ],
  },
  'objects-artifacts': {
    lenses: [...FICTION_TONES, ...WORLD_REGIONS.slice(0, 12)],
    defaultHist: 'pure_fiction',
    defaultNear: 'weapon',
    archetypes: [
      { sub: 'oa-weapons', fr: 'Lames, Épées & Armes Légendaires', en: 'Blades, Swords & Weapons', actFr: 'armes forgées portant une histoire', actEn: 'storied forged weapons and blades', t: 'item' },
      { sub: 'oa-relics', fr: 'Reliques & Talismans Anciens', en: 'Relics & Ancient Talismans', actFr: 'objets chargés de mémoire et mystère', actEn: 'memory-bound mythic relics', t: 'item' },
      { sub: 'oa-armor', fr: 'Armures, Boucliers & Capes', en: 'Armor, Shields & Cloaks', actFr: 'pièces défensives emblématiques', actEn: 'iconic defensive gear and cloaks', t: 'item' },
      { sub: 'oa-jewelry', fr: 'Couronnes, Anneaux & Gemmes', en: 'Crowns, Rings & Gemstones', actFr: 'joyaux de pouvoir et insignes royaux', actEn: 'regalia, rings, and enchanted gems', t: 'item' },
      { sub: 'oa-staves-tech', fr: 'Bâtons, Grimoires & Gadgets', en: 'Staves, Tomes & Gadgets', actFr: 'instruments arcaniques ou futuristes', actEn: 'arcane foci and sci-fi gadgets', t: 'item' },
      { sub: 'oa-relics', fr: 'Cartes, Boussoles & Clés', en: 'Maps, Compasses & Keys', actFr: 'artefacts d’expédition et d’énigme', actEn: 'expedition tools and riddle keys', t: 'item' },
    ],
  },
  'business-brands': {
    lenses: [...MODERN_STYLES, ...MODERN_REGIONS],
    defaultHist: 'n/a',
    defaultNear: 'brand',
    archetypes: [
      { sub: 'bb-core', fr: 'Marques & Identités Commerciales', en: 'Commercial Brand Identities', actFr: 'noms courts, mémorables et déposables', actEn: 'short memorable brandable names', t: 'brand' },
      { sub: 'bb-startups', fr: 'Startups & Plateformes B2B', en: 'Startups & B2B Platforms', actFr: 'noms de produits innovants et SaaS', actEn: 'modern SaaS and startup names', t: 'brand', near: 'startup' },
      { sub: 'bb-services', fr: 'Agences, Cabinets & Conseils', en: 'Agencies & Consultancies', actFr: 'structures de services et experts', actEn: 'service firms and advisory brands', t: 'brand', near: 'business' },
      { sub: 'bb-fashion', fr: 'Boutiques E-commerce & Retail', en: 'E-commerce & Retail Stores', actFr: 'enseignes marchandes et marques D2C', actEn: 'direct-to-consumer store brands', t: 'brand' },
      { sub: 'bb-spaces', fr: 'Lieux de Travail & Coworking', en: 'Workspaces & Hubs', actFr: 'espaces partagés et pépinières', actEn: 'shared hubs and incubators', t: 'place' },
      { sub: 'bb-core', fr: 'Noms de Domaine & Slogans', en: 'Domain Ideas & Taglines', actFr: 'déclinaisons courtes orientées web', actEn: 'short web-ready domain ideas', t: 'brand', near: 'domain' },
    ],
  },
  'gastronomy-hospitality': {
    lenses: [...WORLD_REGIONS.slice(0, 18), ...MODERN_STYLES.slice(0, 10)],
    defaultHist: 'n/a',
    defaultNear: 'restaurant',
    archetypes: [
      { sub: 'gh-dishes', fr: 'Plats Signatures & Recettes', en: 'Signature Dishes & Menus', actFr: 'intitulés gourmands de carte et recettes', actEn: 'appetizing menu and recipe titles', t: 'dish', near: 'culinary' },
      { sub: 'gh-restaurants', fr: 'Restaurants, Bistros & Tables', en: 'Restaurants & Bistros', actFr: 'enseignes culinaires et concepts de salle', actEn: 'dining rooms and culinary concepts', t: 'place' },
      { sub: 'gh-bakery-cafe', fr: 'Boulangeries, Pâtisseries & Cafés', en: 'Bakeries, Pastries & Cafes', actFr: 'salons de thé, torréfacteurs et fournil', actEn: 'coffee roasters and pastry shops', t: 'place' },
      { sub: 'gh-hotels', fr: 'Hôtels, Riads & Écolodges', en: 'Hotels, Riads & Eco-Lodges', actFr: 'maisons d’hôtes et refuges de charme', actEn: 'boutique stays and guest lodges', t: 'place' },
      { sub: 'gh-drinks', fr: 'Boissons, Cocktails & Infusions', en: 'Drinks, Cocktails & Infusions', actFr: 'créations liquides, brasseries et caves', actEn: 'mocktails, brews, and cellar blends', t: 'dish', near: 'culinary' },
      { sub: 'gh-restaurants', fr: 'Food Trucks, Traiteurs & Marchés', en: 'Food Trucks & Catering', actFr: 'cuisines mobiles et comptoirs de rue', actEn: 'street kitchens and catering brands', t: 'brand' },
      { sub: 'gh-dishes', fr: 'Épiceries Fines & Producteurs', en: 'Fine Grocers & Producers', actFr: 'labels de terroir et conserveries', actEn: 'pantry labels and farm producers', t: 'brand', near: 'culinary' },
    ],
  },
  'arts-media-music': {
    lenses: [...MODERN_STYLES, ...WORLD_REGIONS.slice(0, 12)],
    defaultHist: 'n/a',
    defaultNear: 'event',
    archetypes: [
      { sub: 'am-literature', fr: 'Livres, Essais & Maisons d’Édition', en: 'Books, Essays & Imprints', actFr: 'titres éditoriaux et collections', actEn: 'book titles and publishing imprints', t: 'title' },
      { sub: 'am-video-audio', fr: 'Podcasts, Chaînes & Newsletters', en: 'Podcasts, Channels & Shows', actFr: 'médias indépendants et séries audio', actEn: 'indie shows and newsletter brands', t: 'title' },
      { sub: 'am-visual', fr: 'Galeries, Expositions & Collectifs', en: 'Galleries, Exhibits & Collectives', actFr: 'lieux d’art et studios d’illustration', actEn: 'art spaces and design collectives', t: 'org' },
      { sub: 'am-music', fr: 'Groupes, Albums & Scènes Live', en: 'Bands, Albums & Live Acts', actFr: 'projets musicaux et titres de disques', actEn: 'band names and album titles', t: 'title' },
      { sub: 'am-sports-games', fr: 'Jeux de Société & Événements', en: 'Board Games & Events', actFr: 'créations ludiques et rencontres culturelles', actEn: 'tabletop titles and cultural events', t: 'event' },
      { sub: 'am-visual', fr: 'Studios Photo, BD & Illustration', en: 'Photo, Comics & Art Studios', actFr: 'enseignes de créateurs visuels', actEn: 'visual creator studios and zines', t: 'brand' },
    ],
  },
  'tech-ai-science': {
    lenses: [...MODERN_STYLES, ...MODERN_REGIONS],
    defaultHist: 'n/a',
    defaultNear: 'app',
    archetypes: [
      { sub: 'ts-software', fr: 'Outils Dev, API & SDK', en: 'Dev Tools, APIs & SDKs', actFr: 'logiciels techniques et dépôts open source', actEn: 'developer packages and open source repos', t: 'brand', near: 'framework' },
      { sub: 'ts-ai', fr: 'Agents IA & Copilotes Métier', en: 'AI Agents & Domain Copilots', actFr: 'assistants spécialisés et modèles', actEn: 'specialized bots and model lines', t: 'brand', near: 'ai_bot' },
      { sub: 'ts-infra', fr: 'Cloud, Data & Observabilité', en: 'Cloud, Data & Observability', actFr: 'architectures distribuées et pipelines', actEn: 'data stacks and cloud platforms', t: 'brand', near: 'project' },
      { sub: 'ts-cyber', fr: 'Cybersécurité & Confiance', en: 'Cybersecurity & Zero-Trust', actFr: 'protocoles, audits et équipes défensives', actEn: 'security suites and defense teams', t: 'brand', near: 'feature' },
      { sub: 'ts-maths', fr: 'Algorithmes & Modèles Formels', en: 'Algorithms & Formal Models', actFr: 'concepts mathématiques et simulations', actEn: 'formal models and math frameworks', t: 'concept', near: 'framework' },
      { sub: 'ts-science', fr: 'Laboratoires & Expéditions R&D', en: 'Labs & Research Expeditions', actFr: 'programmes scientifiques et instruments', actEn: 'research programs and observatories', t: 'org', near: 'project' },
    ],
  },
  'conceptual-niches': {
    lenses: [...FICTION_TONES, ...WORLD_REGIONS.slice(0, 12)],
    defaultHist: 'pure_fiction',
    defaultNear: 'fantasy',
    archetypes: [
      { sub: 'cn-systems', fr: 'Calendriers, Ères & Monnaies', en: 'Calendars, Eras & Currencies', actFr: 'systèmes de mesure et unités fictives', actEn: 'fictional eras, units, and coinage', t: 'concept' },
      { sub: 'cn-micro-weird', fr: 'Micro-Mondes & Rêves Surréalistes', en: 'Micro-Worlds & Surreal Dreams', actFr: 'civilisations miniatures et songes', actEn: 'tiny realms and surreal dreams', t: 'place' },
      { sub: 'cn-time', fr: 'Lignes Temporelles & Paradoxes', en: 'Timelines & Paradoxes', actFr: 'mondes parallèles et boucles d’histoire', actEn: 'parallel timelines and loops', t: 'concept' },
      { sub: 'cn-living', fr: 'Écosystèmes Végétaux & Sonores', en: 'Botanical & Acoustic Realms', actFr: 'mondes de cristal, spores et fréquences', actEn: 'crystal, spore, and sound worlds', t: 'species' },
      { sub: 'cn-artistic', fr: 'Fables, Symboles & Allégories', en: 'Fables, Symbols & Allegories', actFr: 'métaphores et récits philosophiques', actEn: 'philosophical tales and motifs', t: 'title' },
      { sub: 'cn-systems', fr: 'Proverbes, Axiomes & Lois Fictives', en: 'Proverbs, Axioms & Fictional Laws', actFr: 'maximes culturelles de mondes inventés', actEn: 'cultural maxims for worldbuilding', t: 'concept' },
    ],
  },
  // ==== 12 NEW WORLD-SCALE FAMILIES (#29–#40, 250 categories each) ====
  'world-cultures': {
    lenses: WORLD_REGIONS,
    defaultHist: 'documented',
    defaultNear: 'placename',
    archetypes: [
      { sub: 'wcu-africa', fr: 'Contes Oraux & Traditions Locales', en: 'Oral Tales & Local Traditions', actFr: 'récits populaires transmis de génération en génération', actEn: 'oral stories passed across generations', t: 'title', hist: 'documented' },
      { sub: 'wcu-europe', fr: 'Rites de Passage & Coutumes', en: 'Rites of Passage & Customs', actFr: 'repères culturels et pratiques festives régionales', actEn: 'regional customs and seasonal rites', t: 'event', hist: 'documented' },
      { sub: 'wcu-asia', fr: 'Cérémonies & Savoir-Vivre', en: 'Ceremonies & Cultural Etiquette', actFr: 'protocoles traditionnels et arts d’hospitalité', actEn: 'traditional etiquette and hospitality arts', t: 'concept', hist: 'documented' },
      { sub: 'wcu-americas', fr: 'Patrimoines Vivants & Musées', en: 'Living Heritage & Folk Museums', actFr: 'maisons de traditions et collectifs culturels', actEn: 'living heritage hubs and folklife centers', t: 'place', hist: 'documented' },
      { sub: 'wcu-oceania', fr: 'Voyages, Étoiles & Lignées', en: 'Wayfinding & Ancestral Lines', actFr: 'navigation traditionnelle et mémoires maritimes', actEn: 'traditional navigation and clan memory', t: 'concept', hist: 'documented' },
      { sub: 'wcu-inspired', fr: 'Cultures Fictives Inspirées', en: 'Inspired Fictional Cultures', actFr: 'peuples et folklores inventés à résonance mondiale', actEn: 'invented peoples with global resonance', t: 'species', hist: 'fictional_inspired' },
      { sub: 'wcu-inspired', fr: 'Costumes, Masques & Symboles', en: 'Masks, Dress & Motifs', actFr: 'ornements et emblèmes culturels de fiction', actEn: 'inspired ceremonial dress and motifs', t: 'item', hist: 'fictional_inspired' },
      { sub: 'wcu-africa', fr: 'Proverbes & Sagesses Populaires', en: 'Proverbs & Folk Wisdom', actFr: 'adages régionaux et expressions patrimoniales', actEn: 'regional sayings and folk wisdom', t: 'title', hist: 'documented' },
      { sub: 'wcu-asia', fr: 'Théâtres & Contes Scéniques', en: 'Folk Theater & Storytelling', actFr: 'formes scéniques traditionnelles et troupes', actEn: 'traditional performance styles and troupes', t: 'org', hist: 'documented' },
      { sub: 'wcu-europe', fr: 'Marchés & Artisanats Régionaux', en: 'Regional Folk Markets', actFr: 'places villageoises et savoirs locaux', actEn: 'heritage village markets and crafts', t: 'place', hist: 'documented' },
    ],
  },
  'languages-scripts': {
    lenses: WORLD_REGIONS,
    defaultHist: 'documented',
    defaultNear: 'framework',
    archetypes: [
      { sub: 'ls-scripts', fr: 'Alphabets & Calligraphies', en: 'Scripts & Calligraphy Styles', actFr: 'systèmes graphiques et écoles de tracé', actEn: 'writing systems and calligraphy schools', t: 'concept', hist: 'documented' },
      { sub: 'ls-families', fr: 'Racines & Lexiques Régionaux', en: 'Language Roots & Lexicons', actFr: 'familles linguistiques et étymons attestés', actEn: 'linguistic families and attested roots', t: 'concept', hist: 'documented' },
      { sub: 'ls-onomastics', fr: 'Toponymes & Hydronymes', en: 'Toponyms & Hydronyms', actFr: 'formation des noms de lieux et cours d’eau', actEn: 'formation of place and river names', t: 'place', hist: 'documented' },
      { sub: 'ls-dialects', fr: 'Dialectes & Parlers de Métier', en: 'Dialects & Trade Speech', actFr: 'variétés locales et lexiques spécialisés', actEn: 'regional speech and craft vocabularies', t: 'concept', hist: 'documented' },
      { sub: 'ls-conlangs', fr: 'Conlangs & Glyphes Fictifs', en: 'Conlangs & Fictional Scripts', actFr: 'langues construites pour romans et jeux', actEn: 'constructed languages for fiction', t: 'concept', hist: 'pure_fiction' },
      { sub: 'ls-rhetoric', fr: 'Devises, Épigraphes & Formules', en: 'Mottos, Epigraphs & Formulas', actFr: 'phrases marquantes et titres symboliques', actEn: 'symbolic mottos and opening formulas', t: 'title', hist: 'n/a' },
      { sub: 'ls-onomastics', fr: 'Patronymes & Surnoms Historiques', en: 'Surnames & Byname Traditions', actFr: 'origine des noms de famille et qualificatifs', actEn: 'surname origins and historic bynames', t: 'person', hist: 'documented' },
      { sub: 'ls-conlangs', fr: 'Runes, Codes & Chiffres Secrets', en: 'Runes, Ciphers & Secret Codes', actFr: 'écritures codées pour énigmes et RPG', actEn: 'cipher scripts for puzzles and RPGs', t: 'item', hist: 'pure_fiction' },
      { sub: 'ls-scripts', fr: 'Écoles de Traduction & Glossaires', en: 'Translation Schools & Glossaries', actFr: 'guides bilingues et ateliers d’édition', actEn: 'bilingual glossaries and editorial labs', t: 'org', hist: 'n/a' },
      { sub: 'ls-rhetoric', fr: 'Métaphores & Figures de Style', en: 'Metaphors & Poetic Idioms', actFr: 'tournures évocatrices inspirées des langues', actEn: 'evocative idioms inspired by world tongues', t: 'concept', hist: 'n/a' },
    ],
  },
  'cinema-series-tv': {
    lenses: [...MODERN_STYLES, ...MODERN_REGIONS],
    defaultHist: 'n/a',
    defaultNear: 'event',
    archetypes: [
      { sub: 'cs-films', fr: 'Titres de Films & Longs-Métrages', en: 'Feature Film Titles', actFr: 'accroches fortes pour scénarios de cinéma', actEn: 'memorable titles for feature screenplays', t: 'title' },
      { sub: 'cs-series', fr: 'Séries, Saisons & Épisodes', en: 'TV Series & Episodes', actFr: 'titres de feuilletons et chapitres', actEn: 'serial titles and episode hooks', t: 'title' },
      { sub: 'cs-docs', fr: 'Documentaires & Docu-Séries', en: 'Documentaries & Docuseries', actFr: 'enquêtes visuelles et récits du réel', actEn: 'nonfiction films and field investigations', t: 'title' },
      { sub: 'cs-studios', fr: 'Studios de Production & VFX', en: 'Production & VFX Studios', actFr: 'maisons d’image, montage et post-prod', actEn: 'film houses, editing, and VFX teams', t: 'brand' },
      { sub: 'cs-festivals', fr: 'Festivals, Prix & Projections', en: 'Festivals, Awards & Screenings', actFr: 'rencontres cinéphiles et sélections', actEn: 'curated screenings and film awards', t: 'event' },
      { sub: 'cs-roles', fr: 'Personnages & Archétypes d’Écran', en: 'Screen Characters & Archetypes', actFr: 'rôles principaux et seconds rôles crédibles', actEn: 'grounded leads and ensemble roles', t: 'person' },
      { sub: 'cs-films', fr: 'Courts-Métrages & Cinéma Indé', en: 'Short Films & Indie Cinema', actFr: 'projets d’auteur et formats courts', actEn: 'indie shorts and festival entries', t: 'title' },
      { sub: 'cs-series', fr: 'Anthologies & Mini-Séries', en: 'Anthologies & Miniseries', actFr: 'récits bouclés en une saison', actEn: 'self-contained limited series', t: 'title' },
      { sub: 'cs-docs', fr: 'Chroniques & Portraits Filmés', en: 'Filmed Portraits & Chronicles', actFr: 'formats biographiques et culturels', actEn: 'biographical and cultural film formats', t: 'title' },
      { sub: 'cs-studios', fr: 'Collectifs de Scénaristes', en: 'Writers’ Rooms & Collectives', actFr: 'groupes d’auteurs et labs narratifs', actEn: 'script labs and story collectives', t: 'org' },
    ],
  },
  'architecture-monuments': {
    lenses: [...MODERN_REGIONS, ...WORLD_REGIONS.slice(0, 16)],
    defaultHist: 'n/a',
    defaultNear: 'placename',
    archetypes: [
      { sub: 'arc-styles', fr: 'Styles & Mouvements Architecturaux', en: 'Architectural Styles & Eras', actFr: 'langages bâtis régionaux et contemporains', actEn: 'regional and contemporary building styles', t: 'concept', hist: 'documented' },
      { sub: 'arc-monuments', fr: 'Monuments, Ponts & Belvédères', en: 'Monuments, Bridges & Landmarks', actFr: 'ouvrages d’art et silhouettes urbaines', actEn: 'civic works and iconic landmarks', t: 'place' },
      { sub: 'arc-housing', fr: 'Résidences, Villas & Écolodges', en: 'Residences, Villas & Eco-Lodges', actFr: 'programmes résidentiels et refuges', actEn: 'residential developments and lodges', t: 'place' },
      { sub: 'arc-urban', fr: 'Éco-Quartiers, Parcs & Halles', en: 'Eco-Districts, Parks & Plazas', actFr: 'lieux publics et aménagements urbains', actEn: 'public plazas and urban masterplans', t: 'place' },
      { sub: 'arc-firms', fr: 'Cabinets & Agences d’Archi', en: 'Architecture Studios & Firms', actFr: 'identités de bureaux d’étude et ateliers', actEn: 'architectural practice brand names', t: 'brand' },
      { sub: 'arc-interiors', fr: 'Design Intérieur & Matériaux', en: 'Interior Design & Materials', actFr: 'lignes de mobilier et ambiances spatiales', actEn: 'furniture lines and interior palettes', t: 'item' },
      { sub: 'arc-monuments', fr: 'Phares, Gares & Pavillons', en: 'Lighthouses, Stations & Pavilions', actFr: 'édifices culturels et repères côtiers', actEn: 'cultural pavilions and coastal beacons', t: 'place' },
      { sub: 'arc-housing', fr: 'Lofts, Ateliers & Maisons d’Art', en: 'Lofts, Studios & Artist Homes', actFr: 'espaces hybrides vie et création', actEn: 'live-work creative spaces', t: 'place' },
      { sub: 'arc-urban', fr: 'Promenades & Jardins Publics', en: 'Promenades & Public Gardens', actFr: 'espaces verts et parcours piétons', actEn: 'greenways and botanical walks', t: 'place' },
      { sub: 'arc-firms', fr: 'Paysagistes & Scénographes', en: 'Landscape & Stage Designers', actFr: 'agences d’espace extérieur et muséographie', actEn: 'landscape and exhibition studios', t: 'brand' },
    ],
  },
  'professions-crafts': {
    lenses: [...MODERN_STYLES, ...MODERN_REGIONS],
    defaultHist: 'n/a',
    defaultNear: 'business',
    archetypes: [
      { sub: 'pc-wood-metal', fr: 'Ateliers Bois, Métal & Pierre', en: 'Wood, Metal & Stone Shops', actFr: 'menuisiers, ferronniers et tailleurs', actEn: 'woodworkers, smiths, and masons', t: 'brand' },
      { sub: 'pc-textile', fr: 'Ateliers Textile, Cuir & Fil', en: 'Textile, Leather & Loom Shops', actFr: 'tisserands, selliers et brodeurs', actEn: 'weavers, saddlers, and embroiderers', t: 'brand' },
      { sub: 'pc-paper', fr: 'Papeteries, Reliure & Gravure', en: 'Bindery, Print & Paper Mills', actFr: 'artisans du livre et typographes', actEn: 'bookbinders and letterpress makers', t: 'brand' },
      { sub: 'pc-modern-trades', fr: 'Énergie, Habitat & Techniques', en: 'Energy, Building & Tech Trades', actFr: 'entreprises techniques et installateurs', actEn: 'building and clean-energy specialists', t: 'brand' },
      { sub: 'pc-services', fr: 'Cabinets de Conseil & Indépendants', en: 'Consulting & Solo Practices', actFr: 'services spécialisés et studios solo', actEn: 'boutique consulting and solo pros', t: 'brand' },
      { sub: 'pc-heritage', fr: 'Savoir-Faire Patrimoniaux', en: 'Heritage Craft Traditions', actFr: 'métiers d’art transmis localement', actEn: 'traditional regional master crafts', t: 'org', hist: 'documented' },
      { sub: 'pc-wood-metal', fr: 'Céramistes, Verriers & Luthiers', en: 'Ceramics, Glass & Luthiers', actFr: 'créateurs de pièces uniques et d’instruments', actEn: 'vessel, glass, and instrument makers', t: 'brand' },
      { sub: 'pc-textile', fr: 'Savonneries & Teintures Naturelles', en: 'Soapmakers & Natural Dyers', actFr: 'petits ateliers botaniques et pigments', actEn: 'botanical soap and pigment studios', t: 'brand' },
      { sub: 'pc-paper', fr: 'Imprimeurs & Studios Graphiques', en: 'Printshops & Type Foundries', actFr: 'ateliers d’affiche et fonderies typographiques', actEn: 'poster shops and type foundries', t: 'brand' },
      { sub: 'pc-services', fr: 'Photographes, Traducteurs & Coachs', en: 'Photographers, Translators & Coaches', actFr: 'identités d’experts indépendants', actEn: 'independent creative service brands', t: 'brand' },
    ],
  },
  'vehicles-transport': {
    lenses: [...MODERN_STYLES, ...MODERN_REGIONS],
    defaultHist: 'n/a',
    defaultNear: 'brand',
    archetypes: [
      { sub: 'vt-auto', fr: 'Modèles Auto, EV & GT', en: 'Cars, EVs & GT Models', actFr: 'noms de véhicules de série et concepts', actEn: 'production cars and concept badges', t: 'vessel' },
      { sub: 'vt-moto-bike', fr: 'Motos, Vélos & Micromobilité', en: 'Motorcycles, Bikes & E-Mobility', actFr: 'cadres urbains, gravel et deux-roues', actEn: 'city bikes, gravel, and two-wheelers', t: 'vessel' },
      { sub: 'vt-rail', fr: 'Trains Express, Trams & Gares', en: 'Express Trains, Trams & Stations', actFr: 'lignes ferroviaires et réseaux urbains', actEn: 'rail corridors and station names', t: 'vessel' },
      { sub: 'vt-air', fr: 'Lignes Aériennes & Aéronefs', en: 'Airlines, Aircraft & Hubs', actFr: 'compagnies fictives et modèles volants', actEn: 'fictional airlines and civil aircraft', t: 'vessel' },
      { sub: 'vt-maritime', fr: 'Navires Civils, Yachts & Ferries', en: 'Civil Ships, Yachts & Ferries', actFr: 'bateaux de croisière, voiliers et péniches', actEn: 'sailboats, ferries, and river barges', t: 'vessel' },
      { sub: 'vt-logistics', fr: 'Flottes Cargo & Coopératives', en: 'Cargo Fleets & Co-ops', actFr: 'logistique durable et engins de chantier', actEn: 'freight networks and heavy rigs', t: 'org' },
      { sub: 'vt-auto', fr: 'Garages, Rallyes & Clubs Auto', en: 'Garages, Rallies & Auto Clubs', actFr: 'ateliers mécaniques et écuries de route', actEn: 'workshops and touring car clubs', t: 'org' },
      { sub: 'vt-moto-bike', fr: 'Réseaux Cyclables & Véloroutes', en: 'Cycleways & Bike Routes', actFr: 'itinéraires doux et loueurs urbains', actEn: 'scenic bike routes and rentals', t: 'place' },
      { sub: 'vt-rail', fr: 'Trains Panoramiques & de Nuit', en: 'Scenic & Sleeper Trains', actFr: 'voyages ferroviaires de charme', actEn: 'signature overnight rail journeys', t: 'vessel' },
      { sub: 'vt-air', fr: 'Drones Civils & Clubs de Vol', en: 'Civil Drones & Flying Clubs', actFr: 'aéronautique légère et cartographie aérienne', actEn: 'light aviation and survey drones', t: 'item' },
    ],
  },
  'fashion-beauty-luxury': {
    lenses: [...MODERN_STYLES, ...MODERN_REGIONS],
    defaultHist: 'n/a',
    defaultNear: 'brand',
    archetypes: [
      { sub: 'fb-couture', fr: 'Maisons de Couture & Tailleurs', en: 'Couture Houses & Tailors', actFr: 'labels élégants et collections de saison', actEn: 'refined couture houses and labels', t: 'brand' },
      { sub: 'fb-street', fr: 'Streetwear, Vintage & Sneakers', en: 'Streetwear, Vintage & Sneakers', actFr: 'drops urbains et friperies curées', actEn: 'urban drops and curated vintage shops', t: 'brand' },
      { sub: 'fb-perfume', fr: 'Parfums, Bougies & Senteurs', en: 'Perfumes, Candles & Scents', actFr: 'fragrances botaniques et ateliers olfactifs', actEn: 'signature scents and candle lines', t: 'item' },
      { sub: 'fb-skincare', fr: 'Soins, Cosmétiques & Salons', en: 'Skincare, Makeup & Salons', actFr: 'gammes dermatologiques et instituts', actEn: 'clean beauty lines and care salons', t: 'brand' },
      { sub: 'fb-jewelry', fr: 'Joaillerie, Montres & Lunettes', en: 'Jewelry, Watches & Eyewear', actFr: 'pièces fines et horlogerie indépendante', actEn: 'fine jewelry and indie watchmakers', t: 'brand' },
      { sub: 'fb-world', fr: 'Textiles & Coupes du Monde', en: 'World Textiles & Silhouettes', actFr: 'tissages traditionnels et esthétiques locales', actEn: 'traditional weaves and global garments', t: 'item', hist: 'documented' },
      { sub: 'fb-couture', fr: 'Collections Capsule & Défilés', en: 'Capsule Drops & Runways', actFr: 'thèmes de saisons et présentations mode', actEn: 'seasonal runway and capsule themes', t: 'event' },
      { sub: 'fb-perfume', fr: 'Encens, Huiles & Brumes', en: 'Incense, Oils & Mists', actFr: 'élixirs parfumés pour la maison', actEn: 'home scent blends and botanical oils', t: 'item' },
      { sub: 'fb-skincare', fr: 'Coiffure, Barbiers & Beauté', en: 'Hair Studios & Barbershops', actFr: 'salons de quartier et soins capillaires', actEn: 'neighborhood hair and grooming studios', t: 'place' },
      { sub: 'fb-jewelry', fr: 'Maroquinerie, Sacs & Ceintures', en: 'Leather Bags & Accessories', actFr: 'collections de bagagerie et petits cuirs', actEn: 'crafted bags and leather accessories', t: 'item' },
    ],
  },
  'sports-competitions': {
    lenses: [...MODERN_REGIONS, ...MODERN_STYLES],
    defaultHist: 'n/a',
    defaultNear: 'event',
    archetypes: [
      { sub: 'sc-ball', fr: 'Clubs de Sports Collectifs', en: 'Team Ball Sports Clubs', actFr: 'noms d’équipes, blasons et sections jeunes', actEn: 'team crests, clubs, and academies', t: 'org' },
      { sub: 'sc-combat', fr: 'Dojos, Rings & Arts Martiaux', en: 'Dojos, Rings & Martial Arts', actFr: 'écoles de combat et tournois martiaux', actEn: 'combat schools and martial tournaments', t: 'org' },
      { sub: 'sc-endurance', fr: 'Clubs de Trail, Course & Vélo', en: 'Trail, Run & Cycling Clubs', actFr: 'pelotons, courses en montagne et ultras', actEn: 'endurance crews and mountain races', t: 'event' },
      { sub: 'sc-water-winter', fr: 'Clubs Nautiques & Sports d’Hiver', en: 'Water & Winter Sports Clubs', actFr: 'écoles de surf, voile, ski et patin', actEn: 'surf, sailing, ski, and skate clubs', t: 'org' },
      { sub: 'sc-racket', fr: 'Raquettes, Athlétisme & Précision', en: 'Racket, Track & Precision', actFr: 'clubs de tennis, padel, golf et tir à l’arc', actEn: 'tennis, padel, golf, and archery clubs', t: 'org' },
      { sub: 'sc-venues', fr: 'Stades, Arènes & Ligues', en: 'Stadiums, Arenas & Leagues', actFr: 'enceintes sportives et coupes régionales', actEn: 'arenas, leagues, and regional cups', t: 'place' },
      { sub: 'sc-ball', fr: 'Tournois & Derbys de Quartier', en: 'Local Cups & Derbies', actFr: 'compétitions locales et coupes saisonnières', actEn: 'seasonal cups and local rivalries', t: 'event' },
      { sub: 'sc-endurance', fr: 'Marathons & Épreuves d’Étape', en: 'Marathons & Stage Races', actFr: 'grands rendez-vous route et nature', actEn: 'road marathons and stage tours', t: 'event' },
      { sub: 'sc-water-winter', fr: 'Régates & Défis Polaires', en: 'Regattas & Alpine Challenges', actFr: 'traversées maritimes et descentes', actEn: 'coastal regattas and alpine challenges', t: 'event' },
      { sub: 'sc-venues', fr: 'Trophées, Médailles & Mascottes', en: 'Trophies, Medals & Mascots', actFr: 'emblèmes de compétition et palmarès', actEn: 'award titles and team mascots', t: 'title' },
    ],
  },
  'music-genres-instruments': {
    lenses: [...WORLD_REGIONS, ...MODERN_STYLES.slice(0, 8)],
    defaultHist: 'n/a',
    defaultNear: 'event',
    archetypes: [
      { sub: 'mg-global', fr: 'Traditions & Courants Musicaux', en: 'Global Music Traditions', actFr: 'répertoires régionaux et scènes patrimoniales', actEn: 'regional repertoires and folk scenes', t: 'concept', hist: 'documented' },
      { sub: 'mg-modern', fr: 'Groupes, Duos & Collectifs DJ', en: 'Bands, Duos & DJ Collectives', actFr: 'noms de scène rock, jazz, rap et électro', actEn: 'act names for rock, jazz, hip-hop, and electronic', t: 'org' },
      { sub: 'mg-classical', fr: 'Ensembles, Chorales & Orchestres', en: 'Ensembles, Choirs & Orchestras', actFr: 'formations acoustiques et de chambre', actEn: 'chamber ensembles and vocal choirs', t: 'org' },
      { sub: 'mg-instruments', fr: 'Instruments & Ateliers de Lutherie', en: 'Instruments & Luthiers', actFr: 'cordes, percussions, vents et synthés', actEn: 'strings, percussion, winds, and synths', t: 'item' },
      { sub: 'mg-festivals', fr: 'Festivals, Clubs & Salles Live', en: 'Festivals, Clubs & Venues', actFr: 'scènes d’été, jazz clubs et résidences', actEn: 'live rooms, jazz clubs, and summer fests', t: 'event' },
      { sub: 'mg-audio', fr: 'Labels, Studios & Banques Audio', en: 'Labels, Studios & Sound Packs', actFr: 'maisons de disque et studios de mix', actEn: 'record labels, studios, and sample packs', t: 'brand' },
      { sub: 'mg-modern', fr: 'Titres d’Albums & EPs', en: 'Album, EP & Mixtape Titles', actFr: 'intitulés évocateurs pour sorties musicales', actEn: 'evocative titles for music releases', t: 'title' },
      { sub: 'mg-global', fr: 'Chants, Danses & Rituels Sonores', en: 'Chants, Dances & Sound Rituals', actFr: 'formes rythmiques et traditions dansées', actEn: 'rhythmic forms and dance traditions', t: 'concept', hist: 'documented' },
    ],
  },
  'health-wellness-medicine': {
    lenses: [...MODERN_STYLES, ...MODERN_REGIONS],
    defaultHist: 'n/a',
    defaultNear: 'business',
    archetypes: [
      { sub: 'hw-clinics', fr: 'Cliniques, Cabinets & Maisons', en: 'Clinics & Care Centers', actFr: 'structures de soins de proximité', actEn: 'local care and medical practices', t: 'place' },
      { sub: 'hw-spa', fr: 'Spas, Thermes & Retraites', en: 'Spas, Thermal Baths & Retreats', actFr: 'lieux de repos, bains et sérénité', actEn: 'restorative baths and calm retreats', t: 'place' },
      { sub: 'hw-mind', fr: 'Yoga, Méditation & Sommeil', en: 'Yoga, Meditation & Sleep', actFr: 'studios et programmes de pleine conscience', actEn: 'mindfulness studios and sleep programs', t: 'brand' },
      { sub: 'hw-herbs', fr: 'Herboristeries, Tisanes & Baumes', en: 'Herbalism, Teas & Balms', actFr: 'infusions botaniques et apothicaires', actEn: 'botanical blends and apothecaries', t: 'item' },
      { sub: 'hw-nutrition', fr: 'Nutrition, Pilates & Récupération', en: 'Nutrition, Pilates & Recovery', actFr: 'studios de mouvement et équilibre', actEn: 'movement studios and nutrition plans', t: 'brand' },
      { sub: 'hw-healthtech', fr: 'Applications Santé & Biotech', en: 'Health Apps & Biotech', actFr: 'outils numériques et recherche de soin', actEn: 'care apps and digital health ventures', t: 'brand', near: 'app' },
      { sub: 'hw-spa', fr: 'Bains Culturels & Soins du Monde', en: 'Global Bathing Traditions', actFr: 'bains nordiques, onsen et hammams inspirés', actEn: 'Nordic, onsen, and hammam-inspired venues', t: 'place' },
      { sub: 'hw-herbs', fr: 'Huiles Essentielles & Aromas', en: 'Essential Oils & Aromatics', actFr: 'synergies aromatiques et diffuseurs', actEn: 'aromatic blends and scent care', t: 'item' },
      { sub: 'hw-mind', fr: 'Rituels du Matin & Respiration', en: 'Morning Rituals & Breathwork', actFr: 'noms de séances et collections audio', actEn: 'guided breathwork and routine series', t: 'title' },
      { sub: 'hw-nutrition', fr: 'Épiceries Bio & Cures Saisonnières', en: 'Organic Pantry & Seasonal Care', actFr: 'boutiques d’alimentation consciente', actEn: 'whole-food shops and seasonal programs', t: 'brand' },
    ],
  },
  'education-academia': {
    lenses: [...MODERN_REGIONS, ...MODERN_STYLES],
    defaultHist: 'n/a',
    defaultNear: 'project',
    archetypes: [
      { sub: 'ea-schools', fr: 'Écoles, Lycées & Campus', en: 'Schools, Colleges & Campuses', actFr: 'institutions éducatives et facultés', actEn: 'schools, campuses, and faculties', t: 'org' },
      { sub: 'ea-edtech', fr: 'Plateformes EdTech & Bootcamps', en: 'EdTech Apps & Bootcamps', actFr: 'parcours d’apprentissage en ligne', actEn: 'online courses and coding academies', t: 'brand', near: 'app' },
      { sub: 'ea-libraries', fr: 'Bibliothèques & Librairies', en: 'Libraries & Indie Bookshops', actFr: 'fonds documentaires et clubs de lecture', actEn: 'libraries, archives, and bookshops', t: 'place' },
      { sub: 'ea-museums', fr: 'Musées, Galeries & Expositions', en: 'Museums, Galleries & Exhibits', actFr: 'lieux de savoir et expositions temporaires', actEn: 'museums and touring exhibitions', t: 'place' },
      { sub: 'ea-research', fr: 'Instituts, Chaires & Revues', en: 'Institutes, Chairs & Journals', actFr: 'programmes de recherche et colloques', actEn: 'research labs, grants, and journals', t: 'org' },
      { sub: 'ea-youth', fr: 'Ateliers Jeunesse & FabLabs', en: 'Youth Workshops & FabLabs', actFr: 'centres pédagogiques et camps d’été', actEn: 'hands-on youth labs and camps', t: 'org' },
      { sub: 'ea-edtech', fr: 'Cours, Modules & Certifications', en: 'Courses, Modules & Badges', actFr: 'intitulés clairs de programmes pédagogiques', actEn: 'clear learning track and badge titles', t: 'title' },
      { sub: 'ea-libraries', fr: 'Archives, Revues & Catalogues', en: 'Archives, Collections & Indexes', actFr: 'dépôts patrimoniaux et fonds rares', actEn: 'rare collections and archival indexes', t: 'title' },
      { sub: 'ea-museums', fr: 'Fondations Culturelles & Prix', en: 'Cultural Foundations & Prizes', actFr: 'mécénat et récompenses éducatives', actEn: 'foundations and scholarly awards', t: 'event' },
      { sub: 'ea-research', fr: 'Symposiums & Laboratoires', en: 'Symposiums & Think Tanks', actFr: 'cycles de conférences et groupes d’étude', actEn: 'conferences and policy study groups', t: 'event' },
    ],
  },
  'society-events-celebrations': {
    lenses: [...MODERN_REGIONS, ...WORLD_REGIONS.slice(0, 14)],
    defaultHist: 'n/a',
    defaultNear: 'event',
    archetypes: [
      { sub: 'se-seasons', fr: 'Festivals Saisonniers & Carnavals', en: 'Seasonal Festivals & Carnivals', actFr: 'parades, feux de joie et marchés festifs', actEn: 'parades, lantern nights, and fairs', t: 'event' },
      { sub: 'se-weddings', fr: 'Mariages, Lieux & Cérémonies', en: 'Weddings, Venues & Ceremonies', actFr: 'thèmes de noces, domaines et fêtes familiales', actEn: 'wedding themes, venues, and reunions', t: 'event' },
      { sub: 'se-civic', fr: 'Associations, ONG & Collectifs', en: 'Nonprofits, NGOs & Collectives', actFr: 'initiatives citoyennes et entraide locale', actEn: 'civic initiatives and local mutual aid', t: 'org' },
      { sub: 'se-clubs', fr: 'Clubs de Loisirs & Passionnés', en: 'Hobby Clubs & Local Groups', actFr: 'cercles d’échecs, photo, jardin ou lecture', actEn: 'chess, photo, garden, and craft circles', t: 'org' },
      { sub: 'se-markets', fr: 'Marchés Nocturnes & Foires', en: 'Night Markets, Fairs & Expos', actFr: 'brocantes, pop-up stores et salons', actEn: 'flea fairs, craft markets, and pop-ups', t: 'event' },
      { sub: 'se-world-days', fr: 'Célébrations du Monde', en: 'Global Cultural Celebrations', actFr: 'fêtes traditionnelles et rencontres interculturelles', actEn: 'traditional global feasts and gatherings', t: 'event', hist: 'documented' },
      { sub: 'se-seasons', fr: 'Soirées à Thème & Galas', en: 'Themed Galas & Gatherings', actFr: 'événements associatifs et réceptions', actEn: 'community galas and seasonal nights', t: 'event' },
      { sub: 'se-civic', fr: 'Coopératives & Jardins Partagés', en: 'Co-ops & Community Gardens', actFr: 'projets de quartier durables et solidaires', actEn: 'neighborhood co-ops and shared gardens', t: 'place' },
      { sub: 'se-clubs', fr: 'Rencontres & Cercles d’Échange', en: 'Meetups & Exchange Circles', actFr: 'cafés langues, clubs débat et sorties', actEn: 'language cafes, debate groups, and walks', t: 'org' },
      { sub: 'se-markets', fr: 'Salons Artisanaux & Bookfairs', en: 'Craft Expos & Book Fairs', actFr: 'rassemblements de créateurs et éditeurs', actEn: 'maker expos and indie book fairs', t: 'event' },
    ],
  },
};

function cleanJoin(a: string, b: string, sep: string): string {
  return `${a}${sep}${b}`;
}

/**
 * Generates deterministically unique, domain-authentic, globally diverse CategorySeed records
 * to fill a given family from its current curated count up to `needed` (total 250 per family).
 * Zero numeric suffixes, zero duplicate FR/EN names, strict historicalBasis discipline.
 */
export function buildWorldExpansionSeeds(
  familyId: CatalogFamilyId,
  needed: number,
  reservedNamesFr: Set<string>,
  reservedNamesEn: Set<string>
): CategorySeed[] {
  if (needed <= 0) return [];
  const plan = PLANS[familyId];
  const out: CategorySeed[] = [];

  // Interleave archetypes and lenses to maximize thematic & geographic variety immediately
  outer: for (let lIdx = 0; lIdx < plan.lenses.length; lIdx++) {
    const lens = plan.lenses[lIdx];
    for (let aIdx = 0; aIdx < plan.archetypes.length; aIdx++) {
      if (out.length >= needed) break outer;
      const arch = plan.archetypes[(aIdx + lIdx) % plan.archetypes.length];

      const nameFr = cleanJoin(arch.fr, lens.fr, ' — ');
      const nameEn = cleanJoin(lens.en, arch.en, ' ');

      if (reservedNamesFr.has(nameFr.toLowerCase()) || reservedNamesEn.has(nameEn.toLowerCase())) {
        continue;
      }

      const hist: HistoricalBasis =
        familyId === 'mythology' || familyId === 'history-civilizations'
          ? (arch.hist === 'documented' ? 'documented' : 'fictional_inspired')
          : (arch.hist || plan.defaultHist);

      const pFr = `${arch.actFr} ${lens.ctxFr}`;
      const pEn = `${arch.actEn} ${lens.ctxEn}`;
      const prio: CatalogPriority = lIdx < 6 ? 'high' : lIdx < 16 ? 'medium' : 'low';

      reservedNamesFr.add(nameFr.toLowerCase());
      reservedNamesEn.add(nameEn.toLowerCase());

      out.push({
        sub: arch.sub,
        fr: nameFr,
        en: nameEn,
        pFr,
        pEn,
        t: arch.t,
        prio,
        hist,
        near: arch.near || plan.defaultNear,
      });
    }
  }

  // Fallback with secondary creative qualifiers (never numeric suffixes) if a family has fewer unique pairs
  const extraQualifiersFr = [
    ['Édition Classique', 'Classic Edition', 'en registre classique intemporel', 'in timeless classic register'],
    ['Édition Contemporaine', 'Contemporary Edition', 'avec une tonalité résolument actuelle', 'with a crisp contemporary tone'],
    ['Édition Poétique', 'Poetic Edition', 'à sonorité lyrique et évocatrice', 'with lyrical evocative cadence'],
    ['Édition Compacte', 'Compact Edition', 'en formats courts et mémorables', 'in short memorable formats'],
    ['Édition Épique', 'Epic Edition', 'taillée pour les grandes fresques', 'crafted for grand-scale sagas'],
    ['Édition Intimiste', 'Intimate Edition', 'adaptée aux récits à échelle humaine', 'suited to close character-driven tales'],
  ] as const;

  outer2: for (let qIdx = 0; qIdx < extraQualifiersFr.length; qIdx++) {
    const [qFr, qEn, qCtxFr, qCtxEn] = extraQualifiersFr[qIdx];
    for (let lIdx = 0; lIdx < plan.lenses.length; lIdx++) {
      const lens = plan.lenses[lIdx];
      for (let aIdx = 0; aIdx < plan.archetypes.length; aIdx++) {
        if (out.length >= needed) break outer2;
        const arch = plan.archetypes[aIdx];
        const nameFr = `${arch.fr} (${lens.fr}, ${qFr})`;
        const nameEn = `${lens.en} ${arch.en} — ${qEn}`;
        if (reservedNamesFr.has(nameFr.toLowerCase()) || reservedNamesEn.has(nameEn.toLowerCase())) {
          continue;
        }
        const hist: HistoricalBasis =
          familyId === 'mythology' || familyId === 'history-civilizations'
            ? (arch.hist === 'documented' ? 'documented' : 'fictional_inspired')
            : (arch.hist || plan.defaultHist);

        reservedNamesFr.add(nameFr.toLowerCase());
        reservedNamesEn.add(nameEn.toLowerCase());

        out.push({
          sub: arch.sub,
          fr: nameFr,
          en: nameEn,
          pFr: `${arch.actFr} ${lens.ctxFr}, ${qCtxFr}`,
          pEn: `${arch.actEn} ${lens.ctxEn}, ${qCtxEn}`,
          t: arch.t,
          prio: 'low',
          hist,
          near: arch.near || plan.defaultNear,
        });
      }
    }
  }

  return out;
}
