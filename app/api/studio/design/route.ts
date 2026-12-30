import { NextResponse } from 'next/server';
import { authenticated, sameOrigin } from '../../../../lib/cms/auth';
import { saveSiteDesign } from '../../../../lib/cms/design';
import { isDesignId } from '../../../../content/design';
export const runtime='nodejs';
export const dynamic='force-dynamic';
export async function POST(request:Request){
  if(!sameOrigin(request)||!(await authenticated()))return NextResponse.json({error:'Sign in required.'},{status:403});
  let designId:unknown;
  try { const body=await request.json(); designId=body?.designId; }catch {return NextResponse.json({error:'Invalid request.'},{status:400});}
  if(!isDesignId(designId))return NextResponse.json({error:'Choose a valid design.'},{status:400});
  try{return NextResponse.json({designId:await saveSiteDesign(designId)},{headers:{'Cache-Control':'no-store'}});}
  catch{return NextResponse.json({error:'Design storage unavailable. Please try again.'},{status:503});}
}
