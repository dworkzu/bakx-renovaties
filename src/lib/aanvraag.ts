/** Rules for the request form. Used by the browser and by the server (netlify/functions/aanvraag.mts). */
export const options = {
  werk: ['Complete renovatie', 'Badkamer / toilet', 'Stuc- of schilderwerk', 'Timmerwerk', 'Tuin aanleggen', 'Terras / bestrating', 'Overkapping / veranda', 'Schutting / erfafscheiding', 'Gazon / kunstgras', 'Onderhoud / overig'],
  budget: ['Tot € 15.000', '€ 15.000 – 30.000', '€ 30.000 – 60.000', 'Meer dan € 60.000', 'Weet ik nog niet'],
  planning: ['Zo snel mogelijk', 'Binnen 3 maanden', 'Binnen 6 maanden', 'Later / oriënterend'],
} as const;

/** Step 2: optional questions, shown for the work chosen in step 1. `multi`: more than one answer. No `opts`: free text. */
export interface Question { name: string; label: string; opts?: readonly string[]; multi?: boolean }
export const details: { id: string; werk: readonly string[]; questions: readonly Question[] }[] = [
  { id: 'renovatie', werk: ['Complete renovatie'], questions: [
    { name: 'renovatie_onderdelen', label: 'Wat wil je laten renoveren?', multi: true, opts: ['Badkamer', 'Toilet', 'Wanden / plafonds', 'Schilderwerk', 'Timmerwerk', 'Tuin'] },
    { name: 'renovatie_omschrijving', label: 'Korte omschrijving' },
  ] },
  { id: 'badkamer', werk: ['Badkamer / toilet'], questions: [
    { name: 'badkamer_ruimte', label: 'Welke ruimte?', multi: true, opts: ['Badkamer', 'Toilet'] },
    { name: 'badkamer_oppervlakte', label: 'Hoe groot is de ruimte ongeveer?', opts: ['Tot 4 m²', '4 – 8 m²', 'Meer dan 8 m²', 'Weet ik nog niet'] },
  ] },
  { id: 'afwerking', werk: ['Stuc- of schilderwerk'], questions: [
    { name: 'afwerking_soort', label: 'Wat moet er gebeuren?', multi: true, opts: ['Stucwerk', 'Schilderwerk binnen', 'Schilderwerk buiten'] },
    { name: 'afwerking_omschrijving', label: 'Om welke ruimtes of delen gaat het?' },
  ] },
  { id: 'tuin', werk: ['Tuin aanleggen'], questions: [
    { name: 'tuin_oppervlakte', label: 'Hoe groot is de tuin ongeveer?', opts: ['Tot 100 m²', '100 – 300 m²', '300 – 750 m²', 'Meer dan 750 m²'] },
    { name: 'tuin_onderdelen', label: 'Wat wil je in de tuin?', multi: true, opts: ['Terras', 'Bestrating / paden', 'Gazon', 'Kunstgras', 'Beplanting', 'Verlichting', 'Vijver / waterpartij', 'Overkapping', 'Schutting'] },
    { name: 'tuin_situatie', label: 'Wat is de huidige situatie?', opts: ['Bestaande tuin vernieuwen', 'Kale grond / nieuwbouw', 'Deels aanpassen'] },
  ] },
  { id: 'bestrating', werk: ['Terras / bestrating'], questions: [
    { name: 'bestrating_soort', label: 'Wat wil je laten bestraten?', multi: true, opts: ['Terras', 'Oprit', 'Paden', 'Herstraten bestaand'] },
    { name: 'bestrating_materiaal', label: 'Voorkeur materiaal bestrating', opts: ['Keramische tegels', 'Natuursteen', 'Beton', 'Weet ik nog niet'] },
    { name: 'bestrating_oppervlakte', label: 'Oppervlakte ongeveer', opts: ['Tot 30 m²', '30 – 75 m²', '75 – 150 m²', 'Meer dan 150 m²'] },
  ] },
  { id: 'overkapping', werk: ['Overkapping / veranda'], questions: [
    { name: 'overkapping_type', label: 'Wat voor overkapping?', opts: ['Aan de woning', 'Vrijstaand', 'Tuinhuis / poolhouse', 'Weet ik nog niet'] },
    { name: 'overkapping_materiaal', label: 'Voorkeur materiaal overkapping', opts: ['Hout', 'Aluminium', 'Combinatie', 'Weet ik nog niet'] },
  ] },
  { id: 'schutting', werk: ['Schutting / erfafscheiding'], questions: [
    { name: 'schutting_lengte', label: 'Hoeveel meter schutting ongeveer?', opts: ['Tot 10 m', '10 – 25 m', '25 – 50 m', 'Meer dan 50 m'] },
    { name: 'schutting_materiaal', label: 'Voorkeur materiaal schutting', opts: ['Hout', 'Hout-beton', 'Composiet', 'Weet ik nog niet'] },
  ] },
  { id: 'timmerwerk', werk: ['Timmerwerk'], questions: [
    { name: 'timmerwerk_waar', label: 'Waar is het timmerwerk?', multi: true, opts: ['Buiten', 'Binnen'] },
    { name: 'timmerwerk_omschrijving', label: 'Wat wil je laten maken of repareren?' },
  ] },
  { id: 'gazon', werk: ['Gazon / kunstgras'], questions: [
    { name: 'gazon_soort', label: 'Echt gras of kunstgras?', opts: ['Graszoden', 'Kunstgras', 'Weet ik nog niet'] },
    { name: 'gazon_oppervlakte', label: 'Hoeveel gras ongeveer?', opts: ['Tot 50 m²', '50 – 150 m²', 'Meer dan 150 m²'] },
  ] },
  { id: 'overig', werk: ['Onderhoud / overig'], questions: [
    { name: 'overig_omschrijving', label: 'Welke klussen heb je?' },
  ] },
];

