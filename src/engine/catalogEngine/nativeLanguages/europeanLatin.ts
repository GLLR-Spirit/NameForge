import { applyTurkishSuffix } from '../../../services/languageMorphology';
import type {
  ArchetypeLexicon,
  CatalogToneStyle,
  EntityArchetype,
  LocalizedTemplateSet,
  NativeLanguagePack,
  OfficialLocale16,
} from '../types';

/**
 * European & Southeast Asian Latin-Script Native Language Packs:
 * en, fr, es, de, pt, it, nl, pl, tr (with vowel harmony), id.
 */

const LATIN_FORBIDDEN = ['undefined', 'null', 'NaN', '{', '}', '  '];

function cleanSpaces(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/\s{2,}/g, ' ')
    .replace(/\bde\s+([AEIOUÀÂÄÉÈÊËÎÏÔÖÙÛÜŸaeiouàâäéèêëîïôöùûüÿHh])/g, "d'$1")
    .replace(/\bdi\s+([AEIOUÀÈÉÌÒÙaeiouàèéìòù])/g, "d'$1")
    .replace(/\bde\s+le\b/gi, 'du')
    .replace(/\bde\s+les\b/gi, 'des')
    .replace(/\bde\s+el\b/gi, 'del')
    .replace(/\s+([,.:;!?])/g, '$1')
    .replace(/^[\s\-·,.;:!?/\\]+|[\s\-·,.;:!?/\\]+$/g, '')
    .trim();
}

function cleanEnglish(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+([,.:;!?])/g, '$1')
    .replace(/^[\s\-·,.;:!?/\\]+|[\s\-·,.;:!?/\\]+$/g, '')
    .trim();
}

function cleanFrench(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/\s{2,}/g, ' ')
    .replace(/\bde\s+le\b/gi, 'du')
    .replace(/\bde\s+les\b/gi, 'des')
    .replace(/\bdu\s+([AEIOUÀÂÉÈÊÎÏÔÙÛaeiouàâéèêîïôùû])/g, "de l'$1")
    .replace(/\bde\s+([AEIOUÀÂÉÈÊÎÏÔÙÛaeiouàâéèêîïôùû])/g, "d'$1")
    .replace(/\s+([,.:;!?])/g, '$1')
    .replace(/^[\s\-·,.;:!?/\\]+|[\s\-·,.;:!?/\\]+$/g, '')
    .trim();
}

function cleanPortuguese(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/\s{2,}/g, ' ')
    .replace(/\bde\s+o\b/gi, 'do')
    .replace(/\bde\s+a\b/gi, 'da')
    .replace(/\bde\s+os\b/gi, 'dos')
    .replace(/\bde\s+as\b/gi, 'das')
    .replace(/^[\s\-·,.;:!?/\\]+|[\s\-·,.;:!?/\\]+$/g, '')
    .trim();
}

function cleanSpanish(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/\s{2,}/g, ' ')
    .replace(/\bde\s+el\b/gi, 'del')
    .replace(/^[\s\-·,.;:!?/\\]+|[\s\-·,.;:!?/\\]+$/g, '')
    .trim();
}

function cleanTurkish(raw: string): string {
  return raw
    .normalize('NFC')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s\-·,.;:!?/\\]+|[\s\-·,.;:!?/\\]+$/g, '')
    .trim();
}

