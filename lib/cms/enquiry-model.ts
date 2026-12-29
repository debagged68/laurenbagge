export type Enquiry = { name: string; email: string; subject: string; message: string; id: string; receivedAt: string };
export type EnquiryInput = Omit<Enquiry,'id'|'receivedAt'>;
export function validateEnquiry(input: unknown): EnquiryInput | null {
  if(!input || typeof input!=='object') return null;
  const data=input as Record<string,unknown>;
  const string=(key:string,max:number)=>typeof data[key]==='string' && (data[key] as string).length<=max ? (data[key] as string).trim() : '';
  const name=string('name',100),email=string('email',254),subject=string('subject',160),message=string('message',3000);
  if(!name || !subject || !message || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) || data.website || /[\r\n]/.test(name+email+subject))return null;
  return {name,email,subject,message};
}
