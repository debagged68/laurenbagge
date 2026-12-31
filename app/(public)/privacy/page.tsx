import type { Metadata } from 'next';
import { AnalyticsPrivacyControl } from '../../../components/TrafficTracker';
import { InstagramPrivacyControl } from '../../../components/InstagramCarousel';
import { eventPhoto } from '../../../lib/venue-photos';
import { publicContent } from '../../../lib/cms/public';
import { visiblePhoto } from '../../../lib/site';
import { diaryItems } from '../../../components/Diary';
import { instagramPostUrl } from '../../../lib/instagram';
import { labels, siteConfig, type Photo } from '../../../content/site';
export const metadata: Metadata = { title: labels.privacy, robots: { index: false, follow: false } };
export default async function Privacy() {
  const { artist, pages } = await publicContent();
  const photos = pages.filter(p=>p.layout==='diary').flatMap(p=>diaryItems(p.blocks).map(event=>visiblePhoto(eventPhoto(event)))).filter((p): p is Photo=>!!p && !instagramPostUrl(p.sourceUrl) && !p.src.startsWith('/images/instagram/') && !!(p.credit||p.sourceUrl||p.licenseUrl));
  const sources = photos.filter((p,i)=>photos.findIndex(other=>other.src===p.src)===i);
  return <article className="shell inner-page privacy-page"><h1 className="visually-hidden">{labels.privacy}</h1><h2 className="page-subtitle">{labels.privacy}</h2><div className="prose">
    <p>{artist.name} uses the information you provide to respond to professional enquiries and uses website statistics to improve this site. For privacy questions or to exercise your data rights, contact <a href={'mailto:'+artist.contactEmail} data-no-analytics>{artist.contactEmail}</a>.</p>
    <h3>Enquiries</h3>
    <p>Your name, email address, subject and message go to a private owner inbox and expire after 180 days. Email alerts contain a reference only. Enquiry information is used to respond to you, not for advertising.</p>
    <h3>Website visits</h3>
    <p>Website analytics record pages viewed, referring domains, campaign tags and contact actions. They use a temporary random visit ID, not tracking cookies or stored names, email addresses, phone numbers, IP addresses or full referring URLs. Records expire after 90 days. Hosting providers may keep separate operational logs. Browser Do Not Track and Global Privacy Control signals are respected.</p>
    <p><AnalyticsPrivacyControl/></p>
    <h3>Instagram</h3>
    <p>The optional feed is provided by Elfsight and connects to its services. {siteConfig.instagramCarousel.widgetCookiesDisabled ? "The provider’s view-counting cookie has been disabled." : "The feed may use a short-lived view-counting cookie and loads only when you choose to enable it."} The feed is not displayed on this Privacy page. You can disable it on the rest of the site below. See <a href="https://elfsight.com/privacy-policy/">Elfsight’s privacy policy</a> and <a href="https://privacycenter.instagram.com/policy/">Instagram’s privacy policy</a>. External websites have their own privacy practices.</p>
    <p><InstagramPrivacyControl config={siteConfig.instagramCarousel}/></p>
    <p>You can request access to your personal data, correction or deletion, object to processing where applicable, or complain to the <a href="https://ico.org.uk/make-a-complaint/">Information Commissioner’s Office</a>.</p>
    {sources.length>0&&<section id="schedule-image-sources"><h3>{labels.scheduleImageSources}</h3><ul>{sources.map(photo=><li key={photo.src}>{photo.subjectTitle||photo.alt}{photo.credit&&<> — {photo.credit}</>}{photo.sourceUrl&&<> · <a href={photo.sourceUrl}>{photo.sourceLabel||labels.viewPhotoSource}</a></>}{photo.licenseUrl&&<> · <a href={photo.licenseUrl}>{(photo.licenseLabel||photo.licenseUrl).replace(/\s*·\s*unmodified$/i,'')}</a> · {labels.schedulePhotoTreatment}</>}</li>)}</ul></section>}
  </div></article>;
}
