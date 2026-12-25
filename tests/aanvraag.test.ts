import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import handler, { config } from '../netlify/functions/aanvraag.mts';
import { limits } from '../src/lib/aanvraag.ts';

const URL_ = 'https://bakx.example/api/aanvraag';
const good = { werk: 'Tuin aanleggen', omschrijving: 'Nieuw terras\nen gazon', budget: 'Weet ik nog niet', planning: 'Binnen 3 maanden', naam: 'Test Persoon', email: 'test@example.com', telefoon: '06 12345678', postcode: '4901ab', huisnummer: '1a', straat: 'Teststraat', plaats: 'Oosterhout', privacy: 'akkoord', 'cf-turnstile-response': 'token' };
const jpg = (size = 100) => { const b = new Uint8Array(size); b.set([0xff, 0xd8, 0xff]); return b; };
const send = (fields: Record<string, string> = {}, files: Uint8Array[] = [], headers: Record<string, string> = { origin: 'https://bakx.example' }) => {
  const f = new FormData();
  for (const [k, v] of Object.entries({ ...good, ...fields })) f.append(k, v);
  files.forEach((b) => f.append('fotos', new File([b as BlobPart], '../../evil.php', { type: 'image/jpeg' })));
  return handler(new Request(URL_, { method: 'POST', body: f, headers }));
};
const realFetch = globalThis.fetch;
let mails: any[] = [];
let turnstile: object = {};
let mailStatus = 200;
beforeEach(() => {
  mails = []; mailStatus = 200; turnstile = { success: true, action: 'aanvraag', hostname: 'bakx.example' };
  Object.assign(process.env, { TURNSTILE_SECRET_KEY: 's', RESEND_API_KEY: 'k', FORM_FROM: 'a@bakx.example', FORM_TO: 'b@bakx.example' });
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    if (String(url).includes('siteverify')) return Response.json(turnstile);
    mails.push(JSON.parse(String(init.body)));
    return new Response('{}', { status: mailStatus });
  }) as typeof fetch;
  console.error = () => {};
});
afterEach(() => { globalThis.fetch = realFetch; });

test('valid request is emailed, with safe photo names', async () => {
  const res = await send({}, [jpg()]);
  assert.equal(res.status, 200);
  assert.equal(mails.length, 1);
  assert.equal(mails[0].reply_to, 'test@example.com');
  assert.equal(mails[0].attachments[0].filename, 'foto-1.jpg');
  assert.match(mails[0].text, /4901 AB Oosterhout/);
});
for (const [field, value] of Object.entries({ werk: 'Hack', budget: 'veel', planning: '', naam: 'x', email: 'geen mail', telefoon: '123', postcode: '0123 AB', huisnummer: 'x', straat: '', plaats: '', privacy: '', omschrijving: 'x'.repeat(2001) }))
  test(`refuses wrong ${field}`, async () => {
    const res = await send({ [field]: value });
    assert.equal(res.status, 422);
    assert.ok((await res.json()).errors[field]);
    assert.equal(mails.length, 0);
  });
test('answers from step 2: only for the chosen work and only known options', async () => {
  await send({ tuin_oppervlakte: '100 – 300 m²', tuin_situatie: '<b>hack</b>', schutting_lengte: 'Tot 10 m' });
  assert.match(mails[0].text, /Hoe groot is de tuin ongeveer: 100 – 300 m²/);
  assert.doesNotMatch(mails[0].text, /hack|Tot 10 m/);
});
test('no line breaks in the subject', async () => {
  await send({ naam: 'Jan\r\nBcc: x@example.com' });
  assert.doesNotMatch(mails[0].subject, /[\r\n]/);
});
test('refuses files that are not photos, too large or too many', async () => {
  for (const files of [[new TextEncoder().encode('<?php echo 1;')], [jpg(limits.fileBytes + 1)], Array.from({ length: 5 }, () => jpg())]) {
    const res = await send({}, files);
    assert.equal(res.status, 422);
    assert.ok((await res.json()).errors.fotos);
  }
});
test('honeypot looks fine but sends nothing', async () => {
  assert.equal((await send({ website: 'spam' })).status, 200);
  assert.equal(mails.length, 0);
});
test('refuses other origins and failed spam checks', async () => {
  assert.equal((await send({}, [], { origin: 'https://evil.example' })).status, 403);
  assert.equal((await send({}, [], {})).status, 403);
  for (const t of [{ success: false }, { success: true, action: 'other', hostname: 'bakx.example' }, { success: true, action: 'aanvraag', hostname: 'evil.example' }]) { turnstile = t; assert.equal((await send()).status, 403); }
  assert.equal(mails.length, 0);
});
test('says so when keys are missing or the email service fails', async () => {
  mailStatus = 500;
  assert.equal((await send()).status, 502);
  delete process.env.TURNSTILE_SECRET_KEY;
  assert.equal((await send()).status, 503);
});
test('has a rate limit', () => assert.equal(config.rateLimit.windowLimit, 5));
