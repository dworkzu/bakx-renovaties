/**
 * Configurator content: categories, options and styles.
 * Option 0 is always the current (old) situation. The scene in scene.ts builds one version per option,
 * so when you add an option here, also add its version there.
 */
export type Zone = 'tuin' | 'woning' | 'binnen';
export interface Option { label: string; swatch: [string, string]; }
export interface Category {
  id: string; label: string; zone: Zone; options: Option[];
  /** Values of the "werk" checkboxes on the request form that belong to this category */
  werk: string;
}

const oud = (a: string, b: string): Option => ({ label: 'Huidige situatie', swatch: [a, b] });

export const categories: Category[] = [
  { id: 'groen', label: 'Gazon en groen', zone: 'tuin', werk: 'Achtertuin', options: [
    oud('#8a8447', '#5d6230'),
    { label: 'Strak gazon en hagen', swatch: ['#5f8a3c', '#2f5230'] },
    { label: 'Siergrassen en bloemen', swatch: ['#c8b27c', '#7d6a93'] },
  ] },
  { id: 'terras', label: 'Terras', zone: 'tuin', werk: 'Bestrating / terras', options: [
    oud('#9b9384', '#746d60'),
    { label: 'Keramische tegels', swatch: ['#c9c4ba', '#aeaaa1'] },
    { label: 'Natuursteen', swatch: ['#d6c3a0', '#b99f77'] },
    { label: 'Houten vlonder', swatch: ['#a5764c', '#855a37'] },
  ] },
  { id: 'erf', label: 'Schutting', zone: 'tuin', werk: 'Schutting / erfafscheiding', options: [
    oud('#8b7a64', '#665a4b'),
    { label: 'Zwarte houten lamellen', swatch: ['#2b2a28', '#454340'] },
    { label: 'Warm hout op maat', swatch: ['#b07b4a', '#8d5f38'] },
    { label: 'Groene haag', swatch: ['#3f6636', '#2b4a28'] },
  ] },
  { id: 'overkapping', label: 'Overkapping', zone: 'tuin', werk: 'Overkapping / veranda', options: [
    oud('#7f6e58', '#5b6b5b'),
    { label: 'Strak in zwart', swatch: ['#262726', '#b07b4a'] },
    { label: 'Eiken buitenkamer', swatch: ['#b98a58', '#8a6238'] },
  ] },
  { id: 'water', label: 'Water', zone: 'tuin', werk: 'Achtertuin', options: [
    oud('#8a8447', '#b8b8b2'),
    { label: 'Spiegelvijver', swatch: ['#2c4743', '#7f9a8c'] },
    { label: 'Zwembad', swatch: ['#5fb4bd', '#d8d3c8'] },
  ] },
  { id: 'gevel', label: 'Gevel', zone: 'woning', werk: 'Renovatie buitenkant', options: [
    oud('#8c4f38', '#6f3e2d'),
    { label: 'Wit stucwerk', swatch: ['#f1ede4', '#d9d4c8'] },
    { label: 'Lichte steen en zwart hout', swatch: ['#c9b89d', '#2b2a28'] },
    { label: 'Zandkleurige steen', swatch: ['#cdbd9f', '#b3a283'] },
  ] },
  { id: 'dak', label: 'Dak', zone: 'woning', werk: 'Renovatie buitenkant', options: [
    oud('#a4543a', '#6d6a3e'),
    { label: 'Antraciet pannen', swatch: ['#3b3e40', '#292b2d'] },
    { label: 'Antraciet met zonnepanelen', swatch: ['#3b3e40', '#17233a'] },
  ] },
  { id: 'pui', label: 'Kozijnen en pui', zone: 'woning', werk: 'Renovatie buitenkant', options: [
    oud('#e8e3d5', '#94a9ad'),
    { label: 'Zwarte schuifpui', swatch: ['#1f2020', '#a9c0c4'] },
    { label: 'Uitbouw met glas', swatch: ['#e9e5dc', '#1f2020'] },
  ] },
  { id: 'vloer', label: 'Woonkamer', zone: 'binnen', werk: 'Renovatie binnen', options: [
    oud('#8d6a4d', '#d5c08c'),
    { label: 'Eiken visgraat', swatch: ['#c4a47c', '#f0ece4'] },
    { label: 'Gietvloer en warme tinten', swatch: ['#b5aea2', '#d8c9b4'] },
  ] },
  { id: 'keuken', label: 'Keuken', zone: 'binnen', werk: 'Renovatie binnen', options: [
    oud('#c59a62', '#e9e4d4'),
    { label: 'Donker met eiken', swatch: ['#2a2c2b', '#b5946c'] },
    { label: 'Licht met kookeiland', swatch: ['#ded7ca', '#f4f2ee'] },
  ] },
  { id: 'badkamer', label: 'Badkamer', zone: 'binnen', werk: 'Renovatie binnen', options: [
    oud('#d9b6a8', '#b98f80'),
    { label: 'Lichte natuursteen', swatch: ['#d9cfbf', '#b98a58'] },
    { label: 'Donker en strak', swatch: ['#4b4f4d', '#c9a96e'] },
  ] },
];

