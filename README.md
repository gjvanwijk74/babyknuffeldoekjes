# Babyknuffeldoekjes

Website met kleine webshop voor babyknuffeldoekjes.nl. Astro, statisch gebouwd, op Cloudflare. Ontwerp: optie 3, "De conceptstore".

## Aan de slag

```
npm install
npm run dev          # site lokaal, zonder formulieren
npm run preview      # site met worker, formulieren
npm run check:copy   # wat er nog ontbreekt voor livegang
npm run deploy       # bouwen en naar Cloudflare
```

## Waar staat wat

| Wat | Waar |
|---|---|
| Doekjes: tekst, prijs, afmeting, foto's | `src/content/producten/` (één bestand per doekje) |
| Berendoekjes en Vossendoekjes | `src/content/soorten/` |
| Over mij, Kraamcadeau, Op maat, Stoffen, privacy | `src/content/paginas/` |
| Tips | `src/content/tips/` (`concept: true` houdt een tip van de site) |
| Homepage en veelgestelde vragen | `src/data/home.json` |
| Stoffen | `src/data/stoffen.json` |
| Bedrijfsgegevens en livegang | `src/data/site.json` |
| Kleuren en opmaak | `src/styles/global.css` |
| Formulieren en doorverwijzing van .com | `worker/index.js` |

## Op aanvraag

Alle doekjes zijn op aanvraag. Elk doekje heeft een eigen formulier; er is geen winkelmandje en geen online betaling. Een versie met winkelmandje staat in de eerste commit (658fac8).

Materialen staan per stof in `src/data/stoffen.json`. Vul alleen in wat op papier staat. Ontbreekt de samenstelling of het wasadvies, dan nodigt de site uit om ernaar te vragen. Een stof met `"kiesbaar": false` is niet op voorraad en niet te kiezen, maar blijft staan bij het doekje op de foto.

## Samensteller

`src/components/Samensteller.astro` tekent het doekje op `/knuffeldoekje-op-maat/`. Een nieuwe stof toevoegen: foto in `src/assets/stoffen/`, regel in `src/data/stoffen.json`. Een grotere versie van de foto heet `<id>-groot.webp`.

WhatsApp verschijnt op de site zodra het nummer in `src/data/site.json` staat.

## Livegang

1. Beide domeinen in Cloudflare, daarna `routes` aanzetten in `wrangler.jsonc`.
2. E-mail: domein aanmelden bij Email Service, ontvangstadres bevestigen, `MAIL_TO` instellen als variabele in Cloudflare. Zet het adres niet in deze repo.
3. Op het workers.dev-adres staat de site altijd op noindex. Op het eigen domein is hij vindbaar zolang `"live": true` in `src/data/site.json` staat.
4. Bedrijfsnaam, adres, KVK en btw invullen in `src/data/site.json`; ze verschijnen dan vanzelf op de site.
5. CE-markering en productveiligheid regelen voordat het eerste doekje wordt geleverd.
