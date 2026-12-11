import { readFile } from 'node:fs/promises';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { Byline, PosterActions, PosterPreview } from '@/components/pages/PosterList';
import { findPoster, posterParams, posterPath } from '@/lib/posters';

type Props = { params: Promise<{ slug: string }> };

export const generateStaticParams = posterParams;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const poster = await findPoster(params);
  const url = new URL(posterPath(poster), 'https://yichengzheng.com');
  const title = `${poster.title} | ${poster.event} ${poster.year}`;
  const description = `${poster.title}. ${poster.conference}, ${poster.city}, ${poster.year}. ${poster.authors.join(', ')}.`;

  // The record describes the printed poster. A related abstract may have a different byline.
  return {
    title,
    description,
    authors: poster.authors.map(name => ({ name })),
    alternates: { canonical: url },
    openGraph: { title, description, url, images: [`/posters/${poster.file}.png`] },
    other: {
      citation_title: poster.title,
      citation_author: poster.authors,
      citation_conference_title: poster.conference,
      citation_publication_date: String(poster.year),
      citation_pdf_url: new URL('poster.pdf', url).href,
    },
  };
}

export default async function PosterPage({ params }: Props) {
  const poster = await findPoster(params);
  const abstract = poster.abstractFile && await readFile(`content/posters/${poster.abstractFile}`, 'utf8');
  const alternate = Boolean(poster.abstractTitle || poster.abstractAuthors);
  const credit = poster.credit && <p className="text-sm text-neutral-600">* {poster.credit}</p>;

  return (
    <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-7 sm:pt-10 pb-16">
      <Link href="/posters/" className="inline-flex items-center gap-2 text-sm font-medium text-neutral-600 hover:underline underline-offset-4">
        <ArrowLeft size={16} aria-hidden /> All posters
      </Link>
      <header className="mt-6 space-y-3 border-b border-neutral-200 pb-5">
        <p className="text-sm font-semibold text-neutral-600">
          {poster.conference} · {poster.year} · {poster.city}{poster.number && ' · Poster ' + poster.number}
        </p>
        <h1 className="text-2xl sm:text-[2rem] leading-tight text-primary text-pretty font-bold">{poster.title}</h1>
        <Byline names={poster.authors} starred={alternate ? undefined : poster.starred} />
        {!alternate && credit}
        <PosterActions poster={poster} detail />
      </header>
      {abstract && (
        <section aria-labelledby="abstract" className="mt-7">
          <h2 id="abstract" className="text-2xl text-primary mb-4">Author abstract</h2>
          {alternate && (
            <div className="mb-5 border-l-2 border-accent pl-4 space-y-1.5">
              <h3 className="text-lg leading-snug text-primary">{poster.abstractTitle}</h3>
              <Byline names={poster.abstractAuthors ?? poster.authors} starred={poster.starred} />
              {credit}
            </div>
          )}
          <div className="space-y-4 text-[1.05rem] leading-7 text-neutral-700">
            <ReactMarkdown>{abstract}</ReactMarkdown>
          </div>
          {poster.funding && <p className="mt-5 text-sm leading-relaxed text-neutral-600">{poster.funding}</p>}
        </section>
      )}
      <div className="mt-8">
        <PosterPreview poster={poster} />
      </div>
    </article>
  );
}
