import 'server-only';
import { PutCommand, QueryCommand } from '@aws-sdk/lib-dynamodb';
import { database } from './store';
import { summarize, type TrafficEvent } from './traffic-model';

export async function recordTraffic(e: TrafficEvent) {
  const { db, table } = database();
  const now = new Date();
  const day = now.toISOString().slice(0,10);
  try {
    await db.send(new PutCommand({ TableName: table, Item: { pk: 'TRAFFIC#' + day, sk: e.id,
      event: { ...e, at: now.toISOString() }, purgeAt: Math.floor(now.getTime()/1000) + 90*86400 },
      ConditionExpression: 'attribute_not_exists(pk)' }));
  } catch (err) { if ((err as Error).name !== 'ConditionalCheckFailedException') throw err; }
}
export async function trafficStats(days: number) {
  const { db, table } = database();
  const all: TrafficEvent[] = [];
  for (let i = 0; i < days; i++) {
    const day = new Date(Date.now() - i*86400000).toISOString().slice(0,10);
    let cursor: Record<string, unknown> | undefined;
    do {
      const r = await db.send(new QueryCommand({ TableName: table, KeyConditionExpression: 'pk = :pk', ExpressionAttributeValues: { ':pk': 'TRAFFIC#' + day }, ExclusiveStartKey: cursor }));
      all.push(...(r.Items ?? []).map(x => x.event as TrafficEvent)); cursor = r.LastEvaluatedKey;
    } while (cursor);
  }
  return summarize(all);
}
