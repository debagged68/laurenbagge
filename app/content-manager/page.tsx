import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { pages } from '../../content/site';
import { ownerEnabled, records } from '../../lib/cms/store';
import { authenticated, studioConfigured } from '../../lib/cms/auth';
import { trafficStats } from '../../lib/cms/traffic';
import { StudioLogin, StudioLogout } from './StudioLogin';
import ContentEditor from './ContentEditor';
import Analytics from './Analytics';
import { CampaignLink } from './CampaignLink';
import { Enquiries } from './Enquiries';
import { getEnquiries } from '../../lib/cms/enquiries';
import './studio.css';
export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const metadata: Metadata = { title:'Content manager', robots:{index:false,follow:false} };
export default async function Studio({searchParams}:{searchParams:Promise<{tab?:string;days?:string}>}){
  if (!ownerEnabled) notFound();
  if (!studioConfigured()) return <main className="studio studio-gate"><section className="studio-login"><h1>Content manager</h1><p>Owner access is not configured. Set the shared database and owner secret in the Amplify branch.</p></section></main>;
  if (!(await authenticated())) return <main className="studio studio-gate"><StudioLogin/></main>;
  const params=await searchParams;
  const editor=params.tab==='content', enquiries=params.tab==='enquiries';
  const days=[7,30,90].includes(Number(params.days))?Number(params.days):30;
  const labels=Object.fromEntries([['home','Home'],...pages.map(p=>[p.slug,p.label])]);
  const publicUrl=process.env.CMS_PUBLIC_URL;
  return <main className="studio">
    <header className="studio-header"><div><strong>Lauren Bagge</strong><span>Content manager</span></div><nav aria-label="Owner navigation"><Link className={!editor&&!enquiries?'active':''} href="/content-manager">Overview</Link><Link className={editor?'active':''} href="/content-manager?tab=content">Edit content</Link><Link className={enquiries?'active':''} href="/content-manager?tab=enquiries">Enquiries</Link></nav><div className="studio-actions">{publicUrl&&<a href={publicUrl} target="_blank" rel="noreferrer">View public site ↗</a>}<StudioLogout/></div></header>
    <div className="studio-shell">{enquiries?<Enquiries items={await getEnquiries().catch(()=>null)}/>:editor?<ContentEditor records={await records()} labels={labels}/>:<><Analytics days={days} stats={await trafficStats(days).catch(()=>null)}/>{publicUrl&&<CampaignLink url={publicUrl} pages={[{path:"/",label:"Home"},...pages.map(p=>({path:"/"+p.slug,label:p.label}))]}/>}</>}</div>
  </main>;
}
