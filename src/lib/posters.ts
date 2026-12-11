import { notFound } from 'next/navigation';
import { getPageConfig } from './content';

export interface Poster {
  slug: string;
  year: number;
  event: string;
  conference: string;
  city: string;
  number?: string;
  file: string;
  title: string;
  authors: string[];
  webPdf?: string;
  articleDoi?: string;
  abstractFile?: string;
  abstractTitle?: string;
  abstractAuthors?: string[];
  starred?: number[];
  credit?: string;
  funding?: string;
}

export function getPosters() {
  const config = getPageConfig<{ title: string; items: Poster[] }>('posters');
  if (!config?.items.length) throw new Error('No posters in content/posters.toml');
  return config;
}

export function posterParams() {
  return getPosters().items.map(({ slug }) => ({ slug }));
}

export async function findPoster(params: Promise<{ slug: string }>) {
  const { slug } = await params;
  const poster = getPosters().items.find(item => item.slug === slug);
  if (!poster) notFound();
  return poster;
}

export function posterPath(poster: Poster) {
  return `/posters/${poster.slug}/`;
}