export type State = Record<string, number>;
export const oldState: State = Object.fromEntries(categories.map((c) => [c.id, 0]));

export const styles: { id: string; label: string; state: State }[] = [
  { id: 'licht', label: 'Licht en strak', state: { groen: 1, terras: 1, erf: 1, overkapping: 1, water: 2, gevel: 1, dak: 1, pui: 2, vloer: 1, keuken: 2, badkamer: 1 } },
  { id: 'warm', label: 'Warm en natuurlijk', state: { groen: 2, terras: 2, erf: 2, overkapping: 2, water: 1, gevel: 3, dak: 1, pui: 1, vloer: 1, keuken: 1, badkamer: 1 } },
  { id: 'donker', label: 'Donker en stoer', state: { groen: 1, terras: 3, erf: 1, overkapping: 1, water: 2, gevel: 2, dak: 2, pui: 2, vloer: 2, keuken: 1, badkamer: 2 } },
];

/** Order in which the slider renovates everything, from small change to complete metamorphosis */
export const order = ['groen', 'terras', 'erf', 'water', 'overkapping', 'gevel', 'dak', 'pui', 'vloer', 'keuken', 'badkamer'];
export const zones: { id: Zone; label: string }[] = [
  { id: 'tuin', label: 'Tuin' }, { id: 'woning', label: 'Woning' }, { id: 'binnen', label: 'Binnen' },
];
/** sessionStorage key that hands the choices to the request form */
export const HANDOFF_KEY = 'bakx-configurator';

/** Scroll story on the homepage. The camera position per chapter is in viewer.ts (rail), in the same order */
export const chapters: { id: string; nav: string; title: string; em: string; text: string }[] = [
  { id: 'nu', nav: 'Nu', title: 'Een huis verdient aandacht.', em: 'Wij weten wat het nodig heeft.', text: 'Van een kleine verandering tot een complete metamorfose. Bakx brengt ideeën tot leven, binnen én buiten.' },
  { id: 'plan', nav: 'Plan', title: 'Het begint met', em: 'een plan.', text: 'We komen kosteloos langs, luisteren naar je wensen en kijken wat er kan.' },
  { id: 'tuin', nav: 'Tuin', title: 'Dan krijgt', em: 'de tuin vorm.', text: 'Nieuw terras, strak gazon, hagen en een schutting op maat.' },
  { id: 'buitenleven', nav: 'Buitenleven', title: 'Een plek om', em: 'buiten te leven.', text: 'Een overkapping met haard, en water als middelpunt van de tuin.' },
  { id: 'gevel', nav: 'Gevel en dak', title: 'Het huis krijgt', em: 'een nieuw gezicht.', text: 'Van de gevel tot het dak: alles in één traject, met één vast aanspreekpunt.' },
  { id: 'glas', nav: 'Glas', title: 'We halen', em: 'het licht binnen.', text: 'Een uitbouw met glas verbindt het huis met de tuin.' },
  { id: 'woonkamer', nav: 'Woonkamer', title: 'Kom binnen,', em: 'kijk rond.', text: 'Nieuwe vloer, strak stucwerk en maatwerk in hout.' },
  { id: 'keuken', nav: 'Keuken', title: 'Koken aan', em: 'het eiland.', text: 'Een open keuken die past bij hoe je leeft.' },
  { id: 'badkamer', nav: 'Badkamer', title: 'Even', em: 'helemaal niets.', text: 'Een badkamer met inloopdouche, vrijstaand bad en natuursteen.' },
  { id: 'thuis', nav: 'Thuis', title: 'En dan', em: 'kom je thuis.', text: 'Binnen en buiten, helemaal af.' },
];
/** Moment in the story (chapter number) at which each part becomes new */
export const storyParts: Record<string, number> = { groen: 1.8, terras: 1.98, erf: 2.16, overkapping: 2.86, water: 3.04, gevel: 4.12, dak: 4.26, pui: 4.92, vloer: 6.2, keuken: 7.2, badkamer: 8.16 };
