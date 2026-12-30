import { notFound } from 'next/navigation';
import { siteReady, visiblePhoto } from '../../../lib/site';
import { siteConfig } from '../../../content/site';
import { Picture } from '../../../components/Picture';
import { Blocks } from '../../../components/Blocks';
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
  if(page.slug===siteConfig.contactAction.page) {
    const photo=page.showHeaderPhoto!==false?visiblePhoto(page.image):undefined;
    return <><h1 className="visually-hidden">{page.title}</h1>
      <ContactForm email={artist.contactEmail} subtitle={page.subtitle} intro={page.intro}>
        {photo&&<Picture image={photo} sizes={siteConfig.imageSizes.photo}/>}
        {page.blocks.length>0&&<Blocks blocks={page.blocks}/>}
      </ContactForm>
      <ContactActions links={artist.contactLinks.length ? artist.contactLinks : artist.links} email={artist.contactEmail}/>
    </>;
  }
  return <PageSections page={page} />;
}
