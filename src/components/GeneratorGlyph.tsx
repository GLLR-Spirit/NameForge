import React from 'react';
import {
  Anchor,
  Baby,
  BookOpen,
  Bot,
  Briefcase,
  Building2,
  Camera,
  Castle,
  Clapperboard,
  Coffee,
  Compass,
  Cpu,
  Crown,
  Feather,
  Flame,
  FlaskConical,
  Gamepad2,
  Gem,
  Globe,
  Hammer,
  Headphones,
  Heart,
  Landmark,
  Leaf,
  MapPin,
  Mic,
  Moon,
  Mountain,
  Music,
  Palette,
  PenTool,
  Rocket,
  ScrollText,
  Shield,
  Ship,
  Skull,
  Sparkles,
  Store,
  Sword,
  Telescope,
  Trees,
  Trophy,
  Users,
  Utensils,
  Wand2,
  Zap,
  type LucideProps,
} from 'lucide-react';

interface GeneratorGlyphProps extends LucideProps {
  id?: string;
  category?: string;
}

const EXACT_ID_MAP: Record<string, React.ComponentType<LucideProps>> = {
  brand: Building2,
  startup: Rocket,
  company: Briefcase,
  business: Briefcase,
  domain: Globe,
  saas: Cpu,
  app: Cpu,
  ai_bot: Bot,
  ai: Bot,
  tech: Cpu,
  product: Gem,
  shop: Store,
  store: Store,
  restaurant: Utensils,
  cafe: Coffee,
  coffee: Coffee,
  bakery: Coffee,
  bar: Coffee,
  hotel: Landmark,
  agency: Briefcase,
  studio: PenTool,
  podcast: Mic,
  youtube: Clapperboard,
  channel: Clapperboard,
  music: Music,
  band: Headphones,
  song: Music,
  album: Headphones,
  artist: Palette,
  book: BookOpen,
  novel: BookOpen,
  story: ScrollText,
  movie: Clapperboard,
  anime: Sparkles,
  manga: BookOpen,
  comic: BookOpen,
  gaming: Gamepad2,
  gamertag: Gamepad2,
  videogame: Gamepad2,
  clan: Shield,
  guild: Shield,
  team: Users,
  esports: Trophy,
  baby_name: Baby,
  baby: Baby,
  pet: Heart,
  cat: Heart,
  dog: Heart,
  horse: Compass,
  fantasy: Wand2,
  dragon: Flame,
  elf: Trees,
  dwarf: Hammer,
  orc: Sword,
  wizard: Wand2,
  mage: Wand2,
  witch: Moon,
  vampire: Moon,
  knight: Shield,
  warrior: Sword,
  paladin: Shield,
  rogue: Feather,
  kingdom: Crown,
  empire: Crown,
  city: Landmark,
  town: MapPin,
  village: MapPin,
  tavern: Coffee,
  inn: Coffee,
  pirate: Anchor,
  ship: Ship,
  mountain: Mountain,
  forest: Trees,
  planet: Telescope,
  star: Sparkles,
  galaxy: Telescope,
  scifi: Rocket,
  cyberpunk: Zap,
  mech: Cpu,
  robot: Bot,
  alien: Telescope,
  potion: FlaskConical,
  spell: Sparkles,
  weapon: Sword,
  sword: Sword,
  armor: Shield,
  castle: Castle,
  guildhall: Castle,
  undead: Skull,
};

