/** Photos at the top of the pages, made by `python3 scripts/photos.py koppen FOLDER`. `stock`: not Bakx's own work, shows the "Voorbeeldfoto" label. */
export const koppen = {
  renovatie: { alt: 'Lichte woonkamer met open keuken', stock: true },
  badkamer: { alt: 'Moderne badkamer met inloopdouche, bad en wastafelmeubel', stock: true },
  stucwerk: { alt: 'Handen met spaan en plamuurmes voor een wand', stock: true },
  schilderwerk: { alt: 'Kwast op een kleurenwaaier', stock: true },
  onderhoud: { alt: 'Handen tekenen met potlood een maat af op hout', stock: true },
  timmerwerk: { alt: 'Houten veranda met zichtbare balken en een lamellenwand' },
  tuin: { alt: 'Achtertuin in de avond met terras, gazon, vlonder en verlicht pad', evening: true },
  bestrating: { alt: 'Terras in grote tegels met verlichting in de vloer en een zithoek', evening: true },
  overkapping: { alt: 'Verlichte houten veranda met zithoek in de avond', evening: true },
  schutting: { alt: 'Lange tuin met een houten schutting en een gemetselde tuinmuur' },
  gazon: { alt: 'Gazon met een vlonder, loungebank en een boom in een plantenbak' },
  zwembad: { alt: 'Zwembad en terras met eettafel achter een huis met rieten kap', max: 1200, staand: 576 },
  projecten: { alt: "Tuinpad onder verlichte houten pergola's in de avond", evening: true },
  'over-ons': { alt: 'Huis met een tuinpad, gazon en vlonder', wide: true, staand: 648 },
  kennismaking: { alt: 'Verlichte pergola boven een tuinpad', evening: true },
  algemeen: { alt: 'Achtertuin met gazon, vijver en overkapt terras' },
} satisfies Record<string, { alt: string; stock?: boolean; /** Dark photo: lighter shade over it */ evening?: boolean; /** 16:9 instead of 16:10 */ wide?: boolean; /** Largest width, if not 1600 (stock: 2000) */ max?: number; /** Largest width of the phone crop, if not 840 */ staand?: number }>;
export type Kop = keyof typeof koppen;
