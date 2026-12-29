import 'server-only';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand, QueryCommand, UpdateCommand, TransactWriteCommand } from '@aws-sdk/lib-dynamodb';
import { contentKeys, seedRecord, publishHome, type HomeContent, type ContentRecord, type EditableContent } from './model';

export const tableName = process.env.CMS_TABLE?.trim();
export const region = process.env.CMS_AWS_REGION || 'eu-west-2';
export const ownerEnabled = process.env.CMS_OWNER_ENABLED === 'true';
export const analyticsEnabled = !!tableName && process.env.CMS_ANALYTICS_ENABLED === 'true' && !ownerEnabled;
let db: DynamoDBDocumentClient | undefined;
export function database() {
  if (!tableName) throw new Error('CMS_TABLE is not configured.');
  return { db: db ??= DynamoDBDocumentClient.from(new DynamoDBClient({ region }), { marshallOptions: { removeUndefinedValues: true } }), table: tableName };
}
async function partitionRecords(pk: "CONTENT" | "PUBLIC"): Promise<ContentRecord[]> {
  if (!tableName) return contentKeys.map(seedRecord);
  const { db, table } = database();
  const found = new Map<string, ContentRecord>();
  let cursor: Record<string, unknown> | undefined;
  do {
    const result = await db.send(new QueryCommand({ TableName: table, KeyConditionExpression: 'pk = :pk', ExpressionAttributeValues: { ':pk': pk }, ConsistentRead: true, ExclusiveStartKey: cursor }));
    for (const item of result.Items ?? []) found.set(item.sk as string, item.record as ContentRecord);
    cursor = result.LastEvaluatedKey;
  } while (cursor);
  return contentKeys.map(key => found.get(key) ?? seedRecord(key));
}
export const records = () => partitionRecords("CONTENT");
export const publicRecords = () => partitionRecords("PUBLIC");
export async function record(key: string): Promise<ContentRecord> {
  if (!tableName) return seedRecord(key);
  const { db, table } = database();
  const r = await db.send(new GetCommand({ TableName: table, Key: { pk: 'CONTENT', sk: key }, ConsistentRead: true }));
  return (r.Item?.record as ContentRecord | undefined) ?? seedRecord(key);
}
export async function saveContent(key: string, draft: EditableContent, version: number, action: 'save' | 'publish' | 'unpublish') {
  const { db, table } = database();
  const current = await record(key);
  if (current.version !== version) return null;
  const now = new Date().toISOString();
  const next: ContentRecord = {
    ...current, draft, version: version + 1, updatedAt: now,
    ...(action === 'publish' ? { ...(key === 'home' ? publishHome(draft as HomeContent, current.published as HomeContent | null) : { published: draft }), publishedAt: now } : action === 'unpublish' ? { published: null, publishedAt: undefined } : {})
  };
  try {
    const edit = { TableName: table, Item: { pk: 'CONTENT', sk: key, version: next.version, record: next },
      ConditionExpression: version === 0 ? 'attribute_not_exists(pk)' : '#version = :v',
      ...(version === 0 ? {} : { ExpressionAttributeNames: { '#version': 'version' }, ExpressionAttributeValues: { ':v': version } })
    };
    if (action === 'save') await db.send(new PutCommand(edit));
    else await db.send(new TransactWriteCommand({ TransactItems: [
      { Put: edit },
      { Put: { TableName: table, Item: { pk: 'PUBLIC', sk: key,
        record: { key, version: next.version, published: next.published, publishedAt: next.publishedAt, previewSeedHero: next.previewSeedHero } } } }
    ] }));
    return next;
  } catch (error) { if (['ConditionalCheckFailedException','TransactionCanceledException'].includes((error as Error).name)) return null; throw error; }
}
export async function allowLoginAttempt() {
  const { db, table } = database();
  const window = Math.floor(Date.now() / (15 * 60 * 1000));
  try {
    await db.send(new UpdateCommand({ TableName: table, Key: { pk: 'AUTH', sk: 'LOGIN#' + window },
      UpdateExpression: 'SET purgeAt = :expiry ADD attempts :one',
      ConditionExpression: 'attribute_not_exists(attempts) OR attempts < :max',
      ExpressionAttributeValues: { ':one': 1, ':max': 10, ':expiry': (window + 2) * 900 }
    }));
    return true;
  } catch (error) { if ((error as Error).name === 'ConditionalCheckFailedException') return false; throw error; }
}
