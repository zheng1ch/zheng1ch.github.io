import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, BookOpen, Download } from 'lucide-react';
import { getPosters, posterPath, type Poster } from '@/lib/posters';

export function Byline({ names, starred }: { names: string[]; starred?: number[] }) {
  return (
    <p className="leading-relaxed text-neutral-700">
      {names.map((name, i) => (
        <span key={name}>
          {i > 0 && ', '}
          <span className="whitespace-nowrap">
            {name === 'Yicheng Zheng' ? <strong className="text-primary">{name}</strong> : name}
            {starred?.includes(i) && <sup>*</sup>}
          </span>
        </span>
      ))}
    </p>
  );
}

export function PosterPreview({ poster }: { poster: Poster }) {
  return (
    <a href={posterPath(poster) + 'poster.pdf'} className="block overflow-hidden rounded-md border border-neutral-200 shadow-sm hover:shadow-md transition-shadow">
      <Image
        src={`/posters/${poster.file}.png`}
        width={4032}
        height={3024}
        alt={`Open the ${poster.event} ${poster.year} poster PDF, ${poster.title}`}
        className="block w-full h-auto"
      />
    </a>
  );
}

export function PosterActions({ poster, detail = false }: { poster: Poster; detail?: boolean }) {
  const path = posterPath(poster);
  const link = 'inline-flex items-center gap-2 py-2 text-sm font-semibold text-primary underline decoration-accent underline-offset-4 hover:decoration-2';
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
      {!detail && (
        <Link href={path} className={link}>
          <BookOpen size={16} aria-hidden />
          {poster.abstractFile ? 'View abstract' : 'Poster details'}
        </Link>
      )}
      <a href={path + 'poster.pdf'} download={poster.file + '.pdf'} className={link}>
        <Download size={16} aria-hidden /> Download PDF
      </a>
      {detail && poster.webPdf && (
        <a href={`/posters/${poster.file}.pdf`} className={link}>Print resolution <ArrowUpRight size={15} aria-hidden /></a>
      )}
      {detail && poster.articleDoi && (
        <a href={`https://doi.org/${poster.articleDoi}`} className={link}>Related journal article <ArrowUpRight size={15} aria-hidden /></a>
      )}
    </div>
  );
}

// Keep the original Markdown heading anchors so old bookmarks keep working.
function anchor(poster: Poster) {
  return (poster.event + ' ' + poster.year + ' ' + poster.city).toLowerCase().replaceAll(' ', '-');
}

export default function PosterList({ embedded = false }: { embedded?: boolean }) {
  const { title, items } = getPosters();
  return (
    <div className="flex gap-8">
      {!embedded && (
        <nav aria-label="Poster conferences" className="hidden lg:block w-56 sticky top-28 self-start shrink-0 text-sm">
          <p className="font-semibold text-primary mb-3">On this page</p>
          {items.map(poster => (
            <a key={poster.slug} href={'#' + anchor(poster)} className="block py-1.5 text-neutral-600 hover:text-primary hover:underline decoration-accent underline-offset-4">
              {poster.event} {poster.year}, {poster.city}
            </a>
          ))}
        </nav>
      )}
      <div className="min-w-0 flex-1">
        <h1 className={embedded ? 'text-2xl font-bold text-primary' : 'text-4xl font-bold text-primary'}>{title}</h1>
        {items.map(poster => (
          <article key={poster.slug} id={anchor(poster)} className="scroll-mt-24 py-9 border-b border-neutral-200 last:border-0">
            <h2 className="text-xl sm:text-2xl font-bold text-primary mb-5">
              {poster.event} {poster.year}, {poster.city}
            </h2>
            <div className="grid gap-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] sm:gap-7 items-start">
              <PosterPreview poster={poster} />
              <div className="space-y-2.5">
                <h3 className="text-lg sm:text-xl font-semibold leading-snug text-primary text-pretty">
                  <Link href={posterPath(poster)} className="hover:underline decoration-accent underline-offset-4">{poster.title}</Link>
                </h3>
                <Byline names={poster.authors} />
                {poster.number && <p className="text-sm text-neutral-600">Poster {poster.number}</p>}
                <PosterActions poster={poster} />
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
