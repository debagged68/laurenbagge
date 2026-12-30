import type { Metadata } from 'next';
import { artist, siteConfig } from '../content/site';
import { siteReady, siteUrl } from '../lib/site';
import { designSettings } from '../content/design';
import { getSiteDesign } from '../lib/cms/design';
import { connection } from 'next/server';
import './generated-designs.css';
const isOwnerBranch = process.env.CMS_OWNER_ENABLED === 'true';

export const metadata: Metadata = {
  metadataBase: siteUrl ? new URL(siteUrl) : undefined,
  title: { default: [artist.name, artist.profession].join(siteConfig.titleSeparator), template: '%s' + siteConfig.titleSeparator + artist.name },
  description: artist.description,
  robots: { index: siteReady, follow: siteReady }
};
export default async function RootLayout({ children }: Readonly<{children: React.ReactNode}>) {
  // Read the globally published design on each public request, never browser storage.
  if(!isOwnerBranch)await connection();
  const design=isOwnerBranch?"studio":await getSiteDesign().catch(()=>designSettings.defaultDesign);
  return <html lang={siteConfig.language} data-design={design}>
    <body>{children}</body>
  </html>;
}
