/**
 * Real Bakx projects only, with permission from the homeowner. No stock photos, no generated images.
 * Photos: `python3 scripts/photos.py project SLUG FOLDER` prints each photo's name and ratio.
 * Before and after: photograph both from the same spot if possible and add them to `pairs`.
 */
export interface Photo { name: string; ratio: number; alt: string }
export interface Project {
  slug: string;
  title: string;
  /** Town only, never a street. Leave out if unknown. */
  place?: string;
  text: string;
  photos: Photo[];
  pairs?: { before: Photo; after: Photo }[];
  /** Shown on the homepage */
  featured?: boolean;
  /** Photos were retouched: shows a note */
  edited?: boolean;
}

// TODO: about 40 photos with before and after pairs are coming from the client
export const projects: Project[] = [
  {
    slug: 'tuin-met-zwembad',
    title: 'Tuin met zwembad',
    // TODO from client: town, and what exactly Bakx did here (pool, terrace, lawn, extension?)
    text: 'Een verhoogd zwembad met vlonder, een terras in lichte tegels en een ruim gazon, bij een huis met rieten kap.',
    featured: true,
    edited: true,
    photos: [
      { name: 'overzicht', ratio: 1.5, alt: 'Gazon, terras met eettafel en zwembad achter een huis met rieten kap' },
      { name: 'zwembad', ratio: 0.801, alt: 'Zwembad met houten vlonder en volwassen bomen' },
      { name: 'huis', ratio: 0.8, alt: 'Glazen achtergevel met eettafel op het terras' },
    ],
  },
];
export const photoWidths = [1600, 800] as const;
