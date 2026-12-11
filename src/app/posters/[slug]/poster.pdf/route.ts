import { readFile } from 'node:fs/promises';
import { findPoster, posterParams } from '@/lib/posters';

// Export a PDF beside its HTML page. Existing /posters/<filename>.pdf links stay valid.
export const dynamic = 'force-static';
export const generateStaticParams = posterParams;

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  const poster = await findPoster(params);
  const file = poster.webPdf
    ? `content/posters/${poster.webPdf}`
    : `public/posters/${poster.file}.pdf`;
  const data = await readFile(file);
  return new Response(new Uint8Array(data), {
    headers: { 'Content-Type': 'application/pdf' },
  });
}
