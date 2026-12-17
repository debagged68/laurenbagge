import Link from 'next/link';
import { labels } from '../content/site';
export default function NotFound() {
  return <section className="shell inner-page not-found"><h1>{labels.notFoundTitle}</h1><p>{labels.notFoundText}</p><Link className="button" href="/">{labels.returnHome}</Link></section>;
}
