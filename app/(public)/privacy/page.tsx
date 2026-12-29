import type { Metadata } from 'next';
export const metadata: Metadata = { title: 'Privacy & analytics', robots: { index: false, follow: false } };
export default function Privacy() {
  return <article className="shell inner-page"><h1>Privacy &amp; analytics</h1><div className="prose">
    <p>This site can record page views, referring website domains, campaign tags and clicks on professional contact and social links. This helps understand which pages and sources are useful to visitors.</p>
    <p>The analytics system does not store names, email addresses, phone numbers, IP addresses, full referring URLs or tracking cookies. A temporary random visit identifier groups navigation while the current browser document is open. Reloading or opening a new tab may count as a new visit. Analytics records expire after 90 days.</p>
    <p>If you use the enquiry form, your name, email address, subject and message are stored separately in the private owner inbox to respond to you. Enquiries expire after 180 days. An email notification may alert Lauren to a new message, without including your message or personal details.</p>
    <p>Browser Do Not Track and Global Privacy Control signals are respected by this analytics system. External links lead to services with their own privacy practices. Hosting providers may maintain their own operational logs separately.</p>
  </div></article>;
}
