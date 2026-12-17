import { artist, siteConfig } from '../content/site';
import { HomeSections } from '../components/HomeSections';
import { JsonLd } from '../components/JsonLd';
import { personSchema, siteReady } from '../lib/site';
import { pageMetadata } from '../lib/metadata';

const title = siteConfig.home.seo.title ?? [artist.name, artist.profession].join(siteConfig.titleSeparator);
const description = siteConfig.home.seo.description ?? artist.description;

export const metadata = {
  ...pageMetadata(artist.name, description, '/', true, artist.hero ?? undefined, title),
  title: { absolute: title }
};

export default function Home() {
  return <>
    {siteReady && <JsonLd data={personSchema()} />}
    <HomeSections sections={siteConfig.home.sections} />
  </>;
}
