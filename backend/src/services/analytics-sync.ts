import { Queue, Worker, type Job } from 'bullmq';
import { Types } from 'mongoose';
import { redis } from '../config/connections.js';
import { AdAccount, Membership } from '../models/index.js';
import { AnalyticsSync, DailyInsight } from '../models/analytics.js';
import { MetaConnection } from '../models/meta.js';
import { withClient } from './meta.js';
import { fetchDailyInsights } from '../integrations/meta/insights.js';
import { AppError } from '../utils/errors.js';
import { logger } from '../utils/logger.js';
import type { InsightRange } from '../validators/analytics.js';
let queue:Queue | undefined;
function getQueue() { return queue ??= new Queue('analytics-sync',{connection:redis}); }
let worker:Worker | undefined;
type Data={ syncId:string; workspace:string; account:string; user:string; range:InsightRange };
export const enumerateDays=(start:string,end:string) => { const days:string[]=[]; for(let t=Date.parse(`${start}T00:00:00Z`);t<=Date.parse(`${end}T00:00:00Z`);t+=86400000) days.push(new Date(t).toISOString().slice(0,10)); return days; };
export async function enqueueSync(workspace:string,account:string,user:string,range:InsightRange) { const record=await AnalyticsSync.create({workspace,account,requestedBy:user,...range,totalDays:enumerateDays(range.start,range.end).length}); try { await getQueue().add('daily-insights',{syncId:String(record._id),workspace,account,user,range},{jobId:String(record._id),attempts:3,backoff:{type:'exponential',delay:30000},removeOnComplete:100,removeOnFail:100}); } catch(e) { await AnalyticsSync.updateOne({_id:record._id},{$set:{status:'failed',errorCode:'QUEUE_UNAVAILABLE'}});throw e; } return record; }
async function run(job:Job<Data>) { const {syncId,workspace,account,range}=job.data; const key=`analytics:lock:${workspace}:${account}:${range.level}`; const owner=String(job.id); const locked=await redis.set(key,owner,'EX',90,'NX'); if(!locked) throw new AppError(409,'SYNC_BUSY','An overlapping sync is running'); const renew=()=>redis.eval("if redis.call('get',KEYS[1]) == ARGV[1] then return redis.call('expire',KEYS[1],90) else return 0 end",1,key,owner); const heartbeat=setInterval(()=>{void renew().catch(()=>{});},20000); heartbeat.unref();
 try { await AnalyticsSync.updateOne({_id:syncId,workspace,account},{$set:{status:'running',errorCode:null}}); const adAccount=await AdAccount.findOne({_id:account,workspace}).lean(); if(!adAccount?.metaConnection||!adAccount.currency||!adAccount.timezone||!/^act_\d+$/.test(adAccount.externalId)) throw new AppError(400,'ACCOUNT_NOT_READY','Account connection, currency, and timezone are required');
  const days=enumerateDays(range.start,range.end); let completed=0;
  await withClient(workspace,String(adAccount.metaConnection),async client=>{ for(const day of days){ if(!await Membership.exists({workspace,user:job.data.user,role:'business_owner'})||!await AdAccount.exists({_id:account,workspace,metaConnection:adAccount.metaConnection})||!await MetaConnection.exists({_id:adAccount.metaConnection,workspace,status:'connected'})) throw new AppError(403,'SYNC_ACCESS_REVOKED','Synchronization access was revoked'); if(await renew()!==1) throw new AppError(409,'SYNC_LOCK_LOST','Synchronization lock lost'); const rows=await fetchDailyInsights(client,adAccount.externalId,range.level,day,adAccount.currency!); if(await renew()!==1) throw new AppError(409,'SYNC_LOCK_LOST','Synchronization lock lost'); const now=new Date(); const base={workspace:new Types.ObjectId(workspace),account:new Types.ObjectId(account),level:range.level,date:day,attribution:'meta_account_settings'}; if(rows.length) await DailyInsight.bulkWrite(rows.map(row=>({replaceOne:{filter:{...base,entityId:row.entityId},replacement:{...base,...row,currency:adAccount.currency!,timezone:adAccount.timezone!,syncedAt:now,createdAt:now,updatedAt:now,source:'meta'},upsert:true}}))); await DailyInsight.deleteMany({...base,entityId:{$nin:rows.map(r=>r.entityId)}}); completed++;await AnalyticsSync.updateOne({_id:syncId},{$set:{processedDays:completed}});await job.updateProgress(Math.floor(100*completed/days.length)); } });
  await AnalyticsSync.updateOne({_id:syncId},{$set:{status:'completed',completedAt:new Date()}});
 } finally { clearInterval(heartbeat); await redis.eval("if redis.call('get',KEYS[1]) == ARGV[1] then return redis.call('del',KEYS[1]) else return 0 end",1,key,owner); }
}
export function startAnalyticsWorker() { worker=new Worker<Data>('analytics-sync',run,{connection:redis,concurrency:1}); worker.on('error',()=>logger.error('Analytics worker encountered a connection error')); worker.on('failed',(job,error)=>{ if(!job)return; logger.error({jobId:job.id,errorCode:error instanceof AppError?error.code:'SYNC_FAILED'},'Analytics sync failed'); const final=job.attemptsMade >= (job.opts.attempts??1); void AnalyticsSync.updateOne({_id:job.data.syncId},{$set:{status:final?'failed':'queued',errorCode:error instanceof AppError?error.code:'SYNC_FAILED'}}).catch(()=>logger.error('Could not update sync status')); }); }
export async function stopAnalyticsWorker() { await worker?.close(); await queue?.close(); }
