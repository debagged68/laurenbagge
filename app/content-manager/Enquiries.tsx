import { gmailReplyUrl, type Enquiry } from '../../lib/cms/enquiry-model';
import { artist } from '../../content/site';

export function Enquiries({items}:{items:Enquiry[]|null}){
  return <><h1>Enquiries</h1><p>Messages submitted through Lauren’s website. Reply in Gmail in your browser; sign in to {artist.contactEmail} to send from Lauren’s account. Only the most recent 100 enquiries are shown; contact records expire after 180 days.</p>
  {!items?<section className="studio-panel"><p role="status">Enquiry storage unavailable. Check the AWS stack permissions.</p></section>:!items.length?<section className="studio-panel"><p>No enquiries yet.</p></section>:items.map(e=>{
    const replyUrl=gmailReplyUrl(e.email,e.subject,artist.contactEmail);
    return <section key={e.id} className="studio-panel"><h2>{e.subject}</h2><p>{e.name} · <a href={replyUrl} target="_blank" rel="noopener noreferrer">{e.email}</a> · {new Date(e.receivedAt).toLocaleString('en-GB',{timeZone:'Europe/London'})}</p><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{e.message}</p><a className="studio-secondary" href={replyUrl} target="_blank" rel="noopener noreferrer">Reply in Gmail ↗</a></section>;
  })}</>;
}
