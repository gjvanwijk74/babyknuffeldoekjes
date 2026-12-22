import type { ImageMetadata } from 'astro';

type Map = Record<string, { default: ImageMetadata }>;
const opNaam = (m: Map) =>
  Object.fromEntries(Object.entries(m).map(([pad, x]) => [pad.split('/').pop()!.replace('.webp', ''), x.default]));

export const stof = opNaam(import.meta.glob('../assets/stoffen/*.webp', { eager: true }) as Map);
export const foto = opNaam(import.meta.glob('../assets/foto/*.webp', { eager: true }) as Map);
export const euro = (n: number) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(n);
