import { z } from 'zod';
import { env } from '../../config/env.js';
import { AppError } from '../../utils/errors.js';
import { logger } from '../../utils/logger.js';
const pageSchema=z.object({data:z.array(z.record(z.string(),z.unknown())),paging:z.object({cursors:z.object({after:z.string().optional()}).optional(),next:z.string().optional()}).optional()});
export class MetaError extends AppError { constructor(public metaCode:number|undefined, public traceId:string|undefined, status:number, code:string, message:string) { super(status,code,message); } }
const sleep=(ms:number)=>new Promise(resolve=>setTimeout(resolve,ms));
export class MetaClient {
 constructor(private token:string, private fetcher:typeof fetch=fetch) {}
 async get(path:string, params:Record<string,string>={}) : Promise<unknown> {
  if(!/^[a-zA-Z0-9_/-]+$/.test(path) || path.includes('..')) throw new Error('Invalid Meta path');
  const url=new URL(`https://graph.facebook.com/${env.META_API_VERSION}/${path}`); for(const [k,v] of Object.entries(params)) url.searchParams.set(k,v);
  for(let attempt=0;attempt<4;attempt++) { let response:Response; try { response=await this.fetcher(url,{headers:{Authorization:`Bearer ${this.token}`},signal:AbortSignal.timeout(12000),redirect:'error'}); } catch { if(attempt<3){await sleep(250*2**attempt+Math.random()*100);continue;} throw new MetaError(undefined,undefined,502,'META_UNAVAILABLE','Meta request failed'); }
   const body:unknown=await response.json().catch(()=>null); const parsed=z.object({error:z.object({code:z.number().optional(),error_subcode:z.number().optional(),fbtrace_id:z.string().optional(),is_transient:z.boolean().optional()}).passthrough()}).safeParse(body);
   if(response.ok&&!parsed.success) return body;
   const error=parsed.success?parsed.data.error:undefined; const code=error?.code; const retry=response.status===429||response.status>=500||[4,17,32,613].includes(code??-1)||error?.is_transient; logger.warn({metaCode:code,metaTraceId:error?.fbtrace_id,httpStatus:response.status,attempt:attempt+1},'Meta read request failed');
   if(retry&&attempt<3){const seconds=Number(response.headers.get('retry-after')); await sleep(Math.min(10000,Number.isFinite(seconds)&&seconds>0?seconds*1000:250*2**attempt+Math.random()*100));continue;}
   if(code===190) throw new MetaError(code,error?.fbtrace_id,401,'META_TOKEN_INVALID','Meta connection expired or was revoked');
   if([10,200,294].includes(code??-1)||response.status===403) throw new MetaError(code,error?.fbtrace_id,403,'META_PERMISSION_DENIED','Meta denied access to this resource');
   throw new MetaError(code,error?.fbtrace_id,retry?503:502,retry?'META_RATE_LIMITED':'META_API_ERROR','Meta could not complete the request');
  } throw new Error('Unreachable');
 }
 async pages(path:string,params:Record<string,string>={}) { const all:Record<string,unknown>[]=[]; let after:string|undefined; const seen=new Set<string>(); for(let i=0;i<100;i++){ const raw=await this.get(path,{...params,limit:'100',...(after?{after}:{})}); const result=pageSchema.safeParse(raw); if(!result.success) throw new AppError(502,'META_INVALID_RESPONSE','Meta returned an invalid response'); all.push(...result.data.data); if(!result.data.paging?.next) return all; const next=result.data.paging.cursors?.after; if(!next||seen.has(next)) throw new AppError(502,'META_PAGINATION_ERROR','Meta returned an invalid pagination cursor'); seen.add(next); after=next; } throw new AppError(502,'META_PAGINATION_LIMIT','Meta pagination limit exceeded'); }
}
