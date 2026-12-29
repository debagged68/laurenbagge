import { siteConfig } from '../../content/site';
import { HomeSections } from '../../components/HomeSections';
import { JsonLd } from '../../components/JsonLd';
import { personSchema, siteReady } from '../../lib/site';
import { pageMetadata } from '../../lib/metadata';
import { publicContent } from '../../lib/cms/public';

export async function generateMetadata() {
  const { artist } = await publicContent();
  const title = [artist.name, artist.profession].join(siteConfig.titleSeparator);
  return { ...pageMetadata(artist.name, artist.description, '/', true, artist.hero ?? undefined, title, artist.socialImage), title: { absolute: title } };
}
export default async function Home() {
  const { artist, pages, sections } = await publicContent();
  return <>
    {siteReady && <JsonLd data={personSchema(artist)} />}
    <HomeSections sections={sections} artist={artist} pages={pages} />
  </>;
}
