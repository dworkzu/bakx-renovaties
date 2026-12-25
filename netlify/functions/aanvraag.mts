/**
 * Receives the request form, checks everything again and emails it to Bakx. Nothing is stored here.
 * Environment variables (Netlify > Project configuration > Environment variables, scope Functions):
 *   TURNSTILE_SECRET_KEY, RESEND_API_KEY, FORM_FROM (address on a domain verified at Resend), FORM_TO
 */
import { imageType, limits, validate, type Errors } from '../../src/lib/aanvraag.ts';

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const fail = (status: number, message: string, errors: Errors = {}) => json(status, { ok: false, message, errors });
const LATER = 'Versturen lukt nu niet. Probeer het later opnieuw, of bel of mail ons.';

export default async (req: Request, context?: { ip?: string }): Promise<Response> => {
  if (req.method !== 'POST') return fail(405, 'Niet toegestaan.');
  const host = new URL(req.url).host;
  const origin = req.headers.get('origin');
  if (!origin || !URL.canParse(origin) || new URL(origin).host !== host) return fail(403, 'Niet toegestaan.');
  if (Number(req.headers.get('content-length') ?? 0) > limits.bodyBytes) return fail(413, 'De foto\'s zijn samen te groot.');

  let form: FormData;
  try { form = await req.formData(); } catch { return fail(400, 'De aanvraag is niet goed aangekomen. Probeer het opnieuw.'); }
  if (form.get('website')) return json(200, { ok: true }); // honeypot: let the bot think it worked

  const { data, answers, errors } = validate(form);
  const files = form.getAll('fotos').filter((f): f is File => typeof f !== 'string' && f.size > 0);
  const attachments: { filename: string; content: string }[] = [];
  if (files.length > limits.files) errors.fotos = `Voeg maximaal ${limits.files} foto's toe.`;
  else if (files.some((f) => f.size > limits.fileBytes) || files.reduce((n, f) => n + f.size, 0) > limits.totalBytes) errors.fotos = 'De foto\'s zijn te groot.';
  else for (const [i, f] of files.entries()) {
    const bytes = new Uint8Array(await f.arrayBuffer());
    const type = imageType(bytes);
    if (!type) { errors.fotos = 'Gebruik foto\'s in JPG, PNG of WebP.'; break; }
    attachments.push({ filename: `foto-${i + 1}.${type}`, content: Buffer.from(bytes).toString('base64') });
  }
  if (Object.keys(errors).length) return fail(422, 'Controleer de gemarkeerde velden.', errors);

  const { TURNSTILE_SECRET_KEY: secret, RESEND_API_KEY: key, FORM_FROM: from, FORM_TO: to } = process.env;
  if (!secret || !key || !from || !to) { console.error('aanvraag: environment variables missing'); return fail(503, LATER); }

  try {
    const check = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ secret, response: String(form.get('cf-turnstile-response') ?? '').slice(0, 2048), remoteip: context?.ip }),
    }).then((r) => r.json()) as { success?: boolean; action?: string; hostname?: string };
    if (!check.success || check.action !== 'aanvraag' || check.hostname !== new URL(req.url).hostname) return fail(403, 'De controle tegen spam is niet gelukt. Probeer het opnieuw.');

    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(15000),
      body: JSON.stringify({
        from, to: [to], reply_to: data.email, subject: `Nieuwe aanvraag: ${data.naam}, ${data.plaats}`, attachments,
        text: [
          `Werk: ${data.werk.join(', ')}`, ...answers.map((a) => `${a.label.replace(/[?:]$/, '')}: ${a.value}`), '',
          `Budget: ${data.budget}`, `Planning: ${data.planning}`, '',
          `Naam: ${data.naam}`, `Telefoon: ${data.telefoon}`, `E-mail: ${data.email}`, `Adres: ${data.straat} ${data.huisnummer}, ${data.postcode} ${data.plaats}`, '',
          `Opmerkingen:\n${data.omschrijving || '(niet ingevuld)'}`, '', `Foto's: ${attachments.length}`,
        ].join('\n'),
      }),
    });
    if (!sent.ok) { console.error('aanvraag: email service answered', sent.status); return fail(502, LATER); }
  } catch (e) { console.error('aanvraag: request failed', e instanceof Error ? e.name : ''); return fail(502, LATER); }
  return json(200, { ok: true });
};

export const config = { path: '/api/aanvraag', method: 'POST', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
