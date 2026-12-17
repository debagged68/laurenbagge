import { notFound } from 'next/navigation';
import { siteReady, visiblePages } from '../../lib/site';
import { pageMetadata } from '../../lib/metadata';
import { PageSections } from '../../components/PageSections';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export function generateStaticParams() { return visiblePages.map(page => ({ slug: page.slug })); }
async function resolvePage({ params }: Props) {
  const { slug } = await params;
  const page = visiblePages.find(p => p.slug === slug);
  if (!page) notFound();
  return page;
}
export async function generateMetadata(props: Props) {
  const page = await resolvePage(props);
  return pageMetadata(page.title, page.description, '/' + page.slug, page.published && siteReady, page.image);
}
export default async function ArtistPage(props: Props) {
  return <PageSections page={await resolvePage(props)} />;
}
