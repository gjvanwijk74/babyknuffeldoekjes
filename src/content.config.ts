import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const md = (map: string) => glob({ pattern: '*.md', base: `./src/content/${map}` });
const basis = { titel: z.string(), omschrijving: z.string() };

export const collections = {
  producten: defineCollection({
    loader: md('producten'),
    schema: ({ image }) =>
      z.object({
        naam: z.string(),
        soort: z.enum(['berendoekjes', 'vossendoekjes']),
        kort: z.string(),
        omschrijving: z.string(),
        volgorde: z.number(),
        prijs: z.number().positive().nullable(),
        voorraad: z.number().int().min(0),
        afmeting: z.string(),
        buitenkant: z.string(),
        binnenkant: z.string(),
        wassen: z.string(),
        beelden: z.array(z.object({ bestand: image(), alt: z.string() })).min(1),
      }),
  }),
  soorten: defineCollection({ loader: md('soorten'), schema: z.object(basis) }),
  tips: defineCollection({
    loader: md('tips'),
    schema: z.object({ ...basis, stof: z.string(), concept: z.boolean().default(false) }),
  }),
  paginas: defineCollection({ loader: md('paginas'), schema: z.object(basis) }),
};
