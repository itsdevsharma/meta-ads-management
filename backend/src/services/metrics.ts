export type InsightMetric = { spend?:number|null; impressions?:number|null; clicks?:number|null; reach?:number|null; currency:string; attribution:string; timezone:string };
const ratio=(n:number|null,d:number|null,multiplier=1):number|null => n === null || d === null || d <= 0 ? null : n/d*multiplier;
export function aggregateMetrics(rows:InsightMetric[]) {
 if (!rows.length) return { spend:null, impressions:null, clicks:null, reach:null, frequency:null, ctr:null, cpc:null, cpm:null, currency:null, attribution:null, timezone:null };
 const currencies=new Set(rows.map(r=>r.currency)), attributions=new Set(rows.map(r=>r.attribution)), timezones=new Set(rows.map(r=>r.timezone));
 if(currencies.size!==1||attributions.size!==1||timezones.size!==1) throw new Error('Incompatible reporting contexts');
 const sum=(key:'spend'|'impressions'|'clicks') => rows.every(r=>typeof r[key]==='number' && Number.isFinite(r[key])) ? rows.reduce((n,r)=>n+r[key]!,0):null;
 const spend=sum('spend'), impressions=sum('impressions'), clicks=sum('clicks');
 const reach=rows.length===1 && typeof rows[0]?.reach==='number' ? rows[0].reach : null;
 return { spend, impressions, clicks, reach, frequency:ratio(impressions,reach), ctr:ratio(clicks,impressions,100), cpc:ratio(spend,clicks), cpm:ratio(spend,impressions,1000), currency:rows[0]!.currency, attribution:rows[0]!.attribution, timezone:rows[0]!.timezone };
}
