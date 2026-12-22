// Serveert de statische site en verstuurt de formulieren per e-mail
// (Cloudflare send_email, naar MAIL_TO uit het dashboard).
import site from '../src/data/site.json';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const clip = (v, n) => String(v ?? '').trim().slice(0, n);
const regel = (v, n) => clip(v, n).replace(/\s+/g, ' ');
const euro = (cent) => `€ ${(cent / 100).toFixed(2).replace('.', ',')}`;

const SOORTEN = {
  'op-maat': { titel: 'Aanvraag op maat', velden: [['Bestaand doekje', 'doekje'], ['Kop', 'kop'], ['Buitenkant', 'buiten'], ['Binnenkant', 'binnen'], ['Naam op het doekje', 'naamOpDoekje'], ['Nodig op', 'wanneer']] },
  contact: { titel: 'Bericht', velden: [], bericht: true },
  herroeping: { titel: 'Herroeping', velden: [['Bestelnummer of datum', 'bestelnummer', true]] },
  bestelling: { titel: 'Bestelaanvraag', velden: [['Adres', 'adres', true], ['Postcode en plaats', 'plaats', true]] },
};

// Prijzen komen altijd uit de site zelf, nooit uit de browser van de bezoeker.
async function bestelregels(invoer, request, env) {
  let m;
  try { m = JSON.parse(invoer); } catch { return null; }
  if (!m || typeof m !== 'object' || Array.isArray(m)) return null;
  const producten = await (await env.ASSETS.fetch(new Request(new URL('/producten.json', request.url)))).json();
  const rijen = [];
  let som = 0;
  for (const [slug, n] of Object.entries(m)) {
    const p = Object.hasOwn(producten, slug) ? producten[slug] : null;
    if (!p || p.prijs === null || !Number.isInteger(n) || n < 1 || n > p.voorraad) return null;
    const cent = n * Math.round(p.prijs * 100);
    som += cent;
    rijen.push([`${n} x ${p.naam}`, euro(cent)]);
  }
  return rijen.length ? [...rijen, ['Totaal, exclusief verzendkosten', euro(som)]] : null;
}

async function formulier(request, env) {
  const isJson = (request.headers.get('content-type') || '').includes('application/json');
  const klaar = (ok, status = 200, fout) =>
    isJson
      ? Response.json({ ok, fout }, { status })
      : ok
        ? Response.redirect(new URL('/bedankt/', request.url).href, 303)
        : new Response('Versturen is niet gelukt. Ga terug en controleer je gegevens.', { status, headers: { 'content-type': 'text/plain; charset=utf-8' } });

  const herkomst = request.headers.get('origin');
  if (herkomst && herkomst !== new URL(request.url).origin) return klaar(false, 403, 'herkomst');

  let d;
  try { d = isJson ? await request.json() : Object.fromEntries(await request.formData()); } catch { return klaar(false, 400, 'invoer'); }
  if (!d || typeof d !== 'object') return klaar(false, 400, 'invoer');
  if (d.website) return klaar(true); // ingevuld door een bot

  const soort = Object.hasOwn(SOORTEN, d.soort) ? SOORTEN[d.soort] : null;
  if (!soort) return klaar(false, 400, 'soort');
  const naam = regel(d.naam, 120), email = regel(d.email, 160), bericht = clip(d.bericht, 3000);
  if (!naam || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || (soort.bericht && !bericht)) return klaar(false, 422, 'gegevens');

  const rijen = [['Naam', naam], ['E-mail', email]];
  for (const [label, veld, verplicht] of soort.velden) {
    const w = regel(d[veld], 160);
    if (verplicht && !w) return klaar(false, 422, veld);
    rijen.push([label, w || '(niet ingevuld)']);
  }
  if (d.soort === 'bestelling') {
    const r = await bestelregels(d.regels, request, env);
    if (!r) return klaar(false, 422, 'regels');
    rijen.push(...r);
  }
  if (bericht) rijen.push(['Bericht', bericht]);

  if (!env.MAIL_TO) { console.error('MAIL_TO ontbreekt'); return klaar(false, 503, 'mail'); }
  const msg = {
    from: { email: env.MAIL_FROM, name: site.naam },
    to: env.MAIL_TO,
    replyTo: email,
    subject: `${soort.titel}: ${naam}`,
    text: rijen.map(([k, v]) => `${k}: ${v}`).join('\n'),
    html: `<table cellpadding="6" style="font-family:Arial,sans-serif;font-size:15px">${rijen.map(([k, v]) => `<tr><td><b>${esc(k)}</b></td><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('')}</table>`,
  };
  if (env.MAIL_CC) msg.cc = env.MAIL_CC;
  try { await env.EMAIL.send(msg); return klaar(true); } catch (e) { console.error('mail mislukt', e?.message); return klaar(false, 502, 'mail'); }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const lokaal = ['localhost', '127.0.0.1'].includes(url.hostname);
    const test = lokaal || url.hostname.endsWith('.workers.dev');

    // Eén hoofdadres: .com en www gaan met een 301 naar babyknuffeldoekjes.nl.
    if (!test && url.hostname !== env.CANONICAL_HOST) {
      url.hostname = env.CANONICAL_HOST;
      url.protocol = 'https:';
      return Response.redirect(url.href, 301);
    }
    if (url.pathname.replace(/\/$/, '') === '/api/formulier') {
      return request.method === 'POST' ? formulier(request, env) : new Response(null, { status: 405, headers: { allow: 'POST' } });
    }
    const res = await env.ASSETS.fetch(request);
    const uit = new Response(res.body, res);
    uit.headers.set('X-Content-Type-Options', 'nosniff');
    uit.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    uit.headers.set('X-Frame-Options', 'DENY');
    if (test || !site.live) uit.headers.set('X-Robots-Tag', 'noindex');
    return uit;
  },
};