function resolveGlyphComponent(id = '', category = ''): React.ComponentType<LucideProps> {
  const lower = id.toLowerCase();
  if (EXACT_ID_MAP[lower]) return EXACT_ID_MAP[lower];

  if (lower.includes('dragon') || lower.includes('fire') || lower.includes('phoenix') || lower.includes('demon') || lower.includes('volcan')) return Flame;
  if (lower.includes('elf') || lower.includes('druid') || lower.includes('forest') || lower.includes('nature') || lower.includes('plant') || lower.includes('wood')) return Trees;
  if (lower.includes('wizard') || lower.includes('mage') || lower.includes('magic') || lower.includes('spell') || lower.includes('arcane')) return Wand2;
  if (lower.includes('king') || lower.includes('queen') || lower.includes('royal') || lower.includes('empire') || lower.includes('throne') || lower.includes('noble')) return Crown;
  if (lower.includes('castle') || lower.includes('fort') || lower.includes('citadel') || lower.includes('tower') || lower.includes('kingdom')) return Castle;
  if (lower.includes('sword') || lower.includes('weapon') || lower.includes('warrior') || lower.includes('knight') || lower.includes('blade') || lower.includes('battle')) return Sword;
  if (lower.includes('pirate') || lower.includes('ship') || lower.includes('sea') || lower.includes('ocean') || lower.includes('island') || lower.includes('harbor')) return Anchor;
  if (lower.includes('coffee') || lower.includes('cafe') || lower.includes('bakery') || lower.includes('tea') || lower.includes('tavern') || lower.includes('pub') || lower.includes('brew')) return Coffee;
  if (lower.includes('food') || lower.includes('restaur') || lower.includes('chef') || lower.includes('bistro') || lower.includes('kitchen')) return Utensils;
  if (lower.includes('city') || lower.includes('town') || lower.includes('street') || lower.includes('place') || lower.includes('region') || lower.includes('world')) return MapPin;
  if (lower.includes('music') || lower.includes('band') || lower.includes('dj') || lower.includes('synth') || lower.includes('rap') || lower.includes('metal')) return Music;
  if (lower.includes('game') || lower.includes('gamer') || lower.includes('rpg') || lower.includes('mmo') || lower.includes('quest') || lower.includes('guild')) return Gamepad2;
  if (lower.includes('bot') || lower.includes('ai') || lower.includes('android') || lower.includes('cyber') || lower.includes('drone')) return Bot;
  if (lower.includes('space') || lower.includes('star') || lower.includes('planet') || lower.includes('astro') || lower.includes('cosmic') || lower.includes('galaxy') || lower.includes('sci')) return Telescope;
  if (lower.includes('tech') || lower.includes('code') || lower.includes('dev') || lower.includes('app') || lower.includes('saas') || lower.includes('cloud') || lower.includes('data')) return Cpu;
  if (lower.includes('film') || lower.includes('movie') || lower.includes('video') || lower.includes('show') || lower.includes('stream') || lower.includes('cinema')) return Clapperboard;
  if (lower.includes('book') || lower.includes('novel') || lower.includes('chapter') || lower.includes('library') || lower.includes('author')) return BookOpen;
  if (lower.includes('photo') || lower.includes('camera')) return Camera;
  if (lower.includes('art') || lower.includes('design') || lower.includes('paint') || lower.includes('fashion') || lower.includes('luxury')) return Palette;
  if (lower.includes('baby') || lower.includes('first') || lower.includes('surname') || lower.includes('character') || lower.includes('person') || lower.includes('name')) return Feather;
  if (lower.includes('potion') || lower.includes('alchemy') || lower.includes('lab') || lower.includes('science')) return FlaskConical;
  if (lower.includes('startup') || lower.includes('launch') || lower.includes('rocket') || lower.includes('venture')) return Rocket;
  if (lower.includes('eco') || lower.includes('green') || lower.includes('garden') || lower.includes('herb')) return Leaf;
  if (lower.includes('brand') || lower.includes('company') || lower.includes('shop') || lower.includes('store') || lower.includes('market')) return Building2;
  if (lower.includes('sport') || lower.includes('team') || lower.includes('club') || lower.includes('arena')) return Trophy;
  if (lower.includes('moon') || lower.includes('night') || lower.includes('dark') || lower.includes('shadow') || lower.includes('vamp')) return Moon;

  switch (category) {
    case 'fantasy':
      return Compass;
    case 'business':
      return Briefcase;
    case 'creative':
      return Feather;
    case 'innovation':
      return Cpu;
    default:
      return Sparkles;
  }
}

export const GeneratorGlyph: React.FC<GeneratorGlyphProps> = ({
  id = '',
  category = '',
  className = 'w-4 h-4',
  strokeWidth = 1.65,
  ...rest
}) => {
  const Icon = resolveGlyphComponent(id, category);
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" {...rest} />;
};
