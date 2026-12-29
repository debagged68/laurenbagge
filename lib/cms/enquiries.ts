import 'server-only';
import { randomUUID } from 'node:crypto';
import { PutCommand, QueryCommand, UpdateCommand } from '@aws-sdk/lib-dynamodb';
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';
import { database, region } from './store';
import type { Enquiry, EnquiryInput } from './enquiry-model';

export async function receiveEnquiry(input: EnquiryInput) {
  const {db,table}=database();
  const hour=Math.floor(Date.now()/3600000);
  try {
    await db.send(new UpdateCommand({TableName:table, Key:{pk:'CONTACT_RATE',sk:String(hour)},UpdateExpression:'SET purgeAt = :ttl ADD attempts :one',ConditionExpression:'attribute_not_exists(attempts) OR attempts < :limit',ExpressionAttributeValues:{':ttl':(hour+2)*3600,':one':1,':limit':50}}));
  } catch(e) { if((e as Error).name==='ConditionalCheckFailedException')return null;throw e; }
  const id=randomUUID(),receivedAt=new Date().toISOString();
  const enquiry:Enquiry={...input,id,receivedAt};
  await db.send(new PutCommand({TableName:table,Item:{pk:'CONTACT',sk:receivedAt+'#'+id,enquiry,purgeAt:Math.floor(Date.now()/1000)+180*86400},ConditionExpression:'attribute_not_exists(pk)'}));
  // The notification is deliberately minimal: the private inbox contains the personal details.
  const topic=process.env.CMS_CONTACT_TOPIC_ARN;
  if(topic) {
    try {
      await new SNSClient({region}).send(new PublishCommand({TopicArn:topic,Subject:'New Lauren Bagge website enquiry',Message:'A new professional enquiry was received. Sign in to your private Lauren Bagge content manager and open Enquiries to read and reply. Reference: '+id}));
    } catch { console.warn('Contact notification unavailable; enquiry retained in owner inbox.'); }
  }
  return {id};
}
export async function getEnquiries(): Promise<Enquiry[]> {
  const {db,table}=database();
  const result=await db.send(new QueryCommand({TableName:table,KeyConditionExpression:'pk = :pk',ExpressionAttributeValues:{':pk':'CONTACT'},ScanIndexForward:false,Limit:100}));
  return (result.Items??[]).filter(r=>r.purgeAt>Math.floor(Date.now()/1000)).map(r=>r.enquiry as Enquiry);
}
