// Prijzen en voorraad voor het winkelmandje en de worker. Komt uit src/content/producten.
import { getCollection } from 'astro:content';
export async function GET() {
  const lijst = await getCollection('producten');
  return Response.json(Object.fromEntries(lijst.map(({ id, data }) => [id, { naam: data.naam, prijs: data.prijs, voorraad: data.voorraad }])));
}
