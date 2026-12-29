import { NextResponse } from 'next/server';
import { sameOrigin } from '../../../lib/cms/auth';
import { ownerEnabled, tableName } from '../../../lib/cms/store';
import { receiveEnquiry } from '../../../lib/cms/enquiries';
import { validateEnquiry } from '../../../lib/cms/enquiry-model';
export const runtime='nodejs';
export async function POST(request:Request) {
  if(ownerEnabled||!tableName) return NextResponse.json({error:'The form is not currently available. Please use the email address on this page.'},{status:503});
  if(!sameOrigin(request))return NextResponse.json({error:'Invalid request.'},{status:403});
  try {
    if(Number(request.headers.get('content-length')||'0')>16000)return NextResponse.json({error:'Message too long.'},{status:413});
    const body=await request.text();
    if(body.length>16000)return NextResponse.json({error:'Message too long.'},{status:413});
    const input=validateEnquiry(JSON.parse(body));
    if(!input)return NextResponse.json({error:'Please complete all fields with a valid email address.'},{status:400});
    const saved=await receiveEnquiry(input);
    if(!saved)return NextResponse.json({error:'The form has received too many requests. Please try later or email directly.'},{status:429});
    return NextResponse.json({ok:true});
  } catch {
    return NextResponse.json({error:'The message could not be saved. Please try again or email directly.'},{status:503});
  }
}
