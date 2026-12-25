/** Photos at the top of the pages, made by `python3 scripts/photos.py koppen FOLDER`. `stock`: not Bakx's own work, shows the "Voorbeeldfoto" label. */
export const koppen = {
  'woonkamer': { alt: 'Lichte woonkamer met open keuken', stock: true },
  'moderne-badkamer': { alt: 'Moderne badkamer met inloopdouche, bad en wastafelmeubel', stock: true },
  'wand-stucen': { alt: 'Handen met spaan en plamuurmes voor een wand', stock: true },
  'kwast-en-kleuren': { alt: 'Kwast op een kleurenwaaier', stock: true },
  'hout-aftekenen': { alt: 'Handen tekenen met potlood een maat af op hout', stock: true },
  'kozijn-afkitten': { alt: 'Vakman kit de rand van een raamkozijn af', stock: true },
  'gereedschap': { alt: 'Gereedschapswand met beitels, zagen en schaven', stock: true },
  'houten-veranda-overdag': { alt: 'Houten veranda met zichtbare balken en een lamellenwand', max: 1536 },
  'achtertuin-met-verlichting': { alt: 'Achtertuin in de avond met terras, gazon, vlonder en verlicht pad', max: 1488, evening: true },
  'tuinpad-langs-gazon': { alt: 'Tuinpad langs een gazon en een haag, richting het huis', max: 1472 },
  'terras-met-verlichting': { alt: 'Terras in grote tegels met verlichting in de vloer en een zithoek', max: 1456, evening: true },
  'houten-veranda-avond': { alt: 'Verlichte houten veranda met zithoek in de avond', max: 1520, evening: true },
  'tuin-met-schutting': { alt: 'Lange tuin met een houten schutting en een gemetselde tuinmuur', max: 1504 },
  'gazon-met-vlonder': { alt: 'Gazon met een vlonder, loungebank en een boom in een plantenbak', max: 1424 },
  'tuin-met-zwembad': { alt: 'Zwembad en terras met eettafel achter een huis met rieten kap', max: 1200, staand: 576 },
  'oprit-met-grind': { alt: 'Wit huis met een oprit van licht grind', max: 1168 },
  'verlichte-pergola': { alt: "Tuinpad onder verlichte houten pergola's in de avond", max: 1504, evening: true },
  'huis-met-tuinpad': { alt: 'Huis met een tuinpad, gazon en vlonder', max: 1424, staand: 648 },
  'pergola-boven-tuinpad': { alt: 'Verlichte pergola boven een tuinpad', max: 1520, evening: true },
  'achtertuin-met-vijver': { alt: 'Achtertuin met gazon, vijver en overkapt terras', max: 1552 },
} satisfies Record<string, { alt: string; stock?: boolean; /** Dark photo: lighter shade over it */ evening?: boolean; /** Largest width; stock photos are 2000 */ max?: number; /** Largest width of the phone crop, if not 840 */ staand?: number }>;
export type Kop = keyof typeof koppen;