/** Netlify Functions accept about 4.5 MB of binary data per request, so photos are made smaller in the browser first. */
export const limits = { files: 4, fileBytes: 1_500_000, totalBytes: 4_000_000, bodyBytes: 4_400_000, text: 2000 } as const;

export interface Aanvraag { werk: string[]; omschrijving: string; budget: string; planning: string; naam: string; email: string; telefoon: string; postcode: string; huisnummer: string; straat: string; plaats: string; privacy: string }
export type Field = keyof Aanvraag;
export type Errors = Partial<Record<Field | 'fotos', string>>;

const line = (v: unknown, max: number) => (typeof v === 'string' ? v : '').replace(/[\p{Cc}\p{Cf}\s]+/gu, ' ').trim().slice(0, max + 1);
const text = (v: unknown, max: number) => (typeof v === 'string' ? v : '').replace(/\r\n?/g, '\n').replace(/[^\P{C}\n]/gu, '').trim().slice(0, max + 1);

export function validate(raw: { get(name: string): unknown; getAll(name: string): unknown[] }): { data: Aanvraag; answers: { label: string; value: string }[]; errors: Errors } {
  const data: Aanvraag = {
    werk: [...new Set(raw.getAll('werk').map(String))].slice(0, 20),
    omschrijving: text(raw.get('omschrijving'), limits.text),
    budget: line(raw.get('budget'), 60), planning: line(raw.get('planning'), 60),
    naam: line(raw.get('naam'), 100), email: line(raw.get('email'), 150), telefoon: line(raw.get('telefoon'), 20),
    postcode: line(raw.get('postcode'), 10).toUpperCase().replace(/^(\d{4}) ?([A-Z]{2})$/, '$1 $2'),
    huisnummer: line(raw.get('huisnummer'), 10), straat: line(raw.get('straat'), 100),
    plaats: line(raw.get('plaats'), 60), privacy: line(raw.get('privacy'), 10),
  };
  // Optional answers: only for the chosen work, and only options that exist
  const answers = details.filter((d) => d.werk.some((w) => data.werk.includes(w))).flatMap((d) => d.questions).map((q) => ({
    label: q.label,
    value: q.opts ? raw.getAll(q.name).map(String).filter((v, i, all) => q.opts!.includes(v) && all.indexOf(v) === i).slice(0, q.multi ? undefined : 1).join(', ') : text(raw.get(q.name), 1500).slice(0, 1500),
  })).filter((x) => x.value);
  const e: Errors = {};
  const known = (list: readonly string[], v: string) => list.includes(v);
  if (!data.werk.length || !data.werk.every((w) => known(options.werk, w))) e.werk = 'Kies minimaal één optie.';
  if (data.omschrijving.length > limits.text) e.omschrijving = `Houd de omschrijving korter dan ${limits.text} tekens.`;
  if (!known(options.budget, data.budget)) e.budget = 'Kies een budget. Je kunt ook "Weet ik nog niet" kiezen.';
  if (!known(options.planning, data.planning)) e.planning = 'Kies wanneer je wilt starten.';
  if (data.naam.length < 2 || data.naam.length > 100) e.naam = 'Vul je naam in.';
  if (data.email.length > 150 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(data.email)) e.email = 'Vul een geldig e-mailadres in, zoals naam@voorbeeld.nl.';
  if (!/^\+?[\d\s()-]{10,20}$/.test(data.telefoon) || data.telefoon.replace(/\D/g, '').length < 10) e.telefoon = 'Vul een geldig telefoonnummer in, met minimaal 10 cijfers.';
  if (!/^[1-9]\d{3} [A-Z]{2}$/.test(data.postcode)) e.postcode = 'Vul een geldige postcode in, zoals 4901 AB.';
  if (!/^\d/.test(data.huisnummer) || data.huisnummer.length > 10) e.huisnummer = 'Vul je huisnummer in.';
  if (data.straat.length < 2 || data.straat.length > 100) e.straat = 'Vul je straat in.';
  if (data.plaats.length < 2 || data.plaats.length > 60) e.plaats = 'Vul je woonplaats in.';
  if (data.privacy !== 'akkoord') e.privacy = 'Ga akkoord met de privacyverklaring om te versturen.';
  return { data, answers, errors: e };
}

/** Looks at the first bytes, not at the name or the type the browser claims. */
export function imageType(b: Uint8Array): 'jpg' | 'png' | 'webp' | null {
  const at = (i: number, ...v: number[]) => v.every((x, n) => b[i + n] === x);
  if (at(0, 0xff, 0xd8, 0xff)) return 'jpg';
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'png';
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return 'webp';
  return null;
}