function capFirst(word: string): string {
  if (!word) return word;
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function joinGermanic(a: string, b: string): string {
  const x = a.trim();
  const y = b.trim();
  if (!x) return y;
  if (!y) return x;
  if (x.toLowerCase() === y.toLowerCase()) return x;
  if (x.length + y.length <= 16 && !x.includes(' ') && !y.includes(' ')) {
    return `${capFirst(x)}${y.toLowerCase()}`;
  }
  return `${x} ${y}`;
}

function joinRomance(a: string, b: string): string {
  const x = a.trim();
  const y = b.trim();
  if (!x) return y;
  if (!y) return x;
  return x.toLowerCase() === y.toLowerCase() ? x : `${x} ${y}`;
}

function makeTemplates(order: 'head-first' | 'mod-first' | 'turkish'): Record<EntityArchetype, LocalizedTemplateSet> {
  const make = (short: string[], medium: string[], long: string[]): LocalizedTemplateSet => ({ short, medium, long });
  const stdMod = make(
    ['{mod} {noun}', '{root}{suf}', '{tone} {root}'],
    ['{mod} {root} {noun}', '{tone} {noun} {of} {root}', '{root} {noun}'],
    ['{tone} {mod} {root} {noun}', '{epithet} {of} {mod} {root}', '{noun} {of} {root} {and} {mod}']
  );
  const stdHead = make(
    ['{noun} {mod}', '{root}{suf}', '{noun} {of} {root}'],
    ['{noun} {of} {root}', '{noun} {mod} {of} {root}', '{tone} {noun} {root}'],
    ['{noun} {mod} {of} {root} {and} {tone}', '{epithet} {of} {root} {mod}', '{noun} {of} {tone} {root}']
  );
  const stdTr = make(
    ['{root} {noun}', '{root}{suf}', '{mod} {noun}'],
    ['{mod} {root} {noun}', '{tone} {root} {noun}', '{root} {epithet}'],
    ['{tone} {mod} {root} {noun}', '{root} {and} {mod} {noun}', '{mod} {root} {epithet}']
  );
  const base = order === 'mod-first' ? stdMod : order === 'turkish' ? stdTr : stdHead;
  const charTpl = make(
    ['{first} {fam}', '{root}{suf}', '{first} {mod}'],
    ['{first} {fam}', '{first} {of} {root}', '{first}, {noun} {mod}'],
    ['{first} {fam}, {epithet} {of} {root}', '{first} {of} {tone} {root}', '{tone} {first} {fam}']
  );
  const placeTpl = order === 'mod-first'
    ? make(['{root}{suf}', '{mod} {noun}', '{tone} {noun}'], ['{mod} {root} {noun}', '{tone} {root}{suf}', '{noun} {of} {root}'], ['{tone} {mod} {root} {noun}', '{epithet} {of} {root} {mod}', '{noun} {of} {root} {and} {mod}'])
    : make(['{noun} {of} {root}', '{root}{suf}', '{noun} {mod}'], ['{noun} {of} {mod} {root}', '{noun} {tone} {of} {root}', '{noun} {of} {root}'], ['{noun} {of} {tone} {root} {and} {mod}', '{epithet} {of} {mod} {root}', '{noun} {mod} {of} {root}']);
  const brandTpl = order === 'mod-first'
    ? make(['{root}{suf}', '{mod}{root}', '{tone} {root}'], ['{mod} {root} {noun}', '{root} {and} {mod}', '{tone} {root}{suf}'], ['{tone} {root} {noun}', '{root} · {mod} {noun}', '{mod} {root} {and} {tone}'])
    : make(['{root}{suf}', '{noun} {root}', '{root} {mod}'], ['{noun} {of} {root}', '{root} {and} {mod}', '{root} {tone} {noun}'], ['{noun} {of} {root} {mod}', '{root} · {mod} {noun}', '{epithet} {of} {root}']);
  const artTpl = order === 'mod-first'
    ? make(['{mod} {noun}', '{tone} {root}', '{root} {noun}'], ['{the} {mod} {root} {noun}', '{noun} {of} {root}', '{root} {and} {mod}'], ['{the} {tone} {noun} {of} {root} {and} {mod}', '{epithet} {of} {mod} {root}', '{noun} {of} {tone} {root}'])
    : make(['{noun} {of} {root}', '{noun} {mod}', '{root} {and} {mod}'], ['{noun} {of} {root} {mod}', '{noun} {tone} {of} {root}', '{epithet} {of} {root}'], ['{noun} {of} {tone} {root} {and} {mod}', '{epithet} {of} {root} {mod}', '{noun} {mod} {of} {root}']);

  return {
    character: charTpl,
    creature: base,
    dragon: base,
    deity: base,
    place: placeTpl,
    building: placeTpl,
    org: base,
    brand: brandTpl,
    product: brandTpl,
    artifact: base,
    vehicle: base,
    tech: brandTpl,
    food: brandTpl,
    art_title: artTpl,
    event: base,
    concept: base,
  };
}

function makeSimpleArch(
  map: Record<EntityArchetype, [string[], string[], string[], string[]]>
): Record<EntityArchetype, ArchetypeLexicon> {
  const out = {} as Record<EntityArchetype, ArchetypeLexicon>;
  (Object.keys(map) as EntityArchetype[]).forEach((k) => {
    const [nouns, epithets, prefixes, suffixes] = map[k];
    out[k] = { nouns, epithets, prefixes, suffixes };
  });
  return out;
}

export const ENGLISH_PACK: NativeLanguagePack = {
  locale: 'en',
  nativeName: 'English',
  scriptFamily: 'Latin',
  dir: 'ltr',
  syllableOnsets: ['al', 'ar', 'br', 'ca', 'el', 'er', 'fa', 'ga', 'ka', 'la', 'ma', 'no', 'or', 'ra', 'sa', 'th', 'va', 've', 'za'],
  syllableNuclei: ['a', 'e', 'i', 'o', 'u', 'ae', 'ia', 'io'],
  syllableCodas: ['n', 'r', 'l', 's', 'm', 't', 'd', 'k', ''],
  connectors: { of: 'of', and: '&', the: 'The', from: 'from', orderOf: 'Order of', houseOf: 'House of' },
  personFirst: ['Rowan', 'Clara', 'Julian', 'Maren', 'Arthur', 'Nora', 'Alden', 'Iris', 'Callum', 'Elena', 'Caleb', 'Sylvie', 'Owen', 'Freya', 'Miles', 'Tessa', 'Damian', 'Lydia', 'Graham', 'Helena', 'Leo', 'Miriam', 'Elias', 'Camille', 'Nolan', 'Astrid', 'Henry', 'Maeve', 'Simon', 'Beatrice'],
  personFamily: ['Mercer', 'Hale', 'Thorne', 'Aldridge', 'Rowe', 'Ashford', 'Bell', 'Carver', 'Vance', 'Harlow', 'Sinclair', 'Blackwood', 'Kestrel', 'Winters', 'Cross', 'Whitaker', 'Bramwell', 'Sterling', 'Fairchild', 'Locke', 'Galloway', 'Sutton', 'Langley', 'Hollis', 'Morrow', 'Baird', 'Penrose', 'Redmond', 'Kincaid', 'Caldwell'],
  toneMods: {
    balanced: ['Clear', 'True', 'Bright', 'Steady', 'Fair', 'Civic', 'Vivid', 'Open'],
    epic: ['Grand', 'Sovereign', 'Mighty', 'Eternal', 'High', 'Bold', 'Iron', 'Vast'],
    poetic: ['Silver', 'Quiet', 'Mistborn', 'Velvet', 'Pale', 'Linden', 'Soft', 'Amber'],
    minimal: ['Pure', 'Plain', 'Still', 'Crisp', 'Spare', 'Clean', 'Core', 'Bare'],
    ancient: ['Elder', 'Old', 'First', 'Lost', 'Prime', 'Mossbound', 'Deep', 'Runed'],
    modern: ['Next', 'Swift', 'Prime', 'Pulse', 'Nova', 'Peak', 'Grid', 'Shift'],
    dark: ['Ashen', 'Grim', 'Dusk', 'Hollow', 'Black', 'Bleak', 'Night', 'Obsidian'],
    noble: ['Royal', 'Gilded', 'Regal', 'Crown', 'Aureate', 'August', 'Stately', 'Peerless'],
  },
  archetypes: makeSimpleArch({
    character: [['Warden', 'Knight', 'Sage', 'Scout', 'Herald', 'Keeper', 'Seeker', 'Steward'], ['Bearer', 'Heir', 'Watcher', 'Speaker', 'Vanguard'], ['High', 'Old', 'First', 'True'], ['ton', 'well', 'ford', 'holm', 'wyn', 'ric', 'len', 'mar']],
    creature: [['Beast', 'Wolf', 'Hawk', 'Stag', 'Lynx', 'Serpent', 'Griffin', 'Hound'], ['Stalker', 'Spirit', 'Guardian', 'Howler', 'Born'], ['Wild', 'Pale', 'Dire', 'Elder'], ['fang', 'wing', 'claw', 'mane', 'pelt', 'horn', 'maw', 'back']],
    dragon: [['Dragon', 'Wyrm', 'Drake', 'Wyvern', 'Lindworm', 'Skydrake'], ['Sovereign', 'Scourge', 'Wing', 'Roar', 'Scale', 'Bane'], ['Elder', 'Dread', 'High', 'Gilded'], ['rax', 'thor', 'wing', 'scale', 'wyrm', 'fang', 'maw', 'drake']],
    deity: [['Deity', 'Patron', 'Oracle', 'Spirit', 'Maker', 'Warden', 'Sovereign'], ['Keeper', 'Voice', 'Herald', 'Light', 'Oath'], ['High', 'All', 'Prime', 'Dawn'], ['ion', 'ael', 'ora', 'eth', 'os', 'um', 'ar', 'en']],
    place: [['Vale', 'Reach', 'Harbor', 'Haven', 'Ridge', 'Hollow', 'Basin', 'Ford', 'Marsh', 'Arch'], ['March', 'Shire', 'Crossing', 'Point', 'Downs'], ['North', 'South', 'East', 'West', 'Old', 'New'], ['vale', 'ford', 'port', 'shire', 'wick', 'haven', 'stead', 'moor', 'bridge', 'field']],
    building: [['Citadel', 'Keep', 'Hall', 'Tower', 'Spire', 'Hall', 'Manor', 'Abbey', 'Vault', 'Gate'], ['Bastion', 'Court', 'Sanctum', 'Gallery'], ['High', 'Stone', 'White', 'Old'], ['keep', 'hall', 'gate', 'spire', 'hold', 'house', 'court', 'tower']],
    org: [['Order', 'Guild', 'League', 'Circle', 'Company', 'Compact', 'Syndicate', 'Council'], ['Brethren', 'Wardens', 'Cohort', 'Alliance'], ['Free', 'Grand', 'Iron', 'Silver'], ['guild', 'core', 'ward', 'pact', 'band', 'ring', 'mark', 'line']],
    brand: [['Works', 'House', 'Studio', 'Foundry', 'Goods', 'Supply', 'Craft', 'Atelier', 'Co.'], ['Edition', 'Select', 'Standard', 'Atelier'], ['New', 'North', 'True', 'Craft'], ['ly', 'io', 'co', 'works', 'lab', 'craft', 'smith', 'forge', 'well', 'mark']],
    product: [['Series', 'Model', 'Edition', 'Kit', 'Unit', 'Pack', 'Line', 'Tool', 'System'], ['Edition', 'Release', 'Classic', 'Select'], ['Pro', 'Core', 'Prime', 'Neo'], ['x', 'one', 'pro', 'core', 'kit', 'lite', 'max', 'plus']],
    artifact: [['Blade', 'Shield', 'Signet', 'Mirror', 'Crown', 'Bow', 'Lance', 'Codex', 'Amulet', 'Lantern'], ['Relic', 'Heirloom', 'Seal', 'Token'], ['Old', 'Forged', 'Bound', 'Gilded'], ['blade', 'brand', 'seal', 'glass', 'crown', 'ward', 'key', 'stone']],
    vehicle: [['Vessel', 'Cruiser', 'Express', 'Skiff', 'Liner', 'Runner', 'Craft', 'Frigate', 'Carriage'], ['Vector', 'Voyager', 'Wing', 'Hauler'], ['Swift', 'Iron', 'Star', 'Deep'], ['runner', 'craft', 'wing', 'liner', 'ship', 'strider', 'fleet', 'rider']],
    tech: [['Engine', 'Core', 'Mesh', 'Protocol', 'Grid', 'Stack', 'Runtime', 'Hub', 'Bridge', 'Node'], ['Layer', 'Kernel', 'Matrix', 'Flow'], ['Open', 'Fast', 'Smart', 'Edge'], ['sync', 'flow', 'grid', 'mesh', 'core', 'node', 'stack', 'forge', 'base', 'link']],
    food: [['Kitchen', 'Roastery', 'Bakery', 'Table', 'Bistro', 'Pantry', 'Cellar', 'Canteen', 'Parlor'], ['Harvest', 'Hearth', 'Larder', 'Kettle'], ['Warm', 'Fresh', 'Wild', 'Hearth'], ['bake', 'roast', 'plate', 'hearth', 'table', 'mill', 'oven', 'brew']],
    art_title: [['Chronicle', 'Ballad', 'Echoes', 'Almanac', 'Record', 'Nocturne', 'Notes', 'Canticle', 'Tales'], ['Memories', 'Letters', 'Chapters', 'Songs'], ['Quiet', 'Last', 'First', 'Long'], ['song', 'verse', 'tale', 'line', 'lore', 'mark', 'book', 'note']],
    event: [['Festival', 'Fair', 'Summit', 'Games', 'Market', 'Gathering', 'Cup', 'Gala', 'Expo', 'Week'], ['Days', 'Nights', 'Season', 'Meet'], ['Grand', 'Spring', 'Autumn', 'Winter'], ['fest', 'con', 'fair', 'cup', 'week', 'meet', 'show', 'run']],
    concept: [['Principle', 'Method', 'Doctrine', 'Way', 'Cycle', 'Model', 'Practice', 'Canon', 'Theory'], ['Ethos', 'Compass', 'Framework', 'Pattern'], ['First', 'Clear', 'Living', 'Open'], ['ism', 'way', 'law', 'path', 'form', 'flow', 'code', 'rule']],
  }),
  templates: makeTemplates('mod-first'),
  lengthBounds: { short: [3, 18], medium: [5, 28], long: [7, 40] },
  forbiddenSubstrings: LATIN_FORBIDDEN,
  postProcess: cleanEnglish,
  joinRoots: joinGermanic,
  conventionNote: 'English compound coinages, epithets, and archetype-specific structures (creative/inspired)',
};

export const FRENCH_PACK: NativeLanguagePack = {
  locale: 'fr',
  nativeName: 'Français',
  scriptFamily: 'Latin',
  dir: 'ltr',
  syllableOnsets: ['al', 'ar', 'br', 'cl', 'de', 'el', 'fa', 'ga', 'la', 'ma', 'no', 'or', 'pa', 'ra', 'sa', 'va', 've'],
  syllableNuclei: ['a', 'e', 'é', 'i', 'o', 'u', 'au', 'oi'],
  syllableCodas: ['l', 'n', 'r', 's', 't', 'c', 'm', ''],
  connectors: { of: 'de', and: 'et', the: 'Le', from: 'de', orderOf: 'Ordre de', houseOf: 'Maison de' },
  personFirst: ['Camille', 'Théo', 'Léa', 'Bastien', 'Inès', 'Julien', 'Margaux', 'Lucas', 'Chloé', 'Adrien', 'Noémie', 'Hugo', 'Claire', 'Raphaël', 'Céline', 'Antoine', 'Élodie', 'Mathis', 'Manon', 'Arthur', 'Maëlle', 'Victor', 'Hélène', 'Rémi', 'Solène', 'Gabriel', 'Lucie', 'Valentin', 'Aurore', 'Louis'],
  personFamily: ['Moreau', 'Laurent', 'Lefèvre', 'Fontaine', 'Delacroix', 'Mercier', 'Chevalier', 'Gauthier', 'Beaulieu', 'Marchand', 'Dupont', 'Deschamps', 'Pelletier', 'Caron', 'Rousseau', 'Dumont', 'Bouchard', 'Valette', 'Lemoine', 'Humbert', 'Chauvet', 'Barreau', 'Vasseur', 'Giraud', 'Renaud', 'Lacroix', 'Delorme', 'Perrin', 'Aubry', 'Benoît'],
  toneMods: {
    balanced: ['Clair', 'Juste', 'Vif', 'Libre', 'Serein', 'Net', 'Franc', 'Doux'],
    epic: ['Grand', 'Souverain', 'Majestueux', 'Éternel', 'Ardent', 'Puissant', 'Suprême', 'Indomptable'],
    poetic: ['Argenté', 'Discret', 'Brumeux', 'Velours', 'Pâle', 'Limpide', 'Rêveur', 'Ambré'],
    minimal: ['Pur', 'Simple', 'Calme', 'Sobre', 'Clair', 'Nu', 'Exact', 'Essentiel'],
    ancient: ['Ancien', 'Vieux', 'Séculaire', 'Oublié', 'Primordial', 'Antic', 'Lointain', 'Vénérable'],
    modern: ['Neuf', 'Agile', 'Vif', 'Actuel', 'Direct', 'Ouvert', 'Précis', 'Fluide'],
    dark: ['Cendre', 'Sombre', 'Nocturne', 'Obsidien', 'Obscur', 'Crépusculaire', 'Muette', 'Froid'],
    noble: ['Royal', 'Doré', 'Auguste', 'Couronné', 'Altier', 'Noble', 'Solaire', 'Fier'],
  },
  archetypes: makeSimpleArch({
    character: [['Gardien', 'Chevalier', 'Sage', 'Héraut', 'Veilleur', 'Voyageur', 'Maître', 'Émissaire'], ['Porteur', 'Héritier', 'Vigie', 'Guide', 'Sentinelle'], ['Grand', 'Vieux', 'Franc', 'Noble'], ['val', 'mont', 'clair', 'cour', 'fer', 'fort', 'vent', 'roc']],
    creature: [['Bête', 'Loup', 'Faucon', 'Cerf', 'Lynx', 'Serpent', 'Griffon', 'Corbeau'], ['Esprit', 'Gardien', 'Ombre', 'Sentinelle', 'Hurleur'], ['Sauvage', 'Pâle', 'Fier', 'Ancien'], ['griffe', 'aile', 'croc', 'peau', 'corne', 'pas', 'voix', 'vent']],
    dragon: [['Dragon', 'Wyverne', 'Vouivre', 'Drake', 'Grand Dragon', 'Serpent Ailé'], ['Souverain', 'Souffle', 'Écaille', 'Aile', 'Rugissement'], ['Ancien', 'Doré', 'Noir', 'Ailé'], ['droc', 'gnar', 'vyr', 'ion', 'ax', 'or', 'ael', 'is']],
    deity: [['Divinité', 'Oracle', 'Esprit', 'Génie', 'Gardien', 'Veilleur', 'Astre'], ['Voix', 'Lumière', 'Serment', 'Protecteur', 'Source'], ['Haut', 'Grand', 'Ancien', 'Pur'], ['on', 'iel', 'ora', 'ès', 'ar', 'en', 'us', 'is']],
    place: [['Val', 'Vallée', 'Havre', 'Port', 'Crête', 'Combe', 'Bassin', 'Gué', 'Marais', 'Cap'], ['Marches', 'Territoire', 'Rives', 'Passage'], ['Haut', 'Bas', 'Grand', 'Petit', 'Vieux', 'Neuf'], ['val', 'mont', 'port', 'bourg', 'bois', 'roc', 'champ', 'ville', 'fort', 'pré']],
    building: [['Citadelle', 'Donjon', 'Tour', 'Manoir', 'Bastion', 'Palais', 'Abbaye', 'Halle', 'Porte', 'Sanctuaire'], ['Parvis', 'Cour', 'Galerie', 'Voûte'], ['Grand', 'Haut', 'Vieux', 'Blanc'], ['cour', 'tour', 'porte', 'salle', 'toit', 'mur', 'fort', 'dome']],
    org: [['Ordre', 'Guilde', 'Ligue', 'Cercle', 'Compagnie', 'Confrérie', 'Conseil', 'Alliance'], ['Gardiens', 'Pionniers', 'Cohortes', 'Frères'], ['Libre', 'Grand', 'Nouveau', 'Ancien'], ['guilde', 'ligue', 'cercle', 'pacte', 'rang', 'corps', 'camp', 'clan']],
    brand: [['Maison', 'Atelier', 'Studio', 'Fabrique', 'Comptoir', 'Manufacture', 'Collectif', 'Édition'], ['Signature', 'Sélection', 'Création', 'Atelier'], ['Bel', 'Bon', 'Vrai', 'Pur'], ['elle', 'ine', 'eau', 'air', 'art', 'lab', 'or', 'is']],
    product: [['Série', 'Modèle', 'Édition', 'Coffret', 'Ligne', 'Gamme', 'Outil', 'Formule'], ['Sélection', 'Édition', 'Essentiel', 'Atelier'], ['Nouveau', 'Pur', 'Vif', 'Fin'], ['pro', 'plus', 'pur', 'neo', 'fin', 'un', 'max', 'net']],
    artifact: [['Lame', 'Bouclier', 'Sceau', 'Miroir', 'Couronne', 'Arc', 'Lance', 'Codex', 'Amulette', 'Lanterne'], ['Relique', 'Trésor', 'Emblème', 'Héritage'], ['Ancien', 'Forgé', 'Doré', 'Scellé'], ['lame', 'sceau', 'or', 'fer', 'clé', 'verre', 'fil', 'feu']],
    vehicle: [['Navire', 'Vaisseau', 'Express', 'Frégate', 'Brigantin', 'Chariot', 'Aéronef', 'Galion', 'Rame'], ['Cap', 'Voile', 'Sillage', 'Aile'], ['Rapide', 'Fier', 'Blanc', 'Noir'], ['nef', 'voile', 'cap', 'rail', 'vent', 'flot', 'air', 'bord']],
    tech: [['Moteur', 'Cœur', 'Réseau', 'Protocole', 'Grille', 'Socle', 'Module', 'Noeud', 'Passerelle'], ['Couche', 'Noyau', 'Flux', 'Matrice'], ['Clair', 'Rapide', 'Libre', 'Actif'], ['flux', 'net', 'code', 'lien', 'base', 'lab', 'sys', 'nex']],
    food: [['Cuisine', 'Brûlerie', 'Boulangerie', 'Table', 'Bistrot', 'Cave', 'Épicerie', 'Comptoir', 'Salon'], ['Saveur', 'Arôme', 'Terroir', 'Fournée'], ['Bon', 'Frais', 'Chaud', 'Vrai'], ['pain', 'sel', 'miel', 'thé', 'vin', 'four', 'feu', 'pot']],
    art_title: [['Chronique', 'Ballade', 'Échos', 'Almanach', 'Carnet', 'Nocturne', 'Récits', 'Cantique', 'Pages'], ['Mémoires', 'Lettres', 'Chants', 'Chapitres'], ['Dernier', 'Premier', 'Long', 'Doux'], ['chant', 'vers', 'mot', 'rêve', 'voix', 'note', 'air', 'ton']],
    event: [['Festival', 'Foire', 'Sommet', 'Jeux', 'Marché', 'Rencontre', 'Coupe', 'Gala', 'Salon', 'Semaine'], ['Jours', 'Nuits', 'Saison', 'Rendez-vous'], ['Grand', 'Beau', 'Vif', 'Libre'], ['fest', 'gala', 'tour', 'bal', 'jeu', 'prix', 'jour', 'soir']],
    concept: [['Principe', 'Méthode', 'Doctrine', 'Voie', 'Cycle', 'Modèle', 'Pratique', 'Canon', 'Théorie'], ['Esprit', 'Boussole', 'Cadre', 'Trame'], ['Premier', 'Clair', 'Vivant', 'Libre'], ['isme', 'voie', 'loi', 'art', 'sens', 'mode', 'rythme', 'ton']],
  }),
  templates: makeTemplates('head-first'),
  lengthBounds: { short: [3, 20], medium: [5, 32], long: [7, 44] },
  forbiddenSubstrings: LATIN_FORBIDDEN,
  postProcess: cleanFrench,
  joinRoots: joinRomance,
  conventionNote: 'Formes composées et épithètes idiomatiques en français avec élisions naturelles (création / inspiration)',
};

export const SPANISH_PACK: NativeLanguagePack = {
  locale: 'es',
  nativeName: 'Español',
  scriptFamily: 'Latin',
  dir: 'ltr',
  syllableOnsets: ['al', 'ar', 'br', 'ca', 'da', 'el', 'fa', 'ga', 'la', 'ma', 'na', 'or', 'pa', 'ra', 'sa', 'va', 'za'],
  syllableNuclei: ['a', 'e', 'i', 'o', 'u', 'ia', 'ue'],
  syllableCodas: ['l', 'n', 'r', 's', 'z', ''],
  connectors: { of: 'de', and: 'y', the: 'El', from: 'de', orderOf: 'Orden de', houseOf: 'Casa de' },
  personFirst: ['Mateo', 'Lucía', 'Diego', 'Sofía', 'Álvaro', 'Valentina', 'Hugo', 'Camila', 'Pablo', 'Martina', 'Adrián', 'Elena', 'Javier', 'Paula', 'Nicolás', 'Clara', 'Sergio', 'Julia', 'Iván', 'Alma', 'Raúl', 'Vega', 'Daniel', 'Inés', 'Marcos', 'Ariadna', 'Andrés', 'Noa', 'Tomás', 'Beatriz'],
  personFamily: ['Navarro', 'Vargas', 'Castillo', 'Mendoza', 'Serrano', 'Herrera', 'Salazar', 'Ríos', 'Montes', 'Ortega', 'Aguilar', 'Delgado', 'Cordero', 'Vega', 'Cabrera', 'Fuentes', 'Blanco', 'Molina', 'Reyes', 'Morales', 'Sánchez', 'Peña', 'Solís', 'Luna', 'Sierra', 'Guerrero', 'Paredes', 'Romero', 'Lara', 'Bravo'],
  toneMods: {
    balanced: ['Claro', 'Fiel', 'Vivo', 'Libre', 'Sereno', 'Noble', 'Firme', 'Puro'],
    epic: ['Gran', 'Soberano', 'Eterno', 'Fuerte', 'Alto', 'Bravo', 'Supremo', 'Magno'],
    poetic: ['Suave', 'Bruma', 'Plata', 'Sereno', 'Lento', 'Sutil', 'Ámbar', 'Alba'],
    minimal: ['Puro', 'Simple', 'Calma', 'Breve', 'Limpio', 'Claro', 'Exacto', 'Base'],
    ancient: ['Antiguo', 'Viejo', 'Eterno', 'Lejano', 'Primero', 'Ancestral', 'Oculto', 'Sacro'],
    modern: ['Nuevo', 'Ágil', 'Vivo', 'Actual', 'Directo', 'Abierto', 'Pulso', 'Fresco'],
    dark: ['Oscuro', 'Ceniza', 'Nocturno', 'Sombra', 'Sombrío', 'Frío', 'Negro', 'Silente'],
    noble: ['Real', 'Dorado', 'Augusto', 'Ilustre', 'Regio', 'Excelso', 'Solar', 'Digno'],
  },
  archetypes: makeSimpleArch({
    character: [['Guardián', 'Caballero', 'Sabio', 'Heraldo', 'Vigía', 'Viajero', 'Maestro', 'Centinela'], ['Portador', 'Heredero', 'Guía', 'Voz', 'Custodio'], ['Gran', 'Viejo', 'Fiel', 'Buen'], ['dor', 'mir', 'val', 'sol', 'mar', 'rio', 'ero', 'ón']],
    creature: [['Bestia', 'Lobo', 'Halcón', 'Ciervo', 'Lince', 'Sierpe', 'Grifo', 'Cuervo'], ['Espíritu', 'Guardián', 'Sombra', 'Vigía', 'Eco'], ['Salvaje', 'Blanco', 'Bravo', 'Viejo'], ['garra', 'ala', 'colmillo', 'pie', 'cuerno', 'voz', 'cola', 'luz']],
    dragon: [['Dragón', 'Sierpe', 'Draco', 'Guiverno', 'Gran Dragón', 'Alado'], ['Soberano', 'Aliento', 'Escama', 'Ala', 'Rugido'], ['Viejo', 'Dorado', 'Negro', 'Alado'], ['drak', 'sier', 'gor', 'ión', 'ax', 'or', 'os', 'ar']],
    deity: [['Deidad', 'Oráculo', 'Espíritu', 'Numen', 'Guardián', 'Astro', 'Soberano'], ['Voz', 'Luz', 'Pacto', 'Amparo', 'Fuente'], ['Alto', 'Gran', 'Sacro', 'Puro'], ['el', 'or', 'on', 'ar', 'is', 'os', 'al', 'ir']],
    place: [['Valle', 'Bahía', 'Puerto', 'Cumbre', 'Hondonada', 'Vega', 'Vado', 'Cabo', 'Llano', 'Senda'], ['Tierras', 'Riberas', 'Paso', 'Confín'], ['Alto', 'Bajo', 'Nuevo', 'Viejo', 'Norte', 'Sur'], ['val', 'mar', 'sol', 'monte', 'río', 'puerto', 'vega', 'campo', 'villa', 'flor']],
    building: [['Citadela', 'Torre', 'Alcázar', 'Palacio', 'Bastión', 'Abadía', 'Galería', 'Puerta', 'Salón', 'Atalaya'], ['Patio', 'Atrio', 'Bóveda', 'Portal'], ['Gran', 'Alto', 'Blanco', 'Viejo'], ['casa', 'torre', 'puerta', 'sala', 'patio', 'fuerte', 'arco', 'muro']],
    org: [['Orden', 'Gremio', 'Liga', 'Círculo', 'Compañía', 'Cofradía', 'Consejo', 'Alianza'], ['Custodios', 'Pioneros', 'Hermandad', 'Escudo'], ['Libre', 'Gran', 'Nuevo', 'Fiel'], ['red', 'liga', 'gremio', 'pacto', 'grupo', 'coro', 'sello', 'clave']],
    brand: [['Casa', 'Taller', 'Estudio', 'Fábrica', 'Oficina', 'Colectivo', 'Firma', 'Marca'], ['Selección', 'Edición', 'Autoría', 'Oficio'], ['Buen', 'Nuevo', 'Puro', 'Noble'], ['ia', 'es', 'co', 'lab', 'arte', 'sol', 'luz', 'sur']],
    product: [['Serie', 'Modelo', 'Edición', 'Set', 'Línea', 'Gama', 'Pieza', 'Formato'], ['Edición', 'Clásico', 'Esencia', 'Selección'], ['Nuevo', 'Puro', 'Ágil', 'Fino'], ['pro', 'plus', 'uno', 'neo', 'fino', 'red', 'sol', 'mar']],
    artifact: [['Hoja', 'Escudo', 'Sello', 'Espejo', 'Corona', 'Arco', 'Lanza', 'Códice', 'Amuleto', 'Farol'], ['Reliquia', 'Tesoro', 'Emblema', 'Legado'], ['Viejo', 'Forjado', 'Dorado', 'Sellado'], ['filo', 'sello', 'oro', 'sol', 'llave', 'luz', 'red', 'cruz']],
    vehicle: [['Nave', 'Buque', 'Expreso', 'Fragata', 'Velero', 'Carro', 'Nube', 'Galeón', 'Lancha'], ['Rumbo', 'Vela', 'Estela', 'Ala'], ['Veloz', 'Firme', 'Azul', 'Alto'], ['mar', 'ola', 'viento', 'sol', 'ala', 'riel', 'ruta', 'paso']],
    tech: [['Motor', 'Núcleo', 'Red', 'Protocolo', 'Malla', 'Base', 'Módulo', 'Nodo', 'Puente'], ['Capa', 'Centro', 'Flujo', 'Matriz'], ['Claro', 'Ágil', 'Libre', 'Vivo'], ['red', 'flujo', 'nodo', 'nube', 'lab', 'base', 'sys', 'bit']],
    food: [['Cocina', 'Tostador', 'Horno', 'Mesa', 'Bistró', 'Bodega', 'Despensa', 'Fogón', 'Salón'], ['Sabor', 'Aroma', 'Brasa', 'Cosecha'], ['Buen', 'Fresco', 'Tibio', 'Puro'], ['pan', 'sal', 'miel', 'sol', 'vino', 'mesa', 'fuego', 'grano']],
    art_title: [['Crónica', 'Balada', 'Ecos', 'Almanaque', 'Cuaderno', 'Nocturno', 'Relatos', 'Cántico', 'Páginas'], ['Memorias', 'Cartas', 'Cantos', 'Capítulos'], ['Último', 'Primer', 'Largo', 'Suave'], ['canto', 'verso', 'voz', 'eco', 'sueño', 'alba', 'nota', 'luz']],
    event: [['Festival', 'Feria', 'Cumbre', 'Juegos', 'Mercado', 'Encuentro', 'Copa', 'Gala', 'Salón', 'Semana'], ['Días', 'Noches', 'Temporada', 'Cita'], ['Gran', 'Vivo', 'Libre', 'Claro'], ['fest', 'feria', 'gala', 'copa', 'cita', 'sol', 'luz', 'día']],
    concept: [['Principio', 'Método', 'Doctrina', 'Vía', 'Ciclo', 'Modelo', 'Práctica', 'Canon', 'Teoría'], ['Espíritu', 'Brújula', 'Marco', 'Trama'], ['Primer', 'Claro', 'Vivo', 'Libre'], ['ismo', 'vía', 'ley', 'arte', 'paso', 'ritmo', 'tono', 'sol']],
  }),
  templates: makeTemplates('head-first'),
  lengthBounds: { short: [3, 20], medium: [5, 32], long: [7, 44] },
  forbiddenSubstrings: LATIN_FORBIDDEN,
  postProcess: cleanSpanish,
  joinRoots: joinRomance,
  conventionNote: 'Construcciones nominales y epítetos naturales en español con contracciones correctas (creación / inspiración)',
};

export const GERMAN_PACK: NativeLanguagePack = {
  locale: 'de',
  nativeName: 'Deutsch',
  scriptFamily: 'Latin',
  dir: 'ltr',
  syllableOnsets: ['al', 'ar', 'br', 'da', 'el', 'er', 'fa', 'ga', 'ha', 'ka', 'la', 'ma', 'no', 'ra', 'sa', 'va', 'we'],
  syllableNuclei: ['a', 'e', 'i', 'o', 'u', 'au', 'ei'],
  syllableCodas: ['n', 'r', 'l', 's', 't', 'k', 'm', ''],
  connectors: { of: 'von', and: 'und', the: 'Der', from: 'aus', orderOf: 'Orden von', houseOf: 'Haus' },
  personFirst: ['Lukas', 'Hannah', 'Jonas', 'Klara', 'Felix', 'Lina', 'Paul', 'Miriam', 'Tobias', 'Sophie', 'Moritz', 'Elena', 'Erik', 'Frida', 'Jakob', 'Greta', 'Niklas', 'Amelie', 'Stefan', 'Marie', 'Henrik', 'Laura', 'David', 'Anna', 'Anton', 'Johanna', 'Florian', 'Ida', 'Fabian', 'Tessa'],
  personFamily: ['Berger', 'Wagner', 'Richter', 'Becker', 'Hoffmann', 'Schäfer', 'Koch', 'Bauer', 'Krüger', 'Neumann', 'Zimmermann', 'Vogel', 'Fuchs', 'Winter', 'Sommer', 'Lindner', 'Brandt', 'Keller', 'Albrecht', 'Stein', 'Hartmann', 'Böhme', 'Seidel', 'Krause', 'Werner', 'Hauser', 'Köhler', 'Baumann', 'Winkler', 'Roth'],
  toneMods: {
    balanced: ['Klar', 'Treu', 'Hell', 'Ruhig', 'Echt', 'Fest', 'Frei', 'Stark'],
    epic: ['Groß', 'Ewig', 'Mächtig', 'Stolz', 'Hoch', 'Eisern', 'Weit', 'Kühn'],
    poetic: ['Silber', 'Leise', 'Nebel', 'Zart', 'Sanft', 'Abend', 'Tau', 'Bernstein'],
    minimal: ['Rein', 'Schlicht', 'Still', 'Klar', 'Fein', 'Pur', 'Kern', 'Ruhig'],
    ancient: ['Alt', 'Uralt', 'Einst', 'Ahnen', 'Tief', 'Moos', 'Runen', 'Grau'],
    modern: ['Neu', 'Rasch', 'Wach', 'Frisch', 'Frei', 'Puls', 'Takt', 'Scharf'],
    dark: ['Asche', 'Dunkel', 'Nacht', 'Schatten', 'Kalt', 'Schwarz', 'Stumm', 'Rau'],
    noble: ['Edel', 'Gold', 'Krone', 'Fürst', 'Hohen', 'Stolz', 'Pracht', 'Glanz'],
  },
  archetypes: makeSimpleArch({
    character: [['Wächter', 'Ritter', 'Weise', 'Bote', 'Hüter', 'Wanderer', 'Meister', 'Vogt'], ['Träger', 'Erbe', 'Wart', 'Zeuge', 'Hüter'], ['Alt', 'Hoch', 'Frei', 'Echt'], ['wald', 'stein', 'bach', 'feld', 'heim', 'wart', 'fried', 'bold']],
    creature: [['Wesen', 'Wolf', 'Falke', 'Hirsch', 'Luchs', 'Schlange', 'Greif', 'Rabe'], ['Geist', 'Wächter', 'Schatten', 'Hüter', 'Rufer'], ['Wild', 'Blass', 'Stolz', 'Alt'], ['klau', 'schwinge', 'zahn', 'pelz', 'horn', 'ruf', 'geist', 'pfote']],
    dragon: [['Drache', 'Wyrm', 'Lindwurm', 'Flügeldrache', 'Urdrache', 'Bergdrache'], ['Herrscher', 'Schwinge', 'Schuppe', 'Brüllen', 'Hauch'], ['Alt', 'Stolz', 'Schwarz', 'Gold'], ['wurm', 'drach', 'schuppe', 'wing', 'feuer', 'hauch', 'grat', 'zahn']],
    deity: [['Gottheit', 'Orakel', 'Geist', 'Hüter', 'Lenker', 'Stimme', 'Licht'], ['Wart', 'Licht', 'Eid', 'Hort', 'Quelle'], ['Hoch', 'All', 'Ur', 'Rein'], ['fried', 'gard', 'win', 'mut', 'licht', 'geist', 'horst', 'born']],
    place: [['Tal', 'Hafen', 'Grat', 'Kamm', 'Grund', 'Furt', 'Moor', 'Kap', 'Au', 'Bucht'], ['Mark', 'Gau', 'Winkel', 'Saum'], ['Nord', 'Süd', 'Ost', 'West', 'Alt', 'Neu'], ['tal', 'berg', 'burg', 'stadt', 'dorf', 'heim', 'brück', 'furt', 'au', 'feld']],
    building: [['Feste', 'Burg', 'Turm', 'Halle', 'Hof', 'Abtei', 'Tor', 'Warte', 'Palast', 'Kammer'], ['Saal', 'Halle', 'Hof', 'Gewölbe'], ['Hoch', 'Stein', 'Weiß', 'Alt'], ['burg', 'turm', 'haus', 'halle', 'tor', 'hof', 'warte', 'werk']],
    org: [['Orden', 'Gilde', 'Bund', 'Kreis', 'Zunft', 'Rat', 'Gemeinde', 'Allianz'], ['Wächter', 'Bruderschaft', 'Gefolge', 'Schild'], ['Frei', 'Groß', 'Neu', 'Alt'], ['bund', 'kreis', 'werk', 'rat', 'gilde', 'zunft', 'mark', 'ring']],
    brand: [['Werk', 'Haus', 'Atelier', 'Manufaktur', 'Handel', 'Schmiede', 'Studio', 'Kontor'], ['Auswahl', 'Edition', 'Handschrift', 'Handwerk'], ['Neu', 'Echt', 'Fein', 'Klar'], ['werk', 'haus', 'welt', 'gut', 'form', 'raum', 'kraft', 'stil']],
    product: [['Reihe', 'Modell', 'Edition', 'Satz', 'Linie', 'Stück', 'System', 'Form'], ['Ausgabe', 'Klassik', 'Auswahl', 'Reihe'], ['Neu', 'Rein', 'Stark', 'Fein'], ['pro', 'plus', 'kern', 'form', 'werk', 'linie', 'typ', 'wert']],
    artifact: [['Klinge', 'Schild', 'Siegel', 'Spiegel', 'Krone', 'Bogen', 'Lanze', 'Kodex', 'Amulett', 'Laterne'], ['Relikt', 'Erbe', 'Zeichen', 'Kleinod'], ['Alt', 'Geschmiedet', 'Gold', 'Geweiht'], ['klinge', 'schild', 'stein', 'ring', 'krone', 'licht', 'band', 'schlüssel']],
    vehicle: [['Schiff', 'Kreuzer', 'Express', 'Boot', 'Fregatte', 'Wagen', 'Luftschiff', 'Galeone', 'Zug'], ['Kurs', 'Segel', 'Flügel', 'Spur'], ['Rasch', 'Eisen', 'Fern', 'Hoch'], ['fahrt', 'flug', 'kurs', 'zug', 'boot', 'schiff', 'wind', 'bahn']],
    tech: [['Motor', 'Kern', 'Netz', 'Protokoll', 'Raster', 'Basis', 'Modul', 'Knoten', 'Brücke'], ['Schicht', 'Zentrum', 'Fluss', 'Geflecht'], ['Offen', 'Schnell', 'Klug', 'Klar'], ['netz', 'werk', 'kern', 'code', 'fluss', 'takt', 'bahn', 'pfad']],
    food: [['Küche', 'Rösterei', 'Bäckerei', 'Tafel', 'Bistro', 'Keller', 'Speicher', 'Herd', 'Stube'], ['Aroma', 'Duft', 'Herd', 'Ernte'], ['Warm', 'Frisch', 'Echt', 'Gut'], ['brot', 'herd', 'stube', 'küche', 'ofen', 'korn', 'wein', 'tisch']],
    art_title: [['Chronik', 'Ballade', 'Echos', 'Almanach', 'Tagebuch', 'Nachtstück', 'Geschichten', 'Gesang', 'Blätter'], ['Erinnerungen', 'Briefe', 'Lieder', 'Kapitel'], ['Still', 'Letzt', 'Erst', 'Lang'], ['klang', 'lied', 'buch', 'spur', 'wort', 'traum', 'bild', 'ton']],
    event: [['Fest', 'Messe', 'Gipfel', 'Spiele', 'Markt', 'Treffen', 'Pokal', 'Gala', 'Salon', 'Woche'], ['Tage', 'Nächte', 'Saison', 'Treff'], ['Groß', 'Frühling', 'Herbst', 'Winter'], ['fest', 'messe', 'tag', 'nacht', 'pokal', 'markt', 'tour', 'runde']],
    concept: [['Prinzip', 'Methode', 'Lehre', 'Weg', 'Zyklus', 'Modell', 'Praxis', 'Kanon', 'Theorie'], ['Geist', 'Kompass', 'Rahmen', 'Muster'], ['Erste', 'Klar', 'Lebendig', 'Offen'], ['weg', 'lehre', 'form', 'maß', 'takt', 'sinn', 'kraft', 'norm']],
  }),
  templates: makeTemplates('mod-first'),
  lengthBounds: { short: [3, 22], medium: [5, 34], long: [7, 46] },
  forbiddenSubstrings: LATIN_FORBIDDEN,
  postProcess: cleanEnglish,
  joinRoots: joinGermanic,
  conventionNote: 'Deutsche Komposita, Substantiv-Stämme und klassische Epitheta (kreativ / inspiriert)',
};

export const PORTUGUESE_PACK: NativeLanguagePack = {
  locale: 'pt',
  nativeName: 'Português',
  scriptFamily: 'Latin',
  dir: 'ltr',
  syllableOnsets: ['al', 'ar', 'br', 'ca', 'da', 'el', 'fa', 'ga', 'la', 'ma', 'na', 'or', 'pa', 'ra', 'sa', 'va', 'ze'],
  syllableNuclei: ['a', 'e', 'i', 'o', 'u', 'ão', 'ia'],
  syllableCodas: ['l', 'n', 'r', 's', 'm', ''],
  connectors: { of: 'de', and: 'e', the: 'O', from: 'de', orderOf: 'Ordem de', houseOf: 'Casa de' },
  personFirst: ['Miguel', 'Sofia', 'Gabriel', 'Inês', 'Lucas', 'Beatriz', 'Rafael', 'Mariana', 'Tiago', 'Clara', 'Pedro', 'Helena', 'André', 'Camila', 'João', 'Laura', 'Bruno', 'Carolina', 'Filipe', 'Alice', 'Diogo', 'Vitória', 'Matheus', 'Isabela', 'Henrique', 'Lara', 'Daniel', 'Julia', 'Tomás', 'Lívia'],
  personFamily: ['Silva', 'Santos', 'Ferreira', 'Almeida', 'Costa', 'Oliveira', 'Ribeiro', 'Martins', 'Pereira', 'Gomes', 'Lopes', 'Mendes', 'Carvalho', 'Sousa', 'Monteiro', 'Barros', 'Correia', 'Nunes', 'Rocha', 'Azevedo', 'Tavares', 'Campos', 'Cunha', 'Pinto', 'Vieira', 'Teixeira', 'Moura', 'Duarte', 'Fonseca', 'Neves'],
  toneMods: {
    balanced: ['Claro', 'Fiel', 'Vivo', 'Livre', 'Sereno', 'Firme', 'Puro', 'Calmo'],
    epic: ['Grande', 'Soberano', 'Eterno', 'Forte', 'Alto', 'Bravo', 'Supremo', 'Magno'],
    poetic: ['Suave', 'Bruma', 'Prata', 'Sereno', 'Calmo', 'Sutil', 'Âmbar', 'Alba'],
    minimal: ['Puro', 'Simples', 'Calmo', 'Breve', 'Limpo', 'Claro', 'Exato', 'Base'],
    ancient: ['Antigo', 'Velho', 'Eterno', 'Longínquo', 'Primeiro', 'Ancestral', 'Oculto', 'Sacro'],
    modern: ['Novo', 'Ágil', 'Vivo', 'Atual', 'Direto', 'Aberto', 'Pulso', 'Fresco'],
    dark: ['Escuro', 'Cinza', 'Noturno', 'Sombra', 'Sombrio', 'Frio', 'Negro', 'Silente'],
    noble: ['Real', 'Dourado', 'Augusto', 'Ilustre', 'Régio', 'Excelso', 'Solar', 'Digno'],
  },
  archetypes: makeSimpleArch({
    character: [['Guardião', 'Cavaleiro', 'Sábio', 'Arauto', 'Vigia', 'Viajante', 'Mestre', 'Sentinela'], ['Portador', 'Herdeiro', 'Guia', 'Voz', 'Protetor'], ['Grão', 'Velho', 'Fiel', 'Bom'], ['mir', 'val', 'sol', 'mar', 'rio', 'dor', 'ar', 'al']],
    creature: [['Fera', 'Lobo', 'Falcão', 'Cervo', 'Lince', 'Serpente', 'Grifo', 'Corvo'], ['Espírito', 'Guardião', 'Sombra', 'Vigia', 'Eco'], ['Selvagem', 'Branco', 'Bravo', 'Antigo'], ['garra', 'asa', 'presa', 'pele', 'chifre', 'voz', 'luz', 'cauda']],
    dragon: [['Dragão', 'Serpente', 'Draco', 'Wyvern', 'Grande Dragão', 'Alado'], ['Soberano', 'Sopro', 'Escama', 'Asa', 'Rugido'], ['Velho', 'Dourado', 'Negro', 'Alado'], ['drak', 'gor', 'ion', 'ax', 'or', 'ar', 'is', 'os']],
    deity: [['Divindade', 'Oráculo', 'Espírito', 'Nume', 'Guardião', 'Astro', 'Soberano'], ['Voz', 'Luz', 'Aliança', 'Amparo', 'Fonte'], ['Alto', 'Grão', 'Sacro', 'Puro'], ['el', 'or', 'on', 'ar', 'is', 'os', 'al', 'ir']],
    place: [['Vale', 'Baía', 'Porto', 'Cume', 'Varanda', 'Várzea', 'Vau', 'Cabo', 'Campo', 'Senda'], ['Terras', 'Margens', 'Passo', 'Confim'], ['Alto', 'Baixo', 'Novo', 'Velho', 'Norte', 'Sul'], ['val', 'mar', 'sol', 'monte', 'rio', 'porto', 'campo', 'vila', 'flor', 'vista']],
    building: [['Cidadela', 'Torre', 'Alcáçova', 'Palácio', 'Bastião', 'Abadia', 'Galeria', 'Porta', 'Salão', 'Atalaia'], ['Pátio', 'Átrio', 'Abóbada', 'Portal'], ['Grão', 'Alto', 'Branco', 'Velho'], ['casa', 'torre', 'porta', 'sala', 'pátio', 'forte', 'arco', 'muro']],
    org: [['Ordem', 'Guilda', 'Liga', 'Círculo', 'Companhia', 'Confraria', 'Conselho', 'Aliança'], ['Guardiões', 'Pioneiros', 'Irmandade', 'Escudo'], ['Livre', 'Grão', 'Novo', 'Fiel'], ['rede', 'liga', 'pacto', 'grupo', 'coro', 'selo', 'mar', 'sol']],
    brand: [['Casa', 'Oficina', 'Estúdio', 'Fábrica', 'Atelier', 'Coletivo', 'Firma', 'Marca'], ['Seleção', 'Edição', 'Autoria', 'Ofício'], ['Bom', 'Novo', 'Puro', 'Nobre'], ['arte', 'lab', 'sol', 'luz', 'mar', 'sul', 'rio', 'bem']],
    product: [['Série', 'Modelo', 'Edição', 'Conjunto', 'Linha', 'Gama', 'Peça', 'Formato'], ['Edição', 'Clássico', 'Essência', 'Seleção'], ['Novo', 'Puro', 'Ágil', 'Fino'], ['pro', 'plus', 'um', 'neo', 'fino', 'sol', 'mar', 'cor']],
    artifact: [['Lâmina', 'Escudo', 'Selo', 'Espelho', 'Coroa', 'Arco', 'Lança', 'Códice', 'Amuleto', 'Lanterna'], ['Relíquia', 'Tesouro', 'Emblema', 'Legado'], ['Velho', 'Forjado', 'Dourado', 'Selado'], ['gume', 'selo', 'ouro', 'sol', 'chave', 'luz', 'cruz', 'pedra']],
    vehicle: [['Nave', 'Navio', 'Expresso', 'Fragata', 'Veleiro', 'Carro', 'Nuvem', 'Galeão', 'Lancha'], ['Rumo', 'Vela', 'Esteira', 'Asa'], ['Veloz', 'Firme', 'Azul', 'Alto'], ['mar', 'onda', 'vento', 'sol', 'asa', 'trilho', 'rota', 'passo']],
    tech: [['Motor', 'Núcleo', 'Rede', 'Protocolo', 'Malha', 'Base', 'Módulo', 'Nó', 'Ponte'], ['Camada', 'Centro', 'Fluxo', 'Matriz'], ['Claro', 'Ágil', 'Livre', 'Vivo'], ['rede', 'fluxo', 'nó', 'nuvem', 'lab', 'base', 'sys', 'bit']],
    food: [['Cozinha', 'Torrefação', 'Fornada', 'Mesa', 'Bistrô', 'Adega', 'Despensa', 'Fogão', 'Salão'], ['Sabor', 'Aroma', 'Brasa', 'Colheita'], ['Bom', 'Fresco', 'Morno', 'Puro'], ['pão', 'sal', 'mel', 'sol', 'vinho', 'mesa', 'fogo', 'grão']],
    art_title: [['Crônica', 'Balada', 'Ecos', 'Almanaque', 'Caderno', 'Noturno', 'Relatos', 'Cântico', 'Páginas'], ['Memórias', 'Cartas', 'Cantos', 'Capítulos'], ['Último', 'Primeiro', 'Longo', 'Suave'], ['canto', 'verso', 'voz', 'eco', 'sonho', 'alva', 'nota', 'luz']],
    event: [['Festival', 'Feira', 'Encontro', 'Jogos', 'Mercado', 'Mostra', 'Taça', 'Gala', 'Salão', 'Semana'], ['Dias', 'Noites', 'Temporada', 'Encontro'], ['Grão', 'Vivo', 'Livre', 'Claro'], ['fest', 'feira', 'gala', 'taça', 'sol', 'luz', 'dia', 'noite']],
    concept: [['Princípio', 'Método', 'Doutrina', 'Via', 'Ciclo', 'Modelo', 'Prática', 'Cânone', 'Teoria'], ['Espírito', 'Bússola', 'Marco', 'Trama'], ['Primeiro', 'Claro', 'Vivo', 'Livre'], ['ismo', 'via', 'lei', 'arte', 'passo', 'ritmo', 'tom', 'sol']],
  }),
  templates: makeTemplates('head-first'),
  lengthBounds: { short: [3, 20], medium: [5, 32], long: [7, 44] },
  forbiddenSubstrings: LATIN_FORBIDDEN,
  postProcess: cleanPortuguese,
  joinRoots: joinRomance,
  conventionNote: 'Formas nominais e epítetos naturais em português com contrações do/da/dos/das (criação / inspiração)',
};

export const ITALIAN_PACK: NativeLanguagePack = {
  locale: 'it',
  nativeName: 'Italiano',
  scriptFamily: 'Latin',
  dir: 'ltr',
  syllableOnsets: ['al', 'ar', 'br', 'ca', 'da', 'el', 'fa', 'ga', 'la', 'ma', 'na', 'or', 'pa', 'ra', 'sa', 'va', 'ze'],
  syllableNuclei: ['a', 'e', 'i', 'o', 'u', 'ia', 'io'],
  syllableCodas: ['l', 'n', 'r', 's', ''],
  connectors: { of: 'di', and: 'e', the: 'Il', from: 'da', orderOf: 'Ordine di', houseOf: 'Casa di' },
  personFirst: ['Lorenzo', 'Sofia', 'Matteo', 'Giulia', 'Alessandro', 'Aurora', 'Leonardo', 'Chiara', 'Gabriele', 'Beatrice', 'Federico', 'Alice', 'Edoardo', 'Elena', 'Marco', 'Vittoria', 'Filippo', 'Camilla', 'Riccardo', 'Martina', 'Daniele', 'Anna', 'Davide', 'Sara', 'Niccolò', 'Emma', 'Andrea', 'Laura', 'Pietro', 'Livia'],
  personFamily: ['Moretti', 'Conti', 'Bellini', 'Ferrara', 'Rinaldi', 'Marchetti', 'Lombardi', 'Galli', 'Fontana', 'Serra', 'Caruso', 'Barbieri', 'Monti', 'Pellegrini', 'Valenti', 'De Luca', 'Cattaneo', 'Fiore', 'Gatti', 'Rizzo', 'Sartori', 'Villa', 'Fabbri', 'Cavaliere', 'Silvestri', 'Ferri', 'Gallo', 'Greco', 'Bianchi', 'Romano'],
  toneMods: {
    balanced: ['Chiaro', 'Fedele', 'Vivo', 'Libero', 'Sereno', 'Fermo', 'Puro', 'Calmo'],
    epic: ['Grande', 'Sovrano', 'Eterno', 'Forte', 'Alto', 'Fiero', 'Supremo', 'Magno'],
    poetic: ['Lieve', 'Nebbia', 'Argento', 'Sereno', 'Dolce', 'Sottile', 'Ambra', 'Alba'],
    minimal: ['Puro', 'Semplice', 'Calmo', 'Breve', 'Pulito', 'Chiaro', 'Esatto', 'Base'],
    ancient: ['Antico', 'Vecchio', 'Eterno', 'Lontano', 'Primo', 'Arcano', 'Celato', 'Sacro'],
    modern: ['Nuovo', 'Agile', 'Vivo', 'Attuale', 'Diretto', 'Aperto', 'Ritmo', 'Fresco'],
    dark: ['Scuro', 'Cenere', 'Notturno', 'Ombra', 'Cupo', 'Freddo', 'Nero', 'Silente'],
    noble: ['Reale', 'Dorato', 'Augusto', 'Illustre', 'Regio', 'Eccelso', 'Solare', 'Degno'],
  },
  archetypes: makeSimpleArch({
    character: [['Custode', 'Cavaliere', 'Saggio', 'Araldo', 'Vedetta', 'Viandante', 'Maestro', 'Sentinella'], ['Portatore', 'Erede', 'Guida', 'Voce', 'Difensore'], ['Gran', 'Vecchio', 'Fedele', 'Buon'], ['mir', 'val', 'sole', 'mare', 'rio', 'aro', 'one', 'ino']],
    creature: [['Bestia', 'Lupo', 'Falco', 'Cervo', 'Lince', 'Serpe', 'Grifone', 'Corvo'], ['Spirito', 'Custode', 'Ombra', 'Vedetta', 'Eco'], ['Selvaggio', 'Bianco', 'Fiero', 'Antico'], ['artiglio', 'ala', 'zanna', 'manto', 'corno', 'voce', 'coda', 'luce']],
    dragon: [['Drago', 'Serpe', 'Draco', 'Viverna', 'Gran Drago', 'Alato'], ['Sovrano', 'Soffio', 'Scaglia', 'Ala', 'Ruggito'], ['Vecchio', 'Dorato', 'Nero', 'Alato'], ['drak', 'gor', 'ione', 'ax', 'or', 'ar', 'is', 'os']],
    deity: [['Divinità', 'Oracolo', 'Spirito', 'Nume', 'Custode', 'Astro', 'Sovrano'], ['Voce', 'Luce', 'Patto', 'Scudo', 'Fonte'], ['Alto', 'Gran', 'Sacro', 'Puro'], ['el', 'or', 'on', 'ar', 'is', 'os', 'al', 'ir']],
    place: [['Valle', 'Baia', 'Porto', 'Vetta', 'Conca', 'Piana', 'Guado', 'Capo', 'Borgo', 'Riva'], ['Terre', 'Rive', 'Passo', 'Confine'], ['Alto', 'Basso', 'Nuovo', 'Vecchio', 'Nord', 'Sud'], ['val', 'mare', 'sole', 'monte', 'rio', 'porto', 'campo', 'borgo', 'villa', 'fiore']],
    building: [['Cittadella', 'Torre', 'Rocca', 'Palazzo', 'Bastione', 'Abbazia', 'Galleria', 'Porta', 'Salone', 'Belvedere'], ['Cortile', 'Atrio', 'Volta', 'Portale'], ['Gran', 'Alto', 'Bianco', 'Vecchio'], ['casa', 'torre', 'porta', 'sala', 'corte', 'forte', 'arco', 'muro']],
    org: [['Ordine', 'Gilda', 'Lega', 'Cerchia', 'Compagnia', 'Confraternita', 'Consiglio', 'Alleanza'], ['Custodi', 'Pionieri', 'Sodalizio', 'Scudo'], ['Libero', 'Gran', 'Nuovo', 'Fedele'], ['rete', 'lega', 'patto', 'coro', 'sede', 'sfera', 'arte', 'casa']],
    brand: [['Casa', 'Bottega', 'Studio', 'Fabbrica', 'Atelier', 'Collettivo', 'Firma', 'Marca'], ['Selezione', 'Edizione', 'Firma', 'Mestiere'], ['Buon', 'Nuovo', 'Puro', 'Nobile'], ['arte', 'lab', 'sole', 'luce', 'mare', 'oro', 'casa', 'stile']],
    product: [['Serie', 'Modello', 'Edizione', 'Set', 'Linea', 'Gamma', 'Pezzo', 'Formato'], ['Edizione', 'Classico', 'Essenza', 'Selezione'], ['Nuovo', 'Puro', 'Agile', 'Fine'], ['pro', 'plus', 'uno', 'neo', 'fine', 'sole', 'mare', 'oro']],
    artifact: [['Lama', 'Scudo', 'Sigillo', 'Specchio', 'Corona', 'Arco', 'Lancia', 'Codice', 'Amuleto', 'Lanterna'], ['Reliquia', 'Tesoro', 'Emblema', 'Eredità'], ['Vecchio', 'Forgiato', 'Dorato', 'Sigillato'], ['lama', 'sigillo', 'oro', 'sole', 'chiave', 'luce', 'pietra', 'fiamma']],
    vehicle: [['Nave', 'Vascello', 'Espresso', 'Fregata', 'Veliero', 'Carro', 'Ala', 'Galeone', 'Barca'], ['Rotta', 'Vela', 'Scia', 'Ala'], ['Veloce', 'Fermo', 'Azzurro', 'Alto'], ['mare', 'onda', 'vento', 'sole', 'ala', 'rotta', 'passo', 'via']],
    tech: [['Motore', 'Nucleo', 'Rete', 'Protocollo', 'Mappa', 'Base', 'Modulo', 'Nodo', 'Ponte'], ['Strato', 'Centro', 'Flusso', 'Matrice'], ['Chiaro', 'Agile', 'Libero', 'Vivo'], ['rete', 'flusso', 'nodo', 'nube', 'lab', 'base', 'sys', 'bit']],
    food: [['Cucina', 'Torrefazione', 'Forno', 'Tavola', 'Bistrot', 'Cantina', 'Dispensa', 'Focolare', 'Salone'], ['Sapore', 'Aroma', 'Brace', 'Raccolto'], ['Buon', 'Fresco', 'Caldo', 'Puro'], ['pane', 'sale', 'miele', 'sole', 'vino', 'tavola', 'fuoco', 'grano']],
    art_title: [['Cronaca', 'Ballata', 'Echi', 'Almanacco', 'Taccuino', 'Notturno', 'Racconti', 'Cantico', 'Pagine'], ['Memorie', 'Lettere', 'Canti', 'Capitoli'], ['Ultimo', 'Primo', 'Lungo', 'Dolce'], ['canto', 'verso', 'voce', 'eco', 'sogno', 'alba', 'nota', 'luce']],
    event: [['Festival', 'Fiera', 'Incontro', 'Giochi', 'Mercato', 'Rassegna', 'Coppa', 'Gala', 'Salone', 'Settimana'], ['Giorni', 'Notti', 'Stagione', 'Appuntamento'], ['Gran', 'Vivo', 'Libero', 'Chiaro'], ['fest', 'fiera', 'gala', 'coppa', 'sole', 'luce', 'giorno', 'notte']],
    concept: [['Principio', 'Metodo', 'Dottrina', 'Via', 'Ciclo', 'Modello', 'Pratica', 'Canone', 'Teoria'], ['Spirito', 'Bussola', 'Cornice', 'Trama'], ['Primo', 'Chiaro', 'Vivo', 'Libero'], ['ismo', 'via', 'legge', 'arte', 'passo', 'ritmo', 'tono', 'sole']],
  }),
  templates: makeTemplates('head-first'),
  lengthBounds: { short: [3, 20], medium: [5, 32], long: [7, 44] },
  forbiddenSubstrings: LATIN_FORBIDDEN,
  postProcess: cleanSpaces,
  joinRoots: joinRomance,
  conventionNote: 'Forme nominali ed epiteti naturali in italiano con elisioni idiomatiche (creazione / ispirazione)',
};

export const DUTCH_PACK: NativeLanguagePack = {
  locale: 'nl',
  nativeName: 'Nederlands',
  scriptFamily: 'Latin',
  dir: 'ltr',
  syllableOnsets: ['al', 'ar', 'br', 'da', 'el', 'ha', 'ka', 'la', 'ma', 'no', 'ra', 'sa', 'va', 'we'],
  syllableNuclei: ['a', 'e', 'i', 'o', 'u', 'ij', 'oe'],
  syllableCodas: ['n', 'r', 'l', 's', 't', 'k', ''],
  connectors: { of: 'van', and: 'en', the: 'De', from: 'uit', orderOf: 'Orde van', houseOf: 'Huis van' },
  personFirst: ['Daan', 'Sanne', 'Bram', 'Lotte', 'Milan', 'Eva', 'Sem', 'Julia', 'Thijs', 'Noor', 'Luuk', 'Sofie', 'Joris', 'Emma', 'Ruben', 'Iris', 'Lars', 'Fleur', 'Tim', 'Mila', 'Stijn', 'Evi', 'Timo', 'Sara', 'Koen', 'Roos', 'Jesse', 'Tess', 'Hugo', 'Lina'],
  personFamily: ['De Vries', 'Van Dijk', 'Bakker', 'Jansen', 'Visser', 'Smit', 'Meijer', 'De Boer', 'Mulder', 'De Groot', 'Bos', 'Vos', 'Peters', 'Hendriks', 'Van Leeuwen', 'Dekker', 'Brouwer', 'De Wit', 'Smits', 'Van der Berg', 'Schouten', 'Vermeer', 'Post', 'Blom', 'Koster', 'Prins', 'Kuipers', 'Kok', 'Hoekstra', 'Maas'],
  toneMods: {
    balanced: ['Helder', 'Trouw', 'Licht', 'Rustig', 'Echt', 'Vast', 'Vrij', 'Sterk'],
    epic: ['Groot', 'Eeuwig', 'Machtig', 'Trots', 'Hoog', 'IJzer', 'Wijds', 'Koen'],
    poetic: ['Zilver', 'Stil', 'Nevel', 'Zacht', 'Avond', 'Dauw', 'Amber', 'Bries'],
    minimal: ['Puur', 'Eenvoud', 'Stil', 'Helder', 'Fijn', 'Kaal', 'Kern', 'Kalm'],
    ancient: ['Oud', 'Aloud', 'Ooit', 'Diep', 'Mos', 'Rune', 'Grijs', 'Lang'],
    modern: ['Nieuw', 'Snel', 'Fris', 'Vrij', 'Open', 'Puls', 'Takt', 'Scherp'],
    dark: ['As', 'Donker', 'Nacht', 'Schaduw', 'Koud', 'Zwart', 'Stil', 'Ruw'],
    noble: ['Edel', 'Goud', 'Kroon', 'Vorst', 'Hoog', 'Trots', 'Pracht', 'Glans'],
  },
  archetypes: makeSimpleArch({
    character: [['Wachter', 'Ridder', 'Wijze', 'Bode', 'Hoeder', 'Reiziger', 'Meester', 'Voogd'], ['Drager', 'Erfgenaam', 'Wacht', 'Getuige', 'Hoeder'], ['Oud', 'Hoog', 'Vrij', 'Echt'], ['woud', 'steen', 'beek', 'veld', 'heem', 'wacht', 'vrede', 'berg']],
    creature: [['Wezen', 'Wolf', 'Valk', 'Hert', 'Lynx', 'Slang', 'Griffioen', 'Raaf'], ['Geest', 'Wachter', 'Schaduw', 'Hoeder', 'Roeper'], ['Wild', 'Bleek', 'Trots', 'Oud'], ['klauw', 'vleugel', 'tand', 'pels', 'hoorn', 'roep', 'geest', 'poot']],
    dragon: [['Draak', 'Wyrm', 'Lintworm', 'Vleugeldraak', 'Oerdraak', 'Bergdraak'], ['Heerser', 'Vleugel', 'Schub', 'Brul', 'Adem'], ['Oud', 'Trots', 'Zwart', 'Goud'], ['draak', 'wyrm', 'schub', 'vleugel', 'vuur', 'adem', 'kam', 'tand']],
    deity: [['Godheid', 'Orakel', 'Geest', 'Hoeder', 'Leider', 'Stem', 'Licht'], ['Wacht', 'Licht', 'Eed', 'Bron', 'Schild'], ['Hoog', 'Al', 'Oer', 'Puur'], ['veld', 'licht', 'geest', 'bron', 'hoed', 'vrede', 'ster', 'zon']],
    place: [['Dal', 'Haven', 'Kam', 'Dijk', 'Grond', 'Voorde', 'Veen', 'Kaap', 'Polder', 'Baai'], ['Mark', 'Gouw', 'Hoek', 'Zoom'], ['Noord', 'Zuid', 'Oost', 'West', 'Oud', 'Nieuw'], ['dal', 'berg', 'burg', 'stad', 'dorp', 'heem', 'brug', 'dam', 'dijk', 'veld']],
    building: [['Veste', 'Burcht', 'Toren', 'Zaal', 'Hof', 'Abdij', 'Poort', 'Wacht', 'Paleis', 'Kamer'], ['Zaal', 'Hof', 'Gewelf', 'Poort'], ['Hoog', 'Steen', 'Wit', 'Oud'], ['burg', 'toren', 'huis', 'zaal', 'poort', 'hof', 'wacht', 'werk']],
    org: [['Orde', 'Gilde', 'Bond', 'Kring', 'Raad', 'Genootschap', 'Alliantie', 'Ploeg'], ['Wachters', 'Broederschap', 'Gevolg', 'Schild'], ['Vrij', 'Groot', 'Nieuw', 'Oud'], ['bond', 'kring', 'werk', 'raad', 'gilde', 'mark', 'ring', 'ploeg']],
    brand: [['Werk', 'Huis', 'Atelier', 'Makerij', 'Handel', 'Smederij', 'Studio', 'Kantoor'], ['Keuze', 'Editie', 'Handwerk', 'Stijl'], ['Nieuw', 'Echt', 'Fijn', 'Helder'], ['werk', 'huis', 'wereld', 'goed', 'vorm', 'ruimte', 'kracht', 'stijl']],
    product: [['Reeks', 'Model', 'Editie', 'Set', 'Lijn', 'Stuk', 'Systeem', 'Vorm'], ['Uitgave', 'Klassiek', 'Keuze', 'Reeks'], ['Nieuw', 'Puur', 'Sterk', 'Fijn'], ['pro', 'plus', 'kern', 'vorm', 'werk', 'lijn', 'type', 'punt']],
    artifact: [['Kling', 'Schild', 'Zegel', 'Spiegel', 'Kroon', 'Boog', 'Lans', 'Codex', 'Amulet', 'Lantaarn'], ['Reliek', 'Erfstuk', 'Teken', 'Kleinood'], ['Oud', 'Gesmeed', 'Goud', 'Gewijd'], ['kling', 'schild', 'steen', 'ring', 'kroon', 'licht', 'band', 'sleutel']],
    vehicle: [['Schip', 'Kruiser', 'Expres', 'Boot', 'Fregat', 'Wagen', 'Luchtschip', 'Galjoen', 'Trein'], ['Koers', 'Zeil', 'Vleugel', 'Spoor'], ['Snel', 'IJzer', 'Ver', 'Hoog'], ['vaart', 'vlucht', 'koers', 'trein', 'boot', 'schip', 'wind', 'spoor']],
    tech: [['Motor', 'Kern', 'Net', 'Protocol', 'Raster', 'Basis', 'Module', 'Knoop', 'Brug'], ['Laag', 'Centrum', 'Stroom', 'Web'], ['Open', 'Snel', 'Slim', 'Helder'], ['net', 'werk', 'kern', 'code', 'stroom', 'takt', 'baan', 'pad']],
    food: [['Keuken', 'Branderij', 'Bakkerij', 'Tafel', 'Bistro', 'Kelder', 'Provincie', 'Haard', 'Kamer'], ['Aroma', 'Geur', 'Haard', 'Oogst'], ['Warm', 'Vers', 'Echt', 'Goed'], ['brood', 'haard', 'kamer', 'keuken', 'oven', 'graan', 'wijn', 'tafel']],
    art_title: [['Kroniek', 'Ballade', 'Echo', 'Almanak', 'Dagboek', 'Nocturne', 'Verhalen', 'Zang', 'Bladen'], ['Herinneringen', 'Brieven', 'Liederen', 'Hoofdstukken'], ['Stil', 'Laatst', 'Eerst', 'Lang'], ['klank', 'lied', 'boek', 'spoor', 'woord', 'droom', 'beeld', 'toon']],
    event: [['Festival', 'Beurs', 'Top', 'Spelen', 'Markt', 'Treffen', 'Beker', 'Gala', 'Salon', 'Week'], ['Dagen', 'Nachten', 'Seizoen', 'Ontmoeting'], ['Groot', 'Lente', 'Herfst', 'Winter'], ['fest', 'beurs', 'dag', 'nacht', 'beker', 'markt', 'toer', 'ronde']],
    concept: [['Principe', 'Methode', 'Leer', 'Weg', 'Cyclus', 'Model', 'Praktijk', 'Canon', 'Theorie'], ['Geest', 'Kompas', 'Kader', 'Patroon'], ['Eerst', 'Helder', 'Levend', 'Open'], ['weg', 'leer', 'vorm', 'maat', 'takt', 'zin', 'kracht', 'norm']],
  }),
  templates: makeTemplates('mod-first'),
  lengthBounds: { short: [3, 22], medium: [5, 34], long: [7, 46] },
  forbiddenSubstrings: LATIN_FORBIDDEN,
  postProcess: cleanEnglish,
  joinRoots: joinGermanic,
  conventionNote: 'Nederlandse samenstellingen en epitheta volgens natuurlijke woordvorming (creatief / geïnspireerd)',
};

export const POLISH_PACK: NativeLanguagePack = {
  locale: 'pl',
  nativeName: 'Polski',
  scriptFamily: 'Latin',
  dir: 'ltr',
  syllableOnsets: ['bo', 'br', 'cz', 'da', 'gn', 'kr', 'mi', 'no', 'ra', 'sł', 'św', 'wa', 'wi', 'zd', 'zy'],
  syllableNuclei: ['a', 'e', 'i', 'o', 'u', 'ó', 'ą', 'ę'],
  syllableCodas: ['r', 'n', 'w', 'k', 'sz', ''],
  connectors: { of: 'z', and: 'i', the: '', from: 'z', orderOf: 'Zakon', houseOf: 'Ród' },
  personFirst: ['Jakub', 'Zofia', 'Kacper', 'Hanna', 'Mikołaj', 'Maja', 'Piotr', 'Zuzanna', 'Jan', 'Amelia', 'Antoni', 'Oliwia', 'Filip', 'Alicja', 'Szymon', 'Wiktoria', 'Bartosz', 'Helena', 'Wojciech', 'Natalia', 'Maciej', 'Pola', 'Dawid', 'Klara', 'Tadeusz', 'Karolina', 'Łukasz', 'Iga', 'Marek', 'Magda'],
  personFamily: ['Nowak', 'Kowalski', 'Wiśniewski', 'Wójcik', 'Kowalczyk', 'Kamiński', 'Lewandowski', 'Zieliński', 'Szymański', 'Woźniak', 'Dąbrowski', 'Kozłowski', 'Mazur', 'Kwiatkowski', 'Krawczyk', 'Kaczmarek', 'Piotrowski', 'Grabowski', 'Pawłowski', 'Michalski', 'Zając', 'Król', 'Wieczorek', 'Wróbel', 'Jabłoński', 'Bąk', 'Dudek', 'Górski', 'Wilk', 'Lis'],
  toneMods: {
    balanced: ['Jasny', 'Wierny', 'Czysty', 'Spokojny', 'Żywy', 'Wolny', 'Prawy', 'Cichy'],
    epic: ['Wielki', 'Potężny', 'Wieczny', 'Dumny', 'Wysoki', 'Niezłomny', 'Chwalebny', 'Groźny'],
    poetic: ['Srebrny', 'Cichy', 'Mglisty', 'Kruchy', 'Łagodny', 'Bursztynowy', 'Świtowy', 'Subtelny'],
    minimal: ['Prosty', 'Czysty', 'Jasny', 'Lekki', 'Mały', 'Równy', 'Spokojny', 'Biały'],
    ancient: ['Dawny', 'Stary', 'Pradawny', 'Zapomniany', 'Wieczny', 'Głęboki', 'Siwy', 'Rodowy'],
    modern: ['Nowy', 'Szybki', 'Śmiały', 'Świeży', 'Otwarty', 'Jasny', 'Żywy', 'Przejrzysty'],
    dark: ['Mroczny', 'Ciemny', 'Nocny', 'Popielny', 'Czarny', 'Chłodny', 'Milczący', 'Cieniowy'],
    noble: ['Szlachetny', 'Złoty', 'Królewski', 'Dostojny', 'Wysoki', 'Wzniosły', 'Jasny', 'Srebrny'],
  },
  archetypes: makeSimpleArch({
    character: [['Strażnik', 'Rycerz', 'Mędrzec', 'Posłaniec', 'Opiekun', 'Wędrowiec', 'Mistrz', 'Zwiadowca'], ['Powiernik', 'Dziedzic', 'Warta', 'Przewodnik', 'Świadek'], ['Wielki', 'Stary', 'Wolny', 'Wierny'], ['sław', 'mir', 'bór', 'gród', 'gór', 'dar', 'nik', 'ec']],
    creature: [['Bestia', 'Wilk', 'Sokół', 'Jeleń', 'Ryś', 'Wąż', 'Gryf', 'Kruk'], ['Duch', 'Strażnik', 'Cień', 'Opiekun', 'Głos'], ['Dziki', 'Biały', 'Dumny', 'Dawny'], ['szpon', 'skrzydło', 'kieł', 'róg', 'duch', 'głos', 'krok', 'oczy']],
    dragon: [['Smok', 'Żmij', 'Wiwerna', 'Skrzydlaty Smok', 'Prasmok', 'Smok Górski'], ['Władca', 'Skrzydło', 'Łuska', 'Ryk', 'Oddech'], ['Dawny', 'Złoty', 'Czarny', 'Skrzydlaty'], ['smok', 'żmij', 'łusk', 'skrzyd', 'żar', 'gniew', 'szczyt', 'pazur']],
    deity: [['Bóstwo', 'Wyrocznia', 'Duch', 'Opiekun', 'Patron', 'Głos', 'Światło'], ['Warta', 'Światło', 'Przysięga', 'Źródło', 'Tarcza'], ['Wysoki', 'Wieczny', 'Dawny', 'Czysty'], ['świt', 'mir', 'dar', 'sław', 'duch', 'głos', 'blask', 'zdrój']],
    place: [['Dolina', 'Przystań', 'Grań', 'Zatoka', 'Kotlina', 'Bród', 'Bagno', 'Przylądek', 'Polana', 'Kres'], ['Ziemie', 'Brzegi', 'Przejście', 'Kresy'], ['Nowy', 'Stary', 'Północny', 'Południowy'], ['gród', 'góra', 'bór', 'pole', 'rzeka', 'port', 'las', 'bród', 'dąb', 'wola']],
    building: [['Twierdza', 'Zamek', 'Wieża', 'Dwór', 'Bastion', 'Opactwo', 'Brama', 'Strażnica', 'Pałac', 'Sala'], ['Dziedziniec', 'Sień', 'Sklepienie', 'Portal'], ['Wielki', 'Kamienny', 'Biały', 'Stary'], ['zamek', 'wieża', 'brama', 'dwór', 'sala', 'dom', 'mury', 'łuk']],
    org: [['Zakon', 'Gildia', 'Liga', 'Krąg', 'Bractwo', 'Rada', 'Sojusz', 'Kompania'], ['Strażnicy', 'Bractwo', 'Drużyna', 'Tarcza'], ['Wolny', 'Wielki', 'Nowy', 'Dawny'], ['krąg', 'ród', 'liga', 'rada', 'pakt', 'znak', 'chór', 'związek']],
    brand: [['Pracownia', 'Dom', 'Atelier', 'Manufaktura', 'Studio', 'Biuro', 'Marka', 'Kolekcja'], ['Wybór', 'Edycja', 'Rzemiosło', 'Styl'], ['Nowy', 'Dobry', 'Czysty', 'Szlachetny'], ['dom', 'styl', 'dar', 'art', 'lab', 'plan', 'forma', 'znak']],
    product: [['Seria', 'Model', 'Edycja', 'Zestaw', 'Linia', 'Forma', 'Wersja', 'Pakiet'], ['Wydanie', 'Klasyka', 'Wybór', 'Seria'], ['Nowy', 'Czysty', 'Lekki', 'Trwały'], ['pro', 'plus', 'linia', 'typ', 'kod', 'krok', 'ton', 'znak']],
    artifact: [['Ostrze', 'Tarcza', 'Pieczęć', 'Zwierciadło', 'Korona', 'Łuk', 'Włócznia', 'Kodeks', 'Amulet', 'Latarnia'], ['Relikwia', 'Skarb', 'Godło', 'Dziedzictwo'], ['Dawny', 'Kuty', 'Złoty', 'Święty'], ['ostrze', 'pieczęć', 'kamień', 'krąg', 'korona', 'klucz', 'blask', 'dar']],
    vehicle: [['Statek', 'Krążownik', 'Ekspres', 'Łódź', 'Fregata', 'Wóz', 'Sterowiec', 'Galeon', 'Pociąg'], ['Kurs', 'Żagiel', 'Skrzydło', 'Tor'], ['Szybki', 'Stalowy', 'Daleki', 'Wysoki'], ['lot', 'bieg', 'kurs', 'wiatr', 'tor', 'szlak', 'fala', 'pęd']],
    tech: [['Silnik', 'Rdzeń', 'Sieć', 'Protokół', 'Siatka', 'Baza', 'Moduł', 'Węzeł', 'Most'], ['Warstwa', 'Centrum', 'Przepływ', 'Matryca'], ['Otwarty', 'Szybki', 'Mądry', 'Jasny'], ['sieć', 'kod', 'rdzeń', 'węzeł', 'lab', 'flux', 'baza', 'link']],
    food: [['Kuchnia', 'Palarnia', 'Piekarnia', 'Stół', 'Bistro', 'Piwnica', 'Spiżarnia', 'Ognisko', 'Izba'], ['Smak', 'Aromat', 'Żar', 'Plon'], ['Ciepły', 'Świeży', 'Domowy', 'Dobry'], ['chleb', 'piec', 'stół', 'miód', 'ogród', 'smak', 'gar', 'dwór']],
    art_title: [['Kronika', 'Ballada', 'Echa', 'Almanach', 'Dziennik', 'Nokturn', 'Opowieści', 'Pieśń', 'Kartki'], ['Wspomnienia', 'Listy', 'Pieśni', 'Rozdziały'], ['Cichy', 'Ostatni', 'Pierwszy', 'Długi'], ['pieśń', 'echo', 'głos', 'ślad', 'sen', 'świt', 'ton', 'słowo']],
    event: [['Festiwal', 'Targi', 'Szczyt', 'Igrzyska', 'Jarmark', 'Spotkanie', 'Puchar', 'Gala', 'Salon', 'Tydzień'], ['Dni', 'Noce', 'Sezon', 'Zlot'], ['Wielki', 'Wiosenny', 'Jesienny', 'Zimowy'], ['fest', 'targi', 'puchar', 'zlot', 'dzień', 'noc', 'pokaz', 'bieg']],
    concept: [['Zasada', 'Metoda', 'Nauka', 'Droga', 'Cykl', 'Model', 'Praktyka', 'Kanon', 'Teoria'], ['Duch', 'Kompas', 'Ramy', 'Wzór'], ['Pierwszy', 'Jasny', 'Żywy', 'Otwarty'], ['droga', 'ład', 'rytm', 'ton', 'znak', 'form', 'sztuka', 'moc']],
  }),
  templates: makeTemplates('head-first'),
  lengthBounds: { short: [3, 22], medium: [5, 34], long: [7, 46] },
  forbiddenSubstrings: LATIN_FORBIDDEN,
  postProcess: cleanEnglish,
  joinRoots: joinRomance,
  conventionNote: 'Polskie złożenia i przydawki słowiańskie z poprawnymi znakami diakrytycznymi (twórcze / inspirowane)',
};

export const TURKISH_PACK: NativeLanguagePack = {
  locale: 'tr',
  nativeName: 'Türkçe',
  scriptFamily: 'Latin',
  dir: 'ltr',
  syllableOnsets: ['al', 'ar', 'ay', 'ba', 'de', 'el', 'er', 'go', 'ka', 'ko', 'ku', 'oz', 'sa', 'se', 'ta', 'tu', 'ya'],
  syllableNuclei: ['a', 'e', 'ı', 'i', 'o', 'ö', 'u', 'ü'],
  syllableCodas: ['n', 'r', 'l', 'z', 'k', 'm', ''],
  connectors: { of: '', and: 've', the: '', from: 'den', orderOf: 'Birliği', houseOf: 'Evi' },
  personFirst: ['Emre', 'Elif', 'Kerem', 'Zeynep', 'Deniz', 'Defne', 'Arda', 'Aslı', 'Mert', 'Ece', 'Baran', 'Selin', 'Kaan', 'Nehir', 'Eren', 'Duru', 'Ozan', 'İpek', 'Can', 'Melis', 'Yusuf', 'Cemre', 'Tuna', 'Ada', 'Kuzey', 'Güneş', 'Sarp', 'Bade', 'Ege', 'Yağmur'],
  personFamily: ['Yılmaz', 'Kaya', 'Demir', 'Çelik', 'Şahin', 'Yıldız', 'Yıldırım', 'Öztürk', 'Aydın', 'Özdemir', 'Arslan', 'Doğan', 'Kılıç', 'Aslan', 'Çetin', 'Kara', 'Koç', 'Kurt', 'Aksoy', 'Tekin', 'Polat', 'Erdoğan', 'Güneş', 'Bulut', 'Keskin', 'Taş', 'Bozkurt', 'Korkmaz', 'Bayraktar', 'Ekinci'],
  toneMods: {
    balanced: ['Berrak', 'Doğru', 'Canlı', 'Özgür', 'Sakin', 'Sağlam', 'Saf', 'Yalın'],
    epic: ['Ulu', 'Yüce', 'Sonsuz', 'Güçlü', 'Yiğit', 'Destan', 'Demir', 'Engin'],
    poetic: ['Gümüş', 'Sessiz', 'Sisli', 'İnce', 'Zarif', 'Akşam', 'Çiy', 'Kehribar'],
    minimal: ['Saf', 'Yalın', 'Sakin', 'Durgun', 'Temiz', 'Net', 'Öz', 'Tek'],
    ancient: ['Kadim', 'Eski', 'Köklü', 'Unutulmuş', 'Derin', 'Ata', 'Uzak', 'Boz'],
    modern: ['Yeni', 'Çevik', 'Atak', 'Açık', 'Dinamik', 'Net', 'Taze', 'Parlak'],
    dark: ['Kül', 'Karanlık', 'Gece', 'Gölge', 'Soğuk', 'Kara', 'Sessiz', 'Derin'],
    noble: ['Soylu', 'Altın', 'Taç', 'Ulu', 'Yüce', 'Güzide', 'Aydın', 'İhtişam'],
  },
  archetypes: makeSimpleArch({
    character: [['Muhafız', 'Şövalye', 'Bilge', 'Haberci', 'Bekçi', 'Gezgin', 'Usta', 'Öncü'], ['Taşıyıcı', 'Varis', 'Gözcü', 'Rehber', 'Yoldaş'], ['Ulu', 'Boz', 'Ak', 'Kara'], ['han', 'bey', 'alp', 'er', 'kan', 'bay', 'demir', 'kurt']],
    creature: [['Canavar', 'Kurt', 'Şahin', 'Geyik', 'Vaşak', 'Yılan', 'Anka', 'Kuzgun'], ['Ruhu', 'Bekçisi', 'Gölgesi', 'İzi', 'Sesi'], ['Yaban', 'Ak', 'Kara', 'Ulu'], ['pençe', 'kanat', 'diş', 'kürk', 'boynuz', 'göz', 'ruh', 'yel']],
    dragon: [['Ejder', 'Ejderha', 'Büke', 'Gök Ejderi', 'Ulu Ejder', 'Kaya Ejderi'], ['Hükümdarı', 'Kanadı', 'Pulu', 'Kükreyişi', 'Nefesi'], ['Ulu', 'Kara', 'Ak', 'Altın'], ['ejder', 'büke', 'kanat', 'pul', 'ateş', 'soluk', 'pençe', 'diş']],
    deity: [['Simge', 'Ruh', 'Kılavuz', 'Koruyucu', 'Kaynak', 'Işık', 'Ses'], ['Bekçisi', 'Işığı', 'Andı', 'Pınarı', 'Kalkanı'], ['Ulu', 'Yüce', 'Kadim', 'Saf'], ['ışık', 'ruh', 'kut', 'yurt', 'pınar', 'güneş', 'ay', 'yıldız']],
    place: [['Vadi', 'Liman', 'Sırt', 'Koy', 'Ova', 'Geçit', 'Bozkır', 'Burun', 'Yayla', 'Koruluk'], ['Yurdu', 'Eteği', 'Kıyısı', 'Bölgesi'], ['Kuzey', 'Güney', 'Doğu', 'Batı', 'Yeni', 'Eski'], ['kent', 'şehir', 'vadi', 'dağ', 'ova', 'dere', 'kale', 'yurt', 'köy', 'pınar']],
    building: [['Kale', 'Hisar', 'Kule', 'Konak', 'Saray', 'Han', 'Köşk', 'Kapı', 'Dergâh', 'Avlu'], ['Avlusu', 'Kubbesi', 'Salonu', 'Kapısı'], ['Ulu', 'Ak', 'Taş', 'Eski'], ['kale', 'hisar', 'kule', 'konak', 'saray', 'han', 'köşk', 'kapı']],
    org: [['Birlik', 'Lonca', 'Ocak', 'Meclis', 'Dernek', 'Kurul', 'Topluluk', 'İttifak'], ['Kardeşliği', 'Muhafızları', 'Halkası', 'Kalkanı'], ['Özgür', 'Yeni', 'Ulu', 'Büyük'], ['birlik', 'lonca', 'ocak', 'halka', 'dernek', 'kurul', 'soyu', 'ekip']],
    brand: [['Atölye', 'Evi', 'Stüdyo', 'Marka', 'İmalathane', 'Pazar', 'Seçki', 'Yapım'], ['Seçkisi', 'İmzası', 'Zanaatı', 'Eseri'], ['Yeni', 'Öz', 'Saf', 'İyi'], ['evi', 'atölye', 'sanat', 'yapı', 'iz', 'öz', 'ışık', 'yön']],
    product: [['Seri', 'Model', 'Sürüm', 'Takım', 'Hat', 'Parça', 'Sistem', 'Biçim'], ['Sürümü', 'Klasik', 'Seçkisi', 'Serisi'], ['Yeni', 'Saf', 'Güçlü', 'İnce'], ['pro', 'artı', 'öz', 'hat', 'seri', 'kod', 'iz', 'ses']],
    artifact: [['Kılıç', 'Kalkan', 'Mühür', 'Ayna', 'Taç', 'Yay', 'Mızrak', 'Yazma', 'Muska', 'Fener'], ['Yadigârı', 'Emaneti', 'Simgesi', 'Mirası'], ['Kadim', 'Dövme', 'Altın', 'Mühürlü'], ['kılıç', 'kalkan', 'mühür', 'taş', 'yüzük', 'taç', 'ışık', 'anahtar']],
    vehicle: [['Gemi', 'Kruvazör', 'Ekspres', 'Tekne', 'Firkateyn', 'Araba', 'Hava Gemisi', 'Tren', 'Vapur'], ['Rotası', 'Yelkeni', 'Kanadı', 'İzi'], ['Hızlı', 'Demir', 'Uzak', 'Yüksek'], ['gemisi', 'sefer', 'rota', 'kanat', 'yel', 'tren', 'hat', 'yol']],
    tech: [['Motor', 'Çekirdek', 'Ağ', 'Protokol', 'Izgara', 'Taban', 'Modül', 'Düğüm', 'Köprü'], ['Katmanı', 'Merkezi', 'Akışı', 'Ağı'], ['Açık', 'Hızlı', 'Akıllı', 'Net'], ['ağ', 'kod', 'çekirdek', 'hat', 'akış', 'köprü', 'taban', 'iz']],
    food: [['Mutfak', 'Fırın', 'Kahve Evi', 'Sofra', 'Lokanta', 'Mahzen', 'Kiler', 'Ocak', 'Bahçe'], ['Lezzeti', 'Kokusu', 'Ocağı', 'Hasadı'], ['Sıcak', 'Taze', 'Doğal', 'Güzel'], ['sofra', 'fırın', 'ocak', 'bahçe', 'ekmek', 'kahve', 'bal', 'çay']],
    art_title: [['Destan', 'Şarkı', 'Yankılar', 'Yıllık', 'Defter', 'Gece Müziği', 'Öyküler', 'Türkü', 'Yapraklar'], ['Hatıraları', 'Mektupları', 'Ezgi', 'Bölümleri'], ['Sessiz', 'Son', 'İlk', 'Uzun'], ['şarkı', 'ses', 'iz', 'rüya', 'şafak', 'söz', 'ezgi', 'gölge']],
    event: [['Festival', 'Şenlik', 'Zirve', 'Oyunlar', 'Pazar', 'Buluşma', 'Kupa', 'Gala', 'Sergi', 'Hafta'], ['Günleri', 'Geceleri', 'Mevsimi', 'Buluşması'], ['Büyük', 'Bahar', 'Güz', 'Kış'], ['şenlik', 'günü', 'gecesi', 'kupa', 'pazar', 'buluşma', 'hafta', 'tur']],
    concept: [['İlke', 'Yöntem', 'Öğreti', 'Yol', 'Döngü', 'Model', 'Uygulama', 'Kural', 'Kuram'], ['Ruhu', 'Pusulası', 'Çerçevesi', 'Deseni'], ['İlk', 'Berrak', 'Canlı', 'Açık'], ['yolu', 'ilke', 'biçim', 'ölçü', 'takt', 'anlam', 'güç', 'düzen']],
  }),
  templates: makeTemplates('turkish'),
  lengthBounds: { short: [3, 22], medium: [5, 34], long: [7, 46] },
  forbiddenSubstrings: LATIN_FORBIDDEN,
  postProcess: cleanTurkish,
  joinRoots: (a, b) => {
    const x = a.trim();
    const y = b.trim();
    if (!x) return y;
    if (!y) return x;
    if (x === y) return x;
    // Apply genuine Turkish vowel harmony for compound suffix endings when joining compact stems
    if (y === 'lı' || y === 'li' || y === 'lu' || y === 'lü') return applyTurkishSuffix(x, 'lI');
    if (y === 'lık' || y === 'lik' || y === 'luk' || y === 'lük') return applyTurkishSuffix(x, 'lIk');
    return `${x} ${y}`;
  },
  conventionNote: 'Türkçe ünlü uyumu ve tamlama kurallarına uygun özgün ad yapıları (yaratıcı / esinlenme)',
};

export const INDONESIAN_PACK: NativeLanguagePack = {
  locale: 'id',
  nativeName: 'Bahasa Indonesia',
  scriptFamily: 'Latin',
  dir: 'ltr',
  syllableOnsets: ['ba', 'ca', 'da', 'ga', 'ha', 'ja', 'ka', 'la', 'ma', 'na', 'pa', 'ra', 'sa', 'ta', 'wa'],
  syllableNuclei: ['a', 'e', 'i', 'o', 'u'],
  syllableCodas: ['n', 'r', 'l', 'ng', 'k', 'm', ''],
  connectors: { of: 'dari', and: 'dan', the: 'Sang', from: 'dari', orderOf: 'Ordo', houseOf: 'Wisma' },
  personFirst: ['Raka', 'Ayu', 'Bagas', 'Citra', 'Darma', 'Dewi', 'Fajar', 'Gita', 'Hendra', 'Indah', 'Jaya', 'Kirana', 'Laras', 'Mahesa', 'Nadia', 'Putra', 'Rani', 'Surya', 'Tania', 'Wira', 'Arjuna', 'Bintang', 'Cahaya', 'Galih', 'Intan', 'Kartika', 'Langit', 'Mutiara', 'Pramudya', 'Ratna'],
  personFamily: ['Pratama', 'Kusuma', 'Wijaya', 'Saputra', 'Santoso', 'Hidayat', 'Nugroho', 'Suryadi', 'Setiawan', 'Gunawan', 'Wibowo', 'Utama', 'Mahendra', 'Darmawan', 'Syahputra', 'Laksmana', 'Kurniawan', 'Purnomo', 'Ramadhan', 'Hapsari', 'Permata', 'Anggraini', 'Puspita', 'Sari', 'Putri', 'Maharani', 'Hartono', 'Sudirman', 'Prasetyo', 'Firmansyah'],
  toneMods: {
    balanced: ['Jernih', 'Setia', 'Terang', 'Tenang', 'Asli', 'Kukuh', 'Bebas', 'Murni'],
    epic: ['Agung', 'Mahkota', 'Abadi', 'Perkasa', 'Tinggi', 'Berani', 'Jaya', 'Luhur'],
    poetic: ['Perak', 'Sunyi', 'Kabut', 'Lembut', 'Teduh', 'Senja', 'Embun', 'Halus'],
    minimal: ['Murni', 'Ringkas', 'Tenang', 'Bersih', 'Jelas', 'Inti', 'Sederhana', 'Utama'],
    ancient: ['Kuno', 'Lama', 'Purba', 'Abadi', 'Dalam', 'Leluhur', 'Silam', 'Sakral'],
    modern: ['Baru', 'Gesit', 'Aktif', 'Terbuka', 'Segar', 'Cepat', 'Nyata', 'Maju'],
    dark: ['Kelam', 'Abu', 'Malam', 'Bayang', 'Dingin', 'Hitam', 'Sunyi', 'Pekat'],
    noble: ['Mulia', 'Emas', 'Diraja', 'Luhur', 'Agung', 'Santun', 'Surya', 'Terhormat'],
  },
  archetypes: makeSimpleArch({
    character: [['Penjaga', 'Ksatria', 'Bijak', 'Utusan', 'Pengawal', 'Pengembara', 'Empu', 'Panglima'], ['Pembawa', 'Pewaris', 'Saksi', 'Pemandu', 'Pelindung'], ['Sang', 'Raja', 'Maha', 'Wira'], ['jaya', 'wira', 'nata', 'surya', 'indra', 'seno', 'putra', 'darma']],
    creature: [['Satwa', 'Serigala', 'Elang', 'Rusa', 'Macan', 'Ular', 'Garuda', 'Gagak'], ['Roh', 'Penjaga', 'Bayang', 'Pengawal', 'Gema'], ['Liar', 'Putih', 'Perkasa', 'Purba'], ['cakar', 'sayap', 'taring', 'tanduk', 'suara', 'roh', 'bayan', 'kuku']],
    dragon: [['Naga', 'Naga Langit', 'Naga Purba', 'Naga Laut', 'Naga Api', 'Ular Naga'], ['Raja', 'Sayap', 'Sisik', 'Auman', 'Napas'], ['Purba', 'Emas', 'Hitam', 'Agung'], ['naga', 'surya', 'sisik', 'sayap', 'api', 'awan', 'laut', 'raja']],
    deity: [['Dewa', 'Resi', 'Roh', 'Penjaga', 'Pelindung', 'Cahaya', 'Suara'], ['Cahaya', 'Sumpah', 'Sumber', 'Perisai', 'Berkah'], ['Maha', 'Sang', 'Agung', 'Suci'], ['dewa', 'surya', 'cahaya', 'jiwa', 'luhur', 'jaya', 'suci', 'alam']],
    place: [['Lembah', 'Teluk', 'Pelabuhan', 'Puncak', 'Dataran', 'Tanjung', 'Padang', 'Pulau', 'Desa', 'Bukit'], ['Tanah', 'Pesisir', 'Lintasan', 'Ujung'], ['Utara', 'Selatan', 'Timur', 'Barat', 'Baru', 'Lama'], ['pura', 'jaya', 'sari', 'kerta', 'negara', 'nusa', 'alas', 'wono', 'giri', 'tirta']],
    building: [['Benteng', 'Candi', 'Menara', 'Balai', 'Istana', 'Pendopo', 'Gerbang', 'Wisma', 'Paviliun', 'Serambi'], ['Pelataran', 'Aula', 'Kubah', 'Gerbang'], ['Agung', 'Putih', 'Batu', 'Lama'], ['balai', 'wisma', 'puri', 'candi', 'menara', 'graha', 'gerbang', 'karsa']],
    org: [['Ordo', 'Serikat', 'Liga', 'Lingkaran', 'Dewan', 'Persaudaraan', 'Aliansi', 'Komunitas'], ['Penjaga', 'Perintis', 'Keluarga', 'Perisai'], ['Bebas', 'Baru', 'Agung', 'Luhur'], ['karsa', 'karya', 'mitra', 'daya', 'bhakti', 'nusa', 'jaya', 'suara']],
    brand: [['Rumah', 'Bengkel', 'Studio', 'Jenama', 'Usaha', 'Kolektif', 'Galeri', 'Karya'], ['Pilihan', 'Edisi', 'Karya', 'Gaya'], ['Baru', 'Asli', 'Murni', 'Halus'], ['karya', 'nusantara', 'rasa', 'rupa', 'nada', 'daya', 'karsa', 'loka']],
    product: [['Seri', 'Model', 'Edisi', 'Paket', 'Lini', 'Ragam', 'Alat', 'Format'], ['Edisi', 'Klasik', 'Pilihan', 'Seri'], ['Baru', 'Murni', 'Kuat', 'Halus'], ['pro', 'plus', 'inti', 'seri', 'kode', 'rupa', 'nada', 'baru']],
    artifact: [['Keris', 'Perisai', 'Cap', 'Cermin', 'Mahkota', 'Busur', 'Tombak', 'Lontar', 'Jimat', 'Lentera'], ['Pusaka', 'Harta', 'Lambang', 'Warisan'], ['Kuno', 'Tempa', 'Emas', 'Suci'], ['keris', 'batu', 'cincin', 'mahkota', 'kunci', 'cahaya', 'pusaka', 'sakti']],
    vehicle: [['Kapal', 'Perahu', 'Ekspres', 'Fregat', 'Phinisi', 'Kereta', 'Armada', 'Pesawat', 'Bahtera'], ['Haluan', 'Layar', 'Sayap', 'Jalur'], ['Cepat', 'Besi', 'Jauh', 'Tinggi'], ['layar', 'arus', 'sayap', 'jalur', 'bahtera', 'angin', 'bintang', 'roda']],
    tech: [['Mesin', 'Inti', 'Jaringan', 'Protokol', 'Kisi', 'Basis', 'Modul', 'Simpul', 'Jembatan'], ['Lapisan', 'Pusat', 'Aliran', 'Matriks'], ['Terbuka', 'Cepat', 'Cerdas', 'Jelas'], ['jaring', 'kode', 'inti', 'simpul', 'awan', 'alir', 'basis', 'karya']],
    food: [['Dapur', 'Sangrai', 'Roti', 'Meja', 'Kedai', 'Gudang', 'Warung', 'Tungku', 'Pendopo'], ['Rasa', 'Aroma', 'Bara', 'Panen'], ['Hangat', 'Segar', 'Alami', 'Nikmat'], ['rasa', 'sari', 'dapur', 'rempah', 'kopi', 'roti', 'madu', 'meja']],
    art_title: [['Babad', 'Kidung', 'Gema', 'Almanak', 'Catatan', 'Nokturn', 'Kisah', 'Syair', 'Lembaran'], ['Kenangan', 'Surat', 'Nyanyian', 'Bab'], ['Sunyi', 'Akhir', 'Awal', 'Panjang'], ['kisah', 'kidung', 'suara', 'gema', 'mimpi', 'fajar', 'nada', 'kata']],
    event: [['Festival', 'Pekan', 'Puncak', 'Laga', 'Pasar', 'Temu', 'Piala', 'Gala', 'Pameran', 'Musim'], ['Hari', 'Malam', 'Musim', 'Temu'], ['Besar', 'Raya', 'Baru', 'Muda'], ['fest', 'pekan', 'piala', 'temu', 'raya', 'malam', 'laga', 'pesta']],
    concept: [['Prinsip', 'Metode', 'Ajaran', 'Jalan', 'Siklus', 'Model', 'Praktik', 'Kanon', 'Teori'], ['Jiwa', 'Kompas', 'Bingkai', 'Pola'], ['Awal', 'Jernih', 'Hidup', 'Terbuka'], ['jalan', 'asas', 'rupa', 'irama', 'nada', 'tanda', 'daya', 'nilai']],
  }),
  templates: makeTemplates('head-first'),
  lengthBounds: { short: [3, 22], medium: [5, 34], long: [7, 46] },
  forbiddenSubstrings: LATIN_FORBIDDEN,
  postProcess: cleanEnglish,
  joinRoots: joinRomance,
  conventionNote: 'Susunan frasa kepala-awal bahasa Indonesia dan akar Nusantara yang alami (kreatif / terinspirasi)',
};

export const EUROPEAN_LATIN_PACKS: Partial<Record<OfficialLocale16, NativeLanguagePack>> = {
  en: ENGLISH_PACK,
  fr: FRENCH_PACK,
  es: SPANISH_PACK,
  de: GERMAN_PACK,
  pt: PORTUGUESE_PACK,
  it: ITALIAN_PACK,
  nl: DUTCH_PACK,
  pl: POLISH_PACK,
  tr: TURKISH_PACK,
  id: INDONESIAN_PACK,
};
