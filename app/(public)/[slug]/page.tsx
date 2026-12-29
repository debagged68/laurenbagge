import { notFound } from 'next/navigation';
import { siteReady } from '../../../lib/site';
import { pageMetadata } from '../../../lib/metadata';
import { PageSections } from '../../../components/PageSections';
import { publicContent } from '../../../lib/cms/public';
import { ContactForm } from '../../../components/ContactForm';
import { ContactActions } from '../../../components/ContactActions';
type Props = { params: Promise<{ slug: string }> };
async function resolvePage({ params }: Props) {
  const { slug } = await params;
  const content = await publicContent();
  const page = content.pages.find(p => p.slug === slug);
  if (!page) notFound();
  return { page, artist: content.artist };
}
export async function generateMetadata(props: Props) {
  const { page, artist } = await resolvePage(props);
  return pageMetadata(page.title, page.description, '/' + page.slug, (page.published || page.slug === "contact") && siteReady, page.showHeaderPhoto === false ? undefined : page.image, undefined, artist.socialImage);
}
export default async function ArtistPage(props: Props) {
  const { page, artist } = await resolvePage(props);
  return <><PageSections page={page} />{page.slug === 'contact' && <><ContactForm email={artist.contactEmail}/><ContactActions links={artist.contactLinks.length ? artist.contactLinks : artist.links} /></>}</>;
}
