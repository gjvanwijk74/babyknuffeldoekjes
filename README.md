# Babyknuffeldoekjes

Website met kleine webshop voor babyknuffeldoekjes.nl. Astro, statisch gebouwd, op Cloudflare. Ontwerp: optie 3, "De conceptstore".

## Aan de slag

```
npm install
npm run dev          # site lokaal, zonder formulieren
npm run preview      # site met worker, formulieren en winkelmandje
npm run check:copy   # wat er nog ontbreekt voor livegang
npm run deploy       # bouwen en naar Cloudflare
```

## Waar staat wat

| Wat | Waar |
|---|---|
| Doekjes: tekst, prijs, voorraad, foto's | `src/content/producten/` (één bestand per doekje) |
| Berendoekjes en Vossendoekjes | `src/content/soorten/` |
| Over mij, Kraamcadeau, Op maat, Stoffen, voorwaarden, privacy | `src/content/paginas/` |
| Tips | `src/content/tips/` (`concept: true` houdt een tip uit Google) |
| Homepage en veelgestelde vragen | `src/data/home.json` |
| Stoffen | `src/data/stoffen.json` |
| Bedrijfsgegevens en livegang | `src/data/site.json` |
| Kleuren en opmaak | `src/styles/global.css` |
| Formulieren en doorverwijzing van .com | `worker/index.js` |

Alles tussen [haken] moet nog worden ingevuld.

## Winkel

Een doekje is te bestellen zodra `prijs` en `voorraad` zijn ingevuld. Zonder prijs toont de site "Prijs volgt" met een aanvraagknop. Het winkelmandje verstuurt nu een bestelaanvraag per e-mail; er is nog geen online betaling. De worker rekent met de prijzen uit de site, niet met wat de browser stuurt. De voorraad wordt niet automatisch verlaagd.

## Voor livegang

1. `npm run check:copy` geeft geen open punten meer.
2. Domeinen in Cloudflare, daarna `routes` aanzetten in `wrangler.jsonc`.
3. E-mail: Cloudflare Email Routing aanzetten, ontvangstadres bevestigen, `MAIL_TO` instellen in het dashboard.
4. Betaling kiezen en bouwen, als de shop direct moet kunnen verkopen.
5. Voorwaarden, retourregels, herroeping en privacy laten controleren. `/herroepen/` stuurt nu alleen een e-mail naar de winkel, nog geen ontvangstbevestiging naar de klant.
6. CE-markering en productveiligheid geregeld.
7. `"live": true` in `src/data/site.json`. Tot dan staat de hele site op noindex.
