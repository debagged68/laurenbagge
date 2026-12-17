import { notFound } from 'next/navigation';
import Link from 'next/link';
import { pages } from '../../content/site';
import { siteReady, visiblePages } from '../../lib/site';
import { pageMetadata } from '../../lib/metadata';
import { Picture } from '../../components/Picture';
import { Blocks } from '../../components/Blocks';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return visiblePages.map(page => ({ slug: page.slug })); }
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const page = pages.find(p => p.slug === slug && (!siteReady || p.published));
  if (!page) notFound();
  return pageMetadata(page.title, page.description, '/' + page.slug, page.published, page.image);
}
export default async function ArtistPage({ params }: Props) {
  const { slug } = await params;
  const page = pages.find(p => p.slug === slug && (!siteReady || p.published));
  if (!page) notFound();
  return <article className="shell inner-page">
    <header className="page-heading">
      <h1>{page.title}<span className="period">.</span></h1>
      {page.intro && <p className="intro">{page.intro}</p>}
      {page.image && <Picture image={page.image} priority sizes="(max-width: 760px) 100vw, 1160px" />}
    </header>
    <div className="page-content">
    {!page.published && <section className="draft"><h2>Content to follow</h2><p>This section is a draft for review.</p><Link href="/">Return home</Link></section>}
    <Blocks blocks={page.blocks} />
    </div>
  </article>;
}
