/** Photos at the top of the pages, made by `python3 scripts/photos.py koppen FOLDER`. `stock`: not Bakx's own work, shows the "Voorbeeldfoto" label. */
export const koppen = {
  renovatie: { alt: 'Lichte woonkamer met open keuken', stock: true },
  badkamer: { alt: 'Moderne badkamer met inloopdouche, bad en wastafelmeubel', stock: true },
  stucwerk: { alt: 'Handen met spaan en plamuurmes voor een wand', stock: true },
  schilderwerk: { alt: 'Kwast op een kleurenwaaier', stock: true },
  binnentimmerwerk: { alt: 'Handen tekenen met potlood een maat af op hout', stock: true },
  'deuren-en-kozijnen': { alt: 'Vakman kit de rand van een raamkozijn af', stock: true },
  onderhoud: { alt: 'Gereedschapswand met beitels, zagen en schaven', stock: true },
  timmerwerk: { alt: 'Houten veranda met zichtbare balken en een lamellenwand', max: 1536 },
  tuin: { alt: 'Achtertuin in de avond met terras, gazon, vlonder en verlicht pad', max: 1488, evening: true },
  tuinaanleg: { alt: 'Tuinpad langs een gazon en een haag, richting het huis', max: 1472 },
  bestrating: { alt: 'Terras in grote tegels met verlichting in de vloer en een zithoek', max: 1456, evening: true },
  overkapping: { alt: 'Verlichte houten veranda met zithoek in de avond', max: 1520, evening: true },
  schutting: { alt: 'Lange tuin met een houten schutting en een gemetselde tuinmuur', max: 1504 },
  gazon: { alt: 'Gazon met een vlonder, loungebank en een boom in een plantenbak', max: 1424 },
  zwembad: { alt: 'Zwembad en terras met eettafel achter een huis met rieten kap', max: 1200, staand: 576 },
  oprit: { alt: 'Wit huis met een oprit van licht grind', max: 1168 },
  projecten: { alt: "Tuinpad onder verlichte houten pergola's in de avond", max: 1504, evening: true },
  'over-ons': { alt: 'Huis met een tuinpad, gazon en vlonder', max: 1424, staand: 648 },
  kennismaking: { alt: 'Verlichte pergola boven een tuinpad', max: 1520, evening: true },
  algemeen: { alt: 'Achtertuin met gazon, vijver en overkapt terras', max: 1552 },
} satisfies Record<string, { alt: string; stock?: boolean; /** Dark photo: lighter shade over it */ evening?: boolean; /** Largest width; stock photos are 2000 */ max?: number; /** Largest width of the phone crop, if not 840 */ staand?: number }>;
export type Kop = keyof typeof koppen;
