import type { Enquiry } from '../../lib/cms/enquiry-model';
export function Enquiries({items}:{items:Enquiry[]|null}){
 return <><h1>Enquiries</h1><p>Messages submitted through Lauren’s website. Reply using your own email account. Only the most recent 100 enquiries are shown; contact records expire after 180 days.</p>
 {!items?<section className="studio-panel"><p role="status">Enquiry storage unavailable. Check the AWS stack permissions.</p></section>:!items.length?<section className="studio-panel"><p>No enquiries yet.</p></section>:items.map(e=><section key={e.id} className="studio-panel"><h2>{e.subject}</h2><p>{e.name} · <a href={'mailto:'+e.email}>{e.email}</a> · {new Date(e.receivedAt).toLocaleString('en-GB',{timeZone:'Europe/London'})}</p><p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{e.message}</p><a className="studio-secondary" href={'mailto:'+e.email+'?subject='+encodeURIComponent('Re: '+e.subject)}>Reply by email</a></section>)}</>;
}
