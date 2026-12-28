/**
 * Real Bakx projects only, with permission from the homeowner. No stock photos, no generated images.
 * Photos: only crop them and correct the light. No retouching and no AI enlargement (client's choice, 25 December 2026).
 * `python3 scripts/photos.py project SLUG FOLDER` prints each photo's name and ratio.
 * Before and after: photograph both from the same spot if possible and add them to `pairs`.
 */
import type { Kop } from './koppen';

/** `max`: width of the largest file, only when it is smaller than 1600 px */
export interface Photo { name: string; ratio: number; alt: string; max?: number }
export interface Project {
  slug: string;
  title: string;
  /** Small label on the photo tiles */
  tag: string;
  /** Town only, never a street. Leave out if unknown. */
  place?: string;
  text: string;
  /** What the photos show, for the project page */
  details?: string[];
  /** Service pages that show this project (addresses from src/data/diensten.ts) */
  diensten: string[];
  /** Photo at the top of the project page */
  kop: Kop;
  photos: Photo[];
  pairs?: { before: Photo; after: Photo }[];
  /** Shown on the homepage. Order of the tiles there: wide, narrow, narrow, wide, wide, narrow */
  featured?: boolean;
}

// TODO from client, for every project: town, permission from the homeowner, and what exactly Bakx did.
// The texts only describe what the photos show. No clear before and after pairs were in the first set of photos.
export const projects: Project[] = [
  {
    slug: 'tuin-met-zwembad', title: 'Tuin met zwembad', tag: 'Tuinen', featured: true,
    text: 'Een verhoogd zwembad met vlonder, een terras in lichte tegels en een ruim gazon, bij een huis met rieten kap.',
    details: ['Verhoogd zwembad met een vlonder ernaast', 'Terras in grote, lichte tegels', 'Ruim gazon tot aan de borders', 'Slingerend pad van licht grind'],
    diensten: ['/tuin/', '/tuin/tuinaanleg/', '/tuin/bestrating/', '/tuin/gazon/'], kop: 'tuin-met-zwembad',
    photos: [
      { name: 'overzicht', ratio: 1.5, max: 1200, alt: 'Gazon, terras met eettafel en zwembad achter een huis met rieten kap' },
      { name: 'zwembad', ratio: 0.8, max: 1200, alt: 'Zwembad met houten vlonder en volwassen bomen' },
      { name: 'gazon', ratio: 0.8, max: 1200, alt: 'Ruim gazon met een strakke rand langs het grind en het zwembad op de achtergrond' },
      { name: 'terras', ratio: 0.815, max: 1200, alt: 'Terras in grote grijze tegels met een lange eettafel, uitkijkend op het gazon' },
      { name: 'grindpad', ratio: 0.852, max: 1200, alt: 'Slingerend pad van licht grind tussen de borders' },
    ],
  },
  {
    slug: 'houten-veranda', title: 'Houten veranda', tag: 'Overkapping', featured: true,
    text: 'Een ruime veranda in hout met een zithoek, een lamellenwand aan de zijkant en verlichting voor de avond.',
    details: ['Houten balken en schoren in het zicht', 'Lamellenwand aan de zijkant', 'Verlichting onder het dak', 'Terras en gras die op elkaar aansluiten'],
    diensten: ['/tuin/overkapping/'], kop: 'houten-veranda-overdag',
    photos: [
      { name: 'avond', ratio: 1.533, alt: 'Verlichte houten veranda met zithoek in de avond' },
      { name: 'overdag', ratio: 1.418, alt: 'Dezelfde houten veranda overdag, met gazon en tegelpad ervoor' },
    ],
  },
  {
    slug: 'stadstuin-met-overkapping', title: 'Stadstuin met overkapping', tag: 'Overkapping', featured: true,
    text: 'Een lange stadstuin met achterin een overkapping in licht en zwart hout. Lichte tegels en verhoogde borders lopen langs het gras.',
    details: ['Overkapping in licht en zwart hout, met wandlampen', 'Verhoogde borders over de lengte van de tuin', 'Pad en terras in lichte tegels', 'Gras in het midden'],
    diensten: ['/tuin/overkapping/', '/tuin/gazon/', '/tuin/schutting/'], kop: 'tuin-met-schutting',
    photos: [
      { name: 'overzicht', ratio: 1.55, alt: 'Lange stadstuin met gras, verhoogde borders en achterin een houten overkapping' },
      { name: 'zithoek', ratio: 0.758, max: 1164, alt: 'Zithoek onder de overkapping, met houten balken en wandlampen' },
      { name: 'gazon', ratio: 0.938, max: 1200, alt: 'Gras tussen lichte tegels en verhoogde borders, met het huis op de achtergrond' },
    ],
  },
  {
    slug: 'tuin-met-pergola', title: "Tuin met pergola's", tag: 'Tuinen', featured: true,
    text: "Een pad met houtnerf loopt onder verlichte pergola's door, langs grind en borders, naar een vlonder met loungebank.",
    details: ["Twee houten pergola's met verlichting", 'Breed pad met houtnerf en grind ernaast', 'Vlonder met plek voor een loungebank', 'Lampen langs het pad'],
    diensten: ['/tuin/', '/tuin/tuinaanleg/', '/tuin/gazon/'], kop: 'verlichte-pergola',
    photos: [
      { name: 'avond', ratio: 1.434, alt: "Pad onder twee verlichte houten pergola's in de avond" },
      { name: 'verlichting', ratio: 1.449, alt: 'Tuin in de avond met verlichting langs het pad, gras en een vlonder' },
      { name: 'pad', ratio: 1.197, max: 1408, alt: 'Breed pad met houtnerf langs het gras, richting het huis' },
      { name: 'vlonder', ratio: 1.224, max: 1440, alt: 'Vlonder met loungebank en een boom in een ronde plantenbak' },
    ],
  },
  {
    slug: 'tuin-met-vijver', title: 'Tuin met vijver', tag: 'Tuinen', featured: true,
    text: 'Een verhoogde vijver, een overkapt terras en een eethoek op een vlonder, met een roestbruine wand en verlichting in de vloer.',
    details: ['Verhoogde vijver met verlichting', 'Eethoek op een vlonder', 'Overkapt terras met uitzicht op de vijver', 'Spots in de vloer en een verlichte wand'],
    diensten: ['/tuin/', '/tuin/tuinaanleg/', '/tuin/bestrating/', '/tuin/overkapping/'], kop: 'terras-met-verlichting',
    photos: [
      { name: 'avond', ratio: 1.549, max: 1286, alt: 'Eethoek op een vlonder in de avond, voor een verlichte roestbruine wand' },
      { name: 'vijver', ratio: 1.48, max: 1286, alt: 'Verhoogde vijver met verlichting en een vijgenboom in de avond' },
      { name: 'overkapping', ratio: 1.333, max: 1286, alt: 'Overkapt terras met uitzicht op de vijver en het gras' },
      { name: 'overdag', ratio: 1.319, max: 1488, alt: 'Achtertuin overdag met gras, vijver en overkapt terras' },
    ],
  },
  {
    slug: 'oprit-met-grind', title: 'Oprit met licht grind', tag: 'Oprit', featured: true,
    text: 'Een ruime oprit van licht grind voor een wit huis met rieten kap.',
    details: ['Licht grind over de hele oprit', 'Eén rustig vlak tot aan de voordeur'],
    diensten: ['/tuin/bestrating/'], kop: 'oprit-met-grind',
    photos: [
      { name: 'voorgevel', ratio: 1.778, max: 1168, alt: 'Wit huis met houten accenten en een oprit van licht grind' },
      { name: 'oprit', ratio: 0.789, max: 1200, alt: 'Oprit van licht grind voor een wit huis met rieten kap' },
    ],
  },
  {
    slug: 'aluminium-overkapping', title: 'Terras met overkapping', tag: 'Terras',
    text: 'Een verhoogd terras in grote lichte tegels, met een antracietkleurige overkapping.',
    diensten: [], kop: 'achtertuin-met-vijver',
    photos: [{ name: 'terras', ratio: 0.753, max: 735, alt: 'Verhoogd terras in lichte tegels met een antracietkleurige overkapping' }],
  },
  {
    slug: 'tuin-met-kunstgras', title: 'Gras en klinkers', tag: 'Bestrating',
    text: 'Een klinkerpad met strakke randen langs het gras, naar een houten overkapping.',
    diensten: [], kop: 'achtertuin-met-vijver',
    photos: [{ name: 'tuin', ratio: 0.753, max: 735, alt: 'Klinkerpad en gras voor een houten overkapping' }],
  },
];
/** Widths made by scripts/photos.py */
export const widthsOf = ({ max = 1600 }: Photo): number[] => (max > 800 ? [max, 800] : [max]);
/** Projects with one photo have no page of their own: they are shown at the bottom of the projects page */
export const hasPage = (p: Project) => p.photos.length > 1;
export const projectHref = (p: Project) => (hasPage(p) ? `/projecten/${p.slug}/` : `/projecten/#${p.slug}`);
