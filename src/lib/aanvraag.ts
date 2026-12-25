/** Rules for the request form. Used by the browser and by the server (netlify/functions/aanvraag.mts). */
export const options = {
  werk: ['Complete renovatie', 'Renovatie binnen', 'Renovatie buiten', 'Complete tuin', 'Terras of bestrating', 'Overkapping of veranda', 'Schutting', 'Maatwerk in hout', 'Iets anders'],
  budget: ['Tot € 15.000', '€ 15.000 – 30.000', '€ 30.000 – 60.000', 'Meer dan € 60.000', 'Weet ik nog niet'],
  planning: ['Zo snel mogelijk', 'Binnen 3 maanden', 'Binnen 6 maanden', 'Later of oriënterend'],
} as const;

/** Netlify Functions accept about 4.5 MB of binary data per request, so photos are made smaller in the browser first. */
export const limits = { files: 4, fileBytes: 1_500_000, totalBytes: 4_000_000, bodyBytes: 4_400_000, text: 2000 } as const;

export interface Aanvraag { werk: string[]; omschrijving: string; budget: string; planning: string; naam: string; email: string; telefoon: string; postcode: string; plaats: string; privacy: string }
export type Field = keyof Aanvraag;
export type Errors = Partial<Record<Field | 'fotos', string>>;

const line = (v: unknown, max: number) => (typeof v === 'string' ? v : '').replace(/[\p{Cc}\p{Cf}\s]+/gu, ' ').trim().slice(0, max + 1);
const text = (v: unknown, max: number) => (typeof v === 'string' ? v : '').replace(/\r\n?/g, '\n').replace(/[^\P{C}\n]/gu, '').trim().slice(0, max + 1);

export function validate(raw: { get(name: string): unknown; getAll(name: string): unknown[] }): { data: Aanvraag; errors: Errors } {
  const data: Aanvraag = {
    werk: [...new Set(raw.getAll('werk').map(String))].slice(0, 20),
    omschrijving: text(raw.get('omschrijving'), limits.text),
    budget: line(raw.get('budget'), 60), planning: line(raw.get('planning'), 60),
    naam: line(raw.get('naam'), 100), email: line(raw.get('email'), 150), telefoon: line(raw.get('telefoon'), 20),
    postcode: line(raw.get('postcode'), 10).toUpperCase().replace(/^(\d{4}) ?([A-Z]{2})$/, '$1 $2'),
    plaats: line(raw.get('plaats'), 60), privacy: line(raw.get('privacy'), 10),
  };
  const e: Errors = {};
  const known = (list: readonly string[], v: string) => list.includes(v);
  if (!data.werk.length || !data.werk.every((w) => known(options.werk, w))) e.werk = 'Kies minimaal één onderdeel.';
  if (data.omschrijving.length > limits.text) e.omschrijving = `Houd de omschrijving korter dan ${limits.text} tekens.`;
  if (!known(options.budget, data.budget)) e.budget = 'Kies een budget. Je kunt ook "Weet ik nog niet" kiezen.';
  if (!known(options.planning, data.planning)) e.planning = 'Kies wanneer je wilt starten.';
  if (data.naam.length < 2 || data.naam.length > 100) e.naam = 'Vul je naam in.';
  if (data.email.length > 150 || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;".]{2,}$/.test(data.email)) e.email = 'Vul een geldig e-mailadres in, zoals naam@voorbeeld.nl.';
  if (!/^\+?[\d\s()-]{10,20}$/.test(data.telefoon) || data.telefoon.replace(/\D/g, '').length < 10) e.telefoon = 'Vul een geldig telefoonnummer in, met minimaal 10 cijfers.';
  if (!/^[1-9]\d{3} [A-Z]{2}$/.test(data.postcode)) e.postcode = 'Vul een geldige postcode in, zoals 4901 AB.';
  if (data.plaats.length < 2 || data.plaats.length > 60) e.plaats = 'Vul je woonplaats in.';
  if (data.privacy !== 'akkoord') e.privacy = 'Ga akkoord met de privacyverklaring om te versturen.';
  return { data, errors: e };
}

/** Looks at the first bytes, not at the name or the type the browser claims. */
export function imageType(b: Uint8Array): 'jpg' | 'png' | 'webp' | null {
  const at = (i: number, ...v: number[]) => v.every((x, n) => b[i + n] === x);
  if (at(0, 0xff, 0xd8, 0xff)) return 'jpg';
  if (at(0, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return 'png';
  if (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50)) return 'webp';
  return null;
}
