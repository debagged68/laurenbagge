import 'server-only';
import { GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import { designSettings, isDesignId } from '../../content/design';
import { database, tableName } from './store';

const key={pk:'PUBLIC',sk:'__site-design'};

export async function getSiteDesign(): Promise<string> {
  if(!tableName)return designSettings.defaultDesign;
  const {db,table}=database();
  const result=await db.send(new GetCommand({TableName:table,Key:key,ConsistentRead:true}));
  const selected=result.Item?.designId;
  return isDesignId(selected)?selected:designSettings.defaultDesign;
}

// The caller must authenticate the owner and validate the request origin.
export async function saveSiteDesign(value:unknown):Promise<string>{
  if(!isDesignId(value))throw new Error('Invalid design.');
  const {db,table}=database();
  await db.send(new PutCommand({TableName:table,Item:{...key,designId:value,updatedAt:new Date().toISOString()}}));
  return value;
}
