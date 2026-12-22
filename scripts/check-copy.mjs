// Toont wat er nog ontbreekt voor livegang: teksten tussen [haken], concepten,
// prijzen en stoffen die nog niet bevestigd zijn. Sluit af met code 1 als er iets openstaat.
import { readdirSync, readFileSync } from 'node:fs';
const open = [];
const haken = /\[[^\]\n]+\](?!\()/g;
for (const map of readdirSync('src/content')) for (const f of readdirSync(`src/content/${map}`)) {
  const pad = `src/content/${map}/${f}`, t = readFileSync(pad, 'utf8');
  for (const m of t.match(haken) ?? []) open.push([pad, m]);
  if (/^concept: true/m.test(t)) open.push([pad, 'staat nog op concept']);
  if (/^afmeting: ""/m.test(t)) open.push([pad, 'afmeting ontbreekt']);
  if (/^prijs: null/m.test(t)) open.push([pad, 'prijs nog leeg (site toont: prijs op aanvraag)']);
}
for (const [k, v] of Object.entries(JSON.parse(readFileSync('src/data/site.json', 'utf8')))) if (v === '') open.push(['src/data/site.json', `${k} is leeg`]);
for (const s of Object.values(JSON.parse(readFileSync('src/data/stoffen.json', 'utf8'))).flat()) if (s.bevestigd) for (const k of ['samenstelling', 'wassen', 'keurmerk']) if (!s[k]) open.push(['src/data/stoffen.json', `${s.naam}: ${k} ontbreekt`]);
const loop = (pad, x) => {
  if (typeof x === 'string') for (const m of x.match(haken) ?? []) open.push([pad, m]);
  else if (x && typeof x === 'object') {
    if (x.bevestigd === false) open.push([pad, `stof "${x.naam}" nog niet bevestigd`]);
    Object.values(x).forEach((y) => loop(pad, y));
  }
};
for (const f of ['site', 'home', 'stoffen']) loop(`src/data/${f}.json`, JSON.parse(readFileSync(`src/data/${f}.json`, 'utf8')));
for (const [p, w] of open) console.log(`${p}: ${w}`);
console.log(open.length ? `\n${open.length} punten open` : 'Alles is ingevuld');
process.exit(open.length ? 1 : 0);
